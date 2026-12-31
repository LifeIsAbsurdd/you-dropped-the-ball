// Apartment SFX, cat purr audio, cat AI/walk/carry/throw/settle/airStep
(function () {
  "use strict";
  const A = (window._YDTB_APT = window._YDTB_APT || {});

  A.sndGrab = sndGrab;
  A.sndIdle = sndIdle;
  A.sndTink = sndTink;
  A.sndCordClick = sndCordClick;
  A.startRealPurrHook = startRealPurrHook;
  A.stopRealPurrHook = stopRealPurrHook;
  A.catReset = catReset;
  A.overCrtTop = overCrtTop;
  A.inDeskFootprint = inDeskFootprint;
  A.inCrtFootprint = inCrtFootprint;
  A.nearestClearDeskSpot = nearestClearDeskSpot;
  A.walkable = walkable;
  A.aiStep = aiStep;
  A.catFootScreen = catFootScreen;
  A.catScreenBox = catScreenBox;
  A.hitCat = hitCat;
  A.hitWindowCat = hitWindowCat;
  A.spawnPetMotes = spawnPetMotes;
  A.drawPetEffects = drawPetEffects;
  A.worldToAp = worldToAp;
  A.placeHeldRoom = placeHeldRoom;
  A.releaseCat = releaseCat;
  A.settle = settle;
  A.airStep = airStep;

// cp94: Wire generic utility brain + frozen creature save (zero per-frame allocs)
const _catBrainCtx = { onStool: false, onDesk: false, onCrt: false, isMoving: false, st: "sit" };
function _syncCatBrainCtx() {
  _catBrainCtx.onStool = !!A.cat.onStool;
  _catBrainCtx.onDesk = !!A.cat.onDesk;
  _catBrainCtx.onCrt = !!A.cat.onCrt;
  _catBrainCtx.isMoving = A.cat.st === "walk" || A.cat.st === "jump" || A.cat.st === "crouch" || A.cat.st === "air" || A.cat.st === "held";
  _catBrainCtx.st = A.cat.st;
  return _catBrainCtx;
}
function _initCatBrain() {
  try {
    const CS = window.YDTB_CREATURE_SAVE;
    const CB = window.YDTB_CREATURE_BRAIN;
    if (CS && typeof CS.load === "function") CS.load();
    const rec = CS && typeof CS.getActiveCreature === "function" ? CS.getActiveCreature() : null;
    if (CB && typeof CB.createBrain === "function" && CB.getSpecies("cat")) {
      A.catBrain = CB.createBrain("cat", { traits: rec && rec.personality ? rec.personality : undefined });
      if (rec && rec.brainState) A.catBrain.importState(rec.brainState);
    }
  } catch (_) {}
}
_initCatBrain();


function sndGrab() { try { const C = window._YDTB_CORE; if (!C) return; if (typeof C.ensureAudioContext === "function") C.ensureAudioContext(); if (typeof C.nc === "function") C.nc("tap"); } catch (_) {} }

function sndThrow(v) { try { const C = window._YDTB_CORE; if (C && typeof C.nc === "function") C.nc("throw", v); } catch (_) {} }

function sndIdle() { try { const C = window._YDTB_CORE; if (C && typeof C.nc === "function") C.nc("idle", 0, 0.15); } catch (_) {} }

function sndTink(v) {
  try {
    const C = window._YDTB_CORE;
    if (C && typeof C.Ot !== "undefined" && !C.Ot.sound) return;
    // Category 2 (C2-5): if the btnGeneric sample can't play (Cr returns false), fall back to U("tink")
    if (C && typeof C.playSampledSfx === "function" && C.playSampledSfx("btnGeneric", Math.min(1, (v || 0.45) * 0.9))) return;
    if (C && typeof C.dt === "number" && C.dt < 1) C.dt = 1;
    if (C && typeof C.playSfxCue === "function") C.playSfxCue("tink", v || 0.45);
  } catch (_) {}
}

function sndAptImpact(v) {
  sndCatBump(v);
}

function sndCatBump(v) {
  try {
    const C = window._YDTB_CORE;
    if (C && typeof C.Ot !== "undefined" && !C.Ot.sound) return;
    if (C && typeof C.v122yP === "function") { C.v122yP("wood", Math.min(0.65, (v || 0.32) * 0.85)); return; }
    A.sndTink(v || 0.32);
  } catch (_) {}
}

function sndCordClick(on) {
  try {
    const C = window._YDTB_CORE;
    if (C && typeof C.Ot !== "undefined" && !C.Ot.sound) return;
    if (C && typeof C.playSampledSfx === "function") { C.playSampledSfx("btnGeneric", on ? 0.62 : 0.48); return; }
    if (C && typeof C.dt === "number" && C.dt < 1) C.dt = 1;
    if (C && typeof C.playSfxCue === "function") C.playSfxCue("tink", on ? 0.52 : 0.38);
  } catch (_) {}
}

A.cat = {
  x: 0.12, y: 0, z: 3.35, yaw: 0.35, st: "sit", until: 0, tx: 0, tz: 0,
  ph: 0, speed: 0, vx: 0, vy: 0, vz: 0, face: 1,
  blink: 0, nextBlink: 2300, earTw: 0, headTilt: 0, lookUser: 0,
  jump: null, stoolGoal: false, stoolApproach: false, crouch: 0, onStool: false, onDesk: false, onCrt: false,
  spin: 0, spinV: 0, sq: 0, landed: 0, air: false, ap: null, nextIdleMeow: 0,
  petAmt: 0, petTarget: 0, petSlide: 0, petCount: 0
};

A.grab = null;

A.petGrab = null;

A.petTrail = [];

A.petMotes = [];

const DEFAULT_CAT_PURR_SRC = "./assets/snd_029_DEFAULT_CAT_PURR_SRC.mp3";

A.purrAudioEl = null;

let purrSrcBound = "";

A.purrVol = 0;

A.purrTargetVol = 0;

const PURR_MAX_VOL = 0.38;

function getPurrAudioElement() {
  const h = window.YDTB_CAT_PURR_AUDIO;
  if (h instanceof HTMLAudioElement) return h;
  const src = (typeof h === "string" && h.length > 0) ? h : DEFAULT_CAT_PURR_SRC;
  if (!A.purrAudioEl || purrSrcBound !== src) {
    if (A.purrAudioEl) { try { A.purrAudioEl.pause(); } catch (_) {} }
    A.purrAudioEl = new Audio(src);
    A.purrAudioEl.loop = true;
    A.purrAudioEl.preload = "auto";
    A.purrAudioEl.volume = 0;
    purrSrcBound = src;
  }
  return A.purrAudioEl;
}

function purrEffectiveMax() {
  const H = window.YDTB_CAT_HALL_AUDIO;
  if (H && !H.params().inside) return 0;
  if (typeof document !== "undefined" && document.hidden) return 0;
  const C = window._YDTB_CORE;
  if (C && typeof C.Ot !== "undefined") {
    if (!C.Ot.sound) return 0;
    const v = typeof C.Ot.vol === "number" && isFinite(C.Ot.vol) ? A.clamp(C.Ot.vol, 0, 1) : 0.8;
    return PURR_MAX_VOL * v;
  }
  return PURR_MAX_VOL;
}

function startRealPurrHook() {
  try {
    const maxV = purrEffectiveMax();
    if (maxV <= 0.001) { A.stopRealPurrHook(); return; }
    const h = window.YDTB_CAT_PURR_AUDIO;
    if (h && typeof h === "object" && !(h instanceof HTMLAudioElement) && typeof h.start === "function") {
      h.start();
      A.purrTargetVol = maxV;
      return;
    }
    const el = getPurrAudioElement();
    if (!el) return;
    el.loop = true;
    A.purrTargetVol = maxV;
    if (el.paused) {
      el.volume = Math.max(0.005, Math.min(maxV, A.purrVol));
      const p = el.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    }
  } catch (_) {}
}

function stopRealPurrHook() {
  try {
    A.purrTargetVol = 0;
    const h = window.YDTB_CAT_PURR_AUDIO;
    if (h && typeof h === "object" && !(h instanceof HTMLAudioElement) && typeof h.stop === "function") {
      h.stop();
    }
  } catch (_) {}
}

function tickRealPurrFade(dt) {
  try {
    if (window.YDTB_CAT_HALL_AUDIO && window.YDTB_CAT_HALL_AUDIO.stopPurr()) return;
    const C = window._YDTB_CORE;
    if (!A.purrAudioEl && !(window.YDTB_CAT_PURR_AUDIO instanceof HTMLAudioElement)) return;
    const el = (window.YDTB_CAT_PURR_AUDIO instanceof HTMLAudioElement) ? window.YDTB_CAT_PURR_AUDIO : A.purrAudioEl;
    if (!el) return;
    const maxV = purrEffectiveMax();
    const effTarget = A.purrTargetVol > 0 ? maxV : 0;
    if (effTarget <= 0.001 && (typeof document !== "undefined" && document.hidden || (C && typeof C.Ot !== "undefined" && !C.Ot.sound))) {
      A.purrVol = 0;
      if (!el.paused) { el.volume = 0; el.pause(); }
      return;
    }
    if (effTarget > A.purrVol) {
      A.purrVol = Math.min(effTarget, A.purrVol + dt * 1.75); // ~220ms cozy fade-in
    } else if (effTarget < A.purrVol) {
      A.purrVol = Math.max(effTarget, A.purrVol - dt * 1.05); // ~360ms smooth fade-out
    }
    const clamped = Math.max(0, Math.min(1, A.purrVol));
    if (Math.abs(el.volume - clamped) > 0.002) el.volume = clamped;
    if (effTarget <= 0 && A.purrVol <= 0.003 && !el.paused) {
      el.volume = 0;
      el.pause();
    }
  } catch (_) {}
}

try {
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      A.purrTargetVol = 0; A.purrVol = 0;
      const el = (window.YDTB_CAT_PURR_AUDIO instanceof HTMLAudioElement) ? window.YDTB_CAT_PURR_AUDIO : A.purrAudioEl;
      if (el && !el.paused) { try { el.volume = 0; el.pause(); } catch (_) {} }
    }
  });
} catch (_) {}

function catReset() {
  Object.assign(A.cat, {
    x: 0.12, y: 0, z: 3.35, yaw: 0.35, st: "sit",
    until: performance.now() + 1400, jump: null, onStool: false, onDesk: false, onCrt: false, deskApproach: false, crtApproach: false,
    air: false, ap: null, spin: 0, spinV: 0, vx: 0, vy: 0, vz: 0,
    stoolGoal: false, stoolApproach: false
  });
  A.grab = null;
  if (A.catBrain) A.catBrain.reset();
}

A.DESK_X0 = -A.XW;

A.DESK_X1 = -A.XW + A.DESK.w;

const DESK_TOP_Y = A.DESK.h;

A.DESK_UNDER_Y = A.DESK.h - 0.12;

A.CRT_BOX = { x0: -A.XW, x1: -A.XW + 0.52, y0: A.DESK.h, y1: A.DESK.h + 0.56, z0: 2.48, z1: 3.08 };

A.CRT_TOP = { x0: -A.XW + 0.20, x1: -A.XW + 0.475, z0: 2.53, z1: 3.03, y: A.DESK.h + 0.118 + 0.434 };

A.CRT_TOP_Y = A.CRT_TOP.y;

A.CRT_TOP_C = { x: (A.CRT_TOP.x0 + A.CRT_TOP.x1) / 2, z: (A.CRT_TOP.z0 + A.CRT_TOP.z1) / 2 };

function overCrtTop(x, z, pad) {
  const p = pad == null ? 0.08 : pad;
  // Pass 20: generous room-side (+X) reach so carrying the cat toward the monitor from the room,
  // above the CRT top height, eases onto the top instead of bumping the front face.
  return x >= A.CRT_TOP.x0 - p && x <= A.CRT_TOP.x1 + Math.max(p, 0.24) && z >= A.CRT_TOP.z0 - p && z <= A.CRT_TOP.z1 + p;
}

function crtTopSpot(x, z) {
  return [A.clamp(x, A.CRT_TOP.x0 + 0.03, A.CRT_TOP.x1 - 0.03), A.clamp(z, A.CRT_TOP.z0 + 0.10, A.CRT_TOP.z1 - 0.10)];
}

const DESK_LEG_W = 0.055;

const DESK_UNDER_SOLIDS = [
  // 4 corner desk legs
  { x0: -A.XW + 0.03, x1: -A.XW + 0.03 + DESK_LEG_W, z0: A.DESK.z1 + 0.03, z1: A.DESK.z1 + 0.03 + DESK_LEG_W, y1: A.DESK.h - 0.045 },
  { x0: A.DESK_X1 - 0.03 - DESK_LEG_W, x1: A.DESK_X1 - 0.03, z0: A.DESK.z1 + 0.03, z1: A.DESK.z1 + 0.03 + DESK_LEG_W, y1: A.DESK.h - 0.045 },
  { x0: -A.XW + 0.03, x1: -A.XW + 0.03 + DESK_LEG_W, z0: A.DESK.z2 - 0.03 - DESK_LEG_W, z1: A.DESK.z2 - 0.03, y1: A.DESK.h - 0.045 },
  { x0: A.DESK_X1 - 0.03 - DESK_LEG_W, x1: A.DESK_X1 - 0.03, z0: A.DESK.z2 - 0.03 - DESK_LEG_W, z1: A.DESK.z2 - 0.03, y1: A.DESK.h - 0.045 },
  // Under-desk retro PC tower / crate
  { x0: -A.XW + 0.10, x1: -A.XW + 0.56, z0: A.DESK.z1 + 0.12, z1: A.DESK.z1 + 0.52, y1: 0.42 }
];

function inDeskFootprint(x, z, pad) {
  const p = pad || 0;
  return x <= A.DESK_X1 + p && z >= A.DESK.z1 - p && z <= A.DESK.z2 + p;
}

function inCrtFootprint(x, z, pad) {
  const p = pad || 0;
  return x <= A.CRT_BOX.x1 + p && z >= A.CRT_BOX.z0 - p && z <= A.CRT_BOX.z1 + p;
}

function isClearDeskTop(x, z) {
  // Pass 20: pulled inward so all four paws (~0.11 m reach) sit squarely on the wooden tabletop
  return x >= -A.XW + 0.14 && x <= A.DESK_X1 - 0.11 && z >= A.DESK.z1 + 0.11 && z <= A.DESK.z2 - 0.11 && !A.inCrtFootprint(x, z, 0.09);
}

function hitsUnderDeskSolid(x, z, r, y) {
  const rad = r || 0.12;
  const yy = y == null ? 0 : y;
  for (const b of DESK_UNDER_SOLIDS) {
    if (yy >= b.y1) continue;
    const cx = A.clamp(x, b.x0, b.x1), cz = A.clamp(z, b.z0, b.z1);
    if (Math.hypot(x - cx, z - cz) < rad) return b;
  }
  return null;
}

function nearestClearDeskSpot(x, z) {
  // Pass 20: keep the cat centre >= ~0.13 m inside the desk right edge (DESK_X1) and front/back edges
  const cx = A.clamp(x, -A.XW + 0.16, A.DESK_X1 - 0.13);
  // Front clear zone: z in [2.16, 2.38]; Back clear zone: z in [3.17, 3.42]
  if (z < 2.78) return [cx, A.clamp(z, A.DESK.z1 + 0.11, A.CRT_BOX.z0 - 0.10)];
  return [cx, A.clamp(z, A.CRT_BOX.z1 + 0.09, A.DESK.z2 - 0.13)];
}

function pushOutOfRect(x, z, x0, x1, z0, z1, pad) {
  const px0 = x0 - pad, px1 = x1 + pad, pz0 = z0 - pad, pz1 = z1 + pad;
  const dR = Math.abs(px1 - x), dF = Math.abs(z - pz0), dB = Math.abs(pz1 - z);
  if (dR <= dF && dR <= dB) return [px1, z, 1, 0];
  if (dF <= dB) return [x, pz0, 0, -1];
  return [x, pz1, 0, 1];
}

function walkable(x, z) {
  if (!A.inRoom(x, z, 0.16)) return false;
  if (z < A.NEARZ + 0.12) return false;
  // Pass 19: Cat can walk freely UNDER the desk between legs & PC tower, never clipping through them!
  if (hitsUnderDeskSolid(x, z, 0.13, 0)) return false;
  if (Math.hypot(x - A.STOOL.x, z - A.STOOL.z) < A.STOOL.r + 0.14) return false;
  // v128 WIP: album end table on the back-left chamfer wall
  if (A.inEndTableFootprint(x, z, 0.13)) return false;
  return true;
}

function randomTarget() {
  for (let i = 0; i < 80; i++) {
    const x = -A.XW + 0.3 + Math.random() * (2 * A.XW - 0.6);
    const z = A.NEARZ + 0.15 + Math.random() * (A.ZB - 0.35 - A.NEARZ - 0.15);
    if (A.walkable(x, z)) return [x, z];
  }
  return [0, 3.2];
}

function angDiff(a, b) {
  let d = b - a;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return d;
}

function arrive(now) {
  if (A.cat.deskApproach || A.cat.crtApproach) {
    const toCrt = !!A.cat.crtApproach && !A.cat.deskApproach;
    A.cat.deskApproach = false; A.cat.crtApproach = false;
    A.cat.st = "crouch"; A.cat.crouch = 0; A.cat.until = now + 360;
    A.cat.jumpGoal = toCrt ? "crt" : "desk";
    const gx = toCrt ? A.CRT_TOP_C.x : A.DESK_X1 - 0.20, gz = toCrt ? A.CRT_TOP_C.z : (A.cat.z < 2.78 ? 2.26 : 3.29);
    A.cat.yaw = Math.atan2(gx - A.cat.x, gz - A.cat.z);
    return;
  }
  if (A.cat.stoolApproach) {
    A.cat.stoolApproach = false;
    A.cat.st = "crouch"; A.cat.crouch = 0; A.cat.until = now + 360;
    A.cat.yaw = Math.atan2(A.STOOL.x - A.cat.x, A.STOOL.z - A.cat.z);
    return;
  }
  A.cat.st = "sit"; A.cat.speed = 0;
  A.cat.until = now + 1800 + Math.random() * 2800;
  if (Math.random() < 0.45) A.cat.lookUser = now;
}

function pickNext(now) {
  // cp94: Utility AI brain picks the next behavior and dispatches existing physical actions
  const choice = A.catBrain ? A.catBrain.pickDecision(_syncCatBrainCtx()) : null;
  const bid = choice ? choice.id : "wander";
  const durMs = A.catBrain ? Math.max(1200, A.catBrain.getActionDurationSec() * 1000) : (2200 + Math.random() * 2400);

  if (bid === "sleep") {
    A.cat.st = "sleep"; A.cat.speed = 0;
    A.cat.sleepVariant = (typeof CAT_SLEEP_POSES !== "undefined" && CAT_SLEEP_POSES.pickVariant) ? CAT_SLEEP_POSES.pickVariant(A.catBrain) : "loaf"; // cp102c
    A.cat.until = now + durMs;
    return;
  }
  if (bid === "sit") {
    A.cat.st = "sit"; A.cat.speed = 0;
    A.cat.until = now + durMs;
    if (A.catBrain && A.catBrain.getNeeds().attention > 0.45) A.cat.lookUser = now;
    return;
  }
  if (bid === "hopDownDesk" && A.cat.onCrt) {
    A.cat.onCrt = false; A.cat.st = "jump";
    const spot = A.nearestClearDeskSpot(-A.XW + 0.36, A.cat.z < 2.78 ? 2.26 : 3.29);
    A.cat.jump = { t: 0, T: 0.46, sx: A.cat.x, sy: A.CRT_TOP_Y, sz: A.cat.z, ex: spot[0], ey: A.DESK.h, ez: spot[1], peak: A.CRT_TOP_Y + 0.10, toStool: false, toDesk: true };
    A.cat.yaw = Math.atan2(A.cat.jump.ex - A.cat.x, A.cat.jump.ez - A.cat.z);
    return;
  }
  if (bid === "hopDownFloor" && (A.cat.onCrt || A.cat.onDesk || A.cat.onStool)) {
    if (A.cat.onCrt) {
      A.cat.onCrt = false; A.cat.st = "jump";
      const tx = A.DESK_X1 + 0.40, tz = A.clamp(A.cat.z + (Math.random() - 0.5) * 0.5, A.DESK.z1, A.DESK.z2);
      const tgt = A.walkable(tx, tz) ? [tx, tz] : randomTarget();
      A.cat.jump = { t: 0, T: 0.56, sx: A.cat.x, sy: A.CRT_TOP_Y, sz: A.cat.z, ex: tgt[0], ey: 0, ez: tgt[1], peak: A.CRT_TOP_Y + 0.12, toStool: false };
      A.cat.yaw = Math.atan2(A.cat.jump.ex - A.cat.x, A.cat.jump.ez - A.cat.z);
      return;
    }
    if (A.cat.onDesk) {
      const tx = A.DESK_X1 + 0.36 + Math.random() * 0.25;
      const tz = A.clamp(A.cat.z + (Math.random() - 0.5) * 0.5, A.DESK.z1, A.DESK.z2);
      const tgt = A.walkable(tx, tz) ? [tx, tz] : randomTarget();
      A.cat.onDesk = false; A.cat.st = "jump";
      A.cat.jump = { t: 0, T: 0.46, sx: A.cat.x, sy: A.DESK.h, sz: A.cat.z, ex: tgt[0], ey: 0, ez: tgt[1], peak: A.DESK.h + 0.16, toStool: false };
      A.cat.yaw = Math.atan2(tgt[0] - A.cat.x, tgt[1] - A.cat.z);
      return;
    }
    // Category 1 Pass B (C1-19): preserve perched heading through takeoff from stool
    const yaw0 = A.cat.yaw;
    const a = Math.PI + (Math.random() - 0.5) * 1.0;
    const tx = A.STOOL.x + Math.cos(a) * 0.80, tz = A.STOOL.z + Math.sin(a) * 0.80;
    let tgt = A.walkable(tx, tz) ? [tx, tz] : [A.STOOL.x - 0.80, A.STOOL.z];
    if (Math.hypot(tgt[0] - A.STOOL.x, tgt[1] - A.STOOL.z) < 0.72 || tgt[0] > A.STOOL.x - 0.45) tgt = [A.STOOL.x - 0.80, A.STOOL.z];
    A.cat.onStool = false; A.cat.st = "jump";
    A.cat.jump = { t: 0, T: 0.50, sx: A.cat.x, sy: A.STOOL.h, sz: A.cat.z, ex: tgt[0], ey: 0, ez: tgt[1], peak: A.STOOL.h + 0.18, toStool: false, fromStool: true, yaw0, yaw1: Math.atan2(tgt[0] - A.cat.x, tgt[1] - A.cat.z) };
    A.cat.yaw = yaw0;
    return;
  }
  if (bid === "gotoCrt" && A.cat.onDesk) {
    A.cat.onDesk = false; A.cat.st = "crouch"; A.cat.crouch = 0; A.cat.until = now + 360;
    A.cat.jumpGoal = "crtFromDesk";
    A.cat.yaw = Math.atan2(A.CRT_TOP_C.x - A.cat.x, A.CRT_TOP_C.z - A.cat.z);
    return;
  }
  if ((bid === "gotoDesk" || bid === "gotoCrt") && !A.cat.onStool && !A.cat.onDesk && !A.cat.onCrt) {
    const front = Math.random() < 0.5;
    const ax = A.DESK_X1 + 0.30, az = front ? 2.26 : 3.30;
    if (A.walkable(ax, az)) {
      A.cat.tx = ax; A.cat.tz = az; A.cat.st = "walk"; A.cat.stoolApproach = false;
      A.cat.deskApproach = (bid === "gotoDesk"); A.cat.crtApproach = (bid === "gotoCrt");
      return;
    }
  }
  if (bid === "gotoStool" && !A.cat.onStool && !A.cat.onDesk && !A.cat.onCrt) {
    const d = Math.hypot(A.cat.x - A.STOOL.x, A.cat.z - A.STOOL.z);
    if (d < 0.85 && d > A.STOOL.r + 0.12) {
      A.cat.st = "crouch"; A.cat.crouch = 0; A.cat.until = now + 360;
      A.cat.yaw = Math.atan2(A.STOOL.x - A.cat.x, A.STOOL.z - A.cat.z);
      return;
    }
    const ang = Math.atan2(A.cat.z - A.STOOL.z, A.cat.x - A.STOOL.x);
    let ax = A.STOOL.x + Math.cos(ang) * 0.56, az = A.STOOL.z + Math.sin(ang) * 0.56;
    if (!A.walkable(ax, az)) { ax = A.STOOL.x - 0.56; az = A.STOOL.z; }
    if (A.walkable(ax, az)) {
      A.cat.tx = ax; A.cat.tz = az; A.cat.st = "walk"; A.cat.stoolApproach = true; return;
    }
  }
  // Fallback / wander on floor (or sit if perched and chosen action wasn't applicable)
  if (A.cat.onStool || A.cat.onDesk || A.cat.onCrt) {
    A.cat.st = "sit"; A.cat.speed = 0; A.cat.until = now + durMs; return;
  }
  const t = randomTarget();
  A.cat.tx = t[0]; A.cat.tz = t[1]; A.cat.st = "walk"; A.cat.stoolApproach = false;
  A.cat.deskApproach = false; A.cat.crtApproach = false;
}

// cp96: hop-out recovery. If the resting cat is ever in an invalid spot, hop to the nearest valid one.
let _recoverSince = 0;
function _recoveryCheck(dt, now) {
  const BND = window.YDTB_CAT_BOUNDS;
  const st = A.cat.st;
  if (!BND || A.grab || st === "held" || st === "air" || st === "jump" || st === "crouch") { _recoverSince = 0; return false; }
  const c = BND.checkCatPosition(A.cat.x, A.cat.z, A.cat.y, { resting: true });
  if (c.valid) { _recoverSince = 0; return false; }
  if (!_recoverSince) { _recoverSince = now; return false; }
  if (now - _recoverSince < 700) return false;
  _recoverSince = 0;
  const s = BND.nearestValidCatSpot(A.cat.x, A.cat.z, A.cat.y);
  A.cat.onStool = false; A.cat.onDesk = false; A.cat.onCrt = false;
  A.cat.deskApproach = false; A.cat.crtApproach = false; A.cat.stoolApproach = false;
  A.cat.st = "jump";
  A.cat.jump = { t: 0, T: 0.5, sx: A.cat.x, sy: A.cat.y, sz: A.cat.z, ex: s.x, ey: s.y, ez: s.z, peak: Math.max(A.cat.y, s.y) + 0.22, toStool: false, toDesk: s.surface === "desk", toCrt: s.surface === "crt" };
  A.cat.yaw = Math.atan2(s.x - A.cat.x, s.z - A.cat.z);
  return true;
}

function aiStep(dt, now) {
  if (_recoveryCheck(dt, now)) return;
  if (A.catBrain) {
    A.catBrain.step(dt, _syncCatBrainCtx());
    const ts = A.catBrain.getTimeScale();
    if (ts > 1 && (A.cat.st === "sit" || A.cat.st === "idle" || A.cat.st === "stand" || A.cat.st === "sleep")) {
      A.cat.until -= (ts - 1) * dt * 1000;
    }
  }
  if (A.cat.st === "walk") {
    const dx = A.cat.tx - A.cat.x, dz = A.cat.tz - A.cat.z, d = Math.hypot(dx, dz);
    const want = Math.atan2(dx, dz);
    A.cat.yaw += A.clamp(angDiff(A.cat.yaw, want), -4.8 * dt, 4.8 * dt);
    const sp = 0.64 * Math.min(1, Math.max(0.28, d / 0.4));
    if (d < 0.06) { arrive(now); return; }
    const step = Math.min(d, sp * dt);
    const nx = A.cat.x + dx / d * step, nz = A.cat.z + dz / d * step;
    if (A.walkable(nx, nz) || (A.cat.stoolApproach && Math.hypot(nx - A.STOOL.x, nz - A.STOOL.z) > A.STOOL.r - 0.02)) {
      A.cat.x = nx; A.cat.z = nz;
    } else { arrive(now); return; }
    A.cat.ph += step / 0.17;
    A.cat.speed = sp;
  } else if (A.cat.st === "crouch") {
    A.cat.crouch = Math.min(1, A.cat.crouch + dt * 3.5);
    if (now >= A.cat.until) {
      A.cat.st = "jump";
      const goal = A.cat.jumpGoal; A.cat.jumpGoal = null;
      if (goal === "crtFromDesk") {
        A.cat.jump = { t: 0, T: 0.50, sx: A.cat.x, sy: A.DESK.h, sz: A.cat.z, ex: A.CRT_TOP_C.x, ey: A.CRT_TOP_Y, ez: A.CRT_TOP_C.z, peak: A.CRT_TOP_Y + 0.16, toStool: false, toCrt: true };
      } else if (goal === "crt") {
        A.cat.jump = { t: 0, T: 0.62, sx: A.cat.x, sy: 0, sz: A.cat.z, ex: A.CRT_TOP_C.x, ey: A.CRT_TOP_Y, ez: A.CRT_TOP_C.z, peak: A.CRT_TOP_Y + 0.30, toStool: false, toCrt: true };
      } else if (goal === "desk") {
        const spot = A.nearestClearDeskSpot(-A.XW + 0.36, A.cat.z < 2.78 ? 2.26 : 3.29);
        A.cat.jump = { t: 0, T: 0.52, sx: A.cat.x, sy: 0, sz: A.cat.z, ex: spot[0], ey: A.DESK.h, ez: spot[1], peak: A.DESK.h + 0.30, toStool: false, toDesk: true };
      } else {
        A.cat.jump = { t: 0, T: 0.48, sx: A.cat.x, sy: 0, sz: A.cat.z, ex: A.STOOL.x, ey: A.STOOL.h, ez: A.STOOL.z, peak: A.STOOL.h + 0.34, toStool: true };
      }
      A.cat.crouch = 0;
    }
  } else if (A.cat.st === "jump") {
    const j = A.cat.jump;
    j.t += dt;
    const u = Math.min(1, j.t / j.T);
    A.cat.x = A.lerp(j.sx, j.ex, u);
    A.cat.z = A.lerp(j.sz, j.ez, u);
    const lin = A.lerp(j.sy, j.ey, u);
    A.cat.y = lin + 4 * u * (1 - u) * (j.peak - Math.max(j.sy, j.ey) * 0.5 - (j.sy + j.ey) * 0.25);
    if (j.fromStool) {
      // C1-19: hold the perched heading until u = 0.60 (tail still above the stool seat and the body well
      // left of the stool), then smoothly turn to face the landing direction before touchdown.
      const kT = A.clamp((u - 0.60) / 0.40, 0, 1);
      const sT = kT * kT * (3 - 2 * kT);
      A.cat.yaw = j.yaw0 + angDiff(j.yaw0, j.yaw1) * sT;
    }
    if (u >= 1) {
      A.cat.y = j.ey; A.cat.onStool = !!j.toStool; A.cat.onDesk = !!j.toDesk; A.cat.onCrt = !!j.toCrt; A.cat.jump = null;
      A.cat.st = "sit"; A.cat.sq = now;
      A.cat.until = now + ((A.cat.onStool || A.cat.onDesk || A.cat.onCrt) ? 4000 + Math.random() * 3500 : 1400 + Math.random() * 1800);
      if (A.cat.onCrt) A.cat.yaw = Math.PI * 0.5;
      if (A.cat.onStool) A.cat.yaw = Math.PI * 0.45 + (Math.random() - 0.5) * 0.6;
      sndAptImpact(0.22);
      if (A.catBrain) A.catBrain.notifyEvent("land", 1);
    }
  } else if (A.cat.st === "sit" || A.cat.st === "idle" || A.cat.st === "stand") {
    if (Math.random() < dt * 0.25) A.cat.earTw = now;
    if (Math.random() < dt * 0.14) A.cat.headTilt = now;
    if (now >= A.cat.until || (A.catBrain && A.catBrain.hasPendingForce())) {
      pickNext(now);
    }
  } else if (A.cat.st === "sleep") {
    if (now >= A.cat.until || (A.catBrain && A.catBrain.hasPendingForce())) pickNext(now);
  }
}

function catFootScreen() { return A.proj([A.cat.x, A.cat.y, A.cat.z]); }

function catScreenBox() {
  const f = A.proj([A.cat.x, A.cat.y, A.cat.z]);
  const top = A.proj([A.cat.x, A.cat.y + 0.38, A.cat.z]);
  const mid = A.proj([A.cat.x, A.cat.y + 0.15, A.cat.z]);
  const rx = Math.abs(A.proj([A.cat.x + 0.20, A.cat.y + 0.15, A.cat.z]).x - mid.x);
  const rz = Math.abs(A.proj([A.cat.x, A.cat.y + 0.15, A.cat.z + 0.20]).x - mid.x);
  const r = Math.max(rx, rz);
  const w = Math.max(24, r * 2.2), h = Math.max(24, Math.abs(f.y - top.y) * 1.15);
  return { x0: f.x - w / 2, x1: f.x + w / 2, y0: f.y - h, y1: f.y + 6 };
}

function hitCat(p) {
  if (A.view !== "room" || A.camAnim) return false;
  const b = A.catScreenBox();
  // Pass 16: generous catch radius while the cat is airborne (mid-air catching), slightly larger pad
  // while it is perched on the stool so the stool/seat never steals the grab.
  const air = A.cat.st === "air" || A.cat.air;
  const padX = air ? 26 : (A.cat.onStool ? 14 : 6);
  const padY = air ? 26 : (A.cat.onStool ? 14 : 6);
  if (p.x >= b.x0 - padX && p.x <= b.x1 + padX && p.y >= b.y0 - padY && p.y <= b.y1 + padY) return true;
  if (air) {
    const c = A.proj([A.cat.x, A.cat.y + 0.16, A.cat.z]);
    if (Math.hypot(p.x - c.x, p.y - c.y) <= 44) return true;
  }
  return false;
}

function hitWindowCat(p) {
  if (A.view !== "window" || A.camAnim || !A.cat.onStool) return false;
  if (A.stepBackRect && A.hitRect(A.stepBackRect, p)) return false;
  const b = A.catScreenBox();
  return p.x >= b.x0 - 16 && p.x <= b.x1 + 16 && p.y >= b.y0 - 14 && p.y <= b.y1 + 12;
}

function spawnPetMotes(x, y, count) {
  for (let i = 0; i < count; i++) {
    A.petMotes.push({
      x: x + (Math.random() - 0.5) * 28,
      y: y - 8 + (Math.random() - 0.5) * 14,
      vx: (Math.random() - 0.5) * 18,
      vy: -24 - Math.random() * 18,
      life: 0,
      maxLife: 1.55 + Math.random() * 0.55,
      kind: i % 2 === 0 ? "heart" : "spark",
      sz: i % 2 === 0 ? (5.8 + Math.random() * 2.2) : (3.4 + Math.random() * 1.8)
    });
  }
}

function drawPetEffects(dt) {
  tickRealPurrFade(dt);
  // Smooth petting spring decay when not actively stroking
  if (!A.petGrab) A.cat.petTarget = Math.max(0, A.cat.petTarget - dt * 1.35);
  const k = A.petGrab ? 11.0 : 4.2;
  A.cat.petAmt += (A.cat.petTarget - A.cat.petAmt) * Math.min(1, dt * k);
  if (A.cat.petAmt < 0.002 && !A.petGrab) A.cat.petAmt = 0;

  // Pass 10: petting stroke-trail effect removed (motes, cat response & real purr kept)

  // Update & draw subtle warm floating hearts & sparkles
  if (A.petMotes.length > 0) {
    A.ctx.save();
    for (let i = A.petMotes.length - 1; i >= 0; i--) {
      const m = A.petMotes[i];
      m.life += dt;
      if (m.life >= m.maxLife) { A.petMotes.splice(i, 1); continue; }
      m.x += m.vx * dt + Math.sin(m.life * 6.5 + i) * 6 * dt;
      m.y += m.vy * dt;
      const u = m.life / m.maxLife;
      const alpha = u < 0.18 ? (u / 0.18) : (1 - (u - 0.18) / 0.82);
      const s = m.sz * (0.8 + 0.35 * Math.sin(u * Math.PI));
      if (m.kind === "heart") {
        A.ctx.save();
        A.ctx.translate(m.x, m.y);
        A.ctx.fillStyle = "rgba(255, 122, 148, " + (alpha * 0.92).toFixed(3) + ")";
        A.ctx.strokeStyle = "rgba(110, 28, 42, " + (alpha * 0.65).toFixed(3) + ")";
        A.ctx.lineWidth = 1.0;
        A.ctx.beginPath();
        A.ctx.moveTo(0, s * 0.38);
        A.ctx.bezierCurveTo(-s, -s * 0.32, -s * 0.58, -s * 1.18, 0, -s * 0.44);
        A.ctx.bezierCurveTo(s * 0.58, -s * 1.18, s, -s * 0.32, 0, s * 0.38);
        A.ctx.fill();
        A.ctx.stroke();
        A.ctx.restore();
      } else {
        A.ctx.fillStyle = "rgba(255, 228, 132, " + (alpha * 0.92).toFixed(3) + ")";
        A.ctx.strokeStyle = "rgba(130, 82, 20, " + (alpha * 0.55).toFixed(3) + ")";
        A.ctx.lineWidth = 0.8;
        A.ctx.beginPath();
        A.ctx.moveTo(m.x, m.y - s);
        A.ctx.lineTo(m.x + s * 0.34, m.y - s * 0.34);
        A.ctx.lineTo(m.x + s, m.y);
        A.ctx.lineTo(m.x + s * 0.34, m.y + s * 0.34);
        A.ctx.lineTo(m.x, m.y + s);
        A.ctx.lineTo(m.x - s * 0.34, m.y + s * 0.34);
        A.ctx.lineTo(m.x - s, m.y);
        A.ctx.lineTo(m.x - s * 0.34, m.y - s * 0.34);
        A.ctx.closePath();
        A.ctx.fill();
        A.ctx.stroke();
      }
    }
    A.ctx.restore();
  }
}

function worldToAp(x, y, z) {
  const f = A.proj([x, 0, z]);
  const p = A.proj([x, y, z]);
  const sc = A.sScale(f.y);
  return { sx: f.x, zy: f.y, ha: Math.max(0, (f.y - p.y) / sc) };
}

function apToWorld(ap) {
  const g = A.unprojFloor(ap.sx, ap.zy);
  if (!g) return null;
  const sc = A.sScale(ap.zy);
  const targetY = ap.zy - ap.ha * sc;
  const wy = Math.max(0, A.heightForScreenY(g.x, g.z, targetY));
  return { x: g.x, y: wy, z: g.z };
}

// cp96: held/air body clearances come from getBodyMetrics() (rig poses), not hard-coded sizes.
const CEIL_MARGIN = 0.07; // keeps the held ears below the canopy underside (YC - 0.03)
function _bm() { try { return typeof window.getBodyMetrics === "function" ? window.getBodyMetrics() : null; } catch (_) { return null; } }
function heldCeilDrop() { const m = _bm(); return (m && m.heldTop > 0 ? m.heldTop : 0.37) + CEIL_MARGIN; }
function airCeilDrop() { const m = _bm(); return (m && m.airTop > 0 ? m.airTop : 0.39) + CEIL_MARGIN; }
function bodyCapsuleR() { const m = _bm(); return m && m.capsuleRadius > 0 ? m.capsuleRadius : 0.09; }
// Wall margin for the carry ray: at least the body capsule radius (oriented tail clearance is applied after).
function carryMargin() { return Math.max(0.10, bodyCapsuleR()); }
Object.defineProperty(A, "CARRY_MARGIN", { get: carryMargin, set: function () {}, configurable: true, enumerable: true });

function catClearWalls(nearZ) {
  const ax = A.ZB - A.ZCH, az = A.XW - A.XB, len = Math.hypot(ax, az);
  return [
    (x, z) => x + A.XW,
    (x, z) => A.XW - x,
    (x, z) => A.ZB - z,
    (x, z) => z - nearZ,
    (x, z) => ((A.XW - x) * ax - (z - A.ZCH) * az) / len,
    (x, z) => ((A.XW + x) * ax - (z - A.ZCH) * az) / len
  ];
}

const CAT_WALL_N = (() => {
  const ax = A.ZB - A.ZCH, az = A.XW - A.XB, len = Math.hypot(ax, az);
  return [[1, 0], [-1, 0], [0, -1], [0, 1], [-ax / len, -az / len], [ax / len, -az / len]];
})();

const HELD_SUPPORT = [0.1008,0.1372,0.171,0.1998,0.2249,0.2461,0.2602,0.2663,0.2643,0.2577,0.2643,0.2663,0.2602,0.2461,0.2249,0.1998,0.171,0.1372,0.1008,0.118,0.1496,0.2019,0.2485,0.2878,0.3186,0.3403,0.3531,0.3596,0.3564,0.3428,0.3192,0.2878,0.2485,0.2019,0.1496,0.118];

const AIR_SUPPORT = [0.4147,0.415,0.4141,0.4157,0.4066,0.386,0.3608,0.3372,0.3165,0.292,0.3165,0.3372,0.3608,0.386,0.4066,0.4157,0.4141,0.415,0.4147,0.4433,0.4808,0.5037,0.5118,0.5119,0.5012,0.491,0.4814,0.4603,0.4814,0.491,0.5012,0.5119,0.5118,0.5037,0.4808,0.4433];

const SUPPORT_PAD = 0.02;

function catSupport(table, yaw, ox, oz) {
  // outward wall direction (ox, oz) expressed in the cat's local frame
  const cy = Math.cos(yaw || 0), sy = Math.sin(yaw || 0);
  const lx = cy * ox - sy * oz, lz = sy * ox + cy * oz;
  let a = Math.atan2(lz, lx) / (Math.PI * 2) * 36;
  if (a < 0) a += 36;
  const i0 = Math.floor(a) % 36, i1 = (i0 + 1) % 36;
  return Math.max(table[i0], table[i1]) + SUPPORT_PAD;
}

function catOrientClear(x, z, yaw, table, nearZ) {
  const walls = catClearWalls(nearZ);
  let px = x, pz = z, hx = 0, hz = 0;
  for (let it = 0; it < 12; it++) {
    let moved = false;
    for (let i = 0; i < walls.length; i++) {
      const nx = CAT_WALL_N[i][0], nz = CAT_WALL_N[i][1];
      const need = catSupport(table, yaw, -nx, -nz);
      const d = walls[i](px, pz);
      if (d < need - 1e-7) {
        const push = need - d;
        px += nx * push; pz += nz * push;
        hx += nx; hz += nz; moved = true;
      }
    }
    if (!moved) break;
  }
  return [px, pz, hx, hz];
}

function carryRayPoint(sx, sy) {
  const nx = (sx - A.CX) / A.FX, ny = (A.CY - sy) / A.FY;
  const d = [
    A.B.r[0] * nx + A.B.u[0] * ny + A.B.f[0],
    A.B.r[1] * nx + A.B.u[1] * ny + A.B.f[1],
    A.B.r[2] * nx + A.B.u[2] * ny + A.B.f[2]
  ];
  // Pass 17: intersect the pointer ray with EVERY interior boundary (floor, ceiling, left/right/back/front
  // walls and both 45-degree chamfers) and take the nearest positive hit. The old code took the floor plane
  // first whenever the ray pointed slightly downward, which for the window area landed far outside the room
  // and got shoved into the back-right chamfer corner (invisible wall over the window).
  const m = A.CARRY_MARGIN;
  let best = null, kind = null;
  const consider = (t, k) => { if (t > 1e-4 && (best === null || t < best)) { best = t; kind = k; } };
  if (d[1] < -1e-6) consider(-A.cam.y / d[1], "floor");
  if (d[1] > 1e-6) consider((A.YC - heldCeilDrop() - A.cam.y) / d[1], "ceil");
  if (d[0] > 1e-6) consider((A.XW - m - A.cam.x) / d[0], "wall");
  if (d[0] < -1e-6) consider((-A.XW + m - A.cam.x) / d[0], "wall");
  if (d[2] > 1e-6) consider((A.ZB - m - A.cam.z) / d[2], "wall");
  if (d[2] < -1e-6) consider((A.ZF + m - A.cam.z) / d[2], "wall");
  {
    const ax = A.ZB - A.ZCH, az = A.XW - A.XB, len = Math.hypot(ax, az);
    // right chamfer: (XW - x) * ax - (z - ZCH) * az = m * len
    const denR = d[0] * ax + d[2] * az;
    if (Math.abs(denR) > 1e-9) consider(((A.XW - A.cam.x) * ax - (A.cam.z - A.ZCH) * az - m * len) / denR, "chamferR");
    // left chamfer: (XW + x) * ax - (z - ZCH) * az = m * len
    const denL = -d[0] * ax + d[2] * az;
    if (Math.abs(denL) > 1e-9) consider(((A.XW + A.cam.x) * ax - (A.cam.z - A.ZCH) * az - m * len) / denL, "chamferL");
  }
  if (best === null) return null;
  const hx = A.cam.x + d[0] * best, hy = A.cam.y + d[1] * best, hz = A.cam.z + d[2] * best;
  // A chamfer/back hit is only valid on that wall's own span; if the nearest plane hit lies outside the room
  // polygon (e.g. the infinite chamfer plane beyond a corner) fall back to the clamped room push.
  return { x: hx, y: hy, z: hz, floor: kind === "floor", kind, t: best, dir: d };
}

function bumpCatOffStool(wx, wy, wz) {
  const srad = A.STOOL.r + 0.15;
  const sdx = wx - A.STOOL.x, sdz = wz - A.STOOL.z;
  const sd = Math.hypot(sdx, sdz);
  let nnx = sd > 1e-4 ? sdx / sd : -1, nnz = sd > 1e-4 ? sdz / sd : 0;
  // Prefer pushing into the room (-X) if the outward vector would hit the right wall
  const cands = [
    [A.STOOL.x + nnx * srad, A.STOOL.z + nnz * srad, nnx, nnz],
    [A.STOOL.x - srad, A.STOOL.z, -1, 0],
    [A.STOOL.x - srad * 0.78, A.STOOL.z - srad * 0.65, -0.78, -0.65],
    [A.STOOL.x - srad * 0.78, A.STOOL.z + srad * 0.65, -0.78, 0.65]
  ];
  let px = A.STOOL.x - srad, pz = A.STOOL.z, ox = -1, oz = 0;
  for (const c of cands) {
    if (A.inRoom(c[0], c[1], A.CARRY_MARGIN) && c[0] <= A.XW - A.CARRY_MARGIN && c[1] >= A.ZF + A.CARRY_MARGIN && c[1] <= A.ZB - A.CARRY_MARGIN) {
      px = c[0]; pz = c[1]; ox = c[2]; oz = c[3]; break;
    }
  }
  const py = A.clamp(wy, 0.08, A.STOOL.h - 0.08);
  A.cat.x = px; A.cat.y = py; A.cat.z = pz;
  A.cat.onStool = false;
  A.grab = null;
  A.cat.faceClose = 0;
  const ap = A.worldToAp(A.cat.x, A.cat.y, A.cat.z);
  A.cat.st = "air"; A.cat.air = true;
  A.cat.ap = {
    sx: ap.sx, zy: ap.zy, ha: ap.ha,
    vx: A.clamp(ox * 135, -180, 180),
    vz: A.clamp(oz * 75, -90, 90),
    vh: 85
  };
  A.cat.spin = 0;
  A.cat.spinV = ox < 0 ? -0.18 : 0.18;
  sndAptImpact(0.38);
}

function bumpCatOffDesk(px, py, pz, ox, oz) {
  let bx = A.clamp(px, -(A.XW - A.CARRY_MARGIN), A.XW - A.CARRY_MARGIN);
  let bz = A.clamp(pz, A.ZF + A.CARRY_MARGIN, A.ZB - A.CARRY_MARGIN);
  if (!A.inRoom(bx, bz, A.CARRY_MARGIN)) {
    const q = A.nearestWallPush(bx, bz, A.CARRY_MARGIN);
    bx = q[0]; bz = q[1];
  }
  A.cat.x = bx; A.cat.y = A.clamp(py, 0.08, A.YC - heldCeilDrop()); A.cat.z = bz;
  A.cat.onStool = false; A.cat.onDesk = false; A.cat.onCrt = false;
  A.grab = null;
  const ap = A.worldToAp(A.cat.x, A.cat.y, A.cat.z);
  A.cat.st = "air"; A.cat.air = true;
  A.cat.ap = {
    sx: ap.sx, zy: ap.zy, ha: ap.ha,
    vx: A.clamp(ox * 140, -180, 180),
    vz: A.clamp(oz * 80, -95, 95),
    vh: 80
  };
  A.cat.spin = 0;
  A.cat.spinV = ox >= 0 ? 0.18 : -0.18;
  sndAptImpact(0.38);
}

function placeHeldRoom(p, isInitialGrab) {
  // cp99: surface grab lives in js/apt/cat-grab.js. threeBand keeps this older carry path.
  const _gs = window.YDTB_CAT_TEST_SETTINGS;
  if (window.YDTB_CAT_GRAB && (!_gs || _gs.grabMode !== "threeBand")) return window.YDTB_CAT_GRAB.place(p, isInitialGrab);
  if (!p || !A.grab) return;
  if (A.grab && A.grab.inspect) return;
  if (A.grab) A.grab.lastP = { x: p.x, y: p.y };
  const sx = A.clamp(p.x + (A.grab && A.grab.anchorX ? A.grab.anchorX : 0), 0, A.LW);
  const sy = A.clamp(p.y + (A.grab ? A.grab.dy : 0), 0, A.LH);
  const g = carryRayPoint(sx, sy);
  if (!g) return;
  const d = g.dir;

  // Pass 19: Continuous carry-depth plane + Combo 1 (Pull-to-Face) + Combo 2 (Wheel/Pinch Z)
  const zMin = Math.max(A.ZF + 0.28, A.cam.z + 0.62);
  const zMax = A.ZB - 0.35;
  if (A.grab && A.grab.carryZ == null) {
    A.grab.carryZ = A.clamp(A.cat.z, zMin, zMax);
    A.grab.lifted = A.cat.y > 0.06 || !!A.grab.pickedFromStool || !!A.grab.pickedFromDesk;
  }

  let carryZ = A.grab ? A.grab.carryZ : A.clamp(A.cat.z, zMin, zMax);
  let tPlane = d[2] > 1e-5 ? (carryZ - A.cam.z) / d[2] : Infinity;
  let pyPlane = (tPlane > 0.15 && isFinite(tPlane)) ? (A.cam.y + d[1] * tPlane) : g.y;
  let pxPlane = (tPlane > 0.15 && isFinite(tPlane)) ? (A.cam.x + d[0] * tPlane) : g.x;

  const floorInRoom = g.floor && A.inRoom(g.x, g.z, A.CARRY_MARGIN);
  const zManual = A.grab && A.grab.manualZ;
  let wx, wy, wz, hitT;

  if (!zManual && floorInRoom && ((A.grab && !A.grab.lifted && pyPlane <= 0.14) || g.t <= tPlane + 1e-4)) {
    wx = g.x;
    wz = g.z;
    wy = 0;
    hitT = g.t;
    if (A.grab) {
      const targetFloorZ = A.clamp(wz, zMin, zMax);
      A.grab.carryZ = A.clamp(A.grab.carryZ + A.clamp((targetFloorZ - A.grab.carryZ) * 0.45, -0.14, 0.14), zMin, zMax);
      A.grab.lifted = false;
    }
  } else {
    if (A.grab) A.grab.lifted = true;
    // Wide continuous smoothstep easing toward STOOL.z (0.95 m falloff) & Desk Z span — zero hard cliff!
    if (A.grab && !zManual && pyPlane >= 0.12) {
      const dxStool = Math.abs(pxPlane - A.STOOL.x);
      const uS = A.clamp(1 - dxStool / 0.95, 0, 1);
      const wS = uS * uS * (3 - 2 * uS);
      if (wS > 0.001) {
        const dzStep = A.clamp((A.STOOL.z - A.grab.carryZ) * (0.22 * wS), -0.10, 0.10);
        A.grab.carryZ = A.clamp(A.grab.carryZ + dzStep, zMin, zMax);
      }
      // Gentle Z guidance when approaching left computer desk from front/back
      const dxDesk = Math.max(0, pxPlane - A.DESK_X1);
      const uD = A.clamp(1 - dxDesk / 0.85, 0, 1);
      const wD = uD * uD * (3 - 2 * uD);
      if (wD > 0.001 && (A.grab.carryZ < A.DESK.z1 + 0.15 || A.grab.carryZ > A.DESK.z2 - 0.15)) {
        const targetDZ = A.clamp(A.grab.carryZ, A.DESK.z1 + 0.22, A.DESK.z2 - 0.22);
        A.grab.carryZ = A.clamp(A.grab.carryZ + A.clamp((targetDZ - A.grab.carryZ) * (0.20 * wD), -0.10, 0.10), zMin, zMax);
      }
      carryZ = A.grab.carryZ;
      tPlane = d[2] > 1e-5 ? (carryZ - A.cam.z) / d[2] : Infinity;
    }
    hitT = (tPlane > 0.15 && tPlane < g.t) ? tPlane : g.t;
    wx = A.cam.x + d[0] * hitT;
    wy = A.cam.y + d[1] * hitT;
    wz = A.cam.z + d[2] * hitT;
    if (A.grab && !zManual && hitT === g.t && g.kind === "wall") {
      const wallZ = A.clamp(wz, zMin, zMax);
      A.grab.carryZ = A.clamp(A.grab.carryZ + A.clamp((wallZ - A.grab.carryZ) * 0.25, -0.10, 0.10), zMin, zMax);
    }
    if (wy <= 0.02 && floorInRoom && A.grab && !zManual) A.grab.lifted = false;
  }

  A.cat.faceClose = 0;

  if (!A.inRoom(wx, wz, A.CARRY_MARGIN)) {
    const q = A.nearestWallPush(wx, wz, A.CARRY_MARGIN);
    wx = q[0]; wz = q[1];
  }
  wx = A.clamp(wx, -(A.XW - A.CARRY_MARGIN), A.XW - A.CARRY_MARGIN);
  wz = A.clamp(wz, A.ZF + A.CARRY_MARGIN, A.ZB - A.CARRY_MARGIN);
  wy = A.clamp(wy, 0, A.YC - heldCeilDrop());
  // C1-17: oriented held clearance — body half-width plus the rear tail tip against every wall/chamfer.
  {
    const oc = catOrientClear(wx, wz, A.cat.yaw, HELD_SUPPORT, A.ZF);
    wx = oc[0]; wz = oc[1];
  }

  // Obstacle bump-out-of-grip checks (skipped during initial grab grace or close-to-face mode)
  const grace = isInitialGrab || (A.grab && (A.grab.pickedFromStool || A.grab.pickedFromDesk) && (performance.now() - A.grab.startedAt < 220));
  if (!grace) {
    // 1) Stool lower-body / legs bump
    const bumpR = A.STOOL.r + 0.13;
    const sd = Math.hypot(wx - A.STOOL.x, wz - A.STOOL.z);
    let rayCylHit = null;
    const dXZ2 = d[0] * d[0] + d[2] * d[2];
    if (dXZ2 > 1e-8) {
      const tCyl = ((A.STOOL.x - A.cam.x) * d[0] + (A.STOOL.z - A.cam.z) * d[2]) / dXZ2;
      if (tCyl > 1e-4 && tCyl < hitT + 0.05) {
        const cx = A.cam.x + d[0] * tCyl, cy = A.cam.y + d[1] * tCyl, cz = A.cam.z + d[2] * tCyl;
        const cd = Math.hypot(cx - A.STOOL.x, cz - A.STOOL.z);
        rayCylHit = { x: cx, y: cy, z: cz, d: cd, t: tCyl };
      }
    }
    const directBump = sd < bumpR && wy < A.STOOL.h - 0.12;
    const rayBump = rayCylHit && rayCylHit.t < hitT - 0.02 && rayCylHit.d < A.STOOL.r + 0.11 && rayCylHit.y < A.STOOL.h - 0.12 && rayCylHit.y >= -0.05;
    if (directBump || rayBump) {
      const bx = directBump ? wx : rayCylHit.x;
      const by = directBump ? wy : Math.max(0.08, rayCylHit.y);
      const bz = directBump ? wz : rayCylHit.z;
      bumpCatOffStool(bx, by, bz);
      return;
    }

    // 2) Solid CRT Monitor + Desktop Chassis bump
    // Pass 20: above the CRT top -> smooth perch instead of bump (handled below)
    const overTop = wy >= A.CRT_TOP_Y - 0.12 && A.overCrtTop(wx, wz, 0.10);
    if (!overTop && A.inCrtFootprint(wx, wz, 0.10) && wy >= A.DESK.h - 0.05 && wy <= A.CRT_BOX.y1 + 0.06) {
      const q = pushOutOfRect(wx, wz, A.CRT_BOX.x0, A.CRT_BOX.x1, A.CRT_BOX.z0, A.CRT_BOX.z1, 0.13);
      bumpCatOffDesk(q[0], Math.max(wy, A.DESK.h + 0.05), q[1], q[2], q[3]);
      return;
    }
    // 3) Solid Desk tabletop slab & apron edge bump (between under-desk clearance and top surface)
    if (A.inDeskFootprint(wx, wz, 0.10) && wy >= A.DESK_UNDER_Y - 0.24 && wy < A.DESK.h - 0.08) {
      const q = pushOutOfRect(wx, wz, A.DESK_X0, A.DESK_X1, A.DESK.z1, A.DESK.z2, 0.13);
      bumpCatOffDesk(q[0], wy, q[1], q[2], q[3]);
      return;
    }
    // 4) Solid Desk legs & under-desk PC tower bump
    const hitLeg = wy < A.DESK_UNDER_Y - 0.10 ? hitsUnderDeskSolid(wx, wz, 0.11, wy) : null;
    if (hitLeg) {
      const q = pushOutOfRect(wx, wz, hitLeg.x0, hitLeg.x1, hitLeg.z0, hitLeg.z1, 0.14);
      bumpCatOffDesk(q[0], Math.max(0.08, wy), q[1], q[2], q[3]);
      return;
    }
  }

  // Gentle clearance above stool seat top & clear desk tabletop
  if (Math.hypot(wx - A.STOOL.x, wz - A.STOOL.z) < A.STOOL.r + 0.14 && wy >= A.STOOL.h - 0.10) {
    wy = Math.max(wy, A.STOOL.h);
  }
  if (isClearDeskTop(wx, wz) && wy >= A.DESK.h - 0.08) {
    wy = Math.max(wy, A.DESK.h);
  }
  // Pass 20: smooth CRT-top perch — ease the held cat over the warm monitor top (like the stool seat)
  if (wy >= A.CRT_TOP_Y - 0.12 && A.overCrtTop(wx, wz, 0.10)) {
    const dxT = wx - A.CRT_TOP_C.x, dzT = wz - A.CRT_TOP_C.z;
    const dT = Math.hypot(dxT / 0.20, dzT / 0.32);
    const wT = 1 - 0.45 * A.clamp(dT, 0, 1);
    wx = wx + (A.CRT_TOP_C.x - wx) * wT * 0.6;
    wz = wz + (A.CRT_TOP_C.z - wz) * wT * 0.45;
    wy = Math.max(wy, A.CRT_TOP_Y);
    const oc2 = catOrientClear(wx, wz, A.cat.yaw, HELD_SUPPORT, A.ZF);
    wx = oc2[0]; wz = oc2[1];
  }
  A.cat.x = wx; A.cat.z = wz; A.cat.y = wy;
  A.cat.onStool = false;
  A.cat.onDesk = false;
}

function releaseCat() {
  if (!A.grab) return;
  if (window.YDTB_CAT_GRAB && window.YDTB_CAT_GRAB.beforeRelease) window.YDTB_CAT_GRAB.beforeRelease();
  const h = A.grab.hist, a = h[0], b = h[h.length - 1];
  const dt = Math.max(0.016, (b.t - a.t) / 1000);
  let vx = (b.x - a.x) / dt, vy = (b.y - a.y) / dt;
  let sp = Math.hypot(vx, vy);
  if (window.YDTB_CAT_THROW) {
    const adj = window.YDTB_CAT_THROW.releaseVelocity(A.grab, vx, vy, sp);
    vx = adj.vx; vy = adj.vy; sp = adj.sp;
  }
  A.grab = null;
  // cp96: releasing over the unreachable gap behind the monitor/computer -> nearest valid desk/floor spot
  const BND = window.YDTB_CAT_BOUNDS;
  if (BND && BND.isNoDropZone(A.cat.x, A.cat.z, A.cat.y)) {
    const s = BND.nearestValidCatSpot(A.cat.x, A.cat.z, A.cat.y);
    A.cat.x = s.x; A.cat.z = s.z;
    A.settle(performance.now(), false, s.surface === "desk", s.surface === "crt");
    return;
  }
  const ap = A.worldToAp(A.cat.x, A.cat.y, A.cat.z);
  const sc = A.sScale(ap.zy), dsc = A.sDeriv();
  const dz = A.clamp(vy * 0.45, -240, 240);
  const gentleOverStool = sp <= 95 && Math.hypot(A.cat.x - A.STOOL.x, A.cat.z - A.STOOL.z) <= A.STOOL.r + 0.15 && A.cat.y >= A.STOOL.h - 0.15 && A.cat.y <= A.STOOL.h + 0.48;
  const gentleOverDesk = sp <= 95 && A.inDeskFootprint(A.cat.x, A.cat.z, 0.08) && !A.inCrtFootprint(A.cat.x, A.cat.z, 0.05) && A.cat.y >= A.DESK.h - 0.12 && A.cat.y <= A.DESK.h + 0.48;
  const gentleOverCrt = sp <= 95 && A.overCrtTop(A.cat.x, A.cat.z, 0.10) && A.cat.y >= A.CRT_TOP_Y - 0.12 && A.cat.y <= A.CRT_TOP_Y + 0.48;
  if (gentleOverCrt) {
    A.settle(performance.now(), false, false, true);
  } else if (gentleOverStool) {
    A.settle(performance.now(), true, false);
  } else if (gentleOverDesk) {
    A.settle(performance.now(), false, true);
  } else if (sp > 90 || ap.ha > 10) {
    A.cat.st = "air"; A.cat.air = true;
    A.cat.ap = {
      sx: ap.sx, zy: ap.zy, ha: ap.ha,
      vx: A.clamp(vx * 0.72, -480, 480),
      vz: dz,
      vh: A.clamp((-vy * 0.72 + dz * (1 - ap.ha * dsc)) / sc, -300, 620)
    };
    A.cat.spin = 0;
    A.cat.spinV = A.clamp(vx / 380, -1, 1) * 0.28;
    sndThrow(A.clamp(sp / 500, 0.2, 1));
    if (A.catBrain) A.catBrain.notifyEvent("throw", A.clamp(sp / 500, 0.4, 1));
  } else {
    const overStool = Math.hypot(A.cat.x - A.STOOL.x, A.cat.z - A.STOOL.z) <= A.STOOL.r + 0.15 && A.cat.y >= A.STOOL.h - 0.15;
    const overCrt = A.overCrtTop(A.cat.x, A.cat.z, 0.10) && A.cat.y >= A.CRT_TOP_Y - 0.12;
    const overDesk = !overStool && !overCrt && A.inDeskFootprint(A.cat.x, A.cat.z, 0.08) && !A.inCrtFootprint(A.cat.x, A.cat.z, 0.05) && A.cat.y >= A.DESK.h - 0.12;
    A.settle(performance.now(), overStool, overDesk, overCrt);
  }
}

function surfaceAt(wx, wz, wy) {
  if (A.overCrtTop(wx, wz, 0.05) && wy >= A.CRT_TOP_Y - 0.10) return { g: A.CRT_TOP_Y, stool: false, desk: false, crt: true };
  if (Math.hypot(wx - A.STOOL.x, wz - A.STOOL.z) <= A.STOOL.r + 0.08 && wy >= A.STOOL.h - 0.10) return { g: A.STOOL.h, stool: true, desk: false, crt: false };
  if (A.inDeskFootprint(wx, wz, 0.04) && !A.inCrtFootprint(wx, wz, 0.05) && wy >= A.DESK.h - 0.10) return { g: A.DESK.h, stool: false, desk: true, crt: false };
  return { g: 0, stool: false, desk: false, crt: false };
}

function settle(now, onStool, onDesk, onCrt) {
  A.cat.air = false; A.cat.ap = null; A.cat.spin = 0; A.cat.spinV = 0;
  A.cat.onCrt = false;
  if (onStool) {
    A.cat.onStool = true; A.cat.onDesk = false; A.cat.y = A.STOOL.h; A.cat.x = A.STOOL.x; A.cat.z = A.STOOL.z;
  } else if (onCrt) {
    const spot = crtTopSpot(A.cat.x, A.cat.z);
    A.cat.onStool = false; A.cat.onDesk = false; A.cat.onCrt = false; A.cat.onCrt = true; A.cat.y = A.CRT_TOP_Y; A.cat.x = spot[0]; A.cat.z = spot[1];
    A.cat.yaw = Math.PI * 0.5;
  } else if (onDesk) {
    const spot = A.nearestClearDeskSpot(A.cat.x, A.cat.z);
    A.cat.onStool = false; A.cat.onDesk = true; A.cat.onCrt = false; A.cat.y = A.DESK.h; A.cat.x = spot[0]; A.cat.z = spot[1];
  } else {
    A.cat.onStool = false; A.cat.onDesk = false; A.cat.onCrt = false; A.cat.onCrt = false; A.cat.y = 0;
    if (!A.walkable(A.cat.x, A.cat.z)) {
      let best = null, bd = 1e9;
      for (let i = 0; i < 160; i++) {
        const a = i / 160 * Math.PI * 2, r = 0.1 + (i % 8) * 0.08;
        const x = A.cat.x + Math.cos(a) * r, z = A.cat.z + Math.sin(a) * r;
        if (A.walkable(x, z)) {
          const dd = Math.hypot(x - A.cat.x, z - A.cat.z);
          if (dd < bd) { bd = dd; best = [x, z]; }
        }
      }
      if (best) { A.cat.x = best[0]; A.cat.z = best[1]; }
    }
  }
  A.cat.st = "sit";
  A.cat.until = now + ((onStool || onDesk || onCrt) ? 3500 + Math.random() * 3000 : 1200 + Math.random() * 1500);
  A.cat.landed++;
  // cp96: landed on the desk behind the monitor -> move to the nearest clear desk spot
  const BND2 = window.YDTB_CAT_BOUNDS;
  if (BND2 && A.cat.onDesk && BND2.behindMonitorZone(A.cat.x, A.cat.z, 0)) {
    const s2 = BND2.nearestValidCatSpot(A.cat.x, A.cat.z, A.cat.y);
    A.cat.x = s2.x; A.cat.z = s2.z; A.cat.y = s2.y;
    A.cat.onDesk = s2.surface === "desk";
  }
}

function airStep(dt, now) {
  const ap = A.cat.ap;
  if (!ap) return;
  ap.vh -= A.Qb * dt;
  ap.sx += ap.vx * dt; ap.zy += ap.vz * dt; ap.ha += ap.vh * dt;
  const w0 = apToWorld(ap);
  if (w0) {
    // C1-18: side/back/near wall bounces use the oriented body + rear-tail clearance (below, after furniture).
    const c1bNear = w0.z < A.NEARZ + 0.12;
    // Stool lower cylinder bounce
    {
      const sdx = w0.x - A.STOOL.x, sdz = w0.z - A.STOOL.z, sdd = Math.hypot(sdx, sdz), srad = A.STOOL.r + 0.12;
      if (sdd < srad && w0.y < A.STOOL.h - 0.06) {
        const nnx = sdd > 1e-4 ? sdx / sdd : -1, nnz = sdd > 1e-4 ? sdz / sdd : 0;
        w0.x = A.STOOL.x + nnx * srad; w0.z = A.STOOL.z + nnz * srad;
        ap.vx = (nnx < 0 ? -Math.abs(ap.vx) : Math.abs(ap.vx)) * A.J1;
        sndAptImpact(0.3);
      }
    }
    // Pass 19: Solid CRT monitor + Desk slab + Desk legs / PC tower bounce (ZERO noclipping!)
    if (A.inCrtFootprint(w0.x, w0.z, 0.10) && w0.y >= A.DESK.h - 0.04 && w0.y < A.CRT_TOP_Y - 0.10) {
      const q = pushOutOfRect(w0.x, w0.z, A.CRT_BOX.x0, A.CRT_BOX.x1, A.CRT_BOX.z0, A.CRT_BOX.z1, 0.12);
      w0.x = q[0]; w0.z = q[1];
      if (q[2] !== 0) ap.vx = (q[2] > 0 ? Math.abs(ap.vx) : -Math.abs(ap.vx)) * A.J1;
      if (q[3] !== 0) ap.vz *= -A.J1;
      sndAptImpact(0.32);
    } else if (A.inDeskFootprint(w0.x, w0.z, 0.10) && w0.y >= A.DESK_UNDER_Y - 0.22 && w0.y < A.DESK.h - 0.06) {
      const q = pushOutOfRect(w0.x, w0.z, A.DESK_X0, A.DESK_X1, A.DESK.z1, A.DESK.z2, 0.12);
      w0.x = q[0]; w0.z = q[1];
      if (q[2] !== 0) ap.vx = Math.abs(ap.vx) * A.J1;
      if (q[3] !== 0) ap.vz *= -A.J1;
      sndAptImpact(0.32);
    } else if (w0.y < A.DESK_UNDER_Y - 0.10) {
      const hl = hitsUnderDeskSolid(w0.x, w0.z, 0.11, w0.y);
      if (hl) {
        const q = pushOutOfRect(w0.x, w0.z, hl.x0, hl.x1, hl.z0, hl.z1, 0.13);
        w0.x = q[0]; w0.z = q[1];
        ap.vx *= -A.J1; ap.vz *= -A.J1;
        sndAptImpact(0.28);
      }
    }
    {
      // C1-18: keep the thrown body (spin included) and the rear tail tip inside the side walls, back wall,
      // both chamfers and the near plane.
      const oc = catOrientClear(w0.x, w0.z, A.cat.yaw, AIR_SUPPORT, A.NEARZ);
      if (oc[2] !== 0 || oc[3] !== 0) {
        w0.x = oc[0]; w0.z = oc[1];
        if (Math.abs(oc[2]) > 1e-6) ap.vx = (oc[2] > 0 ? Math.abs(ap.vx) : -Math.abs(ap.vx)) * A.J1;
        if (Math.abs(oc[3]) > 1e-6) ap.vz = (oc[3] > 0 ? Math.abs(ap.vz) : -Math.abs(ap.vz)) * A.J1;
        if (Math.abs(oc[2]) <= 1e-6 && Math.abs(oc[3]) <= 1e-6) { ap.vx *= -A.J1; ap.vz *= -A.J1; }
        if (c1bNear && oc[3] > 0 && Math.abs(oc[2]) <= 1e-6) sndAptImpact(0.26); else sndCatBump(0.35);
      }
    }
    const back = A.worldToAp(w0.x, w0.y, w0.z);
    ap.sx = back.sx; ap.zy = A.clamp(back.zy, A.SFAR + 2, A.LH - 4);
    if (w0.y > A.YC - airCeilDrop()) {
      const c = A.worldToAp(w0.x, A.YC - airCeilDrop(), w0.z);
      ap.ha = c.ha; ap.vh = -Math.abs(ap.vh) * 0.45; sndCatBump(0.3);
    }
  }
  const w2 = apToWorld(ap) || { x: A.cat.x, y: 0, z: A.cat.z };
  const sup = surfaceAt(w2.x, w2.z, w2.y);
  if (w2.y <= sup.g && ap.vh <= 0) {
    if (sup.g > 0) { const b = A.worldToAp(w2.x, sup.g, w2.z); ap.ha = b.ha; }
    else ap.ha = 0;
    A.cat.sq = now;
    const hardLand = window.YDTB_CAT_THROW && window.YDTB_CAT_THROW.isHardImpact(ap.vh);
    if (ap.vh < -230 && !hardLand) {
      ap.vh = -ap.vh * 0.42; ap.vx *= 0.72; ap.vz *= 0.72; sndCatBump(0.3);
    } else {
      const impact = ap.vh;
      A.settle(now, sup.stool, sup.desk, sup.crt);
      if (window.YDTB_CAT_THROW) window.YDTB_CAT_THROW.afterLand(impact);
      return;
    }
  }
  const w3 = apToWorld(ap);
  if (w3) { A.cat.x = w3.x; A.cat.y = Math.max(0, w3.y); A.cat.z = w3.z; }
  A.cat.spin += A.cat.spinV * dt * 60;
  A.cat.spinV *= 0.985;
  if (window.YDTB_CAT_THROW) window.YDTB_CAT_THROW.right(dt);
}
})();
