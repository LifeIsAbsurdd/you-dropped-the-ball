/* ==== kitty-faceplant-gpu.js — kt36 face-plant nap ====
 * Sitting, drowsy slow blinks, head nods down twice and catches itself (clearly
 * visible nods), then droops forward until the CHIN and FACE rest on the floor
 * in front of the paws (clearly face-down from the side) with the rump up.
 * Sleeps ~4 s with slow breaths, startles visibly awake, and sits back up.
 * Tail never crosses the floor. GPU part matrices only.
 * Manual: ?anim=faceplant. Auto: begin("faceplant") through the brain driver.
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

// Timing: sit (0.30) -> drowsy nods x2 (0.30..2.50) -> face-plant droop (2.50..3.60)
// -> sleep 4.0s (3.60..7.60) -> startle awake (7.60..8.15) -> settle sit (8.15..9.00).
const END = 9.00, CYCLE = 9.60;
const manual = !auto && q.get("anim") === "faceplant";
let current = manual ? "faceplant" : null;
let clock = 0;
const state = { name: current, phase: "idle", time: 0, droop: 0, headMinY: 0, tailMinY: 0, torsoMinY: 0, headTorsoGap: 0 };

let geoCache = null, geoData = null;
function geometry(model, data) {
  if (geoCache && geoData === data) return geoCache;
  geoData = data;
  geoCache = boxes(model, data);
  return geoCache;
}
function begin(name) {
  current = name === "faceplant" ? "faceplant" : null;
  clock = 0;
  state.name = current;
  state.phase = current ? "sit" : "idle";
  if (current && window.KITTY_POSES) KITTY_POSES.current = "sit";
}

// Two clearly visible drowsy head nods: slow droop down, quick catch back up!
function nodCurve(t) {
  let y = 0;
  for (const [t0, down, up, amp] of [[0.45, 0.52, 0.24, 0.78], [1.40, 0.62, 0.24, 1.00]]) {
    if (t > t0 && t < t0 + down + up) {
      const u = t - t0;
      y += amp * (u < down ? sm(u / down) : 1 - sm((u - down) / up));
    }
  }
  return y;
}
function droopCurve(t) {
  if (t < 2.50) return 0;
  if (t < 3.60) return sm((t - 2.50) / 1.10);
  if (t < 7.60) return 1;
  if (t < 7.88) return 1 - sm((t - 7.60) / 0.28);
  return 0;
}
// Visible startle pop when waking up (7.60..8.35 s).
function startleCurve(t) {
  if (t < 7.60 || t > 8.40) return 0;
  const u = (t - 7.60) / 0.80;
  return Math.sin(Math.PI * sm(u)) * (1 - 0.35 * u);
}
// Staged heavy eyelids: droop heavily on each nod, fight to open only partway,
// then close slowly over ~1.10 s (2.45..3.55 s) into sleep; snap wide open on startle.
function blinkCurve(t) {
  if (t < 0.30) return 0;
  if (t < 0.96) return 0.74 * sm((t - 0.30) / 0.66);                 // Nod 1: lids droop heavy
  if (t < 1.32) return 0.74 - 0.40 * sm((t - 0.96) / 0.36);          // Fight to open -> 0.34
  if (t < 2.02) return 0.34 + 0.52 * sm((t - 1.32) / 0.70);          // Nod 2: droop heavier -> 0.86
  if (t < 2.42) return 0.86 - 0.34 * sm((t - 2.02) / 0.40);          // Fight to open -> 0.52
  if (t < 3.55) {                                                     // Slow heavy close (1.13 s)
    const u = sm((t - 2.42) / 1.13);
    return 0.52 + 0.48 * (0.4 * u + 0.6 * u * u);
  }
  if (t < 7.60) return 1.0;                                           // Asleep
  if (t < 7.72) return 1.0 - sm((t - 7.60) / 0.12);                  // Startle snap open
  return 0;
}
function tiredMouthCurve(t) {
  if (t < 0.30) return 0;
  if (t < 1.25) return 0.55 * sm((t - 0.30) / 0.95);                 // Sleepy downturned line
  if (t < 2.45) return 0.55 + 0.35 * sm((t - 1.25) / 1.20);          // Deeper slack droop
  if (t < 3.55) return 0.90 + 0.10 * sm((t - 2.45) / 1.10);          // Full slack sleepy mouth
  if (t < 7.60) return 1.0;
  if (t < 7.76) return 1.0 - sm((t - 7.60) / 0.16);                  // Awake on startle
  return 0;
}

function pose(model, t, f, g) {
  const nod = nodCurve(t);
  const droop = droopCurve(t);
  const jolt = startleCurve(t);
  const hc0 = g.head.c;
  const tb = g.torso;
  const pawFrontZ = Math.max(g.frontPawL.hi[2], g.frontPawR.hi[2]);

  // 1) Head:
  // Pull head right in front of chest/paws with normal ~0.017 floating gap.
  // Pitch -66 deg + gentle cheek turn (ry=+26, rz=+16) so side reads face-down with chin on floor
  // and 3/4 shows closed eye line & cheek squashed toward the floor.
  const pitch = (-46 * nod - 66 * droop + 16 * jolt) * D;
  const headHalfZ = (g.head.hi[2] - g.head.lo[2]) * 0.5;
  const targetFwdZ = tb.hi[2] + headHalfZ + 0.032;
  const fwd = 0.018 * nod + (targetFwdZ - hc0[2]) * droop - 0.012 * jolt;
  const drop = 0.042 * nod + (hc0[1] - 0.052) * droop - 0.026 * jolt;
  const turnY = 26 * D * droop;
  const tiltZ = 16 * D * droop;
  leftMul(f, 2, trs(hc0, pitch, turnY, tiltZ, [0.006 * droop, -drop, fwd]));

  // Exact floor contact for the head during face-plant (minY ~ 0.001, never clips y < 0).
  const hMinY = partMinY(model, geoData, f, ["head", "ears", "eyes", "faceDetails"], 2);
  if (droop > 0.05) {
    // Pull chin/face cleanly to y = 0.001 as droop -> 1, and never let it clip below 0.001.
    const want = 0.001 - hMinY;
    const adj = want > 0 ? want : want * sm((droop - 0.55) / 0.45);
    if (Math.abs(adj) > 1e-5) leftMul(f, 2, trs([0, 0, 0], 0, 0, 0, [0, adj, 0]));
  } else if (hMinY < 0.001) {
    leftMul(f, 2, trs([0, 0, 0], 0, 0, 0, [0, 0.001 - hMinY, 0]));
  }

  // 2) Torso: leans forward with RUMP UP during face-plant; pops up slightly on startle.
  const asleep = droop > 0.85 && t < 7.60;
  const breath = asleep ? (0.5 + 0.5 * Math.sin(2 * Math.PI * (t - 3.60) / 2.5)) : 0;
  // Negative rx pitches the top of the torso forward (rump lifts up in back).
  const torsoPivot = [tb.c[0], tb.lo[1] + 0.02, tb.hi[2] - 0.01];
  const torsoPitch = (-4 * nod - 16 * droop + 6 * jolt) * D;
  leftMul(f, 0, trs(torsoPivot, torsoPitch, 0, 0, [0, 0.018 * jolt, 0.012 * droop]));
  if (breath > 0.001) {
    const tc = xfPoint(f, 0, tb.c);
    leftMul(f, 0, trs(tc, 0, 0, 0, [0, 0, 0], [1 + 0.024 * breath, 1 + 0.036 * breath, 1 + 0.01 * breath]));
  }
  const tMinY = partMinY(model, geoData, f, ["torso"], 0);
  if (droop > 0.05 && jolt < 0.05) {
    const tAdj = (0.002 - tMinY) * droop;
    if (Math.abs(tAdj) > 1e-5) leftMul(f, 0, trs([0, 0, 0], 0, 0, 0, [0, tAdj, 0]));
  } else if (tMinY < 0.0015) leftMul(f, 0, trs([0, 0, 0], 0, 0, 0, [0, 0.0015 - tMinY, 0]));

  // 3) Front paws nudge slightly back/out as the face plants in front of them; tiny hop on startle.
  if (jolt > 0.001) {
    for (const id of [3, 4]) leftMul(f, id, trs([0, 0, 0], 0, 0, 0, [0, 0.014 * jolt, 0]));
  }

  // 4) Tail: rises gently with the rump and NEVER crosses the floor (minY >= 0.004).
  leftMul(f, 1, trs(torsoPivot, torsoPitch * 0.55, 0, 0, [0, 0.018 * droop + 0.016 * jolt, 0.010 * droop]));
  const tailMin = partMinY(model, geoData, f, ["tail"], 1);
  if (tailMin < 0.004) leftMul(f, 1, trs([0, 0, 0], 0, 0, 0, [0, 0.004 - tailMin, 0]));

  const bk = blinkCurve(t);
  const tm = tiredMouthCurve(t);
  if (model.eyes && model.eyes.setBlink) model.eyes.setBlink(bk);
  if (model.squint && model.squint.setSquint) model.squint.setSquint(t >= 0.30 && t < 3.55 ? 0.28 * sm((t - 0.30) / 1.2) : 0);
  if (window.KITTY_TIRED_MOUTH) KITTY_TIRED_MOUTH.setLevel(model, tm);

  state.droop = droop;
  state.headMinY = partMinY(model, geoData, f, ["head", "ears", "eyes", "faceDetails"], 2);
  state.torsoMinY = partMinY(model, geoData, f, ["torso"], 0);
  state.tailMinY = partMinY(model, geoData, f, ["tail"], 1);
  // Compute Z gap between front of torso and back of head
  const P = Object.fromEntries(model.parts.map(p => [p.name, p]));
  let tMaxZ = -1e9, hMinZ = 1e9;
  for (let v = P.torso.start; v < P.torso.start + P.torso.count; v += 3) { const z = xfPoint(f, 0, [geoData[v*13], geoData[v*13+1], geoData[v*13+2]])[2]; if (z > tMaxZ) tMaxZ = z; }
  for (let v = P.head.start; v < P.head.start + P.head.count; v += 3) { const z = xfPoint(f, 2, [geoData[v*13], geoData[v*13+1], geoData[v*13+2]])[2]; if (z < hMinZ) hMinZ = z; }
  state.headTorsoGap = +(hMinZ - tMaxZ).toFixed(4);
  state.phase = t < 0.30 ? "sit" : t < 2.50 ? "drowsy nods" : t < 3.60 ? "face plant" : t < 7.60 ? "sleep" : t < 8.15 ? "startle" : t < END ? "sit up" : "done";
}

function apply(model, t, poseName, data, frame) {
  t = Math.max(0, Number(t) || 0);
  state.name = current; state.time = t;
  if (current !== "faceplant" || poseName !== "sit") { state.phase = "idle"; return frame; }
  const g = geometry(model, data);
  const f = copyFrame(frame, data);
  pose(model, Math.min(t, END), f, g);
  return f;
}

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
    if (current === "faceplant" && gpu && gpu.parts && gpu.parts.model) {
      const poseName = (window.KITTY_POSES && KITTY_POSES.current) || "stand";
      const posed = apply(gpu.parts.model, clock, poseName, data, frame);
      if (frame && frame.mats && posed && posed.mats && frame !== posed) frame.mats.set(posed.mats);
      window.__ktFaceplantLastFrame = posed;
      frame = posed;
    } else {
      window.__ktFaceplantLastFrame = null;
    }
    return origBind.call(this, gl, gpu, data, frame);
  };
}

window.KITTY_FACEPLANT_GPU = { enabled: true, manual, state, begin, apply, END, CYCLE };
})();
