/* ==== kitty-groom-gpu.js — kt26 physical grooming ====
 * Paw rises to the mouth, the tongue licks the paw, the paw washes the face (or the head
 * turns and licks the chest), then everything returns. GPU part matrices only.
 * Adds one small tongue mesh that follows the head; a shader uniform extends it (0 KB/frame).
 * Manual: ?anim=groom (face wash) or ?anim=groombody (chest lick). Auto: begin("groom").
 */
(function () {
"use strict";
const q = new URLSearchParams(location.search || "");
const auto = q.get("auto") === "1";
const anim = q.get("anim");
const manual = !auto && (anim === "groom" || anim === "groombody") ? anim : null;
const D = Math.PI / 180;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sm = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, t) => a + (b - a) * t;
const mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

// ---------- tongue mesh ----------
const TONGUE_REGION = 14;
let tongueRootStand = null;
function addTongue(model) {
  if (!model || model.parts.some(p => p.name === "tongue")) return;
  const HC = model.meta.headCenter;
  // Root just inside the mouth, tip down and forward.
  const root = [HC[0], HC[1] - 0.030, HC[2] + 0.070];
  const dir = [0, -0.62, 0.78];
  const L = Math.hypot(...dir); for (let k = 0; k < 3; k++) dir[k] /= L;
  const side = [1, 0, 0];
  const up = [dir[1] * side[2] - dir[2] * side[1], dir[2] * side[0] - dir[0] * side[2], dir[0] * side[1] - dir[1] * side[0]];
  const LEN = 0.024, W = 0.0075, H = 0.0032, NS = 10, NR = 6;
  const verts = [];
  const rings = [];
  for (let i = 0; i <= NR; i++) {
    const u = i / NR, s = u * LEN;
    const taper = Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, u - 0.55) / 0.45, 2))) * (0.75 + 0.25 * Math.min(1, u / 0.3));
    const ring = [];
    for (let j = 0; j < NS; j++) {
      const a = j / NS * Math.PI * 2;
      const cs = Math.cos(a) * W * taper, cu = Math.sin(a) * H * taper;
      const p = [0, 1, 2].map(k => root[k] + dir[k] * s + side[k] * cs + up[k] * cu);
      const n = [0, 1, 2].map(k => side[k] * Math.cos(a) / W + up[k] * Math.sin(a) / H + dir[k] * 0.3 * (u > 0.8 ? 1 : 0));
      const nl = Math.hypot(...n) || 1;
      ring.push({ p, n: n.map(v => v / nl) });
    }
    rings.push(ring);
  }
  const tipC = [0, 1, 2].map(k => root[k] + dir[k] * LEN);
  const baseC = root.slice();
  const push = (p, n) => {
    const off = [p[0] - root[0], p[1] - root[1], p[2] - root[2]];
    const d = Math.hypot(...off);
    const nd = d > 1e-7 ? off.map(v => v / d) : dir;
    const axial = (off[0] * dir[0] + off[1] * dir[1] + off[2] * dir[2]) / LEN;
    verts.push(p[0], p[1], p[2], nd[0], nd[1], nd[2], d, axial, TONGUE_REGION, 0.91, 0.47, 0.58, 0);
  };
  for (let i = 0; i < NR; i++) for (let j = 0; j < NS; j++) {
    const j1 = (j + 1) % NS;
    const a = rings[i][j], b = rings[i][j1], c = rings[i + 1][j1], d = rings[i + 1][j];
    if (i > 0) { push(a.p, a.n); push(c.p, c.n); push(b.p, b.n); }
    if (i < NR - 1) { push(a.p, a.n); push(d.p, d.n); push(c.p, c.n); }
    if (i === 0) { push(baseC, dir.map(v => -v)); push(b.p, b.n); push(a.p, a.n); }
    if (i === NR - 1) { push(tipC, dir); push(d.p, d.n); push(c.p, c.n); }
  }
  const start = model.data.length / 13;
  const add = new Float32Array(verts);
  for (const key of ["data", "raw"]) {
    const old = model[key], nw = new Float32Array(old.length + add.length);
    nw.set(old); nw.set(add, old.length); model[key] = nw;
  }
  model.parts.push({ name: "tongue", start, count: add.length / 13 });
  model.nV = model.data.length / 13;
  model.triCount = model.nV / 3;
  tongueRootStand = root;
}
if (window.KITTY_MODEL && window.KITTY_MODEL.build) {
  const origBuild = KITTY_MODEL.build;
  KITTY_MODEL.build = function () { const m = origBuild.apply(this, arguments); addTongue(m); return m; };
}
if (window.KITTY_GPU_PARTS) KITTY_GPU_PARTS.PART_ID.tongue = 2;

// Sit pose moves the head rigidly; move the tongue by the same rigid motion.
if (window.KITTY_POSES && KITTY_POSES.applyPose) {
  const origPose = KITTY_POSES.applyPose;
  KITTY_POSES.applyPose = function (model, data, name) {
    const had = model.parts.some(p => p.name === "tongue");
  const wasData = data === model.data, wasRaw = data === model.raw;
  if (!had) addTongue(model);
  if (!had && wasData) data = model.data;
  if (!had && wasRaw) data = model.raw;
  const args = Array.from(arguments); args[1] = data;
  const out = origPose.apply(this, args);
    const T = model.parts.find(p => p.name === "tongue"), H = model.parts.find(p => p.name === "head");
    if (!T || !H || out === data) return out;
    // Recover translation+rotation of the head from three head vertices (sit is rotate X + shift).
    const src = data, a0 = H.start * 13;
    const p0 = [src[a0], src[a0 + 1], src[a0 + 2]], q0 = [out[a0], out[a0 + 1], out[a0 + 2]];
    let best = -1, bi = H.start;
    for (let v = H.start; v < H.start + H.count; v += 7) {
      const o = v * 13, d = (src[o] - p0[0]) ** 2 + (src[o + 1] - p0[1]) ** 2 + (src[o + 2] - p0[2]) ** 2;
      if (d > best) { best = d; bi = v; }
    }
    const b = bi * 13;
    const e1 = [src[b] - p0[0], src[b + 1] - p0[1], src[b + 2] - p0[2]];
    const f1 = [out[b] - q0[0], out[b + 1] - q0[1], out[b + 2] - q0[2]];
    // Rotation about X only is assumed for studio poses; derive angle from yz components.
    const angS = Math.atan2(e1[1], e1[2]), angO = Math.atan2(f1[1], f1[2]);
    const th = angO - angS, c = Math.cos(th), s = Math.sin(th);
    for (let v = T.start; v < T.start + T.count; v++) {
      const o = v * 13;
      for (const arr of [out]) {
        const y = src[o + 1] - p0[1], z = src[o + 2] - p0[2];
        arr[o] = q0[0] + (src[o] - p0[0]);
        arr[o + 1] = q0[1] + c * y + s * z;
        arr[o + 2] = q0[2] - s * y + c * z;
        const ny = src[o + 4], nz = src[o + 5];
        arr[o + 4] = c * ny + s * nz;
        arr[o + 5] = -s * ny + c * nz;
      }
    }
    return out;
  };
}

// Shader: extend the tongue from its root and drag it across the paw. Uniforms only.
let tongueExt = 0;
let tongueDrag = null;
if (window.KITTY_GPU_PARTS) {
  const desc = Object.getOwnPropertyDescriptor(KITTY_GPU_PARTS, "VS_GPU_PARTS");
  if (desc && desc.get) {
    Object.defineProperty(KITTY_GPU_PARTS, "VS_GPU_PARTS", {
      configurable: true, enumerable: desc.enumerable,
      get() {
        let src = desc.get.call(KITTY_GPU_PARTS);
        src = src.replace("uniform mat4 uMVP;", "uniform float uGroomTongue;\n    uniform float uGroomDrag;\n    uniform vec3 uGroomAxis;\n    uniform vec3 uGroomTarget;\n    uniform float uGroomWidth;\n    uniform mat4 uMVP;");
        src = src.replace("  if (uGpuParts > 0.5) {", "  if (aRegion > 13.5 && aRegion < 14.5) { if (uGroomDrag > 0.5) { vec3 off = aNorm * aUV.x; vec3 root = pos - off; pos = root + aUV.y * uGroomTarget + (off - aUV.y * uGroomAxis) * uGroomWidth; } else { pos = pos - aNorm * aUV.x * (1.0 - clamp(uGroomTongue, 0.0, 4.0)); } }" + String.fromCharCode(10) + "  if (uGpuParts > 0.5) {");
        return src;
      }
    });
  }
  const origBind = KITTY_GPU_PARTS.bindAndUpload;
  const locations = new WeakMap();
  KITTY_GPU_PARTS.bindAndUpload = function (gl, gpu, data, frame) {
    origBind.apply(this, arguments);
    const program = gl.getParameter(gl.CURRENT_PROGRAM);
    if (!program) return;
    let l = locations.get(program);
    if (!l) {
      l = {};
      for (const n of ["uGroomTongue","uGroomDrag","uGroomAxis","uGroomTarget","uGroomWidth"]) l[n] = gl.getUniformLocation(program,n);
      locations.set(program,l);
    }
    if (l.uGroomTongue) gl.uniform1f(l.uGroomTongue,tongueExt);
    if (l.uGroomDrag) gl.uniform1f(l.uGroomDrag,tongueDrag ? 1 : 0);
    if (tongueDrag) {
      if (l.uGroomAxis) gl.uniform3fv(l.uGroomAxis,tongueDrag.axis);
      if (l.uGroomTarget) gl.uniform3fv(l.uGroomTarget,tongueDrag.target);
      if (l.uGroomWidth) gl.uniform1f(l.uGroomWidth,tongueDrag.width);
    }
  };
}

window.KITTY_GROOM_GPU = { enabled: false, manual, addTongue };

// ---------- matrices ----------
const tmp = new Float32Array(16), tmpN = new Float32Array(9);
function applyTRS(f, id, pivot, rx, ry, rz, tx, ty, tz) {
  const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
  const R = [
    cz * cy, sz * cy, -sy,
    cz * sy * sx - sz * cx, sz * sy * sx + cz * cx, cy * sx,
    cz * sy * cx + sz * sx, sz * sy * cx - cz * sx, cy * cx
  ];
  const M = f.mats, N = f.norms, m = id * 16, n = id * 9;
  for (let i = 0; i < 16; i++) tmp[i] = M[m + i];
  for (let i = 0; i < 9; i++) tmpN[i] = N[n + i];
  for (let col = 0; col < 4; col++) for (let row = 0; row < 3; row++) {
    M[m + col * 4 + row] = R[row * 3] * tmp[col * 4] + R[row * 3 + 1] * tmp[col * 4 + 1] + R[row * 3 + 2] * tmp[col * 4 + 2];
  }
  const px = pivot[0], py = pivot[1], pz = pivot[2];
  const rp = [R[0] * px + R[1] * py + R[2] * pz, R[3] * px + R[4] * py + R[5] * pz, R[6] * px + R[7] * py + R[8] * pz];
  for (let k = 0; k < 3; k++) M[m + 12 + k] = (R[k * 3] * tmp[12] + R[k * 3 + 1] * tmp[13] + R[k * 3 + 2] * tmp[14]) - rp[k] + (k === 0 ? px + tx : k === 1 ? py + ty : pz + tz);
  for (let col = 0; col < 3; col++) for (let row = 0; row < 3; row++) {
    N[n + col * 3 + row] = R[row * 3] * tmpN[col * 3] + R[row * 3 + 1] * tmpN[col * 3 + 1] + R[row * 3 + 2] * tmpN[col * 3 + 2];
  }
}
function matOf(f, id) { return Array.from(f.mats.subarray(id * 16, id * 16 + 16)); }
function applyMat(m, p) {
  return [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]];
}
function applyRot(m, p) {
  return [m[0] * p[0] + m[4] * p[1] + m[8] * p[2], m[1] * p[0] + m[5] * p[1] + m[9] * p[2], m[2] * p[0] + m[6] * p[1] + m[10] * p[2]];
}
let out = null;
function copyFrame(src, data) {
  if (!out) out = KITTY_GPU_PARTS.makeIdentity();
  if (!src) { KITTY_GPU_PARTS.setIdentity(out); out.base = data; return out; }
  Object.assign(out, src, { mats: out.mats, norms: out.norms, tailRoot: out.tailRoot });
  out.mats.set(src.mats); out.norms.set(src.norms);
  out.tailRoot[0] = src.tailRoot[0]; out.tailRoot[1] = src.tailRoot[1]; out.tailRoot[2] = src.tailRoot[2];
  if (!out.base) out.base = data;
  return out;
}

// ---------- geometry samples (posed) ----------
let geo = null, geoData = null;
function geometry(model, data) {
  if (geo && geoData === data) return geo;
  const P = Object.fromEntries(model.parts.map(p => [p.name, p]));
  const verts = name => {
    const p = P[name], a = [];
    if (!p) return a;
    for (let v = p.start; v < p.start + p.count; v++) a.push([data[v * 13], data[v * 13 + 1], data[v * 13 + 2]]);
    return a;
  };
  const box = a => {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of a) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); }
    return { lo, hi, c: lo.map((v, k) => (v + hi[k]) / 2) };
  };
  const head = verts("head"), ears = verts("ears");
  geo = { head, ears, headBox: box(head), torso: verts("torso"), torsoBox: box(verts("torso")), pawL: verts("frontPawL"), pawR: verts("frontPawR"), pawLBox: box(verts("frontPawL")), pawRBox: box(verts("frontPawR")), tongue: verts("tongue") };
  geo.parts = P;
  geoData = data;
  return geo;
}

// Surface point on the head (+ears) in direction dir from origin o, rest space.
function surface(g, o, dir) {
  let best = -1e9, bp = null;
  const l = Math.hypot(...dir); const d = dir.map(v => v / l);
  for (const arr of [g.head, g.ears]) for (const p of arr) {
    const r = [p[0] - o[0], p[1] - o[1], p[2] - o[2]];
    const along = r[0] * d[0] + r[1] * d[1] + r[2] * d[2];
    const perp = Math.hypot(r[0] - along * d[0], r[1] - along * d[1], r[2] - along * d[2]);
    if (perp < 0.006 && along > best) { best = along; bp = p; }
  }
  return bp;
}

window.KITTY_GROOM_GPU.enabled = true;

// ---------- timelines ----------
const LICK = 0.18;
const FACE_LICK = 0.42;
const F = { up: 0.30, lick0: 0.30 };
F.lick1 = F.lick0 + 4 * FACE_LICK;
F.ear = F.lick1 + 0.30;
F.w1 = F.ear + 0.75;
F.back0 = F.re0 = F.w1 + 0.25;
F.re1 = F.re0 + 2 * FACE_LICK;
F.ear2 = F.re1 + 0.30;
F.w2 = F.ear2 + 0.75;
F.ret = F.w2 + 0.38;
const B = { turn: 0.40, lick0: 0.40, lick1: 0.40 + 4 * LICK, ret: 1.52 };
const FINAL_RETURN = 0.38;
F.ret = F.w2 + FINAL_RETURN;
const END = { face: F.ret, body: B.ret };
const CYCLE = { face: Math.ceil((F.ret + 0.8) * 10) / 10, body: 2.6 };

let current = manual ? "groom" : null;
let variant = manual === "groombody" ? "body" : "face";
let mirror = 1, count = 0, autoBody = false;
const state = { name: null, phase: "idle", time: 0, mirror: 1, variant, tongue: 0 };

function begin(name) {
  if (manual) return;
  current = name === "groom" || name === "groombody" ? "groom" : null;
  if (current) {
    count++;
    mirror = count % 2 ? 1 : -1;
    // Body lick is kept in code but not used by Auto until the tongue reaches the fur.
    variant = "face";
  }
}

// Stroke curve: 0..1 extension within one stroke, pokes out and retracts.
function stroke(t, t0, n) {
  if (t < t0 || t >= t0 + n * LICK) return { ext: 0, drag: 0, active: false, i: -1 };
  const u = (t - t0) / LICK, i = Math.floor(u), v = u - i;
  const ext = sm(v / 0.35) * (1 - sm((v - 0.72) / 0.28));
  const drag = sm((v - 0.25) / 0.55);
  return { ext, drag, active: true, i };
}

// Slower face lick: emerge onto the pad, drag toward the toes, then retract.
function faceStroke(t, t0, n) {
  if (t < t0 || t >= t0 + n * FACE_LICK) return { ext: 0, drag: 0, active: false, i: -1 };
  const u = (t - t0) / FACE_LICK, i = Math.floor(u), v = u - i;
  const ext = sm(v / 0.20) * (1 - sm((v - 0.82) / 0.18));
  const drag = sm((v - 0.12) / 0.72);
  return { ext, drag, active: true, i, v };
}

// ---------- contact helpers ----------
function pawVerts(g, mir) { return mir > 0 ? g.pawR : g.pawL; }
function pawBox(g, mir) { return mir > 0 ? g.pawRBox : g.pawLBox; }

// Lowest point of the rotated paw along direction n (world), relative to paw center, after rotation R.
function support(verts, c, R, n) {
  let best = 1e9;
  for (let i = 0; i < verts.length; i += 2) {
    const p = [verts[i][0] - c[0], verts[i][1] - c[1], verts[i][2] - c[2]];
    const w = applyRot(R, p);
    const d = w[0] * n[0] + w[1] * n[1] + w[2] * n[2];
    if (d < best) best = d;
  }
  return best;
}
function rotMat(rx, ry, rz) {
  const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
  return [
    cz * cy, sz * cy, -sy, 0,
    cz * sy * sx - sz * cx, sz * sy * sx + cz * cx, cy * sx, 0,
    cz * sy * cx + sz * sx, sz * sy * cx - cz * sx, cy * cx, 0,
    0, 0, 0, 1
  ];
}

function headPoint(g, x, y, z) {
  // nearest head/ear vertex to a rest-space query, used as a surface anchor
  let best = 1e9, bp = null;
  for (const arr of [g.head, g.ears]) for (const p of arr) {
    const d = (p[0] - x) ** 2 + (p[1] - y) ** 2 + (p[2] - z) ** 2;
    if (d < best) { best = d; bp = p; }
  }
  return bp;
}
function outward(g, p) {
  const c = g.headBox.c;
  const n = [p[0] - c[0], (p[1] - c[1]) * 0.8, p[2] - c[2]];
  const l = Math.hypot(...n) || 1;
  return n.map(v => v / l);
}


// ---------- face wash ----------
function surfAlong(g, u) {
  const c = g.headBox.c;
  let best = -1e9, bp = null;
  for (const arr of [g.head, g.ears]) for (const p of arr) {
    const r = [p[0] - c[0], p[1] - c[1], p[2] - c[2]];
    const along = r[0] * u[0] + r[1] * u[1] + r[2] * u[2];
    const perp = Math.hypot(r[0] - along * u[0], r[1] - along * u[1], r[2] - along * u[2]);
    if (perp < 0.012 && along > best) { best = along; bp = p; }
  }
  return { r: best, p: bp || c };
}
function unit(v) { const l = Math.hypot(...v) || 1; return v.map(x => x / l); }
function slerpDir(a, b, t) {
  let dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  dot = clamp(dot, -1, 1);
  const om = Math.acos(dot);
  if (om < 1e-4) return unit(mix3(a, b, t));
  const s = Math.sin(om);
  const wa = Math.sin((1 - t) * om) / s, wb = Math.sin(t * om) / s;
  return unit([a[0] * wa + b[0] * wb, a[1] * wa + b[1] * wb, a[2] * wa + b[2] * wb]);
}
// Rotation whose local -Y (the pad) points along dir. Column-major.
function padToward(dir) {
  const y = unit(dir.map(v => -v));
  let x = [1, 0, 0];
  let d = x[0] * y[0] + x[1] * y[1] + x[2] * y[2];
  x = unit([x[0] - d * y[0], x[1] - d * y[1], x[2] - d * y[2]]);
  const z = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
  return [x[0], x[1], x[2], 0, y[0], y[1], y[2], 0, z[0], z[1], z[2], 0, 0, 0, 0, 1];
}
function applyBasis(f, id, pivot, R, target) {
  const M = f.mats, N = f.norms, m = id * 16, n = id * 9;
  for (let i = 0; i < 16; i++) tmp[i] = M[m + i];
  for (let i = 0; i < 9; i++) tmpN[i] = N[n + i];
  for (let col = 0; col < 4; col++) for (let row = 0; row < 3; row++) {
    M[m + col * 4 + row] = R[row] * tmp[col * 4] + R[4 + row] * tmp[col * 4 + 1] + R[8 + row] * tmp[col * 4 + 2];
  }
  const rp = [0, 1, 2].map(row => R[row] * pivot[0] + R[4 + row] * pivot[1] + R[8 + row] * pivot[2]);
  for (let k = 0; k < 3; k++) M[m + 12 + k] = (R[k] * tmp[12] + R[4 + k] * tmp[13] + R[8 + k] * tmp[14]) - rp[k] + target[k];
  for (let col = 0; col < 3; col++) for (let row = 0; row < 3; row++) {
    N[n + col * 3 + row] = R[row] * tmpN[col * 3] + R[4 + row] * tmpN[col * 3 + 1] + R[8 + row] * tmpN[col * 3 + 2];
  }
}
function blendRot(A, B, t) {
  const R = new Array(16).fill(0); R[15] = 1;
  for (let i = 0; i < 12; i++) R[i] = lerp(A[i], B[i], t);
  let x = unit([R[0], R[1], R[2]]);
  let y = [R[4], R[5], R[6]];
  const d = x[0] * y[0] + x[1] * y[1] + x[2] * y[2];
  y = unit([y[0] - d * x[0], y[1] - d * x[1], y[2] - d * x[2]]);
  const z = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
  return [x[0], x[1], x[2], 0, y[0], y[1], y[2], 0, z[0], z[1], z[2], 0, 0, 0, 0, 1];
}
const IDENT = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];

// ---------- kt28: contact path across the cheek ----------
// Outer head/ear radius as seen from the head center, baked once per pose.
function cheekMap(g) {
  if (g.cheekMap) return g.cheekMap;
  const NA = 180, NE = 90, c = g.headBox.c;
  const grid = new Float32Array(NA * (NE + 1));
  const angles = p => {
    const x = p[0] - c[0], y = p[1] - c[1], z = p[2] - c[2];
    const r = Math.hypot(x, y, z) || 1;
    return [Math.atan2(x, z) / (2 * Math.PI) * NA + NA / 2, (Math.asin(clamp(y / r, -1, 1)) / Math.PI + 0.5) * NE];
  };
  const data = geoData, P = g.parts;
  for (const name of ["head", "ears"]) {
    const part = P[name]; if (!part) continue;
    for (let v = part.start; v < part.start + part.count; v += 3) {
      const pts = [0, 1, 2].map(j => [data[(v + j) * 13], data[(v + j) * 13 + 1], data[(v + j) * 13 + 2]]);
      const a = pts.map(angles);
      for (let j = 1; j < 3; j++) {
        while (a[j][0] - a[0][0] > NA / 2) a[j][0] -= NA;
        while (a[j][0] - a[0][0] < -NA / 2) a[j][0] += NA;
      }
      const x0 = Math.ceil(Math.min(a[0][0], a[1][0], a[2][0])), x1 = Math.floor(Math.max(a[0][0], a[1][0], a[2][0]));
      const y0 = Math.ceil(Math.min(a[0][1], a[1][1], a[2][1])), y1 = Math.floor(Math.max(a[0][1], a[1][1], a[2][1]));
      const den = (a[1][1] - a[2][1]) * (a[0][0] - a[2][0]) + (a[2][0] - a[1][0]) * (a[0][1] - a[2][1]);
      if (x1 - x0 > 40 || y1 - y0 > 40) continue;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        let w0, w1, w2;
        if (Math.abs(den) < 1e-12) continue;
        w0 = ((a[1][1] - a[2][1]) * (x - a[2][0]) + (a[2][0] - a[1][0]) * (y - a[2][1])) / den;
        w1 = ((a[2][1] - a[0][1]) * (x - a[2][0]) + (a[0][0] - a[2][0]) * (y - a[2][1])) / den;
        w2 = 1 - w0 - w1;
        if (w0 < -1e-6 || w1 < -1e-6 || w2 < -1e-6) continue;
        const rr = Math.hypot(
          w0 * pts[0][0] + w1 * pts[1][0] + w2 * pts[2][0] - c[0],
          w0 * pts[0][1] + w1 * pts[1][1] + w2 * pts[2][1] - c[1],
          w0 * pts[0][2] + w1 * pts[1][2] + w2 * pts[2][2] - c[2]);
        const k = y * NA + ((x % NA) + NA) % NA;
        if (rr > grid[k]) grid[k] = rr;
      }
    }
  }
  for (const p of g.head.concat(g.ears)) {
    const a = angles(p), x = clamp(Math.round(a[0]), 0, NA) % NA, y = clamp(Math.round(a[1]), 0, NE);
    const k = y * NA + x, rr = Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]);
    if (grid[k] === 0) grid[k] = rr;
  }
  for (let pass = 0; pass < 8; pass++) {
    let missing = 0;
    const next = grid.slice();
    for (let y = 0; y <= NE; y++) for (let x = 0; x < NA; x++) {
      const k = y * NA + x; if (grid[k]) continue;
      const ns = [grid[y * NA + (x + 1) % NA], grid[y * NA + (x + NA - 1) % NA], grid[Math.max(0, y - 1) * NA + x], grid[Math.min(NE, y + 1) * NA + x]].filter(v => v > 0);
      if (ns.length) next[k] = ns.reduce((a, b) => a + b, 0) / ns.length; else missing++;
    }
    grid.set(next); if (!missing) break;
  }
  g.cheekMap = p => {
    const a = angles(p), x = Math.floor(a[0]), y = clamp(Math.floor(a[1]), 0, NE - 1);
    const fx = a[0] - x, fy = clamp(a[1] - y, 0, 1);
    const xa = (x % NA + NA) % NA, xb = (xa + 1) % NA;
    return lerp(lerp(grid[y * NA + xa], grid[y * NA + xb], fx), lerp(grid[(y + 1) * NA + xa], grid[(y + 1) * NA + xb], fx), fy);
  };
  return g.cheekMap;
}

function quaternion(R) {
  const m00 = R[0], m10 = R[1], m20 = R[2], m01 = R[4], m11 = R[5], m21 = R[6], m02 = R[8], m12 = R[9], m22 = R[10];
  const tr = m00 + m11 + m22;
  let x, y, z, w;
  if (tr > 0) { const s = Math.sqrt(tr + 1) * 2; w = s / 4; x = (m21 - m12) / s; y = (m02 - m20) / s; z = (m10 - m01) / s; }
  else if (m00 > m11 && m00 > m22) { const s = Math.sqrt(1 + m00 - m11 - m22) * 2; w = (m21 - m12) / s; x = s / 4; y = (m01 + m10) / s; z = (m02 + m20) / s; }
  else if (m11 > m22) { const s = Math.sqrt(1 + m11 - m00 - m22) * 2; w = (m02 - m20) / s; x = (m01 + m10) / s; y = s / 4; z = (m12 + m21) / s; }
  else { const s = Math.sqrt(1 + m22 - m00 - m11) * 2; w = (m10 - m01) / s; x = (m02 + m20) / s; y = (m12 + m21) / s; z = s / 4; }
  return [x, y, z, w];
}
function smoothRot(A, B, t) {
  if (t <= 0) return A;
  if (t >= 1) return B;
  const a = quaternion(A); let b = quaternion(B);
  let d = a.reduce((s, v, i) => s + v * b[i], 0);
  if (d < 0) { b = b.map(v => -v); d = -d; }
  let wa = 1 - t, wb = t;
  if (d < 0.9995) { const th = Math.acos(clamp(d, -1, 1)); wa = Math.sin((1 - t) * th) / Math.sin(th); wb = Math.sin(t * th) / Math.sin(th); }
  const q = a.map((v, i) => wa * v + wb * b[i]), l = Math.hypot(...q);
  const [x, y, z, w] = q.map(v => v / l);
  return [1 - 2 * (y*y + z*z), 2 * (x*y + z*w), 2 * (x*z - y*w), 0,
          2 * (x*y - z*w), 1 - 2 * (x*x + z*z), 2 * (y*z + x*w), 0,
          2 * (x*z + y*w), 2 * (y*z - x*w), 1 - 2 * (x*x + y*y), 0,
          0, 0, 0, 1];
}

function cheekPath(g, mir, returning, lickLocal, lickR, end) {
  g.cheekPaths = g.cheekPaths || {};
  const key = mir + ":" + (returning ? "back" : "up");
  if (g.cheekPaths[key]) return g.cheekPaths[key];
  const c = g.headBox.c, pb = pawBox(g, mir), pc = pb.c, pv = pawVerts(g, mir);
  const map = cheekMap(g);
  if (!g.pawSamples) g.pawSamples = {};
  const pawSamples = g.pawSamples[mir] || (g.pawSamples[mir] = Array.from(new Map(pv.map(p => [p.map(v => Math.round(v / 0.0015)).join(","), p])).values()).map(p => p.map((v, k) => v - pc[k])));
  const ang = p => {
    const x = (p[0] - c[0]) * mir, y = p[1] - c[1], z = p[2] - c[2];
    return [Math.atan2(x, z) / D, Math.atan2(y, Math.hypot(x, z)) / D];
  };
  const startA = ang(lickLocal), endA = [Math.atan2(end.dir[0] * mir, end.dir[2]) / D, Math.asin(end.dir[1]) / D];
  // From the mouth, beside the whisker pad, up the cheek outside the eye, to behind the ear.
  const pts = returning ? [startA, [startA[0] + (endA[0]-startA[0])*0.35, Math.min(startA[1], endA[1]) - 9], [startA[0] + (endA[0]-startA[0])*0.72, Math.min(startA[1], endA[1]) - 6], endA]
    : [startA, [42, -20], [61, -10], [73, 1], [86, 10], [103, 18], endA];
  function curve(u) {
    // Distribute segments by angular length.
    const lens = [0];
    for (let i = 1; i < pts.length; i++) lens.push(lens[i-1] + Math.hypot(pts[i][0]-pts[i-1][0], pts[i][1]-pts[i-1][1]));
    const dist = clamp(u) * lens[lens.length-1];
    let i = 0; while (i < pts.length - 2 && dist > lens[i+1]) i++;
    const h = lens[i+1] - lens[i], t = clamp((dist - lens[i]) / h);
    const out = [0, 1].map(k => {
      const tangent = j => j === 0 ? (pts[1][k]-pts[0][k]) / (lens[1]-lens[0]) :
        j === pts.length-1 ? (pts[j][k]-pts[j-1][k]) / (lens[j]-lens[j-1]) :
        (pts[j+1][k]-pts[j-1][k]) / (lens[j+1]-lens[j-1]);
      return (2*t**3-3*t*t+1)*pts[i][k] + (t**3-2*t*t+t)*h*tangent(i) +
             (-2*t**3+3*t*t)*pts[i+1][k] + (t**3-t*t)*h*tangent(i+1);
    });
    const az = out[0]*D, el = out[1]*D;
    return [mir*Math.sin(az)*Math.cos(el), Math.sin(el), Math.cos(az)*Math.cos(el)];
  }
  const N = 60, samples = [];
  function clearance(dir, rad, rotated) {
    let lo = 1e9;
    for (const v of rotated) {
      const x = c[0] + dir[0]*rad + v[0], y = c[1] + dir[1]*rad + v[1], z = c[2] + dir[2]*rad + v[2];
      const p = [x,y,z];
      const gap = Math.hypot(x-c[0], y-c[1], z-c[2]) - map(p);
      if (gap < lo) lo = gap;
    }
    return lo;
  }
  const lickRad = Math.hypot(...lickLocal.map((v,k)=>v-c[k]));
  for (let i = 0; i <= N; i++) {
    const u = i / N, dir = curve(u), surfR = padToward(dir.map(v => -v));
    // Turn the pad onto the face early, then follow the cheek.
    let R;
    if (!returning) {
      R = u < 0.22 ? smoothRot(lickR, surfR, sm(u / 0.22)) : surfR;
    } else {
      R = u < 0.5 ? smoothRot(lickR, surfR, sm(u / 0.5)) : surfR;
    }
    const rotated = pawSamples.map(v => applyRot(R, v));
    let lo = 0.045, hi = 0.16;
    for (let k = 0; k < 18; k++) {
      const mid = (lo + hi) / 2;
      if (clearance(dir, mid, rotated) < 0.0020) lo = mid; else hi = mid;
    }
    let rad = (lo + hi) / 2;
    // Preserve both existing endpoints exactly.
    const endWeight = sm((u - 0.80) / 0.20), startWeight = 1 - sm(u / 0.18);
    rad = lerp(rad, end.rad, endWeight);
    rad = lerp(rad, lickRad, startWeight);
    samples.push({dir, R, rad});
  }
  samples[0] = {dir: curve(0), R: lickR, rad: lickRad, local: lickLocal};
  samples[N] = {dir: end.dir, R: end.R, rad: end.rad, local: end.local};
  const path = u => {
    const x = clamp(u)*N, i = Math.min(N-1, Math.floor(x)), t = x-i;
    const a=samples[i], b=samples[i+1];
    const localA=a.local || a.dir.map((v,k)=>c[k]+v*a.rad);
    const localB=b.local || b.dir.map((v,k)=>c[k]+v*b.rad);
    return {local:mix3(localA,localB,t), R:smoothRot(a.R,b.R,t)};
  };
  g.cheekPaths[key]=path;
  return path;
}

function facePose(model, t, f, g) {
  const mir = mirror;
  const pawId = mir > 0 ? 4 : 3;
  const pb = pawBox(g, mir), pc = pb.c, pv = pawVerts(g, mir);
  const hc = g.headBox.c;
  const dirs = {
    earBack: unit([mir * 0.78, 0.42, -0.46]),
    earTop: unit([mir * 0.80, 0.34, 0.49]),
    cheek: unit([mir * 0.70, -0.22, 0.68]),
    muzzle: unit([mir * 0.72, -0.30, 0.63]),
  };

  let phase = "idle";
  let pawK = 0;
  let faceK = 0;
  let around = 0;
  let pathDir = dirs.earBack;
  let st = { ext: 0, drag: 0 };
  let squint = 0;
  let headTilt = 0, headSide = 0;

  const up = sm(t / F.up);
  pawK = up; headTilt = up; headSide = up;
  if (t < F.up) phase = "paw up";
  if (t >= F.lick0 && t < F.lick1) { phase = "lick paw"; st = faceStroke(t, F.lick0, 4); squint = 0.6; }
  if (t >= F.lick1 && t < F.ear) { phase = "to ear"; around = sm((t - F.lick1) / (F.ear - F.lick1)); faceK = around; }
  const wipe = (a, b) => {
    const u = clamp((t - a) / (b - a));
    if (u < 0.25) return slerpDir(dirs.earBack, dirs.earTop, sm(u / 0.25));
    if (u < 0.52) return slerpDir(dirs.earTop, dirs.cheek, sm((u - 0.25) / 0.27));
    return slerpDir(dirs.cheek, dirs.muzzle, sm((u - 0.52) / 0.48));
  };
  if (t >= F.ear && t < F.w1) { phase = "face wash 1"; faceK = 1; around = 1; pathDir = wipe(F.ear, F.w1); squint = 1; }
  if (t >= F.w1 && t < F.back0) { phase = "back to mouth"; around = 1 - sm((t - F.w1) / (F.back0 - F.w1)); faceK = around; pathDir = dirs.muzzle; }
  if (t >= F.re0 && t < F.re1) { phase = "re-lick"; st = faceStroke(t, F.re0, 2); squint = 0.6; }
  if (t >= F.re1 && t < F.ear2) { phase = "to ear"; around = sm((t - F.re1) / (F.ear2 - F.re1)); faceK = around; }
  if (t >= F.ear2 && t < F.w2) { phase = "face wash 2"; faceK = 1; around = 1; pathDir = wipe(F.ear2, F.w2); squint = 1; }
  if (t >= F.w2) {
    const u = sm((t - F.w2) / FINAL_RETURN);
    phase = t < F.w2 + FINAL_RETURN ? "return" : "done";
    around = 1 - u; faceK = around; pathDir = dirs.muzzle;
    pawK = 1 - u;
    headTilt = 1 - u; headSide = 1 - u;
    squint = 1 - sm((t - F.w2) / 0.24);
  }

  // Flowing roll, turn and dip over several strokes; the paw follows the head.
  let drift = 0, driftTilt = 0, driftTurn = 0;
  const lickRange = t >= F.lick0 && t < F.lick1 ? [F.lick0, F.lick1] : t >= F.re0 && t < F.re1 ? [F.re0, F.re1] : null;
  if (lickRange) {
    const u = clamp((t - lickRange[0]) / (lickRange[1] - lickRange[0]));
    // A mildly delayed progression keeps the head flowing behind the tongue.
    const delayed = u - 0.10 * Math.sin(Math.PI * u) ** 2 * (1 - u);
    const wave = Math.sin(Math.PI * delayed);
    drift = wave * wave;
    driftTilt = -11 * Math.sin(Math.PI * delayed) ** 2;
    driftTurn = -5 * drift;
  }
  // Turn the paw-side cheek toward the camera and tilt into the paw during the wash.
  applyTRS(f, 2, hc, (10 - 6 * faceK) * D * headTilt + drift * 5.0 * D,
    mir * (20 * faceK + driftTurn) * D,
    mir * ((12 + 5 * faceK) * headSide + driftTilt) * D,
    mir * 0.006 * headSide, -0.004 * headTilt + drift * 0.0018, 0.004 * headTilt);
  const HM = matOf(f, 2);

  const lickLocal = [mir * 0.031, g.headBox.lo[1] + 0.028, g.headBox.hi[2] + 0.010];
  const lickR = padToward(unit([-mir * 0.30, 0.90, -0.30]));

  function onSurface(dir) {
    const s = surfAlong(g, dir);
    const R = padToward(dir.map(v => -v));
    const ext = -support(pv, pc, R, dir);
    const bump = (cx, cy, cz, rad) => Math.max(0, 1 - Math.hypot(dir[0] - mir * cx, dir[1] - cy, dir[2] - cz) / rad);
    const earW = Math.max(bump(0.90, 0.43, -0.02, 0.23) * 0.6, bump(0.66, -0.08, 0.74, 0.22));
    const rad = s.r + ext + 0.00145 + 0.00065 * earW;
    return { local: [hc[0] + dir[0] * rad, hc[1] + dir[1] * rad, hc[2] + dir[2] * rad], R, rad };
  }

  let localTarget, R;
  if (around <= 0) {
    localTarget = mix3(pc, lickLocal, pawK);
    R = blendRot(IDENT, lickR, pawK);
  } else if (phase === "to ear" || phase === "back to mouth") {
    const ear = onSurface(pathDir);
    const path = cheekPath(g, mir, phase === "back to mouth", lickLocal, lickR,
      { dir: pathDir, R: ear.R, rad: ear.rad, local: ear.local });
    const posed = path(around);
    localTarget = posed.local; R = posed.R;
  } else if (t >= F.w2) {
    // Final return is calculated in world space below.
    const ear = onSurface(pathDir);
    localTarget = ear.local; R = ear.R;
  } else {
    const ear = onSurface(pathDir);
    const lv = unit([lickLocal[0] - hc[0], lickLocal[1] - hc[1], lickLocal[2] - hc[2]]);
    const lickRad = Math.hypot(lickLocal[0] - hc[0], lickLocal[1] - hc[1], lickLocal[2] - hc[2]);
    const dir = slerpDir(lv, pathDir, around);
    const surf = surfAlong(g, dir);
    const Rs = padToward(dir.map(v => -v));
    const ext = -support(pv, pc, Rs, dir);
    const safe = surf.r + ext + 0.006;
    const base = lerp(lickRad, ear.rad, around);
    const rad = Math.max(base, safe) + 0.012 * Math.sin(Math.PI * around);
    localTarget = [hc[0] + dir[0] * rad, hc[1] + dir[1] * rad, hc[2] + dir[2] * rad];
    R = blendRot(lickR, Rs, sm(around));
    if (around >= 0.999) { localTarget = ear.local; R = ear.R; }
  }
  let world = applyMat(HM, localTarget);
  const Rw = new Array(16).fill(0); Rw[15] = 1;
  for (let col = 0; col < 3; col++) for (let row = 0; row < 3; row++) {
    Rw[col * 4 + row] = HM[row] * R[col * 4] + HM[4 + row] * R[col * 4 + 1] + HM[8 + row] * R[col * 4 + 2];
  }
  if (t >= F.w2) {
    const u = sm((t - F.w2) / FINAL_RETURN);
    if (!g.finalStart) g.finalStart = {};
    if (!g.finalStart[mir]) {
      // Exact pose at the end of the second wash, in this frame's base coordinates.
      const tmpFrame = { mats: new Float32Array(16 * 8), norms: new Float32Array(9 * 8) };
      KITTY_GPU_PARTS.setIdentity(tmpFrame);
      applyTRS(tmpFrame, 2, hc, 4 * D, mir * 20 * D, mir * 17 * D, mir * 0.006, -0.004, 0.004);
      g.finalStart[mir] = matOf(tmpFrame, 2);
    }
    const H0 = g.finalStart[mir], start = onSurface(dirs.muzzle);
    const p0 = applyMat(H0, start.local);
    const R0 = new Array(16).fill(0); R0[15] = 1;
    for (let col = 0; col < 3; col++) for (let row = 0; row < 3; row++) {
      R0[col * 4 + row] = H0[row] * start.R[col * 4] + H0[4 + row] * start.R[col * 4 + 1] + H0[8 + row] * start.R[col * 4 + 2];
    }
    // Cubic path down the front of the chest to the resting paw.
    const p1 = [mir * Math.max(Math.abs(p0[0]), 0.060), 0.145, Math.max(p0[2], 0.105) + 0.006];
    const p2 = [mir * 0.060, 0.060, pc[2] + 0.025];
    const v = 1 - u;
    world = [0,1,2].map(k => v*v*v*p0[k] + 3*v*v*u*p1[k] + 3*v*u*u*p2[k] + u*u*u*pc[k]);
    const RR = smoothRot(R0, IDENT, u);
    for (let k=0;k<16;k++) Rw[k]=RR[k];
    if (u >= 1) world = pc.slice();
  }
  applyBasis(f, pawId, pc, Rw, world);

  if (t < F.w2) {
    if (phase === "lick paw") squint = 0.6 * sm((t - F.lick0) / 0.12);
    else if (phase === "to ear") {
      const a = t < F.ear ? F.lick1 : F.re1;
      squint = 0.6 * (1 - sm((t - a) / 0.10));
    } else if (phase.startsWith("face wash")) squint = 1;
    else if (phase === "back to mouth") squint = 1 - sm((t - F.w1) / 0.12);
    else if (phase === "re-lick") squint = 0.6 * sm((t - F.re0) / 0.10);
    if (t >= F.ear - 0.08 && t < F.ear) squint = sm((t - (F.ear - 0.08)) / 0.08);
    if (t >= F.ear2 - 0.08 && t < F.ear2) squint = sm((t - (F.ear2 - 0.08)) / 0.08);
  }
  tongueExt = (st.ext || 0) * 1.44;

  if (st.active) {
    if (!g.tongueBasis) {
      const part = g.parts.tongue;
      let tipI = part.start;
      for (let v = part.start; v < part.start + part.count; v++) {
        if (geoData[v*13+7] > geoData[tipI*13+7]) tipI=v;
      }
      const o=tipI*13;
      const tip=[geoData[o],geoData[o+1],geoData[o+2]];
      const axis=[3,4,5].map(k=>geoData[o+k]*geoData[o+6]);
      const root=tip.map((v,k)=>v-axis[k]);
      const baseAxis=unit([0,-.62,.78]);
      const baseLen=Math.hypot(...axis);
      // Recover the sit-pose rotation (about X) from the tongue axis.
      const theta=Math.atan2(axis[1],axis[2])-Math.atan2(baseAxis[1],baseAxis[2]);
      const cs=Math.cos(theta),sn=Math.sin(theta);
      const rotate=v=>[v[0],cs*v[1]-sn*v[2],sn*v[1]+cs*v[2]];
      g.tongueBasis={root,axis,rotate,baseLen};
    }
    const tb=g.tongueBasis;
    // Tip path from the inner pad across to the front toes, relative to the tongue root.
    const keys=[[.020,-.0039,.0144],[.019,-.0009,.0234],[.017,.0021,.0344],[.018,.0051,.0444],[.021,.0071,.0544]];
    const x=clamp(st.drag)* (keys.length-1), i=Math.min(keys.length-2,Math.floor(x));
    const k0=keys[Math.max(0,i-1)],k1=keys[i],k2=keys[i+1],k3=keys[Math.min(keys.length-1,i+2)];
    const z=x-i;
    const off=[0,1,2].map(k=>.5*((2*k1[k])+(-k0[k]+k2[k])*z+(2*k0[k]-5*k1[k]+4*k2[k]-k3[k])*z*z+(-k0[k]+3*k1[k]-3*k2[k]+k3[k])*z*z*z));
    off[0]*=mir;
    // Raise the tongue slightly as it emerges and retracts.
    const lift=(1-st.ext)*0.002;
    const length=Math.hypot(...off);
    tongueDrag={axis:tb.axis,target:tb.rotate([off[0]*st.ext,(off[1]+lift)*st.ext,off[2]*st.ext]),width:.9*st.ext};
    tongueExt=length/.024*st.ext;
    state.tongueDrag=tongueDrag;
    state.tongueLength=tongueExt;
  } else {
    tongueDrag=null;state.tongueDrag=null;
  }

  if (model.squint) model.squint.setSquint(squint);
  state.phase = phase;
  state.tongue = tongueExt;
}

function bodyPose(model, t, f, g) {
  const mir = mirror;
  const hc = g.headBox.c, hb = g.headBox, tb = g.torsoBox;
  let k = 0, st = { ext: 0, drag: 0 }, phase = "turn";
  if (t < B.turn) k = sm(t / B.turn);
  else if (t < B.lick1) { k = 1; phase = "lick chest"; st = stroke(t, B.lick0, 4); }
  else { k = 1 - sm((t - B.lick1) / (B.ret - B.lick1)); phase = t < B.ret ? "return" : "done"; }
  const bob = st.ext ? st.drag * 0.005 : 0;
  // turn toward the shoulder and dip down
  applyTRS(f, 2, hc, 36 * D * k - bob * 30 * D, mir * 42 * D * k, mir * 12 * D * k, mir * 0.004 * k, +0.012 * k + bob, 0.006 * k);
  tongueExt = st.ext || 0;
  if (model.squint) model.squint.setSquint(0.7 * k);
  state.phase = phase;
  state.tongue = tongueExt;
}

function apply(model, t, pose, data, frame) {
  t = Math.max(0, Number(t) || 0);
  state.name = current; state.time = t; state.mirror = mirror; state.variant = variant;
  tongueExt = 0; tongueDrag = null; state.tongueDrag = null;
  if (current !== "groom" || (pose || "stand") !== "sit") { state.phase = "idle"; return frame; }
  const g = geometry(model, data);
  const f = copyFrame(frame, data);
  if (variant === "body") bodyPose(model, t, f, g);
  else facePose(model, t, f, g);
  return f;
}

let manualCycle = -1;
function bootManual() {
  if (!manual) return;
  if (window.KITTY_POSES) KITTY_POSES.current = "sit";
  const orig = window.renderKitty;
  window.renderKitty = function (opts) {
    if (window.KITTY_POSES) KITTY_POSES.current = "sit";
    const t = opts.t || 0;
    const cyc = CYCLE[variant];
    const ci = Math.floor(t / cyc);
    if (ci !== manualCycle) { manualCycle = ci; mirror = ci % 2 ? -1 : 1; }
    return orig(Object.assign({}, opts, { t: t - ci * cyc }));
  };
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bootManual);
else bootManual();

Object.assign(window.KITTY_GROOM_GPU, {
  enabled: true, state, begin, apply, END, CYCLE, F, B,
  mouth() {}
});
})();
