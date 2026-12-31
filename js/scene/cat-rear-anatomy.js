/* ==== cp102c rear anatomy: tapered rump + sleep-first hind leg proportions ====
 * Constants and small hooks for the hindquarters and hind legs.
 * Segment lengths and hip placement are chosen so the leg folds cleanly into the
 * body in loaf/curl sleep and unfolds cleanly for standing/walking/sitting.
 * Coordinates are bind units (body length 1.0, +z forward, +y up).
 */
(function () {
"use strict";

// Rear torso stations (shorter rump + smooth taper; front stations t >= 0.052 untouched).
const TORSO = {
  "-0.165": { y: 0.186,  ru: 0.052, rvU: 0.052, rvD: 0.048 },
  "-0.138": { y: 0.187,  ru: 0.060, rvU: 0.056, rvD: 0.052 },
  "-0.102": { y: 0.187,  ru: 0.063, rvU: 0.058, rvD: 0.055 },
  "-0.052": { y: 0.184,  ru: 0.062, rvU: 0.062, rvD: 0.054 },
  "0.002":  { y: 0.181,  ru: 0.064, rvU: 0.065, rvD: 0.054 },
};
const OLD_UNDER = [[-0.165, 0.118], [-0.138, 0.1085], [-0.102, 0.1035], [-0.052, 0.1135], [0.002, 0.1125], [0.052, 0.1065]];
const NEW_UNDER = [[-0.165, 0.138], [-0.138, 0.135], [-0.102, 0.132], [-0.052, 0.130], [0.002, 0.127], [0.052, 0.1065]];

const key = (t) => t.toFixed(3);

function applyTorsoKeys(keys) {
  for (const k of keys) {
    const n = TORSO[key(k.t)];
    if (n) { k.y = n.y; k.ru = n.ru; k.rvU = n.rvU; k.rvD = n.rvD; }
  }
  return keys;
}

function sample(table, z) {
  if (z <= table[0][0]) return table[0][1];
  for (let i = 0; i < table.length - 1; i++) {
    if (z <= table[i + 1][0]) {
      const u = (z - table[i][0]) / (table[i + 1][0] - table[i][0]);
      return table[i][1] + (table[i + 1][1] - table[i][1]) * u;
    }
  }
  return table[table.length - 1][1];
}

function undersideRise(zn) {
  if (zn >= 0.052) return 0;
  return Math.max(0, sample(NEW_UNDER, zn) - sample(OLD_UNDER, zn));
}

function bellyY(py, pz) {
  return py - undersideRise(pz);
}

// Sleep-first hind joints: hip high inside the pelvis, sensible segment lengths
// (thigh 0.069, shin 0.068, ankle-to-paw 0.036) so the leg folds flush in loaf/curl
// and unfolds with a natural hock bend when standing/walking.
const HIND = {
  hip: [0.036, 0.170, -0.106],
  kn:  [0.046, 0.106, -0.080],
  hk:  [0.046, 0.046, -0.112],
  hp:  [0.046, 0.0115, -0.101],
};

function adjustJoints(defs, legY, S, bl) {
  for (const d of defs) {
    const name = d[0];
    const side = name.slice(-1);
    const base = name.slice(0, -1);
    const h = HIND[base];
    if (!h || (side !== "L" && side !== "R")) continue;
    const x = (side === "L" ? -1 : 1) * h[0];
    const y = base === "hp" ? h[1] : legY(h[1]);
    d[2] = [x * S, y * S, h[2] * bl * S];
  }
}

function adjustTailBase(tailBase, torsoY, bl, S) {
  tailBase[1] = (0.200 + torsoY) * S;
  tailBase[2] = -0.150 * bl * S;
  return tailBase;
}

// Hind leg mesh: thick upper thigh buried cleanly inside the pelvis/flank so the
// folded thigh forms a round side bulge in sleep, tapering to a slim ankle.
function adjustHindLeg(L, x, legY, S, bl, pt) {
  L.pts = [
    pt(x * 0.012, legY(0.184), -0.108 * bl),
    pt(x * 0.038, legY(0.160), -0.104 * bl),
    pt(x * 0.046, legY(0.106), -0.080 * bl),
    pt(x * 0.046, legY(0.046), -0.112 * bl),
    pt(x * 0.046, 0.0125,      -0.1020 * bl),
  ];
  L.rad = [
    [0.014 * S, 0.018 * S],
    [0.030 * S, 0.038 * S],
    [0.0225 * S, 0.0255 * S],
    [0.0148 * S, 0.0158 * S],
    [0.0126 * S, 0.0132 * S],
  ];
}

// Gentle skin-weight blend right at the hip root (avoids both seams and LBS pinching in sleep).
function blendWeights(ws, addIdx, addAmt) {
  const out = [];
  let found = false;
  for (const [j, w] of ws) {
    if (j === addIdx) { out.push([j, w * (1 - addAmt) + addAmt]); found = true; }
    else out.push([j, w * (1 - addAmt)]);
  }
  if (!found) out.push([addIdx, addAmt]);
  let s = 0;
  for (const e of out) s += e[1];
  for (const e of out) e[1] /= (s || 1);
  out.sort((a, b) => b[1] - a[1]);
  return out.slice(0, 4);
}

function blendHipWeights(B, skel) {
  const J = skel.J;
  const S = skel.P.scale, bl = skel.P.bodyLength, torsoY = skel.torsoY;
  const pelvis = J.pelvis, hipL = J.hipL, hipR = J.hipR;
  const nV = B.p.length / 3;
  for (let v = 0; v < nV; v++) {
    const ws = B.w[v];
    if (!ws || !ws.length) continue;
    let hind = 0;
    for (const [j, w] of ws) if (j === hipL || j === hipR) hind += w;
    if (hind < 0.45) continue;
    const y = B.p[v * 3 + 1] / S - torsoY;
    const z = B.p[v * 3 + 2] / (S * bl);
    if (z > -0.04) continue;
    const t = Math.max(0, Math.min(1, (y - 0.146) / 0.036));
    if (t <= 0.02) continue;
    B.w[v] = blendWeights(ws, pelvis, 0.28 * t);
  }
}

const api = {
  domeLen: 0.020,
  hipSwell: 0.028,
  hipSwellCenter: 0.106,
  hindPawZ: -0.0940,
  tailSpotZ: -0.1832,
  applyTorsoKeys,
  bellyY,
  adjustJoints,
  adjustTailBase,
  adjustHindLeg,
  blendHipWeights,
  undersideRise,
};
if (typeof window !== "undefined") window.CAT_REAR_ANATOMY = api;
if (typeof globalThis !== "undefined") globalThis.CAT_REAR_ANATOMY = api;
})();
