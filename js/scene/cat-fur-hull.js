/* ==== cat-fur-hull.js (Pass 2): Seamless fur hull + telescoping tucked legs ====
 * 1) Shapes the torso's lower-outer haunches AND shoulders into a deeper, softer continuous
 *    fur skirt on the sides (while keeping the center chest profile sleek) so visible free
 *    legs only emerge below the fur line (~elbow in front, ~knee/hock in back), with
 *    0 extra triangles, 0 extra draw calls, 0 alpha overdraw.
 * 2) Telescoping legs in tucked poses (sit, loaf, curl): scales tucked upper/mid leg
 *    bones in the GPU bone matrices (~44-68%) so thighs and upper arms vanish cleanly
 *    inside the fur while counter-scaling visible paws back to normal size.
 *    CAT_MOTION_V2's per-channel springs (omega=16) smoothly blend sx/sy/sz over ~0.25-0.35s.
 */
(function () {
"use strict";

const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

function applyTorsoKeys(keys) {
  const FUR_TORSO = {
    "-0.165": { y: 0.185, ru: 0.058, rvU: 0.052, rvD: 0.056 },
    "-0.138": { y: 0.185, ru: 0.069, rvU: 0.057, rvD: 0.065 },
    "-0.102": { y: 0.184, ru: 0.074, rvU: 0.059, rvD: 0.070 },
    "-0.052": { y: 0.182, ru: 0.067, rvU: 0.062, rvD: 0.063 },
    "0.002":  { y: 0.180, ru: 0.067, rvU: 0.065, rvD: 0.062 },
    "0.052":  { y: 0.178, ru: 0.072, rvU: 0.072, rvD: 0.067 },
    "0.092":  { y: 0.180, ru: 0.074, rvU: 0.074, rvD: 0.066 },
    "0.125":  { y: 0.185, ru: 0.058, rvU: 0.064, rvD: 0.052 },
  };
  for (const k of keys) {
    const n = FUR_TORSO[k.t.toFixed(3)];
    if (n) { k.y = n.y; k.ru = n.ru; k.rvU = n.rvU; k.rvD = n.rvD; }
  }
  return keys;
}

// Lower & puffier continuous fur skirt over BOTH haunches (back) and shoulders (front).
// Side-focused mask (|ca| > 0.24) drapes smoothly over upper legs without making a chest shelf in sit.
function shapeStation(zBase, ang, ca, sa, baseU, baseV) {
  const haunchZ = Math.exp(-Math.pow((zBase + 0.100) / 0.054, 2));
  const shZ     = Math.exp(-Math.pow((zBase - 0.086) / 0.044, 2));
  const lower   = smooth((0.20 - sa) / 0.72);
  const side    = Math.pow(Math.abs(ca), 1.35);
  const skirt   = lower * side;
  // Side-drape pocket strictly over the left/right leg exits (zero center-chest protrusion!)
  const legPocket = smooth((-sa - 0.12) / 0.62) * smooth((Math.abs(ca) - 0.22) / 0.45);

  const u = baseU + (0.28 * haunchZ + 0.26 * shZ) * skirt;
  const v = baseV + (0.44 * haunchZ + 0.34 * shZ) * legPocket;
  return { u, v };
}

function blendWeight(ws, jointIdx, amount) {
  const out = [];
  let found = false;
  for (const [j, w] of ws) {
    if (j === jointIdx) { out.push([j, w * (1 - amount) + amount]); found = true; }
    else out.push([j, w * (1 - amount)]);
  }
  if (!found) out.push([jointIdx, amount]);
  let sum = 0;
  for (const e of out) sum += e[1];
  for (const e of out) e[1] /= (sum || 1);
  out.sort((a, b) => b[1] - a[1]);
  return out.slice(0, 4);
}

function blendTorsoLegWeights(B, torsoV1, skel, S, bl, torsoY) {
  const J = skel && skel.J;
  if (!J) return;
  const hipL = J.hipL, hipR = J.hipR, shL = J.shL, shR = J.shR;
  if (hipL == null || shL == null) return;

  for (let vi = 0; vi < torsoV1; vi++) {
    const ws = B.w[vi];
    if (!ws || !ws.length) continue;
    const px = B.p[vi * 3] / S;
    const py = (B.p[vi * 3 + 1] / S) - torsoY;
    const pz = B.p[vi * 3 + 2] / (S * bl);
    const ax = Math.abs(px);
    if (ax < 0.026 || py > 0.168) continue;

    const sideMask = smooth((ax - 0.026) / 0.036);
    const lowMask  = smooth((0.168 - py) / 0.065);
    const haunchW  = 0.12 * sideMask * lowMask * Math.exp(-Math.pow((pz + 0.100) / 0.054, 2));
    const shW      = 0.10 * sideMask * lowMask * Math.exp(-Math.pow((pz - 0.086) / 0.044, 2));

    if (haunchW > shW && haunchW > 0.015) {
      B.w[vi] = blendWeight(ws, px < 0 ? hipL : hipR, haunchW);
    } else if (shW > 0.015) {
      B.w[vi] = blendWeight(ws, px < 0 ? shL : shR, shW);
    }
  }
}

// Sit: back thighs telescoped cleanly inside haunch fur (paws normal size);
// front legs straight down from the chest fur, only forearms & paws visible.
function tuckSit(T) {
  for (const s of ["L", "R"]) {
    const sgn = s === "L" ? -1 : 1;
    T["hip" + s].rx = -0.10;
    T["hip" + s].rz = -sgn * 0.22;
    T["hip" + s].sx = 0.68; T["hip" + s].sy = 0.56; T["hip" + s].sz = 0.68;
    T["kn" + s].rx  =  2.02;
    T["kn" + s].sx  = 0.78; T["kn" + s].sy = 0.68; T["kn" + s].sz = 0.78;
    T["hk" + s].rx  = -1.66;
    T["hk" + s].sx  = 1.25; T["hk" + s].sy = 1.35; T["hk" + s].sz = 1.25;
    T["hp" + s].rx  =  0.52;
    T["hp" + s].sx  = 1.40; T["hp" + s].sy = 1.40; T["hp" + s].sz = 1.40;

    T["sh" + s].sx = 0.84; T["sh" + s].sz = 0.84;
    T["sh" + s].sy = 1.30; T["el" + s].sy = 1.16;
    T["el" + s].sx = 1.14; T["el" + s].sz = 1.14;
    T["fp" + s].sx = 1.04; T["fp" + s].sy = 0.88; T["fp" + s].sz = 1.04;
  }
}

// Sleep (loaf & curl): telescope tucked limbs (~44-68%) into the fur hull so back legs
// vanish completely (zero flank knee ridge) and front upper arms hide under the chest.
function tuckSleep(T, variant) {
  if (variant === "curl") {
    T.rootY = -0.098;
    for (const s of ["L", "R"]) {
      const sgn = s === "L" ? -1 : 1;
      T["hip" + s].rx = -1.24;
      T["hip" + s].rz = -sgn * 0.28;
      T["hip" + s].sx = 0.44; T["hip" + s].sy = 0.44; T["hip" + s].sz = 0.44;
      T["kn" + s].rx  =  2.46;
      T["kn" + s].sx  = 0.54; T["kn" + s].sy = 0.54; T["kn" + s].sz = 0.54;
      T["hk" + s].rx  = -1.16;
      T["hp" + s].rx  =  0.04;
    }
    // Front paws neatly resting under the chin, upper arms telescoped into chest fur
    T.shL.rx = 1.14; T.shL.rz = -0.22; T.shL.sx = 0.72; T.shL.sy = 0.64; T.shL.sz = 0.72;
    T.elL.rx = -2.06; T.elL.sy = 0.80; T.fwL.rx = 0.86;
    T.fpL.rx = 0.10; T.fpL.sx = 1.38; T.fpL.sy = 1.45; T.fpL.sz = 1.38;

    T.shR.rx = 1.22; T.shR.rz = -0.14; T.shR.sx = 0.72; T.shR.sy = 0.64; T.shR.sz = 0.72;
    T.elR.rx = -2.02; T.elR.sy = 0.80; T.fwR.rx = 0.82;
    T.fpR.rx = 0.10; T.fpR.sx = 1.38; T.fpR.sy = 1.45; T.fpR.sz = 1.38;
  } else {
    // Loaf: shorter, rounder, plump loaf silhouette resting smoothly on the ground
    T.rootY = -0.094;
    T.pelvis.tz =  0.014; T.pelvis.rx = -0.04; T.pelvis.sx = 1.08; T.pelvis.sy = 1.05; T.pelvis.sz = 0.88;
    T.spine.rx  =  0.06;  T.spine.sx  = 1.10;  T.spine.sy  = 1.07; T.spine.sz  = 0.86;
    T.chest.tz  = -0.014; T.chest.rx  =  0.04; T.chest.sx  = 1.06; T.chest.sy  = 1.04; T.chest.sz  = 0.90;
    T.neck.tz   = -0.008; T.neck.rx   =  0.20; T.head.rx   = 0.14;

    // Back legs 100% hidden inside loaf fur hull
    for (const s of ["L", "R"]) {
      const sgn = s === "L" ? -1 : 1;
      T["hip" + s].rx = -1.24;
      T["hip" + s].rz = -sgn * 0.30;
      T["hip" + s].sx = 0.44; T["hip" + s].sy = 0.44; T["hip" + s].sz = 0.44;
      T["kn" + s].rx  =  2.46;
      T["kn" + s].sx  = 0.54; T["kn" + s].sy = 0.54; T["kn" + s].sz = 0.54;
      T["hk" + s].rx  = -1.16;
      T["hp" + s].rx  =  0.04;
    }
    // Front legs tucked fully under chest bib, neat white paw tips just peeking out
    for (const s of ["L", "R"]) {
      const sgn = s === "L" ? -1 : 1;
      T["sh" + s].rx = 1.20;
      T["sh" + s].rz = -sgn * 0.24;
      T["sh" + s].sx = 0.68; T["sh" + s].sy = 0.60; T["sh" + s].sz = 0.68;
      T["el" + s].rx = -2.18;
      T["el" + s].sy = 0.72;
      T["fw" + s].rx = 0.94;
      T["fp" + s].rx = 0.08;
      T["fp" + s].sx = 1.42; T["fp" + s].sy = 1.52; T["fp" + s].sz = 1.42;
    }
  }
}

const api = { applyTorsoKeys, shapeStation, blendTorsoLegWeights, tuckSit, tuckSleep };
if (typeof window !== "undefined") window.CAT_FUR_HULL = api;
if (typeof globalThis !== "undefined") globalThis.CAT_FUR_HULL = api;
})();
