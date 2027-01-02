/* ==== kitty-sit-shape.js — static rounded pear shape and animation for the sitting pose ====
 * Reshapes the existing torso once, when the sit pose buffer is built.
 * The resulting buffer is uploaded once and reused by the GPU animation path.
 */
(function () {
"use strict";
const clamp = x => Math.max(0, Math.min(1, x));

function torso(out, part) {
  if (!part) return;
  const py = 0.102, pz = -0.002, L = 0.196, R = 0.098;
  for (let v = part.start; v < part.start + part.count; v++) {
    const o = v * 13;
    const x = out[o], y = out[o + 1] - py, z = out[o + 2] - pz;
    const t = clamp((z + R) / L);
    const s = t * t * (3 - 2 * t);
    const ds = (z > -R && z < R) ? 6 * t * (1 - t) / L : 0;

    // Rounded pear: broad lower haunches, softer narrower chest at the top.
    const SLIM = 0.92; // user 1/1 10:21 PM: a little skinnier, same shape
    const width = (1.64 - 0.30 * s) * SLIM;
    const a = -0.30 * ds * SLIM;
    const depth = 1.35 - 0.22 * s;
    const dd = -0.22 * ds;

    // Move the widest section downward while keeping both ends fixed and rounded.
    const u = Math.max(-1, Math.min(1, z / R));
    const k = 0.30;
    const length = 0.90;
    const X = x * width;
    const Y = y * depth;
    const Z = (z - k * R * (1 - u * u)) * length;
    const jz = (1 + 2 * k * u * (Math.abs(z) < R ? 1 : 0)) * length;

    // Inverse-transpose of the deformation Jacobian, so lighting stays smooth.
    const nx = out[o + 3], ny = out[o + 4], nz = out[o + 5];
    const Nx = nx / width;
    const Ny = ny / depth;
    const Nz = (nz - (x * a) * Nx - (y * dd) * Ny) / jz;
    const n = Math.hypot(Nx, Ny, Nz) || 1;
    out[o] = X;
    out[o + 1] = py + Y;
    out[o + 2] = pz + Z;
    out[o + 3] = Nx / n;
    out[o + 4] = Ny / n;
    out[o + 5] = Nz / n;
  }
}

// Sitting idle floats upward from the ground; the tail stays pinned to the torso.
function idle(frame, st, time, tr) {
  if (!frame) return;
  const idleOn = !!(window.KITTY_IDLE && KITTY_IDLE.enabled);
  const amp = idleOn ? st.bodyH * 0.014 : 0;
  const phase = Math.max(0, Number(time) || 0) * Math.PI * 2 / 2.4;
  const wave = 0.5 - 0.5 * Math.cos(phase);
  const body = amp * wave;
  const head = amp * 1.3 * wave;
  const M = frame.mats;
  M[13] += body - tr.torso.dy;
  M[32 + 13] += head - tr.head.dy;
  for (let k = 0; k < 16; k++) M[16 + k] = M[k];
  for (let k = 0; k < 9; k++) frame.norms[9 + k] = frame.norms[k];
  frame.tailYaw = 0;
  frame.tailPitch = 0;
  if (window.KITTY_IDLE && KITTY_IDLE.current) KITTY_IDLE.current.torsoDy = body;
}

const breathCache = new WeakMap();
function breathInfo(model, data) {
  let info = breathCache.get(data);
  if (info) return info;
  const P = Object.fromEntries(model.parts.map(p => [p.name, p]));
  const T = P.torso, tail = P.tail;
  let minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (let v = T.start; v < T.start + T.count; v++) {
    const y = data[v * 13 + 1], z = data[v * 13 + 2];
    minY = Math.min(minY, y); maxY = Math.max(maxY, y);
    minZ = Math.min(minZ, z); maxZ = Math.max(maxZ, z);
  }
  const root = KITTY_TAIL_FLOAT.basePivot(model, data);
  let best = Infinity, anchor = root;
  for (let v = T.start; v < T.start + T.count; v++) {
    const o = v * 13;
    const d = (data[o] - root[0]) ** 2 + (data[o + 1] - root[1]) ** 2 + (data[o + 2] - root[2]) ** 2;
    if (d < best) { best = d; anchor = [data[o], data[o + 1], data[o + 2]]; }
  }
  info = { minY, H: maxY - minY, cz: (minZ + maxZ) / 2, anchor, frame: KITTY_GPU_PARTS.makeIdentity() };
  breathCache.set(data, info);
  return info;
}

function breathAmount(t) {
  return window.KITTY_BREATH.amount(t);
}

// GPU per-part matrices: expand the torso upward from the floor and carry the
// floating head and tail with it. Combines with the idle and Life frame.
function addBreath(model, t, data, existing) {
  const info = breathInfo(model, data);
  let frame = existing;
  if (!frame) {
    frame = KITTY_GPU_PARTS.setIdentity(info.frame);
    frame.base = data;
  }
  const b = breathAmount(t);
  const sx = 1 + 0.045 * b, sy = 1 + 0.055 * b, sz = 1 + 0.030 * b;
  const M = frame.mats, N = frame.norms;
  const dx = 0;
  const dy = info.minY * (1 - sy);
  const dz = info.cz * (1 - sz);
  M[12] += M[0] * dx + M[4] * dy + M[8] * dz;
  M[13] += M[1] * dx + M[5] * dy + M[9] * dz;
  M[14] += M[2] * dx + M[6] * dy + M[10] * dz;
  for (let r = 0; r < 3; r++) {
    M[r] *= sx; M[4 + r] *= sy; M[8 + r] *= sz;
    N[r] /= sx; N[3 + r] /= sy; N[6 + r] /= sz;
  }
  M[32 + 13] += info.H * 0.055 * b;
  const A = info.anchor;
  M[16 + 12] += A[0] * 0.045 * b;
  M[16 + 13] += (A[1] - info.minY) * 0.055 * b;
  M[16 + 14] += (A[2] - info.cz) * 0.030 * b;
  return frame;
}

const api = { torso, idle, addBreath };
window.KITTY_SIT_SHAPE = api;
if (typeof globalThis !== "undefined") globalThis.KITTY_SIT_SHAPE = api;
})();
