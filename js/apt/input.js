// Hotspots, pointer/wheel/touch input, cat inspect, room zooms, PC close guard
(function () {
  "use strict";
  const A = (window._YDTB_APT = window._YDTB_APT || {});

  A.syncHotspots = syncHotspots;
  A.onPointerDown = onPointerDown;
  A.onPointerMove = onPointerMove;
  A.onPointerUp = onPointerUp;
  A.resetInput = resetInput;
  A.placeHeldInspect = placeHeldInspect;
  A.clearRoomPan = clearRoomPan;
  A.zoomWindow = zoomWindow;
  A.zoomWindowClose = zoomWindowClose;
  A.zoomCalendar = zoomCalendar;
  A.zoomCorkboard = zoomCorkboard;
  A.stepBack = stepBack;
  A.toggleSunCycle = toggleSunCycle;
  A.zoomPc = zoomPc;
  A.armPcCloseGuard = armPcCloseGuard;
  A.pcCloseGuardActive = pcCloseGuardActive;
  A.pcCloseGuardSwallow = pcCloseGuardSwallow;
  A.returnFromPc = returnFromPc;
  A.previewPcZoom = previewPcZoom;
  A.exitPcZoom = exitPcZoom;
  A.ensureRoomOnMain = ensureRoomOnMain;
  A.cordPulled = cordPulled;
  A.leftMain = leftMain;

function syncHotspots(regFn, wObj, playMeta, lightMeta) {
  A.updateProj();
  // Always clear ALL legacy apartment buttons
  wObj.couch = wObj.pack = wObj.pet = wObj.domicile = wObj.outpost = wObj.howto = wObj.settings = wObj.dev = null;
  if (Array.isArray(wObj._labels)) wObj._labels.length = 0;
  if (Array.isArray(wObj._dots)) wObj._dots.length = 0;

  if (A.view === "window" || A.view === "windowClose" || A.view === "calendar" || A.view === "corkboard" || A.view === "painting") {
    wObj.stepBack = A.stepBackRect ? { ...A.stepBackRect } : null;
    wObj.sunCycle = null;
    wObj.play = wObj.pc = wObj.window = wObj.lightsw = wObj.profile = null;
    return;
  }
  if (A.view === "pcZoom") {
    wObj.sunCycle = wObj.stepBack = wObj.play = wObj.pc = wObj.window = wObj.lightsw = wObj.profile = null;
    return;
  }
  wObj.stepBack = null;
  wObj.sunCycle = A.sunCycleRect ? { ...A.sunCycleRect } : null;

  const onScreenBounds = (pts) => {
    const r = A.polyBounds(pts);
    if (!r || r.w < 2 || r.h < 2) return null;
    if (r.x + r.w < 0 || r.x > A.LW || r.y + r.h < 0 || r.y > A.LH) return null;
    return r;
  };
  const rPlay = onScreenBounds([[-0.58, 0, A.ZB - 0.01], [0.58, 0, A.ZB - 0.01], [0.58, 2.22, A.ZB - 0.01], [-0.58, 2.22, A.ZB - 0.01]]);
  const rWin  = onScreenBounds([[A.XW, A.WIN.y1 - 0.05, A.WIN.z1 - 0.04], [A.XW, A.WIN.y1 - 0.05, A.WIN.z2 + 0.04], [A.XW, A.WIN.y2 + 0.04, A.WIN.z2 + 0.04], [A.XW, A.WIN.y2 + 0.04, A.WIN.z1 - 0.04]]);
  const rPc   = onScreenBounds([[-A.XW, A.DESK.h - 0.1, A.DESK.z1], [-A.XW + A.DESK.w, A.DESK.h - 0.1, A.DESK.z1], [-A.XW + A.DESK.w, A.DESK.h + 0.56, A.DESK.z2], [-A.XW, A.DESK.h + 0.56, A.DESK.z2]]);
  const rCal  = onScreenBounds([A.blPt(A.CAL.u0, A.CAL.yBot, 0.02), A.blPt(A.CAL.u1, A.CAL.yBot, 0.02), A.blPt(A.CAL.u1, A.CAL.yTop, 0.02), A.blPt(A.CAL.u0, A.CAL.yTop, 0.02)]);
  const rCord = onScreenBounds([[A.BULB.x - 0.16, 1.76, A.BULB.z], [A.BULB.x + 0.18, 1.76, A.BULB.z], [A.BULB.x + 0.18, 2.36, A.BULB.z], [A.BULB.x - 0.16, 2.36, A.BULB.z]]);

  A.lastHostRects = { play: rPlay, pc: rPc, profile: rCal, lightsw: rCord };
  if (rPlay) regFn("play", rPlay.x, rPlay.y, rPlay.w, rPlay.h, "PLAY", playMeta || { owned: true }); else wObj.play = null;
  if (rWin)  regFn("window", rWin.x, rWin.y, rWin.w, rWin.h, "WINDOW", { owned: true, egg: true }); else wObj.window = null;
  if (rPc)   regFn("pc", rPc.x, rPc.y, rPc.w, rPc.h, "COMPUTER", { owned: true }); else wObj.pc = null;
  if (rCal)  regFn("profile", rCal.x, rCal.y, rCal.w, rCal.h, "PROFILE", { owned: true }); else wObj.profile = null;
  if (rCord) regFn("lightsw", rCord.x, rCord.y, rCord.w, rCord.h, "PULL CORD", lightMeta || { on: true, lit: true }); else wObj.lightsw = null;
  wObj.bulb = rCord ? { x: rCord.x + rCord.w / 2, y: rCord.y + 18, lit: !!(lightMeta && lightMeta.lit), sw: !!(lightMeta && lightMeta.on) } : null;
  wObj.pcScreen = rPc ? { x: rPc.x + 12, y: rPc.y + 14, w: Math.max(24, rPc.w * 0.45), h: Math.max(18, rPc.h * 0.35) } : null;
}

function hitWindowArea(p) {
  const sp = A.screenPoly([[A.XW, A.WIN.y1 - 0.05, A.WIN.z1 - 0.04], [A.XW, A.WIN.y1 - 0.05, A.WIN.z2 + 0.04], [A.XW, A.WIN.y2 + 0.04, A.WIN.z2 + 0.04], [A.XW, A.WIN.y2 + 0.04, A.WIN.z1 - 0.04]]);
  return !!(sp && A.pointInPoly(p.x, p.y, sp));
}

function raycastFloor(p) {
  if (!p) return null;
  A.updateProj();
  const nx = (p.x - A.CX) / A.FX;
  const ny = (A.CY - p.y) / A.FY;
  const dx = A.B.f[0] + nx * A.B.r[0] + ny * A.B.u[0];
  const dy = A.B.f[1] + nx * A.B.r[1] + ny * A.B.u[1];
  const dz = A.B.f[2] + nx * A.B.r[2] + ny * A.B.u[2];
  if (dy >= -0.015) return null;
  const t = (0.003 - A.cam.y) / dy;
  if (t <= 0.10 || t > 12.0) return null;
  return { x: A.cam.x + dx * t, z: A.cam.z + dz * t, t };
}

function hitStandingSpot(p) {
  if (A.view !== "room" || A.camAnim || !p) return null;
  const hit = raycastFloor(p);
  if (!hit) return null;
  let best = null, bestD = 0.34;
  for (const s of A.STANDING_SPOTS) {
    if (s.id === A.currentSpotId) continue;
    const d = Math.hypot(hit.x - s.x, hit.z - s.z);
    if (d <= bestD) { bestD = d; best = s; }
  }
  return best;
}

function hitHostRoomButton(p) {
  if (!p) return false;
  for (const k of ["play", "pc", "profile", "lightsw"]) {
    const r = A.lastHostRects[k];
    if (r && A.hitRect(r, p)) return true;
  }
  return false;
}

function onPointerDown(ev, p) {
  A.finishAlbumAnimIfDue(performance.now());
  A.recoverAlbumZoomIfRoomScreen();
  A.updateProj();
  if (A.view === "windowClose") {
    if (A.stepBackRect && A.hitRect(A.stepBackRect, p)) return false;
    if (A.weatherBtnRect && A.hitRect(A.weatherBtnRect, p)) { A.cycleWeather(); return true; }
    if (A.sunCycleRect && A.hitRect(A.sunCycleRect, p)) { A.toggleSunCycle(); return true; }
    if (!A.camAnim) {
      A.winLookDrag = { id: ev.pointerId, lastX: p.x, lastY: p.y };
      return true;
    }
    return false;
  }
  if (A.view === "window") {
    if (A.stepBackRect && A.hitRect(A.stepBackRect, p)) return false;
    if (A.weatherBtnRect && A.hitRect(A.weatherBtnRect, p)) { A.cycleWeather(); return true; }
    if (A.sunCycleRect && A.hitRect(A.sunCycleRect, p)) { A.toggleSunCycle(); return true; }
    if (A.hitWindowCat(p)) {
      const box = A.catScreenBox();
      const slideU = A.clamp((p.y - box.y0) / Math.max(16, box.y1 - box.y0), 0, 1);
      A.petGrab = { id: ev.pointerId, lastX: p.x, lastY: p.y, downDist: 0, strokeDist: 0, lastMoteT: 0 };
      A.cat.petTarget = Math.max(A.cat.petTarget, 0.55);
      A.cat.petSlide = slideU;
      A.cat.until = Math.max(A.cat.until, performance.now() + 25000);
      A.petTrail.push({ x: p.x, y: p.y, life: 0, maxLife: 1.25, w: 6.5 });
      A.startRealPurrHook();
      return true;
    }
    if (!A.camAnim) {
      A.winLongPress = { id: ev.pointerId, from: "window", startX: p.x, startY: p.y, lastX: p.x, lastY: p.y, t0: performance.now(), fired: false };
      A.winStoolPending = { id: ev.pointerId, startX: p.x, startY: p.y, lastX: p.x, lastY: p.y };
      A.winStoolDrag = null;
      return true;
    }
    return false;
  }
  if (A.view === "calendar") return false;
  if (A.view === "painting") {
    if (A.stepBackRect && A.hitRect(A.stepBackRect, p)) return false;
    if (A.paintMG.locked) return true;
    A.paintMG.frozenPose = false;
    if (!A.paintMG.hammerHeld) {
      // Tap resting 3D hammer on right side -> pick it up into hand!
      if (A.hitRestingHammer(p)) {
        A.paintMG.hammerHeld = true;
        A.paintMG.hammerSwing = 0;
        A.sndTink(0.55);
        return true;
      }
      // Touch & drag directly on the 3D painting -> rotate/level by eye!
      A.paintMG.drag = { mode: "painting", id: ev.pointerId, startX: p.x, startY: p.y, lastX: p.x, lastY: p.y, swiped: false };
      return true;
    } else {
      // Holding hammer: prepare downward swipe to strike, OR quick tap on painting/right rest zone to put hammer down!
      A.paintMG.drag = { mode: "hammerSwipe", id: ev.pointerId, startX: p.x, startY: p.y, lastX: p.x, lastY: p.y, swiped: false };
      return true;
    }
  }
  if (A.view === "corkboard") {
    if (!A.corkNoteZoom && !A.corkHandPicker && !A.corkPerkCard && A.stepBackRect && A.hitRect(A.stepBackRect, p)) return false;
    if (A.corkHandPicker) {
      A.corkHandPicker.swipe = { id: ev.pointerId, startX: p.x, startY: p.y, lastX: p.x, lastY: p.y };
      return true;
    }
    A.corkBoardPress = { id: ev.pointerId, x: p.x, y: p.y };
    return true;
  }
  if (!A.camAnim && A.hitCat(p)) {
    const fs = A.catFootScreen();
    const wasAir = A.cat.st === "air" || A.cat.air;
    // Pass 16: remember where the cat was so a mid-air catch / stool pickup keeps the cat under the finger
    // (no teleport to the pointer) and kills all airborne velocity.
    const before = { x: A.cat.x, y: A.cat.y, z: A.cat.z };
    const wasOnStool = !!A.cat.onStool;
    const wasOnDesk = !!A.cat.onDesk;
    const wasOnCrt = !!A.cat.onCrt;
    A.cancelRoomPanDrag(); // Pass 24: starting a cat hold clears any active room pan
    A.grab = { id: ev.pointerId, dy: Math.min(fs.y - p.y, 26), hist: [{ x: p.x, y: p.y, t: performance.now() }], startedAt: performance.now(), pickedFromStool: wasOnStool, pickedFromDesk: wasOnDesk || wasOnCrt, carryZ: A.clamp(before.z, Math.max(A.ZF + 0.28, A.cam.z + 0.62), A.ZB - 0.35), lifted: wasAir || wasOnStool || wasOnDesk || wasOnCrt || before.y > 0.06, lastP: { x: p.x, y: p.y }, faceBlend: 0, manualZ: false, pinchDist: null };
    A.cat.st = "held"; A.cat.jump = null; A.cat.air = false; A.cat.ap = null; A.cat.spin = 0; A.cat.spinV = 0;
    A.cat.yaw = Math.PI;
    if (wasAir || wasOnStool || wasOnDesk || wasOnCrt) {
      const f2 = A.proj([before.x, before.y, before.z]);
      A.grab.dy = f2.y - p.y;
      A.grab.anchorX = f2.x - p.x;
      A.cat.onStool = false; A.cat.onDesk = false; A.cat.onCrt = false;
      A.cat.x = before.x; A.cat.y = before.y; A.cat.z = before.z;
    } else {
      A.cat.onStool = false; A.cat.onDesk = false; A.cat.onCrt = false;
      A.placeHeldRoom(p, true);
    }
    A.sndGrab();
    if (A.catBrain) A.catBrain.notifyEvent("grab", 1);
    return true;
  }
  // cp72: floor taps during the leave transition are queued by walkToHallwaySpot.
  if (A.leaveTapQueue && A.leaveTapQueue.leaving()) {
    const tap = A.hitHallwayTarget(p);
    if (!tap) return false;
    const cx = Number.isFinite(ev.clientX) ? ev.clientX : p.x;
    const cy = Number.isFinite(ev.clientY) ? ev.clientY : p.y;
    A.roomLookDrag = { id: ev.pointerId, startX: p.x, startY: p.y, lastX: p.x, lastY: p.y, clientStartX: cx, clientStartY: cy, dragging: false, tap, hostOwned: false };
    return true;
  }
  // Hallway taps (floor stains, return to apartment door) + 360-degree drag-to-look
  if (A.view === "hallway" && !A.hallWalk) {
    if (A.sunCycleRect && A.hitRect(A.sunCycleRect, p)) return false;
    const tap = A.hitHallwayTarget ? A.hitHallwayTarget(p) : null;
    const cx = Number.isFinite(ev.clientX) ? ev.clientX : p.x;
    const cy = Number.isFinite(ev.clientY) ? ev.clientY : p.y;
    if (A.roomPanAllowed(ev) || tap) {
      A.roomLookDrag = { id: ev.pointerId, startX: p.x, startY: p.y, lastX: p.x, lastY: p.y, clientStartX: cx, clientStartY: cy, dragging: false, tap, hostOwned: false };
      return true;
    }
    return false;
  }
  // v128 WIP: unified room taps (Album, Packs, Corkboard, Window, Cracked-Tile Spots) + 360-degree look-around drag
  if (A.view === "room" && !A.camAnim) {
    if (A.sunCycleRect && A.hitRect(A.sunCycleRect, p)) return false;
    const albKind = A.albumHotspotAt(p);
    let tap = null;
    if (albKind) tap = { kind: albKind };
    else if (A.hitCorkboard(p)) tap = { kind: "cork" };
    else if (A.hitPainting(p)) tap = { kind: "painting" };
    else if (hitWindowArea(p)) {
      tap = { kind: "window" };
      A.winLongPress = { id: ev.pointerId, from: "room", startX: p.x, startY: p.y, lastX: p.x, lastY: p.y, t0: performance.now(), fired: false };
    } else {
      const spot = hitStandingSpot(p);
      if (spot) tap = { kind: "spot", spotId: spot.id };
    }
    const cx = Number.isFinite(ev.clientX) ? ev.clientX : p.x;
    const cy = Number.isFinite(ev.clientY) ? ev.clientY : p.y;
    if (!tap && hitHostRoomButton(p)) {
      if (A.roomPanAllowed(ev)) {
        A.roomLookDrag = { id: ev.pointerId, startX: p.x, startY: p.y, lastX: p.x, lastY: p.y, clientStartX: cx, clientStartY: cy, dragging: false, tap: null, hostOwned: true };
      }
      return false;
    }
    if (A.roomPanAllowed(ev) || tap) {
      A.roomLookDrag = { id: ev.pointerId, startX: p.x, startY: p.y, lastX: p.x, lastY: p.y, clientStartX: cx, clientStartY: cy, dragging: false, tap, hostOwned: false };
      return true;
    }
  }
  return false;
}

function onPointerMove(ev, p) {
  // v130 WIP Pass 1: hovered Hand Selection Polaroid on the corkboard brightens its glowing border
  if (A.view === "corkboard" && !A.camAnim && !A.corkHandPicker && !A.corkNoteZoom && !A.corkPerkCard && ev.pointerType !== "touch") {
    let hov = false;
    const hh = A.raycastCorkboard(p);
    if (hh) {
      const stk = window.REAL_APT_SCENE.CORK_LAYOUT.handStack;
      hov = hh.cx >= stk.x - 52 && hh.cx <= stk.x + stk.w + 52 && hh.cy >= stk.y - 16 && hh.cy <= stk.y + stk.h + 10;
    }
    A.corkHandHover = hov;
  } else if (A.corkHandHover) {
    A.corkHandHover = false;
  }
  if (A.corkHandPicker && A.corkHandPicker.swipe && A.corkHandPicker.swipe.id === ev.pointerId) {
    A.corkHandPicker.swipe.lastX = p.x;
    A.corkHandPicker.swipe.lastY = p.y;
    return true;
  }
  if (A.paintMG.drag && A.paintMG.drag.id === ev.pointerId) {
    const d = A.paintMG.drag;
    const dx = p.x - d.lastX;
    d.lastX = p.x;
    d.lastY = p.y;
    if (d.mode === "painting") {
      A.nudgePainting(dx * 0.22);
    } else if (d.mode === "hammerSwipe" && !d.swiped) {
      const totalDy = p.y - d.startY;
      // Preview subtle wind-up/down-swing and trigger strike once downward swipe >= 26px!
      A.paintMG.hammerSwing = A.clamp(totalDy / 32, 0, 0.72);
      if (totalDy >= 26) {
        d.swiped = true;
        A.strikePaintingNail();
      }
    }
    return true;
  }
  if (A.winLookDrag && A.winLookDrag.id === ev.pointerId) {
    const dx = p.x - A.winLookDrag.lastX, dy = p.y - A.winLookDrag.lastY;
    A.winLookDrag.lastX = p.x; A.winLookDrag.lastY = p.y;
    if (Math.hypot(dx, dy) > 1.2) A.winCloseLook.moved = true;
    A.winCloseLook.tYaw = A.clamp(A.winCloseLook.tYaw - dx * 0.0056, -0.72, 0.72);
    A.winCloseLook.tPitch = A.clamp(A.winCloseLook.tPitch + dy * 0.0054, -0.82, 0.74);
    return true;
  }
  if (A.winStoolDrag && A.winStoolDrag.id === ev.pointerId) {
    const dx = p.x - A.winStoolDrag.lastX;
    A.winStoolDrag.lastX = p.x; A.winStoolDrag.lastY = p.y;
    if (A.view === "window") A.applyStoolDrag(dx);
    return true;
  }
  if (A.winStoolPending && A.winStoolPending.id === ev.pointerId && A.view === "window") {
    const sp = A.winStoolPending;
    const tdx = p.x - sp.startX, tdy = p.y - sp.startY;
    const lpLive = A.winLongPress && A.winLongPress.id === ev.pointerId && !A.winLongPress.fired;
    if (lpLive && Math.hypot(tdx, tdy) > 10) {
      A.winLongPress = null;
      A.winStoolPending = null;
      if (Math.abs(tdx) > Math.abs(tdy)) {
        A.winStoolDrag = { id: ev.pointerId, lastX: p.x, lastY: p.y };
        A.applyStoolDrag(p.x - sp.lastX);
      }
      return true;
    }
    if (!lpLive) A.winStoolPending = null;
    else { sp.lastX = p.x; sp.lastY = p.y; }
  }
  if (A.winLongPress && A.winLongPress.id === ev.pointerId) {
    A.winLongPress.lastX = p.x; A.winLongPress.lastY = p.y;
    if (!A.winLongPress.fired && Math.hypot(p.x - A.winLongPress.startX, p.y - A.winLongPress.startY) > 18) {
      A.winLongPress = null;
    }
    return true;
  }
  if (A.roomLookDrag && !A.roomLookDrag.hostOwned && A.roomLookDrag.id === ev.pointerId) {
    if (!A.roomPanAllowed(ev)) { A.cancelRoomPanDrag(); return true; }
    const cx = Number.isFinite(ev.clientX) ? ev.clientX : p.x;
    const cy = Number.isFinite(ev.clientY) ? ev.clientY : p.y;
    if (!A.roomLookDrag.dragging) {
      const movedCss = Math.hypot(cx - A.roomLookDrag.clientStartX, cy - A.roomLookDrag.clientStartY);
      const movedLog = Math.hypot(p.x - A.roomLookDrag.startX, p.y - A.roomLookDrag.startY);
      if (movedCss >= A.ROOM_DRAG_THRESH || movedLog >= 5.0) {
        A.roomLookDrag.dragging = true;
        if (A.winLongPress && A.winLongPress.id === ev.pointerId) A.winLongPress = null;
      }
    }
    if (A.roomLookDrag.dragging) {
      const dx = p.x - A.roomLookDrag.lastX;
      const dy = p.y - A.roomLookDrag.lastY;
      A.roomLook.targetYaw -= dx * 0.0095;
      A.roomLook.targetPitch = A.clamp(A.roomLook.targetPitch + dy * 0.0075, A.ROOM_PITCH_MIN, A.ROOM_PITCH_MAX);
    }
    A.roomLookDrag.lastX = p.x;
    A.roomLookDrag.lastY = p.y;
    return true;
  }
  if (A.petGrab && A.petGrab.id === ev.pointerId) {
    A.updateProj();
    const dx = p.x - A.petGrab.lastX, dy = p.y - A.petGrab.lastY;
    const step = Math.hypot(dx, dy);
    A.petGrab.lastX = p.x;
    A.petGrab.lastY = p.y;
    const box = A.catScreenBox();
    const overCat = (p.x >= box.x0 - 24 && p.x <= box.x1 + 24 && p.y >= box.y0 - 20 && p.y <= box.y1 + 22);
    if (overCat && step > 0.4) {
      const slideU = A.clamp((p.y - box.y0) / Math.max(16, box.y1 - box.y0), 0, 1);
      A.cat.petSlide = slideU;
      A.cat.until = Math.max(A.cat.until, performance.now() + 25000);
      // Downward sliding stroke drives full cozy response + warm glide ribbon
      if (dy > 0) {
        A.petGrab.downDist += dy;
        A.petGrab.strokeDist += dy;
        A.cat.petTarget = Math.min(1.0, Math.max(A.cat.petTarget, 0.72) + dy * 0.018);
        A.petTrail.push({ x: p.x, y: p.y, life: 0, maxLife: 1.25, w: Math.min(10.0, 5.5 + dy * 0.30) });
        if (A.petTrail.length > 36) A.petTrail.shift();
        const now = performance.now();
        if (A.petGrab.strokeDist >= 16 && now - A.petGrab.lastMoteT > 220) {
          A.petGrab.strokeDist = 0;
          A.petGrab.lastMoteT = now;
          A.cat.petCount += 1;
          if (A.catBrain) A.catBrain.notifyEvent("pet", 1);
          A.spawnPetMotes(p.x, Math.min(p.y - 10, box.y0 + 36), 3);
        }
      } else {
        // Gentle upward reset stroke stays soft so repeated downward petting feels natural
        A.cat.petTarget = Math.max(A.cat.petTarget, 0.45);
        A.petGrab.strokeDist = Math.max(0, A.petGrab.strokeDist * 0.4);
      }
    }
    return true;
  }
  if (!A.grab || A.grab.id !== ev.pointerId) return false;
  A.placeHeldRoom(p, false);
  if (!A.grab) return true;
  const o = performance.now();
  A.grab.hist.push({ x: p.x, y: p.y, t: o });
  while (A.grab.hist.length > 2 && o - A.grab.hist[0].t > 90) A.grab.hist.shift();
  if (Math.abs(p.x - A.grab.hist[0].x) > 0.5) A.cat.face = p.x > A.grab.hist[0].x ? 1 : -1;
  return true;
}

function onPointerUp(ev) {
  if (A.corkHandPicker && A.corkHandPicker.swipe && A.corkHandPicker.swipe.id === ev.pointerId) {
    const sw = A.corkHandPicker.swipe;
    A.corkHandPicker.swipe = null;
    const dx = sw.lastX - sw.startX, dy = sw.lastY - sw.startY;
    if (Math.abs(dx) >= 28 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      A.stepHandPicker(dx < 0 ? 1 : -1);
    } else {
      A.handleHandPickerTap({ x: sw.lastX, y: sw.lastY });
    }
    try { ev.target && ev.target.releasePointerCapture && ev.target.releasePointerCapture(ev.pointerId); } catch (_) {}
    return true;
  }
  if (A.paintMG.drag && A.paintMG.drag.id === ev.pointerId) {
    const d = A.paintMG.drag;
    A.paintMG.drag = null;
    if (d.mode === "hammerSwipe" && !d.swiped) {
      const dist = Math.hypot(d.lastX - d.startX, d.lastY - d.startY);
      A.paintMG.hammerSwing = 0;
      // Quick tap on painting or right rest zone puts hammer back down so player can re-level
      if (dist <= 12) {
        A.paintMG.hammerHeld = false;
        A.sndTink(0.45);
      }
    }
    try { ev.target && ev.target.releasePointerCapture && ev.target.releasePointerCapture(ev.pointerId); } catch (_) {}
    return true;
  }
  if (A.winLookDrag && A.winLookDrag.id === ev.pointerId) {
    A.winLookDrag = null;
    A.winLongPress = null;
    A.winStoolDrag = null; A.winStoolPending = null;
    try { ev.target && ev.target.releasePointerCapture && ev.target.releasePointerCapture(ev.pointerId); } catch (_) {}
    return true;
  }
  if ((A.winStoolDrag && A.winStoolDrag.id === ev.pointerId) || (A.winStoolPending && A.winStoolPending.id === ev.pointerId)) {
    const wasDrag = !!(A.winStoolDrag && A.winStoolDrag.id === ev.pointerId);
    A.winStoolDrag = null; A.winStoolPending = null;
    if (wasDrag) {
      if (A.winLongPress && A.winLongPress.id === ev.pointerId) A.winLongPress = null;
      try { ev.target && ev.target.releasePointerCapture && ev.target.releasePointerCapture(ev.pointerId); } catch (_) {}
      return true;
    }
  }
  if (A.winLongPress && A.winLongPress.id === ev.pointerId) {
    const lp = A.winLongPress;
    A.winLongPress = null;
    if (!lp.fired && lp.from === "room" && Math.hypot(lp.lastX - lp.startX, lp.lastY - lp.startY) <= 14) {
      A.zoomWindow();
    }
    try { ev.target && ev.target.releasePointerCapture && ev.target.releasePointerCapture(ev.pointerId); } catch (_) {}
    return true;
  }
  if (A.roomLookDrag && !A.roomLookDrag.hostOwned && A.roomLookDrag.id === ev.pointerId) {
    const d = A.roomLookDrag;
    A.roomLookDrag = null;
    const wlp = (A.winLongPress && A.winLongPress.id === ev.pointerId) ? A.winLongPress : null;
    if (wlp) A.winLongPress = null;
    if (!d.dragging && d.tap) {
      if (d.tap.kind === "album") A.openAlbumFromRoom();
      else if (d.tap.kind === "packs") A.openPacksFromRoom();
      else if (d.tap.kind === "cork") A.zoomCorkboard();
      else if (d.tap.kind === "painting") A.zoomPainting();
      else if (d.tap.kind === "window") { if (!wlp || !wlp.fired) A.zoomWindow(); }
      else if (d.tap.kind === "spot") A.moveToSpot(d.tap.spotId);
      else if (d.tap.kind === "hallSpot" && A.walkToHallwaySpot) A.walkToHallwaySpot(d.tap.spotId);
      else if (d.tap.kind === "hallHomeDoor" && A.exitHallway) A.exitHallway();
      else if (d.tap.kind === "hallDoor" && A.tapHallwayDoor) A.tapHallwayDoor(d.tap.doorId);
    }
    try { ev.target && ev.target.releasePointerCapture && ev.target.releasePointerCapture(ev.pointerId); } catch (_) {}
    return true;
  }
  if (A.corkBoardPress && A.corkBoardPress.id === ev.pointerId) {
    const bp = A.corkBoardPress;
    A.corkBoardPress = null;
    A.handleCorkboardTap(bp);
    try { ev.target && ev.target.releasePointerCapture && ev.target.releasePointerCapture(ev.pointerId); } catch (_) {}
    return true;
  }
  if (A.petGrab && A.petGrab.id === ev.pointerId) {
    if (A.petGrab.downDist >= 10) A.spawnPetMotes(A.petGrab.lastX, A.petGrab.lastY - 8, 2);
    A.petGrab = null;
    A.stopRealPurrHook();
    try { ev.target && ev.target.releasePointerCapture && ev.target.releasePointerCapture(ev.pointerId); } catch (_) {}
    return true;
  }
  if (ev.pointerType === "mouse" && ev.button === 2) return true; // Pass 20: right-button release never drops by itself
  if (A.grab && A.grab.inspect && A.grab.inspect.dropAfter) return true; // Pass 20: inspect drop is easing out
  if (!A.grab) return false;
  if (A.grab.id !== ev.pointerId && ev.pointerType !== "mouse") return false;
  A.releaseCat();
  try { ev.target && ev.target.releasePointerCapture && ev.target.releasePointerCapture(ev.pointerId); } catch (_) {}
  return true;
}

function resetInput() {
  A.winLongPress = null;
  A.winLookDrag = null;
  A.winStoolDrag = null; A.winStoolPending = null;
  A.roomLookDrag = null;
  if (A.petGrab) {
    A.petGrab = null;
    A.stopRealPurrHook();
  }
  if (A.grab) {
    A.grab = null;
    if (A.cat.st === "held") A.settle(performance.now(), false, false);
  }
}

try {
  window.addEventListener("wheel", (ev) => {
    if (!A.isApartmentActive()) return;
    if (!A.grab || A.view !== "room") return;
    ev.preventDefault();
    ev.stopPropagation();
    if (A.grab.inspect) {
      // Pass 20: scroll wheel zooms the inspection distance only
      A.grab.inspect.dist = A.clamp(A.grab.inspect.dist + A.clamp(ev.deltaY * 0.0012, -0.2, 0.2), INSPECT_DIST_MIN, INSPECT_DIST_MAX);
      return;
    }
    return; // Pass 20: one-finger / left-click hold keeps pure room drag (no wheel depth)
    const zMin = Math.max(A.ZF + 0.28, A.cam.z + 0.62);
    const zMax = A.ZB - A.CARRY_MARGIN - 0.12;
    const dz = A.clamp(-ev.deltaY * 0.0024, -0.35, 0.35);
    A.grab.carryZ = A.clamp((A.grab.carryZ != null ? A.grab.carryZ : A.cat.z) + dz, zMin, zMax);
    A.grab.lifted = true;
    A.grab.manualZ = true;
    if (A.grab.lastP) A.placeHeldRoom(A.grab.lastP, false);
  }, { passive: false, capture: true });

  window.addEventListener("touchstart", (ev) => {
    if (!A.isApartmentActive()) return;
    if (!A.grab || A.view !== "room" || !ev.touches || ev.touches.length < 2) return;
    const t0 = ev.touches[0], t1 = ev.touches[1];
    A.grab.pinchDist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
  }, { passive: false });

  // v128 K-3: removed unreachable legacy pinch-zoom touchmove handler (superseded by touchInspectGesture)

  window.addEventListener("touchend", (ev) => {
    if (!A.isApartmentActive()) return;
    if (A.grab && (!ev.touches || ev.touches.length < 2)) A.grab.pinchDist = null;
  }, { passive: true });
} catch (_) {}

const INSPECT_DIST0 = 0.68, INSPECT_DIST_MIN = 0.50, INSPECT_DIST_MAX = 1.15;

A.inspectPtrs = new Map();

A.ctxMenuCount = 0;

function logicalFromClient(cx, cy) {
  const cv = document.getElementById("c");
  if (!cv) return { x: cx, y: cy };
  const r = cv.getBoundingClientRect();
  return { x: (cx - r.left) / Math.max(1, r.width) * A.LW, y: (cy - r.top) / Math.max(1, r.height) * A.LH };
}

function inspectPoseFor(d) {
  return { x: A.cam.x + A.B.f[0] * d, y: A.cam.y + A.B.f[1] * d - 0.27, z: A.cam.z + A.B.f[2] * d };
}

function placeHeldInspect(dt) {
  if (!A.grab || !A.grab.inspect) return;
  const I = A.grab.inspect;
  const k = 1 - Math.exp(-Math.max(0, Math.min(0.1, dt || 1 / 60)) * 7.5);
  I.blend += (I.target - I.blend) * k;
  if (I.target === 0 && I.blend < 0.02) {
    A.grab.inspect = null;
    A.cat.inspectBlend = 0; A.cat.inspectYaw = 0; A.cat.inspectPitch = 0; A.cat.inspectRoll = 0;
    A.cat.faceClose = 0;
    if (I.dropAfter) { inspectDropWith(I); return; }
    if (A.grab.lastP) A.placeHeldRoom(A.grab.lastP, false);
    return;
  }
  if (I.target === 0 && !I.dropAfter && A.grab.lastP) {
    // live room-carry solution for the remaining finger/button, without losing the inspect pose
    const keep = { x: A.cat.x, y: A.cat.y, z: A.cat.z };
    const ins = A.grab.inspect;
    A.grab.inspect = null;
    A.placeHeldRoom(A.grab.lastP, false);
    A.grab.inspect = ins;
    if (!A.grab) return;
    I.room = { x: A.cat.x, y: A.cat.y, z: A.cat.z };
    void keep;
  }
  const b = I.blend * I.blend * (3 - 2 * I.blend);
  const pose = inspectPoseFor(I.dist);
  I.pose = pose;
  A.cat.x = I.room.x + (pose.x - I.room.x) * b;
  A.cat.y = I.room.y + (pose.y - I.room.y) * b;
  A.cat.z = I.room.z + (pose.z - I.room.z) * b;
  A.cat.yaw = Math.atan2(A.cam.x - A.cat.x, A.cam.z - A.cat.z);
  A.cat.inspectYaw = I.yaw * b;
  A.cat.inspectPitch = I.pitch * b;
  A.cat.inspectRoll = I.roll * b;
  A.cat.inspectBlend = b;
  A.cat.faceClose = b;
  A.cat.onStool = false; A.cat.onDesk = false; A.cat.onCrt = false;
}

function enterInspect(mode) {
  if (!A.grab) return;
  if (A.grab.inspect && A.grab.inspect.target === 1) return;
  A.updateProj();
  const prev = A.grab.inspect;
  A.grab.inspect = {
    mode, blend: prev ? prev.blend : 0, target: 1,
    yaw: prev ? prev.yaw : 0, pitch: prev ? prev.pitch : 0, roll: prev ? prev.roll : 0,
    dist: prev ? prev.dist : INSPECT_DIST0,
    room: prev ? prev.room : { x: A.cat.x, y: A.cat.y, z: A.cat.z },
    pose: prev ? prev.pose : { x: A.cat.x, y: A.cat.y, z: A.cat.z },
    lastMid: null, lastAngle: null, lastPinch: null, lastMouse: null,
    dropAfter: false
  };
  const pts = [...A.inspectPtrs.values()].filter(p => p.type !== "mouse");
  if (mode === "touch" && pts.length >= 2) {
    A.grab.inspect.lastMid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
    A.grab.inspect.lastAngle = Math.atan2(pts[1].y - pts[0].y, pts[1].x - pts[0].x);
    A.grab.inspect.lastPinch = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
  }
  A.placeHeldInspect(1 / 60);
}

function exitInspectToRoom(remainingP) {
  if (!A.grab || !A.grab.inspect) return;
  const I = A.grab.inspect;
  I.target = 0;
  I.dropAfter = false;
  if (remainingP) A.grab.lastP = { x: remainingP.x, y: remainingP.y };
  if (A.grab.lastP) {
    A.updateProj();
    const f = A.proj([I.room.x, I.room.y, I.room.z]);
    A.grab.dy = f.y - A.grab.lastP.y;
    A.grab.anchorX = f.x - A.grab.lastP.x;
    A.grab.carryZ = A.clamp(I.room.z, Math.max(A.ZF + 0.28, A.cam.z + 0.62), A.ZB - 0.35);
    A.grab.lifted = true;
    A.grab.manualZ = false;
  }
  A.grab.hist = [{ x: A.grab.lastP ? A.grab.lastP.x : 0, y: A.grab.lastP ? A.grab.lastP.y : 0, t: performance.now() }];
}

function inspectDropWith(I) {
  const room = I ? I.room : null;
  A.grab = null;
  A.cat.inspectBlend = 0; A.cat.inspectYaw = 0; A.cat.inspectPitch = 0; A.cat.inspectRoll = 0; A.cat.faceClose = 0;
  if (room) {
    A.cat.x = room.x; A.cat.z = room.z;
    const surf = room.y >= A.CRT_TOP_Y - 0.05 && A.overCrtTop(room.x, room.z, 0.10) ? "crt"
      : (Math.hypot(room.x - A.STOOL.x, room.z - A.STOOL.z) <= A.STOOL.r + 0.15 && room.y >= A.STOOL.h - 0.10 ? "stool"
      : (A.inDeskFootprint(room.x, room.z, 0.02) && !A.inCrtFootprint(room.x, room.z, 0.02) && room.y >= A.DESK.h - 0.05 ? "desk" : "floor"));
    A.settle(performance.now(), surf === "stool", surf === "desk", surf === "crt");
  } else {
    A.settle(performance.now(), false, false, false);
  }
}

function beginInspectDrop() {
  if (!A.grab) return;
  if (A.grab.inspect && A.grab.inspect.blend > 0.05) { A.grab.inspect.target = 0; A.grab.inspect.dropAfter = true; return; }
  const I = A.grab.inspect;
  inspectDropWith(I);
}

function inspectRotateBy(dx, dy) {
  const I = A.grab && A.grab.inspect;
  if (!I || I.target !== 1) return;
  I.yaw += dx * 0.0165;
  I.pitch = A.clamp(I.pitch + dy * 0.0125, -1.15, 1.15);
}

function touchInspectGesture() {
  const I = A.grab && A.grab.inspect;
  if (!I || I.target !== 1) return;
  const pts = [...A.inspectPtrs.values()].filter(p => p.type !== "mouse");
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
  if (I.lastPinch != null) I.dist = A.clamp(I.dist - (dist - I.lastPinch) * 0.0035, INSPECT_DIST_MIN, INSPECT_DIST_MAX);
  I.lastMid = mid; I.lastAngle = ang; I.lastPinch = dist;
}

try {
  window.addEventListener("pointerdown", (ev) => {
    if (!A.isApartmentActive()) return;
    const lp = logicalFromClient(ev.clientX, ev.clientY);
    if (ev.pointerType === "mouse") {
      if (A.view !== "room") return;
      if (ev.button === 2) {
        if (A.grab && (ev.buttons & 1)) { ev.preventDefault(); enterInspect("mouse"); if (A.grab && A.grab.inspect) A.grab.inspect.lastMouse = lp; }
      } else if (ev.button === 0 && (ev.buttons & 2)) {
        // left pressed while right is held: grab the cat if on it, then inspect
        if (!A.grab && !A.camAnim && A.hitCat(lp)) A.onPointerDown(ev, lp);
        if (A.grab) { enterInspect("mouse"); if (A.grab.inspect) A.grab.inspect.lastMouse = lp; }
      }
      return;
    }
    if (A.view !== "room" || A.camAnim) return;
    A.inspectPtrs.set(ev.pointerId, { x: lp.x, y: lp.y, type: ev.pointerType });
    const touches = [...A.inspectPtrs.entries()].filter(([, p]) => p.type !== "mouse");
    if (touches.length >= 2) {
      if (!A.grab) {
        if (touches.some(([, p]) => A.hitCat(p))) {
          const first = touches.find(([, p]) => A.hitCat(p)) || touches[0];
          A.onPointerDown({ pointerId: first[0], target: null }, first[1]);
          if (A.grab) enterInspect("touch");
        }
      } else if (!A.grab.inspect || A.grab.inspect.target !== 1) {
        enterInspect("touch");
      }
    }
  }, { capture: true });

  window.addEventListener("pointermove", (ev) => {
    if (!A.isApartmentActive()) return;
    const lp = logicalFromClient(ev.clientX, ev.clientY);
    if (ev.pointerType === "mouse") {
      if (!A.grab) return;
      if (A.grab.inspect && A.grab.inspect.mode === "mouse") {
        const I = A.grab.inspect;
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
      } else if ((ev.buttons & 3) === 3 && A.view === "room") {
        enterInspect("mouse");
        if (A.grab && A.grab.inspect) A.grab.inspect.lastMouse = lp;
      }
      return;
    }
    if (!A.inspectPtrs.has(ev.pointerId)) return;
    A.inspectPtrs.set(ev.pointerId, { x: lp.x, y: lp.y, type: ev.pointerType });
    if (!A.grab) return;
    if (A.grab.inspect && A.grab.inspect.mode === "touch" && A.grab.inspect.target === 1) { touchInspectGesture(); return; }
    if (ev.pointerId !== A.grab.id && (!A.grab.inspect || A.grab.inspect.target !== 1)) {
      A.grab.lastP = { x: lp.x, y: lp.y };
      if (!A.grab.inspect) A.placeHeldRoom(lp, false);
    }
  }, { capture: true });

  // Mouse: releasing the right button while left stays held fires no pointerup (the mouse pointer stays
  // active), so detect per-button releases with mouseup.
  window.addEventListener("mouseup", (ev) => {
    if (!A.isApartmentActive()) return;
    if (!A.grab || !A.grab.inspect || A.grab.inspect.mode !== "mouse") return;
    const lp = logicalFromClient(ev.clientX, ev.clientY);
    const bit = ev.button === 0 ? 1 : ev.button === 2 ? 2 : 0;
    const held = (ev.buttons | 0) & 3 & ~bit;
    if (held === 0) beginInspectDrop();
    else if (A.grab.inspect.target === 1) exitInspectToRoom(lp);
  }, { capture: true });
  const endPtr = (ev) => {
    if (!A.isApartmentActive()) { A.inspectPtrs.delete(ev.pointerId); return; }
    const lp = logicalFromClient(ev.clientX, ev.clientY);
    if (ev.pointerType === "mouse") {
      if (!A.grab) return;
      const held = ev.buttons & 3;
      if (A.grab.inspect && A.grab.inspect.mode === "mouse") {
        if (held === 0) beginInspectDrop();
        else if (A.grab.inspect.target === 1) exitInspectToRoom(lp);
      } else if ((ev.button === 2) && held === 0) {
        // right released with nothing else held while room-dragging with... nothing; ignore
      }
      return;
    }
    const wasTracked = A.inspectPtrs.delete(ev.pointerId);
    if (!A.grab || !wasTracked) return;
    const remaining = [...A.inspectPtrs.entries()].filter(([, p]) => p.type !== "mouse");
    if (A.grab.inspect && A.grab.inspect.mode === "touch") {
      if (remaining.length >= 2) { A.grab.inspect.lastMid = null; return; }
      if (remaining.length === 1) {
        A.grab.id = remaining[0][0];
        if (A.grab.inspect.target === 1) exitInspectToRoom(remaining[0][1]);
        return;
      }
      beginInspectDrop();
      // prevent the canvas pointerup (same event) from also releasing/throwing
      A.grab && (A.grab.inspectDropped = true);
      return;
    }
    if (ev.pointerId === A.grab.id && remaining.length >= 1) {
      A.grab.id = remaining[0][0];
      A.grab.lastP = { x: remaining[0][1].x, y: remaining[0][1].y };
    }
  };
  window.addEventListener("pointerup", endPtr, { capture: true });
  window.addEventListener("pointercancel", endPtr, { capture: true });

  window.addEventListener("contextmenu", (ev) => {
    if (!A.isApartmentActive()) return;
    const lp = logicalFromClient(ev.clientX, ev.clientY);
    if (A.view === "room" && (A.grab || (!A.camAnim && A.hitCat(lp)))) {
      ev.preventDefault();
      A.ctxMenuCount++;
    }
  }, { capture: true });
} catch (_) {}

function clearRoomPan() {
  A.roomLookDrag = null;
}

try {
  window.addEventListener("pointermove", (ev) => {
    if (!A.isApartmentActive()) { A.roomLookDrag = null; return; }
    if (!A.roomLookDrag || !A.roomLookDrag.hostOwned || A.roomLookDrag.id !== ev.pointerId) return;
    if (A.view !== "room" || A.camAnim || !A.roomPanAllowed(ev)) { A.roomLookDrag = null; return; }
    const p = logicalFromClient(ev.clientX, ev.clientY);
    if (!A.roomLookDrag.dragging) {
      if (Math.hypot(ev.clientX - A.roomLookDrag.clientStartX, ev.clientY - A.roomLookDrag.clientStartY) >= A.ROOM_DRAG_THRESH) {
        A.roomLookDrag.dragging = true;
      }
    }
    if (A.roomLookDrag.dragging) {
      const dx = p.x - A.roomLookDrag.lastX;
      const dy = p.y - A.roomLookDrag.lastY;
      A.roomLook.targetYaw -= dx * 0.0095;
      A.roomLook.targetPitch = A.clamp(A.roomLook.targetPitch + dy * 0.0075, A.ROOM_PITCH_MIN, A.ROOM_PITCH_MAX);
    }
    A.roomLookDrag.lastX = p.x;
    A.roomLookDrag.lastY = p.y;
  }, { passive: true });
  const endHostDrag = (ev) => {
    if (A.roomLookDrag && A.roomLookDrag.hostOwned && A.roomLookDrag.id === ev.pointerId) A.roomLookDrag = null;
  };
  window.addEventListener("pointerup", endHostDrag, { passive: true });
  window.addEventListener("pointercancel", endHostDrag, { passive: true });
} catch (_) {}

function zoomWindow(instant) {
  if (A.view === "room" && !A.camAnim) {
    A.clearRoomPan();
    A.winTilt = { yaw: 0, pitch: 0, tYaw: 0, tPitch: 0, hYaw: 0, hPitch: 0 };
    A.winLookDrag = null;
    A.resetStoolLook();
    if (instant) { A.camAnim = null; A.view = "window"; A.cam = { ...A.WIN_CAM }; }
    else { A.sndTink(0.5); A.startCam(A.WIN_CAM, "window"); }
    return true;
  }
  return false;
}

function zoomWindowClose() {
  if ((A.view === "room" || A.view === "window") && !A.camAnim) {
    A.clearRoomPan();
    if (A.petGrab) { A.petGrab = null; A.stopRealPurrHook(); }
    A.winCloseLook = { yaw: 0, pitch: 0, tYaw: 0, tPitch: 0, enteredAt: performance.now(), moved: false };
    A.resetStoolLook();
    A.sndTink(0.55);
    A.startCam(A.WIN_CLOSE_CAM, "windowClose");
    return true;
  }
  return false;
}

function zoomCalendar() {
  if (A.view === "room" && !A.camAnim) {
    A.clearRoomPan();
    A.ensureCalendarTexture(false);
    A.sndTink(0.5);
    A.startCam(A.CAL_CAM, "calendar");
    return true;
  }
  return false;
}

function zoomCorkboard() {
  if (A.view === "room" && !A.camAnim) {
    A.clearRoomPan();
    A.corkNoteZoom = null;
    A.corkPerkCard = null;
    A.corkHandPicker = null;
    A.corkToast = null;
    A.ensureCorkboardTexture(true);
    A.sndTink(0.5);
    A.startCam(A.CORK_CAM, "corkboard");
    return true;
  }
  return false;
}

function stepBack() {
  if ((A.view === "window" || A.view === "windowClose" || A.view === "calendar" || A.view === "corkboard" || A.view === "painting") && !A.camAnim) {
    A.paintMG.drag = null;
    A.paintMG.hammerHeld = false;
    A.paintMG.frozenPose = false;
    if (A.petGrab) { A.petGrab = null; A.stopRealPurrHook(); }
    A.winLookDrag = null;
    A.winLongPress = null;
    A.resetStoolLook();
    A.corkHandPicker = null;
    A.corkPerkCard = null;
    A.corkNoteZoom = null;
    A.winTilt = { yaw: 0, pitch: 0, tYaw: 0, tPitch: 0, hYaw: 0, hPitch: 0 };
    A.winCloseLook = { yaw: 0, pitch: 0, tYaw: 0, tPitch: 0, enteredAt: 0, moved: false };
    A.clearRoomPan();
    A.sndTink(0.5);
    A.startCam(A.spotCam(A.currentSpot()), "room");
    return true;
  }
  return false;
}

function toggleSunCycle() {
  A.testOverride = null;
  const ti = A.getTimeInfo(false);
  const startH = ti.hour;
  const targetH = ti.isNight ? (startH > 14 ? 24 + 13.5 : 13.5) : 23.0;
  A.solarHour = startH;
  const toDay = ti.isNight;
  // start arc position matching the current dayMix (inverse of dayMix = s^1.15)
  const sCur = A.clamp(ti.dayMix / A.DAY_END_MIX, 0, 1);
  const from = { dayMix: ti.dayMix, duskMix: ti.duskMix, sunDir: ti.sunDir.slice() };
  A.solarAnim = toDay
    ? { t: 0, T: 6.0, fromH: startH, toH: targetH, toDay, s0: Math.min(sCur, 0.97), s1: 1.0, from }
    : { t: 0, T: 6.0, fromH: startH, toH: targetH, toDay, s0: Math.max(sCur, 0.97), s1: 0.0, from };
  A.sndTink(0.55);
  return true;
}

function zoomPc(onDone) {
  if (A.view === "room" && !A.camAnim) {
    A.startCam(A.PC_CAM, "pcZoom", () => {
      A.pcDesktopOn = true;   // keep the desktop fully lit on the frame the zoom lands (no green-terminal flash)
      if (onDone) onDone();
    });
    return true;
  }
  return false;
}

const PC_CLOSE_SETTLE_MS = 450;

const PC_CLOSE_SLIDE_MS = 250;

const PC_CLOSE_MAX_MS = 2200;

let pcCloseGuardArmed = false;
let pcCloseGuardArmedAt = 0;
let pcCloseGuardSettleUntil = 0;
A.pcCloseGuardBlocks = 0;

function armPcCloseGuard() {
  const now = performance.now();
  pcCloseGuardArmed = true;
  pcCloseGuardArmedAt = now;
  pcCloseGuardSettleUntil = now + PC_CLOSE_SETTLE_MS;
}

function pcCloseGuardActive() {
  if (!pcCloseGuardArmed) return false;
  const now = performance.now();
  if (A.camAnim && A.view === "room") {
    // still zooming out from the PC: hold the settle window open until the camera lands
    pcCloseGuardSettleUntil = Math.max(pcCloseGuardSettleUntil, now + PC_CLOSE_SETTLE_MS);
    return true;
  }
  if (now < pcCloseGuardSettleUntil) return true;
  pcCloseGuardArmed = false;
  return false;
}

function pcCloseGuardSwallow() {
  if (!A.pcCloseGuardActive()) return false;
  A.pcCloseGuardBlocks++;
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
    if (!A.isApartmentActive()) return;
    if (!A.pcCloseGuardActive()) return;
    if (ev.type === "pointerdown" || ev.type === "mousedown" || ev.type === "touchstart") A.pcCloseGuardSwallow();
    else A.pcCloseGuardBlocks++;
    ev.stopImmediatePropagation();
    ev.stopPropagation();
    if (ev.cancelable) ev.preventDefault();
  };
  for (const type of ["pointerdown", "pointerup", "mousedown", "mouseup", "click", "dblclick", "touchstart", "touchend"]) {
    addEventListener(type, swallow, { capture: true, passive: false });
  }
})();

function returnFromPc() {
  A.pcDesktopOn = false;
  A.armPcCloseGuard();
  A.resetInput();
  A.cam = { ...A.PC_CAM };
  A.startCam(A.spotCam(A.currentSpot()), "room");
}

function previewPcZoom() {
  A.camAnim = null;
  A.cam = { ...A.PC_CAM };
  A.view = "pcZoom";
}

function exitPcZoom() {
  A.camAnim = null;
  const sc = A.spotCam(A.currentSpot());
  A.cam = { ...sc };
  A.roomLook.yaw = A.roomLook.targetYaw = A.wrapAngle(sc.yaw);
  A.roomLook.pitch = A.roomLook.targetPitch = A.clamp(sc.pitch, A.ROOM_PITCH_MIN, A.ROOM_PITCH_MAX);
  A.view = "room";
}

function ensureRoomOnMain() {
  // v130 WIP Pass 2: returning from the Flip Album -> smooth 3D album put-down transition back onto the shelf
  if (A.view === "albumZoom") {
    A.resetInput();
    const sc = A.spotCam(A.currentSpot());
    A.albumAnim = {
      dir: -1,
      t0: performance.now(),
      dur: 1180,
      camFrom: { ...A.cam },
      camTo: { ...sc },
      doneCalled: false,
      previewP: null
    };
    A.view = "room";
    A.camAnim = null;
    return true;
  }
  if (A.view === "packZoom") {
    A.resetInput();
    A.startCam(A.spotCam(A.currentSpot()), "room");
    return true;
  }
  const zoomed = A.view === "pcZoom" || A.pcDesktopOn;   // startCam sets view = target immediately, so this also covers an in-flight zoom
  if (!zoomed) return false;
  A.pcDesktopOn = false;
  A.exitPcZoom();
  A.resetInput();
  return true;
}

function cordPulled(turningOn) {
  A.cordV = 15;
  A.sndCordClick(!!turningOn);
}

function leftMain() {
  A.resetInput();
  A.lastT = 0;
  A.doorProg = 0;
  if (A.view === "window" || A.view === "windowClose" || A.view === "calendar" || A.view === "corkboard") {
    const sc = A.spotCam(A.currentSpot());
    A.cam = { ...sc };
    A.roomLook.yaw = A.roomLook.targetYaw = A.wrapAngle(sc.yaw);
    A.roomLook.pitch = A.roomLook.targetPitch = A.clamp(sc.pitch, A.ROOM_PITCH_MIN, A.ROOM_PITCH_MAX);
    A.camAnim = null;
    A.view = "room";
  }
}

A.OS_SRC = { x0: 51, y0: 388, x1: 672, y1: 870 };

A.OS_BOX = {
  pcBank:   [94, 464, 261, 644, "BANK"],
  pcTrader: [281, 464, 443, 645, "TRADER"],
  pcSets:   [462, 464, 627, 644, "CARD SETS"],
  pcStores: [94, 659, 261, 842, "STORES"],
  pcNet:    [280, 659, 444, 842, "NET"],
  pcOther:  [462, 659, 628, 843, "OTHER"],
  pcClose:  [631, 406, 658, 433, "CLOSE"]
};

const OS_GX = -A.XW + 0.492, OS_BY1 = A.DESK.h + 0.118;

A.OS_GLASS = {
  tl: [OS_GX, OS_BY1 + 0.367, 2.595], tr: [OS_GX, OS_BY1 + 0.367, 2.965],
  br: [OS_GX, OS_BY1 + 0.085, 2.965], bl: [OS_GX, OS_BY1 + 0.085, 2.595]
};
})();
