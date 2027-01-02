/* ==== apt-kitty-unstuck.js — escape floor clearance margins and recover from blocked walks ==== */
(function () {
  "use strict";
  const W = window.APT_KITTY_WORLD;
  if (!W) return;
  const C = 0.05, R = 32, K = R * 2 + 1, N = K * K;
  const prev = new Int32Array(N);
  const SIZE = W.WALLS.length + W.FLOOR_SOLIDS.length;
  const A = new Float64Array(SIZE), B = new Float64Array(SIZE);
  const dirs = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
  let escapeEnd = 0, retries = 0, targetX = 0, targetZ = 0, planning = false;
  const stats = { escapes: 0, replans: 0, alternatives: 0 };

  function depths(x, z, out) {
    let i = 0;
    for (const w of W.WALLS) out[i++] = W.BASEBOARD_T - ((x - w.ax) * w.nx + (z - w.az) * w.nz);
    for (const s of W.FLOOR_SOLIDS) {
      let d;
      if (s.kind === "cyl") d = Math.hypot(x - s.cx, z - s.cz) - s.r;
      else {
        const dx = x - (s.kind === "aabb" ? (s.xMin + s.xMax) / 2 : s.cx);
        const dz = z - (s.kind === "aabb" ? (s.zMin + s.zMax) / 2 : s.cz);
        const a = s.kind === "aabb" ? Math.abs(dx) - (s.xMax - s.xMin) / 2 : Math.abs(dx * s.tx + dz * s.tz) - s.hT;
        const b = s.kind === "aabb" ? Math.abs(dz) - (s.zMax - s.zMin) / 2 : Math.abs(dx * s.nx + dz * s.nz) - s.hN;
        d = a > 0 || b > 0 ? Math.hypot(Math.max(a, 0), Math.max(b, 0)) : Math.max(a, b);
      }
      out[i++] = -d;
    }
  }
  function outward(x, z, nx, nz) {
    if (W.isFloorClear(nx, nz, W.KITTY_RADIUS)) return true;
    if (W.isFloorClear(x, z, W.KITTY_RADIUS) || !W.inRoom(nx, nz, 0)) return false;
    depths(x, z, A); depths(nx, nz, B);
    // Every escape step reduces total overlap and never moves deeper into any furniture or wall margin.
    let before = 0, after = 0;
    for (let i = 0; i < SIZE; i++) {
      const a = Math.max(0, W.KITTY_RADIUS + A[i]), b = Math.max(0, W.KITTY_RADIUS + B[i]);
      if (b > a) return false;
      before += a; after += b;
    }
    return after < before;
  }
  function escapeSegment(x, z, tx, tz) {
    const n = Math.max(1, Math.ceil(Math.hypot(tx - x, tz - z) / 0.005));
    let px = x, pz = z;
    for (let i = 1; i <= n; i++) {
      const nx = x + (tx - x) * i / n, nz = z + (tz - z) * i / n;
      if (!outward(px, pz, nx, nz)) return false;
      px = nx; pz = nz;
    }
    return true;
  }
  function findEscape(x, z, radius) {
    return searchEscape(x, z, radius) || searchEscape(x, z, W.KITTY_RADIUS);
  }
  function searchEscape(x, z, radius) {
    for (let d = 0.02; d <= 0.24; d += 0.02) {
      for (let k = 0; k < 32; k++) {
        const a = k * Math.PI * 2 / 32, tx = x + Math.cos(a) * d, tz = z + Math.sin(a) * d;
        if (W.isFloorClear(tx, tz, radius) && escapeSegment(x, z, tx, tz)) return [[x, z], [tx, tz]];
      }
    }
    // Multi-point escape for narrow gaps: breadth-first search on a local 5 cm grid.
    prev.fill(-2);
    const start = R * K + R, queue = [start];
    const px = function (id) { return x + (id % K - R) * C; };
    const pz = function (id) { return z + (((id / K) | 0) - R) * C; };
    prev[start] = -1;
    for (let q = 0; q < queue.length; q++) {
      const id = queue[q], cx = px(id), cz = pz(id);
      if (W.isFloorClear(cx, cz, radius)) {
        const pts = [];
        for (let p = id; p !== -1; p = prev[p]) pts.unshift([px(p), pz(p)]);
        const out = [pts[0]];
        for (let a = 0; a < pts.length - 1; ) {
          let b = pts.length - 1;
          while (b > a + 1 && !escapeSegment(pts[a][0], pts[a][1], pts[b][0], pts[b][1])) b--;
          out.push(pts[b]); a = b;
        }
        return out;
      }
      for (const dir of dirs) {
        const i = id % K + dir[0], j = ((id / K) | 0) + dir[1], n = j * K + i;
        if (i < 0 || j < 0 || i >= K || j >= K || prev[n] !== -2) continue;
        if (!escapeSegment(cx, cz, px(n), pz(n))) continue;
        prev[n] = id; queue.push(n);
      }
    }
    return null;
  }
  function needsEscape(sx, sz) { return !planning && !W.isFloorClear(sx, sz, W.KITTY_RADIUS); }
  function reset() { escapeEnd = 0; }
  function plan(nav, sx, sz, tx, tz) {
    const route = findEscape(sx, sz, nav.radius);
    if (!route) { nav.count = 0; return false; }
    const end = route[route.length - 1];
    planning = true;
    const ok = nav.find(end[0], end[1], tx, tz);
    planning = false;
    if (!ok) { nav.count = 0; return false; }
    const rest = [];
    for (let i = nav.index; i < nav.count; i++) rest.push([nav.x[i], nav.z[i]]);
    const all = route.concat(rest);
    if (all.length > nav.max) { nav.count = 0; return false; }
    all.forEach(function (p, i) { nav.x[i] = p[0]; nav.z[i] = p[1]; });
    nav.count = all.length; nav.index = 1; escapeEnd = route.length - 1;
    stats.escapes++;
    return true;
  }
  function allowed(st, nx, nz, index) {
    if (W.isFloorClear(nx, nz, W.KITTY_RADIUS)) return true;
    return index <= escapeEnd && escapeEnd > 0 && outward(st.x, st.z, nx, nz);
  }
  function canSkip(st, navX, navZ, index) {
    return index > escapeEnd && W.isSegmentClear(st.x, st.z, navX, navZ, W.KITTY_RADIUS);
  }
  function begin(x, z) { targetX = x; targetZ = z; retries = 0; }
  function blocked(nav, st) {
    function usable(x, z) {
      if (!nav.find(st.x, st.z, x, z)) return false;
      if (W.isFloorClear(st.x, st.z, W.KITTY_RADIUS) &&
          !W.isSegmentClear(st.x, st.z, nav.x[nav.index], nav.z[nav.index], W.KITTY_RADIUS)) {
        if (nav.index !== 1 || !W.isSegmentClear(st.x, st.z, nav.x[0], nav.z[0], W.KITTY_RADIUS) ||
            Math.hypot(st.x - nav.x[0], st.z - nav.z[0]) < 1e-5) return false;
        nav.index = 0;
      }
      nav.destination();
      return true;
    }
    while (retries < 2) {
      retries++;
      if (retries === 1) {
        stats.replans++;
        if (usable(targetX, targetZ)) return true;
        continue;
      }
      const spots = W.FLOOR_SPOTS.slice().sort(function (a, b) {
        return Math.hypot(a.x - st.x, a.z - st.z) - Math.hypot(b.x - st.x, b.z - st.z);
      });
      for (const sp of spots) {
        if (Math.hypot(sp.x - st.x, sp.z - st.z) < 0.35 || Math.hypot(sp.x - targetX, sp.z - targetZ) < 0.35) continue;
        if (!usable(sp.x, sp.z)) continue;
        targetX = sp.x; targetZ = sp.z; stats.alternatives++;
        nav.label(sp.label);
        return true;
      }
    }
    nav.stop();
    return false;
  }

  window.APT_KITTY_UNSTUCK = { canSkip, needsEscape, reset, plan, allowed, begin, blocked, stats };
})();
