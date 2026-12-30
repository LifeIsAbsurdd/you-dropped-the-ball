// cp70: arrive looking down an open hallway, leaving cp68 mid-walk turns unchanged.
(function () {
  "use strict";
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  const smooth = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const MIN_WALL = 1.5;

  function distance(p, yaw) {
    const inside = window.YDTB_HALL_PATH_WALK.inside;
    const dx = Math.sin(yaw), dz = Math.cos(yaw);
    let prev = 0;
    for (let i = 1; i <= 160; i++) {
      const d = i * 0.1;
      if (!inside({ x: p.x + dx * d, z: p.z + dz * d })) {
        let lo = prev, hi = d;
        for (let k = 0; k < 5; k++) {
          const m = (lo + hi) * 0.5;
          if (inside({ x: p.x + dx * m, z: p.z + dz * m })) lo = m; else hi = m;
        }
        return lo;
      }
      prev = d;
    }
    return 16;
  }

  function position(c, t) {
    if (t < c.rampIn) return c.v0 * t + 0.5 * ((c.cruise - c.v0) / c.rampIn) * t * t;
    if (t <= c.duration - c.rampOut) return c.dIn + c.cruise * (t - c.rampIn);
    const rem = c.duration - t;
    return c.length - 0.5 * (c.cruise / c.rampOut) * rem * rem;
  }

  function doorAt(p) {
    const S = window.REAL_APT_SCENE || window._YDTB_SCENE;
    if (!S || !S.HALL_DOORS || !S.HALL_SPOTS) return null;
    const spot = S.HALL_SPOTS.find(s => Math.hypot(s.x - p.x, s.z - p.z) < 0.05);
    if (!spot) return null;
    let best = null, bestD = 2.0;
    // Each door's floor spot is the nearest hallway spot in front of it, in the same section.
    for (const door of S.HALL_DOORS) {
      let nearest = null, nd = Infinity;
      for (const s of S.HALL_SPOTS) {
        if (s.section !== door.section) continue;
        const d = Math.hypot(s.x - door.x, s.z - door.z);
        if (d < nd) { nd = d; nearest = s; }
      }
      if (nearest === spot && nd < bestD) { best = door; bestD = nd; }
    }
    return best;
  }

  function attach(c, corners, previous) {
    const prev = previous && previous.continuous;
    const userYaw = prev && Number.isFinite(prev.userYaw) ? prev.userYaw : c.first.yaw;
    c.userYaw = userYaw;
    const p = c.last, arrival = c.yawAt(c.length);
    const dirs = [0, Math.PI / 2, Math.PI, -Math.PI / 2].map(a => ({ a, d: distance(p, a) }));
    const best = Math.max(...dirs.map(x => x.d));
    // A diagonal glance past 1.5 m can still fill the screen with a side wall.
    const needed = Math.max(MIN_WALL, Math.min(3, best - 0.01));
    const open = yaw => {
      const axis = Math.round(yaw / (Math.PI / 2)) * (Math.PI / 2);
      return Math.abs(wrap(yaw - axis)) <= Math.PI / 6 && distance(p, yaw) >= needed;
    };
    let target = arrival;
    if (!open(arrival)) {
      if (open(userYaw) && Math.abs(wrap(userYaw - arrival)) < Math.PI - 0.35) target = userYaw;
      else {
        const choices = dirs.filter(x => x.d >= needed);
        choices.sort((a, b) => {
          const da = Math.abs(wrap(a.a - arrival)), db = Math.abs(wrap(b.a - arrival));
          if (Math.abs(da - db) > 1e-4) return da - db;
          return Math.abs(wrap(a.a - userYaw)) - Math.abs(wrap(b.a - userYaw));
        });
        if (choices.length) target = choices[0].a;
      }
    }
    // A destination directly in front of a door ends facing that door.
    const door = doorAt(p);
    if (door) target = Math.atan2(door.x - p.x, door.z - p.z);
    const delta = wrap(target - arrival);
    if (Math.abs(delta) < 1e-4) return;
    // Begin only after the initial turn and the final corner turn have finished.
    let lastFixed = 0;
    if (corners.length) lastFixed = corners[corners.length - 1].lookEnd;
    let lo = 0, hi = c.duration;
    if (lastFixed > 0) {
      for (let k = 0; k < 24; k++) {
        const m = (lo + hi) * 0.5;
        if (position(c, m) < lastFixed) lo = m; else hi = m;
      }
    } else hi = 0;
    const span = Math.max(0.8, Math.abs(delta) / 1.8);
    let start = Math.max(hi, c.duration - span);
    // If the final leg is short, begin soon after its corner and use all remaining time.
    if (c.duration - start < 0.05) start = Math.max(0, c.duration - 0.05);
    c.endFacingStart = lastFixed;
    c.endFacingTarget = arrival + delta;
    c.endYaw = function (s, t) {
      if (t < start || s < lastFixed) return c.yawAt(s);
      const base = c.yawAt(s);
      const u = smooth((t - start) / Math.max(1e-6, c.duration - start));
      return base + delta * u;
    };
  }

  window.YDTB_HALL_WALK_END_FACING = { attach, distance };
})();
