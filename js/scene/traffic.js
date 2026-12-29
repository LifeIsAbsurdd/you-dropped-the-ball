// Street traffic fleet spawner, wheel-arch fixer, breakdown lane routing, car poses, police flashes
(function () {
  "use strict";
  const S = window._YDTB_SCENE;
  const { MeshBuilder } = S;
const _STREET_CARS = [
  { laneX: 7.85,  dir:  1, speed: 4.2, offset: 25.8, body: [0.92, 0.72, 0.12], len: 2.35, w: 1.08, hBody: 0.56, hCab: 0.46, van: false }, // NYC Yellow Cab
  { laneX: 10.15, dir: -1, speed: 4.7, offset: 31.0, body: [0.74, 0.16, 0.14], len: 2.25, w: 1.06, hBody: 0.52, hCab: 0.44, van: false }, // Brick-Red Sedan
  { laneX: 7.85,  dir:  1, speed: 4.2, offset: 51.0, body: [0.20, 0.44, 0.68], len: 2.20, w: 1.04, hBody: 0.54, hCab: 0.45, van: false }, // Slate-Blue Hatchback
  { laneX: 10.15, dir: -1, speed: 4.7, offset: 56.0, body: [0.86, 0.84, 0.74], len: 2.65, w: 1.14, hBody: 0.64, hCab: 0.54, van: true  }, // Cream Delivery Van
  { laneX: 10.15, dir: -1, speed: 4.7, offset:  8.0, body: [0.18, 0.54, 0.36], len: 2.25, w: 1.05, hBody: 0.52, hCab: 0.44, van: false }, // Emerald Coupe
  { laneX: 7.85,  dir:  1, speed: 4.2, offset: 57.0, body: [0.04, 0.26, 0.86], len: 2.50, w: 1.16, hBody: 0.42, hCab: 0.34, van: false }, // Safe Max Sports Car
];
// v130CP5: All 22 Audited Safe Max Vehicle Builders (from /workspace/v130_cars/)
"use strict";


// =========================================================================
// v130CP5: ALL 22 AUDITED SAFE MAX VEHICLES + SHUFFLED-BAG SPAWNER + RANDOM PAINT + ANTI-CLIPPING
// =========================================================================
const _CAR_PALETTES = {
  civilian: [
    [0.54, 0.14, 0.16], // Burgundy
    [0.16, 0.30, 0.48], // Steel Blue
    [0.16, 0.34, 0.24], // Forest Green
    [0.72, 0.74, 0.77], // Silver
    [0.86, 0.85, 0.82], // Pearl White
    [0.20, 0.21, 0.24], // Charcoal
    [0.62, 0.48, 0.28], // Champagne Tan
    [0.24, 0.38, 0.42], // Slate Teal
    [0.74, 0.22, 0.16], // Cardinal Red
  ],
  vanFleet: [
    [0.90, 0.90, 0.88], // Classic White
    [0.82, 0.84, 0.87], // Light Silver
    [0.78, 0.85, 0.92], // Pale Fleet Blue
    [0.90, 0.87, 0.78], // Warm Cream
    [0.70, 0.73, 0.77], // Cool Slate
  ],
  sport: [
    [0.08, 0.32, 0.88], // Cobalt Blue
    [0.84, 0.12, 0.12], // Racing Red
    [0.94, 0.76, 0.08], // Canary Yellow
    [0.76, 0.78, 0.82], // Metallic Silver
    [0.10, 0.56, 0.26], // Emerald Green
    [0.92, 0.38, 0.08], // Burnt Orange
    [0.14, 0.15, 0.18], // Obsidian Black
    [0.92, 0.93, 0.95], // Pearl White
  ],
  muscle: [
    [0.76, 0.10, 0.14], // Crimson
    [0.10, 0.20, 0.46], // Midnight Blue
    [0.44, 0.14, 0.48], // Plum Crazy Purple
    [0.12, 0.34, 0.20], // Highland Green
    [0.88, 0.34, 0.08], // Hemi Orange
    [0.22, 0.23, 0.26], // Gunmetal
    [0.78, 0.62, 0.16], // Classic Gold
    [0.12, 0.12, 0.14], // Jet Black
  ],
  limo: [
    [0.11, 0.12, 0.14], // Executive Black
    [0.90, 0.90, 0.92], // Pearl White
    [0.64, 0.66, 0.70], // Metallic Silver
  ],
  camper: [
    [0.18, 0.64, 0.62], // Retro Turquoise
    [0.42, 0.58, 0.44], // Sage Green
    [0.84, 0.34, 0.28], // Coral Red
    [0.84, 0.66, 0.18], // Mustard Yellow
    [0.36, 0.62, 0.84], // Sky Blue
  ],
  tow: [
    [0.88, 0.56, 0.08], // Tow Amber
    [0.90, 0.74, 0.12], // Safety Yellow
    [0.76, 0.16, 0.14], // Tow Red
    [0.16, 0.38, 0.68], // Tow Blue
  ],
  beater: [
    [0.46, 0.16, 0.18], // Faded Burgundy
    [0.24, 0.40, 0.40], // Faded Teal
    [0.58, 0.52, 0.40], // Dull Tan
    [0.34, 0.38, 0.26], // Weathered Olive
    [0.26, 0.34, 0.46], // Muted Blue
  ],
};

// v130 WIP: wheel-arch Z-fighting fix (arch cutouts, >=0.026m clearance) + spoke/lug contrast, applied to all 22 live Safe Max builders.
const YDTB_WHEEL_FIX = (function () {

  // Wheel-arch clearance + spoke contrast post-processor for Safe Max street vehicles.
  const CLEAR = 0.026;      // minimum X clearance between body panels and tire outer face
  const ARCH_GAP = 0.014;   // radial gap of the cut around the tire

  const TIRE = [0.07, 0.075, 0.085];
  const isTireTri = (v, i) => [0, 13, 26].every(k => v[i + k + 8] === 16 && Math.abs(v[i + k + 9] - TIRE[0]) < 1e-4 && Math.abs(v[i + k + 10] - TIRE[1]) < 1e-4 && Math.abs(v[i + k + 11] - TIRE[2]) < 1e-4);

  function triList(v) { const T = []; for (let i = 0; i < v.length; i += 39) T.push(i); return T; }
  const P = (v, i, k) => [v[i + k * 13], v[i + k * 13 + 1], v[i + k * 13 + 2]];

  function findWheels(v) {
    const tris = triList(v).filter(i => isTireTri(v, i));
    const cent = tris.map(i => [0, 1, 2].map(k => (v[i + k] + v[i + 13 + k] + v[i + 26 + k]) / 3));
    const parent = tris.map((_, i) => i);
    const find = i => { while (parent[i] !== i) { parent[i] = parent[parent[i]]; i = parent[i]; } return i; };
    for (let a = 0; a < tris.length; a++) for (let b = a + 1; b < tris.length; b++) {
      const A = cent[a], B = cent[b];
      if (Math.sign(A[0]) !== Math.sign(B[0])) continue;
      if (Math.abs(A[0] - B[0]) < 0.3 && Math.abs(A[2] - B[2]) < 0.25 && Math.abs(A[1] - B[1]) < 0.45) parent[find(a)] = find(b);
    }
    const groups = new Map();
    tris.forEach((t, i) => { const r = find(i); if (!groups.has(r)) groups.set(r, []); groups.get(r).push(t); });
    const wheels = [];
    const bounds = (list) => {
      let xmin = 1e9, xmax = -1e9, ymin = 1e9, ymax = -1e9, zmin = 1e9, zmax = -1e9;
      for (const i of list) for (let k = 0; k < 3; k++) { const p = P(v, i, k); xmin = Math.min(xmin, p[0]); xmax = Math.max(xmax, p[0]); ymin = Math.min(ymin, p[1]); ymax = Math.max(ymax, p[1]); zmin = Math.min(zmin, p[2]); zmax = Math.max(zmax, p[2]); }
      return { xmin, xmax, ymin, ymax, zmin, zmax };
    };
    for (const g of groups.values()) {
      if (g.length < 12) continue; // tire-colored decals (limo door handles etc.)
      const b = bounds(g);
      if (b.ymin > 0.05) continue; // rear-mounted spare (axis along Z) — not a rolling road wheel
      // split dual/tandem wheels merged along Z
      const rEst = (b.ymax - b.ymin) / 2;
      let parts = [g];
      if (b.zmax - b.zmin > 2 * rEst * 1.25) {
        const zc = (b.zmin + b.zmax) / 2;
        parts = [g.filter((i, j) => { const c = [0,1,2].map(k => (v[i+k]+v[i+13+k]+v[i+26+k])/3); return c[2] >= zc; }), g.filter((i) => { const c = [0,1,2].map(k => (v[i+k]+v[i+13+k]+v[i+26+k])/3); return c[2] < zc; })];
      }
      for (const part of parts) {
        if (!part.length) continue;
        const bb = bounds(part);
        const cz = (bb.zmin + bb.zmax) / 2;
        let r = 0, cySum = 0, n = 0;
        for (const i of part) for (let k = 0; k < 3; k++) { const p = P(v, i, k); cySum += p[1]; n++; }
        // axle height: tire rests on y=0 -> cy = max radial... use (ymin+ymax)/2
        const cy = (bb.ymin + bb.ymax) / 2;
        for (const i of part) for (let k = 0; k < 3; k++) { const p = P(v, i, k); r = Math.max(r, Math.hypot(p[1] - cy, p[2] - cz)); }
        const side = (bb.xmin + bb.xmax) >= 0 ? 1 : -1;
        wheels.push({ side, cy, cz, r, xmin: bb.xmin, xmax: bb.xmax, xOut: side > 0 ? bb.xmax : bb.xmin, xIn: side > 0 ? bb.xmin : bb.xmax, tireTris: new Set(part) });
      }
    }
    return wheels;
  }

  function wheelOfVertexSet(v, i, wheels) {
    // returns wheel if triangle i belongs to that wheel assembly (tire/rim/hub/spokes/lugs)
    for (const w of wheels) {
      let ok = true;
      for (let k = 0; k < 3 && ok; k++) {
        const p = P(v, i, k);
        const xo = w.side > 0 ? p[0] : -p[0];
        const outMax = (w.side > 0 ? w.xmax : -w.xmin) + 0.03;
        const inMin = (w.side > 0 ? w.xmin : -w.xmax) - 0.012;
        if (xo > outMax || xo < inMin) ok = false;
        if (Math.hypot(p[1] - w.cy, p[2] - w.cz) > w.r + 0.006) ok = false;
      }
      if (ok) return w;
    }
    return null;
  }

  // ---- polygon clipping helpers (operate on vertices = arrays of 13 floats) ----
  function lerpV(a, b, t) { const o = new Array(a.length); for (let k = 0; k < a.length; k++) o[k] = a[k] + (b[k] - a[k]) * t; return o; }
  function distYZ(p, w) { return Math.hypot(p[1] - w.cy, p[2] - w.cz); }
  function segCircle(a, b, w, R) {
    // returns t values in (0,1) where segment crosses circle
    const ay = a[1] - w.cy, az = a[2] - w.cz, dy = b[1] - a[1], dz = b[2] - a[2];
    const A = dy * dy + dz * dz; if (A < 1e-14) return [];
    const B = 2 * (ay * dy + az * dz), C = ay * ay + az * az - R * R;
    const disc = B * B - 4 * A * C; if (disc <= 0) return [];
    const s = Math.sqrt(disc); const out = [];
    for (const t of [(-B - s) / (2 * A), (-B + s) / (2 * A)]) if (t > 1e-7 && t < 1 - 1e-7) out.push(t);
    return out.sort((x, y) => x - y);
  }
  function containsYZ(tri, w) {
    const s = (p1, p2, p3) => (p1[1] - p3[1]) * (p2[2] - p3[2]) - (p2[1] - p3[1]) * (p1[2] - p3[2]);
    const c = [0, w.cy, w.cz];
    const d1 = s(c, tri[0], tri[1]), d2 = s(c, tri[1], tri[2]), d3 = s(c, tri[2], tri[0]);
    const neg = d1 < 0 || d2 < 0 || d3 < 0, pos = d1 > 0 || d2 > 0 || d3 > 0;
    return !(neg && pos);
  }
  function triAreaYZ(t) { return Math.abs((t[1][1] - t[0][1]) * (t[2][2] - t[0][2]) - (t[2][1] - t[0][1]) * (t[1][2] - t[0][2])) / 2; }

  // Clip triangle to OUTSIDE circle. Returns list of polygons (arrays of verts).
  function clipOutside(tri, w, R, depth = 0) {
    const d = tri.map(p => distYZ(p, w));
    const inside = d.map(x => x < R - 1e-7);
    const cross = [0, 1, 2].some(e => segCircle(tri[e], tri[(e + 1) % 3], w, R).length > 0);
    if (!cross) {
      if (inside.every(Boolean)) return [];
      if (containsYZ(tri, w) && d.every(x => x >= R)) {
        // circle fully inside triangle -> split into 4 and recurse
        if (depth > 6) return [tri];
        const m01 = lerpV(tri[0], tri[1], 0.5), m12 = lerpV(tri[1], tri[2], 0.5), m20 = lerpV(tri[2], tri[0], 0.5);
        const subs = [[tri[0], m01, m20], [m01, tri[1], m12], [m20, m12, tri[2]], [m01, m12, m20]];
        return subs.flatMap(s => clipOutside(s, w, R, depth + 1));
      }
      return [tri];
    }
    // Build boundary path of outside portions, inserting arc points
    const path = [];
    const n = 3;
    for (let e = 0; e < n; e++) {
      const a = tri[e], b = tri[(e + 1) % n];
      const aIn = distYZ(a, w) < R - 1e-7;
      if (!aIn) path.push({ p: a, arc: false });
      const ts = segCircle(a, b, w, R);
      for (const t of ts) path.push({ p: lerpV(a, b, t), arc: true });
    }
    if (path.length < 3) return [];
    // Insert arc points between consecutive arc nodes that are connected through outside
    const out = [];
    for (let i = 0; i < path.length; i++) {
      const cur = path[i], nxt = path[(i + 1) % path.length];
      out.push(cur.p);
      if (cur.arc && nxt.arc) {
        // arc from cur to nxt is part of boundary only if the midpoint of the arc (short way) is outside the triangle? 
        // Boundary arc is the one outside the triangle interior. Determine by testing midpoint of chord vs triangle: if chord midpoint is inside triangle, the arc bulging... 
        const a0 = Math.atan2(cur.p[2] - w.cz, cur.p[1] - w.cy);
        const a1 = Math.atan2(nxt.p[2] - w.cz, nxt.p[1] - w.cy);
        let da = a1 - a0; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
        const midA = a0 + da / 2;
        const my = w.cy + Math.cos(midA) * R, mz = w.cz + Math.sin(midA) * R;
        // chord midpoint
        const chy = (cur.p[1] + nxt.p[1]) / 2, chz = (cur.p[2] + nxt.p[2]) / 2;
        const chordInsideTri = pointInTriYZ(chy, chz, tri);
        // If chord midpoint is inside the triangle, the region between chord and arc (toward center) is inside triangle -> the outside boundary follows the arc.
        // If chord midpoint is outside triangle, arc between them lies outside triangle -> not boundary.
        if (chordInsideTri && Math.abs(da) > 1e-4) {
          const steps = Math.max(1, Math.ceil(Math.abs(da) / (Math.PI / 7)));
          for (let s = 1; s < steps; s++) {
            const a = a0 + da * s / steps;
            const q = lerpV(cur.p, nxt.p, s / steps); // interpolate attributes
            q[1] = w.cy + Math.cos(a) * R; q[2] = w.cz + Math.sin(a) * R;
            out.push(q);
          }
        }
      }
    }
    return [out];
  }
  function pointInTriYZ(y, z, tri) {
    const s = (p1y, p1z, p2, p3) => (p1y - p3[1]) * (p2[2] - p3[2]) - (p2[1] - p3[1]) * (p1z - p3[2]);
    const d1 = s(y, z, tri[0], tri[1]), d2 = s(y, z, tri[1], tri[2]), d3 = s(y, z, tri[2], tri[0]);
    const neg = d1 < -1e-12 || d2 < -1e-12 || d3 < -1e-12, pos = d1 > 1e-12 || d2 > 1e-12 || d3 > 1e-12;
    return !(neg && pos);
  }

  function fixWheelArches(src, opts = {}) {
    const v = Array.from(src);
    const wheels = findWheels(v);
    const tris = triList(v);
    const owner = tris.map(i => wheelOfVertexSet(v, i, wheels));
    const out = [];
    const stats = { clipped: 0, wheels: wheels.length };
    const MAXE = 0.024;
    const yzLen = (a, b) => Math.hypot(a[1]-b[1], a[2]-b[2]);
    const conflicts = (tri, w) => {
      const cx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3;
      if (Math.sign(cx) !== w.side && Math.abs(cx) > 0.05) return false;
      if (triAreaYZ(tri) < 1e-10) return false;
      const R = w.r + ARCH_GAP;
      const ds = tri.map(p => distYZ(p, w));
      const overlap = ds.some(d => d < R) || containsYZ(tri, w) || [0,1,2].some(e => segCircle(tri[e], tri[(e+1)%3], w, R).length);
      if (!overlap) return false;
      const inSpan = tri.some(p => (w.side > 0 ? p[0] > w.xIn + 0.01 : p[0] < w.xIn - 0.01));
      if (!inSpan) return false;
      const outD = tri.map(p => w.side > 0 ? p[0] - w.xOut : w.xOut - p[0]);
      if (Math.max(...outD) <= -CLEAR) return false;
      return true;
    };
    const sub = (tri, depth, active) => {
      const ws = active.filter(w => conflicts(tri, w));
      if (!ws.length) return [tri];
      // Entirely outside every conflicting arch circle -> keep whole (no subdivision needed)
      const outsideAll = ws.every(w => {
        const R = w.r + ARCH_GAP;
        if (!tri.every(p => distYZ(p, w) >= R - 1e-9)) return false;
        if (containsYZ(tri, w)) return false;
        return ![0,1,2].some(e => segCircle(tri[e], tri[(e+1)%3], w, R).length);
      });
      if (outsideAll) return [tri];
      const cen = [0,1,2].map(k => (tri[0][k] + tri[1][k] + tri[2][k]) / 3);
      const insideAny = ws.some(w => distYZ(cen, w) < w.r + ARCH_GAP);
      const maxE = Math.max(yzLen(tri[0], tri[1]), yzLen(tri[1], tri[2]), yzLen(tri[2], tri[0]));
      if (maxE <= MAXE || depth > 12) return insideAny ? [] : [tri];
      const m01 = lerpV(tri[0], tri[1], 0.5), m12 = lerpV(tri[1], tri[2], 0.5), m20 = lerpV(tri[2], tri[0], 0.5);
      return [[tri[0], m01, m20], [m01, tri[1], m12], [m20, m12, tri[2]], [m01, m12, m20]].flatMap(t => sub(t, depth + 1, ws));
    };
    tris.forEach((i, ti) => {
      const tri0 = [0, 1, 2].map(k => Array.from(v.slice(i + k * 13, i + k * 13 + 13)));
      if (owner[ti]) { out.push(...tri0[0], ...tri0[1], ...tri0[2]); return; }
      const res = sub(tri0, 0, wheels);
      if (!(res.length === 1 && res[0] === tri0)) stats.clipped++;
      for (const t of res) out.push(...t[0], ...t[1], ...t[2]);
    });
    return { data: new Float32Array(out), wheels, stats };
  }
  function area3(t) {
    const u = [t[1][0]-t[0][0], t[1][1]-t[0][1], t[1][2]-t[0][2]], w = [t[2][0]-t[0][0], t[2][1]-t[0][1], t[2][2]-t[0][2]];
    return Math.hypot(u[1]*w[2]-u[2]*w[1], u[2]*w[0]-u[0]*w[2], u[0]*w[1]-u[1]*w[0]) / 2;
  }

  // Ear clipping in the YZ plane (handles concave arc bites).
  function earClip(poly) {
    let pts = poly.slice();
    // drop consecutive duplicates
    pts = pts.filter((p, i) => { const q = pts[(i + 1) % pts.length]; return Math.hypot(p[1]-q[1], p[2]-q[2]) > 1e-7 || Math.abs(p[0]-q[0]) > 1e-7; });
    if (pts.length < 3) return [];
    const area = pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[1] * q[2] - q[1] * p[2]; }, 0);
    if (area < 0) pts.reverse();
    const res = [];
    let guard = 0;
    const cross = (a, b, c) => (b[1]-a[1])*(c[2]-a[2]) - (b[2]-a[2])*(c[1]-a[1]);
    const inTri = (p, a, b, c) => {
      const d1 = cross(a, b, p), d2 = cross(b, c, p), d3 = cross(c, a, p);
      const neg = d1 < -1e-12 || d2 < -1e-12 || d3 < -1e-12, pos = d1 > 1e-12 || d2 > 1e-12 || d3 > 1e-12;
      return !(neg && pos);
    };
    while (pts.length > 3 && guard++ < 500) {
      let clipped = false;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[(i + pts.length - 1) % pts.length], b = pts[i], c = pts[(i + 1) % pts.length];
        if (cross(a, b, c) <= 1e-12) continue;
        let any = false;
        for (let j = 0; j < pts.length; j++) {
          if (j === i || j === (i + pts.length - 1) % pts.length || j === (i + 1) % pts.length) continue;
          if (inTri(pts[j], a, b, c)) { any = true; break; }
        }
        if (any) continue;
        res.push([a, b, c]); pts.splice(i, 1); clipped = true; break;
      }
      if (!clipped) break;
    }
    if (pts.length === 3) res.push([pts[0], pts[1], pts[2]]);
    else if (pts.length > 3) { for (let k = 1; k + 1 < pts.length; k++) res.push([pts[0], pts[k], pts[k+1]]); }
    return res;
  }

  // ---- spoke / lug contrast for solid single-color rims ----
  function addSpokeContrast(data, wheels) {
    const v = Array.from(data);
    const T = triList(v);
    const out = v.slice();
    let added = 0; const touched = [];
    for (const w of wheels) {
      const own = [];
      for (const i of T) {
        const ok = [0,1,2].every(k => { const p = P(v, i, k); const xo = w.side > 0 ? p[0] : -p[0]; return xo <= (w.side > 0 ? w.xmax : -w.xmin) + 0.03 && xo >= (w.side > 0 ? w.xmin : -w.xmax) - 0.012 && Math.hypot(p[1]-w.cy, p[2]-w.cz) <= w.r + 0.006; });
        if (ok) own.push(i);
      }
      const hasDarkDish = own.some(i => Math.abs(v[i+9]-0.05)<0.01 && Math.abs(v[i+10]-0.05)<0.01 && Math.abs(v[i+11]-0.06)<0.01);
      const hasLugs = own.some(i => Math.abs(v[i+9]-0.34)<0.01 && Math.abs(v[i+10]-0.35)<0.01);
      // outer face plane of rim dish: outermost non-tire side-facing wheel triangle
      let dishX = null, dishR = 0, capX = null, capR = 0;
      const sx = w.side;
      for (const i of own) {
        if (Math.abs(v[i+3]) < 0.5) continue;
        const tire = isTireTri(v, i);
        if (tire) continue;
        const xs = [0,1,2].map(k => v[i+k*13]);
        if (!xs.every(x => Math.abs(x - xs[0]) < 1e-5)) continue;
        const x = xs[0];
        let rmax = 0; for (let k=0;k<3;k++){ const p=P(v,i,k); rmax=Math.max(rmax, Math.hypot(p[1]-w.cy, p[2]-w.cz)); }
        const xo = sx*x;
        if (dishX === null || xo > sx*dishX + 1e-6) { dishX = x; dishR = rmax; }
        else if (Math.abs(x - dishX) < 1e-6) dishR = Math.max(dishR, rmax);
      }
      if (hasDarkDish || hasLugs || dishX === null) continue;
      // chrome hub cap?
      for (const i of own) {
        if (Math.abs(v[i+3]) < 0.5) continue;
        const xs = [0,1,2].map(k => v[i+k*13]);
        if (!xs.every(x => Math.abs(x - xs[0]) < 1e-5)) continue;
        if (sx*xs[0] > sx*dishX + 1e-6) { capX = xs[0]; let rmax=0; for (let k=0;k<3;k++){ const p=P(v,i,k); rmax=Math.max(rmax, Math.hypot(p[1]-w.cy,p[2]-w.cz)); } capR = Math.max(capR, rmax); }
      }
      const template = own[0];
      const base = Array.from(v.slice(template, template + 13));
      const nOut = [sx, 0, 0];
      const pushTri = (a, b, c, col) => {
        const tri = sx > 0 ? [a, b, c] : [a, c, b];
        for (const p of tri) {
          const q = base.slice();
          q[0]=p[0]; q[1]=p[1]; q[2]=p[2]; q[3]=nOut[0]; q[4]=0; q[5]=0; q[8]=16; q[9]=col[0]; q[10]=col[1]; q[11]=col[2]; q[12]=2;
          out.push(...q);
        }
        added++;
      };
      const xOutAbs = sx * w.xOut;
      if (capX !== null && sx*capX > xOutAbs - 0.004) {
        // solid chrome cap (police steelie): 5 dark lug dots just proud of the cap
        const xF = capX + sx*0.0025;
        const lugR = capR * 0.62, dot = capR * 0.17;
        for (let k=0;k<5;k++) {
          const a = -Math.PI/2 + k*Math.PI*2/5;
          const cyk = w.cy + Math.sin(a)*lugR, czk = w.cz + Math.cos(a)*lugR;
          for (let s=0;s<6;s++) {
            const b0 = s/6*Math.PI*2, b1 = (s+1)/6*Math.PI*2;
            pushTri([xF, cyk, czk], [xF, cyk + Math.sin(b0)*dot, czk + Math.cos(b0)*dot], [xF, cyk + Math.sin(b1)*dot, czk + Math.cos(b1)*dot], [0.08,0.085,0.095]);
          }
        }
        touched.push(`${w.side}@${w.cz.toFixed(2)} lugs`);
      } else {
        // solid alloy dish: 5 dark spoke slots between hub and rim edge
        const xF = dishX + sx*0.003;
        const rHub = Math.max(capR, dishR*0.30) + dishR*0.06;
        const rOuter = dishR * 0.90;
        const dark = [0.10, 0.105, 0.115];
        for (let k=0;k<5;k++) {
          const a = -Math.PI/2 + k*Math.PI*2/5 + Math.PI/5;
          const ca = Math.cos(a), sa = Math.sin(a);
          const tz = -sa, ty = ca;
          const wHub = dishR*0.11, wTip = dishR*0.20;
          const z0 = w.cz + ca*rHub, y0 = w.cy + sa*rHub;
          const z1 = w.cz + ca*rOuter, y1 = w.cy + sa*rOuter;
          const p0 = [xF, y0 + ty*wHub, z0 + tz*wHub];
          const p1 = [xF, y0 - ty*wHub, z0 - tz*wHub];
          const p2 = [xF, y1 - ty*wTip, z1 - tz*wTip];
          const p3 = [xF, y1 + ty*wTip, z1 + tz*wTip];
          pushTri(p0, p3, p2, dark); pushTri(p0, p2, p1, dark);
        }
        touched.push(`${w.side}@${w.cz.toFixed(2)} spokes`);
      }
    }
    return { data: new Float32Array(out), added, touched };
  }
  function prepareVehicleMesh(src) {
    const fixed = fixWheelArches(src);
    const sp = addSpokeContrast(fixed.data, findWheels(fixed.data));
    return { data: sp.data, wheels: fixed.wheels, spokesAdded: sp.added, touched: sp.touched };
  }

  // Tag wheel vertices with (axleY, axleZ, radius) and expand stride 13 -> 16 (adds aWheelTag vec3: axleY, axleZ, radius).
  function tagWheelVertices(data, yShift) {
    const wheels = findWheels(data);
    const n = data.length / 13;
    const out = new Float32Array(n * 16);
    const triOwner = [];
    for (let i = 0; i < data.length; i += 39) {
      let owner = null;
      for (const w of wheels) {
        let ok = true;
        for (let k = 0; k < 3 && ok; k++) {
          const o = i + k * 13;
          const x = data[o], y = data[o+1], z = data[o+2];
          const xo = w.side > 0 ? x : -x;
          if (xo > (w.side > 0 ? w.xmax : -w.xmin) + 0.03 || xo < (w.side > 0 ? w.xmin : -w.xmax) - 0.012) ok = false;
          if (Math.hypot(y - w.cy, z - w.cz) > w.r + 0.006) ok = false;
        }
        if (ok) { owner = w; break; }
      }
      for (let k = 0; k < 3; k++) {
        const si = i + k * 13, di = (i / 13 + k) * 16;
        for (let c = 0; c < 13; c++) out[di + c] = data[si + c];
        out[di + 1] += yShift;
        if (owner) { out[di + 13] = owner.cy + yShift; out[di + 14] = owner.cz; out[di + 15] = owner.r; }
        else { out[di + 13] = 0; out[di + 14] = 0; out[di + 15] = 0; }
      }

      triOwner.push(owner);
    }
    return { out, wheels };
  }

  return { prepareVehicleMesh, tagWheelVertices, findWheels };
})();
{
  const cache = new Map();
  const wrap = (fn) => function (...args) { const res = fn.apply(this, args); if (!res || !res.data) return res; let fixed = cache.get(res.data); if (!fixed) { fixed = YDTB_WHEEL_FIX.prepareVehicleMesh(res.data).data; cache.set(res.data, fixed); } const out = Object.assign({}, res); out.data = fixed; out.tris = fixed.length / 39; return out; };
  if (typeof buildCabSafeMax === 'function') { const w = wrap(buildCabSafeMax); buildCabSafeMax = w; if (typeof globalThis !== 'undefined') globalThis.buildCabSafeMax = w; }
  if (typeof buildPickupSafeMax === 'function') { const w = wrap(buildPickupSafeMax); buildPickupSafeMax = w; if (typeof globalThis !== 'undefined') globalThis.buildPickupSafeMax = w; }
  if (typeof buildBusSafeMax === 'function') { const w = wrap(buildBusSafeMax); buildBusSafeMax = w; if (typeof globalThis !== 'undefined') globalThis.buildBusSafeMax = w; }
  if (typeof buildSedanSafeMax === 'function') { const w = wrap(buildSedanSafeMax); buildSedanSafeMax = w; if (typeof globalThis !== 'undefined') globalThis.buildSedanSafeMax = w; }
  if (typeof buildDeliveryVanSafeMax === 'function') { const w = wrap(buildDeliveryVanSafeMax); buildDeliveryVanSafeMax = w; if (typeof globalThis !== 'undefined') globalThis.buildDeliveryVanSafeMax = w; }
  if (typeof buildSportsCarSafeMax === 'function') { const w = wrap(buildSportsCarSafeMax); buildSportsCarSafeMax = w; if (typeof globalThis !== 'undefined') globalThis.buildSportsCarSafeMax = w; }
  if (typeof buildTruckBoatSafeMax === 'function') { const w = wrap(buildTruckBoatSafeMax); buildTruckBoatSafeMax = w; if (typeof globalThis !== 'undefined') globalThis.buildTruckBoatSafeMax = w; }
  if (typeof buildFireTruckSafeMax === 'function') { const w = wrap(buildFireTruckSafeMax); buildFireTruckSafeMax = w; if (typeof globalThis !== 'undefined') globalThis.buildFireTruckSafeMax = w; }
  if (typeof buildIceCreamTruckSafeMax === 'function') { const w = wrap(buildIceCreamTruckSafeMax); buildIceCreamTruckSafeMax = w; if (typeof globalThis !== 'undefined') globalThis.buildIceCreamTruckSafeMax = w; }
  if (typeof buildMuscleCarSafeMax === 'function') { const w = wrap(buildMuscleCarSafeMax); buildMuscleCarSafeMax = w; if (typeof globalThis !== 'undefined') globalThis.buildMuscleCarSafeMax = w; }
  if (typeof buildAmbulanceSafeMax === 'function') { const w = wrap(buildAmbulanceSafeMax); buildAmbulanceSafeMax = w; if (typeof globalThis !== 'undefined') globalThis.buildAmbulanceSafeMax = w; }
  if (typeof buildTruckJetSkiSafeMax === 'function') { const w = wrap(buildTruckJetSkiSafeMax); buildTruckJetSkiSafeMax = w; if (typeof globalThis !== 'undefined') globalThis.buildTruckJetSkiSafeMax = w; }
  if (typeof buildGarbageTruckSafeMax === 'function') { const w = wrap(buildGarbageTruckSafeMax); buildGarbageTruckSafeMax = w; if (typeof globalThis !== 'undefined') globalThis.buildGarbageTruckSafeMax = w; }
  if (typeof buildFoodTruckSafeMax === 'function') { const w = wrap(buildFoodTruckSafeMax); buildFoodTruckSafeMax = w; if (typeof globalThis !== 'undefined') globalThis.buildFoodTruckSafeMax = w; }
  if (typeof buildSuvSafeMax === 'function') { const w = wrap(buildSuvSafeMax); buildSuvSafeMax = w; if (typeof globalThis !== 'undefined') globalThis.buildSuvSafeMax = w; }
  if (typeof buildStretchLimoSafeMax === 'function') { const w = wrap(buildStretchLimoSafeMax); buildStretchLimoSafeMax = w; if (typeof globalThis !== 'undefined') globalThis.buildStretchLimoSafeMax = w; }
  if (typeof buildMailTruckSafeMax === 'function') { const w = wrap(buildMailTruckSafeMax); buildMailTruckSafeMax = w; if (typeof globalThis !== 'undefined') globalThis.buildMailTruckSafeMax = w; }
  if (typeof buildConcreteMixerSafeMax === 'function') { const w = wrap(buildConcreteMixerSafeMax); buildConcreteMixerSafeMax = w; if (typeof globalThis !== 'undefined') globalThis.buildConcreteMixerSafeMax = w; }
  if (typeof buildCamperVanSafeMax === 'function') { const w = wrap(buildCamperVanSafeMax); buildCamperVanSafeMax = w; if (typeof globalThis !== 'undefined') globalThis.buildCamperVanSafeMax = w; }
  if (typeof buildHatchbackSafeMax === 'function') { const w = wrap(buildHatchbackSafeMax); buildHatchbackSafeMax = w; if (typeof globalThis !== 'undefined') globalThis.buildHatchbackSafeMax = w; }
  if (typeof buildTowTruckSafeMax === 'function') { const w = wrap(buildTowTruckSafeMax); buildTowTruckSafeMax = w; if (typeof globalThis !== 'undefined') globalThis.buildTowTruckSafeMax = w; }
  if (typeof buildBeaterSedanSafeMax === 'function') { const w = wrap(buildBeaterSedanSafeMax); buildBeaterSedanSafeMax = w; if (typeof globalThis !== 'undefined') globalThis.buildBeaterSedanSafeMax = w; }
}

const _STREET_FLEET_SPEC = [
  // Live 6 (audited)
  { id: "cab",          name: "Yellow Cab",             fn: () => buildCabSafeMax(),            paintable: false, halfLen: 1.23, front: 1.23, rear: -1.22, hx: 0.36, tx: 0.36, beamLen: 3.80, tailLen: 1.70, nearHW: 0.24, farHW: 1.02, tailNear: 0.28, tailFar: 0.62 },
  { id: "sedan",        name: "Commuter Sedan",         fn: (p) => buildSedanSafeMax(p),        paintable: true,  palette: "civilian", halfLen: 1.22, front: 1.22, rear: -1.21, hx: 0.34, tx: 0.36, beamLen: 3.70, tailLen: 1.65, nearHW: 0.23, farHW: 0.98, tailNear: 0.27, tailFar: 0.58 },
  { id: "pickup",       name: "Pickup Truck",           fn: (p) => buildPickupSafeMax(p),       paintable: true,  palette: "civilian", halfLen: 1.40, front: 1.31, rear: -1.40, hx: 0.38, tx: 0.40, beamLen: 3.90, tailLen: 1.75, nearHW: 0.25, farHW: 1.05, tailNear: 0.30, tailFar: 0.64 },
  { id: "van",          name: "Box Delivery Van",       fn: (p) => buildDeliveryVanSafeMax(p),  paintable: true,  palette: "vanFleet", halfLen: 1.58, front: 1.51, rear: -1.58, hx: 0.38, tx: 0.42, beamLen: 3.85, tailLen: 1.75, nearHW: 0.25, farHW: 1.05, tailNear: 0.30, tailFar: 0.66 },
  { id: "bus",          name: "NYC City Bus",           fn: () => buildBusSafeMax(),            paintable: false, halfLen: 2.27, front: 2.27, rear: -2.25, hx: 0.46, tx: 0.49, beamLen: 4.20, tailLen: 1.90, nearHW: 0.28, farHW: 1.15, tailNear: 0.34, tailFar: 0.74 },
  { id: "sport",        name: "Sports Car",             fn: (p) => buildSportsCarSafeMax(p),    paintable: true,  palette: "sport",    halfLen: 1.36, front: 1.34, rear: -1.36, hx: 0.40, tx: 0.40, beamLen: 3.55, tailLen: 1.60, nearHW: 0.22, farHW: 0.94, tailNear: 0.26, tailFar: 0.56 },
  // Batch 1
  { id: "boat_truck",   name: "Truck Towing a Boat",    fn: (p) => buildTruckBoatSafeMax(p),    paintable: true,  palette: "civilian", halfLen: 3.05, front: 3.05, rear: -3.05, hx: 0.44, tx: 0.42, beamLen: 4.00, tailLen: 1.75, nearHW: 0.26, farHW: 1.08, tailNear: 0.28, tailFar: 0.64 },
  { id: "fire_truck",   name: "NYC Fire Truck",         fn: () => buildFireTruckSafeMax(),      paintable: false, halfLen: 2.12, front: 2.12, rear: -2.12, hx: 0.48, tx: 0.48, beamLen: 4.25, tailLen: 1.90, nearHW: 0.28, farHW: 1.16, tailNear: 0.34, tailFar: 0.74 },
  { id: "ice_cream",    name: "Ice Cream Truck",        fn: () => buildIceCreamTruckSafeMax(),  paintable: false, halfLen: 1.85, front: 1.85, rear: -1.85, hx: 0.44, tx: 0.46, beamLen: 3.90, tailLen: 1.75, nearHW: 0.26, farHW: 1.08, tailNear: 0.30, tailFar: 0.68 },
  { id: "muscle",       name: "Classic Muscle Car",     fn: (p) => buildMuscleCarSafeMax(p),    paintable: true,  palette: "muscle",   halfLen: 1.41, front: 1.41, rear: -1.41, hx: 0.42, tx: 0.42, beamLen: 3.70, tailLen: 1.65, nearHW: 0.24, farHW: 1.00, tailNear: 0.28, tailFar: 0.60 },
  { id: "ambulance",    name: "NYC Ambulance",          fn: () => buildAmbulanceSafeMax(),      paintable: false, halfLen: 2.19, front: 2.19, rear: -2.19, hx: 0.45, tx: 0.48, beamLen: 4.10, tailLen: 1.85, nearHW: 0.27, farHW: 1.12, tailNear: 0.32, tailFar: 0.72 },
  // Batch 2
  { id: "jetski_truck", name: "Truck Towing a Jet Ski", fn: (p) => buildTruckJetSkiSafeMax(p),  paintable: true,  palette: "civilian", halfLen: 2.61, front: 2.61, rear: -2.61, hx: 0.44, tx: 0.40, beamLen: 4.00, tailLen: 1.70, nearHW: 0.26, farHW: 1.08, tailNear: 0.28, tailFar: 0.62 },
  { id: "garbage",      name: "NYC Garbage Truck",      fn: () => buildGarbageTruckSafeMax(),   paintable: false, halfLen: 2.34, front: 2.34, rear: -2.34, hx: 0.50, tx: 0.52, beamLen: 4.20, tailLen: 1.90, nearHW: 0.28, farHW: 1.16, tailNear: 0.34, tailFar: 0.74 },
  { id: "food_truck",   name: "Food/Taco Truck",        fn: () => buildFoodTruckSafeMax(),      paintable: false, halfLen: 1.91, front: 1.91, rear: -1.91, hx: 0.45, tx: 0.46, beamLen: 3.90, tailLen: 1.75, nearHW: 0.26, farHW: 1.08, tailNear: 0.30, tailFar: 0.68 },
  { id: "suv",          name: "Urban SUV 4x4",          fn: (p) => buildSuvSafeMax(p),          paintable: true,  palette: "civilian", halfLen: 2.01, front: 2.01, rear: -2.01, hx: 0.46, tx: 0.46, beamLen: 4.00, tailLen: 1.80, nearHW: 0.26, farHW: 1.10, tailNear: 0.31, tailFar: 0.68 },
  { id: "limo",         name: "Stretch Limousine",      fn: (p) => buildStretchLimoSafeMax(p),  paintable: true,  palette: "limo",     halfLen: 2.28, front: 2.28, rear: -2.28, hx: 0.42, tx: 0.44, beamLen: 3.90, tailLen: 1.75, nearHW: 0.25, farHW: 1.06, tailNear: 0.30, tailFar: 0.64 },
  // Batch 3
  { id: "mail_truck",   name: "Postal Mail Truck",      fn: () => buildMailTruckSafeMax(),      paintable: false, halfLen: 1.83, front: 1.83, rear: -1.83, hx: 0.42, tx: 0.44, beamLen: 3.85, tailLen: 1.75, nearHW: 0.25, farHW: 1.05, tailNear: 0.30, tailFar: 0.66 },
  { id: "mixer",        name: "Concrete Mixer",         fn: () => buildConcreteMixerSafeMax(),  paintable: false, halfLen: 2.46, front: 2.46, rear: -2.46, hx: 0.48, tx: 0.50, beamLen: 4.20, tailLen: 1.90, nearHW: 0.28, farHW: 1.16, tailNear: 0.34, tailFar: 0.74 },
  { id: "camper",       name: "Vintage Camper Van",     fn: (p) => buildCamperVanSafeMax(p),    paintable: true,  palette: "camper",   halfLen: 1.88, front: 1.88, rear: -1.88, hx: 0.44, tx: 0.44, beamLen: 3.85, tailLen: 1.75, nearHW: 0.25, farHW: 1.05, tailNear: 0.30, tailFar: 0.66 },
  { id: "hatchback",    name: "City Hatchback",         fn: (p) => buildHatchbackSafeMax(p),    paintable: true,  palette: "civilian", halfLen: 1.71, front: 1.71, rear: -1.71, hx: 0.42, tx: 0.42, beamLen: 3.70, tailLen: 1.65, nearHW: 0.24, farHW: 1.00, tailNear: 0.28, tailFar: 0.60 },
  { id: "tow_truck",    name: "Flatbed Tow Truck",      fn: (p) => buildTowTruckSafeMax(p),     paintable: true,  palette: "tow",      halfLen: 2.80, front: 2.80, rear: -2.80, hx: 0.46, tx: 0.48, beamLen: 4.10, tailLen: 1.85, nearHW: 0.27, farHW: 1.12, tailNear: 0.32, tailFar: 0.72 },
  // Variant
  { id: "beater",       name: "Beat-Up Commuter Sedan", fn: (p) => buildBeaterSedanSafeMax(p),  paintable: true,  palette: "beater",   halfLen: 1.26, front: 1.22, rear: -1.26, hx: 0.34, tx: 0.36, beamLen: 3.60, tailLen: 1.60, nearHW: 0.23, farHW: 0.96, tailNear: 0.27, tailFar: 0.58 },
  // Vehicle #23
  { id: "police_car",   name: "NYC Police Car",         fn: () => buildPoliceCarSafeMax(),      paintable: false, halfLen: 1.35, front: 1.35, rear: -1.25, hx: 0.38, tx: 0.40, beamLen: 3.75, tailLen: 1.65, nearHW: 0.24, farHW: 1.00, tailNear: 0.28, tailFar: 0.60 },
];

// v130cp8: street-vehicle scale vs across-the-street storefront door.
// Door reference doorH = 1.82 (sidewalk yWalk up to the top of the wooden door panel at yWalk + 1.82).
// Sedan roof = 1.075 -> target 0.68 * 1.82 = 1.2376 -> scale 1.151.
const _STREET_CAR_SCALE = 1.15;
const _STREET_SPEED_MULT = {
  cab: 1.02, sedan: 1.00, pickup: 0.96, van: 0.714, bus: 0.714, sport: 1.25,
  boat_truck: 0.714, fire_truck: 0.95, ice_cream: 0.714, muscle: 1.15, ambulance: 1.08,
  jetski_truck: 0.714, garbage: 0.714, food_truck: 0.714, suv: 1.00, limo: 0.86,
  mail_truck: 0.86, mixer: 0.714, camper: 0.86, hatchback: 1.00, tow_truck: 0.714,
  beater: 0.92, police_car: 1.05,
};
for (const sp of _STREET_FLEET_SPEC) {
  sp.speedMult = _STREET_SPEED_MULT[sp.id] != null ? _STREET_SPEED_MULT[sp.id] : 1.0;
  // Scale spacing extents with the render scale so anti-clipping & following stay correct.
  sp.halfLen *= _STREET_CAR_SCALE;
  sp.front *= _STREET_CAR_SCALE;
  sp.rear *= _STREET_CAR_SCALE;
}

const _STREET_FLEET_LOCAL = new Array(_STREET_FLEET_SPEC.length);
function buildFleetModelMesh(modelIdx) {
  if (_STREET_FLEET_LOCAL[modelIdx]) return _STREET_FLEET_LOCAL[modelIdx];
  const spec = _STREET_FLEET_SPEC[modelIdx] || _STREET_FLEET_SPEC[0];
  const STREET_Y = -2.65;
  let data;
  if (spec.paintable) {
    // Exact paint-diff tagging: compare two probe paints so ONLY painted body vertices get style=5!
    const a = spec.fn([0.60, 0.60, 0.60]).data;
    const b = spec.fn([0.30, 0.30, 0.30]).data;
    data = new Float32Array(a.length);
    for (let i = 0; i < a.length; i += 13) {
      for (let k = 0; k < 13; k++) data[i + k] = a[i + k];
      if (a[i + 8] === 16) {
        const dr = a[i + 9] - b[i + 9];
        const dg = a[i + 10] - b[i + 10];
        const db = a[i + 11] - b[i + 11];
        if (Math.abs(dr) + Math.abs(dg) + Math.abs(db) > 0.04) {
          const slope = Math.max(0.55, Math.min(1.25, ((dr + dg + db) / 3) / 0.30));
          data[i + 9] = slope;
          data[i + 10] = slope;
          data[i + 11] = slope;
          data[i + 12] = 5; // MAT 16 style=5 -> multiplied by uCarPaint in fragment shader
        }
      }
    }
  } else {
    const src = spec.fn().data;
    data = new Float32Array(src.length);
    for (let i = 0; i < src.length; i += 13) {
      for (let k = 0; k < 13; k++) data[i + k] = src[i + k];
    }
  }
  // v130cp8: uniform street-vehicle scale-up (door-relative). Applied before wheel tagging so axle + radius scale too.
  if (_STREET_CAR_SCALE !== 1) {
    for (let i = 0; i < data.length; i += 13) { data[i] *= _STREET_CAR_SCALE; data[i + 1] *= _STREET_CAR_SCALE; data[i + 2] *= _STREET_CAR_SCALE; }
  }
  // GPU wheel spin: expand to 16 floats/vertex, append aWheelTag (axleY, axleZ, radius); applies STREET_Y.
  data = YDTB_WHEEL_FIX.tagWheelVertices(data, STREET_Y).out;
  _STREET_FLEET_LOCAL[modelIdx] = data;
  // Exact empirical geometry bounds in final scaled space (for flush lens anchoring & uCarLights)
  let minZ = Infinity, maxZ = -Infinity, maxAbsX = 0;
  const lySpec = _FLEET_LIGHT_Y[spec.id] || [0.50, 0.54];
  const hyScaled = lySpec[0] * _STREET_CAR_SCALE;
  const tyScaled = lySpec[1] * _STREET_CAR_SCALE;
  for (let i = 0; i < data.length; i += 16) {
    const vx = Math.abs(data[i]);
    const vz = data[i + 2];
    if (vz < minZ) minZ = vz;
    if (vz > maxZ) maxZ = vz;
    if (vx > maxAbsX) maxAbsX = vx;
  }
  let frontFaceZ = -Infinity, rearFaceZ = Infinity;
  let frontMaxX = 0, rearMaxX = 0;
  for (let i = 0; i < data.length; i += 16) {
    const vx = Math.abs(data[i]);
    const vy = data[i + 1] - STREET_Y;
    const vz = data[i + 2];
    if (vy >= Math.max(0.18, hyScaled - 0.32) && vy <= hyScaled + 0.32 && vz >= maxZ - 0.28) {
      if (vz > frontFaceZ) frontFaceZ = vz;
      if (vx > frontMaxX) frontMaxX = vx;
    }
    if (vy >= Math.max(0.18, tyScaled - 0.32) && vy <= tyScaled + 0.32 && vz <= minZ + 0.28) {
      if (vz < rearFaceZ) rearFaceZ = vz;
      if (vx > rearMaxX) rearMaxX = vx;
    }
  }
  if (!isFinite(frontFaceZ)) frontFaceZ = maxZ;
  if (!isFinite(rearFaceZ)) rearFaceZ = minZ;
  const hxScaled = Math.min(spec.hx * _STREET_CAR_SCALE, Math.max(0.28, (frontMaxX || maxAbsX) - 0.14));
  const txScaled = Math.min(spec.tx * _STREET_CAR_SCALE, Math.max(0.28, (rearMaxX || maxAbsX) - 0.14));
  _STREET_FLEET_BOUNDS[modelIdx] = {
    id: spec.id,
    minZ, maxZ,
    frontFaceZ, rearFaceZ,
    halfW: Math.max(0.55, maxAbsX),
    hx: hxScaled, tx: txScaled,
    hy: hyScaled, ty: tyScaled,
  };
  return data;
}
const _STREET_FLEET_BOUNDS = new Array(_STREET_FLEET_SPEC.length);
function getFleetLightBounds(modelIdx) {
  if (!_STREET_FLEET_BOUNDS[modelIdx]) buildFleetModelMesh(modelIdx);
  return _STREET_FLEET_BOUNDS[modelIdx];
}

const _FLEET_LIGHT_Y = {
  cab: [0.46, 0.49], sedan: [0.45, 0.48], beater: [0.45, 0.48], police_car: [0.46, 0.49],
  sport: [0.43, 0.48], muscle: [0.43, 0.47], hatchback: [0.46, 0.50], limo: [0.50, 0.52],
  pickup: [0.51, 0.62], van: [0.54, 0.57], suv: [0.66, 0.72], camper: [0.52, 0.56],
  ice_cream: [0.50, 0.58], food_truck: [0.50, 0.58], mail_truck: [0.56, 0.54], ambulance: [0.55, 0.66],
  boat_truck: [0.54, 0.40], jetski_truck: [0.54, 0.40], tow_truck: [0.56, 0.54],
  bus: [0.60, 0.64], fire_truck: [0.76, 0.70], garbage: [0.74, 0.76], mixer: [0.76, 0.62],
};

function buildFleetLightMesh(modelIdx) {
  const b = getFleetLightBounds(modelIdx);
  const m = new MeshBuilder();
  const STREET_Y = -2.65;

  // Coordinates are already in FINAL scaled model space (zero second _STREET_CAR_SCALE pass!).
  // Headlight/taillight halos sit 0.018 m proud of the exact empirical front/rear mesh face.
  const zFront = b.frontFaceZ;
  const zRear = b.rearFaceZ;
  const hy = b.hy + STREET_Y;
  const ty = b.ty + STREET_Y;
  const yFloor = STREET_Y + 0.06;

  // Soft additive colors (MAT 10: vExtra.w - 2.0 = peak alpha; < 2.70 stays night/low-vis only)
  const beamHorizCol = [1.00, 0.93, 0.75, 2.14];
  const beamVertCol  = [1.00, 0.93, 0.75, 2.12];
  const lensHaloCol  = [1.00, 0.95, 0.80, 2.58];
  const tailHaloCol  = [1.00, 0.12, 0.07, 2.62];

  // Short, subtle, ultra-soft volumetric air beam right at the headlight lens (ZERO floor-cone polygons!)
  const airLen = Math.max(1.85, Math.min(2.65, (b.hy - 0.05) / 0.24));

  for (const sx of [-1, 1]) {
    const cx = sx * b.hx;
    const zLens = zFront + 0.014;
    const zTip = zLens + airLen;
    // cp20: level the air-beam pitch so it projects forward ahead of the lens instead of diving into the asphalt at the bumper
    const yTip = Math.max(yFloor, hy - airLen * 0.045);
    const spread = sx * 0.14;

    // A1. Subtle angled 3D volumetric headlight air beam — horizontal feathered ribbon (2 tris)
    m.addQuad(
      [cx - 0.14, hy, zLens],
      [cx + 0.14, hy, zLens],
      [cx + spread + 0.54, yTip, zTip],
      [cx + spread - 0.54, yTip, zTip],
      [0, 0], [1, 0], [1, 1], [0, 1],
      10, beamHorizCol, [0, 1, 0]
    );

    // A2. Subtle angled 3D volumetric headlight air beam — vertical side-profile feathered ribbon (2 tris)
    m.addQuad(
      [cx, hy - 0.10, zLens],
      [cx, hy + 0.10, zLens],
      [cx + spread * 0.80, yTip + 0.44, zTip],
      [cx + spread * 0.80, yTip - 0.04, zTip],
      [0, 0], [1, 0], [1, 1], [0, 1],
      10, beamVertCol, [sx, 0, 0]
    );

    // A3. Warm-white headlight lens emissive halo flush on the actual front housing (2 tris)
    const zHalo = zFront + 0.018;
    m.addQuad(
      [cx - 0.23, hy - 0.13, zHalo],
      [cx + 0.23, hy - 0.13, zHalo],
      [cx + 0.23, hy + 0.27, zHalo],
      [cx - 0.23, hy + 0.27, zHalo],
      [0, 0], [1, 0], [1, 1], [0, 1],
      10, lensHaloCol, [0, 0, 1]
    );

    // C1. Crimson taillight lens emissive halo flush on the actual rear housing (2 tris)
    const tx = sx * b.tx;
    const zTailHalo = zRear - 0.018;
    m.addQuad(
      [tx - 0.23, ty - 0.13, zTailHalo],
      [tx + 0.23, ty - 0.13, zTailHalo],
      [tx + 0.23, ty + 0.27, zTailHalo],
      [tx - 0.23, ty + 0.27, zTailHalo],
      [0, 0], [1, 0], [1, 1], [0, 1],
      10, tailHaloCol, [0, 0, -1]
    );
  }
  return m.toFloat32();
}

// Fisher-Yates shuffled-bag spawner (all 23 models, no back-to-back repeats across bag boundaries)
let _fleetBag = [];
let _fleetLastDrawn = -1;
function drawNextFleetModel() {
  if (_fleetBag.length === 0) {
    _fleetBag = [];
    for (let i = 0; i < _STREET_FLEET_SPEC.length; i++) _fleetBag.push(i);
    for (let i = _fleetBag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = _fleetBag[i]; _fleetBag[i] = _fleetBag[j]; _fleetBag[j] = tmp;
    }
    // Avoid back-to-back repeat across bag boundary (pop takes from end)
    if (_fleetBag.length > 1 && _fleetBag[_fleetBag.length - 1] === _fleetLastDrawn) {
      const swapIdx = Math.floor(Math.random() * (_fleetBag.length - 1));
      const tmp = _fleetBag[_fleetBag.length - 1];
      _fleetBag[_fleetBag.length - 1] = _fleetBag[swapIdx];
      _fleetBag[swapIdx] = tmp;
    }
  }
  const idx = _fleetBag.pop();
  _fleetLastDrawn = idx;
  return idx;
}

function pickFleetPaint(modelIdx) {
  const spec = _STREET_FLEET_SPEC[modelIdx];
  if (!spec || !spec.paintable) return [1.0, 1.0, 1.0];
  const pal = _CAR_PALETTES[spec.palette] || _CAR_PALETTES.civilian;
  const base = pal[Math.floor(Math.random() * pal.length)];
  // Subtle +/-4% organic variation so two same-palette cars feel distinct
  const jitter = () => (Math.random() - 0.5) * 0.04;
  return [
    Math.max(0.06, Math.min(0.98, base[0] + jitter())),
    Math.max(0.06, Math.min(0.98, base[1] + jitter())),
    Math.max(0.06, Math.min(0.98, base[2] + jitter())),
  ];
}

// 6 lean active street slots (3 on +Z lane x=7.85, 3 on -Z lane x=10.15) — identical draw-call budget
const _STREET_SLOTS = [
  { laneX: 7.85,  dir:  1, speed: 4.2, z: -18.0, modelIdx: 0, paint: [1, 1, 1] },
  { laneX: 7.85,  dir:  1, speed: 4.2, z:   8.0, modelIdx: 1, paint: [1, 1, 1] },
  { laneX: 7.85,  dir:  1, speed: 4.2, z:  34.0, modelIdx: 2, paint: [1, 1, 1] },
  { laneX: 10.15, dir: -1, speed: 4.7, z: -12.0, modelIdx: 3, paint: [1, 1, 1] },
  { laneX: 10.15, dir: -1, speed: 4.7, z:  14.0, modelIdx: 4, paint: [1, 1, 1] },
  { laneX: 10.15, dir: -1, speed: 4.7, z:  40.0, modelIdx: 5, paint: [1, 1, 1] },
];
// v130cp8: per-vehicle speed profiles. slot.baseSpeed = lane cruising speed of a 1.00x car.
const _STREET_SPEED_SCALE = 5.63 / 4.45; // v130cp11: regular-car lane average ~5.63 m/s (~12.6 mph); lanes 4.2 and 4.7
function _streetSpeedMultFor(s) {
  const spec = _STREET_FLEET_SPEC[s.modelIdx] || _STREET_FLEET_SPEC[0];
  if (spec.id === "police_car" && s.policeLightsOn) return 1.44; // v130cp11: lights on, +15% over sports car
  return spec.speedMult != null ? spec.speedMult : 1.0;
}
function _streetAssignModel(s, mIdx, policeOverride) {
  s._bdPass = 0; s._nudgeX = 0; s._yawOff = 0;
  s.modelIdx = mIdx;
  s.paint = pickFleetPaint(mIdx);
  const spec = _STREET_FLEET_SPEC[mIdx];
  if (spec && spec.id === "police_car") {
    // 25% of normal-traffic police cars run lights; events may force via override.
    s.policeLightsOn = (typeof policeOverride === "boolean") ? policeOverride : (Math.random() < 0.25);
  } else {
    s.policeLightsOn = false;
  }
  s.speedMult = _streetSpeedMultFor(s);
  s.targetSpeed = s.baseSpeed * s.speedMult;
  s.speed = s.targetSpeed;
  s.blockedRatio = 1;
}
for (let i = 0; i < _STREET_SLOTS.length; i++) {
  const sl = _STREET_SLOTS[i];
  sl.baseSpeed = sl.speed * _STREET_SPEED_SCALE; // v130cp9: +25% overall street speed (user t2451u)
  sl.wheelDist = 0;
  _streetAssignModel(sl, drawNextFleetModel());
}

const _STREET_CAR_POSE_X = new Float32Array(_STREET_SLOTS.length);
const _STREET_CAR_POSE_Z = new Float32Array(_STREET_SLOTS.length);
const _STREET_CAR_POSE_YAW = new Float32Array(_STREET_SLOTS.length);
const _STREET_CAR_MODEL_IDX = new Int32Array(_STREET_SLOTS.length);
const _STREET_CAR_PAINT = new Float32Array(_STREET_SLOTS.length * 3);

let _streetLastNow = null;
let _streetTestFreeze = false;

function _enforceLaneClearance(slotIdx) {
  const s = _STREET_SLOTS[slotIdx];
  const hlS = _STREET_FLEET_SPEC[s.modelIdx].halfLen;
  const minGap = 5.5; // bumper-to-bumper safety margin even for 6.1m Boat Truck
  for (let j = 0; j < _STREET_SLOTS.length; j++) {
    if (j === slotIdx) continue;
    const o = _STREET_SLOTS[j];
    if (o.dir !== s.dir || o.active === false) continue;
    const hlO = _STREET_FLEET_SPEC[o.modelIdx].halfLen;
    const req = hlS + hlO + minGap;
    if (s.dir > 0) {
      // Spawning at low Z moving +Z: stay behind any car near spawn edge
      if (o.z - s.z < req && o.z >= s.z - req) {
        s.z = Math.min(s.z, o.z - req);
      }
    } else {
      // Spawning at high Z moving -Z: stay behind any car near spawn edge
      if (s.z - o.z < req && s.z >= o.z - req) {
        s.z = Math.max(s.z, o.z + req);
      }
    }
  }
}

function _syncSlotPoseBuffers() {
  for (let i = 0; i < _STREET_SLOTS.length; i++) {
    const s = _STREET_SLOTS[i];
    _STREET_CAR_POSE_X[i] = s.laneX + (s._nudgeX || 0);
    _STREET_CAR_POSE_Z[i] = s.z;
    _STREET_CAR_POSE_YAW[i] = (s.dir < 0 ? Math.PI : 0) + (s._yawOff || 0);
    _STREET_CAR_MODEL_IDX[i] = s.modelIdx;
    _STREET_CAR_PAINT[i * 3] = s.paint[0];
    _STREET_CAR_PAINT[i * 3 + 1] = s.paint[1];
    _STREET_CAR_PAINT[i * 3 + 2] = s.paint[2];
  }
}
_syncSlotPoseBuffers();

function getStreetCarCount() { return _STREET_SLOTS.length; }
function getFleetModelCount() { return _STREET_FLEET_SPEC.length; }
function getFleetNames() { return _STREET_FLEET_SPEC.map(s => s.name); }
function buildStreetCarLocalMesh(modelIdx) { return buildFleetModelMesh(modelIdx); }
function buildStreetCarLightLocalMesh(modelIdx) { return buildFleetLightMesh(modelIdx); }


// ===== v130cp17: Event 4 breakdown — lane block, queue, oncoming-gap S-curve go-around =====
// Measured mesh half-extents (world metres, 1.15 scale baked) per fleet model.
const _BD_MESH_HL = [1.410, 1.398, 1.610, 1.817, 2.608, 1.566, 3.506, 2.432, 2.122, 1.617, 2.519, 2.997, 2.686, 2.192, 2.308, 2.622, 2.107, 2.828, 2.156, 1.971, 3.222, 1.452, 1.547];
const _BD_MESH_HW = [0.707, 0.690, 0.713, 0.805, 0.920, 0.851, 0.874, 0.920, 1.058, 0.897, 0.897, 0.874, 0.989, 1.196, 0.966, 0.874, 0.897, 0.978, 0.920, 0.920, 0.943, 0.690, 0.690];
const _BD_PASS_LANE_X = 7.85;     // opposite (+Z) lane centre
const _BD_BLOCK_LANE_X = 10.15;   // blocked (-Z) lane centre
let _bdHoldZone = null;           // keeps the corridor alive until every passing car has merged back
function _bdHL(s) { return _BD_MESH_HL[s.modelIdx] || 1.6; }
function _bdHW(s) { return _BD_MESH_HW[s.modelIdx] || 0.9; }
function _bdSmooth(t) { t = t < 0 ? 0 : (t > 1 ? 1 : t); return t * t * (3 - 2 * t); }

// Lateral offset (relative to blocked lane centre) and heading for a -Z car whose centre is at z.
function _bdPathAt(z, P) {
  const span = P.shiftLen;
  let lat = 0, dlat = 0; // dlat = d(offset)/dz
  const full = _BD_PASS_LANE_X - _BD_BLOCK_LANE_X;
  if (z >= P.zOutStart) { lat = 0; dlat = 0; }
  else if (z > P.zOutEnd) {
    const u = (P.zOutStart - z) / span;
    lat = full * _bdSmooth(u);
    dlat = full * (6 * u * (1 - u)) * (-1 / span);
  } else if (z >= P.zBackStart) { lat = full; dlat = 0; }
  else if (z > P.zBackEnd) {
    const u = (P.zBackStart - z) / span;
    lat = full * (1 - _bdSmooth(u));
    dlat = -full * (6 * u * (1 - u)) * (-1 / span);
  } else { lat = 0; dlat = 0; }
  // Travel direction is -Z: velocity ~ (dlat * dz, dz) with dz < 0. Heading yaw = atan2(vx, vz).
  const yaw = Math.atan2(-dlat, -1);
  return { lat, yaw };
}

function _bdPlan(zone) {
  const rear = zone.z + zone.halfLen;    // +Z end (traffic approaches from here)
  const front = zone.z - zone.halfLen;   // -Z end
  const shiftLen = 10.5;
  const zOutEnd = rear + 3.9;
  const zOutStart = zOutEnd + shiftLen;
  const zBackStart = front - 3.9;
  const zBackEnd = zBackStart - shiftLen;
  return { rear, front, shiftLen, zOutEnd, zOutStart, zBackStart, zBackEnd };
}

function _bdTrafficStep(slots, dt, zoneNow) {
  if (zoneNow) _bdHoldZone = zoneNow;
  let anyPassing = false;
  for (let i = 0; i < slots.length; i++) if (slots[i]._bdPass === 1) anyPassing = true;
  const zone = zoneNow || (anyPassing ? _bdHoldZone : null);
  if (!zoneNow && !anyPassing) _bdHoldZone = null;

  // Relax lateral offsets when nothing is going on.
  if (!zone) {
    for (let i = 0; i < slots.length; i++) {
      const s = slots[i];
      if (s._bdPass === 1) s._bdPass = 2;
      if (s._nudgeX) { s._nudgeX *= Math.max(0, 1 - 4 * dt); if (Math.abs(s._nudgeX) < 0.005) s._nudgeX = 0; }
      if (s._yawOff) { s._yawOff *= Math.max(0, 1 - 4 * dt); if (Math.abs(s._yawOff) < 0.002) s._yawOff = 0; }
    }
    return;
  }
  const P = _bdPlan(zone);
  const blocking = zone.mode !== "depart";

  // Classify blocked-lane (-Z) cars.
  const behind = [];
  for (let i = 0; i < slots.length; i++) {
    const s = slots[i];
    if (s.active === false || s.dir >= 0) continue;
    if (s._bdPass == null) s._bdPass = 0;
    const hl = _bdHL(s);
    const frontBumper = s.z - hl;
    if (s._bdPass === 1) {
      if (s.z <= P.zBackEnd - 0.5) s._bdPass = 2; // merged back
      continue;
    }
    if (s._bdPass === 2) {
      // Passed already; reset once it respawns far up the street.
      if (s.z > P.zOutStart + 20) s._bdPass = 0;
      continue;
    }
    // Already alongside the breakdown (centre between its bumpers): steer out and continue forward.
    if (s.z < P.rear && s.z > P.front) {
      s._bdPass = 1;
      continue;
    }
    // Behind the breakdown (including cars already past the stop line): queue, and pass only on a clear gap.
    if (s.z >= P.rear) behind.push(s);
  }

  // Order queue: closest to the breakdown (smallest z) first.
  behind.sort((a, b) => a.z - b.z);
  let passingNow = null;
  for (let i = 0; i < slots.length; i++) if (slots[i]._bdPass === 1 && slots[i].dir < 0) passingNow = slots[i];

  // Lead queued car decides whether to pull out.
  if (blocking && behind.length && !passingNow) {
    const lead = behind[0];
    const hl = _bdHL(lead);
    const atLine = (lead.z - hl) <= P.zOutStart + 0.6;
    if (atLine && _bdOncomingGapClear(slots, P, lead)) {
      lead._bdPass = 1;
      passingNow = lead;
      behind.shift();
    }
  }

  // Speed caps for queued cars.
  if (blocking) {
    let prevStopFront = null; // z of the rear bumper of the car ahead in the queue
    for (let q = 0; q < behind.length; q++) {
      const s = behind[q];
      const hl = _bdHL(s);
      let stopCenter;
      if (q === 0) stopCenter = P.zOutStart + hl;
      else {
        const a = behind[q - 1];
        stopCenter = a.z + _bdHL(a) + 1.6 + hl;
        // never creep past the stop line
        stopCenter = Math.max(stopCenter, P.zOutStart + hl);
      }
      const dist = s.z - stopCenter; // >0 means still approaching the stop point
      const cap = dist <= 0.08 ? 0 : Math.sqrt(2 * 2.8 * Math.max(0, dist));
      s._nextSpeed = Math.min(s._nextSpeed, cap);
      if (dist <= 0.08) s._nextSpeed = Math.min(s._nextSpeed, 0);
    }
  } else {
    // Breakdown is driving away: follow it at a safe gap, no passing.
    for (let q = 0; q < behind.length; q++) {
      const s = behind[q];
      const hl = _bdHL(s);
      let gapToLead, leadSpeed;
      if (q === 0) {
        gapToLead = (s.z - hl) - (zone.z + zone.halfLen);
        leadSpeed = zone.speed || 0;
      } else {
        const a = behind[q - 1];
        gapToLead = (s.z - hl) - (a.z + _bdHL(a));
        leadSpeed = a._nextSpeed || 0;
      }
      const cap = gapToLead <= 1.2 ? Math.max(0, leadSpeed * 0.6) : leadSpeed + Math.sqrt(2 * 2.4 * Math.max(0, gapToLead - 1.2));
      s._nextSpeed = Math.min(s._nextSpeed, cap);
    }
  }

  // Passing cars: keep moving (don't crawl), follow only if something is ahead in the pass path.
  for (let i = 0; i < slots.length; i++) {
    const s = slots[i];
    if (s._bdPass !== 1 || s.dir >= 0 || s.active === false) continue;
    const cruise = Math.max(2.6, Math.min(s.targetSpeed || 4.5, 4.6));
    if (s._nextSpeed < cruise) s._nextSpeed = Math.min(cruise, s._nextSpeed + 3.0 * dt + 0.4);
    // don't rear-end a previous passer that is still ahead in the corridor
    for (let j = 0; j < slots.length; j++) {
      const o = slots[j];
      if (o === s || o.dir >= 0 || o.active === false || o._bdPass !== 1) continue;
      if (o.z < s.z) {
        const gap = (s.z - _bdHL(s)) - (o.z + _bdHL(o));
        if (gap < 2.0) s._nextSpeed = Math.min(s._nextSpeed, Math.max(0, (o.speed || 0) * 0.8));
      }
    }
  }

  // Lateral pose from path, smoothed toward target so escapes never snap.
  for (let i = 0; i < slots.length; i++) {
    const s = slots[i];
    if (s.dir >= 0 || s.active === false) continue;
    let wantLat = 0, wantYaw = 0;
    if (s._bdPass === 1) {
      const pp = _bdPathAt(s.z, P);
      wantLat = pp.lat; wantYaw = pp.yaw - Math.PI;
      while (wantYaw > Math.PI) wantYaw -= Math.PI * 2;
      while (wantYaw < -Math.PI) wantYaw += Math.PI * 2;
    }
    const k = Math.min(1, 6 * dt);
    s._nudgeX = (s._nudgeX || 0) + (wantLat - (s._nudgeX || 0)) * k;
    s._yawOff = (s._yawOff || 0) + (wantYaw - (s._yawOff || 0)) * k;
    if (s._bdPass !== 1 && Math.abs(s._nudgeX) < 0.004) s._nudgeX = 0;
  }

  // Oncoming (+Z) lane yields to a car that is out in the opposite lane.
  let occ = null;
  let anyPassState = false;
  for (let i = 0; i < slots.length; i++) if (slots[i]._bdPass === 1 && slots[i].dir < 0 && slots[i].active !== false) anyPassState = true;
  if (anyPassState) occ = { lo: P.zBackEnd - 1.0, hi: P.zOutStart + 1.0 };
  for (let i = 0; i < slots.length && false; i++) {
    const s = slots[i];
    if (s._bdPass === 1 && s.dir < 0 && s.active !== false && Math.abs(s._nudgeX || 0) > 0.35) {
      const lo = s.z - _bdHL(s), hi = s.z + _bdHL(s);
      if (!occ) occ = { lo, hi };
      else { occ.lo = Math.min(occ.lo, lo); occ.hi = Math.max(occ.hi, hi); }
    }
  }
  if (occ) {
    for (let i = 0; i < slots.length; i++) {
      const o = slots[i];
      if (o.dir <= 0 || o.active === false) continue;
      const hl = _bdHL(o);
      const front = o.z + hl;
      const stopFront = occ.lo - 2.2;
      if (front <= stopFront + 0.05 || o.z - hl > occ.hi) {
        if (front > stopFront + 0.05 && o.z - hl > occ.hi) continue; // already past
        const dist = stopFront - front;
        if (o.z - hl > occ.hi) continue;
        const cap = dist <= 0.08 ? 0 : Math.sqrt(2 * 2.8 * Math.max(0, dist));
        o._nextSpeed = Math.min(o._nextSpeed, cap);
      } else if (o.z + hl > occ.lo && o.z - hl < occ.hi) {
        // already overlapping the corridor longitudinally: keep going to clear it
      }
    }
  }
}

function _bdOncomingGapClear(slots, P, lead) {
  const corridorLo = P.zBackEnd - 3.0;
  const corridorHi = P.zOutStart + 2.0;
  // Estimate time for the lead car to finish the pass.
  const hl = _bdHL(lead);
  const dist = Math.max(0, (lead.z) - P.zBackEnd) + hl;
  const passTime = dist / 4.2 + 0.8;
  for (let i = 0; i < slots.length; i++) {
    const o = slots[i];
    if (o.dir <= 0 || o.active === false) continue;
    const oh = _bdHL(o);
    const oFront = o.z + oh;
    const oRear = o.z - oh;
    if (oRear > lead.z - _bdHL(lead) + 0.5) continue; // already ahead of the lead car and moving away (+Z)
    if (oFront > corridorLo && oRear < corridorHi) return false; // inside corridor, approaching or alongside
    // Oncoming cars yield once a passer is out, so the gap only needs room for them to brake.
    const spd = Math.max(o.speed || 0, o.targetSpeed || 0, 3.0);
    const brakeDist = (spd * spd) / (2 * 2.6) + 6.0;
    const distToCorridor = corridorLo - oFront;
    if (distToCorridor < brakeDist) return false;
  }
  return true;
}

function updateStreetCarPoses(now) {
  if (!_streetTestFreeze) {
    if (_streetLastNow === null || now < _streetLastNow) _streetLastNow = now || 0;
    const dt = Math.max(0, Math.min(0.12, ((now || 0) - _streetLastNow) * 0.001));
    _streetLastNow = now || 0;
    const zMin = -26.0, zMax = 54.0;
    const FOLLOW_GAP = 4.5 * _STREET_CAR_SCALE; // bumper-to-bumper gap where following starts (scales with vehicles)
    const HARD_GAP = 0.8 * _STREET_CAR_SCALE;
    const slots = _STREET_SLOTS;
    const lullPaused = _trafficScheduleTick(now);
    if (!lullPaused) _streetReleaseHeldSlots();
    const _bdZone = (typeof S.getStreetBreakdownZone === 'function') ? S.getStreetBreakdownZone() : null;
    // 1) Smooth same-lane following: find closest vehicle ahead in the same lane.
    for (let i = 0; i < slots.length; i++) {
      const s = slots[i];
      if (s.active === false) continue;
      if (s.baseSpeed == null) s.baseSpeed = s.speed * _STREET_SPEED_SCALE;
      s.speedMult = _streetSpeedMultFor(s);
      s.targetSpeed = s.baseSpeed * s.speedMult;
      s._nudgeX = s._nudgeX || 0;
      let lead = null, leadGap = Infinity;
      for (let j = 0; j < slots.length; j++) {
        if (j === i) continue;
        const o = slots[j];
        if (o.dir !== s.dir || o.active === false) continue;
        const ahead = (o.z - s.z) * s.dir;
        if (ahead <= 0) continue;
        const gap = ahead - _STREET_FLEET_SPEC[s.modelIdx].halfLen - _STREET_FLEET_SPEC[o.modelIdx].halfLen;
        if (gap < leadGap) { leadGap = gap; lead = o; }
      }
      let desired = s.targetSpeed;
      if (lead && leadGap < FOLLOW_GAP) {
        const leadSpd = (lead.speed != null ? lead.speed : lead.targetSpeed) || 0;
        if (leadSpd < desired) {
          const t = Math.max(0, Math.min(1, (leadGap - HARD_GAP) / (FOLLOW_GAP - HARD_GAP)));
          desired = leadSpd + (desired - leadSpd) * t * t * (3 - 2 * t); // smoothstep blend toward lead speed
        }
        if (leadGap < HARD_GAP) desired = Math.min(desired, leadSpd * 0.92);
      }
      const cur = (s.speed != null && s._speedInit) ? s.speed : s.targetSpeed;
      s._speedInit = true;
      const rate = desired < cur ? 2.6 : 0.9; // brake quicker than re-accelerating
      let ns = cur + (desired - cur) * Math.min(1, rate * dt);
      if (lead && leadGap < HARD_GAP * 0.5) ns = Math.min(ns, Math.max(0, (lead.speed || 0) * 0.85));
      s._nextSpeed = Math.max(0, ns);
      s._leadGap = lead ? leadGap : Infinity;
    }
    _bdTrafficStep(slots, dt, _bdZone);
    // 2) Integrate
    const hornT = (now || 0) * 0.001;
    for (let i = 0; i < slots.length; i++) {
      const s = slots[i];
      if (s.active === false) continue;
      s.speed = s._nextSpeed;
      s.blockedRatio = s.targetSpeed > 0 ? s.speed / s.targetSpeed : 1;
      if (S.hornEventStep(s, dt, hornT, S._hornGlobal, S.HORN_CFG)) S._streetQueueHorn(i);
      s.z += s.dir * s.speed * dt;
      // Wheel roll distance along local +Z (both lanes face their travel direction via yaw); freezes when speed is 0.
      s.wheelDist = (s.wheelDist || 0) + s.speed * dt;
      const hl = _STREET_FLEET_SPEC[s.modelIdx].halfLen;
      if (s.dir > 0 && s.z > zMax + hl + 2.0) {
        if (lullPaused) { _streetSlotOffscreen(s, i); continue; }
        const nextIdx = drawNextFleetModel();
        _streetAssignModel(s, nextIdx);
        s.z = zMin - _STREET_FLEET_SPEC[nextIdx].halfLen - 2.0;
        _enforceLaneClearance(i);
      } else if (s.dir < 0 && s.z < zMin - hl - 2.0) {
        if (lullPaused) { _streetSlotOffscreen(s, i); continue; }
        const nextIdx = drawNextFleetModel();
        _streetAssignModel(s, nextIdx);
        s.z = zMax + _STREET_FLEET_SPEC[nextIdx].halfLen + 2.0;
        _enforceLaneClearance(i);
      }
    }
  }
  _syncSlotPoseBuffers();
  return _STREET_SLOTS.length;
}


// ===== YDTB-304: reusable traffic-lull spawner schedule =====
// Every cycleSec (90s), new-vehicle spawning pauses for the LAST pauseSec (15s): 75s active + 15s lull.
// Parameterized for future schedules: trafficSchedule.cycleSec / trafficSchedule.pauseSec / trafficSchedule.enabled.
const trafficSchedule = {
  cycleSec: 90,
  pauseSec: 15,
  enabled: true,
  t0: null,
  elapsed: 0,
  paused: false,
  lullCount: 0,
  heldSpawns: 0,
};
function trafficSchedulePausedAt(tSec, cycleSec, pauseSec) {
  const c = (typeof cycleSec === "number" && cycleSec > 0) ? cycleSec : 90;
  const p = Math.max(0, Math.min(c, (typeof pauseSec === "number") ? pauseSec : 15));
  if (p <= 0 || !isFinite(tSec)) return false;
  let t = tSec % c;
  if (t < 0) t += c;
  return t >= c - p - 1e-9;
}
function _trafficScheduleTick(now) {
  const n = now || 0;
  if (trafficSchedule.t0 === null || n < trafficSchedule.t0) trafficSchedule.t0 = n;
  trafficSchedule.elapsed = Math.max(0, (n - trafficSchedule.t0) * 0.001);
  const was = trafficSchedule.paused;
  trafficSchedule.paused = trafficSchedule.enabled && trafficSchedulePausedAt(trafficSchedule.elapsed, trafficSchedule.cycleSec, trafficSchedule.pauseSec);
  if (trafficSchedule.paused && !was) trafficSchedule.lullCount++;
  return trafficSchedule.paused;
}
function _streetSlotOffscreen(s, i) {
  s.active = false;
  s.speed = 0;
  s.blockedRatio = 1;
  s._blockedT = 0;
  s.z = s.dir > 0 ? -60.0 - i * 12 : 90.0 + i * 12;
}
function _streetSpawnHeldSlot(i) {
  const s = _STREET_SLOTS[i];
  const nextIdx = drawNextFleetModel();
  _streetAssignModel(s, nextIdx);
  s.active = true;
  s._speedInit = false;
  s.z = s.dir > 0
    ? -26.0 - _STREET_FLEET_SPEC[nextIdx].halfLen - 2.0
    : 54.0 + _STREET_FLEET_SPEC[nextIdx].halfLen + 2.0;
  _enforceLaneClearance(i);
  trafficSchedule.heldSpawns++;
}
function _streetReleaseHeldSlots() {
  for (let i = 0; i < _STREET_SLOTS.length; i++) {
    if (_STREET_SLOTS[i].active === false) _streetSpawnHeldSlot(i);
  }
}
for (let i = 0; i < _STREET_SLOTS.length; i++) _STREET_SLOTS[i].active = true;

// ===== YDTB-304: emergent blocked-speed horn mini-event (pure state step, unit-testable) =====
function getStreetCarPoseZ(i) { return _STREET_CAR_POSE_Z[i]; }
function getStreetCarPoseX(i) { return _STREET_CAR_POSE_X[i]; }
function getStreetCarPoseYaw(i) { return _STREET_CAR_POSE_YAW[i]; }
function getStreetCarModelIdx(i) { return _STREET_CAR_MODEL_IDX[i]; }
function getStreetCarPaintR(i) { return _STREET_CAR_PAINT[i * 3]; }
function getStreetCarPaintG(i) { return _STREET_CAR_PAINT[i * 3 + 1]; }
function getStreetCarPaintB(i) { return _STREET_CAR_PAINT[i * 3 + 2]; }
function getStreetCarWheelDist(i) { const s = _STREET_SLOTS[i]; return s ? (s.wheelDist || 0) : 0; }
function getStreetCarState(i) {
  const s = _STREET_SLOTS[i];
  if (!s) return null;
  const spec = _STREET_FLEET_SPEC[s.modelIdx];
  return { id: spec.id, z: s.z, laneX: s.laneX, dir: s.dir, speed: s.speed, targetSpeed: s.targetSpeed, speedMult: s.speedMult, blockedRatio: s.blockedRatio != null ? s.blockedRatio : 1, policeLightsOn: !!s.policeLightsOn, leadGap: s._leadGap, active: s.active !== false, hornCount: s._hornCount || 0 };
}
// Police strobe clock (seconds). Advances with street updates; test hook can pin it.
let _policeClock = 0;
let _policeClockPinned = null;
function setTestPoliceClock(t) { _policeClockPinned = (typeof t === "number") ? t : null; }
// Alternating double-strobe: cycle ~7 Hz. Returns 1 = red bank lit, 2 = blue bank lit, 0 = dark gap.
function getPoliceStrobePhase(now) {
  const t = _policeClockPinned != null ? _policeClockPinned : ((now || 0) * 0.001);
  const period = 1 / 7;
  let p = (t % period) / period;
  if (p < 0) p += 1;
  if (p < 0.13) return 1;
  if (p < 0.21) return 0;
  if (p < 0.34) return 1;
  if (p < 0.50) return 0;
  if (p < 0.63) return 2;
  if (p < 0.71) return 0;
  if (p < 0.84) return 2;
  return 0;
}
function getStreetCarPoliceFlash(i, now) {
  const s = _STREET_SLOTS[i];
  if (!s || !s.policeLightsOn) return 0;
  const spec = _STREET_FLEET_SPEC[s.modelIdx];
  if (!spec || spec.id !== "police_car") return 0;
  return getPoliceStrobePhase(now);
}
function setStreetCarPoliceLights(i, on) {
  const s = _STREET_SLOTS[i];
  if (!s) return false;
  s.policeLightsOn = !!on;
  return true;
}

// Police flash overlays + alternating ground glow pools (built once, 13 floats/vertex).
let _policeFlashCache = null;
function _policeLocalToStreet(src, scaleY) {
  const STREET_Y = -2.65;
  const out = new Float32Array(src.length);
  out.set(src);
  for (let i = 0; i < out.length; i += 13) {
    out[i] *= _STREET_CAR_SCALE;
    out[i + 1] = out[i + 1] * _STREET_CAR_SCALE + STREET_Y;
    out[i + 2] *= _STREET_CAR_SCALE;
  }
  return out;
}
function _policePoolMesh(cx, cz, radius, col, wTag) {
  const m = new MeshBuilder();
  const y = 0.020;
  const r = radius;
  m.addQuad(
    [cx - r, y, cz - r], [cx + r, y, cz - r], [cx + r, y, cz + r], [cx - r, y, cz + r],
    [0, 0], [1, 0], [1, 1], [0, 1],
    10, [col[0], col[1], col[2], wTag], [0, 1, 0]
  );
  // second slightly smaller core for a brighter center
  const r2 = radius * 0.55;
  m.addQuad(
    [cx - r2, y + 0.003, cz - r2], [cx + r2, y + 0.003, cz - r2], [cx + r2, y + 0.003, cz + r2], [cx - r2, y + 0.003, cz + r2],
    [0, 0], [1, 0], [1, 1], [0, 1],
    10, [col[0], col[1], col[2], wTag], [0, 1, 0]
  );
  return _policeLocalToStreet(m.toFloat32());
}
function buildPoliceFlashMeshes() {
  if (_policeFlashCache) return _policeFlashCache;
  const f = buildPoliceCarFlashData();
  _policeFlashCache = {
    red: _policeLocalToStreet(f.redFlashVerts),
    blue: _policeLocalToStreet(f.blueFlashVerts),
    // wTag 2.80 marks police pools: shader keeps a subtle daytime floor.
    redPool: _policePoolMesh(f.pools.red.center[0], f.pools.red.center[2], f.pools.red.radius, f.pools.red.color, 2.80),
    bluePool: _policePoolMesh(f.pools.blue.center[0], f.pools.blue.center[2], f.pools.blue.radius, f.pools.blue.color, 2.80),
  };
  return _policeFlashCache;
}

function setTestStreetModels(specList) {
  if (!specList) {
    _streetTestFreeze = false;
    _streetLastNow = null;
    return true;
  }
  _streetTestFreeze = true;
  for (let i = 0; i < _STREET_SLOTS.length; i++) {
    const item = specList[i];
    if (item != null) {
      _STREET_SLOTS[i].active = true;
      const idx = typeof item === "number" ? item : (item.idx || 0);
      const clamped = ((idx % _STREET_FLEET_SPEC.length) + _STREET_FLEET_SPEC.length) % _STREET_FLEET_SPEC.length;
      _STREET_SLOTS[i].modelIdx = clamped;
      _STREET_SLOTS[i].paint = (typeof item === "object" && item.paint) ? item.paint : pickFleetPaint(clamped);
      if (typeof item === "object" && typeof item.z === "number") _STREET_SLOTS[i].z = item.z;
      if (typeof item === "object" && typeof item.laneX === "number") _STREET_SLOTS[i].laneX = item.laneX;
      if (typeof item === "object" && typeof item.dir === "number") _STREET_SLOTS[i].dir = item.dir;
      {
        const sl = _STREET_SLOTS[i];
        if (sl.baseSpeed == null) sl.baseSpeed = sl.speed * _STREET_SPEED_SCALE;
        const spec = _STREET_FLEET_SPEC[clamped];
        sl.policeLightsOn = spec && spec.id === "police_car"
          ? ((typeof item === "object" && typeof item.policeLightsOn === "boolean") ? item.policeLightsOn : true)
          : false;
        sl.speedMult = _streetSpeedMultFor(sl);
        sl.targetSpeed = sl.baseSpeed * sl.speedMult;
        sl.speed = sl.targetSpeed;
        sl.blockedRatio = 1;
      }
    } else {
      // Park unused test slots far offscreen
      _STREET_SLOTS[i].z = _STREET_SLOTS[i].dir > 0 ? -45.0 - i * 10 : 75.0 + i * 10;
    }
  }
  _syncSlotPoseBuffers();
  return true;
}

// Legacy Pass 3-5 world-space builder (kept for reference; no longer called per frame)
function buildStreetCarsMesh(now) {
  const m = new MeshBuilder();
  const STREET_Y = -2.65;
  const t = (now || 0) * 0.001;
  const zMin = -24.0, zSpan = 76.0; // -24..+52 seamless loop well outside window sightlines
  const glassCol = [0.12, 0.16, 0.22, 2];
  const wheelCol = [0.08, 0.08, 0.09, 2];
  const bumpCol  = [0.22, 0.23, 0.25, 2];
  for (const c of _STREET_CARS) {
    let raw = (c.offset + c.dir * t * c.speed) % zSpan;
    if (raw < 0) raw += zSpan;
    const cz = zMin + raw;
    const cx = c.laneX;
    const hw = c.w * 0.5;
    const hl = c.len * 0.5;
    const y0 = STREET_Y + 0.18;
    const y1 = y0 + c.hBody;
    const bodyCol = [c.body[0], c.body[1], c.body[2], 2];
    // Lower chassis body
    m.addBox(cx - hw, y0, cz - hl, cx + hw, y1, cz + hl, 16, bodyCol);
    // Front & rear bumpers
    m.addBox(cx - hw - 0.03, y0 - 0.02, cz - hl - 0.06, cx + hw + 0.03, y0 + 0.16, cz - hl + 0.04, 16, bumpCol);
    m.addBox(cx - hw - 0.03, y0 - 0.02, cz + hl - 0.04, cx + hw + 0.03, y0 + 0.16, cz + hl + 0.06, 16, bumpCol);
    // Upper cabin (centered for sedans, extended for delivery van)
    const cabZ0 = c.van ? (cz - hl + 0.16) : (cz - hl * 0.52);
    const cabZ1 = c.van ? (cz + hl - 0.34) : (cz + hl * 0.54);
    m.addBox(cx - hw + 0.07, y1, cabZ0, cx + hw - 0.07, y1 + c.hCab, cabZ1, 16, bodyCol);
    // Tinted windshield + side windows band
    m.addBox(cx - hw + 0.04, y1 + 0.06, cabZ0 - 0.02, cx + hw - 0.04, y1 + c.hCab - 0.07, cabZ1 + 0.02, 16, glassCol);
    // 4 blocky wheels
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const wx = cx + sx * (hw - 0.04);
        const wz = cz + sz * (hl - 0.42);
        m.addBox(wx - 0.10, STREET_Y, wz - 0.22, wx + 0.10, STREET_Y + 0.38, wz + 0.22, 16, wheelCol);
      }
    }
    // Glowing 3D Headlights (MAT 17, w=7) on front face & Red Taillights (MAT 17, w=8) on rear face
    const frontZ = c.dir > 0 ? (cz + hl + 0.02) : (cz - hl - 0.02);
    const rearZ  = c.dir > 0 ? (cz - hl - 0.02) : (cz + hl + 0.02);
    for (const sx of [-0.34, 0.34]) {
      m.addBox(cx + sx - 0.11, y0 + 0.16, frontZ - 0.05, cx + sx + 0.11, y0 + 0.34, frontZ + 0.05, 17, [1.0, 0.92, 0.72, 7]);
      m.addBox(cx + sx - 0.11, y0 + 0.16, rearZ  - 0.05, cx + sx + 0.11, y0 + 0.34, rearZ  + 0.05, 17, [1.0, 0.16, 0.12, 8]);
    }
  }
  return m.toFloat32();
}

  Object.assign(S, {
    _STREET_FLEET_SPEC, _STREET_CAR_SCALE, _STREET_SLOTS, _syncSlotPoseBuffers, _bdHL,
    trafficSchedule, trafficSchedulePausedAt,
    getFleetLightBounds, getStreetCarCount, updateStreetCarPoses,
    getStreetCarPoseZ, getStreetCarPoseX, getStreetCarPoseYaw,
    getFleetModelCount, getFleetNames, getStreetCarModelIdx,
    getStreetCarPaintR, getStreetCarPaintG, getStreetCarPaintB,
    getStreetCarWheelDist, setTestStreetModels, getStreetCarState,
    getStreetCarPoliceFlash, setStreetCarPoliceLights, setTestPoliceClock,
    buildPoliceFlashMeshes, buildStreetCarsMesh,
    buildStreetCarLocalMesh, buildStreetCarLightLocalMesh,
  });
})();
