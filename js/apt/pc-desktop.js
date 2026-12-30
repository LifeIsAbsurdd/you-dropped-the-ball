// CRT overlay, OS glass quad projection, live PC desktop on monitor
(function () {
  "use strict";
  const A = (window._YDTB_APT = window._YDTB_APT || {});

  A.pcUiAlpha = pcUiAlpha;
  A.drawPcOsOnGlass = drawPcOsOnGlass;
  A.drawPcDesktop = drawPcDesktop;

A.pcDesktopOn = false;

A.osHits = null;

A.osGlassQuad = null;

const OS_IMG_SRC = "./assets/img_262_OS_IMG_SRC.webp";

const OS_IMG = new Image();

OS_IMG.src = OS_IMG_SRC;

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
  if (A.camAnim) {
    const u = A.clamp(A.camAnim.t / A.camAnim.T, 0, 1);
    if (nearCam(A.camAnim.to, A.PC_CAM)) return A.clamp((u - 0.8) / 0.2, 0, 1);      // zooming IN: fade in over last 20%
    if (nearCam(A.camAnim.from, A.PC_CAM)) return A.clamp(1 - u / 0.30, 0, 1);       // zooming OUT: fade out over first 30%
    return 0;
  }
  return (A.pcDesktopOn && A.view === "pcZoom") ? 1 : 0;
}

function osMap(quad, sx, sy) {
  const u = (sx - A.OS_SRC.x0) / (A.OS_SRC.x1 - A.OS_SRC.x0), v = (sy - A.OS_SRC.y0) / (A.OS_SRC.y1 - A.OS_SRC.y0);
  const tx = A.lerp(quad.tl[0], quad.tr[0], u), ty = A.lerp(quad.tl[1], quad.tr[1], u);
  const bx = A.lerp(quad.bl[0], quad.br[0], u), by = A.lerp(quad.bl[1], quad.br[1], u);
  return [A.lerp(tx, bx, v), A.lerp(ty, by, v)];
}

function osGlassQuadScreen() {
  const P = {};
  for (const k of ["tl", "tr", "br", "bl"]) {
    const c = A.camSpace(A.OS_GLASS[k]);
    if (c[2] < A.NEAR) return null;
    const p = A.projC(c);
    P[k] = [p.x, p.y];
  }
  return P;
}

function osTri(img, s0, s1, s2, d0, d1, d2) {
  // OS_IMG is pre-cropped to OS_SRC, so shift source px into cropped-image px
  const x0 = s0[0] - A.OS_SRC.x0, y0 = s0[1] - A.OS_SRC.y0, x1 = s1[0] - A.OS_SRC.x0, y1 = s1[1] - A.OS_SRC.y0, x2 = s2[0] - A.OS_SRC.x0, y2 = s2[1] - A.OS_SRC.y0;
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
  A.ctx.save();
  A.ctx.beginPath(); A.ctx.moveTo(e0[0], e0[1]); A.ctx.lineTo(e1[0], e1[1]); A.ctx.lineTo(e2[0], e2[1]); A.ctx.closePath(); A.ctx.clip();
  A.ctx.transform(a, b, c, d, e, f);
  A.ctx.drawImage(img, 0, 0);
  A.ctx.restore();
}

function drawPcOsOnGlass(alpha) {
  A.osHits = null; A.osGlassQuad = null;
  if (!monitorPowerOn || monAnim) return; /* monitor off or mid power animation -> glass overlay draws it */
  if (alpha <= 0.002) return;
  A.updateProj();
  const q = osGlassQuadScreen();
  if (!q) return;
  A.osGlassQuad = q;
  const img = osImg();
  A.ctx.save();
  A.ctx.globalAlpha = alpha;
  A.ctx.beginPath();
  A.ctx.moveTo(q.tl[0], q.tl[1]); A.ctx.lineTo(q.tr[0], q.tr[1]); A.ctx.lineTo(q.br[0], q.br[1]); A.ctx.lineTo(q.bl[0], q.bl[1]); A.ctx.closePath();
  const top = Math.min(q.tl[1], q.tr[1]), bot = Math.max(q.bl[1], q.br[1]);
  const gx0 = Math.min(q.tl[0], q.bl[0]), gx1 = Math.max(q.tr[0], q.br[0]);
  const gw = Math.max(1, gx1 - gx0), gh = Math.max(1, bot - top);
  const isRect = Math.abs(q.tl[0] - q.bl[0]) < 2.2 && Math.abs(q.tr[0] - q.br[0]) < 2.2 && Math.abs(q.tl[1] - q.tr[1]) < 2.2 && Math.abs(q.bl[1] - q.br[1]) < 2.2;
  if (img) {
    A.ctx.save();
    A.ctx.imageSmoothingEnabled = true; A.ctx.imageSmoothingQuality = "medium";
    if (isRect) {
      A.ctx.drawImage(img, gx0, top, gw, gh);
    } else {
      const S0 = [A.OS_SRC.x0, A.OS_SRC.y0], S1 = [A.OS_SRC.x1, A.OS_SRC.y0], S2 = [A.OS_SRC.x1, A.OS_SRC.y1], S3 = [A.OS_SRC.x0, A.OS_SRC.y1];
      A.ctx.clip();
      osTri(img, S0, S1, S2, q.tl, q.tr, q.br);
      osTri(img, S0, S2, S3, q.tl, q.br, q.bl);
    }
    A.ctx.restore();
  } else {
    A.ctx.fillStyle = "rgb(16,20,44)"; A.ctx.fill();
  }
  // Pre-baked CRT overlay (scanlines + phosphor vignette + faint glass sheen) composited in 1 drawImage
  A.ctx.save();
  if (!isRect) A.ctx.clip();
  A.ctx.drawImage(getCrtOverlay(gw, gh), gx0, top, gw, gh);
  A.ctx.restore();
  A.ctx.restore();

  // Projected hit rects for the 6 tiles + X
  A.osHits = {};
  for (const key of Object.keys(A.OS_BOX)) {
    const [x0, y0, x1, y1, lab] = A.OS_BOX[key];
    const pts = [osMap(q, x0, y0), osMap(q, x1, y0), osMap(q, x1, y1), osMap(q, x0, y1)];
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const rx = Math.min(...xs), ry = Math.min(...ys);
    A.osHits[key] = { x: rx, y: ry, w: Math.max(...xs) - rx, h: Math.max(...ys) - ry, lab };
    if (key === "pcClose") {
      // Pass 5: the pulled-back PC_CAM shrinks the X; pad its tap target (invisible) so it stays easy to tap on phones
      const c = A.osHits[key], padX = Math.max(0, (22 - c.w) / 2), padY = Math.max(0, (22 - c.h) / 2);
      A.osHits[key] = { x: c.x - padX, y: c.y - padY, w: c.w + 2 * padX, h: c.h + 2 * padY, lab };
    }
  }
}

function osHighlight(r, isPressed, rad) {
  A.ctx.save();
  const rr2 = Math.min(rad, r.w / 2, r.h / 2);
  A.ctx.beginPath();
  if (A.ctx.roundRect) A.ctx.roundRect(r.x, r.y, r.w, r.h, rr2); else A.ctx.rect(r.x, r.y, r.w, r.h);
  A.ctx.fillStyle = isPressed ? "rgba(255,255,255,0.20)" : "rgba(255,244,200,0.10)"; A.ctx.fill();
  A.ctx.strokeStyle = isPressed ? "rgba(255,255,255,0.75)" : "rgba(255,240,190,0.55)"; A.ctx.lineWidth = isPressed ? 1.6 : 1.2; A.ctx.stroke();
  A.ctx.restore();
}

function drawPcDesktop(g, frameTick, isNightFlag, litFlag, doorOpenFlag, powerOnFlag, wObj) {
  A.pcDesktopOn = true;
  if (!A.camAnim && A.view !== "pcZoom") { A.cam = { ...A.PC_CAM }; A.view = "pcZoom"; }
  const ok = A.draw(g, frameTick, isNightFlag, litFlag, doorOpenFlag, powerOnFlag);
  if (!wObj) return ok;
  wObj.monitor = { x: 0, y: 0, w: A.LW, h: A.LH };
  wObj.pcPay = null; wObj.pcBills = null; wObj.pcData = null;
  wObj.dskUp = null; wObj.dskDown = null; wObj.dskTrack = null; wObj.dskThumb = null; wObj.dskView = null;
  wObj.back = null;
  const live = A.osHits && A.pcUiAlpha() > 0.6 && !A.camAnim;
  for (const key of ["pcBank", "pcTrader", "pcSets", "pcStores", "pcNet", "pcOther", "pcClose"]) {
    wObj[key] = live ? { ...A.osHits[key] } : null;
  }
  if (live) {
    wObj.pcGlass = A.osGlassQuad ? { x: Math.min(A.osGlassQuad.tl[0], A.osGlassQuad.bl[0]), y: Math.min(A.osGlassQuad.tl[1], A.osGlassQuad.tr[1]), w: Math.abs(A.osGlassQuad.tr[0] - A.osGlassQuad.tl[0]), h: Math.abs(A.osGlassQuad.bl[1] - A.osGlassQuad.tl[1]) } : null;
    let pressedFn = null, nlFn = null;
    try { const C = window._YDTB_CORE; if (C) pressedFn = (key) => !!(C.Zr && C.Zr.key === key && performance.now() - C.Zr.t < 220); } catch (_) {}
    try { const C = window._YDTB_CORE; if (C) nlFn = C.nl; } catch (_) {}
    A.ctx.save();
    for (const key of ["pcBank", "pcTrader", "pcSets", "pcStores", "pcNet", "pcOther", "pcClose"]) {
      const r = A.osHits[key];
      const pr_ = pressedFn ? !!pressedFn(key) : false;
      if (pr_) osHighlight(r, true, key === "pcClose" ? 2 : 5);
    }
    A.ctx.restore();
    wObj.d6 = { bank: wObj.pcBank, trader: wObj.pcTrader, sets: wObj.pcSets, stores: wObj.pcStores, net: wObj.pcNet, other: wObj.pcOther, close: wObj.pcClose };
  }
  return ok;
}
/* Monitor power button (cp30, rebuilt after cp30 frame review).
   The monitor's own small square LED on the chin (right side, beside the grey power button) is the power button.
   Its material glows RED while the monitor is off and GREEN while it is on, switching on the frame of the press.
   Turn ON / OFF are classic CRT animations drawn only on the monitor glass (3D screen shader + the OS picture
   projected on that glass). No full-screen 2D transition is used, so nothing in the room fades, tints or vignettes.
   The green light the monitor casts into the room follows the glow: it fades in on turn-on and out on turn-off,
   and is absent while the monitor is off. While off, the black glass shows green Matrix-style "STEP AWAY" text
   only after the camera has finished zooming into the PC. Outside that view the glass is plain black.
   Tapping the text in the zoomed PC view steps back from the PC (same path as the desktop X).
   State lives in "glassdrop.live121.monitorPower" ("1" on / "0" off) and "glassdrop.live121.monitorPowerHintDone".
   Fresh save -> monitor starts OFF with the first-time pop-up. Saves from before cp30 -> ON.
   Pressing the button plays the same existing PC startup click for both on and off, with no mouse click. */
const MON_PWR_KEY = "glassdrop.live121.monitorPower";
const MON_PWR_POP_KEY = "glassdrop.live121.monitorPowerHintDone";
let monPwrHadSave = false;
try {
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.indexOf("glassdrop.live121.") === 0 && k !== MON_PWR_KEY && k !== MON_PWR_POP_KEY) { monPwrHadSave = true; break; }
  }
} catch (_) {}
let monitorPowerOn = monPwrHadSave;
try {
  const v = localStorage.getItem(MON_PWR_KEY);
  if (v === "1") monitorPowerOn = true;
  else if (v === "0") monitorPowerOn = false;
  else localStorage.setItem(MON_PWR_KEY, monitorPowerOn ? "1" : "0");
} catch (_) {}
let monPwrPopDone = monPwrHadSave;
try { if (localStorage.getItem(MON_PWR_POP_KEY) === "1") monPwrPopDone = true; } catch (_) {}
let monPwrPopT0 = 0;
let monPwrHit = null; // logical rect of the power button, refreshed every frame
let monStepHit = null; // logical rect of the "STEP AWAY" text while the monitor is off
let monElecOn = true;  // apartment electricity as last passed to draw()

function monPwrSave() {
  try { localStorage.setItem(MON_PWR_KEY, monitorPowerOn ? "1" : "0"); } catch (_) {}
}
function monPwrPopMarkDone() {
  if (monPwrPopDone) return;
  monPwrPopDone = true;
  try { localStorage.setItem(MON_PWR_POP_KEY, "1"); } catch (_) {}
}

// ---- CRT power animation ----
const MON_ON_MS = 720;   // line -> open -> bloom/flicker -> settle
const MON_OFF_MS = 420;  // collapse to line -> shrink to dot -> dot fades
let monAnim = null;      // { dir: "on"|"off", t0 }
const monEase = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const monLerp = (a, b, u) => a + (b - a) * u;
// Returns picture state for the current moment:
//  pic: desktop/terminal picture visible, v/h: vertical/horizontal opening, line: bright line strength,
//  flash: bloom, glow: room green-light level (0..1), step: STEP AWAY text alpha
function monFxNow() {
  const settled = monitorPowerOn
    ? { pic: 1, v: 1, h: 1, line: 0, flash: 0, glow: 1, step: 0 }
    : { pic: 0, v: 0, h: 0, line: 0, flash: 0, glow: 0, step: 1 };
  if (!monAnim) return settled;
  const t = performance.now() - monAnim.t0;
  const dur = monAnim.dir === "on" ? MON_ON_MS : MON_OFF_MS;
  if (t >= dur) { monAnim = null; return settled; }
  if (monAnim.dir === "on") {
    let v = 0.035, pic = 0, line = 1, flash = 0, glow = 0;
    if (t < 70) { line = monEase(t / 70); }
    else if (t < 400) { const u = monEase((t - 70) / 330); v = monLerp(0.035, 1, u); pic = monEase((t - 110) / 250); line = 1 - monEase((t - 120) / 200); }
    else if (t < 600) {
      v = 1; pic = 1; line = 0;
      const u = (t - 400) / 200;
      const flick = (t < 430 || (t >= 470 && t < 490) || (t >= 520 && t < 535)) ? 1 : 0.25;
      flash = flick * (1 - u * 0.6);
    } else { v = 1; pic = 1; flash = 0.15 * (1 - (t - 600) / 120); }
    glow = t < 70 ? 0 : monEase((t - 70) / 530);
    return { pic, v, h: 1, line, flash: Math.max(0, flash), glow, step: 0 };
  }
  // off
  let v = 1, h = 1, pic = 1, line = 0, glow = 1;
  if (t < 190) { const u = monEase(t / 190); v = monLerp(1, 0.035, u); line = monEase(t / 120); glow = 1 - 0.55 * u; }
  else if (t < 330) { const u = monEase((t - 190) / 140); v = 0.035; h = monLerp(1, 0.03, u); pic = 1 - monEase((t - 190) / 80); line = 1; glow = 0.45 * (1 - u); }
  else { const u = (t - 330) / 90; v = 0.035; h = 0.03; pic = 0; line = 1 - u; glow = 0; }
  return { pic, v, h, line: Math.max(0, line), flash: 0, glow, step: 0 };
}
A.monPwrAnimating = () => { monFxNow(); return !!monAnim; };
A.monPwrGlow = () => (monElecOn ? monFxNow().glow : 0);

// Effective screen power: the monitor switch AND the apartment electricity (_C.so passed in as powerOnFlag)
function monPwrEffective(powerOnFlag) {
  monElecOn = powerOnFlag !== false;
  return powerOnFlag !== false && monitorPowerOn;
}
A.monPwrEffective = monPwrEffective;
A.monPwrIsOn = () => monitorPowerOn;

function monPwrButtonRect() {
  A.updateProj();
  const xF = -A.XW + 0.521;            // front face of the chin, facing +X into the room
  const yB = A.DESK.h + 0.118;
  const pts = [];
  // the existing small square LED: y by1+0.047..0.058, z 2.935..2.948 (plus a finger-friendly margin)
  for (const y of [yB + 0.047, yB + 0.058]) for (const z of [2.935, 2.948]) {
    const c = A.camSpace([xF, y, z]);
    if (c[2] < A.NEAR) return null;
    pts.push(A.projC(c));
  }
  const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
  let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const padX = Math.max(4, (22 - (x1 - x0)) / 2), padY = Math.max(4, (22 - (y1 - y0)) / 2);
  return { x: x0 - padX, y: y0 - padY, w: (x1 - x0) + 2 * padX, h: (y1 - y0) + 2 * padY, sq: { x0, x1, y0, y1 } };
}

// Refresh the power-button hit rect (the LED itself is shaded in 3D; nothing is painted over it).
function monPwrDrawLed(powerOnFlag) {
  monPwrHit = null;
  if (!(A.view === "room" || A.view === "pcZoom")) return;
  const rect = monPwrButtonRect();
  if (!rect) return;
  if (rect.x + rect.w < 0 || rect.x > A.LW || rect.y + rect.h < 0 || rect.y > A.LH) return;
  monPwrHit = rect;
}

// Glass overlay: black backing while off / animating, the collapsing or opening picture, the bright CRT line,
// the bloom flash, and the green "STEP AWAY" text while the monitor is off.
function monGlassPath(g, q) {
  g.beginPath();
  g.moveTo(q.tl[0], q.tl[1]); g.lineTo(q.tr[0], q.tr[1]); g.lineTo(q.br[0], q.br[1]); g.lineTo(q.bl[0], q.bl[1]); g.closePath();
}
function monDrawPicture(g, q, fx) {
  const img = osImg();
  const cx = (q.tl[0] + q.tr[0] + q.br[0] + q.bl[0]) / 4, cy = (q.tl[1] + q.tr[1] + q.br[1] + q.bl[1]) / 4;
  const gx0 = Math.min(q.tl[0], q.bl[0]), gx1 = Math.max(q.tr[0], q.br[0]);
  const top = Math.min(q.tl[1], q.tr[1]), bot = Math.max(q.bl[1], q.br[1]);
  const gw = Math.max(1, gx1 - gx0), gh = Math.max(1, bot - top);
  g.save();
  g.globalAlpha = Math.max(0, Math.min(1, fx.pic));
  g.translate(cx, cy); g.scale(Math.max(0.001, fx.h), Math.max(0.001, fx.v)); g.translate(-cx, -cy);
  monGlassPath(g, q); g.clip();
  if (img) {
    g.imageSmoothingEnabled = true;
    g.drawImage(img, gx0, top, gw, gh);
    g.drawImage(getCrtOverlay(gw, gh), gx0, top, gw, gh);
  } else { g.fillStyle = "rgb(16,20,44)"; g.fillRect(gx0, top, gw, gh); }
  g.restore();
}
function monDrawLine(g, q, fx) {
  if (fx.line <= 0.002) return;
  const cx = (q.tl[0] + q.tr[0] + q.br[0] + q.bl[0]) / 4, cy = (q.tl[1] + q.tr[1] + q.br[1] + q.bl[1]) / 4;
  const gw = Math.hypot(q.tr[0] - q.tl[0], q.tr[1] - q.tl[1]), gh = Math.hypot(q.bl[0] - q.tl[0], q.bl[1] - q.tl[1]);
  const ang = Math.atan2(q.tr[1] - q.tl[1], q.tr[0] - q.tl[0]);
  const len = Math.max(1.5, gw * fx.h), th = Math.max(1.2, gh * 0.018);
  g.save();
  monGlassPath(g, q); g.clip();
  g.translate(cx, cy); g.rotate(ang);
  g.globalAlpha = Math.min(1, fx.line);
  const halo = g.createLinearGradient(0, -th * 3, 0, th * 3);
  halo.addColorStop(0, "rgba(150,255,180,0)"); halo.addColorStop(0.5, "rgba(170,255,195,0.55)"); halo.addColorStop(1, "rgba(150,255,180,0)");
  g.fillStyle = halo; g.fillRect(-len / 2, -th * 3, len, th * 6);
  g.fillStyle = "rgb(235,255,240)"; g.fillRect(-len / 2, -th / 2, len, th);
  g.restore();
}
function monStepAwayVisible() {
  return A.view === "pcZoom" && !A.camAnim;
}
function monDrawStepAway(g, q, alpha) {
  monStepHit = null;
  if (!monStepAwayVisible()) return;
  if (alpha <= 0.002) return;
  const cx = (q.tl[0] + q.tr[0] + q.br[0] + q.bl[0]) / 4, cy = (q.tl[1] + q.tr[1] + q.br[1] + q.bl[1]) / 4;
  const gw = Math.hypot(q.tr[0] - q.tl[0], q.tr[1] - q.tl[1]);
  const ang = Math.atan2(q.tr[1] - q.tl[1], q.tr[0] - q.tl[0]);
  g.save();
  monGlassPath(g, q); g.clip();
  g.translate(cx, cy); g.rotate(ang);
  g.globalAlpha = alpha;
  let size = Math.max(6, gw * 0.085);
  g.font = size.toFixed(1) + 'px "Silkscreen", monospace';
  const txt = "STEP AWAY";
  const tw = g.measureText(txt).width;
  if (tw > gw * 0.8) { size *= (gw * 0.8) / tw; g.font = size.toFixed(1) + 'px "Silkscreen", monospace'; }
  g.textAlign = "center"; g.textBaseline = "middle";
  // soft green phosphor halo kept inside the glass, bright core
  g.shadowColor = "rgba(40,255,110,0.85)"; g.shadowBlur = size * 0.55;
  g.fillStyle = "rgb(60,255,120)";
  g.fillText(txt, 0, 0);
  g.shadowBlur = 0;
  g.fillStyle = "rgb(170,255,190)";
  g.fillText(txt, 0, 0);
  // faint scanlines over the text for the Matrix-console look
  g.fillStyle = "rgba(0,0,0,0.28)";
  for (let y = -size; y < size; y += 3) g.fillRect(-gw / 2, y, gw, 1);
  g.restore();
  const w = Math.max(g.measureText(txt).width, gw * 0.5) + 16, h = size * 2.2;
  monStepHit = { x: cx - w / 2, y: cy - h / 2, w, h };
}
function monPwrDrawDarkGlass() {
  monStepHit = null;
  if (!(A.view === "room" || A.view === "pcZoom")) return;
  const fx = monFxNow();
  const settledOn = monitorPowerOn && !monAnim;
  if (settledOn) return;
  A.updateProj();
  const q = osGlassQuadScreen();
  if (!q) return;
  const g = A.ctx;
  const zoomed = A.pcUiAlpha() > 0.002;
  g.save();
  monGlassPath(g, q);
  g.fillStyle = "rgb(2,4,3)";
  g.fill();
  g.restore();
  if (monAnim && zoomed && fx.pic > 0.002) monDrawPicture(g, q, fx);
  if (monAnim) monDrawLine(g, q, fx);
  if (monAnim && fx.flash > 0.002) {
    g.save(); monGlassPath(g, q); g.fillStyle = "rgba(225,255,235," + Math.min(0.85, fx.flash * 0.8).toFixed(3) + ")"; g.fill(); g.restore();
  }
  if (!monAnim && !monitorPowerOn && monStepAwayVisible()) monDrawStepAway(g, q, fx.step);
}
A.monPwrDrawDarkGlass = monPwrDrawDarkGlass;

function monPwrWrap(g, text, maxW) {
  const words = text.split(" "), lines = [];
  let cur = "";
  for (const w of words) {
    const t = cur ? cur + " " + w : w;
    if (cur && g.measureText(t).width > maxW) { lines.push(cur); cur = w; } else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
}

function monPwrDrawPopup() {
  if (monPwrPopDone || monitorPowerOn) return;
  if (A.view !== "room" || A.camAnim) return;
  const now = performance.now();
  if (!monPwrPopT0) monPwrPopT0 = now;
  const age = now - monPwrPopT0;
  const a = Math.min(1, age / 350);
  const g = A.ctx;
  g.save();
  g.font = '8px "Silkscreen", monospace';
  const pw = Math.min(A.LW - 28, 236);
  const lines = monPwrWrap(g, "ZOOM IN ON THE COMPUTER AND PRESS ITS POWER BUTTON TO TURN IT ON", pw - 20);
  const lh = 12;
  const ph = 14 + lines.length * lh + 14;
  const px = (A.LW - pw) / 2, py = A.LH - 118 - ph;
  g.globalAlpha = a;
  g.fillStyle = "rgba(0,0,0,0.45)";
  g.fillRect(px + 3, py + 4, pw, ph);
  g.fillStyle = "rgba(8,10,18,0.95)";
  g.fillRect(px, py, pw, ph);
  g.strokeStyle = "rgba(236,229,212,0.85)";
  g.lineWidth = 1.5;
  g.strokeRect(px + 0.75, py + 0.75, pw - 1.5, ph - 1.5);
  g.fillStyle = "#f2ead8";
  g.textAlign = "center"; g.textBaseline = "middle";
  lines.forEach((ln, i) => g.fillText(ln, A.LW / 2, py + 14 + i * lh + lh / 2 - 3));
  g.font = '6.5px "Silkscreen", monospace';
  g.fillStyle = "rgba(242,234,216,0.7)";
  g.fillText("TAP TO CLOSE", A.LW / 2, py + ph - 9);
  g.restore();
  A.monPwrPopRect = { x: px, y: py, w: pw, h: ph };
}

// Called by the core tap router. Returns true when the tap was consumed.
function monPwrTap(p, screen) {
  if (!p) return false;
  if (!monPwrPopDone && !monitorPowerOn && A.view === "room" && !A.camAnim && screen === "main") {
    monPwrPopMarkDone();
    return true;
  }
  return false;
}
A.monPwrTap = monPwrTap;
A.monPwrDrawLed = monPwrDrawLed;
A.monPwrDrawPopup = monPwrDrawPopup;
A.monPwrState = () => ({ on: monitorPowerOn, hit: monPwrHit ? { ...monPwrHit } : null, step: monStepHit ? { ...monStepHit } : null, anim: monAnim ? monAnim.dir : null, popDone: monPwrPopDone, hadSave: monPwrHadSave });
A.monPwrFx = () => { const f = monFxNow(); return { v: f.v, h: f.h, line: f.line, flash: f.flash, led: (monitorPowerOn && monElecOn) ? 1 : 0 }; };

// Power change: start the CRT animation on the glass, play the existing startup audio (u6: click, static, beep,
// fan hum) on turn-on; on turn-off, stop the hum and play only the same startup click.
function monPwrPowerChanged(on) {
  monAnim = { dir: on ? "on" : "off", t0: performance.now() };
  const C = window._YDTB_CORE;
  if (!C) return;
  try {
    if (on) { if (typeof C.u6 === "function") { C.ensureAudioContext && C.ensureAudioContext(); C.u6(); } }
    else {
      if (typeof C.stopAmbientLoop === "function") C.stopAmbientLoop();
      if (typeof C.playPcPowerClick === "function") { C.ensureAudioContext && C.ensureAudioContext(); C.playPcPowerClick(); }
    }
  } catch (_) {}
}
function monStepAway() {
  const C = window._YDTB_CORE;
  try { if (C && typeof C.transitionToScreen === "function") C.transitionToScreen("main"); else if (A.returnFromPc) A.returnFromPc(); } catch (_) {}
}

(function installMonPwrPointer() {
  let down = null;
  const inRect = (r, p) => !!r && p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
  const click = () => {
    const C = window._YDTB_CORE;
    try { if (C && C.ensureAudioContext) C.ensureAudioContext(); if (C && C.playSampledSfx) C.playSampledSfx("mouse", 0.9); } catch (_) {}
  };
  window.addEventListener("pointerdown", (ev) => { down = { id: ev.pointerId, x: ev.clientX, y: ev.clientY }; }, { capture: true, passive: true });
  window.addEventListener("pointerup", (ev) => {
    const d = down; down = null;
    if (!A.isApartmentActive || !A.isApartmentActive()) return;
    if (d && d.id === ev.pointerId && Math.hypot(ev.clientX - d.x, ev.clientY - d.y) >= 16) return; // a drag, not a tap
    const C = window._YDTB_CORE;
    const screen = C ? C.currentScreen : "main";
    if (C && C.K) return; // a modal dialog is open
    if (A.camAnim) return;
    const p = logicalFromClientSafe(ev.clientX, ev.clientY);
    // First-launch pop-up in the room: any tap closes it (the tap still does its normal job, e.g. zooming into the PC)
    if (!monPwrPopDone && !monitorPowerOn && A.view === "room" && screen === "main") monPwrPopMarkDone();
    // The power button is only interactive in the zoomed PC view
    if (A.view !== "pcZoom" || !(screen === "pc" || screen === "main")) return;
    if (inRect(monPwrHit, p)) {
      if (monAnim) { ev.stopImmediatePropagation(); ev.stopPropagation(); if (ev.cancelable) ev.preventDefault(); return; }
      monitorPowerOn = !monitorPowerOn;
      monPwrSave();
      if (monitorPowerOn) monPwrPopMarkDone();
      monPwrPowerChanged(monitorPowerOn);
      ev.stopImmediatePropagation(); ev.stopPropagation(); if (ev.cancelable) ev.preventDefault();
      return;
    }
    // "STEP AWAY" on the off screen steps back from the PC, like the desktop X
    if (!monitorPowerOn && !monAnim && monStepAwayVisible() && inRect(monStepHit, p)) {
      click();
      monStepHit = null;
      monStepAway();
      ev.stopImmediatePropagation(); ev.stopPropagation(); if (ev.cancelable) ev.preventDefault();
    }
  }, { capture: true, passive: false });
})();
function logicalFromClientSafe(cx, cy) {
  const cv = document.getElementById("c");
  if (!cv) return { x: cx, y: cy };
  const r = cv.getBoundingClientRect();
  return { x: (cx - r.left) / Math.max(1, r.width) * A.LW, y: (cy - r.top) / Math.max(1, r.height) * A.LH };
}
})();
