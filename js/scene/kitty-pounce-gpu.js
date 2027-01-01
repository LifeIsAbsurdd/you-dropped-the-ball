// kitty-pounce-gpu.js — kt25 pounce: turn, crouch low onto the floating paws, wiggle, low forward leap, land.
// Called from kitty-extras-gpu.js. Uses existing GPU part matrices only. No uploads.
(function () {
"use strict";
const D = Math.PI / 180;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sm = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, t) => a + (b - a) * t;

// Timeline, seconds.
const T_TURN = 0.30, T_CROUCH = 0.60, T_WIGGLE = 0.50, T_LEAP = 0.45, T_LAND = 0.40;
const C0 = T_TURN, C1 = C0 + T_CROUCH, W1 = C1 + T_WIGGLE, L1 = W1 + T_LEAP, E1 = L1 + T_LAND;

let geo = null;
function geometry(model) {
  if (geo) return geo;
  const P = Object.fromEntries(model.parts.map(p => [p.name, p]));
  function box(name) {
    const p = P[name], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let v = p.start; v < p.start + p.count; v++) for (let k = 0; k < 3; k++) {
      const a = model.data[v * 13 + k]; lo[k] = Math.min(lo[k], a); hi[k] = Math.max(hi[k], a);
    }
    return { lo, hi, c: lo.map((v, k) => (v + hi[k]) / 2) };
  }
  const torso = box("torso"), tail = box("tail");
  geo = {
    torso, tail,
    length: torso.hi[2] - torso.lo[2],
    height: box("ears").hi[1],
    paws: ["frontPawL", "frontPawR", "hindPawL", "hindPawR"].map(n => box(n, model.data)),
    pawTop: Math.max(box("frontPawL").hi[1], box("hindPawL").hi[1]),
    rear: [0, torso.lo[1], torso.lo[2] + 0.02],
    tailRoot: [0, tail.lo[1] + 0.01, tail.hi[2]],
  };
  return geo;
}

// Pose amounts at local time t.
function poseAt(t, g) {
  const crouchEnd = W1;
  let crouch = 0;
  if (t >= C0 && t < C1) crouch = sm((t - C0) / T_CROUCH);
  else if (t >= C1 && t < W1) crouch = 1;
  else if (t >= W1 && t < W1 + 0.10) crouch = 1 - sm((t - W1) / 0.10);
  let wiggle = 0;
  if (t >= C1 && t < W1) {
    const u = (t - C1) / T_WIGGLE;
    wiggle = Math.sin(u * Math.PI * 2 * 2.5) * Math.sin(Math.PI * u) * 0.055;
  }
  let leap = 0, air = 0, land = 0, squash = 0, travel = 0;
  const dist = g.length * 1.0;
  if (t >= W1 && t < L1) {
    leap = (t - W1) / T_LEAP;
    air = Math.sin(Math.PI * leap);
    travel = dist * sm(leap);
  } else if (t >= L1) {
    travel = dist;
    const u = clamp((t - L1) / T_LAND);
    land = u;
    squash = Math.sin(Math.PI * clamp(u / 0.45)) * (u < 0.45 ? 1 : 0);
    if (u >= 0.45) squash = 0;
    // settle: small crouch on landing then recover
    crouch = 0.35 * Math.sin(Math.PI * clamp(u / 0.55)) * (u < 0.55 ? 1 : 0);
    travel = dist;
  }
  let squint = 0;
  if (t >= C0 && t < L1) squint = sm((t - C0) / 0.45);
  else if (t >= L1) squint = 1 - sm((t - L1) / T_LAND);
  return { crouch, wiggle, leap, air, land, squash, travel, squint, dist };
}

const tmp = new Float32Array(16), tmpN = new Float32Array(9);
// Left-multiply rotate X then Y about pivot, then translate, then optional scale about pivot.
function xform(f, id, pivot, rx, ry, tx, ty, tz, sz) {
  const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry);
  const R = [
    cy, 0, sy,
    sy * sx, cx, -cy * sx,
    -sy * cx, sx, cy * cx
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
  if (sz && Math.abs(sz - 1) > 1e-6) {
    // scale along local z after rotation: stretch z basis and offset relative to pivot z
    for (let col = 0; col < 3; col++) M[m + col * 4 + 2] *= sz;
    M[m + 14] = pz + (M[m + 14] - pz) * sz;
  }
}

// Paw tilt in degrees. Positive lowers the toes; negative raises them.
// Hind paws: + pushes the pads backward and down. Front paws: - raises the toes and shows the pads forward.
function pawTilt(t) {
  const out = [0, 0, 0, 0];
  if (t <= W1 || t >= L1 + 0.15) return out;
  const u = t - W1;
  let front, hind;
  if (t < L1) {
    // Hind paws kick back during the first 0.1 s and trail through the air.
    hind = 62 * sm(u / 0.10);
    hind = lerp(hind, 50, sm((u - 0.20) / 0.14));
    // The cat cannot rotate paws into the floor, so both pairs reach the floor flat.
    hind *= 1 - sm((u - 0.36) / 0.075);

    front = -25 * sm(u / 0.10);
    front = lerp(front, -42, sm((u - 0.10) / 0.10));
    // Tip the front toes down just before touchdown.
    front = lerp(front, 0, sm((u - 0.32) / 0.12));
  } else {
    front = 0; hind = 0;
  }
  out[0] = front; out[1] = front; out[2] = hind; out[3] = hind;
  return out;
}

// Drop of the torso center, relative to full crouch, needed to meet the paw tops.
// Interpolate pitch and height together so the torso never passes through a paw.
function applyPose(model, t, f, yaw) {
  const g = geometry(model);
  const p = poseAt(t, g);
  const c = p.crouch;
  // Positive X rotation lowers the front (+z).
  const pitch = 12 * D * c;
  const tc = g.torso.c;
  const drop = 0.0392 * c + 0.006 * p.squash;
  const cr = Math.cos(pitch), sr = Math.sin(pitch);
  function follow(pt) {
    const y = pt[1] - tc[1], z = pt[2] - tc[2];
    return [pt[0], tc[1] + cr * y - sr * z - drop, tc[2] + sr * y + cr * z];
  }
  xform(f, 0, tc, pitch, 0, 0, -drop, 0, 1);

  // Head stays low and in front of the chest; paws remain planted until launch.
  const hc = [0, 0.2345, 0.0754], hf = follow(hc);
  const ht = [0, hf[1] - 0.055 * c, hf[2] + 0.050 * c];
  xform(f, 2, hc, 8 * D * c, 0, 0, ht[1] - hc[1], ht[2] - hc[2], 1);

  const tr = [0, 0.102, -0.120], tf = follow(tr);
  xform(f, 1, tr, -40 * D * c, 0, 0, tf[1] - tr[1], tf[2] - tr[2], 1);
  const tip = c * Math.sin(t * Math.PI * 2 * 3) * 0.035;
  if (Math.abs(tip) > 1e-6) xform(f, 1, tf, 0, tip, 0, 0, 0, 1);

  if (p.wiggle) {
    const wp = follow([0, tc[1], g.torso.hi[2] - 0.02]);
    xform(f, 0, wp, 0, p.wiggle * 1.6, 0, 0, 0, 1);
    xform(f, 1, wp, 0, p.wiggle * 1.6, 0, 0, 0, 1);
  }
  if (p.air > 0 || (p.leap > 0 && p.leap < 1)) {
    const up = g.height * 0.45 * p.air;
    for (const id of [0, 1, 2]) xform(f, id, tc, 0, 0, 0, up, 0, 1);
    // Slight body stretch. The head and tail move only by the body's own extension.
    const k = 1 + 0.08 * p.air, m = 0;
    const centerZ = follow(tc)[2];
    for (let col = 0; col < 3; col++) f.mats[m + col * 4 + 2] *= k;
    f.mats[m + 14] = centerZ + (f.mats[m + 14] - centerZ) * k;
    for (let col = 0; col < 3; col++) f.norms[col * 3 + 2] /= k;
    const ext = (g.torso.hi[2] - tc[2]) * (k - 1);
    xform(f, 2, [0, 0, 0], 0, 0, 0, 0, Math.min(ext, 0.008 * p.air), 1);
    xform(f, 1, [0, 0, 0], 0, 0, 0, 0, -(tc[2] - g.torso.lo[2]) * (k - 1), 1);

    xform(f, 3, [0, 0, 0], 0, 0, 0, up + 0.012 * p.air, 0.045 * p.air, 1);
    xform(f, 4, [0, 0, 0], 0, 0, 0, up + 0.012 * p.air, 0.045 * p.air, 1);
    xform(f, 5, [0, 0, 0], 0, 0, 0, up, -0.040 * p.air, 1);
    xform(f, 6, [0, 0, 0], 0, 0, 0, up, -0.040 * p.air, 1);
  }
  if (t > W1 && t < L1) {
    const tilt = pawTilt(t);
    const up = g.height * 0.45 * p.air;
    for (let j = 0; j < 4; j++) {
      const a = tilt[j];
      if (a === 0) continue;
      const c = g.paws[j].c;
      const pivot = j < 2
        ? [c[0], c[1] + up + 0.012 * p.air, c[2] + 0.045 * p.air]
        : [c[0], c[1] + up, c[2] - 0.040 * p.air];
      xform(f, 3 + j, pivot, a * D, 0, 0, 0, 0, 1);
    }
  }
  return p;
}

window.KITTY_POUNCE_GPU = { applyPose, pawTilt, poseAt, geometry, T_END: E1, C0, C1, W1, L1 };
})();
