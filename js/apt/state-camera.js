// Apartment state, painting mini-game, camera/spots, weather/time/solar, projection
(function () {
  "use strict";
  const A = (window._YDTB_APT = window._YDTB_APT || {});

  A.wrapAngle = wrapAngle;
  A.getPaintingRenderState = getPaintingRenderState;
  A.nudgePainting = nudgePainting;
  A.strikePaintingNail = strikePaintingNail;
  A.updatePaintingMiniGame = updatePaintingMiniGame;
  A.hitPainting = hitPainting;
  A.getPaintingHammerRestScreenRect = getPaintingHammerRestScreenRect;
  A.getPaintingCanvasScreenRect = getPaintingCanvasScreenRect;
  A.hitRestingHammer = hitRestingHammer;
  A.zoomPainting = zoomPainting;
  A.setPaintingMiniGameState = setPaintingMiniGameState;
  A.hash2 = hash2;
  A.getSpotById = getSpotById;
  A.currentSpot = currentSpot;
  A.spotCam = spotCam;
  A.isApartmentActive = isApartmentActive;
  A.cancelRoomPanDrag = cancelRoomPanDrag;
  A.roomPanAllowed = roomPanAllowed;
  A.setWeather = setWeather;
  A.getWeather = getWeather;
  A.cycleWeather = cycleWeather;
  A.basis = basis;
  A.updateProj = updateProj;
  A.camSpace = camSpace;
  A.projC = projC;
  A.proj = proj;
  A.clipNear = clipNear;
  A.screenPoly = screenPoly;
  A.depthOf = depthOf;
  A.pointInPoly = pointInPoly;
  A.polyBounds = polyBounds;
  A.computeScaleRange = computeScaleRange;
  A.sScale = sScale;
  A.sDeriv = sDeriv;
  A.unprojFloor = unprojFloor;
  A.heightForScreenY = heightForScreenY;
  A.inRoom = inRoom;
  A.nearestWallPush = nearestWallPush;
  A.getTimeInfo = getTimeInfo;
  A.solarArcState = solarArcState;

if (window.REAL_APT) return;

A.XW = 2.05;
A.ZF = 0.0;
A.ZCH = 4.25;
A.XB = 0.85;
A.ZB = 5.45;
A.YC = 3.00;

A.STANDING_SPOTS = (window.REAL_APT_SCENE && Array.isArray(window.REAL_APT_SCENE.STANDING_SPOTS) && window.REAL_APT_SCENE.STANDING_SPOTS.length)
  ? window.REAL_APT_SCENE.STANDING_SPOTS
  : [
      { id: "front",      x:  0.00, y: 1.48, z: 0.36, yaw: 0,                   pitch: -5 * Math.PI / 180 },
      { id: "center",     x:  0.00, y: 1.48, z: 2.34, yaw: 0,                   pitch: -4 * Math.PI / 180 },
      { id: "album",      x: -0.54, y: 1.48, z: 4.14, yaw: -42 * Math.PI / 180, pitch: -7 * Math.PI / 180 },
      { id: "cork",       x:  0.54, y: 1.48, z: 4.14, yaw:  38 * Math.PI / 180, pitch: -5 * Math.PI / 180 },
    ];

const ROOM_CAM = { x: A.STANDING_SPOTS[0].x, y: A.STANDING_SPOTS[0].y, z: A.STANDING_SPOTS[0].z, yaw: A.STANDING_SPOTS[0].yaw, pitch: A.STANDING_SPOTS[0].pitch };

A.ROOM_PITCH_MIN = -38 * Math.PI / 180;

A.ROOM_PITCH_MAX = 35 * Math.PI / 180;

A.ROOM_DRAG_THRESH = 7;

A.WIN = { z1: 2.40, z2: 4.08, y1: 1.02, y2: 2.38, depth: 0.28 };

A.WIN_MID_Z = (A.WIN.z1 + A.WIN.z2) / 2;

A.WIN_CAM = { x: 1.32, y: 1.78, z: A.WIN_MID_Z, yaw: Math.PI / 2, pitch: -11.0 * Math.PI / 180 };

A.WIN_CLOSE_CAM = { x: 1.84, y: 1.72, z: A.WIN_MID_Z, yaw: Math.PI / 2, pitch: -2.0 * Math.PI / 180 };

A.WIN_LONG_PRESS_MS = 380;

function wrapAngle(a) {
  a = (a + Math.PI) % (Math.PI * 2);
  if (a < 0) a += Math.PI * 2;
  return a - Math.PI;
}

A.PC_CAM = { x: -1.262, y: 1.124, z: 2.78, yaw: -Math.PI / 2, pitch: -0.004 };

const PAINT_CAM = { x: -A.XW + 1.12, y: 2.08, z: 3.16, yaw: -Math.PI / 2, pitch: -0.01 };

A.paintMG = {
  tiltDeg: -13.5,
  tiltVel: 0,
  nudgeZ: -0.042,
  nailDepth: 0.0,     // 0 = almost all the way out, 1 = flush locked!
  strikes: 0,
  locked: false,
  hammerHeld: false,  // false = resting on right side; true = picked up in hand ready to swipe down!
  hammerAnim: 0,
  hammerSwing: 0,
  sparkMix: 0,
  glintMix: 0,
  bobPhase: 0,
  frozenPose: false,
  drag: null,         // { mode: 'painting' | 'hammerSwipe', id, startX, startY, lastX, lastY, swiped }
};

function getPaintingRenderState() {
  return {
    tiltDeg: A.paintMG.tiltDeg,
    nudgeZ: A.paintMG.nudgeZ,
    nailDepth: A.paintMG.nailDepth,
    hammerShow: A.view === "painting",
    hammerHeld: A.paintMG.hammerHeld,
    hammerSwing: A.paintMG.hammerSwing,
    sparkMix: A.paintMG.sparkMix,
    glintMix: A.paintMG.glintMix,
    bobPhase: A.paintMG.bobPhase,
    locked: A.paintMG.locked
  };
}

function isPaintingLevel() {
  return Math.abs(A.paintMG.tiltDeg) <= 3.0 && Math.abs(A.paintMG.nudgeZ) <= 0.028;
}

function nudgePainting(deltaDeg) {
  if (A.paintMG.locked) return;
  A.paintMG.frozenPose = false;
  const gripScale = 1.0 - 0.50 * A.paintMG.nailDepth;
  const d = deltaDeg * gripScale;
  A.paintMG.tiltDeg = A.clamp(A.paintMG.tiltDeg + d, -22, 22);
  A.paintMG.nudgeZ = A.clamp(A.paintMG.nudgeZ + d * 0.0028, -0.08, 0.08);
  A.paintMG.tiltVel *= 0.45;
}

function strikePaintingNail() {
  if (A.paintMG.locked || A.paintMG.hammerAnim > 0.12) return false;
  A.paintMG.frozenPose = false;
  A.paintMG.hammerHeld = true;
  A.paintMG.hammerAnim = 1.0;
  A.paintMG.hammerSwing = 1.0;
  A.paintMG.sparkMix = 1.0;
  A.sndTink(0.75);

  const level = isPaintingLevel();
  if (level) {
    A.paintMG.strikes = Math.min(4, A.paintMG.strikes + 1);
    if (A.paintMG.nailDepth >= 0.76 || A.paintMG.strikes >= 4) {
      A.paintMG.nailDepth = 1.0;
      A.paintMG.tiltDeg = 0;
      A.paintMG.tiltVel = 0;
      A.paintMG.nudgeZ = 0;
      A.paintMG.locked = true;
      A.paintMG.hammerHeld = false;
      A.paintMG.glintMix = 1.0;
    } else {
      A.paintMG.nailDepth = Math.min(0.84, A.paintMG.nailDepth + 0.28);
      const joltDir = (A.paintMG.strikes % 2 === 1) ? 1 : -1;
      const gripDamp = 1.0 - 0.38 * A.paintMG.nailDepth;
      A.paintMG.tiltDeg = A.clamp(A.paintMG.tiltDeg + joltDir * (5.8 * gripDamp), -18, 18);
      A.paintMG.tiltVel = joltDir * (34 * gripDamp);
      A.paintMG.nudgeZ = A.clamp(A.paintMG.nudgeZ + joltDir * (0.014 * gripDamp), -0.06, 0.06);
    }
  } else {
    A.paintMG.nailDepth = Math.min(0.72, A.paintMG.nailDepth + 0.08);
    const joltDir = A.paintMG.tiltDeg >= 0 ? 1 : -1;
    A.paintMG.tiltVel = joltDir * 44;
    A.paintMG.tiltDeg = A.clamp(A.paintMG.tiltDeg + joltDir * 4.5, -21, 21);
  }
  return true;
}

function updatePaintingMiniGame(dt) {
  if (A.paintMG.frozenPose) return;
  A.paintMG.bobPhase = (A.paintMG.bobPhase + dt * 2.4) % (Math.PI * 2);
  if (A.paintMG.hammerAnim > 0) {
    A.paintMG.hammerAnim = Math.max(0, A.paintMG.hammerAnim - dt * 3.6);
    A.paintMG.hammerSwing = A.paintMG.hammerAnim > 0.65 ? 1.0 : A.easeIO(A.paintMG.hammerAnim / 0.65);
  } else {
    A.paintMG.hammerSwing = 0;
  }
  if (A.paintMG.sparkMix > 0) A.paintMG.sparkMix = Math.max(0, A.paintMG.sparkMix - dt * 3.0);
  if (A.paintMG.locked) {
    A.paintMG.glintMix = 0.55 + 0.45 * Math.sin(A.paintMG.bobPhase * 1.4);
  }
  if (!A.paintMG.locked && A.view === "painting") {
    const grip = 0.14 + 0.86 * A.paintMG.nailDepth;
    if (Math.abs(A.paintMG.tiltDeg) > 1.8 && !(A.paintMG.drag && A.paintMG.drag.mode === "painting")) {
      const drift = Math.sign(A.paintMG.tiltDeg) * (2.4 * (1 - grip * 0.82));
      A.paintMG.tiltVel += drift * dt;
    }
    const damping = Math.exp(-(3.2 + grip * 7.5) * dt);
    A.paintMG.tiltVel *= damping;
    A.paintMG.tiltDeg = A.clamp(A.paintMG.tiltDeg + A.paintMG.tiltVel * dt, -22, 22);
    A.paintMG.nudgeZ = A.clamp(A.paintMG.nudgeZ + A.paintMG.tiltVel * 0.0014 * dt, -0.075, 0.075);
  }
}

function hitPainting(p) {
  const sp = A.screenPoly([
    [-A.XW + 0.04, 1.48, 2.66],
    [-A.XW + 0.04, 1.48, 3.50],
    [-A.XW + 0.04, 2.62, 3.50],
    [-A.XW + 0.04, 2.62, 2.66]
  ]);
  return !!(sp && A.pointInPoly(p.x, p.y, sp));
}

function getPaintingHammerRestScreenRect() {
  A.updateProj();
  const r = A.polyBounds([
    [-A.XW + 0.34, 1.66, 3.44],
    [-A.XW + 0.34, 1.66, 3.68],
    [-A.XW + 0.34, 2.18, 3.68],
    [-A.XW + 0.34, 2.18, 3.44]
  ]);
  if (!r) return { x: A.LW * 0.72, y: A.LH * 0.36, w: A.LW * 0.26, h: A.LH * 0.34 };
  return { x: r.x - 14, y: r.y - 14, w: r.w + 28, h: r.h + 28 };
}

function getPaintingCanvasScreenRect() {
  A.updateProj();
  const r = A.polyBounds([
    [-A.XW + 0.03, 1.50, 2.68],
    [-A.XW + 0.03, 1.50, 3.46],
    [-A.XW + 0.03, 2.46, 3.46],
    [-A.XW + 0.03, 2.46, 2.68]
  ]);
  if (!r) return { x: A.LW * 0.14, y: A.LH * 0.30, w: A.LW * 0.56, h: A.LH * 0.42 };
  return r;
}

function hitRestingHammer(p) {
  const hr = A.getPaintingHammerRestScreenRect();
  return A.hitRect(hr, p);
}

function zoomPainting(instant) {
  if ((A.view === "room" || A.view === "painting") && !A.camAnim) {
    A.clearRoomPan();
    A.paintMG.frozenPose = false;
    A.paintMG.drag = null;
    if (instant) {
      A.camAnim = null;
      A.view = "painting";
      A.cam = { ...PAINT_CAM };
    } else {
      A.sndTink(0.5);
      A.startCam(PAINT_CAM, "painting");
    }
    return true;
  }
  return false;
}

function setPaintingMiniGameState(state) {
  if (state === "exit") {
    A.paintMG.frozenPose = false;
    A.paintMG.hammerHeld = false;
    A.camAnim = null;
    A.view = "room";
    A.cam = A.spotCam(A.currentSpot());
    return { view: A.view, state: "exit" };
  }
  A.clearRoomPan();
  A.camAnim = null;
  A.view = "painting";
  A.cam = { ...PAINT_CAM };
  A.paintMG.drag = null;
  A.paintMG.frozenPose = true;
  if (state === "crooked") {
    A.paintMG.tiltDeg = -13.5;
    A.paintMG.tiltVel = 0;
    A.paintMG.nudgeZ = -0.042;
    A.paintMG.nailDepth = 0.0;
    A.paintMG.strikes = 0;
    A.paintMG.locked = false;
    A.paintMG.hammerHeld = false;
    A.paintMG.hammerAnim = 0;
    A.paintMG.hammerSwing = 0.0;
    A.paintMG.sparkMix = 0.0;
    A.paintMG.glintMix = 0.0;
    A.paintMG.bobPhase = 0.4;
  } else if (state === "hammering") {
    A.paintMG.tiltDeg = 3.4;
    A.paintMG.tiltVel = 0;
    A.paintMG.nudgeZ = 0.010;
    A.paintMG.nailDepth = 0.55;
    A.paintMG.strikes = 2;
    A.paintMG.locked = false;
    A.paintMG.hammerHeld = true;
    A.paintMG.hammerAnim = 0.85;
    A.paintMG.hammerSwing = 0.98;
    A.paintMG.sparkMix = 0.95;
    A.paintMG.glintMix = 0.0;
    A.paintMG.bobPhase = 0.0;
  } else if (state === "locked") {
    A.paintMG.tiltDeg = 0.0;
    A.paintMG.tiltVel = 0;
    A.paintMG.nudgeZ = 0.0;
    A.paintMG.nailDepth = 1.0;
    A.paintMG.strikes = 4;
    A.paintMG.locked = true;
    A.paintMG.hammerHeld = false;
    A.paintMG.hammerAnim = 0;
    A.paintMG.hammerSwing = 0.0;
    A.paintMG.sparkMix = 0.0;
    A.paintMG.glintMix = 0.92;
    A.paintMG.bobPhase = 0.4;
  }
  return { view: A.view, state, ...A.getPaintingRenderState() };
}

A.CAL = { u0: 0.56, u1: 0.94, yBot: 1.12, yMid: 1.65, yTop: 2.18, offTop: 0.016, offBot: 0.020 };

const CAL_MID_U = (A.CAL.u0 + A.CAL.u1) * 0.5;

const CAL_CX = -A.XW + (A.XW - A.XB) * CAL_MID_U + Math.SQRT1_2 * 0.018;

const CAL_CZ = A.ZCH + (A.ZB - A.ZCH) * CAL_MID_U - Math.SQRT1_2 * 0.018;

A.CAL_CAM = { x: CAL_CX + Math.SQRT1_2 * 0.555, y: 1.615, z: CAL_CZ - Math.SQRT1_2 * 0.555, yaw: -Math.PI / 4, pitch: 0 };

A.STOOL = { x: A.XW - 0.34, z: A.WIN_MID_Z, r: 0.21, h: 0.81 };

A.DESK = { z1: 2.05, z2: 3.55, w: 0.68, h: 0.78 };

A.BULB = { x: 0, y: 2.24, z: 2.75 };

A.LW = 288;
A.LH = 512;

A.DOOR_MS = 760;
A.HALL_DOOR_MS = 1520; // cp51: half-speed apartment door leaf swing when walking in/out of the hallway

A.Qb = 1500;
A.J1 = 0.6;

A.NEAR = 0.06;

A.clamp = (v, a, b) => v < a ? a : v > b ? b : v;

A.lerp = (a, b, t) => a + (b - a) * t;

A.easeIO = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

function hash2(a, b) {
  let h = Math.sin(a * 127.1 + b * 311.7) * 43758.5453123;
  return h - Math.floor(h);
}

A.cam = { ...ROOM_CAM };
A.camAnim = null;
A.view = "room";

A.winTilt = { yaw: 0, pitch: 0, tYaw: 0, tPitch: 0, hYaw: 0, hPitch: 0 };

A.winCloseLook = { yaw: 0, pitch: 0, tYaw: 0, tPitch: 0, enteredAt: 0, moved: false };

A.winLookDrag = null;

A.winLongPress = null;

// Stool view ("window") head-look: horizontal-only, clamped, no idle drift.
A.STOOL_LOOK_LIMIT = 0.3491; // exactly +-20 deg (user choice 9:11 PM)
A.winStoolLook = { yaw: 0, tYaw: 0 };
A.winStoolDrag = null;
A.winStoolPending = null;
A.resetStoolLook = function () {
  A.winStoolLook.yaw = 0; A.winStoolLook.tYaw = 0;
  A.winStoolDrag = null; A.winStoolPending = null;
};
A.applyStoolDrag = function (dx) {
  const L = A.STOOL_LOOK_LIMIT, SOFT = 0.10;
  let d = -dx * 0.0056;
  const t = A.winStoolLook.tYaw;
  if ((d > 0 && t > 0) || (d < 0 && t < 0)) {
    const room = Math.max(0, L - Math.abs(t));
    if (room < SOFT) { const f = room / SOFT; d *= f * f * (3 - 2 * f); }
  }
  A.winStoolLook.tYaw = A.clamp(t + d, -L, L);
};

A.currentSpotId = A.STANDING_SPOTS[0].id;

function getSpotById(id) {
  return A.STANDING_SPOTS.find((s) => s.id === id) || null;
}

function currentSpot() {
  return A.getSpotById(A.currentSpotId) || A.STANDING_SPOTS[0];
}

function spotCam(s) {
  return { x: s.x, y: s.y, z: s.z, yaw: s.yaw, pitch: s.pitch };
}

A.roomLook = { yaw: ROOM_CAM.yaw, pitch: ROOM_CAM.pitch, targetYaw: ROOM_CAM.yaw, targetPitch: ROOM_CAM.pitch };

A.roomLookDrag = null;

A.lastHostRects = { play: null, pc: null, profile: null, lightsw: null };

A.roomPanPtrs = new Set();

function roomPanPointerCount(ev) {
  let n = A.roomPanPtrs.size;
  if (ev && ev.pointerType !== "mouse" && ev.pointerId != null && !A.roomPanPtrs.has(ev.pointerId)) n += 1;
  return n;
}

function isApartmentActive() {
  try {
    if (window.__DTB6 && typeof window.__DTB6.L === "function") {
      const scr = window.__DTB6.L();
      if (!scr) return false; // Hand / Ball-Drop game (!L)
      return scr === "main" || scr === "pc" || scr === "window";
    }
  } catch (_) {}
  return !!A._hostLastWantGL;
}

function catHeldOrInspected() {
  return !!(A.grab || A.petGrab || (A.cat && A.cat.st === "held") || (A.grab && A.grab.inspect));
}

function cancelRoomPanDrag() {
  if (A.roomLookDrag) A.roomLookDrag = null;
}

function roomPanAllowed(ev) {
  if (!A.isApartmentActive()) return false;
  if (catHeldOrInspected()) return false;
  if (ev && ev.pointerType === "mouse") return true; // mouse is a single pointer
  return roomPanPointerCount(ev) === 1;
}

try {
  window.addEventListener("pointerdown", (ev) => {
    if (!A.isApartmentActive()) return;
    if (ev.pointerType === "mouse") return;
    A.roomPanPtrs.add(ev.pointerId);
    // a 2nd finger touching down (e.g. 2-finger cat inspection) immediately disengages any room pan
    if (A.roomPanPtrs.size > 1) A.cancelRoomPanDrag();
  }, { capture: true });
  const roomPanPtrEnd = (ev) => { if (ev.pointerType !== "mouse") A.roomPanPtrs.delete(ev.pointerId); };
  window.addEventListener("pointerup", roomPanPtrEnd, { capture: true });
  window.addEventListener("pointercancel", roomPanPtrEnd, { capture: true });
  window.addEventListener("touchstart", (ev) => {
    if (!A.isApartmentActive()) return;
    if (ev.touches && ev.touches.length > 1) A.cancelRoomPanDrag();
  }, { passive: true, capture: true });
} catch (_) {}

A.lightMix = 1;
A.lightInit = false;

A.cordJig = 0;
A.cordV = 0;

A.doorProg = 0;
A.doorMoving = false;

A.lastT = 0;

A.testOverride = null;

A.solarHour = null;

A.solarAnim = null;

A.sunCycleRect = null;

A.weatherBtnRect = null;

const WEATHER_PHASES = ["clear", "rain", "snow", "storm", "fog"];

let weatherKind = "clear";

function weatherMode(w) {
  w = String(w || "clear").toLowerCase();
  if (w === "storm" || w === "thunder" || w === "thunderstorm") return "storm";
  if (w === "rain" || w === "rainy" || w === "drizzle") return "rain";
  if (w === "snow" || w === "snowy" || w === "sleet" || w === "blizzard") return "snow";
  if (w === "fog" || w === "foggy" || w === "mist" || w === "haze" || w === "overcast" || w === "cloudy" || w === "clouds") return "fog";
  return "clear";
}

function setWeather(w) {
  const mode = weatherMode(w);
  weatherKind = mode;
  if (A.testOverride && A.testOverride.weather) {
    A.testOverride = { hour: A.testOverride.hour, weather: mode };
  }
  return mode;
}

function getWeather() {
  return weatherMode((A.testOverride && A.testOverride.weather) ? A.testOverride.weather : weatherKind);
}

function cycleWeather() {
  const cur = A.getWeather();
  const idx = WEATHER_PHASES.indexOf(cur);
  return A.setWeather(WEATHER_PHASES[(idx + 1) % WEATHER_PHASES.length]);
}

A.clouds = [
  { z: 1.9, y: 2.15, s: 0.58, v: 0.032 },
  { z: 3.1, y: 2.28, s: 0.82, v: 0.022 },
  { z: 4.3, y: 2.06, s: 0.48, v: 0.042 },
  { z: 1.2, y: 2.30, s: 0.65, v: 0.028 }
];

A.cars = [
  { z: 1.6, lane: 0, dir: 1, v: 0.55, col: [195, 58, 48] },
  { z: 3.8, lane: 0, dir: 1, v: 0.48, col: [215, 178, 66] },
  { z: 4.6, lane: 1, dir: -1, v: 0.62, col: [66, 118, 170] },
  { z: 2.5, lane: 1, dir: -1, v: 0.50, col: [210, 210, 215] },
  { z: 0.8, lane: 0, dir: 1, v: 0.58, col: [110, 145, 92] }
];

A.raindrops = Array.from({ length: 42 }, (_, i) => ({
  u: A.hash2(i, 1.3),
  v: A.hash2(i, 7.9),
  sp: 0.9 + A.hash2(i, 3.7) * 0.7,
  len: 0.06 + A.hash2(i, 5.1) * 0.06
}));

function basis(c) {
  const cy = Math.cos(c.yaw), sy = Math.sin(c.yaw), cp = Math.cos(c.pitch), sp = Math.sin(c.pitch);
  return { f: [sy * cp, sp, cy * cp], r: [cy, 0, -sy], u: [-sy * sp, cp, -cy * sp] };
}

A.B = A.basis(A.cam);
A.FX = 1;
A.FY = 1;
A.CX = A.LW / 2;
A.CY = A.LH / 2;

function updateProj() {
  A.B = A.basis(A.cam);
  A.FX = (A.LW * 0.5) / Math.tan(72 * Math.PI / 180 * 0.5);
  A.FY = A.FX; A.CX = A.LW / 2; A.CY = A.LH / 2;
}

function camSpace(p) {
  const dx = p[0] - A.cam.x, dy = p[1] - A.cam.y, dz = p[2] - A.cam.z;
  return [
    dx * A.B.r[0] + dy * A.B.r[1] + dz * A.B.r[2],
    dx * A.B.u[0] + dy * A.B.u[1] + dz * A.B.u[2],
    dx * A.B.f[0] + dy * A.B.f[1] + dz * A.B.f[2]
  ];
}

function projC(c) { return { x: A.CX + c[0] / c[2] * A.FX, y: A.CY - c[1] / c[2] * A.FY, d: c[2] }; }

function proj(p) { return A.projC(A.camSpace(p)); }

function clipNear(cs) {
  const out = [];
  for (let i = 0; i < cs.length; i++) {
    const a = cs[i], b = cs[(i + 1) % cs.length];
    const ain = a[2] >= A.NEAR, bin = b[2] >= A.NEAR;
    if (ain) out.push(a);
    if (ain !== bin) {
      const t = (A.NEAR - a[2]) / (b[2] - a[2]);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, A.NEAR]);
    }
  }
  return out;
}

function screenPoly(pts) {
  const cs = A.clipNear(pts.map(A.camSpace));
  if (cs.length < 3) return null;
  return cs.map(c => { const p = A.projC(c); return [p.x, p.y]; });
}

function depthOf(pts) {
  let s = 0;
  for (let i = 0; i < pts.length; i++) s += A.camSpace(pts[i])[2];
  return s / Math.max(1, pts.length);
}

function pointInPoly(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
    if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
  }
  return inside;
}

function polyBounds(pts) {
  const sp = A.screenPoly(pts);
  if (!sp || sp.length < 3) return null;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const p of sp) {
    if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
    if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
  }
  x0 = A.clamp(x0, 0, A.LW); x1 = A.clamp(x1, 0, A.LW);
  y0 = A.clamp(y0, 0, A.LH); y1 = A.clamp(y1, 0, A.LH);
  if (x1 - x0 < 4 || y1 - y0 < 4) return null;
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

A.SFAR = 200;
let SNEAR = 512;
A.NEARZ = 0.9;

function computeScaleRange() {
  A.SFAR = A.proj([0, 0, A.ZB]).y;
  let lo = A.cam.z + 0.05, hi = A.ZB;
  for (let k = 0; k < 36; k++) {
    const m = (lo + hi) / 2;
    if (A.proj([0, 0, m]).y > A.LH) lo = m; else hi = m;
  }
  SNEAR = A.LH;
  A.NEARZ = hi;
}

function sScale(zy) { return A.clamp(0.5 + 0.5 * (zy - A.SFAR) / (SNEAR - A.SFAR), 0.475, 1.08); }

function sDeriv() { return 0.5 / (SNEAR - A.SFAR); }

function unprojFloor(sx, sy) {
  const nx = (sx - A.CX) / A.FX, ny = (A.CY - sy) / A.FY;
  const d = [
    A.B.r[0] * nx + A.B.u[0] * ny + A.B.f[0],
    A.B.r[1] * nx + A.B.u[1] * ny + A.B.f[1],
    A.B.r[2] * nx + A.B.u[2] * ny + A.B.f[2]
  ];
  if (d[1] >= -1e-5) return null;
  const t = -A.cam.y / d[1];
  return { x: A.cam.x + d[0] * t, z: A.cam.z + d[2] * t };
}

function heightForScreenY(x, z, target) {
  const vz = z - A.cam.z, cp = Math.cos(A.cam.pitch), sp = Math.sin(A.cam.pitch);
  if (Math.abs(A.cam.yaw) < 1e-6) {
    const k = (A.CY - target) / A.FY;
    return A.cam.y + vz * (-sp - k * cp) / (k * sp - cp);
  }
  let lo = -1, hi = 4.5;
  for (let i = 0; i < 36; i++) {
    const m = (lo + hi) / 2;
    if (A.proj([x, m, z]).y > target) lo = m; else hi = m;
  }
  return (lo + hi) / 2;
}

A.ROOM = [[-A.XW, A.ZF], [-A.XW, A.ZCH], [-A.XB, A.ZB], [A.XB, A.ZB], [A.XW, A.ZCH], [A.XW, A.ZF]];

function inRoom(x, z, m) {
  m = m || 0;
  if (z < A.ZF + m || Math.abs(x) > A.XW - m || z > A.ZB - m) return false;
  const zlim = Math.abs(x) <= A.XB ? A.ZB : A.ZCH + (A.XW - Math.abs(x)) * (A.ZB - A.ZCH) / (A.XW - A.XB);
  if (z > A.ZCH) {
    const nx = (A.ZB - A.ZCH), nz = (A.XW - A.XB), len = Math.hypot(nx, nz);
    const dist = ((A.XW - Math.abs(x)) * nx - (z - A.ZCH) * nz) / len;
    if (dist < m) return false;
  }
  return z <= zlim;
}

function nearestWallPush(x, z, m) {
  let px = A.clamp(x, -(A.XW - m), A.XW - m), pz = A.clamp(z, A.ZF + m, A.ZB - m);
  if (pz > A.ZCH) {
    const ax = Math.abs(px);
    const zlim = (ax <= A.XB ? A.ZB : A.ZCH + (A.XW - ax) * (A.ZB - A.ZCH) / (A.XW - A.XB)) - m * 1.4143;
    if (pz > zlim) {
      const sgn = px < 0 ? -1 : 1;
      const dx = (A.ZB - A.ZCH), dz = (A.XW - A.XB), len = Math.hypot(dx, dz);
      const nx = sgn * dx / len, nz = dz / len;
      const dist = ((A.XW - ax) * dx - (pz - A.ZCH) * dz) / len;
      const push = m - dist;
      if (push > 0) { px -= nx * push; pz -= nz * push; }
    }
  }
  return [px, pz];
}

function getTimeInfo(forceNightFlag) {
  let hour;
  if (A.testOverride && typeof A.testOverride.hour === "number") {
    hour = ((A.testOverride.hour % 24) + 24) % 24;
  } else if (A.solarHour != null) {
    hour = ((A.solarHour % 24) + 24) % 24;
  } else {
    let dt = null;
    try { const C = window._YDTB_CORE; if (C && typeof C.Q2 === "function") dt = C.Q2(); } catch (_) {}
    if (!dt) dt = new Date();
    hour = dt.getHours() + dt.getMinutes() / 60 + dt.getSeconds() / 3600;
    if (forceNightFlag === true && hour >= 7 && hour < 19) hour = 22.5;
  }
  const weather = weatherMode((A.testOverride && A.testOverride.weather) ? A.testOverride.weather : weatherKind);
  // Continuous solar arc (sunrise ~6:00, solar noon ~13:00, sunset ~19:30)
  const sunPhase = (hour - 6.0) / 13.5;
  const sunSin = Math.sin(A.clamp(sunPhase, 0, 1) * Math.PI);
  const dayMix = (hour >= 5.2 && hour <= 20.4) ? A.clamp((sunSin + 0.12) / 1.12, 0, 1) : 0;
  const duskMix = (hour > 5.0 && hour < 8.0) ? Math.sin(A.clamp((hour - 5.0) / 3.0, 0, 1) * Math.PI)
                : (hour > 17.2 && hour < 20.3) ? Math.sin(A.clamp((hour - 17.2) / 3.1, 0, 1) * Math.PI) : 0; // cp43: evening dusk ends 20:18 so early night is cool moonlight
  const elev = 0.16 + 0.56 * sunSin;
  const azim = A.lerp(0.28, -0.34, A.clamp(sunPhase, 0, 1));
  const sLen = Math.hypot(0.82, elev, azim) || 1;
  const sunDir = [0.82 / sLen, elev / sLen, azim / sLen];
  const base = { hour, dayMix, duskMix, isNight: dayMix < 0.35, weather, sunDir };
  // Pass 6: while the Day/Night button animation runs, drive lighting from the
  // animation progress (solarU) instead of the raw clock hour, so the sweep never
  // sits in the dead night-hour plateau and keeps evolving until 100%.
  if (A.solarAnim && !(A.testOverride && typeof A.testOverride.hour === "number")) return solarCycleTime(base, weather);
  base.moonDir = moonArcDir(hour);
  return base;
}

// cp42: moonrise arc. Moon rises ~19:30, peaks ~00:30, sets ~05:30; direction points toward the moon through the +x window.
function moonArcDir(hour) {
  let h = ((hour % 24) + 24) % 24;
  let t = h >= 12 ? (h - 19.5) / 10.0 : (h + 4.5) / 10.0;
  t = A.clamp(t, 0, 1);
  const elevBase = 0.05 + 0.80 * Math.pow(Math.sin(Math.PI * t), 1.3); // cp43: stays low longer after moonrise
  // cp45: lift the early moon just enough that its window beam reaches the floor as a long low patch, then rejoin the old arc by ~21:30
  const earlyLift = 0.22 * (1.0 - A.clamp(t / 0.20, 0, 1)); // fades to 0 at t=0.20 (~21:30), later night unchanged
  const elev = elevBase + earlyLift;
  const azim = A.lerp(0.40, -0.40, t);
  const len = Math.hypot(0.80, elev, azim) || 1;
  return [0.80 / len, elev / len, azim / len];
}
A.moonArcDir = moonArcDir;

A.DAY_END_MIX = 0.9864;

function solarArcState(s, toDay) {
  s = A.clamp(s, 0, 1);
  const hour = toDay ? 4.6 + 8.15 * s : 12.75 + 8.65 * (1 - s);
  const dayMix = A.DAY_END_MIX * s; // linear in arc position: constant rate, no flattening near midday
  const duskMix = Math.pow(Math.sin(Math.PI * s), 1.4);
  const elev = 0.16 + 0.5515 * s; // 0.7115 = elevation at endpoint hour 13.5
  const azim = toDay ? A.lerp(0.28, -0.0645, s) : A.lerp(-0.0645, -0.34, 1 - s);
  const sLen = Math.hypot(0.82, elev, azim) || 1;
  return { hour, dayMix, duskMix, isNight: dayMix < 0.35, sunDir: [0.82 / sLen, elev / sLen, azim / sLen] };
}

function solarCycleTime(base, weather) {
  const S = A.solarAnim;
  const u = A.clamp(S.t / S.T, 0, 1);
  const e = u; // linear progress: constant lighting velocity right up to 100% (no ease-out hang)
  const arc = A.solarArcState(A.lerp(S.s0, S.s1, e), S.toDay);
  // Cross-fade from the exact lighting at click time into the arc over the first 12%
  const k = A.clamp(u / 0.12, 0, 1), kw = k * k * (3 - 2 * k);
  const F = S.from;
  const dayMix = A.lerp(F.dayMix, arc.dayMix, kw);
  const duskMix = A.lerp(F.duskMix, arc.duskMix, kw);
  const sd = [0, 1, 2].map(i => A.lerp(F.sunDir[i], arc.sunDir[i], kw));
  const sl = Math.hypot(sd[0], sd[1], sd[2]) || 1;
  return { hour: arc.hour, dayMix, duskMix, isNight: dayMix < 0.35, weather, sunDir: [sd[0] / sl, sd[1] / sl, sd[2] / sl], moonDir: moonArcDir(A.lerp(S.fromH, S.toH, e)) }; // cp44: moon follows the cycle's real start->end hours so it lands exactly on the post-cycle moon (no end snap)
}
})();
