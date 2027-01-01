/* ==== kitty-stretch-groom-gpu.js — stretch (play bow) and grooming, GPU part matrices only ====
 * Manual: ?anim=stretch or ?anim=groom. Auto: driven by the brain driver through begin().
 */
(function () {
"use strict";
const q = new URLSearchParams(location.search || "");
const NAMES = ["stretch", "groom", "groombody"];
const auto = q.get("auto") === "1";
const manualName = !auto && NAMES.includes(q.get("anim")) ? q.get("anim") : null;
if (!auto && !manualName) {
  window.KITTY_SG_GPU = { enabled: false, names: NAMES };
  return;
}
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sm = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, t) => a + (b - a) * t;
const D = Math.PI / 180;
const STRETCH_END = 2.6, GROOM_END = 4.0, CYCLES = { stretch: 3.6, groom: 5.0 };

let current = manualName;
let mirror = 1;
let count = 0;
let out = null;
let geo = null;
const state = { name: null, phase: "idle", time: 0, mirror: 1, lick: 0, wipe: 0 };

function geometry(model) {
  if (geo) return geo;
  const P = Object.fromEntries(model.parts.map(p => [p.name, p]));
  function box(name, data) {
    const p = P[name], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let v = p.start; v < p.start + p.count; v++) for (let k = 0; k < 3; k++) {
      const a = data[v * 13 + k]; lo[k] = Math.min(lo[k], a); hi[k] = Math.max(hi[k], a);
    }
    return { lo, hi, c: lo.map((v, k) => (v + hi[k]) / 2) };
  }
  const sit = window.KITTY_POSES ? KITTY_POSES.applyPose(model, model.data, "sit") : model.data;
  geo = {
    stand: { torso: box("torso", model.data), head: box("head", model.data), pawL: box("frontPawL", model.data), pawR: box("frontPawR", model.data), tail: box("tail", model.data) },
    sit: { torso: box("torso", sit), head: box("head", sit), pawL: box("frontPawL", sit), pawR: box("frontPawR", sit), ears: box("ears", sit) }
  };
  return geo;
}

function begin(name) {
  if (manualName) return;
  current = NAMES.includes(name) ? name : null;
  if (window.KITTY_GROOM_GPU && KITTY_GROOM_GPU.begin) KITTY_GROOM_GPU.begin(name);
  if (current) { count++; mirror = count % 2 ? 1 : -1; }
}

// Left-multiply a world-space TRS (rotate X, then Y, then Z about pivot, then translate).
const tmp = new Float32Array(16), tmpN = new Float32Array(9);
function applyTRS(f, id, pivot, rx, ry, rz, tx, ty, tz) {
  const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
  // R = Rz * Ry * Rx
  const R = [
    cz * cy, sz * cy, -sy,
    cz * sy * sx - sz * cx, sz * sy * sx + cz * cx, cy * sx,
    cz * sy * cx + sz * sx, sz * sy * cx - cz * sx, cy * cx
  ]; // rows: R[row*3+col]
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

function copyFrame(src, data) {
  if (!out) out = KITTY_GPU_PARTS.makeIdentity();
  if (!src) { KITTY_GPU_PARTS.setIdentity(out); out.base = data; return out; }
  Object.assign(out, src, { mats: out.mats, norms: out.norms, tailRoot: out.tailRoot });
  out.mats.set(src.mats); out.norms.set(src.norms);
  out.tailRoot[0] = src.tailRoot[0]; out.tailRoot[1] = src.tailRoot[1]; out.tailRoot[2] = src.tailRoot[2];
  if (!out.base) out.base = data;
  return out;
}

// Stretch envelope: enter, hold 0.6 s, return, small back-leg extension, settle.
function stretchAmount(t) {
  if (t < 0.75) return sm(t / 0.75);
  if (t < 1.35) return 1;
  if (t < 2.0) return 1 - sm((t - 1.35) / 0.65);
  return 0;
}
function backLeg(t) {
  if (t < 1.95 || t > 2.55) return 0;
  return Math.sin(Math.PI * (t - 1.95) / 0.6);
}

function stretch(model, t, f) {
  const g = geometry(model).stand;
  const k = stretchAmount(t), b = backLeg(t);
  // Negative rx drops the front of the torso (positive rx lifts it).
  const pitch = -30 * D * k;
  const pivot = [0, g.torso.lo[1] + 0.02, g.torso.lo[2] + 0.03];
  // Keep the rear from sinking: lift so the lowest rear point stays near its rest height.
  const lift = 0.012 * k;
  applyTRS(f, 0, pivot, pitch, 0, 0, 0, lift, 0);
  // Head follows the same rigid motion as the torso, so the floating gap is unchanged.
  applyTRS(f, 2, pivot, pitch, 0, 0, 0, lift, 0);
  // Front paws slide well forward along the ground: about 0.6 torso lengths.
  const travel = 0.118 * k;
  applyTRS(f, 3, g.pawL.c, 0, 0, 0, 0, 0, travel);
  applyTRS(f, 4, g.pawR.c, 0, 0, 0, 0, 0, travel);
  // Tail follows the torso and lifts.
  applyTRS(f, 1, pivot, pitch, 0, 0, 0, lift, 0);
  applyTRS(f, 1, g.tail.c, -28 * D * k, 0, 0, 0, 0.010 * k, 0);
  // Small back-leg extension after returning.
  applyTRS(f, 5, [g.torso.c[0], 0, g.torso.lo[2]], 0, 0, 0, 0, 0.004 * b, -0.030 * b);
  applyTRS(f, 6, [g.torso.c[0], 0, g.torso.lo[2]], 0, 0, 0, 0, 0.004 * b, -0.030 * b);
  state.phase = t < 0.75 ? "lower" : t < 1.35 ? "hold" : t < 2.0 ? "return" : t < 2.55 ? "back legs" : "done";
  state.pitchDeg = pitch / D;
  state.pawTravel = travel;
}

function lickAmount(t) {
  // Three short tongue flicks while the paw is at the mouth.
  let v = 0;
  for (const c of [0.62, 0.98, 1.34]) v = Math.max(v, 1 - Math.abs(t - c) / 0.13);
  return clamp(v);
}

function groom(model, t, f) {
  const g = geometry(model).sit;
  const mir = mirror;
  const pawId = mir > 0 ? 4 : 3;
  const paw = mir > 0 ? g.pawR : g.pawL;
  const head = g.head;
  // Timeline: lift 0-.5, lick .5-1.6, move to ear 1.6-1.9, wipe 1.9-3.1, return 3.1-3.7.
  const lift = sm(t / 0.5);
  const toFace = sm((t - 1.6) / 0.3);
  const back = sm((t - 3.1) / 0.6);
  const lickDip = lickAmount(t);
  // Mouth target: in front of and slightly below the chin, so the tongue can reach the paw.
  const mouth = [mir * 0.010, head.lo[1] - 0.012, head.hi[2] + 0.034];
  // Wipe path: from the ear, down across the cheek, toward the muzzle. Two sweeps.
  const wipePhase = t >= 1.9 && t < 3.1 ? (t - 1.9) / 1.2 : 0;
  const wipeUp = t >= 1.9 && t < 3.1 ? 0.5 - 0.5 * Math.cos(wipePhase * Math.PI * 4) : 1;
  // wipeUp 1 = ear, 0 = cheek/muzzle.
  const ear = [mir * 0.052, 0.294, 0.118];
  const muzzle = [mir * 0.030, 0.216, 0.127];
  const cheek = [lerp(muzzle[0], ear[0], wipeUp), lerp(muzzle[1], ear[1], wipeUp), lerp(muzzle[2], ear[2], wipeUp)];
  const start = [paw.c[0], paw.c[1], paw.c[2]];
  let target = [lerp(start[0], mouth[0], lift), lerp(start[1], mouth[1], lift), lerp(start[2], mouth[2], lift)];
  target = [lerp(target[0], cheek[0], toFace), lerp(target[1], cheek[1], toFace), lerp(target[2], cheek[2], toFace)];
  // Return by moving outward and forward first, so the paw does not pass through the head.
  const away = [mir * 0.105, 0.150, 0.135];
  const r1 = clamp(back / 0.5), r2 = clamp((back - 0.5) / 0.5);
  target = [lerp(target[0], away[0], r1), lerp(target[1], away[1], r1), lerp(target[2], away[2], r1)];
  target = [lerp(target[0], start[0], r2), lerp(target[1], start[1], r2), lerp(target[2], start[2], r2)];
  const dx = target[0] - start[0], dy = target[1] - start[1], dz = target[2] - start[2];
  // Turn the paw so its underside faces the mouth, then the face.
  const rx = -80 * D * lift * (1 - back);
  const rz = mir * (8 * D * lift * (1 - toFace) + 18 * D * toFace) * (1 - back);
  applyTRS(f, pawId, paw.c, rx, 0, rz, dx, dy, dz);

  // Head stays high enough to keep the sit head-to-body gap; it tilts into the wipe.
  const dip = lift * (1 - toFace) * (1 - back);
  const tilt = toFace * (1 - back);
  const hrz = mir * 12 * D * tilt * (0.45 + 0.55 * (1 - wipeUp));
  applyTRS(f, 2, head.c, 0, 0, hrz, mir * 0.004 * tilt, 0.008 * Math.max(dip, tilt), 0);

  const tongue = lickDip > 0.25 && dip > 0.5;
  tongueOn = tongue;
  if (tongue && model.eyes) model.eyes.setBlink(Math.max(model.eyes.getBlink(), 0.55 * lickDip));
  state.lick = lickDip; state.wipe = wipeUp;
  state.phase = t < 0.5 ? "lift" : t < 1.6 ? "lick" : t < 1.9 ? "to ear" : t < 3.1 ? "wipe" : t < 3.7 ? "return" : "done";
}

function apply(model, t, pose, data, frame) {
  t = Math.max(0, Number(t) || 0);
  pose = pose || "stand";
  state.name = current; state.time = t; state.mirror = mirror;
  if (current === "stretch" && pose === "stand") {
    const f = copyFrame(frame, data);
    stretch(model, t, f);
    return f;
  }
  if ((current === "groom" || current === "groombody") && pose === "sit" && window.KITTY_GROOM_GPU && KITTY_GROOM_GPU.apply) {
    return KITTY_GROOM_GPU.apply(model, t, pose, data, frame);
  }
  if (current === "groom" && pose === "sit") {
    const f = copyFrame(frame, data);
    groom(model, t, f);
    return f;
  }
  state.phase = "idle";
  return frame;
}

let manualCycle = -1;
let tongueOn = false;
function bootManual() {
  if (!manualName) return;
  if ((manualName === "groom" || manualName === "groombody") && window.KITTY_GROOM_GPU) return;
  if (manualName === "groom" && window.KITTY_POSES) KITTY_POSES.current = "sit";
  const orig = window.renderKitty;
  window.renderKitty = function (opts) {
    if (manualName === "groom" && window.KITTY_POSES) KITTY_POSES.current = "sit";
    const t = opts.t || 0;
    const cyc = CYCLES[manualName];
    const ci = Math.floor(t / cyc);
    if (ci !== manualCycle) { manualCycle = ci; count++; mirror = manualName === "groom" && ci % 2 ? -1 : 1; }
    return orig(Object.assign({}, opts, { t: t - ci * cyc }));
  };
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bootManual);
else bootManual();

window.KITTY_SG_GPU = {
  enabled: true, manual: manualName, names: NAMES, state,
  get current() { return current; },
  begin, apply,
  // Called by the page after the pose resets the mouth, so the lick tongue survives.
  mouth(model) { if (window.KITTY_GROOM_GPU && (current === "groom" || current === "groombody")) return; if (tongueOn && model.setMouth) model.setMouth("blep", 0); else if (!tongueOn && current === "groom" && model.setMouth && model.getMouth && model.getMouth() === "blep") model.setMouth(null, 0); }
};
})();
