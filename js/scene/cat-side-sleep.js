/* ==== cp104 side-sleep: relaxed, stretched-out sleep on the side ====
 * The body rolls 80 degrees onto its left side around the pelvis, with the belly
 * facing the room (+x). The legs stay at full length (scale 1) and stretch out
 * loosely. Only chosen when the cat is calm (low irritation).
 */
(function () {
"use strict";

const ROLL = 80 * Math.PI / 180;
const CALM_IRRITATION = 0.20; // irritation runs from 0 (calm) to 1 (annoyed)
const SIDE_CHANCE = 0.5;      // calm cats still use loaf and curl the other half

function apply(T, t) {
  // Explicitly keep every bone at bind scale: no telescoping in this pose.
  for (const n of Object.keys(T)) {
    const p = T[n];
    if (p && typeof p === "object") { p.sx = 1; p.sy = 1; p.sz = 1; }
  }

  // Roll the pelvis itself (the root rotates around the floor origin).
  T.rootY = -0.0867;
  T.pelvis.rx = 0; T.pelvis.ry = 0; T.pelvis.rz = ROLL;

  // Flat spine with one gentle curve across the floor.
  T.spine.rx = -0.06; T.spine.ry = 0; T.spine.rz = 0;
  T.chest.rx = -0.04; T.chest.ry = 0; T.chest.rz = 0;

  // Neck and head drop down onto the floor (positive rx tips the local back up).
  T.neck.rx = 0.05; T.neck.ry = -0.02; T.neck.rz = 0;
  T.head.rx = -0.10; T.head.ry = -0.08; T.head.rz = 0.12;

  // Front legs reach forward and outward with a slight relaxed bend.
  // Left legs are the lower pair, right legs rest just above them.
  T.shL.rx = -0.65; T.shL.rz =  0.05; T.elL.rx = -0.28; T.fwL.rx = 0.18; T.fpL.rx = 0.10;
  T.shR.rx = -0.20; T.shR.rz = -0.48; T.elR.rx = -0.38; T.fwR.rx = 0.22; T.fpR.rx = 0.12;

  // Hind legs stretch backward out of the body, only slightly bent.
  T.hipL.rx = 0.05; T.hipL.rz =  0.06; T.knL.rx = 0.38; T.hkL.rx = -0.28; T.hpL.rx = -0.25;
  T.hipR.rx = 0.38; T.hipR.rz = -0.55; T.knR.rx = 0.38; T.hkR.rx = -0.34; T.hpR.rx = -0.20;

  // Tail lies out straight behind the body, uncurling its upward bind shape.
  const tx = [-0.55, -0.13, -0.16, -0.20, -0.20, -0.32];
  const tz = [ 0.10,  0.00,  0.00,  0.00,  0.00,  0.00];
  for (let i = 0; i < 6; i++) {
    T["tail" + i].rx = tx[i] + Math.sin(t * 0.5 - i * 0.3) * 0.006;
    T["tail" + i].ry = i === 0 ? 0.25 : (i === 1 ? 0.04 : 0);
    T["tail" + i].rz = tz[i];
  }

  for (const s of ["L", "R"]) {
    T["ear" + s].rx = 0.22;
    T["ear" + s].rz = (s === "L" ? -1 : 1) * 0.12;
  }
}

// Returns true only when the known irritation is low and the calm cat rolls for side-sleep.
function wantsSide(brain) {
  if (!brain || typeof brain.getNeeds !== "function") return false;
  try {
    const n = brain.getNeeds();
    if (!n || typeof n.irritation !== "number" || !isFinite(n.irritation)) return false;
    return n.irritation <= CALM_IRRITATION && Math.random() < SIDE_CHANCE;
  } catch (_) { return false; }
}

const api = { apply, wantsSide, CALM_IRRITATION, SIDE_CHANCE };
if (typeof window !== "undefined") window.CAT_SIDE_SLEEP = api;
if (typeof globalThis !== "undefined") globalThis.CAT_SIDE_SLEEP = api;
})();
