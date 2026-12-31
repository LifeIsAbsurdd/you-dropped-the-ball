/* ==== CAT RIG V2.4 — Sculpted anatomical 3D cat (WebGL2, REAL_APT 13-float vertex format) ====
 * Fixes all 7 V2.3 close-up audit defects:
 *   1. Forward-facing cupped feline ears (pink concave inner pinna faces +Z, dark/blue outer shell faces -Z/sides)
 *   2. Slim tapered feline neck (~56-60% of head width, throat-filler bulge removed)
 *   3. Zero spine seam (exact ring[0] welding + proper X/Y anatomical cross-section frame) & smooth rump dome
 *   4. Organically blended shoulders & hind haunches (high-res Catmull-Rom limbs, sleek feline proportions)
 *   5. Sculpted feline cranium with orbital recesses, recessed almond eyes, eyelid rims, whisker pads & curved whiskers
 *   6. Parameterized proportions (age-phase ready) & coat palettes (default "blueTux": vivid blue on white tuxedo)
 *   7. Exact exported bone metrics (rig.metrics) consumed directly by CAT_MOTION_V2 in this file for zero-drift walk IK
 */
(function () {
"use strict";

const sub = (a, b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]];
const add = (a, b) => [a[0]+b[0], a[1]+b[1], a[2]+b[2]];
const mul = (a, s) => [a[0]*s, a[1]*s, a[2]*s];
const dot = (a, b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
const vnorm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0]/l, a[1]/l, a[2]/l]; };
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const mixc = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ex4 = (c, stripe) => [c[0], c[1], c[2], stripe];

function mMul(a, b, o) {
  o = o || new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
    o[c*4+r] = a[r]*b[c*4] + a[4+r]*b[c*4+1] + a[8+r]*b[c*4+2] + a[12+r]*b[c*4+3];
  }
  return o;
}

function mTRS(tx, ty, tz, rx, ry, rz, sx, sy, sz, o) {
  const cx = Math.cos(rx), s_x = Math.sin(rx), cy = Math.cos(ry), s_y = Math.sin(ry), cz = Math.cos(rz), s_z = Math.sin(rz);
  const r00 = cz*cy, r01 = cz*s_y*s_x - s_z*cx, r02 = cz*s_y*cx + s_z*s_x;
  const r10 = s_z*cy, r11 = s_z*s_y*s_x + cz*cx, r12 = s_z*s_y*cx - cz*s_x;
  const r20 = -s_y,   r21 = cy*s_x,             r22 = cy*cx;
  const m = o || new Float32Array(16);
  m[0] = r00*sx; m[1] = r10*sx; m[2] = r20*sx; m[3] = 0;
  m[4] = r01*sy; m[5] = r11*sy; m[6] = r21*sy; m[7] = 0;
  m[8] = r02*sz; m[9] = r12*sz; m[10] = r22*sz; m[11] = 0;
  m[12] = tx;    m[13] = ty;    m[14] = tz;     m[15] = 1;
  return m;
}

// ---------- Coat palettes (easily switchable) ----------
const PALETTES = {
  // Default V2.4 inspection palette: vivid clear blue coat on crisp white tuxedo markings
  blueTux: {
    primary: [0.16, 0.36, 0.80],
    white:   [0.93, 0.94, 0.96],
    earPink: [0.89, 0.55, 0.59],
    nose:    [0.84, 0.45, 0.50],
    noseShade: [0.58, 0.28, 0.34],
    irisOuter: [0.22, 0.48, 0.20],
    irisInner: [0.70, 0.84, 0.28],
    pupil:   [0.03, 0.03, 0.035],
    whisker: [0.045, 0.045, 0.055],      // Pass 5: sleek black / deep charcoal whiskers
    whiskerColor: [0.045, 0.045, 0.055],
    tailTip: [0.035, 0.035, 0.042],       // Pass 5: black tail tip
    tailTipColor: [0.035, 0.035, 0.042],
    coatMode: "blueTux",
    eyeLColor: [0.20, 0.46, 0.18],
    eyeRColor: [0.20, 0.46, 0.18],
    eyeGlow: 0.0,
    stripeStrength: 0.32,
  },
  // Classic apartment charcoal-tuxedo palette
  // Pass 5: full-body rainbow gradient coat + glowing heterochromia (ice-blue cat-right eye, amber-gold cat-left eye)
  rainbow: {
    primary: [0.16, 0.36, 0.80],
    white:   [0.93, 0.94, 0.96],
    earPink: [0.89, 0.55, 0.59],
    nose:    [0.84, 0.45, 0.50],
    noseShade: [0.58, 0.28, 0.34],
    noseColor: [0.050, 0.048, 0.056],       // Pass 6: soft charcoal-black leather nose (rainbow cat only)
    noseColorShade: [0.020, 0.019, 0.024],  // Pass 6: nostril / underside shading of the black nose
    irisOuter: [0.22, 0.48, 0.20],
    irisInner: [0.70, 0.84, 0.28],
    pupil:   [0.03, 0.03, 0.035],
    whisker: [0.045, 0.045, 0.055],
    whiskerColor: [0.045, 0.045, 0.055],
    tailTip: [0.035, 0.035, 0.042],
    tailTipColor: [0.035, 0.035, 0.042],
    coatMode: "rainbow",
    eyeRColor: [0.30, 0.82, 1.00],   // cat's RIGHT eye (screen left in front view): glowing ice-blue / cyan
    eyeLColor: [1.00, 0.66, 0.16],   // cat's LEFT eye (screen right in front view): glowing amber-gold
    eyeGlow: 1.0,
    stripeStrength: 0.0,
  },
  tuxedo: {
    primary: [0.215, 0.198, 0.225],
    white:   [0.86, 0.82, 0.76],
    earPink: [0.84, 0.54, 0.56],
    nose:    [0.78, 0.49, 0.51],
    noseShade: [0.62, 0.34, 0.38],
    irisOuter: [0.28, 0.46, 0.18],
    irisInner: [0.68, 0.80, 0.30],
    pupil:   [0.03, 0.03, 0.035],
    whisker: [0.045, 0.045, 0.055],
    whiskerColor: [0.045, 0.045, 0.055],
    tailTip: [0.035, 0.035, 0.042],
    tailTipColor: [0.035, 0.035, 0.042],
    coatMode: "tuxedo",
    eyeLColor: [0.20, 0.46, 0.18],
    eyeRColor: [0.20, 0.46, 0.18],
    eyeGlow: 0.0,
    stripeStrength: 0.58,
  },
};

// ---------- Age-phase-ready proportions (Adult default = 1.0) ----------
const DEFAULT_PROPORTIONS = {
  scale: 1.0,
  bodyLength: 1.0,
  legLength: 1.0,
  headScale: 1.0,
  earScale: 1.0,
  neckSlim: 1.0,
  tailLength: 1.0,
  snoutProj: 1.0,   // Pass 7: 1.0 = sleek adult feline snout, ~0.42 = rounder kitten snout
  skullFlat: 1.0,   // Pass 7: 1.0 = flatter adult cranium, ~0.35 = rounder kitten dome
};

function buildSkeletonDef(prop) {
  const P = Object.assign({}, DEFAULT_PROPORTIONS, prop || {});
  const S = P.scale;
  const bl = P.bodyLength, ll = P.legLength, hs = P.headScale, tl = P.tailLength;
  const pt = (x, y, z) => [x * S, y * S, z * S];

  const legY = (y) => 0.0115 + (y - 0.0115) * ll;
  const torsoY = legY(0.172) - 0.172;

  const HC = pt(0, 0.244 + torsoY, 0.184 * bl);
  const JOINT_DEF = [
    ["root",   null,     pt(0, 0, 0)],
    ["pelvis", "root",   pt(0, 0.172 + torsoY, -0.095 * bl)],
    ["spine",  "pelvis", pt(0, 0.176 + torsoY, -0.005 * bl)],
    ["chest",  "spine",  pt(0, 0.174 + torsoY,  0.080 * bl)],
    ["neck",   "chest",  pt(0, 0.198 + torsoY,  0.128 * bl)],
    ["head",   "neck",   pt(0, 0.240 + torsoY,  0.174 * bl)],
    ["earL",   "head",   [HC[0] - 0.0335 * S * hs, HC[1] + 0.0285 * S * hs, HC[2] - 0.010 * S * hs]],
    ["earR",   "head",   [HC[0] + 0.0335 * S * hs, HC[1] + 0.0285 * S * hs, HC[2] - 0.010 * S * hs]],
    ["jaw",    "head",   [HC[0], HC[1] - 0.024 * S * hs, HC[2] + 0.020 * S * hs]],
  ];

  for (const s of ["L", "R"]) {
    const x = s === "L" ? -1 : 1;
    JOINT_DEF.push(["sh" + s,  "chest",  pt(x * 0.044, legY(0.152),  0.110 * bl)]); // cp98: front legs forward under neck/chest
    JOINT_DEF.push(["el" + s,  "sh" + s, pt(x * 0.045, legY(0.086),  0.098 * bl)]);
    JOINT_DEF.push(["fw" + s,  "el" + s, pt(x * 0.045, legY(0.028),  0.112 * bl)]);
    JOINT_DEF.push(["fp" + s,  "fw" + s, pt(x * 0.045, 0.0115,       0.124 * bl)]);
    JOINT_DEF.push(["hip" + s, "pelvis", pt(x * 0.048, legY(0.160), -0.094 * bl)]);
    JOINT_DEF.push(["kn" + s,  "hip" + s, pt(x * 0.050, legY(0.100), -0.068 * bl)]);
    JOINT_DEF.push(["hk" + s,  "kn" + s, pt(x * 0.050, legY(0.036), -0.101 * bl)]);
    JOINT_DEF.push(["hp" + s,  "hk" + s, pt(x * 0.050, 0.0115,      -0.092 * bl)]);
  }
  if (typeof CAT_REAR_ANATOMY !== "undefined") CAT_REAR_ANATOMY.adjustJoints(JOINT_DEF, legY, S, bl); // cp102c

  const tailBase = [0, 0.192 + torsoY, -0.156 * bl];
  if (typeof CAT_REAR_ANATOMY !== "undefined") CAT_REAR_ANATOMY.adjustTailBase(tailBase, torsoY, bl, S); // cp102c
  const tailOffsets = [
    [0, 0.000,  0.000],
    [0, 0.020, -0.044],
    [0, 0.048, -0.084],
    [0, 0.082, -0.118],
    [0, 0.118, -0.146],
    [0, 0.154, -0.166],
    [0, 0.188, -0.178],
  ];
  const TAIL_BIND = tailOffsets.map(o => pt(tailBase[0] + o[0] * tl, tailBase[1] + o[1] * tl, tailBase[2] + o[2] * tl));
  for (let i = 0; i < 6; i++) JOINT_DEF.push(["tail" + i, i === 0 ? "pelvis" : "tail" + (i - 1), TAIL_BIND[i]]);

  const J = {};
  JOINT_DEF.forEach((d, i) => { J[d[0]] = i; });
  const bp = (n) => JOINT_DEF[J[n]][2];

  // Exact anatomical metrics for animation / IK correlation
  const sh = bp("shL"), el = bp("elL"), fw = bp("fwL"), fp = bp("fpL");
  const hip = bp("hipL"), kn = bp("knL"), hk = bp("hkL"), hp = bp("hpL");

  const frontUpper = Math.hypot(sh[1] - el[1], el[2] - sh[2]);
  const frontLower = Math.hypot(el[1] - fw[1], fw[2] - el[2]);
  const frontWristOffY = fw[1] - fp[1];
  const frontWristOffZ = fp[2] - fw[2];
  const bindFrontUpperAng = Math.atan2(el[2] - sh[2], sh[1] - el[1]);
  const bindFrontLowerAng = Math.atan2(fw[2] - el[2], el[1] - fw[1]);
  const bindFrontPawAng   = Math.atan2(fp[2] - fw[2], fw[1] - fp[1]);

  const hindUpper = Math.hypot(hip[1] - kn[1], kn[2] - hip[2]);
  const hindLower = Math.hypot(kn[1] - hk[1], hk[2] - kn[2]);
  const hindHockOffY = hk[1] - hp[1];
  const hindHockOffZ = hp[2] - hk[2];
  const bindHindUpperAng = Math.atan2(kn[2] - hip[2], hip[1] - kn[1]);
  const bindHindLowerAng = Math.atan2(hk[2] - kn[2], kn[1] - hk[1]);
  const bindHindHockAng  = Math.atan2(hp[2] - hk[2], hk[1] - hp[1]);

  const metrics = {
    proportions: P,
    headCenter: HC,
    pawPadY: 0.0115 * S,
    front: {
      shY: sh[1], shZ: sh[2],
      fpY: fp[1], fpZ: fp[2],
      L1: frontUpper, L2: frontLower,
      wristOffY: frontWristOffY, wristOffZ: frontWristOffZ,
      bindUpperAng: bindFrontUpperAng,
      bindLowerAng: bindFrontLowerAng,
      bindPawAng: bindFrontPawAng,
    },
    hind: {
      hipY: hip[1], hipZ: hip[2],
      hpY: hp[1], hpZ: hp[2],
      L1: hindUpper, L2: hindLower,
      hockOffY: hindHockOffY, hockOffZ: hindHockOffZ,
      bindUpperAng: bindHindUpperAng,
      bindLowerAng: bindHindLowerAng,
      bindHockAng: bindHindHockAng,
    },
    // Default walk gait parameters correlated to leg length
    walk: {
      strideLength: 0.146 * S * ll,
      duty: 0.64,
      liftFront: 0.021 * S * ll,
      liftHind: 0.019 * S * ll,
    },
  };

  return { JOINT_DEF, J, TAIL_BIND, HC, metrics, P, torsoY, legY, pt };
}

// ---------- Bind mesh builder ----------
class Bind {
  constructor() { this.p = []; this.n = []; this.uv = []; this.ex = []; this.w = []; this.tris = 0; }
  tri(a, b, c) {
    for (const q of [a, b, c]) {
      this.p.push(q.p[0], q.p[1], q.p[2]);
      this.n.push(q.n[0], q.n[1], q.n[2]);
      this.uv.push(q.uv[0], q.uv[1]);
      this.ex.push(q.ex[0], q.ex[1], q.ex[2], q.ex[3]);
      this.w.push(q.w);
    }
    this.tris++;
  }
  quad(a, b, c, d) { this.tri(a, d, c); this.tri(a, c, b); }
}

function crSample(keys, t) {
  if (t <= keys[0].t) return keys[0];
  if (t >= keys[keys.length - 1].t) return keys[keys.length - 1];
  let i = 0; while (i < keys.length - 2 && keys[i + 1].t < t) i++;
  const p0 = keys[Math.max(0, i - 1)], p1 = keys[i], p2 = keys[i + 1], p3 = keys[Math.min(keys.length - 1, i + 2)];
  const u = (t - p1.t) / (p2.t - p1.t);
  const out = { t };
  for (const k of Object.keys(p1)) {
    if (k === "t" || typeof p1[k] !== "number") continue;
    const a = p0[k] ?? p1[k], b = p1[k], c = p2[k], d = p3[k] ?? p2[k];
    out[k] = 0.5 * ((2*b) + (-a + c) * u + (2*a - 5*b + 4*c - d) * u * u + (-a + 3*b - 3*c + d) * u * u * u);
  }
  return out;
}

function crVec3(pts, u) {
  const n = pts.length;
  if (u <= 0) return pts[0].slice();
  if (u >= 1) return pts[n - 1].slice();
  const s = u * (n - 1);
  const i = Math.min(n - 2, Math.floor(s));
  const f = s - i;
  const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
  const o = [0, 0, 0];
  for (let k = 0; k < 3; k++) {
    const a = p0[k], b = p1[k], c = p2[k], d = p3[k];
    o[k] = 0.5 * ((2*b) + (-a + c) * f + (2*a - 5*b + 4*c - d) * f * f + (-a + 3*b - 3*c + d) * f * f * f);
  }
  return o;
}

// Seamless swept tube: exact ring[0] reuse at k === radial (zero seam!) + optional fixed anatomical frame
function sweep(B, stations, radial, opt) {
  opt = opt || {};
  const rings = [];
  let prevU = null;
  const nS = stations.length;
  for (let s = 0; s < nS; s++) {
    const st = stations[s];
    const a = stations[Math.max(0, s - 1)].c, b = stations[Math.min(nS - 1, s + 1)].c;
    const T = vnorm(sub(b, a));
    let U, V;
    if (opt.fixedFrame) {
      U = opt.fixedFrame.u;
      V = opt.fixedFrame.v;
    } else {
      if (!prevU) {
        const ref = opt.refUp || (Math.abs(T[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]);
        U = vnorm(sub(ref, mul(T, dot(ref, T))));
      } else {
        U = vnorm(sub(prevU, mul(T, dot(prevU, T))));
      }
      prevU = U;
      V = cross(T, U);
    }
    const ring = [];
    for (let k = 0; k < radial; k++) {
      const ang = (k / radial) * Math.PI * 2;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const sh = st.shape ? st.shape(ang, ca, sa) : 1;
      let ru = Math.max(1e-4, st.ru * (typeof sh === "object" ? sh.u : sh));
      let rv = Math.max(1e-4, st.rv * (typeof sh === "object" ? sh.v : sh));
      let off = add(mul(U, ca * ru), mul(V, sa * rv));
      let p = add(st.c, off);
      if (st.post) p = st.post(p, ang, ca, sa);
      const nrm = st.normal ? st.normal(p, ang, ca, sa, U, V) : vnorm(add(mul(U, ca / ru), mul(V, sa / rv)));
      const col = st.color ? st.color(p, ang, ca, sa, s / Math.max(1, nS - 1)) : st.ex;
      ring.push({ p, n: nrm, uv: st.uv ? st.uv(k / radial, s / Math.max(1, nS - 1)) : [0.5 + 0.5 * ca, s / Math.max(1, nS - 1)], ex: col, w: st.w });
    }
    // Exact wrap: k === radial shares the exact same position/normal as k === 0 (uv.x = 1.0)
    const r0 = ring[0];
    ring.push({ p: r0.p, n: r0.n, uv: [r0.uv[0], r0.uv[1]], ex: r0.ex, w: r0.w });
    rings.push(ring);
  }
  for (let s = 0; s < nS - 1; s++) {
    for (let k = 0; k < radial; k++) {
      B.quad(rings[s][k], rings[s][k + 1], rings[s + 1][k + 1], rings[s + 1][k]);
    }
  }
  const cap = (ring, st, dirSign, endIdx) => {
    const a = stations[Math.max(0, endIdx - 1)].c, b = stations[Math.min(nS - 1, endIdx + 1)].c;
    const T = mul(vnorm(sub(b, a)), dirSign);
    const cp = add(st.c, mul(T, st.capLen || 0));
    const c = { p: cp, n: T, uv: [0.5, 0.5], ex: st.capEx || (st.color ? st.color(cp, 0, 1, 0, endIdx / Math.max(1, nS - 1)) : st.ex), w: st.w };
    for (let k = 0; k < radial; k++) {
      if (dirSign > 0) B.tri(c, ring[k + 1], ring[k]); else B.tri(c, ring[k], ring[k + 1]);
    }
  };
  if (opt.capStart !== false) cap(rings[0], stations[0], -1, 0);
  if (opt.capEnd !== false) cap(rings[nS - 1], stations[nS - 1], 1, nS - 1);
}

// Seamless ellipsoid helper (exact iu === segU wrap!)
function ellipsoid(B, c, r, segU, segV, w, colorFn, deform, rot) {
  const rows = [];
  for (let iv = 0; iv <= segV; iv++) {
    const v = (iv / segV) * Math.PI;
    const sv = Math.sin(v), cv = Math.cos(v);
    const row = [];
    for (let iu = 0; iu < segU; iu++) {
      const u = (iu / segU) * Math.PI * 2;
      const cu = Math.cos(u), su = Math.sin(u);
      let lp = [sv * cu * r[0], cv * r[1], sv * su * r[2]];
      let ln = vnorm([sv * cu / r[0], cv / r[1], sv * su / r[2]]);
      if (deform) { const d = deform(lp, ln, u, v); lp = d.p || lp; ln = d.n || ln; }
      if (rot) { lp = rot(lp); ln = rot(ln); }
      const p = add(c, lp);
      row.push({ p, n: ln, uv: (iv === 0 || iv === segV) ? [0.5, iv / segV] : [0.5 + 0.5 * cu, iv / segV], ex: colorFn(p, lp), w });
    }
    const r0 = row[0];
    row.push({ p: r0.p, n: r0.n, uv: [r0.uv[0], r0.uv[1]], ex: r0.ex, w: r0.w });
    rows.push(row);
  }
  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = rows[iv][iu], b = rows[iv][iu + 1], cc = rows[iv + 1][iu + 1], d = rows[iv + 1][iu];
      if (iv === 0) B.tri(a, d, cc);
      else if (iv === segV - 1) B.tri(a, d, b);
      else B.quad(a, b, cc, d);
    }
  }
}

// Welded area-weighted smooth normals
function smoothBindNormals(B) {
  const nV = B.p.length / 3;
  const fn = new Float32Array(nV * 3);
  const useCorner = new Uint8Array(nV);
  for (let t = 0; t < nV; t += 3) {
    const ax = B.p[t*3], ay = B.p[t*3+1], az = B.p[t*3+2];
    const e1 = [B.p[t*3+3]-ax, B.p[t*3+4]-ay, B.p[t*3+5]-az];
    const e2 = [B.p[t*3+6]-ax, B.p[t*3+7]-ay, B.p[t*3+8]-az];
    let fx = e1[1]*e2[2]-e1[2]*e2[1], fy = e1[2]*e2[0]-e1[0]*e2[2], fz = e1[0]*e2[1]-e1[1]*e2[0];
    let sx = 0, sy = 0, sz = 0;
    for (let k = 0; k < 3; k++) { sx += B.n[(t+k)*3]; sy += B.n[(t+k)*3+1]; sz += B.n[(t+k)*3+2]; }
    if (fx*sx + fy*sy + fz*sz < 0) { fx = -fx; fy = -fy; fz = -fz; }
    const fl = Math.hypot(fx, fy, fz);
    for (let k = 0; k < 3; k++) {
      const v = t + k;
      fn[v*3] = fx; fn[v*3+1] = fy; fn[v*3+2] = fz;
      const al = Math.hypot(B.n[v*3], B.n[v*3+1], B.n[v*3+2]) || 1;
      const d = fl > 1e-14 ? (fx*B.n[v*3] + fy*B.n[v*3+1] + fz*B.n[v*3+2]) / (fl * al) : 1;
      useCorner[v] = d > 0.20 ? 1 : 0;
    }
  }
  const groups = new Map();
  for (let v = 0; v < nV; v++) {
    if (!useCorner[v]) continue;
    const key = Math.round(B.p[v*3]*1e5) + "," + Math.round(B.p[v*3+1]*1e5) + "," + Math.round(B.p[v*3+2]*1e5);
    let g = groups.get(key); if (!g) { g = []; groups.set(key, g); }
    g.push(v);
  }
  for (const g of groups.values()) {
    const clusters = [];
    for (const v of g) {
      let placed = false;
      for (const c of clusters) {
        const r = c[0];
        const d = B.n[v*3]*B.n[r*3] + B.n[v*3+1]*B.n[r*3+1] + B.n[v*3+2]*B.n[r*3+2];
        if (d > 0.28) { c.push(v); placed = true; break; }
      }
      if (!placed) clusters.push([v]);
    }
    for (const c of clusters) {
      let x = 0, y = 0, z = 0;
      for (const v of c) { x += fn[v*3]; y += fn[v*3+1]; z += fn[v*3+2]; }
      const l = Math.hypot(x, y, z);
      if (l < 1e-12) continue;
      for (const v of c) { B.n[v*3] = x/l; B.n[v*3+1] = y/l; B.n[v*3+2] = z/l; }
    }
  }
}

// ---------- Build full V2.4 bind mesh ----------
function buildBindMesh(skel, pal) {
  const { J, TAIL_BIND, HC, P, torsoY, legY, pt } = skel;
  const JI = (n) => J[n];
  const S = P.scale, bl = P.bodyLength, hs = P.headScale, es = P.earScale, ns = P.neckSlim;
  const PRIMARY = pal.primary;
  const WHITE   = pal.white;
  const EAR_PINK = pal.earPink;
  const NOSE    = pal.nose;
  const NOSE_SH = pal.noseShade;
  // Pass 6: nose leather colour is separately parameterizable (noseColor / noseColorShade) so the
  // rainbow cat can have a black nose while paw pads & pink details keep the shared NOSE tones.
  const NOSE_LEATHER = pal.noseColor || pal.nose;
  const NOSE_LEATHER_SH = pal.noseColorShade || pal.noseShade;
  const STR     = pal.stripeStrength;
  // Pass 6: tag paw zones for coats that recolour by shader (rainbow). Palette flag pawZoneTag, default on for rainbow.
  const PAW_ZONE_TAG = pal.pawZoneTag != null ? !!pal.pawZoneTag : pal.coatMode === "rainbow";

  function W(list) {
    const o = []; let s = 0;
    for (const [n, w] of list) if (w > 1e-4) { o.push([JI(n), w]); s += w; }
    for (const e of o) e[1] /= (s || 1);
    return o;
  }
  const blendW = (a, b, t) => W([[a, 1 - t], [b, t]]);

  const B = new Bind();
  const lidVerts = [];
  let lidFitInfo = null;
  const eyeVerts = [];
  const frontLegRanges = [];

  // =========================================================================
  // 1. TORSO: seamless anatomical X/Y frame + smooth rounded rump dome
  // =========================================================================
  // Smooth rump dome from z = -0.200 to -0.160 (cosine-spaced rings -> zero pinch!)
  const torsoKeys = [
    // Pass 5: sleek continuous topline - lower/streamline the bulging rear rump dome and lift the mid-back saddle
    // Pass 5/9 exact full rump proportions preserved (zero rear thinning)
    { t: -0.165, y: 0.174, ru: 0.063, rvU: 0.058, rvD: 0.056 },
    { t: -0.138, y: 0.1735, ru: 0.073, rvU: 0.0665, rvD: 0.065 },
    { t: -0.102, y: 0.1725, ru: 0.077, rvU: 0.0685, rvD: 0.069 },
    { t: -0.052, y: 0.1725, ru: 0.065, rvU: 0.0695, rvD: 0.059 },
    { t:  0.002, y: 0.1725, ru: 0.064, rvU: 0.0700, rvD: 0.060 },
    { t:  0.052, y: 0.1735, ru: 0.069, rvU: 0.0725, rvD: 0.067 },
    // cp98: modestly slim the lower front chest; full slim let the front legs poke through in sleep/air
    { t:  0.092, y: 0.178, ru: 0.071, rvU: 0.075, rvD: 0.066 },
    { t:  0.125, y: 0.184, ru: 0.056, rvU: 0.064, rvD: 0.052 },
    { t:  0.148, y: 0.191, ru: 0.041, rvU: 0.046, rvD: 0.039 },
  ];
  if (typeof CAT_REAR_ANATOMY !== "undefined") CAT_REAR_ANATOMY.applyTorsoKeys(torsoKeys); // cp102c
  if (typeof CAT_FUR_HULL !== "undefined") CAT_FUR_HULL.applyTorsoKeys(torsoKeys); // furhull
  const torsoW = (z) => {
    const zn = z / bl;
    if (zn < -0.095) return W([["pelvis", 1]]);
    if (zn < -0.005) return blendW("pelvis", "spine", smooth((zn + 0.095) / 0.090));
    if (zn <  0.080) return blendW("spine", "chest", smooth((zn + 0.005) / 0.085));
    return blendW("chest", "neck", smooth((zn - 0.080) / 0.085) * 0.65);
  };
  const torsoColor = (p) => {
    const py = (p[1] / S) - torsoY;
    const pz = p[2] / (S * bl);
    const px = Math.abs(p[0] / S);
    // Clean intentional white tuxedo underside + continuous chest bib
    const bellyPy = (typeof CAT_REAR_ANATOMY !== "undefined") ? CAT_REAR_ANATOMY.bellyY(py, pz) : py; // cp102c
    const belly = smooth((0.136 - bellyPy) / 0.024) * smooth((0.056 - px) / 0.024) * smooth((pz + 0.150) / 0.035);
    const chestBib = smooth((pz - 0.062) / 0.030) * smooth((0.202 - py) / 0.032) * smooth((0.078 - px) / 0.016);
    const bib = clamp(Math.max(belly, chestBib), 0, 1);
    // Subtle baked crevice AO (under belly, under tail root, shoulder/hip creases)
    const underTailAO = 1.0 - 0.16 * Math.exp(-Math.pow((pz + 0.186) / 0.026, 2) - Math.pow((py - 0.175) / 0.026, 2) - Math.pow(px / 0.032, 2));
    const bellyAO = lerp(0.90, 1.0, smooth((py - 0.105) / 0.045));
    const ao = underTailAO * bellyAO;
    const col = mul(mixc(PRIMARY, WHITE, bib), ao);
    return ex4(col, bib > 0.45 ? 0.04 : STR);
  };

  const tStations = [];
  // 8 smooth ellipsoidal dome stations closing the rump seamlessly (zero button/pinch!)
  const rumpEnd = torsoKeys[0];
  const domeLen = (typeof CAT_REAR_ANATOMY !== "undefined") ? CAT_REAR_ANATOMY.domeLen : 0.028; // cp102c
  for (let i = 0; i < 8; i++) {
    const u = i / 8;
    const phi = lerp(0.02, Math.PI * 0.5, u);
    const sf = Math.sin(phi);
    const cf = Math.cos(phi);
    const z = (rumpEnd.t - domeLen * cf) * bl;
    const ru = rumpEnd.ru * sf * S;
    const rvU = rumpEnd.rvU * sf * S;
    const rvD = rumpEnd.rvD * sf * S;
    tStations.push({
      c: [0, (rumpEnd.y + torsoY) * S, z * S],
      ru, rv: (rvU + rvD) * 0.5,
      w: torsoW(z),
      shape: (ang, ca, sa) => {
        const tUp = smooth((sa + 0.25) / 0.5);
        const rv = lerp(rvD, rvU, tUp);
        return { u: 1, v: rv / ((rvU + rvD) * 0.5) };
      },
      normal: (p, ang, ca, sa) => vnorm([ca * sf / rumpEnd.ru, sa * sf / ((rumpEnd.rvU + rumpEnd.rvD) * 0.5), -cf / domeLen]),
      color: (p) => torsoColor(p),
    });
  }

  const NT = 26;
  for (let i = 0; i < NT; i++) {
    const zBase = lerp(torsoKeys[0].t, torsoKeys[torsoKeys.length - 1].t, i / (NT - 1));
    const k = crSample(torsoKeys, zBase);
    const z = zBase * bl;
    // Subtle shoulder-blade & hind-haunch muscular contour built directly into torso
    const shSwell = Math.exp(-Math.pow((zBase - 0.110) / 0.035, 2)); // cp98: shoulder swell follows forward legs
    const hipSwell = Math.exp(-Math.pow((zBase + ((typeof CAT_REAR_ANATOMY !== "undefined") ? CAT_REAR_ANATOMY.hipSwellCenter : 0.100)) / 0.040, 2)); // cp102c
    tStations.push({
      c: [0, (k.y + torsoY) * S, z * S],
      ru: k.ru * S,
      rv: ((k.rvU + k.rvD) * 0.5) * S,
      w: torsoW(z),
      shape: (ang, ca, sa) => {
        const tUp = smooth((sa + 0.25) / 0.5);
        const rv = lerp(k.rvD, k.rvU, tUp);
        // Gentle lateral fullness over shoulder blades and haunches + slightly flatter belly
        const sideBand = Math.pow(Math.abs(ca), 1.6) * smooth((sa + 0.5) / 0.7) * smooth((0.85 - sa) / 0.5);
        const uScale = 1 + (0.045 * shSwell + ((typeof CAT_REAR_ANATOMY !== "undefined") ? CAT_REAR_ANATOMY.hipSwell : 0.055) * hipSwell) * sideBand; // cp102c
        const vScale = rv / ((k.rvU + k.rvD) * 0.5);
        return (typeof CAT_FUR_HULL !== "undefined" && CAT_FUR_HULL.shapeStation) ? CAT_FUR_HULL.shapeStation(zBase, ang, ca, sa, uScale, vScale) : { u: uScale, v: vScale }; // furhull
      },
      color: (p) => torsoColor(p),
    });
  }
  // Fixed anatomical frame: U = +X (right/left width), V = +Y (up/down height) -> ZERO seam, exact symmetry!
  sweep(B, tStations, 28, { fixedFrame: { u: [1, 0, 0], v: [0, 1, 0] }, capStart: true, capEnd: false });
  const TORSO_V1 = B.p.length / 3;
  const NECK_V0 = TORSO_V1;

  // =========================================================================
  // Pass 10b (user spot 1): gently lift the lower-rear ventral corner of the rump
  // "just a tad" (~30% of the earlier pull). Only the underside moves up; the
  // centre height, upper/mid rump (rvU), width (ru) and sides stay untouched.
  // =========================================================================
  {
    const P10B_LIFT = 0.0060;
    for (let vi = 0; vi < TORSO_V1; vi++) {
      const px = B.p[vi*3], py = B.p[vi*3+1], pz = B.p[vi*3+2];
      const zn = pz / (S * bl);
      const yn = py / S - torsoY;
      if (zn > -0.112 || zn < -0.200 || yn > 0.172) continue;
      // longitudinal window: zero at the dome tip and fading out before the belly/hind-thigh line
      const fz = smooth((zn + 0.200) / 0.020) * (1 - smooth((zn + 0.150) / 0.038));
      // vertical: full on the lower ventral surface, zero at/above the centre line
      const fy = 1 - smooth((yn - 0.120) / 0.052);
      // lateral: full near the midline underside, fading out toward the outer haunch sides
      const fx = 1 - 0.45 * smooth((Math.abs(px) / S - 0.030) / 0.040);
      B.p[vi*3+1] = py + P10B_LIFT * S * fz * fy * fx;
    }
  }

  // =========================================================================
  // 2. SLIM TAPERED FELINE NECK (~56-60% of head width, NO throat-filler bulge!)
  // =========================================================================
  const neckCtrl = [
    pt(0, 0.174 + torsoY, 0.092 * bl),
    pt(0, 0.198 + torsoY, 0.124 * bl),
    pt(0, 0.226 + torsoY, 0.149 * bl),
    pt(0, 0.246 + torsoY, 0.168 * bl),
  ];
  const neckStations = [];
  const NN = 18;
  for (let i = 0; i < NN; i++) {
    const u = i / (NN - 1);
    const c = crVec3(neckCtrl, u);
    // Pass 7: graceful feline taper with smooth occipital nape flow into the skull base
    let ru, rv;
    if (u < 0.30) {
      const f = smooth(u / 0.30);
      ru = lerp(0.050, 0.039, f);
      rv = lerp(0.052, 0.042, f);
    } else if (u < 0.72) {
      const f = smooth((u - 0.30) / 0.42);
      ru = lerp(0.039, 0.035, f);
      rv = lerp(0.042, 0.039, f);
    } else {
      const f = smooth((u - 0.72) / 0.28);
      ru = lerp(0.035, 0.033, f);
      rv = lerp(0.039, 0.037, f);
    }
    ru *= S * ns;
    rv *= S * ns;
    const wChest = 1 - smooth((u - 0.05) / 0.42);
    const wHead  = smooth((u - 0.50) / 0.45);
    const wNeck  = Math.max(0.05, 1 - wChest - wHead);
    const w = W([["chest", wChest], ["neck", wNeck], ["head", wHead]]);
    neckStations.push({
      c, ru, rv, w,
      color: (p) => {
        const py = (p[1] / S) - torsoY;
        const pz = p[2] / (S * bl);
        const px = Math.abs(p[0] / S);
        // Continuous white tuxedo throat bib connecting chest seamlessly up to the white chin
        const front = smooth((pz - (0.104 + (py - 0.185) * 0.62)) / 0.026);
        const narrow = smooth((0.056 - px) / 0.016);
        const underJaw = smooth((0.246 - py) / 0.020);
        const bib = clamp(front * narrow * underJaw, 0, 1);
        // Subtle under-chin crevice AO where the jaw meets the throat
        const chinAO = 1.0 - 0.09 * smooth((py - 0.205) / 0.032) * smooth((pz - 0.135) / 0.035);
        return ex4(mul(mixc(PRIMARY, WHITE, bib), chinAO), bib > 0.45 ? 0.04 : STR);
      },
    });
  }
  sweep(B, neckStations, 22, { refUp: [1, 0, 0], capStart: true, capEnd: true });
  const NECK_V1 = B.p.length / 3;

  const torsoNeckEnd = B.tris;

  // =========================================================================
  // 3. SCULPTED FELINE HEAD, ORBITAL RECESSES, RECESSED ALMOND EYES & WHISKERS
  // =========================================================================
  const sp = P.snoutProj != null ? P.snoutProj : 1.0;
  const sf = P.skullFlat != null ? P.skullFlat : 1.0;
  const headW = W([["head", 1]]);
  // Pass 7: sleeker, naturally proportioned feline cranium with distinct side profile
  const hr = [0.0600 * S * hs, 0.0515 * S * hs, 0.0615 * S * hs];
  const eyeLocalX = 0.0238 * S * hs;
  const eyeLocalY = 0.0072 * S * hs;
  const eyeLocalZ = 0.0470 * S * hs;

  const headDeform = (lp) => {
    const p = lp.slice();
    const nx = lp[0] / hr[0], ny = lp[1] / hr[1], nz = lp[2] / hr[2];
    // 1. Gently flatter feline crown flowing smoothly back into the occiput / nape
    if (ny > 0.35) {
      const f = smooth((ny - 0.35) / 0.65);
      p[1] -= 0.0052 * sf * S * hs * f;
    }
    if (nz < -0.10 && ny > 0.05) {
      const occ = smooth((-nz - 0.10) / 0.75) * smooth((ny - 0.05) / 0.70);
      p[1] -= 0.0036 * sf * S * hs * occ;
    }
    // 2. Pass 10: ultra-smooth feline cheeks + continuous cheek-to-jaw taper (zero angular outer silhouette corners)
    const cheek = smooth((nz + 0.15) / 0.60) * Math.exp(-Math.pow((ny + 0.04) / 0.68, 2)) * smooth((Math.abs(nx) - 0.30) / 0.58);
    p[0] *= 1 + 0.040 * cheek;
    const jawTaper = smooth((nz + 0.05) / 0.60) * smooth((-ny - 0.20) / 0.72);
    p[0] *= 1 - 0.11 * jawTaper;
    // 3. Smooth occipital taper at back of skull so it flows organically into the nape
    if (nz < -0.25) {
      const bk = smooth((-nz - 0.25) / 0.75);
      p[2] *= 1 - 0.04 * bk;
      p[0] *= 1 - 0.14 * bk * smooth((0.35 - ny) / 0.95);
    }
    // 4. Forehead-to-nose bridge slope, distinct feline muzzle wedge & clean orbital sockets
    if (nz > 0.15) {
      // Gently pull upper forehead back so brow curves smoothly into the nasal stop
      const fhPull = smooth((ny - 0.28) / 0.55) * smooth((nz - 0.15) / 0.55);
      p[2] -= 0.0050 * sf * S * hs * fhPull;

      // Subtle feline brow ridge above the eye sockets
      const brow = Math.exp(-Math.pow((ny - 0.36) / 0.20, 2)) * smooth((0.72 - Math.abs(nx)) / 0.32) * smooth((nz - 0.38) / 0.35);
      p[2] += 0.0020 * S * hs * brow;
      p[1] += 0.0014 * S * hs * brow;

      // Distinct feline nasal bridge: gentle nasal stop at eye level, straight slope forward to nose
      const fwdMask = smooth((nz - 0.22) / 0.45);
      const bridgeY = smooth((0.24 - ny) / 0.28) * smooth((ny + 0.42) / 0.30);
      const bridgeX = Math.exp(-Math.pow(nx / 0.26, 2));
      const slopeRamp = lerp(0.32, 1.0, smooth((0.20 - ny) / 0.38));
      p[2] += 0.0125 * sp * S * hs * fwdMask * bridgeY * bridgeX * slopeRamp;

      // Smooth snout base supporting the whisker pads (blunt feline muzzle, never fox-pointy)
      const muzY = Math.exp(-Math.pow((ny + 0.26) / 0.32, 2));
      const muzX = Math.exp(-Math.pow(nx / 0.46, 2));
      p[2] += 0.0085 * sp * S * hs * fwdMask * muzY * muzX;
      p[0] *= 1 - 0.11 * sp * fwdMask * muzY * smooth((nz - 0.48) / 0.40);

      // Generous orbital recesses so expressive feline eyes sit cleanly inside the sockets
      for (const sx of [-1, 1]) {
        const dx = (p[0] - sx * eyeLocalX) / (0.0185 * S * hs);
        const dy = (p[1] - eyeLocalY) / (0.0168 * S * hs);
        const r2 = dx * dx + dy * dy;
        const recess = Math.exp(-r2 * 1.30);
        p[2] -= 0.0086 * S * hs * recess * smooth((nz - 0.22) / 0.35);
      }
    }
    // 5. Slanted, tucked lower jaw / chin receding cleanly toward the throat
    if (ny < -0.45 && nz > -0.10) {
      const chinRecede = smooth((-ny - 0.45) / 0.45) * smooth((nz + 0.10) / 0.50);
      p[1] += 0.0022 * S * hs * chinRecede; // Pass 8: less upward tuck -> slightly lower chin
      p[2] -= 0.0045 * S * hs * chinRecede * smooth((nz - 0.15) / 0.50);
    }
    // Pass 8: slightly lower, fuller lower jaw / chin beneath the white whisker pads.
    // Drops the underside of the front lower skull smoothly (zero at the sides/back so the
    // sleek tucked underside still recedes cleanly into the throat).
    {
      const lowJaw = smooth((-ny - 0.42) / 0.50);
      const frontJaw = smooth((nz - 0.02) / 0.55);
      const centreJaw = 1 - 0.35 * smooth((Math.abs(nx) - 0.45) / 0.50);
      p[1] -= 0.0036 * S * hs * lowJaw * frontJaw * centreJaw;
    }
    return { p };
  };

  const headColor = (p, lp) => {
    const lx = lp[0] / (S * hs), ly = lp[1] / (S * hs), lz = lp[2] / (S * hs);
    // Clean tuxedo face: crisp white lower muzzle/chin + soft inverted-V white blaze up the nasal bridge
    const muzzleWhite = smooth((lz - 0.032) / 0.022) * smooth((-ly - 0.003) / 0.014) * smooth((0.035 - Math.abs(lx)) / 0.016);
    const underChin = smooth((lz - 0.006) / 0.020) * smooth((-ly - 0.024) / 0.014) * smooth((0.032 - Math.abs(lx)) / 0.016);
    const blazeWidth = lerp(0.017, 0.005, smooth((ly + 0.005) / 0.028));
    const blaze = smooth((blazeWidth - Math.abs(lx)) / 0.007) * smooth((lz - 0.040) / 0.016) * smooth((0.022 - ly) / 0.014) * smooth((ly + 0.016) / 0.012);
    const wMask = clamp(Math.max(muzzleWhite, underChin, blaze), 0, 1);
    return ex4(mixc(PRIMARY, WHITE, wMask), wMask > 0.45 ? 0.04 : STR * 0.85);
  };
  const SKULL_V0 = B.p.length / 3;
  ellipsoid(B, HC, hr, 44, 32, headW, headColor, headDeform);
  const SKULL_V1 = B.p.length / 3;

  // Soft feline whisker pads (seated on the forward-projecting snout) + tucked lower jaw/chin
  for (const sx of [-1, 1]) {
    ellipsoid(B,
      [HC[0] + sx * 0.0102 * S * hs, HC[1] - 0.0155 * S * hs, HC[2] + (0.0525 + 0.0110 * sp) * S * hs],
      [0.0156 * S * hs, 0.0112 * S * hs, 0.0162 * S * hs],
      16, 10, headW, () => ex4(WHITE, 0.03)
    );
  }
  ellipsoid(B,
    [HC[0], HC[1] - 0.0272 * S * hs, HC[2] + (0.0465 + 0.0080 * sp) * S * hs], // Pass 8: chin pad lowered ~2.4 mm
    [0.0142 * S * hs, 0.0084 * S * hs, 0.0132 * S * hs], // Pass 8: slightly taller chin pad (fuller lower chin)
    14, 8, W([["head", 0.65], ["jaw", 0.35]]), () => ex4(WHITE, 0.03)
  );

  // Sculpted triangular feline nose leather sitting proudly at the forward tip of the nasal bridge
  ellipsoid(B,
    [HC[0], HC[1] - 0.0068 * S * hs, HC[2] + (0.0645 + 0.0125 * sp) * S * hs],
    [0.0092 * S * hs, 0.0058 * S * hs, 0.0062 * S * hs],
    14, 8, headW,
    (p, lp) => {
      const ly = lp[1] / (0.0058 * S * hs);
      const lx = Math.abs(lp[0]) / (0.0092 * S * hs);
      const nostril = Math.exp(-Math.pow((lx - 0.42) / 0.22, 2) - Math.pow((ly + 0.22) / 0.28, 2));
      const shade = clamp(smooth((-ly + 0.2) / 0.9) * 0.35 + nostril * 0.55, 0, 0.85);
      return ex4(mixc(NOSE_LEATHER, NOSE_LEATHER_SH, shade), -0.5);
    },
    (lp) => {
      const ly = lp[1] / (0.0058 * S * hs);
      return { p: [lp[0] * (1 + 0.22 * ly), lp[1], lp[2]] };
    }
  );

  // Recessed almond feline eyes + subtle furred upper/lower eyelid rims
  for (const sx of [-1, 1]) {
    const ec = [HC[0] + sx * eyeLocalX, HC[1] + eyeLocalY, HC[2] + eyeLocalZ];
    const yaw = sx * 0.25;
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const rotEye = (v) => [v[0] * cy + v[2] * sy, v[1], -v[0] * sy + v[2] * cy];
    const er = [0.0135 * S * hs, 0.0123 * S * hs, 0.0082 * S * hs];

    const eyeStart = B.p.length / 3;
    ellipsoid(B, ec, er, 28, 18, headW, (p, lp) => {
      // Unrotate lp into eye-local coords for silky circular iris & tapered feline vertical slit pupil
      const ex = (lp[0] * cy - lp[2] * sy) / er[0];
      const ey = lp[1] / er[1];
      const r = Math.hypot(ex * 0.94, ey);
      // Crisp primary & secondary corneal catchlights (plus real-time shader specular via vExtra.w = -1.0)
      if (Math.hypot(ex - 0.28, ey - 0.32) < 0.16) return ex4([1.0, 1.0, 1.0], -1.0);
      if (Math.hypot(ex + 0.28, ey + 0.28) < 0.075) return ex4([0.90, 0.95, 0.98], -1.0);
      // Tapered almond vertical slit pupil
      const slitHalf = 0.165 * Math.sqrt(Math.max(0, 1 - Math.pow(ey / 0.82, 2)));
      if (Math.abs(ex) < slitHalf && Math.abs(ey) < 0.82) return ex4([0.015, 0.018, 0.024], -1.0);
      // Deep dark limbal outer ring
      if (r > 0.84) return ex4([0.035, 0.048, 0.058], -1.0);
      // Rich radial emerald -> chartreuse -> warm gold iris gradient + subtle iris fibers & upper lid shadow
      const theta = Math.atan2(ey, ex);
      const fibers = 0.94 + 0.06 * Math.sin(theta * 18.0 + r * 6.0);
      const midT = smooth((0.82 - r) / 0.50);
      const coreT = smooth((0.46 - r) / 0.28);
      let c = mixc([0.11, 0.38, 0.15], pal.irisInner, midT);
      c = mixc(c, [0.90, 0.86, 0.34], coreT * 0.65);
      // Subtle top-lid shadow across upper iris + luminous lower-iris caustic glow
      const lidShadow = lerp(0.76, 1.08, smooth((0.48 - ey) / 0.95));
      c = mul(c, fibers * lidShadow);
      return ex4(c, -1.0);
    }, null, rotEye);

    const eyeEnd = B.p.length / 3;
    for (let vi = eyeStart; vi < eyeEnd; vi++) {
      const dx = B.p[vi*3] - ec[0], dy = B.p[vi*3+1] - ec[1], dz = B.p[vi*3+2] - ec[2];
      // inverse of rotEye -> eye-local coords (exact linear function of position => exact interpolation)
      const lx = dx * cy - dz * sy;
      B.uv[vi*2] = lx / er[0];
      B.uv[vi*2+1] = dy / er[1];
      B.ex[vi*4] = 0.0;      // pupil dilation (0 = narrow slit)
      B.ex[vi*4+1] = sx;     // side
      B.ex[vi*4+2] = 0.0;
      B.ex[vi*4+3] = -1.0;   // glassy eye sub-material
      eyeVerts.push(vi);
    }

    // Pass 4: NO raised eyelid rim tubes (they protruded as plastic rings). The open eye is framed
    // flush by the skull's own orbital recess. Animated upper & lower eyelid shells:
    //   blink = 0 -> lids retracted & tucked just behind the eyeball surface (invisible, flush skin)
    //   blink = 1 -> lids sweep over the eyeball and meet at a soft dark lash seam (no poke-through)
    const lidSkin = ex4(mul(PRIMARY, 0.97), STR * 0.7); // Pass 8: keep Pass 7 lid colour (matching PRIMARY made the lid disc lighter than the face)
    const NU = 18, NV = 5;
    const surfZ = (ex, ey, scale) => Math.sqrt(Math.max(0.035, 1 - ex * ex * 0.92 - ey * ey * 0.92)) * er[2] * scale;
    for (const upper of [true, false]) {
      const base = B.p.length / 3;
      const gridC = [], gridO = [];
      for (let j = 0; j <= NV; j++) {
        const v = j / NV;
        const rc = [], ro = [];
        for (let i = 0; i <= NU; i++) {
          const u = lerp(-1, 1, i / NU);
          const corner = Math.pow(Math.max(0, 1 - u * u), 0.62);
          const ex = u * 1.24;
          const rim = (upper ? 1.16 : -1.08) * corner + (upper ? 0.10 : -0.08) * (1 - corner);
          const closedM = -0.03; // Pass 4: both lids meet on one line (slightly below centre) -> no overlap band
          const eyC = lerp(rim, closedM, v);
          const openM = rim + (upper ? -0.10 : 0.10);
          const eyO = lerp(rim + (upper ? 0.16 : -0.16), openM, v);
          const lc = [ex * er[0], eyC * er[1], surfZ(ex, eyC, 1.075) + (upper ? 0.00045 : 0.00012) * S * hs]; // upper lid sits just in front at the seam
          const lo = [ex * er[0], eyO * er[1], surfZ(ex, eyO, 0.80)];
          rc.push({ p: add(ec, rotEye(lc)), v });
          ro.push(add(ec, rotEye(lo)));
        }
        gridC.push(rc); gridO.push(ro);
      }
      const vid = (j, i) => base + j * (NU + 1) + i;
      const Vunused = (k) => ({ p: [B.p[k*3], B.p[k*3+1], B.p[k*3+2]], n: [B.n[k*3], B.n[k*3+1], B.n[k*3+2]], uv: [B.uv[k*2], B.uv[k*2+1]], ex: [B.ex[k*4], B.ex[k*4+1], B.ex[k*4+2], B.ex[k*4+3]], w: B.w[k] });
      for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) {
        const a = vid(j, i), b = vid(j, i + 1), c = vid(j + 1, i + 1), d = vid(j + 1, i);
        const G = (k) => { const j = Math.floor((k - base) / (NU + 1)), i = (k - base) % (NU + 1); return { j, i }; };
        const emit = (k) => { const g = G(k); const c = gridC[g.j][g.i];
          lidVerts.push({ vi: B.p.length / 3, open: gridO[g.j][g.i], closed: c.p });
          const hc = headColor(c.p, sub(c.p, HC));
          const stAvg = 1.0 - 0.24 * hc[3]; // Pass 10 v3: match shaded blue forehead fur around eye socket (white blaze stays pure white)
          return { p: c.p, n: [0, 0, 1], uv: [0, c.v], ex: [hc[0] * stAvg, hc[1] * stAvg, hc[2] * stAvg, -2.0], w: headW }; };
        const put = (k) => { const q = emit(k); B.p.push(q.p[0], q.p[1], q.p[2]); B.n.push(0, 0, 1); B.uv.push(q.uv[0], q.uv[1]); B.ex.push(q.ex[0], q.ex[1], q.ex[2], q.ex[3]); B.w.push(q.w); };
        const tri3 = (k0, k1, k2) => { put(k0); put(k1); put(k2); B.tris++; };
        if (sx * (upper ? 1 : -1) > 0) { tri3(a, d, c); tri3(a, c, b); }
        else { tri3(a, b, c); tri3(a, d, c); }
      }
    }
  }

  const EAR_V0 = B.p.length / 3;
  // =========================================================================
  // 4. CORRECTLY ORIENTED CUPPED FELINE EARS (pink concave inner pinna faces +Z!)
  // =========================================================================
  for (const sx of [-1, 1]) {
    const base = [HC[0] + sx * 0.0335 * S * hs, HC[1] + 0.0285 * S * hs, HC[2] - 0.010 * S * hs];
    const earW = W([[sx < 0 ? "earL" : "earR", 1]]);
    // Explicit anatomical ear basis (no parallel-transport ambiguity!):
    // E_UP points up, slightly outward, and subtly pitched forward on the sleeker crown
    const E_UP   = vnorm([sx * 0.24, 0.96, 0.10]);
    const E_FWD  = vnorm([sx * 0.18, -0.08, 0.98]);
    const E_SIDE = vnorm(cross(E_UP, E_FWD));
    const E_F    = vnorm(cross(E_SIDE, E_UP)); // exact orthonormal forward (+Z > 0!)

    const NE = 12, NRAD = 20;
    const earH = 0.062 * S * hs * es;
    const earRings = [];
    for (let i = 0; i < NE; i++) {
      const u = i / (NE - 1);
      // Graceful feline ear silhouette: wide anchored base, gently curved sides, softly rounded tip
      const c = add(base, add(mul(E_UP, earH * u), mul(E_F, 0.004 * S * hs * Math.sin(u * Math.PI))));
      const tipRound = u > 0.70 ? Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.70) / 0.30, 2))) * 0.55 + 0.45 * (1 - smooth((u - 0.70) / 0.30)) + 0.0 : 1.0;
      const halfW = lerp(0.0262, 0.0072, Math.pow(u, 0.95)) * tipRound * S * hs * es;
      const halfD = lerp(0.0190, 0.0052, Math.pow(u, 0.95)) * tipRound * S * hs * es;

      const ring = [];
      for (let k = 0; k < NRAD; k++) {
        const ang = (k / NRAD) * Math.PI * 2;
        const ca = Math.cos(ang); // along E_SIDE (ear width)
        const sa = Math.sin(ang); // along E_F (+1 = FORWARD +Z, -1 = REAR -Z)
        // Cupped pinna: indent the forward face (sa > 0) smoothly into a concave dish while keeping edges full!
        let fOff = sa * halfD;
        if (sa > 0) {
          const innerMask = Math.pow(Math.max(0, 1 - ca * ca), 1.35) * smooth((u - 0.05) / 0.20) * smooth((0.92 - u) / 0.22);
          fOff = sa * halfD * (1 - 1.38 * innerMask); // concave pocket on forward face!
          // Pass 5: deepen the lower-middle inner pinna into a recessed ear-canal hollow
          const canalD = Math.exp(-Math.pow(ca / 0.46, 2) - Math.pow((u - 0.15) / 0.15, 2)) * Math.pow(Math.max(0, 1 - ca * ca), 1.2);
          fOff -= 0.0082 * S * hs * es * canalD; // Pass 6: slightly deeper canal hollow
        } else {
          // Gently rounded convex back shell
          fOff = sa * halfD * 1.15;
        }
        const p = add(c, add(mul(E_SIDE, ca * halfW), mul(E_F, fOff)));
        // Outward normal: on concave front dish, still faces generally +E_F (+Z)
        const nrm = vnorm(add(mul(E_SIDE, ca / Math.max(1e-4, halfW)), mul(E_F, sa / Math.max(1e-4, halfD))));
        // Color: soft rose-pink ONLY on the concave forward-facing inner pinna (sa > 0.15, inner width)
        let col;
        if (sa > 0.15) {
          const pinkMask = smooth((sa - 0.15) / 0.55) * smooth((0.82 - Math.abs(ca)) / 0.28) * smooth((u - 0.05) / 0.18) * smooth((0.90 - u) / 0.25);
          const cupAO = 1.0 - 0.18 * (1.0 - smooth((u - 0.10) / 0.55)) * pinkMask;
          // Pass 5: soft dark ear-canal recess in the lower-middle of the inner pinna, heading down toward the head
          const canal = Math.pow(Math.exp(-Math.pow(ca / 0.52, 2) - Math.pow((u - 0.17) / 0.20, 2)), 0.8) * pinkMask;
          let ec = mul(mixc(PRIMARY, EAR_PINK, pinkMask * 0.94), cupAO);
          // Pass 6: deeper dark reddish-brown canal recess (soft falloff, no hard circle)
          ec = mixc(ec, [0.075, 0.026, 0.030], clamp(canal * 1.0, 0, 1));
          col = ex4(ec, lerp(STR * 0.45, 0.02, pinkMask));
        } else {
          col = ex4(PRIMARY, STR * 0.55);
        }
        ring.push({ p, n: nrm, uv: [0.5 + 0.5 * ca, u], ex: col, w: earW });
      }
      const r0 = ring[0];
      ring.push({ p: r0.p, n: r0.n, uv: [r0.uv[0], r0.uv[1]], ex: r0.ex, w: r0.w });
      earRings.push(ring);
    }
    for (let i = 0; i < NE - 1; i++) {
      for (let k = 0; k < NRAD; k++) {
        B.quad(earRings[i][k], earRings[i][k + 1], earRings[i + 1][k + 1], earRings[i + 1][k]);
      }
    }
    // Softly rounded tip cap
    const tipC = add(base, mul(E_UP, earH + 0.0022 * S * hs * es));
    const tipV = { p: tipC, n: E_UP, uv: [0.5, 1], ex: ex4(PRIMARY, STR * 0.4), w: earW };
    for (let k = 0; k < NRAD; k++) B.tri(tipV, earRings[NE - 1][k + 1], earRings[NE - 1][k]);
  }

  const EAR_V1 = B.p.length / 3;
  // Gently curved whiskers (4 per side)
  for (const sx of [-1, 1]) {
    for (let wi = 0; wi < 4; wi++) {
      const o = [HC[0] + sx * (0.0152 + wi * 0.0010) * S * hs, HC[1] - (0.0140 + wi * 0.0031) * S * hs, HC[2] + (0.0565 + 0.0105 * sp - wi * 0.0020) * S * hs];
      const baseDir = vnorm([sx * 1.0, 0.14 - wi * 0.14, 0.24 - wi * 0.06]);
      const L = (0.078 - wi * 0.007) * S * hs;
      const wcol = ex4(pal.whisker, -0.12); // Pass 5: whisker sub-material tag (shader keeps whiskers black in rainbow mode)
      const seg = 5;
      const pts = [];
      for (let k = 0; k <= seg; k++) {
        const a = k / seg;
        // Natural parabolic droop + gentle backward sweep
        const p = add(o, mul(baseDir, L * a));
        p[1] -= 0.011 * S * hs * a * a;
        p[2] -= 0.014 * S * hs * a * a;
        pts.push(p);
      }
      for (let k = 0; k < seg; k++) {
        const a0 = k / seg, a1 = (k + 1) / seg;
        const r0 = 0.00095 * S * (1 - a0 * 0.82), r1 = 0.00095 * S * (1 - a1 * 0.82);
        const dir = vnorm(sub(pts[k + 1], pts[k]));
        const side = [0, 1, 0];
        const up2 = vnorm(cross(dir, side));
        const mk = (c, sd, r, n) => ({ p: add(c, mul(sd, r)), n, uv: [0, 0], ex: wcol, w: headW });
        B.quad(mk(pts[k], side, -r0, up2), mk(pts[k], side, r0, up2), mk(pts[k + 1], side, r1, up2), mk(pts[k + 1], side, -r1, up2));
        B.quad(mk(pts[k], up2, -r0, side), mk(pts[k], up2, r0, side), mk(pts[k + 1], up2, r1, side), mk(pts[k + 1], up2, -r1, side));
      }
    }
  }

  // =========================================================================
  // 5. ORGANICALLY BLENDED LEGS, SLEEK FELINE PROPORTIONS & GROUNDED PAWS
  // =========================================================================
  const legDefs = [];
  const pawList = [];
  for (const s of ["L", "R"]) {
    const x = s === "L" ? -1 : 1;
    // Front leg: smoothly rounded shoulder cap tucked cleanly inside the chest/ribcage (Pass 7)
    legDefs.push({
      front: true, s,
      pts: [
        pt(x * 0.014, legY(0.184),  0.090 * bl),
        pt(x * 0.036, legY(0.146),  0.095 * bl),
        pt(x * 0.0435, legY(0.086), 0.098 * bl),
        pt(x * 0.045, legY(0.028),  0.112 * bl),
        pt(x * 0.045, 0.0125,       0.1195 * bl),
      ],
      joints: ["chest", "sh" + s, "el" + s, "fw" + s, "fw" + s],
      rad: [
        [0.011 * S, 0.013 * S],
        [0.0215 * S, 0.0235 * S],
        [0.0176 * S, 0.0196 * S],
        [0.0136 * S, 0.0140 * S],
        [0.0120 * S, 0.0124 * S],
      ],
    });
    // Hind leg: smoothly blended root inside pelvis/haunch -> hip -> knee -> hock -> ankle
    legDefs.push({
      front: false, s,
      pts: [
        pt(x * 0.012, legY(0.172), -0.096 * bl),
        pt(x * 0.044, legY(0.158), -0.094 * bl),
        pt(x * 0.050, legY(0.100), -0.068 * bl),
        pt(x * 0.050, legY(0.036), -0.101 * bl),
        pt(x * 0.050, 0.0125,      -0.0930 * bl),
      ],
      joints: ["pelvis", "hip" + s, "kn" + s, "hk" + s, "hk" + s],
      rad: [
        [0.007 * S, 0.009 * S],
        [0.030 * S, 0.040 * S],
        [0.0230 * S, 0.0260 * S],
        [0.0146 * S, 0.0154 * S],
        [0.0126 * S, 0.0130 * S],
      ],
    });
  }

  if (typeof CAT_REAR_ANATOMY !== "undefined") for (const L of legDefs) if (!L.front) CAT_REAR_ANATOMY.adjustHindLeg(L, L.s === "L" ? -1 : 1, legY, S, bl, pt); // cp102c

  for (const L of legDefs) {
    const pts = L.pts, cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(...sub(pts[i], pts[i - 1])));
    const total = cum[cum.length - 1];
    const NS = 24;
    const stations = [];
    for (let i = 0; i < NS; i++) {
      const frac = i / (NS - 1);
      const d = total * frac;
      let k = 0; while (k < cum.length - 2 && cum[k + 1] < d) k++;
      const u = (d - cum[k]) / (cum[k + 1] - cum[k] || 1);
      // Smooth Catmull-Rom centreline for organic shoulder/hip curve
      const segU = (k + u) / (pts.length - 1);
      const c = crVec3(pts, segU);
      const ru = lerp(L.rad[k][0], L.rad[k + 1][0], smooth(u));
      const rv = lerp(L.rad[k][1], L.rad[k + 1][1], smooth(u));

      let w;
      const jA = L.joints[k], jB = L.joints[k + 1];
      if (jA === jB) {
        w = W([[jA, 1]]);
      } else if (k === 0) {
        const b = smooth(u * 0.90);
        w = W([[jA, 1 - b], [jB, b]]);
      } else {
        const b = smooth((u - 0.14) / 0.72);
        w = W([[jA, 1 - b], [jB, b]]);
      }

      stations.push({
        c, ru, rv, w,
        color: (p) => {
          // Clean solid blue upper legs & shoulders (zero white shoulder bleed); crisp short paw transition only at ankle
          const sock = smooth(((L.front ? 0.0235 : 0.0250) * S - p[1]) / (0.0050 * S));
          const px = Math.abs(p[0] / S);
          const py = (p[1] / S) - torsoY;
          // Subtle baked armpit / groin crevice AO on inner-upper leg
          const innerAO = 1.0 - 0.14 * smooth((0.044 - px) / 0.022) * smooth((py - 0.090) / 0.055);
          // Pass 6: rainbow coat tags the paw-sock zone (same cuff boundary as the tuxedo white socks)
          // with vExtra.w = -0.20 so the shader can colour the paws with their own gradient.
          const sockTag = PAW_ZONE_TAG ? 0.08 : 0.03;
          return ex4(mul(mixc(PRIMARY, WHITE, sock), innerAO), sock > 0.45 ? sockTag : STR * 0.9);
        },
      });
    }
    stations[NS - 1].capLen = 0.0040 * S;
    const legStart = B.p.length / 3;
    sweep(B, stations, 18, { refUp: [1, 0, 0], capStart: true, capEnd: true }); // ankle end buried inside the paw mitten
    if (L.front) frontLegRanges.push([legStart, B.p.length / 3]);
    pawList.push({ front: L.front, s: L.s, x: L.pts[3][0] });
  }

  // =========================================================================
  // 5b. SEPARATE ROUNDED WHITE PAW MITTENS WITH SCULPTED TOES & PINK PAW PADS
  // =========================================================================
  const PAD_PINK = mixc(EAR_PINK, NOSE, 0.30);
  const PAD_SHADE = mixc(NOSE_SH, PAD_PINK, 0.35);
  for (const Pw of pawList) {
    const x = Pw.x;
    const zc = (Pw.front ? 0.1285 : ((typeof CAT_REAR_ANATOMY !== "undefined") ? CAT_REAR_ANATOMY.hindPawZ : -0.0845)) * bl; // cp102c // cp98: front paws follow the forward legs
    const soleLift = 0.0014 * S; // recessed slightly so pink paw pads touch y = 0.00000 with zero z-fighting
    const sole = 0.0062 * S, top = 0.0252 * S;
    const pc = [x, sole, zc * S];
    const rr = [0.0182 * S, top - sole, (Pw.front ? 0.0234 : 0.0224) * S * bl];
    const pw = W([[(Pw.front ? "fp" : "hp") + Pw.s, 1]]);
    // White paw mitten with 4 sculpted toe lobes & soft inter-toe groove shading
    ellipsoid(B, pc, rr, 24, 14, pw, (p, lp) => {
      const nx = clamp(lp[0] / rr[0], -1, 1);
      const fwd = smooth((lp[2] / rr[2] - 0.18) / 0.65);
      // 3 shallow inter-toe grooves between 4 toes at nx = -0.52, 0.0, +0.52
      const g0 = Math.exp(-Math.pow((nx + 0.50) / 0.11, 2));
      const g1 = Math.exp(-Math.pow(nx / 0.11, 2));
      const g2 = Math.exp(-Math.pow((nx - 0.50) / 0.11, 2));
      const groove = clamp(g0 + g1 + g2, 0, 1) * fwd * smooth((0.019 * S - p[1]) / (0.010 * S));
      const soleAO = lerp(0.88, 1.0, smooth((p[1] - 0.0015 * S) / (0.005 * S)));
      return ex4(mul(WHITE, soleAO * (1.0 - 0.11 * groove)), PAW_ZONE_TAG ? 0.08 : 0.02);
    }, (lp) => {
      const q = lp.slice();
      if (q[1] < -(sole - soleLift)) q[1] = -(sole - soleLift);
      // 4 distinct rounded feline toe contours on the front (+Z) of the paw
      const nx = clamp(q[0] / rr[0], -1, 1);
      const fwd = smooth((q[2] / rr[2] - 0.10) / 0.75);
      const toeWave = Math.cos(nx * Math.PI * 3.0); // peaks for inner/outer toes, valleys at 3 inter-toe grooves
      const g0 = Math.exp(-Math.pow((nx + 0.50) / 0.13, 2));
      const g1 = Math.exp(-Math.pow(nx / 0.13, 2));
      const g2 = Math.exp(-Math.pow((nx - 0.50) / 0.13, 2));
      const groove = clamp(g0 + g1 + g2, 0, 1);
      const dome = smooth((q[1] + sole) / (0.018 * S));
      q[2] += (0.0018 * S * (1.0 - groove * 1.35) + 0.0005 * S * toeWave) * fwd;
      q[1] -= 0.0009 * S * groove * fwd * dome;
      return { p: q };
    });

    // Central pink metacarpal / metatarsal paw pad (flush on y = 0.00000)
    const padC = [x, 0.0022 * S, (zc - 0.0038 * bl) * S];
    const padR = [0.0074 * S, 0.0022 * S, 0.0066 * S * bl];
    ellipsoid(B, padC, padR, 10, 5, pw, (p, lp) => {
      const rr2 = Math.hypot(lp[0] / padR[0], lp[2] / padR[2]);
      return ex4(mixc(PAD_PINK, PAD_SHADE, smooth((rr2 - 0.55) / 0.45) * 0.45), -0.5);
    }, (lp) => {
      const q = lp.slice();
      // Subtle heart/trilobed feline main pad silhouette
      const nx = q[0] / padR[0], nz = q[2] / padR[2];
      q[2] += 0.0012 * S * Math.cos(nx * Math.PI * 1.2) * Math.max(0, -nz);
      if (q[1] < -0.0022 * S) q[1] = -0.0022 * S;
      return { p: q };
    });

    // 4 tiny pink oval toe beans in an anatomical arc in front of the main pad (flush on y = 0.00000)
    const beans = [
      [-0.0098, 0.0056, 0.0028, 0.0036],
      [-0.0035, 0.0102, 0.0031, 0.0040],
      [ 0.0035, 0.0102, 0.0031, 0.0040],
      [ 0.0098, 0.0056, 0.0028, 0.0036],
    ];
    for (const [bx, bz, brx, brz] of beans) {
      const bc = [x + bx * S, 0.0020 * S, (zc + bz * bl) * S];
      const br = [brx * S, 0.0020 * S, brz * S * bl];
      ellipsoid(B, bc, br, 8, 4, pw, (p, lp) => {
        const d = Math.hypot(lp[0] / br[0], lp[2] / br[2]);
        return ex4(mixc(PAD_PINK, PAD_SHADE, smooth((d - 0.50) / 0.50) * 0.40), -0.5);
      }, (lp) => {
        const q = lp.slice();
        if (q[1] < -0.0020 * S) q[1] = -0.0020 * S;
        return { p: q };
      });
    }
  }

  // =========================================================================
  // 6. SILKY TAPERED TAIL (24 x 14)
  // =========================================================================
  const tpts = TAIL_BIND;
  const tCum = [0];
  for (let i = 1; i < tpts.length; i++) tCum.push(tCum[i - 1] + Math.hypot(...sub(tpts[i], tpts[i - 1])));
  const tTotal = tCum[tCum.length - 1];
  const NTail = 24;
  const tailStations = [];
  for (let i = 0; i < NTail; i++) {
    const u = i / (NTail - 1);
    const d = tTotal * u;
    let k = 0; while (k < tCum.length - 2 && tCum[k + 1] < d) k++;
    const f = (d - tCum[k]) / (tCum[k + 1] - tCum[k] || 1);
    const c = crVec3(tpts, (k + f) / (tpts.length - 1));
    const r = lerp(0.0185, 0.0098, smooth(u)) * S * (u > 0.88 ? lerp(1, 0.50, (u - 0.88) / 0.12) : 1); // Pass 9: no abrupt 1.08 root flare
    const seg = k + f;
    const j0 = clamp(Math.floor(seg - 0.5), 0, 5), j1 = clamp(j0 + 1, 0, 5);
    const bw = clamp(seg - 0.5 - j0, 0, 1);
    const w = seg < 0.5 ? W([["pelvis", 1 - seg], ["tail0", seg]]) : W([["tail" + j0, 1 - smooth(bw)], ["tail" + j1, smooth(bw)]]);
    // Pass 6: softer black tail tip - gradual feather over the last ~22% of the tail (starts at 78%),
    // eased with a smootherstep so there is no crisp cutoff line at either end of the fade.
    const tipU = clamp((u - 0.78) / 0.22, 0, 1);
    const tipT = tipU * tipU * tipU * (tipU * (tipU * 6.0 - 15.0) + 10.0);
    const tailTipC = pal.tailTip || [0.035, 0.035, 0.042];
    tailStations.push({ c, ru: r, rv: r, w, color: () => ex4(mixc(PRIMARY, tailTipC, tipT), STR * 0.95 * (1 - tipT)) });
  }
  tailStations[NTail - 1].capLen = 0.0055 * S;
  {
    // 2.0x pink detail centered cleanly on the midline just under the tail base
    const spotC = [0, 0.1705 * S + torsoY * S, ((typeof CAT_REAR_ANATOMY !== "undefined") ? CAT_REAR_ANATOMY.tailSpotZ : -0.1912) * S * bl]; // cp102c
    const sr = [0.0088 * S, 0.0076 * S, 0.0042 * S];
    ellipsoid(B, spotC, sr, 40, 16, W([["pelvis", 1]]), (p, lp) => {
      const rr = Math.hypot(lp[0] / sr[0], lp[1] / sr[1]);
      const center = Math.exp(-rr * rr * 5.0);
      const edge = smooth((rr - 0.62) / 0.38);
      let c = mixc(EAR_PINK, NOSE_SH, center * 0.32);
      c = mixc(c, PRIMARY, edge * 0.38);
      // Pass 4: 8 fine dark radial crease lines converging toward the centre (puckered detail)
      const ang = Math.atan2(lp[1] / sr[1], lp[0] / sr[0]);
      const dSpoke = Math.abs(Math.sin(ang * 4.0)); // angular distance measure to nearest of 8 spokes (0 on a spoke)
      const crease = (1.0 - smooth((dSpoke - 0.16) / 0.20)) * smooth((rr - 0.08) / 0.10) * (1.0 - smooth((rr - 0.74) / 0.18));
      c = mixc(c, [0.035, 0.014, 0.020], crease * 0.95);
      c = mixc(c, [0.16, 0.07, 0.08], Math.exp(-rr * rr * 60.0) * 0.7);
      return ex4(c, -0.5);
    });
  }
  // =========================================================================
  // Closest-point surface helpers (used for Pass 10 sculpted tail-base fillet & seam blending)
  // =========================================================================
  const closestOnTri = (p, a, b, c) => {
    const ab = sub(b, a), ac = sub(c, a), ap = sub(p, a);
    const d1 = dot(ab, ap), d2 = dot(ac, ap);
    if (d1 <= 0 && d2 <= 0) return a;
    const bp = sub(p, b);
    const d3 = dot(ab, bp), d4 = dot(ac, bp);
    if (d3 >= 0 && d4 <= d3) return b;
    const vc = d1 * d4 - d3 * d2;
    if (vc <= 0 && d1 >= 0 && d3 <= 0) return add(a, mul(ab, d1 / (d1 - d3)));
    const cp = sub(p, c);
    const d5 = dot(ab, cp), d6 = dot(ac, cp);
    if (d6 >= 0 && d5 <= d6) return c;
    const vb = d5 * d2 - d1 * d6;
    if (vb <= 0 && d2 >= 0 && d6 <= 0) return add(a, mul(ac, d2 / (d2 - d6)));
    const va = d3 * d6 - d5 * d4;
    if (va <= 0 && (d4 - d3) >= 0 && (d5 - d6) >= 0) return add(b, mul(sub(c, b), (d4 - d3) / ((d4 - d3) + (d5 - d6))));
    const den = 1 / (va + vb + vc), v = vb * den, w = vc * den;
    return add(a, add(mul(ab, v), mul(ac, w)));
  };
  const triList = (v0, v1) => {
    const T = [];
    for (let t = v0; t < v1; t += 3) {
      const P = [], N = [];
      for (let k = 0; k < 3; k++) { P.push([B.p[(t+k)*3], B.p[(t+k)*3+1], B.p[(t+k)*3+2]]); N.push([B.n[(t+k)*3], B.n[(t+k)*3+1], B.n[(t+k)*3+2]]); }
      const c = mul(add(add(P[0], P[1]), P[2]), 1 / 3);
      const r = Math.max(...P.map(q => Math.hypot(...sub(q, c))));
      T.push({ P, N, c, r });
    }
    return T;
  };
  const closestOnSurface = (T, p) => {
    let best = null, bd = Infinity;
    for (const t of T) {
      const dc = Math.hypot(...sub(p, t.c)) - t.r;
      if (dc > bd) continue;
      const q = closestOnTri(p, t.P[0], t.P[1], t.P[2]);
      const d = Math.hypot(...sub(p, q));
      if (d < bd) { bd = d; best = { t, q }; }
    }
    if (!best) return null;
    const { t, q } = best;
    const [a, b, c] = t.P;
    const v0 = sub(b, a), v1 = sub(c, a), v2 = sub(q, a);
    const d00 = dot(v0, v0), d01 = dot(v0, v1), d11 = dot(v1, v1), d20 = dot(v2, v0), d21 = dot(v2, v1);
    const den = d00 * d11 - d01 * d01;
    let wb = 0, wc = 0;
    if (Math.abs(den) > 1e-18) { wb = (d11 * d20 - d01 * d21) / den; wc = (d00 * d21 - d01 * d20) / den; }
    const wa = 1 - wb - wc;
    let n = [0, 1, 2].map(k => t.N[0][k] * wa + t.N[1][k] * wb + t.N[2][k] * wc);
    if (Math.hypot(...n) < 1e-9) n = t.N[0];
    n = vnorm(n);
    const s = dot(sub(p, q), n);
    return { d: bd, s, n, q };
  };

  // =========================================================================
  // Pass 10: TRUE SCULPTED CONCAVE TAIL-BASE FILLET (C1-continuous Bezier saddle)
  // Bridges the exact rump dome surface (position, normal, pelvis weight, torsoColor)
  // seamlessly into the 20-segment tail tube (welded at kAttach with zero crease/hump).
  // =========================================================================
  const filletOuterNormals = []; // { vi, n0, j } for exact rump-normal blending after smoothBindNormals
  const FILLET_V0 = B.p.length / 3;
  let kAttach = 3;
  {
    const torsoTPre = triList(0, TORSO_V1);
    let cExit = tailStations[1].c;
    let prevC = tailStations[0].c;
    let prevS = (closestOnSurface(torsoTPre, prevC) || { s: -0.02 }).s;
    for (let i = 1; i < tailStations.length - 2; i++) {
      const curC = tailStations[i].c;
      const curS = (closestOnSurface(torsoTPre, curC) || { s: 0 }).s;
      if (prevS <= 0 && curS > 0) {
        const frac = -prevS / (curS - prevS + 1e-9);
        cExit = [0, 1, 2].map(m => lerp(prevC[m], curC[m], frac));
      }
      if (curS >= 0.023 * S) { kAttach = i; break; }
      prevC = curC; prevS = curS;
    }

    const tailTubeStations = tailStations.slice(kAttach);
    const radial = 28; // Pass 10 v2: match torso's 28 radial segments for zero-sawtooth intersection curve
    const NF = 12;
    const T_att = vnorm(sub(tailTubeStations[1].c, tailTubeStations[0].c));
    const refUp = [1, 0, 0];
    const U_att = vnorm(sub(refUp, mul(T_att, dot(refUp, T_att))));
    const V_att = cross(T_att, U_att);
    const stAtt = tailTubeStations[0];
    const rAtt = stAtt.ru;
    const T1 = mul(T_att, -1);

    const blendPelvisW = (wTarget, t) => {
      const map = new Map();
      const pelIdx = JI("pelvis");
      map.set(pelIdx, 1 - t);
      for (const [ji, wv] of wTarget) map.set(ji, (map.get(ji) || 0) + wv * t);
      const entries = [...map.entries()].filter(e => e[1] > 1e-4).sort((a, b) => b[1] - a[1]).slice(0, 4);
      const sum = entries.reduce((a, b) => a + b[1], 0) || 1;
      return entries.map(([ji, wv]) => [ji, wv / sum]);
    };

    // Pass 10 final: pre-compute outer ring P0_surf & N0, then circularly Laplacian-smooth them (4 passes)
    // so facet-snap jitter from torsoTPre never creates radial fold creases on the fillet skirt!
    const outerSpec = [];
    for (let k = 0; k < radial; k++) {
      const ang = (k / radial) * Math.PI * 2;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const radDir = vnorm(add(mul(U_att, ca), mul(V_att, sa)));
      const P1 = add(stAtt.c, mul(radDir, rAtt));
      const up = clamp(radDir[1], 0, 1);
      const dn = clamp(-radDir[1], 0, 1);
      const side = 1 - Math.abs(radDir[1]);
      // Subtle, graceful concave flare preserving 100% of the full Pass 9 rump shape
      const extraFlare = (0.022 * up * up + 0.017 * side + 0.0040 * dn * dn) * S;
      const rawP0 = add(add(cExit, mul(radDir, rAtt + extraFlare)), [0, 0, 0.008 * S * up]);
      const c0 = closestOnSurface(torsoTPre, rawP0);
      outerSpec.push({ ang, ca, sa, radDir, P1, P0_surf: c0 ? c0.q : rawP0, N0: c0 ? c0.n : radDir });
    }
    for (let pass = 0; pass < 4; pass++) {
      const nextP = [], nextN = [];
      for (let k = 0; k < radial; k++) {
        const km = (k - 1 + radial) % radial, kp = (k + 1) % radial;
        nextP.push([0, 1, 2].map(m => 0.25 * outerSpec[km].P0_surf[m] + 0.50 * outerSpec[k].P0_surf[m] + 0.25 * outerSpec[kp].P0_surf[m]));
        nextN.push(vnorm([0, 1, 2].map(m => 0.25 * outerSpec[km].N0[m] + 0.50 * outerSpec[k].N0[m] + 0.25 * outerSpec[kp].N0[m])));
      }
      for (let k = 0; k < radial; k++) { outerSpec[k].P0_surf = nextP[k]; outerSpec[k].N0 = nextN[k]; }
    }

    const filletRings = [];
    for (let j = 0; j <= NF; j++) filletRings.push([]);

    for (let k = 0; k < radial; k++) {
      const { ang, ca, sa, radDir, P1, P0_surf, N0 } = outerSpec[k];
      const P0 = sub(P0_surf, mul(N0, 0.0020 * S));
      const dVec = sub(P1, P0_surf);
      const dLen = Math.hypot(...dVec);
      let T0raw = sub(dVec, mul(N0, dot(dVec, N0)));
      if (Math.hypot(...T0raw) < 1e-6) T0raw = T_att;
      const T0 = vnorm(T0raw);

      const B0 = P0;
      const B1 = add(P0_surf, mul(T0, dLen * 0.46));
      const B2 = add(P1, mul(T1, dLen * 0.40));
      const B3 = P1;

      const colAtt = stAtt.color(P1, ang, ca, sa, 0);
      for (let j = 0; j <= NF; j++) {
        const t = j / NF;
        const omt = 1 - t;
        const p = [0, 1, 2].map(m =>
          omt * omt * omt * B0[m] +
          3 * omt * omt * t * B1[m] +
          3 * omt * t * t * B2[m] +
          t * t * t * B3[m]
        );
        const nApprox = vnorm([0, 1, 2].map(m => lerp(N0[m], radDir[m], smooth(t))));
        const tc = torsoColor(p);
        const ct = smooth(t);
        const col = [
          lerp(tc[0], colAtt[0], ct),
          lerp(tc[1], colAtt[1], ct),
          lerp(tc[2], colAtt[2], ct),
          lerp(tc[3], colAtt[3], ct),
        ];
        const w = j === NF ? stAtt.w : blendPelvisW(stAtt.w, smooth(t));
        filletRings[j].push({ p, n: nApprox, uv: [0.5 + 0.5 * ca, lerp(0.10, 0.0, t)], ex: col, w, _n0: N0 });
      }
    }
    for (let j = 0; j <= NF; j++) {
      const r0 = filletRings[j][0];
      filletRings[j].push({ p: r0.p, n: r0.n, uv: [r0.uv[0], r0.uv[1]], ex: r0.ex, w: r0.w, _n0: r0._n0 });
    }
    for (let j = 0; j < NF; j++) {
      for (let k = 0; k < radial; k++) {
        const vStart = B.p.length / 3;
        B.quad(filletRings[j][k], filletRings[j][k + 1], filletRings[j + 1][k + 1], filletRings[j + 1][k]);
        if (j <= 5) {
          const verts = [
            { q: filletRings[j][k], jv: j },
            { q: filletRings[j][k + 1], jv: j },
            { q: filletRings[j + 1][k + 1], jv: j + 1 },
            { q: filletRings[j][k], jv: j },
            { q: filletRings[j + 1][k + 1], jv: j + 1 },
            { q: filletRings[j + 1][k], jv: j + 1 },
          ];
          for (let m = 0; m < 6; m++) {
            if (verts[m].jv <= 5) filletOuterNormals.push({ vi: vStart + m, j: verts[m].jv });
          }
        }
      }
    }
    sweep(B, tailTubeStations, radial, { refUp: [1, 0, 0], capStart: false, capEnd: true });
  }
  const TAIL_V0 = FILLET_V0;
  const TAIL_V1 = B.p.length / 3;


  // =========================================================================
  // Pass 5/7: round the slightly squared bottom-OUTER corner lip at the base of both ears
  // =========================================================================
  {
    for (let vi = 0; vi < B.p.length / 3; vi++) {
      const px = B.p[vi*3], py = B.p[vi*3+1], pz = B.p[vi*3+2];
      const ax = Math.abs(px);
      if (vi < EAR_V0 || vi >= EAR_V1) continue; // Pass 8: ears only - the skull temple must keep its smooth curve
      if (py < 0.264 || py > 0.292 || ax < 0.047 || pz < 0.13 || pz > 0.235) continue;
      const side = px < 0 ? -1 : 1;
      const outer = smooth((ax - 0.047) / 0.009);
      const low = 1 - smooth((py - 0.270) / 0.020);
      const w = outer * low;
      B.p[vi*3] = px - side * 0.0062 * w;
      B.p[vi*3+1] = py - 0.0012 * w;
    }
  }

  // =========================================================================
  // Pass 9: round the outer cheek/temple silhouette corners (front view) and
  // fill the nape notch where the back of the skull drops into the neck
  // =========================================================================
  {
    const nV = B.p.length / 3;
    for (let vi = SKULL_V0; vi < SKULL_V1; vi++) {
      const px = B.p[vi*3], py = B.p[vi*3+1], pz = B.p[vi*3+2];
      const ax = Math.abs(px);
      if (ax < 0.044 || py < 0.250 || py > 0.280) continue;
      const fy = smooth((0.2795 - py) / 0.0090) * smooth((py - 0.2490) / 0.0130);
      const fx = smooth((ax - 0.044) / 0.011);
      const fz = smooth((pz - 0.150) / 0.020);
      B.p[vi*3] += (px < 0 ? -1 : 1) * 0.0 * S * fy * fx * fz;
    }
    for (let vi = 0; vi < nV; vi++) {
      if (vi >= EAR_V0 && vi < EAR_V1) continue;
      if (vi >= SKULL_V1 && vi < EAR_V0) continue; // eyes, lids, muzzle pads: leave alone
      const px = B.p[vi*3], py = B.p[vi*3+1], pz = B.p[vi*3+2];
      if (py < 0.244 || pz < 0.106 || pz > 0.138) continue;
      const ax = Math.abs(px);
      if (ax > 0.032) continue;
      const fz = Math.exp(-Math.pow((pz - 0.1225) / 0.0075, 2));
      const fx = 1 - smooth((ax - 0.010) / 0.022);
      const fy = smooth((py - 0.244) / 0.007);
      B.p[vi*3+1] += 0.0040 * S * fz * fx * fy;
    }
  }


  // Pass 9 (#1): ease the concave kink where the outer lower ear edge meets the temple silhouette
  // (front view). Only the outer lower ear edge moves outward; the skull temple is untouched.
  {
    for (let vi = EAR_V0; vi < EAR_V1; vi++) {
      const px = B.p[vi*3], py = B.p[vi*3+1], pz = B.p[vi*3+2];
      const ax = Math.abs(px);
      if (ax < 0.0490) continue;
      const fx = smooth((ax - 0.0490) / 0.0035);
      const fy = Math.exp(-Math.pow((py - 0.2768) / 0.0030, 2));
      const fz = smooth((pz - 0.160) / 0.006) * smooth((0.182 - pz) / 0.006);
      B.p[vi*3] += (px < 0 ? -1 : 1) * 0.0011 * S * fx * fy * fz;
    }
  }

  smoothBindNormals(B);

  // (Pass 10: closestOnSurface helpers & dynamic vertex markers defined above)

  // =========================================================================
  // Pass 7: smoothly blend upper front-shoulder vertex normals toward the chest
  // wall normal so there is zero lighting crease or caved-in fold at the junction
  // =========================================================================
  {
    for (const [s0, s1] of frontLegRanges) {
      for (let vi = s0; vi < s1; vi++) {
        const px = B.p[vi*3], py = B.p[vi*3+1], pz = B.p[vi*3+2];
        const pyN = (py / S) - torsoY;
        const w = smooth((pyN - 0.118) / 0.032);
        if (w <= 0) continue;
        // Outward normal of the curved chest/ribcage wall at (px, py, pz)
        const cz = clamp(pz / (S * bl), 0.04, 0.11);
        const chestN = vnorm([px / (0.072 * S), (pyN - 0.176) / 0.070, (pz / (S * bl) - 0.072) * 0.35]);
        const nx = lerp(B.n[vi*3],   chestN[0], w * 0.78);
        const ny = lerp(B.n[vi*3+1], chestN[1], w * 0.78);
        const nz = lerp(B.n[vi*3+2], chestN[2], w * 0.78);
        const nn = vnorm([nx, ny, nz]);
        B.n[vi*3] = nn[0]; B.n[vi*3+1] = nn[1]; B.n[vi*3+2] = nn[2];
      }
    }
  }

  // =========================================================================
  // Pass 8: neck-to-chest, skull-to-neck and ear-to-skull seam blending +
  // front-leg poke-through (tiny blue sliver on the white chest edge)
  // =========================================================================
  {
    const torsoT = triList(0, TORSO_V1);
    const skullT = triList(SKULL_V0, SKULL_V1);
    const setN = (vi, n) => { B.n[vi*3] = n[0]; B.n[vi*3+1] = n[1]; B.n[vi*3+2] = n[2]; };
    const getN = (vi) => [B.n[vi*3], B.n[vi*3+1], B.n[vi*3+2]];
    const blendN = (vi, target, w) => { if (w <= 0) return; const n = getN(vi); setN(vi, vnorm([0,1,2].map(k => lerp(n[k], target[k], w)))); };
    const band = (sv, inner, outer) => 1 - smooth((Math.abs(sv) - inner) / (outer - inner));

    // 1) Neck <-> chest: blend neck normals toward the chest surface near the intersection curve,
    //    and soften any small neck lip standing proud of the chest right at the curve.
    //    Pass 10: widen blend across the front white chest bib to erase the faint U-shaped shade line.
    for (let vi = NECK_V0; vi < NECK_V1; vi++) {
      const p = [B.p[vi*3], B.p[vi*3+1], B.p[vi*3+2]];
      const c = closestOnSurface(torsoT, p);
      if (!c) continue;
      const isFrontBib = p[2] > 0.105 * S && p[1] < 0.215 * S;
      const w = isFrontBib ? band(c.s, 0.0040 * S, 0.0230 * S) : band(c.s, 0.0030 * S, 0.0130 * S);
      blendN(vi, c.n, (isFrontBib ? 0.94 : 0.82) * w);
      if (c.s > 0.0003 * S && c.s < 0.0130 * S) {
        const wPush = band(c.s, 0.0030 * S, 0.0130 * S);
        const push = (c.s - 0.0003 * S) * 0.92 * wPush;
        for (let k = 0; k < 3; k++) B.p[vi*3+k] -= c.n[k] * push;
      }
    }
    // chest vertices lying just under the neck rim: blend toward neighbouring neck normals
    const neckT = triList(NECK_V0, NECK_V1);
    for (let vi = 0; vi < TORSO_V1; vi++) {
      const p = [B.p[vi*3], B.p[vi*3+1], B.p[vi*3+2]];
      if (p[2] < 0.07 * S) continue;
      const c = closestOnSurface(neckT, p);
      if (!c || c.d > 0.007 * S) continue;
      const w = 1 - smooth((c.d - 0.0025 * S) / (0.007 * S - 0.0025 * S));
      blendN(vi, c.n, 0.45 * w);
    }
    // Pass 8b: the chest front is an open ring around the neck; on the lower/side arc that ring
    // stands 6-12 mm proud of the neck surface, which is the visible curved overlap seam.
    // Sink every chest vertex that is proud of the neck (within ~16 mm) to just under the neck
    // surface, with a smooth falloff, and match its normal to the neck.
    for (let vi = 0; vi < TORSO_V1; vi++) {
      const p = [B.p[vi*3], B.p[vi*3+1], B.p[vi*3+2]];
      if (p[2] < 0.1435 * S) continue; // rim ring only - never the outer side wall
      const c = closestOnSurface(neckT, p);
      if (!c || c.d > 0.0145 * S) continue;
      if (c.s > 0.0006 * S) {
        const w = 1 - smooth((c.d - 0.0115 * S) / (0.0145 * S - 0.0115 * S));
        const target = -0.0012 * S;
        const move = (c.s - target) * w;
        for (let k = 0; k < 3; k++) B.p[vi*3+k] -= c.n[k] * move;
        blendN(vi, c.n, 0.6 * w);
      }
    }

    // 2) Skull <-> neck: soften the collar step where the back of the skull meets the upper neck
    for (let vi = NECK_V0; vi < NECK_V1; vi++) {
      const p = [B.p[vi*3], B.p[vi*3+1], B.p[vi*3+2]];
      const c = closestOnSurface(skullT, p);
      if (!c) continue;
      const w = band(c.s, 0.0020 * S, 0.0095 * S);
      blendN(vi, c.n, 0.80 * w);
      if (c.s > 0.0004 * S && c.s < 0.0045 * S) {
        const push = (c.s - 0.0004 * S) * 0.55 * w;
        for (let k = 0; k < 3; k++) B.p[vi*3+k] -= c.n[k] * push;
      }
    }
    const neckT2 = triList(NECK_V0, NECK_V1);
    for (let vi = SKULL_V0; vi < SKULL_V1; vi++) {
      const p = [B.p[vi*3], B.p[vi*3+1], B.p[vi*3+2]];
      if (p[2] > HC[2] + 0.004 * S) continue; // back half of the skull only
      const c = closestOnSurface(neckT2, p);
      if (!c || c.d > 0.007 * S) continue;
      const w = 1 - smooth((c.d - 0.0025 * S) / (0.007 * S - 0.0025 * S));
      blendN(vi, c.n, 0.45 * w);
    }

    // 3) Ear bases: blend ear normals into the skull near the ear-to-skull intersection (removes ring seam)
    for (let vi = EAR_V0; vi < EAR_V1; vi++) {
      const p = [B.p[vi*3], B.p[vi*3+1], B.p[vi*3+2]];
      const c = closestOnSurface(skullT, p);
      if (!c) continue;
      const w = band(c.s, 0.0018 * S, 0.0090 * S);
      blendN(vi, c.n, 0.70 * w);
    }
    const earT = triList(EAR_V0, EAR_V1);
    for (let vi = SKULL_V0; vi < SKULL_V1; vi++) {
      const p = [B.p[vi*3], B.p[vi*3+1], B.p[vi*3+2]];
      if (p[1] < HC[1] + 0.012 * S) continue;
      const c = closestOnSurface(earT, p);
      if (!c || c.d > 0.006 * S) continue;
      const w = 1 - smooth((c.d - 0.002 * S) / (0.006 * S - 0.002 * S));
      blendN(vi, c.n, 0.35 * w);
    }

    // 4) Front legs poking through the white chest front (tiny blue sliver): push those leg
    //    vertices just inside the chest surface. Only the forward-facing upper leg part.
    // cp98: skipped. With the front legs moved under the neck/chest, this push carved a notch
    // out of the shoulder. Without it the shoulder meets the chest cleanly.
    for (const [s0, s1] of []) {
      for (let vi = s0; vi < s1; vi++) {
        const p = [B.p[vi*3], B.p[vi*3+1], B.p[vi*3+2]];
        const pyN = (pyN => pyN)(p[1] / S - torsoY);
        if (pyN < 0.112 || pyN > 0.150) continue;
        if (p[2] < 0.078 * S * bl) continue;
        const c = closestOnSurface(torsoT, p);
        if (!c) continue;
        if (c.s > -0.0032 * S && c.s < 0.0085 * S) {
          const target = -0.0032 * S;
          const move = c.s - target;
          for (let k = 0; k < 3; k++) B.p[vi*3+k] -= c.n[k] * move;
        }
      }
    }
  }

  // =========================================================================
  // Pass 5: flush closed eyelids. Fit the smooth skull curvature from the skin
  // ring around each eye socket and lay the closed lid on that surface (+0.2 mm),
  // with normals taken from the fitted surface so the closed eye reads as
  // continuous face skin with only the thin dark lash seam.
  // =========================================================================
  {
    const skullTLid = triList(SKULL_V0, SKULL_V1);
    const lidSet = new Set(lidVerts.map(l => l.vi));
    const eyeSet = new Set(eyeVerts);
    const nAll = B.p.length / 3;
    for (const sx of [-1, 1]) {
      const ec = [HC[0] + sx * eyeLocalX, HC[1] + eyeLocalY, HC[2] + eyeLocalZ];
      // gather skin samples in an elliptical ring around the eye (outside the lid footprint)
      const rows = [];
      for (let vi = 0; vi < nAll; vi++) {
        if (lidSet.has(vi) || eyeSet.has(vi)) continue;
        if (B.ex[vi*4+3] < -0.25) continue; // nose leather etc.
        const x = B.p[vi*3], y = B.p[vi*3+1], z = B.p[vi*3+2];
        if (z < ec[2] - 0.012) continue;
        const dx = (x - ec[0]) / 0.0132, dy = (y - ec[1]) / 0.0118;
        const rr = Math.hypot(dx, dy);
        if (rr < 1.55 || rr > 2.55) continue;
        rows.push([x - ec[0], y - ec[1], z, B.n[vi*3], B.n[vi*3+1], B.n[vi*3+2]]);
      }
      // Pass 10 v2: fit a smooth linear normal field directly to the surrounding skull's actual B.n
      // (eliminates the steep quadratic ny=+0.35 bright-top / dark-bottom circular disc!)
      const solve3 = (A, rhs) => {
        const M = A.map((r, i) => [...r, rhs[i]]);
        for (let i = 0; i < 3; i++) {
          let piv = i; for (let r = i + 1; r < 3; r++) if (Math.abs(M[r][i]) > Math.abs(M[piv][i])) piv = r;
          [M[i], M[piv]] = [M[piv], M[i]];
          for (let r = 0; r < 3; r++) { if (r === i) continue; const f = M[r][i] / (M[i][i] || 1e-12); for (let c = i; c < 4; c++) M[r][c] -= f * M[i][c]; }
        }
        return M.map((row, i) => row[3] / (row[i] || 1e-12));
      };
      const A3 = [[0,0,0],[0,0,0],[0,0,0]];
      const rx = [0,0,0], ry = [0,0,0], rz = [0,0,0], rzz = [0,0,0];
      for (const [x, y, z, nx, ny, nz] of rows) {
        const b = [1, x, y];
        for (let i = 0; i < 3; i++) {
          for (let j = 0; j < 3; j++) A3[i][j] += b[i] * b[j];
          rx[i] += b[i] * nx; ry[i] += b[i] * ny; rz[i] += b[i] * nz; rzz[i] += b[i] * z;
        }
      }
      const cnx = solve3(A3, rx), cny = solve3(A3, ry), cnz = solve3(A3, rz), co = solve3(A3, rzz);
      const fitZ = (x, y) => co[0] + co[1] * x + co[2] * y;
      const fitN = (x, y) => vnorm([
        cnx[0] + cnx[1] * x + cnx[2] * y,
        cny[0] + cny[1] * x + cny[2] * y - 0.045 * smooth(y / (0.012 * S)),
        cnz[0] + cnz[1] * x + cnz[2] * y,
      ]);
      const done = new Map();
      for (const l of lidVerts) {
        const c = l.closed;
        if (Math.sign(c[0] - HC[0]) !== sx && Math.abs(c[0] - HC[0]) > 1e-6) continue;
        const x = c[0] - ec[0], y = c[1] - ec[1];
        const dx = x / 0.0132, dy = y / 0.0118;
        const rr = Math.hypot(dx, dy);
        const surf = fitZ(x, y) + 0.00022 * S;
        // blend toward the fitted skin surface; outer rim rows sink flush into the skin
        const rimBlend = smooth((rr - 1.02) / 0.28);
        const target = lerp(surf, fitZ(x, y) - 0.00015 * S, rimBlend);
        // Pass 5: keep Pass 4 closed-lid positions (cover eyeball, no poke-through); only normals change
        // tuck the outer lid rim back so the lid edge meets the skull flush (no raised circular rim)
        const tuck = 0.0036 * S * rimBlend; // Pass 8: sink the outer closed-lid rim deeper under the face skin so the disc edge stops showing
        l.closed = [c[0], c[1], c[2] - tuck];
        B.p[l.vi*3+2] = c[2] - tuck;
        let n = fitN(x, y);
        if (rimBlend > 0.01) {
          const cs = closestOnSurface(skullTLid, l.closed);
          if (cs) n = vnorm([0, 1, 2].map(m => lerp(n[m], cs.n[m], rimBlend * 0.85)));
        }
        B.n[l.vi*3] = n[0]; B.n[l.vi*3+1] = n[1]; B.n[l.vi*3+2] = n[2];
      }
      lidFitInfo = lidFitInfo || [];
      lidFitInfo.push({ sx, samples: rows.length, co: co.map(v => +v.toFixed(4)) });
    }
  }

  // =========================================================================
  // Pass 9 (#4): tail root flows out of the rump - blend tail-root normals toward
  // the rump surface near the intersection curve, and smooth the torso normals
  // across the torso -> rump-dome junction (z = -0.165)
  // =========================================================================
  {
    const getN = (vi) => [B.n[vi*3], B.n[vi*3+1], B.n[vi*3+2]];
    const setN = (vi, n) => { B.n[vi*3] = n[0]; B.n[vi*3+1] = n[1]; B.n[vi*3+2] = n[2]; };
    // 1) First smooth the torso normals across the torso -> rump-dome junction (z = -0.165)
    {
      const grp = new Map();
      for (let vi = 0; vi < TORSO_V1; vi++) {
        const key = [0,1,2].map(k => Math.round(B.p[vi*3+k] * 1e5)).join(",");
        if (!grp.has(key)) grp.set(key, []);
        grp.get(key).push(vi);
      }
      const reps = [...grp.values()].map(g => g[0]).filter(vi => B.p[vi*3+1] > 0.19 * S && B.p[vi*3+2] < -0.10 * S && B.p[vi*3+2] > -0.20 * S);
      const orig = new Map(reps.map(vi => [vi, getN(vi)]));
      for (const vi of reps) {
        const p = [B.p[vi*3], B.p[vi*3+1], B.p[vi*3+2]];
        let acc = [0,0,0], wsum = 0;
        for (const vj of reps) {
          const q = [B.p[vj*3], B.p[vj*3+1], B.p[vj*3+2]];
          const dz = q[2] - p[2], dx = q[0] - p[0], dy = q[1] - p[1];
          if (Math.abs(dz) > 0.011 * S) continue;
          if (Math.hypot(dx, dy) > 0.010 * S) continue;
          const w = Math.exp(-(dz*dz) / (2 * Math.pow(0.0055 * S, 2))) * Math.exp(-(dx*dx + dy*dy) / (2 * Math.pow(0.006 * S, 2)));
          const n = orig.get(vj);
          for (let k = 0; k < 3; k++) acc[k] += n[k] * w;
          wsum += w;
        }
        if (wsum <= 0) continue;
        const nn = vnorm(acc);
        const key = [0,1,2].map(k => Math.round(B.p[vi*3+k] * 1e5)).join(",");
        for (const vj of grp.get(key)) setN(vj, nn);
      }
    }
    // 2) Spatial Gaussian normal smoothing across the fillet skirt itself (eliminates any subtle radial fold creases)
    {
      const fGrp = new Map();
      const FILLET_END = FILLET_V0 + 12 * 28 * 6;
      for (let vi = FILLET_V0; vi < Math.min(FILLET_END, TAIL_V1); vi++) {
        const key = [0,1,2].map(k => Math.round(B.p[vi*3+k] * 1e5)).join(",");
        if (!fGrp.has(key)) fGrp.set(key, []);
        fGrp.get(key).push(vi);
      }
      const fReps = [...fGrp.values()].map(g => g[0]);
      for (let pass = 0; pass < 2; pass++) {
        const orig = new Map(fReps.map(vi => [vi, getN(vi)]));
        for (const vi of fReps) {
          const p = [B.p[vi*3], B.p[vi*3+1], B.p[vi*3+2]];
          let acc = [0,0,0], wsum = 0;
          for (const vj of fReps) {
            const q = [B.p[vj*3], B.p[vj*3+1], B.p[vj*3+2]];
            const dist = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]);
            if (dist > 0.014 * S) continue;
            const w = Math.exp(-(dist * dist) / (2 * Math.pow(0.0065 * S, 2)));
            const n = orig.get(vj);
            for (let k = 0; k < 3; k++) acc[k] += n[k] * w;
            wsum += w;
          }
          if (wsum <= 0) continue;
          const nn = vnorm(acc);
          const key = [0,1,2].map(k => Math.round(B.p[vi*3+k] * 1e5)).join(",");
          for (const vj of fGrp.get(key)) setN(vj, nn);
        }
      }
    }
    // 3) Now build FINAL torsoT and blend the sculpted fillet outer rings (j=0..5) smoothly to the EXACT final rump normals!
    const torsoT = triList(0, TORSO_V1);
    for (const f of filletOuterNormals) {
      const w = Math.pow(1 - smooth(f.j / 6), 1.55);
      if (w <= 0) continue;
      const p = [B.p[f.vi*3], B.p[f.vi*3+1], B.p[f.vi*3+2]];
      const c = closestOnSurface(torsoT, p);
      if (!c) continue;
      const n = getN(f.vi);
      setN(f.vi, vnorm([0, 1, 2].map(k => lerp(n[k], c.n[k], w))));
    }
  }

  if (typeof CAT_REAR_ANATOMY !== "undefined" && CAT_REAR_ANATOMY.blendHipWeights) CAT_REAR_ANATOMY.blendHipWeights(B, skel); // cp102c
  if (typeof CAT_FUR_HULL !== "undefined" && CAT_FUR_HULL.blendTorsoLegWeights) CAT_FUR_HULL.blendTorsoLegWeights(B, TORSO_V1, skel, S, bl, torsoY); // furhull
  return { B, lidVerts, eyeVerts, frontLegRanges };
}

// ---------- Skeleton runtime ----------
function createRig(opts) {
  opts = opts || {};
  const palName = typeof opts.palette === "string" ? opts.palette : "blueTux";
  const pal = typeof opts.palette === "object" && opts.palette ? Object.assign({}, PALETTES.blueTux, opts.palette) : Object.assign({}, PALETTES[palName] || PALETTES.blueTux);
  if (opts.coat) Object.assign(pal, opts.coat);
  // aliases so callers can use either whisker/whiskerColor and tailTip/tailTipColor
  if (pal.whiskerColor && !(opts.coat && opts.coat.whisker) && !(typeof opts.palette === "object" && opts.palette.whisker)) pal.whisker = pal.whiskerColor;
  if (typeof opts.palette === "object" && opts.palette.whisker && !opts.palette.whiskerColor) pal.whiskerColor = opts.palette.whisker;
  if (pal.tailTipColor && !pal.tailTip) pal.tailTip = pal.tailTipColor;
  if (opts.coatMode) pal.coatMode = opts.coatMode;
  const skel = buildSkeletonDef(opts.proportions);
  const { JOINT_DEF, J, metrics } = skel;
  const JI = (n) => J[n];
  const { B, lidVerts, eyeVerts, frontLegRanges } = buildBindMesh(skel, pal);

  const nV = B.p.length / 3;
  const NJ = JOINT_DEF.length;
  const parent = JOINT_DEF.map(d => d[1] == null ? -1 : JI(d[1]));
  const bindPos = JOINT_DEF.map(d => d[2]);
  const localBind = JOINT_DEF.map((d, i) => parent[i] < 0 ? d[2].slice() : sub(d[2], bindPos[parent[i]]));
  const pose = JOINT_DEF.map(() => ({ tx: 0, ty: 0, tz: 0, rx: 0, ry: 0, rz: 0, sx: 1, sy: 1, sz: 1 }));
  const world = JOINT_DEF.map(() => new Float32Array(16));
  const skin = JOINT_DEF.map(() => new Float32Array(16));
  const out = new Float32Array(nV * 13);

  const wIdx = new Int16Array(nV * 4), wVal = new Float32Array(nV * 4);
  for (let v = 0; v < nV; v++) {
    const ws = B.w[v];
    for (let k = 0; k < 4; k++) {
      if (k < ws.length) { wIdx[v*4+k] = ws[k][0]; wVal[v*4+k] = ws[k][1]; }
      else { wIdx[v*4+k] = 0; wVal[v*4+k] = 0; }
    }
  }
  for (let v = 0; v < nV; v++) {
    out[v*13+6] = B.uv[v*2]; out[v*13+7] = B.uv[v*2+1];
    out[v*13+8] = 9;
    out[v*13+9] = B.ex[v*4]; out[v*13+10] = B.ex[v*4+1]; out[v*13+11] = B.ex[v*4+2]; out[v*13+12] = B.ex[v*4+3];
  }
  const bindP = Float32Array.from(B.p), bindN = Float32Array.from(B.n);
  const lid = lidVerts.map(l => ({ vi: l.vi, open: l.open, closed: l.closed }));
  let blink = 0, pupilDil = 0, lastMinYVal = 0, lastMaxYVal = 0, evalDirty = true;

  function resetPose() {
    for (const p of pose) { p.tx = p.ty = p.tz = 0; p.rx = p.ry = p.rz = 0; p.sx = p.sy = p.sz = 1; }
    blink = 0; evalDirty = true;
  }
  function setBlink(b) { blink = clamp(b, 0, 1); evalDirty = true; }
  // Pupil dilation 0..1 (0 = narrow vertical slit, 1 = wide round pupil); read by the eye shader via vExtra.x
  function setPupil(dv) { pupilDil = clamp(dv, 0, 1); for (const vi of eyeVerts) out[vi*13+9] = pupilDil; }
  function getBlink() { return blink; }
  function markDirty() { evalDirty = true; }
  function lastMinY() { if (evalDirty) evaluate(); return lastMinYVal; }
  function lastMaxY() { if (evalDirty) evaluate(); return lastMaxYVal; }

  const _tmpM = new Float32Array(16);
  let _evalCount = 0;
  function evalCount() { return _evalCount; }
  function isDirty() { return evalDirty; }
  function evaluate() {
    if (!evalDirty) return out;
    _evalCount++;
    let minY = Infinity, maxY = -Infinity;
    for (let i = 0; i < NJ; i++) {
      const p = pose[i], lb = localBind[i];
      const L = mTRS(lb[0] + p.tx, lb[1] + p.ty, lb[2] + p.tz, p.rx, p.ry, p.rz, p.sx, p.sy, p.sz, _tmpM);
      if (parent[i] < 0) world[i].set(L); else mMul(world[parent[i]], L, world[i]);
      const S = skin[i]; S.set(world[i]);
      const bp = bindPos[i];
      S[12] -= S[0]*bp[0] + S[4]*bp[1] + S[8]*bp[2];
      S[13] -= S[1]*bp[0] + S[5]*bp[1] + S[9]*bp[2];
      S[14] -= S[2]*bp[0] + S[6]*bp[1] + S[10]*bp[2];
    }
    const bl = smooth(blink);
    for (const l of lid) {
      for (let k = 0; k < 3; k++) bindP[l.vi*3+k] = lerp(l.open[k], l.closed[k], bl);
      out[l.vi*13+6] = blink; // vUv.x = blink amount (lash line fades in as the eye closes)
    }
    for (let v = 0; v < nV; v++) {
      const px = bindP[v*3], py = bindP[v*3+1], pz = bindP[v*3+2];
      const nx = bindN[v*3], ny = bindN[v*3+1], nz = bindN[v*3+2];
      let ox = 0, oy = 0, oz = 0, mx = 0, my = 0, mz = 0;
      for (let k = 0; k < 4; k++) {
        const w = wVal[v*4+k]; if (w === 0) continue;
        const S = skin[wIdx[v*4+k]];
        ox += w * (S[0]*px + S[4]*py + S[8]*pz + S[12]);
        oy += w * (S[1]*px + S[5]*py + S[9]*pz + S[13]);
        oz += w * (S[2]*px + S[6]*py + S[10]*pz + S[14]);
        mx += w * (S[0]*nx + S[4]*ny + S[8]*nz);
        my += w * (S[1]*nx + S[5]*ny + S[9]*nz);
        mz += w * (S[2]*nx + S[6]*ny + S[10]*nz);
      }
      if (oy < minY) minY = oy;
      if (oy > maxY) maxY = oy;
      const o = v * 13;
      out[o] = ox; out[o+1] = oy; out[o+2] = oz;
      const nl = Math.hypot(mx, my, mz) || 1;
      out[o+3] = mx / nl; out[o+4] = my / nl; out[o+5] = mz / nl;
    }
    lastMinYVal = minY; lastMaxYVal = maxY; evalDirty = false;
    return out;
  }

  const byName = {};
  JOINT_DEF.forEach((d, i) => { byName[d[0]] = pose[i]; });

  return {
    pose: byName, poseArr: pose, resetPose, setBlink, setPupil, getBlink, markDirty, isDirty, evalCount, lastMinY, lastMaxY, evaluate, data: out,
    vertexCount: nV, triCount: B.tris, jointNames: JOINT_DEF.map(d => d[0]),
    jointWorld: (name) => { const m = world[JI(name)]; return [m[12], m[13], m[14]]; },
    // cp101: bone matrices + static bind data for GPU skinning (js/scene/cat-gpu-skin.js)
    computeSkinMatrices: () => {
      for (let i = 0; i < NJ; i++) {
        const p = pose[i], lb = localBind[i];
        const L = mTRS(lb[0] + p.tx, lb[1] + p.ty, lb[2] + p.tz, p.rx, p.ry, p.rz, p.sx, p.sy, p.sz, _tmpM);
        if (parent[i] < 0) world[i].set(L); else mMul(world[parent[i]], L, world[i]);
        const S = skin[i]; S.set(world[i]);
        const bp = bindPos[i];
        S[12] -= S[0]*bp[0] + S[4]*bp[1] + S[8]*bp[2];
        S[13] -= S[1]*bp[0] + S[5]*bp[1] + S[9]*bp[2];
        S[14] -= S[2]*bp[0] + S[6]*bp[1] + S[10]*bp[2];
      }
      const packed = new Float32Array(NJ * 16);
      for (let i = 0; i < NJ; i++) packed.set(skin[i], i * 16);
      return packed;
    },
    gpuBind: () => ({ p: B.p, n: B.n, uv: B.uv, ex: B.ex, w: B.w, lids: lid, nV, NJ, blink: () => blink }),
    posedBoundsY: () => {
      const bl = smooth(blink);
      for (const l of lid) {
        for (let k = 0; k < 3; k++) bindP[l.vi*3+k] = lerp(l.open[k], l.closed[k], bl);
      }
      let minY = Infinity, maxY = -Infinity;
      for (let v = 0; v < nV; v++) {
        const px = bindP[v*3], py = bindP[v*3+1], pz = bindP[v*3+2];
        let oy = 0;
        for (let k = 0; k < 4; k++) {
          const w = wVal[v*4+k]; if (w === 0) continue;
          const S = skin[wIdx[v*4+k]];
          oy += w * (S[1]*px + S[5]*py + S[9]*pz + S[13]);
        }
        if (oy < minY) minY = oy;
        if (oy > maxY) maxY = oy;
      }
      lastMinYVal = minY; lastMaxYVal = maxY;
      return [minY, maxY];
    },
    bindPos: (name) => bindPos[JI(name)],
    metrics, palette: pal,
  };
}

const api = {
  createRig,
  PALETTES,
  DEFAULT_PROPORTIONS,
  getMetrics: (prop) => buildSkeletonDef(prop).metrics,
  VERSION: "2.4",
  FORMAT: "13 floats/vertex: pos3 norm3 uv2 mat1 extra4 (REAL_APT compatible)",
};
if (typeof window !== "undefined") window.CAT_RIG_V2 = api;
if (typeof globalThis !== "undefined") globalThis.CAT_RIG_V2 = api;
})();

/* ==== CAT MOTION V2.4 — Distance-coupled foot-locking walk IK + procedural feline motion ====
 * Consumes rig.metrics directly from CAT_RIG_V2 (zero hardcoded bone lengths or offsets).
 * Features:
 *   - Distance-coupled stride phase: dPhase = (speed * dt) / strideLength
 *   - Exact 2-bone analytical IK on forelegs (sh->el->fw) and hindlegs (hip->kn->hk)
 *   - World-space stance paw locking: d(dz)/d(dist) = -1.0 across the full stance duty cycle
 *   - Root-bob vertical compensation so planted paws stay flush on y = 0 with zero clipping/floating
 *   - Full state machine preserved (idle | walk | sit | crouch | leap | air | land | held | thrown | sleep)
 */
(function () {
"use strict";

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

class Spring {
  constructor(v, omega) { this.x = v; this.v = 0; this.t = v; this.w = omega || 14; }
  step(dt) {
    if (dt <= 0) return this.x;
    const w = this.w, x = this.x - this.t, e = Math.exp(-w * dt);
    const tmp = (this.v + w * x) * dt;
    this.x = this.t + (x + tmp) * e;
    this.v = (this.v - w * tmp) * e;
    return this.x;
  }
  set(v) { this.x = v; this.t = v; this.v = 0; }
}

const CH = ["rx", "ry", "rz", "tx", "ty", "tz", "sx", "sy", "sz"];

function create(rig, opts) {
  opts = opts || {};
  const M = rig.metrics;
  const springs = {};
  for (const n of rig.jointNames) {
    springs[n] = {};
    for (const c of CH) springs[n][c] = new Spring(c[0] === "s" ? 1 : 0, 16);
  }
  const root = { x: new Spring(0, 12), y: new Spring(0, 18), z: new Spring(0, 12), yaw: new Spring(0, 10) };

  let prevStateForJump = "";
  let stateName = "idle", stateT0 = 0, prevT = null;
  let walkDist = 0, walkPhase = 0, tailPhase = 0;
  let walkSpeed = opts.speed != null ? opts.speed : 0.22; // m/s
  let blinkT = -10, nextBlink = 2.2, earT = -10, nextEar = 3.1;
  let lookYaw = 0, lookPitch = 0, lookTarget = null;
  let timeline = null;
  const log = [];

  function setState(s, t) {
    if (s !== stateName) { log.push([+(t).toFixed(2), stateName, s]); stateName = s; stateT0 = t; }
  }

  function targets() {
    const T = {};
    for (const n of rig.jointNames) T[n] = { rx: 0, ry: 0, rz: 0, tx: 0, ty: 0, tz: 0, sx: 1, sy: 1, sz: 1 };
    T.rootY = 0; T.rootPitch = 0; T.blink = 0;
    return T;
  }

  // Exact 2-bone analytical IK for front leg using rig.metrics.front
  // dz: forward offset from neutral paw; lift: height above floor; rootYOff: body vertical offset to cancel
  function frontLegIK(T, s, dz, lift, rootYOff, swingFlex) {
    const F = M.front;
    const L1 = F.L1, L2 = F.L2;
    const pawY = F.fpY + lift - (rootYOff || 0);
    const pawZ = F.fpZ + dz;
    const wy = pawY + F.wristOffY;
    const wz = pawZ - F.wristOffZ;
    const dy = F.shY - wy;
    const dzz = wz - F.shZ;
    let d = Math.hypot(dy, dzz);
    d = clamp(d, Math.abs(L1 - L2) + 1e-4, (L1 + L2) * 0.9985);
    const base = Math.atan2(dzz, dy);
    const cosA = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1);
    const cosB = clamp((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1);
    const A = Math.acos(cosA);
    const B = Math.acos(cosB);
    // Elbow bends backward (-Z)
    const upperAbs = base - A;
    const lowerAbs = upperAbs + (Math.PI - B);
    const sh = -(upperAbs - F.bindUpperAng);
    const el = -((lowerAbs - upperAbs) - (F.bindLowerAng - F.bindUpperAng));
    T["sh" + s].rx = sh;
    T["el" + s].rx = el;
    // Keep paw flat during stance, softly flexed during swing
    const flex = swingFlex || 0;
    T["fw" + s].rx = -(sh + el) + flex;
    T["fp" + s].rx = -flex * 0.45;
  }

  // Exact 2-bone analytical IK for hind leg using rig.metrics.hind
  function hindLegIK(T, s, dz, lift, rootYOff, swingFlex) {
    const H = M.hind;
    const L1 = H.L1, L2 = H.L2;
    const pawY = H.hpY + lift - (rootYOff || 0);
    const pawZ = H.hpZ + dz;
    const hy = pawY + H.hockOffY;
    const hz = pawZ - H.hockOffZ;
    const dy = H.hipY - hy;
    const dzz = hz - H.hipZ;
    let d = Math.hypot(dy, dzz);
    d = clamp(d, Math.abs(L1 - L2) + 1e-4, (L1 + L2) * 0.9985);
    const base = Math.atan2(dzz, dy);
    const cosA = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1);
    const cosB = clamp((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1);
    const A = Math.acos(cosA);
    const B = Math.acos(cosB);
    // Knee bends forward (+Z)
    const upperAbs = base + A;
    const lowerAbs = upperAbs - (Math.PI - B);
    const hip = -(upperAbs - H.bindUpperAng);
    const kn  = -((lowerAbs - upperAbs) - (H.bindLowerAng - H.bindUpperAng));
    T["hip" + s].rx = hip;
    T["kn" + s].rx  = kn;
    const flex = swingFlex || 0;
    T["hk" + s].rx = -(hip + kn) + flex * 0.55;
    T["hp" + s].rx = -flex * 0.40;
  }

  let breathAmp = 0, breathPhase = 0;
  function tailCurve(T, t, o) {
    for (let i = 0; i < 6; i++) {
      const u = i / 5;
      const lag = tailPhase - u * 2.1;
      T["tail" + i].ry = Math.sin(lag) * o.waveAmp * (0.25 + 0.75 * u) + (o.curl || 0) * (0.15 + 0.3 * u);
      T["tail" + i].rx = (o.droop || 0) * (0.2 + 0.25 * u) - (o.lift || 0) * (i === 0 ? 0.45 : 0.10) + Math.sin(lag * 0.5 + 1.0) * o.waveAmp * 0.22;
    }
  }

  function poseIdle(T, t, ts, look) {
    // cp97: breathing moved to the GPU vertex shader (no per-frame re-skin)
    breathAmp = 1.0; breathPhase = t * 1.9;
    T.neck.rx = -0.04 + Math.sin(t * 0.7) * 0.018;
    T.head.ry = look.yaw; T.head.rx = look.pitch + Math.sin(t * 0.9) * 0.012;
    T.neck.ry = look.yaw * 0.45;
    tailCurve(T, t, { waveAmp: 0.15, lift: 0.18 });
    for (const s of ["L", "R"]) { frontLegIK(T, s, 0, 0, 0, 0); hindLegIK(T, s, 0, 0, 0, 0); }
  }

  // Distance-coupled gait leg generator:
  // During stance (ph in [0, duty)): linear sweep from +halfStance to -halfStance -> EXACT zero ground slip!
  // During swing  (ph in [duty, 1)): smooth arc forward with clean vertical paw clearance
  function gaitLeg(ph, halfStance, duty, liftH) {
    const p = ((ph % 1) + 1) % 1;
    if (p < duty) {
      const u = p / duty;
      return { dz: lerp(halfStance, -halfStance, u), lift: 0, swing: false, u };
    }
    const u = (p - duty) / (1 - duty);
    const e = smooth(u);
    return { dz: lerp(-halfStance, halfStance, e), lift: Math.sin(u * Math.PI) * liftH, swing: true, u };
  }

  function poseWalk(T, t, ts) {
    const W = M.walk;
    const ph = ((walkPhase % 1) + 1) % 1;
    const cyc = ph * Math.PI * 2;
    const duty = W.duty;
    const halfStance = 0.5 * duty * W.strideLength;

    // Gentle body vertical bob (twice per cycle) & subtle lateral sway/counter-rotation
    const rootBob = -0.0025 + Math.sin(cyc * 2 + 0.5) * 0.0030;
    T.rootY = rootBob;
    T.root.rz = Math.sin(cyc) * 0.022;
    T.pelvis.ry = Math.sin(cyc) * 0.035;
    T.chest.ry = -Math.sin(cyc) * 0.032;
    T.spine.rx = Math.sin(cyc * 2) * 0.014;
    T.pelvis.rz = -Math.sin(cyc) * 0.020;

    // Lateral-sequence feline walk: LH (0.00) -> LF (0.25) -> RH (0.50) -> RF (0.75)
    const offs = { BL: 0.0, FL: 0.25, BR: 0.50, FR: 0.75 };
    for (const s of ["L", "R"]) {
      const f = gaitLeg(ph + offs["F" + s], halfStance, duty, W.liftFront);
      const h = gaitLeg(ph + offs["B" + s], halfStance, duty, W.liftHind);
      const fFlex = f.swing ? Math.sin(f.u * Math.PI) * 0.34 : 0;
      const hFlex = h.swing ? Math.sin(h.u * Math.PI) * 0.26 : 0;
      // Pass exact per-side vertical bob (rootBob + lateral roll) so all 4 planted paws stay < 2mm on y = 0!
      const sx = s === "L" ? -1 : 1;
      const frontBob = rootBob + sx * 0.044 * (T.root.rz + T.pelvis.rz);
      const hindBob  = rootBob + sx * 0.048 * (T.root.rz + T.pelvis.rz);
      frontLegIK(T, s, f.dz, f.lift, frontBob, fFlex);
      hindLegIK(T, s, h.dz, h.lift, hindBob, hFlex);
    }

    // Head stabilization (counters torso bob & sway like a real cat)
    T.neck.rx = -0.08 - Math.sin(cyc * 2 + 0.5) * 0.024;
    T.head.rx =  0.05 + Math.sin(cyc * 2 + 0.5) * 0.020;
    T.head.ry = -Math.sin(cyc) * 0.024;
    tailCurve(T, t, { waveAmp: 0.11, lift: 0.28 });
  }

  function poseSit(T, t, ts, look) {
    // cp97: breathing moved to the GPU vertex shader
    breathAmp = 1.0; breathPhase = t * 1.7;
    T.rootY = -0.004;
    T.pelvis.ty = -0.080;
    T.pelvis.tz = -0.012;
    T.pelvis.rx = -0.92;
    T.spine.rx = -0.10; T.chest.rx = -0.06;
    for (const s of ["L", "R"]) {
      T["sh" + s].rx = 0.98; T["el" + s].rx = -0.04; T["fw" + s].rx = -0.02; T["fp" + s].rx = 0.0;
      T["sh" + s].sy = 1.38; T["el" + s].sy = 1.18;
      T["hip" + s].rx = 0.05; T["kn" + s].rx = 1.75; T["hk" + s].rx = -1.55; T["hp" + s].rx = 0.55;
      T["hip" + s].rz = (s === "L" ? -1 : 1) * 0.14;
    }
    if (typeof CAT_FUR_HULL !== "undefined") CAT_FUR_HULL.tuckSit(T); // furhull
    T.neck.rx = 0.62; T.head.rx = 0.40 + look.pitch; T.head.ry = look.yaw; T.neck.ry = look.yaw * 0.4;
    for (let i = 0; i < 6; i++) {
      T["tail" + i].rx = i === 0 ? 1.25 : 0.16;
      T["tail" + i].ry = (i === 1 ? 0.55 : i > 1 ? 0.42 : 0.1) + Math.sin(tailPhase * 0.6 - i * 0.4) * 0.05;
    }
  }

  function poseCrouch(T, t, ts, k) {
    T.rootY = -0.048 * k;
    T.rootPitch = 0.05 * k;
    for (const s of ["L", "R"]) { frontLegIK(T, s, -0.010 * k, 0, T.rootY, 0); hindLegIK(T, s, 0.026 * k, 0, T.rootY, 0); }
    T.neck.rx = -0.16 * k; T.head.rx = 0.10 * k;
    T.spine.rx = 0.05 * k;
    for (const s of ["L", "R"]) { T["ear" + s].rx = 0.24 * k; }
    tailCurve(T, t, { waveAmp: 0.08, droop: 0.25 * k });
  }

  function poseAir(T, t, ts, k) {
    T.spine.rx = -0.10 * k; T.pelvis.rx = -0.12 * k;
    for (const s of ["L", "R"]) {
      frontLegIK(T, s, 0.050 * k, 0.032 * k, 0, 0.30 * k);
      hindLegIK(T, s, -0.055 * k, 0.036 * k, 0, 0.20 * k);
    }
    T.neck.rx = -0.22 * k; T.head.rx = 0.08 * k;
    tailCurve(T, t, { waveAmp: 0.05, lift: 0.85 * k });
  }

  function poseThrown(T, t, ts, u) {
    const righting = smooth((u - 0.32) / 0.48);
    const reach = smooth((u - 0.55) / 0.35);
    T.spine.rx = lerp(-0.18, 0.14, righting);
    T.pelvis.rx = lerp(-0.16, 0.06, righting);
    T.chest.rx = lerp(-0.08, 0.08, righting);
    for (const s of ["L", "R"]) {
      const sgn = s === "L" ? -1 : 1;
      T["sh" + s].rx = lerp(0.55, 0.22, reach); T["el" + s].rx = lerp(-0.85, -0.18, reach);
      T["fw" + s].rx = lerp(0.35, 0.05, reach); T["fp" + s].rx = lerp(0.20, 0.0, reach);
      T["sh" + s].rz = sgn * lerp(0.26, 0.04, righting);
      T["hip" + s].rx = lerp(-0.35, 0.12, reach); T["kn" + s].rx = lerp(0.85, 0.25, reach);
      T["hk" + s].rx = lerp(-0.65, -0.22, reach); T["hp" + s].rx = lerp(0.15, 0.0, reach);
      T["hip" + s].rz = sgn * lerp(0.20, 0.04, righting);
    }
    T.neck.rx = lerp(-0.35, 0.10, righting); T.head.rx = lerp(0.12, -0.05, righting);
    T.earL.rx = 0.28 * (1 - righting * 0.5); T.earR.rx = 0.28 * (1 - righting * 0.5);
    tailCurve(T, t, { waveAmp: 0.14, lift: lerp(0.75, 0.35, righting) });
  }

  function poseLand(T, t, ts, k) {
    T.rootY = -0.048 * k;
    T.spine.rx = 0.10 * k; T.chest.rx = 0.05 * k; T.pelvis.rx = -0.05 * k;
    for (const s of ["L", "R"]) {
      frontLegIK(T, s, 0.024 * k, 0, T.rootY, 0);
      hindLegIK(T, s, 0.022 * k, 0, T.rootY, 0);
    }
    T.neck.rx = -0.08 * k; T.head.rx = 0.08 * k;
    tailCurve(T, t, { waveAmp: 0.14, lift: 0.35 });
  }

  function poseHeld(T, t, ts, swing) {
    T.spine.sz = 1.04; T.chest.sz = 1.03;
    const sw = swing.x, swz = swing.z;
    T.spine.rx = 0.06; T.pelvis.rx = 0.08;
    for (const s of ["L", "R"]) {
      const sgn = s === "L" ? -1 : 1, ph = sgn * 1.3;
      T["sh" + s].rx = 1.15 + swz * 0.9 + Math.sin(t * 2.3 + ph) * 0.07;
      T["el" + s].rx = -0.45 + Math.sin(t * 2.3 + ph + 0.8) * 0.06;
      T["fw" + s].rx = 0.25; T["fp" + s].rx = 0.3;
      T["sh" + s].rz = sgn * 0.16 + sw * 0.7;
      T["hip" + s].rx = 0.75 + swz * 0.9 + Math.sin(t * 1.9 + ph) * 0.07;
      T["kn" + s].rx = -0.55 + Math.sin(t * 1.9 + ph + 0.7) * 0.06;
      T["hk" + s].rx = 0.45;
      T["hip" + s].rz = sgn * 0.12 + sw * 0.7;
    }
    T.neck.rx = -0.55; T.head.rx = -0.25; T.head.ry = Math.sin(t * 0.8) * 0.14;
    T.rootPitch = -1.02; T.rootY = 0.25 + Math.sin(t * 1.3) * 0.006;
    for (let i = 0; i < 6; i++) {
      T["tail" + i].rx = (i === 0 ? 0.55 : 0.08);
      T["tail" + i].ry = Math.sin(tailPhase * 0.8 - i * 0.5) * 0.12 + sw * 0.6;
    }
  }

  function poseSleep(T, t, ts, variant) {
    if (typeof CAT_SLEEP_POSES !== "undefined") { breathAmp = 4.4; breathPhase = t * 1.35; CAT_SLEEP_POSES.apply(T, t, ts, variant); return; } // cp102c
    // cp97: slow sleep breathing moved to the GPU vertex shader
    breathAmp = 4.4; breathPhase = t * 1.35;
    T.rootY = -0.115;
    T.pelvis.ry = 0.25; T.pelvis.rx = 0.08; T.pelvis.rz = 0.16;
    T.spine.ry = 0.82;  T.spine.rx = 0.10;  T.spine.rz = 0.08;
    T.chest.ry = 0.86;  T.chest.rx = 0.16;  T.chest.rz = 0.05;
    T.neck.ry = 0.58; T.neck.rx = 0.70; T.neck.rz = -0.08;
    T.head.ry = 0.30; T.head.rx = 0.44; T.head.rz = 0.35;
    T.shL.rx = 1.32; T.shL.rz = -0.32; T.elL.rx = -2.25; T.fwL.rx = 0.72; T.fpL.rx = 0.20; // cp98: shL.rx was 1.52; keep the tucked front leg inside the belly
    T.shR.rx = 1.48; T.shR.rz = -0.20; T.elR.rx = -2.18; T.fwR.rx = 0.68; T.fpR.rx = 0.18;
    for (const s of ["L", "R"]) {
      const sgn = s === "L" ? -1 : 1;
      T["hip" + s].rx = -0.10; T["hip" + s].rz = sgn * 0.22;
      T["kn" + s].rx = 1.88; T["hk" + s].rx = -1.62; T["hp" + s].rx = 0.45;
    }
    const ty = [-1.45, -0.52, -0.46, -0.42, -0.36, -0.30];
    const tx = [-1.18, -0.28, -0.22, -0.16, -0.10, -0.05];
    for (let i = 0; i < 6; i++) {
      T["tail" + i].ry = ty[i] + Math.sin(t * 0.55 - i * 0.35) * 0.015;
      T["tail" + i].rx = tx[i];
      T["tail" + i].rz = i === 0 ? -0.16 : 0.04;
    }
    for (const s of ["L", "R"]) { T["ear" + s].rx = 0.24; T["ear" + s].rz = (s === "L" ? -1 : 1) * 0.14; }
  }

  const DEMO = [
    [0.0, "walk"], [2.2, "sit"], [3.9, "idle"], [5.0, "crouch"], [5.45, "leap"], [5.62, "air"], [6.05, "land"], [6.5, "idle"], [7.1, "held"], [8.3, "thrown"],
  ];
  function timelineState(t) {
    const tl = timeline || DEMO;
    let s = tl[0][1], t0 = tl[0][0];
    for (const [ts, st] of tl) { if (t >= ts) { s = st; t0 = ts; } }
    return [s, t0];
  }

  const heldSwing = { x: 0, z: 0, vx: 0, vz: 0, px: 0, pz: 0 };
  let jumpY = 0, jumpZ = 0, jumpPitch = 0, jumpRoll = 0, groundY = 0;
  const jump = { active: false, t0: 0, dur: 0.48, h: 0.20, dist: 0.42, isThrown: false };
  function startJump(t, o) { jump.active = true; jump.t0 = t; jump.isThrown = false; if (o) Object.assign(jump, o); }

  const LIMB_JOINTS = new Set(["shL","elL","fwL","fpL","shR","elR","fwR","fpR","hipL","knL","hkL","hpL","hipR","knR","hkR","hpR"]);

  function update(t, o) {
    o = o || {};
    if (o.groundY != null) groundY = o.groundY;
    if (o.speed != null) walkSpeed = o.speed;
    let dt = prevT == null ? 1 / 60 : clamp(t - prevT, 0, 0.1);
    prevT = t;
    if (o.state) setState(o.state, t);
    else if (!o.manual) { const [s] = timelineState(t); setState(s, t); }
    if ((stateName === "leap" || stateName === "thrown") && !jump.active && prevStateForJump !== stateName) {
      startJump(t, stateName === "thrown" ? { dur: 0.72, h: 0.24, dist: 0.34, isThrown: true } : { dur: 0.48, h: 0.20, dist: 0.42, isThrown: false });
    }
    prevStateForJump = stateName;
    const ts = t - stateT0;

    // Distance-coupled stride phase!
    const strideLen = M.walk.strideLength;
    if (o.walkPhase != null) {
      walkPhase = ((o.walkPhase % 1) + 1) % 1;
      walkDist = walkPhase * strideLen;
      tailPhase = walkPhase * Math.PI * 2;
    } else if (stateName === "walk") {
      const dDist = o.dDist != null ? o.dDist : (walkSpeed * dt);
      walkDist += dDist;
      walkPhase = ((walkDist / strideLen) % 1 + 1) % 1;
      if (o.advanceRoot) root.z.set(root.z.x + dDist);
      tailPhase += dt * (1.8 + walkSpeed * 3.0);
    } else {
      tailPhase += dt * 1.3;
    }

    // Blink & ear twitch
    if (t > nextBlink) { blinkT = t; nextBlink = t + 2.6 + Math.abs(Math.sin(t * 12.9898)) * 2.5; }
    const bdt = t - blinkT;
    let blink = o.noBlink ? 0 : (bdt >= 0 && bdt < 0.26 ? Math.sin((bdt / 0.26) * Math.PI) : 0);
    if (!o.noBlink && stateName === "sit" && ts > 0.3 && ts < 0.9) blink = Math.max(blink, Math.sin(((ts - 0.3) / 0.6) * Math.PI) * 0.85);
    if (stateName === "sleep") blink = 1;
    if (t > nextEar) { earT = t; nextEar = t + 2.8 + Math.abs(Math.cos(t * 7.23)) * 3.0; }

    const lt = o.look || lookTarget || { yaw: 0, pitch: 0 };
    lookYaw = lt.yaw; lookPitch = lt.pitch;
    const look = { yaw: clamp(lookYaw, -0.8, 0.8), pitch: clamp(lookPitch, -0.4, 0.4) };

    const T = targets();
    breathAmp = 0;
    let rx = 0, rY = 0;
    jumpY = 0;

    switch (stateName) {
      case "walk":   poseWalk(T, t, ts); break;
      case "sit":    poseSit(T, t, ts, look); break;
      case "crouch": poseCrouch(T, t, ts, smooth(ts / 0.4)); break;
      case "leap":   poseAir(T, t, ts, 0.4); T.rootY = -0.03; break;
      case "air":    poseAir(T, t, ts, 1); break;
      case "thrown": poseThrown(T, t, ts, jump.active ? clamp((t - jump.t0) / jump.dur, 0, 1) : clamp(ts / 0.72, 0, 1)); break;
      case "land":   poseLand(T, t, ts, Math.sin(clamp(ts / 0.5, 0, 1) * Math.PI)); break;
      case "held":   poseHeld(T, t, ts, heldSwing); break;
      case "sleep":  poseSleep(T, t, ts, o.sleepVariant); break; // cp102c
      default:       poseIdle(T, t, ts, look);
    }
    rY = T.rootY || 0;
    rx = T.rootPitch || 0;

    jumpPitch = 0; jumpRoll = 0;
    if (jump.active) {
      const tau = t - jump.t0, T_air = jump.dur;
      if (tau >= 0 && tau <= T_air) {
        const u = tau / T_air;
        jumpY = 4 * jump.h * u * (1 - u);
        jumpZ = jump.dist * u;
        if (jump.isThrown) {
          const tumble = Math.sin(clamp(u / 0.65, 0, 1) * Math.PI);
          jumpPitch = -0.45 * tumble + 0.22 * smooth((u - 0.55) / 0.30) * (1 - smooth((u - 0.85) / 0.15));
          jumpRoll = 0.48 * tumble;
        } else {
          jumpPitch = lerp(-0.42, 0.32, smooth(u));
        }
      } else if (tau > T_air) {
        jumpY = 0; jumpZ = jump.dist; jumpPitch = 0; jumpRoll = 0;
        if (stateName === "air" || stateName === "thrown") setState("land", t);
        if (tau > T_air + 0.60) jump.active = false;
      }
    }
    if (stateName === "air" || stateName === "thrown" || stateName === "leap") {
      rx = jumpPitch;
      T.root.rz = (T.root.rz || 0) + jumpRoll;
    }

    if (!o.snap) {
      const edt = t - earT;
      if (edt >= 0 && edt < 0.32) {
        const e = Math.sin((edt / 0.32) * Math.PI * 2) * Math.sin((edt / 0.32) * Math.PI);
        T.earL.rz += e * 0.32; T.earL.ry += e * 0.18;
      }
      if (stateName === "idle") { T.earR.rx += Math.sin(t * 0.6) * 0.025; }
    }

    // Apply pose: during active walk, limb IK channels solve directly (zero spring lag -> zero foot skate!)
    const directWalk = (stateName === "walk" && ts > 0.12) || !!o.snap;
    rig.resetPose();
    for (const n of rig.jointNames) {
      const p = rig.pose[n];
      const useDirect = o.snap || (directWalk && LIMB_JOINTS.has(n));
      for (const c of CH) {
        const sp = springs[n][c];
        sp.t = T[n][c];
        if (useDirect) { sp.set(sp.t); p[c] = sp.t; }
        else { sp.step(dt); p[c] = sp.x; }
      }
    }
    if (o.snap) {
      springs.root.rx.set(rx); springs.root.ry.set(T.root.ry || 0); springs.root.rz.set(T.root.rz || 0);
      root.y.set(rY);
    } else {
      springs.root.rx.t = rx; springs.root.rx.step(dt);
      springs.root.ry.t = T.root.ry || 0; springs.root.ry.step(dt);
      springs.root.rz.t = T.root.rz || 0; springs.root.rz.step(dt);
      root.y.t = rY; root.y.step(dt);
    }
    rig.pose.root.rx = springs.root.rx.x;
    rig.pose.root.ry = springs.root.ry.x;
    rig.pose.root.rz = springs.root.rz.x;
    rig.setBlink(blink);
    curRootY = root.y.x;
  }

  let curRootY = 0;
  return {
    update, setState, state: () => stateName,
    breath: () => {
      // cp97: signal, amplitude, and the live chest/spine midpoint so the shader region follows the pose
      const ch = rig.jointWorld ? rig.jointWorld("chest") : null;
      const sp = rig.jointWorld ? rig.jointWorld("spine") : null;
      const cy = ch && sp ? (ch[1] + sp[1]) * 0.5 : (ch ? ch[1] : 0);
      const cz = ch && sp ? (ch[2] + sp[2]) * 0.5 : (ch ? ch[2] : 0);
      return [Math.sin(breathPhase) * breathAmp, breathAmp, cy, cz];
    },
    setGroundY: (y) => { groundY = y; },
    setWalkSpeed: (v) => { walkSpeed = v; },
    walkPhase: () => walkPhase,
    walkDist: () => walkDist,
    rootPos: (gY) => {
      const gy = gY != null ? gY : groundY;
      const baseY = curRootY + jumpY;
      const minY = rig.lastMinY ? rig.lastMinY() : 0;
      const clampedY = baseY + Math.max(0, gy - (baseY + minY));
      return [root.x.x, clampedY, root.z.x + jumpZ];
    },
    startJump, jumpInfo: () => ({ jumpY, jumpZ, jumpPitch, active: jump.active }),
    rootYaw: () => root.yaw.x,
    setTimeline: (tl) => { timeline = tl; },
    setLook: (l) => { lookTarget = l; },
    log, springs,
  };
}

const api = { create, Spring, VERSION: "2.4" };
if (typeof window !== "undefined") window.CAT_MOTION_V2 = api;
if (typeof globalThis !== "undefined") globalThis.CAT_MOTION_V2 = api;
})();

/* ==== CAT SHADER V2.4 (Pass 4) — Lightweight single-pass velvet fur-sheen, glassy procedural eye & blink ====
 * Designed for 60 FPS on mid-range Android & desktop inside REAL_APT's single WebGL2 fragment shader.
 * Zero extra textures, zero multi-pass fur shells. Same 13-float vertex format (pos3 norm3 uv2 mat1 extra4).
 *
 * Sub-material encoding inside mat == 9 via vExtra.w:
 *   vExtra.w >=  0.00 : Velvet feline fur (vExtra.w = stripe strength 0..1)
 *   vExtra.w <  -0.75 : Glassy feline cornea/eye.  vUv = eye-local (ex, ey) in eye radii,
 *                       vExtra.x = pupil dilation (0 = narrow vertical slit, 1 = wide round pupil),
 *                       vExtra.y = eye side (-1 left, +1 right; mirrors the catchlight placement).
 *                       Iris gradient, fibers, limbal ring, slit pupil, upper-lid shadow and corneal
 *                       catchlights are computed PER PIXEL here (no per-vertex colour kinks).
 *   vExtra.w <  -0.25 : Satin nose leather, pink paw pads & pink rear detail (fine pebbled grain, rough 0.42)
 *   vExtra.w <  -1.50 : Animated eyelid skin (closed-eye / blink lids). vUv.y = 0 at lid root .. 1 at lid margin,
 *                       vUv.x = blink amount 0..1 (dark lash line fades in along the closing margin).
 *
 * Drop-in integration for js/scene/apt-shaders.js (v128):
 *   1. Replace the `else if (mat == 9) { ... }` block with CAT_SHADER_V2_4.MAT9_GLSL.
 *   2. Guard the apartment floor contact-AO block so it skips cat geometry (done by patchFragmentShader):
 *      `float ao = (mat == 9) ? 1.0 : computeRoomAO(vPos, N);`
 */
(function () {
"use strict";

const MAT9_GLSL = `  } else if (mat == 9) {
    if (vExtra.w < -1.5) {
      // Pass 10 final: match surrounding skull fur grain, roughness & rim sheen, with subtle tone match to orbital fur
      float fur3DE = vnoise2(vPos.xz * 95.0 + vec2(vPos.y * 68.0, -vPos.y * 52.0));
      float fur2DE = vnoise2(vPos.xy * 120.0 + vec2(vPos.z * 85.0, -vPos.x * 75.0));
      float furE = mix(fur3DE, fur2DE, 0.38);
      float fineE = vnoise2(vPos.xy * 185.0 + vPos.z * 160.0);
      vec3 lidBase = vExtra.rgb;
      if (uCoatMode > 0.5) lidBase = catRainbow(catObjPos(vPos));
      albedo = lidBase * (0.83 + 0.22 * furE + 0.06 * fineE) * 0.965;
      float lashBand = smoothstep(0.955, 0.998, vUv.y) * smoothstep(0.12, 0.55, vUv.x);
      albedo = mix(albedo, vec3(0.025, 0.035, 0.065), lashBand * 0.88);
      float lashShade = smoothstep(0.86, 0.985, vUv.y) * smoothstep(0.12, 0.55, vUv.x);
      albedo *= 1.0 - 0.18 * lashShade;
      rough = clamp(0.84 - 0.12 * furE, 0.66, 0.94);
      float ndvE = max(dot(N, V), 0.0);
      float velvetE = pow(1.0 - ndvE, 2.5);
      emissive += (albedo * 0.22 + vec3(0.035, 0.040, 0.050)) * velvetE * clamp(max(uLightMix, uDayMix) + 0.10 * smoothstep(0.30, 0.04, uDayMix) * (1.0 - uStormMix) * (1.0 - uRainMix * 0.80) + 0.8 * uLightning, 0.0, 1.0); // cp42: dark in the dark
    } else if (vExtra.w < -0.75) {
      // Razor-sharp per-pixel feline eye (eye-local coords interpolated exactly: linear in position)
      float ex = vUv.x;
      float ey = vUv.y;
      float dil = clamp(vExtra.x, 0.0, 1.0);
      float r = length(vec2(ex * 0.94, ey));
      float aa = max(fwidth(r), 0.0025);
      // Iris base: per-eye colour (heterochromia-ready). Default palette keeps the emerald -> chartreuse -> gold iris.
      float midT = clamp((0.82 - r) / 0.50, 0.0, 1.0); midT = midT * midT * (3.0 - 2.0 * midT);
      float coreT = clamp((0.46 - r) / 0.28, 0.0, 1.0); coreT = coreT * coreT * (3.0 - 2.0 * coreT);
      vec3 iris;
      vec3 eyeTint = vExtra.y < 0.0 ? uEyeRColor : uEyeLColor;
      if (uEyeTintOn > 0.5) {
        // Pass 6: daylight amber-gold - the warm (gold) eye's pale core highlight washed it to lemon.
        // In daylight pull the gold tint toward a richer warm amber and cut the white core lift;
        // in the dark the original bright warm gold glow is kept. Ice-blue eye untouched.
        float goldW = smoothstep(0.15, 0.45, eyeTint.r - eyeTint.b) * uLightMix;
        vec3 tintD = mix(eyeTint, eyeTint * vec3(1.0, 0.64, 0.22), goldW);
        iris = mix(tintD * 0.42, tintD * 0.95, midT);
        iris = mix(iris, mix(tintD, vec3(1.0), 0.55 - 0.37 * goldW), coreT * 0.65);
      } else {
        iris = mix(vec3(0.11, 0.38, 0.15), vec3(0.70, 0.84, 0.28), midT);
        iris = mix(iris, vec3(0.90, 0.86, 0.34), coreT * 0.65);
      }
      // Subtle radial iris fibres (angular frequency fades near the centre -> no centre starburst)
      float theta = atan(ey, ex);
      float fibreFade = smoothstep(0.06, 0.30, r);
      iris *= 1.0 + 0.055 * sin(theta * 22.0 + r * 5.0) * fibreFade + 0.03 * sin(theta * 47.0 - r * 9.0) * fibreFade;
      // Dark limbal outer ring, then a thin dark rim at the eyeball edge
      float limbal = smoothstep(0.74 - aa, 0.87 + aa, r);
      iris = mix(iris, vec3(0.035, 0.060, 0.050), limbal * 0.92);
      // Vertical slit pupil -> round pupil with dilation
      float pw = mix(0.13, 0.60, dil);
      float ph = mix(0.84, 0.66, dil);
      float pd = length(vec2(ex / pw, ey / ph));
      float paa = max(fwidth(pd), 0.01);
      float pupil = 1.0 - smoothstep(1.0 - paa, 1.0 + paa, pd);
      iris = mix(iris, vec3(0.012, 0.014, 0.020), pupil);
      // Upper-lid shadow across the top of the iris
      iris *= mix(0.74, 1.06, smoothstep(-0.50, 0.50, 0.48 - ey));
      // Cornea outside the iris: dark slate rim
      vec3 eyeCol = mix(iris, vec3(0.030, 0.045, 0.060), smoothstep(0.93 - aa, 0.99 + aa, r));
      // Painted corneal catchlights - Pass 5: SAME upper-left key light for BOTH eyes (no mirroring).
      float c1 = length(vec2((ex + 0.30) * 0.92, ey - 0.34));
      float c2 = length(vec2((ex - 0.29) * 0.92, ey + 0.29));
      float caa = max(fwidth(c1), 0.004);
      eyeCol = mix(eyeCol, vec3(1.0, 1.0, 1.0), 1.0 - smoothstep(0.135 - caa, 0.135 + caa, c1));
      eyeCol = mix(eyeCol, vec3(0.90, 0.95, 0.98), (1.0 - smoothstep(0.065 - caa, 0.065 + caa, c2)) * 0.85);
      albedo = eyeCol;
      rough = 0.06;
      metal = 0.02;
      // View-dependent wet cornea glints + subtle fresnel depth
      vec3 keyL = normalize(vec3(0.35, 0.72, 0.60));
      vec3 H1 = normalize(keyL + V);
      float glint1 = pow(max(dot(N, H1), 0.0), 220.0);
      float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.5);
      emissive += vec3(1.0, 0.99, 0.97) * glint1 * 0.55;
      emissive += albedo * (0.08 + 0.12 * fresnel);
      // Pass 5: emissive iris glow (single pass, no bloom) - stronger in the dark
      if (uEyeGlow > 0.001) {
        float irisMask = 1.0 - smoothstep(0.80, 0.97, r);
        vec3 glowC = uEyeTintOn > 0.5 ? eyeTint : iris;
        emissive += glowC * uEyeGlow * irisMask * (1.0 - pupil * 0.92) * (0.55 + 0.75 * (1.0 - uLightMix));
      }
    } else if (vExtra.w < -0.25) {
      // Soft satin nose leather & pink paw pads (pebbled micro-grain)
      float grain = vnoise2(vPos.xz * 190.0 + vPos.y * 140.0);
      albedo = vExtra.rgb * (0.93 + 0.14 * grain);
      rough = 0.42 + 0.08 * grain;
      float sheen = pow(1.0 - max(dot(N, V), 0.0), 3.0);
      emissive += albedo * sheen * 0.10 * clamp(max(uLightMix, uDayMix) + 0.10 * smoothstep(0.30, 0.04, uDayMix) * (1.0 - uStormMix) * (1.0 - uRainMix * 0.80) + 0.8 * uLightning, 0.0, 1.0); // cp42
    } else {
      // Lightweight single-pass velvet fur: triplanar-like 3D grain blended with UV fur (eliminates pole stars!)
      float fur3D = vnoise2(vPos.xz * 95.0 + vec2(vPos.y * 68.0, -vPos.y * 52.0));
      float furUV = vnoise2(vUv * vec2(52.0, 34.0));
      float fur = mix(fur3D, furUV, 0.38);
      float fine = vnoise2(vPos.xy * 185.0 + vPos.z * 160.0);
      float stripe = smoothstep(0.45, 0.65, sin(vUv.y * 20.0 + fbm2(vUv * 7.0) * 2.6) * 0.5 + 0.5);
      vec3 furBase = vExtra.rgb;
      bool isWhisker = vExtra.w < -0.05;
      bool isPawZone = vExtra.w > 0.06 && vExtra.w < 0.10; // Pass 6: rainbow paw-sock zone tag
      if (uCoatMode > 0.5 && !isWhisker) {
        // keep pink inner ears + dark ear-canal shading (reddish), recolour everything else with the rainbow
        bool pinkish = vExtra.r > vExtra.g * 1.18 && vExtra.r > vExtra.b * 1.12;
        // Pass 6: soft black tail tip - follow the vertex-colour feather (coat colour -> tailTipColor)
        // continuously instead of a hard threshold, so the tip flows gradually into black.
        float tipMax = max(vExtra.r, max(vExtra.g, vExtra.b));
        float tipMix = 1.0 - smoothstep(0.07, 0.40, tipMax);
        if (!pinkish) {
          furBase = isPawZone ? catRainbowPaw(catObjPos(vPos)) : catRainbow(catObjPos(vPos));
          furBase = mix(furBase, vExtra.rgb, tipMix);
        }
      }
      float stripeAmt = isWhisker ? 0.0 : stripe * vExtra.w;
      albedo = furBase * (0.83 + 0.22 * fur + 0.06 * fine) * mix(1.0, 0.76, stripeAmt);
      if (isWhisker) {
        // Pass 6: pure matte whiskers on BOTH cheeks. The thin ribbon faces catch the key light /
        // sky specular on the lit side and turned grey. Render whiskers unlit: albedo 0 + metal 1
        // kills diffuse, specular and ambient; the palette whisker colour (whiskerColor) is emitted
        // directly with a whisper of view shading so the strand still reads slightly rounded.
        albedo = vec3(0.0);
        metal = 1.0;
        rough = 1.0;
        float wv = 0.86 + 0.14 * abs(dot(N, V));
        emissive += furBase * furBase * 2.2 * wv * clamp(max(uLightMix, uDayMix) + 0.10 * smoothstep(0.30, 0.04, uDayMix) * (1.0 - uStormMix) * (1.0 - uRainMix * 0.80) + 0.8 * uLightning, 0.0, 1.0); // cp42
      }
      rough = clamp(0.84 - 0.12 * fur, 0.66, 0.94);
      // Soft velvet/anisotropic Fresnel rim-sheen (plush backlit fur feel)
      float ndv = max(dot(N, V), 0.0);
      float velvet = pow(1.0 - ndv, 2.5);
      if (!isWhisker) emissive += (albedo * 0.24 + vec3(0.055, 0.062, 0.075)) * velvet * clamp(max(uLightMix, uDayMix) + 0.10 * smoothstep(0.30, 0.04, uDayMix) * (1.0 - uStormMix) * (1.0 - uRainMix * 0.80) + 0.8 * uLightning, 0.0, 1.0); // cp42
      // Pass 5: subtle ~3-4 mm radial eye-glow spill onto the immediate socket / eyelid fur
      if (uEyeGlow > 0.001 && !isWhisker) {
        vec3 op = catObjPos(vPos);
        // Pass 6: the preview/uniform eye centre sat ~6 mm low (near the lower lid), so the halo read as
        // glowing under-eye bags. Recentring offset lifts each halo onto the eyeball centre.
        const vec3 glowCtrOff = vec3(0.0, 0.0068, 0.0013);
        float dR = length((op - (uEyeRPos + glowCtrOff)) * vec3(1.0, 1.0, 0.8));
        float dL = length((op - (uEyeLPos + glowCtrOff)) * vec3(1.0, 1.0, 0.8));
        float sR = 1.0 - smoothstep(0.0115, 0.0175, dR);
        float sL = 1.0 - smoothstep(0.0115, 0.0175, dL);
        float darkBoost = 1.30 * (1.0 - uLightMix); // cp44: eye glow kept at full strength in the dark (cp43 dimming undone)
        emissive += uEyeRColor * sR * sR * uEyeGlow * 0.32 * darkBoost;
        emissive += uEyeLColor * sL * sL * uEyeGlow * 0.32 * darkBoost;
      }
      // cp43: in darkness the coat itself sinks toward a bare silhouette
      albedo *= mix(0.30, 1.0, clamp(max(uLightMix, uDayMix) + 0.10 * smoothstep(0.30, 0.04, uDayMix) * (1.0 - uStormMix) * (1.0 - uRainMix * 0.80) + 0.8 * uLightning, 0.0, 1.0));
    }`;

const COAT_HELPERS_GLSL = `
uniform float uCoatMode;
uniform float uEyeTintOn;
uniform vec3 uEyeLColor;
uniform vec3 uEyeRColor;
uniform float uEyeGlow;
uniform vec3 uEyeLPos;
uniform vec3 uEyeRPos;
uniform vec3 uCatRoot;
uniform float uCatYaw;
vec3 catObjPos(vec3 wp) {
  vec3 d = wp - uCatRoot;
  float c = cos(uCatYaw), s = sin(uCatYaw);
  return vec3(c * d.x - s * d.z, d.y, s * d.x + c * d.z);
}
// Smooth full-spectrum rainbow across the coat: nose/head -> torso -> tail & legs (object space, seamless)
vec3 catRainbow(vec3 op) {
  float t = clamp((0.246 - op.z) / 0.56 + (0.25 - op.y) * 0.06, 0.0, 1.0);
  float h = t * 0.80; // red (0) -> violet (~0.80)
  // Pass 6: stretch the rich orange band across head/neck/chest/shoulders and narrow + lighten
  // the yellow band before green (smooth monotonic remap, endpoints unchanged).
  h = h - 0.040 * smoothstep(0.085, 0.135, h) * (1.0 - smoothstep(0.215, 0.320, h));
  vec3 k = vec3(1.0, 2.0 / 3.0, 1.0 / 3.0);
  vec3 p = abs(fract(vec3(h) + k) * 6.0 - 3.0);
  vec3 rgb = clamp(p - 1.0, 0.0, 1.0);
  // Pass 6: a little lighter yellow band (lift only hues around yellow, leaves orange & green)
  float yelW = smoothstep(0.105, 0.140, h) * (1.0 - smoothstep(0.185, 0.225, h));
  rgb = mix(rgb, vec3(1.0, 0.97, 0.62), yelW * 0.22);
  return mix(vec3(0.5), rgb, 0.92) * 0.95;
}
uniform float uPawHueShift;
uniform float uPawGradMode; // 0 = hue phase shift (default), 1 = reversed gradient across the paws
vec3 hueRGB(float h) {
  vec3 k = vec3(1.0, 2.0 / 3.0, 1.0 / 3.0);
  vec3 p = abs(fract(vec3(h) + k) * 6.0 - 3.0);
  return clamp(p - 1.0, 0.0, 1.0);
}
// Pass 6: contrasting rainbow inside the paw zone (tuxedo-style colour blocking).
// Default: phase-shift the body hue by ~0.5 so front paws go violet/magenta against yellow legs
// and rear paws go warm coral against cyan/blue legs.
vec3 catRainbowPaw(vec3 op) {
  float t = clamp((0.246 - op.z) / 0.56 + (0.25 - op.y) * 0.06, 0.0, 1.0);
  float h = t * 0.80;
  float hp = (uPawGradMode > 0.5) ? (0.86 - h) : (h + (uPawHueShift == 0.0 ? 0.5 : uPawHueShift));
  hp = fract(hp);
  return mix(vec3(0.5), hueRGB(hp), 0.92) * 0.95;
}
`;

function patchFragmentShader(fsSrc) {
  const target = `  } else if (mat == 9) {
    float fur = vnoise2(vUv * vec2(55.0, 34.0));
    float stripe = smoothstep(0.45, 0.65, sin(vUv.y * 22.0 + fbm2(vUv * 8.0) * 3.0) * 0.5 + 0.5);
    albedo = vExtra.rgb * (0.80 + 0.28 * fur) * mix(1.0, 0.74, stripe * vExtra.w);
    rough = 0.88;
    float rim = pow(1.0 - max(dot(N, V), 0.0), 2.5);
    emissive += albedo * rim * 0.16 * (0.3 + 0.7 * uLightMix);`;
  if (!fsSrc.includes(target)) {
    throw new Error("CAT_SHADER_V2_4: could not locate baseline mat == 9 block");
  }
  let out = fsSrc.replace(target, MAT9_GLSL);
  const anchor = "out vec4 fragColor;";
  if (!out.includes(anchor)) throw new Error("CAT_SHADER_V2_4: could not locate fragColor declaration");
  out = out.replace(anchor, COAT_HELPERS_GLSL + "\n" + anchor);
  out = out.replace(
    "float ao = computeRoomAO(vPos, N);",
    "float ao = (mat == 9) ? 1.0 : computeRoomAO(vPos, N);"
  );
  return out;
}

const api = { MAT9_GLSL, patchFragmentShader };
if (typeof window !== "undefined") window.CAT_SHADER_V2_4 = api;
if (typeof globalThis !== "undefined") globalThis.CAT_SHADER_V2_4 = api;
})();


