/* ==== v127 Real 3D V4 Apartment (main apartment screen renderer + input + 3D cat) ==== */
(function(){
"use strict";
if (window.REAL_APT) return;

// ---------- Approved V4 Room Constants ----------
const XW = 2.05, ZF = 0.0, ZCH = 4.25, XB = 0.85, ZB = 5.45, YC = 3.00;
const STANDING_SPOTS = (window.REAL_APT_SCENE && Array.isArray(window.REAL_APT_SCENE.STANDING_SPOTS) && window.REAL_APT_SCENE.STANDING_SPOTS.length)
  ? window.REAL_APT_SCENE.STANDING_SPOTS
  : [
      { id: "front",      x:  0.00, y: 1.48, z: 0.36, yaw: 0,                   pitch: -5 * Math.PI / 180 },
      { id: "center",     x:  0.00, y: 1.48, z: 2.34, yaw: 0,                   pitch: -4 * Math.PI / 180 },
      { id: "album",      x: -0.54, y: 1.48, z: 4.14, yaw: -42 * Math.PI / 180, pitch: -7 * Math.PI / 180 },
      { id: "cork",       x:  0.54, y: 1.48, z: 4.14, yaw:  38 * Math.PI / 180, pitch: -5 * Math.PI / 180 },
    ];
const ROOM_CAM = { x: STANDING_SPOTS[0].x, y: STANDING_SPOTS[0].y, z: STANDING_SPOTS[0].z, yaw: STANDING_SPOTS[0].yaw, pitch: STANDING_SPOTS[0].pitch };
const ROOM_PITCH_MIN = -38 * Math.PI / 180;
const ROOM_PITCH_MAX =  35 * Math.PI / 180;
const ROOM_DRAG_THRESH = 7;
const WIN = { z1: 2.40, z2: 4.08, y1: 1.02, y2: 2.38, depth: 0.28 };
const WIN_MID_Z = (WIN.z1 + WIN.z2) / 2;
const WIN_CAM = { x: 1.32, y: 1.78, z: WIN_MID_Z, yaw: Math.PI / 2, pitch: -11.0 * Math.PI / 180 };
const WIN_CLOSE_CAM = { x: 1.84, y: 1.72, z: WIN_MID_Z, yaw: Math.PI / 2, pitch: -2.0 * Math.PI / 180 };
const WIN_LONG_PRESS_MS = 380;
function wrapAngle(a) {
  a = (a + Math.PI) % (Math.PI * 2);
  if (a < 0) a += Math.PI * 2;
  return a - Math.PI;
}
const PC_CAM = { x: -1.262, y: 1.124, z: 2.78, yaw: -Math.PI / 2, pitch: -0.004 }; // Pass 7: tighter framing (~86% viewport width) with recessed 3D CRT bezel hugging edges
const PAINT_CAM = { x: -XW + 1.12, y: 2.08, z: 3.16, yaw: -Math.PI / 2, pitch: -0.01 };

// ---------- Pass 2: 100% Diegetic Crooked Painting Nail Mini-Game ----------
const paintMG = {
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
    tiltDeg: paintMG.tiltDeg,
    nudgeZ: paintMG.nudgeZ,
    nailDepth: paintMG.nailDepth,
    hammerShow: view === "painting",
    hammerHeld: paintMG.hammerHeld,
    hammerSwing: paintMG.hammerSwing,
    sparkMix: paintMG.sparkMix,
    glintMix: paintMG.glintMix,
    bobPhase: paintMG.bobPhase,
    locked: paintMG.locked
  };
}

function isPaintingLevel() {
  return Math.abs(paintMG.tiltDeg) <= 3.0 && Math.abs(paintMG.nudgeZ) <= 0.028;
}

function nudgePainting(deltaDeg) {
  if (paintMG.locked) return;
  paintMG.frozenPose = false;
  const gripScale = 1.0 - 0.50 * paintMG.nailDepth;
  const d = deltaDeg * gripScale;
  paintMG.tiltDeg = clamp(paintMG.tiltDeg + d, -22, 22);
  paintMG.nudgeZ = clamp(paintMG.nudgeZ + d * 0.0028, -0.08, 0.08);
  paintMG.tiltVel *= 0.45;
}

function strikePaintingNail() {
  if (paintMG.locked || paintMG.hammerAnim > 0.12) return false;
  paintMG.frozenPose = false;
  paintMG.hammerHeld = true;
  paintMG.hammerAnim = 1.0;
  paintMG.hammerSwing = 1.0;
  paintMG.sparkMix = 1.0;
  sndTink(0.75);

  const level = isPaintingLevel();
  if (level) {
    paintMG.strikes = Math.min(4, paintMG.strikes + 1);
    if (paintMG.nailDepth >= 0.76 || paintMG.strikes >= 4) {
      paintMG.nailDepth = 1.0;
      paintMG.tiltDeg = 0;
      paintMG.tiltVel = 0;
      paintMG.nudgeZ = 0;
      paintMG.locked = true;
      paintMG.hammerHeld = false;
      paintMG.glintMix = 1.0;
    } else {
      paintMG.nailDepth = Math.min(0.84, paintMG.nailDepth + 0.28);
      const joltDir = (paintMG.strikes % 2 === 1) ? 1 : -1;
      const gripDamp = 1.0 - 0.38 * paintMG.nailDepth;
      paintMG.tiltDeg = clamp(paintMG.tiltDeg + joltDir * (5.8 * gripDamp), -18, 18);
      paintMG.tiltVel = joltDir * (34 * gripDamp);
      paintMG.nudgeZ = clamp(paintMG.nudgeZ + joltDir * (0.014 * gripDamp), -0.06, 0.06);
    }
  } else {
    paintMG.nailDepth = Math.min(0.72, paintMG.nailDepth + 0.08);
    const joltDir = paintMG.tiltDeg >= 0 ? 1 : -1;
    paintMG.tiltVel = joltDir * 44;
    paintMG.tiltDeg = clamp(paintMG.tiltDeg + joltDir * 4.5, -21, 21);
  }
  return true;
}

function updatePaintingMiniGame(dt) {
  if (paintMG.frozenPose) return;
  paintMG.bobPhase = (paintMG.bobPhase + dt * 2.4) % (Math.PI * 2);
  if (paintMG.hammerAnim > 0) {
    paintMG.hammerAnim = Math.max(0, paintMG.hammerAnim - dt * 3.6);
    paintMG.hammerSwing = paintMG.hammerAnim > 0.65 ? 1.0 : easeIO(paintMG.hammerAnim / 0.65);
  } else {
    paintMG.hammerSwing = 0;
  }
  if (paintMG.sparkMix > 0) paintMG.sparkMix = Math.max(0, paintMG.sparkMix - dt * 3.0);
  if (paintMG.locked) {
    paintMG.glintMix = 0.55 + 0.45 * Math.sin(paintMG.bobPhase * 1.4);
  }
  if (!paintMG.locked && view === "painting") {
    const grip = 0.14 + 0.86 * paintMG.nailDepth;
    if (Math.abs(paintMG.tiltDeg) > 1.8 && !(paintMG.drag && paintMG.drag.mode === "painting")) {
      const drift = Math.sign(paintMG.tiltDeg) * (2.4 * (1 - grip * 0.82));
      paintMG.tiltVel += drift * dt;
    }
    const damping = Math.exp(-(3.2 + grip * 7.5) * dt);
    paintMG.tiltVel *= damping;
    paintMG.tiltDeg = clamp(paintMG.tiltDeg + paintMG.tiltVel * dt, -22, 22);
    paintMG.nudgeZ = clamp(paintMG.nudgeZ + paintMG.tiltVel * 0.0014 * dt, -0.075, 0.075);
  }
}

// Screen-space hit tests for direct 3D touch on painting & right-side resting 3D hammer
function hitPainting(p) {
  const sp = screenPoly([
    [-XW + 0.04, 1.48, 2.66],
    [-XW + 0.04, 1.48, 3.50],
    [-XW + 0.04, 2.62, 3.50],
    [-XW + 0.04, 2.62, 2.66]
  ]);
  return !!(sp && pointInPoly(p.x, p.y, sp));
}

function getPaintingHammerRestScreenRect() {
  updateProj();
  const r = polyBounds([
    [-XW + 0.34, 1.66, 3.44],
    [-XW + 0.34, 1.66, 3.68],
    [-XW + 0.34, 2.18, 3.68],
    [-XW + 0.34, 2.18, 3.44]
  ]);
  if (!r) return { x: LW * 0.72, y: LH * 0.36, w: LW * 0.26, h: LH * 0.34 };
  return { x: r.x - 14, y: r.y - 14, w: r.w + 28, h: r.h + 28 };
}

function getPaintingCanvasScreenRect() {
  updateProj();
  const r = polyBounds([
    [-XW + 0.03, 1.50, 2.68],
    [-XW + 0.03, 1.50, 3.46],
    [-XW + 0.03, 2.46, 3.46],
    [-XW + 0.03, 2.46, 2.68]
  ]);
  if (!r) return { x: LW * 0.14, y: LH * 0.30, w: LW * 0.56, h: LH * 0.42 };
  return r;
}

function hitRestingHammer(p) {
  const hr = getPaintingHammerRestScreenRect();
  return hitRect(hr, p);
}

function zoomPainting(instant) {
  if ((view === "room" || view === "painting") && !camAnim) {
    clearRoomPan();
    paintMG.frozenPose = false;
    paintMG.drag = null;
    if (instant) {
      camAnim = null;
      view = "painting";
      cam = { ...PAINT_CAM };
    } else {
      sndTink(0.5);
      startCam(PAINT_CAM, "painting");
    }
    return true;
  }
  return false;
}

function setPaintingMiniGameState(state) {
  if (state === "exit") {
    paintMG.frozenPose = false;
    paintMG.hammerHeld = false;
    camAnim = null;
    view = "room";
    cam = spotCam(currentSpot());
    return { view, state: "exit" };
  }
  clearRoomPan();
  camAnim = null;
  view = "painting";
  cam = { ...PAINT_CAM };
  paintMG.drag = null;
  paintMG.frozenPose = true;
  if (state === "crooked") {
    paintMG.tiltDeg = -13.5;
    paintMG.tiltVel = 0;
    paintMG.nudgeZ = -0.042;
    paintMG.nailDepth = 0.0;
    paintMG.strikes = 0;
    paintMG.locked = false;
    paintMG.hammerHeld = false;
    paintMG.hammerAnim = 0;
    paintMG.hammerSwing = 0.0;
    paintMG.sparkMix = 0.0;
    paintMG.glintMix = 0.0;
    paintMG.bobPhase = 0.4;
  } else if (state === "hammering") {
    paintMG.tiltDeg = 3.4;
    paintMG.tiltVel = 0;
    paintMG.nudgeZ = 0.010;
    paintMG.nailDepth = 0.55;
    paintMG.strikes = 2;
    paintMG.locked = false;
    paintMG.hammerHeld = true;
    paintMG.hammerAnim = 0.85;
    paintMG.hammerSwing = 0.98;
    paintMG.sparkMix = 0.95;
    paintMG.glintMix = 0.0;
    paintMG.bobPhase = 0.0;
  } else if (state === "locked") {
    paintMG.tiltDeg = 0.0;
    paintMG.tiltVel = 0;
    paintMG.nudgeZ = 0.0;
    paintMG.nailDepth = 1.0;
    paintMG.strikes = 4;
    paintMG.locked = true;
    paintMG.hammerHeld = false;
    paintMG.hammerAnim = 0;
    paintMG.hammerSwing = 0.0;
    paintMG.sparkMix = 0.0;
    paintMG.glintMix = 0.92;
    paintMG.bobPhase = 0.4;
  }
  return { view, state, ...getPaintingRenderState() };
}
const CAL = { u0: 0.56, u1: 0.94, yBot: 1.12, yMid: 1.65, yTop: 2.18, offTop: 0.016, offBot: 0.020 };
const CAL_MID_U = (CAL.u0 + CAL.u1) * 0.5;
const CAL_CX = -XW + (XW - XB) * CAL_MID_U + Math.SQRT1_2 * 0.018;
const CAL_CZ = ZCH + (ZB - ZCH) * CAL_MID_U - Math.SQRT1_2 * 0.018;
const CAL_CAM = { x: CAL_CX + Math.SQRT1_2 * 0.555, y: 1.615, z: CAL_CZ - Math.SQRT1_2 * 0.555, yaw: -Math.PI / 4, pitch: 0 };
const STOOL = { x: XW - 0.34, z: WIN_MID_Z, r: 0.21, h: 0.81 }; // Pass 5: centered under window (WIN_MID_Z = 3.24)
const DESK = { z1: 2.05, z2: 3.55, w: 0.68, h: 0.78 };
const BULB = { x: 0, y: 2.24, z: 2.75 };
const LW = 288, LH = 512;
const DOOR_MS = 760;
const Qb = 1500, J1 = 0.6;
const NEAR = 0.06;

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const easeIO = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

// Deterministic hash for gritty apartment patina (peeling plaster, tile wear, scuffs)
function hash2(a, b) {
  let h = Math.sin(a * 127.1 + b * 311.7) * 43758.5453123;
  return h - Math.floor(h);
}

// ---------- State ----------
let cam = { ...ROOM_CAM }, camAnim = null, view = "room";
let winTilt = { yaw: 0, pitch: 0, tYaw: 0, tPitch: 0, hYaw: 0, hPitch: 0 };
let winCloseLook = { yaw: 0, pitch: 0, tYaw: 0, tPitch: 0, enteredAt: 0, moved: false };
let winLookDrag = null;
let winLongPress = null;
let currentSpotId = STANDING_SPOTS[0].id;
function getSpotById(id) {
  return STANDING_SPOTS.find((s) => s.id === id) || null;
}
function currentSpot() {
  return getSpotById(currentSpotId) || STANDING_SPOTS[0];
}
function spotCam(s) {
  return { x: s.x, y: s.y, z: s.z, yaw: s.yaw, pitch: s.pitch };
}
let roomLook = { yaw: ROOM_CAM.yaw, pitch: ROOM_CAM.pitch, targetYaw: ROOM_CAM.yaw, targetPitch: ROOM_CAM.pitch };
let roomLookDrag = null;
let lastHostRects = { play: null, pc: null, profile: null, lightsw: null };
// Pass 24: active touch/pen pointers on screen (pointerId set) so 360 look-around only works with 1 finger
const roomPanPtrs = new Set();
function roomPanPointerCount(ev) {
  let n = roomPanPtrs.size;
  if (ev && ev.pointerType !== "mouse" && ev.pointerId != null && !roomPanPtrs.has(ev.pointerId)) n += 1;
  return n;
}
// v129: Strict Apartment / Hand-Game runtime isolation boundary
function isApartmentActive() {
  try {
    if (window.__DTB6 && typeof window.__DTB6.L === "function") {
      const scr = window.__DTB6.L();
      if (!scr) return false; // Hand / Ball-Drop game (!L)
      return scr === "main" || scr === "pc" || scr === "window";
    }
  } catch (_) {}
  return !!_hostLastWantGL;
}
function catHeldOrInspected() {
  return !!(grab || petGrab || (cat && cat.st === "held") || (grab && grab.inspect));
}
function cancelRoomPanDrag() {
  if (roomLookDrag) roomLookDrag = null;
}
function roomPanAllowed(ev) {
  if (!isApartmentActive()) return false;
  if (catHeldOrInspected()) return false;
  if (ev && ev.pointerType === "mouse") return true; // mouse is a single pointer
  return roomPanPointerCount(ev) === 1;
}
try {
  window.addEventListener("pointerdown", (ev) => {
    if (!isApartmentActive()) return;
    if (ev.pointerType === "mouse") return;
    roomPanPtrs.add(ev.pointerId);
    // a 2nd finger touching down (e.g. 2-finger cat inspection) immediately disengages any room pan
    if (roomPanPtrs.size > 1) cancelRoomPanDrag();
  }, { capture: true });
  const roomPanPtrEnd = (ev) => { if (ev.pointerType !== "mouse") roomPanPtrs.delete(ev.pointerId); };
  window.addEventListener("pointerup", roomPanPtrEnd, { capture: true });
  window.addEventListener("pointercancel", roomPanPtrEnd, { capture: true });
  window.addEventListener("touchstart", (ev) => {
    if (!isApartmentActive()) return;
    if (ev.touches && ev.touches.length > 1) cancelRoomPanDrag();
  }, { passive: true, capture: true });
} catch (_) {}
let lightMix = 1, lightInit = false;
let cordJig = 0, cordV = 0;
let doorProg = 0, doorMoving = false;
let lastT = 0;
let testOverride = null; // { hour: number|null, weather: string|null }
let solarHour = null; // user-controlled continuous solar-cycle hour (0..24)
let solarAnim = null; // { t, T, fromH, toH }
let sunCycleRect = null;
let weatherBtnRect = null;
const WEATHER_PHASES = ["clear", "rain", "snow", "storm", "fog"];
let weatherKind = "clear";
// v130 Pass 3: normalize weather strings into all 5 dedicated phases (Clear, Rain, Snow, Storm, Fog)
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
  if (testOverride && testOverride.weather) {
    testOverride = { hour: testOverride.hour, weather: mode };
  }
  return mode;
}
function getWeather() {
  return weatherMode((testOverride && testOverride.weather) ? testOverride.weather : weatherKind);
}
function cycleWeather() {
  const cur = getWeather();
  const idx = WEATHER_PHASES.indexOf(cur);
  return setWeather(WEATHER_PHASES[(idx + 1) % WEATHER_PHASES.length]);
}

const clouds = [
  { z: 1.9, y: 2.15, s: 0.58, v: 0.032 },
  { z: 3.1, y: 2.28, s: 0.82, v: 0.022 },
  { z: 4.3, y: 2.06, s: 0.48, v: 0.042 },
  { z: 1.2, y: 2.30, s: 0.65, v: 0.028 }
];

// Tiny moving cars on the distant street below the high-up window
const cars = [
  { z: 1.6, lane: 0, dir: 1, v: 0.55, col: [195, 58, 48] },
  { z: 3.8, lane: 0, dir: 1, v: 0.48, col: [215, 178, 66] },
  { z: 4.6, lane: 1, dir: -1, v: 0.62, col: [66, 118, 170] },
  { z: 2.5, lane: 1, dir: -1, v: 0.50, col: [210, 210, 215] },
  { z: 0.8, lane: 0, dir: 1, v: 0.58, col: [110, 145, 92] }
];

// Raindrops for rain weather
const raindrops = Array.from({ length: 42 }, (_, i) => ({
  u: hash2(i, 1.3),
  v: hash2(i, 7.9),
  sp: 0.9 + hash2(i, 3.7) * 0.7,
  len: 0.06 + hash2(i, 5.1) * 0.06
}));

// ---------- Camera & Projection ----------
function basis(c) {
  const cy = Math.cos(c.yaw), sy = Math.sin(c.yaw), cp = Math.cos(c.pitch), sp = Math.sin(c.pitch);
  return { f: [sy * cp, sp, cy * cp], r: [cy, 0, -sy], u: [-sy * sp, cp, -cy * sp] };
}
let B = basis(cam), FX = 1, FY = 1, CX = LW / 2, CY = LH / 2;
function updateProj() {
  B = basis(cam);
  FX = (LW * 0.5) / Math.tan(72 * Math.PI / 180 * 0.5);
  FY = FX; CX = LW / 2; CY = LH / 2;
}
function camSpace(p) {
  const dx = p[0] - cam.x, dy = p[1] - cam.y, dz = p[2] - cam.z;
  return [
    dx * B.r[0] + dy * B.r[1] + dz * B.r[2],
    dx * B.u[0] + dy * B.u[1] + dz * B.u[2],
    dx * B.f[0] + dy * B.f[1] + dz * B.f[2]
  ];
}
function projC(c) { return { x: CX + c[0] / c[2] * FX, y: CY - c[1] / c[2] * FY, d: c[2] }; }
function proj(p) { return projC(camSpace(p)); }
function clipNear(cs) {
  const out = [];
  for (let i = 0; i < cs.length; i++) {
    const a = cs[i], b = cs[(i + 1) % cs.length];
    const ain = a[2] >= NEAR, bin = b[2] >= NEAR;
    if (ain) out.push(a);
    if (ain !== bin) {
      const t = (NEAR - a[2]) / (b[2] - a[2]);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, NEAR]);
    }
  }
  return out;
}
function screenPoly(pts) {
  const cs = clipNear(pts.map(camSpace));
  if (cs.length < 3) return null;
  return cs.map(c => { const p = projC(c); return [p.x, p.y]; });
}
function depthOf(pts) {
  let s = 0;
  for (let i = 0; i < pts.length; i++) s += camSpace(pts[i])[2];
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
  const sp = screenPoly(pts);
  if (!sp || sp.length < 3) return null;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const p of sp) {
    if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
    if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
  }
  x0 = clamp(x0, 0, LW); x1 = clamp(x1, 0, LW);
  y0 = clamp(y0, 0, LH); y1 = clamp(y1, 0, LH);
  if (x1 - x0 < 4 || y1 - y0 < 4) return null;
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

// ---------- Floor Scale & Inverse Projection ----------
let SFAR = 200, SNEAR = 512, NEARZ = 0.9;
function computeScaleRange() {
  SFAR = proj([0, 0, ZB]).y;
  let lo = cam.z + 0.05, hi = ZB;
  for (let k = 0; k < 36; k++) {
    const m = (lo + hi) / 2;
    if (proj([0, 0, m]).y > LH) lo = m; else hi = m;
  }
  SNEAR = LH;
  NEARZ = hi;
}
function sScale(zy) { return clamp(0.5 + 0.5 * (zy - SFAR) / (SNEAR - SFAR), 0.475, 1.08); }
function sDeriv() { return 0.5 / (SNEAR - SFAR); }
function unprojFloor(sx, sy) {
  const nx = (sx - CX) / FX, ny = (CY - sy) / FY;
  const d = [
    B.r[0] * nx + B.u[0] * ny + B.f[0],
    B.r[1] * nx + B.u[1] * ny + B.f[1],
    B.r[2] * nx + B.u[2] * ny + B.f[2]
  ];
  if (d[1] >= -1e-5) return null;
  const t = -cam.y / d[1];
  return { x: cam.x + d[0] * t, z: cam.z + d[2] * t };
}
function heightForScreenY(x, z, target) {
  const vz = z - cam.z, cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
  if (Math.abs(cam.yaw) < 1e-6) {
    const k = (CY - target) / FY;
    return cam.y + vz * (-sp - k * cp) / (k * sp - cp);
  }
  let lo = -1, hi = 4.5;
  for (let i = 0; i < 36; i++) {
    const m = (lo + hi) / 2;
    if (proj([x, m, z]).y > target) lo = m; else hi = m;
  }
  return (lo + hi) / 2;
}

// ---------- Room Polygon & Collision ----------
const ROOM = [[-XW, ZF], [-XW, ZCH], [-XB, ZB], [XB, ZB], [XW, ZCH], [XW, ZF]];
function inRoom(x, z, m) {
  m = m || 0;
  if (z < ZF + m || Math.abs(x) > XW - m || z > ZB - m) return false;
  const zlim = Math.abs(x) <= XB ? ZB : ZCH + (XW - Math.abs(x)) * (ZB - ZCH) / (XW - XB);
  if (z > ZCH) {
    const nx = (ZB - ZCH), nz = (XW - XB), len = Math.hypot(nx, nz);
    const dist = ((XW - Math.abs(x)) * nx - (z - ZCH) * nz) / len;
    if (dist < m) return false;
  }
  return z <= zlim;
}
function nearestWallPush(x, z, m) {
  let px = clamp(x, -(XW - m), XW - m), pz = clamp(z, ZF + m, ZB - m);
  if (pz > ZCH) {
    const ax = Math.abs(px);
    const zlim = (ax <= XB ? ZB : ZCH + (XW - ax) * (ZB - ZCH) / (XW - XB)) - m * 1.4143;
    if (pz > zlim) {
      const sgn = px < 0 ? -1 : 1;
      const dx = (ZB - ZCH), dz = (XW - XB), len = Math.hypot(dx, dz);
      const nx = sgn * dx / len, nz = dz / len;
      const dist = ((XW - ax) * dx - (pz - ZCH) * dz) / len;
      const push = m - dist;
      if (push > 0) { px -= nx * push; pz -= nz * push; }
    }
  }
  return [px, pz];
}

// ---------- Time of Day & Weather ----------
function getTimeInfo(forceNightFlag) {
  let hour;
  if (testOverride && typeof testOverride.hour === "number") {
    hour = ((testOverride.hour % 24) + 24) % 24;
  } else if (solarHour != null) {
    hour = ((solarHour % 24) + 24) % 24;
  } else {
    let dt = null;
    try { if (typeof Q2 === "function") dt = Q2(); } catch (_) {}
    if (!dt) dt = new Date();
    hour = dt.getHours() + dt.getMinutes() / 60 + dt.getSeconds() / 3600;
    if (forceNightFlag === true && hour >= 7 && hour < 19) hour = 22.5;
  }
  const weather = weatherMode((testOverride && testOverride.weather) ? testOverride.weather : weatherKind);
  // Continuous solar arc (sunrise ~6:00, solar noon ~13:00, sunset ~19:30)
  const sunPhase = (hour - 6.0) / 13.5;
  const sunSin = Math.sin(clamp(sunPhase, 0, 1) * Math.PI);
  const dayMix = (hour >= 5.2 && hour <= 20.4) ? clamp((sunSin + 0.12) / 1.12, 0, 1) : 0;
  const duskMix = (hour > 5.0 && hour < 8.0) ? Math.sin(clamp((hour - 5.0) / 3.0, 0, 1) * Math.PI)
                : (hour > 17.2 && hour < 20.8) ? Math.sin(clamp((hour - 17.2) / 3.6, 0, 1) * Math.PI) : 0;
  const elev = 0.16 + 0.56 * sunSin;
  const azim = lerp(0.28, -0.34, clamp(sunPhase, 0, 1));
  const sLen = Math.hypot(0.82, elev, azim) || 1;
  const sunDir = [0.82 / sLen, elev / sLen, azim / sLen];
  const base = { hour, dayMix, duskMix, isNight: dayMix < 0.35, weather, sunDir };
  // Pass 6: while the Day/Night button animation runs, drive lighting from the
  // animation progress (solarU) instead of the raw clock hour, so the sweep never
  // sits in the dead night-hour plateau and keeps evolving until 100%.
  if (solarAnim && !(testOverride && typeof testOverride.hour === "number")) return solarCycleTime(base, weather);
  return base;
}

// Arc position s in [0,1]: 0 = deep night, 1 = full midday (hour 12.75).
// Night->Day: pre-dawn (s=0.05) -> sunrise -> morning -> midday.
// Day->Night: midday -> afternoon -> sunset -> blue hour -> night (s=0).
const DAY_END_MIX = 0.9864; // dayMix at the daytime endpoint hour 13.5 (exact match, no end snap)
function solarArcState(s, toDay) {
  s = clamp(s, 0, 1);
  const hour = toDay ? 4.6 + 8.15 * s : 12.75 + 8.65 * (1 - s);
  const dayMix = DAY_END_MIX * s; // linear in arc position: constant rate, no flattening near midday
  const duskMix = Math.pow(Math.sin(Math.PI * s), 1.4);
  const elev = 0.16 + 0.5515 * s; // 0.7115 = elevation at endpoint hour 13.5
  const azim = toDay ? lerp(0.28, -0.0645, s) : lerp(-0.0645, -0.34, 1 - s);
  const sLen = Math.hypot(0.82, elev, azim) || 1;
  return { hour, dayMix, duskMix, isNight: dayMix < 0.35, sunDir: [0.82 / sLen, elev / sLen, azim / sLen] };
}
function solarCycleTime(base, weather) {
  const A = solarAnim;
  const u = clamp(A.t / A.T, 0, 1);
  const e = u; // linear progress: constant lighting velocity right up to 100% (no ease-out hang)
  const arc = solarArcState(lerp(A.s0, A.s1, e), A.toDay);
  // Cross-fade from the exact lighting at click time into the arc over the first 12%
  const k = clamp(u / 0.12, 0, 1), kw = k * k * (3 - 2 * k);
  const F = A.from;
  const dayMix = lerp(F.dayMix, arc.dayMix, kw);
  const duskMix = lerp(F.duskMix, arc.duskMix, kw);
  const sd = [0, 1, 2].map(i => lerp(F.sunDir[i], arc.sunDir[i], kw));
  const sl = Math.hypot(sd[0], sd[1], sd[2]) || 1;
  return { hour: arc.hour, dayMix, duskMix, isNight: dayMix < 0.35, weather, sunDir: [sd[0] / sl, sd[1] / sl, sd[2] / sl] };
}

// ---------- Audio Helpers (using game's own sound engine, ZERO bulb hum) ----------
function sndGrab() { try { if (typeof le === "function") le(); if (typeof nc === "function") nc("tap"); } catch (_) {} }
function sndThrow(v) { try { if (typeof nc === "function") nc("throw", v); } catch (_) {} }
function sndIdle() { try { if (typeof nc === "function") nc("idle", 0, 0.15); } catch (_) {} }
function sndTink(v) {
  try {
    if (typeof Ot !== "undefined" && !Ot.sound) return;
    // Category 2 (C2-5): if the btnGeneric sample can't play (Cr returns false), fall back to U("tink")
    if (typeof Cr === "function" && Cr("btnGeneric", Math.min(1, (v || 0.45) * 0.9))) return;
    if (typeof dt === "number" && dt < 1) dt = 1;
    if (typeof U === "function") U("tink", v || 0.45);
  } catch (_) {}
}
// Category 2 (C2-5): dedicated apartment physics-impact sound, kept separate from the sndTink UI click.
// Category 1 Pass A (C1-1 / C1-20): apartment physics impacts use the cat bump sound
// (real "wood" clip via sndCatBump), never the btnGeneric UI button click.
function sndAptImpact(v) {
  sndCatBump(v);
}
function sndCatBump(v) {
  try {
    if (typeof Ot !== "undefined" && !Ot.sound) return;
    if (typeof v122yP === "function") { v122yP("wood", Math.min(0.65, (v || 0.32) * 0.85)); return; }
    sndTink(v || 0.32);
  } catch (_) {}
}
function sndCordClick(on) {
  try {
    if (typeof Ot !== "undefined" && !Ot.sound) return;
    if (typeof Cr === "function") { Cr("btnGeneric", on ? 0.62 : 0.48); return; }
    if (typeof dt === "number" && dt < 1) dt = 1;
    if (typeof U === "function") U("tink", on ? 0.52 : 0.38);
  } catch (_) {}
}

// ---------- 3D Cat (1-to-1 apartment physics + realistic-proportion moving legs) ----------
const cat = {
  x: 0.12, y: 0, z: 3.35, yaw: 0.35, st: "sit", until: 0, tx: 0, tz: 0,
  ph: 0, speed: 0, vx: 0, vy: 0, vz: 0, face: 1,
  blink: 0, nextBlink: 2300, earTw: 0, headTilt: 0, lookUser: 0,
  jump: null, stoolGoal: false, stoolApproach: false, crouch: 0, onStool: false, onDesk: false, onCrt: false,
  spin: 0, spinV: 0, sq: 0, landed: 0, air: false, ap: null, nextIdleMeow: 0,
  petAmt: 0, petTarget: 0, petSlide: 0, petCount: 0
};
let grab = null; // { id, dy, hist:[] }
let petGrab = null; // { id, lastX, lastY, downDist, strokeDist, lastMoteT }
const petTrail = []; // { x, y, life, maxLife, w }
const petMotes = []; // { x, y, vx, vy, life, maxLife, kind, sz }

// Pass 9: Real recorded cat purr clip (CC0 Public Domain, BigSoundBank #0436 by Joseph Sardin)
// Strictly NO synthesized Web Audio under the standing Real-Sounds rule.
// Override supported via window.YDTB_CAT_PURR_AUDIO (HTMLAudioElement | string URL | { start, stop }).
const DEFAULT_CAT_PURR_SRC = "./assets/snd_029_DEFAULT_CAT_PURR_SRC.mp3";
let purrAudioEl = null;
let purrSrcBound = "";
let purrVol = 0;
let purrTargetVol = 0;
const PURR_MAX_VOL = 0.38;

function getPurrAudioElement() {
  const h = window.YDTB_CAT_PURR_AUDIO;
  if (h instanceof HTMLAudioElement) return h;
  const src = (typeof h === "string" && h.length > 0) ? h : DEFAULT_CAT_PURR_SRC;
  if (!purrAudioEl || purrSrcBound !== src) {
    if (purrAudioEl) { try { purrAudioEl.pause(); } catch (_) {} }
    purrAudioEl = new Audio(src);
    purrAudioEl.loop = true;
    purrAudioEl.preload = "auto";
    purrAudioEl.volume = 0;
    purrSrcBound = src;
  }
  return purrAudioEl;
}
function purrEffectiveMax() {
  if (typeof document !== "undefined" && document.hidden) return 0;
  if (typeof Ot !== "undefined") {
    if (!Ot.sound) return 0;
    const v = typeof Ot.vol === "number" && isFinite(Ot.vol) ? clamp(Ot.vol, 0, 1) : 0.8;
    return PURR_MAX_VOL * v;
  }
  return PURR_MAX_VOL;
}
function startRealPurrHook() {
  try {
    const maxV = purrEffectiveMax();
    if (maxV <= 0.001) { stopRealPurrHook(); return; }
    const h = window.YDTB_CAT_PURR_AUDIO;
    if (h && typeof h === "object" && !(h instanceof HTMLAudioElement) && typeof h.start === "function") {
      h.start();
      purrTargetVol = maxV;
      return;
    }
    const el = getPurrAudioElement();
    if (!el) return;
    el.loop = true;
    purrTargetVol = maxV;
    if (el.paused) {
      el.volume = Math.max(0.005, Math.min(maxV, purrVol));
      const p = el.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    }
  } catch (_) {}
}
function stopRealPurrHook() {
  try {
    purrTargetVol = 0;
    const h = window.YDTB_CAT_PURR_AUDIO;
    if (h && typeof h === "object" && !(h instanceof HTMLAudioElement) && typeof h.stop === "function") {
      h.stop();
    }
  } catch (_) {}
}
function tickRealPurrFade(dt) {
  try {
    if (!purrAudioEl && !(window.YDTB_CAT_PURR_AUDIO instanceof HTMLAudioElement)) return;
    const el = (window.YDTB_CAT_PURR_AUDIO instanceof HTMLAudioElement) ? window.YDTB_CAT_PURR_AUDIO : purrAudioEl;
    if (!el) return;
    const maxV = purrEffectiveMax();
    const effTarget = purrTargetVol > 0 ? maxV : 0;
    if (effTarget <= 0.001 && (typeof document !== "undefined" && document.hidden || (typeof Ot !== "undefined" && !Ot.sound))) {
      purrVol = 0;
      if (!el.paused) { el.volume = 0; el.pause(); }
      return;
    }
    if (effTarget > purrVol) {
      purrVol = Math.min(effTarget, purrVol + dt * 1.75); // ~220ms cozy fade-in
    } else if (effTarget < purrVol) {
      purrVol = Math.max(effTarget, purrVol - dt * 1.05); // ~360ms smooth fade-out
    }
    const clamped = Math.max(0, Math.min(1, purrVol));
    if (Math.abs(el.volume - clamped) > 0.002) el.volume = clamped;
    if (effTarget <= 0 && purrVol <= 0.003 && !el.paused) {
      el.volume = 0;
      el.pause();
    }
  } catch (_) {}
}
try {
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      purrTargetVol = 0; purrVol = 0;
      const el = (window.YDTB_CAT_PURR_AUDIO instanceof HTMLAudioElement) ? window.YDTB_CAT_PURR_AUDIO : purrAudioEl;
      if (el && !el.paused) { try { el.volume = 0; el.pause(); } catch (_) {} }
    }
  });
} catch (_) {}

function catReset() {
  Object.assign(cat, {
    x: 0.12, y: 0, z: 3.35, yaw: 0.35, st: "sit",
    until: performance.now() + 1400, jump: null, onStool: false, onDesk: false, onCrt: false, deskApproach: false, crtApproach: false,
    air: false, ap: null, spin: 0, spinV: 0, vx: 0, vy: 0, vz: 0,
    stoolGoal: false, stoolApproach: false
  });
  grab = null;
}

// Pass 19: Real solid 3D Computer Desk + CRT Monitor collision geometry (matches webgl2_scene.js)
const DESK_X0 = -XW;
const DESK_X1 = -XW + DESK.w;           // -1.37
const DESK_TOP_Y = DESK.h;              // 0.78
const DESK_UNDER_Y = DESK.h - 0.12;     // 0.66 (clear under-desk tunnel height; cat stands ~0.32m)
const CRT_BOX = { x0: -XW, x1: -XW + 0.52, y0: DESK.h, y1: DESK.h + 0.56, z0: 2.48, z1: 3.08 };
// Pass 20: flat top of the CRT monitor (main front housing top = chassis top by1 + 0.432, vents +0.436)
const CRT_TOP = { x0: -XW + 0.20, x1: -XW + 0.475, z0: 2.53, z1: 3.03, y: DESK.h + 0.118 + 0.434 };
const CRT_TOP_Y = CRT_TOP.y;                 // 1.332
const CRT_TOP_C = { x: (CRT_TOP.x0 + CRT_TOP.x1) / 2, z: (CRT_TOP.z0 + CRT_TOP.z1) / 2 };
function overCrtTop(x, z, pad) {
  const p = pad == null ? 0.08 : pad;
  // Pass 20: generous room-side (+X) reach so carrying the cat toward the monitor from the room,
  // above the CRT top height, eases onto the top instead of bumping the front face.
  return x >= CRT_TOP.x0 - p && x <= CRT_TOP.x1 + Math.max(p, 0.24) && z >= CRT_TOP.z0 - p && z <= CRT_TOP.z1 + p;
}
function crtTopSpot(x, z) {
  return [clamp(x, CRT_TOP.x0 + 0.03, CRT_TOP.x1 - 0.03), clamp(z, CRT_TOP.z0 + 0.10, CRT_TOP.z1 - 0.10)];
}
const DESK_LEG_W = 0.055;
const DESK_UNDER_SOLIDS = [
  // 4 corner desk legs
  { x0: -XW + 0.03, x1: -XW + 0.03 + DESK_LEG_W, z0: DESK.z1 + 0.03, z1: DESK.z1 + 0.03 + DESK_LEG_W, y1: DESK.h - 0.045 },
  { x0: DESK_X1 - 0.03 - DESK_LEG_W, x1: DESK_X1 - 0.03, z0: DESK.z1 + 0.03, z1: DESK.z1 + 0.03 + DESK_LEG_W, y1: DESK.h - 0.045 },
  { x0: -XW + 0.03, x1: -XW + 0.03 + DESK_LEG_W, z0: DESK.z2 - 0.03 - DESK_LEG_W, z1: DESK.z2 - 0.03, y1: DESK.h - 0.045 },
  { x0: DESK_X1 - 0.03 - DESK_LEG_W, x1: DESK_X1 - 0.03, z0: DESK.z2 - 0.03 - DESK_LEG_W, z1: DESK.z2 - 0.03, y1: DESK.h - 0.045 },
  // Under-desk retro PC tower / crate
  { x0: -XW + 0.10, x1: -XW + 0.56, z0: DESK.z1 + 0.12, z1: DESK.z1 + 0.52, y1: 0.42 }
];
function inDeskFootprint(x, z, pad) {
  const p = pad || 0;
  return x <= DESK_X1 + p && z >= DESK.z1 - p && z <= DESK.z2 + p;
}
function inCrtFootprint(x, z, pad) {
  const p = pad || 0;
  return x <= CRT_BOX.x1 + p && z >= CRT_BOX.z0 - p && z <= CRT_BOX.z1 + p;
}
function isClearDeskTop(x, z) {
  // Pass 20: pulled inward so all four paws (~0.11 m reach) sit squarely on the wooden tabletop
  return x >= -XW + 0.14 && x <= DESK_X1 - 0.11 && z >= DESK.z1 + 0.11 && z <= DESK.z2 - 0.11 && !inCrtFootprint(x, z, 0.09);
}
function hitsUnderDeskSolid(x, z, r, y) {
  const rad = r || 0.12;
  const yy = y == null ? 0 : y;
  for (const b of DESK_UNDER_SOLIDS) {
    if (yy >= b.y1) continue;
    const cx = clamp(x, b.x0, b.x1), cz = clamp(z, b.z0, b.z1);
    if (Math.hypot(x - cx, z - cz) < rad) return b;
  }
  return null;
}
function nearestClearDeskSpot(x, z) {
  // Pass 20: keep the cat centre >= ~0.13 m inside the desk right edge (DESK_X1) and front/back edges
  const cx = clamp(x, -XW + 0.16, DESK_X1 - 0.13);
  // Front clear zone: z in [2.16, 2.38]; Back clear zone: z in [3.17, 3.42]
  if (z < 2.78) return [cx, clamp(z, DESK.z1 + 0.11, CRT_BOX.z0 - 0.10)];
  return [cx, clamp(z, CRT_BOX.z1 + 0.09, DESK.z2 - 0.13)];
}
function pushOutOfRect(x, z, x0, x1, z0, z1, pad) {
  const px0 = x0 - pad, px1 = x1 + pad, pz0 = z0 - pad, pz1 = z1 + pad;
  const dR = Math.abs(px1 - x), dF = Math.abs(z - pz0), dB = Math.abs(pz1 - z);
  if (dR <= dF && dR <= dB) return [px1, z, 1, 0];
  if (dF <= dB) return [x, pz0, 0, -1];
  return [x, pz1, 0, 1];
}

function walkable(x, z) {
  if (!inRoom(x, z, 0.16)) return false;
  if (z < NEARZ + 0.12) return false;
  // Pass 19: Cat can walk freely UNDER the desk between legs & PC tower, never clipping through them!
  if (hitsUnderDeskSolid(x, z, 0.13, 0)) return false;
  if (Math.hypot(x - STOOL.x, z - STOOL.z) < STOOL.r + 0.14) return false;
  // v128 WIP: album end table on the back-left chamfer wall
  if (inEndTableFootprint(x, z, 0.13)) return false;
  return true;
}
function randomTarget() {
  for (let i = 0; i < 80; i++) {
    const x = -XW + 0.3 + Math.random() * (2 * XW - 0.6);
    const z = NEARZ + 0.15 + Math.random() * (ZB - 0.35 - NEARZ - 0.15);
    if (walkable(x, z)) return [x, z];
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
  if (cat.deskApproach || cat.crtApproach) {
    const toCrt = !!cat.crtApproach && !cat.deskApproach;
    cat.deskApproach = false; cat.crtApproach = false;
    cat.st = "crouch"; cat.crouch = 0; cat.until = now + 360;
    cat.jumpGoal = toCrt ? "crt" : "desk";
    const gx = toCrt ? CRT_TOP_C.x : DESK_X1 - 0.20, gz = toCrt ? CRT_TOP_C.z : (cat.z < 2.78 ? 2.26 : 3.29);
    cat.yaw = Math.atan2(gx - cat.x, gz - cat.z);
    return;
  }
  if (cat.stoolApproach) {
    cat.stoolApproach = false;
    cat.st = "crouch"; cat.crouch = 0; cat.until = now + 360;
    cat.yaw = Math.atan2(STOOL.x - cat.x, STOOL.z - cat.z);
    return;
  }
  cat.st = "sit"; cat.speed = 0;
  cat.until = now + 1800 + Math.random() * 2800;
  if (Math.random() < 0.45) cat.lookUser = now;
}
function pickNext(now) {
  // Pass 20: perched on the warm CRT top -> hop down to the desk (sometimes) or straight to the floor
  if (cat.onCrt) {
    cat.onCrt = false; cat.st = "jump";
    if (Math.random() < 0.55) {
      const spot = nearestClearDeskSpot(-XW + 0.36, cat.z < 2.78 ? 2.26 : 3.29);
      cat.jump = { t: 0, T: 0.46, sx: cat.x, sy: CRT_TOP_Y, sz: cat.z, ex: spot[0], ey: DESK.h, ez: spot[1], peak: CRT_TOP_Y + 0.10, toStool: false, toDesk: true };
    } else {
      const tx = DESK_X1 + 0.40, tz = clamp(cat.z + (Math.random() - 0.5) * 0.5, DESK.z1, DESK.z2);
      const tgt = walkable(tx, tz) ? [tx, tz] : randomTarget();
      cat.jump = { t: 0, T: 0.56, sx: cat.x, sy: CRT_TOP_Y, sz: cat.z, ex: tgt[0], ey: 0, ez: tgt[1], peak: CRT_TOP_Y + 0.12, toStool: false };
    }
    cat.yaw = Math.atan2(cat.jump.ex - cat.x, cat.jump.ez - cat.z);
    return;
  }
  if (cat.onDesk) {
    // sometimes hop from the desk up onto the warm CRT top
    if (Math.random() < 0.40) {
      cat.onDesk = false; cat.st = "crouch"; cat.crouch = 0; cat.until = now + 360;
      cat.jumpGoal = "crtFromDesk";
      cat.yaw = Math.atan2(CRT_TOP_C.x - cat.x, CRT_TOP_C.z - cat.z);
      return;
    }
    const tx = DESK_X1 + 0.36 + Math.random() * 0.25;
    const tz = clamp(cat.z + (Math.random() - 0.5) * 0.5, DESK.z1, DESK.z2);
    const tgt = walkable(tx, tz) ? [tx, tz] : randomTarget();
    cat.onDesk = false; cat.st = "jump";
    cat.jump = { t: 0, T: 0.46, sx: cat.x, sy: DESK.h, sz: cat.z, ex: tgt[0], ey: 0, ez: tgt[1], peak: DESK.h + 0.16, toStool: false };
    cat.yaw = Math.atan2(tgt[0] - cat.x, tgt[1] - cat.z);
    return;
  }
  if (cat.onStool) {
    // Category 1 Pass B (C1-19): the air-pose rear tail reaches ~0.43 m behind the root, and the stool
    // (x = XW - 0.34) sits only 0.34 m from the right wall. Turning to face the jump at takeoff swung the
    // tail straight into the right wall. Keep the perched heading (facing the window, tail into the room)
    // through takeoff, land >= 0.78 m into the room so the tail clears the stool once the cat turns to face
    // its travel direction, and only turn during the last part of the flight (see the jump step below).
    const yaw0 = cat.yaw;
    const a = Math.PI + (Math.random() - 0.5) * 1.0;
    const tx = STOOL.x + Math.cos(a) * 0.80, tz = STOOL.z + Math.sin(a) * 0.80;
    let tgt = walkable(tx, tz) ? [tx, tz] : [STOOL.x - 0.80, STOOL.z];
    if (Math.hypot(tgt[0] - STOOL.x, tgt[1] - STOOL.z) < 0.72 || tgt[0] > STOOL.x - 0.45) tgt = [STOOL.x - 0.80, STOOL.z];
    cat.onStool = false; cat.st = "jump";
    cat.jump = { t: 0, T: 0.50, sx: cat.x, sy: STOOL.h, sz: cat.z, ex: tgt[0], ey: 0, ez: tgt[1], peak: STOOL.h + 0.18, toStool: false, fromStool: true, yaw0, yaw1: Math.atan2(tgt[0] - cat.x, tgt[1] - cat.z) };
    cat.yaw = yaw0;
    return;
  }
  // Pass 20: occasionally head to the desk and jump up onto it or straight onto the CRT top
  if (Math.random() < 0.24) {
    const front = Math.random() < 0.5;
    const ax = DESK_X1 + 0.30, az = front ? 2.26 : 3.30;
    if (walkable(ax, az)) {
      const toCrt = Math.random() < 0.5;
      cat.tx = ax; cat.tz = az; cat.st = "walk"; cat.stoolApproach = false;
      cat.deskApproach = !toCrt; cat.crtApproach = toCrt;
      return;
    }
  }
  if (Math.random() < 0.28) {
    const d = Math.hypot(cat.x - STOOL.x, cat.z - STOOL.z);
    if (d < 0.85 && d > STOOL.r + 0.12) {
      cat.st = "crouch"; cat.crouch = 0; cat.until = now + 360;
      cat.yaw = Math.atan2(STOOL.x - cat.x, STOOL.z - cat.z);
      return;
    }
    const ang = Math.atan2(cat.z - STOOL.z, cat.x - STOOL.x);
    let ax = STOOL.x + Math.cos(ang) * 0.56, az = STOOL.z + Math.sin(ang) * 0.56;
    if (!walkable(ax, az)) { ax = STOOL.x - 0.56; az = STOOL.z; }
    if (walkable(ax, az)) {
      cat.tx = ax; cat.tz = az; cat.st = "walk"; cat.stoolApproach = true; return;
    }
  }
  const t = randomTarget();
  cat.tx = t[0]; cat.tz = t[1]; cat.st = "walk"; cat.stoolApproach = false;
}

function aiStep(dt, now) {
  if (cat.st === "walk") {
    const dx = cat.tx - cat.x, dz = cat.tz - cat.z, d = Math.hypot(dx, dz);
    const want = Math.atan2(dx, dz);
    cat.yaw += clamp(angDiff(cat.yaw, want), -4.8 * dt, 4.8 * dt);
    const sp = 0.64 * Math.min(1, Math.max(0.28, d / 0.4));
    if (d < 0.06) { arrive(now); return; }
    const step = Math.min(d, sp * dt);
    const nx = cat.x + dx / d * step, nz = cat.z + dz / d * step;
    if (walkable(nx, nz) || (cat.stoolApproach && Math.hypot(nx - STOOL.x, nz - STOOL.z) > STOOL.r - 0.02)) {
      cat.x = nx; cat.z = nz;
    } else { arrive(now); return; }
    cat.ph += step / 0.17;
    cat.speed = sp;
  } else if (cat.st === "crouch") {
    cat.crouch = Math.min(1, cat.crouch + dt * 3.5);
    if (now >= cat.until) {
      cat.st = "jump";
      const goal = cat.jumpGoal; cat.jumpGoal = null;
      if (goal === "crtFromDesk") {
        cat.jump = { t: 0, T: 0.50, sx: cat.x, sy: DESK.h, sz: cat.z, ex: CRT_TOP_C.x, ey: CRT_TOP_Y, ez: CRT_TOP_C.z, peak: CRT_TOP_Y + 0.16, toStool: false, toCrt: true };
      } else if (goal === "crt") {
        cat.jump = { t: 0, T: 0.62, sx: cat.x, sy: 0, sz: cat.z, ex: CRT_TOP_C.x, ey: CRT_TOP_Y, ez: CRT_TOP_C.z, peak: CRT_TOP_Y + 0.30, toStool: false, toCrt: true };
      } else if (goal === "desk") {
        const spot = nearestClearDeskSpot(-XW + 0.36, cat.z < 2.78 ? 2.26 : 3.29);
        cat.jump = { t: 0, T: 0.52, sx: cat.x, sy: 0, sz: cat.z, ex: spot[0], ey: DESK.h, ez: spot[1], peak: DESK.h + 0.30, toStool: false, toDesk: true };
      } else {
        cat.jump = { t: 0, T: 0.48, sx: cat.x, sy: 0, sz: cat.z, ex: STOOL.x, ey: STOOL.h, ez: STOOL.z, peak: STOOL.h + 0.34, toStool: true };
      }
      cat.crouch = 0;
    }
  } else if (cat.st === "jump") {
    const j = cat.jump;
    j.t += dt;
    const u = Math.min(1, j.t / j.T);
    cat.x = lerp(j.sx, j.ex, u);
    cat.z = lerp(j.sz, j.ez, u);
    const lin = lerp(j.sy, j.ey, u);
    cat.y = lin + 4 * u * (1 - u) * (j.peak - Math.max(j.sy, j.ey) * 0.5 - (j.sy + j.ey) * 0.25);
    if (j.fromStool) {
      // C1-19: hold the perched heading until u = 0.60 (tail still above the stool seat and the body well
      // left of the stool), then smoothly turn to face the landing direction before touchdown.
      const kT = clamp((u - 0.60) / 0.40, 0, 1);
      const sT = kT * kT * (3 - 2 * kT);
      cat.yaw = j.yaw0 + angDiff(j.yaw0, j.yaw1) * sT;
    }
    if (u >= 1) {
      cat.y = j.ey; cat.onStool = !!j.toStool; cat.onDesk = !!j.toDesk; cat.onCrt = !!j.toCrt; cat.jump = null;
      cat.st = "sit"; cat.sq = now;
      cat.until = now + ((cat.onStool || cat.onDesk || cat.onCrt) ? 4000 + Math.random() * 3500 : 1400 + Math.random() * 1800);
      if (cat.onCrt) cat.yaw = Math.PI * 0.5;
      if (cat.onStool) cat.yaw = Math.PI * 0.45 + (Math.random() - 0.5) * 0.6;
      sndAptImpact(0.22);
    }
  } else if (cat.st === "sit" || cat.st === "idle" || cat.st === "stand") {
    if (Math.random() < dt * 0.25) cat.earTw = now;
    if (Math.random() < dt * 0.14) cat.headTilt = now;
    if (now >= cat.until) {
      if (cat.st === "sit" && Math.random() < 0.20) {
        cat.st = "sleep";
        cat.until = now + 5500 + Math.random() * 4500;
      } else {
        pickNext(now);
      }
    }
  } else if (cat.st === "sleep") {
    if (now >= cat.until) pickNext(now);
  }
}

// ---------- Cat Grab / Fling / Tumble Physics ----------
function catFootScreen() { return proj([cat.x, cat.y, cat.z]); }
function catScreenBox() {
  const f = proj([cat.x, cat.y, cat.z]);
  const top = proj([cat.x, cat.y + 0.38, cat.z]);
  const mid = proj([cat.x, cat.y + 0.15, cat.z]);
  const rx = Math.abs(proj([cat.x + 0.20, cat.y + 0.15, cat.z]).x - mid.x);
  const rz = Math.abs(proj([cat.x, cat.y + 0.15, cat.z + 0.20]).x - mid.x);
  const r = Math.max(rx, rz);
  const w = Math.max(24, r * 2.2), h = Math.max(24, Math.abs(f.y - top.y) * 1.15);
  return { x0: f.x - w / 2, x1: f.x + w / 2, y0: f.y - h, y1: f.y + 6 };
}
function hitCat(p) {
  if (view !== "room" || camAnim) return false;
  const b = catScreenBox();
  // Pass 16: generous catch radius while the cat is airborne (mid-air catching), slightly larger pad
  // while it is perched on the stool so the stool/seat never steals the grab.
  const air = cat.st === "air" || cat.air;
  const padX = air ? 26 : (cat.onStool ? 14 : 6);
  const padY = air ? 26 : (cat.onStool ? 14 : 6);
  if (p.x >= b.x0 - padX && p.x <= b.x1 + padX && p.y >= b.y0 - padY && p.y <= b.y1 + padY) return true;
  if (air) {
    const c = proj([cat.x, cat.y + 0.16, cat.z]);
    if (Math.hypot(p.x - c.x, p.y - c.y) <= 44) return true;
  }
  return false;
}
function hitWindowCat(p) {
  if (view !== "window" || camAnim || !cat.onStool) return false;
  if (stepBackRect && hitRect(stepBackRect, p)) return false;
  const b = catScreenBox();
  return p.x >= b.x0 - 16 && p.x <= b.x1 + 16 && p.y >= b.y0 - 14 && p.y <= b.y1 + 12;
}
function spawnPetMotes(x, y, count) {
  for (let i = 0; i < count; i++) {
    petMotes.push({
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
  if (!petGrab) cat.petTarget = Math.max(0, cat.petTarget - dt * 1.35);
  const k = petGrab ? 11.0 : 4.2;
  cat.petAmt += (cat.petTarget - cat.petAmt) * Math.min(1, dt * k);
  if (cat.petAmt < 0.002 && !petGrab) cat.petAmt = 0;

  // Pass 10: petting stroke-trail effect removed (motes, cat response & real purr kept)

  // Update & draw subtle warm floating hearts & sparkles
  if (petMotes.length > 0) {
    ctx.save();
    for (let i = petMotes.length - 1; i >= 0; i--) {
      const m = petMotes[i];
      m.life += dt;
      if (m.life >= m.maxLife) { petMotes.splice(i, 1); continue; }
      m.x += m.vx * dt + Math.sin(m.life * 6.5 + i) * 6 * dt;
      m.y += m.vy * dt;
      const u = m.life / m.maxLife;
      const alpha = u < 0.18 ? (u / 0.18) : (1 - (u - 0.18) / 0.82);
      const s = m.sz * (0.8 + 0.35 * Math.sin(u * Math.PI));
      if (m.kind === "heart") {
        ctx.save();
        ctx.translate(m.x, m.y);
        ctx.fillStyle = "rgba(255, 122, 148, " + (alpha * 0.92).toFixed(3) + ")";
        ctx.strokeStyle = "rgba(110, 28, 42, " + (alpha * 0.65).toFixed(3) + ")";
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.moveTo(0, s * 0.38);
        ctx.bezierCurveTo(-s, -s * 0.32, -s * 0.58, -s * 1.18, 0, -s * 0.44);
        ctx.bezierCurveTo(s * 0.58, -s * 1.18, s, -s * 0.32, 0, s * 0.38);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else {
        ctx.fillStyle = "rgba(255, 228, 132, " + (alpha * 0.92).toFixed(3) + ")";
        ctx.strokeStyle = "rgba(130, 82, 20, " + (alpha * 0.55).toFixed(3) + ")";
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y - s);
        ctx.lineTo(m.x + s * 0.34, m.y - s * 0.34);
        ctx.lineTo(m.x + s, m.y);
        ctx.lineTo(m.x + s * 0.34, m.y + s * 0.34);
        ctx.lineTo(m.x, m.y + s);
        ctx.lineTo(m.x - s * 0.34, m.y + s * 0.34);
        ctx.lineTo(m.x - s, m.y);
        ctx.lineTo(m.x - s * 0.34, m.y - s * 0.34);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.restore();
  }
}
function worldToAp(x, y, z) {
  const f = proj([x, 0, z]);
  const p = proj([x, y, z]);
  const sc = sScale(f.y);
  return { sx: f.x, zy: f.y, ha: Math.max(0, (f.y - p.y) / sc) };
}
function apToWorld(ap) {
  const g = unprojFloor(ap.sx, ap.zy);
  if (!g) return null;
  const sc = sScale(ap.zy);
  const targetY = ap.zy - ap.ha * sc;
  const wy = Math.max(0, heightForScreenY(g.x, g.z, targetY));
  return { x: g.x, y: wy, z: g.z };
}
// Pass 16: unrestricted carry. The old drag path clamped the pointer to [12, LW-12] x [36, LH-6] and pushed
// the cat 0.22 m off every wall, and bailed out entirely when the pointer ray went above the horizon, which
// made a hard invisible edge near the right wall / corkboard / stool. Now the pointer is used as-is (only
// limited to the logical canvas), rays above the horizon are intersected with the back/side wall planes, and
// the cat is clamped ONLY to the real room interior with a small 0.10 m safety margin.
const CARRY_MARGIN = 0.10;
// Category 1 Pass B (C1-16..C1-18): oriented 3D cat clearance, from the measured live V2.4 rig bounds.
// Held: height 0.37-0.442 m, rear tail 0.433 m, half-width 0.101 m. Air/jump: height 0.420 m, rear tail 0.427 m.
// Thrown: height 0.404 m (spin roll can swing the body to ~0.414 m), rear tail 0.459 m, spun half-width ~0.414 m.
const HELD_CEIL_DROP = 0.46;   // was 0.22 (root <= 2.78 let the held head reach ~3.22)
const AIR_CEIL_DROP = 0.44;    // was 0.25
const HELD_BODY_R = 0.12;
const HELD_TAIL_LEN = 0.45;
const AIR_BODY_R = 0.42;       // covers the thrown body at any spin roll
const AIR_TAIL_LEN = 0.47;
const TAIL_TIP_PAD = 0.015;
// Inward half-planes of the room footprint: left, right, back, near (front) and both 45-degree chamfers.
function catClearWalls(nearZ) {
  const ax = ZB - ZCH, az = XW - XB, len = Math.hypot(ax, az);
  return [
    (x, z) => x + XW,
    (x, z) => XW - x,
    (x, z) => ZB - z,
    (x, z) => z - nearZ,
    (x, z) => ((XW - x) * ax - (z - ZCH) * az) / len,
    (x, z) => ((XW + x) * ax - (z - ZCH) * az) / len
  ];
}
const CAT_WALL_N = (() => {
  const ax = ZB - ZCH, az = XW - XB, len = Math.hypot(ax, az);
  return [[1, 0], [-1, 0], [0, -1], [0, 1], [-ax / len, -az / len], [ax / len, -az / len]];
})();
// Horizontal support envelope of the live V2.4 rig, sampled every 10 degrees of local direction
// (index 0 = local +X side, 9 = local +Z front, 27 = local -Z rear). HELD = max(held, pull-to-face held);
// AIR = max(air, leap, thrown at every spin roll). Between samples the larger neighbour is used, plus a pad.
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
// C1-17 / C1-18: moves the root inward until, for every wall plane, the root's distance is at least the
// cat's oriented support extent toward that wall (body, head/front, and rear tail, spin included).
// Returns [x, z, hitNx, hitNz] (hit normal is zero when nothing moved).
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
  const nx = (sx - CX) / FX, ny = (CY - sy) / FY;
  const d = [
    B.r[0] * nx + B.u[0] * ny + B.f[0],
    B.r[1] * nx + B.u[1] * ny + B.f[1],
    B.r[2] * nx + B.u[2] * ny + B.f[2]
  ];
  // Pass 17: intersect the pointer ray with EVERY interior boundary (floor, ceiling, left/right/back/front
  // walls and both 45-degree chamfers) and take the nearest positive hit. The old code took the floor plane
  // first whenever the ray pointed slightly downward, which for the window area landed far outside the room
  // and got shoved into the back-right chamfer corner (invisible wall over the window).
  const m = CARRY_MARGIN;
  let best = null, kind = null;
  const consider = (t, k) => { if (t > 1e-4 && (best === null || t < best)) { best = t; kind = k; } };
  if (d[1] < -1e-6) consider(-cam.y / d[1], "floor");
  if (d[1] > 1e-6) consider((YC - HELD_CEIL_DROP - cam.y) / d[1], "ceil");
  if (d[0] > 1e-6) consider((XW - m - cam.x) / d[0], "wall");
  if (d[0] < -1e-6) consider((-XW + m - cam.x) / d[0], "wall");
  if (d[2] > 1e-6) consider((ZB - m - cam.z) / d[2], "wall");
  if (d[2] < -1e-6) consider((ZF + m - cam.z) / d[2], "wall");
  {
    const ax = ZB - ZCH, az = XW - XB, len = Math.hypot(ax, az);
    // right chamfer: (XW - x) * ax - (z - ZCH) * az = m * len
    const denR = d[0] * ax + d[2] * az;
    if (Math.abs(denR) > 1e-9) consider(((XW - cam.x) * ax - (cam.z - ZCH) * az - m * len) / denR, "chamferR");
    // left chamfer: (XW + x) * ax - (z - ZCH) * az = m * len
    const denL = -d[0] * ax + d[2] * az;
    if (Math.abs(denL) > 1e-9) consider(((XW + cam.x) * ax - (cam.z - ZCH) * az - m * len) / denL, "chamferL");
  }
  if (best === null) return null;
  const hx = cam.x + d[0] * best, hy = cam.y + d[1] * best, hz = cam.z + d[2] * best;
  // A chamfer/back hit is only valid on that wall's own span; if the nearest plane hit lies outside the room
  // polygon (e.g. the infinite chamfer plane beyond a corner) fall back to the clamped room push.
  return { x: hx, y: hy, z: hz, floor: kind === "floor", kind, t: best, dir: d };
}
function bumpCatOffStool(wx, wy, wz) {
  const srad = STOOL.r + 0.15;
  const sdx = wx - STOOL.x, sdz = wz - STOOL.z;
  const sd = Math.hypot(sdx, sdz);
  let nnx = sd > 1e-4 ? sdx / sd : -1, nnz = sd > 1e-4 ? sdz / sd : 0;
  // Prefer pushing into the room (-X) if the outward vector would hit the right wall
  const cands = [
    [STOOL.x + nnx * srad, STOOL.z + nnz * srad, nnx, nnz],
    [STOOL.x - srad, STOOL.z, -1, 0],
    [STOOL.x - srad * 0.78, STOOL.z - srad * 0.65, -0.78, -0.65],
    [STOOL.x - srad * 0.78, STOOL.z + srad * 0.65, -0.78, 0.65]
  ];
  let px = STOOL.x - srad, pz = STOOL.z, ox = -1, oz = 0;
  for (const c of cands) {
    if (inRoom(c[0], c[1], CARRY_MARGIN) && c[0] <= XW - CARRY_MARGIN && c[1] >= ZF + CARRY_MARGIN && c[1] <= ZB - CARRY_MARGIN) {
      px = c[0]; pz = c[1]; ox = c[2]; oz = c[3]; break;
    }
  }
  const py = clamp(wy, 0.08, STOOL.h - 0.08);
  cat.x = px; cat.y = py; cat.z = pz;
  cat.onStool = false;
  grab = null;
  cat.faceClose = 0;
  const ap = worldToAp(cat.x, cat.y, cat.z);
  cat.st = "air"; cat.air = true;
  cat.ap = {
    sx: ap.sx, zy: ap.zy, ha: ap.ha,
    vx: clamp(ox * 135, -180, 180),
    vz: clamp(oz * 75, -90, 90),
    vh: 85
  };
  cat.spin = 0;
  cat.spinV = ox < 0 ? -0.18 : 0.18;
  sndAptImpact(0.38);
}
function bumpCatOffDesk(px, py, pz, ox, oz) {
  let bx = clamp(px, -(XW - CARRY_MARGIN), XW - CARRY_MARGIN);
  let bz = clamp(pz, ZF + CARRY_MARGIN, ZB - CARRY_MARGIN);
  if (!inRoom(bx, bz, CARRY_MARGIN)) {
    const q = nearestWallPush(bx, bz, CARRY_MARGIN);
    bx = q[0]; bz = q[1];
  }
  cat.x = bx; cat.y = clamp(py, 0.08, YC - 0.25); cat.z = bz;
  cat.onStool = false; cat.onDesk = false; cat.onCrt = false;
  grab = null;
  const ap = worldToAp(cat.x, cat.y, cat.z);
  cat.st = "air"; cat.air = true;
  cat.ap = {
    sx: ap.sx, zy: ap.zy, ha: ap.ha,
    vx: clamp(ox * 140, -180, 180),
    vz: clamp(oz * 80, -95, 95),
    vh: 80
  };
  cat.spin = 0;
  cat.spinV = ox >= 0 ? 0.18 : -0.18;
  sndAptImpact(0.38);
}
function placeHeldRoom(p, isInitialGrab) {
  if (!p || !grab) return;
  if (grab && grab.inspect) return;
  if (grab) grab.lastP = { x: p.x, y: p.y };
  const sx = clamp(p.x + (grab && grab.anchorX ? grab.anchorX : 0), 0, LW);
  const sy = clamp(p.y + (grab ? grab.dy : 0), 0, LH);
  const g = carryRayPoint(sx, sy);
  if (!g) return;
  const d = g.dir;

  // Pass 19: Continuous carry-depth plane + Combo 1 (Pull-to-Face) + Combo 2 (Wheel/Pinch Z)
  const zMin = Math.max(ZF + 0.28, cam.z + 0.62);
  const zMax = ZB - 0.35;
  if (grab && grab.carryZ == null) {
    grab.carryZ = clamp(cat.z, zMin, zMax);
    grab.lifted = cat.y > 0.06 || !!grab.pickedFromStool || !!grab.pickedFromDesk;
  }

  let carryZ = grab ? grab.carryZ : clamp(cat.z, zMin, zMax);
  let tPlane = d[2] > 1e-5 ? (carryZ - cam.z) / d[2] : Infinity;
  let pyPlane = (tPlane > 0.15 && isFinite(tPlane)) ? (cam.y + d[1] * tPlane) : g.y;
  let pxPlane = (tPlane > 0.15 && isFinite(tPlane)) ? (cam.x + d[0] * tPlane) : g.x;

  const floorInRoom = g.floor && inRoom(g.x, g.z, CARRY_MARGIN);
  const zManual = grab && grab.manualZ;
  let wx, wy, wz, hitT;

  if (!zManual && floorInRoom && ((grab && !grab.lifted && pyPlane <= 0.14) || g.t <= tPlane + 1e-4)) {
    wx = g.x;
    wz = g.z;
    wy = 0;
    hitT = g.t;
    if (grab) {
      const targetFloorZ = clamp(wz, zMin, zMax);
      grab.carryZ = clamp(grab.carryZ + clamp((targetFloorZ - grab.carryZ) * 0.45, -0.14, 0.14), zMin, zMax);
      grab.lifted = false;
    }
  } else {
    if (grab) grab.lifted = true;
    // Wide continuous smoothstep easing toward STOOL.z (0.95 m falloff) & Desk Z span — zero hard cliff!
    if (grab && !zManual && pyPlane >= 0.12) {
      const dxStool = Math.abs(pxPlane - STOOL.x);
      const uS = clamp(1 - dxStool / 0.95, 0, 1);
      const wS = uS * uS * (3 - 2 * uS);
      if (wS > 0.001) {
        const dzStep = clamp((STOOL.z - grab.carryZ) * (0.22 * wS), -0.10, 0.10);
        grab.carryZ = clamp(grab.carryZ + dzStep, zMin, zMax);
      }
      // Gentle Z guidance when approaching left computer desk from front/back
      const dxDesk = Math.max(0, pxPlane - DESK_X1);
      const uD = clamp(1 - dxDesk / 0.85, 0, 1);
      const wD = uD * uD * (3 - 2 * uD);
      if (wD > 0.001 && (grab.carryZ < DESK.z1 + 0.15 || grab.carryZ > DESK.z2 - 0.15)) {
        const targetDZ = clamp(grab.carryZ, DESK.z1 + 0.22, DESK.z2 - 0.22);
        grab.carryZ = clamp(grab.carryZ + clamp((targetDZ - grab.carryZ) * (0.20 * wD), -0.10, 0.10), zMin, zMax);
      }
      carryZ = grab.carryZ;
      tPlane = d[2] > 1e-5 ? (carryZ - cam.z) / d[2] : Infinity;
    }
    hitT = (tPlane > 0.15 && tPlane < g.t) ? tPlane : g.t;
    wx = cam.x + d[0] * hitT;
    wy = cam.y + d[1] * hitT;
    wz = cam.z + d[2] * hitT;
    if (grab && !zManual && hitT === g.t && g.kind === "wall") {
      const wallZ = clamp(wz, zMin, zMax);
      grab.carryZ = clamp(grab.carryZ + clamp((wallZ - grab.carryZ) * 0.25, -0.10, 0.10), zMin, zMax);
    }
    if (wy <= 0.02 && floorInRoom && grab && !zManual) grab.lifted = false;
  }

  cat.faceClose = 0;

  if (!inRoom(wx, wz, CARRY_MARGIN)) {
    const q = nearestWallPush(wx, wz, CARRY_MARGIN);
    wx = q[0]; wz = q[1];
  }
  wx = clamp(wx, -(XW - CARRY_MARGIN), XW - CARRY_MARGIN);
  wz = clamp(wz, ZF + CARRY_MARGIN, ZB - CARRY_MARGIN);
  wy = clamp(wy, 0, YC - HELD_CEIL_DROP);
  // C1-17: oriented held clearance — body half-width plus the rear tail tip against every wall/chamfer.
  {
    const oc = catOrientClear(wx, wz, cat.yaw, HELD_SUPPORT, ZF);
    wx = oc[0]; wz = oc[1];
  }

  // Obstacle bump-out-of-grip checks (skipped during initial grab grace or close-to-face mode)
  const grace = isInitialGrab || (grab && (grab.pickedFromStool || grab.pickedFromDesk) && (performance.now() - grab.startedAt < 220));
  if (!grace) {
    // 1) Stool lower-body / legs bump
    const bumpR = STOOL.r + 0.13;
    const sd = Math.hypot(wx - STOOL.x, wz - STOOL.z);
    let rayCylHit = null;
    const dXZ2 = d[0] * d[0] + d[2] * d[2];
    if (dXZ2 > 1e-8) {
      const tCyl = ((STOOL.x - cam.x) * d[0] + (STOOL.z - cam.z) * d[2]) / dXZ2;
      if (tCyl > 1e-4 && tCyl < hitT + 0.05) {
        const cx = cam.x + d[0] * tCyl, cy = cam.y + d[1] * tCyl, cz = cam.z + d[2] * tCyl;
        const cd = Math.hypot(cx - STOOL.x, cz - STOOL.z);
        rayCylHit = { x: cx, y: cy, z: cz, d: cd, t: tCyl };
      }
    }
    const directBump = sd < bumpR && wy < STOOL.h - 0.12;
    const rayBump = rayCylHit && rayCylHit.t < hitT - 0.02 && rayCylHit.d < STOOL.r + 0.11 && rayCylHit.y < STOOL.h - 0.12 && rayCylHit.y >= -0.05;
    if (directBump || rayBump) {
      const bx = directBump ? wx : rayCylHit.x;
      const by = directBump ? wy : Math.max(0.08, rayCylHit.y);
      const bz = directBump ? wz : rayCylHit.z;
      bumpCatOffStool(bx, by, bz);
      return;
    }

    // 2) Solid CRT Monitor + Desktop Chassis bump
    // Pass 20: above the CRT top -> smooth perch instead of bump (handled below)
    const overTop = wy >= CRT_TOP_Y - 0.12 && overCrtTop(wx, wz, 0.10);
    if (!overTop && inCrtFootprint(wx, wz, 0.10) && wy >= DESK.h - 0.05 && wy <= CRT_BOX.y1 + 0.06) {
      const q = pushOutOfRect(wx, wz, CRT_BOX.x0, CRT_BOX.x1, CRT_BOX.z0, CRT_BOX.z1, 0.13);
      bumpCatOffDesk(q[0], Math.max(wy, DESK.h + 0.05), q[1], q[2], q[3]);
      return;
    }
    // 3) Solid Desk tabletop slab & apron edge bump (between under-desk clearance and top surface)
    if (inDeskFootprint(wx, wz, 0.10) && wy >= DESK_UNDER_Y - 0.24 && wy < DESK.h - 0.08) {
      const q = pushOutOfRect(wx, wz, DESK_X0, DESK_X1, DESK.z1, DESK.z2, 0.13);
      bumpCatOffDesk(q[0], wy, q[1], q[2], q[3]);
      return;
    }
    // 4) Solid Desk legs & under-desk PC tower bump
    const hitLeg = wy < DESK_UNDER_Y - 0.10 ? hitsUnderDeskSolid(wx, wz, 0.11, wy) : null;
    if (hitLeg) {
      const q = pushOutOfRect(wx, wz, hitLeg.x0, hitLeg.x1, hitLeg.z0, hitLeg.z1, 0.14);
      bumpCatOffDesk(q[0], Math.max(0.08, wy), q[1], q[2], q[3]);
      return;
    }
  }

  // Gentle clearance above stool seat top & clear desk tabletop
  if (Math.hypot(wx - STOOL.x, wz - STOOL.z) < STOOL.r + 0.14 && wy >= STOOL.h - 0.10) {
    wy = Math.max(wy, STOOL.h);
  }
  if (isClearDeskTop(wx, wz) && wy >= DESK.h - 0.08) {
    wy = Math.max(wy, DESK.h);
  }
  // Pass 20: smooth CRT-top perch — ease the held cat over the warm monitor top (like the stool seat)
  if (wy >= CRT_TOP_Y - 0.12 && overCrtTop(wx, wz, 0.10)) {
    const dxT = wx - CRT_TOP_C.x, dzT = wz - CRT_TOP_C.z;
    const dT = Math.hypot(dxT / 0.20, dzT / 0.32);
    const wT = 1 - 0.45 * clamp(dT, 0, 1);
    wx = wx + (CRT_TOP_C.x - wx) * wT * 0.6;
    wz = wz + (CRT_TOP_C.z - wz) * wT * 0.45;
    wy = Math.max(wy, CRT_TOP_Y);
    const oc2 = catOrientClear(wx, wz, cat.yaw, HELD_SUPPORT, ZF);
    wx = oc2[0]; wz = oc2[1];
  }
  cat.x = wx; cat.z = wz; cat.y = wy;
  cat.onStool = false;
  cat.onDesk = false;
}
function releaseCat() {
  if (!grab) return;
  const h = grab.hist, a = h[0], b = h[h.length - 1];
  const dt = Math.max(0.016, (b.t - a.t) / 1000);
  const vx = (b.x - a.x) / dt, vy = (b.y - a.y) / dt;
  const sp = Math.hypot(vx, vy);
  grab = null;
  const ap = worldToAp(cat.x, cat.y, cat.z);
  const sc = sScale(ap.zy), dsc = sDeriv();
  const dz = clamp(vy * 0.45, -240, 240);
  const gentleOverStool = sp <= 95 && Math.hypot(cat.x - STOOL.x, cat.z - STOOL.z) <= STOOL.r + 0.15 && cat.y >= STOOL.h - 0.15 && cat.y <= STOOL.h + 0.48;
  const gentleOverDesk = sp <= 95 && inDeskFootprint(cat.x, cat.z, 0.08) && !inCrtFootprint(cat.x, cat.z, 0.05) && cat.y >= DESK.h - 0.12 && cat.y <= DESK.h + 0.48;
  const gentleOverCrt = sp <= 95 && overCrtTop(cat.x, cat.z, 0.10) && cat.y >= CRT_TOP_Y - 0.12 && cat.y <= CRT_TOP_Y + 0.48;
  if (gentleOverCrt) {
    settle(performance.now(), false, false, true);
  } else if (gentleOverStool) {
    settle(performance.now(), true, false);
  } else if (gentleOverDesk) {
    settle(performance.now(), false, true);
  } else if (sp > 90 || ap.ha > 10) {
    cat.st = "air"; cat.air = true;
    cat.ap = {
      sx: ap.sx, zy: ap.zy, ha: ap.ha,
      vx: clamp(vx * 0.72, -480, 480),
      vz: dz,
      vh: clamp((-vy * 0.72 + dz * (1 - ap.ha * dsc)) / sc, -300, 620)
    };
    cat.spin = 0;
    cat.spinV = clamp(vx / 380, -1, 1) * 0.28;
    sndThrow(clamp(sp / 500, 0.2, 1));
  } else {
    const overStool = Math.hypot(cat.x - STOOL.x, cat.z - STOOL.z) <= STOOL.r + 0.15 && cat.y >= STOOL.h - 0.15;
    const overCrt = overCrtTop(cat.x, cat.z, 0.10) && cat.y >= CRT_TOP_Y - 0.12;
    const overDesk = !overStool && !overCrt && inDeskFootprint(cat.x, cat.z, 0.08) && !inCrtFootprint(cat.x, cat.z, 0.05) && cat.y >= DESK.h - 0.12;
    settle(performance.now(), overStool, overDesk, overCrt);
  }
}
function surfaceAt(wx, wz, wy) {
  if (overCrtTop(wx, wz, 0.05) && wy >= CRT_TOP_Y - 0.10) return { g: CRT_TOP_Y, stool: false, desk: false, crt: true };
  if (Math.hypot(wx - STOOL.x, wz - STOOL.z) <= STOOL.r + 0.08 && wy >= STOOL.h - 0.10) return { g: STOOL.h, stool: true, desk: false, crt: false };
  if (inDeskFootprint(wx, wz, 0.04) && !inCrtFootprint(wx, wz, 0.05) && wy >= DESK.h - 0.10) return { g: DESK.h, stool: false, desk: true, crt: false };
  return { g: 0, stool: false, desk: false, crt: false };
}
function settle(now, onStool, onDesk, onCrt) {
  cat.air = false; cat.ap = null; cat.spin = 0; cat.spinV = 0;
  cat.onCrt = false;
  if (onStool) {
    cat.onStool = true; cat.onDesk = false; cat.y = STOOL.h; cat.x = STOOL.x; cat.z = STOOL.z;
  } else if (onCrt) {
    const spot = crtTopSpot(cat.x, cat.z);
    cat.onStool = false; cat.onDesk = false; cat.onCrt = false; cat.onCrt = true; cat.y = CRT_TOP_Y; cat.x = spot[0]; cat.z = spot[1];
    cat.yaw = Math.PI * 0.5;
  } else if (onDesk) {
    const spot = nearestClearDeskSpot(cat.x, cat.z);
    cat.onStool = false; cat.onDesk = true; cat.onCrt = false; cat.y = DESK.h; cat.x = spot[0]; cat.z = spot[1];
  } else {
    cat.onStool = false; cat.onDesk = false; cat.onCrt = false; cat.onCrt = false; cat.y = 0;
    if (!walkable(cat.x, cat.z)) {
      let best = null, bd = 1e9;
      for (let i = 0; i < 160; i++) {
        const a = i / 160 * Math.PI * 2, r = 0.1 + (i % 8) * 0.08;
        const x = cat.x + Math.cos(a) * r, z = cat.z + Math.sin(a) * r;
        if (walkable(x, z)) {
          const dd = Math.hypot(x - cat.x, z - cat.z);
          if (dd < bd) { bd = dd; best = [x, z]; }
        }
      }
      if (best) { cat.x = best[0]; cat.z = best[1]; }
    }
  }
  cat.st = "sit";
  cat.until = now + ((onStool || onDesk || onCrt) ? 3500 + Math.random() * 3000 : 1200 + Math.random() * 1500);
  cat.landed++;
}
function airStep(dt, now) {
  const ap = cat.ap;
  if (!ap) return;
  ap.vh -= Qb * dt;
  ap.sx += ap.vx * dt; ap.zy += ap.vz * dt; ap.ha += ap.vh * dt;
  const w0 = apToWorld(ap);
  if (w0) {
    // C1-18: side/back/near wall bounces use the oriented body + rear-tail clearance (below, after furniture).
    const c1bNear = w0.z < NEARZ + 0.12;
    // Stool lower cylinder bounce
    {
      const sdx = w0.x - STOOL.x, sdz = w0.z - STOOL.z, sdd = Math.hypot(sdx, sdz), srad = STOOL.r + 0.12;
      if (sdd < srad && w0.y < STOOL.h - 0.06) {
        const nnx = sdd > 1e-4 ? sdx / sdd : -1, nnz = sdd > 1e-4 ? sdz / sdd : 0;
        w0.x = STOOL.x + nnx * srad; w0.z = STOOL.z + nnz * srad;
        ap.vx = (nnx < 0 ? -Math.abs(ap.vx) : Math.abs(ap.vx)) * J1;
        sndAptImpact(0.3);
      }
    }
    // Pass 19: Solid CRT monitor + Desk slab + Desk legs / PC tower bounce (ZERO noclipping!)
    if (inCrtFootprint(w0.x, w0.z, 0.10) && w0.y >= DESK.h - 0.04 && w0.y < CRT_TOP_Y - 0.10) {
      const q = pushOutOfRect(w0.x, w0.z, CRT_BOX.x0, CRT_BOX.x1, CRT_BOX.z0, CRT_BOX.z1, 0.12);
      w0.x = q[0]; w0.z = q[1];
      if (q[2] !== 0) ap.vx = (q[2] > 0 ? Math.abs(ap.vx) : -Math.abs(ap.vx)) * J1;
      if (q[3] !== 0) ap.vz *= -J1;
      sndAptImpact(0.32);
    } else if (inDeskFootprint(w0.x, w0.z, 0.10) && w0.y >= DESK_UNDER_Y - 0.22 && w0.y < DESK.h - 0.06) {
      const q = pushOutOfRect(w0.x, w0.z, DESK_X0, DESK_X1, DESK.z1, DESK.z2, 0.12);
      w0.x = q[0]; w0.z = q[1];
      if (q[2] !== 0) ap.vx = Math.abs(ap.vx) * J1;
      if (q[3] !== 0) ap.vz *= -J1;
      sndAptImpact(0.32);
    } else if (w0.y < DESK_UNDER_Y - 0.10) {
      const hl = hitsUnderDeskSolid(w0.x, w0.z, 0.11, w0.y);
      if (hl) {
        const q = pushOutOfRect(w0.x, w0.z, hl.x0, hl.x1, hl.z0, hl.z1, 0.13);
        w0.x = q[0]; w0.z = q[1];
        ap.vx *= -J1; ap.vz *= -J1;
        sndAptImpact(0.28);
      }
    }
    {
      // C1-18: keep the thrown body (spin included) and the rear tail tip inside the side walls, back wall,
      // both chamfers and the near plane.
      const oc = catOrientClear(w0.x, w0.z, cat.yaw, AIR_SUPPORT, NEARZ);
      if (oc[2] !== 0 || oc[3] !== 0) {
        w0.x = oc[0]; w0.z = oc[1];
        if (Math.abs(oc[2]) > 1e-6) ap.vx = (oc[2] > 0 ? Math.abs(ap.vx) : -Math.abs(ap.vx)) * J1;
        if (Math.abs(oc[3]) > 1e-6) ap.vz = (oc[3] > 0 ? Math.abs(ap.vz) : -Math.abs(ap.vz)) * J1;
        if (Math.abs(oc[2]) <= 1e-6 && Math.abs(oc[3]) <= 1e-6) { ap.vx *= -J1; ap.vz *= -J1; }
        if (c1bNear && oc[3] > 0 && Math.abs(oc[2]) <= 1e-6) sndAptImpact(0.26); else sndCatBump(0.35);
      }
    }
    const back = worldToAp(w0.x, w0.y, w0.z);
    ap.sx = back.sx; ap.zy = clamp(back.zy, SFAR + 2, LH - 4);
    if (w0.y > YC - AIR_CEIL_DROP) {
      const c = worldToAp(w0.x, YC - AIR_CEIL_DROP, w0.z);
      ap.ha = c.ha; ap.vh = -Math.abs(ap.vh) * 0.45; sndCatBump(0.3);
    }
  }
  const w2 = apToWorld(ap) || { x: cat.x, y: 0, z: cat.z };
  const sup = surfaceAt(w2.x, w2.z, w2.y);
  if (w2.y <= sup.g && ap.vh <= 0) {
    if (sup.g > 0) { const b = worldToAp(w2.x, sup.g, w2.z); ap.ha = b.ha; }
    else ap.ha = 0;
    cat.sq = now;
    if (ap.vh < -230) {
      ap.vh = -ap.vh * 0.42; ap.vx *= 0.72; ap.vz *= 0.72; sndCatBump(0.3);
    } else {
      settle(now, sup.stool, sup.desk, sup.crt);
      return;
    }
  }
  const w3 = apToWorld(ap);
  if (w3) { cat.x = w3.x; cat.y = Math.max(0, w3.y); cat.z = w3.z; }
  cat.spin += cat.spinV * dt * 60;
  cat.spinV *= 0.985;
}

// ---------- Painter's Render Queues ----------
let ctx = null;
const drawQ = [], shellQ = [];
let shellMode = false;

function pushPoly(pts, fill, stroke, lw, bias) {
  const cs = pts.map(camSpace);
  const clipped = clipNear(cs);
  if (clipped.length < 3) return;
  const sp = clipped.map(c => { const p = projC(c); return [p.x, p.y]; });
  const anyBehind = cs.some(c => c[2] < NEAR);
  const d = depthOf(pts) + (bias || 0);
  (shellMode ? shellQ : drawQ).push({
    d,
    fn: () => {
      ctx.beginPath();
      for (let i = 0; i < sp.length; i++) i ? ctx.lineTo(sp[i][0], sp[i][1]) : ctx.moveTo(sp[i][0], sp[i][1]);
      ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) {
        ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1; ctx.lineJoin = "round";
        if (!anyBehind) ctx.stroke();
        else {
          ctx.beginPath();
          for (let i = 0; i < cs.length; i++) {
            const a = cs[i], b = cs[(i + 1) % cs.length];
            if (a[2] < NEAR && b[2] < NEAR) continue;
            let pa = a, pb = b;
            if (a[2] < NEAR) { const t = (NEAR - a[2]) / (b[2] - a[2]); pa = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, NEAR]; }
            else if (b[2] < NEAR) { const t = (NEAR - b[2]) / (a[2] - b[2]); pb = [b[0] + (a[0] - b[0]) * t, b[1] + (a[1] - b[1]) * t, NEAR]; }
            const sa = projC(pa), sb = projC(pb);
            ctx.moveTo(sa.x, sa.y); ctx.lineTo(sb.x, sb.y);
          }
          ctx.stroke();
        }
      }
    }
  });
}
function pushLine3(a, b, stroke, lw, bias) {
  let ca = camSpace(a), cb = camSpace(b);
  if (ca[2] < NEAR && cb[2] < NEAR) return;
  if (ca[2] < NEAR) { const t = (NEAR - ca[2]) / (cb[2] - ca[2]); ca = [ca[0] + (cb[0] - ca[0]) * t, ca[1] + (cb[1] - ca[1]) * t, NEAR]; }
  else if (cb[2] < NEAR) { const t = (NEAR - cb[2]) / (ca[2] - cb[2]); cb = [cb[0] + (ca[0] - cb[0]) * t, cb[1] + (ca[1] - cb[1]) * t, NEAR]; }
  const pa = projC(ca), pb = projC(cb);
  const d = (ca[2] + cb[2]) / 2 + (bias || 0);
  (shellMode ? shellQ : drawQ).push({
    d,
    fn: () => {
      ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y);
      ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1; ctx.lineCap = "round"; ctx.stroke();
    }
  });
}
function shade(rgb, k) {
  return "rgb(" + Math.round(clamp(rgb[0] * k, 0, 255)) + "," + Math.round(clamp(rgb[1] * k, 0, 255)) + "," + Math.round(clamp(rgb[2] * k, 0, 255)) + ")";
}
function rgba(rgb, a) {
  return "rgba(" + Math.round(clamp(rgb[0], 0, 255)) + "," + Math.round(clamp(rgb[1], 0, 255)) + "," + Math.round(clamp(rgb[2], 0, 255)) + "," + a.toFixed(3) + ")";
}
function wallQuad(a, b, y1, y2) { return [[a[0], y1, a[1]], [b[0], y1, b[1]], [b[0], y2, b[1]], [a[0], y2, a[1]]]; }
function wallPt(a, b, u, y, off) {
  const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz) || 1;
  // inward normal for CCW room walls
  const nx = -dz / len, nz = dx / len;
  return [a[0] + dx * u + nx * (off || 0), y, a[1] + dz * u + nz * (off || 0)];
}
function blPt(u, y, off) {
  const ax = -XW, az = ZCH, bx = -XB, bz = ZB;
  const dx = bx - ax, dz = bz - az, len = Math.hypot(dx, dz);
  const nx = dz / len, nz = -dx / len;
  return [ax + dx * u + nx * (off || 0), y, az + dz * u + nz * (off || 0)];
}
function clipPolyToRoom(poly) {
  let out = poly;
  const edges = [
    [-XW, ZF, -XW, ZCH], [-XW, ZCH, -XB, ZB], [-XB, ZB, XB, ZB],
    [XB, ZB, XW, ZCH], [XW, ZCH, XW, ZF], [XW, ZF, -XW, ZF]
  ];
  for (const e of edges) {
    const inp = out; out = [];
    if (!inp.length) break;
    const dx = e[2] - e[0], dz = e[3] - e[1];
    const inside = p => (p[0] - e[0]) * dz - (p[1] - e[1]) * dx >= -1e-6;
    for (let i = 0; i < inp.length; i++) {
      const A = inp[i], B = inp[(i + 1) % inp.length];
      const ai = inside(A), bi = inside(B);
      if (ai) out.push(A);
      if (ai !== bi) {
        const da = (A[0] - e[0]) * dz - (A[1] - e[1]) * dx;
        const db = (B[0] - e[0]) * dz - (B[1] - e[1]) * dx;
        const t = da / (da - db);
        out.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]);
      }
    }
  }
  return out;
}

// ---------- Room Lighting Color Helper ----------
function makeColorFn(L, ti) {
  const dayAmbient = lerp(0.24, 0.72, ti.dayMix) * (ti.weather === "rain" ? 0.78 : ti.weather === "overcast" ? 0.86 : 1.0);
  const amb = clamp(dayAmbient + L * 0.56, 0.20, 1.08);
  const warmR = lerp(ti.isNight ? 0.78 : 0.96, 1.06, L);
  const warmG = lerp(ti.isNight ? 0.84 : 0.97, 0.99, L);
  const warmB = lerp(ti.isNight ? 1.18 : 1.02, 0.86, L);
  return function C(rgb, k) {
    const m = amb * (k == null ? 1 : k);
    return shade([rgb[0] * warmR, rgb[1] * warmG, rgb[2] * warmB], m);
  };
}

// ---------- Gritty Indoor Hallway Behind PLAY Door ----------
function buildHallway(now, ti, drawSwingingLeaf) {
  // Hallway extends behind the back wall (z = ZB = 5.45 to z = 9.4)
  // Clipped cleanly to the doorway opening in screen space!
  const holePts = [[-0.56, 0.0, ZB], [0.56, 0.0, ZB], [0.56, 2.20, ZB], [-0.56, 2.20, ZB]];
  const holeSp = screenPoly(holePts);
  if (!holeSp) return;
  const dDoor = depthOf(holePts) + 0.03; // just behind doorway opening, in front of back wall
  const flick = 0.82 + 0.18 * (Math.sin(now * 0.031) > -0.72 ? 1 : 0.35); // cheap flickering fluorescent
  const hAmb = 0.52 * flick;
  const HC = (rgb, k) => shade([rgb[0] * 0.92, rgb[1] * 0.98, rgb[2] * 0.82], hAmb * (k || 1));

  drawQ.push({
    d: dDoor,
    fn: () => {
      ctx.save();
      ctx.beginPath();
      holeSp.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
      ctx.closePath();
      ctx.clip();

      const drawP = (pts, fill, stroke, lw) => {
        const sp = screenPoly(pts);
        if (!sp) return;
        ctx.beginPath();
        sp.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
        ctx.closePath();
        if (fill) { ctx.fillStyle = fill; ctx.fill(); }
        if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 0.8; ctx.stroke(); }
      };

      const HZ1 = ZB, HZ2 = 8.95, HX = 1.12, HY = 2.48;
      // Hallway ceiling (stained acoustic/plaster)
      drawP([[-HX, HY, HZ1], [HX, HY, HZ1], [HX, HY, HZ2], [-HX, HY, HZ2]], HC([138, 136, 118], 0.72));
      // Hallway floor (dingy stained linoleum)
      drawP([[-HX, 0, HZ1], [HX, 0, HZ1], [HX, 0, HZ2], [-HX, 0, HZ2]], HC([112, 102, 86], 0.85));
      for (let iz = 0; iz < 7; iz++) {
        const z0 = HZ1 + iz * 0.5, z1 = z0 + 0.5;
        for (let ix = -2; ix < 2; ix++) {
          const x0 = ix * 0.56, x1 = x0 + 0.56;
          const k = ((ix + iz) & 1) ? 0.92 : 1.04;
          drawP([[x0, 0.002, z0], [x1, 0.002, z0], [x1, 0.002, z1], [x0, 0.002, z1]], HC([118 * k, 108 * k, 90 * k], 0.88), HC([68, 60, 48], 0.6), 0.5);
        }
      }
      // Hallway left & right walls (sickly institutional beige-green plaster + dark baseboard)
      drawP([[-HX, 0, HZ1], [-HX, 0, HZ2], [-HX, HY, HZ2], [-HX, HY, HZ1]], HC([152, 148, 122], 0.85), HC([50, 48, 38], 0.8), 0.8);
      drawP([[HX, 0, HZ1], [HX, 0, HZ2], [HX, HY, HZ2], [HX, HY, HZ1]], HC([146, 142, 118], 0.82), HC([50, 48, 38], 0.8), 0.8);
      drawP([[-HX, 0, HZ1], [-HX, 0, HZ2], [-HX, 0.14, HZ2], [-HX, 0.14, HZ1]], HC([62, 50, 38], 0.9));
      drawP([[HX, 0, HZ1], [HX, 0, HZ2], [HX, 0.14, HZ2], [HX, 0.14, HZ1]], HC([62, 50, 38], 0.9));
      // Hallway far wall (directly across the hall)
      drawP([[-HX, 0, HZ2], [HX, 0, HZ2], [HX, HY, HZ2], [-HX, HY, HZ2]], HC([134, 130, 108], 0.78), HC([48, 46, 36], 0.9), 0.8);
      drawP([[-HX, 0, HZ2], [HX, 0, HZ2], [HX, 0.14, HZ2], [-HX, 0.14, HZ2]], HC([58, 46, 36], 0.9));

      // Beat-up neighbor apartment door directly across the hall (3B)
      drawP([[-0.46, 0, HZ2 - 0.01], [0.46, 0, HZ2 - 0.01], [0.46, 2.08, HZ2 - 0.01], [-0.46, 2.08, HZ2 - 0.01]], HC([78, 56, 40], 0.95), HC([32, 22, 16], 1), 0.9);
      drawP([[-0.40, 0.02, HZ2 - 0.02], [0.40, 0.02, HZ2 - 0.02], [0.40, 2.02, HZ2 - 0.02], [-0.40, 2.02, HZ2 - 0.02]], HC([108, 76, 52], 0.95), HC([48, 32, 22], 0.9), 0.7);
      // Recessed door panels + scuff marks
      drawP([[-0.28, 1.12, HZ2 - 0.025], [0.28, 1.12, HZ2 - 0.025], [0.28, 1.84, HZ2 - 0.025], [-0.28, 1.84, HZ2 - 0.025]], HC([92, 64, 44], 0.95), HC([56, 38, 26], 0.8), 0.6);
      drawP([[-0.28, 0.18, HZ2 - 0.025], [0.28, 0.18, HZ2 - 0.025], [0.28, 0.96, HZ2 - 0.025], [-0.28, 0.96, HZ2 - 0.025]], HC([92, 64, 44], 0.95), HC([56, 38, 26], 0.8), 0.6);
      // Crooked "3B" plate & doorknob
      const np = proj([0, 1.62, HZ2 - 0.03]);
      if (np.d > NEAR) {
        ctx.save(); ctx.translate(np.x, np.y); ctx.rotate(0.08);
        ctx.fillStyle = HC([205, 190, 140], 1.1); ctx.font = "bold 7px monospace";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText("3B", 0, 0); ctx.restore();
      }
      const kp = proj([0.30, 0.96, HZ2 - 0.03]);
      if (kp.d > NEAR) {
        ctx.beginPath(); ctx.arc(kp.x, kp.y, 1.8, 0, Math.PI * 2);
        ctx.fillStyle = HC([195, 165, 95], 1.1); ctx.fill();
      }

      // Side neighbor door on left hallway wall (3C)
      drawP([[-HX + 0.01, 0, 6.45], [-HX + 0.01, 0, 7.45], [-HX + 0.01, 2.04, 7.45], [-HX + 0.01, 2.04, 6.45]], HC([96, 68, 48], 0.9), HC([40, 28, 20], 0.9), 0.7);
      // Side neighbor door on right hallway wall (3D)
      drawP([[HX - 0.01, 0, 6.45], [HX - 0.01, 0, 7.45], [HX - 0.01, 2.04, 7.45], [HX - 0.01, 2.04, 6.45]], HC([92, 66, 46], 0.88), HC([40, 28, 20], 0.9), 0.7);

      // Flickering overhead fluorescent tube
      drawP([[-0.16, HY - 0.03, 6.8], [0.16, HY - 0.03, 6.8], [0.16, HY - 0.03, 7.8], [-0.16, HY - 0.03, 7.8]],
        flick > 0.9 ? "rgb(235,248,205)" : "rgb(145,155,120)", "rgb(70,74,62)", 0.7);
      // Soft fluorescent glow pool
      const fp = proj([0, HY - 0.05, 7.3]);
      if (fp.d > NEAR && flick > 0.9) {
        const g = ctx.createRadialGradient(fp.x, fp.y, 1, fp.x, fp.y, 38);
        g.addColorStop(0, "rgba(225,245,180,0.42)");
        g.addColorStop(1, "rgba(225,245,180,0)");
        ctx.fillStyle = g; ctx.fillRect(0, 0, LW, LH);
      }
      if (drawSwingingLeaf) drawSwingingLeaf(drawP);
      ctx.restore();
    }
  });
}

// ---------- PLAY Door (swings open on Ae to reveal hallway) ----------
function buildDoor(C, now, ti) {
  const dw = 1.12, dh = 2.20, frame = 0.07;
  const fFill = C([88, 60, 38], 0.94), fStroke = C([42, 28, 18], 0.95);
  // Outer wooden doorframe: 3 hollow trim pieces (left jamb, right jamb, top lintel) so doorway stays open!
  pushPoly([[-dw / 2 - frame, 0, ZB - 0.004], [-dw / 2, 0, ZB - 0.004], [-dw / 2, dh + frame, ZB - 0.004], [-dw / 2 - frame, dh + frame, ZB - 0.004]],
    fFill, fStroke, 1.0, -0.002);
  pushPoly([[dw / 2, 0, ZB - 0.004], [dw / 2 + frame, 0, ZB - 0.004], [dw / 2 + frame, dh + frame, ZB - 0.004], [dw / 2, dh + frame, ZB - 0.004]],
    fFill, fStroke, 1.0, -0.002);
  pushPoly([[-dw / 2, dh, ZB - 0.004], [dw / 2, dh, ZB - 0.004], [dw / 2, dh + frame, ZB - 0.004], [-dw / 2, dh + frame, ZB - 0.004]],
    fFill, fStroke, 1.0, -0.002);

  // Door leaf hinged on the LEFT edge (-dw/2, ZB-0.012), swings outward into hallway (+z)
  const ang = easeIO(doorProg) * 1.38; // radians (~79 deg open)
  const hx = -dw / 2, hz = ZB - 0.012;
  const dx = Math.cos(ang), dz = Math.sin(ang);
  const D = (u, y, off) => [
    hx + dx * (u * dw) - dz * (off || 0),
    y,
    hz + dz * (u * dw) + dx * (off || 0)
  ];

  if (doorProg > 0.01) {
    // Draw gritty hallway behind opening, then swinging 3D door leaf inside the same doorway clip!
    buildHallway(now, ti, (drawP) => {
      const drawL = (p0, p1, col, lw) => {
        const a = proj(p0), b = proj(p1);
        if (a.d < NEAR || b.d < NEAR) return;
        ctx.strokeStyle = col; ctx.lineWidth = lw || 0.7;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      };
      // Visible 3D door slab thickness on latch edge (shows true 3D swing)
      const th = 0.048;
      drawP([D(1, 0, 0), D(1, 0, th), D(1, dh, th), D(1, dh, 0)], C([98, 66, 42], 0.92), C([38, 24, 14], 0.95), 0.9);
      // Door face (slightly darker as it turns away from room bulb)
      const turnShade = lerp(0.96, 0.74, easeIO(doorProg));
      drawP([D(0, 0, 0), D(1, 0, 0), D(1, dh, 0), D(0, dh, 0)], C([138, 96, 62], turnShade), C([52, 34, 22], 0.95), 1.0);
      // Wood grain lines
      for (let i = 1; i <= 4; i++) {
        const u = i * 0.2;
        drawL(D(u, 0.04, -0.002), D(u, dh - 0.04, -0.002), C([108, 74, 46], turnShade * 0.75), 0.55);
      }
      // Recessed panels + scuff band
      drawP([D(0.14, 1.18, -0.004), D(0.86, 1.18, -0.004), D(0.86, 2.02, -0.004), D(0.14, 2.02, -0.004)], C([122, 84, 52], turnShade), C([62, 40, 24], 0.9), 0.8);
      drawP([D(0.14, 0.14, -0.004), D(0.86, 0.14, -0.004), D(0.86, 1.02, -0.004), D(0.14, 1.02, -0.004)], C([122, 84, 52], turnShade), C([62, 40, 24], 0.9), 0.8);
      drawP([D(0.02, 0.01, -0.005), D(0.98, 0.01, -0.005), D(0.98, 0.12, -0.005), D(0.02, 0.12, -0.005)], C([82, 56, 36], turnShade * 0.92), null, 0);
      // PLAY plaque
      drawP([D(0.20, 1.25, -0.009), D(0.80, 1.25, -0.009), D(0.80, 1.53, -0.009), D(0.20, 1.53, -0.009)], C([232, 210, 166], turnShade * 1.05), C([76, 54, 34], 0.95), 0.9);
      // Brass deadbolt + doorknob
      const pl = proj(D(0.88, 1.06, -0.012)), pk = proj(D(0.88, 0.95, -0.014));
      if (pk.d > NEAR) {
        ctx.fillStyle = C([184, 148, 76], turnShade * 1.08);
        ctx.beginPath(); ctx.arc(pl.x, pl.y, 1.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(pk.x, pk.y, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = C([76, 56, 26], 1); ctx.lineWidth = 0.7; ctx.stroke();
      }
      if (doorProg < 0.35) {
        const pc = proj(D(0.50, 1.39, -0.014));
        const plx = proj(D(0.20, 1.39, -0.014)), prx = proj(D(0.80, 1.39, -0.014));
        const pty = proj(D(0.50, 1.53, -0.014)), pby = proj(D(0.50, 1.25, -0.014));
        const pw = Math.abs(prx.x - plx.x), ph = Math.abs(pby.y - pty.y);
        if (pc.d > NEAR && pw > 6) {
          let fs = ph * 0.48;
          ctx.font = fs.toFixed(2) + "px 'Press Start 2P', monospace";
          while (ctx.measureText("PLAY").width > pw * 0.80 && fs > 3) {
            fs -= 0.25;
            ctx.font = fs.toFixed(2) + "px 'Press Start 2P', monospace";
          }
          const m = ctx.measureText("PLAY");
          const asc = m.actualBoundingBoxAscent || fs * 0.7;
          const desc = m.actualBoundingBoxDescent || 0;
          ctx.textAlign = "center";
          ctx.textBaseline = "alphabetic";
          ctx.fillStyle = shade([46, 28, 16], lerp(0.58, 1.0, lightMix));
          ctx.fillText("PLAY", (plx.x + prx.x) / 2, (pty.y + pby.y) / 2 + (asc - desc) / 2);
        }
      }
    });
    return;
  }

  // Closed door leaf (doorProg <= 0.01)
  pushPoly([D(0, 0, 0), D(1, 0, 0), D(1, dh, 0), D(0, dh, 0)], C([138, 96, 62], 0.96), C([52, 34, 22], 0.95), 1.0, -0.006);
  for (let i = 1; i <= 4; i++) {
    const u = i * 0.2;
    pushLine3(D(u, 0.04, -0.002), D(u, dh - 0.04, -0.002), C([108, 74, 46], 0.72), 0.55, -0.007);
  }
  pushPoly([D(0.14, 1.18, -0.004), D(0.86, 1.18, -0.004), D(0.86, 2.02, -0.004), D(0.14, 2.02, -0.004)], C([122, 84, 52], 0.94), C([62, 40, 24], 0.9), 0.85, -0.009);
  pushPoly([D(0.14, 0.14, -0.004), D(0.86, 0.14, -0.004), D(0.86, 1.02, -0.004), D(0.14, 1.02, -0.004)], C([122, 84, 52], 0.94), C([62, 40, 24], 0.9), 0.85, -0.009);
  pushPoly([D(0.02, 0.01, -0.005), D(0.98, 0.01, -0.005), D(0.98, 0.12, -0.005), D(0.02, 0.12, -0.005)], C([82, 56, 36], 0.88), null, 0, -0.0095);

  // PLAY plaque (centered in upper panel)
  const pPts = [D(0.20, 1.25, -0.009), D(0.80, 1.25, -0.009), D(0.80, 1.53, -0.009), D(0.20, 1.53, -0.009)];
  pushPoly(pPts, C([232, 210, 166], 1.02), C([76, 54, 34], 0.95), 0.95, -0.032);

  // Brass deadbolt + doorknob
  const lockP = D(0.88, 1.06, -0.012), knobP = D(0.88, 0.95, -0.014);
  const pl = proj(lockP), pk = proj(knobP);
  if (pk.d > NEAR) {
    drawQ.push({
      d: pk.d - 0.015,
      fn: () => {
        ctx.fillStyle = C([184, 148, 76], 1.05);
        ctx.beginPath(); ctx.arc(pl.x, pl.y, 1.6, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(pk.x, pk.y, 2.7, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = C([76, 56, 26], 1); ctx.lineWidth = 0.7; ctx.stroke();
      }
    });
  }

  // PLAY text rendered in perspective-centered plaque
  const pc = proj(D(0.50, 1.39, -0.014));
  const plx = proj(D(0.20, 1.39, -0.014)), prx = proj(D(0.80, 1.39, -0.014));
  const pty = proj(D(0.50, 1.53, -0.014)), pby = proj(D(0.50, 1.25, -0.014));
  const pw = Math.abs(prx.x - plx.x), ph = Math.abs(pby.y - pty.y);
  if (pc.d > NEAR && pw > 6) {
    drawQ.push({
      d: pc.d - 0.045,
      fn: () => {
        ctx.save();
        let fs = ph * 0.48;
        ctx.font = fs.toFixed(2) + "px 'Press Start 2P', monospace";
        while (ctx.measureText("PLAY").width > pw * 0.80 && fs > 3) {
          fs -= 0.25;
          ctx.font = fs.toFixed(2) + "px 'Press Start 2P', monospace";
        }
        const m = ctx.measureText("PLAY");
        const asc = m.actualBoundingBoxAscent || fs * 0.7;
        const desc = m.actualBoundingBoxDescent || 0;
        ctx.textAlign = "center";
        ctx.textBaseline = "alphabetic";
        ctx.fillStyle = shade([46, 28, 16], lerp(0.58, 1.0, lightMix));
        ctx.fillText("PLAY", (plx.x + prx.x) / 2, (pty.y + pby.y) / 2 + (asc - desc) / 2);
        ctx.restore();
      }
    });
  }
}

// ---------- High-Up Window + Elevated City Skyline + Moving Cars + Day/Night + Weather ----------
function buildWindow(now, C, L, t, ti) {
  const x = XW, xOut = XW + WIN.depth;
  const winOpen = [[x, WIN.y1, WIN.z1], [x, WIN.y1, WIN.z2], [x, WIN.y2, WIN.z2], [x, WIN.y2, WIN.z1]];
  const sp = screenPoly(winOpen);

  if (sp) {
    (shellMode ? shellQ : drawQ).push({
      d: depthOf(winOpen) + 0.25,
      fn: () => {
        ctx.save();
        ctx.beginPath();
        sp.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
        ctx.closePath();
        ctx.clip();

        let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
        for (const p of sp) {
          if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
          if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
        }
        const Ww = maxX - minX, Wh = maxY - minY;

        // Sky gradient driven by real-time dayMix, duskMix, weather
        const sky = ctx.createLinearGradient(0, minY, 0, maxY);
        const cloudy = ti.weather === "rain" ? 0.65 : ti.weather === "overcast" ? 0.45 : 0;
        const topDay = [lerp(82, 118, cloudy), lerp(146, 128, cloudy), lerp(214, 144, cloudy)];
        const botDay = [lerp(186, 152, cloudy), lerp(214, 158, cloudy), lerp(236, 168, cloudy)];
        const topNight = [12, 16, 36];
        const botNight = [32, 36, 62];
        const topC = [
          lerp(topNight[0], topDay[0], ti.dayMix) + ti.duskMix * 36,
          lerp(topNight[1], topDay[1], ti.dayMix) + ti.duskMix * 10,
          lerp(topNight[2], topDay[2], ti.dayMix)
        ];
        const botC = [
          lerp(botNight[0], botDay[0], ti.dayMix) + ti.duskMix * 110,
          lerp(botNight[1], botDay[1], ti.dayMix) + ti.duskMix * 42,
          lerp(botNight[2], botDay[2], ti.dayMix) - ti.duskMix * 20
        ];
        sky.addColorStop(0, shade(topC, 1));
        sky.addColorStop(0.62, shade(botC, 1));
        sky.addColorStop(1, shade([botC[0] * 0.72, botC[1] * 0.72, botC[2] * 0.78], 1));
        ctx.fillStyle = sky;
        ctx.fillRect(minX - 4, minY - 4, Ww + 8, Wh + 8);

        // Stars + Moon at night
        if (ti.dayMix < 0.45 && cloudy < 0.5) {
          const sa = (1 - ti.dayMix / 0.45) * (1 - cloudy);
          for (let i = 0; i < 18; i++) {
            const sx = minX + hash2(i, 2.1) * Ww;
            const sy = minY + hash2(i, 4.7) * Wh * 0.45;
            const tw = 0.5 + 0.5 * Math.sin(t * 2.3 + i * 1.9);
            ctx.fillStyle = "rgba(240,245,255," + (sa * tw * 0.85).toFixed(3) + ")";
            ctx.fillRect(sx, sy, 1.3, 1.3);
          }
          const mp = proj([XW + 6.5, 2.38, 3.65]);
          if (mp.d > NEAR) {
            ctx.fillStyle = "rgba(248,242,212," + (sa * 0.92).toFixed(3) + ")";
            ctx.beginPath(); ctx.arc(mp.x, mp.y, 7.5, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = shade(topC, 1);
            ctx.beginPath(); ctx.arc(mp.x + 2.8, mp.y - 1.5, 6.4, 0, Math.PI * 2); ctx.fill();
          }
        }

        // Drifting clouds
        for (const cl of clouds) {
          const cz = 0.9 + ((cl.z + t * cl.v) % 4.6);
          const cp = proj([XW + 5.2, cl.y, cz]);
          if (cp.d < NEAR) continue;
          const cr = cl.s * 14;
          const cRgb = ti.isNight ? [46, 52, 74] : ti.weather === "rain" ? [136, 142, 152] : [244, 242, 236];
          ctx.fillStyle = rgba(cRgb, ti.isNight ? 0.42 : 0.78);
          ctx.beginPath();
          ctx.ellipse(cp.x, cp.y, cr * 1.55, cr * 0.52, 0, 0, Math.PI * 2);
          ctx.ellipse(cp.x - cr * 0.65, cp.y + 1.5, cr * 0.9, cr * 0.40, 0, 0, Math.PI * 2);
          ctx.ellipse(cp.x + cr * 0.72, cp.y + 1.5, cr * 0.95, cr * 0.42, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        // Grounded urban horizon base (ensures blue sky NEVER peeks under buildings or street)
        const hzPt = proj([XW + 18, 1.48, WIN_MID_Z]);
        const hzY = hzPt.d > NEAR ? clamp(hzPt.y, minY, maxY) : minY + Wh * 0.48;
        ctx.fillStyle = shade(ti.isNight ? [24, 26, 36] : [74, 72, 70], lerp(0.55, 0.92, ti.dayMix));
        ctx.fillRect(minX - 4, hzY, Ww + 8, maxY - hzY + 8);

        const fillP = (pts, fill, stroke, lw) => {
          const pp = screenPoly(pts);
          if (!pp) return;
          ctx.beginPath();
          pp.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
          ctx.closePath();
          if (fill) { ctx.fillStyle = fill; ctx.fill(); }
          if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 0.7; ctx.stroke(); }
        };

        // Distant skyline silhouette layer (far gritty towers rising from below the horizon)
        const farBldgs = [
          { z1: -1.6, z2: 0.3, h: 2.30, c: [84, 92, 112] },
          { z1: 0.3, z2: 1.5, h: 2.55, c: [76, 84, 104] },
          { z1: 1.5, z2: 2.7, h: 2.85, c: [68, 76, 96] },
          { z1: 2.7, z2: 3.7, h: 2.38, c: [82, 88, 108] },
          { z1: 3.7, z2: 4.9, h: 2.72, c: [72, 80, 100] },
          { z1: 4.9, z2: 6.2, h: 2.42, c: [80, 86, 104] },
          { z1: 6.2, z2: 8.2, h: 2.18, c: [86, 92, 110] }
        ];
        const bMul = lerp(0.30, 0.90, ti.dayMix);
        for (let fi = 0; fi < farBldgs.length; fi++) {
          const b = farBldgs[fi];
          fillP([[XW + 11.8, -1.2, b.z1], [XW + 11.8, -1.2, b.z2], [XW + 11.8, b.h, b.z2], [XW + 11.8, b.h, b.z1]], shade(b.c, bMul));
          // Distant lit tower flecks at night
          if (ti.dayMix < 0.48) {
            for (let wy = 1.45; wy < b.h - 0.14; wy += 0.24) {
              for (let wz = b.z1 + 0.18; wz < b.z2 - 0.18; wz += 0.28) {
                if (hash2(fi * 17 + wy * 9, wz * 11) < 0.35) {
                  const wp = proj([XW + 11.75, wy, wz]);
                  if (wp.d > NEAR) {
                    ctx.fillStyle = "rgba(255,222,148," + ((1 - ti.dayMix / 0.48) * 0.55).toFixed(2) + ")";
                    ctx.fillRect(wp.x - 0.8, wp.y - 0.8, 1.6, 1.6);
                  }
                }
              }
            }
          }
        }

        // Street canyon far below (stY = -0.45 -> ~2.2m below eye level, looking downward from upper floor!)
        const stY = -0.45;
        const zMin = -1.8, zMax = 8.4;

        // Near sidewalk & lower building apron (extends close to our exterior wall so zero gap appears at sill!)
        fillP([[XW + 0.4, stY + 0.03, zMin], [XW + 0.4, stY + 0.03, zMax], [XW + 2.35, stY + 0.03, zMax], [XW + 2.35, stY + 0.03, zMin]],
          shade([102, 98, 92], lerp(0.38, 0.90, ti.dayMix)), shade([54, 52, 48], lerp(0.4, 0.85, ti.dayMix)), 0.7);
        // Near curb face
        fillP([[XW + 2.35, stY, zMin], [XW + 2.35, stY, zMax], [XW + 2.35, stY + 0.03, zMax], [XW + 2.35, stY + 0.03, zMin]],
          shade([72, 70, 66], lerp(0.4, 0.9, ti.dayMix)));

        // Far sidewalk along the base of the tenements across the street
        fillP([[XW + 5.55, stY + 0.03, zMin], [XW + 5.55, stY + 0.03, zMax], [XW + 6.45, stY + 0.03, zMax], [XW + 6.45, stY + 0.03, zMin]],
          shade([110, 106, 98], lerp(0.38, 0.92, ti.dayMix)), shade([54, 52, 48], lerp(0.4, 0.85, ti.dayMix)), 0.7);

        // Full asphalt street far below
        const streetP = screenPoly([[XW + 2.35, stY, zMin], [XW + 2.35, stY, zMax], [XW + 5.55, stY, zMax], [XW + 5.55, stY, zMin]]);
        if (streetP) {
          ctx.beginPath(); streetP.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
          ctx.fillStyle = shade(ti.weather === "rain" ? [40, 44, 52] : [54, 55, 60], lerp(0.42, 0.95, ti.dayMix));
          ctx.fill();
          // Subtle crosswalk stripes near z = 3.2
          for (let ix = 0; ix < 5; ix++) {
            const cx0 = XW + 2.6 + ix * 0.56;
            fillP([[cx0, stY + 0.005, 3.05], [cx0 + 0.30, stY + 0.005, 3.05], [cx0 + 0.30, stY + 0.005, 3.45], [cx0, stY + 0.005, 3.45]],
              rgba([210, 206, 194], lerp(0.28, 0.55, ti.dayMix)));
          }
          // Dashed yellow center line
          for (let iz = 0; iz < 14; iz++) {
            const z0 = -0.8 + iz * 0.62;
            const p0 = proj([XW + 3.95, stY + 0.01, z0]), p1 = proj([XW + 3.95, stY + 0.01, z0 + 0.30]);
            if (p0.d > NEAR && p1.d > NEAR) {
              ctx.strokeStyle = rgba([228, 192, 74], lerp(0.55, 0.88, ti.dayMix));
              ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
            }
          }
          // Tiny moving cars on the street far below!
          for (const car of cars) {
            const cz = -0.6 + (((car.z + car.dir * t * car.v) % 7.4) + 7.4) % 7.4;
            const cx = XW + (car.lane === 0 ? 3.20 : 4.70);
            // Car shadow
            fillP([[cx - 0.22, stY + 0.008, cz - 0.26], [cx + 0.22, stY + 0.008, cz - 0.26], [cx + 0.22, stY + 0.008, cz + 0.26], [cx - 0.22, stY + 0.008, cz + 0.26]],
              "rgba(0,0,0,0.32)");
            // Car body
            fillP([[cx - 0.18, stY + 0.06, cz - 0.23], [cx + 0.18, stY + 0.06, cz - 0.23], [cx + 0.18, stY + 0.06, cz + 0.23], [cx - 0.18, stY + 0.06, cz + 0.23]],
              shade(car.col, lerp(0.55, 1.0, ti.dayMix)), shade([30, 30, 34], 0.8), 0.5);
            // Car cabin roof
            fillP([[cx - 0.13, stY + 0.13, cz - 0.11], [cx + 0.13, stY + 0.13, cz - 0.11], [cx + 0.13, stY + 0.13, cz + 0.11], [cx - 0.13, stY + 0.13, cz + 0.11]],
              shade([car.col[0] * 0.82, car.col[1] * 0.82, car.col[2] * 0.86], lerp(0.58, 1.02, ti.dayMix)));
            // Headlights & taillights
            const headP = proj([cx, stY + 0.06, cz + car.dir * 0.25]);
            const tailP = proj([cx, stY + 0.06, cz - car.dir * 0.25]);
            if (headP.d > NEAR) {
              ctx.fillStyle = ti.isNight ? "rgba(255,246,195,0.95)" : "rgba(255,248,220,0.55)";
              ctx.beginPath(); ctx.arc(headP.x, headP.y, ti.isNight ? 2.2 : 1.1, 0, Math.PI * 2); ctx.fill();
            }
            if (tailP.d > NEAR) {
              ctx.fillStyle = ti.isNight ? "rgba(255,64,48,0.95)" : "rgba(220,55,40,0.55)";
              ctx.beginPath(); ctx.arc(tailP.x, tailP.y, ti.isNight ? 1.9 : 1.0, 0, Math.PI * 2); ctx.fill();
            }
          }
        }

        // Mid-ground gritty brick tenements across the street (grounded directly on far sidewalk + visible rooftops!)
        const midBldgs = [
          { z1: -1.4, z2: 0.72, h: 1.48, c: [118, 86, 72], lit: 0.50 },
          { z1: 0.76, z2: 2.08, h: 1.32, c: [126, 92, 76], lit: 0.52 },
          { z1: 2.12, z2: 3.30, h: 1.56, c: [108, 94, 82], lit: 0.60 },
          { z1: 3.34, z2: 4.52, h: 1.24, c: [128, 98, 80], lit: 0.48 },
          { z1: 4.56, z2: 5.95, h: 1.46, c: [102, 92, 88], lit: 0.55 },
          { z1: 5.99, z2: 7.90, h: 1.38, c: [114, 86, 76], lit: 0.50 }
        ];
        const bx = XW + 6.42, bxBack = XW + 8.85;
        for (let bi = 0; bi < midBldgs.length; bi++) {
          const b = midBldgs[bi];
          // Visible flat tar rooftop (because we're looking DOWN from a higher floor!)
          fillP([[bx, b.h, b.z1], [bx, b.h, b.z2], [bxBack, b.h, b.z2], [bxBack, b.h, b.z1]],
            shade([76, 74, 72], lerp(0.32, 0.92, ti.dayMix)), shade([42, 38, 36], lerp(0.45, 0.85, ti.dayMix)), 0.7);
          // Rooftop AC unit / tar vent box
          const vz = (b.z1 + b.z2) * 0.5;
          fillP([[bx + 0.45, b.h, vz - 0.16], [bx + 0.45, b.h, vz + 0.16], [bx + 0.45, b.h + 0.14, vz + 0.16], [bx + 0.45, b.h + 0.14, vz - 0.16]],
            shade([92, 90, 86], lerp(0.36, 0.92, ti.dayMix)), shade([44, 42, 40], 0.8), 0.5);
          fillP([[bx + 0.45, b.h + 0.14, vz - 0.16], [bx + 0.45, b.h + 0.14, vz + 0.16], [bx + 0.78, b.h + 0.14, vz + 0.16], [bx + 0.78, b.h + 0.14, vz - 0.16]],
            shade([114, 112, 108], lerp(0.36, 0.95, ti.dayMix)));

          // Brick facade grounded cleanly on far sidewalk (stY + 0.03 -> b.h)
          fillP([[bx, stY + 0.03, b.z1], [bx, stY + 0.03, b.z2], [bx, b.h, b.z2], [bx, b.h, b.z1]],
            shade(b.c, lerp(0.32, 0.96, ti.dayMix)), shade([40, 34, 30], lerp(0.5, 0.9, ti.dayMix)), 0.75);
          // Rooftop parapet trim cap
          fillP([[bx - 0.02, b.h - 0.05, b.z1], [bx - 0.02, b.h - 0.05, b.z2], [bx - 0.02, b.h + 0.03, b.z2], [bx - 0.02, b.h + 0.03, b.z1]],
            shade([96, 86, 76], lerp(0.36, 0.96, ti.dayMix)));

          // Ground-floor storefront awning strip along far sidewalk
          fillP([[bx - 0.03, stY + 0.03, b.z1 + 0.06], [bx - 0.03, stY + 0.03, b.z2 - 0.06], [bx - 0.03, stY + 0.34, b.z2 - 0.06], [bx - 0.03, stY + 0.34, b.z1 + 0.06]],
            shade(bi % 2 === 0 ? [68, 76, 82] : [88, 66, 58], lerp(0.38, 0.90, ti.dayMix)), shade([32, 28, 26], 0.8), 0.5);

          // Apartment windows on tenement facade
          for (let wy = stY + 0.44; wy < b.h - 0.16; wy += 0.27) {
            for (let wz = b.z1 + 0.16; wz < b.z2 - 0.18; wz += 0.30) {
              const wp = screenPoly([[bx - 0.02, wy, wz], [bx - 0.02, wy, wz + 0.15], [bx - 0.02, wy + 0.17, wz + 0.15], [bx - 0.02, wy + 0.17, wz]]);
              if (!wp) continue;
              const isLit = hash2(bi * 11 + wy * 7, wz * 13) < b.lit;
              ctx.beginPath(); wp.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
              if (ti.dayMix < 0.55 && isLit) {
                const warm = hash2(wy, wz) > 0.3;
                ctx.fillStyle = warm ? "rgba(255,212,118,0.88)" : "rgba(175,222,255,0.78)";
              } else {
                ctx.fillStyle = shade([44, 52, 66], lerp(0.45, 0.85, ti.dayMix));
              }
              ctx.fill();
            }
          }
        }

        // Sodium streetlights along far sidewalk (poles + warm glow pools at night)
        for (let iz = 0; iz < 5; iz++) {
          const lz = 0.3 + iz * 1.45;
          const pBase = proj([XW + 5.75, stY + 0.03, lz]);
          const pTop = proj([XW + 5.75, stY + 0.55, lz]);
          const pLamp = proj([XW + 5.55, stY + 0.55, lz]);
          if (pBase.d > NEAR && pTop.d > NEAR) {
            ctx.strokeStyle = shade([58, 60, 64], lerp(0.45, 0.9, ti.dayMix));
            ctx.lineWidth = 1.0;
            ctx.beginPath(); ctx.moveTo(pBase.x, pBase.y); ctx.lineTo(pTop.x, pTop.y);
            if (pLamp.d > NEAR) ctx.lineTo(pLamp.x, pLamp.y);
            ctx.stroke();
          }
          if (pLamp.d > NEAR && ti.dayMix < 0.75) {
            const g = ctx.createRadialGradient(pLamp.x, pLamp.y, 0.5, pLamp.x, pLamp.y, 13);
            g.addColorStop(0, "rgba(255,204,112," + ((1 - ti.dayMix) * 0.88).toFixed(3) + ")");
            g.addColorStop(1, "rgba(255,160,60,0)");
            ctx.fillStyle = g; ctx.beginPath(); ctx.arc(pLamp.x, pLamp.y, 13, 0, Math.PI * 2); ctx.fill();
          }
        }

        // Rain streaks if weather === "rain"
        if (ti.weather === "rain") {
          ctx.strokeStyle = ti.isNight ? "rgba(170,198,235,0.42)" : "rgba(220,234,248,0.52)";
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          for (const rd of raindrops) {
            const rv = (rd.v + t * rd.sp) % 1;
            const ru = (rd.u + rv * 0.14) % 1;
            const rx = minX + ru * Ww, ry = minY + rv * Wh;
            ctx.moveTo(rx, ry);
            ctx.lineTo(rx - rd.len * Ww * 0.22, ry + rd.len * Wh);
          }
          ctx.stroke();
        }

        // Subtle grimy glass tint
        ctx.fillStyle = "rgba(220,235,245,0.06)";
        ctx.fillRect(minX, minY, Ww, Wh);
        ctx.restore();
      }
    });
  }

  // Deep recessed window jambs & sill (wood grain)
  const sill = C([134, 102, 70], 0.96), jamb = C([158, 134, 106], 0.92), topJ = C([128, 108, 86], 0.88), edge = C([52, 38, 26], 0.92);
  pushPoly([[x, WIN.y1, WIN.z1], [x, WIN.y1, WIN.z2], [xOut, WIN.y1, WIN.z2], [xOut, WIN.y1, WIN.z1]], sill, edge, 0.9, -0.008);
  pushPoly([[x, WIN.y2, WIN.z1], [x, WIN.y2, WIN.z2], [xOut, WIN.y2, WIN.z2], [xOut, WIN.y2, WIN.z1]], topJ, edge, 0.9, -0.008);
  pushPoly([[x, WIN.y1, WIN.z1], [x, WIN.y2, WIN.z1], [xOut, WIN.y2, WIN.z1], [xOut, WIN.y1, WIN.z1]], jamb, edge, 0.9, -0.008);
  pushPoly([[x, WIN.y1, WIN.z2], [x, WIN.y2, WIN.z2], [xOut, WIN.y2, WIN.z2], [xOut, WIN.y1, WIN.z2]], jamb, edge, 0.9, -0.008);
  // Protruding worn wooden sill lip
  pushPoly([[x - 0.05, WIN.y1, WIN.z1 - 0.06], [x - 0.05, WIN.y1, WIN.z2 + 0.06], [x, WIN.y1, WIN.z2 + 0.06], [x, WIN.y1, WIN.z1 - 0.06]],
    C([148, 112, 76], 1.02), edge, 0.9, -0.014);
  // Frame trim
  const ft = 0.055;
  const fcol = C([106, 78, 52], 0.95);
  pushPoly([[x - 0.005, WIN.y1 - ft, WIN.z1 - ft], [x - 0.005, WIN.y1, WIN.z1 - ft], [x - 0.005, WIN.y1, WIN.z2 + ft], [x - 0.005, WIN.y1 - ft, WIN.z2 + ft]], fcol, edge, 0.8, -0.012);
  pushPoly([[x - 0.005, WIN.y2, WIN.z1 - ft], [x - 0.005, WIN.y2 + ft, WIN.z1 - ft], [x - 0.005, WIN.y2 + ft, WIN.z2 + ft], [x - 0.005, WIN.y2, WIN.z2 + ft]], fcol, edge, 0.8, -0.012);
  pushPoly([[x - 0.005, WIN.y1, WIN.z1 - ft], [x - 0.005, WIN.y2, WIN.z1 - ft], [x - 0.005, WIN.y2, WIN.z1], [x - 0.005, WIN.y1, WIN.z1]], fcol, edge, 0.8, -0.012);
  pushPoly([[x - 0.005, WIN.y1, WIN.z2], [x - 0.005, WIN.y2, WIN.z2], [x - 0.005, WIN.y2, WIN.z2 + ft], [x - 0.005, WIN.y1, WIN.z2 + ft]], fcol, edge, 0.8, -0.012);
  // Sash mullions
  const xm = x + 0.09, zm = (WIN.z1 + WIN.z2) / 2, ym = (WIN.y1 + WIN.y2) / 2;
  pushLine3([xm, WIN.y1, zm], [xm, WIN.y2, zm], C([84, 62, 42], 0.96), 2.4, -0.010);
  pushLine3([xm, ym, WIN.z1], [xm, ym, WIN.z2], C([84, 62, 42], 0.96), 2.4, -0.010);
}

// ---------- Readable Wall Calendar (back-left 45 deg wall -> PROFILE) ----------
function buildCalendar(C) {
  const pts = [blPt(0.56, 1.32, 0.008), blPt(0.94, 1.32, 0.008), blPt(0.94, 2.02, 0.008), blPt(0.56, 2.02, 0.008)];
  pushPoly(pts, C([238, 232, 218], 1.0), C([62, 48, 36], 0.95), 0.9, -0.010);
  // Red header band
  const hdr = [blPt(0.56, 1.82, 0.010), blPt(0.94, 1.82, 0.010), blPt(0.94, 2.02, 0.010), blPt(0.56, 2.02, 0.010)];
  pushPoly(hdr, C([184, 52, 44], 1.0), C([72, 26, 22], 0.9), 0.7, -0.012);
  // Calendar grid lines
  for (let r = 1; r <= 4; r++) {
    const y = lerp(1.36, 1.79, r / 5);
    pushLine3(blPt(0.59, y, 0.011), blPt(0.91, y, 0.011), C([160, 148, 134], 0.85), 0.55, -0.013);
  }
  for (let c = 1; c <= 5; c++) {
    const u = lerp(0.59, 0.91, c / 6);
    pushLine3(blPt(u, 1.36, 0.011), blPt(u, 1.79, 0.011), C([160, 148, 134], 0.85), 0.55, -0.013);
  }
  // Red circled day & month label
  const mp = proj(blPt(0.75, 1.92, 0.013));
  const dp = proj(blPt(0.81, 1.54, 0.013));
  if (mp.d > NEAR) {
    const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
    const mName = months[new Date().getMonth()];
    drawQ.push({
      d: mp.d - 0.015,
      fn: () => {
        ctx.save();
        ctx.fillStyle = "rgba(255,244,230,0.92)";
        ctx.font = "bold 5px monospace";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(mName, mp.x, mp.y);
        ctx.strokeStyle = "rgba(205,46,38,0.9)";
        ctx.lineWidth = 1.0;
        ctx.beginPath(); ctx.arc(dp.x, dp.y, 2.3, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
    });
  }
}

// ---------- Corkboard (left wall above desk -> DOMICILE / RENT) ----------
function buildCorkboard(C) {
  const x = -XW + 0.012;
  const z1 = 2.42, z2 = 3.88, y1 = 1.50, y2 = 2.34;
  // Wooden frame + cork surface
  pushPoly([[x, y1, z1], [x, y1, z2], [x, y2, z2], [x, y2, z1]], C([106, 74, 46], 0.96), C([46, 30, 18], 0.95), 1.0, -0.008);
  pushPoly([[x + 0.006, y1 + 0.05, z1 + 0.05], [x + 0.006, y1 + 0.05, z2 - 0.05], [x + 0.006, y2 - 0.05, z2 - 0.05], [x + 0.006, y2 - 0.05, z1 + 0.05]],
    C([166, 120, 74], 0.98), C([88, 60, 36], 0.8), 0.7, -0.010);
  // Pinned notes & flyers + pushpins
  const notes = [
    { z: 2.58, y: 1.92, w: 0.28, h: 0.28, col: [244, 232, 168], pin: [215, 52, 46] }, // yellow sticky
    { z: 2.94, y: 1.66, w: 0.34, h: 0.42, col: [236, 230, 218], pin: [56, 130, 210] }, // rent bill
    { z: 3.36, y: 1.90, w: 0.30, h: 0.26, col: [235, 198, 192], pin: [215, 52, 46] }, // pink notice
    { z: 2.64, y: 1.60, w: 0.22, h: 0.24, col: [204, 224, 212], pin: [235, 195, 62] }, // green receipt
    { z: 3.40, y: 1.60, w: 0.26, h: 0.22, col: [242, 238, 226], pin: [72, 168, 86] }  // photo/note
  ];
  for (const n of notes) {
    pushPoly([
      [x + 0.012, n.y, n.z], [x + 0.012, n.y, n.z + n.w],
      [x + 0.012, n.y + n.h, n.z + n.w], [x + 0.012, n.y + n.h, n.z]
    ], C(n.col, 1.0), C([82, 66, 52], 0.8), 0.6, -0.013);
    // Faint text lines on note
    pushLine3([x + 0.015, n.y + n.h * 0.66, n.z + 0.04], [x + 0.015, n.y + n.h * 0.66, n.z + n.w - 0.04], C([110, 96, 82], 0.7), 0.5, -0.014);
    pushLine3([x + 0.015, n.y + n.h * 0.44, n.z + 0.04], [x + 0.015, n.y + n.h * 0.44, n.z + n.w - 0.07], C([110, 96, 82], 0.7), 0.5, -0.014);
    // Pushpin dot
    const pp = proj([x + 0.016, n.y + n.h - 0.03, n.z + n.w * 0.5]);
    if (pp.d > NEAR) {
      drawQ.push({
        d: pp.d - 0.016,
        fn: () => {
          ctx.fillStyle = C(n.pin, 1.1);
          ctx.beginPath(); ctx.arc(pp.x, pp.y, 1.4, 0, Math.PI * 2); ctx.fill();
        }
      });
    }
  }
}

// ---------- Detailed Retro CRT Computer & Desk (stage left -> PC) ----------
function buildDesk(C, t, powerOn) {
  const x0 = -XW + 0.01, x1 = -XW + DESK.w, z1 = DESK.z1, z2 = DESK.z2, h = DESK.h;
  const ed = C([46, 30, 18], 0.95);
  // Contact shadow on floor under desk
  pushPoly([[x0, 0.003, z1 - 0.06], [x1 + 0.14, 0.003, z1 - 0.06], [x1 + 0.14, 0.003, z2 + 0.06], [x0, 0.003, z2 + 0.06]],
    "rgba(10,8,6,0.34)", null, 0, 0.018);

  // Desk drawer pedestal (back half)
  const dz1 = z2 - 0.44;
  pushPoly([[x1, 0, dz1], [x1, 0, z2], [x1, h - 0.05, z2], [x1, h - 0.05, dz1]], C([108, 76, 48], 0.95), ed, 0.9, -0.004);
  pushPoly([[x0, 0, dz1], [x1, 0, dz1], [x1, h - 0.05, dz1], [x0, h - 0.05, dz1]], C([94, 66, 42], 0.92), ed, 0.9, -0.005);
  // 3 Drawer fronts + metal pulls
  for (let i = 0; i < 3; i++) {
    const dy1 = 0.06 + i * 0.21, dy2 = dy1 + 0.17;
    pushPoly([[x1 + 0.004, dy1, dz1 + 0.04], [x1 + 0.004, dy1, z2 - 0.04], [x1 + 0.004, dy2, z2 - 0.04], [x1 + 0.004, dy2, dz1 + 0.04]],
      C([122, 86, 54], 0.96), ed, 0.7, -0.007);
    pushLine3([x1 + 0.01, (dy1 + dy2) / 2, (dz1 + z2) / 2 - 0.06], [x1 + 0.01, (dy1 + dy2) / 2, (dz1 + z2) / 2 + 0.06], C([190, 168, 122], 1.0), 1.4, -0.009);
  }
  // Front legs
  pushLine3([x1 - 0.03, 0, z1 + 0.04], [x1 - 0.03, h - 0.04, z1 + 0.04], C([84, 58, 36], 0.95), 3.4, -0.005);
  pushLine3([x0 + 0.04, 0, z1 + 0.04], [x0 + 0.04, h - 0.04, z1 + 0.04], C([76, 52, 32], 0.90), 3.0, -0.004);
  // Tabletop + front apron + wood grain
  pushPoly([[x0, h, z1], [x1, h, z1], [x1, h, z2], [x0, h, z2]], C([142, 102, 66], 1.0), ed, 1.0, -0.008);
  pushPoly([[x1, h - 0.055, z1], [x1, h - 0.055, z2], [x1, h, z2], [x1, h, z1]], C([116, 82, 52], 0.96), ed, 0.9, -0.009);
  pushPoly([[x0, h - 0.055, z1], [x1, h - 0.055, z1], [x1, h, z1], [x0, h, z1]], C([106, 74, 46], 0.94), ed, 0.9, -0.009);
  for (let i = 1; i <= 3; i++) {
    const gx = lerp(x0 + 0.08, x1 - 0.08, i / 4);
    pushLine3([gx, h + 0.002, z1 + 0.05], [gx, h + 0.002, z2 - 0.05], C([114, 78, 48], 0.72), 0.55, -0.0095);
  }

  // Retro beige CRT Monitor (angled slightly toward room)
  const mx0 = x0 + 0.04, mx1 = x0 + 0.36, mz1 = 2.48, mz2 = 3.04, my0 = h + 0.06, my1 = h + 0.48;
  // Monitor stand
  pushPoly([[mx0 + 0.06, h, mz1 + 0.12], [mx1 - 0.04, h, mz1 + 0.12], [mx1 - 0.04, my0, mz2 - 0.12], [mx0 + 0.06, my0, mz2 - 0.12]],
    C([168, 160, 144], 0.94), ed, 0.7, -0.011);
  // CRT chassis
  pushPoly([[mx0, my1, mz1], [mx1, my1, mz1], [mx1, my1, mz2], [mx0, my1, mz2]], C([204, 196, 176], 1.02), ed, 0.8, -0.014);
  pushPoly([[mx0, my0, mz1], [mx1, my0, mz1], [mx1, my1, mz1], [mx0, my1, mz1]], C([178, 170, 152], 0.95), ed, 0.8, -0.014);
  pushPoly([[mx1, my0, mz1], [mx1, my0, mz2], [mx1, my1, mz2], [mx1, my1, mz1]], C([192, 184, 166], 0.98), ed, 0.9, -0.016);
  // Recessed CRT screen (glows cyan/teal when powerOn, dark glass when off)
  const scPts = [[mx1 + 0.005, my0 + 0.05, mz1 + 0.05], [mx1 + 0.005, my0 + 0.05, mz2 - 0.05], [mx1 + 0.005, my1 - 0.05, mz2 - 0.05], [mx1 + 0.005, my1 - 0.05, mz1 + 0.05]];
  const glowPulse = 0.92 + 0.08 * Math.sin(t * 5.2);
  const scrFill = powerOn ? shade([74, 186, 206], glowPulse) : C([26, 32, 36], 0.9);
  pushPoly(scPts, scrFill, C([42, 46, 48], 0.95), 0.9, -0.018);
  if (powerOn) {
    // Tiny glowing desktop icon lines + green power LED
    pushLine3([mx1 + 0.008, my1 - 0.12, mz1 + 0.10], [mx1 + 0.008, my1 - 0.12, mz1 + 0.34], "rgba(210,250,255,0.75)", 1.0, -0.019);
    pushLine3([mx1 + 0.008, my1 - 0.18, mz1 + 0.10], [mx1 + 0.008, my1 - 0.18, mz1 + 0.28], "rgba(210,250,255,0.55)", 0.9, -0.019);
    const led = proj([mx1 + 0.008, my0 + 0.025, mz1 + 0.08]);
    if (led.d > NEAR) {
      drawQ.push({ d: led.d - 0.02, fn: () => { ctx.fillStyle = "#52ff7a"; ctx.beginPath(); ctx.arc(led.x, led.y, 1.3, 0, Math.PI * 2); ctx.fill(); } });
    }
  }

  // Mechanical Keyboard + Mousepad + Mouse
  pushPoly([[mx1 + 0.06, h + 0.012, 2.52], [x1 - 0.06, h + 0.012, 2.52], [x1 - 0.06, h + 0.012, 3.02], [mx1 + 0.06, h + 0.012, 3.02]],
    C([202, 194, 174], 1.0), ed, 0.7, -0.013);
  pushLine3([mx1 + 0.10, h + 0.015, 2.56], [mx1 + 0.10, h + 0.015, 2.98], C([128, 120, 108], 0.8), 1.0, -0.014);
  pushLine3([mx1 + 0.16, h + 0.015, 2.56], [mx1 + 0.16, h + 0.015, 2.98], C([128, 120, 108], 0.8), 1.0, -0.014);
  // Mousepad + Mouse
  pushPoly([[mx1 + 0.08, h + 0.006, 2.18], [x1 - 0.06, h + 0.006, 2.18], [x1 - 0.06, h + 0.006, 2.40], [mx1 + 0.08, h + 0.006, 2.40]],
    C([52, 66, 84], 0.94), null, 0, -0.012);
  pushPoly([[mx1 + 0.13, h + 0.018, 2.25], [mx1 + 0.22, h + 0.018, 2.25], [mx1 + 0.22, h + 0.018, 2.34], [mx1 + 0.13, h + 0.018, 2.34]],
    C([206, 198, 180], 1.0), ed, 0.6, -0.014);
}

// ---------- Wooden Stool Under Window ----------
function buildStool(C) {
  const cx = STOOL.x, cz = STOOL.z, r = STOOL.r, h = STOOL.h;
  const ed = C([46, 30, 18], 0.95);
  // Contact shadow
  const shPts = [];
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    shPts.push([cx + Math.cos(a) * r * 1.18, 0.003, cz + Math.sin(a) * r * 1.18]);
  }
  pushPoly(shPts, "rgba(10,8,6,0.34)", null, 0, 0.018);

  // 4 splayed legs + cross rungs
  const legAngs = [0.6, 2.2, 3.8, 5.4];
  const legs = legAngs.map(a => ({
    top: [cx + Math.cos(a) * r * 0.68, h - 0.03, cz + Math.sin(a) * r * 0.68],
    bot: [cx + Math.cos(a) * r * 0.95, 0, cz + Math.sin(a) * r * 0.95]
  }));
  for (const lg of legs) pushLine3(lg.top, lg.bot, C([106, 74, 46], 0.95), 3.0, -0.005);
  for (let i = 0; i < 4; i++) {
    const a = legs[i], b = legs[(i + 1) % 4];
    const p1 = [lerp(a.top[0], a.bot[0], 0.62), h * 0.36, lerp(a.top[2], a.bot[2], 0.62)];
    const p2 = [lerp(b.top[0], b.bot[0], 0.62), h * 0.36, lerp(b.top[2], b.bot[2], 0.62)];
    pushLine3(p1, p2, C([92, 64, 38], 0.92), 1.8, -0.006);
  }
  // Round wooden seat + thickness rim
  const topPts = [], botPts = [];
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * Math.PI * 2;
    topPts.push([cx + Math.cos(a) * r, h, cz + Math.sin(a) * r]);
    botPts.push([cx + Math.cos(a) * r, h - 0.042, cz + Math.sin(a) * r]);
  }
  pushPoly(botPts, C([108, 76, 48], 0.92), ed, 0.8, -0.008);
  pushPoly(topPts, C([148, 108, 70], 1.02), ed, 0.9, -0.011);
  // Seat wood grain
  pushLine3([cx - r * 0.65, h + 0.002, cz - r * 0.25], [cx + r * 0.65, h + 0.002, cz - r * 0.25], C([118, 82, 50], 0.72), 0.6, -0.012);
  pushLine3([cx - r * 0.55, h + 0.002, cz + r * 0.25], [cx + r * 0.55, h + 0.002, cz + r * 0.25], C([118, 82, 50], 0.72), 0.6, -0.012);
}

// ---------- Edison Bulb + Pull-Cord with String Jiggle ----------
function buildBulb(C, L) {
  // Skip ceiling bulb when zoomed tightly into windowsill to guarantee zero bleed
  if (view === "window" && !camAnim) return;
  const bx = BULB.x, by = BULB.y, bz = BULB.z;
  const pCeil = proj([bx, YC, bz]), pSock = proj([bx, by + 0.08, bz]), pBulb = proj([bx, by, bz]);
  if (pBulb.d < NEAR) return;

  drawQ.push({
    d: pBulb.d - 0.04,
    fn: () => {
      // Braided ceiling cord + canopy
      ctx.strokeStyle = C([38, 34, 30], 1); ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.moveTo(pCeil.x, pCeil.y); ctx.lineTo(pSock.x, pSock.y); ctx.stroke();
      ctx.fillStyle = C([54, 48, 42], 1);
      ctx.beginPath(); ctx.ellipse(pCeil.x, pCeil.y, 7, 2.5, 0, 0, Math.PI * 2); ctx.fill();

      // Volumetric warm light cone when lit
      if (L > 0.05) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const g1 = ctx.createRadialGradient(pBulb.x, pBulb.y, 2, pBulb.x, pBulb.y, 92);
        g1.addColorStop(0, "rgba(255,214,126," + (0.34 * L).toFixed(3) + ")");
        g1.addColorStop(0.45, "rgba(255,176,78," + (0.12 * L).toFixed(3) + ")");
        g1.addColorStop(1, "rgba(255,150,50,0)");
        ctx.fillStyle = g1;
        ctx.beginPath(); ctx.arc(pBulb.x, pBulb.y, 92, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // Brass socket
      ctx.fillStyle = C([158, 126, 68], 1.05);
      ctx.fillRect(pSock.x - 3.5, pSock.y - 2, 7, 8);
      ctx.strokeStyle = C([62, 46, 24], 1); ctx.lineWidth = 0.7;
      ctx.strokeRect(pSock.x - 3.5, pSock.y - 2, 7, 8);

      // Edison glass bulb + tungsten filament
      ctx.beginPath(); ctx.ellipse(pBulb.x, pBulb.y + 4, 6.2, 8.2, 0, 0, Math.PI * 2);
      ctx.fillStyle = L > 0.2 ? "rgba(255,238,184," + lerp(0.45, 0.96, L).toFixed(3) + ")" : "rgba(185,180,168,0.48)";
      ctx.fill();
      ctx.strokeStyle = L > 0.2 ? "rgba(255,216,120,0.85)" : "rgba(95,90,82,0.75)";
      ctx.lineWidth = 0.9; ctx.stroke();
      // Glowing filament loop
      ctx.strokeStyle = L > 0.2 ? "#fff6cc" : "rgba(90,80,70,0.6)";
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(pBulb.x - 2.2, pBulb.y + 1);
      ctx.quadraticCurveTo(pBulb.x, pBulb.y + 8.5, pBulb.x + 2.2, pBulb.y + 1);
      ctx.stroke();

      // Pull-cord string with physics jiggle + brass acorn bead
      const cordTop = [pSock.x + 3.5, pSock.y + 3];
      const cordBot = proj([bx + 0.055 + cordJig * 0.012, by - 0.36, bz]);
      const midX = (cordTop[0] + cordBot.x) / 2 + cordJig * 1.4;
      const midY = (cordTop[1] + cordBot.y) / 2;
      ctx.strokeStyle = C([192, 180, 152], 0.95); ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(cordTop[0], cordTop[1]);
      ctx.quadraticCurveTo(midX, midY, cordBot.x, cordBot.y);
      ctx.stroke();
      ctx.fillStyle = C([178, 138, 72], 1.05);
      ctx.beginPath(); ctx.ellipse(cordBot.x, cordBot.y + 2, 2.3, 3.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = C([68, 48, 22], 1); ctx.lineWidth = 0.6; ctx.stroke();
    }
  });
}

// ---------- Build Complete Gritty 3D V4 Room ----------
function buildRoom(now, L, ti, powerOn) {
  const t = now / 1000;
  const flick = 1 + (L > 0.1 ? Math.sin(t * 24) * 0.004 : 0);
  const C = makeColorFn(L, ti);

  shellMode = true;
  shellQ.length = 0;

  // Ceiling (skip when zoomed tightly into windowsill so there is zero ceiling seam line)
  if (!(view === "window" && !camAnim)) {
    pushPoly(ROOM.map(p => [p[0], YC, p[1]]), C([174, 158, 136], 0.84 * flick), C([62, 50, 40], 0.9), 1.0, 0.04);
    // Subtle ceiling water-stain patch near back-right corner
    pushPoly([[0.65, YC - 0.002, 3.4], [1.65, YC - 0.002, 3.5], [1.40, YC - 0.002, 4.4], [0.55, YC - 0.002, 4.2]],
      "rgba(72,58,42,0.14)", null, 0, 0.036);
  }

  // Floor base + worn checkerboard/linoleum tiles cleanly reaching PLAY door at z = 5.45
  pushPoly(ROOM.map(p => [p[0], 0, p[1]]), C([162, 144, 120], 0.92), null, 0, 5.0);
  const ts = 0.44;
  for (let gx = -5; gx <= 4; gx++) {
    for (let gz = 0; gz <= 13; gz++) {
      const x0 = gx * ts, x1 = x0 + ts, z0 = gz * ts, z1 = z0 + ts;
      const clipped = clipPolyToRoom([[x0, z0], [x1, z0], [x1, z1], [x0, z1]]);
      if (clipped.length < 3) continue;
      const alt = ((gx + gz) & 1) ? 0.93 : 1.04;
      const wear = 0.94 + hash2(gx + 11, gz + 23) * 0.12;
      const dBulb = Math.hypot((x0 + x1) / 2 - BULB.x, (z0 + z1) / 2 - BULB.z);
      const glow = 1 + L * 0.16 * Math.max(0, 1 - dBulb / 3.4);
      const k = alt * wear;
      pushPoly(clipped.map(p => [p[0], 0.001, p[1]]), C([178 * k, 158 * k, 134 * k], glow), C([118, 102, 84], 0.78), 0.7, 0.026);
    }
  }

  // Window sunbeam (daytime) or cool moonlight shaft (night) on floor
  if (ti.dayMix > 0.12 && ti.weather !== "rain") {
    const beamA = ti.dayMix * (ti.weather === "overcast" ? 0.14 : 0.34);
    pushPoly([[0.15, 0.005, 2.25], [1.38, 0.005, 2.25], [1.18, 0.005, 3.92], [-0.10, 0.005, 3.92]],
      "rgba(255,240,185," + beamA.toFixed(3) + ")", null, 0, 0.020);
    pushLine3([0.68, 0.006, 2.25], [0.52, 0.006, 3.92], "rgba(155,130,95," + (beamA * 0.85).toFixed(3) + ")", 1.3, 0.019);
    pushLine3([0.02, 0.006, 3.08], [1.26, 0.006, 3.08], "rgba(155,130,95," + (beamA * 0.85).toFixed(3) + ")", 1.3, 0.019);
  } else if (ti.isNight && L < 0.5) {
    const mA = (1 - L) * 0.14;
    pushPoly([[0.15, 0.005, 2.25], [1.38, 0.005, 2.25], [1.18, 0.005, 3.92], [-0.10, 0.005, 3.92]],
      "rgba(150,182,235," + mA.toFixed(3) + ")", null, 0, 0.020);
  }

  // Main 4 walls + scuffed baseboards + gritty peeling plaster patches & cracks
  const walls = [
    { a: [-XW, ZF], b: [-XW, ZCH], col: [204, 186, 156], k: 0.96 },
    { a: [-XW, ZCH], b: [-XB, ZB], col: [194, 174, 144], k: 0.89 },
    { a: [-XB, ZB], b: [XB, ZB], col: [188, 168, 138], k: 0.85 },
    { a: [XB, ZB], b: [XW, ZCH], col: [196, 178, 148], k: 0.89 }
  ];
  for (let wi = 0; wi < walls.length; wi++) {
    const wl = walls[wi];
    pushPoly(wallQuad(wl.a, wl.b, 0, YC), C(wl.col, wl.k * flick), C([54, 44, 36], 0.9), 1.3, 0.28);
    // Damp corner grime band near floor
    pushPoly(wallQuad(wl.a, wl.b, 0.13, 0.42), "rgba(52,42,30,0.08)", null, 0, 0.22);
    // Scuffed baseboard
    pushPoly(wallQuad(wl.a, wl.b, 0, 0.13), C([102, 74, 50], wl.k), C([52, 36, 24], 0.9), 0.85, -0.04);
  }
  // Peeling plaster patches & hairline wall cracks (shitty apartment patina)
  const patches = [
    { a: [XB, ZB], b: [XW, ZCH], u1: 0.28, u2: 0.56, y1: 1.48, y2: 1.84 },
    { a: [XB, ZB], b: [XW, ZCH], u1: 0.62, u2: 0.78, y1: 0.52, y2: 0.78 },
    { a: [-XW, ZCH], b: [-XB, ZB], u1: 0.12, u2: 0.30, y1: 0.46, y2: 0.74 },
    { a: [-XB, ZB], b: [XB, ZB], u1: 0.04, u2: 0.16, y1: 2.38, y2: 2.68 }
  ];
  for (const p of patches) {
    const q = [
      wallPt(p.a, p.b, p.u1, p.y1, 0.003), wallPt(p.a, p.b, p.u2, p.y1 + 0.05, 0.003),
      wallPt(p.a, p.b, p.u2 - 0.04, p.y2, 0.003), wallPt(p.a, p.b, p.u1 + 0.03, p.y2 - 0.04, 0.003)
    ];
    pushPoly(q, C([172, 154, 128], 0.90), C([138, 120, 98], 0.55), 0.45, 0.18);
  }
  // Hairline crack on back-right wall
  pushLine3(wallPt([XB, ZB], [XW, ZCH], 0.42, 2.65, 0.004), wallPt([XB, ZB], [XW, ZCH], 0.47, 2.24, 0.004), C([112, 96, 78], 0.72), 0.65, 0.16);
  pushLine3(wallPt([XB, ZB], [XW, ZCH], 0.47, 2.24, 0.004), wallPt([XB, ZB], [XW, ZCH], 0.44, 1.96, 0.004), C([112, 96, 78], 0.72), 0.55, 0.16);

  // Right wall split around window
  const rsegs = [
    [[XW, ZF], [XW, WIN.z1], 0, YC],
    [[XW, WIN.z2], [XW, ZCH], 0, YC],
    [[XW, WIN.z1], [XW, WIN.z2], 0, WIN.y1],
    [[XW, WIN.z1], [XW, WIN.z2], WIN.y2, YC]
  ];
  for (const s of rsegs) pushPoly(wallQuad(s[0], s[1], s[2], s[3]), C([208, 190, 162], 0.98 * flick), null, 0, 0.28);
  pushPoly(wallQuad([XW, ZF], [XW, WIN.z1], 0, 0.13), C([102, 74, 50], 0.98), C([52, 36, 24], 0.9), 0.85, -0.04);
  pushPoly(wallQuad([XW, WIN.z2], [XW, ZCH], 0, 0.13), C([102, 74, 50], 0.98), C([52, 36, 24], 0.9), 0.85, -0.04);
  pushLine3([XW, 0, ZF], [XW, YC, ZF], C([54, 44, 36], 0.9), 1.3, 0);

  buildWindow(now, C, L, t, ti);
  shellMode = false;

  // Interior furniture & objects (skip desk/corkboard/calendar when fully zoomed on windowsill for zero bleed)
  if (!(view === "window" && !camAnim)) {
    buildDoor(C, now, ti);
    buildCalendar(C);
    buildCorkboard(C);
    buildDesk(C, t, powerOn);
    buildStool(C);
    buildBulb(C, L);
  }
}

// ---------- 3D Cat with Realistic-Proportion Moving Legs ----------
function drawCat(now, L, ti) {
  const C = makeColorFn(L, ti);
  const fur = [226, 152, 72], furD = [194, 122, 52], cream = [248, 226, 190], stripe = [132, 74, 28];
  const base = camSpace([cat.x, cat.y, cat.z])[2];
  const parts = [];
  const cy = Math.cos(cat.yaw), sy = Math.sin(cat.yaw);
  const W = (f, r, u) => [cat.x + sy * f + cy * r, cat.y + u, cat.z + cy * f - sy * r];

  const walking = cat.st === "walk";
  const sitting = cat.st === "sit" || cat.st === "idle";
  const held = cat.st === "held";
  const air = cat.st === "air";
  const tt = now / 1000;

  // Ground shadow
  const shY = cat.onStool ? STOOL.h + 0.003 : (cat.onCrt ? CRT_TOP_Y + 0.003 : (cat.onDesk ? DESK.h + 0.003 : 0.004));
  const shScale = clamp(1 - (cat.y - (cat.onStool ? STOOL.h : 0)) * 0.45, 0.35, 1);
  const shPts = [];
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    shPts.push([cat.x + Math.cos(a) * 0.17 * shScale, shY, cat.z + Math.sin(a) * 0.14 * shScale]);
  }
  pushPoly(shPts, "rgba(10,8,6," + (0.34 * shScale).toFixed(3) + ")", null, 0, 0.015);

  function ell(c, rf, rr, ru, col, outline) {
    const p = proj(c); if (p.d < NEAR) return;
    const px = proj([c[0] + rr, c[1], c[2]]), py = proj([c[0], c[1] + ru, c[2]]);
    const rx = Math.max(0.8, Math.hypot(px.x - p.x, px.y - p.y));
    const ry = Math.max(0.8, Math.abs(py.y - p.y));
    parts.push({
      d: camSpace(c)[2],
      fn: () => {
        ctx.beginPath(); ctx.ellipse(p.x, p.y, rx, ry, 0, 0, Math.PI * 2);
        const g = ctx.createRadialGradient(p.x - rx * 0.32, p.y - ry * 0.38, rx * 0.1, p.x, p.y, Math.max(rx, ry) * 1.1);
        g.addColorStop(0, C(col, 1.10)); g.addColorStop(1, C(col, 0.82));
        ctx.fillStyle = g; ctx.fill();
        if (outline !== false) { ctx.strokeStyle = C([86, 48, 18], 0.95); ctx.lineWidth = Math.max(0.55, rx * 0.055); ctx.stroke(); }
      }
    });
  }
  function tri(pts, col) {
    const sp = screenPoly(pts); if (!sp) return;
    parts.push({
      d: depthOf(pts) - 0.001,
      fn: () => {
        ctx.beginPath(); sp.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
        ctx.fillStyle = C(col, 1); ctx.fill();
        ctx.strokeStyle = C([86, 48, 18], 0.95); ctx.lineWidth = 0.65; ctx.stroke();
      }
    });
  }
  function seg(a, b, wd, col, bias) {
    const ca = camSpace(a), cb = camSpace(b); if (ca[2] < NEAR || cb[2] < NEAR) return;
    const pa = projC(ca), pb = projC(cb);
    const wpx = Math.max(1.1, Math.abs(proj([a[0] + wd, a[1], a[2]]).x - pa.x));
    parts.push({
      d: (ca[2] + cb[2]) / 2 + (bias || 0.001),
      fn: () => {
        ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y);
        ctx.strokeStyle = C(col, 1); ctx.lineWidth = wpx; ctx.lineCap = "round"; ctx.stroke();
      }
    });
  }

  const bob = walking ? Math.abs(Math.sin(cat.ph * Math.PI)) * 0.010 : 0;
  const crouch = cat.st === "crouch" ? cat.crouch * 0.045 : 0;
  const wig = held ? Math.sin(tt * 14) : 0;
  // Realistic cat proportions: compact torso ~0.18m above ground when walking, leg height ~0.11m
  const bodyY = (sitting ? 0.115 : 0.145) + bob - crouch;
  const sqk = cat.sq ? Math.max(0, 1 - (now - cat.sq) / 220) : 0;
  const squash = 1 - 0.16 * Math.sin(Math.PI * (1 - sqk)) * sqk;

  // Tail (6 curved segments with stripes)
  let prev = W(-0.16, 0, (sitting ? 0.075 : 0.155) + bob);
  for (let i = 1; i <= 6; i++) {
    const u = i / 6;
    const sway = Math.sin(tt * 2.3 + i * 0.6) * (walking ? 0.045 : 0.032) + (held ? wig * 0.03 * u : 0);
    let f = -0.16 - 0.032 * i, up;
    if (sitting) { up = 0.055 + (i > 4 ? (i - 4) * 0.025 : 0); f = -0.12 - 0.042 * i; }
    else if (air || held) up = 0.16 + 0.032 * i;
    else up = 0.155 + 0.028 * i + bob;
    if (cat.st === "jump") up = 0.20 + 0.028 * i;
    const p = W(f, sway - (sitting ? 0.095 * u : 0), up);
    seg(prev, p, 0.025 * (1 - u * 0.36), i % 2 ? stripe : fur, 0.002);
    prev = p;
  }

  // Realistic-proportion articulated 4 legs (hip/shoulder -> knee/elbow -> paw)
  // Proportions: shoulder/hip at ~0.105m, realistic short-to-medium cat legs (~0.10m total height, NOT stilt-long)
  const hipY = bodyY - 0.042;
  const legDefs = [
    { f: 0.095, r: 0.056, phase: 0, front: true },
    { f: 0.095, r: -0.056, phase: Math.PI, front: true },
    { f: -0.095, r: 0.060, phase: Math.PI * 0.85, front: false },
    { f: -0.095, r: -0.060, phase: Math.PI * 1.85, front: false }
  ];
  for (let i = 0; i < legDefs.length; i++) {
    const lg = legDefs[i];
    if (sitting && !lg.front) {
      // Folded hind haunch + tucked rear paw
      ell(W(-0.085, lg.r * 1.18, 0.062), 0.068, 0.038, 0.056, furD);
      ell(W(-0.035, lg.r * 1.05, 0.018), 0.028, 0.024, 0.016, cream, false);
      continue;
    }
    let footF = lg.f, footY = 0.016, kneeF = lg.f + (lg.front ? -0.012 : 0.018), kneeY = hipY * 0.52;
    if (walking) {
      const ang = cat.ph * Math.PI * 2 + lg.phase;
      const sw = Math.sin(ang);
      const lift = Math.max(0, Math.cos(ang));
      footF += sw * 0.052;
      footY = 0.016 + lift * 0.034;
      kneeF = (lg.f + footF) * 0.5 + (lg.front ? -0.010 : 0.020) + lift * 0.012;
      kneeY = (hipY + footY) * 0.5 + lift * 0.014;
    } else if (sitting && lg.front) {
      footF = 0.088; footY = 0.016;
      kneeF = 0.082; kneeY = hipY * 0.54;
    } else if (held) {
      const kick = Math.sin(tt * 12 + i * 1.6);
      footF = lg.f + kick * 0.025;
      footY = 0.025 + Math.abs(kick) * 0.022;
      kneeF = (lg.f + footF) * 0.5;
      kneeY = (hipY + footY) * 0.5;
    } else if (air || cat.st === "jump") {
      footF = lg.f + (lg.front ? 0.055 : -0.055);
      footY = 0.035;
      kneeF = (lg.f + footF) * 0.5;
      kneeY = (hipY + footY) * 0.5 + 0.015;
    }
    const pTop = W(lg.f, lg.r, hipY + bob - crouch);
    const pMid = W(kneeF, lg.r, kneeY);
    const pBot = W(footF, lg.r, footY);
    seg(pTop, pMid, 0.026, furD, 0.001);
    seg(pMid, pBot, 0.022, fur, 0.0005);
    ell(pBot, 0.026, 0.024, 0.016, cream, false);
  }

  // Torso
  if (sitting) {
    ell(W(-0.025, 0, 0.125 * squash), 0.12, 0.10, 0.125 * squash, fur);
    ell(W(0.055, 0, 0.115), 0.055, 0.065, 0.085, cream, false);
  } else {
    ell(W(-0.015, 0, bodyY * squash + 0.012), 0.175, 0.088, 0.080 * squash, fur);
    ell(W(0.095, 0, bodyY - 0.01), 0.065, 0.068, 0.062, cream, false);
  }
  // Tabby back stripes
  for (let k = 0; k < 3; k++) {
    const f = -0.09 + k * 0.055;
    seg(W(f, 0.048, (sitting ? 0.21 : bodyY + 0.068)), W(f, -0.048, (sitting ? 0.21 : bodyY + 0.068)), 0.011, stripe, -0.001);
  }

  // Head + ears + eyes + nose
  const headF = sitting ? 0.065 : 0.175;
  const headU = (sitting ? 0.285 : bodyY + 0.095) + bob - crouch * 0.6;
  const hc = W(headF, 0, headU);
  ell(hc, 0.088, 0.094, 0.082, fur);

  const earTw = (cat.earTw && now - cat.earTw < 300) ? Math.sin((now - cat.earTw) / 300 * Math.PI) * 0.018 : 0;
  for (const sd of [-1, 1]) {
    const b1 = W(headF - 0.018, sd * 0.032, headU + 0.056);
    const b2 = W(headF - 0.018, sd * 0.088, headU + 0.042);
    const tip = W(headF - 0.032 - earTw, sd * 0.075, headU + 0.150 + (held ? wig * 0.005 : 0) - earTw);
    tri([b1, b2, tip], fur);
    tri([
      W(headF - 0.014, sd * 0.046, headU + 0.060),
      W(headF - 0.014, sd * 0.078, headU + 0.050),
      W(headF - 0.028, sd * 0.070, headU + 0.125)
    ], [236, 160, 150]);
  }
  const blinkNow = ((now + cat.blink) % cat.nextBlink) < 140;
  for (const sd of [-1, 1]) {
    const e = W(headF + 0.072, sd * 0.038, headU + 0.010);
    const p = proj(e); if (p.d < NEAR) continue;
    const r = Math.max(1.0, Math.abs(proj([e[0], e[1] + 0.019, e[2]]).y - p.y));
    parts.push({
      d: camSpace(e)[2] - 0.01,
      fn: () => {
        if (blinkNow || held) {
          ctx.strokeStyle = C([60, 36, 14], 1); ctx.lineWidth = Math.max(0.8, r * 0.24);
          ctx.beginPath(); ctx.arc(p.x, p.y, r * 0.78, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
          return;
        }
        ctx.beginPath(); ctx.ellipse(p.x, p.y, r * 0.62, r, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#f4d35e"; ctx.fill();
        ctx.strokeStyle = C([60, 36, 14], 1); ctx.lineWidth = 0.6; ctx.stroke();
        ctx.beginPath(); ctx.ellipse(p.x, p.y, r * 0.24, r * 0.78, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#1c140c"; ctx.fill();
        ctx.beginPath(); ctx.arc(p.x + r * 0.18, p.y - r * 0.34, r * 0.18, 0, Math.PI * 2);
        ctx.fillStyle = "#fff"; ctx.fill();
      }
    });
  }
  ell(W(headF + 0.078, 0, headU - 0.032), 0.028, 0.042, 0.025, cream, false);
  const nz = W(headF + 0.102, 0, headU - 0.018), np = proj(nz);
  const nr = Math.max(0.8, Math.abs(proj([nz[0], nz[1] + 0.011, nz[2]]).y - np.y));
  parts.push({
    d: camSpace(nz)[2] - 0.012,
    fn: () => {
      ctx.beginPath(); ctx.moveTo(np.x - nr, np.y - nr * 0.5); ctx.lineTo(np.x + nr, np.y - nr * 0.5); ctx.lineTo(np.x, np.y + nr * 0.6); ctx.closePath();
      ctx.fillStyle = "#d8707a"; ctx.fill();
    }
  });

  parts.sort((a, b) => b.d - a.d);
  drawQ.push({
    d: base,
    fn: () => {
      ctx.save();
      if (air && Math.abs(cat.spin) > 0.01) {
        const c = proj([cat.x, cat.y + 0.15, cat.z]);
        ctx.translate(c.x, c.y); ctx.rotate(cat.spin); ctx.translate(-c.x, -c.y);
      }
      if (held) {
        const c = proj([cat.x, cat.y + 0.32, cat.z]);
        ctx.translate(c.x, c.y); ctx.rotate(Math.sin(tt * 6) * 0.08); ctx.translate(-c.x, -c.y);
      }
      for (const p of parts) p.fn();
      ctx.restore();
    }
  });
}

// ---------- Centered Plated UI Button (STEP BACK) ----------
function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function drawCenteredButton(x, y, w, h, label, primary) {
  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,0.58)"; rr(x + 1.5, y + 2, w, h, 4); ctx.fill();
  ctx.fillStyle = primary ? "rgba(28,22,10,0.95)" : "rgba(16,18,24,0.92)"; rr(x, y, w, h, 4); ctx.fill();
  ctx.strokeStyle = primary ? "rgb(236,190,90)" : "rgba(200,190,170,0.72)"; ctx.lineWidth = 1.2; rr(x + 0.6, y + 0.6, w - 1.2, h - 1.2, 4); ctx.stroke();
  ctx.font = "8px 'Press Start 2P', monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  const m = ctx.measureText(label);
  const asc = m.actualBoundingBoxAscent || 6;
  const desc = m.actualBoundingBoxDescent || 1;
  ctx.fillStyle = primary ? "rgb(255,236,180)" : "rgb(232,226,214)";
  ctx.fillText(label, x + w / 2, y + h / 2 + (asc - desc) / 2);
  ctx.restore();
  return { x, y, w, h };
}
function drawWeatherButton(x, y, w, h, weather, isNight) {
  const pal = {
    clear: isNight ? { bg: "rgba(14,20,36,0.94)", border: "rgb(148,186,246)", text: "rgb(220,236,255)" }
                   : { bg: "rgba(28,22,10,0.95)", border: "rgb(242,198,92)",  text: "rgb(255,238,182)" },
    rain:  { bg: "rgba(12,22,36,0.94)", border: "rgb(112,184,244)", text: "rgb(208,236,255)" },
    snow:  { bg: "rgba(18,24,36,0.94)", border: "rgb(206,232,255)", text: "rgb(242,250,255)" },
    storm: { bg: "rgba(22,16,34,0.95)", border: "rgb(196,158,255)", text: "rgb(236,222,255)" },
    fog:   { bg: "rgba(20,24,28,0.94)", border: "rgb(186,204,214)", text: "rgb(230,238,244)" },
  }[weather] || { bg: "rgba(28,22,10,0.95)", border: "rgb(242,198,92)", text: "rgb(255,238,182)" };
  const label = "WEATHER: " + String(weather || "clear").toUpperCase();
  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,0.58)"; rr(x + 1.5, y + 2, w, h, 4); ctx.fill();
  ctx.fillStyle = pal.bg; rr(x, y, w, h, 4); ctx.fill();
  ctx.strokeStyle = pal.border; ctx.lineWidth = 1.25; rr(x + 0.6, y + 0.6, w - 1.2, h - 1.2, 4); ctx.stroke();
  ctx.font = "8px 'Press Start 2P', monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  const m = ctx.measureText(label);
  const asc = m.actualBoundingBoxAscent || 6;
  const desc = m.actualBoundingBoxDescent || 1;
  ctx.fillStyle = pal.text;
  ctx.fillText(label, x + w / 2, y + h / 2 + (asc - desc) / 2);
  ctx.restore();
  return { x, y, w, h };
}

// ---------- Camera Animation ----------
function startCam(to, target, onDone) {
  const from = { ...cam };
  const dYaw = wrapAngle(to.yaw - from.yaw);
  camAnim = { t: 0, T: 0.65, from, to: { ...to, yaw: from.yaw + dYaw }, onDone: onDone || null };
  view = target;
}
function moveToSpot(id, instant) {
  const s = getSpotById(id);
  if (!s) return false;
  if (!instant && (view !== "room" || camAnim)) return false;
  currentSpotId = s.id;
  roomLookDrag = null;
  winLongPress = null;
  const dest = spotCam(s);
  if (instant) {
    camAnim = null;
    view = "room";
    cam = { ...dest };
    roomLook.yaw = roomLook.targetYaw = wrapAngle(dest.yaw);
    roomLook.pitch = roomLook.targetPitch = clamp(dest.pitch, ROOM_PITCH_MIN, ROOM_PITCH_MAX);
    return true;
  }
  sndTink(0.38);
  startCam(dest, "room", () => {
    roomLook.yaw = roomLook.targetYaw = wrapAngle(dest.yaw);
    roomLook.pitch = roomLook.targetPitch = clamp(dest.pitch, ROOM_PITCH_MIN, ROOM_PITCH_MAX);
  });
  return true;
}
function setLookAngles(yaw, pitch) {
  const y = wrapAngle(Number(yaw) || 0);
  const p = clamp(Number(pitch) || 0, ROOM_PITCH_MIN, ROOM_PITCH_MAX);
  camAnim = null;
  roomLook.yaw = roomLook.targetYaw = y;
  roomLook.pitch = roomLook.targetPitch = p;
  cam.yaw = y;
  cam.pitch = p;
  return { yaw: y, pitch: p };
}
function camStep(dt) {
  if (!camAnim) {
    if (view === "windowClose") {
      const k = 1 - Math.exp(-dt * 10.5);
      const goalY = clamp(winCloseLook.tYaw, -0.72, 0.72);
      const goalP = clamp(winCloseLook.tPitch, -0.82, 0.74);
      winCloseLook.yaw = lerp(winCloseLook.yaw, goalY, k);
      winCloseLook.pitch = lerp(winCloseLook.pitch, goalP, k);
      cam.x = WIN_CLOSE_CAM.x + Math.min(0.08, Math.abs(winCloseLook.yaw) * 0.06 + Math.max(0, -winCloseLook.pitch) * 0.07);
      cam.y = clamp(WIN_CLOSE_CAM.y - winCloseLook.pitch * 0.10, WIN.y1 + 0.22, WIN.y2 - 0.18);
      cam.z = clamp(WIN_CLOSE_CAM.z - winCloseLook.yaw * 0.16, WIN.z1 + 0.26, WIN.z2 - 0.26);
      cam.yaw = WIN_CLOSE_CAM.yaw + winCloseLook.yaw;
      cam.pitch = WIN_CLOSE_CAM.pitch + winCloseLook.pitch;
    } else if (view === "room") {
      const s = currentSpot();
      const rate = (roomLookDrag && roomLookDrag.dragging) ? 16.0 : 10.0;
      const k = 1 - Math.exp(-dt * rate);
      roomLook.yaw = lerp(roomLook.yaw, roomLook.targetYaw, k);
      roomLook.pitch = lerp(roomLook.pitch, roomLook.targetPitch, k);
      cam.x = s.x;
      cam.y = s.y;
      cam.z = s.z;
      cam.yaw = roomLook.yaw;
      cam.pitch = roomLook.pitch;
    }
    return;
  }
  camAnim.t += dt;
  const u = Math.min(1, camAnim.t / camAnim.T), e = easeIO(u);
  for (const k of ["x", "y", "z", "yaw", "pitch"]) cam[k] = lerp(camAnim.from[k], camAnim.to[k], e);
  if (u >= 1) {
    cam.yaw = wrapAngle(cam.yaw);
    if (view === "room") {
      roomLook.yaw = roomLook.targetYaw = cam.yaw;
      roomLook.pitch = roomLook.targetPitch = clamp(cam.pitch, ROOM_PITCH_MIN, ROOM_PITCH_MAX);
    }
    const cb = camAnim.onDone;
    camAnim = null;
    if (cb) cb();
  }
}

// ---------- Main Render Entry (called by N8 in index.html) ----------
let stepBackRect = null;

// ==== Pass 14: dynamic DPR-aware host canvas backing store ====
// The host 2D canvas (#c) was fixed at 576x1024 (2x of 288x512 logical). On PC / tablets /
// high-DPI phones that backing store is upscaled by the browser -> blur. While the real
// apartment (L==="main"/"pc") is on screen, grow the backing store to the displayed device
// pixels (floor 540x960, ceiling 1080x1920, exact 9:16) and scale the 2D context by
// backing/288 so every logical coordinate, hotspot and overlay stays exactly aligned.
let aptHostActive = false, hostReallocs = 0;
let _hostLayoutDirty = true, _hostCachedDispH = 0, _hostLastWant = null, _hostLastScale = -1;
try {
  const _markHostDirty = () => { _hostLayoutDirty = true; };
  window.addEventListener("resize", _markHostDirty, { passive: true });
  window.addEventListener("orientationchange", _markHostDirty, { passive: true });
} catch (_) {}
function hostTargetHeight() {
  const cv = document.getElementById("c");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (_hostLayoutDirty || !(_hostCachedDispH > 0)) {
    let dispH = 0;
    try { const r = cv.getBoundingClientRect(); dispH = r.height; } catch (_) {}
    if (!(dispH > 0)) dispH = Math.min(window.innerHeight || 854, (window.innerWidth || 480) * LH / LW);
    _hostCachedDispH = dispH;
    _hostLayoutDirty = false;
  }
  let h = Math.max(960, Math.min(1920, _hostCachedDispH * dpr));
  const gs = window.REAL_APT_GL && window.REAL_APT_GL.size ? window.REAL_APT_GL.size().scale : 1;
  h = Math.max(960, h * (gs || 1));
  // multiples of 16 -> integer width (9:16) and identical to the GL buffer size
  h = Math.max(960, Math.min(1920, Math.round(h / 16) * 16));
  return h;
}
const PC_SUB_SCREENS = new Set([
  // Desktop apps opened from DTB OS (L values in bd441ca)
  "pcsets", "pcnet", "pcbank", "pctrader", "pcstores", "pcother", "pcdata",
  "paycheck", "pcbills",
  // Stores children and their nested 2D screens
  "furn", "pet", "cardshop", "homes", "rowsite", "casino",
  "pack", "packOpen", "packSec", "albums", "albumView",
  "slot", "plinko", "roulette", "row",
  // Other / legacy computer screens
  "howto", "profile", "domicile", "ciView", "hvView"
]);
let _hostLastWantGL = null;
let _pickerBackdropKey = "";
let _staticCloseUpKey = "";
let _windowStaticKey = "";
// Category 2 (C2-2): scalar snapshots of the settled close-up / window cache inputs, compared field by
// field so unchanged frames allocate no key array or joined string. Camera values are compared after the
// same 4-decimal rounding the old toFixed(4) key used (Math.round(v * 1e4)).
const _cuSnap = { valid: false, view: "", w: 0, h: 0, lm: 0, dm: 0, dk: 0, pw: 0, wx: "", cx: 0, cy: 0, cz: 0, cyaw: 0, cpitch: 0, kind: "", a: null, b: null, c: null };
const _winSnap = { valid: false, view: "", w: 0, h: 0, lm: 0, dm: 0, dk: 0, pw: 0, wx: "", cx: 0, cy: 0, cz: 0, cyaw: 0, cpitch: 0, lyaw: 0, lpitch: 0, drag: 0 };
const _q4 = (v) => Math.round(v * 1e4);
function _snapBaseMatches(s, cvHost, ti, powerOnFlag) {
  return s.view === view &&
    s.w === (cvHost ? cvHost.width : 0) && s.h === (cvHost ? cvHost.height : 0) &&
    s.lm === Math.round(lightMix * 100) && s.dm === Math.round(ti.dayMix * 100) && s.dk === Math.round((ti.duskMix || 0) * 100) &&
    s.pw === (powerOnFlag !== false ? 1 : 0) && s.wx === (ti.weather || "") &&
    s.cx === _q4(cam.x) && s.cy === _q4(cam.y) && s.cz === _q4(cam.z) && s.cyaw === _q4(cam.yaw) && s.cpitch === _q4(cam.pitch);
}
function _snapBaseStore(s, cvHost, ti, powerOnFlag) {
  s.view = view;
  s.w = cvHost ? cvHost.width : 0; s.h = cvHost ? cvHost.height : 0;
  s.lm = Math.round(lightMix * 100); s.dm = Math.round(ti.dayMix * 100); s.dk = Math.round((ti.duskMix || 0) * 100);
  s.pw = powerOnFlag !== false ? 1 : 0; s.wx = ti.weather || "";
  s.cx = _q4(cam.x); s.cy = _q4(cam.y); s.cz = _q4(cam.z); s.cyaw = _q4(cam.yaw); s.cpitch = _q4(cam.pitch);
}
let _lastWindowGlRenderMs = -1e9;
// Category 2 (C2-4): cached 2D overlay gradients (bulb halo, sunbeam dust motes, dark-room vignette).
// Each gradient is created once at the origin (halo, motes) or at the fixed canvas centre (vignette) and
// reused while the context and the colour-stop inputs are unchanged. The halo is cached at its exact centre
// (rebuilt only when the bulb moves), and the moving mote centres are applied with ctx.translate, so the
// gradient is evaluated in exactly the same coordinates as before.
const _haloGradC = { ctx: null, lm: NaN, x: NaN, y: NaN, g: null };
const _moteGradC = new Array(18).fill(null);
const _vigGradC = { ctx: null, lm: NaN, lw: 0, lh: 0, g: null };
// Bloom fix (v128 WIP): restore true additive Edison bulb halo + daytime dust motes on the layered path.
// Perf Pass 1 made #c a transparent overlay above #glc, so "lighter" draws on #c became source-over once
// the browser composited the overlay. The same draws now go to #bloomc, a layer between #glc and #c that is
// composited with mix-blend-mode: plus-lighter (exact additive, same 2D rasterization, no readback).
let _bloomCv = null, _bloomCtx = null, _bloomOk = null, _bloomShown = false;
function _bloomSupported() {
  if (_bloomOk === null) {
    try { _bloomOk = !!(window.CSS && CSS.supports && CSS.supports("mix-blend-mode", "plus-lighter")); } catch (_) { _bloomOk = false; }
  }
  return _bloomOk;
}
function _bloomLayer(hostCtx, active) {
  if (!_bloomSupported()) return null;
  const hc = hostCtx && hostCtx.canvas;
  if (!hc) return null;
  if (!_bloomCv) {
    if (!active) return null;
    const wrap = hc.parentElement;
    if (!wrap) return null;
    const cv = document.createElement("canvas");
    cv.id = "bloomc";
    cv.style.cssText = "position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;image-rendering:auto;z-index:0;display:none;mix-blend-mode:plus-lighter;";
    wrap.insertBefore(cv, hc);
    _bloomCv = cv;
    _bloomCtx = cv.getContext("2d");
    if (!_bloomCtx) { _bloomOk = false; return null; }
  }
  if (!active) {
    if (_bloomShown) { _bloomShown = false; _bloomCv.style.display = "none"; }
    return null;
  }
  if (_bloomCv.width !== hc.width || _bloomCv.height !== hc.height) { _bloomCv.width = hc.width; _bloomCv.height = hc.height; }
  const m = hostCtx.getTransform();
  _bloomCtx.setTransform(m.a, m.b, m.c, m.d, m.e, m.f);
  _bloomCtx.clearRect(-4, -4, LW + 8, LH + 8);
  if (!_bloomShown) { _bloomShown = true; _bloomCv.style.display = "block"; }
  return _bloomCtx;
}
function _cachedHaloGrad(c, lm, x, y) {
  if (_haloGradC.g && _haloGradC.ctx === c && _haloGradC.lm === lm && _haloGradC.x === x && _haloGradC.y === y) return _haloGradC.g;
  const g = c.createRadialGradient(x, y, 1, x, y, 68);
  g.addColorStop(0, "rgba(255,232,170," + (0.58 * lm).toFixed(3) + ")");
  g.addColorStop(0.24, "rgba(255,192,98," + (0.26 * lm).toFixed(3) + ")");
  g.addColorStop(0.60, "rgba(255,150,58," + (0.08 * lm).toFixed(3) + ")");
  g.addColorStop(1, "rgba(255,130,40,0)");
  _haloGradC.ctx = c; _haloGradC.lm = lm; _haloGradC.x = x; _haloGradC.y = y; _haloGradC.g = g;
  return g;
}
function _cachedMoteGrad(c, i, rad, aStr) {
  const e = _moteGradC[i];
  if (e && e.ctx === c && e.rad === rad && e.a === aStr) return e.g;
  const g = c.createRadialGradient(0, 0, 0, 0, 0, rad);
  g.addColorStop(0, "rgba(255,244,210," + aStr + ")");
  g.addColorStop(1, "rgba(255,232,175,0)");
  _moteGradC[i] = { ctx: c, rad, a: aStr, g };
  return g;
}
function _cachedVignetteGrad(c, lm) {
  if (_vigGradC.g && _vigGradC.ctx === c && _vigGradC.lm === lm && _vigGradC.lw === LW && _vigGradC.lh === LH) return _vigGradC.g;
  const g = c.createRadialGradient(LW / 2, LH / 2, LH * 0.24, LW / 2, LH / 2, LH * 0.72);
  g.addColorStop(0, "rgba(0,0,18,0)");
  g.addColorStop(1, "rgba(0,0,18," + (0.36 * (1 - lm)).toFixed(3) + ")");
  _vigGradC.ctx = c; _vigGradC.lm = lm; _vigGradC.lw = LW; _vigGradC.lh = LH; _vigGradC.g = g;
  return g;
}
const aptPerfStats = {
  glBlitSkipCount: 0,
  calCacheHits: 0,
  calCacheMisses: 0,
  pickerGlowCacheHits: 0,
  pickerGlowCacheMisses: 0,
  pickerBackdropCacheHits: 0,
  staticCloseUpSkipCount: 0,
  windowThrottleSkipCount: 0,
  windowLiveRenderCount: 0
};
function syncBackingStore(screen, tentFlag, altRoomFlag) {
  const cv = document.getElementById("c");
  if (!cv) return;
  const wantTentGL = screen === "main" && !!tentFlag && !altRoomFlag && !!window.REAL_TENT;
  // v131 WIP cp4: keep the 3D room (album held at its closest pose) visible behind the opened room album for the matched crossfade
  const albumRoomBackdrop = (screen === "albums" || screen === "albumView") && !!window.__ydtbAlbumRoomMatch && view === "albumZoom";
  const wantGL = (((screen === "main" || screen === "pc" || screen === "window") || albumRoomBackdrop) && !tentFlag && !altRoomFlag) || wantTentGL;
  // Perf Pass 1 (Fix 5): keep #c hi-DPI backing store locked across Computer <-> Card Sets/Net/Bony Cards/etc.
  // so 2D computer app transitions incur ZERO canvas backing-store reallocations (fixes 15 FPS spike).
  const want = ((wantGL || PC_SUB_SCREENS.has(screen)) && !tentFlag && !altRoomFlag) || wantTentGL;
  if (wantGL !== _hostLastWantGL) {
    _hostLastWantGL = wantGL;
    if (window.REAL_APT_GL && window.REAL_APT_GL.setVisible) window.REAL_APT_GL.setVisible(wantGL);
    if (!wantGL) {
      _pickerBackdropKey = ""; _staticCloseUpKey = ""; _windowStaticKey = "";
      cancelRoomPanDrag();
      try { roomPanPtrs.clear(); } catch (_) {}
      try { inspectPtrs.clear(); } catch (_) {}
    }
    if (wantGL) { if (cv.style.imageRendering !== "auto") cv.style.imageRendering = "auto"; }
    else if (cv.style.imageRendering === "auto") cv.style.imageRendering = "";
  }
  if (!wantGL) {
    const glEl = document.getElementById("glc");
    if (glEl) {
      if (glEl.style.display !== "none") glEl.style.display = "none";
      if (glEl.style.pointerEvents !== "none") glEl.style.pointerEvents = "none";
    }
    if (_bloomCv) {
      _bloomShown = false;
      if (_bloomCv.style.display !== "none") _bloomCv.style.display = "none";
      if (_bloomCv.style.pointerEvents !== "none") _bloomCv.style.pointerEvents = "none";
    }
  }
  const curScale = (window.REAL_APT_GL && window.REAL_APT_GL.size) ? (window.REAL_APT_GL.size().scale || 1) : 1;
  if (!_hostLayoutDirty && want === _hostLastWant && curScale === _hostLastScale) return;
  _hostLastWant = want; _hostLastScale = curScale;
  aptHostActive = want;
  if (want) {
    const h = hostTargetHeight(), w = Math.round(h * LW / LH);
    if (cv.width !== w || cv.height !== h) {
      cv.width = w; cv.height = h; hostReallocs++;
      window.REAL_APT_GL && window.REAL_APT_GL.markDirty && window.REAL_APT_GL.markDirty();
    }
    window.__aptBackLock = { w: cv.width, h: cv.height };
  } else {
    if (window.__aptBackLock) {
      window.__aptBackLock = null;
      if (cv.width !== LW * 2 || cv.height !== LH * 2) { cv.width = LW * 2; cv.height = LH * 2; hostReallocs++; }
    }
  }
}
function hostInfo() {
  const cv = document.getElementById("c");
  const g = window.REAL_APT_GL && window.REAL_APT_GL.size ? window.REAL_APT_GL.size() : null;
  const r = cv.getBoundingClientRect();
  return { host: cv.width + "x" + cv.height, gl: g ? g.w + "x" + g.h : null, resScale: g ? g.scale : null,
    avgMs: g ? g.avgMs : null, perfSteps: g ? g.steps : null, css: Math.round(r.width) + "x" + Math.round(r.height),
    dpr: window.devicePixelRatio, active: aptHostActive, reallocs: hostReallocs };
}

function draw(g, frameTick, isNightFlag, litFlag, doorOpenFlag, powerOnFlag) {
  ctx = g;
  const now = performance.now();
  finishAlbumAnimIfDue(now);
  recoverAlbumZoomIfRoomScreen();
  const dt = lastT ? Math.min(0.14, Math.max(0, (now - lastT) / 1000)) : 0.016;
  updatePaintingMiniGame(dt);
  lastT = now;

  // Camera & projection
  camStep(dt);
  if (solarAnim) {
    solarAnim.t += dt;
    const su = Math.min(1, solarAnim.t / solarAnim.T);
    const se = su * su * (3 - 2 * su);
    solarHour = solarArcState(lerp(solarAnim.s0, solarAnim.s1, se), solarAnim.toDay).hour % 24;
    if (su >= 1) { solarHour = solarAnim.toH % 24; solarAnim = null; }
  }
  updateProj();
  computeScaleRange();

  // Light transition & pull-cord spring physics
  const targetL = litFlag ? 1 : 0;
  if (!lightInit) { lightInit = true; lightMix = targetL; }
  lightMix += (targetL - lightMix) * Math.min(1, dt * 6);
  cordJig += cordV * dt;
  cordV += (-cordJig * 64 - cordV * 4.6) * dt;

  // PLAY door swing animation
  const targetDoor = doorOpenFlag ? 1 : 0;
  if (targetDoor > doorProg) {
    doorProg = Math.min(1, doorProg + dt / (DOOR_MS / 1000));
    doorMoving = doorProg < 1;
  } else if (targetDoor < doorProg) {
    doorProg = Math.max(0, doorProg - dt / (DOOR_MS / 1000));
    doorMoving = doorProg > 0;
  } else {
    doorMoving = false;
  }

  // Cat AI / physics step
  if (cat.st === "held") {
    // Follows pointer via onPointerMove
    if (grab && grab.inspect) placeHeldInspect(dt);
  } else if (cat.st === "air") {
    airStep(dt, now);
  } else {
    aiStep(dt, now);
  }
  if (now > cat.nextIdleMeow) {
    if (cat.nextIdleMeow && (cat.st === "sit" || cat.st === "idle") && !grab) sndIdle();
    cat.nextIdleMeow = now + 22000 + Math.random() * 24000;
  }

  const ti = getTimeInfo(isNightFlag);

  ctx.save();
  ctx.fillStyle = "#0b0908";
  ctx.fillRect(-4, -4, LW + 8, LH + 8);

  ensureCalendarTexture();
  if (winLongPress && !winLongPress.fired && (now - winLongPress.t0) >= WIN_LONG_PRESS_MS) {
    winLongPress.fired = true;
    const lpId = winLongPress.id, lpX = winLongPress.lastX, lpY = winLongPress.lastY;
    if (zoomWindowClose()) {
      winLookDrag = { id: lpId, lastX: lpX, lastY: lpY };
    }
  }
  const showBulb = !((view === "window" || view === "windowClose" || view === "calendar" || view === "corkboard") && !camAnim);
  const stormMix = ti.weather === "storm" ? 1.0 : 0.0;
  const rainMix = (ti.weather === "rain" || ti.weather === "storm") ? 1.0 : 0.0;
  const snowMix = ti.weather === "snow" ? 1.0 : 0.0;
  const fogMix = ti.weather === "fog" ? 1.0 : 0.0;
  const overMix = fogMix;
  const stormy = rainMix > 0.5 || snowMix > 0.5 || stormMix > 0.5 || fogMix > 0.5;
  // v130cp23: Smooth soaking (22s storm / 34s rain) & slow drying (52s) + periodic double-flicker storm lightning
  if (window.__ydtbWetness == null) {
    window.__ydtbWetness = stormMix > 0.5 ? 0.88 : (rainMix > 0.5 ? 0.68 : 0.0);
    window.__ydtbNextStrike = now + 1800;
    window.__ydtbStrikeStart = -1e9;
    window.__ydtbStrikeSeed = 0.14;
    window.__ydtbStrikePattern = 1;
    window.__ydtbStrikeDur = 0.28;
    window.__ydtbStrikePulses = 3;
    window.__ydtbFollowNext = false;
  }
  if (testOverride && typeof testOverride.wetness === "number") {
    window.__ydtbWetness = clamp(testOverride.wetness, 0, 1);
  } else if (stormMix > 0.5) {
    window.__ydtbWetness = Math.min(1.0, window.__ydtbWetness + dt / 22.0);
  } else if (rainMix > 0.5) {
    window.__ydtbWetness = Math.min(1.0, window.__ydtbWetness + dt / 34.0);
  } else {
    window.__ydtbWetness = Math.max(0.0, window.__ydtbWetness - dt / 52.0);
  }
  const weatherWetness = window.__ydtbWetness;
  let lightningIntensity = 0.0;
  if (testOverride && typeof testOverride.lightning === "number") {
    lightningIntensity = clamp(testOverride.lightning, 0, 1);
  } else if (stormMix > 0.1) {
    if (now >= window.__ydtbNextStrike) {
      // v130cp27: organic multi-pattern storm lightning (quick crack / rolling sheet / rare long super-strike)
      const follow = !!window.__ydtbFollowNext;
      window.__ydtbFollowNext = false;
      window.__ydtbStrikeStart = now;
      const roll = Math.random();
      let pat = 1, dur = 0.28;
      if (roll < 0.45) {
        pat = 1; dur = 0.20 + Math.random() * 0.14;          // Quick Crisp Crack 0.20-0.34s
      } else if (roll < 0.80) {
        pat = 2; dur = 0.70 + Math.random() * 0.65;          // Rolling Multi-Pulse Sheet 0.70-1.35s
      } else {
        pat = 3; dur = 1.45 + Math.random() * 0.70;          // Rare Long Super-Strike 1.45-2.15s
      }
      window.__ydtbStrikePattern = pat;
      window.__ydtbStrikeDur = dur;
      window.__ydtbStrikePulses = (pat === 2) ? (Math.random() < 0.5 ? 3 : 4) : (pat === 3 ? (Math.random() < 0.45 ? 2 : 3) : 2);
      const prevSeed = (typeof window.__ydtbStrikeSeed === "number") ? window.__ydtbStrikeSeed : 0.14;
      if (follow) {
        // Follow-up strike: slightly different azimuth from the strike it answers
        const dir = Math.random() < 0.5 ? -1 : 1;
        window.__ydtbStrikeSeed = clamp(prevSeed + dir * (0.09 + Math.random() * 0.15), -0.46, 0.46);
      } else {
        window.__ydtbStrikeSeed = (Math.random() - 0.5) * 0.92; // fresh visible skyline azimuth
      }
      // Quiet gap measured from the END of this strike so long strikes never eat the calm
      let gap;
      if (follow) {
        gap = 5.5 + Math.random() * 6.0;                     // longer calm stretch after a follow-up (5.5-11.5s)
      } else if (Math.random() < 0.18) {
        gap = 0.6 + Math.random() * 0.8;                     // occasional quick follow-up (0.6-1.4s)
        window.__ydtbFollowNext = true;
      } else {
        gap = 2.2 + Math.random() * 9.3;                     // varied quiet interval 2.2-11.5s
      }
      window.__ydtbNextStrike = now + (dur + gap) * 1000;
    }
    const ageS = (now - window.__ydtbStrikeStart) * 0.001;
    const strikeDur = window.__ydtbStrikeDur || 0.28;
    if (ageS >= 0 && ageS < strikeDur) {
      const g = (c, w) => Math.exp(-Math.pow((ageS - c) / w, 2.0));
      const pat = window.__ydtbStrikePattern || 1;
      const nPulse = window.__ydtbStrikePulses || 3;
      let env = 0;
      if (pat === 1) {
        // Sharp initial spike + quick secondary pop, crisp decay
        const spike = g(0.026, 0.030);
        const pop = 0.74 * g(strikeDur * 0.52, 0.034);
        const tail = 0.16 * Math.exp(-Math.max(0, ageS - strikeDur * 0.55) * 14.0) * (ageS > strikeDur * 0.48 ? 1 : 0);
        env = Math.max(spike, pop) + tail;
      } else if (pat === 2) {
        // 3-4 uneven undulating mid-to-bright pulses (cloud-to-cloud sheet flicker)
        const fr3 = [0.07, 0.36, 0.70];
        const am3 = [0.70, 0.96, 0.60];
        const fr4 = [0.05, 0.27, 0.50, 0.78];
        const am4 = [0.64, 0.90, 0.56, 0.80];
        const fr = nPulse === 4 ? fr4 : fr3;
        const am = nPulse === 4 ? am4 : am3;
        let pulses = 0;
        for (let i = 0; i < fr.length; i++) {
          const w = strikeDur * (0.055 + 0.018 * (i % 2));
          pulses = Math.max(pulses, am[i] * g(strikeDur * fr[i], w));
        }
        // Low rolling bed so the sheet undulates instead of dropping fully dark between pulses
        const u = ageS / strikeDur;
        const bed = 0.20 * (0.55 + 0.45 * Math.sin(u * Math.PI * (nPulse + 0.5))) * Math.sin(Math.min(1, u) * Math.PI);
        env = pulses + Math.max(0, bed);
      } else {
        // Blazing primary bolt, 2-3 rapid restrike stutters, lingering cloud-glow fade-out tail
        const primary = g(0.050, 0.048);
        const rTimes = nPulse === 2 ? [0.20, 0.36] : [0.18, 0.32, 0.47];
        const rAmps = nPulse === 2 ? [0.85, 0.65] : [0.85, 0.65, 0.45];
        let restrikes = 0;
        for (let i = 0; i < rTimes.length; i++) {
          restrikes = Math.max(restrikes, rAmps[i] * g(rTimes[i], 0.040 + i * 0.006));
        }
        const tailStart = 0.44; // overlap the last restrike so the glow never drops dark first
        let tail = 0;
        if (ageS > tailStart) {
          const k = (ageS - tailStart) / Math.max(0.2, strikeDur - tailStart);
          tail = 0.34 * Math.pow(Math.max(0, 1 - k), 1.35);
        }
        env = Math.max(primary, restrikes, tail);
      }
      lightningIntensity = clamp(env, 0, 1) * stormMix;
    }
  }
  const lightningSeed = (testOverride && typeof testOverride.lightningSeed === "number") ? testOverride.lightningSeed : ((typeof window.__ydtbStrikeSeed === "number") ? window.__ydtbStrikeSeed : 0.14);
  window.__ydtbWeatherState = { weather: ti.weather, rainMix, stormMix, snowMix, fogMix, wetness: weatherWetness, lightning: lightningIntensity, lightningSeed };
  let glCanvas = null;
  const glLayered = !!(window.REAL_APT_GL && window.REAL_APT_GL.isLayered && window.REAL_APT_GL.isLayered());
  // Perf Pass 1 (Fix 4) + Pass 1b: while a settled Calendar / Corkboard close-up is static (incl. the Hand
  // Polaroid Picker modal on the corkboard), freeze the 3D backdrop on the layered WebGL canvas instead of
  // re-shading the full-screen plaster/brick wall every frame. Window views (animated weather) and the room
  // (cat / bulb / dust) are never frozen. Any change to view, size, lighting, time-of-day, power, weather,
  // camera, corkboard state / note zoom / picker, or calendar month invalidates the key and re-renders once.
  const cvHostForKey = ctx && ctx.canvas;
  // Perf Pass 1c: the settled PC close-up (view "pcZoom") joins the static freeze; the 2D OS glass
  // (drawPcOsOnGlass) keeps drawing every frame on the overlay canvas.
  const staticCloseUpWebGL = !albumAnim && ( !!(
    glLayered &&
    (view === "calendar" || view === "corkboard" || view === "pcZoom") && !camAnim &&
    !solarAnim && !doorMoving && !doorOpenFlag && doorProg <= 0.001 &&
    Math.abs(lightMix - (litFlag ? 1 : 0)) < 0.004
  ));
  let staticCloseUpKey = false;
  let cuA = null, cuB = null, cuC = null;
  if (staticCloseUpWebGL) {
    staticCloseUpKey = true;
    if (view === "corkboard") { cuA = getCorkboardLiveState().sig + (corkHandHover ? "|hov" : ""); cuB = corkNoteZoom ? corkNoteZoom.id + (corkLiftHiddenId() ? "" : "|back") : ""; cuC = corkHandPicker ? 1 : 0; }
    else if (view === "calendar") { cuA = calVer; cuB = calMonth; cuC = calYear; }
    else { cuA = pcDesktopOn ? 1 : 0; }
  }
  const staticCloseUpSame = !!(staticCloseUpKey && _cuSnap.valid && _snapBaseMatches(_cuSnap, cvHostForKey, ti, powerOnFlag) &&
    _cuSnap.kind === view && _cuSnap.a === cuA && _cuSnap.b === cuB && _cuSnap.c === cuC);
  // Perf Pass 1c: settled Window views ("window" tap zoom and "windowClose" drag-look) keep slow cloud drift by
  // re-rendering the 3D backdrop at ~15 Hz (every 67 ms) instead of every frame. Any change to the key (camera
  // pose while dragging to look, lighting, time-of-day, power, weather, size) renders live immediately.
  const windowThrottleView = !!(
    glLayered &&
    (view === "window" || view === "windowClose") && !camAnim &&
    !solarAnim && !doorMoving && !doorOpenFlag && doorProg <= 0.001 &&
    Math.abs(lightMix - (litFlag ? 1 : 0)) < 0.004
  );
  const windowStaticKey = windowThrottleView;
  const windowStaticSame = !!(windowThrottleView && _winSnap.valid && _snapBaseMatches(_winSnap, cvHostForKey, ti, powerOnFlag) &&
    _winSnap.lyaw === _q4(winCloseLook.yaw) && _winSnap.lpitch === _q4(winCloseLook.pitch) && _winSnap.drag === (winLookDrag ? 1 : 0));
  if (!windowThrottleView) { _windowStaticKey = ""; _winSnap.valid = false; }
  if (window.REAL_APT_GL) {
    if (staticCloseUpWebGL && staticCloseUpSame && _staticCloseUpKey && window.REAL_APT_GL.getCanvas && window.REAL_APT_GL.getCanvas()) {
      glCanvas = window.REAL_APT_GL.getCanvas();
      aptPerfStats.staticCloseUpSkipCount++;
      if (view === "corkboard" && corkHandPicker) aptPerfStats.pickerBackdropCacheHits++;
    } else {
      // v130 Cherry-Pick #2: window 60 FPS uncap — the settled-window frame-skip throttle
      // (windowThrottleView, ~15-30 Hz backdrop reuse) is removed so the window view renders every frame.
      glCanvas = window.REAL_APT_GL.render({
        cam,
        now,
        lightMix,
        dayMix: ti.dayMix,
        duskMix: ti.duskMix,
        powerOn: powerOnFlag !== false,
        doorProg,
        rainMix,
        snowMix,
        overMix,
        stormMix,
        fogMix,
        weather: ti.weather,
        wetness: weatherWetness,
        lightning: lightningIntensity,
        lightningSeed,
        cordJig,
        showBulb,
        cat,
        packCount: heldPackCount(),
        albumPose: computeAlbumPose(now),
        paintState: getPaintingRenderState(),
        sunDir: ti.sunDir,
        view
      });
      // Re-check layered after first init() inside render()
      const nowLayered = !!(window.REAL_APT_GL.isLayered && window.REAL_APT_GL.isLayered());
      if (nowLayered && staticCloseUpWebGL && glCanvas) {
        _staticCloseUpKey = "1";
        _snapBaseStore(_cuSnap, cvHostForKey, ti, powerOnFlag);
        _cuSnap.kind = view; _cuSnap.a = cuA; _cuSnap.b = cuB; _cuSnap.c = cuC;
        _cuSnap.valid = true;
      } else {
        _staticCloseUpKey = "";
        _cuSnap.valid = false;
      }
      _pickerBackdropKey = _staticCloseUpKey;
      if (nowLayered && windowThrottleView && glCanvas) {
        _windowStaticKey = "1";
        _snapBaseStore(_winSnap, cvHostForKey, ti, powerOnFlag);
        _winSnap.lyaw = _q4(winCloseLook.yaw); _winSnap.lpitch = _q4(winCloseLook.pitch); _winSnap.drag = winLookDrag ? 1 : 0;
        _winSnap.valid = true;
        _lastWindowGlRenderMs = now;
        aptPerfStats.windowLiveRenderCount++;
      } else {
        _windowStaticKey = "";
        _winSnap.valid = false;
      }
    }
  }

  if (glCanvas) {
    const useLayered = !!(window.REAL_APT_GL && window.REAL_APT_GL.isLayered && window.REAL_APT_GL.isLayered()) && !doorOpenFlag && doorProg <= 0.001;
    let bloomFx = null;
    if (useLayered) {
      // Perf Pass 1 (Fix 2): zero-blit DOM-layered WebGL canvas behind transparent 2D overlay canvas
      window.REAL_APT_GL.setVisible(true);
      ctx.clearRect(0, 0, LW, LH);
      aptPerfStats.glBlitSkipCount++;
      // Bloom fix: additive halo/motes layer (plus-lighter) between #glc and #c
      bloomFx = _bloomLayer(ctx, true);
    } else {
      _bloomLayer(ctx, false);
      // Fallback or PLAY door swing (so Ae.irisSnap captures the full 3D room snapshot)
      const cvHost = ctx.canvas;
      const sameSz = cvHost && glCanvas.width === cvHost.width && glCanvas.height === cvHost.height;
      const smPrev = ctx.imageSmoothingEnabled, sqPrev = ctx.imageSmoothingQuality;
      if (sameSz) {
        ctx.imageSmoothingEnabled = false;
      } else {
        ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "medium";
      }
      ctx.drawImage(glCanvas, 0, 0, LW, LH);
      ctx.imageSmoothingEnabled = smPrev; ctx.imageSmoothingQuality = sqPrev;
    }

    const fx = bloomFx || ctx;
    // Photoreal Edison bulb warm bloom halo
    if (showBulb && lightMix > 0.04) {
      const pBulb = proj([BULB.x, BULB.y - 0.01, BULB.z]);
      if (pBulb.d > NEAR) {
        fx.save();
        fx.globalCompositeOperation = "lighter";
        const g1 = _cachedHaloGrad(ctx, lightMix, pBulb.x, pBulb.y);
        fx.fillStyle = g1;
        fx.beginPath(); fx.arc(pBulb.x, pBulb.y, 68, 0, Math.PI * 2); fx.fill();
        fx.restore();
      }
    }

    // Delicate soft bokeh dust motes strictly inside the diagonal window sunbeam shaft
    if (ti.dayMix > 0.25 && !stormy && view === "room") {
      fx.save();
      fx.globalCompositeOperation = "lighter";
      const tSec = now * 0.001;
      for (let i = 0; i < 18; i++) {
        const s1 = hash2(i, 11.3), s2 = hash2(i, 29.7), s3 = hash2(i, 47.1);
        // Parameterize strictly along the sunbeam ray entering the right window (x=XW -> floor)
        const rayT = 0.18 + ((s1 + tSec * 0.012) % 1.0) * 2.15;
        const winY = lerp(WIN.y1 + 0.16, WIN.y2 - 0.12, s2);
        const winZ = lerp(WIN.z1 + 0.14, WIN.z2 - 0.14, s3);
        const mx = XW - 0.80 * rayT + Math.sin(tSec * 0.5 + i * 1.7) * 0.03;
        const my = winY - 0.58 * rayT + Math.cos(tSec * 0.4 + i * 1.3) * 0.025;
        const mz = winZ + 0.14 * rayT;
        if (my < 0.12 || mx < -1.4) continue;
        const pm = proj([mx, my, mz]);
        if (pm.d > NEAR && pm.x > 0 && pm.x < LW && pm.y > 0 && pm.y < LH) {
          const tw = 0.40 + 0.60 * Math.sin(tSec * 1.8 + i * 2.1);
          const rad = 1.6 + s3 * 1.5;
          const alpha = 0.24 * tw * ti.dayMix;
          const mg = _cachedMoteGrad(ctx, i, rad, alpha.toFixed(3));
          fx.save();
          fx.translate(pm.x, pm.y);
          fx.fillStyle = mg;
          fx.beginPath(); fx.arc(0, 0, rad, 0, Math.PI * 2); fx.fill();
          fx.restore();
        }
      }
      fx.restore();
    }
  } else {
    _bloomLayer(ctx, false);
    drawQ.length = 0;
    buildRoom(now, lightMix, ti, powerOnFlag !== false);
    drawCat(now, lightMix, ti);
    shellQ.sort((a, b) => b.d - a.d);
    for (let i = 0; i < shellQ.length; i++) shellQ[i].fn();
    drawQ.sort((a, b) => b.d - a.d);
    for (let i = 0; i < drawQ.length; i++) drawQ[i].fn();
  }

  // Subtle dark-room vignette when bulb is off
  if (lightMix < 0.96 && view === "room") {
    const vg = _cachedVignetteGrad(ctx, lightMix);
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, LW, LH);
  }

  // Pass 8: warm sliding-down petting glide trail + floating hearts/sparkles when petting cat at window
  drawPetEffects(dt);

  // Pass 4: live DTB OS desktop on the 3D CRT glass (fades in over the last 20% of the PC zoom)
  drawPcOsOnGlass(pcUiAlpha());

  // v130cp23: Rain beads & rivulets are now rendered in true depth-tested WebGL2 (MAT 18 glass pane) so they NEVER bleed across wooden sashes or interior sill; keep 2D edge frost for snow only
  if (glCanvas && snowMix > 0.5) drawWindowWeather(now, ti, 0, snowMix);

  // Pass 22: keep 3D wall corkboard synced + crisp native-DPI interactive composite while zoomed
  ensureCorkboardTexture(false);
  if (glCanvas) drawSharpCorkboard(ti, lightMix);

  // Pass 10: crisp native-DPI calendar composite while zoomed into the calendar
  if (glCanvas) drawSharpCalendar(ti, lightMix);

  // Centered STEP BACK button (top-left in window zoom so it never overlaps the cat or stool!); centered Solar-Cycle button in room HUD
  stepBackRect = null;
  sunCycleRect = null;
  weatherBtnRect = null;
  calHits = null;
  if ((view === "window" || view === "windowClose") && !camAnim) {
    stepBackRect = drawCenteredButton(10, 10, 92, 24, "STEP BACK", true);
    const lbl = solarAnim ? "CYCLING" : (ti.isNight ? "TO DAY" : "TO NIGHT");
    sunCycleRect = drawCenteredButton(LW - 88, 10, 78, 24, lbl, true);
    weatherBtnRect = drawWeatherButton((LW - 168) * 0.5, LH - 38, 168, 26, ti.weather, ti.isNight);
    if (view === "windowClose" && !winCloseLook.moved) {
      const age = now - (winCloseLook.enteredAt || now);
      if (age < 4200) {
        const a = age > 3400 ? clamp(1 - (age - 3400) / 800, 0, 1) : 1;
        ctx.save();
        ctx.globalAlpha = a;
        const hw = 166, hh = 22, hx = (LW - hw) * 0.5, hy = LH - 68;
        ctx.fillStyle = "rgba(14,16,22,0.84)";
        ctx.beginPath(); ctx.roundRect(hx, hy, hw, hh, 5); ctx.fill();
        ctx.strokeStyle = "rgba(220,204,168,0.65)"; ctx.lineWidth = 1; ctx.stroke();
        ctx.fillStyle = "#f2ead8";
        ctx.font = 'bold 7.5px "Silkscreen", monospace';
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText("DRAG TO LOOK AROUND", LW * 0.5, hy + hh * 0.5 + 0.5);
        ctx.restore();
      }
    }
  } else if (view === "calendar" && !camAnim) {
    calHits = computeCalendarHits();
    stepBackRect = drawCenteredButton(LW / 2 - 52, LH - 38, 104, 26, "STEP BACK", true);
  } else if (view === "corkboard" && !camAnim) {
    if (!corkNoteZoom && !corkHandPicker) stepBackRect = drawCenteredButton(LW / 2 - 52, LH - 38, 104, 26, "STEP BACK", true);
  } else if (view === "painting" && !camAnim) {
    stepBackRect = drawCenteredButton(10, 10, 92, 24, "STEP BACK", true);
  } else if (view === "room" && !camAnim) {
    const lbl = solarAnim ? "CYCLING" : (ti.isNight ? "TO DAY" : "TO NIGHT");
    sunCycleRect = drawCenteredButton(LW - 76, 10, 68, 22, lbl, true);
  }
  // v128 WIP: 3D Card Album hover cue, live pack count badge, no-packs toast
  drawAlbumRoomOverlay(ctx);
  ctx.restore();
  return true;
}

// ---------- Sync Hotspots to Main Game's w.* Object ----------
// Strictly strips all old legacy buttons (couch, pack/albums, pet/warm box, domicile/corkboard, etc.)
// leaving ONLY the 4 hardcoded apartment buttons: Computer (pc), Door (play), Window (window), Calendar (profile)
// plus the pull-cord light switch (lightsw) and STEP BACK when zoomed on the window.
function syncHotspots(regFn, wObj, playMeta, lightMeta) {
  updateProj();
  // Always clear ALL legacy apartment buttons
  wObj.couch = wObj.pack = wObj.pet = wObj.domicile = wObj.outpost = wObj.howto = wObj.settings = wObj.dev = null;
  if (Array.isArray(wObj._labels)) wObj._labels.length = 0;
  if (Array.isArray(wObj._dots)) wObj._dots.length = 0;

  if (view === "window" || view === "windowClose" || view === "calendar" || view === "corkboard" || view === "painting") {
    wObj.stepBack = stepBackRect ? { ...stepBackRect } : null;
    wObj.sunCycle = null;
    wObj.play = wObj.pc = wObj.window = wObj.lightsw = wObj.profile = null;
    return;
  }
  if (view === "pcZoom") {
    wObj.sunCycle = wObj.stepBack = wObj.play = wObj.pc = wObj.window = wObj.lightsw = wObj.profile = null;
    return;
  }
  wObj.stepBack = null;
  wObj.sunCycle = sunCycleRect ? { ...sunCycleRect } : null;

  const onScreenBounds = (pts) => {
    const r = polyBounds(pts);
    if (!r || r.w < 2 || r.h < 2) return null;
    if (r.x + r.w < 0 || r.x > LW || r.y + r.h < 0 || r.y > LH) return null;
    return r;
  };
  const rPlay = onScreenBounds([[-0.58, 0, ZB - 0.01], [0.58, 0, ZB - 0.01], [0.58, 2.22, ZB - 0.01], [-0.58, 2.22, ZB - 0.01]]);
  const rWin  = onScreenBounds([[XW, WIN.y1 - 0.05, WIN.z1 - 0.04], [XW, WIN.y1 - 0.05, WIN.z2 + 0.04], [XW, WIN.y2 + 0.04, WIN.z2 + 0.04], [XW, WIN.y2 + 0.04, WIN.z1 - 0.04]]);
  const rPc   = onScreenBounds([[-XW, DESK.h - 0.1, DESK.z1], [-XW + DESK.w, DESK.h - 0.1, DESK.z1], [-XW + DESK.w, DESK.h + 0.56, DESK.z2], [-XW, DESK.h + 0.56, DESK.z2]]);
  const rCal  = onScreenBounds([blPt(CAL.u0, CAL.yBot, 0.02), blPt(CAL.u1, CAL.yBot, 0.02), blPt(CAL.u1, CAL.yTop, 0.02), blPt(CAL.u0, CAL.yTop, 0.02)]);
  const rCord = onScreenBounds([[BULB.x - 0.16, 1.76, BULB.z], [BULB.x + 0.18, 1.76, BULB.z], [BULB.x + 0.18, 2.36, BULB.z], [BULB.x - 0.16, 2.36, BULB.z]]);

  lastHostRects = { play: rPlay, pc: rPc, profile: rCal, lightsw: rCord };
  if (rPlay) regFn("play", rPlay.x, rPlay.y, rPlay.w, rPlay.h, "PLAY", playMeta || { owned: true }); else wObj.play = null;
  if (rWin)  regFn("window", rWin.x, rWin.y, rWin.w, rWin.h, "WINDOW", { owned: true, egg: true }); else wObj.window = null;
  if (rPc)   regFn("pc", rPc.x, rPc.y, rPc.w, rPc.h, "COMPUTER", { owned: true }); else wObj.pc = null;
  if (rCal)  regFn("profile", rCal.x, rCal.y, rCal.w, rCal.h, "PROFILE", { owned: true }); else wObj.profile = null;
  if (rCord) regFn("lightsw", rCord.x, rCord.y, rCord.w, rCord.h, "PULL CORD", lightMeta || { on: true, lit: true }); else wObj.lightsw = null;
  wObj.bulb = rCord ? { x: rCord.x + rCord.w / 2, y: rCord.y + 18, lit: !!(lightMeta && lightMeta.lit), sw: !!(lightMeta && lightMeta.on) } : null;
  wObj.pcScreen = rPc ? { x: rPc.x + 12, y: rPc.y + 14, w: Math.max(24, rPc.w * 0.45), h: Math.max(18, rPc.h * 0.35) } : null;
}

function hitWindowArea(p) {
  const sp = screenPoly([[XW, WIN.y1 - 0.05, WIN.z1 - 0.04], [XW, WIN.y1 - 0.05, WIN.z2 + 0.04], [XW, WIN.y2 + 0.04, WIN.z2 + 0.04], [XW, WIN.y2 + 0.04, WIN.z1 - 0.04]]);
  return !!(sp && pointInPoly(p.x, p.y, sp));
}

function raycastFloor(p) {
  if (!p) return null;
  updateProj();
  const nx = (p.x - CX) / FX;
  const ny = (CY - p.y) / FY;
  const dx = B.f[0] + nx * B.r[0] + ny * B.u[0];
  const dy = B.f[1] + nx * B.r[1] + ny * B.u[1];
  const dz = B.f[2] + nx * B.r[2] + ny * B.u[2];
  if (dy >= -0.015) return null;
  const t = (0.003 - cam.y) / dy;
  if (t <= 0.10 || t > 12.0) return null;
  return { x: cam.x + dx * t, z: cam.z + dz * t, t };
}

function hitStandingSpot(p) {
  if (view !== "room" || camAnim || !p) return null;
  const hit = raycastFloor(p);
  if (!hit) return null;
  let best = null, bestD = 0.34;
  for (const s of STANDING_SPOTS) {
    if (s.id === currentSpotId) continue;
    const d = Math.hypot(hit.x - s.x, hit.z - s.z);
    if (d <= bestD) { bestD = d; best = s; }
  }
  return best;
}

function hitHostRoomButton(p) {
  if (!p) return false;
  for (const k of ["play", "pc", "profile", "lightsw"]) {
    const r = lastHostRects[k];
    if (r && hitRect(r, p)) return true;
  }
  return false;
}

// ---------- Pointer Handlers (Integrated directly with main canvas It — zero overlay lock!) ----------
function onPointerDown(ev, p) {
  finishAlbumAnimIfDue(performance.now());
  recoverAlbumZoomIfRoomScreen();
  updateProj();
  if (view === "windowClose") {
    if (stepBackRect && hitRect(stepBackRect, p)) return false;
    if (weatherBtnRect && hitRect(weatherBtnRect, p)) { cycleWeather(); return true; }
    if (sunCycleRect && hitRect(sunCycleRect, p)) { toggleSunCycle(); return true; }
    if (!camAnim) {
      winLookDrag = { id: ev.pointerId, lastX: p.x, lastY: p.y };
      return true;
    }
    return false;
  }
  if (view === "window") {
    if (stepBackRect && hitRect(stepBackRect, p)) return false;
    if (weatherBtnRect && hitRect(weatherBtnRect, p)) { cycleWeather(); return true; }
    if (sunCycleRect && hitRect(sunCycleRect, p)) { toggleSunCycle(); return true; }
    if (hitWindowCat(p)) {
      const box = catScreenBox();
      const slideU = clamp((p.y - box.y0) / Math.max(16, box.y1 - box.y0), 0, 1);
      petGrab = { id: ev.pointerId, lastX: p.x, lastY: p.y, downDist: 0, strokeDist: 0, lastMoteT: 0 };
      cat.petTarget = Math.max(cat.petTarget, 0.55);
      cat.petSlide = slideU;
      cat.until = Math.max(cat.until, performance.now() + 25000);
      petTrail.push({ x: p.x, y: p.y, life: 0, maxLife: 1.25, w: 6.5 });
      startRealPurrHook();
      return true;
    }
    if (!camAnim) {
      winLongPress = { id: ev.pointerId, from: "window", startX: p.x, startY: p.y, lastX: p.x, lastY: p.y, t0: performance.now(), fired: false };
      return true;
    }
    return false;
  }
  if (view === "calendar") return false;
  if (view === "painting") {
    if (stepBackRect && hitRect(stepBackRect, p)) return false;
    if (paintMG.locked) return true;
    paintMG.frozenPose = false;
    if (!paintMG.hammerHeld) {
      // Tap resting 3D hammer on right side -> pick it up into hand!
      if (hitRestingHammer(p)) {
        paintMG.hammerHeld = true;
        paintMG.hammerSwing = 0;
        sndTink(0.55);
        return true;
      }
      // Touch & drag directly on the 3D painting -> rotate/level by eye!
      paintMG.drag = { mode: "painting", id: ev.pointerId, startX: p.x, startY: p.y, lastX: p.x, lastY: p.y, swiped: false };
      return true;
    } else {
      // Holding hammer: prepare downward swipe to strike, OR quick tap on painting/right rest zone to put hammer down!
      paintMG.drag = { mode: "hammerSwipe", id: ev.pointerId, startX: p.x, startY: p.y, lastX: p.x, lastY: p.y, swiped: false };
      return true;
    }
  }
  if (view === "corkboard") {
    if (!corkNoteZoom && !corkHandPicker && stepBackRect && hitRect(stepBackRect, p)) return false;
    if (corkHandPicker) {
      corkHandPicker.swipe = { id: ev.pointerId, startX: p.x, startY: p.y, lastX: p.x, lastY: p.y };
      return true;
    }
    corkBoardPress = { id: ev.pointerId, x: p.x, y: p.y };
    return true;
  }
  if (!camAnim && hitCat(p)) {
    const fs = catFootScreen();
    const wasAir = cat.st === "air" || cat.air;
    // Pass 16: remember where the cat was so a mid-air catch / stool pickup keeps the cat under the finger
    // (no teleport to the pointer) and kills all airborne velocity.
    const before = { x: cat.x, y: cat.y, z: cat.z };
    const wasOnStool = !!cat.onStool;
    const wasOnDesk = !!cat.onDesk;
    const wasOnCrt = !!cat.onCrt;
    cancelRoomPanDrag(); // Pass 24: starting a cat hold clears any active room pan
    grab = { id: ev.pointerId, dy: Math.min(fs.y - p.y, 26), hist: [{ x: p.x, y: p.y, t: performance.now() }], startedAt: performance.now(), pickedFromStool: wasOnStool, pickedFromDesk: wasOnDesk || wasOnCrt, carryZ: clamp(before.z, Math.max(ZF + 0.28, cam.z + 0.62), ZB - 0.35), lifted: wasAir || wasOnStool || wasOnDesk || wasOnCrt || before.y > 0.06, lastP: { x: p.x, y: p.y }, faceBlend: 0, manualZ: false, pinchDist: null };
    cat.st = "held"; cat.jump = null; cat.air = false; cat.ap = null; cat.spin = 0; cat.spinV = 0;
    cat.yaw = Math.PI;
    if (wasAir || wasOnStool || wasOnDesk || wasOnCrt) {
      const f2 = proj([before.x, before.y, before.z]);
      grab.dy = f2.y - p.y;
      grab.anchorX = f2.x - p.x;
      cat.onStool = false; cat.onDesk = false; cat.onCrt = false;
      cat.x = before.x; cat.y = before.y; cat.z = before.z;
    } else {
      cat.onStool = false; cat.onDesk = false; cat.onCrt = false;
      placeHeldRoom(p, true);
    }
    sndGrab();
    return true;
  }
  // v128 WIP: unified room taps (Album, Packs, Corkboard, Window, Cracked-Tile Spots) + 360-degree look-around drag
  if (view === "room" && !camAnim) {
    if (sunCycleRect && hitRect(sunCycleRect, p)) return false;
    const albKind = albumHotspotAt(p);
    let tap = null;
    if (albKind) tap = { kind: albKind };
    else if (hitCorkboard(p)) tap = { kind: "cork" };
    else if (hitPainting(p)) tap = { kind: "painting" };
    else if (hitWindowArea(p)) {
      tap = { kind: "window" };
      winLongPress = { id: ev.pointerId, from: "room", startX: p.x, startY: p.y, lastX: p.x, lastY: p.y, t0: performance.now(), fired: false };
    } else {
      const spot = hitStandingSpot(p);
      if (spot) tap = { kind: "spot", spotId: spot.id };
    }
    const cx = Number.isFinite(ev.clientX) ? ev.clientX : p.x;
    const cy = Number.isFinite(ev.clientY) ? ev.clientY : p.y;
    if (!tap && hitHostRoomButton(p)) {
      if (roomPanAllowed(ev)) {
        roomLookDrag = { id: ev.pointerId, startX: p.x, startY: p.y, lastX: p.x, lastY: p.y, clientStartX: cx, clientStartY: cy, dragging: false, tap: null, hostOwned: true };
      }
      return false;
    }
    if (roomPanAllowed(ev) || tap) {
      roomLookDrag = { id: ev.pointerId, startX: p.x, startY: p.y, lastX: p.x, lastY: p.y, clientStartX: cx, clientStartY: cy, dragging: false, tap, hostOwned: false };
      return true;
    }
  }
  return false;
}
function onPointerMove(ev, p) {
  // v130 WIP Pass 1: hovered Hand Selection Polaroid on the corkboard brightens its glowing border
  if (view === "corkboard" && !camAnim && !corkHandPicker && !corkNoteZoom && ev.pointerType !== "touch") {
    let hov = false;
    const hh = raycastCorkboard(p);
    if (hh) {
      const stk = window.REAL_APT_SCENE.CORK_LAYOUT.handStack;
      hov = hh.cx >= stk.x - 52 && hh.cx <= stk.x + stk.w + 52 && hh.cy >= stk.y - 16 && hh.cy <= stk.y + stk.h + 10;
    }
    corkHandHover = hov;
  } else if (corkHandHover) {
    corkHandHover = false;
  }
  if (corkHandPicker && corkHandPicker.swipe && corkHandPicker.swipe.id === ev.pointerId) {
    corkHandPicker.swipe.lastX = p.x;
    corkHandPicker.swipe.lastY = p.y;
    return true;
  }
  if (paintMG.drag && paintMG.drag.id === ev.pointerId) {
    const d = paintMG.drag;
    const dx = p.x - d.lastX;
    d.lastX = p.x;
    d.lastY = p.y;
    if (d.mode === "painting") {
      nudgePainting(dx * 0.22);
    } else if (d.mode === "hammerSwipe" && !d.swiped) {
      const totalDy = p.y - d.startY;
      // Preview subtle wind-up/down-swing and trigger strike once downward swipe >= 26px!
      paintMG.hammerSwing = clamp(totalDy / 32, 0, 0.72);
      if (totalDy >= 26) {
        d.swiped = true;
        strikePaintingNail();
      }
    }
    return true;
  }
  if (winLookDrag && winLookDrag.id === ev.pointerId) {
    const dx = p.x - winLookDrag.lastX, dy = p.y - winLookDrag.lastY;
    winLookDrag.lastX = p.x; winLookDrag.lastY = p.y;
    if (Math.hypot(dx, dy) > 1.2) winCloseLook.moved = true;
    winCloseLook.tYaw = clamp(winCloseLook.tYaw - dx * 0.0056, -0.72, 0.72);
    winCloseLook.tPitch = clamp(winCloseLook.tPitch + dy * 0.0054, -0.82, 0.74);
    return true;
  }
  if (winLongPress && winLongPress.id === ev.pointerId) {
    winLongPress.lastX = p.x; winLongPress.lastY = p.y;
    if (!winLongPress.fired && Math.hypot(p.x - winLongPress.startX, p.y - winLongPress.startY) > 18) {
      winLongPress = null;
    }
    return true;
  }
  if (roomLookDrag && !roomLookDrag.hostOwned && roomLookDrag.id === ev.pointerId) {
    if (!roomPanAllowed(ev)) { cancelRoomPanDrag(); return true; }
    const cx = Number.isFinite(ev.clientX) ? ev.clientX : p.x;
    const cy = Number.isFinite(ev.clientY) ? ev.clientY : p.y;
    if (!roomLookDrag.dragging) {
      const movedCss = Math.hypot(cx - roomLookDrag.clientStartX, cy - roomLookDrag.clientStartY);
      const movedLog = Math.hypot(p.x - roomLookDrag.startX, p.y - roomLookDrag.startY);
      if (movedCss >= ROOM_DRAG_THRESH || movedLog >= 5.0) {
        roomLookDrag.dragging = true;
        if (winLongPress && winLongPress.id === ev.pointerId) winLongPress = null;
      }
    }
    if (roomLookDrag.dragging) {
      const dx = p.x - roomLookDrag.lastX;
      const dy = p.y - roomLookDrag.lastY;
      roomLook.targetYaw -= dx * 0.0095;
      roomLook.targetPitch = clamp(roomLook.targetPitch + dy * 0.0075, ROOM_PITCH_MIN, ROOM_PITCH_MAX);
    }
    roomLookDrag.lastX = p.x;
    roomLookDrag.lastY = p.y;
    return true;
  }
  if (petGrab && petGrab.id === ev.pointerId) {
    updateProj();
    const dx = p.x - petGrab.lastX, dy = p.y - petGrab.lastY;
    const step = Math.hypot(dx, dy);
    petGrab.lastX = p.x;
    petGrab.lastY = p.y;
    const box = catScreenBox();
    const overCat = (p.x >= box.x0 - 24 && p.x <= box.x1 + 24 && p.y >= box.y0 - 20 && p.y <= box.y1 + 22);
    if (overCat && step > 0.4) {
      const slideU = clamp((p.y - box.y0) / Math.max(16, box.y1 - box.y0), 0, 1);
      cat.petSlide = slideU;
      cat.until = Math.max(cat.until, performance.now() + 25000);
      // Downward sliding stroke drives full cozy response + warm glide ribbon
      if (dy > 0) {
        petGrab.downDist += dy;
        petGrab.strokeDist += dy;
        cat.petTarget = Math.min(1.0, Math.max(cat.petTarget, 0.72) + dy * 0.018);
        petTrail.push({ x: p.x, y: p.y, life: 0, maxLife: 1.25, w: Math.min(10.0, 5.5 + dy * 0.30) });
        if (petTrail.length > 36) petTrail.shift();
        const now = performance.now();
        if (petGrab.strokeDist >= 16 && now - petGrab.lastMoteT > 220) {
          petGrab.strokeDist = 0;
          petGrab.lastMoteT = now;
          cat.petCount += 1;
          spawnPetMotes(p.x, Math.min(p.y - 10, box.y0 + 36), 3);
        }
      } else {
        // Gentle upward reset stroke stays soft so repeated downward petting feels natural
        cat.petTarget = Math.max(cat.petTarget, 0.45);
        petGrab.strokeDist = Math.max(0, petGrab.strokeDist * 0.4);
      }
    }
    return true;
  }
  if (!grab || grab.id !== ev.pointerId) return false;
  placeHeldRoom(p, false);
  if (!grab) return true;
  const o = performance.now();
  grab.hist.push({ x: p.x, y: p.y, t: o });
  while (grab.hist.length > 2 && o - grab.hist[0].t > 90) grab.hist.shift();
  if (Math.abs(p.x - grab.hist[0].x) > 0.5) cat.face = p.x > grab.hist[0].x ? 1 : -1;
  return true;
}
function onPointerUp(ev) {
  if (corkHandPicker && corkHandPicker.swipe && corkHandPicker.swipe.id === ev.pointerId) {
    const sw = corkHandPicker.swipe;
    corkHandPicker.swipe = null;
    const dx = sw.lastX - sw.startX, dy = sw.lastY - sw.startY;
    if (Math.abs(dx) >= 28 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      stepHandPicker(dx < 0 ? 1 : -1);
    } else {
      handleHandPickerTap({ x: sw.lastX, y: sw.lastY });
    }
    try { ev.target && ev.target.releasePointerCapture && ev.target.releasePointerCapture(ev.pointerId); } catch (_) {}
    return true;
  }
  if (paintMG.drag && paintMG.drag.id === ev.pointerId) {
    const d = paintMG.drag;
    paintMG.drag = null;
    if (d.mode === "hammerSwipe" && !d.swiped) {
      const dist = Math.hypot(d.lastX - d.startX, d.lastY - d.startY);
      paintMG.hammerSwing = 0;
      // Quick tap on painting or right rest zone puts hammer back down so player can re-level
      if (dist <= 12) {
        paintMG.hammerHeld = false;
        sndTink(0.45);
      }
    }
    try { ev.target && ev.target.releasePointerCapture && ev.target.releasePointerCapture(ev.pointerId); } catch (_) {}
    return true;
  }
  if (winLookDrag && winLookDrag.id === ev.pointerId) {
    winLookDrag = null;
    winLongPress = null;
    try { ev.target && ev.target.releasePointerCapture && ev.target.releasePointerCapture(ev.pointerId); } catch (_) {}
    return true;
  }
  if (winLongPress && winLongPress.id === ev.pointerId) {
    const lp = winLongPress;
    winLongPress = null;
    if (!lp.fired && lp.from === "room" && Math.hypot(lp.lastX - lp.startX, lp.lastY - lp.startY) <= 14) {
      zoomWindow();
    }
    try { ev.target && ev.target.releasePointerCapture && ev.target.releasePointerCapture(ev.pointerId); } catch (_) {}
    return true;
  }
  if (roomLookDrag && !roomLookDrag.hostOwned && roomLookDrag.id === ev.pointerId) {
    const d = roomLookDrag;
    roomLookDrag = null;
    const wlp = (winLongPress && winLongPress.id === ev.pointerId) ? winLongPress : null;
    if (wlp) winLongPress = null;
    if (!d.dragging && d.tap) {
      if (d.tap.kind === "album") openAlbumFromRoom();
      else if (d.tap.kind === "packs") openPacksFromRoom();
      else if (d.tap.kind === "cork") zoomCorkboard();
      else if (d.tap.kind === "painting") zoomPainting();
      else if (d.tap.kind === "window") { if (!wlp || !wlp.fired) zoomWindow(); }
      else if (d.tap.kind === "spot") moveToSpot(d.tap.spotId);
    }
    try { ev.target && ev.target.releasePointerCapture && ev.target.releasePointerCapture(ev.pointerId); } catch (_) {}
    return true;
  }
  if (corkBoardPress && corkBoardPress.id === ev.pointerId) {
    const bp = corkBoardPress;
    corkBoardPress = null;
    handleCorkboardTap(bp);
    try { ev.target && ev.target.releasePointerCapture && ev.target.releasePointerCapture(ev.pointerId); } catch (_) {}
    return true;
  }
  if (petGrab && petGrab.id === ev.pointerId) {
    if (petGrab.downDist >= 10) spawnPetMotes(petGrab.lastX, petGrab.lastY - 8, 2);
    petGrab = null;
    stopRealPurrHook();
    try { ev.target && ev.target.releasePointerCapture && ev.target.releasePointerCapture(ev.pointerId); } catch (_) {}
    return true;
  }
  if (ev.pointerType === "mouse" && ev.button === 2) return true; // Pass 20: right-button release never drops by itself
  if (grab && grab.inspect && grab.inspect.dropAfter) return true; // Pass 20: inspect drop is easing out
  if (!grab) return false;
  if (grab.id !== ev.pointerId && ev.pointerType !== "mouse") return false;
  releaseCat();
  try { ev.target && ev.target.releasePointerCapture && ev.target.releasePointerCapture(ev.pointerId); } catch (_) {}
  return true;
}
function resetInput() {
  winLongPress = null;
  winLookDrag = null;
  roomLookDrag = null;
  if (petGrab) {
    petGrab = null;
    stopRealPurrHook();
  }
  if (grab) {
    grab = null;
    if (cat.st === "held") settle(performance.now(), false, false);
  }
}

// Pass 19 Combo 2: Mouse scroll wheel (PC) + Two-finger pinch (mobile/tablet) 3D Z-depth control while holding cat
try {
  window.addEventListener("wheel", (ev) => {
    if (!isApartmentActive()) return;
    if (!grab || view !== "room") return;
    ev.preventDefault();
    ev.stopPropagation();
    if (grab.inspect) {
      // Pass 20: scroll wheel zooms the inspection distance only
      grab.inspect.dist = clamp(grab.inspect.dist + clamp(ev.deltaY * 0.0012, -0.2, 0.2), INSPECT_DIST_MIN, INSPECT_DIST_MAX);
      return;
    }
    return; // Pass 20: one-finger / left-click hold keeps pure room drag (no wheel depth)
    const zMin = Math.max(ZF + 0.28, cam.z + 0.62);
    const zMax = ZB - CARRY_MARGIN - 0.12;
    const dz = clamp(-ev.deltaY * 0.0024, -0.35, 0.35);
    grab.carryZ = clamp((grab.carryZ != null ? grab.carryZ : cat.z) + dz, zMin, zMax);
    grab.lifted = true;
    grab.manualZ = true;
    if (grab.lastP) placeHeldRoom(grab.lastP, false);
  }, { passive: false, capture: true });

  window.addEventListener("touchstart", (ev) => {
    if (!isApartmentActive()) return;
    if (!grab || view !== "room" || !ev.touches || ev.touches.length < 2) return;
    const t0 = ev.touches[0], t1 = ev.touches[1];
    grab.pinchDist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
  }, { passive: false });

  // v128 K-3: removed unreachable legacy pinch-zoom touchmove handler (superseded by touchInspectGesture)

  window.addEventListener("touchend", (ev) => {
    if (!isApartmentActive()) return;
    if (grab && (!ev.touches || ev.touches.length < 2)) grab.pinchDist = null;
  }, { passive: true });
} catch (_) {}


// ===================== Pass 20: Two-input cat inspection (2 fingers OR Left+Right mouse) =====================
// 1 finger / Left-click  -> placeHeldRoom (pure room drag, smooth carry-depth plane)
// 2 fingers / L+R mouse  -> placeHeldInspect (bring to face, 360 yaw, pitch, roll, zoom)
const INSPECT_DIST0 = 0.68, INSPECT_DIST_MIN = 0.50, INSPECT_DIST_MAX = 1.15;
const inspectPtrs = new Map(); // pointerId -> {x, y, type}
let ctxMenuCount = 0;
function logicalFromClient(cx, cy) {
  const cv = document.getElementById("c");
  if (!cv) return { x: cx, y: cy };
  const r = cv.getBoundingClientRect();
  return { x: (cx - r.left) / Math.max(1, r.width) * LW, y: (cy - r.top) / Math.max(1, r.height) * LH };
}
function inspectPoseFor(d) {
  return { x: cam.x + B.f[0] * d, y: cam.y + B.f[1] * d - 0.27, z: cam.z + B.f[2] * d };
}
function placeHeldInspect(dt) {
  if (!grab || !grab.inspect) return;
  const I = grab.inspect;
  const k = 1 - Math.exp(-Math.max(0, Math.min(0.1, dt || 1 / 60)) * 7.5);
  I.blend += (I.target - I.blend) * k;
  if (I.target === 0 && I.blend < 0.02) {
    grab.inspect = null;
    cat.inspectBlend = 0; cat.inspectYaw = 0; cat.inspectPitch = 0; cat.inspectRoll = 0;
    cat.faceClose = 0;
    if (I.dropAfter) { inspectDropWith(I); return; }
    if (grab.lastP) placeHeldRoom(grab.lastP, false);
    return;
  }
  if (I.target === 0 && !I.dropAfter && grab.lastP) {
    // live room-carry solution for the remaining finger/button, without losing the inspect pose
    const keep = { x: cat.x, y: cat.y, z: cat.z };
    const ins = grab.inspect;
    grab.inspect = null;
    placeHeldRoom(grab.lastP, false);
    grab.inspect = ins;
    if (!grab) return;
    I.room = { x: cat.x, y: cat.y, z: cat.z };
    void keep;
  }
  const b = I.blend * I.blend * (3 - 2 * I.blend);
  const pose = inspectPoseFor(I.dist);
  I.pose = pose;
  cat.x = I.room.x + (pose.x - I.room.x) * b;
  cat.y = I.room.y + (pose.y - I.room.y) * b;
  cat.z = I.room.z + (pose.z - I.room.z) * b;
  cat.yaw = Math.atan2(cam.x - cat.x, cam.z - cat.z);
  cat.inspectYaw = I.yaw * b;
  cat.inspectPitch = I.pitch * b;
  cat.inspectRoll = I.roll * b;
  cat.inspectBlend = b;
  cat.faceClose = b;
  cat.onStool = false; cat.onDesk = false; cat.onCrt = false;
}
function enterInspect(mode) {
  if (!grab) return;
  if (grab.inspect && grab.inspect.target === 1) return;
  updateProj();
  const prev = grab.inspect;
  grab.inspect = {
    mode, blend: prev ? prev.blend : 0, target: 1,
    yaw: prev ? prev.yaw : 0, pitch: prev ? prev.pitch : 0, roll: prev ? prev.roll : 0,
    dist: prev ? prev.dist : INSPECT_DIST0,
    room: prev ? prev.room : { x: cat.x, y: cat.y, z: cat.z },
    pose: prev ? prev.pose : { x: cat.x, y: cat.y, z: cat.z },
    lastMid: null, lastAngle: null, lastPinch: null, lastMouse: null,
    dropAfter: false
  };
  const pts = [...inspectPtrs.values()].filter(p => p.type !== "mouse");
  if (mode === "touch" && pts.length >= 2) {
    grab.inspect.lastMid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
    grab.inspect.lastAngle = Math.atan2(pts[1].y - pts[0].y, pts[1].x - pts[0].x);
    grab.inspect.lastPinch = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
  }
  placeHeldInspect(1 / 60);
}
function exitInspectToRoom(remainingP) {
  if (!grab || !grab.inspect) return;
  const I = grab.inspect;
  I.target = 0;
  I.dropAfter = false;
  if (remainingP) grab.lastP = { x: remainingP.x, y: remainingP.y };
  if (grab.lastP) {
    updateProj();
    const f = proj([I.room.x, I.room.y, I.room.z]);
    grab.dy = f.y - grab.lastP.y;
    grab.anchorX = f.x - grab.lastP.x;
    grab.carryZ = clamp(I.room.z, Math.max(ZF + 0.28, cam.z + 0.62), ZB - 0.35);
    grab.lifted = true;
    grab.manualZ = false;
  }
  grab.hist = [{ x: grab.lastP ? grab.lastP.x : 0, y: grab.lastP ? grab.lastP.y : 0, t: performance.now() }];
}
function inspectDropWith(I) {
  const room = I ? I.room : null;
  grab = null;
  cat.inspectBlend = 0; cat.inspectYaw = 0; cat.inspectPitch = 0; cat.inspectRoll = 0; cat.faceClose = 0;
  if (room) {
    cat.x = room.x; cat.z = room.z;
    const surf = room.y >= CRT_TOP_Y - 0.05 && overCrtTop(room.x, room.z, 0.10) ? "crt"
      : (Math.hypot(room.x - STOOL.x, room.z - STOOL.z) <= STOOL.r + 0.15 && room.y >= STOOL.h - 0.10 ? "stool"
      : (inDeskFootprint(room.x, room.z, 0.02) && !inCrtFootprint(room.x, room.z, 0.02) && room.y >= DESK.h - 0.05 ? "desk" : "floor"));
    settle(performance.now(), surf === "stool", surf === "desk", surf === "crt");
  } else {
    settle(performance.now(), false, false, false);
  }
}
function beginInspectDrop() {
  if (!grab) return;
  if (grab.inspect && grab.inspect.blend > 0.05) { grab.inspect.target = 0; grab.inspect.dropAfter = true; return; }
  const I = grab.inspect;
  inspectDropWith(I);
}
function inspectRotateBy(dx, dy) {
  const I = grab && grab.inspect;
  if (!I || I.target !== 1) return;
  I.yaw += dx * 0.0165;
  I.pitch = clamp(I.pitch + dy * 0.0125, -1.15, 1.15);
}
function touchInspectGesture() {
  const I = grab && grab.inspect;
  if (!I || I.target !== 1) return;
  const pts = [...inspectPtrs.values()].filter(p => p.type !== "mouse");
  if (pts.length < 2) return;
  const mid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
  const ang = Math.atan2(pts[1].y - pts[0].y, pts[1].x - pts[0].x);
  const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
  if (I.lastMid) inspectRotateBy(mid.x - I.lastMid.x, mid.y - I.lastMid.y);
  if (I.lastAngle != null) {
    let da = ang - I.lastAngle;
    while (da > Math.PI) da -= Math.PI * 2;
    while (da < -Math.PI) da += Math.PI * 2;
    I.roll += da;
  }
  if (I.lastPinch != null) I.dist = clamp(I.dist - (dist - I.lastPinch) * 0.0035, INSPECT_DIST_MIN, INSPECT_DIST_MAX);
  I.lastMid = mid; I.lastAngle = ang; I.lastPinch = dist;
}
try {
  window.addEventListener("pointerdown", (ev) => {
    if (!isApartmentActive()) return;
    const lp = logicalFromClient(ev.clientX, ev.clientY);
    if (ev.pointerType === "mouse") {
      if (view !== "room") return;
      if (ev.button === 2) {
        if (grab && (ev.buttons & 1)) { ev.preventDefault(); enterInspect("mouse"); if (grab && grab.inspect) grab.inspect.lastMouse = lp; }
      } else if (ev.button === 0 && (ev.buttons & 2)) {
        // left pressed while right is held: grab the cat if on it, then inspect
        if (!grab && !camAnim && hitCat(lp)) onPointerDown(ev, lp);
        if (grab) { enterInspect("mouse"); if (grab.inspect) grab.inspect.lastMouse = lp; }
      }
      return;
    }
    if (view !== "room" || camAnim) return;
    inspectPtrs.set(ev.pointerId, { x: lp.x, y: lp.y, type: ev.pointerType });
    const touches = [...inspectPtrs.entries()].filter(([, p]) => p.type !== "mouse");
    if (touches.length >= 2) {
      if (!grab) {
        if (touches.some(([, p]) => hitCat(p))) {
          const first = touches.find(([, p]) => hitCat(p)) || touches[0];
          onPointerDown({ pointerId: first[0], target: null }, first[1]);
          if (grab) enterInspect("touch");
        }
      } else if (!grab.inspect || grab.inspect.target !== 1) {
        enterInspect("touch");
      }
    }
  }, { capture: true });

  window.addEventListener("pointermove", (ev) => {
    if (!isApartmentActive()) return;
    const lp = logicalFromClient(ev.clientX, ev.clientY);
    if (ev.pointerType === "mouse") {
      if (!grab) return;
      if (grab.inspect && grab.inspect.mode === "mouse") {
        const I = grab.inspect;
        if (I.target === 1 && (ev.buttons & 3) === 3) {
          if (I.lastMouse) inspectRotateBy(lp.x - I.lastMouse.x, lp.y - I.lastMouse.y);
          I.lastMouse = { x: lp.x, y: lp.y };
        } else if (I.target === 1 && (ev.buttons & 3) !== 3) {
          // right button released while left stays held (Chrome reports this as pointermove button=2, buttons=1)
          if ((ev.buttons & 3) === 0) beginInspectDrop(); else exitInspectToRoom(lp);
        }
      } else if (false) {
        // right button released while left stays held (Chrome reports this as pointermove button=2, buttons=1)
        if ((ev.buttons & 3) === 0) beginInspectDrop(); else exitInspectToRoom(lp);
      } else if ((ev.buttons & 3) === 3 && view === "room") {
        enterInspect("mouse");
        if (grab && grab.inspect) grab.inspect.lastMouse = lp;
      }
      return;
    }
    if (!inspectPtrs.has(ev.pointerId)) return;
    inspectPtrs.set(ev.pointerId, { x: lp.x, y: lp.y, type: ev.pointerType });
    if (!grab) return;
    if (grab.inspect && grab.inspect.mode === "touch" && grab.inspect.target === 1) { touchInspectGesture(); return; }
    if (ev.pointerId !== grab.id && (!grab.inspect || grab.inspect.target !== 1)) {
      grab.lastP = { x: lp.x, y: lp.y };
      if (!grab.inspect) placeHeldRoom(lp, false);
    }
  }, { capture: true });

  // Mouse: releasing the right button while left stays held fires no pointerup (the mouse pointer stays
  // active), so detect per-button releases with mouseup.
  window.addEventListener("mouseup", (ev) => {
    if (!isApartmentActive()) return;
    if (!grab || !grab.inspect || grab.inspect.mode !== "mouse") return;
    const lp = logicalFromClient(ev.clientX, ev.clientY);
    const bit = ev.button === 0 ? 1 : ev.button === 2 ? 2 : 0;
    const held = (ev.buttons | 0) & 3 & ~bit;
    if (held === 0) beginInspectDrop();
    else if (grab.inspect.target === 1) exitInspectToRoom(lp);
  }, { capture: true });
  const endPtr = (ev) => {
    if (!isApartmentActive()) { inspectPtrs.delete(ev.pointerId); return; }
    const lp = logicalFromClient(ev.clientX, ev.clientY);
    if (ev.pointerType === "mouse") {
      if (!grab) return;
      const held = ev.buttons & 3;
      if (grab.inspect && grab.inspect.mode === "mouse") {
        if (held === 0) beginInspectDrop();
        else if (grab.inspect.target === 1) exitInspectToRoom(lp);
      } else if ((ev.button === 2) && held === 0) {
        // right released with nothing else held while room-dragging with... nothing; ignore
      }
      return;
    }
    const wasTracked = inspectPtrs.delete(ev.pointerId);
    if (!grab || !wasTracked) return;
    const remaining = [...inspectPtrs.entries()].filter(([, p]) => p.type !== "mouse");
    if (grab.inspect && grab.inspect.mode === "touch") {
      if (remaining.length >= 2) { grab.inspect.lastMid = null; return; }
      if (remaining.length === 1) {
        grab.id = remaining[0][0];
        if (grab.inspect.target === 1) exitInspectToRoom(remaining[0][1]);
        return;
      }
      beginInspectDrop();
      // prevent the canvas pointerup (same event) from also releasing/throwing
      grab && (grab.inspectDropped = true);
      return;
    }
    if (ev.pointerId === grab.id && remaining.length >= 1) {
      grab.id = remaining[0][0];
      grab.lastP = { x: remaining[0][1].x, y: remaining[0][1].y };
    }
  };
  window.addEventListener("pointerup", endPtr, { capture: true });
  window.addEventListener("pointercancel", endPtr, { capture: true });

  window.addEventListener("contextmenu", (ev) => {
    if (!isApartmentActive()) return;
    const lp = logicalFromClient(ev.clientX, ev.clientY);
    if (view === "room" && (grab || (!camAnim && hitCat(lp)))) {
      ev.preventDefault();
      ctxMenuCount++;
    }
  }, { capture: true });
} catch (_) {}

// ---------- Actions ----------
function clearRoomPan() {
  roomLookDrag = null;
}
// Allow 360 look-around drag even if pointerdown started on a host-owned button (PLAY/PC/Calendar/Cord)
try {
  window.addEventListener("pointermove", (ev) => {
    if (!isApartmentActive()) { roomLookDrag = null; return; }
    if (!roomLookDrag || !roomLookDrag.hostOwned || roomLookDrag.id !== ev.pointerId) return;
    if (view !== "room" || camAnim || !roomPanAllowed(ev)) { roomLookDrag = null; return; }
    const p = logicalFromClient(ev.clientX, ev.clientY);
    if (!roomLookDrag.dragging) {
      if (Math.hypot(ev.clientX - roomLookDrag.clientStartX, ev.clientY - roomLookDrag.clientStartY) >= ROOM_DRAG_THRESH) {
        roomLookDrag.dragging = true;
      }
    }
    if (roomLookDrag.dragging) {
      const dx = p.x - roomLookDrag.lastX;
      const dy = p.y - roomLookDrag.lastY;
      roomLook.targetYaw -= dx * 0.0095;
      roomLook.targetPitch = clamp(roomLook.targetPitch + dy * 0.0075, ROOM_PITCH_MIN, ROOM_PITCH_MAX);
    }
    roomLookDrag.lastX = p.x;
    roomLookDrag.lastY = p.y;
  }, { passive: true });
  const endHostDrag = (ev) => {
    if (roomLookDrag && roomLookDrag.hostOwned && roomLookDrag.id === ev.pointerId) roomLookDrag = null;
  };
  window.addEventListener("pointerup", endHostDrag, { passive: true });
  window.addEventListener("pointercancel", endHostDrag, { passive: true });
} catch (_) {}
function zoomWindow(instant) {
  if (view === "room" && !camAnim) {
    clearRoomPan();
    winTilt = { yaw: 0, pitch: 0, tYaw: 0, tPitch: 0, hYaw: 0, hPitch: 0 };
    winLookDrag = null;
    if (instant) { camAnim = null; view = "window"; cam = { ...WIN_CAM }; }
    else { sndTink(0.5); startCam(WIN_CAM, "window"); }
    return true;
  }
  return false;
}
function zoomWindowClose() {
  if ((view === "room" || view === "window") && !camAnim) {
    clearRoomPan();
    if (petGrab) { petGrab = null; stopRealPurrHook(); }
    winCloseLook = { yaw: 0, pitch: 0, tYaw: 0, tPitch: 0, enteredAt: performance.now(), moved: false };
    sndTink(0.55);
    startCam(WIN_CLOSE_CAM, "windowClose");
    return true;
  }
  return false;
}
function zoomCalendar() {
  if (view === "room" && !camAnim) {
    clearRoomPan();
    ensureCalendarTexture(false);
    sndTink(0.5);
    startCam(CAL_CAM, "calendar");
    return true;
  }
  return false;
}
// ---------- Pass 17: corkboard zoom (tap the corkboard on the back-right chamfer wall) ----------
function zoomCorkboard() {
  if (view === "room" && !camAnim) {
    clearRoomPan();
    corkNoteZoom = null;
    corkHandPicker = null;
    corkToast = null;
    ensureCorkboardTexture(true);
    sndTink(0.5);
    startCam(CORK_CAM, "corkboard");
    return true;
  }
  return false;
}
function stepBack() {
  if ((view === "window" || view === "windowClose" || view === "calendar" || view === "corkboard" || view === "painting") && !camAnim) {
    paintMG.drag = null;
    paintMG.hammerHeld = false;
    paintMG.frozenPose = false;
    if (petGrab) { petGrab = null; stopRealPurrHook(); }
    winLookDrag = null;
    winLongPress = null;
    corkHandPicker = null;
    corkNoteZoom = null;
    winTilt = { yaw: 0, pitch: 0, tYaw: 0, tPitch: 0, hYaw: 0, hPitch: 0 };
    winCloseLook = { yaw: 0, pitch: 0, tYaw: 0, tPitch: 0, enteredAt: 0, moved: false };
    clearRoomPan();
    sndTink(0.5);
    startCam(spotCam(currentSpot()), "room");
    return true;
  }
  return false;
}
function toggleSunCycle() {
  testOverride = null;
  const ti = getTimeInfo(false);
  const startH = ti.hour;
  const targetH = ti.isNight ? (startH > 14 ? 24 + 13.5 : 13.5) : 23.0;
  solarHour = startH;
  const toDay = ti.isNight;
  // start arc position matching the current dayMix (inverse of dayMix = s^1.15)
  const sCur = clamp(ti.dayMix / DAY_END_MIX, 0, 1);
  const from = { dayMix: ti.dayMix, duskMix: ti.duskMix, sunDir: ti.sunDir.slice() };
  solarAnim = toDay
    ? { t: 0, T: 6.0, fromH: startH, toH: targetH, toDay, s0: Math.min(sCur, 0.97), s1: 1.0, from }
    : { t: 0, T: 6.0, fromH: startH, toH: targetH, toDay, s0: Math.max(sCur, 0.97), s1: 0.0, from };
  sndTink(0.55);
  return true;
}
function zoomPc(onDone) {
  if (view === "room" && !camAnim) {
    startCam(PC_CAM, "pcZoom", () => {
      pcDesktopOn = true;   // keep the desktop fully lit on the frame the zoom lands (no green-terminal flash)
      if (onDone) onDone();
    });
    return true;
  }
  return false;
}
// ---------- Pass 15: PC close double-click / bleed-through lockdown ----------
// Any exit from L === "pc" back to the apartment (X button, Esc) arms the guard. It stays
// active while the camera is still zooming out from the PC (view "room" + camAnim) and then
// for PC_CLOSE_SETTLE_MS after the camera lands. Every swallowed pointerdown slides the
// settle deadline forward by PC_CLOSE_SLIDE_MS (capped at PC_CLOSE_MAX_MS from arming), so a
// rapid burst keeps being swallowed, while a deliberate click after a short pause works.
// The window-capture listeners are a first line of defence only: earlier capture listeners
// (e.g. the DTB desktop handler) may stopImmediatePropagation, so the authoritative checks
// live in the host input path (It pointerdown / pointerup) and in vd().
const PC_CLOSE_SETTLE_MS = 450;
const PC_CLOSE_SLIDE_MS = 250;
const PC_CLOSE_MAX_MS = 2200;
let pcCloseGuardArmed = false, pcCloseGuardArmedAt = 0, pcCloseGuardSettleUntil = 0, pcCloseGuardBlocks = 0;
function armPcCloseGuard() {
  const now = performance.now();
  pcCloseGuardArmed = true;
  pcCloseGuardArmedAt = now;
  pcCloseGuardSettleUntil = now + PC_CLOSE_SETTLE_MS;
}
function pcCloseGuardActive() {
  if (!pcCloseGuardArmed) return false;
  const now = performance.now();
  if (camAnim && view === "room") {
    // still zooming out from the PC: hold the settle window open until the camera lands
    pcCloseGuardSettleUntil = Math.max(pcCloseGuardSettleUntil, now + PC_CLOSE_SETTLE_MS);
    return true;
  }
  if (now < pcCloseGuardSettleUntil) return true;
  pcCloseGuardArmed = false;
  return false;
}
function pcCloseGuardSwallow() {
  if (!pcCloseGuardActive()) return false;
  pcCloseGuardBlocks++;
  const now = performance.now();
  pcCloseGuardSettleUntil = Math.min(Math.max(pcCloseGuardSettleUntil, now + PC_CLOSE_SLIDE_MS), Math.max(pcCloseGuardArmedAt + PC_CLOSE_MAX_MS, now + PC_CLOSE_SETTLE_MS));
  return true;
}
(function installPcCloseGuard() {
  const swallow = (ev) => {
    if (!pcCloseGuardArmed) return;
    const cv = document.getElementById("c");
    const t = ev.target;
    if (cv && t && t !== cv && !(t instanceof HTMLCanvasElement)) return;
    if (!isApartmentActive()) return;
    if (!pcCloseGuardActive()) return;
    if (ev.type === "pointerdown" || ev.type === "mousedown" || ev.type === "touchstart") pcCloseGuardSwallow();
    else pcCloseGuardBlocks++;
    ev.stopImmediatePropagation();
    ev.stopPropagation();
    if (ev.cancelable) ev.preventDefault();
  };
  for (const type of ["pointerdown", "pointerup", "mousedown", "mouseup", "click", "dblclick", "touchstart", "touchend"]) {
    addEventListener(type, swallow, { capture: true, passive: false });
  }
})();
function returnFromPc() {
  pcDesktopOn = false;
  armPcCloseGuard();
  resetInput();
  cam = { ...PC_CAM };
  startCam(spotCam(currentSpot()), "room");
}
function previewPcZoom() {
  camAnim = null;
  cam = { ...PC_CAM };
  view = "pcZoom";
}
function exitPcZoom() {
  camAnim = null;
  const sc = spotCam(currentSpot());
  cam = { ...sc };
  roomLook.yaw = roomLook.targetYaw = wrapAngle(sc.yaw);
  roomLook.pitch = roomLook.targetPitch = clamp(sc.pitch, ROOM_PITCH_MIN, ROOM_PITCH_MAX);
  view = "room";
}
// PC-freeze hotfix (v128 WIP): safety net for entering L === "main" from any screen other than "pc"
// (e.g. cardshop / pack / pcstores / albums). If the 3D camera is still parked in the CRT close-up,
// snap it back to the room so "main" can never show a dead zoomed-in monitor.
function ensureRoomOnMain() {
  // v130 WIP Pass 2: returning from the Flip Album -> smooth 3D album put-down transition back onto the shelf
  if (view === "albumZoom") {
    resetInput();
    const sc = spotCam(currentSpot());
    albumAnim = {
      dir: -1,
      t0: performance.now(),
      dur: 1180,
      camFrom: { ...cam },
      camTo: { ...sc },
      doneCalled: false,
      previewP: null
    };
    view = "room";
    camAnim = null;
    return true;
  }
  if (view === "packZoom") {
    resetInput();
    startCam(spotCam(currentSpot()), "room");
    return true;
  }
  const zoomed = view === "pcZoom" || pcDesktopOn;   // startCam sets view = target immediately, so this also covers an in-flight zoom
  if (!zoomed) return false;
  pcDesktopOn = false;
  exitPcZoom();
  resetInput();
  return true;
}
function cordPulled(turningOn) {
  cordV = 15;
  sndCordClick(!!turningOn);
}
function leftMain() {
  resetInput();
  lastT = 0;
  doorProg = 0;
  if (view === "window" || view === "windowClose" || view === "calendar" || view === "corkboard") {
    const sc = spotCam(currentSpot());
    cam = { ...sc };
    roomLook.yaw = roomLook.targetYaw = wrapAngle(sc.yaw);
    roomLook.pitch = roomLook.targetPitch = clamp(sc.pitch, ROOM_PITCH_MIN, ROOM_PITCH_MAX);
    camAnim = null;
    view = "room";
  }
}

// ---------- Pass 4: live DTB OS v1.0 desktop rendered INSIDE the zoomed 3D CRT glass ----------
// Source rect (px) of the approved painted DTB OS v1.0 desktop image (720x1280) = the CRT glass interior
// including the DTB OS title bar + [X]. Glass: x 51..672, y 388..870.
const OS_SRC = { x0: 51, y0: 388, x1: 672, y1: 870 };
// Painted button boxes (outer edges incl. bevel rim), source px of the same 720x1280 image
const OS_BOX = {
  pcBank:   [94, 464, 261, 644, "BANK"],
  pcTrader: [281, 464, 443, 645, "TRADER"],
  pcSets:   [462, 464, 627, 644, "CARD SETS"],
  pcStores: [94, 659, 261, 842, "STORES"],
  pcNet:    [280, 659, 444, 842, "NET"],
  pcOther:  [462, 659, 628, 843, "OTHER"],
  pcClose:  [631, 406, 658, 433, "CLOSE"]
};
// 3D CRT glass quad (matches webgl2_scene.js CRT glass, x = -XW + 0.492)
const OS_GX = -XW + 0.492, OS_BY1 = DESK.h + 0.118;
const OS_GLASS = {
  tl: [OS_GX, OS_BY1 + 0.367, 2.595], tr: [OS_GX, OS_BY1 + 0.367, 2.965],
  br: [OS_GX, OS_BY1 + 0.085, 2.965], bl: [OS_GX, OS_BY1 + 0.085, 2.595]
};
let pcDesktopOn = false;   // true while L === "pc" (live desktop shown on the glass)
let osHits = null;         // last projected button rects (logical px)
let osGlassQuad = null;

// Approved painted DTB OS v1.0 desktop, cropped to the CRT glass (source px 51,388 -> 672,870). Embedded because
// the game's D6IMG lives inside a separate IIFE scope.
const OS_IMG_SRC = "./assets/img_262_OS_IMG_SRC.webp";
const OS_IMG = new Image(); OS_IMG.src = OS_IMG_SRC;
if (typeof OS_IMG.decode === "function") OS_IMG.decode().catch(() => {});
let crtOvCanvas = null, crtOvW = 0, crtOvH = 0;
function getCrtOverlay(w, h) {
  const rw = Math.max(16, Math.round(w)), rh = Math.max(16, Math.round(h));
  if (crtOvCanvas && crtOvW === rw && crtOvH === rh) return crtOvCanvas;
  crtOvW = rw; crtOvH = rh;
  crtOvCanvas = document.createElement("canvas");
  crtOvCanvas.width = rw; crtOvCanvas.height = rh;
  const g = crtOvCanvas.getContext("2d");
  g.fillStyle = "rgba(0,0,0,0.16)";
  for (let y = 0; y < rh; y += 2) g.fillRect(0, y, rw, 0.7);
  const vg = g.createRadialGradient(rw / 2, rh / 2, rw * 0.30, rw / 2, rh / 2, rw * 0.62);
  vg.addColorStop(0, "rgba(0,0,0,0)");
  vg.addColorStop(1, "rgba(0,4,10,0.34)");
  g.fillStyle = vg; g.fillRect(0, 0, rw, rh);
  const sh = g.createLinearGradient(0, 0, rw * 0.55, rh);
  sh.addColorStop(0, "rgba(200,230,255,0.07)");
  sh.addColorStop(0.45, "rgba(200,230,255,0.0)");
  g.fillStyle = sh; g.fillRect(0, 0, rw, rh);
  return crtOvCanvas;
}
function osImg() {
  return (OS_IMG.complete && OS_IMG.naturalWidth) ? OS_IMG : null;
}
const nearCam = (a, b) => Math.abs(a.x - b.x) < 1e-3 && Math.abs(a.z - b.z) < 1e-3 && Math.abs(a.yaw - b.yaw) < 1e-3;
function pcUiAlpha() {
  if (camAnim) {
    const u = clamp(camAnim.t / camAnim.T, 0, 1);
    if (nearCam(camAnim.to, PC_CAM)) return clamp((u - 0.8) / 0.2, 0, 1);      // zooming IN: fade in over last 20%
    if (nearCam(camAnim.from, PC_CAM)) return clamp(1 - u / 0.30, 0, 1);       // zooming OUT: fade out over first 30%
    return 0;
  }
  return (pcDesktopOn && view === "pcZoom") ? 1 : 0;
}
// Project a source-image point (px) of the DTB desktop onto the projected 3D glass quad (bilinear)
function osMap(quad, sx, sy) {
  const u = (sx - OS_SRC.x0) / (OS_SRC.x1 - OS_SRC.x0), v = (sy - OS_SRC.y0) / (OS_SRC.y1 - OS_SRC.y0);
  const tx = lerp(quad.tl[0], quad.tr[0], u), ty = lerp(quad.tl[1], quad.tr[1], u);
  const bx = lerp(quad.bl[0], quad.br[0], u), by = lerp(quad.bl[1], quad.br[1], u);
  return [lerp(tx, bx, v), lerp(ty, by, v)];
}
function osGlassQuadScreen() {
  const P = {};
  for (const k of ["tl", "tr", "br", "bl"]) {
    const c = camSpace(OS_GLASS[k]);
    if (c[2] < NEAR) return null;
    const p = projC(c);
    P[k] = [p.x, p.y];
  }
  return P;
}
// Draw a source-rect of img onto screen triangle (d0,d1,d2) from source triangle (s0,s1,s2)
function osTri(img, s0, s1, s2, d0, d1, d2) {
  // OS_IMG is pre-cropped to OS_SRC, so shift source px into cropped-image px
  const x0 = s0[0] - OS_SRC.x0, y0 = s0[1] - OS_SRC.y0, x1 = s1[0] - OS_SRC.x0, y1 = s1[1] - OS_SRC.y0, x2 = s2[0] - OS_SRC.x0, y2 = s2[1] - OS_SRC.y0;
  const [u0, v0] = d0, [u1, v1] = d1, [u2, v2] = d2;
  const den = x0 * (y1 - y2) + x1 * (y2 - y0) + x2 * (y0 - y1);
  if (Math.abs(den) < 1e-9) return;
  const a = (u0 * (y1 - y2) + u1 * (y2 - y0) + u2 * (y0 - y1)) / den;
  const b = (v0 * (y1 - y2) + v1 * (y2 - y0) + v2 * (y0 - y1)) / den;
  const c = (u0 * (x2 - x1) + u1 * (x0 - x2) + u2 * (x1 - x0)) / den;
  const d = (v0 * (x2 - x1) + v1 * (x0 - x2) + v2 * (x1 - x0)) / den;
  const e = (u0 * (x1 * y2 - x2 * y1) + u1 * (x2 * y0 - x0 * y2) + u2 * (x0 * y1 - x1 * y0)) / den;
  const f = (v0 * (x1 * y2 - x2 * y1) + v1 * (x2 * y0 - x0 * y2) + v2 * (x0 * y1 - x1 * y0)) / den;
  // expand clip triangle slightly to avoid hairline seams between the two halves
  const cx = (u0 + u1 + u2) / 3, cy = (v0 + v1 + v2) / 3;
  const ex = (p) => { const dx = p[0] - cx, dy = p[1] - cy, l = Math.hypot(dx, dy) || 1; return [p[0] + dx / l * 0.6, p[1] + dy / l * 0.6]; };
  const e0 = ex(d0), e1 = ex(d1), e2 = ex(d2);
  ctx.save();
  ctx.beginPath(); ctx.moveTo(e0[0], e0[1]); ctx.lineTo(e1[0], e1[1]); ctx.lineTo(e2[0], e2[1]); ctx.closePath(); ctx.clip();
  ctx.transform(a, b, c, d, e, f);
  ctx.drawImage(img, 0, 0);
  ctx.restore();
}
function drawPcOsOnGlass(alpha) {
  osHits = null; osGlassQuad = null;
  if (alpha <= 0.002) return;
  updateProj();
  const q = osGlassQuadScreen();
  if (!q) return;
  osGlassQuad = q;
  const img = osImg();
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.moveTo(q.tl[0], q.tl[1]); ctx.lineTo(q.tr[0], q.tr[1]); ctx.lineTo(q.br[0], q.br[1]); ctx.lineTo(q.bl[0], q.bl[1]); ctx.closePath();
  const top = Math.min(q.tl[1], q.tr[1]), bot = Math.max(q.bl[1], q.br[1]);
  const gx0 = Math.min(q.tl[0], q.bl[0]), gx1 = Math.max(q.tr[0], q.br[0]);
  const gw = Math.max(1, gx1 - gx0), gh = Math.max(1, bot - top);
  const isRect = Math.abs(q.tl[0] - q.bl[0]) < 2.2 && Math.abs(q.tr[0] - q.br[0]) < 2.2 && Math.abs(q.tl[1] - q.tr[1]) < 2.2 && Math.abs(q.bl[1] - q.br[1]) < 2.2;
  if (img) {
    ctx.save();
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "medium";
    if (isRect) {
      ctx.drawImage(img, gx0, top, gw, gh);
    } else {
      const S0 = [OS_SRC.x0, OS_SRC.y0], S1 = [OS_SRC.x1, OS_SRC.y0], S2 = [OS_SRC.x1, OS_SRC.y1], S3 = [OS_SRC.x0, OS_SRC.y1];
      ctx.clip();
      osTri(img, S0, S1, S2, q.tl, q.tr, q.br);
      osTri(img, S0, S2, S3, q.tl, q.br, q.bl);
    }
    ctx.restore();
  } else {
    ctx.fillStyle = "rgb(16,20,44)"; ctx.fill();
  }
  // Pre-baked CRT overlay (scanlines + phosphor vignette + faint glass sheen) composited in 1 drawImage
  ctx.save();
  if (!isRect) ctx.clip();
  ctx.drawImage(getCrtOverlay(gw, gh), gx0, top, gw, gh);
  ctx.restore();
  ctx.restore();

  // Projected hit rects for the 6 tiles + X
  osHits = {};
  for (const key of Object.keys(OS_BOX)) {
    const [x0, y0, x1, y1, lab] = OS_BOX[key];
    const pts = [osMap(q, x0, y0), osMap(q, x1, y0), osMap(q, x1, y1), osMap(q, x0, y1)];
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const rx = Math.min(...xs), ry = Math.min(...ys);
    osHits[key] = { x: rx, y: ry, w: Math.max(...xs) - rx, h: Math.max(...ys) - ry, lab };
    if (key === "pcClose") {
      // Pass 5: the pulled-back PC_CAM shrinks the X; pad its tap target (invisible) so it stays easy to tap on phones
      const c = osHits[key], padX = Math.max(0, (22 - c.w) / 2), padY = Math.max(0, (22 - c.h) / 2);
      osHits[key] = { x: c.x - padX, y: c.y - padY, w: c.w + 2 * padX, h: c.h + 2 * padY, lab };
    }
  }
}
function osHighlight(r, isPressed, rad) {
  ctx.save();
  const rr2 = Math.min(rad, r.w / 2, r.h / 2);
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(r.x, r.y, r.w, r.h, rr2); else ctx.rect(r.x, r.y, r.w, r.h);
  ctx.fillStyle = isPressed ? "rgba(255,255,255,0.20)" : "rgba(255,244,200,0.10)"; ctx.fill();
  ctx.strokeStyle = isPressed ? "rgba(255,255,255,0.75)" : "rgba(255,240,190,0.55)"; ctx.lineWidth = isPressed ? 1.6 : 1.2; ctx.stroke();
  ctx.restore();
}
// Called by ft() instead of vk() while REAL_APT is active: draws the zoomed 3D CRT + live desktop on its glass
function drawPcDesktop(g, frameTick, isNightFlag, litFlag, doorOpenFlag, powerOnFlag, wObj) {
  pcDesktopOn = true;
  if (!camAnim && view !== "pcZoom") { cam = { ...PC_CAM }; view = "pcZoom"; }
  const ok = draw(g, frameTick, isNightFlag, litFlag, doorOpenFlag, powerOnFlag);
  if (!wObj) return ok;
  wObj.monitor = { x: 0, y: 0, w: LW, h: LH };
  wObj.pcPay = null; wObj.pcBills = null; wObj.pcData = null;
  wObj.dskUp = null; wObj.dskDown = null; wObj.dskTrack = null; wObj.dskThumb = null; wObj.dskView = null;
  wObj.back = null;
  const live = osHits && pcUiAlpha() > 0.6 && !camAnim;
  for (const key of ["pcBank", "pcTrader", "pcSets", "pcStores", "pcNet", "pcOther", "pcClose"]) {
    wObj[key] = live ? { ...osHits[key] } : null;
  }
  if (live) {
    wObj.pcGlass = osGlassQuad ? { x: Math.min(osGlassQuad.tl[0], osGlassQuad.bl[0]), y: Math.min(osGlassQuad.tl[1], osGlassQuad.tr[1]), w: Math.abs(osGlassQuad.tr[0] - osGlassQuad.tl[0]), h: Math.abs(osGlassQuad.bl[1] - osGlassQuad.tl[1]) } : null;
    let pressedFn = null, nlFn = null;
    try { pressedFn = pressed; } catch (_) {}
    try { nlFn = nl; } catch (_) {}
    ctx.save();
    for (const key of ["pcBank", "pcTrader", "pcSets", "pcStores", "pcNet", "pcOther", "pcClose"]) {
      const r = osHits[key];
      const pr_ = pressedFn ? !!pressedFn(key) : false;
      if (pr_) osHighlight(r, true, key === "pcClose" ? 2 : 5);
    }
    ctx.restore();
    wObj.d6 = { bank: wObj.pcBank, trader: wObj.pcTrader, sets: wObj.pcSets, stores: wObj.pcStores, net: wObj.pcNet, other: wObj.pcOther, close: wObj.pcClose };
  }
  return ok;
}


// =========================================================================
// Pass 7: Tactile 3D Wall Calendar (Swappable 12-Month Pictures + Interactive Grid)
// =========================================================================
// Swappable 12-month image config map (0 = January .. 11 = December).
// Set any entry to an image URL, relative path, or data URI (or call setCalendarMonthImage(monthIndex, src))
// to replace that month's picture. Leave null to render the built-in generic seasonal illustration.
const CALENDAR_MONTH_IMAGES = (window.YDTB_CALENDAR_MONTH_IMAGES && typeof window.YDTB_CALENDAR_MONTH_IMAGES === "object")
  ? window.YDTB_CALENDAR_MONTH_IMAGES
  : {
      0: null, 1: null, 2: null, 3: null, 4: null, 5: null,
      6: null, 7: null, 8: null, 9: null, 10: null, 11: null
    };
window.YDTB_CALENDAR_MONTH_IMAGES = CALENDAR_MONTH_IMAGES;

const CAL_MONTH_NAMES = [
  "JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE",
  "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"
];
const CAL_MONTH_SHORT = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];
const CAL_WEEKDAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

const CAL_W = 768, CAL_H = 1200;          // calendar layout units (hit-testing & drawing coordinates)
const CAL_TEX_SCALE = 1.5;                 // Pass 10: 1152x1800 texture for razor-sharp text
const calInitDate = new Date();
let calYear = calInitDate.getFullYear();
let calMonth = calInitDate.getMonth(); // 0..11
let calSelected = null; // { y, m, d } or null
const calNotes = {};    // "YYYY-M-D" -> string hook for future in-game calendar events
const calImgCache = new Map(); // src -> { img, loaded, failed }
let calCanvas = null;
let calDirty = true;
let calVer = 0;
let calLastSharpKey = "";
let calProjCv = null;
let calProjCrop = null; // Pass 1b: tight device-pixel crop {x, y, w, h, sx, sy} of the cached calendar composite
let calLastProjKey = "";
let calTexUploaded = false;
let calHits = null;

function calNoteKey(y, m, d) { return y + "-" + (m + 1) + "-" + d; }

function setCalendarMonthImage(monthIndex, src) {
  const m = ((Math.floor(Number(monthIndex)) % 12) + 12) % 12;
  CALENDAR_MONTH_IMAGES[m] = src || null;
  if (src && !calImgCache.has(src)) {
    const entry = { img: new Image(), loaded: false, failed: false };
    if (/^https?:/i.test(src)) entry.img.crossOrigin = "anonymous";
    entry.img.onload = () => { entry.loaded = true; calDirty = true; ensureCalendarTexture(true); };
    entry.img.onerror = () => { entry.failed = true; calDirty = true; };
    entry.img.src = src;
    calImgCache.set(src, entry);
  }
  calDirty = true;
  ensureCalendarTexture(true);
  return true;
}
window.setCalendarMonthImage = setCalendarMonthImage;

function setCalendarNote(year, monthIndex, day, text) {
  const k = calNoteKey(year, monthIndex, day);
  if (text == null || text === "") delete calNotes[k];
  else calNotes[k] = String(text);
  calDirty = true;
  ensureCalendarTexture(true);
}

function drawGenericMonthArt(g, m, x, y, w, h) {
  g.save();
  g.beginPath(); g.rect(x, y, w, h); g.clip();
  const grad = (c0, c1, c2) => {
    const gr = g.createLinearGradient(x, y, x, y + h);
    gr.addColorStop(0, c0);
    if (c2) { gr.addColorStop(0.55, c1); gr.addColorStop(1, c2); }
    else gr.addColorStop(1, c1);
    return gr;
  };
  const pine = (px, py, s, col) => {
    g.fillStyle = col;
    for (let k = 0; k < 3; k++) {
      const ty = py - s * (0.35 + k * 0.28);
      const tw = s * (0.44 - k * 0.10);
      g.beginPath(); g.moveTo(px, ty - s * 0.34); g.lineTo(px - tw, ty + s * 0.08); g.lineTo(px + tw, ty + s * 0.08); g.closePath(); g.fill();
    }
    g.fillStyle = "#3c2a1e";
    g.fillRect(px - s * 0.06, py - s * 0.26, s * 0.12, s * 0.26);
  };
  const hill = (yBase, amp, freq, phase, col) => {
    g.fillStyle = col;
    g.beginPath(); g.moveTo(x, y + h);
    for (let px = 0; px <= w; px += 12) {
      const py = y + yBase + Math.sin(px * freq + phase) * amp + Math.cos(px * freq * 0.55 - phase) * (amp * 0.45);
      g.lineTo(x + px, py);
    }
    g.lineTo(x + w, y + h); g.closePath(); g.fill();
  };

  if (m === 0) {
    // January: Crisp snowy hills & evergreens
    g.fillStyle = grad("#7fa4c4", "#c6d9e8", "#e9eff2"); g.fillRect(x, y, w, h);
    g.fillStyle = "rgba(255,252,240,0.85)"; g.beginPath(); g.arc(x + w * 0.78, y + h * 0.24, 34, 0, Math.PI * 2); g.fill();
    hill(h * 0.62, 22, 0.008, 0.4, "#bfd1df");
    hill(h * 0.74, 18, 0.010, 2.1, "#e6edf2");
    for (const [fx, fy, sc] of [[0.14,0.82,115],[0.26,0.86,95],[0.68,0.80,105],[0.82,0.86,125]]) pine(x + w*fx, y + h*fy, sc, "#304b44");
    g.fillStyle = "rgba(255,255,255,0.75)";
    for (let i = 0; i < 36; i++) {
      g.beginPath(); g.arc(x + ((i*97)%w), y + ((i*53)%Math.floor(h*0.72)), 2 + (i%3), 0, Math.PI*2); g.fill();
    }
  } else if (m === 1) {
    // February: Cozy winter sunset over frozen lake
    g.fillStyle = grad("#4d3f64", "#c97a7e", "#f0bf8a"); g.fillRect(x, y, w, h);
    g.fillStyle = "#fce4b4"; g.beginPath(); g.arc(x + w * 0.50, y + h * 0.52, 42, 0, Math.PI * 2); g.fill();
    hill(h * 0.58, 24, 0.009, 1.1, "#5c4d68");
    g.fillStyle = grad("#b88e9b", "#8a7894"); g.fillRect(x, y + h * 0.64, w, h * 0.36);
    g.fillStyle = "rgba(252,228,180,0.45)";
    for (let r = 0; r < 6; r++) g.fillRect(x + w*0.38 + r*8, y + h*0.68 + r*18, w*0.24 - r*16, 6);
    hill(h * 0.86, 14, 0.012, 3.0, "#3b3144");
  } else if (m === 2) {
    // March: Early spring rolling green hills & budding trees
    g.fillStyle = grad("#8ec1dc", "#d4e8ee", "#eef3e6"); g.fillRect(x, y, w, h);
    g.fillStyle = "rgba(255,255,255,0.8)";
    for (const [cx, cy, r] of [[0.22,0.22,28],[0.27,0.20,34],[0.33,0.23,24],[0.72,0.26,26],[0.78,0.24,32]]) {
      g.beginPath(); g.arc(x + w*cx, y + h*cy, r, 0, Math.PI*2); g.fill();
    }
    hill(h * 0.60, 22, 0.007, 0.2, "#87ad74");
    hill(h * 0.75, 18, 0.010, 1.9, "#699357");
    for (const [tx, ty] of [[0.20,0.78],[0.76,0.74]]) {
      g.fillStyle = "#5c4432"; g.fillRect(x + w*tx - 5, y + h*ty - 48, 10, 56);
      g.fillStyle = "#7ba65b"; g.beginPath(); g.arc(x + w*tx, y + h*ty - 64, 34, 0, Math.PI*2); g.fill();
      g.fillStyle = "#98be74"; g.beginPath(); g.arc(x + w*tx + 18, y + h*ty - 56, 24, 0, Math.PI*2); g.fill();
    }
  } else if (m === 3) {
    // April: Cherry blossom branch & soft spring sky
    g.fillStyle = grad("#a9cde4", "#dcebf4", "#f5eae8"); g.fillRect(x, y, w, h);
    hill(h * 0.78, 16, 0.008, 0.8, "#94b58c");
    g.strokeStyle = "#5a3d31"; g.lineWidth = 10; g.lineCap = "round";
    g.beginPath(); g.moveTo(x - 10, y + h * 0.36); g.quadraticCurveTo(x + w * 0.34, y + h * 0.26, x + w * 0.72, y + h * 0.42); g.stroke();
    g.lineWidth = 6;
    g.beginPath(); g.moveTo(x + w * 0.32, y + h * 0.31); g.quadraticCurveTo(x + w * 0.46, y + h * 0.16, x + w * 0.62, y + h * 0.18); g.stroke();
    const blossoms = [[0.14,0.33],[0.24,0.29],[0.34,0.28],[0.44,0.22],[0.54,0.18],[0.62,0.19],[0.48,0.34],[0.58,0.38],[0.68,0.41],[0.73,0.42]];
    for (const [bx, by] of blossoms) {
      g.fillStyle = "#f4b9c8"; g.beginPath(); g.arc(x + w*bx, y + h*by, 18, 0, Math.PI*2); g.fill();
      g.fillStyle = "#fce0e7"; g.beginPath(); g.arc(x + w*bx + 6, y + h*by - 5, 11, 0, Math.PI*2); g.fill();
    }
    g.fillStyle = "#f4b9c8";
    for (let i = 0; i < 18; i++) {
      g.beginPath(); g.ellipse(x + ((i*113)%w), y + h*0.42 + ((i*71)%Math.floor(h*0.48)), 6, 3.5, i*0.5, 0, Math.PI*2); g.fill();
    }
  } else if (m === 4) {
    // May: Sunlit meadow & wildflowers
    g.fillStyle = grad("#69a9d8", "#b5d9ee", "#e9f2e4"); g.fillRect(x, y, w, h);
    g.fillStyle = "#fff1a8"; g.beginPath(); g.arc(x + w * 0.82, y + h * 0.20, 32, 0, Math.PI * 2); g.fill();
    hill(h * 0.58, 22, 0.007, 1.5, "#7fae60");
    hill(h * 0.72, 16, 0.009, 0.3, "#5f9345");
    const flCols = ["#f5d24c", "#f08585", "#ffffff", "#c49ce8"];
    for (let i = 0; i < 34; i++) {
      g.fillStyle = flCols[i % flCols.length];
      g.beginPath(); g.arc(x + 24 + ((i * 79) % (w - 48)), y + h * 0.70 + ((i * 43) % Math.floor(h * 0.26)), 5, 0, Math.PI * 2); g.fill();
    }
  } else if (m === 5) {
    // June: Calm coastal beach & golden sun
    g.fillStyle = grad("#5ea5d9", "#b7dff0", "#f8e4b8"); g.fillRect(x, y, w, h);
    g.fillStyle = "#ffdf78"; g.beginPath(); g.arc(x + w * 0.74, y + h * 0.28, 38, 0, Math.PI * 2); g.fill();
    g.fillStyle = grad("#3c8cb8", "#57a6c4"); g.fillRect(x, y + h * 0.56, w, h * 0.22);
    g.strokeStyle = "rgba(255,255,255,0.6)"; g.lineWidth = 4;
    for (let r = 0; r < 3; r++) {
      g.beginPath(); g.moveTo(x + 40 + r*90, y + h*(0.62 + r*0.05)); g.lineTo(x + 170 + r*110, y + h*(0.62 + r*0.05)); g.stroke();
    }
    hill(h * 0.76, 12, 0.006, 0.9, "#e6cfa0");
  } else if (m === 6) {
    // July: Summer twilight sky & subtle fireworks
    g.fillStyle = grad("#172342", "#2b3d6b", "#5c4d6e"); g.fillRect(x, y, w, h);
    const bursts = [[0.28, 0.34, 62, "#ffd972"], [0.68, 0.28, 54, "#ff8b7b"], [0.50, 0.44, 42, "#8ce2ff"]];
    for (const [bx, by, br, col] of bursts) {
      g.strokeStyle = col; g.lineWidth = 3;
      for (let a = 0; a < 14; a++) {
        const ang = (a / 14) * Math.PI * 2;
        g.beginPath(); g.moveTo(x + w*bx + Math.cos(ang)*10, y + h*by + Math.sin(ang)*10);
        g.lineTo(x + w*bx + Math.cos(ang)*br, y + h*by + Math.sin(ang)*br); g.stroke();
      }
    }
    hill(h * 0.78, 16, 0.009, 2.2, "#192033");
  } else if (m === 7) {
    // August: Golden late-summer wheat hills & warm sun
    g.fillStyle = grad("#6ea4c9", "#e0c892", "#f2b872"); g.fillRect(x, y, w, h);
    g.fillStyle = "#ffe6a0"; g.beginPath(); g.arc(x + w * 0.30, y + h * 0.46, 44, 0, Math.PI * 2); g.fill();
    hill(h * 0.60, 20, 0.008, 0.5, "#c4964c");
    hill(h * 0.74, 16, 0.010, 2.4, "#d8ac58");
    g.strokeStyle = "#b58434"; g.lineWidth = 2.5;
    for (let i = 0; i < 42; i++) {
      const gx = x + 16 + i * (w - 32) / 41;
      g.beginPath(); g.moveTo(gx, y + h); g.quadraticCurveTo(gx + 6, y + h*0.85, gx + 10, y + h*0.76); g.stroke();
    }
  } else if (m === 8) {
    // September: Crisp early autumn hillside with amber & rust foliage
    g.fillStyle = grad("#7ca4c4", "#d6d7d2", "#eddcc2"); g.fillRect(x, y, w, h);
    hill(h * 0.60, 22, 0.008, 1.3, "#b86b3a");
    hill(h * 0.76, 18, 0.010, 0.1, "#984f2c");
    const trees = [[0.18,0.74,"#d98436"],[0.32,0.78,"#c45232"],[0.74,0.72,"#e0a43b"],[0.86,0.78,"#b8492e"]];
    for (const [tx, ty, col] of trees) {
      g.fillStyle = "#4d3324"; g.fillRect(x + w*tx - 5, y + h*ty - 40, 10, 48);
      g.fillStyle = col; g.beginPath(); g.arc(x + w*tx, y + h*ty - 56, 36, 0, Math.PI*2); g.fill();
    }
  } else if (m === 9) {
    // October: Harvest moon over quiet autumn field & simple pumpkins
    g.fillStyle = grad("#272b45", "#5c4a63", "#b87454"); g.fillRect(x, y, w, h);
    g.fillStyle = "#fae0a2"; g.beginPath(); g.arc(x + w * 0.68, y + h * 0.30, 46, 0, Math.PI * 2); g.fill();
    hill(h * 0.68, 18, 0.008, 0.7, "#3b2c32");
    hill(h * 0.80, 12, 0.010, 2.0, "#2b2024");
    for (const [px, py, pr] of [[0.24, 0.84, 26], [0.35, 0.87, 20], [0.76, 0.85, 24]]) {
      g.fillStyle = "#d96a26"; g.beginPath(); g.ellipse(x + w*px, y + h*py, pr*1.2, pr*0.9, 0, 0, Math.PI*2); g.fill();
      g.fillStyle = "#4f6332"; g.fillRect(x + w*px - 3, y + h*py - pr - 6, 6, 12);
    }
  } else if (m === 10) {
    // November: Misty layered mountains & evergreens at dusk
    g.fillStyle = grad("#6a7d94", "#a8b4c0", "#d4cbc0"); g.fillRect(x, y, w, h);
    hill(h * 0.48, 34, 0.009, 0.4, "#748394");
    hill(h * 0.62, 26, 0.011, 2.2, "#566373");
    hill(h * 0.76, 18, 0.008, 1.0, "#3d4752");
    for (const [fx, fy, sc] of [[0.14,0.88,100],[0.24,0.92,80],[0.80,0.88,105]]) pine(x + w*fx, y + h*fy, sc, "#283238");
  } else {
    // December: Snowy cozy cabin with warm lit window nestled in evergreens
    g.fillStyle = grad("#243959", "#4f6f94", "#b8cde0"); g.fillRect(x, y, w, h);
    g.fillStyle = "#f4f2de"; g.beginPath(); g.arc(x + w * 0.22, y + h * 0.22, 26, 0, Math.PI * 2); g.fill();
    hill(h * 0.66, 20, 0.008, 0.9, "#cddce8");
    hill(h * 0.78, 14, 0.010, 2.5, "#eaf1f6");
    // Cozy cabin
    const cx = x + w * 0.54, cy = y + h * 0.75;
    g.fillStyle = "#5c3d28"; g.fillRect(cx - 54, cy - 48, 108, 56);
    g.fillStyle = "#dce6ef";
    g.beginPath(); g.moveTo(cx - 68, cy - 44); g.lineTo(cx, cy - 92); g.lineTo(cx + 68, cy - 44); g.closePath(); g.fill();
    g.fillStyle = "#ffd670"; g.fillRect(cx - 28, cy - 32, 22, 22); g.fillRect(cx + 8, cy - 32, 22, 22);
    for (const [fx, fy, sc] of [[0.16,0.84,110],[0.30,0.82,95],[0.78,0.82,115],[0.88,0.87,95]]) pine(x + w*fx, y + h*fy, sc, "#244038");
  }
  g.restore();
}

function renderCalendarCanvas() {
  if (!calCanvas) {
    calCanvas = document.createElement("canvas");
    calCanvas.width = Math.round(CAL_W * CAL_TEX_SCALE);
    calCanvas.height = Math.round(CAL_H * CAL_TEX_SCALE);
  }
  const g = calCanvas.getContext("2d");
  g.setTransform(CAL_TEX_SCALE, 0, 0, CAL_TEX_SCALE, 0, 0);
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = "high";

  // Matte heavy cream paper background
  g.fillStyle = "#f2ead8";
  g.fillRect(0, 0, CAL_W, CAL_H);

  // Subtle paper border
  g.strokeStyle = "#cfc3aa";
  g.lineWidth = 6;
  g.strokeRect(10, 10, CAL_W - 20, 580);
  g.strokeRect(10, 610, CAL_W - 20, 580);

  // ---- TOP HALF (0..600): Swappable Monthly Picture Page ----
  // Top hanging grommet hole ring
  g.fillStyle = "#5a4632";
  g.beginPath(); g.arc(CAL_W / 2, 34, 10, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#b58d3e"; g.lineWidth = 4;
  g.beginPath(); g.arc(CAL_W / 2, 34, 13, 0, Math.PI * 2); g.stroke();

  // Framed picture mat
  const picX = 42, picY = 66, picW = CAL_W - 84, picH = 468;
  g.fillStyle = "#e6dcc6";
  g.fillRect(picX - 8, picY - 8, picW + 16, picH + 16);
  g.strokeStyle = "#b8aa90";
  g.lineWidth = 3;
  g.strokeRect(picX - 8, picY - 8, picW + 16, picH + 16);

  // Draw custom month image if configured & loaded, otherwise generic seasonal art
  const customSrc = CALENDAR_MONTH_IMAGES[calMonth];
  let drewCustom = false;
  if (customSrc && typeof customSrc === "string") {
    let entry = calImgCache.get(customSrc);
    if (!entry) {
      entry = { img: new Image(), loaded: false, failed: false };
      if (/^https?:/i.test(customSrc)) entry.img.crossOrigin = "anonymous";
      entry.img.onload = () => { entry.loaded = true; calDirty = true; ensureCalendarTexture(true); };
      entry.img.onerror = () => { entry.failed = true; calDirty = true; };
      entry.img.src = customSrc;
      calImgCache.set(customSrc, entry);
    }
    if (entry.loaded && entry.img.naturalWidth > 0) {
      const iw = entry.img.naturalWidth, ih = entry.img.naturalHeight;
      const scale = Math.max(picW / iw, picH / ih);
      const sw = picW / scale, sh = picH / scale;
      const sx = (iw - sw) * 0.5, sy = (ih - sh) * 0.5;
      g.drawImage(entry.img, sx, sy, sw, sh, picX, picY, picW, picH);
      drewCustom = true;
    }
  }
  if (!drewCustom) {
    drawGenericMonthArt(g, calMonth, picX, picY, picW, picH);
  }

  // Crisp inner picture border
  g.strokeStyle = "rgba(52,40,28,0.42)";
  g.lineWidth = 3;
  g.strokeRect(picX, picY, picW, picH);

  // Subtle caption centered under picture mat
  g.fillStyle = "#6c5d49";
  // Pass 16: un-scrunched caption: slightly larger lining-figure sans with open letter-spacing, centered
  // both ways in the band between the picture mat bottom and the spiral binding.
  g.font = "600 23px 'Liberation Sans', 'Noto Sans', Arial, sans-serif";
  g.textAlign = "center";
  g.textBaseline = "alphabetic";
  try { g.letterSpacing = "3px"; } catch (_) {}
  {
    const cap = CAL_MONTH_NAMES[calMonth] + "   •   " + calYear;
    const mt = g.measureText(cap);
    const bandMid = 558;
    g.fillText(cap, CAL_W / 2 + (mt.actualBoundingBoxLeft - mt.actualBoundingBoxRight) / 2, bandMid + (mt.actualBoundingBoxAscent - mt.actualBoundingBoxDescent) / 2);
  }
  try { g.letterSpacing = "0px"; } catch (_) {}

  // Spiral binding punch holes along fold (top & bottom page edges)
  for (let i = 0; i < 14; i++) {
    const hx = 46 + (CAL_W - 92) * (i / 13);
    g.fillStyle = "#2b231b";
    g.beginPath(); g.arc(hx, 586, 6, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(hx, 614, 6, 0, Math.PI * 2); g.fill();
  }

  // ---- BOTTOM HALF (600..1200): Interactive Month Header & Date Grid ----
  // Header bar (deep classic burgundy)
  const hdrX = 34, hdrY = 634, hdrW = 700, hdrH = 68;
  g.fillStyle = "#842c24";
  g.fillRect(hdrX, hdrY, hdrW, hdrH);
  g.strokeStyle = "#5c1d17";
  g.lineWidth = 3;
  g.strokeRect(hdrX, hdrY, hdrW, hdrH);

  // Prev (<) and Next (>) buttons — dead-centered arrows inside their plated boxes
  const drawNavBtn = (bx, by, bw, bh, sym) => {
    g.fillStyle = "#641e18";
    g.fillRect(bx, by, bw, bh);
    g.strokeStyle = "#e8d8ba";
    g.lineWidth = 2.5;
    g.strokeRect(bx, by, bw, bh);
    g.fillStyle = "#f7efe0";
    g.font = "bold 40px 'Liberation Sans', Arial, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "alphabetic";
    const mt = g.measureText(sym);
    g.fillText(sym, bx + bw / 2 + (mt.actualBoundingBoxLeft - mt.actualBoundingBoxRight) / 2, by + bh / 2 + (mt.actualBoundingBoxAscent - mt.actualBoundingBoxDescent) / 2);
  };
  drawNavBtn(44, 642, 74, 52, "<");
  drawNavBtn(650, 642, 74, 52, ">");

  // Month & Year title — dead-centered in header bar
  g.fillStyle = "#f7efe0";
  // Pass 16: lining-numeral sans so the "2026" digits share one cap-height baseline (Georgia used old-style figures)
  g.font = "bold 37px 'Liberation Sans', 'Noto Sans', Arial, sans-serif";
  g.textAlign = "center";
  g.textBaseline = "alphabetic";
  try { g.letterSpacing = "1.5px"; } catch (_) {}
  {
    const ttl = CAL_MONTH_NAMES[calMonth] + " " + calYear;
    const mt = g.measureText(ttl);
    g.fillText(ttl, CAL_W / 2 + (mt.actualBoundingBoxLeft - mt.actualBoundingBoxRight) / 2, hdrY + hdrH / 2 + (mt.actualBoundingBoxAscent - mt.actualBoundingBoxDescent) / 2);
  }
  try { g.letterSpacing = "0px"; } catch (_) {}

  // Weekday header row (SUN..SAT)
  const gx0 = 34, gy0 = 750, gw = 700, gh = 396;
  const colW = gw / 7;
  // Pass 12 fix #2: dynamic 5- vs 6-row grid (no wasted empty 6th row on 5-week months)
  const nRows = Math.max(4, Math.ceil((new Date(calYear, calMonth, 1).getDay() + new Date(calYear, calMonth + 1, 0).getDate()) / 7));
  const rowH = gh / nRows;
  g.fillStyle = "#e7dec9";
  g.fillRect(gx0, 708, gw, 42);
  g.strokeStyle = "#c4b69d";
  g.lineWidth = 2;
  g.strokeRect(gx0, 708, gw, 42);
  g.font = "bold 22px monospace";
  g.textAlign = "center";
  g.textBaseline = "middle";
  for (let c = 0; c < 7; c++) {
    g.fillStyle = (c === 0 || c === 6) ? "#96332a" : "#3b3127";
    g.fillText(CAL_WEEKDAYS[c], gx0 + (c + 0.5) * colW, 729);
  }

  // Date grid background & weekend tint
  g.fillStyle = "#faf5e8";
  g.fillRect(gx0, gy0, gw, gh);
  g.fillStyle = "rgba(134, 46, 38, 0.045)";
  g.fillRect(gx0, gy0, colW, gh);
  g.fillRect(gx0 + colW * 6, gy0, colW, gh);

  // Compute real calendar layout for (calYear, calMonth) using game clock xo() when available
  const firstDow = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const nowD = (typeof xo === "function") ? xo() : new Date();
  const isRealMonth = (calYear === nowD.getFullYear() && calMonth === nowD.getMonth());
  const todayNum = nowD.getDate();

  for (let d = 1; d <= daysInMonth; d++) {
    const idx = firstDow + d - 1;
    const c = idx % 7, r = Math.floor(idx / 7);
    const cx = gx0 + c * colW, cy = gy0 + r * rowH;
    const isToday = isRealMonth && d === todayNum;
    const isSel = calSelected && calSelected.y === calYear && calSelected.m === calMonth && calSelected.d === d;
    const hasNote = !!calNotes[calNoteKey(calYear, calMonth, d)];
    const bills = getCalendarBillsForDay(calYear, calMonth, d);
    const hasBill = bills.length > 0;

    if (isSel) {
      g.fillStyle = "rgba(218, 162, 54, 0.28)";
      g.fillRect(cx + 2, cy + 2, colW - 4, rowH - 4);
      g.strokeStyle = "#b5791b";
      g.lineWidth = 3.5;
      g.strokeRect(cx + 3, cy + 3, colW - 6, rowH - 6);
    }

    // Pass 12 fix #4: ALL day numbers share the same size & same upper-cell vertical position
    const numY = cy + rowH * 0.30;
    g.fillStyle = isToday ? "#b8241c" : ((c === 0 || c === 6) ? "#8c352c" : "#2e261e");
    g.font = "bold 36px 'Liberation Sans', Arial, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "alphabetic";
    {
      const mt = g.measureText(String(d));
      const asc = mt.actualBoundingBoxAscent, dsc = mt.actualBoundingBoxDescent;
      g.fillText(String(d), cx + colW / 2 + (mt.actualBoundingBoxLeft - mt.actualBoundingBoxRight) / 2, numY + (asc - dsc) / 2);
    }

    // Pass 12 fix #3: red hand-drawn circle centered dead on today's number, clear gap above the pill
    if (isToday) {
      g.save();
      const rx = 30, ry = Math.min(23, rowH * 0.30 - 1);
      g.strokeStyle = "#c42b23";
      g.lineWidth = 4.0;
      g.lineCap = "round";
      g.beginPath();
      g.ellipse(cx + colW / 2, numY, rx, ry, -0.06, 0.25, Math.PI * 2 + 0.05);
      g.stroke();
      g.lineWidth = 2.0;
      g.beginPath();
      g.ellipse(cx + colW / 2 + 0.8, numY - 0.6, rx + 1.8, ry + 1.4, 0.04, 0.9, Math.PI * 1.75);
      g.stroke();
      g.restore();
    }

    // Pass 12 fix #1: tall, bold, crisp sans-serif bill pills (RENT / ELEC / FREE)
    if (hasBill) {
      const b = bills[0];
      const ph = Math.min(32, rowH * 0.40);
      const pw = 88;
      const px = cx + (colW - pw) / 2;
      const py = cy + rowH - ph - 6;
      let bg = b.kind === "rent" ? "#9e3a22" : "#1e5f8a";
      let tag = b.kind === "rent" ? "RENT" : "ELEC";
      if (b.free) { bg = "#2f7a4c"; tag = "FREE"; }
      else if (b.paid) { bg = "#2f6e49"; tag = "PAID"; }
      else if (b.overdue) { bg = "#b8201a"; tag += " !"; }
      g.save();
      g.fillStyle = bg;
      g.beginPath();
      if (g.roundRect) g.roundRect(px, py, pw, ph, 7); else g.rect(px, py, pw, ph);
      g.fill();
      g.strokeStyle = "rgba(255,250,238,0.35)";
      g.lineWidth = 1.5;
      g.stroke();
      g.fillStyle = "#fffaf0";
      g.textAlign = "center";
      g.textBaseline = "alphabetic";
      let fs = 24;
      g.font = "900 " + fs + "px 'Liberation Sans', Arial, sans-serif";
      let mt = g.measureText(tag);
      while (mt.width > pw - 12 && fs > 14) { fs -= 1; g.font = "900 " + fs + "px 'Liberation Sans', Arial, sans-serif"; mt = g.measureText(tag); }
      const asc = mt.actualBoundingBoxAscent, dsc = mt.actualBoundingBoxDescent;
      g.fillText(tag, px + pw / 2 + (mt.actualBoundingBoxLeft - mt.actualBoundingBoxRight) / 2, py + ph / 2 + (asc - dsc) / 2);
      g.restore();
    } else if (hasNote) {
      g.fillStyle = "#b85c28";
      g.beginPath(); g.arc(cx + colW / 2, cy + rowH - 10, 4.5, 0, Math.PI * 2); g.fill();
    }
  }

  // Crisp grid lines
  g.strokeStyle = "#c4b69d";
  g.lineWidth = 2.2;
  g.strokeRect(gx0, gy0, gw, gh);
  for (let c = 1; c < 7; c++) {
    g.beginPath(); g.moveTo(gx0 + c * colW, gy0); g.lineTo(gx0 + c * colW, gy0 + gh); g.stroke();
  }
  for (let r = 1; r < nRows; r++) {
    g.beginPath(); g.moveTo(gx0, gy0 + r * rowH); g.lineTo(gx0 + gw, gy0 + r * rowH); g.stroke();
  }

  // Cleanly centered plated Footer Bar (shows exact tapped Rent/Electric bill amount & status, or month billing legend)
  const rentAmt = (typeof z0 === "number") ? z0 : 100;
  const elecAmt = (typeof H1 === "number") ? H1 : 10;
  let footTxt = "RENT (SUN) $" + rentAmt + "   ·   ELEC (WED/SAT) $" + elecAmt + "   ·   TAP DAY";
  let footBg = "#e7dec9", footFg = "#4a3c2d";
  if (calSelected && calSelected.y === calYear && calSelected.m === calMonth) {
    const k = calNoteKey(calSelected.y, calSelected.m, calSelected.d);
    const isT = isRealMonth && calSelected.d === todayNum;
    const selBills = getCalendarBillsForDay(calSelected.y, calSelected.m, calSelected.d);
    const dateHdr = CAL_MONTH_SHORT[calMonth] + " " + calSelected.d;
    if (selBills.length > 0) {
      const parts = selBills.map(b => {
        const name = b.kind === "rent" ? "RENT" : "ELECTRIC";
        if (b.free) return name + " FREE";
        if (b.paid) return name + " PAID ($" + (b.full || b.price || 0) + ")";
        if (b.overdue) return name + " OVERDUE $" + b.price;
        if (b.early) return name + " DUE $" + (b.full || b.price) + " (EARLY $" + b.price + ")";
        return name + " DUE $" + b.price;
      });
      footTxt = dateHdr + "  •  " + parts.join(" / ");
      if (selBills.some(b => b.overdue)) { footBg = "#f4d6d2"; footFg = "#8f1b16"; }
      else if (selBills.every(b => b.paid || b.free)) { footBg = "#d7eadc"; footFg = "#1f5a38"; }
      else { footBg = "#efe2c6"; footFg = "#5e2c16"; }
    } else if (calNotes[k]) {
      footTxt = dateHdr + ", " + calYear + "  •  " + calNotes[k].slice(0, 36);
    } else if (isT) {
      footTxt = dateHdr + ", " + calYear + "  •  TODAY  •  NO BILLS DUE";
    } else {
      footTxt = dateHdr + ", " + calYear + "  •  NO BILLS DUE";
    }
  }
  g.fillStyle = footBg;
  g.fillRect(34, 1152, 700, 34);
  g.strokeStyle = "#c4b69d";
  g.lineWidth = 2;
  g.strokeRect(34, 1152, 700, 34);
  g.fillStyle = footFg;
  g.font = "bold 21px 'Liberation Sans', Arial, sans-serif";
  g.textAlign = "center";
  g.textBaseline = "alphabetic";
  {
    const mt = g.measureText(footTxt);
    g.fillText(footTxt, CAL_W / 2 + (mt.actualBoundingBoxLeft - mt.actualBoundingBoxRight) / 2, 1169 + (mt.actualBoundingBoxAscent - mt.actualBoundingBoxDescent) / 2);
  }

  calDirty = false;
  calVer++;
  calLastSharpKey = "";
  calLastProjKey = "";
  calLastSig = calStateSig();
  return calCanvas;
}

let calLastSig = "";
function getCalendarBillsForDay(y, m, d) {
  const iso = y + "-" + String(m + 1).padStart(2, "0") + "-" + String(d).padStart(2, "0");
  try {
    if (typeof X2 === "function") {
      const info = X2(iso);
      if (info && Array.isArray(info.items) && info.items.length > 0) return info.items;
      // For dates strictly before move-in (wi) or first rent (hf) when browsing past months, show standard cycle preview
      const dtObj = new Date(y, m, d);
      const dow = dtObj.getDay();
      const moveIn = (typeof wi === "function") ? wi() : null;
      const firstRent = (typeof hf === "function") ? hf() : null;
      if (dow === 0 && firstRent && dtObj < firstRent) {
        const rentAmt = (typeof z0 === "number") ? z0 : 100;
        return [{ kind: "rent", iso, paid: false, early: false, overdue: false, due: false, price: rentAmt, full: rentAmt, free: false, label: "RENT CYCLE" }];
      }
      if ((dow === 3 || dow === 6) && moveIn && dtObj < moveIn) {
        const elecAmt = (typeof H1 === "number") ? H1 : 10;
        return [{ kind: "elec", iso, paid: false, early: false, overdue: false, due: false, price: elecAmt, full: elecAmt, free: false, label: "ELECTRIC CYCLE" }];
      }
      return [];
    }
  } catch (_) {}
  const dow = new Date(y, m, d).getDay();
  if (dow === 0) return [{ kind: "rent", iso, paid: false, early: true, overdue: false, due: false, price: 100, full: 100, free: false, label: "RENT DUE" }];
  if (dow === 3 || dow === 6) return [{ kind: "elec", iso, paid: false, early: true, overdue: false, due: false, price: 10, full: 10, free: false, label: "PAY ELECTRIC" }];
  return [];
}
function calStateSig() {
  let rp = 0, ep = 0, td = "";
  try {
    if (typeof ao === "object" && ao) {
      rp = Array.isArray(ao.rentPaid) ? ao.rentPaid.length : 0;
      ep = Array.isArray(ao.elecPaid) ? ao.elecPaid.length : 0;
    }
    if (typeof xo === "function" && typeof we === "function") td = we(xo());
  } catch (_) {}
  const sel = calSelected ? (calSelected.y + "-" + calSelected.m + "-" + calSelected.d) : "";
  return calYear + "|" + calMonth + "|" + sel + "|" + rp + "|" + ep + "|" + td;
}



// ---------- Pass 22: Showcase Interactive Corkboard (back-right 45-deg chamfer wall) ----------
const CORK = { u0: 0.14, u1: 0.86, yBot: 1.10, yTop: 2.18 };
const CORK_N = [-Math.SQRT1_2, 0, -Math.SQRT1_2];
function brPt(u, y, off) {
  return [XB + (XW - XB) * u + CORK_N[0] * (off || 0), y, ZB + (ZCH - ZB) * u + CORK_N[2] * (off || 0)];
}
const CORK_MID_U = (CORK.u0 + CORK.u1) * 0.5;
const CORK_CX = XB + (XW - XB) * CORK_MID_U + CORK_N[0] * 0.02;
const CORK_CZ = ZB + (ZCH - ZB) * CORK_MID_U + CORK_N[2] * 0.02;
const CORK_CAM = { x: CORK_CX + CORK_N[0] * 0.91, y: (CORK.yBot + CORK.yTop) * 0.5 - 0.035, z: CORK_CZ + CORK_N[2] * 0.91, yaw: Math.PI / 4, pitch: 0 };
// ---------- v128 WIP: 3D Card Album shelf + sealed pack end table (back-left chamfer wall) ----------
const ALB = (window.REAL_APT_SCENE && window.REAL_APT_SCENE.ALBUM_SPOT) || {
  chamLen: Math.hypot(XW - XB, ZB - ZCH), shelfU0: 0.05, shelfU1: 0.49, shelfY: 1.38, shelfDepth: 0.25,
  albU0: 0.15, albU1: 0.39, albH: 0.33, albBack: 0.035, albFront: 0.115,
  tableU0: 0.07, tableU1: 0.48, tableY: 0.64, tableDepth: 0.38
};
const ALB_N = [Math.SQRT1_2, 0, -Math.SQRT1_2];
const ALB_MID_U = ALB.albMidU != null ? ALB.albMidU : 0.27;
const ALB_HW = ALB.albHalfW != null ? ALB.albHalfW : 0.110;
const ALB_HH = ALB.albHalfH != null ? ALB.albHalfH : 0.185;
const ALB_HT = ALB.albHalfT != null ? ALB.albHalfT : 0.026;
const ALB_LEAN = ALB.albLean != null ? ALB.albLean : 0.20;
const ALB_REST_OFF = ALB.albRestOff != null ? ALB.albRestOff : 0.088;
const ALB_REST_Y = ALB.shelfY + ALB_HW * Math.cos(ALB_LEAN) + ALB_HT * Math.sin(ALB_LEAN);
const ALB_MID_Y = ALB_REST_Y;
const ALBUM_REST_POSE = (() => {
  const p = blPt(ALB_MID_U, ALB_REST_Y, ALB_REST_OFF);
  return { x: p[0], y: p[1], z: p[2], yaw: -Math.PI / 4, pitch: ALB_LEAN, roll: Math.PI / 2 };
})();
const ALBUM_CAM = (() => {
  const c = blPt(ALB_MID_U, ALB_REST_Y + 0.01, ALB_REST_OFF + 0.03);
  return { x: c[0] + ALB_N[0] * 0.82, y: ALB_REST_Y + 0.02, z: c[2] + ALB_N[2] * 0.82, yaw: -Math.PI / 4, pitch: -0.02 };
})();
// v131 WIP cp5: closest transition distance (album center, along camera forward).
// Front cover sits ALB_HT (0.026) nearer: depth 0.1737 -> cover projects 251.0 x 422.2 vs full-size leather 252 x 420.5.
// v131 WIP cp7: bring the close pose a little nearer so the 3D cover fully covers the 2D leather outer box.
// Leather outer box in img_001_album_flip (source px / 2): x 17.5..270.5 (253.0), y 44.0..467.5 (423.5), center y 255.75.
// Front-cover depth 0.1665 projects 261.9 x 440.4, about 3.5% larger than that leather box, and stays above NEAR 0.06.
const ALBUM_CLOSE_DIST = 0.1925;
const ALBUM_CLOSE_UP = 0.25 * (ALBUM_CLOSE_DIST - 0.026) / ((288 * 0.5) / Math.tan(72 * Math.PI / 180 * 0.5));
function albumClosePose(Bz, dz) {
  const up = ALBUM_CLOSE_UP;
  return { x: cam.x + Bz.f[0] * dz + Bz.u[0] * up, y: cam.y + Bz.f[1] * dz + Bz.u[1] * up, z: cam.z + Bz.f[2] * dz + Bz.u[2] * up, yaw: cam.yaw, pitch: -cam.pitch, roll: 0 };
}
let albumAnim = null;
let albumFadeAlpha = 0;
let albumApproachP = 0;
function easeInOutCubic(t) {
  t = clamp(t, 0, 1);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}
function lerpAngleShort(a, b, t) {
  let d = ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
  return a + d * t;
}
function albumScreenName() {
  try {
    if (window.__DTB6 && typeof window.__DTB6.L === "function") return window.__DTB6.L();
  } catch (_) {}
  return null;
}
function finishAlbumAnimIfDue(now) {
  if (!albumAnim || albumAnim.previewP != null) return;
  const t = now || performance.now();
  if (t - albumAnim.t0 < (albumAnim.dur || 1280) + 80) return;
  // v131 WIP cp6: if a frame never reached the normal completion branch, finish the transition so room taps work again
  computeAlbumPose(t);
}
function recoverAlbumZoomIfRoomScreen() {
  // v131 WIP cp6: albumZoom left on the room screen blocks album taps while look-drag still works
  if (view !== "albumZoom" || albumAnim) return;
  const scr = albumScreenName();
  if (scr && scr !== "albums" && scr !== "albumView") {
    view = "room";
    albumApproachP = 0;
    albumFadeAlpha = 0;
    window.__ydtbAlbumRoomMatch = false;
  }
}
function computeAlbumPose(now) {
  if (!albumAnim) {
    albumFadeAlpha = 0;
    // v131 WIP cp4: while the opened album screen is up, hold the 3D album at its closest transition pose
    if (view === "albumZoom") {
      const Bz = basis(cam);
      const dz = ALBUM_CLOSE_DIST;
      return albumClosePose(Bz, dz);
    }
    return ALBUM_REST_POSE;
  }
  const an = albumAnim;
  let rawP;
  if (an.previewP != null) {
    rawP = clamp(an.previewP, 0, 1);
  } else {
    const dtMs = Math.max(0, (now || performance.now()) - an.t0);
    const prog = clamp(dtMs / an.dur, 0, 1);
    rawP = an.dir > 0 ? prog : (1 - prog);
    const ce = easeInOutCubic(prog);
    cam.x = lerp(an.camFrom.x, an.camTo.x, ce);
    cam.y = lerp(an.camFrom.y, an.camTo.y, ce);
    cam.z = lerp(an.camFrom.z, an.camTo.z, ce);
    cam.yaw = lerpAngleShort(an.camFrom.yaw, an.camTo.yaw, ce);
    cam.pitch = lerp(an.camFrom.pitch, an.camTo.pitch, ce);
    roomLook.yaw = roomLook.targetYaw = wrapAngle(cam.yaw);
    roomLook.pitch = roomLook.targetPitch = clamp(cam.pitch, ROOM_PITCH_MIN, ROOM_PITCH_MAX);
    if (prog >= 1 && !an.doneCalled) {
      an.doneCalled = true;
      if (an.dir > 0) {
        view = "albumZoom";
        albumFadeAlpha = 0;
        albumApproachP = 1;
        albumAnim = null;
        albumScreenOpen();
      } else {
        albumFadeAlpha = 0;
        albumAnim = null;
        view = "room";
      }
      // v131 WIP cp6: keep the close pose on the completion frame so the 3D album does not snap back to the shelf
      if (an.dir > 0) return albumClosePose(basis(cam), ALBUM_CLOSE_DIST);
      return ALBUM_REST_POSE;
    }
  }
  const e = easeInOutCubic(rawP);
  const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
  const fx = sy * cp, fy = sp, fz = cy * cp;
  const zoomP = easeInOutCubic(clamp((rawP - 0.62) / 0.38, 0, 1));
  const dist = lerp(0.45, ALBUM_CLOSE_DIST, zoomP);
  // v131 WIP cp5: nudge the close pose up so the cover center lands on the full-size leather center (y 254.25, 1.75 px above screen center)
  const closeUp = ALBUM_CLOSE_UP * zoomP;
  const tx = cam.x + fx * dist - sy * sp * closeUp;
  const ty = cam.y + fy * dist + cp * closeUp;
  const tz = cam.z + fz * dist - cy * sp * closeUp;
  const liftArc = 0.065 * Math.sin(Math.PI * e);
  const px = lerp(ALBUM_REST_POSE.x, tx, e);
  const py = lerp(ALBUM_REST_POSE.y, ty, e) + liftArc;
  const pz = lerp(ALBUM_REST_POSE.z, tz, e);
  const yaw = lerpAngleShort(ALBUM_REST_POSE.yaw, cam.yaw, e);
  const pitch = lerp(ALBUM_REST_POSE.pitch, -cam.pitch, e);
  const roll = lerp(ALBUM_REST_POSE.roll, 0, e);
  // v131 WIP cp4: no early fade-to-dark; the album UI crossfades in over the final approach (see drawAlbumRoomOverlay)
  albumFadeAlpha = 0;
  albumApproachP = rawP;
  return { x: px, y: py, z: pz, yaw, pitch, roll };
}
const PACK_MID_U = (ALB.tableU0 + ALB.tableU1) * 0.5;
const PACK_CAM = (() => {
  const c = blPt(PACK_MID_U, ALB.tableY, ALB.tableDepth * 0.5);
  return { x: c[0] + ALB_N[0] * 0.95, y: 1.22, z: c[2] + ALB_N[2] * 0.95, yaw: -Math.PI / 4, pitch: -0.50 };
})();
let roomToast = null;
const PACK_HELD_KEY = "glassdrop.live121.v51.packHeld";
function heldPackCount() {
  try {
    const n = +localStorage.getItem(PACK_HELD_KEY);
    return Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 0;
  } catch (_) { return 0; }
}
function albumScreenPoly() {
  const du = (ALB_HH + 0.015) / ALB.chamLen;
  const o = ALB_REST_OFF + ALB_HT + 0.012;
  return screenPoly([
    blPt(ALB_MID_U - du, ALB.shelfY - 0.012, o), blPt(ALB_MID_U + du, ALB.shelfY - 0.012, o),
    blPt(ALB_MID_U + du, ALB.shelfY + ALB_HW * 2 + 0.018, o), blPt(ALB_MID_U - du, ALB.shelfY + ALB_HW * 2 + 0.018, o)
  ]);
}
function packScreenPoly() {
  const d = ALB.tableDepth;
  return screenPoly([
    blPt(ALB.tableU0, ALB.tableY - 0.10, d + 0.01), blPt(ALB.tableU1, ALB.tableY - 0.10, d + 0.01),
    blPt(ALB.tableU1, ALB.tableY + 0.17, d + 0.01), blPt(ALB.tableU1, ALB.tableY + 0.17, 0.0),
    blPt(ALB.tableU0, ALB.tableY + 0.17, 0.0), blPt(ALB.tableU0, ALB.tableY + 0.17, d + 0.01)
  ]);
}
function hitAlbum3D(p) {
  if (view !== "room" || camAnim || albumAnim || !p) return false;
  const sp = albumScreenPoly();
  return !!(sp && pointInPoly(p.x, p.y, sp));
}
function hitPackTable(p) {
  if (view !== "room" || camAnim || albumAnim || !p) return false;
  if (hitAlbum3D(p)) return false;
  const sp = packScreenPoly();
  return !!(sp && pointInPoly(p.x, p.y, sp));
}
function albumScreenOpen() {
  try {
    // v131 WIP cp3: game-core lives in a separate IIFE after the modular split, so call its bridge.
    if (typeof window.__ydtbOpenAlbumScreen === "function") {
      window.__ydtbOpenAlbumScreen();
      return;
    }
    if (typeof l0 !== "undefined") l0 = true;
    if (typeof Il !== "undefined") Il = null;
    if (typeof Nn !== "undefined") Nn = 0;
    if (typeof Ut !== "undefined") Ut = null;
    window.__ydtbAlbumFadeInT0 = performance.now();
    if (typeof Wl === "function") Wl("iris", "albums", { focus: null });
    else if (typeof L !== "undefined") L = "albums";
  } catch (e) { console.warn("album open", e); }
}
function packScreenOpen() {
  try {
    if (typeof Hy === "function") Hy("apartment");
  } catch (e) { console.warn("pack open", e); }
}
function openAlbumFromRoom() {
  if (view !== "room" || camAnim || albumAnim) return false;
  clearRoomPan();
  // v131 WIP cp9: every room open starts on the closed 2D front cover (Page 0), including the arrival crossfade
  try { if (typeof window.__ydtbAlbumCoverReset === "function") window.__ydtbAlbumCoverReset(); } catch (_) {}
  try { if (typeof Cr === "function") { if (typeof dt === "number" && dt < 1) dt = 1; Cr("albumOpen", 0.85); } } catch (_) {}
  albumAnim = {
    dir: 1,
    t0: performance.now(),
    dur: 1280,
    camFrom: { ...cam },
    camTo: { ...ALBUM_CAM },
    doneCalled: false,
    previewP: null
  };
  return true;
}
function previewAlbumGrab(p) {
  const cp = clamp(p == null ? 0.52 : p, 0, 1);
  const sc = spotCam(currentSpot());
  const ce = easeInOutCubic(cp);
  cam.x = lerp(sc.x, ALBUM_CAM.x, ce);
  cam.y = lerp(sc.y, ALBUM_CAM.y, ce);
  cam.z = lerp(sc.z, ALBUM_CAM.z, ce);
  cam.yaw = lerpAngleShort(sc.yaw, ALBUM_CAM.yaw, ce);
  cam.pitch = lerp(sc.pitch, ALBUM_CAM.pitch, ce);
  albumAnim = { dir: 1, t0: performance.now(), dur: 1280, camFrom: { ...sc }, camTo: { ...ALBUM_CAM }, doneCalled: false, previewP: cp };
  return computeAlbumPose(performance.now());
}
function clearAlbumPreview() {
  albumAnim = null;
  albumFadeAlpha = 0;
}
function openPacksFromRoom() {
  if (view !== "room" || camAnim) return false;
  if (heldPackCount() <= 0) {
    roomToast = { txt: "NO PACKS - BUY SOME AT BONY CARDS", t0: performance.now() };
    sndTink(0.4);
    return true;
  }
  clearRoomPan();
  sndTink(0.5);
  startCam(PACK_CAM, "packZoom", () => { packScreenOpen(); });
  return true;
}
function albumHotspotAt(p) {
  if (hitAlbum3D(p)) return "album";
  if (hitPackTable(p)) return "packs";
  return null;
}
// Cat floor obstacle: end table footprint (oriented along the chamfer wall)
function inEndTableFootprint(x, z, pad) {
  pad = pad || 0;
  const dx = x + XW, dz = z - ZCH;
  const t = [Math.SQRT1_2, Math.SQRT1_2];
  const along = (dx * t[0] + dz * t[1]) / ALB.chamLen;
  const off = dx * ALB_N[0] + dz * ALB_N[2];
  const pu = pad / ALB.chamLen;
  return along >= ALB.tableU0 - pu && along <= ALB.tableU1 + pu && off >= -0.02 - pad && off <= ALB.tableDepth + pad;
}
function drawAlbumRoomOverlay(ctx) {
  // v131 WIP cp4: crossfade the matched album UI in over the last stretch of the approach, finishing right as the 3D album reaches full closeness
  // v131 WIP cp5: full-size album UI crossfades in over 75% -> 100% of the approach, finishing as the 3D album reaches full-size closeness
  // v131 WIP cp7: start that crossfade at 80% so the 3D album is closer to full size before the 2D binder fades in
  if (albumAnim && albumAnim.dir > 0 && albumApproachP > 0.80 && typeof window.__ydtbDrawAlbumMatched === "function") {
    const fp = clamp((albumApproachP - 0.80) / 0.20, 0, 1);
    const fe = fp * fp * fp * (fp * (fp * 6 - 15) + 10);
    try { window.__ydtbDrawAlbumMatched(fe); } catch (e) { console.warn("album match draw", e); }
  }
  // v131 WIP cp7: completion frame nulls albumAnim and switches L to "albums" before this overlay runs,
  // so the approach branch above skips and the bare 3D close-up flashes for one frame.
  // Draw the opaque matched album here only when this draw is NOT the opened-album screen's own backdrop
  // (that path draws the matched album itself, including the BACK fade-out at alpha < 1).
  if (!albumAnim && view === "albumZoom" && !window.__ydtbInAlbumRoomScreen && typeof window.__ydtbDrawAlbumMatched === "function") {
    try { window.__ydtbDrawAlbumMatched(1); } catch (e) { console.warn("album handoff draw", e); }
  }
  if (albumFadeAlpha > 0.005) {
    ctx.save();
    ctx.fillStyle = "rgba(18, 11, 8, " + clamp(albumFadeAlpha, 0, 1).toFixed(3) + ")";
    ctx.fillRect(0, 0, LW, LH);
    ctx.restore();
  }
  // live pack count badge above the stack (disabled while tuning)
  if (false && view === "room" && !camAnim) {
    const n = heldPackCount();
    const top = blPt(PACK_MID_U, ALB.tableY + 0.03 + Math.min(9, n) * 0.024 + 0.075, ALB.tableDepth * 0.52 + 0.10);
    const pp = proj(top);
    if (pp && pp.d > NEAR) {
      const txt = n > 0 ? "x" + n : "0";
      ctx.save();
      ctx.font = 'bold 4.6px "Silkscreen", monospace';
      const tw = ctx.measureText(txt).width;
      const bw = Math.max(10, Math.ceil(tw + 5)), bh = 7;
      const bx = Math.round(pp.x - bw / 2), by = Math.round(pp.y - bh / 2);
      ctx.fillStyle = "rgba(18,12,8,0.86)";
      ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 3); ctx.fill();
      ctx.strokeStyle = n > 0 ? "#f2c95a" : "#9a8c78"; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = n > 0 ? "#ffd968" : "#cfc3b0";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(txt, bx + bw / 2, by + bh / 2 + 0.5);
      ctx.restore();
    }
  }
  if (roomToast) {
    const dtMs = performance.now() - roomToast.t0;
    if (dtMs > 2800) roomToast = null;
    else {
      const alpha = dtMs > 2400 ? clamp(1 - (dtMs - 2400) / 400, 0, 1) : 1;
      ctx.save();
      ctx.globalAlpha = alpha;
      let fsz = 8.5;
      ctx.font = 'bold ' + fsz + 'px "Silkscreen", monospace';
      let tw = ctx.measureText(roomToast.txt).width;
      const maxTw = LW - 24;
      if (tw > maxTw - 20) { fsz = Math.max(5.8, fsz * ((maxTw - 20) / tw)); ctx.font = 'bold ' + fsz.toFixed(2) + 'px "Silkscreen", monospace'; tw = ctx.measureText(roomToast.txt).width; }
      const pw = Math.min(maxTw, Math.ceil(tw + 22)), ph = 26;
      const px = Math.round((LW - pw) * 0.5), py = Math.round(LH * 0.5 - ph / 2);
      ctx.fillStyle = "rgba(26,18,12,0.94)";
      ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 6); ctx.fill();
      ctx.strokeStyle = "#e8c272"; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.fillStyle = "#fff4dc";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(roomToast.txt, px + pw / 2, py + ph / 2 + 0.5);
      ctx.restore();
    }
  }
}
// Hover highlight effects removed everywhere per user preference
let corkNoteZoom = null;
let corkHandHover = false;
// v130 WIP Pass 1: id of the pinned item currently lifted off the board (hidden in the board texture).
function corkLiftHiddenId() {
  if (!corkNoteZoom) return "";
  if (corkNoteZoom.closing) {
    const q = (performance.now() - corkNoteZoom.closeT0) / 300;
    if (q >= 1) return "";
  }
  return corkNoteZoom.id;
}
let corkHandPicker = null;
let corkHandHits = null;
let corkToast = null;
let corkBoardPress = null;
function hitCorkboard(p) {
  const sp = screenPoly([brPt(CORK.u0, CORK.yBot, 0.038), brPt(CORK.u1, CORK.yBot, 0.038), brPt(CORK.u1, CORK.yTop, 0.038), brPt(CORK.u0, CORK.yTop, 0.038)]);
  return !!(sp && pointInPoly(p.x, p.y, sp));
}

// Live game-state bridge for the corkboard (100% parity with legacy profile corkboard)
function getCorkboardLiveState() {
  let hands = [{ id: "light", name: "LIGHT" }, { id: "brown", name: "BROWN" }, { id: "yellow", name: "YELLOW" }];
  let activeHandId = "light";
  let rank = 0, title = "ROOKIE", bosses = 0, checkpoint = 1, worthText = "W0";
  let goals = ["BEAT LEVEL 1", "BOSS AT LEVEL 10", "RANK 1 NEXT"];
  let tasks = [["BEAT LEVEL 1", false], ["COLLECT A CARD", false], ["BEAT A BOSS", false], ["SAVE 100 WORTH", false]];
  let getHandImg = () => null;
  let loadedHands = 0;
  try { if (typeof Oo !== "undefined" && Array.isArray(Oo) && Oo.length) hands = Oo; } catch (_) {}
  try { if (typeof xl !== "undefined" && xl) activeHandId = xl; } catch (_) {}
  try { if (typeof Vn !== "undefined") { rank = Vn | 0; bosses = Vn | 0; } } catch (_) {}
  try { if (typeof wc === "function") title = String(wc() || "ROOKIE"); } catch (_) {}
  try { if (typeof Ke !== "undefined") checkpoint = (Ke | 0) + 1; } catch (_) {}
  try { if (typeof ht !== "undefined" && typeof vn === "function") worthText = String(vn(ht)).replace(/₩/g, "W"); } catch (_) {}
  try { if (typeof v8 === "function") goals = v8(); } catch (_) {}
  try { if (typeof w8 === "function") tasks = w8(); } catch (_) {}
  try {
    if (typeof yb === "function") {
      getHandImg = (h) => {
        try {
          // Ensure recolored ramp cache H0 is warmed if B0 hasn't been called for this skin yet
          if (h && h.ramp && typeof H0 !== "undefined" && !H0[h.id] && typeof nk === "function" && typeof j !== "undefined" && j && j.hand_held) {
            const base = (typeof Ga !== "undefined" && Ga && Ga.hand_held) ? Ga.hand_held : j.hand_held;
            if (base && base.width) {
              H0[h.id] = H0[h.id] || {};
              H0[h.id].hand_held = nk(base, h.ramp);
            }
          }
          const im = yb(h);
          return (im && im.width && im.height) ? im : null;
        } catch (_) { return null; }
      };
      for (const h of hands) {
        const im = getHandImg(h);
        if (im && im.width) loadedHands++;
      }
    }
  } catch (_) {}
  const sig = activeHandId + "|" + rank + "|" + title + "|" + checkpoint + "|" + worthText + "|" + loadedHands + "|" + tasks.map((t) => (t[1] ? "1" : "0")).join("") + "|" + goals.join(",");
  return { hands, activeHandId, rank, title, bosses, checkpoint, worthText, goals, tasks, getHandImg, sig };
}

let corkTexCv = null, corkSharpCv = null, lastCorkSig = "";
function ensureCorkboardTexture(force) {
  const S0 = window.REAL_APT_SCENE;
  if (!S0 || !S0.makeCorkboardCanvas) return null;
  const st = getCorkboardLiveState();
  // v130 WIP Pass 1: while a pinned item is pulled close, the board texture omits it (it is drawn lifted).
  st.hideItem = corkLiftHiddenId();
  st.handHover = !!corkHandHover;
  const sig = st.sig + "|hide:" + (st.hideItem || "") + "|hov:" + (st.handHover ? 1 : 0);
  if (!force && corkTexCv && sig === lastCorkSig) return corkTexCv;
  corkTexCv = S0.makeCorkboardCanvas(st);
  lastCorkSig = sig;
  if (window.REAL_APT_GL && window.REAL_APT_GL.updateCorkboardTexture) {
    window.REAL_APT_GL.updateCorkboardTexture(corkTexCv);
  }
  return corkTexCv;
}

function selectCorkHand(id) {
  const st = getCorkboardLiveState();
  const h = st.hands.find((x) => x.id === id);
  if (!h) return false;
  try {
    if (typeof B0 === "function") B0(id);
  } catch (err) { console.error("cork B0", err); }
  try {
    if (typeof nd === "function") nd("cardPlace", "coin");
    else sndTink(0.65);
  } catch (_) { sndTink(0.65); }
  try { if (typeof R !== "undefined" && R) (R.menu = R.menu || []).push("cork>hand:" + id); } catch (_) {}
  corkToast = { txt: "HAND: " + h.name, t0: performance.now() };
  ensureCorkboardTexture(true);
  return true;
}

function corkQuad(off) {
  const fw = 0.044, wallLen = Math.hypot(XW - XB, ZCH - ZB), du = fw / wallLen;
  const ua = CORK.u0 + du, ub = CORK.u1 - du, ya = CORK.yBot + fw, yb = CORK.yTop - fw;
  const pts = [brPt(ua, yb, off), brPt(ub, yb, off), brPt(ub, ya, off), brPt(ua, ya, off)]; // tl, tr, br, bl
  const out = [];
  for (const p of pts) {
    const c = camSpace(p);
    if (c[2] < NEAR) return null;
    const q = projC(c);
    out.push([q.x, q.y]);
  }
  return out;
}

function corkBoardToScreenRect(rx, ry, rw, rh) {
  const Q = corkQuad(0.0145);
  const S0 = window.REAL_APT_SCENE;
  if (!Q || !S0 || !S0.CORK_LAYOUT) return null;
  const L0 = S0.CORK_LAYOUT;
  const u0 = rx / L0.W, u1 = (rx + rw) / L0.W;
  const v0 = ry / L0.H, v1 = (ry + rh) / L0.H;
  const x0 = Q[0][0] + (Q[1][0] - Q[0][0]) * u0;
  const x1 = Q[0][0] + (Q[1][0] - Q[0][0]) * u1;
  const y0 = Q[0][1] + (Q[2][1] - Q[0][1]) * v0;
  const y1 = Q[0][1] + (Q[2][1] - Q[0][1]) * v1;
  return { x: Math.min(x0, x1), y: Math.min(y0, y1), w: Math.abs(x1 - x0), h: Math.abs(y1 - y0) };
}

function getCorkboardHits() {
  updateProj();
  const Q = corkQuad(0.0145);
  const S0 = window.REAL_APT_SCENE;
  if (!Q || !S0 || !S0.CORK_LAYOUT) return null;
  const L0 = S0.CORK_LAYOUT;
  const hands = L0.hands.map((h) => ({ id: h.id, name: h.name, rect: corkBoardToScreenRect(h.x, h.y, h.w, h.h) }));
  const notes = {};
  for (const k in L0.notes) {
    const n = L0.notes[k];
    notes[k] = { id: n.id, label: n.label, rect: corkBoardToScreenRect(n.x, n.y, n.w, n.h) };
  }
  const perks = L0.perks.map((pk) => ({ i: pk.i, rect: corkBoardToScreenRect(pk.cx - pk.r, pk.cy - pk.r, pk.r * 2, pk.r * 2) }));
  return { quad: Q, hands, notes, perks, stepBack: stepBackRect ? { ...stepBackRect } : null };
}

// Corkboard Phase 1: Exact 3D ray-plane intersection from screen coordinates onto the physical 3D corkboard plane
function raycastCorkboard(p) {
  updateProj();
  const S0 = window.REAL_APT_SCENE;
  if (!S0 || !S0.CORK_LAYOUT) return null;
  const dx = (p.x - CX) / FX, dy = (CY - p.y) / FY, dz = 1.0;
  const rdx = B.r[0] * dx + B.u[0] * dy + B.f[0] * dz;
  const rdy = B.r[1] * dx + B.u[1] * dy + B.f[1] * dz;
  const rdz = B.r[2] * dx + B.u[2] * dy + B.f[2] * dz;
  const denom = rdx * CORK_N[0] + rdy * CORK_N[1] + rdz * CORK_N[2];
  if (Math.abs(denom) < 1e-6) return null;
  const fw = 0.044, wallLen = Math.hypot(XW - XB, ZCH - ZB), du = fw / wallLen;
  const ua = CORK.u0 + du, ub = CORK.u1 - du, ya = CORK.yBot + fw, yb = CORK.yTop - fw;
  const cOff = 0.014;
  const pTL = brPt(ua, yb, cOff), pTR = brPt(ub, yb, cOff), pBL = brPt(ua, ya, cOff);
  const t = ((pTL[0] - cam.x) * CORK_N[0] + (pTL[1] - cam.y) * CORK_N[1] + (pTL[2] - cam.z) * CORK_N[2]) / denom;
  if (t <= NEAR) return null;
  const hx = cam.x + rdx * t, hy = cam.y + rdy * t, hz = cam.z + rdz * t;
  const ux = pTR[0] - pTL[0], uy = pTR[1] - pTL[1], uz = pTR[2] - pTL[2];
  const vx = pBL[0] - pTL[0], vy = pBL[1] - pTL[1], vz = pBL[2] - pTL[2];
  const rx = hx - pTL[0], ry = hy - pTL[1], rz = hz - pTL[2];
  const u = (rx * ux + ry * uy + rz * uz) / (ux * ux + uy * uy + uz * uz);
  const v = (rx * vx + ry * vy + rz * vz) / (vx * vx + vy * vy + vz * vz);
  if (u < 0 || u > 1 || v < 0 || v > 1) return null;
  const L0 = S0.CORK_LAYOUT;
  return { u, v, cx: u * L0.W, cy: v * L0.H, world: [hx, hy, hz], t };
}

function handleCorkboardTap(p) {
  if (view !== "corkboard" || camAnim) return false;
  if (corkNoteZoom) {
    if (!corkNoteZoom.closing) {
      corkNoteZoom.closing = true;
      corkNoteZoom.closeT0 = performance.now();
      try { if (typeof nd === "function") nd("cardPlace"); else sndTink(0.45); } catch (_) { sndTink(0.45); }
    }
    return true;
  }
  const hit = raycastCorkboard(p);
  if (!hit) return false;
  const L0 = window.REAL_APT_SCENE.CORK_LAYOUT;
  const cx = hit.cx, cy = hit.cy;

  // 1. Pass 23: Tap featured Polaroid stack -> open full-screen scalable Hand Selector!
  const stk = L0.handStack || L0.hands[0];
  if (stk && cx >= stk.x - 52 && cx <= stk.x + stk.w + 52 && cy >= stk.y - 16 && cy <= stk.y + stk.h + 10) {
    return openHandPicker();
  }
  // 2. Perk slots 1..6
  for (const pk of L0.perks) {
    if (Math.hypot(cx - pk.cx, cy - pk.cy) <= pk.r + 10) {
      corkToast = { txt: "PERK SLOT " + (pk.i + 1) + ": LOCKED - PERKS COMING SOON", t0: performance.now() };
      sndTink(0.5);
      return true;
    }
  }
  // 3. Inspectable notes (Report Card, Tasks, Goals, Quests)
  for (const k in L0.notes) {
    const n = L0.notes[k];
    if (cx >= n.x && cx <= n.x + n.w && cy >= n.y && cy <= n.y + n.h) {
      ensureCorkboardTexture(false);
      corkNoteZoom = { id: n.id, label: n.label, rect: n, t0: performance.now(), srcCv: corkTexCv, eNow: 0 };
      corkToast = null;
      try { if (typeof nd === "function") nd("cardPick"); else sndTink(0.55); } catch (_) { sndTink(0.55); }
      return true;
    }
  }
  return false;
}

function openHandPicker() {
  const st = getCorkboardLiveState();
  const activeIdx = Math.max(0, st.hands.findIndex((x) => x.id === st.activeHandId));
  corkNoteZoom = null;
  corkHandPicker = { idx: activeIdx, t0: performance.now(), swipe: null };
  try { if (typeof nd === "function") nd("cardPick"); else sndTink(0.55); } catch (_) { sndTink(0.55); }
  return true;
}

function closeHandPicker() {
  if (!corkHandPicker) return false;
  corkHandPicker = null;
  corkHandHits = null;
  try { if (typeof nd === "function") nd("cardPlace"); else sndTink(0.45); } catch (_) { sndTink(0.45); }
  return true;
}

function stepHandPicker(delta) {
  if (!corkHandPicker) return false;
  const st = getCorkboardLiveState();
  const n = Math.max(1, st.hands.length);
  corkHandPicker.idx = ((corkHandPicker.idx + delta) % n + n) % n;
  sndTink(0.5);
  return true;
}

function handleHandPickerTap(p) {
  if (!corkHandPicker || !corkHandHits) return false;
  const st = getCorkboardLiveState();
  const h = st.hands[corkHandPicker.idx] || st.hands[0];
  if (corkHandHits.prev && hitRect(corkHandHits.prev, p)) return stepHandPicker(-1);
  if (corkHandHits.next && hitRect(corkHandHits.next, p)) return stepHandPicker(1);
  if (corkHandHits.equip && hitRect(corkHandHits.equip, p)) {
    if (h) selectCorkHand(h.id);
    return true;
  }
  if (corkHandHits.done && hitRect(corkHandHits.done, p)) return closeHandPicker();
  if (corkHandHits.pills) {
    for (const pl of corkHandHits.pills) {
      if (hitRect(pl.rect, p)) {
        corkHandPicker.idx = pl.idx;
        sndTink(0.5);
        return true;
      }
    }
  }
  // Pass 24: click-outside dismissal removed; only the dedicated DONE button closes the Polaroid hand selector
  return true;
}

function drawCorkHandPicker() {
  if (!corkHandPicker) return;
  const st = getCorkboardLiveState();
  const n = Math.max(1, st.hands.length);
  corkHandPicker.idx = ((corkHandPicker.idx % n) + n) % n;
  const hObj = st.hands[corkHandPicker.idx] || { id: "light", name: "LIGHT" };
  const isEq = hObj.id === st.activeHandId;
  const p = clamp((performance.now() - corkHandPicker.t0) / 220, 0, 1);
  const e = 1 - Math.pow(1 - p, 3);

  ctx.save();
  ctx.fillStyle = "rgba(8,7,11," + (0.88 * e).toFixed(3) + ")";
  ctx.fillRect(0, 0, LW, LH);

  ctx.globalAlpha = e;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillStyle = "#f5e3be";
  ctx.font = 'bold 11px "Silkscreen", monospace';
  ctx.fillText("CHOOSE YOUR HAND", LW * 0.5, 42);
  ctx.fillStyle = "#c9b38a";
  ctx.font = 'bold 8.5px "Silkscreen", monospace';
  ctx.fillText((corkHandPicker.idx + 1) + " / " + n, LW * 0.5, 59);

  const sc = 0.88 + 0.12 * e;
  const cw = Math.round(196 * sc), ch = Math.round(248 * sc);
  const cx = Math.round((LW - cw) * 0.5), cy = Math.round(78 + (248 - ch) * 0.5);

  // Corkboard Phase 1: subtle faint warm glow on selected/equipped Polaroid (Perf Pass 1 Fix 4: pre-baked glow sprite)
  if (isEq) {
    const gm = ctx.getTransform();
    const gScale = Math.max(1, Math.min(4, Math.hypot(gm.a, gm.b) || 2));
    const padG = 48;
    const gKey = cw + "x" + ch + "@" + gScale.toFixed(2);
    if (!drawCorkHandPicker._glowCv || drawCorkHandPicker._glowKey !== gKey) {
      const gcv = drawCorkHandPicker._glowCv || document.createElement("canvas");
      const gw = cw + padG * 2, gh = ch + padG * 2;
      gcv.width = Math.max(1, Math.round(gw * gScale));
      gcv.height = Math.max(1, Math.round(gh * gScale));
      const gg = gcv.getContext("2d");
      gg.setTransform(gScale, 0, 0, gScale, 0, 0);
      gg.clearRect(0, 0, gw, gh);
      gg.shadowColor = "rgba(255,224,154,0.34)";
      gg.shadowBlur = 28; gg.shadowOffsetX = 0; gg.shadowOffsetY = 0;
      gg.fillStyle = "rgba(255,248,232,0.18)";
      gg.beginPath(); gg.roundRect(padG, padG, cw, ch, 5); gg.fill();
      gg.shadowColor = "rgba(255,232,174,0.22)";
      gg.shadowBlur = 14;
      gg.beginPath(); gg.roundRect(padG, padG, cw, ch, 5); gg.fill();
      drawCorkHandPicker._glowCv = gcv;
      drawCorkHandPicker._glowKey = gKey;
      aptPerfStats.pickerGlowCacheMisses++;
    } else {
      aptPerfStats.pickerGlowCacheHits++;
    }
    ctx.drawImage(drawCorkHandPicker._glowCv, cx - padG, cy - padG, cw + padG * 2, ch + padG * 2);
  }
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.58)";
  ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
  ctx.fillStyle = "#fffaf0";
  ctx.beginPath(); ctx.roundRect(cx, cy, cw, ch, 5); ctx.fill();
  ctx.restore();

  // v130 WIP Pass 1: crisp glowing border — strong warm-gold glow on the equipped hand, a clear
  // lighter glow on the browsed/selectable hand so selection reads unmistakably.
  ctx.save();
  if (isEq) {
    ctx.shadowColor = "rgba(255,206,96,0.95)"; ctx.shadowBlur = 22;
    ctx.strokeStyle = "rgba(255,214,110,0.98)"; ctx.lineWidth = 3.2;
  } else {
    ctx.shadowColor = "rgba(255,226,150,0.75)"; ctx.shadowBlur = 14;
    ctx.strokeStyle = "rgba(255,228,160,0.85)"; ctx.lineWidth = 2.2;
  }
  ctx.beginPath(); ctx.roundRect(cx - 2, cy - 2, cw + 4, ch + 4, 7); ctx.stroke();
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = isEq ? "rgba(255,240,196,0.95)" : "rgba(255,236,190,0.70)";
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.roundRect(cx - 2, cy - 2, cw + 4, ch + 4, 7); ctx.stroke();

  const pad = Math.round(12 * sc);
  const wx = cx + pad, wy = cy + pad;
  const ww = cw - pad * 2, wh = Math.round(162 * sc);
  const bgP = ctx.createLinearGradient(wx, wy, wx, wy + wh);
  bgP.addColorStop(0, "#4e667e");
  bgP.addColorStop(1, "#253242");
  ctx.fillStyle = bgP;
  ctx.fillRect(wx, wy, ww, wh);

  const img = st.getHandImg(hObj);
  if (img && img.width && img.height) {
    ctx.save();
    ctx.beginPath(); ctx.rect(wx, wy, ww, wh); ctx.clip();
    const isc = Math.min(ww / (img.width * 0.52), wh / (img.height * 0.52)) * 0.94;
    const dw = img.width * 0.52 * isc, dh = img.height * 0.52 * isc;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, wx + (ww - dw) * 0.5, wy + wh - dh - wh * 0.05, dw, dh);
    ctx.restore();
  } else {
    const skinFill = hObj.id === "brown" ? "#8c5638" : hObj.id === "yellow" ? "#e8bd46" : "#e5b89a";
    ctx.fillStyle = skinFill;
    ctx.beginPath(); ctx.roundRect(wx + ww * 0.30, wy + wh * 0.28, ww * 0.40, wh * 0.52, 8); ctx.fill();
  }
  ctx.strokeStyle = "rgba(0,0,0,0.32)"; ctx.lineWidth = 1.2;
  ctx.strokeRect(wx, wy, ww, wh);

  const chinY = wy + wh, chinH = (cy + ch) - chinY;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillStyle = "#1c1008";
  const nameTxt = String(hObj.name || "HAND").toUpperCase() + " HAND";
  ctx.font = 'bold 12px "Silkscreen", monospace';
  if (ctx.measureText(nameTxt).width > cw - 18) ctx.font = 'bold 9.5px "Silkscreen", monospace';
  ctx.fillText(nameTxt, LW * 0.5, chinY + (isEq ? chinH * 0.32 : chinH * 0.50));

  if (isEq) {
    const bw = 106, bh = 18, bx = LW * 0.5 - bw * 0.5, by = chinY + chinH * 0.72 - bh * 0.5;
    ctx.fillStyle = "rgba(218,182,108,0.22)";
    ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 9); ctx.fill();
    ctx.strokeStyle = "rgba(184,142,66,0.48)"; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = "#6c4b14";
    ctx.font = 'bold 8px "Silkscreen", monospace';
    ctx.fillText("★ EQUIPPED", LW * 0.5, by + bh * 0.5 + 0.5);
  }

  const arrW = 32, arrH = 44, arrY = Math.round(cy + ch * 0.5 - arrH * 0.5);
  const prevR = { x: Math.max(6, cx - arrW - 8), y: arrY, w: arrW, h: arrH };
  const nextR = { x: Math.min(LW - arrW - 6, cx + cw + 8), y: arrY, w: arrW, h: arrH };
  for (const [r, sym] of [[prevR, "◀"], [nextR, "▶"]]) {
    ctx.fillStyle = "rgba(26,20,14,0.92)";
    ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 6); ctx.fill();
    ctx.strokeStyle = "rgba(232,192,112,0.85)"; ctx.lineWidth = 1.3; ctx.stroke();
    ctx.fillStyle = "#fff1d0";
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(sym, r.x + r.w * 0.5, r.y + r.h * 0.5 + 0.5);
  }

  const maxShow = Math.min(n, 5);
  const half = Math.floor(maxShow / 2);
  let startI = Math.max(0, Math.min(n - maxShow, corkHandPicker.idx - half));
  const pillW = Math.min(54, Math.floor((LW - 28 - (maxShow - 1) * 5) / maxShow));
  const pillH = 22;
  const totalStripW = maxShow * pillW + (maxShow - 1) * 5;
  const stripX0 = Math.round((LW - totalStripW) * 0.5);
  const stripY = cy + ch + 18;
  const pills = [];
  for (let k = 0; k < maxShow; k++) {
    const hi = startI + k;
    const item = st.hands[hi];
    const pr = { x: stripX0 + k * (pillW + 5), y: stripY, w: pillW, h: pillH };
    const isCur = hi === corkHandPicker.idx;
    const isAct = item && item.id === st.activeHandId;
    ctx.fillStyle = isCur ? "rgba(232,188,92,0.96)" : (isAct ? "rgba(86,66,34,0.90)" : "rgba(28,24,20,0.88)");
    ctx.beginPath(); ctx.roundRect(pr.x, pr.y, pr.w, pr.h, 5); ctx.fill();
    ctx.save();
    if (isCur || isAct) { ctx.shadowColor = isCur ? "rgba(255,214,110,0.95)" : "rgba(255,214,110,0.6)"; ctx.shadowBlur = isCur ? 12 : 7; }
    ctx.strokeStyle = isCur ? "#fff3cc" : (isAct ? "#f0cf86" : "rgba(200,180,144,0.45)");
    ctx.lineWidth = isCur ? 2 : (isAct ? 1.5 : 1);
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = isCur ? "#1c1208" : "#f4ead4";
    const lbl = String((item && item.name) || (hi + 1)).toUpperCase().slice(0, 7);
    ctx.font = 'bold 7px "Silkscreen", monospace';
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(lbl, pr.x + pr.w * 0.5, pr.y + pr.h * 0.5 + 0.5);
    pills.push({ idx: hi, rect: pr });
  }

  const eqW = 164, eqH = 30, eqX = Math.round((LW - eqW) * 0.5), eqY = stripY + pillH + 16;
  const eqR = { x: eqX, y: eqY, w: eqW, h: eqH };
  ctx.fillStyle = isEq ? "rgba(38,94,54,0.94)" : "rgba(44,30,12,0.96)";
  ctx.beginPath(); ctx.roundRect(eqR.x, eqR.y, eqR.w, eqR.h, 6); ctx.fill();
  ctx.strokeStyle = isEq ? "#8ef0a8" : "#f0c264"; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = isEq ? "#eaffef" : "#fff1cc";
  ctx.font = 'bold 9.5px "Silkscreen", monospace';
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(isEq ? "★ EQUIPPED" : "EQUIP THIS HAND", LW * 0.5, eqR.y + eqR.h * 0.5 + 0.5);

  const dnW = 112, dnH = 26, dnX = Math.round((LW - dnW) * 0.5), dnY = eqY + eqH + 12;
  const dnR = drawCenteredButton(dnX, dnY, dnW, dnH, "DONE", false);

  corkHandHits = { prev: prevR, next: nextR, equip: eqR, done: dnR, pills, card: { x: cx, y: cy, w: cw, h: ch } };
  ctx.restore();
}

function drawSharpCorkboard(ti, lightMix) {
  if (view !== "corkboard" || camAnim) return;
  // Corkboard Phase 1: True 3D WebGL2 close-up! Flat 2D screenshot overlay removed so the physical 3D corkboard,
  // 3D mitered wood frame, 3D pushpins, and live room lighting render directly on the chamfer wall.
  ensureCorkboardTexture(false);

  // Pass 23: Full-screen scalable Polaroid Hand Selector modal
  if (corkHandPicker) {
    drawCorkHandPicker();
  }

  // v130 WIP Pass 1: physical pull-close. The pinned paper itself lifts off the cork and comes toward
  // the camera (scales up, straightens, deeper shadow), with the board still visible behind it.
  // Clicking again / Escape / Back sets it back down onto its spot on the board.
  if (corkNoteZoom && corkTexCv) {
    const S0 = window.REAL_APT_SCENE;
    const L0 = S0 && S0.CORK_LAYOUT;
    const nr = corkNoteZoom.rect;
    if (L0 && nr) {
      const nowMs = performance.now();
      const pOpen = clamp((nowMs - corkNoteZoom.t0) / 420, 0, 1);
      let e = 1 - Math.pow(1 - pOpen, 3);
      if (corkNoteZoom.closing) {
        const q = clamp((nowMs - corkNoteZoom.closeT0) / 300, 0, 1);
        const eq = q * q * (3 - 2 * q);
        e = (corkNoteZoom.eClose != null ? corkNoteZoom.eClose : 1) * (1 - eq);
        if (q >= 1) { corkNoteZoom = null; }
      } else {
        corkNoteZoom.eClose = e;
      }
      if (corkNoteZoom) {
        corkNoteZoom.eNow = e;
        const src = corkNoteZoom.srcCv || corkTexCv;
        const kx = src.width / L0.W, ky = src.height / L0.H;
        // start pose: the item's own place on the 3D board
        const sr = corkBoardToScreenRect(nr.x, nr.y, nr.w, nr.h);
        // end pose: held up close, centered, as large as fits with margins
        const maxW = LW - 36, maxH = LH - 118;
        const fit = Math.min(maxW / nr.w, maxH / nr.h);
        const ew = nr.w * fit, eh = nr.h * fit;
        const ecx = LW * 0.5, ecy = (LH - 30) * 0.5;
        let scx, scy, sw0, sh0;
        if (sr) { scx = sr.x + sr.w * 0.5; scy = sr.y + sr.h * 0.5; sw0 = sr.w; sh0 = sr.h; }
        else { scx = ecx; scy = ecy; sw0 = ew * 0.4; sh0 = eh * 0.4; }
        const cx = scx + (ecx - scx) * e;
        const cy = scy + (ecy - scy) * e - Math.sin(Math.PI * e) * 6; // slight lift arc
        const dw = sw0 + (ew - sw0) * e;
        const dh = sh0 + (eh - sh0) * e;
        const rot = (nr.rot || 0) * (1 - e);

        ctx.save();
        // gentle warm dim of the board behind, keeps the cork visible so it reads as lifted off the board
        ctx.fillStyle = "rgba(14,9,5," + (0.46 * e).toFixed(3) + ")";
        ctx.fillRect(0, 0, LW, LH);

        ctx.translate(cx, cy);
        ctx.rotate(rot);
        // deeper contact shadow as the paper rises toward the camera
        ctx.save();
        ctx.shadowColor = "rgba(0,0,0," + (0.35 + 0.40 * e).toFixed(3) + ")";
        ctx.shadowBlur = 6 + 30 * e;
        ctx.shadowOffsetX = 2 + 8 * e;
        ctx.shadowOffsetY = 3 + 18 * e;
        ctx.fillStyle = "#f3ead6";
        ctx.beginPath(); ctx.roundRect(-dw * 0.5, -dh * 0.5, dw, dh, 3 + 3 * e); ctx.fill();
        ctx.restore();

        // clip to the paper itself (small margin keeps the pushpin head), so no cork screenshot border
        const mTop = 6, mSide = 2;
        ctx.save();
        ctx.beginPath();
        ctx.rect(-dw * 0.5 - mSide * (dw / nr.w), -dh * 0.5 - mTop * (dh / nr.h), dw + 2 * mSide * (dw / nr.w), dh + (mTop + mSide) * (dh / nr.h));
        ctx.clip();
        ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
        ctx.drawImage(src, nr.x * kx, nr.y * ky, nr.w * kx, nr.h * ky, -dw * 0.5, -dh * 0.5, dw, dh);
        // pushpin head sits slightly above the paper top on some notes: draw that thin strip too, masked to pin area
        ctx.restore();
        // subtle paper edge highlight so the lifted sheet reads as thick card stock
        ctx.strokeStyle = "rgba(255,250,236," + (0.25 + 0.35 * e).toFixed(3) + ")";
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.roundRect(-dw * 0.5 + 0.6, -dh * 0.5 + 0.6, dw - 1.2, dh - 1.2, 3); ctx.stroke();
        ctx.restore();

        if (e > 0.9 && !corkNoteZoom.closing) {
          const a = clamp((e - 0.9) / 0.1, 0, 1);
          ctx.save();
          ctx.globalAlpha = a;
          const bw = 184, bh = 24, bx = LW * 0.5 - bw * 0.5, by = LH - 40;
          ctx.fillStyle = "rgba(22,16,12,0.92)";
          ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 5); ctx.fill();
          ctx.strokeStyle = "rgba(232,196,128,0.85)"; ctx.lineWidth = 1.2;
          ctx.stroke();
          ctx.fillStyle = "#f7ead0";
          ctx.font = 'bold 8.5px "Silkscreen", monospace';
          ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillText("TAP ANYWHERE TO PUT BACK", LW * 0.5, by + bh * 0.5 + 0.5);
          ctx.restore();
        }
      }
    }
  }

  // Draw crisp centered feedback toast (Hand changed / Perk locked)
  if (corkToast) {
    const dtMs = performance.now() - corkToast.t0;
    if (dtMs > 3400) {
      corkToast = null;
    } else {
      const alpha = dtMs > 3000 ? clamp(1 - (dtMs - 3000) / 400, 0, 1) : 1;
      ctx.save();
      ctx.globalAlpha = alpha;
      const maxTw = LW - 24;
      let fsz = 8.5;
      ctx.font = 'bold ' + fsz + 'px "Silkscreen", monospace';
      let tw = ctx.measureText(corkToast.txt).width;
      if (tw > maxTw - 20) {
        fsz = Math.max(5.8, fsz * ((maxTw - 20) / tw));
        ctx.font = 'bold ' + fsz.toFixed(2) + 'px "Silkscreen", monospace';
        tw = ctx.measureText(corkToast.txt).width;
      }
      const pw = Math.min(maxTw, Math.ceil(tw + 22));
      const ph = 26;
      const px = Math.round((LW - pw) * 0.5), py = 18;
      ctx.fillStyle = "rgba(26,18,12,0.94)";
      ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 6); ctx.fill();
      ctx.strokeStyle = "#e8c272"; ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.fillStyle = "#fff4dc";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(corkToast.txt, LW * 0.5, py + ph * 0.5 + 0.5);
      ctx.restore();
    }
  }
}

// ---------- Pass 18: fine realistic glass water beads + subtle vertical wet rivulets ----------
const paneDrops = Array.from({ length: 54 }, (_, i) => ({
  u: hash2(i, 2.1), v: hash2(i, 4.4),
  r: 0.42 + Math.pow(hash2(i, 6.3), 1.6) * 0.88,
  sp: 0.008 + hash2(i, 8.8) * 0.036,
  ph: hash2(i, 9.9),
  riv: i < 16
}));
function drawWindowWeather(now, ti, rainMix, snowMix) {
  updateProj();
  const xi = XW + 0.125;
  const sp = screenPoly([[xi, WIN.y1 + 0.055, WIN.z1 + 0.048], [xi, WIN.y1 + 0.055, WIN.z2 - 0.048], [xi, WIN.y2 - 0.048, WIN.z2 - 0.048], [xi, WIN.y2 - 0.048, WIN.z1 + 0.048]]);
  if (!sp || sp.length < 3) return;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const q of sp) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
  if (x1 < 0 || x0 > LW || y1 < 0 || y0 > LH) return;
  const w = x1 - x0, h = y1 - y0;
  const t = now * 0.001;
  const day = clamp(ti.dayMix, 0, 1);
  ctx.save();
  ctx.beginPath(); ctx.moveTo(sp[0][0], sp[0][1]);
  for (let i = 1; i < sp.length; i++) ctx.lineTo(sp[i][0], sp[i][1]);
  ctx.closePath(); ctx.clip();
  if (rainMix > 0.5) {
    // moody wet-glass tint
    ctx.fillStyle = "rgba(40,52,70," + (0.10 + 0.06 * day).toFixed(3) + ")";
    ctx.fillRect(x0, y0, w, h);
    // Pass 21: 3D depth-layered rain streaks are rendered in WebGL2 MAT 18; keep fine glass beads + rivulets here
    // Pass 18: fine realistic glass water beads + subtle vertical wet rivulet trails
    const dropScale = Math.min(w / 145, 1.35);
    for (const d of paneDrops) {
      const slide = (d.ph + t * d.sp) % 1;
      const dx = x0 + d.u * w;
      const dy = y0 + ((d.v + slide * (d.riv ? 0.55 : 0.20)) % 1) * h;
      const rr = Math.max(0.45, d.r * dropScale);
      if (d.riv) {
        const trailLen = h * (0.045 + 0.055 * hash2(d.u * 31, d.v * 17));
        const tg = ctx.createLinearGradient(dx, dy - trailLen, dx, dy);
        tg.addColorStop(0, "rgba(200,220,242,0)");
        tg.addColorStop(1, "rgba(205,224,244," + (0.14 + 0.12 * day).toFixed(3) + ")");
        ctx.strokeStyle = tg;
        ctx.lineWidth = Math.max(0.45, rr * 0.65);
        ctx.beginPath();
        ctx.moveTo(dx, Math.max(y0, dy - trailLen));
        ctx.lineTo(dx + Math.sin(dy * 0.15 + d.ph * 6.28) * rr * 0.6, dy);
        ctx.stroke();
      }
      // soft shadow under bead
      ctx.fillStyle = "rgba(14,22,34,0.22)";
      ctx.beginPath(); ctx.ellipse(dx + rr * 0.18, dy + rr * 0.32, rr * 0.92, rr * 1.18, 0, 0, Math.PI * 2); ctx.fill();
      // translucent water lens body
      ctx.fillStyle = "rgba(186,210,236," + (0.16 + 0.14 * day).toFixed(3) + ")";
      ctx.beginPath(); ctx.ellipse(dx, dy, rr * 0.88, rr * 1.14, 0, 0, Math.PI * 2); ctx.fill();
      // crisp upper-left specular pinpoint
      ctx.fillStyle = "rgba(255,255,255," + (0.48 + 0.28 * day).toFixed(3) + ")";
      ctx.beginPath(); ctx.arc(dx - rr * 0.26, dy - rr * 0.36, Math.max(0.25, rr * 0.26), 0, Math.PI * 2); ctx.fill();
    }
    // condensation haze creeping up from the sill
    const cg = ctx.createLinearGradient(0, y1, 0, y0 + h * 0.55);
    cg.addColorStop(0, "rgba(206,220,236,0.22)"); cg.addColorStop(1, "rgba(206,220,236,0)");
    ctx.fillStyle = cg; ctx.fillRect(x0, y0, w, h);
  }
  if (snowMix > 0.5) {
    // cold bluish glass tint + frost creeping in from the frame edges
    ctx.fillStyle = "rgba(150,170,200," + (0.06 + 0.05 * day).toFixed(3) + ")";
    ctx.fillRect(x0, y0, w, h);
    // Pass 21: 3D multi-depth drifting snowflakes are rendered in WebGL2 MAT 18; keep delicate edge frost here
    const edge = Math.max(3, w * 0.10);
    const fg1 = ctx.createLinearGradient(0, y1, 0, y1 - edge * 1.6);
    fg1.addColorStop(0, "rgba(232,240,250,0.55)"); fg1.addColorStop(1, "rgba(232,240,250,0)");
    ctx.fillStyle = fg1; ctx.fillRect(x0, y1 - edge * 1.6, w, edge * 1.6);
    const fg2 = ctx.createLinearGradient(x0, 0, x0 + edge, 0);
    fg2.addColorStop(0, "rgba(232,240,250,0.35)"); fg2.addColorStop(1, "rgba(232,240,250,0)");
    ctx.fillStyle = fg2; ctx.fillRect(x0, y0, edge, h);
    const fg3 = ctx.createLinearGradient(x1, 0, x1 - edge, 0);
    fg3.addColorStop(0, "rgba(232,240,250,0.35)"); fg3.addColorStop(1, "rgba(232,240,250,0)");
    ctx.fillStyle = fg3; ctx.fillRect(x1 - edge, y0, edge, h);
  }
  ctx.restore();
}

// ---------- Pass 10: razor-sharp native-DPI calendar composite when zoomed into the calendar ----------
let calSharpCv = null;
function calPageQuad(y0w, y1w, off) {
  const { u0, u1 } = CAL;
  const pts = [blPt(u0, y1w, off), blPt(u1, y1w, off), blPt(u1, y0w, off), blPt(u0, y0w, off)]; // tl, tr, br, bl
  const out = [];
  for (const p of pts) {
    const c = camSpace(p);
    if (c[2] < NEAR) return null;
    const q = projC(c);
    out.push([q.x, q.y]);
  }
  return out;
}
// Map source triangle (s) onto destination triangle (d) with an affine transform (clip expanded to hide seams)
function calTri(img, s, d) {
  const [x0, y0] = s[0], [x1, y1] = s[1], [x2, y2] = s[2];
  const [u0, v0] = d[0], [u1, v1] = d[1], [u2, v2] = d[2];
  const den = x0 * (y1 - y2) + x1 * (y2 - y0) + x2 * (y0 - y1);
  if (Math.abs(den) < 1e-9) return;
  const a = (u0 * (y1 - y2) + u1 * (y2 - y0) + u2 * (y0 - y1)) / den;
  const b = (v0 * (y1 - y2) + v1 * (y2 - y0) + v2 * (y0 - y1)) / den;
  const c = (u0 * (x2 - x1) + u1 * (x0 - x2) + u2 * (x1 - x0)) / den;
  const dd = (v0 * (x2 - x1) + v1 * (x0 - x2) + v2 * (x1 - x0)) / den;
  const e = (u0 * (x1 * y2 - x2 * y1) + u1 * (x2 * y0 - x0 * y2) + u2 * (x0 * y1 - x1 * y0)) / den;
  const f = (v0 * (x1 * y2 - x2 * y1) + v1 * (x2 * y0 - x0 * y2) + v2 * (x0 * y1 - x1 * y0)) / den;
  const cx = (u0 + u1 + u2) / 3, cy = (v0 + v1 + v2) / 3;
  const ex = (p) => { const dx = p[0] - cx, dy = p[1] - cy, l = Math.hypot(dx, dy) || 1; return [p[0] + dx / l * 0.5, p[1] + dy / l * 0.5]; };
  const e0 = ex(d[0]), e1 = ex(d[1]), e2 = ex(d[2]);
  ctx.save();
  ctx.beginPath(); ctx.moveTo(e0[0], e0[1]); ctx.lineTo(e1[0], e1[1]); ctx.lineTo(e2[0], e2[1]); ctx.closePath(); ctx.clip();
  ctx.transform(a, b, c, dd, e, f);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0);
  ctx.restore();
}
function calPathQuad(q) {
  ctx.beginPath();
  ctx.moveTo(q[0][0], q[0][1]); ctx.lineTo(q[1][0], q[1][1]); ctx.lineTo(q[2][0], q[2][1]); ctx.lineTo(q[3][0], q[3][1]);
  ctx.closePath();
}
function drawSharpCalendar(ti, lightMix) {
  if (view !== "calendar" || camAnim || !calCanvas) {
    if (calProjCv && view !== "calendar" && calProjCv.width > 1) {
      calProjCv.width = 1; calProjCv.height = 1; calLastProjKey = "";
    }
    return;
  }
  updateProj();
  const { yBot, yMid, yTop } = CAL;
  const upQ = calPageQuad(yMid + 0.005, yTop, CAL.offTop);
  const loQ = calPageQuad(yBot, yMid - 0.005, CAL.offBot);
  if (!upQ || !loQ) return;

  // 1 & 2. Compute lighting tint + device-pixel scale; check full projected close-up cache first (Perf Pass 1 Fix 3)
  const day = clamp(ti.dayMix, 0, 1), dusk = clamp(ti.duskMix || 0, 0, 1), lit = clamp(lightMix, 0, 1);
  let tr = lerp(0.80, 1.0, day), tg = lerp(0.72, 0.985, day), tb = lerp(0.62, 0.955, day);
  tr = lerp(tr, 1.0, dusk * 0.5); tg = lerp(tg, 0.90, dusk * 0.5); tb = lerp(tb, 0.80, dusk * 0.5);
  const dim = lerp(0.46, 1.0, lit);
  tr *= dim; tg *= dim; tb *= dim;
  const trI = Math.round(tr * 255), tgI = Math.round(tg * 255), tbI = Math.round(tb * 255);

  const m = ctx.getTransform();
  const devScale = Math.max(0.5, Math.hypot(m.a, m.b) || 1);
  const pageWs = Math.max(Math.hypot(upQ[1][0] - upQ[0][0], upQ[1][1] - upQ[0][1]), Math.hypot(loQ[1][0] - loQ[0][0], loQ[1][1] - loQ[0][1]));
  const k = Math.min(CAL_TEX_SCALE, Math.max(1, (pageWs * devScale) / CAL_W * 1.02));
  const SW = Math.round(CAL_W * k), SH = Math.round(CAL_H * k);
  const cvHost = ctx.canvas;
  const pw = cvHost ? cvHost.width : Math.round(LW * devScale);
  const ph = cvHost ? cvHost.height : Math.round(LH * devScale);
  const sharpKey = calVer + "|" + SW + "x" + SH + "|" + trI + "," + tgI + "," + tbI;
  const projKey = sharpKey + "|" + pw + "x" + ph + "|" + cam.x.toFixed(4) + "," + cam.y.toFixed(4) + "," + cam.z.toFixed(4) + "," + cam.yaw.toFixed(4) + "," + cam.pitch.toFixed(4) + "|" + Math.round(lit * 100) + "," + Math.round(day * 100);

  if (calProjCv && calProjCrop && calLastProjKey === projKey && calProjCrop.pw === pw && calProjCrop.ph === ph &&
      calProjCv.width === calProjCrop.w && calProjCv.height === calProjCrop.h) {
    const smPrev = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = false;
    // Pass 1b: blit only the tight calendar rectangle (device-pixel aligned) instead of the full viewport
    ctx.drawImage(calProjCv, calProjCrop.x / calProjCrop.sx, calProjCrop.y / calProjCrop.sy, calProjCrop.w / calProjCrop.sx, calProjCrop.h / calProjCrop.sy);
    ctx.imageSmoothingEnabled = smPrev;
    aptPerfStats.calCacheHits++;
    return;
  }

  // Pass 1b: tight bounding box of both pages plus the wire-O rings (which bulge out to the left of the pages),
  // padded by 4 logical px, snapped outward to whole device pixels and clamped to the viewport.
  let bbX0 = Infinity, bbY0 = Infinity, bbX1 = -Infinity, bbY1 = -Infinity;
  const bbAdd = (x, y) => { if (x < bbX0) bbX0 = x; if (y < bbY0) bbY0 = y; if (x > bbX1) bbX1 = x; if (y > bbY1) bbY1 = y; };
  for (const Q of [upQ, loQ]) for (const pt of Q) bbAdd(pt[0], pt[1]);
  {
    const { u0, u1 } = CAL;
    const holeU = (i) => u0 + (u1 - u0) * ((46 + (CAL_W - 92) * (i / 13)) / CAL_W);
    const upY = (cy) => lerp(yTop, yMid + 0.005, cy / 600);
    const loY = (cy) => lerp(yMid - 0.005, yBot, (cy - 600) / 600);
    for (let ci = 0; ci < 14; ci++) {
      const cu = holeU(ci);
      const hT = proj(blPt(cu, upY(586), CAL.offTop + 0.0015));
      const hB = proj(blPt(cu, loY(614), CAL.offBot + 0.0015));
      const hTc = proj(blPt(cu, upY(586 - 6), CAL.offTop + 0.0015));
      if (hT.d < NEAR || hB.d < NEAR) continue;
      const holeR = Math.max(2, Math.abs(hT.y - hTc.y));
      const cxm = (hT.x + hB.x) / 2, cym = (hT.y + hB.y) / 2;
      const halfH = Math.abs(hB.y - hT.y) / 2 + holeR * 0.55;
      const bulge = halfH * 0.92;
      const wire = Math.max(2.2, holeR * 0.95);
      const rp = wire * 1.15 + 1; // shadow stroke width + offset margin
      bbAdd(cxm - bulge - rp, cym - halfH - rp);
      bbAdd(cxm + Math.max(bulge, holeR) + rp, cym + halfH + rp);
      bbAdd(hT.x - holeR - rp, hT.y - holeR - rp);
      bbAdd(hB.x + holeR + rp, hB.y + holeR + rp);
    }
  }
  const sxD = pw / LW, syD = ph / LH;
  const PAD = 4;
  let crX = 0, crY = 0, crW = pw, crH = ph;
  if (isFinite(bbX0) && isFinite(bbY0) && isFinite(bbX1) && isFinite(bbY1)) {
    crX = Math.max(0, Math.floor((bbX0 - PAD) * sxD));
    crY = Math.max(0, Math.floor((bbY0 - PAD) * syD));
    const crR = Math.min(pw, Math.ceil((bbX1 + PAD) * sxD));
    const crB = Math.min(ph, Math.ceil((bbY1 + PAD) * syD));
    crW = Math.max(1, crR - crX);
    crH = Math.max(1, crB - crY);
  }

  if (!calSharpCv) calSharpCv = document.createElement("canvas");
  if (calSharpCv.width !== SW || calSharpCv.height !== SH || calLastSharpKey !== sharpKey) {
    if (calSharpCv.width !== SW || calSharpCv.height !== SH) { calSharpCv.width = SW; calSharpCv.height = SH; }
    const sg = calSharpCv.getContext("2d");
    sg.setTransform(1, 0, 0, 1, 0, 0);
    sg.imageSmoothingEnabled = true;
    sg.imageSmoothingQuality = "high";
    sg.clearRect(0, 0, SW, SH);
    sg.drawImage(calCanvas, 0, 0, SW, SH);
    sg.save();
    sg.globalCompositeOperation = "multiply";
    sg.fillStyle = "rgb(" + trI + "," + tgI + "," + tbI + ")";
    sg.fillRect(0, 0, SW, SH);
    sg.restore();
    calLastSharpKey = sharpKey;
  }

  if (!calProjCv) calProjCv = document.createElement("canvas");
  if (calProjCv.width !== crW || calProjCv.height !== crH) { calProjCv.width = crW; calProjCv.height = crH; }
  const pg = calProjCv.getContext("2d");
  pg.setTransform(1, 0, 0, 1, 0, 0);
  pg.clearRect(0, 0, crW, crH);
  pg.setTransform(sxD, 0, 0, syD, -crX, -crY);
  const _savedCalCtx = ctx;
  ctx = pg;
  try {
  // 3. Project each page onto its exact 3D bounds
  const hTop = SH * 0.5;
  const upS = [[0, 0], [SW, 0], [SW, hTop], [0, hTop]];
  const loS = [[0, hTop], [SW, hTop], [SW, SH], [0, SH]];
  for (const [S, Q] of [[upS, upQ], [loS, loQ]]) {
    calTri(calSharpCv, [S[0], S[1], S[2]], [Q[0], Q[1], Q[2]]);
    calTri(calSharpCv, [S[0], S[2], S[3]], [Q[0], Q[2], Q[3]]);
  }

  // 4. Gentle paper shading: soft edge falloff + warm bulb-side gradient so it never reads as a flat sticker
  ctx.save();
  for (const Q of [upQ, loQ]) {
    calPathQuad(Q);
    ctx.save();
    ctx.clip();
    const topY = Math.min(Q[0][1], Q[1][1]), botY = Math.max(Q[2][1], Q[3][1]);
    const grd = ctx.createLinearGradient(0, topY, 0, botY);
    grd.addColorStop(0, "rgba(255,236,200," + (0.05 * lit + 0.02).toFixed(3) + ")");
    grd.addColorStop(0.55, "rgba(0,0,0,0)");
    grd.addColorStop(1, "rgba(40,26,14," + (0.07 + 0.05 * (1 - day)).toFixed(3) + ")");
    ctx.fillStyle = grd;
    ctx.fillRect(-4, topY - 2, LW + 8, botY - topY + 4);
    ctx.restore();
    // thin inner edge shading (paper thickness shadow)
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = "rgba(60,42,26,0.22)";
    ctx.lineWidth = 1.2;
    calPathQuad(Q);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  // 5. Pass 12 fix #6: crisp metallic wire-O rings, each loop passing exactly through its punched hole pair
  const { u0, u1 } = CAL;
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const holeU = (i) => u0 + (u1 - u0) * ((46 + (CAL_W - 92) * (i / 13)) / CAL_W);
  // upper page: canvas y 0..600 -> world yTop .. yMid+0.005 ; lower page: canvas y 600..1200 -> yMid-0.005 .. yBot
  const upY = (cy) => lerp(yTop, yMid + 0.005, cy / 600);
  const loY = (cy) => lerp(yMid - 0.005, yBot, (cy - 600) / 600);
  for (let ci = 0; ci < 14; ci++) {
    const cu = holeU(ci);
    const hT = proj(blPt(cu, upY(586), CAL.offTop + 0.0015));
    const hB = proj(blPt(cu, loY(614), CAL.offBot + 0.0015));
    const hTc = proj(blPt(cu, upY(586 - 6), CAL.offTop + 0.0015));
    if (hT.d < NEAR || hB.d < NEAR) continue;
    const holeR = Math.max(2, Math.abs(hT.y - hTc.y));
    const cxm = (hT.x + hB.x) / 2, cym = (hT.y + hB.y) / 2;
    const halfH = Math.abs(hB.y - hT.y) / 2 + holeR * 0.55;
    const bulge = halfH * 0.92;
    // ring centreline: starts inside top hole, sweeps out to the left, returns into bottom hole
    const pts = [];
    const N = 28;
    for (let k = 0; k <= N; k++) {
      const th = -Math.PI / 2 - Math.PI * (k / N); // top -> left -> bottom
      pts.push([cxm + Math.cos(th) * bulge, cym + Math.sin(th) * halfH]);
    }
    const strokePts = (dx, dy) => {
      ctx.beginPath();
      ctx.moveTo(pts[0][0] + dx, pts[0][1] + dy);
      for (let k = 1; k < pts.length; k++) ctx.lineTo(pts[k][0] + dx, pts[k][1] + dy);
      ctx.stroke();
    };
    const wire = Math.max(2.2, holeR * 0.95);
    // soft drop shadow on paper
    ctx.strokeStyle = "rgba(28,22,16,0.38)";
    ctx.lineWidth = wire * 1.15;
    strokePts(wire * 0.35, wire * 0.45);
    // dark steel edge (cylinder silhouette)
    ctx.strokeStyle = "rgb(58,61,66)";
    ctx.lineWidth = wire;
    strokePts(0, 0);
    // mid steel body
    ctx.strokeStyle = "rgb(132,137,144)";
    ctx.lineWidth = wire * 0.72;
    strokePts(0, 0);
    // cylindrical specular highlight offset toward the upper-left light
    ctx.strokeStyle = "rgba(236,240,246,0.95)";
    ctx.lineWidth = wire * 0.26;
    strokePts(-wire * 0.18, -wire * 0.16);
    // punched-hole shadow where the wire enters the paper (keeps ring seated in its hole)
    for (const hp of [hT, hB]) {
      ctx.fillStyle = "rgba(24,19,14,0.55)";
      ctx.beginPath(); ctx.ellipse(hp.x, hp.y, holeR * 0.62, holeR * 0.42, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgb(120,124,130)";
      ctx.lineWidth = wire * 0.7;
      ctx.beginPath(); ctx.moveTo(hp.x, hp.y - holeR * 0.1); ctx.lineTo(pts[hp === hT ? 1 : pts.length - 2][0], pts[hp === hT ? 1 : pts.length - 2][1]); ctx.stroke();
    }
  }
  ctx.restore();
  } finally {
    ctx = _savedCalCtx;
  }
  calLastProjKey = projKey;
  calProjCrop = { x: crX, y: crY, w: crW, h: crH, sx: sxD, sy: syD, pw, ph };
  aptPerfStats.calCacheMisses++;
  const smPrev2 = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(calProjCv, crX / sxD, crY / syD, crW / sxD, crH / syD);
  ctx.imageSmoothingEnabled = smPrev2;
}

function ensureCalendarTexture(force) {
  const sig = calStateSig();
  const changed = !calCanvas || calDirty || force || sig !== calLastSig;
  if (changed) renderCalendarCanvas();
  if (window.REAL_APT_GL && window.REAL_APT_GL.updateCalendarTexture && (!calTexUploaded || changed)) {
    window.REAL_APT_GL.updateCalendarTexture(calCanvas);
    calTexUploaded = true;
  }
}

function calLowerProj(cx, cy) {
  const u = lerp(CAL.u0, CAL.u1, cx / CAL_W);
  const y = lerp(CAL.yMid - 0.005, CAL.yBot, (cy - 600) / 600);
  return proj(blPt(u, y, CAL.offBot));
}

function calRectFromCanvas(x0, y0, x1, y1, pad) {
  const p = pad || 0;
  const pts = [calLowerProj(x0, y0), calLowerProj(x1, y0), calLowerProj(x1, y1), calLowerProj(x0, y1)];
  const xs = pts.map(q => q.x), ys = pts.map(q => q.y);
  const rx = Math.min(...xs) - p, ry = Math.min(...ys) - p;
  return { x: rx, y: ry, w: Math.max(...xs) - rx + p, h: Math.max(...ys) - ry + p };
}

function computeCalendarHits() {
  updateProj();
  const prev = calRectFromCanvas(34, 634, 128, 704, 4);
  const next = calRectFromCanvas(640, 634, 734, 704, 4);
  const days = [];
  const gx0 = 34, gy0 = 750, colW = 100;
  const nRows = Math.max(4, Math.ceil((new Date(calYear, calMonth, 1).getDay() + new Date(calYear, calMonth + 1, 0).getDate()) / 7));
  const rowH = 396 / nRows;
  const firstDow = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  for (let d = 1; d <= daysInMonth; d++) {
    const idx = firstDow + d - 1;
    const c = idx % 7, r = Math.floor(idx / 7);
    days.push({
      day: d,
      rect: calRectFromCanvas(gx0 + c * colW, gy0 + r * rowH, gx0 + (c + 1) * colW, gy0 + (r + 1) * rowH, 0)
    });
  }
  return { prev, next, days };
}

function hitRect(r, p) {
  return r && p && p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
}

function changeCalendarMonth(delta) {
  calMonth += delta;
  while (calMonth < 0) { calMonth += 12; calYear -= 1; }
  while (calMonth > 11) { calMonth -= 12; calYear += 1; }
  calDirty = true;
  ensureCalendarTexture(true);
  sndTink(0.45);
}

function onCalendarClick(p) {
  if (view !== "calendar" || camAnim) return false;
  if (!calHits) calHits = computeCalendarHits();
  if (hitRect(calHits.prev, p)) {
    changeCalendarMonth(-1);
    return true;
  }
  if (hitRect(calHits.next, p)) {
    changeCalendarMonth(1);
    return true;
  }
  for (let i = 0; i < calHits.days.length; i++) {
    const item = calHits.days[i];
    if (hitRect(item.rect, p)) {
      if (calSelected && calSelected.y === calYear && calSelected.m === calMonth && calSelected.d === item.day) {
        calSelected = null;
      } else {
        calSelected = { y: calYear, m: calMonth, d: item.day };
      }
      calDirty = true;
      ensureCalendarTexture(true);
      sndTink(0.4);
      return true;
    }
  }
  return false;
}

// Escape closes zoomed-in Calendar or zoomed-in DTB OS desktop cleanly
addEventListener("keydown", (ev) => {
  if (!isApartmentActive()) return;
  if (view === "corkboard" && !camAnim && corkHandPicker) {
    if (ev.key === "ArrowLeft") { stepHandPicker(-1); ev.preventDefault(); return; }
    if (ev.key === "ArrowRight") { stepHandPicker(1); ev.preventDefault(); return; }
    if (ev.key === "Enter" || ev.key === " ") {
      const st = getCorkboardLiveState();
      const h = st.hands[corkHandPicker.idx];
      if (h) selectCorkHand(h.id);
      ev.preventDefault();
      return;
    }
    if (ev.key === "Escape") { closeHandPicker(); ev.preventDefault(); return; }
  }
  if (ev.key !== "Escape") return;
  if (view === "corkboard" && !camAnim && corkNoteZoom) {
    if (!corkNoteZoom.closing) { corkNoteZoom.closing = true; corkNoteZoom.closeT0 = performance.now(); }
    // Category 1 Pass A (C1-2): match the tap-to-close note sound (cardPlace), sndTink only as fallback
    try { if (typeof nd === "function") nd("cardPlace"); else sndTink(0.45); } catch (_) { sndTink(0.45); }
    ev.preventDefault();
    return;
  }
  if ((view === "window" || view === "windowClose" || view === "calendar" || view === "corkboard") && !camAnim) {
    stepBack();
    ev.preventDefault();
    return;
  }
  let onPc = false;
  try { onPc = (L === "pc" && !ee); } catch (_) { onPc = false; }
  if (!onPc || camAnim) return;
  try {
    Zr = { key: "pcClose", t: performance.now() };
    Le = null; gl("main"); Xn();
    (R.menu = R.menu || []).push("pc>main (esc)");
    ev.preventDefault();
  } catch (err) { console.error("REAL_APT esc", err); }
}, false);

catReset();

try {
  window.addEventListener("keydown", (ev) => {
    if (view !== "painting" || camAnim) return;
    if (ev.key === "ArrowLeft" || ev.key === "a" || ev.key === "A") { nudgePainting(-2.2); ev.preventDefault(); }
    else if (ev.key === "ArrowRight" || ev.key === "d" || ev.key === "D") { nudgePainting(2.2); ev.preventDefault(); }
    else if (ev.key === " " || ev.key === "Enter") { if (paintMG.hammerHeld) strikePaintingNail(); else paintMG.hammerHeld = true; ev.preventDefault(); }
    else if (ev.key === "Escape") { stepBack(); ev.preventDefault(); }
  });
} catch (_) {}

window.REAL_APT = {
  isReady: () => true,
  syncBackingStore,
  hostInfo,
  perfStats: () => ({
    ...(window.REAL_APT_GL && window.REAL_APT_GL.perfStats ? window.REAL_APT_GL.perfStats() : {}),
    ...aptPerfStats,
    hostReallocs,
    glLayered: !!(window.REAL_APT_GL && window.REAL_APT_GL.isLayered && window.REAL_APT_GL.isLayered())
  }),
  DOOR_MS,
  draw,
  syncHotspots,
  cordPulled,
  leftMain,
  resetInput,
  zoomWindow,
  zoomWindowClose,
  triggerStreetEvent: (id, seekSec) => {
    if (!window.LivingStreetDirector) return null;
    const st = window.LivingStreetDirector.trigger(id, seekSec);
    if (window.REAL_APT_GL && window.REAL_APT_GL.markDirty) window.REAL_APT_GL.markDirty();
    return st;
  },
  getStreetEventState: () => (window.LivingStreetDirector ? window.LivingStreetDirector.getState() : null),
  setWindowLook: (yawOff, pitchOff) => {
    winCloseLook.tYaw = clamp(yawOff || 0, -0.72, 0.72);
    winCloseLook.tPitch = clamp(pitchOff || 0, -0.82, 0.74);
    winCloseLook.yaw = winCloseLook.tYaw;
    winCloseLook.pitch = winCloseLook.tPitch;
    winCloseLook.moved = true;
  },
  getWindowLook: () => ({ yaw: +winCloseLook.yaw.toFixed(3), pitch: +winCloseLook.pitch.toFixed(3), tYaw: +winCloseLook.tYaw.toFixed(3), tPitch: +winCloseLook.tPitch.toFixed(3) }),
  getRoomPan: () => ({ yaw: +roomPan.yaw.toFixed(3), targetYaw: +roomPan.targetYaw.toFixed(3), holding: performance.now() < roomPan.holdUntil, holdRemainingMs: Math.max(0, Math.round(roomPan.holdUntil - performance.now())) }),
  setRoomPan: (yawOff, holdMs) => {
    roomPan.targetYaw = clamp(yawOff || 0, -ROOM_PAN_MAX, ROOM_PAN_MAX);
    roomPan.yaw = roomPan.targetYaw;
    roomPan.holdUntil = performance.now() + (holdMs != null ? holdMs : ROOM_PAN_HOLD_MS);
  },
  openHandPicker,
  closeHandPicker,
  stepHandPicker,
  getHandPickerState: () => corkHandPicker ? { open: true, idx: corkHandPicker.idx, hits: corkHandHits } : { open: false },
  zoomCalendar,
  zoomCorkboard,
  zoomPainting,
  setPaintingMiniGameState,
  getPaintingMiniGameState: () => ({ view, ...getPaintingRenderState(), strikes: paintMG.strikes }),
  getPaintingHammerRestScreenRect,
  getPaintingCanvasScreenRect,
  nudgePainting,
  strikePaintingNail,
  getCorkboardState: () => {
    const st = getCorkboardLiveState();
    return { activeHandId: st.activeHandId, hands: st.hands.map((h) => ({ id: h.id, name: h.name })), rank: st.rank, title: st.title, bosses: st.bosses, checkpoint: st.checkpoint, worthText: st.worthText, goals: st.goals, tasks: st.tasks, noteZoom: corkNoteZoom ? corkNoteZoom.id : null, toast: corkToast ? corkToast.txt : null };
  },
  getCorkboardHits, raycastCorkboard,
  selectCorkHand,
  isCamAnim: () => !!camAnim,
  getView: () => view,
  onCalendarClick,
  stepBack,
  CALENDAR_MONTH_IMAGES,
  setCalendarMonthImage,
  setCalendarNote,
  changeCalendarMonth,
  getCalendarState: () => ({ year: calYear, month: calMonth, monthName: CAL_MONTH_NAMES[calMonth], selected: calSelected, hits: calHits }),
  getCalendarBills: (y, m, d) => getCalendarBillsForDay(y, m, d),
  catPetState: () => ({ petAmt: +cat.petAmt.toFixed(3), petSlide: +cat.petSlide.toFixed(3), petCount: cat.petCount, trailLen: petTrail.length, motesLen: petMotes.length, petting: !!petGrab, purrVol: +purrVol.toFixed(3), purrTarget: +purrTargetVol.toFixed(3), purrPlaying: !!(purrAudioEl && !purrAudioEl.paused), purrReady: !!(purrAudioEl && purrAudioEl.readyState >= 1) }),
  setDebugCam: (c) => { if (c) { camAnim = null; cam = { ...cam, ...c }; if (c.yaw != null) roomLook.yaw = roomLook.targetYaw = wrapAngle(c.yaw); if (c.pitch != null) roomLook.pitch = roomLook.targetPitch = clamp(c.pitch, ROOM_PITCH_MIN, ROOM_PITCH_MAX); } },
  getStandingSpots: () => STANDING_SPOTS.map((s) => ({ ...s })),
  getCurrentSpot: () => currentSpotId,
  moveToSpot,
  setLookAngles,
  getCam: () => ({ ...cam }),
  toggleSunCycle,
  placeCatOnStool: () => { cat.x = STOOL.x; cat.z = STOOL.z; cat.y = STOOL.h; cat.onStool = true; cat.st = "sit"; cat.air = false; cat.ap = null; cat.jump = null; cat.yaw = Math.PI * 0.65; cat.until = performance.now() + 60000; },
  setCatState: (st, opts) => {
    const o = opts || {};
    grab = null;
    cat.air = st === "air";
    if (!cat.air) cat.ap = null;
    cat.jump = null;
    cat.spin = 0; cat.spinV = 0;
    if (o.onStool != null) cat.onStool = !!o.onStool;
    if (o.x != null) cat.x = o.x;
    if (o.z != null) cat.z = o.z;
    if (o.y != null) cat.y = o.y;
    else if (o.onStool) { cat.x = STOOL.x; cat.z = STOOL.z; cat.y = STOOL.h; }
    if (o.yaw != null) cat.yaw = o.yaw;
    cat.st = st;
    cat.until = performance.now() + (o.durMs || 60000);
  },
  throwCat: (vx, vy) => {
    grab = null;
    cat.onStool = false;
    const ap = worldToAp(cat.x, Math.max(cat.y, 0.25), cat.z);
    cat.st = "air"; cat.air = true;
    cat.ap = { sx: ap.sx, zy: ap.zy, ha: Math.max(ap.ha, 45), vx: vx != null ? vx : 140, vz: 0, vh: vy != null ? vy : 210 };
    cat.spin = 0; cat.spinV = 0.22;
  },
  setCatCoat: (name) => (window.REAL_APT_SCENE && window.REAL_APT_SCENE.setCatCoat) ? window.REAL_APT_SCENE.setCatCoat(name) : false,
  getCatCoat: () => (window.REAL_APT_SCENE && window.REAL_APT_SCENE.getCatCoat) ? window.REAL_APT_SCENE.getCatCoat() : null,
  catDebug: () => (window.REAL_APT_SCENE && window.REAL_APT_SCENE.getCatDebug) ? window.REAL_APT_SCENE.getCatDebug() : null,
  stool: () => ({ ...STOOL }),
  desk: () => ({ ...DESK, x0: DESK_X0, x1: DESK_X1, underY: DESK_UNDER_Y, crt: { ...CRT_BOX } }),
  walkable,
  placeCatOnCrt: () => { cat.x = CRT_TOP_C.x; cat.z = CRT_TOP_C.z; cat.y = CRT_TOP_Y; cat.onCrt = true; cat.onDesk = false; cat.onStool = false; cat.st = "sit"; cat.air = false; cat.ap = null; cat.jump = null; cat.yaw = Math.PI * 0.5; cat.until = performance.now() + 60000; },
  jumpCatToCrt: (viaDesk) => {
    grab = null; cat.air = false; cat.ap = null; cat.onStool = false;
    const now = performance.now();
    if (viaDesk) {
      const spot = nearestClearDeskSpot(-XW + 0.36, 3.29);
      cat.x = spot[0]; cat.z = spot[1]; cat.y = DESK.h; cat.onDesk = true; cat.onCrt = false;
      cat.st = "crouch"; cat.crouch = 0; cat.until = now + 360; cat.jumpGoal = "crtFromDesk";
    } else {
      cat.onDesk = false; cat.onCrt = false; cat.y = 0;
      cat.x = DESK_X1 + 0.30; cat.z = 2.40;
      cat.st = "crouch"; cat.crouch = 0; cat.until = now + 360; cat.jumpGoal = "crt";
    }
  },
  inspectInfo: () => ({ inspecting: !!(grab && grab.inspect && grab.inspect.target === 1), active: !!(grab && grab.inspect), blend: grab && grab.inspect ? +grab.inspect.blend.toFixed(3) : 0, yaw: +(cat.inspectYaw || 0).toFixed(3), pitch: +(cat.inspectPitch || 0).toFixed(3), roll: +(cat.inspectRoll || 0).toFixed(3), dist: grab && grab.inspect ? +grab.inspect.dist.toFixed(3) : null, mode: grab && grab.inspect ? grab.inspect.mode : null, ctxMenu: ctxMenuCount, pointers: inspectPtrs.size }),
  crtTop: () => ({ ...CRT_TOP, c: { ...CRT_TOP_C } }),
  placeCatOnDesk: () => { cat.x = DESK_X1 - 0.13; cat.z = 2.27; cat.y = DESK.h; cat.onDesk = true; cat.onStool = false; cat.st = "sit"; cat.air = false; cat.ap = null; cat.jump = null; cat.yaw = Math.PI * 0.45; cat.until = performance.now() + 60000; },
  projPoint: (x, y, z) => { updateProj(); return proj([x, y, z]); },
  zoomPc,
  returnFromPc,
  armPcCloseGuard,
  pcCloseGuardActive,
  pcCloseGuardSwallow,
  pcCloseGuardBlocks: () => pcCloseGuardBlocks,
  previewPcZoom,
  exitPcZoom,
  ensureRoomOnMain,
  openAlbumFromRoom,
  previewAlbumGrab,
  clearAlbumPreview,
  getAlbumAnimState: () => ({ active: !!albumAnim, dir: albumAnim ? albumAnim.dir : 0, fade: +albumFadeAlpha.toFixed(3), view }),
  isPcZoom: () => view === "pcZoom" || !!pcDesktopOn,
  drawPcDesktop,
  pcOsHits: () => osHits ? JSON.parse(JSON.stringify(osHits)) : null,
  pcOsGlass: () => osGlassQuad ? JSON.parse(JSON.stringify(osGlassQuad)) : null,
  pcUiAlpha,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  setWindowTilt: (yaw, pitch) => {
    winTilt.tYaw = clamp(yaw || 0, -0.34, 0.34);
    winTilt.tPitch = clamp(pitch || 0, -0.28, 0.24);
    winTilt.hYaw = 0; winTilt.hPitch = 0;
    winTilt.yaw = winTilt.tYaw; winTilt.pitch = winTilt.tPitch;
  },
  setWeather,
  getWeather,
  cycleWeather,
  getFleetCount: () => (window.REAL_APT_SCENE && window.REAL_APT_SCENE.getFleetModelCount ? window.REAL_APT_SCENE.getFleetModelCount() : 0),
  getFleetNames: () => (window.REAL_APT_SCENE && window.REAL_APT_SCENE.getFleetNames ? window.REAL_APT_SCENE.getFleetNames() : []),
  setTestStreetModels: (specList) => (window.REAL_APT_SCENE && window.REAL_APT_SCENE.setTestStreetModels ? window.REAL_APT_SCENE.setTestStreetModels(specList) : false),
  getStreetCarState: (i) => (window.REAL_APT_SCENE && window.REAL_APT_SCENE.getStreetCarState ? window.REAL_APT_SCENE.getStreetCarState(i) : null),
  setTestPoliceClock: (t) => { if (window.REAL_APT_SCENE && window.REAL_APT_SCENE.setTestPoliceClock) window.REAL_APT_SCENE.setTestPoliceClock(t); },
  setTestTime: (hour, weather) => {
    if (hour == null && weather == null) testOverride = null;
    else testOverride = { hour: hour != null ? hour : null, weather: weather || null };
    if (weather === "storm") window.__ydtbWetness = 0.98;
    else if (weather === "rain") window.__ydtbWetness = 0.72;
    else if (weather === "clear" || weather === "cloudy" || weather === "fog" || weather === "snow") window.__ydtbWetness = 0.0;
  },
  setWetness: (v) => {
    window.__ydtbWetness = clamp(Number(v) || 0, 0, 1);
    return window.__ydtbWetness;
  },
  getWetness: () => (typeof window.__ydtbWetness === "number" ? window.__ydtbWetness : 0),
  setWindPreview: (opts = {}) => {
    const w = opts.weather || "clear";
    setWeather(w);
    if (opts.seekSec != null && Number.isFinite(Number(opts.seekSec))) {
      window.__WIND_PREVIEW_SEC = Number(opts.seekSec);
    } else if (opts.seekSec === null) {
      window.__WIND_PREVIEW_SEC = null;
    }
    if (window.LivingStreetDirector) {
      if (opts.triggerBlownAway) {
        window.LivingStreetDirector.trigger("blown_away", opts.seekSec != null ? Number(opts.seekSec) : 4.35);
      } else {
        window.LivingStreetDirector.clear();
      }
    }
    if (window.REAL_APT_GL && window.REAL_APT_GL.markDirty) window.REAL_APT_GL.markDirty();
    return {
      weather: getWeather(),
      seekSec: window.__WIND_PREVIEW_SEC ?? null,
      event: window.LivingStreetDirector ? window.LivingStreetDirector.getState() : null,
    };
  },
  state: () => ({
    view,
    camAnim: !!camAnim,
    camU: camAnim ? +(camAnim.t / camAnim.T).toFixed(3) : null,
    pcDesktopOn,
    lightMix,
    doorProg,
    grab: !!grab,
    stepBackRect,
    sunCycleRect,
    weatherBtnRect,
    solarAnim: !!solarAnim,
    cat: { x: cat.x, y: cat.y, z: cat.z, st: cat.st, onStool: cat.onStool, onDesk: !!cat.onDesk, onCrt: !!cat.onCrt, landed: cat.landed, inspectYaw: +(cat.inspectYaw || 0).toFixed(3), inspectPitch: +(cat.inspectPitch || 0).toFixed(3), inspectRoll: +(cat.inspectRoll || 0).toFixed(3), inspecting: !!(grab && grab.inspect) },
    time: getTimeInfo(false)
  }),
  // Pass 14 test hook: projected logical (288x512) hotspot rects for hit-test verification
  debugHotspots: () => {
    updateProj();
    const rCal = polyBounds([blPt(CAL.u0, CAL.yBot, 0.02), blPt(CAL.u1, CAL.yBot, 0.02), blPt(CAL.u1, CAL.yTop, 0.02), blPt(CAL.u0, CAL.yTop, 0.02)]);
    const rPlay = polyBounds([[-0.58, 0, ZB - 0.01], [0.58, 0, ZB - 0.01], [0.58, 2.22, ZB - 0.01], [-0.58, 2.22, ZB - 0.01]]);
    return { cal: rCal, play: rPlay, sunCycle: sunCycleRect, stepBack: stepBackRect };
  },
  catScreen: () => {
    updateProj();
    const b = catScreenBox();
    return { cx: (b.x0 + b.x1) / 2, cy: (b.y0 + b.y1) / 2, box: b };
  }
};
})();

