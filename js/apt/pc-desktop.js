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
  if (!monitorPowerOn) return; /* cp30: monitor switched off -> dark glass, no OS on the screen */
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
    try { pressedFn = pressed; } catch (_) {}
    try { nlFn = nl; } catch (_) {}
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
/* v131 WIP cp30: working monitor power button.
   The CRT chin already has a power button (bottom-right of the monitor) with a small LED beside it.
   Clicking/tapping the button toggles the monitor. The LED is GREEN while the monitor is on and RED while it is off.
   State lives in the NEW key "glassdrop.live121.monitorPower" ("1" on / "0" off); no existing save key or format changes.
   Fresh save (no glassdrop.live121.* keys when this file loads, before the core writes any) -> monitor starts OFF and a
   first-time pop-up tells the player to click the monitor's power button. Saves that existed before cp30 (no key yet) -> ON.
   The only sound on the button is the existing recorded mouse click (played by the core tap router). */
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
let monPwrHit = null; // logical rect of the power button (+LED), refreshed every frame

function monPwrSave() {
  try { localStorage.setItem(MON_PWR_KEY, monitorPowerOn ? "1" : "0"); } catch (_) {}
}
function monPwrPopMarkDone() {
  if (monPwrPopDone) return;
  monPwrPopDone = true;
  try { localStorage.setItem(MON_PWR_POP_KEY, "1"); } catch (_) {}
}
// Effective screen power: the monitor switch AND the apartment electricity (_C.so passed in as powerOnFlag)
function monPwrEffective(powerOnFlag) {
  return powerOnFlag !== false && monitorPowerOn;
}
A.monPwrEffective = monPwrEffective;
A.monPwrIsOn = () => monitorPowerOn;

function monPwrButtonRect() {
  A.updateProj();
  const xF = -A.XW + 0.521;            // front face of the button, facing +X into the room
  const yB = A.DESK.h + 0.118;
  const pts = [];
  for (const y of [yB + 0.036, yB + 0.069]) for (const z of [2.928, 3.010]) {
    const c = A.camSpace([xF, y, z]);
    if (c[2] < A.NEAR) return null;
    pts.push(A.projC(c));
  }
  const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
  let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  // finger-friendly minimum target (logical px)
  const padX = Math.max(2, (16 - (x1 - x0)) / 2), padY = Math.max(2, (14 - (y1 - y0)) / 2);
  return { x: x0 - padX, y: y0 - padY, w: (x1 - x0) + 2 * padX, h: (y1 - y0) + 2 * padY };
}

// cp30: powered-off glass. The shader keeps ~10% phosphor even with uPowerOn = 0, so lay a dark glass
// quad (with a faint diagonal sheen) over the CRT glass whenever the monitor switch is off.
function monPwrDrawDarkGlass() {
  if (monitorPowerOn) return;
  if (!(A.view === "room" || A.view === "pcZoom")) return;
  A.updateProj();
  const q = osGlassQuadScreen();
  if (!q) return;
  const g = A.ctx;
  g.save();
  g.beginPath();
  g.moveTo(q.tl[0], q.tl[1]); g.lineTo(q.tr[0], q.tr[1]); g.lineTo(q.br[0], q.br[1]); g.lineTo(q.bl[0], q.bl[1]); g.closePath();
  g.fillStyle = "rgb(9,11,13)";
  g.fill();
  g.clip();
  const x0 = Math.min(q.tl[0], q.bl[0]), x1 = Math.max(q.tr[0], q.br[0]);
  const y0 = Math.min(q.tl[1], q.tr[1]), y1 = Math.max(q.bl[1], q.br[1]);
  const sheen = g.createLinearGradient(x0, y0, x1, y1);
  sheen.addColorStop(0, "rgba(120,140,160,0.10)");
  sheen.addColorStop(0.45, "rgba(120,140,160,0.02)");
  sheen.addColorStop(0.55, "rgba(120,140,160,0.07)");
  sheen.addColorStop(1, "rgba(120,140,160,0.0)");
  g.fillStyle = sheen;
  g.fillRect(x0 - 1, y0 - 1, (x1 - x0) + 2, (y1 - y0) + 2);
  g.restore();
}
A.monPwrDrawDarkGlass = monPwrDrawDarkGlass;

function monPwrDrawLed(powerOnFlag) {
  monPwrHit = null;
  if (!(A.view === "room" || A.view === "pcZoom")) return;
  const rect = monPwrButtonRect();
  if (!rect) return;
  if (rect.x + rect.w < 0 || rect.x > A.LW || rect.y + rect.h < 0 || rect.y > A.LH) return;
  monPwrHit = rect;
  const xF = -A.XW + 0.5205;
  const yB = A.DESK.h + 0.118;
  const corners = [[xF, yB + 0.058, 2.935], [xF, yB + 0.058, 2.948], [xF, yB + 0.047, 2.948], [xF, yB + 0.047, 2.935]].map(p => A.projC(A.camSpace(p)));
  const cx = corners.reduce((s, p) => s + p.x, 0) / 4, cy = corners.reduce((s, p) => s + p.y, 0) / 4;
  const wLed = Math.max(...corners.map(p => p.x)) - Math.min(...corners.map(p => p.x));
  const hLed = Math.max(...corners.map(p => p.y)) - Math.min(...corners.map(p => p.y));
  const rad = Math.max(1.1, Math.max(wLed, hLed) * 0.62);
  const on = monPwrEffective(powerOnFlag);
  const g = A.ctx;
  g.save();
  // soft glow halo
  const halo = g.createRadialGradient(cx, cy, rad * 0.4, cx, cy, rad * 2.4);
  halo.addColorStop(0, on ? "rgba(90,255,120,0.55)" : "rgba(255,70,55,0.55)");
  halo.addColorStop(1, on ? "rgba(90,255,120,0)" : "rgba(255,70,55,0)");
  g.fillStyle = halo;
  g.beginPath(); g.arc(cx, cy, rad * 2.4, 0, Math.PI * 2); g.fill();
  // dark bezel ring + lit lens
  g.fillStyle = "rgb(28,28,26)";
  g.beginPath(); g.arc(cx, cy, rad * 1.25, 0, Math.PI * 2); g.fill();
  const lens = g.createRadialGradient(cx - rad * 0.3, cy - rad * 0.3, rad * 0.1, cx, cy, rad);
  if (on) { lens.addColorStop(0, "rgb(215,255,205)"); lens.addColorStop(0.45, "rgb(70,230,95)"); lens.addColorStop(1, "rgb(20,140,45)"); }
  else { lens.addColorStop(0, "rgb(255,190,175)"); lens.addColorStop(0.45, "rgb(240,55,45)"); lens.addColorStop(1, "rgb(140,18,16)"); }
  g.fillStyle = lens;
  g.beginPath(); g.arc(cx, cy, rad, 0, Math.PI * 2); g.fill();
  g.restore();
}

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
    if (monPwrHit && p.x >= monPwrHit.x && p.x <= monPwrHit.x + monPwrHit.w && p.y >= monPwrHit.y && p.y <= monPwrHit.y + monPwrHit.h) {
      monitorPowerOn = true; monPwrSave();
    }
    return true;
  }
  if (!(screen === "main" || screen === "pc")) return false;
  if (!(A.view === "room" || A.view === "pcZoom") || A.camAnim) return false;
  const r = monPwrHit;
  if (!r) return false;
  if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) {
    monitorPowerOn = !monitorPowerOn;
    monPwrSave();
    if (monitorPowerOn) monPwrPopMarkDone();
    return true;
  }
  return false;
}
A.monPwrTap = monPwrTap;
A.monPwrDrawLed = monPwrDrawLed;
A.monPwrDrawPopup = monPwrDrawPopup;
A.monPwrState = () => ({ on: monitorPowerOn, hit: monPwrHit ? { ...monPwrHit } : null, popDone: monPwrPopDone, hadSave: monPwrHadSave });

// cp30: pointer routing for the power button + first-launch pop-up. Runs in the capture phase on pointerup so it
// sees taps everywhere in the room (floor taps included) and can swallow the tap before the PC zoom / walk handlers.
// cp30: turning ON replays the existing PC turn-on sequence (the "pc" screen "in" transition with the CRT
// flicker segments _C.yy, timing _C.ol.flick/_C.ol.total, glass _C.Ai, plus the startup audio u6: click, static,
// beep, fan hum). The 3D apartment normally drops that transition for main->pc, so it is replayed from the "pc"
// screen itself. Turning OFF just goes dark and stops the PC hum through the existing stopAmbientLoop.
let monPwrBoot = null; // { t0 } while the replayed turn-on transition runs
function monPwrPowerChanged(on) {
  const C = window._YDTB_CORE;
  if (!C) return;
  try {
    if (on) {
      if (C.currentScreen !== "pc") C.currentScreen = "pc";
      if (typeof C.startScreenTransition === "function") {
        C.startScreenTransition("pc", "pc", { dir: "in" });
        if (C.ee && C.ee.flick) monPwrBoot = { t0: C.ee.t0 };
      }
    } else {
      monPwrBoot = null;
      if (C.ee && C.ee.flick) C.ee = null;
      if (typeof C.stopAmbientLoop === "function") C.stopAmbientLoop();
    }
  } catch (_) {}
}
// Called by the core right after the menu frame (which draws the transition overlay vb) so the CRT flicker
// segments are painted over the live 3D monitor glass.
function monPwrDrawBootFlicker() {
  if (!monPwrBoot) return;
  const C = window._YDTB_CORE;
  if (!C || !monitorPowerOn) { monPwrBoot = null; return; }
  const total = (C.ol && C.ol.total) || 1663;
  const t = performance.now() - monPwrBoot.t0;
  if (t >= total) { monPwrBoot = null; return; }
  if (C.ee) return; // core still owns the transition overlay and draws it itself
  if (typeof C.vb === "function" && A.view === "pcZoom") {
    // replay: drive vb() with a transient transition object identical to the pc "in" transition
    C.ee = { kind: "pc", to: "pc", from: "pc", dir: "in", t0: monPwrBoot.t0, dur: total, snap: null, focus: C.id, focusIn: C.Ai, flick: true };
    try { C.vb(); } finally { if (C.ee && C.ee.t0 === monPwrBoot.t0) C.ee = null; }
  }
}
A.monPwrDrawBootFlicker = monPwrDrawBootFlicker;
A.monPwrBooting = () => !!monPwrBoot;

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
      monitorPowerOn = !monitorPowerOn;
      monPwrSave();
      if (monitorPowerOn) monPwrPopMarkDone();
      click();
      monPwrPowerChanged(monitorPowerOn);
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
