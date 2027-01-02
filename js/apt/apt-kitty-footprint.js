/* ==== apt-kitty-footprint.js — ak13: room check before spread-out actions, plus perch dwell ====
 * Footprints are local-space boxes (metres, already scaled by 1.08) measured from the drawn
 * part extents of each action, or a circle for the tail chase spin. Before a spread-out action
 * starts, the footprint is checked on her current surface. If it does not fit she turns, then
 * scoots a short way on the same surface, otherwise does a smaller action. Never leaves the surface.
 */
(function () {
  "use strict";
  const W = window.APT_KITTY_WORLD;
  if (!W) return;
  // [minX, maxX, minZ, maxZ] in local model space; tail chase uses a circle.
  const FP = {
    tailchase: { r: 0.43 },
    pounce: [-0.412, 0.29, -0.257, 0.179],
    lie: [-0.123, 0.125, -0.126, 0.18],
    sprawl: [-0.123, 0.125, -0.126, 0.18],
    bellynap: [-0.096, 0.244, -0.107, 0.225],
    donut: [-0.162, 0.193, -0.13, 0.175],
    loaf: [-0.124, 0.124, -0.129, 0.18],
    stretch: [-0.094, 0.207, -0.234, 0.21],
    groom: [-0.136, 0.203, -0.116, 0.145],
    knead: [-0.139, 0.191, -0.117, 0.127],
    faceplant: [-0.139, 0.188, -0.117, 0.129],
    startle: [-0.385, 0.293, -0.226, 0.157]
  };
  const SMALLER = {
    tailchase: "sit", pounce: "sit", stretch: "sit", groom: "sit", knead: "sit", faceplant: "sit", startle: "stand",
    lie: "loaf", sprawl: "loaf", bellynap: "loaf", donut: "loaf", loaf: "sit"
  };
  const TURN = [0, 0.785, -0.785, 1.571, -1.571, 2.356, -2.356, 3.1416];
  const OVERHANG = 0.08;
  const stats = { checked: 0, turned: 0, scooted: 0, downgraded: 0, perchDown: 0 };
  const S = new Float32Array(96 * 2);
  let nS = 0;

  function surface() { return window.APT_KITTY_JUMP ? APT_KITTY_JUMP.getSurface() : "floor"; }

  function supportOf(surf) {
    const J = window.APT_KITTY_JUMP;
    return J && J.SURFACES[surf] ? J.SURFACES[surf] : null;
  }

  // Is a body point supported by the current surface (small overhang allowed) and outside solids?
  function pointOk(surf, x, z, y) {
    if (surf === "floor") {
      if (!W.inRoom(x, z, 0.01)) return false;
      return !W.overlapsSolid2D(x, z, 0.015, false);
    }
    const sp = supportOf(surf);
    if (!sp) return true;
    const id = sp.solidId;
    if (surf === "stool_top") {
      if (Math.hypot(x - 1.71, z - 3.24) > 0.21 + OVERHANG) return false;
    } else if (surf === "window_sill") {
      if (x < 1.966 - OVERHANG || x > 2.176 + 0.02 || z < 2.40 - OVERHANG || z > 4.08 + OVERHANG) return false;
    } else if (surf === "end_table_top") {
      const s = W.getSolidById("end_table");
      const dx = x - s.cx, dz = z - s.cz;
      if (Math.abs(dx * s.tx + dz * s.tz) > s.hT + OVERHANG || Math.abs(dx * s.nx + dz * s.nz) > s.hN + OVERHANG) return false;
    } else {
      const s = W.getSolidById(id);
      if (!s) return true;
      if (x < s.xMin - OVERHANG || x > s.xMax + OVERHANG || z < s.zMin - OVERHANG || z > s.zMax + OVERHANG) return false;
    }
    const hit = W.overlapsSolid3D ? W.overlapsSolid3D(x, y + 0.012, z, 0.012, 0.20, id, surf === "crt_top" ? "pc_chassis" : null) : null;
    if (hit) return false;
    if (!W.overlapsSolid3D) return W.isPointClear3D(x, y + 0.012, z, 0.012, 0.20, surf === "window_sill", id);
    return true;
  }

  function buildSamples(fp, x, z, yaw) {
    nS = 0;
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    function put(lx, lz) {
      if (nS >= 96) return;
      S[nS * 2] = x + (cy * lx + sy * lz);
      S[nS * 2 + 1] = z + (-sy * lx + cy * lz);
      nS++;
    }
    if (fp.r) {
      put(0, 0);
      for (let ring = 1; ring <= 2; ring++) {
        const rr = fp.r * ring / 2, n = ring === 1 ? 8 : 20;
        for (let i = 0; i < n; i++) { const a = i * Math.PI * 2 / n; put(Math.cos(a) * rr, Math.sin(a) * rr); }
      }
      return;
    }
    const x0 = fp[0], x1 = fp[1], z0 = fp[2], z1 = fp[3];
    const nx = Math.max(2, Math.ceil((x1 - x0) / 0.05)), nz = Math.max(2, Math.ceil((z1 - z0) / 0.05));
    for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) {
      if (i !== 0 && i !== nx && j !== 0 && j !== nz && (i % 2 || j % 2)) continue;
      put(x0 + (x1 - x0) * i / nx, z0 + (z1 - z0) * j / nz);
    }
  }

  function fits(fp, surf, x, z, yaw, y) {
    buildSamples(fp, x, z, yaw);
    for (let i = 0; i < nS; i++) if (!pointOk(surf, S[i * 2], S[i * 2 + 1], y)) return false;
    return true;
  }

  // Scoot candidates: short offsets, nearest first. Fixed list, no allocation.
  const OFF = new Float32Array(48 * 2);
  (function () {
    let k = 0;
    const list = [];
    for (let ring = 1; ring <= 3; ring++) for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6, d = ring * 0.09;
      list.push([Math.cos(a) * d, Math.sin(a) * d, d]);
    }
    list.sort(function (a, b) { return a[2] - b[2]; });
    for (let i = 0; i < list.length && k < 48; i++, k++) { OFF[k * 2] = list[i][0]; OFF[k * 2 + 1] = list[i][1]; }
  })();

  let slide = null; // elevated scoot in progress
  let pending = null; // action to start after a scoot
  let walkScoot = false;

  function centerOk(surf, x, z) {
    if (surf === "floor") return W.isFloorClear(x, z, W.KITTY_RADIUS);
    return window.APT_KITTY_JUMP.isWithinSurface(surf, x, z) || supportLoose(surf, x, z);
  }
  function supportLoose(surf, x, z) {
    // landing insets are tighter than the physical top; allow the physical top for a scoot
    const y = supportOf(surf) ? supportOf(surf).y : 0;
    return pointOk(surf, x, z, y);
  }

  function tryFit(fp, surf, st) {
    if (fits(fp, surf, st.x, st.z, st.yaw, st.y)) return { kind: "ok" };
    if (!fp.r) {
      for (let i = 1; i < TURN.length; i++) {
        const yaw = st.yaw + TURN[i];
        if (fits(fp, surf, st.x, st.z, yaw, st.y)) return { kind: "turn", yaw: yaw };
      }
    }
    for (let k = 0; k < 36; k++) {
      const tx = st.x + OFF[k * 2], tz = st.z + OFF[k * 2 + 1];
      if (!centerOk(surf, tx, tz)) continue;
      if (surf === "floor" && !W.isSegmentClear(st.x, st.z, tx, tz, W.KITTY_RADIUS)) continue;
      for (let i = 0; i < (fp.r ? 1 : TURN.length); i++) {
        const yaw = st.yaw + TURN[i];
        if (fits(fp, surf, tx, tz, yaw, st.y)) return { kind: "scoot", x: tx, z: tz, yaw: yaw };
      }
    }
    return null;
  }

  function smaller(id, surf, st) {
    let cur = id;
    for (let guard = 0; guard < 4; guard++) {
      cur = SMALLER[cur] || "sit";
      const fp = FP[cur];
      if (!fp || fits(fp, surf, st.x, st.z, st.yaw, st.y)) return cur;
      if (cur === "sit" || cur === "stand") return cur;
    }
    return "sit";
  }

  // Returns the action to start now. May change yaw, start a scoot, or downgrade.
  function beforeAction(id) {
    const fp = FP[id];
    const st = window.APT_KITTY_DRAW && APT_KITTY_DRAW.state;
    if (!fp || !st) return id;
    if (slide || walkScoot) return id;
    stats.checked++;
    const surf = surface();
    const res = tryFit(fp, surf, st);
    if (res && res.kind === "ok") return id;
    if (res && res.kind === "turn") { st.yaw = res.yaw; stats.turned++; return id; }
    if (res && res.kind === "scoot") {
      if (surf === "floor") {
        if (window.APT_KITTY_MOVE && APT_KITTY_MOVE.goTo(res.x, res.z, { label: "scoot", reason: "footprint" })) {
          walkScoot = true; pending = id; pendingYaw = res.yaw; stats.scooted++;
          return "stand";
        }
      } else {
        slide = { x0: st.x, z0: st.z, x1: res.x, z1: res.z, t: 0, dur: 0.6 };
        pending = id; pendingYaw = res.yaw; stats.scooted++;
        return "stand";
      }
    }
    stats.downgraded++;
    return smaller(id, surf, st);
  }
  let pendingYaw = 0;

  // Called once per host tick. Returns an action id to start when a scoot finishes, else null.
  function step(dt) {
    const st = window.APT_KITTY_DRAW && APT_KITTY_DRAW.state;
    if (!st || !pending) return null;
    if (slide) {
      slide.t += dt;
      const u = Math.min(1, slide.t / slide.dur);
      st.x = slide.x0 + (slide.x1 - slide.x0) * u;
      st.z = slide.z0 + (slide.z1 - slide.z0) * u;
      if (u < 1) return null;
      slide = null;
    } else if (walkScoot) {
      if (window.APT_KITTY_MOVE && APT_KITTY_MOVE.isMoving()) return null;
      walkScoot = false;
    }
    const id = pending; pending = null;
    st.yaw = pendingYaw;
    return id;
  }
  function busy() { return !!(slide || walkScoot); }

  // Perch dwell: after a while on the desk/CRT she heads down to the floor.
  let perchT = 0, perchGroup = "";
  function groupOf(surf) {
    if (surf === "desk_top_front" || surf === "desk_top_back" || surf === "crt_top") return "desk";
    return surf === "floor" ? "" : surf;
  }
  function perchCheck(dt, jumping) {
    const g = groupOf(surface());
    if (g !== perchGroup) { perchGroup = g; perchT = 0; }
    if (!g || jumping) return false;
    perchT += dt;
    if (perchT < 45) return false;
    perchT = 20; // retry later if the jump cannot start
    if (window.APT_KITTY_JUMP && APT_KITTY_JUMP.jumpTo("floor")) { stats.perchDown++; perchT = 0; return true; }
    return false;
  }

  window.APT_KITTY_FOOTPRINT = { beforeAction, step, busy, perchCheck, fits: fits, FP, stats };
})();
