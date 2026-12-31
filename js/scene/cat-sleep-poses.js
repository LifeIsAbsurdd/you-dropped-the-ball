/* ==== cp102c sleep poses: LOAF and CURL variants ====
 * Two sleep variants the brain/physics can pick from:
 *   - "loaf": symmetric cat loaf; hind thighs lie smoothly along the flanks with
 *     shins/paws tucked under the belly, front paws tucked under the chest.
 *   - "curl": crescent curl matching the cozy curled-up cat reference; tail
 *     wrapped around the front on the ground, head resting on tucked front paws,
 *     hind legs tucked inside the curl.
 */
(function () {
"use strict";

function applyLoaf(T, t) {
  T.rootY = -0.106;
  T.pelvis.rx = 0.03; T.pelvis.ry = 0; T.pelvis.rz = 0;
  T.spine.rx  = 0.04; T.spine.ry  = 0; T.spine.rz  = 0;
  T.chest.rx  = 0.03; T.chest.ry  = 0; T.chest.rz  = 0;
  T.neck.rx   = 0.20; T.neck.ry   = 0; T.neck.rz   = 0;
  T.head.rx   = 0.16; T.head.ry   = 0; T.head.rz   = 0.04;

  // Front legs tucked cleanly under the chest bib
  for (const s of ["L", "R"]) {
    const sgn = s === "L" ? -1 : 1;
    T["sh" + s].rx = 1.18;
    T["sh" + s].rz = -sgn * 0.14;
    T["el" + s].rx = -2.12;
    T["fw" + s].rx = 0.92;
    T["fp" + s].rx = 0.06;
  }

  // Hind legs: thigh lies forward along the flank (negative rx), shin folds
  // smoothly under the thigh, paw tucks under the belly flush with the ground.
  for (const s of ["L", "R"]) {
    const sgn = s === "L" ? -1 : 1;
    T["hip" + s].rx = -0.92;
    T["hip" + s].rz = sgn * 0.05;
    T["kn" + s].rx  =  2.02;
    T["hk" + s].rx  = -1.16;
    T["hp" + s].rx  =  0.08;
  }

  // Tail drops to the ground and curves forward along one flank
  const ty = [-1.25, -0.50, -0.42, -0.34, -0.26, -0.18];
  const tx = [-1.12, -0.26, -0.18, -0.12, -0.06, -0.02];
  for (let i = 0; i < 6; i++) {
    T["tail" + i].ry = ty[i] + Math.sin(t * 0.50 - i * 0.35) * 0.012;
    T["tail" + i].rx = tx[i];
    T["tail" + i].rz = i === 0 ? -0.14 : 0.02;
  }
  for (const s of ["L", "R"]) {
    T["ear" + s].rx = 0.20;
    T["ear" + s].rz = (s === "L" ? -1 : 1) * 0.12;
  }
}

function applyCurl(T, t) {
  T.rootY = -0.110;
  T.pelvis.ry = 0.34; T.pelvis.rx = 0.05; T.pelvis.rz = 0.08;
  T.spine.ry  = 0.74; T.spine.rx  = 0.08; T.spine.rz  = 0.05;
  T.chest.ry  = 0.80; T.chest.rx  = 0.12; T.chest.rz  = 0.04;
  T.neck.ry   = 0.56; T.neck.rx   = 0.52; T.neck.rz   = -0.05;
  T.head.ry   = 0.28; T.head.rx   = 0.32; T.head.rz   = 0.22;

  // Front paws tucked under the chin
  T.shL.rx = 1.18; T.shL.rz = -0.20; T.elL.rx = -2.10; T.fwL.rx = 0.84; T.fpL.rx = 0.10;
  T.shR.rx = 1.28; T.shR.rz = -0.10; T.elR.rx = -2.06; T.fwR.rx = 0.78; T.fpR.rx = 0.10;

  // Hind legs tucked smoothly forward & inward inside the crescent
  for (const s of ["L", "R"]) {
    const sgn = s === "L" ? -1 : 1;
    T["hip" + s].rx = -0.96;
    T["hip" + s].rz = -sgn * 0.04;
    T["kn" + s].rx  =  2.06;
    T["hk" + s].rx  = -1.16;
    T["hp" + s].rx  =  0.08;
  }

  // Tail drops to the ground and wraps smoothly around the front of the curl
  const ty = [-1.42, -0.54, -0.48, -0.44, -0.36, -0.30];
  const tx = [-1.16, -0.28, -0.22, -0.16, -0.10, -0.05];
  for (let i = 0; i < 6; i++) {
    T["tail" + i].ry = ty[i] + Math.sin(t * 0.55 - i * 0.35) * 0.014;
    T["tail" + i].rx = tx[i];
    T["tail" + i].rz = i === 0 ? -0.14 : 0.03;
  }
  for (const s of ["L", "R"]) {
    T["ear" + s].rx = 0.22;
    T["ear" + s].rz = (s === "L" ? -1 : 1) * 0.14;
  }
}

function apply(T, t, ts, variant) {
  if (variant === "side" && typeof CAT_SIDE_SLEEP !== "undefined") { CAT_SIDE_SLEEP.apply(T, t, ts); return; }
  if (variant === "curl") applyCurl(T, t);
  else applyLoaf(T, t);
  if (typeof CAT_FUR_HULL !== "undefined") CAT_FUR_HULL.tuckSleep(T, variant); // furhull
}

function pickVariant(brain) {
  if (typeof CAT_SIDE_SLEEP !== "undefined" && CAT_SIDE_SLEEP.wantsSide(brain)) return "side";
  if (brain && typeof brain.getNeeds === "function") {
    try {
      const n = brain.getNeeds();
      if (n && n.energy < 0.35) return "curl";
    } catch (_) {}
  }
  return Math.random() < 0.5 ? "curl" : "loaf";
}

const api = { apply, applyLoaf, applyCurl, pickVariant };
if (typeof window !== "undefined") window.CAT_SLEEP_POSES = api;
if (typeof globalThis !== "undefined") globalThis.CAT_SLEEP_POSES = api;
})();
