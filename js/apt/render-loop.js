// Camera transitions, host backing store, bloom, main draw() render loop
(function () {
  "use strict";
  const A = (window._YDTB_APT = window._YDTB_APT || {});

  A.startCam = startCam;
  A.moveToSpot = moveToSpot;
  A.setLookAngles = setLookAngles;
  A.syncBackingStore = syncBackingStore;
  A.hostInfo = hostInfo;
  A.draw = draw;

function startCam(to, target, onDone) {
  const from = { ...A.cam };
  const dYaw = A.wrapAngle(to.yaw - from.yaw);
  A.camAnim = { t: 0, T: 0.65, from, to: { ...to, yaw: from.yaw + dYaw }, onDone: onDone || null };
  A.view = target;
}

function moveToSpot(id, instant) {
  const s = A.getSpotById(id);
  if (!s) return false;
  if (!instant && (A.view !== "room" || A.camAnim)) return false;
  A.currentSpotId = s.id;
  A.roomLookDrag = null;
  A.winLongPress = null;
  const dest = A.spotCam(s);
  if (instant) {
    A.camAnim = null;
    A.view = "room";
    A.cam = { ...dest };
    A.roomLook.yaw = A.roomLook.targetYaw = A.wrapAngle(dest.yaw);
    A.roomLook.pitch = A.roomLook.targetPitch = A.clamp(dest.pitch, A.ROOM_PITCH_MIN, A.ROOM_PITCH_MAX);
    return true;
  }
  A.sndTink(0.38);
  A.startCam(dest, "room", () => {
    A.roomLook.yaw = A.roomLook.targetYaw = A.wrapAngle(dest.yaw);
    A.roomLook.pitch = A.roomLook.targetPitch = A.clamp(dest.pitch, A.ROOM_PITCH_MIN, A.ROOM_PITCH_MAX);
  });
  return true;
}

function setLookAngles(yaw, pitch) {
  const y = A.wrapAngle(Number(yaw) || 0);
  const p = A.clamp(Number(pitch) || 0, A.ROOM_PITCH_MIN, A.ROOM_PITCH_MAX);
  A.camAnim = null;
  A.roomLook.yaw = A.roomLook.targetYaw = y;
  A.roomLook.pitch = A.roomLook.targetPitch = p;
  A.cam.yaw = y;
  A.cam.pitch = p;
  return { yaw: y, pitch: p };
}

function camStep(dt) {
  if (!A.camAnim) {
    if (A.view === "windowClose") {
      const k = 1 - Math.exp(-dt * 10.5);
      const goalY = A.clamp(A.winCloseLook.tYaw, -0.72, 0.72);
      const goalP = A.clamp(A.winCloseLook.tPitch, -0.82, 0.74);
      A.winCloseLook.yaw = A.lerp(A.winCloseLook.yaw, goalY, k);
      A.winCloseLook.pitch = A.lerp(A.winCloseLook.pitch, goalP, k);
      A.cam.x = A.WIN_CLOSE_CAM.x + Math.min(0.08, Math.abs(A.winCloseLook.yaw) * 0.06 + Math.max(0, -A.winCloseLook.pitch) * 0.07);
      A.cam.y = A.clamp(A.WIN_CLOSE_CAM.y - A.winCloseLook.pitch * 0.10, A.WIN.y1 + 0.22, A.WIN.y2 - 0.18);
      A.cam.z = A.clamp(A.WIN_CLOSE_CAM.z - A.winCloseLook.yaw * 0.16, A.WIN.z1 + 0.26, A.WIN.z2 - 0.26);
      A.cam.yaw = A.WIN_CLOSE_CAM.yaw + A.winCloseLook.yaw;
      A.cam.pitch = A.WIN_CLOSE_CAM.pitch + A.winCloseLook.pitch;
    } else if (A.view === "window") {
      const k = 1 - Math.exp(-dt * 10.5);
      const S = A.winStoolLook;
      S.yaw = A.lerp(S.yaw, A.clamp(S.tYaw, -A.STOOL_LOOK_LIMIT, A.STOOL_LOOK_LIMIT), k);
      if (Math.abs(S.tYaw - S.yaw) < 1e-5) S.yaw = S.tYaw;
      A.cam.x = A.WIN_CAM.x; A.cam.y = A.WIN_CAM.y; A.cam.z = A.WIN_CAM.z;
      A.cam.yaw = A.WIN_CAM.yaw + S.yaw;
      A.cam.pitch = A.WIN_CAM.pitch;
    } else if (A.view === "hallway" && A.stepHallwayCam) {
      A.stepHallwayCam(dt);
    } else if (A.view === "room") {
      const s = A.currentSpot();
      const rate = (A.roomLookDrag && A.roomLookDrag.dragging) ? 16.0 : 10.0;
      const k = 1 - Math.exp(-dt * rate);
      A.roomLook.yaw = A.lerp(A.roomLook.yaw, A.roomLook.targetYaw, k);
      A.roomLook.pitch = A.lerp(A.roomLook.pitch, A.roomLook.targetPitch, k);
      A.cam.x = s.x;
      A.cam.y = s.y;
      A.cam.z = s.z;
      A.cam.yaw = A.roomLook.yaw;
      A.cam.pitch = A.roomLook.pitch;
    }
    return;
  }
  A.camAnim.t += dt;
  const u = Math.min(1, A.camAnim.t / A.camAnim.T), e = A.easeIO(u);
  for (const k of ["x", "y", "z", "yaw", "pitch"]) A.cam[k] = A.lerp(A.camAnim.from[k], A.camAnim.to[k], e);
  if (u >= 1) {
    A.cam.yaw = A.wrapAngle(A.cam.yaw);
    if (A.view === "room") {
      A.roomLook.yaw = A.roomLook.targetYaw = A.cam.yaw;
      A.roomLook.pitch = A.roomLook.targetPitch = A.clamp(A.cam.pitch, A.ROOM_PITCH_MIN, A.ROOM_PITCH_MAX);
    }
    const cb = A.camAnim.onDone;
    A.camAnim = null;
    if (cb) cb();
  }
}

A.stepBackRect = null;

let aptHostActive = false;
A.hostReallocs = 0;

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
    if (!(dispH > 0)) dispH = Math.min(window.innerHeight || 854, (window.innerWidth || 480) * A.LH / A.LW);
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

A._hostLastWantGL = null;

let _pickerBackdropKey = "";

let _staticCloseUpKey = "";

let _windowStaticKey = "";

const _cuSnap = { valid: false, view: "", w: 0, h: 0, lm: 0, dm: 0, dk: 0, pw: 0, wx: "", lt: 0, sm: 0, rm: 0, snm: 0, fm: 0, cx: 0, cy: 0, cz: 0, cyaw: 0, cpitch: 0, kind: "", a: null, b: null, c: null };

const _winSnap = { valid: false, view: "", w: 0, h: 0, lm: 0, dm: 0, dk: 0, pw: 0, wx: "", lt: 0, sm: 0, rm: 0, snm: 0, fm: 0, cx: 0, cy: 0, cz: 0, cyaw: 0, cpitch: 0, lyaw: 0, lpitch: 0, drag: 0, syaw: 0, sdrag: 0 };

const _q4 = (v) => Math.round(v * 1e4);

function _snapBaseMatches(s, cvHost, ti, powerOnFlag, wx) {
  return s.view === A.view &&
    s.w === (cvHost ? cvHost.width : 0) && s.h === (cvHost ? cvHost.height : 0) &&
    s.lm === Math.round(A.lightMix * 100) && s.dm === Math.round(ti.dayMix * 100) && s.dk === Math.round((ti.duskMix || 0) * 100) &&
    s.pw === (powerOnFlag !== false ? 1 : 0) && s.wx === (ti.weather || "") &&
    s.lt === Math.round((wx ? wx.lt : 0) * 50) &&
    s.sm === Math.round((wx ? wx.sm : 0) * 50) && s.rm === Math.round((wx ? wx.rm : 0) * 50) &&
    s.snm === Math.round((wx ? wx.snm : 0) * 50) && s.fm === Math.round((wx ? wx.fm : 0) * 50) &&
    s.cx === _q4(A.cam.x) && s.cy === _q4(A.cam.y) && s.cz === _q4(A.cam.z) && s.cyaw === _q4(A.cam.yaw) && s.cpitch === _q4(A.cam.pitch);
}

function _snapBaseStore(s, cvHost, ti, powerOnFlag, wx) {
  s.view = A.view;
  s.w = cvHost ? cvHost.width : 0; s.h = cvHost ? cvHost.height : 0;
  s.lm = Math.round(A.lightMix * 100); s.dm = Math.round(ti.dayMix * 100); s.dk = Math.round((ti.duskMix || 0) * 100);
  s.pw = powerOnFlag !== false ? 1 : 0; s.wx = ti.weather || "";
  s.lt = Math.round((wx ? wx.lt : 0) * 50);
  s.sm = Math.round((wx ? wx.sm : 0) * 50); s.rm = Math.round((wx ? wx.rm : 0) * 50);
  s.snm = Math.round((wx ? wx.snm : 0) * 50); s.fm = Math.round((wx ? wx.fm : 0) * 50);
  s.cx = _q4(A.cam.x); s.cy = _q4(A.cam.y); s.cz = _q4(A.cam.z); s.cyaw = _q4(A.cam.yaw); s.cpitch = _q4(A.cam.pitch);
}

let _lastWindowGlRenderMs = -1e9;

const _haloGradC = { ctx: null, lm: NaN, x: NaN, y: NaN, g: null };

const _moteGradC = new Array(18).fill(null);

const _vigGradC = { ctx: null, lm: NaN, lw: 0, lh: 0, g: null };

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
  _bloomCtx.clearRect(-4, -4, A.LW + 8, A.LH + 8);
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
  if (_vigGradC.g && _vigGradC.ctx === c && _vigGradC.lm === lm && _vigGradC.lw === A.LW && _vigGradC.lh === A.LH) return _vigGradC.g;
  const g = c.createRadialGradient(A.LW / 2, A.LH / 2, A.LH * 0.22, A.LW / 2, A.LH / 2, A.LH * 0.74);
  g.addColorStop(0, "rgba(2,2,4,0)");
  g.addColorStop(1, "rgba(2,2,4," + (0.48 * (1 - lm)).toFixed(3) + ")");
  _vigGradC.ctx = c; _vigGradC.lm = lm; _vigGradC.lw = A.LW; _vigGradC.lh = A.LH; _vigGradC.g = g;
  return g;
}

A.aptPerfStats = {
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
  const albumRoomBackdrop = (screen === "albums" || screen === "albumView") && !!window.__ydtbAlbumRoomMatch && A.view === "albumZoom";
  const wantGL = (((screen === "main" || screen === "pc" || screen === "window") || albumRoomBackdrop) && !tentFlag && !altRoomFlag) || wantTentGL;
  // Perf Pass 1 (Fix 5): keep #c hi-DPI backing store locked across Computer <-> Card Sets/Net/Bony Cards/etc.
  // so 2D computer app transitions incur ZERO canvas backing-store reallocations (fixes 15 FPS spike).
  const want = ((wantGL || PC_SUB_SCREENS.has(screen)) && !tentFlag && !altRoomFlag) || wantTentGL;
  if (wantGL !== A._hostLastWantGL) {
    A._hostLastWantGL = wantGL;
    if (window.REAL_APT_GL && window.REAL_APT_GL.setVisible) window.REAL_APT_GL.setVisible(wantGL);
    if (!wantGL) {
      _pickerBackdropKey = ""; _staticCloseUpKey = ""; _windowStaticKey = "";
      A.cancelRoomPanDrag();
      try { A.roomPanPtrs.clear(); } catch (_) {}
      try { A.inspectPtrs.clear(); } catch (_) {}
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
    const h = hostTargetHeight(), w = Math.round(h * A.LW / A.LH);
    if (cv.width !== w || cv.height !== h) {
      cv.width = w; cv.height = h; A.hostReallocs++;
      window.REAL_APT_GL && window.REAL_APT_GL.markDirty && window.REAL_APT_GL.markDirty();
    }
    window.__aptBackLock = { w: cv.width, h: cv.height };
  } else {
    if (window.__aptBackLock) {
      window.__aptBackLock = null;
      if (cv.width !== A.LW * 2 || cv.height !== A.LH * 2) { cv.width = A.LW * 2; cv.height = A.LH * 2; A.hostReallocs++; }
    }
  }
}

function hostInfo() {
  const cv = document.getElementById("c");
  const g = window.REAL_APT_GL && window.REAL_APT_GL.size ? window.REAL_APT_GL.size() : null;
  const r = cv.getBoundingClientRect();
  return { host: cv.width + "x" + cv.height, gl: g ? g.w + "x" + g.h : null, resScale: g ? g.scale : null,
    avgMs: g ? g.avgMs : null, perfSteps: g ? g.steps : null, css: Math.round(r.width) + "x" + Math.round(r.height),
    dpr: window.devicePixelRatio, active: aptHostActive, reallocs: A.hostReallocs };
}

function draw(g, frameTick, isNightFlag, litFlag, doorOpenFlag, powerOnFlag) {
  A.ctx = g;
  if (A.monPwrEffective) powerOnFlag = A.monPwrEffective(powerOnFlag); /* cp30: monitor power button */
  const now = performance.now();
  A.finishAlbumAnimIfDue(now);
  A.recoverAlbumZoomIfRoomScreen();
  const dt = A.lastT ? Math.min(0.14, Math.max(0, (now - A.lastT) / 1000)) : 0.016;
  A.updatePaintingMiniGame(dt);
  A.lastT = now;

  // Camera & projection
  camStep(dt);
  if (A.stepHallReturn) A.stepHallReturn(dt);
  if (window.YDTB_HALL_LIGHT_FLICKER) window.YDTB_HALL_LIGHT_FLICKER.update(now);
  if (A.solarAnim) {
    A.solarAnim.t += dt;
    const su = Math.min(1, A.solarAnim.t / A.solarAnim.T);
    const se = su * su * (3 - 2 * su);
    A.solarHour = A.solarArcState(A.lerp(A.solarAnim.s0, A.solarAnim.s1, se), A.solarAnim.toDay).hour % 24;
    if (su >= 1) { A.solarHour = A.solarAnim.toH % 24; A.solarAnim = null; }
  }
  A.updateProj();
  A.computeScaleRange();

  // Light transition & pull-cord spring physics
  const targetL = litFlag ? 1 : 0;
  if (!A.lightInit) { A.lightInit = true; A.lightMix = targetL; }
  A.lightMix += (targetL - A.lightMix) * Math.min(1, dt * 6);
  A.cordJig += A.cordV * dt;
  A.cordV += (-A.cordJig * 64 - A.cordV * 4.6) * dt;

  // PLAY door swing animation
  const targetDoor = A.hallDoorHold > 0.5 ? 1 : 0; // cp51: apartment leaf driven only by the hallway door hold
  if (targetDoor > A.doorProg) {
    A.doorProg = Math.min(1, A.doorProg + dt / (A.HALL_DOOR_MS / 1000));
    A.doorMoving = A.doorProg < 1;
  } else if (targetDoor < A.doorProg) {
    A.doorProg = Math.max(0, A.doorProg - dt / (A.HALL_DOOR_MS / 1000));
    A.doorMoving = A.doorProg > 0;
  } else {
    A.doorMoving = false;
  }

  if (window.YDTB_CAT_HALL_AUDIO) window.YDTB_CAT_HALL_AUDIO.update();

  // Cat AI / physics step
  if (A.cat.st === "held") {
    // Follows pointer via onPointerMove
    if (A.grab && A.grab.inspect) A.placeHeldInspect(dt);
    else if (window.YDTB_CAT_GRAB) window.YDTB_CAT_GRAB.step(dt);
    if (window.YDTB_CAT_THROW) window.YDTB_CAT_THROW.noteHeld();
  } else if (A.cat.st === "air") {
    A.airStep(dt, now);
  } else {
    A.aiStep(dt, now);
  }
  if (now > A.cat.nextIdleMeow) {
    if (A.cat.nextIdleMeow && (A.cat.st === "sit" || A.cat.st === "idle") && !A.grab) A.sndIdle();
    A.cat.nextIdleMeow = now + 22000 + Math.random() * 24000;
  }

  const ti = A.getTimeInfo(isNightFlag);

  A.ctx.save();
  A.ctx.fillStyle = "#0b0908";
  A.ctx.fillRect(-4, -4, A.LW + 8, A.LH + 8);

  A.ensureCalendarTexture();
  if (A.winLongPress && !A.winLongPress.fired && (now - A.winLongPress.t0) >= A.WIN_LONG_PRESS_MS) {
    A.winLongPress.fired = true;
    const lpId = A.winLongPress.id, lpX = A.winLongPress.lastX, lpY = A.winLongPress.lastY;
    if (A.zoomWindowClose()) {
      A.winLookDrag = { id: lpId, lastX: lpX, lastY: lpY };
    }
    A.winStoolPending = null;
  }
  const showBulb = !((A.view === "window" || A.view === "windowClose" || A.view === "calendar" || A.view === "corkboard") && !A.camAnim);
  const tStorm = ti.weather === "storm" ? 1.0 : 0.0;
  const tRain = (ti.weather === "rain" || ti.weather === "storm") ? 1.0 : 0.0;
  const tSnow = ti.weather === "snow" ? 1.0 : 0.0;
  const tFog = ti.weather === "fog" ? 1.0 : 0.0;
  if (!A._wxMix || (A.testOverride && A.testOverride.weather != null)) {
    A._wxMix = { storm: tStorm, rain: tRain, snow: tSnow, fog: tFog };
  } else {
    const step = dt > 0.5 ? 1.0 : Math.min(1.0, dt / 2.0);
    const moveToward = (cur, tgt) => Math.abs(tgt - cur) <= step ? tgt : cur + Math.sign(tgt - cur) * step;
    A._wxMix.storm = moveToward(A._wxMix.storm, tStorm);
    A._wxMix.rain = moveToward(A._wxMix.rain, tRain);
    A._wxMix.snow = moveToward(A._wxMix.snow, tSnow);
    A._wxMix.fog = moveToward(A._wxMix.fog, tFog);
  }
  const stormMix = A._wxMix.storm;
  const rainMix = A._wxMix.rain;
  const snowMix = A._wxMix.snow;
  const fogMix = A._wxMix.fog;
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
  if (A.testOverride && typeof A.testOverride.wetness === "number") {
    window.__ydtbWetness = A.clamp(A.testOverride.wetness, 0, 1);
  } else if (stormMix > 0.5) {
    window.__ydtbWetness = Math.min(1.0, window.__ydtbWetness + dt / 22.0);
  } else if (rainMix > 0.5) {
    window.__ydtbWetness = Math.min(1.0, window.__ydtbWetness + dt / 34.0);
  } else {
    window.__ydtbWetness = Math.max(0.0, window.__ydtbWetness - dt / 52.0);
  }
  const weatherWetness = window.__ydtbWetness;
  let lightningIntensity = 0.0;
  if (A.testOverride && typeof A.testOverride.lightning === "number") {
    lightningIntensity = A.clamp(A.testOverride.lightning, 0, 1);
  } else if (window.YDTB_HALL_STORM_LIGHT) {
    // cp87: one seeded timeline drives the apartment, windows, and hallway.
  } else if (stormMix > 0.1) {
    if (now >= window.__ydtbNextStrike) {
      // v130cp27: organic multi-pattern storm lightning (quick crack / rolling sheet / rare long super-strike)
      const follow = !!window.__ydtbFollowNext;
      window.__ydtbFollowNext = false;
      window.__ydtbStrikeStart = now;
      const roll = Math.random();
      let pat = 1, dur = 0.28;
      if (roll < 0.22) {
        pat = 4; dur = 0.14 + Math.random() * 0.08;          // Single Sharp Flash 0.14-0.22s
      } else if (roll < 0.44) {
        pat = 1; dur = 0.20 + Math.random() * 0.14;          // Quick Crisp Double-Crack 0.20-0.34s
      } else if (roll < 0.68) {
        pat = 2; dur = 0.70 + Math.random() * 0.65;          // Rolling Multi-Pulse Sheet 0.70-1.35s
      } else if (roll < 0.84) {
        pat = 3; dur = 1.45 + Math.random() * 0.70;          // Long Super-Strike 1.45-2.15s
      } else {
        pat = 5; dur = 1.85 + Math.random() * 1.15;          // Long Rolling Flicker 1.85-3.00s
      }
      window.__ydtbStrikePattern = pat;
      window.__ydtbStrikeDur = dur;
      window.__ydtbStrikePulses = (pat === 5) ? (5 + Math.floor(Math.random() * 3)) : ((pat === 2) ? (Math.random() < 0.5 ? 3 : 4) : (pat === 3 ? (Math.random() < 0.45 ? 2 : 3) : 2));
      // Queue real recorded thunder sound after a randomized distance delay (0.3-2.5s)
      if (!window.__ydtbPendingThunders) window.__ydtbPendingThunders = [];
      const bigStrike = (pat === 3 || pat === 5 || (pat === 4 && Math.random() < 0.55));
      const tDelayMs = bigStrike ? (300 + Math.random() * 850) : (950 + Math.random() * 1550);
      const tGain = bigStrike ? (0.58 + Math.random() * 0.26) : (0.24 + Math.random() * 0.24);
      const tRate = bigStrike ? (0.88 + Math.random() * 0.16) : (0.72 + Math.random() * 0.18);
      const tLp = bigStrike ? (2600 + Math.random() * 3200) : (480 + Math.random() * 750);
      window.__ydtbPendingThunders.push({ at: now + tDelayMs, gain: tGain, rate: tRate, lp: tLp });
      const prevSeed = (typeof window.__ydtbStrikeSeed === "number") ? window.__ydtbStrikeSeed : 0.14;
      if (follow) {
        // Follow-up strike: slightly different azimuth from the strike it answers
        const dir = Math.random() < 0.5 ? -1 : 1;
        window.__ydtbStrikeSeed = A.clamp(prevSeed + dir * (0.09 + Math.random() * 0.15), -0.46, 0.46);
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
      } else if (pat === 3) {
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
      } else if (pat === 4) {
        // Single sharp bolt flash with crisp fast decay
        const spike = 1.0 * g(0.022, 0.024);
        const tail = 0.22 * Math.exp(-Math.max(0, ageS - 0.03) * 18.0);
        env = Math.max(spike, tail);
      } else {
        // Long rolling flicker: 5-7 irregular undulating pulses over a glowing storm-cloud bed
        const u = ageS / strikeDur;
        let pulses = 0;
        const cnt = Math.max(5, Math.min(7, nPulse));
        for (let i = 0; i < cnt; i++) {
          const fr = (i + 0.35 + 0.25 * Math.sin(i * 2.17)) / (cnt + 0.2);
          const am = (i === 1 || i === Math.floor(cnt * 0.6)) ? 0.95 : (0.52 + 0.26 * Math.abs(Math.sin(i * 1.73)));
          const w = strikeDur * (0.042 + 0.016 * (i % 3));
          pulses = Math.max(pulses, am * g(strikeDur * fr, w));
        }
        const bed = 0.28 * Math.pow(Math.sin(Math.min(1, u) * Math.PI), 0.75) * (0.65 + 0.35 * Math.sin(u * Math.PI * (cnt + 1.5)));
        env = Math.max(pulses, bed);
      }
      lightningIntensity = A.clamp(env, 0, 1) * stormMix;
    }
  }
  if (window.YDTB_HALL_STORM_LIGHT) {
    lightningIntensity = window.YDTB_HALL_STORM_LIGHT.update(now, rainMix, stormMix);
    window.YDTB_HALL_STORM_LIGHT.thunderTick(now, rainMix, stormMix);
  }
  // Fire due thunder sounds during storms
  else if (window.__ydtbPendingThunders && window.__ydtbPendingThunders.length) {
    if (stormMix <= 0.05) {
      window.__ydtbPendingThunders.length = 0;
    } else {
      const rem = [];
      for (let i = 0; i < window.__ydtbPendingThunders.length; i++) {
        const th = window.__ydtbPendingThunders[i];
        if (now >= th.at) {
          const C = window._YDTB_CORE;
          if (C && typeof C.playThunder === "function") C.playThunder(th.gain, th.rate, th.lp);
        } else {
          rem.push(th);
        }
      }
      window.__ydtbPendingThunders = rem;
    }
  }
  const lightningSeed = (A.testOverride && typeof A.testOverride.lightningSeed === "number") ? A.testOverride.lightningSeed : ((typeof window.__ydtbStrikeSeed === "number") ? window.__ydtbStrikeSeed : 0.14);
  window.__ydtbWeatherState = { weather: ti.weather, rainMix, stormMix, snowMix, fogMix, wetness: weatherWetness, lightning: lightningIntensity, lightningSeed };
  let glCanvas = null;
  const glLayered = !!(window.REAL_APT_GL && window.REAL_APT_GL.isLayered && window.REAL_APT_GL.isLayered());
  // Perf Pass 1 (Fix 4) + Pass 1b: while a settled Calendar / Corkboard close-up is static (incl. the Hand
  // Polaroid Picker modal on the corkboard), freeze the 3D backdrop on the layered WebGL canvas instead of
  // re-shading the full-screen plaster/brick wall every frame. Window views (animated weather) and the room
  // (cat / bulb / dust) are never frozen. Any change to view, size, lighting, time-of-day, power, weather,
  // camera, corkboard state / note zoom / picker, or calendar month invalidates the key and re-renders once.
  const cvHostForKey = A.ctx && A.ctx.canvas;
  // Perf Pass 1c: the settled PC close-up (view "pcZoom") joins the static freeze; the 2D OS glass
  // (drawPcOsOnGlass) keeps drawing every frame on the overlay canvas.
  const staticCloseUpWebGL = !A.albumAnim && ( !!(
    glLayered &&
    (A.view === "calendar" || A.view === "corkboard" || A.view === "pcZoom") && !A.camAnim &&
    !(A.monPwrAnimating && A.monPwrAnimating()) && /* monitor power animation needs live WebGL frames */
    !A.solarAnim && !A.doorMoving && !doorOpenFlag && A.doorProg <= 0.001 &&
    Math.abs(A.lightMix - (litFlag ? 1 : 0)) < 0.004
  ));
  let staticCloseUpKey = false;
  let cuA = null, cuB = null, cuC = null;
  if (staticCloseUpWebGL) {
    staticCloseUpKey = true;
    if (A.view === "corkboard") { cuA = A.getCorkboardLiveState().sig + (A.corkHandHover ? "|hov" : ""); cuB = (A.corkNoteZoom ? A.corkNoteZoom.id + (A.corkLiftHiddenId() ? "" : "|back") : "") + (A.corkPerkCard ? "|perk" + A.corkPerkCard.slot + (A.corkPerkCard.closing ? "c" : "") : ""); cuC = A.corkHandPicker ? 1 : 0; }
    else if (A.view === "calendar") { cuA = A.calVer; cuB = A.calMonth; cuC = A.calYear; }
    else { cuA = A.pcDesktopOn ? 1 : 0; }
  }
  const _wxSnap = { lt: lightningIntensity, sm: stormMix, rm: rainMix, snm: snowMix, fm: fogMix };
  const staticCloseUpSame = !!(staticCloseUpKey && _cuSnap.valid && _snapBaseMatches(_cuSnap, cvHostForKey, ti, powerOnFlag, _wxSnap) &&
    _cuSnap.kind === A.view && _cuSnap.a === cuA && _cuSnap.b === cuB && _cuSnap.c === cuC);
  // Perf Pass 1c: settled Window views ("window" tap zoom and "windowClose" drag-look) keep slow cloud drift by
  // re-rendering the 3D backdrop at ~15 Hz (every 67 ms) instead of every frame. Any change to the key (camera
  // pose while dragging to look, lighting, time-of-day, power, weather, size) renders live immediately.
  const windowThrottleView = !!(
    glLayered &&
    (A.view === "window" || A.view === "windowClose") && !A.camAnim &&
    !A.solarAnim && !A.doorMoving && !doorOpenFlag && A.doorProg <= 0.001 &&
    Math.abs(A.lightMix - (litFlag ? 1 : 0)) < 0.004
  );
  const windowStaticKey = windowThrottleView;
  const windowStaticSame = !!(windowThrottleView && _winSnap.valid && _snapBaseMatches(_winSnap, cvHostForKey, ti, powerOnFlag, _wxSnap) &&
    _winSnap.lyaw === _q4(A.winCloseLook.yaw) && _winSnap.lpitch === _q4(A.winCloseLook.pitch) && _winSnap.drag === (A.winLookDrag ? 1 : 0) &&
    _winSnap.syaw === _q4(A.winStoolLook.yaw) && _winSnap.sdrag === (A.winStoolDrag ? 1 : 0));
  if (!windowThrottleView) { _windowStaticKey = ""; _winSnap.valid = false; }
  if (window.REAL_APT_GL) {
    if (staticCloseUpWebGL && staticCloseUpSame && _staticCloseUpKey && window.REAL_APT_GL.getCanvas && window.REAL_APT_GL.getCanvas()) {
      glCanvas = window.REAL_APT_GL.getCanvas();
      A.aptPerfStats.staticCloseUpSkipCount++;
      if (A.view === "corkboard" && A.corkHandPicker) A.aptPerfStats.pickerBackdropCacheHits++;
    } else {
      // v130 Cherry-Pick #2: window 60 FPS uncap — the settled-window frame-skip throttle
      // (windowThrottleView, ~15-30 Hz backdrop reuse) is removed so the window view renders every frame.
      glCanvas = window.REAL_APT_GL.render({
        cam: A.cam,
        now,
        lightMix: A.lightMix,
        dayMix: ti.dayMix,
        duskMix: ti.duskMix,
        powerOn: A.monPwrGlow ? A.monPwrGlow() : (powerOnFlag !== false ? 1 : 0), /* monitor glow fades with power animation */
        elecOn: (window._YDTB_CORE && window._YDTB_CORE.so === false) ? 0 : 1, /* building electricity (_C.so) for hallway fixtures */
        doorProg: A.doorProg,
        rainMix,
        snowMix,
        overMix,
        stormMix,
        fogMix,
        weather: ti.weather,
        wetness: weatherWetness,
        lightning: lightningIntensity,
        lightningSeed,
        cordJig: A.cordJig,
        showBulb,
        cat: A.cat,
        packCount: A.heldPackCount(),
        albumPose: A.computeAlbumPose(now),
        paintState: A.getPaintingRenderState(),
        sunDir: ti.sunDir,
        moonDir: ti.moonDir,
        hallRattle: A.getHallRattleRenderState ? A.getHallRattleRenderState(now) : null,
        dtbDoorProg: A.dtbDoorProg || 0,
        view: A.view
      });
      // Re-check layered after first init() inside render()
      const nowLayered = !!(window.REAL_APT_GL.isLayered && window.REAL_APT_GL.isLayered());
      if (nowLayered && staticCloseUpWebGL && glCanvas) {
        _staticCloseUpKey = "1";
        _snapBaseStore(_cuSnap, cvHostForKey, ti, powerOnFlag, _wxSnap);
        _cuSnap.kind = A.view; _cuSnap.a = cuA; _cuSnap.b = cuB; _cuSnap.c = cuC;
        _cuSnap.valid = true;
      } else {
        _staticCloseUpKey = "";
        _cuSnap.valid = false;
      }
      _pickerBackdropKey = _staticCloseUpKey;
      if (nowLayered && windowThrottleView && glCanvas) {
        _windowStaticKey = "1";
        _snapBaseStore(_winSnap, cvHostForKey, ti, powerOnFlag, _wxSnap);
        _winSnap.lyaw = _q4(A.winCloseLook.yaw); _winSnap.lpitch = _q4(A.winCloseLook.pitch); _winSnap.drag = A.winLookDrag ? 1 : 0;
        _winSnap.syaw = _q4(A.winStoolLook.yaw); _winSnap.sdrag = A.winStoolDrag ? 1 : 0;
        _winSnap.valid = true;
        _lastWindowGlRenderMs = now;
        A.aptPerfStats.windowLiveRenderCount++;
      } else {
        _windowStaticKey = "";
        _winSnap.valid = false;
      }
    }
  }

  if (glCanvas) {
    const useLayered = !!(window.REAL_APT_GL && window.REAL_APT_GL.isLayered && window.REAL_APT_GL.isLayered()) && !doorOpenFlag && A.doorProg <= 0.001;
    let bloomFx = null;
    if (useLayered) {
      // Perf Pass 1 (Fix 2): zero-blit DOM-layered WebGL canvas behind transparent 2D overlay canvas
      window.REAL_APT_GL.setVisible(true);
      A.ctx.clearRect(0, 0, A.LW, A.LH);
      A.aptPerfStats.glBlitSkipCount++;
      // Bloom fix: additive halo/motes layer (plus-lighter) between #glc and #c
      bloomFx = _bloomLayer(A.ctx, true);
    } else {
      _bloomLayer(A.ctx, false);
      // Fallback or PLAY door swing (so Ae.irisSnap captures the full 3D room snapshot)
      const cvHost = A.ctx.canvas;
      const sameSz = cvHost && glCanvas.width === cvHost.width && glCanvas.height === cvHost.height;
      const smPrev = A.ctx.imageSmoothingEnabled, sqPrev = A.ctx.imageSmoothingQuality;
      if (sameSz) {
        A.ctx.imageSmoothingEnabled = false;
      } else {
        A.ctx.imageSmoothingEnabled = true; A.ctx.imageSmoothingQuality = "medium";
      }
      A.ctx.drawImage(glCanvas, 0, 0, A.LW, A.LH);
      A.ctx.imageSmoothingEnabled = smPrev; A.ctx.imageSmoothingQuality = sqPrev;
    }

    const fx = bloomFx || A.ctx;
    // Photoreal Edison bulb warm bloom halo
    // cp58: from the hallway, outside the closed apartment door, the bulb is behind the door.
    // Its screen-space halo was painted on top of the hallway face as a fake warm blob.
    const bulbHaloHidden = A.bulbHaloVisible ? !A.bulbHaloVisible() : false;
    if (showBulb && A.lightMix > 0.04 && !bulbHaloHidden) {
      const pBulb = A.proj([A.BULB.x, A.BULB.y - 0.01, A.BULB.z]);
      if (pBulb.d > A.NEAR) {
        fx.save();
        fx.globalCompositeOperation = "lighter";
        const g1 = _cachedHaloGrad(A.ctx, A.lightMix, pBulb.x, pBulb.y);
        fx.fillStyle = g1;
        fx.beginPath(); fx.arc(pBulb.x, pBulb.y, 68, 0, Math.PI * 2); fx.fill();
        fx.restore();
      }
    }

    // Delicate soft bokeh dust motes strictly inside the diagonal window sunbeam shaft
    if (ti.dayMix > 0.25 && !stormy && A.view === "room") {
      fx.save();
      fx.globalCompositeOperation = "lighter";
      const tSec = now * 0.001;
      for (let i = 0; i < 18; i++) {
        const s1 = A.hash2(i, 11.3), s2 = A.hash2(i, 29.7), s3 = A.hash2(i, 47.1);
        // Parameterize strictly along the sunbeam ray entering the right window (x=XW -> floor)
        const rayT = 0.18 + ((s1 + tSec * 0.012) % 1.0) * 2.15;
        const winY = A.lerp(A.WIN.y1 + 0.16, A.WIN.y2 - 0.12, s2);
        const winZ = A.lerp(A.WIN.z1 + 0.14, A.WIN.z2 - 0.14, s3);
        const mx = A.XW - 0.80 * rayT + Math.sin(tSec * 0.5 + i * 1.7) * 0.03;
        const my = winY - 0.58 * rayT + Math.cos(tSec * 0.4 + i * 1.3) * 0.025;
        const mz = winZ + 0.14 * rayT;
        if (my < 0.12 || mx < -1.4) continue;
        const pm = A.proj([mx, my, mz]);
        if (pm.d > A.NEAR && pm.x > 0 && pm.x < A.LW && pm.y > 0 && pm.y < A.LH) {
          const tw = 0.40 + 0.60 * Math.sin(tSec * 1.8 + i * 2.1);
          const rad = 1.6 + s3 * 1.5;
          const alpha = 0.24 * tw * ti.dayMix;
          const mg = _cachedMoteGrad(A.ctx, i, rad, alpha.toFixed(3));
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
    _bloomLayer(A.ctx, false);
    A.drawQ.length = 0;
    A.buildRoom(now, A.lightMix, ti, powerOnFlag !== false);
    A.drawCat(now, A.lightMix, ti);
    A.shellQ.sort((a, b) => b.d - a.d);
    for (let i = 0; i < A.shellQ.length; i++) A.shellQ[i].fn();
    A.drawQ.sort((a, b) => b.d - a.d);
    for (let i = 0; i < A.drawQ.length; i++) A.drawQ[i].fn();
  }

  // Subtle dark-room vignette when bulb is off
  if (A.lightMix < 0.96 && A.view === "room") {
    const vg = _cachedVignetteGrad(A.ctx, A.lightMix);
    A.ctx.fillStyle = vg;
    A.ctx.fillRect(0, 0, A.LW, A.LH);
  }

  // Pass 8: warm sliding-down petting glide trail + floating hearts/sparkles when petting cat at window
  A.drawPetEffects(dt);

  // Pass 4: live DTB OS desktop on the 3D CRT glass (fades in over the last 20% of the PC zoom)
  A.drawPcOsOnGlass(A.pcUiAlpha());

  // v130cp23: Rain beads & rivulets are now rendered in true depth-tested WebGL2 (MAT 18 glass pane) so they NEVER bleed across wooden sashes or interior sill; keep 2D edge frost for snow only
  if (glCanvas && snowMix > 0.5) A.drawWindowWeather(now, ti, 0, snowMix);

  // Pass 22: keep 3D wall corkboard synced + crisp native-DPI interactive composite while zoomed
  A.ensureCorkboardTexture(false);
  if (glCanvas) A.drawSharpCorkboard(ti, A.lightMix);

  // Pass 10: crisp native-DPI calendar composite while zoomed into the calendar
  if (glCanvas) A.drawSharpCalendar(ti, A.lightMix);

  // Centered STEP BACK button (top-left in window zoom so it never overlaps the cat or stool!); centered Solar-Cycle button in room HUD
  A.stepBackRect = null;
  A.sunCycleRect = null;
  A.weatherBtnRect = null;
  A.calHits = null;
  if ((A.view === "window" || A.view === "windowClose") && !A.camAnim) {
    A.stepBackRect = A.drawCenteredButton(10, 10, 92, 24, "STEP BACK", true);
    const lbl = A.solarAnim ? "CYCLING" : (ti.isNight ? "TO DAY" : "TO NIGHT");
    A.sunCycleRect = A.drawCenteredButton(A.LW - 88, 10, 78, 24, lbl, true);
    A.weatherBtnRect = A.drawWeatherButton((A.LW - 168) * 0.5, A.LH - 38, 168, 26, ti.weather, ti.isNight);
    if (A.view === "windowClose" && !A.winCloseLook.moved) {
      const age = now - (A.winCloseLook.enteredAt || now);
      if (age < 4200) {
        const a = age > 3400 ? A.clamp(1 - (age - 3400) / 800, 0, 1) : 1;
        A.ctx.save();
        A.ctx.globalAlpha = a;
        const hw = 166, hh = 22, hx = (A.LW - hw) * 0.5, hy = A.LH - 68;
        A.ctx.fillStyle = "rgba(14,16,22,0.84)";
        A.ctx.beginPath(); A.ctx.roundRect(hx, hy, hw, hh, 5); A.ctx.fill();
        A.ctx.strokeStyle = "rgba(220,204,168,0.65)"; A.ctx.lineWidth = 1; A.ctx.stroke();
        A.ctx.fillStyle = "#f2ead8";
        A.ctx.font = 'bold 7.5px "Silkscreen", monospace';
        A.ctx.textAlign = "center"; A.ctx.textBaseline = "middle";
        A.ctx.fillText("DRAG TO LOOK AROUND", A.LW * 0.5, hy + hh * 0.5 + 0.5);
        A.ctx.restore();
      }
    }
  } else if (A.view === "calendar" && !A.camAnim) {
    A.calHits = A.computeCalendarHits();
    A.stepBackRect = A.drawCenteredButton(A.LW / 2 - 52, A.LH - 38, 104, 26, "STEP BACK", true);
  } else if (A.view === "corkboard" && !A.camAnim) {
    if (!A.corkNoteZoom && !A.corkHandPicker && !A.corkPerkCard) A.stepBackRect = A.drawCenteredButton(A.LW / 2 - 52, A.LH - 38, 104, 26, "STEP BACK", true);
  } else if (A.view === "painting" && !A.camAnim) {
    A.stepBackRect = A.drawCenteredButton(10, 10, 92, 24, "STEP BACK", true);
  } else if (A.view === "room" && !A.camAnim) {
    const lbl = A.solarAnim ? "CYCLING" : (ti.isNight ? "TO DAY" : "TO NIGHT");
    A.sunCycleRect = A.drawCenteredButton(A.LW - 76, 10, 68, 22, lbl, true);
  }
  // cp30: monitor power LED (green = on, red = off) + first-launch power-button pop-up
  if (A.monPwrDrawDarkGlass) A.monPwrDrawDarkGlass();
  if (A.monPwrDrawLed) A.monPwrDrawLed(powerOnFlag);
  // v128 WIP: 3D Card Album hover cue, live pack count badge, no-packs toast
  A.drawAlbumRoomOverlay(A.ctx);
  if (A.drawHallwayOverlay) A.drawHallwayOverlay(A.ctx);
  if (A.stepDtbDoorLaunch) A.stepDtbDoorLaunch(dt);
  if (A.drawDtbDoorFade) A.drawDtbDoorFade(A.ctx);
  A.ctx.restore();
  return true;
}
})();
