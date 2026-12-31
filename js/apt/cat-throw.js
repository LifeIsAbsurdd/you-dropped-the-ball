// cp100: throw release velocity, air righting, hard-landing recovery, no-drop landing.
// Sizes come from getBodyMetrics(). Existing release/air/settle code only calls into this file.
(function () {
  "use strict";
  const A = (window._YDTB_APT = window._YDTB_APT || {});

  const MAX_FLICK = 720;          // logical px/s cap on release speed
  const GENTLE_SPEED = 90;        // at or below this, release stays a soft drop
  const HARD_LAND_VH = 230;       // downward air velocity (ap.vh) that counts as a hard landing
  const RECOVER_MS = 420;
  const RIGHT_RATE = 7.5;         // 1/s pull of air spin back toward feet-down

  const held = [];

  function metrics() {
    try { return typeof window.getBodyMetrics === "function" ? window.getBodyMetrics() : null; } catch (_) { return null; }
  }
  function bodyLen() {
    const m = metrics();
    if (m && m.bodyLength > 0) return m.bodyLength;
    if (m && m.length > 0) return m.length;
    return 0.33;
  }

  function noteHeld() {
    if (!A.grab || A.cat.st !== "held") { held.length = 0; return; }
    const now = performance.now();
    held.push({ x: A.cat.x, y: A.cat.y, z: A.cat.z, t: now });
    while (held.length > 2 && now - held[0].t > 120) held.shift();
  }

  function heldScreenSpeed() {
    if (held.length < 2 || !A.worldToAp || !A.proj) return null;
    const a = held[0], b = held[held.length - 1];
    const dt = (b.t - a.t) / 1000;
    if (!(dt > 0.012)) return null;
    const pa = A.proj([a.x, a.y, a.z]);
    const pb = A.proj([b.x, b.y, b.z]);
    if (!pa || !pb) return null;
    return { vx: (pb.x - pa.x) / dt, vy: (pb.y - pa.y) / dt };
  }

  function releaseVelocity(grab, vx, vy, sp) {
    const hs = heldScreenSpeed();
    if (hs) {
      vx = vx * 0.45 + hs.vx * 0.55;
      vy = vy * 0.45 + hs.vy * 0.55;
      sp = Math.hypot(vx, vy);
    }
    const cap = MAX_FLICK;
    if (sp > cap) {
      const k = cap / sp;
      vx *= k; vy *= k; sp = cap;
    }
    return { vx: vx, vy: vy, sp: sp, gentle: sp <= GENTLE_SPEED };
  }

  function right(dt) {
    const cat = A.cat;
    if (!cat || cat.st !== "air") return;
    dt = Math.max(0.001, Math.min(0.05, dt || 0.016));
    // Feet-down is spin 0. Pull angle and spin rate toward upright, stronger as it nears the floor.
    const groundish = Math.max(0, Math.min(1, 1 - (cat.y || 0) / Math.max(0.2, bodyLen() * 2.2)));
    const rate = RIGHT_RATE * (0.65 + 0.9 * groundish);
    const k = 1 - Math.exp(-rate * dt);
    cat.spin = (cat.spin || 0) * (1 - k);
    cat.spinV = (cat.spinV || 0) * (1 - k);
    if (Math.abs(cat.spin) < 0.01) cat.spin = 0;
    if (cat.y < bodyLen() * 0.45) { cat.spin *= 0.35; cat.spinV *= 0.2; }
  }

  function afterLand(impactVh) {
    const cat = A.cat;
    const BND = window.YDTB_CAT_BOUNDS;
    if (BND) {
      const chk = BND.checkCatPosition(cat.x, cat.z, cat.y, { resting: true });
      const nodrop = BND.isNoDropZone(cat.x, cat.z, cat.y);
      if (!chk.valid || nodrop) {
        const s = BND.nearestValidCatSpot(cat.x, cat.z, cat.y);
        cat.x = s.x; cat.z = s.z; cat.y = s.y;
        cat.onDesk = s.surface === "desk";
        cat.onStool = s.surface === "stool";
        cat.onCrt = s.surface === "crt";
        if (s.surface === "floor") { cat.onDesk = false; cat.onStool = false; cat.onCrt = false; cat.y = 0; }
      }
    }
    const hard = impactVh <= -HARD_LAND_VH;
    cat.spin = 0; cat.spinV = 0;
    if (hard) {
      cat.stumbleUntil = performance.now() + RECOVER_MS;
      cat.hardLanding = true;
      if (A.catBrain) A.catBrain.notifyEvent("hardLanding", 1);
    } else {
      cat.hardLanding = false;
    }
    return hard;
  }

  function isHardImpact(vh) { return vh <= -HARD_LAND_VH; }

  window.YDTB_CAT_THROW = {
    noteHeld: noteHeld,
    releaseVelocity: releaseVelocity,
    right: right,
    afterLand: afterLand,
    isHardImpact: isHardImpact,
    tunables: { maxFlick: MAX_FLICK, gentleSpeed: GENTLE_SPEED, hardLandVh: HARD_LAND_VH, recoverMs: RECOVER_MS, rightRate: RIGHT_RATE }
  };
})();
