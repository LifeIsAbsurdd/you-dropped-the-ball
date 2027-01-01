/* ==== kitty-tailchase-gpu.js — kt29 tail chase ====
 * The kitten notices its floating tail, turns its head to it, spins in place for 3 circles
 * while chasing it, swats at the tail, then stops with a short dizzy wobble.
 * The whole kitten turns rigidly about its vertical axis, so the tail keeps its gap and nothing
 * clips. GPU part matrices only (0 KB per frame).
 * Manual: ?anim=tailchase. Auto: begin("tailchase") through the brain driver.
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

const manual = !auto && q.get("anim") === "tailchase";
const T = { notice: 0.55, turn: 1.05, spin0: 1.05, spin1: 4.05, swat0: 2.55, swat1: 3.15, dizzy1: 4.95, end: 5.45 };
const CIRCLES = 3;
const CYCLE = 6.2;
const SIDE = 1; // tail side in the stand pose is +x
const state = { name: null, phase: "idle", time: 0, yaw: 0, headYaw: 0 };
let current = manual ? "tailchase" : null;
let geo = null, geoData = null;
let clock = 0;

function begin(name) {
  if (manual) return;
  current = name === "tailchase" ? "tailchase" : null;
}
function geometry(model, data) {
  if (geo && geoData === data) return geo;
  geo = boxes(model, data); geoData = data;
  return geo;
}

// Spin angle: ease in, steady, ease out, ending exactly at CIRCLES full turns.
function spinAngle(t) {
  const L = T.spin1 - T.spin0;
  const u = clamp((t - T.spin0) / L);
  // velocity profile: smooth ramp up over 18%, flat, smooth ramp down over 22%.
  const a = 0.18, b = 0.22;
  const area = 1 - a / 2 - b / 2;
  let s;
  if (u < a) { const v = u / a; s = a * (v * v * v - 0.5 * v * v * v * v); }
  else if (u < 1 - b) s = a / 2 + (u - a);
  else { const v = (1 - u) / b; s = area - b * (v * v * v - 0.5 * v * v * v * v); }
  return 2 * Math.PI * CIRCLES * s / area;
}

function poseAt(t) {
  let headYaw = 0, bodyYaw = 0, phase = "notice", swat = 0, dizzy = 0, crouch = 0;
  const look = SIDE * 118 * D;
  if (t < T.notice) { headYaw = look * sm(t / T.notice); phase = "notice"; }
  else if (t < T.turn) {
    const u = sm((t - T.notice) / (T.turn - T.notice));
    headYaw = look; bodyYaw = 0; phase = "turn";
    crouch = 0.0 * u;
  }
  if (t >= T.spin0 && t < T.spin1) {
    bodyYaw = SIDE * spinAngle(t);
    // Head leads the body toward the tail, then settles as the spin ends.
    const lead = sm((t - T.spin0) / 0.3) * (1 - sm((t - (T.spin1 - 0.45)) / 0.45));
    headYaw = look * 0.55 * lead + look * (1 - sm((t - T.spin0) / 0.3));
    phase = "spin";
  }
  if (t >= T.swat0 && t < T.swat1) { swat = Math.sin(Math.PI * (t - T.swat0) / (T.swat1 - T.swat0)); phase = "swat"; }
  if (t >= T.spin1) {
    bodyYaw = SIDE * 2 * Math.PI * CIRCLES;
    const u = (t - T.spin1) / (T.dizzy1 - T.spin1);
    dizzy = t < T.dizzy1 ? Math.sin(2 * Math.PI * 2.2 * u) * (1 - sm(u)) : 0;
    const back = sm((t - T.spin1) / 0.5) * (1 - sm((t - T.dizzy1) / (T.end - T.dizzy1)));
    headYaw = SIDE * 30 * D * back + SIDE * 10 * D * dizzy;
    phase = t < T.dizzy1 ? "dizzy" : t < T.end ? "settle" : "done";
    // Three full circles end facing the start, so the stop does not spin back.
  }
  return { headYaw, bodyYaw, phase, swat, dizzy };
}

function pose(model, t, f, g) {
  const p = poseAt(t);
  const tb = g.torso;
  const pivot = [tb.c[0], 0, tb.c[2]];
  // Dizzy wobble: small roll and pitch about the base.
  if (p.dizzy) {
    const wob = trs([pivot[0], tb.lo[1], pivot[2]], 0, 7 * D * p.dizzy, 0.6 * D * p.dizzy, [0, 0, 0]);
    for (let id = 0; id < 7; id++) leftMul(f, id, wob);
  }
  // Swat: the tail-side front paw lifts and reaches back toward the tail.
  if (p.swat > 0) {
    const id = SIDE > 0 ? 4 : 3;
    const pb = SIDE > 0 ? g.frontPawR : g.frontPawL;
    leftMul(f, id, trs(pb.c, -35 * D * p.swat, 0, 0, [SIDE * 0.012 * p.swat, 0.030 * p.swat, -0.070 * p.swat]));
  }
  // Head turn toward the tail, about the head center.
  if (p.headYaw) leftMul(f, 2, trs(g.head.c, 0, p.headYaw, 0, [0, 0, 0]));
  // Whole kitten spins about its vertical axis.
  if (p.bodyYaw) {
    const spin = trs(pivot, 0, p.bodyYaw, 0, [0, 0, 0]);
    for (let id = 0; id < 7; id++) leftMul(f, id, spin);
  }
  state.phase = p.phase; state.yaw = p.bodyYaw; state.headYaw = p.headYaw;
}

function apply(model, t, poseName, data, frame) {
  t = Math.max(0, Number(t) || 0);
  state.name = current; state.time = t;
  if (current !== "tailchase" || poseName !== "stand") { state.phase = "idle"; return frame; }
  const g = geometry(model, data);
  const f = copyFrame(frame, data);
  pose(model, Math.min(t, T.end), f, g);
  return f;
}

let manualCycle = -1;
function bootManual() {
  if (!manual) return;
  const orig = window.renderKitty;
  window.renderKitty = function (opts) {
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
    if (current === "tailchase" && gpu && gpu.parts && gpu.parts.model) {
      const poseName = (window.KITTY_POSES && KITTY_POSES.current) || "stand";
      frame = apply(gpu.parts.model, clock, poseName, data, frame);
    }
    return origBind.call(this, gl, gpu, data, frame);
  };
}

window.KITTY_TAILCHASE_GPU = { enabled: true, manual, state, begin, apply, T, END: T.end, CYCLE, poseAt };
})();
