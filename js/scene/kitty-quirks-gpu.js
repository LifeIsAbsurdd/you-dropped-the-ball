/* ==== kitty-quirks-gpu.js — kt40 quirks: staring at nothing + head whip ====
 * Stare: the head locks toward a random empty spot (slightly up or to the side),
 * pupils wide, ears perked forward, tail tip twitching. Holds 2..4 s, then a small
 * head shake or blink snaps out of it.
 * Head whip: a fast 0.12..0.18 s head snap toward a random side as if it heard
 * something, ears swiveling that way (the ear on that side turns forward), holds
 * 0.6..1.2 s, then eases back. Some whips chain into a stare.
 * GPU part matrices only; the camera is never touched.
 * Manual: ?anim=stare, ?anim=headwhip. Auto: begin(name) through KITTY_SG_GPU.
 */
(function () {
"use strict";
const q = new URLSearchParams(location.search || "");
const auto = q.get("auto") === "1";
const D = Math.PI / 180;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sm = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, t) => a + (b - a) * t;

function mul(A, B) {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
    let s = 0; for (let k = 0; k < 4; k++) s += A[k * 4 + r] * B[c * 4 + k];
    o[c * 4 + r] = s;
  }
  return o;
}
function trs(pivot, rx, ry, rz, t) {
  const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
  const R = [
    cz * cy, sz * cy, -sy,
    cz * sy * sx - sz * cx, sz * sy * sx + cz * cx, cy * sx,
    cz * sy * cx + sz * sx, sz * sy * cx - cz * sx, cy * cx
  ];
  const M = new Float32Array(16); M[15] = 1;
  for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) M[c * 4 + r] = R[r * 3 + c];
  const p = pivot || [0, 0, 0];
  for (let r = 0; r < 3; r++) M[12 + r] = p[r] - (R[r * 3] * p[0] + R[r * 3 + 1] * p[1] + R[r * 3 + 2] * p[2]) + (t ? t[r] : 0);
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
function xf(f, id, p) {
  const M = f.mats, m = id * 16;
  return [0, 1, 2].map(r => M[m + r] * p[0] + M[m + 4 + r] * p[1] + M[m + 8 + r] * p[2] + M[m + 12 + r]);
}
let geoCache = null, geoData = null;
function geometry(model, data) {
  if (geoCache && geoData === data) return geoCache;
  const P = Object.fromEntries(model.parts.map(p => [p.name, p]));
  const out = {};
  for (const name of ["head", "ears", "tail", "torso"]) {
    const p = P[name]; if (!p) continue;
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let v = p.start; v < p.start + p.count; v++) for (let k = 0; k < 3; k++) {
      const a = data[v * 13 + k]; lo[k] = Math.min(lo[k], a); hi[k] = Math.max(hi[k], a);
    }
    out[name] = { lo, hi, c: lo.map((v, k) => (v + hi[k]) / 2), part: p };
  }
  // Ear bases (pivots) for the ear shader: lowest ear vertices per side.
  if (P.ears) {
    const L = [], R = [];
    for (let v = P.ears.start; v < P.ears.start + P.ears.count; v++) {
      const p = [data[v * 13], data[v * 13 + 1], data[v * 13 + 2]];
      (p[0] < out.head.c[0] ? L : R).push(p);
    }
    const base = arr => {
      if (!arr.length) return [0, 0, 0];
      const ys = arr.map(p => p[1]).sort((a, b) => a - b);
      const cut = ys[Math.floor(ys.length * 0.15)];
      const low = arr.filter(p => p[1] <= cut + 1e-6);
      return [0, 1, 2].map(k => low.reduce((s, p) => s + p[k], 0) / low.length);
    };
    out.earL = base(L); out.earR = base(R);
  }
  geoCache = out; geoData = data;
  return out;
}
function minYOf(model, data, f, names, id) {
  const P = Object.fromEntries(model.parts.map(p => [p.name, p]));
  let m = 1e9;
  for (const n of names) {
    const p = P[n]; if (!p) continue;
    for (let v = p.start; v < p.start + p.count; v += 2) m = Math.min(m, xf(f, id, [data[v * 13], data[v * 13 + 1], data[v * 13 + 2]])[1]);
  }
  return m;
}

// Deterministic per-cycle randomness so manual loops vary but stay repeatable.
function rnd(seed) { let x = (Math.imul(seed | 0, 1664525) + 1013904223) >>> 0; x ^= x >>> 13; return (x >>> 0) / 4294967296; }

const manualAnim = q.get("anim");
const manual = !auto && (manualAnim === "stare" || manualAnim === "headwhip") ? manualAnim : null;
let current = manual;
let clock = 0;
let cycleIndex = 0;
const state = { name: current, phase: "idle", time: 0, headYaw: 0, headPitch: 0, pupil: 1, chained: false, minY: 0 };

// ---- timelines -------------------------------------------------------------
function starePlan(seed) {
  const side = rnd(seed) < 0.5 ? -1 : 1;
  const yaw = side * (14 + 26 * rnd(seed + 1));
  const pitch = 8 + 12 * rnd(seed + 2);          // slightly up
  const hold = 2 + 2 * rnd(seed + 3);            // 2..4 s
  const shake = rnd(seed + 4) < 0.5;
  return { side, yaw, pitch, hold, shake, lock: 0.45, out: 0.5 };
}
function whipPlan(seed) {
  const side = rnd(seed + 11) < 0.5 ? -1 : 1;
  const yaw = side * (38 + 14 * rnd(seed + 12));
  const snap = 0.12 + 0.06 * rnd(seed + 13);     // 0.12..0.18 s
  const hold = 0.6 + 0.6 * rnd(seed + 14);       // 0.6..1.2 s
  const chain = rnd(seed + 15) < 0.4;
  return { side, yaw, snap, hold, chain, back: 0.55 };
}
function stareLen(p) { return p.lock + p.hold + p.out; }
function whipLen(p) { return p.snap + p.hold + p.back + (p.chain ? stareLen(starePlan(cycleIndex * 7 + 3)) : 0); }

function earFrame(g, mode, L, R) {
  if (!g.earL) return null;
  return { mode, L, R, pvL: g.earL, pvR: g.earR, splitX: g.head.c[0] };
}

function applyStare(model, g, f, t, p, seed) {
  const tLock = p.lock, tHold = tLock + p.hold, tEnd = tHold + p.out;
  let k = t < tLock ? sm(t / tLock) : t < tHold ? 1 : 1 - sm((t - tHold) / p.out);
  let yaw = p.yaw * k, pitch = p.pitch * k, roll = 0;
  let phase = t < tLock ? "lock on" : t < tHold ? "stare" : "snap out";
  // Snap out: small head shake (yaw wiggle) or a blink.
  if (t >= tHold && t < tEnd) {
    const u = (t - tHold) / p.out;
    if (p.shake) yaw += 7 * Math.sin(u * Math.PI * 4) * Math.sin(u * Math.PI) * (1 - k * 0.3);
    else if (model.eyes && model.eyes.setBlink) model.eyes.setBlink(Math.max(model.eyes.getBlink(), Math.sin(Math.PI * u)));
  }
  const hc = xf(f, 2, g.head.c);
  const pivot = [hc[0], g.head.lo[1] + (hc[1] - g.head.lo[1]) * 0.35, hc[2] - 0.02];
  // pitch up: negative rx lifts the nose (trs rx>0 tips nose down? checked visually below)
  leftMul(f, 2, trs(pivot, -pitch * D, yaw * D, roll, [0, 0, 0]));
  // Ears perked forward.
  f.ear = earFrame(g, 2, 0.9 * k, 0.9 * k);
  // Tail tip twitch: quick small flicks every ~0.7 s.
  const tw = k * Math.sin(t * Math.PI * 2 / 0.7) * Math.pow(Math.max(0, Math.sin(t * Math.PI * 2 / 1.9)), 3);
  f.tailYaw = (f.tailYaw || 0) + 0.22 * tw;
  f.tailYawDiv = 0.25;
  if (model.eyes && model.eyes.setPupil) model.eyes.setPupil(1);
  state.headYaw = yaw; state.headPitch = pitch; state.phase = phase;
  return tEnd;
}

function applyWhip(model, g, f, t, p, seed) {
  const tSnap = p.snap, tHold = tSnap + p.hold, tBack = tHold + p.back;
  let k;
  if (t < tSnap) { const u = clamp(t / tSnap); k = 1 - Math.pow(1 - u, 3); }   // fast snap, sharp start
  else if (t < tHold) k = 1;
  else k = 1 - sm((t - tHold) / p.back);
  let yaw = p.yaw * k;
  const pitch = 3 * k;
  const hc = xf(f, 2, g.head.c);
  const pivot = [hc[0], g.head.lo[1] + (hc[1] - g.head.lo[1]) * 0.35, hc[2] - 0.02];
  if (t < tBack || !p.chain) {
    leftMul(f, 2, trs(pivot, -pitch * D, yaw * D, -p.side * 4 * D * k, [0, 0, 0]));
    // Ears swivel toward the sound: perk both, the far ear a touch more turned.
    f.ear = earFrame(g, 2, (p.side < 0 ? 1.0 : 0.7) * k, (p.side > 0 ? 1.0 : 0.7) * k);
    state.headYaw = yaw; state.headPitch = pitch;
    state.phase = t < tSnap ? "snap" : t < tHold ? "listen" : "ease back";
  }
  if (p.chain && t >= tBack) {
    const sp = starePlan(cycleIndex * 7 + 3);
    // Stare continues from the whip direction.
    sp.yaw = p.side * Math.abs(sp.yaw);
    applyStare(model, g, f, t - tBack, sp, seed);
    state.chained = true;
  }
  return whipLen(p);
}

function apply(model, t, poseName, data, frame) {
  t = Math.max(0, Number(t) || 0);
  state.name = current; state.time = t; state.chained = false;
  if ((current !== "stare" && current !== "headwhip") || (poseName && poseName !== "stand")) { state.phase = "idle"; return frame; }
  const g = geometry(model, data);
  const f = copyFrame(frame, data);
  const seed = cycleIndex * 17 + 5;
  if (current === "stare") applyStare(model, g, f, t, starePlan(seed), seed);
  else applyWhip(model, g, f, t, whipPlan(seed), seed);
  state.minY = +Math.min(minYOf(model, data, f, ["head", "ears"], 2), minYOf(model, data, f, ["tail"], 1)).toFixed(4);
  return f;
}

function begin(name) {
  current = name === "stare" || name === "headwhip" ? name : null;
  clock = 0; cycleIndex = 0;
  state.name = current; state.phase = current ? "start" : "idle";
}
function cycleLen() {
  const seed = cycleIndex * 17 + 5;
  return current === "stare" ? stareLen(starePlan(seed)) : whipLen(whipPlan(seed));
}

let wrapped = false;
function bootManual() {
  if (!manual || wrapped || typeof window.renderKitty !== "function") return;
  wrapped = true;
  const orig = window.renderKitty;
  window.renderKitty = function (opts) {
    if (window.KITTY_POSES) KITTY_POSES.current = null;
    let t = (opts && opts.t) || 0;
    // Walk cycles so each loop picks a new random direction.
    cycleIndex = 0;
    let guard = 0;
    while (t >= cycleLen() + 0.6 && guard++ < 500) { t -= cycleLen() + 0.6; cycleIndex++; }
    clock = t;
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
    if ((current === "stare" || current === "headwhip") && gpu && gpu.parts && gpu.parts.model) {
      const poseName = (window.KITTY_POSES && KITTY_POSES.current) || "stand";
      frame = apply(gpu.parts.model, clock, poseName, data, frame);
    }
    return origBind.call(this, gl, gpu, data, frame);
  };
}

window.KITTY_QUIRKS_GPU = { enabled: true, manual, state, begin, apply, starePlan, whipPlan, stareLen, whipLen, cycleLen, setCycle: i => { cycleIndex = i; } };
})();
