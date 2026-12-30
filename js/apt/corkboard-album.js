// 3D Card Album animation/overlay & Corkboard live state, hits, hand picker, sharp overlay
(function () {
  "use strict";
  const A = (window._YDTB_APT = window._YDTB_APT || {});

  A.finishAlbumAnimIfDue = finishAlbumAnimIfDue;
  A.recoverAlbumZoomIfRoomScreen = recoverAlbumZoomIfRoomScreen;
  A.computeAlbumPose = computeAlbumPose;
  A.heldPackCount = heldPackCount;
  A.openAlbumFromRoom = openAlbumFromRoom;
  A.previewAlbumGrab = previewAlbumGrab;
  A.clearAlbumPreview = clearAlbumPreview;
  A.openPacksFromRoom = openPacksFromRoom;
  A.albumHotspotAt = albumHotspotAt;
  A.inEndTableFootprint = inEndTableFootprint;
  A.drawAlbumRoomOverlay = drawAlbumRoomOverlay;
  A.corkLiftHiddenId = corkLiftHiddenId;
  A.hitCorkboard = hitCorkboard;
  A.getCorkboardLiveState = getCorkboardLiveState;
  A.ensureCorkboardTexture = ensureCorkboardTexture;
  A.selectCorkHand = selectCorkHand;
  A.getCorkboardHits = getCorkboardHits;
  A.raycastCorkboard = raycastCorkboard;
  A.handleCorkboardTap = handleCorkboardTap;
  A.openHandPicker = openHandPicker;
  A.closeHandPicker = closeHandPicker;
  A.stepHandPicker = stepHandPicker;
  A.handleHandPickerTap = handleHandPickerTap;
  A.drawSharpCorkboard = drawSharpCorkboard;

const CORK_N = [-Math.SQRT1_2, 0, -Math.SQRT1_2];

function brPt(u, y, off) {
  return [A.XB + (A.XW - A.XB) * u + CORK_N[0] * (off || 0), y, A.ZB + (A.ZCH - A.ZB) * u + CORK_N[2] * (off || 0)];
}

const CORK_MID_U = (A.CORK.u0 + A.CORK.u1) * 0.5;

const CORK_CX = A.XB + (A.XW - A.XB) * CORK_MID_U + CORK_N[0] * 0.02;

const CORK_CZ = A.ZB + (A.ZCH - A.ZB) * CORK_MID_U + CORK_N[2] * 0.02;

A.CORK_CAM = { x: CORK_CX + CORK_N[0] * 0.91, y: (A.CORK.yBot + A.CORK.yTop) * 0.5 - 0.035, z: CORK_CZ + CORK_N[2] * 0.91, yaw: Math.PI / 4, pitch: 0 };

const ALB = (window.REAL_APT_SCENE && window.REAL_APT_SCENE.ALBUM_SPOT) || {
  chamLen: Math.hypot(A.XW - A.XB, A.ZB - A.ZCH), shelfU0: 0.05, shelfU1: 0.49, shelfY: 1.38, shelfDepth: 0.25,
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
  const p = A.blPt(ALB_MID_U, ALB_REST_Y, ALB_REST_OFF);
  return { x: p[0], y: p[1], z: p[2], yaw: -Math.PI / 4, pitch: ALB_LEAN, roll: Math.PI / 2 };
})();

const ALBUM_CAM = (() => {
  const c = A.blPt(ALB_MID_U, ALB_REST_Y + 0.01, ALB_REST_OFF + 0.03);
  return { x: c[0] + ALB_N[0] * 0.82, y: ALB_REST_Y + 0.02, z: c[2] + ALB_N[2] * 0.82, yaw: -Math.PI / 4, pitch: -0.02 };
})();

const ALBUM_CLOSE_DIST = 0.1925;

const ALBUM_CLOSE_UP = 0.25 * (ALBUM_CLOSE_DIST - 0.026) / ((288 * 0.5) / Math.tan(72 * Math.PI / 180 * 0.5));

function albumClosePose(Bz, dz) {
  const up = ALBUM_CLOSE_UP;
  return { x: A.cam.x + Bz.f[0] * dz + Bz.u[0] * up, y: A.cam.y + Bz.f[1] * dz + Bz.u[1] * up, z: A.cam.z + Bz.f[2] * dz + Bz.u[2] * up, yaw: A.cam.yaw, pitch: -A.cam.pitch, roll: 0 };
}

A.albumAnim = null;

A.albumFadeAlpha = 0;

let albumApproachP = 0;

function easeInOutCubic(t) {
  t = A.clamp(t, 0, 1);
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
  if (!A.albumAnim || A.albumAnim.previewP != null) return;
  const t = now || performance.now();
  if (t - A.albumAnim.t0 < (A.albumAnim.dur || 1280) + 80) return;
  // v131 WIP cp6: if a frame never reached the normal completion branch, finish the transition so room taps work again
  A.computeAlbumPose(t);
}

function recoverAlbumZoomIfRoomScreen() {
  // v131 WIP cp6: albumZoom left on the room screen blocks album taps while look-drag still works
  if (A.view !== "albumZoom" || A.albumAnim) return;
  const scr = albumScreenName();
  if (scr && scr !== "albums" && scr !== "albumView") {
    A.view = "room";
    albumApproachP = 0;
    A.albumFadeAlpha = 0;
    window.__ydtbAlbumRoomMatch = false;
  }
}

function computeAlbumPose(now) {
  if (!A.albumAnim) {
    A.albumFadeAlpha = 0;
    // v131 WIP cp4: while the opened album screen is up, hold the 3D album at its closest transition pose
    if (A.view === "albumZoom") {
      const Bz = A.basis(A.cam);
      const dz = ALBUM_CLOSE_DIST;
      return albumClosePose(Bz, dz);
    }
    return ALBUM_REST_POSE;
  }
  const an = A.albumAnim;
  let rawP;
  if (an.previewP != null) {
    rawP = A.clamp(an.previewP, 0, 1);
  } else {
    const dtMs = Math.max(0, (now || performance.now()) - an.t0);
    const prog = A.clamp(dtMs / an.dur, 0, 1);
    rawP = an.dir > 0 ? prog : (1 - prog);
    const ce = easeInOutCubic(prog);
    A.cam.x = A.lerp(an.camFrom.x, an.camTo.x, ce);
    A.cam.y = A.lerp(an.camFrom.y, an.camTo.y, ce);
    A.cam.z = A.lerp(an.camFrom.z, an.camTo.z, ce);
    A.cam.yaw = lerpAngleShort(an.camFrom.yaw, an.camTo.yaw, ce);
    A.cam.pitch = A.lerp(an.camFrom.pitch, an.camTo.pitch, ce);
    A.roomLook.yaw = A.roomLook.targetYaw = A.wrapAngle(A.cam.yaw);
    A.roomLook.pitch = A.roomLook.targetPitch = A.clamp(A.cam.pitch, A.ROOM_PITCH_MIN, A.ROOM_PITCH_MAX);
    if (prog >= 1 && !an.doneCalled) {
      an.doneCalled = true;
      if (an.dir > 0) {
        A.view = "albumZoom";
        A.albumFadeAlpha = 0;
        albumApproachP = 1;
        A.albumAnim = null;
        albumScreenOpen();
      } else {
        A.albumFadeAlpha = 0;
        A.albumAnim = null;
        A.view = "room";
      }
      // v131 WIP cp6: keep the close pose on the completion frame so the 3D album does not snap back to the shelf
      if (an.dir > 0) return albumClosePose(A.basis(A.cam), ALBUM_CLOSE_DIST);
      return ALBUM_REST_POSE;
    }
  }
  const e = easeInOutCubic(rawP);
  const cy = Math.cos(A.cam.yaw), sy = Math.sin(A.cam.yaw), cp = Math.cos(A.cam.pitch), sp = Math.sin(A.cam.pitch);
  const fx = sy * cp, fy = sp, fz = cy * cp;
  const zoomP = easeInOutCubic(A.clamp((rawP - 0.62) / 0.38, 0, 1));
  const dist = A.lerp(0.45, ALBUM_CLOSE_DIST, zoomP);
  // v131 WIP cp5: nudge the close pose up so the cover center lands on the full-size leather center (y 254.25, 1.75 px above screen center)
  const closeUp = ALBUM_CLOSE_UP * zoomP;
  const tx = A.cam.x + fx * dist - sy * sp * closeUp;
  const ty = A.cam.y + fy * dist + cp * closeUp;
  const tz = A.cam.z + fz * dist - cy * sp * closeUp;
  const liftArc = 0.065 * Math.sin(Math.PI * e);
  const px = A.lerp(ALBUM_REST_POSE.x, tx, e);
  const py = A.lerp(ALBUM_REST_POSE.y, ty, e) + liftArc;
  const pz = A.lerp(ALBUM_REST_POSE.z, tz, e);
  const yaw = lerpAngleShort(ALBUM_REST_POSE.yaw, A.cam.yaw, e);
  const pitch = A.lerp(ALBUM_REST_POSE.pitch, -A.cam.pitch, e);
  const roll = A.lerp(ALBUM_REST_POSE.roll, 0, e);
  // v131 WIP cp4: no early fade-to-dark; the album UI crossfades in over the final approach (see drawAlbumRoomOverlay)
  A.albumFadeAlpha = 0;
  albumApproachP = rawP;
  return { x: px, y: py, z: pz, yaw, pitch, roll };
}

const PACK_MID_U = (ALB.tableU0 + ALB.tableU1) * 0.5;

const PACK_CAM = (() => {
  const c = A.blPt(PACK_MID_U, ALB.tableY, ALB.tableDepth * 0.5);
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
  return A.screenPoly([
    A.blPt(ALB_MID_U - du, ALB.shelfY - 0.012, o), A.blPt(ALB_MID_U + du, ALB.shelfY - 0.012, o),
    A.blPt(ALB_MID_U + du, ALB.shelfY + ALB_HW * 2 + 0.018, o), A.blPt(ALB_MID_U - du, ALB.shelfY + ALB_HW * 2 + 0.018, o)
  ]);
}

function packScreenPoly() {
  const d = ALB.tableDepth;
  return A.screenPoly([
    A.blPt(ALB.tableU0, ALB.tableY - 0.10, d + 0.01), A.blPt(ALB.tableU1, ALB.tableY - 0.10, d + 0.01),
    A.blPt(ALB.tableU1, ALB.tableY + 0.17, d + 0.01), A.blPt(ALB.tableU1, ALB.tableY + 0.17, 0.0),
    A.blPt(ALB.tableU0, ALB.tableY + 0.17, 0.0), A.blPt(ALB.tableU0, ALB.tableY + 0.17, d + 0.01)
  ]);
}

function hitAlbum3D(p) {
  if (A.view !== "room" || A.camAnim || A.albumAnim || !p) return false;
  const sp = albumScreenPoly();
  return !!(sp && A.pointInPoly(p.x, p.y, sp));
}

function hitPackTable(p) {
  if (A.view !== "room" || A.camAnim || A.albumAnim || !p) return false;
  if (hitAlbum3D(p)) return false;
  const sp = packScreenPoly();
  return !!(sp && A.pointInPoly(p.x, p.y, sp));
}

function albumScreenOpen() {
  try {
    // v131 WIP cp3: game-core lives in a separate IIFE after the modular split, so call its bridge.
    if (typeof window.__ydtbOpenAlbumScreen === "function") {
      window.__ydtbOpenAlbumScreen();
      return;
    }
    const C = window._YDTB_CORE;
    if (C && typeof C.l0 !== "undefined") C.l0 = true;
    if (C && typeof C.Il !== "undefined") C.Il = null;
    if (C && typeof C.Nn !== "undefined") C.Nn = 0;
    if (C && typeof C.Ut !== "undefined") C.Ut = null;
    window.__ydtbAlbumFadeInT0 = performance.now();
    if (C && typeof C.startScreenTransition === "function") C.startScreenTransition("iris", "albums", { focus: null });
    else if (C && typeof C.currentScreen !== "undefined") C.currentScreen = "albums";
  } catch (e) { console.warn("album open", e); }
}

function packScreenOpen() {
  try {
    if (window._YDTB_CORE && typeof window._YDTB_CORE.Hy === "function") window._YDTB_CORE.Hy("apartment");
  } catch (e) { console.warn("pack open", e); }
}

function openAlbumFromRoom() {
  if (A.view !== "room" || A.camAnim || A.albumAnim) return false;
  A.clearRoomPan();
  // v131 WIP cp9: every room open starts on the closed 2D front cover (Page 0), including the arrival crossfade
  try { if (typeof window.__ydtbAlbumCoverReset === "function") window.__ydtbAlbumCoverReset(); } catch (_) {}
  try { const C = window._YDTB_CORE; if (C && typeof C.playSampledSfx === "function") { if (typeof C.dt === "number" && C.dt < 1) C.dt = 1; C.playSampledSfx("albumOpen", 0.85); } } catch (_) {}
  A.albumAnim = {
    dir: 1,
    t0: performance.now(),
    dur: 1280,
    camFrom: { ...A.cam },
    camTo: { ...ALBUM_CAM },
    doneCalled: false,
    previewP: null
  };
  return true;
}

function previewAlbumGrab(p) {
  const cp = A.clamp(p == null ? 0.52 : p, 0, 1);
  const sc = A.spotCam(A.currentSpot());
  const ce = easeInOutCubic(cp);
  A.cam.x = A.lerp(sc.x, ALBUM_CAM.x, ce);
  A.cam.y = A.lerp(sc.y, ALBUM_CAM.y, ce);
  A.cam.z = A.lerp(sc.z, ALBUM_CAM.z, ce);
  A.cam.yaw = lerpAngleShort(sc.yaw, ALBUM_CAM.yaw, ce);
  A.cam.pitch = A.lerp(sc.pitch, ALBUM_CAM.pitch, ce);
  A.albumAnim = { dir: 1, t0: performance.now(), dur: 1280, camFrom: { ...sc }, camTo: { ...ALBUM_CAM }, doneCalled: false, previewP: cp };
  return A.computeAlbumPose(performance.now());
}

function clearAlbumPreview() {
  A.albumAnim = null;
  A.albumFadeAlpha = 0;
}

function openPacksFromRoom() {
  if (A.view !== "room" || A.camAnim) return false;
  if (A.heldPackCount() <= 0) {
    roomToast = { txt: "NO PACKS - BUY SOME AT BONY CARDS", t0: performance.now() };
    A.sndTink(0.4);
    return true;
  }
  A.clearRoomPan();
  A.sndTink(0.5);
  A.startCam(PACK_CAM, "packZoom", () => { packScreenOpen(); });
  return true;
}

function albumHotspotAt(p) {
  if (hitAlbum3D(p)) return "album";
  if (hitPackTable(p)) return "packs";
  return null;
}

function inEndTableFootprint(x, z, pad) {
  pad = pad || 0;
  const dx = x + A.XW, dz = z - A.ZCH;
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
  if (A.albumAnim && A.albumAnim.dir > 0 && albumApproachP > 0.80 && typeof window.__ydtbDrawAlbumMatched === "function") {
    const fp = A.clamp((albumApproachP - 0.80) / 0.20, 0, 1);
    const fe = fp * fp * fp * (fp * (fp * 6 - 15) + 10);
    try { window.__ydtbDrawAlbumMatched(fe); } catch (e) { console.warn("album match draw", e); }
  }
  // v131 WIP cp7: completion frame nulls albumAnim and switches L to "albums" before this overlay runs,
  // so the approach branch above skips and the bare 3D close-up flashes for one frame.
  // Draw the opaque matched album here only when this draw is NOT the opened-album screen's own backdrop
  // (that path draws the matched album itself, including the BACK fade-out at alpha < 1).
  if (!A.albumAnim && A.view === "albumZoom" && !window.__ydtbInAlbumRoomScreen && typeof window.__ydtbDrawAlbumMatched === "function") {
    try { window.__ydtbDrawAlbumMatched(1); } catch (e) { console.warn("album handoff draw", e); }
  }
  if (A.albumFadeAlpha > 0.005) {
    ctx.save();
    ctx.fillStyle = "rgba(18, 11, 8, " + A.clamp(A.albumFadeAlpha, 0, 1).toFixed(3) + ")";
    ctx.fillRect(0, 0, A.LW, A.LH);
    ctx.restore();
  }
  // live pack count badge above the stack (disabled while tuning)
  if (false && A.view === "room" && !A.camAnim) {
    const n = A.heldPackCount();
    const top = A.blPt(PACK_MID_U, ALB.tableY + 0.03 + Math.min(9, n) * 0.024 + 0.075, ALB.tableDepth * 0.52 + 0.10);
    const pp = A.proj(top);
    if (pp && pp.d > A.NEAR) {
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
      const alpha = dtMs > 2400 ? A.clamp(1 - (dtMs - 2400) / 400, 0, 1) : 1;
      ctx.save();
      ctx.globalAlpha = alpha;
      let fsz = 8.5;
      ctx.font = 'bold ' + fsz + 'px "Silkscreen", monospace';
      let tw = ctx.measureText(roomToast.txt).width;
      const maxTw = A.LW - 24;
      if (tw > maxTw - 20) { fsz = Math.max(5.8, fsz * ((maxTw - 20) / tw)); ctx.font = 'bold ' + fsz.toFixed(2) + 'px "Silkscreen", monospace'; tw = ctx.measureText(roomToast.txt).width; }
      const pw = Math.min(maxTw, Math.ceil(tw + 22)), ph = 26;
      const px = Math.round((A.LW - pw) * 0.5), py = Math.round(A.LH * 0.5 - ph / 2);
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

A.corkNoteZoom = null;

A.corkPerkCard = null;

A.corkHandHover = false;

function corkLiftHiddenId() {
  if (!A.corkNoteZoom) return "";
  if (A.corkNoteZoom.closing) {
    const q = (performance.now() - A.corkNoteZoom.closeT0) / 300;
    if (q >= 1) return "";
  }
  return A.corkNoteZoom.id;
}

A.corkHandPicker = null;

A.corkHandHits = null;

A.corkToast = null;

A.corkBoardPress = null;

function hitCorkboard(p) {
  const sp = A.screenPoly([brPt(A.CORK.u0, A.CORK.yBot, 0.038), brPt(A.CORK.u1, A.CORK.yBot, 0.038), brPt(A.CORK.u1, A.CORK.yTop, 0.038), brPt(A.CORK.u0, A.CORK.yTop, 0.038)]);
  return !!(sp && A.pointInPoly(p.x, p.y, sp));
}

function getCorkboardLiveState() {
  let hands = [{ id: "light", name: "LIGHT" }, { id: "brown", name: "BROWN" }, { id: "yellow", name: "YELLOW" }];
  let activeHandId = "light";
  let rank = 0, title = "ROOKIE", bosses = 0, checkpoint = 1, worthText = "W0";
  let goals = ["BEAT LEVEL 1", "BOSS AT LEVEL 10", "RANK 1 NEXT"];
  let tasks = [["BEAT LEVEL 1", false], ["COLLECT A CARD", false], ["BEAT A BOSS", false], ["SAVE 100 WORTH", false]];
  let getHandImg = () => null;
  let loadedHands = 0;
  const C = window._YDTB_CORE || {};
  try { if (typeof C.Oo !== "undefined" && Array.isArray(C.Oo) && C.Oo.length) hands = C.Oo; } catch (_) {}
  try { if (typeof C.activeSkin !== "undefined" && C.activeSkin) activeHandId = C.activeSkin; } catch (_) {}
  try {
    const rawBosses = typeof C.bossesBeaten === "function" ? C.bossesBeaten() : C.Vn;
    if (typeof rawBosses !== "undefined") {
      bosses = Math.max(0, rawBosses | 0);
      rank = Math.min(bosses, 12); // L5 rank tier index (0..12), separate from uncapped real boss count
    }
  } catch (_) {}
  try { if (typeof C.getCurrentBossTier === "function") title = String(C.getCurrentBossTier() || "LAME"); } catch (_) {}
  try { if (typeof C.Ke !== "undefined") checkpoint = (C.Ke | 0) + 1; } catch (_) {}
  try { if (typeof C.ht !== "undefined" && typeof C.formatWorth === "function") worthText = String(C.formatWorth(C.ht)).replace(/₩/g, "W"); } catch (_) {}
  try { if (typeof C.v8 === "function") goals = C.v8(); } catch (_) {}
  try { if (typeof C.w8 === "function") tasks = C.w8(); } catch (_) {}
  try {
    if (typeof C.yb === "function") {
      getHandImg = (h) => {
        try {
          // Ensure recolored ramp cache H0 is warmed if B0 hasn't been called for this skin yet
          if (h && h.ramp && typeof C.H0 !== "undefined" && !C.H0[h.id] && typeof C.nk === "function" && typeof C.j !== "undefined" && C.j && C.j.hand_held) {
            const base = (typeof C.Ga !== "undefined" && C.Ga && C.Ga.hand_held) ? C.Ga.hand_held : C.j.hand_held;
            if (base && base.width) {
              C.H0[h.id] = C.H0[h.id] || {};
              C.H0[h.id].hand_held = C.nk(base, h.ramp);
            }
          }
          const im = C.yb(h);
          return (im && im.width && im.height) ? im : null;
        } catch (_) { return null; }
      };
      for (const h of hands) {
        const im = getHandImg(h);
        if (im && im.width) loadedHands++;
      }
    }
  } catch (_) {}
  const sig = activeHandId + "|" + rank + "|" + bosses + "|" + title + "|" + checkpoint + "|" + worthText + "|" + loadedHands + "|" + tasks.map((t) => (t[1] ? "1" : "0")).join("") + "|" + goals.join(",");
  return { hands, activeHandId, rank, title, bosses, checkpoint, worthText, goals, tasks, getHandImg, sig };
}

let corkTexCv = null, corkSharpCv = null, lastCorkSig = "";

function ensureCorkboardTexture(force) {
  const S0 = window.REAL_APT_SCENE;
  if (!S0 || !S0.makeCorkboardCanvas) return null;
  const st = A.getCorkboardLiveState();
  // v130 WIP Pass 1: while a pinned item is pulled close, the board texture omits it (it is drawn lifted).
  st.hideItem = A.corkLiftHiddenId();
  st.handHover = !!A.corkHandHover;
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
  const st = A.getCorkboardLiveState();
  const h = st.hands.find((x) => x.id === id);
  if (!h) return false;
  try {
    const C = window._YDTB_CORE; if (C && typeof C.setBallSkin === "function") C.setBallSkin(id);
  } catch (err) { console.error("cork B0", err); }
  try {
    const C2 = window._YDTB_CORE; if (C2 && typeof C2.nd === "function") C2.nd("cardPlace", "coin");
    else A.sndTink(0.65);
  } catch (_) { A.sndTink(0.65); }
  try { const C3 = window._YDTB_CORE; if (C3 && typeof C3.R !== "undefined" && C3.R) (C3.R.menu = C3.R.menu || []).push("cork>hand:" + id); } catch (_) {}
  A.corkToast = { txt: "HAND: " + h.name, t0: performance.now() };
  A.ensureCorkboardTexture(true);
  return true;
}

function corkQuad(off) {
  const fw = 0.044, wallLen = Math.hypot(A.XW - A.XB, A.ZCH - A.ZB), du = fw / wallLen;
  const ua = A.CORK.u0 + du, ub = A.CORK.u1 - du, ya = A.CORK.yBot + fw, yb = A.CORK.yTop - fw;
  const pts = [brPt(ua, yb, off), brPt(ub, yb, off), brPt(ub, ya, off), brPt(ua, ya, off)]; // tl, tr, br, bl
  const out = [];
  for (const p of pts) {
    const c = A.camSpace(p);
    if (c[2] < A.NEAR) return null;
    const q = A.projC(c);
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
  A.updateProj();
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
  const perks = L0.perks.map((pk) => { const hr = pk.hitR || pk.r; return { i: pk.i, rect: corkBoardToScreenRect(pk.cx - hr, pk.cy - hr, hr * 2, hr * 2), visualRect: corkBoardToScreenRect(pk.cx - pk.r, pk.cy - pk.r, pk.r * 2, pk.r * 2) }; });
  return { quad: Q, hands, notes, perks, stepBack: A.stepBackRect ? { ...A.stepBackRect } : null };
}

function raycastCorkboard(p) {
  A.updateProj();
  const S0 = window.REAL_APT_SCENE;
  if (!S0 || !S0.CORK_LAYOUT) return null;
  const dx = (p.x - A.CX) / A.FX, dy = (A.CY - p.y) / A.FY, dz = 1.0;
  const rdx = A.B.r[0] * dx + A.B.u[0] * dy + A.B.f[0] * dz;
  const rdy = A.B.r[1] * dx + A.B.u[1] * dy + A.B.f[1] * dz;
  const rdz = A.B.r[2] * dx + A.B.u[2] * dy + A.B.f[2] * dz;
  const denom = rdx * CORK_N[0] + rdy * CORK_N[1] + rdz * CORK_N[2];
  if (Math.abs(denom) < 1e-6) return null;
  const fw = 0.044, wallLen = Math.hypot(A.XW - A.XB, A.ZCH - A.ZB), du = fw / wallLen;
  const ua = A.CORK.u0 + du, ub = A.CORK.u1 - du, ya = A.CORK.yBot + fw, yb = A.CORK.yTop - fw;
  const cOff = 0.014;
  const pTL = brPt(ua, yb, cOff), pTR = brPt(ub, yb, cOff), pBL = brPt(ua, ya, cOff);
  const t = ((pTL[0] - A.cam.x) * CORK_N[0] + (pTL[1] - A.cam.y) * CORK_N[1] + (pTL[2] - A.cam.z) * CORK_N[2]) / denom;
  if (t <= A.NEAR) return null;
  const hx = A.cam.x + rdx * t, hy = A.cam.y + rdy * t, hz = A.cam.z + rdz * t;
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
  if (A.view !== "corkboard" || A.camAnim) return false;
  if (A.corkPerkCard) {
    if (!A.corkPerkCard.closing) {
      A.corkPerkCard.closing = true;
      A.corkPerkCard.closeT0 = performance.now();
      try { const C = window._YDTB_CORE; if (C && typeof C.nd === "function") C.nd("cardPlace"); else A.sndTink(0.45); } catch (_) { A.sndTink(0.45); }
    }
    return true;
  }
  if (A.corkNoteZoom) {
    if (!A.corkNoteZoom.closing) {
      A.corkNoteZoom.closing = true;
      A.corkNoteZoom.closeT0 = performance.now();
      try { const C = window._YDTB_CORE; if (C && typeof C.nd === "function") C.nd("cardPlace"); else A.sndTink(0.45); } catch (_) { A.sndTink(0.45); }
    }
    return true;
  }
  const hit = A.raycastCorkboard(p);
  if (!hit) return false;
  const L0 = window.REAL_APT_SCENE.CORK_LAYOUT;
  const cx = hit.cx, cy = hit.cy;

  // 1. Pass 23: Tap featured Polaroid stack -> open full-screen scalable Hand Selector!
  const stk = L0.handStack || L0.hands[0];
  if (stk && cx >= stk.x - 52 && cx <= stk.x + stk.w + 52 && cy >= stk.y - 16 && cy <= stk.y + stk.h + 10) {
    return A.openHandPicker();
  }
  // 2. Perk slots 1..6 (2 rows of 3, nearest-badge within hitR opens Locked Perk Card)
  let bestPk = null, bestDist = Infinity;
  for (const pk of L0.perks) {
    const hr = pk.hitR || (pk.r + 10);
    const d = Math.hypot(cx - pk.cx, cy - pk.cy);
    if (d <= hr && d < bestDist) { bestPk = pk; bestDist = d; }
  }
  if (bestPk) {
    A.corkToast = null;
    A.corkPerkCard = {
      idx: bestPk.i,
      slot: bestPk.i + 1,
      rect: { x: bestPk.cx - bestPk.r, y: bestPk.cy - bestPk.r, w: bestPk.r * 2, h: bestPk.r * 2 },
      t0: performance.now(),
      closing: false,
      closeT0: 0,
      eNow: 0
    };
    try { const C = window._YDTB_CORE; if (C && typeof C.nd === "function") C.nd("cardPick"); else A.sndTink(0.55); } catch (_) { A.sndTink(0.55); }
    return true;
  }
  // 3. Inspectable notes (Report Card, Tasks, Goals, Quests)
  for (const k in L0.notes) {
    const n = L0.notes[k];
    if (cx >= n.x && cx <= n.x + n.w && cy >= n.y && cy <= n.y + n.h) {
      A.ensureCorkboardTexture(false);
      A.corkNoteZoom = { id: n.id, label: n.label, rect: n, t0: performance.now(), srcCv: corkTexCv, eNow: 0 };
      A.corkToast = null;
      try { const C = window._YDTB_CORE; if (C && typeof C.nd === "function") C.nd("cardPick"); else A.sndTink(0.55); } catch (_) { A.sndTink(0.55); }
      return true;
    }
  }
  return false;
}

function openHandPicker() {
  const st = A.getCorkboardLiveState();
  const activeIdx = Math.max(0, st.hands.findIndex((x) => x.id === st.activeHandId));
  A.corkNoteZoom = null;
  A.corkHandPicker = { idx: activeIdx, t0: performance.now(), swipe: null };
  try { const C = window._YDTB_CORE; if (C && typeof C.nd === "function") C.nd("cardPick"); else A.sndTink(0.55); } catch (_) { A.sndTink(0.55); }
  return true;
}

function closeHandPicker() {
  if (!A.corkHandPicker) return false;
  A.corkHandPicker = null;
  A.corkHandHits = null;
  try { const C = window._YDTB_CORE; if (C && typeof C.nd === "function") C.nd("cardPlace"); else A.sndTink(0.45); } catch (_) { A.sndTink(0.45); }
  return true;
}

function stepHandPicker(delta) {
  if (!A.corkHandPicker) return false;
  const st = A.getCorkboardLiveState();
  const n = Math.max(1, st.hands.length);
  A.corkHandPicker.idx = ((A.corkHandPicker.idx + delta) % n + n) % n;
  A.sndTink(0.5);
  return true;
}

function handleHandPickerTap(p) {
  if (!A.corkHandPicker || !A.corkHandHits) return false;
  const st = A.getCorkboardLiveState();
  const h = st.hands[A.corkHandPicker.idx] || st.hands[0];
  if (A.corkHandHits.prev && A.hitRect(A.corkHandHits.prev, p)) return A.stepHandPicker(-1);
  if (A.corkHandHits.next && A.hitRect(A.corkHandHits.next, p)) return A.stepHandPicker(1);
  if (A.corkHandHits.equip && A.hitRect(A.corkHandHits.equip, p)) {
    if (h) A.selectCorkHand(h.id);
    return true;
  }
  if (A.corkHandHits.done && A.hitRect(A.corkHandHits.done, p)) return A.closeHandPicker();
  if (A.corkHandHits.pills) {
    for (const pl of A.corkHandHits.pills) {
      if (A.hitRect(pl.rect, p)) {
        A.corkHandPicker.idx = pl.idx;
        A.sndTink(0.5);
        return true;
      }
    }
  }
  // Pass 24: click-outside dismissal removed; only the dedicated DONE button closes the Polaroid hand selector
  return true;
}

function drawCorkHandPicker() {
  if (!A.corkHandPicker) return;
  const st = A.getCorkboardLiveState();
  const n = Math.max(1, st.hands.length);
  A.corkHandPicker.idx = ((A.corkHandPicker.idx % n) + n) % n;
  const hObj = st.hands[A.corkHandPicker.idx] || { id: "light", name: "LIGHT" };
  const isEq = hObj.id === st.activeHandId;
  const p = A.clamp((performance.now() - A.corkHandPicker.t0) / 220, 0, 1);
  const e = 1 - Math.pow(1 - p, 3);

  A.ctx.save();
  A.ctx.fillStyle = "rgba(8,7,11," + (0.88 * e).toFixed(3) + ")";
  A.ctx.fillRect(0, 0, A.LW, A.LH);

  A.ctx.globalAlpha = e;
  A.ctx.textAlign = "center"; A.ctx.textBaseline = "middle";
  A.ctx.fillStyle = "#f5e3be";
  A.ctx.font = 'bold 11px "Silkscreen", monospace';
  A.ctx.fillText("CHOOSE YOUR HAND", A.LW * 0.5, 42);
  A.ctx.fillStyle = "#c9b38a";
  A.ctx.font = 'bold 8.5px "Silkscreen", monospace';
  A.ctx.fillText((A.corkHandPicker.idx + 1) + " / " + n, A.LW * 0.5, 59);

  const sc = 0.88 + 0.12 * e;
  const cw = Math.round(196 * sc), ch = Math.round(248 * sc);
  const cx = Math.round((A.LW - cw) * 0.5), cy = Math.round(78 + (248 - ch) * 0.5);

  // Corkboard Phase 1: subtle faint warm glow on selected/equipped Polaroid (Perf Pass 1 Fix 4: pre-baked glow sprite)
  if (isEq) {
    const gm = A.ctx.getTransform();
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
      A.aptPerfStats.pickerGlowCacheMisses++;
    } else {
      A.aptPerfStats.pickerGlowCacheHits++;
    }
    A.ctx.drawImage(drawCorkHandPicker._glowCv, cx - padG, cy - padG, cw + padG * 2, ch + padG * 2);
  }
  A.ctx.save();
  A.ctx.shadowColor = "rgba(0,0,0,0.58)";
  A.ctx.shadowBlur = 20; A.ctx.shadowOffsetY = 8;
  A.ctx.fillStyle = "#fffaf0";
  A.ctx.beginPath(); A.ctx.roundRect(cx, cy, cw, ch, 5); A.ctx.fill();
  A.ctx.restore();

  // v130 WIP Pass 1: crisp glowing border — strong warm-gold glow on the equipped hand, a clear
  // lighter glow on the browsed/selectable hand so selection reads unmistakably.
  A.ctx.save();
  if (isEq) {
    A.ctx.shadowColor = "rgba(255,206,96,0.95)"; A.ctx.shadowBlur = 22;
    A.ctx.strokeStyle = "rgba(255,214,110,0.98)"; A.ctx.lineWidth = 3.2;
  } else {
    A.ctx.shadowColor = "rgba(255,226,150,0.75)"; A.ctx.shadowBlur = 14;
    A.ctx.strokeStyle = "rgba(255,228,160,0.85)"; A.ctx.lineWidth = 2.2;
  }
  A.ctx.beginPath(); A.ctx.roundRect(cx - 2, cy - 2, cw + 4, ch + 4, 7); A.ctx.stroke();
  A.ctx.stroke();
  A.ctx.restore();
  A.ctx.strokeStyle = isEq ? "rgba(255,240,196,0.95)" : "rgba(255,236,190,0.70)";
  A.ctx.lineWidth = 1.2;
  A.ctx.beginPath(); A.ctx.roundRect(cx - 2, cy - 2, cw + 4, ch + 4, 7); A.ctx.stroke();

  const pad = Math.round(12 * sc);
  const wx = cx + pad, wy = cy + pad;
  const ww = cw - pad * 2, wh = Math.round(162 * sc);
  const bgP = A.ctx.createLinearGradient(wx, wy, wx, wy + wh);
  bgP.addColorStop(0, "#4e667e");
  bgP.addColorStop(1, "#253242");
  A.ctx.fillStyle = bgP;
  A.ctx.fillRect(wx, wy, ww, wh);

  const img = st.getHandImg(hObj);
  if (img && img.width && img.height) {
    A.ctx.save();
    A.ctx.beginPath(); A.ctx.rect(wx, wy, ww, wh); A.ctx.clip();
    const isc = Math.min(ww / (img.width * 0.52), wh / (img.height * 0.52)) * 0.94;
    const dw = img.width * 0.52 * isc, dh = img.height * 0.52 * isc;
    A.ctx.imageSmoothingEnabled = false;
    A.ctx.drawImage(img, wx + (ww - dw) * 0.5, wy + wh - dh - wh * 0.05, dw, dh);
    A.ctx.restore();
  } else {
    const skinFill = hObj.id === "brown" ? "#8c5638" : hObj.id === "yellow" ? "#e8bd46" : "#e5b89a";
    A.ctx.fillStyle = skinFill;
    A.ctx.beginPath(); A.ctx.roundRect(wx + ww * 0.30, wy + wh * 0.28, ww * 0.40, wh * 0.52, 8); A.ctx.fill();
  }
  A.ctx.strokeStyle = "rgba(0,0,0,0.32)"; A.ctx.lineWidth = 1.2;
  A.ctx.strokeRect(wx, wy, ww, wh);

  const chinY = wy + wh, chinH = (cy + ch) - chinY;
  A.ctx.textAlign = "center"; A.ctx.textBaseline = "middle";
  A.ctx.fillStyle = "#1c1008";
  const nameTxt = String(hObj.name || "HAND").toUpperCase() + " HAND";
  A.ctx.font = 'bold 12px "Silkscreen", monospace';
  if (A.ctx.measureText(nameTxt).width > cw - 18) A.ctx.font = 'bold 9.5px "Silkscreen", monospace';
  A.ctx.fillText(nameTxt, A.LW * 0.5, chinY + (isEq ? chinH * 0.32 : chinH * 0.50));

  if (isEq) {
    const bw = 106, bh = 18, bx = A.LW * 0.5 - bw * 0.5, by = chinY + chinH * 0.72 - bh * 0.5;
    A.ctx.fillStyle = "rgba(218,182,108,0.22)";
    A.ctx.beginPath(); A.ctx.roundRect(bx, by, bw, bh, 9); A.ctx.fill();
    A.ctx.strokeStyle = "rgba(184,142,66,0.48)"; A.ctx.lineWidth = 1; A.ctx.stroke();
    A.ctx.fillStyle = "#6c4b14";
    A.ctx.font = 'bold 8px "Silkscreen", monospace';
    A.ctx.fillText("★ EQUIPPED", A.LW * 0.5, by + bh * 0.5 + 0.5);
  }

  const arrW = 32, arrH = 44, arrY = Math.round(cy + ch * 0.5 - arrH * 0.5);
  const prevR = { x: Math.max(6, cx - arrW - 8), y: arrY, w: arrW, h: arrH };
  const nextR = { x: Math.min(A.LW - arrW - 6, cx + cw + 8), y: arrY, w: arrW, h: arrH };
  for (const [r, sym] of [[prevR, "◀"], [nextR, "▶"]]) {
    A.ctx.fillStyle = "rgba(26,20,14,0.92)";
    A.ctx.beginPath(); A.ctx.roundRect(r.x, r.y, r.w, r.h, 6); A.ctx.fill();
    A.ctx.strokeStyle = "rgba(232,192,112,0.85)"; A.ctx.lineWidth = 1.3; A.ctx.stroke();
    A.ctx.fillStyle = "#fff1d0";
    A.ctx.font = 'bold 14px monospace';
    A.ctx.textAlign = "center"; A.ctx.textBaseline = "middle";
    A.ctx.fillText(sym, r.x + r.w * 0.5, r.y + r.h * 0.5 + 0.5);
  }

  const maxShow = Math.min(n, 5);
  const half = Math.floor(maxShow / 2);
  let startI = Math.max(0, Math.min(n - maxShow, A.corkHandPicker.idx - half));
  const pillW = Math.min(54, Math.floor((A.LW - 28 - (maxShow - 1) * 5) / maxShow));
  const pillH = 22;
  const totalStripW = maxShow * pillW + (maxShow - 1) * 5;
  const stripX0 = Math.round((A.LW - totalStripW) * 0.5);
  const stripY = cy + ch + 18;
  const pills = [];
  for (let k = 0; k < maxShow; k++) {
    const hi = startI + k;
    const item = st.hands[hi];
    const pr = { x: stripX0 + k * (pillW + 5), y: stripY, w: pillW, h: pillH };
    const isCur = hi === A.corkHandPicker.idx;
    const isAct = item && item.id === st.activeHandId;
    A.ctx.fillStyle = isCur ? "rgba(232,188,92,0.96)" : (isAct ? "rgba(86,66,34,0.90)" : "rgba(28,24,20,0.88)");
    A.ctx.beginPath(); A.ctx.roundRect(pr.x, pr.y, pr.w, pr.h, 5); A.ctx.fill();
    A.ctx.save();
    if (isCur || isAct) { A.ctx.shadowColor = isCur ? "rgba(255,214,110,0.95)" : "rgba(255,214,110,0.6)"; A.ctx.shadowBlur = isCur ? 12 : 7; }
    A.ctx.strokeStyle = isCur ? "#fff3cc" : (isAct ? "#f0cf86" : "rgba(200,180,144,0.45)");
    A.ctx.lineWidth = isCur ? 2 : (isAct ? 1.5 : 1);
    A.ctx.stroke();
    A.ctx.restore();
    A.ctx.fillStyle = isCur ? "#1c1208" : "#f4ead4";
    const lbl = String((item && item.name) || (hi + 1)).toUpperCase().slice(0, 7);
    A.ctx.font = 'bold 7px "Silkscreen", monospace';
    A.ctx.textAlign = "center"; A.ctx.textBaseline = "middle";
    A.ctx.fillText(lbl, pr.x + pr.w * 0.5, pr.y + pr.h * 0.5 + 0.5);
    pills.push({ idx: hi, rect: pr });
  }

  const eqW = 164, eqH = 30, eqX = Math.round((A.LW - eqW) * 0.5), eqY = stripY + pillH + 16;
  const eqR = { x: eqX, y: eqY, w: eqW, h: eqH };
  A.ctx.fillStyle = isEq ? "rgba(38,94,54,0.94)" : "rgba(44,30,12,0.96)";
  A.ctx.beginPath(); A.ctx.roundRect(eqR.x, eqR.y, eqR.w, eqR.h, 6); A.ctx.fill();
  A.ctx.strokeStyle = isEq ? "#8ef0a8" : "#f0c264"; A.ctx.lineWidth = 1.6; A.ctx.stroke();
  A.ctx.fillStyle = isEq ? "#eaffef" : "#fff1cc";
  A.ctx.font = 'bold 9.5px "Silkscreen", monospace';
  A.ctx.textAlign = "center"; A.ctx.textBaseline = "middle";
  A.ctx.fillText(isEq ? "★ EQUIPPED" : "EQUIP THIS HAND", A.LW * 0.5, eqR.y + eqR.h * 0.5 + 0.5);

  const dnW = 112, dnH = 26, dnX = Math.round((A.LW - dnW) * 0.5), dnY = eqY + eqH + 12;
  const dnR = A.drawCenteredButton(dnX, dnY, dnW, dnH, "DONE", false);

  A.corkHandHits = { prev: prevR, next: nextR, equip: eqR, done: dnR, pills, card: { x: cx, y: cy, w: cw, h: ch } };
  A.ctx.restore();
}

function drawSharpCorkboard(ti, lightMix) {
  if (A.view !== "corkboard" || A.camAnim) return;
  // Corkboard Phase 1: True 3D WebGL2 close-up! Flat 2D screenshot overlay removed so the physical 3D corkboard,
  // 3D mitered wood frame, 3D pushpins, and live room lighting render directly on the chamfer wall.
  A.ensureCorkboardTexture(false);

  // Pass 23: Full-screen scalable Polaroid Hand Selector modal
  if (A.corkHandPicker) {
    drawCorkHandPicker();
  }

  // v130 WIP Pass 1: physical pull-close. The pinned paper itself lifts off the cork and comes toward
  // the camera (scales up, straightens, deeper shadow), with the board still visible behind it.
  // Clicking again / Escape / Back sets it back down onto its spot on the board.
  if (A.corkNoteZoom && corkTexCv) {
    const S0 = window.REAL_APT_SCENE;
    const L0 = S0 && S0.CORK_LAYOUT;
    const nr = A.corkNoteZoom.rect;
    if (L0 && nr) {
      const nowMs = performance.now();
      const pOpen = A.clamp((nowMs - A.corkNoteZoom.t0) / 420, 0, 1);
      let e = 1 - Math.pow(1 - pOpen, 3);
      if (A.corkNoteZoom.closing) {
        const q = A.clamp((nowMs - A.corkNoteZoom.closeT0) / 300, 0, 1);
        const eq = q * q * (3 - 2 * q);
        e = (A.corkNoteZoom.eClose != null ? A.corkNoteZoom.eClose : 1) * (1 - eq);
        if (q >= 1) { A.corkNoteZoom = null; }
      } else {
        A.corkNoteZoom.eClose = e;
      }
      if (A.corkNoteZoom) {
        A.corkNoteZoom.eNow = e;
        const src = A.corkNoteZoom.srcCv || corkTexCv;
        const kx = src.width / L0.W, ky = src.height / L0.H;
        // start pose: the item's own place on the 3D board
        const sr = corkBoardToScreenRect(nr.x, nr.y, nr.w, nr.h);
        // end pose: held up close, centered, as large as fits with margins
        const maxW = A.LW - 36, maxH = A.LH - 118;
        const fit = Math.min(maxW / nr.w, maxH / nr.h);
        const ew = nr.w * fit, eh = nr.h * fit;
        const ecx = A.LW * 0.5, ecy = (A.LH - 30) * 0.5;
        let scx, scy, sw0, sh0;
        if (sr) { scx = sr.x + sr.w * 0.5; scy = sr.y + sr.h * 0.5; sw0 = sr.w; sh0 = sr.h; }
        else { scx = ecx; scy = ecy; sw0 = ew * 0.4; sh0 = eh * 0.4; }
        const cx = scx + (ecx - scx) * e;
        const cy = scy + (ecy - scy) * e - Math.sin(Math.PI * e) * 6; // slight lift arc
        const dw = sw0 + (ew - sw0) * e;
        const dh = sh0 + (eh - sh0) * e;
        const rot = (nr.rot || 0) * (1 - e);

        A.ctx.save();
        // gentle warm dim of the board behind, keeps the cork visible so it reads as lifted off the board
        A.ctx.fillStyle = "rgba(14,9,5," + (0.46 * e).toFixed(3) + ")";
        A.ctx.fillRect(0, 0, A.LW, A.LH);

        A.ctx.translate(cx, cy);
        A.ctx.rotate(rot);
        // deeper contact shadow as the paper rises toward the camera
        A.ctx.save();
        A.ctx.shadowColor = "rgba(0,0,0," + (0.35 + 0.40 * e).toFixed(3) + ")";
        A.ctx.shadowBlur = 6 + 30 * e;
        A.ctx.shadowOffsetX = 2 + 8 * e;
        A.ctx.shadowOffsetY = 3 + 18 * e;
        A.ctx.fillStyle = "#f3ead6";
        A.ctx.beginPath(); A.ctx.roundRect(-dw * 0.5, -dh * 0.5, dw, dh, 3 + 3 * e); A.ctx.fill();
        A.ctx.restore();

        // v131 cp47: live crisp vector redraw at native DPR (zero blurry bitmap upscale)
        A.ctx.save();
        if (S0 && typeof S0.drawCorkNote === "function") {
          const liveSt = A.getCorkboardLiveState();
          A.ctx.scale(dw / nr.w, dh / nr.h);
          S0.drawCorkNote(A.ctx, A.corkNoteZoom.id, nr.w, nr.h, liveSt, { lifted: true });
        } else {
          A.ctx.imageSmoothingEnabled = true; A.ctx.imageSmoothingQuality = "high";
          A.ctx.drawImage(src, nr.x * kx, nr.y * ky, nr.w * kx, nr.h * ky, -dw * 0.5, -dh * 0.5, dw, dh);
        }
        A.ctx.restore();
        // subtle paper edge highlight so the lifted sheet reads as thick card stock
        A.ctx.strokeStyle = "rgba(255,250,236," + (0.25 + 0.35 * e).toFixed(3) + ")";
        A.ctx.lineWidth = 1.2;
        A.ctx.beginPath(); A.ctx.roundRect(-dw * 0.5 + 0.6, -dh * 0.5 + 0.6, dw - 1.2, dh - 1.2, 3); A.ctx.stroke();
        A.ctx.restore();

        if (e > 0.9 && !A.corkNoteZoom.closing) {
          const a = A.clamp((e - 0.9) / 0.1, 0, 1);
          A.ctx.save();
          A.ctx.globalAlpha = a;
          const bw = 184, bh = 24, bx = A.LW * 0.5 - bw * 0.5, by = A.LH - 40;
          A.ctx.fillStyle = "rgba(22,16,12,0.92)";
          A.ctx.beginPath(); A.ctx.roundRect(bx, by, bw, bh, 5); A.ctx.fill();
          A.ctx.strokeStyle = "rgba(232,196,128,0.85)"; A.ctx.lineWidth = 1.2;
          A.ctx.stroke();
          A.ctx.fillStyle = "#f7ead0";
          A.ctx.font = 'bold 8.5px "Silkscreen", monospace';
          A.ctx.textAlign = "center"; A.ctx.textBaseline = "middle";
          A.ctx.fillText("TAP ANYWHERE TO PUT BACK", A.LW * 0.5, by + bh * 0.5 + 0.5);
          A.ctx.restore();
        }
      }
    }
  }

  // v131 cp47: Locked Perk Card modal (lifts from tapped perk badge, crisp native-DPI vector redraw)
  if (A.corkPerkCard) {
    const S0 = window.REAL_APT_SCENE;
    const nowMs = performance.now();
    const pOpen = A.clamp((nowMs - A.corkPerkCard.t0) / 360, 0, 1);
    let e = 1 - Math.pow(1 - pOpen, 3);
    if (A.corkPerkCard.closing) {
      const q = A.clamp((nowMs - A.corkPerkCard.closeT0) / 260, 0, 1);
      const eq = q * q * (3 - 2 * q);
      e = (A.corkPerkCard.eClose != null ? A.corkPerkCard.eClose : 1) * (1 - eq);
      if (q >= 1) { A.corkPerkCard = null; }
    } else {
      A.corkPerkCard.eClose = e;
    }
    if (A.corkPerkCard) {
      A.corkPerkCard.eNow = e;
      const cw0 = 360, ch0 = 250;
      const maxW = A.LW - 32, maxH = A.LH - 124;
      const fit = Math.min(maxW / cw0, maxH / ch0);
      const ew = cw0 * fit, eh = ch0 * fit;
      const ecx = A.LW * 0.5, ecy = (A.LH - 30) * 0.5;
      const sr = A.corkPerkCard.rect ? corkBoardToScreenRect(A.corkPerkCard.rect.x, A.corkPerkCard.rect.y, A.corkPerkCard.rect.w, A.corkPerkCard.rect.h) : null;
      const scx = sr ? (sr.x + sr.w * 0.5) : ecx;
      const scy = sr ? (sr.y + sr.h * 0.5) : ecy;
      const sw0 = sr ? sr.w : ew * 0.35;
      const sh0 = sr ? sr.h : eh * 0.35;
      const cx = scx + (ecx - scx) * e;
      const cy = scy + (ecy - scy) * e - Math.sin(Math.PI * e) * 6;
      const dw = sw0 + (ew - sw0) * e;
      const dh = sh0 + (eh - sh0) * e;

      A.ctx.save();
      A.ctx.fillStyle = "rgba(14,9,5," + (0.50 * e).toFixed(3) + ")";
      A.ctx.fillRect(0, 0, A.LW, A.LH);
      A.ctx.translate(cx, cy);

      A.ctx.save();
      A.ctx.shadowColor = "rgba(0,0,0," + (0.35 + 0.42 * e).toFixed(3) + ")";
      A.ctx.shadowBlur = 8 + 28 * e;
      A.ctx.shadowOffsetX = 2 + 6 * e;
      A.ctx.shadowOffsetY = 4 + 16 * e;
      A.ctx.fillStyle = "#f3ead6";
      A.ctx.beginPath(); A.ctx.roundRect(-dw * 0.5, -dh * 0.5, dw, dh, 4 + 2 * e); A.ctx.fill();
      A.ctx.restore();

      A.ctx.save();
      A.ctx.scale(dw / cw0, dh / ch0);
      if (S0 && typeof S0.drawCorkPerkCard === "function") {
        S0.drawCorkPerkCard(A.ctx, cw0, ch0, A.corkPerkCard.idx);
      }
      A.ctx.restore();

      A.ctx.strokeStyle = "rgba(255,250,236," + (0.28 + 0.35 * e).toFixed(3) + ")";
      A.ctx.lineWidth = 1.2;
      A.ctx.beginPath(); A.ctx.roundRect(-dw * 0.5 + 0.6, -dh * 0.5 + 0.6, dw - 1.2, dh - 1.2, 4); A.ctx.stroke();
      A.ctx.restore();

      if (e > 0.9 && !A.corkPerkCard.closing) {
        const a = A.clamp((e - 0.9) / 0.1, 0, 1);
        A.ctx.save();
        A.ctx.globalAlpha = a;
        const bw = 184, bh = 24, bx = A.LW * 0.5 - bw * 0.5, by = A.LH - 40;
        A.ctx.fillStyle = "rgba(22,16,12,0.92)";
        A.ctx.beginPath(); A.ctx.roundRect(bx, by, bw, bh, 5); A.ctx.fill();
        A.ctx.strokeStyle = "rgba(232,196,128,0.85)"; A.ctx.lineWidth = 1.2;
        A.ctx.stroke();
        A.ctx.fillStyle = "#f7ead0";
        A.ctx.font = 'bold 8.5px "Silkscreen", monospace';
        A.ctx.textAlign = "center"; A.ctx.textBaseline = "middle";
        A.ctx.fillText("TAP ANYWHERE TO CLOSE", A.LW * 0.5, by + bh * 0.5 + 0.5);
        A.ctx.restore();
      }
    }
  }

  // Draw crisp centered feedback toast (Hand changed / Perk locked)
  if (A.corkToast) {
    const dtMs = performance.now() - A.corkToast.t0;
    if (dtMs > 3400) {
      A.corkToast = null;
    } else {
      const alpha = dtMs > 3000 ? A.clamp(1 - (dtMs - 3000) / 400, 0, 1) : 1;
      A.ctx.save();
      A.ctx.globalAlpha = alpha;
      const maxTw = A.LW - 24;
      let fsz = 8.5;
      A.ctx.font = 'bold ' + fsz + 'px "Silkscreen", monospace';
      let tw = A.ctx.measureText(A.corkToast.txt).width;
      if (tw > maxTw - 20) {
        fsz = Math.max(5.8, fsz * ((maxTw - 20) / tw));
        A.ctx.font = 'bold ' + fsz.toFixed(2) + 'px "Silkscreen", monospace';
        tw = A.ctx.measureText(A.corkToast.txt).width;
      }
      const pw = Math.min(maxTw, Math.ceil(tw + 22));
      const ph = 26;
      const px = Math.round((A.LW - pw) * 0.5), py = 18;
      A.ctx.fillStyle = "rgba(26,18,12,0.94)";
      A.ctx.beginPath(); A.ctx.roundRect(px, py, pw, ph, 6); A.ctx.fill();
      A.ctx.strokeStyle = "#e8c272"; A.ctx.lineWidth = 1.4;
      A.ctx.stroke();
      A.ctx.fillStyle = "#fff4dc";
      A.ctx.textAlign = "center"; A.ctx.textBaseline = "middle";
      A.ctx.fillText(A.corkToast.txt, A.LW * 0.5, py + ph * 0.5 + 0.5);
      A.ctx.restore();
    }
  }
}

A.paneDrops = Array.from({ length: 54 }, (_, i) => ({
  u: A.hash2(i, 2.1), v: A.hash2(i, 4.4),
  r: 0.42 + Math.pow(A.hash2(i, 6.3), 1.6) * 0.88,
  sp: 0.008 + A.hash2(i, 8.8) * 0.036,
  ph: A.hash2(i, 9.9),
  riv: i < 16
}));
})();
