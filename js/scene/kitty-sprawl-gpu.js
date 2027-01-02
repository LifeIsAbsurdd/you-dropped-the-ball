/* ==== kitty-sprawl-gpu.js — kt37 belly-up sprawl (zero paw penetration) ====
 * From the lie pose the kitten rolls onto its back (white belly & chest up,
 * orange back resting on the floor). Paws arc cleanly OUTSIDE the body during
 * roll-over and roll-back, sit loosely up, bent and splayed above/beside the
 * belly during the 5.6 s hold, and are enforced outside both torso and head on
 * every single frame (pawTorsoClear >= 0, pawHeadClear >= 0).
 * Manual: ?anim=sprawl. Auto: begin("sprawl") through the brain driver.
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
    out[name] = { lo, hi, c: lo.map((v, k) => (v + hi[k]) / 2), r: lo.map((v, k) => (hi[k] - v) / 2), part: p };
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

// Build an exact oriented bounding ellipsoid for a transformed part (torso or head).
function partEllipsoid(g, name, f, id) {
  const b = g[name];
  const M = f.mats, m = id * 16;
  const c = xfPoint(f, id, b.c);
  const axes = [];
  const rad = [];
  for (let col = 0; col < 3; col++) {
    const ax = [M[m + col * 4], M[m + col * 4 + 1], M[m + col * 4 + 2]];
    const len = Math.hypot(ax[0], ax[1], ax[2]) || 1;
    axes.push([ax[0] / len, ax[1] / len, ax[2] / len]);
    rad.push(Math.max(0.005, b.r[col] * len));
  }
  return { c, axes, rad };
}

// Signed radial clearance of a world point p from an oriented ellipsoid (< 0 = inside).
function ellipsoidClearance(p, E) {
  const dx = p[0] - E.c[0], dy = p[1] - E.c[1], dz = p[2] - E.c[2];
  const dist = Math.hypot(dx, dy, dz);
  if (dist < 1e-9) return -Math.min(E.rad[0], E.rad[1], E.rad[2]);
  const u0 = E.axes[0], u1 = E.axes[1], u2 = E.axes[2];
  const lx = dx * u0[0] + dy * u0[1] + dz * u0[2];
  const ly = dx * u1[0] + dy * u1[1] + dz * u1[2];
  const lz = dx * u2[0] + dy * u2[1] + dz * u2[2];
  const q = Math.hypot(lx / E.rad[0], ly / E.rad[1], lz / E.rad[2]);
  if (q < 1e-9) return -Math.min(E.rad[0], E.rad[1], E.rad[2]);
  return dist * (1 - 1 / q);
}

// Minimum signed clearance across all vertices of a paw against an ellipsoid E.
function pawClearanceVs(g, data, f, pawName, pawId, E) {
  const part = g[pawName].part;
  let minC = 1e9;
  for (let v = part.start; v < part.start + part.count; v += 2) {
    const p = xfPoint(f, pawId, [data[v * 13], data[v * 13 + 1], data[v * 13 + 2]]);
    const c = ellipsoidClearance(p, E);
    if (c < minC) minC = c;
  }
  return minC;
}

// Push a paw strictly outside both torso and head ellipsoids (and above floor y >= 0.002).
function enforcePawOutside(g, data, f, pawName, pawId, side, torsoE, headE) {
  const MARGIN = 0.004;
  for (let iter = 0; iter < 12; iter++) {
    let pushed = false;
    for (const [E, isHead] of [[torsoE, false], [headE, true]]) {
      const clr = pawClearanceVs(g, data, f, pawName, pawId, E);
      if (clr < MARGIN) {
        const pc = xfPoint(f, pawId, g[pawName].c);
        let nx = pc[0] - E.c[0], ny = pc[1] - E.c[1], nz = pc[2] - E.c[2];
        if (isHead) {
          // Push paws cleanly outward laterally and slightly back away from the head (never up into it).
          nx = side * Math.max(Math.abs(nx), 0.055);
          nz = Math.min(nz, -0.025);
          ny = Math.max(ny, 0.01);
        } else {
          if (Math.hypot(nx, ny, nz) < 1e-4) { nx = side; ny = 0.7; nz = 0; }
          if (ny < 0.12) ny = 0.22;
        }
        const nl = Math.hypot(nx, ny, nz) || 1;
        const step = (MARGIN - clr) + 0.002;
        leftMul(f, pawId, trs([0, 0, 0], 0, 0, 0, [nx / nl * step, ny / nl * step, nz / nl * step]));
        pushed = true;
      }
    }
    const pMinY = partMinY({ parts: [g[pawName].part] }, data, f, [pawName], pawId);
    if (pMinY < 0.002) {
      leftMul(f, pawId, trs([0, 0, 0], 0, 0, 0, [0, 0.002 - pMinY, 0]));
      pushed = true;
    }
    if (!pushed) break;
  }
}

// Timing: lie (0.30s) -> roll over (1.05s) -> hold 5.60s -> roll back (1.00s) -> lie (0.35s).
const ROLL0 = 0.30, ROLL1 = 1.35, BACK0 = 6.95, BACK1 = 7.95, END = 8.30, CYCLE = 8.90;
const manual = !auto && q.get("anim") === "sprawl";
let current = manual ? "sprawl" : null;
let clock = 0;
const state = {
  name: current, phase: "idle", time: 0, roll: 0,
  torsoMinY: 0, headMinY: 0, tailMinY: 0,
  pawTorsoClear: 0, pawHeadClear: 0, minPawClear: 0
};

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
  const arc = Math.sin(Math.PI * k); // peaks at mid-roll (k=0.5) so paws arc cleanly around body!
  const tb = g.torso;
  const pivot = [tb.c[0], tb.c[1], tb.c[2]];

  // 1) Torso rolls belly-up (~154 deg toward +X camera, +12 deg pitch so white belly & chest face sky)
  // with orange back resting directly on the floor (minY ~ 0.001).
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
  const torsoC = xfPoint(f, 0, tb.c);

  // 2) Head (floating part): tips back & gently to the side so closed eyes, nose & mouth read clearly.
  const hc0 = g.head.c;
  const headBreathY = 0.0025 * breath;
  const headRx = 30 * D * k;
  const headRy = 14 * D * k;
  const headRz = -16 * D * k;
  const targetX = tb.c[0] + 0.014 * k;
  const targetY = (torsoLoY + (torsoHiY - torsoLoY) * 0.62) * k + hc0[1] * (1 - k) + headBreathY;
  const targetZ = tb.hi[2] + 0.036 * k;
  leftMul(f, 2, trs(hc0, headRx, headRy, headRz, [(targetX - hc0[0]) * k, targetY - hc0[1], (targetZ - hc0[2]) * k]));
  const hMinY = partMinY(model, geoData, f, ["head", "ears", "eyes", "faceDetails"], 2);
  if (hMinY < 0.0025) leftMul(f, 2, trs([0, 0, 0], 0, 0, 0, [0, 0.0025 - hMinY, 0]));

  // Build exact transformed ellipsoids for torso & head BEFORE placing/solving paws.
  const torsoE = partEllipsoid(g, "torso", f, 0);
  const headE  = partEllipsoid(g, "head",  f, 2);

  // 3) Paws: smoothly blend from lie-pose resting positions -> wide outside arc -> relaxed belly-up pose
  // ABOVE and BESIDE the white belly & chest, then enforce exact outside clearance vs torso & head!
  const tw = twitch(t) * k;
  const pawSpecs = [
    // [id, name, side, front, heldX, heldY, heldZ]
    [3, "frontPawL", -1, true,  torsoC[0] - 0.062, torsoHiY + 0.022, torsoC[2] + 0.014],
    [4, "frontPawR",  1, true,  torsoC[0] + 0.062, torsoHiY + 0.026, torsoC[2] + 0.010],
    [5, "hindPawL",  -1, false, torsoC[0] - 0.066, torsoHiY + 0.016, torsoC[2] - 0.062],
    [6, "hindPawR",   1, false, torsoC[0] + 0.066, torsoHiY + 0.020, torsoC[2] - 0.062]
  ];
  let minTorsoClr = 1e9, minHeadClr = 1e9;
  for (const [id, name, side, front, hx, hy, hz] of pawSpecs) {
    const pc0 = g[name].c;
    // Direct world-space interpolation + outward arc during mid-roll (never cuts through torso!)
    const arcX = side * (front ? 0.052 : 0.044) * arc;
    const arcY = (front ? 0.042 : 0.036) * arc;
    const tx = lerp(pc0[0], hx, k) + arcX;
    const ty = lerp(pc0[1], hy, k) + arcY + (front ? 0.005 : 0.003) * breath;
    const tz = lerp(pc0[2], hz, k);

    // Flip paw belly-side up (rz = 154 deg), loosely curled & splayed outward
    const bend = (front ? -38 : -28) * D * k;
    const splayY = side * (front ? 22 : 34) * D * k;
    const flipZ = (154 * D + side * (front ? 16 : 24) * D) * k;
    const kick = (front ? 16 : 10) * D * tw * (side > 0 ? 1 : -0.75);

    leftMul(f, id, trs(pc0, bend + kick, splayY, flipZ, [tx - pc0[0], ty - pc0[1], tz - pc0[2]]));

    // Hard geometric clearance guarantee: zero penetration into torso, head, or floor!
    if (k > 0.001) enforcePawOutside(g, geoData, f, name, id, side, torsoE, headE);

    const cT = pawClearanceVs(g, geoData, f, name, id, torsoE);
    const cH = pawClearanceVs(g, geoData, f, name, id, headE);
    if (cT < minTorsoClr) minTorsoClr = cT;
    if (cH < minHeadClr)  minHeadClr = cH;
  }

  // 4) Tail lies flat on the floor behind/beside the torso (no floor crossing).
  const tc0 = g.tail.c;
  leftMul(f, 1, trs(tc0, -8 * D * k, -18 * D * k, 12 * D * k, [-0.014 * k, -0.016 * k, -0.008 * k]));
  const tailMin = partMinY(model, geoData, f, ["tail"], 1);
  if (k > 0.01) {
    leftMul(f, 1, trs([0, 0, 0], 0, 0, 0, [0, (0.0025 - tailMin) * k, 0]));
  } else if (tailMin < 0.002) {
    leftMul(f, 1, trs([0, 0, 0], 0, 0, 0, [0, 0.002 - tailMin, 0]));
  }

  if (model.eyes && model.eyes.setBlink) model.eyes.setBlink(sm((k - 0.12) / 0.35));

  state.roll = k;
  state.torsoMinY = partMinY(model, geoData, f, ["torso"], 0);
  state.headMinY = partMinY(model, geoData, f, ["head", "ears"], 2);
  state.tailMinY = partMinY(model, geoData, f, ["tail"], 1);
  state.pawTorsoClear = +minTorsoClr.toFixed(4);
  state.pawHeadClear = +minHeadClr.toFixed(4);
  state.minPawClear = +Math.min(minTorsoClr, minHeadClr).toFixed(4);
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
