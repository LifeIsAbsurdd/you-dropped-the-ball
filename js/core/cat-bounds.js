// cp96: reusable cat valid-position check + nearest valid spot (used by drop handling and hop-out recovery).
// Reads room geometry from the apartment state and body size from getBodyMetrics(), so later anatomy
// changes flow through. All coordinates are world meters; y is the cat's paw origin.
(function (root) {
  "use strict";

  function apt() { return root._YDTB_APT || null; }

  function body() {
    try {
      if (typeof root.getBodyMetrics === "function") return root.getBodyMetrics();
    } catch (_) {}
    return null;
  }

  // Horizontal clearance radius around the paw origin (capsule radius from the rig).
  function bodyRadius() {
    const m = body();
    return m && m.capsuleRadius > 0 ? m.capsuleRadius : 0.09;
  }

  // Desk geometry behind the computer: the chassis starts ~0.05 m from the left wall, so the strip
  // between the left wall and the back of the PC/CRT is an unreachable gap on the desk top.
  function behindMonitorZone(A, x, z, pad) {
    const p = pad || 0;
    const xBack = -A.XW + 0.06 + bodyRadius() * 0.5;
    return x <= xBack + p && z >= 2.40 - p && z <= 3.16 + p;
  }

  function onDeskTop(A, x, z, y) {
    return A.inDeskFootprint(x, z, 0.02) && Math.abs(y - A.DESK.h) < 0.08;
  }

  // Classify a position. Returns { valid, surface, reason }.
  function checkCatPosition(x, z, y, opts) {
    const A = apt();
    const o = opts || {};
    if (!A) return { valid: true, surface: "unknown", reason: "no-apt" };
    const r = bodyRadius();
    y = y || 0;

    if (!isFinite(x) || !isFinite(z) || !isFinite(y)) return { valid: false, surface: "floor", reason: "nan" };
    if (y > A.YC) return { valid: false, surface: "floor", reason: "above-ceiling" };

    // Outside the room (walls / chamfers), with body clearance
    if (!A.inRoom(x, z, Math.min(r, 0.16)) && y < A.YC) {
      // allow perched surfaces that sit near walls only if inside room bounds loosely
      if (!A.inRoom(x, z, 0.0)) return { valid: false, surface: "floor", reason: "outside-room" };
    }

    // CRT top is a valid perch
    if (A.overCrtTop && A.overCrtTop(x, z, 0.02) && Math.abs(y - A.CRT_TOP_Y) < 0.08) {
      return { valid: true, surface: "crt", reason: "ok" };
    }
    // Stool seat is valid
    if (A.STOOL && Math.hypot(x - A.STOOL.x, z - A.STOOL.z) <= A.STOOL.r + 0.02 && Math.abs(y - A.STOOL.h) < 0.08) {
      return { valid: true, surface: "stool", reason: "ok" };
    }

    // Desk top
    if (onDeskTop(A, x, z, y)) {
      if (behindMonitorZone(A, x, z, 0)) return { valid: false, surface: "desk", reason: "behind-monitor" };
      if (A.inCrtFootprint(x, z, -0.02)) return { valid: false, surface: "desk", reason: "inside-crt" };
      const clear = x >= -A.XW + 0.14 && x <= A.DESK_X1 - 0.11 && z >= A.DESK.z1 + 0.11 && z <= A.DESK.z2 - 0.11 && !A.inCrtFootprint(x, z, 0.09);
      if (clear) return { valid: true, surface: "desk", reason: "ok" };
      return { valid: false, surface: "desk", reason: "desk-edge" };
    }

    // Inside the CRT / chassis volume (between desk top and CRT top)
    if (A.inCrtFootprint(x, z, -0.01) && y > A.DESK.h + 0.02 && y < A.CRT_TOP_Y - 0.04) {
      return { valid: false, surface: "desk", reason: "inside-crt" };
    }
    // Inside the desk slab
    if (A.inDeskFootprint(x, z, -0.01) && y > A.DESK.h - 0.14 && y < A.DESK.h - 0.02) {
      return { valid: false, surface: "floor", reason: "inside-desk" };
    }

    // Floor level
    if (y < 0.06) {
      if (A.walkable && !A.walkable(x, z)) return { valid: false, surface: "floor", reason: "blocked-floor" };
      return { valid: true, surface: "floor", reason: "ok" };
    }

    // Held / airborne positions are not resting spots; treat as valid unless o.resting
    if (!o.resting) return { valid: true, surface: "air", reason: "ok" };
    return { valid: false, surface: "floor", reason: "floating" };
  }

  function isValidCatPosition(x, z, y, opts) {
    return checkCatPosition(x, z, y, opts).valid;
  }

  function isNoDropZone(x, z, y) {
    const A = apt();
    if (!A) return false;
    // Held over the desk behind the monitor, or inside the monitor volume
    if (behindMonitorZone(A, x, z, 0.02) && y >= A.DESK.h - 0.12 && y <= A.CRT_TOP_Y + 0.2) return true;
    if (A.inCrtFootprint(x, z, -0.01) && y > A.DESK.h + 0.02 && y < A.CRT_TOP_Y - 0.04) return true;
    return false;
  }

  // Nearest valid resting spot. Returns { x, y, z, surface }.
  function nearestValidCatSpot(x, z, y) {
    const A = apt();
    if (!A) return { x, y, z, surface: "floor" };
    const preferDesk = y >= A.DESK.h - 0.12 && A.inDeskFootprint(x, z, 0.12);
    if (preferDesk && A.nearestClearDeskSpot) {
      const s = A.nearestClearDeskSpot(x, z);
      if (checkCatPosition(s[0], s[1], A.DESK.h).valid) return { x: s[0], y: A.DESK.h, z: s[1], surface: "desk" };
    }
    // Search floor rings for a walkable spot
    let best = null, bd = 1e9;
    for (let i = 0; i < 240; i++) {
      const a = i / 24 * Math.PI * 2, rr = 0.12 + Math.floor(i / 24) * 0.09;
      const cx = x + Math.cos(a) * rr, cz = z + Math.sin(a) * rr;
      if (checkCatPosition(cx, cz, 0).valid) {
        const dd = Math.hypot(cx - x, cz - z);
        if (dd < bd) { bd = dd; best = [cx, cz]; }
      }
    }
    if (!best) best = [0, 3.2];
    return { x: best[0], y: 0, z: best[1], surface: "floor" };
  }

  const api = {
    checkCatPosition,
    isValidCatPosition,
    isNoDropZone,
    nearestValidCatSpot,
    behindMonitorZone: (x, z, pad) => { const A = apt(); return A ? behindMonitorZone(A, x, z, pad) : false; },
    bodyRadius,
  };
  root.YDTB_CAT_BOUNDS = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
