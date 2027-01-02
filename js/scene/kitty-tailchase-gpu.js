/* ==== kitty-tailchase-gpu.js — kt31 tail chase (full redo) ====
 * 1. Detach: tail lifts off its rest spot, floats behind the head, taps the back
 *    of the head twice with visible contact and small head nudges.
 * 2. Reaction: kitten flinches (reusing startle) and whips its head around; tail darts off.
 * 3. Chase: tail flies a low circle (~1.35 body lengths radius) around the start spot;
 *    kitten runs after it using the real walk/run gait (KITTY_WALK_GPU) for 2 laps,
 *    gradually shrinking the gap along the circle.
 * 4. Catch: short pounce crouch and leap (KITTY_POUNCE_GPU), grabs the tail base in
 *    its teeth, closes mouth on it, and holds with a small head shake.
 * 5. Toss and return: head flick releases the tail, which arcs back to its rest spot
 *    with a small settle bounce while the kitten returns to stand at the start spot.
 * GPU part matrices only. Manual: ?anim=tailchase. Auto: begin("tailchase").
 */
(function () {
"use strict";

const q = new URLSearchParams(location.search || "");
const auto = q.get("auto") === "1";
const D = Math.PI / 180;
const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sm = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, t) => a + (b - a) * t;
const mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
function lerpAng(a, b, t) {
  let d = ((b - a + Math.PI) % TAU + TAU) % TAU - Math.PI;
  return a + d * t;
}

// Column-major 4x4 affine helpers (right-handed: Ry(+a) maps +Z to (+sin a, 0, +cos a)).
function mul4(A, B) {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
    let s = 0; for (let k = 0; k < 4; k++) s += A[k * 4 + r] * B[c * 4 + k];
    o[c * 4 + r] = s;
  }
  return o;
}
function rot3(rx, ry, rz) {
  const cx = Math.cos(rx), sx = Math.sin(rx);
  const cy = Math.cos(ry), sy = Math.sin(ry);
  const cz = Math.cos(rz), sz = Math.sin(rz);
  // R = Ry * Rx * Rz (column-major 3x3: col c, row r -> idx c*3+r)
  const r00 = cy * cz + sy * sx * sz, r01 = -cy * sz + sy * sx * cz, r02 = sy * cx;
  const r10 = cx * sz,                r11 = cx * cz,                 r12 = -sx;
  const r20 = -sy * cz + cy * sx * sz, r21 = sy * sz + cy * sx * cz, r22 = cy * cx;
  return [r00, r10, r20, r01, r11, r21, r02, r12, r22];
}
function trs(pivot, rx, ry, rz, t, scale) {
  const R = rot3(rx, ry, rz);
  const S = scale || [1, 1, 1];
  const M = new Float32Array(16); M[15] = 1;
  for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) M[c * 4 + r] = R[c * 3 + r] * S[c];
  const p = pivot || [0, 0, 0];
  for (let r = 0; r < 3; r++) {
    const rp = M[r] * p[0] + M[4 + r] * p[1] + M[8 + r] * p[2];
    M[12 + r] = p[r] - rp + (t ? t[r] : 0);
  }
  return M;
}
function applyMat3(M, p) {
  return [
    M[0] * p[0] + M[4] * p[1] + M[8] * p[2] + M[12],
    M[1] * p[0] + M[5] * p[1] + M[9] * p[2] + M[13],
    M[2] * p[0] + M[6] * p[1] + M[10] * p[2] + M[14]
  ];
}
function setPartId(f, id) {
  const m = id * 16, n = id * 9;
  f.mats.fill(0, m, m + 16); f.mats[m] = f.mats[m + 5] = f.mats[m + 10] = f.mats[m + 15] = 1;
  f.norms.fill(0, n, n + 9); f.norms[n] = f.norms[n + 4] = f.norms[n + 8] = 1;
}
const tmpM = new Float32Array(16);
function leftMul(f, id, A) {
  const M = f.mats, m = id * 16;
  for (let i = 0; i < 16; i++) tmpM[i] = M[m + i];
  const o = mul4(A, tmpM);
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
function blendPartFromIdentity(f, id, w) {
  if (w >= 0.999) return;
  const m = id * 16, n = id * 9;
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
    const idv = c === r ? 1 : 0;
    f.mats[m + c * 4 + r] = lerp(idv, f.mats[m + c * 4 + r], w);
  }
  for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) {
    const idv = c === r ? 1 : 0;
    f.norms[n + c * 3 + r] = lerp(idv, f.norms[n + c * 3 + r], w);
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

let geo = null, geoData = null;
function geometry(model, data) {
  if (geo && geoData === data) return geo;
  const P = Object.fromEntries(model.parts.map(p => [p.name, p]));
  const box = name => {
    const p = P[name], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let v = p.start; v < p.start + p.count; v++) for (let k = 0; k < 3; k++) {
      const a = data[v * 13 + k]; lo[k] = Math.min(lo[k], a); hi[k] = Math.max(hi[k], a);
    }
    return { lo, hi, c: lo.map((v, k) => (v + hi[k]) / 2) };
  };
  const torso = box("torso"), head = box("head"), tail = box("tail");
  const tp = P.tail;
  let tipV = tp.start, baseV = tp.start;
  for (let v = tp.start; v < tp.start + tp.count; v++) {
    if (data[v * 13 + 7] > data[tipV * 13 + 7]) tipV = v;
    if (data[v * 13 + 7] < data[baseV * 13 + 7]) baseV = v;
  }
  const tailBase = [data[baseV * 13], data[baseV * 13 + 1], data[baseV * 13 + 2]];
  const tailTip = [data[tipV * 13], data[tipV * 13 + 1], data[tipV * 13 + 2]];
  const tailRoot = KITTY_GPU_PARTS.tailRootOf(model, data);
  const ears = P.ears ? box("ears") : { lo: [0, 0.27, 0.05], hi: [0, 0.34, 0.08], c: [0, 0.30, 0.06] };
  const earPvL = [-0.045, ears.lo[1] + 0.01, ears.c[2]];
  const earPvR = [0.045, ears.lo[1] + 0.01, ears.c[2]];
  geo = {
    torso, head, tail, ears,
    length: torso.hi[2] - torso.lo[2],
    tailBase, tailTip, tailRoot,
    mouth: [0, 0.199, 0.151],
    headBack: [0, 0.255, head.lo[2] - 0.001],
    earPvL, earPvR
  };
  geoData = data;
  return geo;
}

const manual = !auto && q.get("anim") === "tailchase";
// Timeline (seconds): total 8.95 s, cycle 9.55 s (kt50: boomerang return).
const T = {
  detach1: 0.45,
  tap1End: 0.85,
  tap2End: 1.25,
  react0: 1.45,
  chase0: 2.10,
  chase1: 5.75,
  crouch1: 6.05,
  leap1: 6.50,
  land1: 6.70,
  shake1: 7.20,
  toss1: 7.45,
  end: 8.95
};
const CYCLE = 9.55;
const LAPS = 2.0;
const RADIUS_BL = 1.35; // circle radius in body lengths (1.2 - 1.6)
const THETA0 = -0.35;
const THETA1 = THETA0 + TAU * LAPS;

const state = {
  name: null, phase: "idle", time: 0,
  catX: 0, catZ: 0, catYaw: 0,
  tailX: 0, tailY: 0, tailZ: 0,
  gapBL: 0, radiusBL: RADIUS_BL, lap: 0, mouth: null
};
let current = manual ? "tailchase" : null;
let clock = 0;
let lastHeadMat = null;
function hookMouth(model) {
  if (!model || !model.mouth || model.mouth.__tcHook) return;
  model.mouth.__tcHook = true;
  const origDraw = model.mouth.draw.bind(model.mouth);
  model.mouth.draw = function (ctx, data, mvp) {
    if (current === "tailchase" && state.phase !== "idle" && lastHeadMat && mvp) {
      return origDraw(ctx, data, mul4(mvp, lastHeadMat));
    }
    return origDraw(ctx, data, mvp);
  };
}

function begin(name) {
  if (manual) return;
  current = name === "tailchase" ? "tailchase" : null;
}

// Smooth S-curve progress along the 2-lap chase (zero velocity at both ends).
function chaseProgress(u) {
  u = clamp(u);
  const a = 0.12, b = 0.12;
  const area = 1 - a / 2 - b / 2;
  let s;
  if (u < a) { const v = u / a; s = a * (v * v * v - 0.5 * v * v * v * v); }
  else if (u < 1 - b) s = a / 2 + (u - a);
  else { const v = (1 - u) / b; s = area - b * (v * v * v - 0.5 * v * v * v * v); }
  return s / area;
}

// Gap along the circle in body lengths: shrinks smoothly from 0.95 -> ~0.52 (lap 1) -> 0.15 (lap 2).
const NOSE_BL = 0.82; // nose/mouth offset from torso center in body lengths
function gapInBL(u) {
  const s = chaseProgress(u);
  return lerp(0.90, 0.50, s);   // kt51: min gap 0.50 so the head never runs into the tail
}

// Cat world position on the chase spiral+circle for t in [chase0, chase1].
function chaseCatPos(t, R) {
  const u = clamp((t - T.chase0) / (T.chase1 - T.chase0));
  const s = chaseProgress(u);
  const th = lerp(THETA0, THETA1, s);
  const r = R * sm((t - T.chase0) / 0.55);
  return { x: r * Math.sin(th), z: r * Math.cos(th), th, u, s };
}

function chaseCatYaw(t, R) {
  const dt = 0.01;
  const a = chaseCatPos(Math.max(T.chase0, t - dt), R);
  const b = chaseCatPos(Math.min(T.chase1, t + dt), R);
  const dx = b.x - a.x, dz = b.z - a.z;
  if (Math.hypot(dx, dz) < 1e-6) return Math.PI / 2 - THETA0;
  return Math.atan2(dx, dz);
}

// Cubic Bezier helper for smooth return trot from catch landing back to (0, 0) facing +Z.
function bezier2(p0, p1, p2, p3, u) {
  const v = 1 - u;
  return [
    v*v*v*p0[0] + 3*v*v*u*p1[0] + 3*v*u*u*p2[0] + u*u*u*p3[0],
    v*v*v*p0[1] + 3*v*v*u*p1[1] + 3*v*u*u*p2[1] + u*u*u*p3[1]
  ];
}

function placeTail(f, g, worldBase, rx, ry, rz) {
  setPartId(f, 1);
  const tb = g.tailBase;
  const M = trs(tb, rx, ry, rz, [worldBase[0] - tb[0], worldBase[1] - tb[1], worldBase[2] - tb[2]]);
  leftMul(f, 1, M);
}

function tipOffset(g, rx, ry, rz) {
  const R = rot3(rx, ry, rz);
  const v = [g.tailTip[0] - g.tailBase[0], g.tailTip[1] - g.tailBase[1], g.tailTip[2] - g.tailBase[2]];
  return [
    R[0] * v[0] + R[3] * v[1] + R[6] * v[2],
    R[1] * v[0] + R[4] * v[1] + R[7] * v[2],
    R[2] * v[0] + R[5] * v[1] + R[8] * v[2]
  ];
}

function applyMouth(model, name) {
  if (!model || !model.setMouth) return;
  if (name) {
    model.setMouth(name, 0);
    state.mouth = name;
  } else if (state.mouth) {
    model.setMouth(null, 0);
    state.mouth = null;
  }
}

function pose(model, t, data, baseFrame, g) {
  const L = g.length;
  const R = RADIUS_BL * L;

  // Catch start/end world coordinates (deterministic from chase end).
  const cEnd = chaseCatPos(T.chase1, R);
  const catchYaw = Math.PI / 2 - THETA1; // exact tangent at THETA1
  const leapScale = 0.65;
  const leapDist = L * leapScale;
  const catchLand = [cEnd.x + Math.sin(catchYaw) * leapDist, cEnd.z + Math.cos(catchYaw) * leapDist];

  // Start from either walk gait, pounce pose, or identity.
  let f = copyFrame(baseFrame, data);
  for (let id = 0; id < 8; id++) setPartId(f, id);
  f.tailYaw = 0; f.tailPitch = 0; f.tailYawDiv = 0.3;
  f.ear = null; f.eyeScale = [1, 1, 0];

  let phase = "detach";
  let catX = 0, catZ = 0, catYaw = 0;
  let headNudgeZ = 0, headNudgePitch = 0;
  let headExtraYaw = 0, headExtraPitch = 0, headExtraRoll = 0;
  let mouth = null;
  let walkW = 0, walkTime = 0;

  // ---- Determine kitten local gait/pose and world (catX, catZ, catYaw) ----
  if (t < T.react0) {
    phase = t < T.detach1 ? "detach" : t < T.tap1End ? "tap 1" : t < T.tap2End ? "tap 2" : "pullback";
    // Head nudges slightly lagging each tap peak (0.65 and 1.05).
    const n1 = t >= 0.60 && t < 0.90 ? Math.sin(Math.PI * (t - 0.60) / 0.30) : 0;
    const n2 = t >= 1.00 && t < 1.32 ? Math.sin(Math.PI * (t - 1.00) / 0.32) : 0;
    headNudgeZ = 0.013 * n1 + 0.016 * n2;
    headNudgePitch = (9 * n1 + 11 * n2) * D;
  } else if (t < T.chase0) {
    phase = "reaction";
    // Startle flinch (reusing KITTY_REACT_GPU shocked motion + ears + wide eyes).
    const rt = t - T.react0;
    const e = sm(rt / 0.12) * (1 - sm((rt - 0.32) / 0.30));
    const sy = 1 + 0.06 * e;
    const sxz = 1 / Math.sqrt(sy);
    const bodyPitch = -9 * D * e;
    const td = [0, 0.012 * e, -0.024 * e];
    leftMul(f, 0, trs(g.torso.c, bodyPitch, 0, 0, td, [sxz, sy, sxz]));
    // Whip head around toward the darting tail, then lead into the chase heading.
    const whip = sm(rt / 0.18) * (1 - sm((rt - 0.34) / 0.30));
    const turnIn = sm((t - 1.78) / (T.chase0 - 1.78));
    const startYaw = chaseCatYaw(T.chase0 + 0.02, R);
    catYaw = lerpAng(0, startYaw, turnIn);
    headExtraYaw = 115 * D * whip;
    headExtraPitch = -11 * D * e;
    leftMul(f, 2, trs(g.head.c, 0, 0, 0, [0, 0.014 * e, -0.012 * e]));
    f.ear = e > 0.01 ? { mode: 3, L: e, R: e, pvL: g.earPvL, pvR: g.earPvR, splitX: 0 } : null;
    f.eyeScale = [1 + 0.22 * e, 1 + 0.22 * e, 0.0015 * e];
    if (rt > 0.05 && rt < 0.36) mouth = "mew";
  } else if (t < T.chase1) {
    phase = "chase";
    const cp = chaseCatPos(t, R);
    catX = cp.x; catZ = cp.z;
    // Blend heading smoothly from initial tangent at chase0 to exact path tangent.
    const rawYaw = chaseCatYaw(t, R);
    const startYaw = chaseCatYaw(T.chase0 + 0.02, R);
    catYaw = lerpAng(startYaw, rawYaw, sm((t - T.chase0) / 0.18));
    // Real walk/run gait via KITTY_WALK_GPU.
    walkW = sm((t - T.chase0) / 0.22) * (1 - sm((t - (T.chase1 - 0.22)) / 0.22));
    walkTime = (t - T.chase0) * 3.6;
    // Slight forward lean of head toward the tail while running.
    headExtraYaw = -12 * D * walkW;
  } else if (t < T.land1) {
    // Reuse KITTY_POUNCE_GPU for crouch -> leap -> land!
    let pounceT;
    if (t < T.crouch1) {
      phase = "pounce crouch";
      pounceT = lerp(0.30, 0.90, (t - T.chase1) / (T.crouch1 - T.chase1));
    } else if (t < T.leap1) {
      phase = "pounce leap";
      pounceT = lerp(1.40, 1.85, (t - T.crouch1) / (T.leap1 - T.crouch1));
      mouth = "o_tongue";
    } else {
      phase = "catch";
      pounceT = lerp(1.85, 2.25, (t - T.leap1) / (T.land1 - T.leap1));
      mouth = "flat";
    }
    if (window.KITTY_POUNCE_GPU) {
      const pg = KITTY_POUNCE_GPU.geometry(model);
      const pp = KITTY_POUNCE_GPU.poseAt(pounceT, pg);
      KITTY_POUNCE_GPU.applyPose(model, pounceT, f, 0);
      catX = cEnd.x + Math.sin(catchYaw) * pp.travel * leapScale;
      catZ = cEnd.z + Math.cos(catchYaw) * pp.travel * leapScale;
      catYaw = catchYaw;
      if (model.squint) model.squint.setSquint(pp.squint);
    } else {
      const u = clamp((t - T.crouch1) / (T.leap1 - T.crouch1));
      catX = cEnd.x + Math.sin(catchYaw) * leapDist * sm(u);
      catZ = cEnd.z + Math.cos(catchYaw) * leapDist * sm(u);
      catYaw = catchYaw;
    }
  } else if (t < T.toss1) {
    catX = catchLand[0]; catZ = catchLand[1]; catYaw = catchYaw;
    if (t < T.shake1) {
      phase = "grab & shake";
      const u = (t - T.land1) / (T.shake1 - T.land1);
      const env = Math.sin(Math.PI * u);
      headExtraYaw = 18 * D * Math.sin(TAU * 2.5 * u) * env;
      headExtraRoll = 10 * D * Math.sin(TAU * 2.5 * u + 0.5) * env;
      mouth = "flat";
    } else {
      phase = "toss";
      const u = (t - T.shake1) / (T.toss1 - T.shake1);
      // kt52: last shake becomes a side whip: small wind-up, then a hard whip; the tail lets go mid-whip.
      headExtraYaw = (u < 0.2 ? -18 * sm(u / 0.2) : lerp(-18, 48, sm((u - 0.2) / 0.6))) * D;
      headExtraPitch = -6 * D * Math.sin(Math.PI * u);
      mouth = u > 0.55 ? "mew" : "flat";
    }
  } else {
    phase = t < T.end ? "return" : "done";
    headExtraYaw = 48 * D * (1 - sm((t - T.toss1) / 0.40));   // kt52: ease out of the whip
    const u = clamp((t - T.toss1) / (8.15 - T.toss1));
    const su = sm(u);
    const p0 = catchLand;
    const p1 = [p0[0] + Math.sin(catchYaw) * 0.08, p0[1] + Math.cos(catchYaw) * 0.08];
    const p2 = [0, -0.10];
    const p3 = [0, 0];
    const pos = bezier2(p0, p1, p2, p3, su);
    catX = pos[0]; catZ = pos[1];
    // Smoothly turn along the return curve and arrive facing +Z (yaw = 0).
    const posB = bezier2(p0, p1, p2, p3, Math.min(1, su + 0.02));
    const posA = bezier2(p0, p1, p2, p3, Math.max(0, su - 0.02));
    const travelYaw = Math.atan2(posB[0] - posA[0], posB[1] - posA[1]);
    if (u < 0.20) catYaw = lerpAng(catchYaw, travelYaw, sm(u / 0.20));
    else if (u < 0.72) catYaw = travelYaw;
    else catYaw = lerpAng(travelYaw, 0, sm((u - 0.72) / 0.28));
    walkW = sm(u / 0.16) * (1 - sm((u - 0.76) / 0.24));
    walkTime = (t - T.chase0) * 2.8;
  }

  // Apply real walk gait when walkW > 0.
  if (walkW > 0.001 && window.KITTY_WALK_GPU) {
    const wf = KITTY_WALK_GPU.applyGpu(model, walkTime, "stand", data);
    if (wf) {
      f = copyFrame(wf, data);
      for (const id of [0, 2, 3, 4, 5, 6, 7]) blendPartFromIdentity(f, id, walkW);
      f.tailYaw = 0; f.tailPitch = 0;
    }
  }

  // Apply head nudges / whip / shake / toss flick in kitten-local space.
  if (Math.abs(headNudgeZ) + Math.abs(headNudgePitch) + Math.abs(headExtraYaw) + Math.abs(headExtraPitch) + Math.abs(headExtraRoll) > 1e-6) {
    leftMul(f, 2, trs(g.head.c, headNudgePitch + headExtraPitch, headExtraYaw, headExtraRoll, [0, 0, headNudgeZ]));
  }

  // Transform kitten body/head/paws/shadows into world space (catX, 0, catZ, catYaw).
  const Wcat = trs([0, 0, 0], 0, catYaw, 0, [catX, 0, catZ]);
  for (const id of [0, 2, 3, 4, 5, 6, 7]) leftMul(f, id, Wcat);

  // ---- Independent tail trajectory across all 5 stages ----
  const restBase = g.tailBase;
  const tapRx = 78 * D, tapRy = -14 * D, tapRz = 0;
  const tapTipOff = tipOffset(g, tapRx, tapRy, tapRz);
  const hoverTip = [0, 0.256, g.head.lo[2] - 0.036];
  const touchTip = [0, 0.256, g.head.lo[2] - 0.010];   // kt51: tap stops at the fur, not inside
  const hoverBase = [hoverTip[0] - tapTipOff[0], hoverTip[1] - tapTipOff[1], hoverTip[2] - tapTipOff[2]];
  const touchBase = [touchTip[0] - tapTipOff[0], touchTip[1] - tapTipOff[1], touchTip[2] - tapTipOff[2]];
  const pullBase = [hoverBase[0] + 0.02, hoverBase[1] + 0.01, hoverBase[2] - 0.045];

  // Helper for flying tail pose on the chase circle at angle th and time t.
  function circleTailPose(th, time) {
    const bob = 0.022 * Math.sin(TAU * 2.1 * time);
    const tx = R * Math.sin(th), tz = R * Math.cos(th);
    const ty = 0.135 + bob;
    const tangentYaw = Math.PI / 2 - th;
    // Horizontal flight attitude pointing along tangent, gently bobbing.
    return { pos: [tx, ty, tz], rx: 72 * D + 8 * D * Math.cos(TAU * 2.1 * time), ry: tangentYaw, rz: 0 };
  }

  // Compute world mouth point from the kitten's posed head matrix (part 2).
  const HM = f.mats.subarray(2 * 16, 2 * 16 + 16);
  const mouthWorld = applyMat3(HM, [g.mouth[0], g.mouth[1], g.mouth[2] + 0.005]);
  // Head world yaw + roll for tail held in teeth.
  const headFwd = [HM[8], HM[9], HM[10]];
  const headWorldYaw = Math.atan2(headFwd[0], headFwd[2]);
  const grabRx = 140 * D, grabRy = headWorldYaw + 0 * D   /* kt51: held out the side and drooping, clear of the head */, grabRz = -18 * D + headExtraRoll;

  let tailPos = restBase.slice(), trx = 0, try_ = 0, trz = 0, tailWag = 0;
  let gapBL = 0, lap = 0;

  if (t < T.detach1) {
    const u = sm(t / T.detach1);
    const arcY = 0.045 * Math.sin(Math.PI * u);
    tailPos = [lerp(restBase[0], hoverBase[0], u), lerp(restBase[1], hoverBase[1], u) + arcY, lerp(restBase[2], hoverBase[2], u)];
    trx = lerp(0, tapRx, u); try_ = lerp(0, tapRy, u);
  } else if (t < T.tap1End) {
    const k = Math.sin(Math.PI * (t - T.detach1) / (T.tap1End - T.detach1));
    tailPos = mix3(hoverBase, touchBase, k);
    trx = tapRx + 5 * D * k; try_ = tapRy;
  } else if (t < T.tap2End) {
    const k = Math.sin(Math.PI * (t - T.tap1End) / (T.tap2End - T.tap1End));
    tailPos = mix3(hoverBase, touchBase, k);
    trx = tapRx + 6 * D * k; try_ = tapRy;
  } else if (t < T.react0) {
    const u = sm((t - T.tap2End) / (T.react0 - T.tap2End));
    tailPos = mix3(hoverBase, pullBase, u);
    trx = tapRx; try_ = tapRy;
  } else if (t < T.chase0) {
    // Tail darts off from behind the head onto the chase circle ahead of the kitten!
    const u = sm((t - T.react0) / (T.chase0 - T.react0));
    const th0 = THETA0 + ((NOSE_BL + gapInBL(0)) * L) / R;
    const dst = circleTailPose(th0, T.chase0);
    // Curve out to the right (+X) so it never crosses through the kitten's head.
    const mid = [0.22, 0.22, -0.02];
    const v = 1 - u;
    tailPos = [0, 1, 2].map(k => v * v * pullBase[k] + 2 * v * u * mid[k] + u * u * dst.pos[k]);
    trx = lerp(tapRx, dst.rx, u);
    try_ = lerpAng(tapRy, dst.ry, u);
    tailWag = 22 * D * Math.sin(TAU * 4 * t) * u;
  } else if (t < T.chase1) {
    const cp = chaseCatPos(t, R);
    gapBL = gapInBL(cp.u);
    lap = cp.s * LAPS;
    const thTail = cp.th + ((NOSE_BL + gapBL) * L) / R;
    const tp = circleTailPose(thTail, t);
    tailPos = tp.pos; trx = tp.rx; try_ = tp.ry; trz = tp.rz;
    tailWag = 28 * D * Math.sin(TAU * 3.6 * t);
  } else if (t < T.leap1) {
    // Tail hovers teasingly right at the pounce landing mouth position, then closes into the mouth on leap!
    const u = clamp((t - T.chase1) / (T.leap1 - T.chase1));
    const thTailEnd = THETA1 + ((NOSE_BL + gapInBL(1)) * L) / R;
    const startP = circleTailPose(thTailEnd, T.chase1);
    const hoverCatch = [
      catchLand[0] + Math.sin(catchYaw) * 0.155,
      0.195 + 0.012 * Math.sin(TAU * 3 * t),
      catchLand[1] + Math.cos(catchYaw) * 0.155
    ];
    if (t < T.crouch1) {
      const k = sm((t - T.chase1) / (T.crouch1 - T.chase1));
      tailPos = mix3(startP.pos, hoverCatch, k);
      trx = lerp(startP.rx, grabRx, k * 0.6);
      try_ = lerpAng(startP.ry, grabRy, k * 0.6);
      tailWag = 24 * D * Math.sin(TAU * 4 * t);
    } else {
      const k = sm((t - T.crouch1) / (T.leap1 - T.crouch1));
      tailPos = mix3(hoverCatch, mouthWorld, k);
      trx = lerp(lerp(startP.rx, grabRx, 0.6), grabRx, k);
      try_ = lerpAng(lerpAng(startP.ry, grabRy, 0.6), grabRy, k);
      trz = lerp(0, grabRz, k);
      tailWag = 18 * D * Math.sin(TAU * 4 * t) * (1 - k);
    }
    gapBL = Math.hypot(tailPos[0] - catX, tailPos[2] - catZ) / L;
    lap = LAPS;
  } else if (t < T.toss1 - 0.08) {
    // Held in teeth during landing, head shake, and start of toss flick!
    tailPos = mouthWorld;
    trx = grabRx; try_ = grabRy; trz = grabRz;
    tailWag = 16 * D * Math.sin(TAU * 5 * t);
    lap = LAPS;
  } else {
    // kt50: released at head flick, flung out front-right spinning flat like a boomerang,
    // swings wide around the kitten and comes back in from behind to its rest spot.
    const tRel = T.toss1 - 0.08;
    const tLand = 8.75;
    if (t < tLand) {
      const u = clamp((t - tRel) / (tLand - tRel));
      const su = sm(u);
      const fw = [Math.sin(catchYaw), Math.cos(catchYaw)], rt = [Math.cos(catchYaw), -Math.sin(catchYaw)];
      const at = (a, b) => [catchLand[0] + fw[0] * a + rt[0] * b, catchLand[1] + fw[1] * a + rt[1] * b];
      // kt52: thrown off the whip. Already spinning (fast at first), it spins around its middle
      // like a boomerang, flies out to the whip side, swings behind and lands at its rest spot.
      const flat = sm(u / 0.10), home = sm((u - 0.80) / 0.20);
      const sp = clamp(u / 0.80), spin = 1 - (1 - sp) * (1 - sp);
      trx = lerp(lerp(grabRx, 90 * D, flat), 0, home);
      try_ = lerpAng(grabRy + TAU * 3 * spin, 0, home);
      trz = lerp(lerp(grabRz, 0, flat), 0, home);
      const half0 = tipOffset(g, grabRx, grabRy, grabRz), halfR = tipOffset(g, 0, 0, 0);
      const C0 = [mouthWorld[0] + 0.5 * half0[0], mouthWorld[1] + 0.5 * half0[1], mouthWorld[2] + 0.5 * half0[2]];
      const C3 = [restBase[0] + 0.5 * halfR[0], restBase[1] + 0.5 * halfR[1], restBase[2] + 0.5 * halfR[2]];
      const P0 = [C0[0], C0[2]], P1 = at(0.30, 0.60), P2 = at(-0.35, 0.50), P3 = [C3[0], C3[2]];
      const v = 1 - su;
      const bz = k => v * v * v * P0[k] + 3 * v * v * su * P1[k] + 3 * v * su * su * P2[k] + su * su * su * P3[k];
      const cen = [bz(0), lerp(C0[1], C3[1], su) + 0.10 * Math.sin(Math.PI * u), bz(1)];
      const off = tipOffset(g, trx, try_, trz);
      tailPos = [cen[0] - 0.5 * off[0], cen[1] - 0.5 * off[1], cen[2] - 0.5 * off[2]];
      tailWag = 0;
    } else {
      const u = clamp((t - tLand) / (T.end - tLand));
      const bounce = 0.016 * Math.sin(Math.PI * 2 * u) * (1 - u);
      tailPos = [restBase[0], restBase[1] + Math.max(0, bounce), restBase[2]];
      trx = 0; try_ = 0; trz = 0;
      tailWag = 8 * D * Math.sin(TAU * 2 * u) * (1 - u);
    }
    lap = LAPS;
  }

  placeTail(f, g, tailPos, trx, try_, trz);
  f.tailRoot[0] = g.tailRoot[0]; f.tailRoot[1] = g.tailRoot[1]; f.tailRoot[2] = g.tailRoot[2];
  f.tailYaw = tailWag; f.tailPitch = 0; f.tailYawDiv = 0.35;

  lastHeadMat = new Float32Array(HM);
  hookMouth(model);
  applyMouth(model, mouth);
  if (t >= T.land1 && model.squint) model.squint.setSquint(0);
  // kt33: almond squint blends in at the chase start, holds through the pounce and grab,
  // and eases open across the toss.
  if (model.squint) {
    let sq = 0;
    if (t >= T.chase0 && t < T.shake1) sq = t < T.chase0 + 0.45 ? sm((t - T.chase0) / 0.45) : 1;
    else if (t >= T.shake1 && t < T.toss1) sq = 1 - sm((t - T.shake1) / (T.toss1 - T.shake1));
    model.squint.setSquint(sq);
  }

  Object.assign(state, {
    phase, catX, catZ, catYaw,
    tailX: tailPos[0], tailY: tailPos[1], tailZ: tailPos[2],
    gapBL, lap
  });
  return f;
}

function apply(model, t, poseName, data, frame) {
  t = Math.max(0, Number(t) || 0);
  state.name = current; state.time = t;
  if (current !== "tailchase" || poseName !== "stand") {
    if (state.phase !== "idle") applyMouth(model, null);
    state.phase = "idle";
    return frame;
  }
  const g = geometry(model, data);
  return pose(model, Math.min(t, T.end), data, frame, g);
}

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

window.KITTY_TAILCHASE_GPU = { enabled: true, manual, state, begin, apply, T, END: T.end, CYCLE };
})();
