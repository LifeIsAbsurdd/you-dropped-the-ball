/* ==== kitty-sprawl-gpu.js — kt36 belly-up sprawl ====
 * From the lie pose the kitten rolls onto its back. The back of the torso rests
 * on the floor (minY ~ 0, no floating), paws are loosely up, bent and splayed
 * with occasional twitches, tail lies flat on the floor, eyes are closed, slow
 * breaths. Because this is a floating-part cat, the head tilts back and to the
 * side so the face reads right-side-up enough to see clearly while the ears tip
 * toward the floor and side. Holds ~5.6 s, then rolls back to lie.
 * Manual: ?anim=sprawl. Auto: begin("sprawl") through the brain driver.
 */
(function () {
"use strict";
const q = new URLSearchParams(location.search || "");
const auto = q.get("auto") === "1";
const D = Math.PI / 180;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sm = x => { x = clamp(x); return x * x * (3 - 2 * x); };

function mul(A, B) {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
    let s = 0; for (let k = 0; k < 4; k++) s += A[k * 4 + r] * B[c * 4 + k];
    o[c * 4 + r] = s;
  }
  return o;
}
function trs(pivot, rx, ry, rz, t, scale) {
  const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
  const R = [
    cz * cy, sz * cy, -sy,
    cz * sy * sx - sz * cx, sz * sy * sx + cz * cx, cy * sx,
    cz * sy * cx + sz * sx, sz * sy * cx - cz * sx, cy * cx
  ];
  const S = scale || [1, 1, 1];
  const M = new Float32Array(16); M[15] = 1;
  for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) M[c * 4 + r] = R[r * 3 + c] * S[c];
  const p = pivot || [0, 0, 0];
  for (let r = 0; r < 3; r++) {
    const rp = R[r * 3] * S[0] * p[0] + R[r * 3 + 1] * S[1] * p[1] + R[r * 3 + 2] * S[2] * p[2];
    M[12 + r] = p[r] - rp + (t ? t[r] : 0);
  }
  return M;
}
const tmpM = new Float32Array(16);
function leftMul(f, id, A) {
  const M = f.mats, m = id * 16;
  for (let i = 0; i < 16; i++) tmpM[i] = M[m + i];
  const o = mul(A, tmpM);
  for (let i = 0; i < 16; i++) M[m + i] = o[i];
  const a = A[0], b = A[4], c = A[8], d = A[1], e = A[5], g = A[9], h = A[2], i2 = A[6], j = A[10];
  const A00 = e * j - g * i2, A01 = g * h - d * j, A02 = d * i2 - e * h;
  const det = a * A00 + b * A01 + c * A02;
  if (Math.abs(det) < 1e-12) return;
  const inv = [
    A00 / det, (c * i2 - b * j) / det, (b * g - c * e) / det,
    A01 / det, (a * j - c * h) / det, (c * d - a * g) / det,
    A02 / det, (b * h - a * i2) / det, (a * e - b * d) / det
  ];
  const N = f.norms, n = id * 9, old = Array.from(N.subarray(n, n + 9));
  for (let col = 0; col < 3; col++) for (let row = 0; row < 3; row++) {
    let s = 0;
    for (let k = 0; k < 3; k++) s += inv[row * 3 + k] * old[col * 3 + k];
    N[n + col * 3 + row] = s;
  }
}
let outFrame = null;
function copyFrame(src, data) {
  if (!outFrame) outFrame = KITTY_GPU_PARTS.makeIdentity();
  if (!src) { KITTY_GPU_PARTS.setIdentity(outFrame); outFrame.base = data; return outFrame; }
  Object.assign(outFrame, src, { mats: outFrame.mats, norms: outFrame.norms, tailRoot: outFrame.tailRoot });
  outFrame.mats.set(src.mats); outFrame.norms.set(src.norms);
  for (let k = 0; k < 3; k++) outFrame.tailRoot[k] = src.tailRoot[k];
  if (!outFrame.base) outFrame.base = data;
  return outFrame;
}
function boxes(model, data) {
  const P = Object.fromEntries(model.parts.map(p => [p.name, p]));
  const out = {};
  for (const name of Object.keys(P)) {
    const p = P[name], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let v = p.start; v < p.start + p.count; v++) for (let k = 0; k < 3; k++) {
      const a = data[v * 13 + k]; lo[k] = Math.min(lo[k], a); hi[k] = Math.max(hi[k], a);
    }
    out[name] = { lo, hi, c: lo.map((v, k) => (v + hi[k]) / 2) };
  }
  return out;
}
function xfPoint(f, id, p) {
  const M = f.mats, m = id * 16;
  return [0, 1, 2].map(r => M[m + r] * p[0] + M[m + 4 + r] * p[1] + M[m + 8 + r] * p[2] + M[m + 12 + r]);
}
function partMinY(model, data, f, names, id) {
  const P = Object.fromEntries(model.parts.map(p => [p.name, p]));
  let minY = 1e9;
  for (const name of names) {
    const part = P[name]; if (!part) continue;
    for (let v = part.start; v < part.start + part.count; v += 2) {
      const y = xfPoint(f, id, [data[v * 13], data[v * 13 + 1], data[v * 13 + 2]])[1];
      if (y < minY) minY = y;
    }
  }
  return minY;
}
function partBoundsY(model, data, f, names, id) {
  const P = Object.fromEntries(model.parts.map(p => [p.name, p]));
  let lo = 1e9, hi = -1e9;
  for (const name of names) {
    const part = P[name]; if (!part) continue;
    for (let v = part.start; v < part.start + part.count; v += 2) {
      const y = xfPoint(f, id, [data[v * 13], data[v * 13 + 1], data[v * 13 + 2]])[1];
      if (y < lo) lo = y;
      if (y > hi) hi = y;
    }
  }
  return [lo, hi];
}

// Timing: lie (0.30s) -> roll over (1.05s) -> hold 5.60s -> roll back (1.00s) -> lie (0.35s).
const ROLL0 = 0.30, ROLL1 = 1.35, BACK0 = 6.95, BACK1 = 7.95, END = 8.30, CYCLE = 8.90;
const manual = !auto && q.get("anim") === "sprawl";
let current = manual ? "sprawl" : null;
let clock = 0;
const state = { name: current, phase: "idle", time: 0, roll: 0, torsoMinY: 0, headMinY: 0, tailMinY: 0 };

let geoCache = null, geoData = null;
function geometry(model, data) {
  if (geoCache && geoData === data) return geoCache;
  geoData = data;
  geoCache = boxes(model, data);
  return geoCache;
}
function begin(name) {
  current = name === "sprawl" ? "sprawl" : null;
  clock = 0;
  state.name = current;
  state.phase = current ? "lie" : "idle";
  if (current && window.KITTY_POSES) KITTY_POSES.current = "lie";
}
function rollAmount(t) {
  if (t <= ROLL0) return 0;
  if (t < ROLL1) return sm((t - ROLL0) / (ROLL1 - ROLL0));
  if (t < BACK0) return 1;
  if (t < BACK1) return 1 - sm((t - BACK0) / (BACK1 - BACK0));
  return 0;
}
function twitch(t) {
  let w = 0;
  for (const [t0, dur, amp] of [[2.85, 0.30, 1.0], [5.40, 0.34, 0.85]]) {
    const u = (t - t0) / dur;
    if (u > 0 && u < 1) w += amp * Math.sin(Math.PI * u) * Math.sin(2.5 * Math.PI * u);
  }
  return w;
}

function pose(model, t, f, g) {
  const k = rollAmount(t);
  const tb = g.torso;
  const pivot = [tb.c[0], tb.c[1], tb.c[2]];

  // 1) Torso rolls belly-up (~154 deg toward +X camera, +12 deg pitch so white belly & chest face sky & 3/4 camera) with back resting on floor.
  const rollM = trs(pivot, 12 * D * k, 0, 154 * D * k, [0, 0, 0]);
  leftMul(f, 0, rollM);
  const breath = k * (0.5 + 0.5 * Math.sin(2 * Math.PI * Math.max(0, t - ROLL1) / 2.7));
  if (breath > 0.001) {
    const tc = xfPoint(f, 0, tb.c);
    leftMul(f, 0, trs(tc, 0, 0, 0, [0, 0, 0], [1 + 0.028 * breath, 1 + 0.042 * breath, 1 + 0.01 * breath]));
  }
  const tMinY = partMinY(model, geoData, f, ["torso"], 0);
  const tLift = (0.001 - tMinY) * k;
  if (Math.abs(tLift) > 1e-5) leftMul(f, 0, trs([0, 0, 0], 0, 0, 0, [0, tLift, 0]));
  const [torsoLoY, torsoHiY] = partBoundsY(model, geoData, f, ["torso"], 0);

  // 2) Paws roll with the torso so they end up belly-side UP, then bend & splay loosely.
  const tw = twitch(t) * k;
  const pawSpecs = [
    [3, "frontPawL", -1, true],
    [4, "frontPawR",  1, true],
    [5, "hindPawL",  -1, false],
    [6, "hindPawR",   1, false]
  ];
  for (const [id, name, side, front] of pawSpecs) {
    leftMul(f, id, rollM);
    if (Math.abs(tLift) > 1e-5) leftMul(f, id, trs([0, 0, 0], 0, 0, 0, [0, tLift, 0]));
    const pc = xfPoint(f, id, g[name].c);
    // Curl paws loosely in the air above/beside the belly, hind paws splayed wider.
    const bend = (front ? 34 : 26) * D * k;
    const splayY = side * (front ? 22 : 34) * D * k;
    const tiltZ = side * (front ? 18 : 26) * D * k;
    const kick = (front ? 14 : 9) * D * tw * (side > 0 ? 1 : -0.7);
    const outX = side * (front ? 0.036 : 0.042) * k;
    const upY = (front ? 0.044 : 0.038) * k + (front ? 0.007 : 0.004) * breath;
    const shiftZ = (front ? -0.012 : 0.008) * k;
    leftMul(f, id, trs(pc, -bend + kick, splayY, tiltZ, [outX, upY, shiftZ]));
    const pMinY = partMinY(model, geoData, f, [name], id);
    if (pMinY < 0.003) leftMul(f, id, trs([0, 0, 0], 0, 0, 0, [0, 0.003 - pMinY, 0]));
  }

  // 3) Head (floating part!): stays right-side-up enough to read clearly.
  // Tips back (ears toward floor) and to the side so the closed-eye face reads clearly
  // from front and 3/4 views, like a real cat sprawled belly-up with head tipped back.
  const hc0 = g.head.c;
  const headBreathY = 0.0025 * breath;
  // Positive rx pitches chin/face UP and ears BACK toward floor (in trs(), y' = cx*y + sx*z).
  // Tip head back (chin up, ears toward floor) with gentle side tilt so closed eyes, nose & mouth read clearly.
  const headRx = 30 * D * k;
  const headRy = 14 * D * k;
  const headRz = -16 * D * k;
  const targetX = tb.c[0] + 0.014 * k;
  const targetY = (torsoLoY + (torsoHiY - torsoLoY) * 0.62) * k + hc0[1] * (1 - k) + headBreathY;
  const targetZ = tb.hi[2] + 0.030 * k;
  const dx = (targetX - hc0[0]) * k;
  const dy = targetY - hc0[1];
  const dz = (targetZ - hc0[2]) * k;
  leftMul(f, 2, trs(hc0, headRx, headRy, headRz, [dx, dy, dz]));
  // Keep ears/back of head resting cleanly above the floor (never clipping y < 0).
  const hMinY = partMinY(model, geoData, f, ["head", "ears", "eyes", "faceDetails"], 2);
  if (hMinY < 0.0025) leftMul(f, 2, trs([0, 0, 0], 0, 0, 0, [0, 0.0025 - hMinY, 0]));

  // 4) Tail lies flat and lazy on the floor behind/beside the torso (no floor crossing).
  const tc0 = g.tail.c;
  leftMul(f, 1, trs(tc0, -8 * D * k, -18 * D * k, 12 * D * k, [-0.014 * k, -0.016 * k, -0.008 * k]));
  const tailMin = partMinY(model, geoData, f, ["tail"], 1);
  if (k > 0.01) {
    // Settle flat near floor (target minY ~ 0.0025)
    const settle = (0.0025 - tailMin) * k;
    leftMul(f, 1, trs([0, 0, 0], 0, 0, 0, [0, settle, 0]));
  } else if (tailMin < 0.002) {
    leftMul(f, 1, trs([0, 0, 0], 0, 0, 0, [0, 0.002 - tailMin, 0]));
  }

  // Smoothly close eyes as the kitten rolls onto its back.
  if (model.eyes && model.eyes.setBlink) model.eyes.setBlink(sm((k - 0.12) / 0.35));

  state.roll = k;
  state.torsoMinY = partMinY(model, geoData, f, ["torso"], 0);
  state.headMinY = partMinY(model, geoData, f, ["head", "ears"], 2);
  state.tailMinY = partMinY(model, geoData, f, ["tail"], 1);
  state.phase = t < ROLL0 ? "lie" : t < ROLL1 ? "roll over" : t < BACK0 ? "belly-up sprawl" : t < BACK1 ? "roll back" : t < END ? "lie" : "done";
}

function apply(model, t, poseName, data, frame) {
  t = Math.max(0, Number(t) || 0);
  state.name = current; state.time = t;
  if (current !== "sprawl" || poseName !== "lie") { state.phase = "idle"; return frame; }
  const g = geometry(model, data);
  const f = copyFrame(frame, data);
  pose(model, Math.min(t, END), f, g);
  return f;
}

let wrapped = false;
function bootManual() {
  if (!manual || wrapped || typeof window.renderKitty !== "function") return;
  wrapped = true;
  if (window.KITTY_POSES) KITTY_POSES.current = "lie";
  const orig = window.renderKitty;
  window.renderKitty = function (opts) {
    if (window.KITTY_POSES) KITTY_POSES.current = "lie";
    const t = (opts && opts.t) || 0;
    clock = t - Math.floor(t / CYCLE) * CYCLE;
    return orig(Object.assign({}, opts, { t: clock }));
  };
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bootManual);
else bootManual();

if (auto && window.KITTY_SG_GPU && KITTY_SG_GPU.begin) {
  const origBegin = KITTY_SG_GPU.begin;
  KITTY_SG_GPU.begin = function (name) {
    const r = origBegin.apply(this, arguments);
    begin(name);
    return r;
  };
}
if (window.KITTY_GPU_PARTS && KITTY_GPU_PARTS.bindAndUpload) {
  const origBind = KITTY_GPU_PARTS.bindAndUpload;
  if (!manual) {
    const origRender = window.renderKitty;
    window.renderKitty = function (opts) { clock = (opts && opts.t) || 0; return origRender.apply(this, arguments); };
  }
  KITTY_GPU_PARTS.bindAndUpload = function (gl, gpu, data, frame) {
    if (current === "sprawl" && gpu && gpu.parts && gpu.parts.model) {
      const poseName = (window.KITTY_POSES && KITTY_POSES.current) || "stand";
      frame = apply(gpu.parts.model, clock, poseName, data, frame);
    }
    return origBind.call(this, gl, gpu, data, frame);
  };
}

window.KITTY_SPRAWL_GPU = { enabled: true, manual, state, begin, apply, END, CYCLE };
})();
