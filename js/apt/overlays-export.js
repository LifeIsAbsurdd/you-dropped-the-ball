// Window weather 2D overlay & final window.REAL_APT export
(function () {
  "use strict";
  const A = (window._YDTB_APT = window._YDTB_APT || {});

  A.drawWindowWeather = drawWindowWeather;

function drawWindowWeather(now, ti, rainMix, snowMix) {
  A.updateProj();
  const xi = A.XW + 0.125;
  const sp = A.screenPoly([[xi, A.WIN.y1 + 0.055, A.WIN.z1 + 0.048], [xi, A.WIN.y1 + 0.055, A.WIN.z2 - 0.048], [xi, A.WIN.y2 - 0.048, A.WIN.z2 - 0.048], [xi, A.WIN.y2 - 0.048, A.WIN.z1 + 0.048]]);
  if (!sp || sp.length < 3) return;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const q of sp) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
  if (x1 < 0 || x0 > A.LW || y1 < 0 || y0 > A.LH) return;
  const w = x1 - x0, h = y1 - y0;
  const t = now * 0.001;
  const day = A.clamp(ti.dayMix, 0, 1);
  A.ctx.save();
  A.ctx.beginPath(); A.ctx.moveTo(sp[0][0], sp[0][1]);
  for (let i = 1; i < sp.length; i++) A.ctx.lineTo(sp[i][0], sp[i][1]);
  A.ctx.closePath(); A.ctx.clip();
  if (rainMix > 0.5) {
    // moody wet-glass tint
    A.ctx.fillStyle = "rgba(40,52,70," + (0.10 + 0.06 * day).toFixed(3) + ")";
    A.ctx.fillRect(x0, y0, w, h);
    // Pass 21: 3D depth-layered rain streaks are rendered in WebGL2 MAT 18; keep fine glass beads + rivulets here
    // Pass 18: fine realistic glass water beads + subtle vertical wet rivulet trails
    const dropScale = Math.min(w / 145, 1.35);
    for (const d of A.paneDrops) {
      const slide = (d.ph + t * d.sp) % 1;
      const dx = x0 + d.u * w;
      const dy = y0 + ((d.v + slide * (d.riv ? 0.55 : 0.20)) % 1) * h;
      const rr = Math.max(0.45, d.r * dropScale);
      if (d.riv) {
        const trailLen = h * (0.045 + 0.055 * A.hash2(d.u * 31, d.v * 17));
        const tg = A.ctx.createLinearGradient(dx, dy - trailLen, dx, dy);
        tg.addColorStop(0, "rgba(200,220,242,0)");
        tg.addColorStop(1, "rgba(205,224,244," + (0.14 + 0.12 * day).toFixed(3) + ")");
        A.ctx.strokeStyle = tg;
        A.ctx.lineWidth = Math.max(0.45, rr * 0.65);
        A.ctx.beginPath();
        A.ctx.moveTo(dx, Math.max(y0, dy - trailLen));
        A.ctx.lineTo(dx + Math.sin(dy * 0.15 + d.ph * 6.28) * rr * 0.6, dy);
        A.ctx.stroke();
      }
      // soft shadow under bead
      A.ctx.fillStyle = "rgba(14,22,34,0.22)";
      A.ctx.beginPath(); A.ctx.ellipse(dx + rr * 0.18, dy + rr * 0.32, rr * 0.92, rr * 1.18, 0, 0, Math.PI * 2); A.ctx.fill();
      // translucent water lens body
      A.ctx.fillStyle = "rgba(186,210,236," + (0.16 + 0.14 * day).toFixed(3) + ")";
      A.ctx.beginPath(); A.ctx.ellipse(dx, dy, rr * 0.88, rr * 1.14, 0, 0, Math.PI * 2); A.ctx.fill();
      // crisp upper-left specular pinpoint
      A.ctx.fillStyle = "rgba(255,255,255," + (0.48 + 0.28 * day).toFixed(3) + ")";
      A.ctx.beginPath(); A.ctx.arc(dx - rr * 0.26, dy - rr * 0.36, Math.max(0.25, rr * 0.26), 0, Math.PI * 2); A.ctx.fill();
    }
    // condensation haze creeping up from the sill
    const cg = A.ctx.createLinearGradient(0, y1, 0, y0 + h * 0.55);
    cg.addColorStop(0, "rgba(206,220,236,0.22)"); cg.addColorStop(1, "rgba(206,220,236,0)");
    A.ctx.fillStyle = cg; A.ctx.fillRect(x0, y0, w, h);
  }
  if (snowMix > 0.5) {
    // cold bluish glass tint + frost creeping in from the frame edges
    A.ctx.fillStyle = "rgba(150,170,200," + (0.06 + 0.05 * day).toFixed(3) + ")";
    A.ctx.fillRect(x0, y0, w, h);
    // Pass 21: 3D multi-depth drifting snowflakes are rendered in WebGL2 MAT 18; keep delicate edge frost here
    const edge = Math.max(3, w * 0.10);
    const fg1 = A.ctx.createLinearGradient(0, y1, 0, y1 - edge * 1.6);
    fg1.addColorStop(0, "rgba(232,240,250,0.55)"); fg1.addColorStop(1, "rgba(232,240,250,0)");
    A.ctx.fillStyle = fg1; A.ctx.fillRect(x0, y1 - edge * 1.6, w, edge * 1.6);
    const fg2 = A.ctx.createLinearGradient(x0, 0, x0 + edge, 0);
    fg2.addColorStop(0, "rgba(232,240,250,0.35)"); fg2.addColorStop(1, "rgba(232,240,250,0)");
    A.ctx.fillStyle = fg2; A.ctx.fillRect(x0, y0, edge, h);
    const fg3 = A.ctx.createLinearGradient(x1, 0, x1 - edge, 0);
    fg3.addColorStop(0, "rgba(232,240,250,0.35)"); fg3.addColorStop(1, "rgba(232,240,250,0)");
    A.ctx.fillStyle = fg3; A.ctx.fillRect(x1 - edge, y0, edge, h);
  }
  A.ctx.restore();
}

window.REAL_APT = {
  isReady: () => true,
  syncBackingStore: A.syncBackingStore,
  hostInfo: A.hostInfo,
  perfStats: () => ({
    ...(window.REAL_APT_GL && window.REAL_APT_GL.perfStats ? window.REAL_APT_GL.perfStats() : {}),
    ...A.aptPerfStats,
    hostReallocs: A.hostReallocs,
    glLayered: !!(window.REAL_APT_GL && window.REAL_APT_GL.isLayered && window.REAL_APT_GL.isLayered())
  }),
  DOOR_MS: A.DOOR_MS,
  draw: A.draw,
  syncHotspots: A.syncHotspots,
  cordPulled: A.cordPulled,
  leftMain: A.leftMain,
  resetInput: A.resetInput,
  zoomWindow: A.zoomWindow,
  zoomWindowClose: A.zoomWindowClose,
  setStoolLook: (yawDeg) => {
    const r = A.clamp((Number(yawDeg) || 0) * Math.PI / 180, -A.STOOL_LOOK_LIMIT, A.STOOL_LOOK_LIMIT);
    A.winStoolLook.yaw = r; A.winStoolLook.tYaw = r;
    if (A.view === "window" && !A.camAnim) { A.cam.yaw = A.WIN_CAM.yaw + r; A.cam.pitch = A.WIN_CAM.pitch; }
    return r * 180 / Math.PI;
  },
  getStoolLook: () => ({ yawDeg: A.winStoolLook.yaw * 180 / Math.PI, tYawDeg: A.winStoolLook.tYaw * 180 / Math.PI, view: A.view, limitDeg: A.STOOL_LOOK_LIMIT * 180 / Math.PI, dragging: !!A.winStoolDrag, camAnim: !!A.camAnim }),
  getStoolDebug: () => ({ view: A.view, camAnim: !!A.camAnim, cam: { ...A.cam }, stepBack: A.stepBackRect, weather: A.weatherBtnRect, sun: A.sunCycleRect, LW: A.LW, LH: A.LH, catOnStool: !!A.cat.onStool, catBox: A.catScreenBox(), petTarget: A.cat.petTarget, time: (() => { const t = A.getTimeInfo(false); return { hour: t.hour, weather: t.weather, isNight: t.isNight }; })(), solarAnim: !!A.solarAnim, longPress: !!A.winLongPress }),
  triggerStreetEvent: (id, seekSec) => {
    if (!window.LivingStreetDirector) return null;
    const st = window.LivingStreetDirector.trigger(id, seekSec);
    if (window.REAL_APT_GL && window.REAL_APT_GL.markDirty) window.REAL_APT_GL.markDirty();
    return st;
  },
  getStreetEventState: () => (window.LivingStreetDirector ? window.LivingStreetDirector.getState() : null),
  setWindowLook: (yawOff, pitchOff) => {
    A.winCloseLook.tYaw = A.clamp(yawOff || 0, -0.72, 0.72);
    A.winCloseLook.tPitch = A.clamp(pitchOff || 0, -0.82, 0.74);
    A.winCloseLook.yaw = A.winCloseLook.tYaw;
    A.winCloseLook.pitch = A.winCloseLook.tPitch;
    A.winCloseLook.moved = true;
  },
  getWindowLook: () => ({ yaw: +A.winCloseLook.yaw.toFixed(3), pitch: +A.winCloseLook.pitch.toFixed(3), tYaw: +A.winCloseLook.tYaw.toFixed(3), tPitch: +A.winCloseLook.tPitch.toFixed(3) }),
  getRoomPan: () => ({ yaw: +A.roomLook.yaw.toFixed(3), targetYaw: +A.roomLook.targetYaw.toFixed(3), holding: false, holdRemainingMs: 0 }),
  setRoomPan: (yawOff, holdMs) => {
    A.roomLook.targetYaw = A.clamp(yawOff || 0, -0.44, 0.44);
  },
  openHandPicker: A.openHandPicker,
  closeHandPicker: A.closeHandPicker,
  stepHandPicker: A.stepHandPicker,
  getHandPickerState: () => A.corkHandPicker ? { open: true, idx: A.corkHandPicker.idx, hits: A.corkHandHits } : { open: false },
  zoomCalendar: A.zoomCalendar,
  zoomCorkboard: A.zoomCorkboard,
  zoomPainting: A.zoomPainting,
  setPaintingMiniGameState: A.setPaintingMiniGameState,
  getPaintingMiniGameState: () => ({ view: A.view, ...A.getPaintingRenderState(), strikes: A.paintMG.strikes }),
  getPaintingHammerRestScreenRect: A.getPaintingHammerRestScreenRect,
  getPaintingCanvasScreenRect: A.getPaintingCanvasScreenRect,
  nudgePainting: A.nudgePainting,
  strikePaintingNail: A.strikePaintingNail,
  getCorkboardState: () => {
    const st = A.getCorkboardLiveState();
    const tasksDoneCount = Array.isArray(st.tasks) ? st.tasks.filter((t) => !!(t && t[1])).length : 0;
    return { activeHandId: st.activeHandId, hands: st.hands.map((h) => ({ id: h.id, name: h.name })), rank: st.rank, title: st.title, bosses: st.bosses, checkpoint: st.checkpoint, worthText: st.worthText, goals: st.goals, tasks: st.tasks, tasksDoneCount, noteZoom: A.corkNoteZoom ? A.corkNoteZoom.id : null, perkCard: A.corkPerkCard ? A.corkPerkCard.slot : null, handPicker: !!A.corkHandPicker, toast: A.corkToast ? A.corkToast.txt : null };
  },
  getCorkboardHits: A.getCorkboardHits, raycastCorkboard: A.raycastCorkboard,
  selectCorkHand: A.selectCorkHand,
  isCamAnim: () => !!A.camAnim,
  getView: () => A.view,
  onCalendarClick: A.onCalendarClick,
  stepBack: A.stepBack,
  CALENDAR_MONTH_IMAGES: A.CALENDAR_MONTH_IMAGES,
  setCalendarMonthImage: A.setCalendarMonthImage,
  setCalendarNote: A.setCalendarNote,
  changeCalendarMonth: A.changeCalendarMonth,
  getCalendarState: () => ({ year: A.calYear, month: A.calMonth, monthName: A.CAL_MONTH_NAMES[A.calMonth], selected: A.calSelected, hits: A.calHits }),
  getCalendarBills: (y, m, d) => A.getCalendarBillsForDay(y, m, d),
  catPetState: () => ({ petAmt: +A.cat.petAmt.toFixed(3), petSlide: +A.cat.petSlide.toFixed(3), petCount: A.cat.petCount, trailLen: A.petTrail.length, motesLen: A.petMotes.length, petting: !!A.petGrab, purrVol: +A.purrVol.toFixed(3), purrTarget: +A.purrTargetVol.toFixed(3), purrPlaying: !!(A.purrAudioEl && !A.purrAudioEl.paused), purrReady: !!(A.purrAudioEl && A.purrAudioEl.readyState >= 1) }),
  setDebugCam: (c) => { if (c) { A.camAnim = null; A.cam = { ...A.cam, ...c }; if (c.yaw != null) A.roomLook.yaw = A.roomLook.targetYaw = A.wrapAngle(c.yaw); if (c.pitch != null) A.roomLook.pitch = A.roomLook.targetPitch = A.clamp(c.pitch, A.ROOM_PITCH_MIN, A.ROOM_PITCH_MAX); } },
  getStandingSpots: () => A.STANDING_SPOTS.map((s) => ({ ...s })),
  getCurrentSpot: () => A.currentSpotId,
  moveToSpot: A.moveToSpot,
  setLookAngles: A.setLookAngles,
  getCam: () => ({ ...A.cam }),
  toggleSunCycle: A.toggleSunCycle,
  placeCatOnStool: () => { A.cat.x = A.STOOL.x; A.cat.z = A.STOOL.z; A.cat.y = A.STOOL.h; A.cat.onStool = true; A.cat.st = "sit"; A.cat.air = false; A.cat.ap = null; A.cat.jump = null; A.cat.yaw = Math.PI * 0.65; A.cat.until = performance.now() + 60000; },
  setCatState: (st, opts) => {
    const o = opts || {};
    A.grab = null;
    A.cat.air = st === "air";
    if (!A.cat.air) A.cat.ap = null;
    A.cat.jump = null;
    A.cat.spin = 0; A.cat.spinV = 0;
    if (o.onStool != null) A.cat.onStool = !!o.onStool;
    if (o.x != null) A.cat.x = o.x;
    if (o.z != null) A.cat.z = o.z;
    if (o.y != null) A.cat.y = o.y;
    else if (o.onStool) { A.cat.x = A.STOOL.x; A.cat.z = A.STOOL.z; A.cat.y = A.STOOL.h; }
    if (o.yaw != null) A.cat.yaw = o.yaw;
    A.cat.st = st;
    A.cat.until = performance.now() + (o.durMs || 60000);
  },
  throwCat: (vx, vy) => {
    A.grab = null;
    A.cat.onStool = false;
    const ap = A.worldToAp(A.cat.x, Math.max(A.cat.y, 0.25), A.cat.z);
    A.cat.st = "air"; A.cat.air = true;
    A.cat.ap = { sx: ap.sx, zy: ap.zy, ha: Math.max(ap.ha, 45), vx: vx != null ? vx : 140, vz: 0, vh: vy != null ? vy : 210 };
    A.cat.spin = 0; A.cat.spinV = 0.22;
  },
  setCatCoat: (name) => (window.REAL_APT_SCENE && window.REAL_APT_SCENE.setCatCoat) ? window.REAL_APT_SCENE.setCatCoat(name) : false,
  getCatCoat: () => (window.REAL_APT_SCENE && window.REAL_APT_SCENE.getCatCoat) ? window.REAL_APT_SCENE.getCatCoat() : null,
  catDebug: () => (window.REAL_APT_SCENE && window.REAL_APT_SCENE.getCatDebug) ? window.REAL_APT_SCENE.getCatDebug() : null,
  catBrain: () => (A.catBrain ? A.catBrain.getThoughts() : null),
  catSave: () => (window.YDTB_CREATURE_SAVE ? window.YDTB_CREATURE_SAVE.getActiveCreature() : null),
  stool: () => ({ ...A.STOOL }),
  desk: () => ({ ...A.DESK, x0: A.DESK_X0, x1: A.DESK_X1, underY: A.DESK_UNDER_Y, crt: { ...A.CRT_BOX } }),
  walkable: A.walkable,
  placeCatOnCrt: () => { A.cat.x = A.CRT_TOP_C.x; A.cat.z = A.CRT_TOP_C.z; A.cat.y = A.CRT_TOP_Y; A.cat.onCrt = true; A.cat.onDesk = false; A.cat.onStool = false; A.cat.st = "sit"; A.cat.air = false; A.cat.ap = null; A.cat.jump = null; A.cat.yaw = Math.PI * 0.5; A.cat.until = performance.now() + 60000; },
  jumpCatToCrt: (viaDesk) => {
    A.grab = null; A.cat.air = false; A.cat.ap = null; A.cat.onStool = false;
    const now = performance.now();
    if (viaDesk) {
      const spot = A.nearestClearDeskSpot(-A.XW + 0.36, 3.29);
      A.cat.x = spot[0]; A.cat.z = spot[1]; A.cat.y = A.DESK.h; A.cat.onDesk = true; A.cat.onCrt = false;
      A.cat.st = "crouch"; A.cat.crouch = 0; A.cat.until = now + 360; A.cat.jumpGoal = "crtFromDesk";
    } else {
      A.cat.onDesk = false; A.cat.onCrt = false; A.cat.y = 0;
      A.cat.x = A.DESK_X1 + 0.30; A.cat.z = 2.40;
      A.cat.st = "crouch"; A.cat.crouch = 0; A.cat.until = now + 360; A.cat.jumpGoal = "crt";
    }
  },
  inspectInfo: () => ({ inspecting: !!(A.grab && A.grab.inspect && A.grab.inspect.target === 1), active: !!(A.grab && A.grab.inspect), blend: A.grab && A.grab.inspect ? +A.grab.inspect.blend.toFixed(3) : 0, yaw: +(A.cat.inspectYaw || 0).toFixed(3), pitch: +(A.cat.inspectPitch || 0).toFixed(3), roll: +(A.cat.inspectRoll || 0).toFixed(3), dist: A.grab && A.grab.inspect ? +A.grab.inspect.dist.toFixed(3) : null, mode: A.grab && A.grab.inspect ? A.grab.inspect.mode : null, ctxMenu: A.ctxMenuCount, pointers: A.inspectPtrs.size }),
  crtTop: () => ({ ...A.CRT_TOP, c: { ...A.CRT_TOP_C } }),
  placeCatOnDesk: () => { A.cat.x = A.DESK_X1 - 0.13; A.cat.z = 2.27; A.cat.y = A.DESK.h; A.cat.onDesk = true; A.cat.onStool = false; A.cat.st = "sit"; A.cat.air = false; A.cat.ap = null; A.cat.jump = null; A.cat.yaw = Math.PI * 0.45; A.cat.until = performance.now() + 60000; },
  projPoint: (x, y, z) => { A.updateProj(); return A.proj([x, y, z]); },
  zoomPc: A.zoomPc,
  monitorFx: () => (A.monPwrFx ? A.monPwrFx() : null),
  monitorPowerState: () => (A.monPwrState ? A.monPwrState() : null),
  returnFromPc: A.returnFromPc,
  armPcCloseGuard: A.armPcCloseGuard,
  pcCloseGuardActive: A.pcCloseGuardActive,
  pcCloseGuardSwallow: A.pcCloseGuardSwallow,
  pcCloseGuardBlocks: () => A.pcCloseGuardBlocks,
  previewPcZoom: A.previewPcZoom,
  exitPcZoom: A.exitPcZoom,
  ensureRoomOnMain: A.ensureRoomOnMain,
  openAlbumFromRoom: A.openAlbumFromRoom,
  previewAlbumGrab: A.previewAlbumGrab,
  clearAlbumPreview: A.clearAlbumPreview,
  getAlbumAnimState: () => ({ active: !!A.albumAnim, dir: A.albumAnim ? A.albumAnim.dir : 0, fade: +A.albumFadeAlpha.toFixed(3), view: A.view }),
  isPcZoom: () => A.view === "pcZoom" || !!A.pcDesktopOn,
  drawPcDesktop: A.drawPcDesktop,
  pcOsHits: () => A.osHits ? JSON.parse(JSON.stringify(A.osHits)) : null,
  pcOsGlass: () => A.osGlassQuad ? JSON.parse(JSON.stringify(A.osGlassQuad)) : null,
  pcUiAlpha: A.pcUiAlpha,
  onPointerDown: A.onPointerDown,
  onPointerMove: A.onPointerMove,
  onPointerUp: A.onPointerUp,
  setWindowTilt: (yaw, pitch) => {
    A.winTilt.tYaw = A.clamp(yaw || 0, -0.34, 0.34);
    A.winTilt.tPitch = A.clamp(pitch || 0, -0.28, 0.24);
    A.winTilt.hYaw = 0; A.winTilt.hPitch = 0;
    A.winTilt.yaw = A.winTilt.tYaw; A.winTilt.pitch = A.winTilt.tPitch;
  },
  setWeather: A.setWeather,
  getWeather: A.getWeather,
  cycleWeather: A.cycleWeather,
  getFleetCount: () => (window.REAL_APT_SCENE && window.REAL_APT_SCENE.getFleetModelCount ? window.REAL_APT_SCENE.getFleetModelCount() : 0),
  getFleetNames: () => (window.REAL_APT_SCENE && window.REAL_APT_SCENE.getFleetNames ? window.REAL_APT_SCENE.getFleetNames() : []),
  setTestStreetModels: (specList) => (window.REAL_APT_SCENE && window.REAL_APT_SCENE.setTestStreetModels ? window.REAL_APT_SCENE.setTestStreetModels(specList) : false),
  getStreetCarState: (i) => (window.REAL_APT_SCENE && window.REAL_APT_SCENE.getStreetCarState ? window.REAL_APT_SCENE.getStreetCarState(i) : null),
  setTestPoliceClock: (t) => { if (window.REAL_APT_SCENE && window.REAL_APT_SCENE.setTestPoliceClock) window.REAL_APT_SCENE.setTestPoliceClock(t); },
  setTestTime: (hour, weather) => {
    if (hour == null && weather == null) A.testOverride = null;
    else A.testOverride = { hour: hour != null ? hour : null, weather: weather || null };
    if (weather === "storm") window.__ydtbWetness = 0.98;
    else if (weather === "rain") window.__ydtbWetness = 0.72;
    else if (weather === "clear" || weather === "cloudy" || weather === "fog" || weather === "snow") window.__ydtbWetness = 0.0;
  },
  setWetness: (v) => {
    window.__ydtbWetness = A.clamp(Number(v) || 0, 0, 1);
    return window.__ydtbWetness;
  },
  getWetness: () => (typeof window.__ydtbWetness === "number" ? window.__ydtbWetness : 0),
  setWindPreview: (opts = {}) => {
    const w = opts.weather || "clear";
    A.setWeather(w);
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
      weather: A.getWeather(),
      seekSec: window.__WIND_PREVIEW_SEC ?? null,
      event: window.LivingStreetDirector ? window.LivingStreetDirector.getState() : null,
    };
  },
  state: () => ({
    view: A.view,
    camAnim: !!A.camAnim,
    camU: A.camAnim ? +(A.camAnim.t / A.camAnim.T).toFixed(3) : null,
    pcDesktopOn: A.pcDesktopOn,
    lightMix: A.lightMix,
    doorProg: A.doorProg,
    grab: !!A.grab,
    stepBackRect: A.stepBackRect,
    sunCycleRect: A.sunCycleRect,
    weatherBtnRect: A.weatherBtnRect,
    solarAnim: !!A.solarAnim,
    cat: { x: A.cat.x, y: A.cat.y, z: A.cat.z, st: A.cat.st, onStool: A.cat.onStool, onDesk: !!A.cat.onDesk, onCrt: !!A.cat.onCrt, landed: A.cat.landed, inspectYaw: +(A.cat.inspectYaw || 0).toFixed(3), inspectPitch: +(A.cat.inspectPitch || 0).toFixed(3), inspectRoll: +(A.cat.inspectRoll || 0).toFixed(3), inspecting: !!(A.grab && A.grab.inspect) },
    time: A.getTimeInfo(false)
  }),
  // Pass 14 test hook: projected logical (288x512) hotspot rects for hit-test verification
  debugHotspots: () => {
    A.updateProj();
    const rCal = A.polyBounds([A.blPt(A.CAL.u0, A.CAL.yBot, 0.02), A.blPt(A.CAL.u1, A.CAL.yBot, 0.02), A.blPt(A.CAL.u1, A.CAL.yTop, 0.02), A.blPt(A.CAL.u0, A.CAL.yTop, 0.02)]);
    const rPlay = A.polyBounds([[-0.58, 0, A.ZB - 0.01], [0.58, 0, A.ZB - 0.01], [0.58, 2.22, A.ZB - 0.01], [-0.58, 2.22, A.ZB - 0.01]]);
    return { cal: rCal, play: rPlay, sunCycle: A.sunCycleRect, stepBack: A.stepBackRect };
  },
  enterHallway: (instant) => (A.enterHallway ? A.enterHallway(instant) : false),
  exitHallway: (instant) => (A.exitHallway ? A.exitHallway(instant) : false),
  walkToHallwaySpot: (spotId, instant) => (A.walkToHallwaySpot ? A.walkToHallwaySpot(spotId, instant) : false),
  hallwayState: () => (A.hallwayState ? A.hallwayState() : null),
  tapHallwayDoor: (id) => (A.tapHallwayDoor ? A.tapHallwayDoor(id) : false),
  startDropTheBall: () => (A.startDtbDoorLaunch ? A.startDtbDoorLaunch() : false),
  catScreen: () => {
    A.updateProj();
    const b = A.catScreenBox();
    return { cx: (b.x0 + b.x1) / 2, cy: (b.y0 + b.y1) / 2, box: b };
  }
};
})();
