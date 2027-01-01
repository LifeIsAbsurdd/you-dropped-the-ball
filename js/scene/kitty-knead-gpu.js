/* ==== kitty-knead-gpu.js — kt29 kneading ====
 * The kitten sits and alternately presses its front paws, left then right, about 0.5 s per press,
 * for about 4 s, with half-closed content eyes and a slow gentle body sway. Toes flex at the
 * bottom of each press. GPU part matrices only (0 KB per frame).
 * Manual: ?anim=knead. Auto: begin("knead") through the brain driver.
 */
(function () {
"use strict";

const q = new URLSearchParams(location.search || "");
const auto = q.get("auto") === "1";
const D = Math.PI / 180;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sm = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, t) => a + (b - a) * t;

// Column-major affine helpers.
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
  // R = Rz * Ry * Rx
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
  // Normals: inverse transpose of the linear part.
  const a = A[0], b = A[4], c = A[8], d = A[1], e = A[5], g = A[9], h = A[2], i2 = A[6], j = A[10];
  const A00 = e * j - g * i2, A01 = g * h - d * j, A02 = d * i2 - e * h;
  const det = a * A00 + b * A01 + c * A02;
  if (Math.abs(det) < 1e-12) return;
  const inv = [
    A00 / det, (c * i2 - b * j) / det, (b * g - c * e) / det,
    A01 / det, (a * j - c * h) / det, (c * d - a * g) / det,
    A02 / det, (b * h - a * i2) / det, (a * e - b * d) / det
  ];
  // inv as stored above is row-major [row][col]; inverse transpose = inverse^T.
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

const manual = !auto && q.get("anim") === "knead";
const END = 4.8, CYCLE = 5.6;
const K0 = 0.35, K1 = 4.35, PRESS = 0.5;
const state = { name: null, phase: "idle", time: 0, pressL: 0, pressR: 0, squint: 0 };
let current = manual ? "knead" : null;
let geo = null, geoData = null;
let clock = 0;

function begin(name) {
  if (manual) return;
  current = name === "knead" ? "knead" : null;
}

function geometry(model, data) {
  if (geo && geoData === data) return geo;
  geo = boxes(model, data); geoData = data;
  return geo;
}

// One paw's press curve: 0 = resting on the floor, 1 = lifted. Starts and ends at rest.
function pressCurve(u) {
  if (u <= 0 || u >= 1) return 0;
  if (u < 0.42) return sm(u / 0.42);
  if (u < 0.58) return 1;
  return 1 - sm((u - 0.58) / 0.42);
}

function pose(model, t, f, g) {
  const env = sm(t / 0.3) * (1 - sm((t - (END - 0.4)) / 0.4));
  const active = t >= K0 && t < K1;
  const k = active ? (t - K0) / PRESS : -1;
  const idx = Math.floor(k);
  const u = k - idx;
  // Left paw presses on even beats, right paw on odd beats.
  const amp = active ? pressCurve(u) : 0;
  const L = idx % 2 === 0 ? amp : 0;
  const R = idx % 2 === 1 ? amp : 0;
  // Toes flex (front of the paw lifts a little) while the paw is down between lifts.
  const down = active ? 1 - amp : 0;
  // A paw flexes its toes whenever it is down during the knead, including while the other paw lifts.
  const flexGate = active ? sm((t - K0) / 0.16) * (1 - sm((t - (K1 - 0.16)) / 0.16)) : 0;
  const flexL = (1 - L) * flexGate;
  const flexR = (1 - R) * flexGate;
  const sway = Math.sin(2 * Math.PI * (t - K0) / 2.0) * env;
  const tb = g.torso, pivot = [tb.c[0], tb.lo[1] + 0.01, tb.c[2]];

  // Slow gentle sway: roll about the base of the body, plus a tiny side shift.
  const swayM = trs(pivot, 0, 2.4 * D * sway, 0.35 * D * sway, [0.007 * sway, 0, 0]);
  for (const id of [0, 1, 2, 5, 6]) leftMul(f, id, swayM);
  // Content nod, following the sway.
  const hc = g.head.c;
  leftMul(f, 2, trs(hc, 4 * D * env + 1.5 * D * sway, 0, 1.5 * D * sway, [0, -0.002 * env, 0]));

  for (const [id, name, lift, flex] of [[3, "frontPawL", L, flexL], [4, "frontPawR", R, flexR]]) {
    const pb = g[name], pc = pb.c;
    // Lift straight up, a touch forward, toes tipping down as it rises.
    const tip = -14 * D * lift;
    leftMul(f, id, trs(pc, tip, 0, 0, [0, 0.024 * lift, 0.004 * lift]));
    // Toe flex: rotate about the back of the paw so the toes rise off the floor.
    if (flex > 0) {
      const heel = [pc[0], pb.lo[1], pb.lo[2] + 0.004];
      leftMul(f, id, trs(heel, 11 * D * flex * env, 0, 0, [0, 0, 0]));
    }
    // Carry the paw with the body sway.
    leftMul(f, id, swayM);
  }

  const sq = 0.62 * env;
  if (model.squint) model.squint.setSquint(sq);
  state.phase = t < K0 ? "settle" : t < K1 ? (idx % 2 === 0 ? "press left" : "press right") : t < END ? "relax" : "done";
  state.pressL = L; state.pressR = R; state.squint = sq;
}

function apply(model, t, poseName, data, frame) {
  t = Math.max(0, Number(t) || 0);
  state.name = current; state.time = t;
  if (current !== "knead") { state.phase = "idle"; return frame; }
  if (poseName !== "sit") { state.phase = "idle"; return frame; }
  const g = geometry(model, data);
  const f = copyFrame(frame, data);
  pose(model, Math.min(t, END), f, g);
  return f;
}

// Manual: sit pose, loop the knead.
let wrapped = false;
function bootManual() {
  if (!manual || wrapped || typeof window.renderKitty !== "function") return;
  wrapped = true;
  if (window.KITTY_POSES) KITTY_POSES.current = "sit";
  const orig = window.renderKitty;
  window.renderKitty = function (opts) {
    if (window.KITTY_POSES) KITTY_POSES.current = "sit";
    const t = (opts && opts.t) || 0;
    clock = t - Math.floor(t / CYCLE) * CYCLE;
    return orig(Object.assign({}, opts, { t: clock }));
  };
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bootManual);
else bootManual();

// Auto: learn when the brain starts kneading, and apply it just before the GPU upload.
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
    if (current === "knead" && gpu && gpu.parts && gpu.parts.model) {
      const poseName = (window.KITTY_POSES && KITTY_POSES.current) || "stand";
      frame = apply(gpu.parts.model, clock, poseName, data, frame);
    }
    return origBind.call(this, gl, gpu, data, frame);
  };
}

window.KITTY_KNEAD_GPU = { enabled: true, manual, state, begin, apply, END, CYCLE };
})();
