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

// cp105: slim the torso and its fur skirts only in tucked poses, using the animated bones.
// The neck (and head) and the base of the tail undo this scale to keep their normal size.
const TUCK_W = 0.82, TUCK_H = 0.82;
function slimTorso(T) {
  T.pelvis.sx *= TUCK_W; T.pelvis.sy *= TUCK_H;
  T.neck.sx /= TUCK_W; T.neck.sy /= TUCK_H;
  T.tail0.sx /= TUCK_W; T.tail0.sy /= TUCK_H;
}

// Restore head, tail and paw proportions after the non-uniform torso scaling.
const TUCK_RESTORE = {
  sit:  { neck: [1, 0.923, 1.062], tail0: [1, 0.835, 1.197], hp: [1.062, 0.905, 1] },
  loaf: { neck: [0.787, 0.869, 1.433], tail0: [0.923, 0.923, 1.15], fp: [0.835, 0.905, 1.271] },
  curl: { neck: [0.698, 1, 1.433], tail0: [0.819, 1, 1.221], fp: [0.905, 1.062, 0.961], hp: [1.062, 1.062, 0.869] }
};
function restoreTucked(T, pose) {
  for (const [n, v] of Object.entries(TUCK_RESTORE[pose])) {
    for (const name of (n === "fp" || n === "hp" ? [n + "L", n + "R"] : [n])) {
      T[name].sx *= v[0]; T[name].sy *= v[1]; T[name].sz *= v[2];
    }
  }
}

// cp106: move full-size paws up into the lower body and pull the lower legs inside it.
const PAW_TUCK = {
  sit: { hkL: [0.0268, 0.0212, -0.0253], hkR: [-0.0268, 0.0212, -0.0253], hpL: [-0.0645, -0.0853, 0.0341], hpR: [0.0645, -0.0853, 0.0341] },
  loaf: { hpL: [0.0055, 0.0114, 0.001], hpR: [-0.0055, 0.0114, 0.001], fwL: [-0.0002, 0.0064, 0.0046], fwR: [0.0002, 0.0064, 0.0046] },
  curl: { hpL: [0.0069, 0.0159, 0.0025], hpR: [-0.0044, 0.0169, 0.0002], fpL: [0.0005, -0.0124, -0.0005], fpR: [-0.0012, -0.0145, 0.0005], fwL: [0.0031, 0.0397, 0.0132], fwR: [0.0095, 0.0493, 0.0052] }
};
function tuckPawGaps(T, pose) {
  if (pose === "sit") for (const s of ["L", "R"]) {
    for (const a of ["sx", "sy", "sz"]) { T["hk" + s][a] *= 0.3; T["hp" + s][a] /= 0.3; }
  }
  for (const [name, d] of Object.entries(PAW_TUCK[pose])) {
    T[name].tx += d[0]; T[name].ty += d[1]; T[name].tz += d[2];
  }
}

// cp104: limit retraction to the upper and middle leg bones. The ankle and paw
// undo the inherited scale so every paw keeps its full size, just outside the fur.
function exposePaws(T) {
  const MIN_UPPER = 0.64, MIN_MID = 0.74;
  const axes = ["sx", "sy", "sz"];
  for (const s of ["L", "R"]) {
    for (const front of [true, false]) {
      const chain = (front ? ["sh", "el", "fw", "fp"] : ["hip", "kn", "hk", "hp"]).map(n => T[n + s]);
      const body = front ? [T.root, T.pelvis, T.spine, T.chest] : [T.root, T.pelvis];
      const up = clamp(Math.max(MIN_UPPER, chain[0].sy), MIN_UPPER, 1.6);
      const mid = clamp(chain[1].sy, MIN_MID, 1.6);
      // Sitting front legs keep their longer stance so the paws still reach the floor.
      for (const a of axes) { chain[0][a] = up; chain[1][a] = mid; }
      for (const a of axes) {
        let inherited = up * mid;
        for (const b of body) inherited *= b[a];
        // Average body scaling keeps the lower leg uniform and avoids shear.
        chain[2][a] = 1 / inherited;
        chain[3][a] = 1;
      }
      let avg = 0;
      for (const a of axes) avg += chain[2][a] / 3;
      for (const a of axes) chain[2][a] = avg;
    }
  }
}

// Sit: back thighs fold inside the haunch fur; hind paws peek out beside the haunch.
// Front legs drop straight from the chest fur.
function tuckSit(T) {
  slimTorso(T);
  T.rootY -= 0.008;
  for (const s of ["L", "R"]) {
    const sgn = s === "L" ? -1 : 1;
    T["hip" + s].rx = -0.12;
    T["hip" + s].rz = -sgn * 0.06;
    T["hip" + s].sy = 0.70;
    T["kn" + s].rx  =  1.85;
    T["kn" + s].sy  =  0.82;
    T["hk" + s].rx  = -0.95;
    T["hp" + s].rx  =  0.25;
    T["sh" + s].sy = 1.30;
    T["el" + s].sy = 1.16;
  }
  exposePaws(T);
  for (const s of ["L", "R"]) {
    T["sh" + s].sx = 0.76; T["sh" + s].sz = 0.76;
    T["sh" + s].sy = 1.38; T["el" + s].sy = 1.20;
    T["el" + s].sx = 1.14; T["el" + s].sz = 1.14;
    // Undo the sitting front-leg scale and the slimmer torso so the paw stays full size.
    T["fp" + s].sx = 1 / (0.76 * 1.14 * TUCK_W);
    T["fp" + s].sy = 1 / (1.38 * 1.20 * 0.91);
    T["fp" + s].sz = 1 / (0.76 * 1.14 * 0.91);
    T["fw" + s].sx = 1; T["fw" + s].sy = 1; T["fw" + s].sz = 1;
  }
  restoreTucked(T, "sit");
  tuckPawGaps(T, "sit");
}

// Sleep (loaf & curl): upper legs retract inside the fur while full-size paws peek out.
function tuckSleep(T, variant) {
  if (variant === "curl") {
    T.rootY = -0.098;
    for (const s of ["L", "R"]) {
      const sgn = s === "L" ? -1 : 1;
      T["hip" + s].rx = -1.20;
      T["hip" + s].rz = -sgn * 0.10;
      T["hip" + s].sy = 0.64;
      T["kn" + s].rx  =  2.15;
      T["kn" + s].sy  =  0.74;
      T["hk" + s].rx  = -1.05;
      T["hp" + s].rx  =  0.10;
    }
    T.shL.rx = 1.20; T.shL.rz = -0.16; T.shL.sy = 0.66;
    T.elL.rx = -2.05; T.elL.sy = 0.76; T.fwL.rx = 0.80; T.fpL.rx = 0.10;
    T.shR.rx = 1.26; T.shR.rz = -0.04; T.shR.sy = 0.66;
    T.elR.rx = -2.00; T.elR.sy = 0.76; T.fwR.rx = 0.76; T.fpR.rx = 0.10;
  } else {
    // Loaf: shorter, rounder, plump loaf silhouette resting smoothly on the ground
    T.rootY = -0.094;
    T.pelvis.tz =  0.014; T.pelvis.rx = -0.04; T.pelvis.sx = 1.08; T.pelvis.sy = 1.05; T.pelvis.sz = 0.88;
    T.spine.rx  =  0.06;  T.spine.sx  = 1.10;  T.spine.sy  = 1.07; T.spine.sz  = 0.86;
    T.chest.tz  = -0.014; T.chest.rx  =  0.04; T.chest.sx  = 1.06; T.chest.sy  = 1.04; T.chest.sz  = 0.90;
    T.neck.tz   = -0.008; T.neck.rx   =  0.20; T.head.rx   = 0.14;

    for (const s of ["L", "R"]) {
      const sgn = s === "L" ? -1 : 1;
      T["hip" + s].rx = -1.00;
      T["hip" + s].rz = sgn * 0.04;
      T["hip" + s].sy = 0.66;
      T["kn" + s].rx  =  1.75;
      T["kn" + s].sy  =  0.78;
      T["hk" + s].rx  = -0.80;
      T["hp" + s].rx  =  0.10;

      T["sh" + s].rx = 1.10;
      T["sh" + s].rz = sgn * 0.02;
      T["sh" + s].sy = 0.68;
      T["el" + s].rx = -1.80;
      T["el" + s].sy = 0.78;
      T["fw" + s].rx = 0.70;
      T["fp" + s].rx = 0.05;
    }
  }
  slimTorso(T);
  if (variant === "curl") {
    T.spine.sx *= 0.91; T.spine.sz *= 1.09;
    T.chest.sx *= 0.94; T.chest.sz *= 1.10;
    T.neck.sx /= 0.91 * 0.94; T.neck.sz /= 1.09 * 1.10;
    T.rootY = -0.103;
  }
  exposePaws(T);
  restoreTucked(T, variant === "curl" ? "curl" : "loaf");
  tuckPawGaps(T, variant === "curl" ? "curl" : "loaf");
  // Raise the tail base and place the front paws on the floor without using the clamp.
  T.tail0.rx += 0.15;
  if (variant === "curl") { T.rootY = -0.105; T.tail0.ty += 0.004; }
  else { T.rootY = -0.095; T.tail0.ty += 0.003; }
}

const api = { applyTorsoKeys, shapeStation, blendTorsoLegWeights, tuckSit, tuckSleep };
if (typeof window !== "undefined") window.CAT_FUR_HULL = api;
if (typeof globalThis !== "undefined") globalThis.CAT_FUR_HULL = api;
})();
