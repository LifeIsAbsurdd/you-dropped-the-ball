// cp66: hallway visibility through connected openings, plus full-bounds frustum testing.
(function () {
  "use strict";
  const TAU = Math.PI * 2;
  const MARGIN = 0.08;
  const rects = {
    hall_entry: [-0.80, 0.80, 5.45, 8.45],
    hall_south: [-6.80, 6.80, 8.45, 10.25],
    hall_west:  [-6.80, -5.00, 10.25, 20.25],
    hall_east:  [5.00, 6.80, 10.25, 20.25],
    hall_north: [-6.80, 6.80, 20.25, 22.05]
  };
  // south and north name the sections on either side of each east-west opening.
  const portals = [
    { south: "hall_entry", north: "hall_south", z: 8.45,  x0: -0.80, x1: 0.80 },
    { south: "hall_south", north: "hall_west",  z: 10.25, x0: -6.80, x1: -5.00 },
    { south: "hall_south", north: "hall_east",  z: 10.25, x0: 5.00,  x1: 6.80 },
    { south: "hall_west",  north: "hall_north", z: 20.25, x0: -6.80, x1: -5.00 },
    { south: "hall_east",  north: "hall_north", z: 20.25, x0: 5.00,  x1: 6.80 }
  ];

  function boundsInView(vp, b) {
    if (!b) return true;
    for (let i = 0; i < 6; i++) {
      const k = i >> 1, s = (i & 1) ? -1 : 1;
      const a = vp[3] + s * vp[k];
      const c = vp[7] + s * vp[4 + k];
      const d = vp[11] + s * vp[8 + k];
      const e = vp[15] + s * vp[12 + k];
      const limit = -MARGIN * (Math.hypot(a, c, d) || 1);
      let inside = false;
      for (let j = 0; j < 8; j++) {
        const x = b[(j & 1) ? 3 : 0];
        const y = b[(j & 2) ? 4 : 1];
        const z = b[(j & 4) ? 5 : 2];
        if (a * x + c * y + d * z + e >= limit) { inside = true; break; }
      }
      if (!inside) return false;
    }
    return true;
  }

  function wrap(a) {
    a = (a + Math.PI) % TAU;
    if (a < 0) a += TAU;
    return a - Math.PI;
  }

  function angleOf(cam, x0, z0, x1, z1) {
    const mx = (x0 + x1) * 0.5 - cam.x, mz = (z0 + z1) * 0.5 - cam.z;
    if (Math.abs(z0 - z1) < 1e-8 && Math.abs(cam.z - z0) < 0.015 &&
        cam.x >= Math.min(x0, x1) - MARGIN && cam.x <= Math.max(x0, x1) + MARGIN) return { full: true };
    if (Math.abs(x0 - x1) < 1e-8 && Math.abs(cam.x - x0) < 0.015 &&
        cam.z >= Math.min(z0, z1) - MARGIN && cam.z <= Math.max(z0, z1) + MARGIN) return { full: true };
    const mid = Math.atan2(mx, mz);
    const d0 = wrap(Math.atan2(x0 - cam.x, z0 - cam.z) - mid);
    const d1 = wrap(Math.atan2(x1 - cam.x, z1 - cam.z) - mid);
    return { lo: mid + Math.min(d0, d1), hi: mid + Math.max(d0, d1) };
  }

  function intersect(I, J) {
    if (I.full) return [J];
    if (J.full) return [I];
    const out = [];
    for (let k = -1; k <= 1; k++) {
      const lo = Math.max(I.lo, J.lo + k * TAU);
      const hi = Math.min(I.hi, J.hi + k * TAU);
      if (hi >= lo) out.push({ lo, hi });
    }
    return out;
  }

  function sections(cam, inHallway, doorProg, vp, base, params) {
    const result = new Set(base || []);
    if (!inHallway && !(doorProg > 0.001)) return Array.from(result);
    if (!result.size) return Array.from(result);

    const queue = [];
    const e = 0.02;
    let located = false;
    if (cam.x < -6.82) {
      // Looking out of the dark room west of hall_west.
      if ((params && params.dtbDoorProg > 0.001) || inHallway) {
        const opening = [-6.86, 0, 15.25 - 0.48, -6.74, 2.16, 15.25 + 0.48];
        if (params && params.dtbDoorProg > 0.001 && boundsInView(vp, opening)) {
          queue.push({ sec: "hall_west", view: angleOf(cam, -6.8, 14.73, -6.8, 15.77), path: ["hall_west"] });
          result.add("hall_west");
        }
      }
      located = true;
    } else if (!inHallway || cam.z < 5.49) {
      // Transition through the apartment door: start only through that doorway.
      if (doorProg > 0.001) {
        queue.push({ sec: "hall_entry", view: angleOf(cam, -0.59, 5.47, 0.59, 5.47), path: ["hall_entry"] });
      }
      located = true;
    } else {
      for (const name of Object.keys(rects)) {
        const r = rects[name];
        if (cam.x >= r[0] - e && cam.x <= r[1] + e && cam.z >= r[2] - e && cam.z <= r[3] + e) {
          queue.push({ sec: name, view: { full: true }, path: [name] });
          result.add(name);
          located = true;
        }
      }
    }
    if (!located) return Array.from(result);

    while (queue.length) {
      const node = queue.shift();
      for (const p of portals) {
        let next = null;
        if (node.sec === p.south) {
          if (cam.z > p.z + e) continue;
          next = p.north;
        } else if (node.sec === p.north) {
          if (cam.z < p.z - e) continue;
          next = p.south;
        }
        if (!next || node.path.includes(next)) continue;
        const box = [p.x0, 0, p.z - 0.01, p.x1, 2.75, p.z + 0.01];
        if (!boundsInView(vp, box)) continue;
        const opening = angleOf(cam, p.x0 - 0.03, p.z, p.x1 + 0.03, p.z);
        for (const view of intersect(node.view, opening)) {
          result.add(next);
          queue.push({ sec: next, view, path: node.path.concat(next) });
        }
      }
    }
    return Array.from(result);
  }

  window.YDTB_HALL_VISIBILITY = { sections, boundsInView };
})();
