// Wall calendar art, bills, canvas renderer, sharp calendar overlay, clicks/keys
(function () {
  "use strict";
  const A = (window._YDTB_APT = window._YDTB_APT || {});
  const _C = (window._YDTB_CORE = window._YDTB_CORE || {});

  A.setCalendarMonthImage = setCalendarMonthImage;
  A.setCalendarNote = setCalendarNote;
  A.getCalendarBillsForDay = getCalendarBillsForDay;
  A.drawSharpCalendar = drawSharpCalendar;
  A.ensureCalendarTexture = ensureCalendarTexture;
  A.computeCalendarHits = computeCalendarHits;
  A.hitRect = hitRect;
  A.changeCalendarMonth = changeCalendarMonth;
  A.onCalendarClick = onCalendarClick;

A.CALENDAR_MONTH_IMAGES = (window.YDTB_CALENDAR_MONTH_IMAGES && typeof window.YDTB_CALENDAR_MONTH_IMAGES === "object")
  ? window.YDTB_CALENDAR_MONTH_IMAGES
  : {
      0: null, 1: null, 2: null, 3: null, 4: null, 5: null,
      6: null, 7: null, 8: null, 9: null, 10: null, 11: null
    };

window.YDTB_CALENDAR_MONTH_IMAGES = A.CALENDAR_MONTH_IMAGES;

A.CAL_MONTH_NAMES = [
  "JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE",
  "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"
];

const CAL_MONTH_SHORT = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];

const CAL_WEEKDAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

const CAL_W = 768, CAL_H = 1200;

const CAL_TEX_SCALE = 1.5;

const calInitDate = new Date();

A.calYear = calInitDate.getFullYear();

A.calMonth = calInitDate.getMonth();

A.calSelected = null;

const calNotes = {};

const calImgCache = new Map();

let calCanvas = null;

let calDirty = true;

A.calVer = 0;

let calLastSharpKey = "";

let calProjCv = null;

let calProjCrop = null;

let calLastProjKey = "";

let calTexUploaded = false;

A.calHits = null;

function calNoteKey(y, m, d) { return y + "-" + (m + 1) + "-" + d; }

function setCalendarMonthImage(monthIndex, src) {
  const m = ((Math.floor(Number(monthIndex)) % 12) + 12) % 12;
  A.CALENDAR_MONTH_IMAGES[m] = src || null;
  if (src && !calImgCache.has(src)) {
    const entry = { img: new Image(), loaded: false, failed: false };
    if (/^https?:/i.test(src)) entry.img.crossOrigin = "anonymous";
    entry.img.onload = () => { entry.loaded = true; calDirty = true; A.ensureCalendarTexture(true); };
    entry.img.onerror = () => { entry.failed = true; calDirty = true; };
    entry.img.src = src;
    calImgCache.set(src, entry);
  }
  calDirty = true;
  A.ensureCalendarTexture(true);
  return true;
}

window.setCalendarMonthImage = A.setCalendarMonthImage;

function setCalendarNote(year, monthIndex, day, text) {
  const k = calNoteKey(year, monthIndex, day);
  if (text == null || text === "") delete calNotes[k];
  else calNotes[k] = String(text);
  calDirty = true;
  A.ensureCalendarTexture(true);
}

function drawGenericMonthArt(g, m, set, x, y, w, h) {
  // Pass 1 (sandbox): year-aware. set 1 (year-2 scenes) arrives in Pass 2; for now it falls back to the year-1 scene.
  g.save();
  g.beginPath(); g.rect(x, y, w, h); g.clip();

  // ---- seeded deterministic random (mulberry32), seed = set*100 + month ----
  let _s = ((((set | 0) * 100 + m) >>> 0) + 0x9e3779b9) >>> 0;
  const rnd = () => {
    _s = (_s + 0x6D2B79F5) >>> 0;
    let t = _s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const X = (f) => x + w * f, Y = (f) => y + h * f;

  const grad = (c0, c1, c2) => {
    const gr = g.createLinearGradient(x, y, x, y + h);
    gr.addColorStop(0, c0);
    if (c2) { gr.addColorStop(0.55, c1); gr.addColorStop(1, c2); }
    else gr.addColorStop(1, c1);
    return gr;
  };
  const pine = (px, py, s, col, snow) => {
    g.fillStyle = "#3c2a1e";
    g.fillRect(px - s * 0.06, py - s * 0.26, s * 0.12, s * 0.26);
    for (let k = 0; k < 3; k++) {
      const ty = py - s * (0.35 + k * 0.28);
      const tw = s * (0.44 - k * 0.10);
      g.fillStyle = col;
      g.beginPath(); g.moveTo(px, ty - s * 0.34); g.lineTo(px - tw, ty + s * 0.08); g.lineTo(px + tw, ty + s * 0.08); g.closePath(); g.fill();
      // lit left side
      g.fillStyle = "rgba(255,255,255,0.10)";
      g.beginPath(); g.moveTo(px, ty - s * 0.34); g.lineTo(px - tw, ty + s * 0.08); g.lineTo(px - tw * 0.35, ty + s * 0.08); g.closePath(); g.fill();
      if (snow) {
        g.fillStyle = snow;
        g.beginPath(); g.moveTo(px, ty - s * 0.34); g.lineTo(px - tw * 0.42, ty - s * 0.16); g.lineTo(px - tw * 0.2, ty - s * 0.12); g.lineTo(px, ty - s * 0.2); g.lineTo(px + tw * 0.25, ty - s * 0.1); g.lineTo(px + tw * 0.42, ty - s * 0.16); g.closePath(); g.fill();
      }
    }
  };
  const hillY = (yBase, amp, freq, phase, px) => y + yBase + Math.sin(px * freq + phase) * amp + Math.cos(px * freq * 0.55 - phase) * (amp * 0.45);
  const hill = (yBase, amp, freq, phase, col) => {
    g.fillStyle = col;
    g.beginPath(); g.moveTo(x, y + h);
    for (let px = 0; px <= w; px += 12) g.lineTo(x + px, hillY(yBase, amp, freq, phase, px));
    g.lineTo(x + w, y + h); g.closePath(); g.fill();
  };
  // depth layer with a soft haze band along its top edge (lighter with distance)
  const layer = (yBase, amp, freq, phase, col, haze) => {
    hill(yBase, amp, freq, phase, col);
    if (haze) {
      g.strokeStyle = haze; g.lineWidth = 10;
      g.beginPath();
      for (let px = 0; px <= w; px += 12) { const py = hillY(yBase, amp, freq, phase, px); if (px === 0) g.moveTo(x + px, py); else g.lineTo(x + px, py); }
      g.stroke();
    }
  };
  const glow = (cx, cy, r, col, a) => {
    const rg = g.createRadialGradient(cx, cy, r * 0.15, cx, cy, r);
    rg.addColorStop(0, col.replace("A)", a + ")"));
    rg.addColorStop(1, col.replace("A)", "0)"));
    g.fillStyle = rg; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
  };
  const cloud = (cx, cy, s, col, shade) => {
    if (shade) {
      g.fillStyle = shade;
      for (const [dx, dy, r] of [[-0.9, 0.2, 0.55], [-0.3, -0.15, 0.75], [0.4, -0.05, 0.65], [0.95, 0.22, 0.5]]) { g.beginPath(); g.arc(cx + dx * s, cy + dy * s + s * 0.12, r * s, 0, Math.PI * 2); g.fill(); }
      g.fillRect(cx - 1.3 * s, cy + s * 0.15, 2.6 * s, s * 0.3);
    }
    g.fillStyle = col;
    for (const [dx, dy, r] of [[-0.9, 0.15, 0.5], [-0.3, -0.25, 0.72], [0.4, -0.12, 0.62], [0.95, 0.18, 0.46]]) { g.beginPath(); g.arc(cx + dx * s, cy + dy * s, r * s, 0, Math.PI * 2); g.fill(); }
    g.fillRect(cx - 1.35 * s, cy + s * 0.05, 2.7 * s, s * 0.32);
  };
  const leafyTree = (px, py, s, dark, mid, lit, blossoms) => {
    g.fillStyle = "#4a3426";
    g.beginPath(); g.moveTo(px - s * 0.07, py); g.lineTo(px - s * 0.04, py - s * 0.5); g.lineTo(px + s * 0.04, py - s * 0.5); g.lineTo(px + s * 0.07, py); g.closePath(); g.fill();
    g.strokeStyle = "#4a3426"; g.lineWidth = s * 0.05; g.lineCap = "round";
    g.beginPath(); g.moveTo(px, py - s * 0.4); g.lineTo(px - s * 0.2, py - s * 0.62); g.moveTo(px, py - s * 0.42); g.lineTo(px + s * 0.2, py - s * 0.64); g.stroke();
    const blobs = [[0, -0.78, 0.40], [-0.30, -0.62, 0.30], [0.30, -0.62, 0.30], [-0.14, -0.98, 0.26], [0.18, -0.96, 0.24]];
    g.fillStyle = dark;
    for (const [dx, dy, r] of blobs) { g.beginPath(); g.arc(px + dx * s, py + dy * s, r * s, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = mid;
    for (const [dx, dy, r] of blobs) { g.beginPath(); g.arc(px + dx * s - s * 0.04, py + dy * s - s * 0.04, r * s * 0.82, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = lit; // rim light, upper-left
    for (const [dx, dy, r] of [[-0.14, -0.98, 0.26], [-0.30, -0.62, 0.30], [0, -0.78, 0.40]]) { g.beginPath(); g.arc(px + dx * s - s * 0.09, py + dy * s - s * 0.09, r * s * 0.5, 0, Math.PI * 2); g.fill(); }
    if (blossoms) {
      for (let i = 0; i < 9; i++) {
        const a = rnd() * Math.PI * 2, rr = rnd() * s * 0.5;
        g.fillStyle = i % 3 ? blossoms : "#ffffff";
        g.beginPath(); g.arc(px + Math.cos(a) * rr, py - s * 0.78 + Math.sin(a) * rr * 0.8, s * 0.06, 0, Math.PI * 2); g.fill();
      }
    }
  };
  const smoke = (cx, cy, s, col) => {
    for (let i = 0; i < 4; i++) {
      g.fillStyle = col.replace("A)", (0.55 - i * 0.11) + ")");
      g.beginPath(); g.arc(cx + Math.sin(i * 1.3) * s * 0.25 + i * s * 0.12, cy - i * s * 0.32, s * (0.14 + i * 0.07), 0, Math.PI * 2); g.fill();
    }
  };
  const house = (cx, base, s, wall, roof, opt) => {
    opt = opt || {};
    const bw = s * 1.2, bh = s * 0.75;
    g.fillStyle = "rgba(30,24,20,0.20)"; // soft long shadow to the right
    g.beginPath(); g.moveTo(cx - bw * 0.5, base); g.lineTo(cx + bw * 0.5, base); g.lineTo(cx + bw * 0.5 + s * 0.9, base + s * 0.16); g.lineTo(cx - bw * 0.2, base + s * 0.16); g.closePath(); g.fill();
    g.fillStyle = wall; g.fillRect(cx - bw / 2, base - bh, bw, bh);
    g.fillStyle = "rgba(0,0,0,0.10)"; g.fillRect(cx + bw * 0.18, base - bh, bw * 0.32, bh);
    if (opt.logs) {
      g.strokeStyle = "rgba(0,0,0,0.18)"; g.lineWidth = 2;
      for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(cx - bw / 2, base - bh + k * bh / 4); g.lineTo(cx + bw / 2, base - bh + k * bh / 4); g.stroke(); }
    }
    g.fillStyle = roof;
    g.beginPath(); g.moveTo(cx - bw / 2 - s * 0.14, base - bh + s * 0.05); g.lineTo(cx, base - bh - s * 0.5); g.lineTo(cx + bw / 2 + s * 0.14, base - bh + s * 0.05); g.closePath(); g.fill();
    if (opt.snowRoof) {
      g.fillStyle = opt.snowRoof;
      g.beginPath(); g.moveTo(cx - bw / 2 - s * 0.14, base - bh + s * 0.05); g.lineTo(cx, base - bh - s * 0.5); g.lineTo(cx + bw / 2 + s * 0.14, base - bh + s * 0.05);
      g.lineTo(cx + bw * 0.4, base - bh + s * 0.0); g.lineTo(cx + bw * 0.2, base - bh + s * 0.07); g.lineTo(cx, base - bh - s * 0.02); g.lineTo(cx - bw * 0.25, base - bh + s * 0.06); g.closePath(); g.fill();
    }
    g.fillStyle = "#6a4a3a"; g.fillRect(cx + s * 0.3, base - bh - s * 0.42, s * 0.15, s * 0.34);
    if (opt.smoke) smoke(cx + s * 0.38, base - bh - s * 0.5, s, opt.smoke);
    const win = opt.win || "#ffd670";
    for (const wx of [-0.4, 0.14]) {
      if (opt.glow) glow(cx + s * (wx + 0.13), base - bh + s * 0.28, s * 0.42, "rgba(255,205,100,A)", 0.45);
      g.fillStyle = win; g.fillRect(cx + s * wx, base - bh + s * 0.16, s * 0.26, s * 0.24);
      g.strokeStyle = "rgba(60,40,25,0.7)"; g.lineWidth = 2;
      g.strokeRect(cx + s * wx, base - bh + s * 0.16, s * 0.26, s * 0.24);
      g.beginPath(); g.moveTo(cx + s * (wx + 0.13), base - bh + s * 0.16); g.lineTo(cx + s * (wx + 0.13), base - bh + s * 0.4); g.moveTo(cx + s * wx, base - bh + s * 0.28); g.lineTo(cx + s * (wx + 0.26), base - bh + s * 0.28); g.stroke();
    }
    g.fillStyle = opt.door || "#3a281c"; g.fillRect(cx - s * 0.1, base - s * 0.34, s * 0.2, s * 0.34);
    if (opt.wreath) {
      g.strokeStyle = "#2f6b3a"; g.lineWidth = s * 0.05;
      g.beginPath(); g.arc(cx, base - s * 0.22, s * 0.065, 0, Math.PI * 2); g.stroke();
      g.fillStyle = "#c8322c"; g.beginPath(); g.arc(cx, base - s * 0.16, s * 0.022, 0, Math.PI * 2); g.fill();
    }
    if (opt.lights) {
      const cols = ["#ff5a5a", "#ffd84a", "#5ad0ff", "#7be07b"];
      for (let i = 0; i <= 10; i++) {
        const t = i / 10, lx = cx - bw / 2 - s * 0.1 + t * (bw + s * 0.2);
        const ly = base - bh + s * 0.05 - (0.5 - Math.abs(t - 0.5)) * s * 1.0 + s * 0.06;
        g.fillStyle = cols[i % 4]; g.beginPath(); g.arc(lx, ly + s * 0.05, s * 0.035, 0, Math.PI * 2); g.fill();
      }
    }
  };
  const brownstone = (cx, base, s, wall) => {
    g.fillStyle = wall; g.fillRect(cx - s * 0.5, base - s * 1.6, s, s * 1.6);
    g.fillStyle = "#3a2c26"; g.fillRect(cx - s * 0.55, base - s * 1.68, s * 1.1, s * 0.1);
    g.fillStyle = "#ffd27a";
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) g.fillRect(cx - s * 0.34 + c * s * 0.42, base - s * 1.45 + r * s * 0.45, s * 0.24, s * 0.28);
  };
  const fence = (x0, x1, yb, s, col, frost) => {
    g.fillStyle = col;
    g.fillRect(x0, yb - s * 0.62, x1 - x0, s * 0.09);
    g.fillRect(x0, yb - s * 0.32, x1 - x0, s * 0.09);
    for (let px = x0; px <= x1 - s * 0.1; px += s * 0.45) {
      g.fillRect(px, yb - s * 0.82, s * 0.13, s * 0.82);
      g.beginPath(); g.moveTo(px, yb - s * 0.82); g.lineTo(px + s * 0.065, yb - s * 0.92); g.lineTo(px + s * 0.13, yb - s * 0.82); g.closePath(); g.fill();
      if (frost) { g.fillStyle = frost; g.fillRect(px - s * 0.01, yb - s * 0.84, s * 0.15, s * 0.05); g.fillStyle = col; }
    }
    if (frost) { g.fillStyle = frost; g.fillRect(x0, yb - s * 0.65, x1 - x0, s * 0.035); }
  };
  const bird = (bx, by, s, col) => {
    g.strokeStyle = col; g.lineWidth = Math.max(2.5, s * 0.18); g.lineCap = "round";
    g.beginPath(); g.moveTo(bx - s, by); g.quadraticCurveTo(bx - s * 0.45, by - s * 0.6, bx, by); g.quadraticCurveTo(bx + s * 0.45, by - s * 0.6, bx + s, by); g.stroke();
  };
  const reflection = (cx, y0, rw, rows, col, gap) => {
    g.fillStyle = col;
    for (let r = 0; r < rows; r++) { const ww = rw * (1 - r * 0.07) * (r % 2 ? 0.8 : 1); g.fillRect(cx - ww / 2, y0 + r * (gap || 14), ww, 5); }
  };
  const grassTufts = (y0, y1, n, col) => {
    g.strokeStyle = col; g.lineWidth = 3; g.lineCap = "round";
    for (let i = 0; i < n; i++) {
      const gx = x + rnd() * w, gy = y0 + rnd() * (y1 - y0), s = 8 + rnd() * 8;
      g.beginPath(); g.moveTo(gx, gy); g.lineTo(gx - s * 0.5, gy - s); g.moveTo(gx, gy); g.lineTo(gx, gy - s * 1.2); g.moveTo(gx, gy); g.lineTo(gx + s * 0.5, gy - s * 0.9); g.stroke();
    }
  };
  const starField = (y1, n, col) => {
    for (let i = 0; i < n; i++) {
      const sx = x + rnd() * w, sy = y + rnd() * y1, r = 1.4 + rnd() * 1.8;
      g.fillStyle = col; g.beginPath(); g.arc(sx, sy, r, 0, Math.PI * 2); g.fill();
    }
  };
  const snowfall = (n, y1, col) => {
    g.fillStyle = col;
    for (let i = 0; i < n; i++) {
      const sx = x + rnd() * w, sy = y + rnd() * y1, r = 2.2 + rnd() * 2.6;
      g.beginPath(); g.arc(sx, sy, r, 0, Math.PI * 2); g.fill();
    }
  };
  const person = (px, py, s, col, pose) => {
    g.strokeStyle = col; g.fillStyle = col; g.lineWidth = s * 0.16; g.lineCap = "round";
    g.beginPath(); g.arc(px, py - s * 0.95, s * 0.16, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(px, py - s * 0.78); g.lineTo(px + (pose ? s * 0.18 : 0), py - s * 0.4); g.stroke();
    g.beginPath(); g.moveTo(px + (pose ? s * 0.18 : 0), py - s * 0.4); g.lineTo(px - s * 0.22, py); g.moveTo(px + (pose ? s * 0.18 : 0), py - s * 0.4); g.lineTo(px + s * 0.3, py - s * 0.02); g.stroke();
    g.beginPath(); g.moveTo(px + s * 0.05, py - s * 0.68); g.lineTo(px + s * 0.4, py - s * 0.6); g.moveTo(px + s * 0.05, py - s * 0.68); g.lineTo(px - s * 0.3, py - s * 0.55); g.stroke();
  };

  if (set === 1) {
  // ===================== YEAR 2 (set 1): NYC scenes =====================
  const skyline = (base, col, minH, maxH, winCol, seedN) => {
    let px = x - 10;
    while (px < x + w + 10) {
      const bw = 34 + rnd() * 50, bh = minH + rnd() * (maxH - minH);
      g.fillStyle = col; g.fillRect(px, base - bh, bw, bh + 2);
      if (rnd() > 0.7) g.fillRect(px + bw * 0.3, base - bh - 14, bw * 0.25, 14);
      if (winCol) {
        g.fillStyle = winCol;
        for (let wy = base - bh + 8; wy < base - 8; wy += 16) for (let wx = px + 6; wx < px + bw - 8; wx += 14) if (rnd() > 0.5) g.fillRect(wx, wy, 6, 8);
      }
      px += bw + 3;
    }
  };
  const brownstoneRow = (x0, x1, base, bw, bh, cols, opt) => {
    opt = opt || {};
    let i = 0;
    for (let bx = x0; bx < x1 - 4; bx += bw, i++) {
      const col = cols[i % cols.length];
      g.fillStyle = col; g.fillRect(bx, base - bh, bw - 3, bh);
      g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(bx + bw - 3 - bw * 0.22, base - bh, bw * 0.22, bh);
      g.fillStyle = opt.cornice || "#3a2c28"; g.fillRect(bx - 2, base - bh - 8, bw + 1, 9);
      if (opt.snow) { g.fillStyle = opt.snow; g.fillRect(bx - 2, base - bh - 12, bw + 1, 6); }
      const wcols = 2, rows = Math.max(2, Math.floor(bh / 46));
      for (let r = 0; r < rows; r++) for (let c = 0; c < wcols; c++) {
        const wx = bx + 12 + c * (bw * 0.46), wy = base - bh + 16 + r * ((bh - 70) / rows);
        const lit = rnd() > (opt.litChance == null ? 0.45 : opt.litChance);
        if (lit && opt.glow) glow(wx + 9, wy + 13, 26, "rgba(255,205,110,A)", 0.35);
        g.fillStyle = lit ? (opt.win || "#ffd27a") : (opt.darkWin || "#3b3f52");
        g.fillRect(wx, wy, 18, 26);
        g.fillStyle = "rgba(40,30,25,0.6)"; g.fillRect(wx + 8, wy, 2, 26);
      }
      // stoop + door
      const dx = bx + bw * 0.36;
      g.fillStyle = opt.door || "#3a2620"; g.fillRect(dx, base - 40, 22, 40);
      g.fillStyle = opt.stoop || "#8a7a6a";
      for (let s = 0; s < 4; s++) g.fillRect(dx - 6 - s * 2, base - 6 - s * 0 + s * 0, 34 + s * 4, 0); 
      g.fillStyle = opt.stoop || "#8a7a6a";
      g.beginPath(); g.moveTo(dx - 4, base - 8); g.lineTo(dx + 26, base - 8); g.lineTo(dx + 34, base); g.lineTo(dx - 12, base); g.closePath(); g.fill();
      g.fillStyle = "#2c2420"; g.fillRect(dx - 8, base - 44, 3, 40); g.fillRect(dx + 27, base - 44, 3, 40);
    }
  };
  const waterTower = (cx, base, s, col) => {
    g.strokeStyle = "#3a2e28"; g.lineWidth = s * 0.08;
    g.beginPath(); g.moveTo(cx - s * 0.45, base); g.lineTo(cx - s * 0.35, base - s * 0.6); g.moveTo(cx + s * 0.45, base); g.lineTo(cx + s * 0.35, base - s * 0.6); g.moveTo(cx, base); g.lineTo(cx, base - s * 0.6); g.stroke();
    g.beginPath(); g.moveTo(cx - s * 0.42, base - s * 0.25); g.lineTo(cx + s * 0.42, base - s * 0.35); g.stroke();
    g.fillStyle = col; g.fillRect(cx - s * 0.5, base - s * 1.55, s, s * 0.95);
    g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(cx + s * 0.2, base - s * 1.55, s * 0.3, s * 0.95);
    g.strokeStyle = "rgba(0,0,0,0.25)"; g.lineWidth = 2;
    for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(cx - s * 0.5, base - s * 1.55 + k * s * 0.24); g.lineTo(cx + s * 0.5, base - s * 1.55 + k * s * 0.24); g.stroke(); }
    g.fillStyle = "#4a3428"; g.beginPath(); g.moveTo(cx - s * 0.6, base - s * 1.55); g.lineTo(cx, base - s * 2.05); g.lineTo(cx + s * 0.6, base - s * 1.55); g.closePath(); g.fill();
  };
  const steam = (cx, cy, s) => {
    for (let i = 0; i < 5; i++) {
      g.fillStyle = "rgba(245,245,248," + (0.6 - i * 0.1) + ")";
      g.beginPath(); g.arc(cx + Math.sin(i * 1.7) * s * 0.35, cy - i * s * 0.42, s * (0.18 + i * 0.09), 0, Math.PI * 2); g.fill();
    }
  };
  const streetLamp = (cx, base, s, on) => {
    g.fillStyle = "#23262c"; g.fillRect(cx - s * 0.04, base - s, s * 0.08, s);
    g.beginPath(); g.moveTo(cx, base - s); g.quadraticCurveTo(cx, base - s * 1.12, cx + s * 0.22, base - s * 1.12); g.lineTo(cx + s * 0.22, base - s * 1.06); g.quadraticCurveTo(cx + s * 0.04, base - s * 1.06, cx + s * 0.05, base - s); g.closePath(); g.fill();
    if (on) glow(cx + s * 0.24, base - s * 1.02, s * 0.55, "rgba(255,220,140,A)", 0.6);
    g.fillStyle = on ? "#ffe6a0" : "#9aa0a8"; g.beginPath(); g.ellipse(cx + s * 0.24, base - s * 1.05, s * 0.09, s * 0.05, 0, 0, Math.PI * 2); g.fill();
  };
  const umbrellaTop = (cx, cy, s, col) => {
    g.fillStyle = col;
    g.beginPath(); g.arc(cx, cy, s, Math.PI, 0); g.closePath(); g.fill();
    g.fillStyle = "rgba(255,255,255,0.25)"; g.beginPath(); g.arc(cx - s * 0.3, cy - s * 0.1, s * 0.45, Math.PI, Math.PI * 1.6); g.lineTo(cx - s * 0.3, cy - s * 0.1); g.closePath(); g.fill();
    g.strokeStyle = "rgba(40,30,30,0.5)"; g.lineWidth = 2;
    for (const k of [-0.5, 0, 0.5]) { g.beginPath(); g.moveTo(cx, cy - s); g.lineTo(cx + k * s * 1.6, cy); g.stroke(); }
    g.fillStyle = col; g.beginPath(); g.arc(cx, cy - s - 2, 3, 0, Math.PI * 2); g.fill();
  };

  if (m === 0) {
    // Y2 Jan: snowy brownstone street at dusk, lit windows, shoveled stoop
    g.fillStyle = grad("#2c3a63", "#6b5f86", "#d99a86"); g.fillRect(x, y, w, h);
    glow(X(0.80), Y(0.30), 90, "rgba(255,200,160,A)", 0.4);
    starField(h * 0.3, 30, "rgba(255,250,240,0.7)");
    skyline(Y(0.50), "#4a4668", 40, 110, null);
    brownstoneRow(x - 4, x + w + 4, Y(0.84), 136, 230, ["#8a4f3c", "#6e4638", "#9a5c44", "#7a4a3a", "#8e5540"], { snow: "#eef3f8", win: "#ffd27a", glow: true, litChance: 0.3, darkWin: "#3a3650", door: "#2e2230" });
    // sidewalk + street snow
    g.fillStyle = "#dfe7ef"; g.fillRect(x, Y(0.84), w, h * 0.16);
    g.fillStyle = "#c9d5e2"; g.fillRect(x, Y(0.95), w, h * 0.05);
    // shoveled stoop path in front of 2nd brownstone
    g.fillStyle = "#7d746c";
    g.beginPath(); g.moveTo(X(0.27), Y(0.84)); g.lineTo(X(0.33), Y(0.84)); g.lineTo(X(0.36), y + h); g.lineTo(X(0.24), y + h); g.closePath(); g.fill();
    g.fillStyle = "#eef3f8";
    g.beginPath(); g.moveTo(X(0.22), Y(0.86)); g.lineTo(X(0.26), Y(0.85)); g.lineTo(X(0.22), y + h); g.lineTo(X(0.16), y + h); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(X(0.35), Y(0.85)); g.lineTo(X(0.39), Y(0.86)); g.lineTo(X(0.45), y + h); g.lineTo(X(0.38), y + h); g.closePath(); g.fill();
    streetLamp(X(0.52), Y(0.95), 150, true);
    // parked car under snow
    g.fillStyle = "#3d4a66"; g.beginPath(); g.moveTo(X(0.66), Y(0.93)); g.lineTo(X(0.69), Y(0.885)); g.lineTo(X(0.80), Y(0.885)); g.lineTo(X(0.83), Y(0.93)); g.lineTo(X(0.85), Y(0.935)); g.lineTo(X(0.85), Y(0.965)); g.lineTo(X(0.65), Y(0.965)); g.closePath(); g.fill();
    g.fillStyle = "#eef3f8"; g.beginPath(); g.moveTo(X(0.685), Y(0.89)); g.lineTo(X(0.70), Y(0.875)); g.lineTo(X(0.795), Y(0.875)); g.lineTo(X(0.81), Y(0.89)); g.closePath(); g.fill();
    g.fillStyle = "#1c1e26"; g.beginPath(); g.arc(X(0.69), Y(0.965), 9, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(X(0.81), Y(0.965), 9, 0, Math.PI * 2); g.fill();
    snowfall(70, h, "rgba(255,255,255,0.9)");
  } else if (m === 1) {
    // Y2 Feb: rooftop water tower under pink winter sky, steam vents
    g.fillStyle = grad("#6f7fb5", "#d99ab0", "#f7c9b4"); g.fillRect(x, y, w, h);
    glow(X(0.30), Y(0.40), 110, "rgba(255,225,200,A)", 0.5);
    g.fillStyle = "#fff0dc"; g.beginPath(); g.arc(X(0.30), Y(0.40), 30, 0, Math.PI * 2); g.fill();
    cloud(X(0.70), Y(0.18), 36, "rgba(255,220,225,0.7)");
    skyline(Y(0.62), "#8c7a98", 50, 140, "rgba(255,220,170,0.55)");
    // rooftop
    g.fillStyle = "#4a4250"; g.fillRect(x, Y(0.70), w, h * 0.30);
    g.fillStyle = "#5a5060"; g.fillRect(x, Y(0.70), w, 12);
    g.fillStyle = "#3c3544"; g.fillRect(x, Y(0.70) + 12, w, 4);
    // roof door bulkhead
    g.fillStyle = "#6a4a40"; g.fillRect(X(0.08), Y(0.56), w * 0.16, h * 0.15);
    g.fillStyle = "#4a342c"; g.fillRect(X(0.06), Y(0.55), w * 0.20, 8);
    g.fillStyle = "#ffd48a"; g.fillRect(X(0.13), Y(0.61), 22, 40);
    waterTower(X(0.55), Y(0.72), 120, "#7a5238");
    // steam vents
    for (const [vx, vh] of [[0.34, 40], [0.80, 52], [0.90, 34]]) {
      g.fillStyle = "#8d8f98"; g.fillRect(X(vx) - 9, Y(0.71) - vh, 18, vh);
      g.fillStyle = "#6c6e78"; g.fillRect(X(vx) - 13, Y(0.71) - vh - 6, 26, 7);
      steam(X(vx), Y(0.71) - vh - 14, 34);
    }
    // snow patches on roof
    g.fillStyle = "rgba(240,244,250,0.8)";
    for (let i = 0; i < 8; i++) { g.beginPath(); g.ellipse(x + rnd() * w, Y(0.80) + rnd() * h * 0.16, 30 + rnd() * 40, 6 + rnd() * 5, 0, 0, Math.PI * 2); g.fill(); }
    bird(X(0.20), Y(0.30), 10, "#5a4a66"); bird(X(0.25), Y(0.26), 8, "#5a4a66");
  } else if (m === 2) {
    // Y2 Mar: rainy city park, puddle reflections, umbrellas, first green buds
    g.fillStyle = grad("#7f93a8", "#a9bac6", "#c9d2d4"); g.fillRect(x, y, w, h);
    skyline(Y(0.40), "#8d9bab", 40, 120, null);
    // park trees with buds
    for (const [tx, ty, s] of [[0.10, 0.62, 150], [0.36, 0.58, 120], [0.88, 0.60, 160], [0.62, 0.56, 100]]) {
      const px = X(tx), py = Y(ty);
      g.strokeStyle = "#4a3c36"; g.lineCap = "round"; g.lineWidth = s * 0.07;
      g.beginPath(); g.moveTo(px, py); g.lineTo(px, py - s * 0.55); g.stroke();
      g.lineWidth = s * 0.035;
      g.beginPath(); g.moveTo(px, py - s * 0.4); g.lineTo(px - s * 0.25, py - s * 0.7); g.moveTo(px, py - s * 0.45); g.lineTo(px + s * 0.26, py - s * 0.72); g.moveTo(px, py - s * 0.55); g.lineTo(px + s * 0.02, py - s * 0.85);
      g.moveTo(px - s * 0.25, py - s * 0.7); g.lineTo(px - s * 0.36, py - s * 0.82); g.moveTo(px + s * 0.26, py - s * 0.72); g.lineTo(px + s * 0.36, py - s * 0.84); g.stroke();
      for (let i = 0; i < 26; i++) {
        const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd());
        g.fillStyle = rnd() > 0.5 ? "#8fbf62" : "#a8d27a";
        g.beginPath(); g.ellipse(px + Math.cos(a) * rr * s * 0.42, py - s * 0.72 + Math.sin(a) * rr * s * 0.22, 4.5, 3, rnd() * 3, 0, Math.PI * 2); g.fill();
      }
    }
    // wet path
    g.fillStyle = "#6f7a72"; g.fillRect(x, Y(0.62), w, h * 0.38);
    const wp = g.createLinearGradient(0, Y(0.62), 0, y + h); wp.addColorStop(0, "#7b8680"); wp.addColorStop(1, "#59635f"); g.fillStyle = wp; g.fillRect(x, Y(0.62), w, h * 0.38);
    // puddles with reflections
    const puddle = (cx, cy, rx, ry, reflCol) => {
      g.fillStyle = "#8fa6b6"; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = reflCol; g.beginPath(); g.ellipse(cx, cy + ry * 0.1, rx * 0.45, ry * 0.6, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "rgba(255,255,255,0.5)"; g.lineWidth = 2; g.beginPath(); g.ellipse(cx, cy, rx * 0.8, ry * 0.7, 0, Math.PI * 1.1, Math.PI * 1.6); g.stroke();
    };
    puddle(X(0.30), Y(0.84), 90, 18, "rgba(232,170,90,0.55)");
    puddle(X(0.72), Y(0.92), 120, 20, "rgba(214,92,92,0.5)");
    puddle(X(0.55), Y(0.72), 60, 11, "rgba(140,190,110,0.55)");
    // umbrella walkers
    const walker = (px, py, s, coat, umb) => {
      g.fillStyle = coat; g.beginPath(); g.moveTo(px - s * 0.22, py - s * 0.1); g.lineTo(px - s * 0.14, py - s * 0.7); g.lineTo(px + s * 0.14, py - s * 0.7); g.lineTo(px + s * 0.22, py - s * 0.1); g.closePath(); g.fill();
      g.fillStyle = "#2a2628"; g.fillRect(px - s * 0.14, py - s * 0.1, s * 0.1, s * 0.12); g.fillRect(px + s * 0.04, py - s * 0.1, s * 0.1, s * 0.12);
      g.fillStyle = "#e8c4a4"; g.beginPath(); g.arc(px, py - s * 0.8, s * 0.11, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#3a3030"; g.lineWidth = 3; g.beginPath(); g.moveTo(px + s * 0.05, py - s * 0.62); g.lineTo(px + s * 0.05, py - s * 1.05); g.stroke();
      umbrellaTop(px + s * 0.05, py - s * 1.02, s * 0.62, umb);
    };
    walker(X(0.30), Y(0.80), 110, "#d9a23c", "#e8a33a");
    walker(X(0.72), Y(0.86), 130, "#3f5f8a", "#d65c5c");
    walker(X(0.50), Y(0.70), 80, "#5a7a4a", "#6fae62");
    // rain streaks
    g.strokeStyle = "rgba(230,240,250,0.55)"; g.lineWidth = 2;
    for (let i = 0; i < 90; i++) { const rx = x + rnd() * w, ry = y + rnd() * h; g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx - 5, ry + 16); g.stroke(); }
    // bench
    g.fillStyle = "#3e4a3a"; g.fillRect(X(0.04), Y(0.70), 70, 6); g.fillRect(X(0.04), Y(0.66), 70, 5); g.fillRect(X(0.05), Y(0.715), 4, 16); g.fillRect(X(0.13), Y(0.715), 4, 16);
  } else if (m === 3) {
    // Y2 Apr: rooftop garden, planters, laundry line, skyline
    g.fillStyle = grad("#7fb6e0", "#bcdcf0", "#e8f0f2"); g.fillRect(x, y, w, h);
    glow(X(0.84), Y(0.14), 80, "rgba(255,250,210,A)", 0.6);
    cloud(X(0.22), Y(0.16), 30, "#ffffff", "rgba(200,220,235,0.8)");
    skyline(Y(0.56), "#9fb0c4", 60, 170, "rgba(230,240,250,0.6)");
    // distant water tower
    waterTower(X(0.70), Y(0.50), 50, "#8a6a55");
    // rooftop floor
    g.fillStyle = "#8a7d72"; g.fillRect(x, Y(0.66), w, h * 0.34);
    g.strokeStyle = "rgba(60,50,45,0.25)"; g.lineWidth = 2;
    for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(x, Y(0.70) + k * 26); g.lineTo(x + w, Y(0.70) + k * 26); g.stroke(); }
    // parapet
    g.fillStyle = "#a3543f"; g.fillRect(x, Y(0.56), w, h * 0.10);
    g.fillStyle = "#c9bfb2"; g.fillRect(x, Y(0.555), w, 8);
    // laundry line
    g.strokeStyle = "#5a4a40"; g.lineWidth = 4; g.beginPath(); g.moveTo(X(0.06), Y(0.80)); g.lineTo(X(0.06), Y(0.24)); g.moveTo(X(0.50), Y(0.80)); g.lineTo(X(0.50), Y(0.22)); g.stroke();
    g.strokeStyle = "#e8e0d0"; g.lineWidth = 2; g.beginPath(); g.moveTo(X(0.06), Y(0.27)); g.quadraticCurveTo(X(0.28), Y(0.32), X(0.50), Y(0.25)); g.stroke();
    const cloth = ["#f4f1ea", "#e86a6a", "#6aa8e0", "#f2d35a", "#f4f1ea", "#8ccf8a"];
    for (let i = 0; i < 6; i++) {
      const t = 0.10 + i * 0.065, lx = X(t), ly = Y(0.27) + Math.sin((t - 0.06) / 0.44 * Math.PI) * h * 0.045;
      g.fillStyle = "#c8a060"; g.fillRect(lx + 4, ly - 6, 3, 8); g.fillRect(lx + 22, ly - 6, 3, 8);
      g.fillStyle = cloth[i]; g.fillRect(lx, ly, 30, 40 + (i % 2) * 12);
      g.fillStyle = "rgba(0,0,0,0.08)"; g.fillRect(lx + 22, ly, 8, 40 + (i % 2) * 12);
    }
    // planters
    const planter = (px, base, pw, ph, flowerCols) => {
      g.fillStyle = "#9a6a42"; g.fillRect(px, base - ph, pw, ph);
      g.fillStyle = "#7a5030"; g.fillRect(px, base - ph, pw, 6);
      for (let i = 0; i < Math.floor(pw / 12); i++) {
        const fx = px + 8 + i * 12, fh = 22 + rnd() * 18;
        g.strokeStyle = "#4f7f3a"; g.lineWidth = 3; g.beginPath(); g.moveTo(fx, base - ph); g.lineTo(fx + (rnd() - 0.5) * 6, base - ph - fh); g.stroke();
        g.fillStyle = "#5f9345"; g.beginPath(); g.ellipse(fx - 4, base - ph - fh * 0.5, 6, 3, -0.6, 0, Math.PI * 2); g.fill();
        const col = flowerCols[Math.floor(rnd() * flowerCols.length)];
        g.fillStyle = col;
        for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; g.beginPath(); g.arc(fx + Math.cos(a) * 4, base - ph - fh + Math.sin(a) * 4, 3.5, 0, Math.PI * 2); g.fill(); }
        g.fillStyle = "#f6d24a"; g.beginPath(); g.arc(fx, base - ph - fh, 2.5, 0, Math.PI * 2); g.fill();
      }
    };
    planter(X(0.56), Y(0.86), 120, 44, ["#f4b9c8", "#ffffff", "#c49ce8"]);
    planter(X(0.76), Y(0.90), 140, 50, ["#f08585", "#f5d24c", "#ffffff"]);
    planter(X(0.10), Y(0.94), 150, 52, ["#f5d24c", "#ff9f5a", "#f4b9c8"]);
    // potted shrub
    leafyTree(X(0.36), Y(0.90), 70, "#4f7f3a", "#6a9c4c", "#8fbc66");
    g.fillStyle = "#b5653f"; g.fillRect(X(0.36) - 22, Y(0.88), 44, 30);
    butterfly_dummy: bird(X(0.62), Y(0.18), 10, "#4a5560");
  } else if (m === 4) {
    // Y2 May: suspension bridge at golden hour over the river
    g.fillStyle = grad("#6f9fd0", "#f2c27a", "#f8dca0"); g.fillRect(x, y, w, h);
    glow(X(0.50), Y(0.50), 170, "rgba(255,220,140,A)", 0.65);
    g.fillStyle = "#fff1b8"; g.beginPath(); g.arc(X(0.50), Y(0.50), 40, 0, Math.PI * 2); g.fill();
    cloud(X(0.18), Y(0.20), 34, "rgba(255,225,190,0.8)"); cloud(X(0.82), Y(0.16), 28, "rgba(255,230,200,0.75)");
    skyline(Y(0.60), "#b08a78", 30, 90, null);
    // river
    const rv = g.createLinearGradient(0, Y(0.62), 0, y + h); rv.addColorStop(0, "#d9a868"); rv.addColorStop(1, "#8a6a70");
    g.fillStyle = rv; g.fillRect(x, Y(0.62), w, h * 0.38);
    reflection(X(0.50), Y(0.65), 70, 8, "rgba(255,236,170,0.55)", 16);
    // bridge
    const deck = Y(0.66), t1 = X(0.30), t2 = X(0.70), top = Y(0.20);
    g.fillStyle = "#6e5a62";
    for (const tx of [t1, t2]) {
      g.fillRect(tx - 26, top, 52, deck - top + 30);
      g.fillStyle = "#d9a868"; // gothic arches cutouts
      g.beginPath(); g.moveTo(tx - 17, deck - 6); g.lineTo(tx - 17, top + 70); g.quadraticCurveTo(tx - 8, top + 40, tx, top + 70); g.lineTo(tx, deck - 6); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(tx + 1, deck - 6); g.lineTo(tx + 1, top + 70); g.quadraticCurveTo(tx + 9, top + 40, tx + 17, top + 70); g.lineTo(tx + 17, deck - 6); g.closePath(); g.fill();
      g.fillStyle = "#6e5a62";
      g.fillRect(tx - 30, top - 6, 60, 8);
    }
    // cables
    g.strokeStyle = "#5a4850"; g.lineWidth = 5;
    g.beginPath(); g.moveTo(x, Y(0.50)); g.quadraticCurveTo(X(0.15), Y(0.62), t1, top); g.stroke();
    g.beginPath(); g.moveTo(t1, top); g.quadraticCurveTo(X(0.50), Y(0.60), t2, top); g.stroke();
    g.beginPath(); g.moveTo(t2, top); g.quadraticCurveTo(X(0.85), Y(0.62), x + w, Y(0.50)); g.stroke();
    g.lineWidth = 2;
    const cableY = (px) => {
      if (px < t1) { const t = (px - x) / (t1 - x); return (1 - t) * (1 - t) * Y(0.50) + 2 * (1 - t) * t * Y(0.62) + t * t * top; }
      if (px < t2) { const t = (px - t1) / (t2 - t1); return (1 - t) * (1 - t) * top + 2 * (1 - t) * t * Y(0.60) + t * t * top; }
      const t = (px - t2) / (x + w - t2); return (1 - t) * (1 - t) * top + 2 * (1 - t) * t * Y(0.62) + t * t * Y(0.50);
    };
    for (let px = x + 14; px < x + w; px += 22) { g.beginPath(); g.moveTo(px, cableY(px)); g.lineTo(px, deck); g.stroke(); }
    // deck
    g.fillStyle = "#5a4850"; g.fillRect(x, deck, w, 16);
    g.fillStyle = "#7a6670"; g.fillRect(x, deck - 4, w, 5);
    // sailboat
    g.fillStyle = "#f8efe0"; g.beginPath(); g.moveTo(X(0.16), Y(0.74)); g.lineTo(X(0.16), Y(0.86)); g.lineTo(X(0.10), Y(0.86)); g.closePath(); g.fill();
    g.fillStyle = "#5a3a30"; g.fillRect(X(0.09), Y(0.86), w * 0.09, 6);
    bird(X(0.80), Y(0.30), 11, "#5a4850"); bird(X(0.86), Y(0.26), 9, "#5a4850");
  } else if (m === 5) {
    // Y2 Jun: open fire hydrant spraying on sunny street, corner-store awning
    g.fillStyle = grad("#4f9fe0", "#9fd0f0", "#dff0f6"); g.fillRect(x, y, w, h);
    glow(X(0.86), Y(0.12), 90, "rgba(255,245,190,A)", 0.6);
    g.fillStyle = "#fff3a8"; g.beginPath(); g.arc(X(0.86), Y(0.12), 28, 0, Math.PI * 2); g.fill();
    cloud(X(0.30), Y(0.14), 28, "#ffffff", "rgba(200,225,240,0.8)");
    // buildings
    brownstoneRow(x - 4, X(0.46), Y(0.76), 150, 250, ["#a35a42", "#8a4c3a", "#b06648"], { win: "#cfe6f2", litChance: 1.0, darkWin: "#cfe6f2", door: "#3a2a26" });
    // corner store
    g.fillStyle = "#d8c8a8"; g.fillRect(X(0.46), Y(0.30), w * 0.54, h * 0.46);
    g.fillStyle = "#b8a888"; g.fillRect(X(0.46), Y(0.30), w * 0.54, 10);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) { g.fillStyle = "#7fa8c4"; g.fillRect(X(0.50) + c * 84, Y(0.35) + r * 60, 50, 40); g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(X(0.50) + c * 84, Y(0.35) + r * 60, 14, 40); }
    // awning stripes
    const ax0 = X(0.46), aw = w * 0.54, ay = Y(0.56);
    for (let k = 0; k < 10; k++) { g.fillStyle = k % 2 ? "#f6f1e4" : "#d8453c"; g.fillRect(ax0 + k * aw / 10, ay, aw / 10 + 1, 34); g.beginPath(); g.arc(ax0 + (k + 0.5) * aw / 10, ay + 34, aw / 20, 0, Math.PI); g.fill(); }
    g.fillStyle = "rgba(0,0,0,0.15)"; g.fillRect(ax0, ay + 40, aw, 6);
    // storefront window & door
    g.fillStyle = "#5a7f9a"; g.fillRect(X(0.50), Y(0.66), w * 0.26, h * 0.10);
    g.fillStyle = "#3a4a3a"; g.fillRect(X(0.82), Y(0.65), 50, h * 0.11);
    // sidewalk + street
    g.fillStyle = "#b9b2a6"; g.fillRect(x, Y(0.76), w, h * 0.10);
    g.fillStyle = "#5e5e64"; g.fillRect(x, Y(0.86), w, h * 0.14);
    g.fillStyle = "#8f8a80"; g.fillRect(x, Y(0.855), w, 5);
    // hydrant
    const hx = X(0.30), hb = Y(0.85);
    g.fillStyle = "rgba(0,0,0,0.2)"; g.beginPath(); g.ellipse(hx + 14, hb + 3, 34, 6, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#d8342a"; g.fillRect(hx - 18, hb - 62, 36, 62);
    g.fillStyle = "#b02820"; g.fillRect(hx + 8, hb - 62, 10, 62);
    g.beginPath(); g.arc(hx, hb - 62, 18, Math.PI, 0); g.fill();
    g.fillStyle = "#f0c040"; g.fillRect(hx - 4, hb - 88, 8, 10);
    g.fillStyle = "#f0c040"; g.fillRect(hx - 28, hb - 50, 10, 14);
    g.fillStyle = "#f0c040"; g.fillRect(hx - 22, hb - 6, 44, 6);
    // spray from side cap
    g.fillStyle = "rgba(170,220,250,0.85)";
    g.beginPath(); g.moveTo(hx - 28, hb - 46); g.bezierCurveTo(hx - 90, hb - 70, hx - 150, hb - 20, hx - 190, hb + 10); g.lineTo(hx - 170, hb + 16); g.bezierCurveTo(hx - 130, hb - 4, hx - 80, hb - 40, hx - 28, hb - 36); g.closePath(); g.fill();
    g.fillStyle = "rgba(230,246,255,0.8)";
    for (let i = 0; i < 22; i++) { const t = rnd(); const sx = hx - 30 - t * 170, sy = hb - 44 - Math.sin(t * Math.PI) * 30 + t * 50 + (rnd() - 0.5) * 20; g.beginPath(); g.arc(sx, sy, 3 + rnd() * 4, 0, Math.PI * 2); g.fill(); }
    // kids playing
    person(X(0.62), Y(0.84), 70, "#f2c53d", true);
    person(X(0.74), Y(0.85), 62, "#4f8fd6", false);
    // wet patch
    g.fillStyle = "rgba(120,170,210,0.45)"; g.beginPath(); g.ellipse(X(0.16), Y(0.92), 110, 16, 0, 0, Math.PI * 2); g.fill();
  } else if (m === 6) {
    // Y2 Jul: city fireworks over the river, seen from a rooftop
    g.fillStyle = grad("#0e1633", "#1f2c58", "#4a3f6a"); g.fillRect(x, y, w, h);
    starField(h * 0.45, 60, "rgba(255,255,240,0.8)");
    const burst2 = (bx, by, br, col, n) => {
      const rg = g.createRadialGradient(bx, by, 2, bx, by, br * 1.4); rg.addColorStop(0, "rgba(255,230,180,0.25)"); rg.addColorStop(1, "rgba(255,230,180,0)");
      g.fillStyle = rg; g.beginPath(); g.arc(bx, by, br * 1.4, 0, Math.PI * 2); g.fill();
      g.lineCap = "round";
      for (let a = 0; a < n; a++) {
        const ang = (a / n) * Math.PI * 2;
        g.strokeStyle = col; g.lineWidth = 3;
        g.beginPath(); g.moveTo(bx + Math.cos(ang) * 8, by + Math.sin(ang) * 8); g.lineTo(bx + Math.cos(ang) * br, by + Math.sin(ang) * br); g.stroke();
        g.fillStyle = "#fff6d8"; g.beginPath(); g.arc(bx + Math.cos(ang) * (br + 4), by + Math.sin(ang) * (br + 4), 2.8, 0, Math.PI * 2); g.fill();
      }
    };
    burst2(X(0.30), Y(0.26), 70, "#ff6f6f", 18);
    burst2(X(0.62), Y(0.20), 60, "#6fd0ff", 16);
    burst2(X(0.80), Y(0.36), 44, "#ffe27a", 14);
    burst2(X(0.46), Y(0.40), 34, "#b8ff9a", 12);
    burst2(X(0.14), Y(0.44), 28, "#e0a8ff", 12);
    skyline(Y(0.62), "#0a0f22", 50, 170, "rgba(255,214,120,0.8)");
    // river
    const rv2 = g.createLinearGradient(0, Y(0.62), 0, Y(0.80)); rv2.addColorStop(0, "#14204a"); rv2.addColorStop(1, "#0a1230");
    g.fillStyle = rv2; g.fillRect(x, Y(0.62), w, h * 0.18);
    reflection(X(0.30), Y(0.64), 80, 4, "rgba(255,111,111,0.35)", 14);
    reflection(X(0.62), Y(0.64), 70, 4, "rgba(111,208,255,0.32)", 14);
    reflection(X(0.80), Y(0.65), 50, 3, "rgba(255,226,122,0.32)", 14);
    // rooftop foreground with parapet
    g.fillStyle = "#1a1620"; g.fillRect(x, Y(0.80), w, h * 0.20);
    g.fillStyle = "#2a2430"; g.fillRect(x, Y(0.78), w, 14);
    waterTower(X(0.88), Y(0.80), 60, "#241e28");
    // watching silhouettes from behind
    const watcher = (px, base, s, col) => {
      g.fillStyle = col; g.beginPath(); g.arc(px, base - s * 0.86, s * 0.17, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.moveTo(px - s * 0.26, base); g.lineTo(px - s * 0.22, base - s * 0.66); g.quadraticCurveTo(px, base - s * 0.78, px + s * 0.22, base - s * 0.66); g.lineTo(px + s * 0.26, base); g.closePath(); g.fill();
    };
    watcher(X(0.30), Y(0.98), 120, "#0c0a10");
    watcher(X(0.42), Y(0.99), 100, "#0c0a10");
    watcher(X(0.62), Y(0.98), 130, "#0c0a10");
    // raised arm
    g.strokeStyle = "#0c0a10"; g.lineWidth = 10; g.lineCap = "round"; g.beginPath(); g.moveTo(X(0.66), Y(0.80)); g.lineTo(X(0.70), Y(0.68)); g.stroke();
  } else if (m === 7) {
    // Y2 Aug: ice cream truck at night under streetlights, fireflies in the park
    g.fillStyle = grad("#0f1a3a", "#22305c", "#3a4670"); g.fillRect(x, y, w, h);
    starField(h * 0.4, 50, "rgba(255,255,240,0.75)");
    glow(X(0.14), Y(0.16), 70, "rgba(240,240,220,A)", 0.4);
    g.fillStyle = "#f2f0dc"; g.beginPath(); g.arc(X(0.14), Y(0.16), 22, 0, Math.PI * 2); g.fill();
    skyline(Y(0.52), "#18223f", 40, 130, "rgba(255,214,120,0.7)");
    // park trees
    for (const [tx, s] of [[0.08, 150], [0.90, 170], [0.76, 120]]) leafyTree(X(tx), Y(0.74), s, "#14281f", "#1c362a", "#264636");
    // ground
    g.fillStyle = "#2a3a34"; g.fillRect(x, Y(0.72), w, h * 0.28);
    g.fillStyle = "#4a4a52"; g.fillRect(x, Y(0.80), w, h * 0.20);
    streetLamp(X(0.20), Y(0.82), 210, true);
    streetLamp(X(0.84), Y(0.82), 210, true);
    // ice cream truck
    {
      const tx = X(0.52), tb = Y(0.90);
      glow(tx, tb - 70, 170, "rgba(255,220,150,A)", 0.35);
      g.fillStyle = "rgba(0,0,0,0.35)"; g.beginPath(); g.ellipse(tx, tb + 6, 150, 10, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#f4f1ea"; g.fillRect(tx - 130, tb - 120, 230, 110);
      g.beginPath(); g.moveTo(tx + 100, tb - 120); g.lineTo(tx + 130, tb - 80); g.lineTo(tx + 140, tb - 80); g.lineTo(tx + 140, tb - 10); g.lineTo(tx + 100, tb - 10); g.closePath(); g.fill();
      g.fillStyle = "#e9e2d4"; g.fillRect(tx - 130, tb - 30, 270, 20);
      // stripes
      g.fillStyle = "#f28fb0"; g.fillRect(tx - 130, tb - 124, 230, 10);
      g.fillStyle = "#7fd0e8"; g.fillRect(tx - 130, tb - 114, 230, 6);
      // serving window lit
      glow(tx - 30, tb - 80, 70, "rgba(255,230,150,A)", 0.6);
      g.fillStyle = "#ffe6a0"; g.fillRect(tx - 110, tb - 104, 150, 60);
      g.fillStyle = "#d8453c"; g.fillRect(tx - 116, tb - 110, 162, 8);
      // awning over window
      for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? "#f6f1e4" : "#e86a8a"; g.fillRect(tx - 116 + k * 20, tb - 110, 20, 12); }
      // cone sign on roof
      g.fillStyle = "#d9a05a"; g.beginPath(); g.moveTo(tx - 10, tb - 124); g.lineTo(tx + 10, tb - 124); g.lineTo(tx, tb - 160); g.closePath(); g.fill();
      g.fillStyle = "#f7a8c4"; g.beginPath(); g.arc(tx, tb - 130, 13, Math.PI, 0); g.fill();
      g.fillStyle = "#fff4f8"; g.beginPath(); g.arc(tx + 4, tb - 136, 6, 0, Math.PI * 2); g.fill();
      // cab window
      g.fillStyle = "#9fd0ea"; g.beginPath(); g.moveTo(tx + 104, tb - 112); g.lineTo(tx + 126, tb - 82); g.lineTo(tx + 104, tb - 82); g.closePath(); g.fill();
      g.fillStyle = "#ffe08a"; g.fillRect(tx + 134, tb - 50, 6, 10);
      // wheels
      for (const wx of [tx - 86, tx + 96]) { g.fillStyle = "#15151a"; g.beginPath(); g.arc(wx, tb - 6, 20, 0, Math.PI * 2); g.fill(); g.fillStyle = "#9a9aa2"; g.beginPath(); g.arc(wx, tb - 6, 9, 0, Math.PI * 2); g.fill(); }
    }
    // customers
    person(X(0.30), Y(0.92), 64, "#2a2438", false);
    person(X(0.36), Y(0.94), 50, "#3a2c3a", true);
    // fireflies
    for (let i = 0; i < 26; i++) {
      const fx = x + rnd() * w, fy = Y(0.50) + rnd() * h * 0.30;
      glow(fx, fy, 12, "rgba(220,255,120,A)", 0.7);
      g.fillStyle = "#e8ff9a"; g.beginPath(); g.arc(fx, fy, 2.6, 0, Math.PI * 2); g.fill();
    }
  } else if (m === 8) {
    // Y2 Sep: subway entrance, amber city tree, back-to-school banners (abstract)
    g.fillStyle = grad("#8fb4d4", "#c9d8e0", "#eadfc8"); g.fillRect(x, y, w, h);
    cloud(X(0.20), Y(0.14), 28, "rgba(255,255,255,0.85)");
    // building facade
    g.fillStyle = "#a8704e"; g.fillRect(x, Y(0.10), w, h * 0.66);
    g.fillStyle = "#8a5a3e"; g.fillRect(x, Y(0.10), w, 10);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 7; c++) {
      const wx = x + 24 + c * 96, wy = Y(0.15) + r * 70;
      g.fillStyle = "#4a3a34"; g.fillRect(wx - 3, wy - 3, 52, 52);
      g.fillStyle = (c + r) % 3 === 0 ? "#f0d9a0" : "#7f9cb4"; g.fillRect(wx, wy, 46, 46);
    }
    // banners between windows (abstract stripes/shapes, no text)
    for (const [bx, col] of [[0.30, "#d8453c"], [0.66, "#2f6fb0"]]) {
      g.fillStyle = col; g.beginPath(); g.moveTo(X(bx), Y(0.30)); g.lineTo(X(bx) + 70, Y(0.30)); g.lineTo(X(bx) + 70, Y(0.50)); g.lineTo(X(bx) + 35, Y(0.46)); g.lineTo(X(bx), Y(0.50)); g.closePath(); g.fill();
      g.fillStyle = "#f6e7b0"; g.fillRect(X(bx) + 12, Y(0.34), 46, 6); g.fillRect(X(bx) + 18, Y(0.38), 34, 5);
      g.fillStyle = "#f6e7b0"; g.beginPath(); g.arc(X(bx) + 35, Y(0.43), 6, 0, Math.PI * 2); g.fill();
    }
    // sidewalk
    g.fillStyle = "#b3aca0"; g.fillRect(x, Y(0.76), w, h * 0.24);
    g.strokeStyle = "rgba(80,70,60,0.25)"; g.lineWidth = 2;
    for (let k = 0; k < 8; k++) { g.beginPath(); g.moveTo(x + k * 90, Y(0.76)); g.lineTo(x + k * 90 - 30, y + h); g.stroke(); }
    // amber tree
    leafyTree(X(0.16), Y(0.84), 230, "#c8782a", "#e0962f", "#f2bc4a");
    // subway entrance
    {
      const sx = X(0.60), sb = Y(0.92), sw = 230;
      g.fillStyle = "#2a2e34"; g.fillRect(sx - sw / 2, sb - 30, sw, 30);
      g.fillStyle = "#1a1d22"; g.beginPath(); g.moveTo(sx - sw / 2 + 14, sb - 6); g.lineTo(sx + sw / 2 - 14, sb - 6); g.lineTo(sx + sw / 2 - 40, sb - 30 + 4); g.lineTo(sx - sw / 2 + 40, sb - 30 + 4); g.closePath(); g.fill();
      // steps
      g.fillStyle = "#6a6e74";
      for (let k = 0; k < 4; k++) g.fillRect(sx - sw / 2 + 30 + k * 6, sb - 8 - k * 5, sw - 60 - k * 12, 4);
      // railings
      g.strokeStyle = "#2f6b4a"; g.lineWidth = 6; g.lineCap = "round";
      g.beginPath(); g.moveTo(sx - sw / 2, sb); g.lineTo(sx - sw / 2, sb - 70); g.lineTo(sx + sw / 2, sb - 70); g.lineTo(sx + sw / 2, sb); g.stroke();
      g.lineWidth = 3; for (let k = 1; k < 12; k++) { const rx = sx - sw / 2 + k * sw / 12; g.beginPath(); g.moveTo(rx, sb - 70); g.lineTo(rx, sb - 30); g.stroke(); }
      // globe lamps
      for (const gx of [sx - sw / 2, sx + sw / 2]) {
        g.fillStyle = "#2f6b4a"; g.fillRect(gx - 4, sb - 120, 8, 52);
        glow(gx, sb - 128, 34, "rgba(190,255,170,A)", 0.55);
        g.fillStyle = "#9be08a"; g.beginPath(); g.arc(gx, sb - 128, 14, 0, Math.PI * 2); g.fill();
      }
    }
    // school kids with backpacks
    person(X(0.40), Y(0.92), 70, "#3f5f8a", true);
    g.fillStyle = "#d8453c"; g.fillRect(X(0.40) - 16, Y(0.92) - 50, 10, 22);
    person(X(0.90), Y(0.94), 64, "#c8842a", false);
    g.fillStyle = "#3f8a5a"; g.fillRect(X(0.90) + 6, Y(0.94) - 46, 10, 20);
    // falling leaves
    for (let i = 0; i < 18; i++) {
      g.save(); g.translate(x + rnd() * w, Y(0.40) + rnd() * h * 0.5); g.rotate(rnd() * 3);
      g.fillStyle = rnd() > 0.5 ? "#e0962f" : "#c8782a"; g.beginPath(); g.ellipse(0, 0, 8, 4, 0, 0, Math.PI * 2); g.fill(); g.restore();
    }
  } else if (m === 9) {
    // Y2 Oct: stoop with jack-o'-lanterns, falling leaves, full moon between buildings
    g.fillStyle = grad("#1c2144", "#3a3560", "#6a4a6a"); g.fillRect(x, y, w, h);
    starField(h * 0.5, 45, "rgba(255,245,220,0.75)");
    // buildings left & right framing moon
    g.fillStyle = "#15162a"; g.fillRect(x, Y(0.08), w * 0.34, h * 0.92);
    g.fillRect(X(0.66), Y(0.04), w * 0.34, h * 0.96);
    glow(X(0.50), Y(0.26), 130, "rgba(255,225,160,A)", 0.5);
    g.fillStyle = "#fbe6b0"; g.beginPath(); g.arc(X(0.50), Y(0.26), 48, 0, Math.PI * 2); g.fill();
    g.fillStyle = "rgba(215,185,125,0.35)"; g.beginPath(); g.arc(X(0.48), Y(0.24), 9, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(X(0.53), Y(0.30), 6, 0, Math.PI * 2); g.fill();
    // fire escapes on side buildings
    g.strokeStyle = "#2a2a40"; g.lineWidth = 3;
    for (const fx of [0.06, 0.76]) for (let r = 0; r < 4; r++) {
      const fy = Y(0.16) + r * 62;
      g.strokeRect(X(fx), fy, 110, 8);
      g.beginPath(); g.moveTo(X(fx) + 10, fy + 8); g.lineTo(X(fx) + 90, fy + 60); g.stroke();
    }
    g.fillStyle = "rgba(255,200,110,0.8)";
    for (const fx of [0.10, 0.22, 0.80, 0.92]) for (let r = 0; r < 4; r++) if (rnd() > 0.4) g.fillRect(X(fx), Y(0.20) + r * 62, 16, 22);
    // middle brownstone with stoop
    g.fillStyle = "#6e4436"; g.fillRect(X(0.34), Y(0.44), w * 0.32, h * 0.56);
    g.fillStyle = "#3a2a26"; g.fillRect(X(0.33), Y(0.43), w * 0.34, 10);
    for (let c = 0; c < 2; c++) { glow(X(0.40 + c * 0.14) + 12, Y(0.52), 34, "rgba(255,200,110,A)", 0.4); g.fillStyle = "#ffd27a"; g.fillRect(X(0.40 + c * 0.14), Y(0.48), 26, 34); }
    g.fillStyle = "#2e2230"; g.fillRect(X(0.47), Y(0.60), 40, 60);
    // stoop steps
    g.fillStyle = "#8a7a6a";
    for (let k = 0; k < 5; k++) g.fillRect(X(0.40) - k * 8, Y(0.72) + k * 22, w * 0.20 + k * 16, 22);
    g.fillStyle = "#2c2420"; g.fillRect(X(0.39), Y(0.66), 4, 70);
    // sidewalk
    g.fillStyle = "#4a4656"; g.fillRect(x, Y(0.94), w, h * 0.06);
    const jack = (px, py, s) => {
      glow(px, py, s * 2.2, "rgba(255,160,60,A)", 0.55);
      g.fillStyle = "#c8551c"; g.beginPath(); g.ellipse(px, py, s * 1.2, s * 0.92, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#e8742a"; g.beginPath(); g.ellipse(px, py, s * 0.8, s * 0.9, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#4f6332"; g.fillRect(px - 3, py - s - 7, 6, 10);
      g.fillStyle = "#ffe27a";
      g.beginPath(); g.moveTo(px - s * 0.55, py - s * 0.15); g.lineTo(px - s * 0.2, py - s * 0.15); g.lineTo(px - s * 0.38, py - s * 0.5); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(px + s * 0.2, py - s * 0.15); g.lineTo(px + s * 0.55, py - s * 0.15); g.lineTo(px + s * 0.38, py - s * 0.5); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(px - s * 0.6, py + s * 0.2); g.lineTo(px - s * 0.3, py + s * 0.45); g.lineTo(px, py + s * 0.22); g.lineTo(px + s * 0.3, py + s * 0.45); g.lineTo(px + s * 0.6, py + s * 0.2); g.lineTo(px + s * 0.3, py + s * 0.3); g.lineTo(px, py + s * 0.12); g.lineTo(px - s * 0.3, py + s * 0.3); g.closePath(); g.fill();
    };
    jack(X(0.36), Y(0.80), 22);
    jack(X(0.64), Y(0.86), 26);
    jack(X(0.30), Y(0.93), 28);
    jack(X(0.70), Y(0.94), 24);
    jack(X(0.50), Y(0.95), 20);
    // falling leaves
    for (let i = 0; i < 26; i++) {
      g.save(); g.translate(x + rnd() * w, y + rnd() * h); g.rotate(rnd() * 3);
      g.fillStyle = ["#d98436", "#c45232", "#e0a43b"][Math.floor(rnd() * 3)]; g.beginPath(); g.ellipse(0, 0, 8, 4, 0, 0, Math.PI * 2); g.fill(); g.restore();
    }
  } else if (m === 10) {
    // Y2 Nov: parade-style balloons over avenue rooftops, crisp gray-blue sky
    g.fillStyle = grad("#7f9cbd", "#a9c0d6", "#d3dde6"); g.fillRect(x, y, w, h);
    cloud(X(0.12), Y(0.40), 30, "rgba(255,255,255,0.75)");
    cloud(X(0.90), Y(0.52), 26, "rgba(255,255,255,0.7)");
    // balloons
    const balloon = (cx, cy, s, body, belly, kind) => {
      // strings
      g.strokeStyle = "rgba(60,70,90,0.6)"; g.lineWidth = 1.8;
      for (const k of [-0.6, -0.2, 0.2, 0.6]) { g.beginPath(); g.moveTo(cx + k * s, cy + s * 0.55); g.lineTo(cx + k * s * 0.5, cy + s * 1.9); g.stroke(); }
      g.fillStyle = body;
      if (kind === "star") {
        g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? s * 0.45 : s; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.closePath(); g.fill();
      } else if (kind === "cat") {
        g.beginPath(); g.ellipse(cx, cy + s * 0.1, s * 0.8, s * 0.62, 0, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.arc(cx + s * 0.55, cy - s * 0.35, s * 0.42, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.moveTo(cx + s * 0.3, cy - s * 0.6); g.lineTo(cx + s * 0.38, cy - s * 1.0); g.lineTo(cx + s * 0.55, cy - s * 0.7); g.closePath(); g.fill();
        g.beginPath(); g.moveTo(cx + s * 0.62, cy - s * 0.72); g.lineTo(cx + s * 0.82, cy - s * 0.98); g.lineTo(cx + s * 0.9, cy - s * 0.55); g.closePath(); g.fill();
        g.beginPath(); g.moveTo(cx - s * 0.75, cy); g.quadraticCurveTo(cx - s * 1.3, cy - s * 0.3, cx - s * 1.1, cy - s * 0.8); g.lineTo(cx - s * 0.95, cy - s * 0.7); g.quadraticCurveTo(cx - s * 1.1, cy - s * 0.2, cx - s * 0.7, cy + s * 0.15); g.closePath(); g.fill();
        g.fillStyle = belly; g.beginPath(); g.ellipse(cx, cy + s * 0.3, s * 0.45, s * 0.28, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#2a2a30"; g.beginPath(); g.arc(cx + s * 0.66, cy - s * 0.4, 3.5, 0, Math.PI * 2); g.fill();
      } else {
        g.beginPath(); g.ellipse(cx, cy, s * 1.15, s * 0.62, 0, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.arc(cx + s * 0.95, cy - s * 0.35, s * 0.42, 0, Math.PI * 2); g.fill();
        g.fillStyle = belly; g.beginPath(); g.ellipse(cx - s * 0.1, cy + s * 0.2, s * 0.6, s * 0.25, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#2a2a30"; g.beginPath(); g.arc(cx + s * 1.05, cy - s * 0.42, 3.5, 0, Math.PI * 2); g.fill();
      }
      g.fillStyle = "rgba(255,255,255,0.28)"; g.beginPath(); g.ellipse(cx - s * 0.35, cy - s * 0.25, s * 0.3, s * 0.12, -0.4, 0, Math.PI * 2); g.fill();
    };
    balloon(X(0.26), Y(0.28), 62, "#e8554f", "#f6a09a", "cat");
    balloon(X(0.58), Y(0.20), 54, "#f2c53d", "#f9e39a", "star");
    balloon(X(0.80), Y(0.36), 58, "#4f8fd6", "#a8cdf0", "fish");
    // avenue rooftops
    const roofs = [[0.00, 0.16, 0.66, "#6e6258"], [0.16, 0.14, 0.74, "#8a5a48"], [0.30, 0.18, 0.62, "#5e6670"], [0.48, 0.15, 0.72, "#7a5244"], [0.63, 0.17, 0.64, "#6a6a62"], [0.80, 0.20, 0.70, "#8a6248"]];
    for (const [rx, rw, ry, col] of roofs) {
      g.fillStyle = col; g.fillRect(X(rx), Y(ry), w * rw + 2, h);
      g.fillStyle = "rgba(0,0,0,0.15)"; g.fillRect(X(rx) + w * rw * 0.75, Y(ry), w * rw * 0.25, h);
      g.fillStyle = "#c9bfb2"; g.fillRect(X(rx) - 2, Y(ry) - 6, w * rw + 6, 7);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) { g.fillStyle = "#3d4a5c"; g.fillRect(X(rx) + 16 + c * 44, Y(ry) + 22 + r * 44, 24, 30); }
    }
    waterTower(X(0.38), Y(0.62), 54, "#6a4a38");
    waterTower(X(0.72), Y(0.64), 46, "#6a4a38");
    // avenue at bottom with crowd hints
    g.fillStyle = "#4e525a"; g.fillRect(x, Y(0.92), w, h * 0.08);
    for (let i = 0; i < 40; i++) { g.fillStyle = ["#d8453c", "#f2c53d", "#3f5f8a", "#3f8a5a"][i % 4]; g.beginPath(); g.arc(x + rnd() * w, Y(0.94) + rnd() * 14, 4, 0, Math.PI * 2); g.fill(); }
  } else {
    // Y2 Dec: snowy apartment window view, holiday lights strung across fire escapes
    g.fillStyle = grad("#2a3f6a", "#5a78a0", "#a9c2da"); g.fillRect(x, y, w, h);
    starField(h * 0.4, 40, "rgba(255,255,240,0.75)");
    g.fillStyle = "#f4f2de"; g.beginPath(); g.arc(X(0.50), Y(0.16), 22, 0, Math.PI * 2); g.fill();
    // opposite buildings
    g.fillStyle = "#5a4a52"; g.fillRect(X(0.08), Y(0.22), w * 0.36, h * 0.78);
    g.fillStyle = "#6a5248"; g.fillRect(X(0.56), Y(0.16), w * 0.38, h * 0.84);
    g.fillStyle = "#e6eef5"; g.fillRect(X(0.08), Y(0.21), w * 0.36, 8); g.fillRect(X(0.56), Y(0.15), w * 0.38, 8);
    for (const [bx, by, cols] of [[0.08, 0.22, 3], [0.56, 0.16, 3]]) {
      for (let r = 0; r < 5; r++) for (let c = 0; c < cols; c++) {
        const wx = X(bx) + 22 + c * 74, wy = Y(by) + 26 + r * 64;
        const lit = rnd() > 0.4;
        if (lit) glow(wx + 20, wy + 22, 34, "rgba(255,205,110,A)", 0.35);
        g.fillStyle = lit ? "#ffd27a" : "#2e3450"; g.fillRect(wx, wy, 40, 46);
      }
    }
    // fire escapes
    g.strokeStyle = "#2a2630"; g.lineWidth = 4;
    for (const [fx, fy0] of [[0.12, 0.30], [0.62, 0.26]]) {
      for (let r = 0; r < 4; r++) {
        const fy = Y(fy0) + r * 70;
        g.strokeRect(X(fx), fy, 170, 10);
        for (let k = 0; k < 8; k++) { g.beginPath(); g.moveTo(X(fx) + 8 + k * 22, fy); g.lineTo(X(fx) + 8 + k * 22, fy + 10); g.stroke(); }
        g.lineWidth = 3; g.beginPath(); g.moveTo(X(fx) + 20, fy + 10); g.lineTo(X(fx) + 140, fy + 68); g.stroke(); g.lineWidth = 4;
        g.fillStyle = "#eef3f8"; g.fillRect(X(fx), fy - 4, 170, 5);
      }
    }
    // holiday lights strung across between buildings
    const cols = ["#ff5a5a", "#ffd84a", "#5ad0ff", "#7be07b", "#ff9ad0"];
    for (const [y0, sag] of [[0.34, 0.08], [0.56, 0.07]]) {
      g.strokeStyle = "#2a2630"; g.lineWidth = 2;
      g.beginPath(); g.moveTo(X(0.36), Y(y0)); g.quadraticCurveTo(X(0.50), Y(y0 + sag * 2), X(0.64), Y(y0)); g.stroke();
      for (let i = 0; i <= 12; i++) {
        const t = i / 12, lx = X(0.36) + t * (X(0.64) - X(0.36));
        const ly = (1 - t) * (1 - t) * Y(y0) + 2 * (1 - t) * t * Y(y0 + sag * 2) + t * t * Y(y0);
        glow(lx, ly + 8, 14, "rgba(255,230,160,A)", 0.45);
        g.strokeStyle = "#2a2630"; g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx, ly + 5); g.stroke();
        g.fillStyle = cols[i % 5]; g.beginPath(); g.ellipse(lx, ly + 9, 4, 6, 0, 0, Math.PI * 2); g.fill();
      }
    }
    // foreground window frame (inside view)
    g.fillStyle = "#3e2e26";
    g.fillRect(x, y, w, 22); g.fillRect(x, y + h - 34, w, 34);
    g.fillRect(x, y, 26, h); g.fillRect(x + w - 26, y, 26, h);
    g.fillRect(X(0.5) - 7, y, 14, h);
    g.fillRect(x, Y(0.5) - 6, w, 12);
    g.fillStyle = "#5a4438"; g.fillRect(x, y + h - 40, w, 8);
    // snow on sill
    g.fillStyle = "#eef3f8"; g.beginPath(); g.moveTo(x, y + h - 34); for (let px = 0; px <= w; px += 20) g.lineTo(x + px, y + h - 38 - Math.abs(Math.sin(px * 0.05)) * 6); g.lineTo(x + w, y + h - 34); g.closePath(); g.fill();
    // small plant on sill
    g.fillStyle = "#b5533a"; g.fillRect(X(0.12), y + h - 62, 34, 26);
    leafyTree(X(0.12) + 17, y + h - 60, 40, "#2f6b3a", "#3f8448", "#5aa35a");
    snowfall(60, h, "rgba(255,255,255,0.85)");
  }
  } else
  if (m === 0) {
    // January: Crisp snowy hills & pines + falling snow, frosted fence, cabin with smoke, sun halo
    g.fillStyle = grad("#7fa4c4", "#c6d9e8", "#e9eff2"); g.fillRect(x, y, w, h);
    glow(X(0.78), Y(0.24), 110, "rgba(255,250,230,A)", 0.55);
    g.fillStyle = "rgba(255,252,240,0.9)"; g.beginPath(); g.arc(X(0.78), Y(0.24), 34, 0, Math.PI * 2); g.fill();
    cloud(X(0.25), Y(0.16), 30, "rgba(255,255,255,0.75)");
    layer(h * 0.50, 30, 0.007, 1.7, "#cddbe7", "rgba(255,255,255,0.35)");
    layer(h * 0.60, 22, 0.008, 0.4, "#bfd1df", "rgba(255,255,255,0.30)");
    for (const [fx, fy, sc] of [[0.40,0.62,50],[0.46,0.63,42],[0.90,0.60,46]]) pine(X(fx), Y(fy), sc, "#7f9a98", "#dfe9ef");
    layer(h * 0.72, 18, 0.010, 2.1, "#e6edf2", null);
    house(X(0.50), Y(0.80), 78, "#6b4a33", "#4a3326", { logs: true, snowRoof: "#f4f8fb", smoke: "rgba(225,230,236,A)", win: "#ffd27a", glow: true });
    for (const [fx, fy, sc] of [[0.14,0.84,115],[0.26,0.88,95],[0.70,0.82,105],[0.84,0.88,125]]) pine(X(fx), Y(fy), sc, "#304b44", "#e8f0f5");
    layer(h * 0.92, 8, 0.012, 0.3, "#c9d8e4", null);
    fence(X(0.02), X(0.36), Y(0.97), 44, "#6e5a48", "#f6fafc");
    snowfall(70, h, "rgba(255,255,255,0.85)");
  } else if (m === 1) {
    // February: winter sunset over frozen lake + skaters, ice cracks, reeds, sky reflection
    g.fillStyle = grad("#4d3f64", "#c97a7e", "#f0bf8a"); g.fillRect(x, y, w, h);
    glow(X(0.50), Y(0.52), 130, "rgba(255,220,170,A)", 0.55);
    g.fillStyle = "#fce4b4"; g.beginPath(); g.arc(X(0.50), Y(0.52), 42, 0, Math.PI * 2); g.fill();
    cloud(X(0.18), Y(0.22), 34, "rgba(120,90,120,0.55)"); cloud(X(0.82), Y(0.30), 28, "rgba(150,100,120,0.5)");
    layer(h * 0.56, 26, 0.007, 2.6, "#6d5c78", "rgba(240,190,160,0.25)");
    for (const [fx, fy, sc] of [[0.08,0.60,44],[0.14,0.61,36],[0.88,0.60,42]]) pine(X(fx), Y(fy), sc, "#4a3d58");
    hill(h * 0.60, 20, 0.009, 1.1, "#5c4d68");
    g.fillStyle = grad("#b88e9b", "#8a7894"); g.fillRect(x, Y(0.64), w, h * 0.36);
    // sky reflection band
    const rg = g.createLinearGradient(0, Y(0.64), 0, y + h); rg.addColorStop(0, "rgba(240,191,138,0.45)"); rg.addColorStop(1, "rgba(240,191,138,0)");
    g.fillStyle = rg; g.fillRect(X(0.30), Y(0.64), w * 0.40, h * 0.36);
    reflection(X(0.50), Y(0.67), w * 0.22, 7, "rgba(252,228,180,0.5)", 17);
    // ice cracks
    g.strokeStyle = "rgba(255,252,248,0.92)"; g.lineWidth = 4; g.lineCap = "round";
    for (const [sx, sy, segs] of [[0.12,0.74,4],[0.70,0.70,3],[0.30,0.92,4],[0.82,0.86,3]]) {
      let cx = X(sx), cy = Y(sy); g.beginPath(); g.moveTo(cx, cy);
      for (let k = 0; k < segs; k++) { cx += 18 + rnd() * 30; cy += (rnd() - 0.5) * 22; g.lineTo(cx, cy); }
      g.stroke();
    }
    // skaters (Pass 2: larger, scarves, motion streaks)
    const skater = (px, py, s, coat, scarf, hat) => {
      g.lineCap = "round";
      g.strokeStyle = "rgba(255,245,235,0.6)"; g.lineWidth = 3;
      for (const [dy, len] of [[-0.62, 0.55], [-0.42, 0.75], [-0.22, 0.45]]) { g.beginPath(); g.moveTo(px - s * 0.55, py + s * dy); g.lineTo(px - s * (0.55 + len), py + s * dy); g.stroke(); }
      g.fillStyle = "rgba(40,30,50,0.18)"; g.beginPath(); g.ellipse(px + s * 0.1, py + 3, s * 0.55, s * 0.06, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = coat; g.fillStyle = coat; g.lineWidth = s * 0.15;
      // legs in stride
      g.beginPath(); g.moveTo(px + s * 0.12, py - s * 0.42); g.lineTo(px - s * 0.34, py - s * 0.04); g.stroke();
      g.beginPath(); g.moveTo(px + s * 0.12, py - s * 0.42); g.lineTo(px + s * 0.42, py - s * 0.12); g.stroke();
      // skates
      g.strokeStyle = "#e6eef6"; g.lineWidth = Math.max(3, s * 0.05);
      g.beginPath(); g.moveTo(px - s * 0.48, py); g.lineTo(px - s * 0.18, py); g.stroke();
      g.beginPath(); g.moveTo(px + s * 0.30, py - s * 0.08); g.lineTo(px + s * 0.60, py - s * 0.08); g.stroke();
      // torso leaning forward
      g.strokeStyle = coat; g.lineWidth = s * 0.26;
      g.beginPath(); g.moveTo(px + s * 0.12, py - s * 0.40); g.lineTo(px - s * 0.02, py - s * 0.80); g.stroke();
      // arms
      g.lineWidth = s * 0.12;
      g.beginPath(); g.moveTo(px + s * 0.02, py - s * 0.70); g.lineTo(px + s * 0.46, py - s * 0.62); g.stroke();
      g.beginPath(); g.moveTo(px + s * 0.02, py - s * 0.70); g.lineTo(px - s * 0.40, py - s * 0.56); g.stroke();
      g.fillStyle = coat; g.beginPath(); g.arc(px + s * 0.48, py - s * 0.62, s * 0.07, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(px - s * 0.42, py - s * 0.56, s * 0.07, 0, Math.PI * 2); g.fill();
      // head + hat
      g.fillStyle = "#f0c9a8"; g.beginPath(); g.arc(px - s * 0.06, py - s * 0.98, s * 0.15, 0, Math.PI * 2); g.fill();
      g.fillStyle = hat; g.beginPath(); g.arc(px - s * 0.06, py - s * 1.01, s * 0.16, Math.PI, 0); g.fill();
      g.fillRect(px - s * 0.24, py - s * 1.02, s * 0.36, s * 0.05);
      g.beginPath(); g.arc(px - s * 0.06, py - s * 1.17, s * 0.05, 0, Math.PI * 2); g.fill();
      // scarf with trailing tail
      g.fillStyle = scarf; g.fillRect(px - s * 0.18, py - s * 0.86, s * 0.26, s * 0.09);
      g.beginPath(); g.moveTo(px - s * 0.14, py - s * 0.84); g.quadraticCurveTo(px - s * 0.40, py - s * 0.80, px - s * 0.62, py - s * 0.66); g.lineTo(px - s * 0.56, py - s * 0.58); g.quadraticCurveTo(px - s * 0.36, py - s * 0.70, px - s * 0.08, py - s * 0.76); g.closePath(); g.fill();
    };
    skater(X(0.38), Y(0.83), 96, "#2b4a78", "#e0483c", "#f2f0ea");
    skater(X(0.66), Y(0.87), 82, "#7a3450", "#f2c53d", "#3a2c44");
    g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 2;
    g.beginPath(); g.moveTo(X(0.30), Y(0.805)); g.quadraticCurveTo(X(0.33), Y(0.81), X(0.37), Y(0.80)); g.stroke();
    hill(h * 0.90, 10, 0.012, 3.0, "#3b3144");
    // reed silhouettes foreground
    g.strokeStyle = "#2a2230"; g.lineWidth = 3; g.lineCap = "round";
    for (const bx of [0.04, 0.10, 0.93]) {
      for (let k = 0; k < 5; k++) {
        const rx = X(bx) + k * 7, lean = (rnd() - 0.5) * 26, top = Y(0.70) + rnd() * 30;
        g.beginPath(); g.moveTo(rx, y + h); g.quadraticCurveTo(rx + lean * 0.4, (y + h + top) / 2, rx + lean, top); g.stroke();
        g.fillStyle = "#3a2a2a"; g.beginPath(); g.ellipse(rx + lean, top + 8, 3.5, 12, lean * 0.01, 0, Math.PI * 2); g.fill();
      }
    }
  } else if (m === 2) {
    // March: spring hills + budding trees, winding path, puffy clouds, kite
    g.fillStyle = grad("#8ec1dc", "#d4e8ee", "#eef3e6"); g.fillRect(x, y, w, h);
    glow(X(0.86), Y(0.14), 90, "rgba(255,250,210,A)", 0.6);
    g.fillStyle = "#fff6c8"; g.beginPath(); g.arc(X(0.86), Y(0.14), 28, 0, Math.PI * 2); g.fill();
    cloud(X(0.27), Y(0.21), 34, "#ffffff", "rgba(190,210,222,0.8)");
    cloud(X(0.62), Y(0.27), 28, "#ffffff", "rgba(190,210,222,0.8)");
    layer(h * 0.50, 26, 0.006, 2.4, "#a9c79a", "rgba(235,245,230,0.45)");
    layer(h * 0.60, 22, 0.007, 0.2, "#87ad74", "rgba(220,236,210,0.3)");
    hill(h * 0.75, 18, 0.010, 1.9, "#699357");
    // winding path
    g.fillStyle = "#d9c49a";
    g.beginPath(); g.moveTo(X(0.44), Y(0.66)); g.quadraticCurveTo(X(0.62), Y(0.76), X(0.40), Y(0.86)); g.quadraticCurveTo(X(0.26), Y(0.94), X(0.50), y + h);
    g.lineTo(X(0.62), y + h); g.quadraticCurveTo(X(0.40), Y(0.94), X(0.54), Y(0.86)); g.quadraticCurveTo(X(0.74), Y(0.76), X(0.48), Y(0.66)); g.closePath(); g.fill();
    leafyTree(X(0.20), Y(0.80), 110, "#5f8a48", "#7ba65b", "#a6c984", "#f3c6d6");
    leafyTree(X(0.78), Y(0.76), 100, "#5f8a48", "#7ba65b", "#a6c984", "#f3c6d6");
    leafyTree(X(0.90), Y(0.84), 70, "#557f40", "#6f9c52", "#9cc27a");
    hill(h * 0.93, 6, 0.012, 0.5, "#557f3f");
    grassTufts(Y(0.86), y + h - 4, 26, "#4c7438");
    // kite
    const kx = X(0.50), ky = Y(0.36), ks = 30;
    g.fillStyle = "#e8554f"; g.beginPath(); g.moveTo(kx, ky - ks); g.lineTo(kx + ks * 0.7, ky); g.lineTo(kx, ky + ks); g.lineTo(kx - ks * 0.7, ky); g.closePath(); g.fill();
    g.fillStyle = "#f6c945"; g.beginPath(); g.moveTo(kx, ky - ks); g.lineTo(kx + ks * 0.7, ky); g.lineTo(kx, ky); g.closePath(); g.fill();
    g.fillStyle = "#4f8fd6"; g.beginPath(); g.moveTo(kx, ky); g.lineTo(kx + ks * 0.7, ky); g.lineTo(kx, ky + ks); g.closePath(); g.fill();
    g.strokeStyle = "rgba(70,60,50,0.7)"; g.lineWidth = 2;
    g.beginPath(); g.moveTo(kx, ky + ks); g.quadraticCurveTo(kx - 30, ky + 70, kx - 10, ky + 110); g.quadraticCurveTo(kx + 10, ky + 140, kx - 20, ky + 170); g.stroke();
    for (let i = 1; i <= 4; i++) { g.fillStyle = i % 2 ? "#e8554f" : "#f6c945"; g.beginPath(); g.arc(kx - 18 + Math.sin(i * 1.5) * 14, ky + ks + i * 34, 4.5, 0, Math.PI * 2); g.fill(); }
    bird(X(0.12), Y(0.34), 10, "#4a5560"); bird(X(0.17), Y(0.30), 8, "#4a5560");
  } else if (m === 3) {
    // April: cherry blossom branch + second branch, drifting petals, distant pond with blossom trees
    g.fillStyle = grad("#a9cde4", "#dcebf4", "#f5eae8"); g.fillRect(x, y, w, h);
    layer(h * 0.62, 14, 0.006, 2.0, "#b3cba8", "rgba(245,240,236,0.5)");
    // pond
    g.fillStyle = "#8fb9cf"; g.beginPath(); g.ellipse(X(0.52), Y(0.80), w * 0.30, h * 0.10, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(X(0.36), Y(0.79), w * 0.12, 3); g.fillRect(X(0.56), Y(0.83), w * 0.10, 3);
    leafyTree(X(0.30), Y(0.76), 80, "#d98aa4", "#efaec2", "#fbd6e0");
    leafyTree(X(0.74), Y(0.75), 90, "#d98aa4", "#efaec2", "#fbd6e0");
    leafyTree(X(0.86), Y(0.78), 60, "#cf819c", "#e8a4ba", "#f8cdd9");
    hill(h * 0.86, 10, 0.008, 0.8, "#94b58c");
    hill(h * 0.95, 6, 0.011, 2.2, "#7ea077");
    // main branch
    g.strokeStyle = "#5a3d31"; g.lineCap = "round"; g.lineWidth = 11;
    g.beginPath(); g.moveTo(x - 10, Y(0.36)); g.quadraticCurveTo(X(0.34), Y(0.26), X(0.72), Y(0.42)); g.stroke();
    g.lineWidth = 6;
    g.beginPath(); g.moveTo(X(0.32), Y(0.31)); g.quadraticCurveTo(X(0.46), Y(0.16), X(0.62), Y(0.18)); g.stroke();
    // second branch from right
    g.lineWidth = 9;
    g.beginPath(); g.moveTo(x + w + 10, Y(0.12)); g.quadraticCurveTo(X(0.84), Y(0.14), X(0.70), Y(0.26)); g.stroke();
    g.lineWidth = 5;
    g.beginPath(); g.moveTo(X(0.84), Y(0.15)); g.quadraticCurveTo(X(0.82), Y(0.26), X(0.76), Y(0.32)); g.stroke();
    const blossom = (bx, by, r) => {
      for (let k = 0; k < 5; k++) {
        const a = k / 5 * Math.PI * 2 - Math.PI / 2;
        g.save(); g.translate(bx + Math.cos(a) * r * 0.52, by + Math.sin(a) * r * 0.52); g.rotate(a);
        g.fillStyle = "#f6bfd0"; g.beginPath(); g.ellipse(0, 0, r * 0.52, r * 0.36, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#fde3ea"; g.beginPath(); g.ellipse(r * 0.12, -r * 0.06, r * 0.26, r * 0.16, 0, 0, Math.PI * 2); g.fill();
        g.restore();
      }
      g.fillStyle = "#fff6f8"; g.beginPath(); g.arc(bx, by, r * 0.2, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#d9607f"; g.beginPath(); g.arc(bx, by, r * 0.09, 0, Math.PI * 2); g.fill();
    };
    const blossoms = [[0.14,0.33],[0.24,0.29],[0.34,0.28],[0.44,0.22],[0.54,0.18],[0.62,0.19],[0.48,0.34],[0.58,0.38],[0.68,0.41],[0.73,0.42],
                      [0.93,0.13],[0.86,0.15],[0.79,0.20],[0.72,0.26],[0.81,0.29],[0.77,0.33]];
    for (const [bx, by] of blossoms) blossom(X(bx), Y(by), 15 + rnd() * 5);
    for (let i = 0; i < 26; i++) {
      const px = x + rnd() * w, py = Y(0.40) + rnd() * h * 0.56;
      g.fillStyle = rnd() > 0.4 ? "#f4b9c8" : "#fbd6e0";
      g.beginPath(); g.ellipse(px, py, 6.5, 3.8, rnd() * 3, 0, Math.PI * 2); g.fill();
    }
  } else if (m === 4) {
    // May: wildflower meadow + barn, winding stream, butterflies, layered flowers
    g.fillStyle = grad("#69a9d8", "#b5d9ee", "#e9f2e4"); g.fillRect(x, y, w, h);
    glow(X(0.82), Y(0.20), 100, "rgba(255,240,170,A)", 0.6);
    g.fillStyle = "#fff1a8"; g.beginPath(); g.arc(X(0.82), Y(0.20), 32, 0, Math.PI * 2); g.fill();
    cloud(X(0.22), Y(0.18), 30, "#ffffff", "rgba(200,222,236,0.8)");
    cloud(X(0.52), Y(0.12), 22, "rgba(255,255,255,0.9)");
    layer(h * 0.50, 20, 0.006, 2.8, "#9cc27e", "rgba(230,242,220,0.5)");
    layer(h * 0.58, 22, 0.007, 1.5, "#7fae60", "rgba(210,232,190,0.3)");
    // barn
    {
      const bx = X(0.24), bb = Y(0.64), s = 70;
      g.fillStyle = "rgba(30,40,20,0.18)"; g.beginPath(); g.ellipse(bx + s * 0.6, bb + 4, s * 1.1, 6, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#b23a30"; g.fillRect(bx - s * 0.7, bb - s * 0.7, s * 1.4, s * 0.7);
      g.fillStyle = "#8e2c25"; g.fillRect(bx + s * 0.35, bb - s * 0.7, s * 0.35, s * 0.7);
      g.fillStyle = "#efe6d6";
      g.beginPath(); g.moveTo(bx - s * 0.8, bb - s * 0.68); g.lineTo(bx - s * 0.45, bb - s * 1.05); g.lineTo(bx + s * 0.45, bb - s * 1.05); g.lineTo(bx + s * 0.8, bb - s * 0.68); g.closePath(); g.fill();
      g.fillStyle = "#c9bba6"; g.fillRect(bx - s * 0.8, bb - s * 0.72, s * 1.6, s * 0.05);
      g.fillStyle = "#f3ecdf"; g.fillRect(bx - s * 0.25, bb - s * 0.55, s * 0.5, s * 0.55);
      g.fillStyle = "#7a2620"; g.fillRect(bx - s * 0.2, bb - s * 0.5, s * 0.4, s * 0.5);
      g.strokeStyle = "#f3ecdf"; g.lineWidth = 3; g.beginPath(); g.moveTo(bx - s * 0.2, bb - s * 0.5); g.lineTo(bx + s * 0.2, bb); g.moveTo(bx + s * 0.2, bb - s * 0.5); g.lineTo(bx - s * 0.2, bb); g.stroke();
      g.fillStyle = "#f3ecdf"; g.fillRect(bx - s * 0.1, bb - s * 0.98, s * 0.2, s * 0.18);
    }
    leafyTree(X(0.40), Y(0.64), 70, "#4f7f3a", "#6a9c4c", "#8fbc66");
    hill(h * 0.72, 16, 0.009, 0.3, "#5f9345");
    // winding stream
    g.fillStyle = "#7fb6d6";
    g.beginPath(); g.moveTo(X(0.70), Y(0.70)); g.bezierCurveTo(X(0.50), Y(0.78), X(0.86), Y(0.86), X(0.62), y + h);
    g.lineTo(X(0.76), y + h); g.bezierCurveTo(X(0.98), Y(0.86), X(0.62), Y(0.78), X(0.74), Y(0.70)); g.closePath(); g.fill();
    g.strokeStyle = "rgba(255,255,255,0.55)"; g.lineWidth = 3;
    g.beginPath(); g.moveTo(X(0.70), Y(0.80)); g.lineTo(X(0.76), Y(0.80)); g.moveTo(X(0.66), Y(0.92)); g.lineTo(X(0.73), Y(0.92)); g.stroke();
    hill(h * 0.94, 5, 0.012, 1.1, "#4e7f38");
    // layered flowers: far small, near big
    const flCols = ["#f5d24c", "#f08585", "#ffffff", "#c49ce8", "#ff9f5a"];
    const flower = (fx, fy, r, col) => {
      g.strokeStyle = "#3f6e2e"; g.lineWidth = Math.max(1.5, r * 0.3); g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx, fy + r * 2.4); g.stroke();
      g.fillStyle = col;
      for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; g.beginPath(); g.arc(fx + Math.cos(a) * r * 0.7, fy + Math.sin(a) * r * 0.7, r * 0.55, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = "#f2b632"; g.beginPath(); g.arc(fx, fy, r * 0.38, 0, Math.PI * 2); g.fill();
    };
    for (let i = 0; i < 16; i++) {
      const cx = x + 16 + rnd() * (w - 32), cy = Y(0.705) + rnd() * h * 0.06, col = flCols[Math.floor(rnd() * 5)];
      for (let k = 0; k < 5; k++) flower(cx + (k - 2) * 8 + (rnd() - 0.5) * 3, cy + (k % 2) * 5, 4.6, k === 2 ? flCols[(Math.floor(rnd() * 5))] : col);
    }
    for (let i = 0; i < 26; i++) flower(x + 10 + rnd() * (w - 20), Y(0.79) + rnd() * h * 0.09, 5.5, flCols[Math.floor(rnd() * 5)]);
    for (let i = 0; i < 16; i++) { const fx = x + 14 + rnd() * (w - 28); if (fx > X(0.60) && fx < X(0.80)) continue; flower(fx, Y(0.89) + rnd() * h * 0.08, 9, flCols[Math.floor(rnd() * 5)]); }
    grassTufts(Y(0.74), y + h - 4, 22, "#4a7a34");
    // butterflies
    const butterfly = (bx, by, s, col) => {
      g.fillStyle = col;
      g.beginPath(); g.ellipse(bx - s * 0.55, by - s * 0.3, s * 0.6, s * 0.42, -0.5, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(bx + s * 0.55, by - s * 0.3, s * 0.6, s * 0.42, 0.5, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(bx - s * 0.45, by + s * 0.35, s * 0.42, s * 0.3, 0.5, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(bx + s * 0.45, by + s * 0.35, s * 0.42, s * 0.3, -0.5, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#3a2a20"; g.fillRect(bx - 1.5, by - s * 0.6, 3, s * 1.2);
    };
    butterfly(X(0.56), Y(0.50), 13, "#f29a3c"); butterfly(X(0.66), Y(0.42), 10, "#f6d24a"); butterfly(X(0.12), Y(0.62), 11, "#7fb4ee");
  } else if (m === 5) {
    // June: beach + lighthouse, sailboat, foam lines, beach umbrella, gulls
    g.fillStyle = grad("#5ea5d9", "#b7dff0", "#f8e4b8"); g.fillRect(x, y, w, h);
    glow(X(0.74), Y(0.28), 110, "rgba(255,230,140,A)", 0.55);
    g.fillStyle = "#ffdf78"; g.beginPath(); g.arc(X(0.74), Y(0.28), 38, 0, Math.PI * 2); g.fill();
    cloud(X(0.20), Y(0.18), 30, "rgba(255,255,255,0.9)", "rgba(210,230,240,0.7)");
    cloud(X(0.48), Y(0.12), 20, "rgba(255,255,255,0.8)");
    g.fillStyle = "#3c8cb8"; g.fillRect(x, Y(0.54), w, h * 0.24);
    const sea = g.createLinearGradient(0, Y(0.54), 0, Y(0.78)); sea.addColorStop(0, "#3c8cb8"); sea.addColorStop(1, "#62b0cc");
    g.fillStyle = sea; g.fillRect(x, Y(0.54), w, h * 0.24);
    reflection(X(0.74), Y(0.57), w * 0.10, 5, "rgba(255,230,150,0.45)", 16);
    // sailboat
    {
      const sx = X(0.36), sy = Y(0.64);
      g.fillStyle = "#f4efe4"; g.beginPath(); g.moveTo(sx, sy - 62); g.lineTo(sx, sy - 6); g.lineTo(sx - 34, sy - 6); g.closePath(); g.fill();
      g.fillStyle = "#e8604f"; g.beginPath(); g.moveTo(sx + 4, sy - 56); g.lineTo(sx + 4, sy - 6); g.lineTo(sx + 32, sy - 6); g.closePath(); g.fill();
      g.fillStyle = "#5a3a28"; g.beginPath(); g.moveTo(sx - 40, sy - 4); g.lineTo(sx + 38, sy - 4); g.lineTo(sx + 28, sy + 8); g.lineTo(sx - 30, sy + 8); g.closePath(); g.fill();
      g.fillStyle = "rgba(255,255,255,0.5)"; g.beginPath(); g.ellipse(sx, sy + 12, 40, 3, 0, 0, Math.PI * 2); g.fill();
    }
    // lighthouse on rocky point (left)
    {
      g.fillStyle = "#8a8478"; g.beginPath(); g.moveTo(x, Y(0.66)); g.lineTo(X(0.08), Y(0.56)); g.lineTo(X(0.20), Y(0.58)); g.lineTo(X(0.24), Y(0.70)); g.lineTo(x, Y(0.72)); g.closePath(); g.fill();
      const lx = X(0.13), lb = Y(0.60);
      g.fillStyle = "#f4f1ea"; g.beginPath(); g.moveTo(lx - 16, lb); g.lineTo(lx - 11, lb - 90); g.lineTo(lx + 11, lb - 90); g.lineTo(lx + 16, lb); g.closePath(); g.fill();
      g.fillStyle = "#d8453c";
      g.beginPath(); g.moveTo(lx - 14.5, lb - 24); g.lineTo(lx - 13.5, lb - 44); g.lineTo(lx + 13.5, lb - 44); g.lineTo(lx + 14.5, lb - 24); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(lx - 12.5, lb - 64); g.lineTo(lx - 11.5, lb - 82); g.lineTo(lx + 11.5, lb - 82); g.lineTo(lx + 12.5, lb - 64); g.closePath(); g.fill();
      g.fillStyle = "#ffe38a"; g.fillRect(lx - 9, lb - 104, 18, 14);
      glow(lx, lb - 97, 40, "rgba(255,230,140,A)", 0.6);
      g.fillStyle = "#3a3a44"; g.beginPath(); g.moveTo(lx - 12, lb - 104); g.lineTo(lx, lb - 118); g.lineTo(lx + 12, lb - 104); g.closePath(); g.fill();
      g.fillStyle = "#3a3a44"; g.fillRect(lx - 13, lb - 92, 26, 3);
    }
    hill(h * 0.76, 12, 0.006, 0.9, "#e6cfa0");
    // foam lines
    g.strokeStyle = "rgba(255,255,255,0.75)"; g.lineWidth = 4; g.lineCap = "round";
    for (let r = 0; r < 3; r++) {
      const fy = Y(0.745 + r * 0.012);
      g.beginPath();
      for (let px = 0; px <= w; px += 10) { const yy = fy + Math.sin(px * 0.03 + r) * 3; if (px === 0) g.moveTo(x + px, yy); else g.lineTo(x + px, yy); }
      g.stroke();
    }
    hill(h * 0.90, 6, 0.008, 2.0, "#dcc08c");
    // beach umbrella
    {
      const ux = X(0.70), ub = Y(0.95), s = 60;
      g.fillStyle = "rgba(90,60,30,0.18)"; g.beginPath(); g.ellipse(ux + s * 0.7, ub + 4, s * 0.9, 7, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#7a5a3a"; g.lineWidth = 5; g.beginPath(); g.moveTo(ux, ub); g.lineTo(ux + 6, ub - s * 1.25); g.stroke();
      const tx = ux + 6, ty = ub - s * 1.25;
      for (let k = 0; k < 6; k++) {
        g.fillStyle = k % 2 ? "#f7f1e4" : "#e04a42";
        g.beginPath(); g.moveTo(tx, ty); g.arc(tx, ty + 6, s, Math.PI + k * Math.PI / 6, Math.PI + (k + 1) * Math.PI / 6); g.closePath(); g.fill();
      }
      g.fillStyle = "#f7f1e4"; g.beginPath(); g.arc(tx, ty - 2, 4, 0, Math.PI * 2); g.fill();
      // towel
      g.fillStyle = "#4f9fd6"; g.fillRect(ux - s * 1.5, ub - 6, s * 0.9, s * 0.28);
      g.fillStyle = "#f7f1e4"; g.fillRect(ux - s * 1.2, ub - 6, s * 0.12, s * 0.28);
    }
    bird(X(0.56), Y(0.36), 13, "#ffffff"); bird(X(0.62), Y(0.32), 10, "#ffffff"); bird(X(0.52), Y(0.30), 9, "#f4f4f4");
  } else if (m === 6) {
    // July: twilight fireworks + skyline silhouette, reflections on water, more bursts
    g.fillStyle = grad("#172342", "#2b3d6b", "#5c4d6e"); g.fillRect(x, y, w, h);
    starField(h * 0.5, 50, "rgba(255,255,240,0.8)");
    const burst = (bx, by, br, col, n, inner) => {
      glow(bx, by, br * 1.3, col.replace(")", ",A)").replace("#", "rgba(") && "rgba(255,220,160,A)", 0.0);
      g.strokeStyle = col; g.lineWidth = 3; g.lineCap = "round";
      for (let a = 0; a < n; a++) {
        const ang = (a / n) * Math.PI * 2;
        g.beginPath(); g.moveTo(bx + Math.cos(ang) * 10, by + Math.sin(ang) * 10); g.lineTo(bx + Math.cos(ang) * br, by + Math.sin(ang) * br); g.stroke();
        g.fillStyle = col; g.beginPath(); g.arc(bx + Math.cos(ang) * (br + 5), by + Math.sin(ang) * (br + 5), 2.6, 0, Math.PI * 2); g.fill();
      }
      if (inner) {
        g.strokeStyle = inner; g.lineWidth = 2.5;
        for (let a = 0; a < n; a++) { const ang = (a / n) * Math.PI * 2 + Math.PI / n; g.beginPath(); g.moveTo(bx + Math.cos(ang) * 5, by + Math.sin(ang) * 5); g.lineTo(bx + Math.cos(ang) * br * 0.5, by + Math.sin(ang) * br * 0.5); g.stroke(); }
      }
    };
    const halo = (bx, by, r) => { const rg = g.createRadialGradient(bx, by, 2, bx, by, r); rg.addColorStop(0, "rgba(255,230,180,0.28)"); rg.addColorStop(1, "rgba(255,230,180,0)"); g.fillStyle = rg; g.beginPath(); g.arc(bx, by, r, 0, Math.PI * 2); g.fill(); };
    halo(X(0.28), Y(0.34), 90); burst(X(0.28), Y(0.34), 62, "#ffd972", 16, "#fff3c4");
    halo(X(0.68), Y(0.28), 80); burst(X(0.68), Y(0.28), 54, "#ff8b7b", 14, "#ffd0c8");
    halo(X(0.50), Y(0.44), 64); burst(X(0.50), Y(0.44), 42, "#8ce2ff", 12, null);
    burst(X(0.86), Y(0.46), 30, "#c9a2ff", 12, null);
    burst(X(0.12), Y(0.52), 26, "#9dffb0", 10, null);
    // trails
    g.strokeStyle = "rgba(255,220,150,0.35)"; g.lineWidth = 2;
    g.beginPath(); g.moveTo(X(0.40), Y(0.70)); g.quadraticCurveTo(X(0.36), Y(0.55), X(0.30), Y(0.40)); g.stroke();
    g.beginPath(); g.moveTo(X(0.62), Y(0.70)); g.quadraticCurveTo(X(0.66), Y(0.50), X(0.68), Y(0.34)); g.stroke();
    // skyline silhouette
    g.fillStyle = "#141a2c";
    const blds = [[0.00,0.10,0.10],[0.10,0.07,0.16],[0.17,0.09,0.08],[0.26,0.06,0.20],[0.32,0.10,0.12],[0.42,0.05,0.24],[0.47,0.08,0.14],[0.55,0.11,0.09],[0.66,0.07,0.18],[0.73,0.09,0.11],[0.82,0.06,0.15],[0.88,0.12,0.08]];
    for (const [bx, bw, bh] of blds) {
      g.fillStyle = "#141a2c"; g.fillRect(X(bx), Y(0.72 - bh), w * bw, h * bh + 4);
      g.fillStyle = "rgba(255,214,120,0.75)";
      const cols = Math.floor(bw * 684 / 16), rows = Math.floor(bh * 468 / 18);
      for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) if (rnd() > 0.45) g.fillRect(X(bx) + 5 + c * 16, Y(0.72 - bh) + 7 + r * 18, 6, 8);
    }
    // spire
    g.fillStyle = "#141a2c"; g.fillRect(X(0.435) - 2, Y(0.40), 4, h * 0.1);
    // water
    g.fillStyle = "#10182c"; g.fillRect(x, Y(0.72), w, h * 0.28);
    const wr = g.createLinearGradient(0, Y(0.72), 0, y + h); wr.addColorStop(0, "#1a2440"); wr.addColorStop(1, "#0c1222"); g.fillStyle = wr; g.fillRect(x, Y(0.72), w, h * 0.28);
    reflection(X(0.28), Y(0.75), 70, 5, "rgba(255,217,114,0.35)", 16);
    reflection(X(0.68), Y(0.74), 60, 5, "rgba(255,139,123,0.32)", 16);
    reflection(X(0.50), Y(0.75), 46, 4, "rgba(140,226,255,0.30)", 16);
    g.fillStyle = "rgba(255,214,120,0.18)";
    for (let i = 0; i < 18; i++) g.fillRect(x + rnd() * w, Y(0.74) + rnd() * h * 0.2, 4, 8 + rnd() * 10);
  } else if (m === 7) {
    // August: wheat hills + hay bales, windmill, heat-haze bands, red farmhouse
    g.fillStyle = grad("#6ea4c9", "#e0c892", "#f2b872"); g.fillRect(x, y, w, h);
    glow(X(0.30), Y(0.46), 130, "rgba(255,236,170,A)", 0.6);
    g.fillStyle = "#ffe6a0"; g.beginPath(); g.arc(X(0.30), Y(0.46), 44, 0, Math.PI * 2); g.fill();
    // heat-haze bands
    for (let i = 0; i < 4; i++) { g.fillStyle = "rgba(255,240,200," + (0.16 - i * 0.03) + ")"; g.fillRect(x, Y(0.50 + i * 0.025), w, 5); }
    layer(h * 0.54, 16, 0.006, 2.2, "#d8b46a", "rgba(250,226,170,0.45)");
    layer(h * 0.60, 20, 0.008, 0.5, "#c4964c", "rgba(240,210,140,0.3)");
    // windmill
    {
      const wx = X(0.80), wb = Y(0.66), s = 104;
      g.fillStyle = "#8a6a4a"; g.beginPath(); g.moveTo(wx - 14, wb); g.lineTo(wx - 8, wb - s * 1.2); g.lineTo(wx + 8, wb - s * 1.2); g.lineTo(wx + 14, wb); g.closePath(); g.fill();
      g.fillStyle = "#5a4030"; g.beginPath(); g.moveTo(wx - 12, wb - s * 1.2); g.lineTo(wx, wb - s * 1.45); g.lineTo(wx + 12, wb - s * 1.2); g.closePath(); g.fill();
      const hx = wx, hy = wb - s * 1.2;
      g.strokeStyle = "#efe3cc"; g.lineWidth = 3;
      for (let k = 0; k < 4; k++) {
        const a = k * Math.PI / 2 + 0.5, ex = hx + Math.cos(a) * s * 0.75, ey = hy + Math.sin(a) * s * 0.75;
        g.lineWidth = 2.5; g.beginPath(); g.moveTo(hx, hy); g.lineTo(ex, ey); g.stroke();
        g.save(); g.translate(hx, hy); g.rotate(a); g.fillStyle = "#f6ecd6"; g.fillRect(s * 0.2, -s * 0.16, s * 0.56, s * 0.16); g.strokeStyle = "#b89a6a"; g.lineWidth = 2; for (let q = 1; q < 4; q++) { g.beginPath(); g.moveTo(s * 0.2 + q * s * 0.14, -s * 0.16); g.lineTo(s * 0.2 + q * s * 0.14, 0); g.stroke(); } g.restore();
      }
      g.fillStyle = "#3a2a20"; g.beginPath(); g.arc(hx, hy, 4, 0, Math.PI * 2); g.fill();
    }
    // red farmhouse
    house(X(0.56), Y(0.66), 56, "#b8402f", "#5a3a30", { win: "#ffe2a0", door: "#efe3cc" });
    leafyTree(X(0.66), Y(0.67), 60, "#5e7a36", "#78943f", "#9ab054");
    hill(h * 0.74, 16, 0.010, 2.4, "#d8ac58");
    // hay bales
    const bale = (bx, by, s) => {
      g.fillStyle = "rgba(90,60,20,0.2)"; g.beginPath(); g.ellipse(bx + s * 0.6, by + s * 0.1, s * 1.1, s * 0.18, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#c9993f"; g.beginPath(); g.arc(bx, by, s, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#e0b85a"; g.beginPath(); g.arc(bx - s * 0.08, by - s * 0.08, s * 0.82, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#b0842f"; g.lineWidth = 2.5;
      for (const rr of [0.3, 0.58]) { g.beginPath(); g.arc(bx - s * 0.08, by - s * 0.08, s * rr, 0.3, Math.PI * 1.6); g.stroke(); }
      g.strokeStyle = "#8a6428"; g.lineWidth = 3; g.beginPath(); g.moveTo(bx - s * 0.45, by - s * 0.9); g.lineTo(bx - s * 0.45, by + s * 0.9); g.stroke();
    };
    bale(X(0.20), Y(0.82), 30); bale(X(0.31), Y(0.85), 26); bale(X(0.25), Y(0.76), 22);
    bale(X(0.84), Y(0.86), 28);
    hill(h * 0.93, 5, 0.012, 0.4, "#c2943f");
    // wheat stalks foreground
    for (let i = 0; i < 46; i++) {
      const gx = x + 10 + i * (w - 20) / 45 + (rnd() - 0.5) * 6, top = Y(0.80) + rnd() * h * 0.08;
      g.strokeStyle = "#b58434"; g.lineWidth = 3;
      g.beginPath(); g.moveTo(gx, y + h); g.quadraticCurveTo(gx + 6, (y + h + top) / 2, gx + 10, top); g.stroke();
      g.fillStyle = "#e8c46a";
      for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(gx + 10 - k * 1.5, top + k * 7, 3.2, 6, 0.3, 0, Math.PI * 2); g.fill(); }
    }
  } else if (m === 8) {
    // September: autumn hillside + winding road, school bus, falling leaves, apple tree
    g.fillStyle = grad("#7ca4c4", "#d6d7d2", "#eddcc2"); g.fillRect(x, y, w, h);
    cloud(X(0.30), Y(0.16), 30, "rgba(255,255,255,0.85)", "rgba(210,210,206,0.7)");
    cloud(X(0.76), Y(0.20), 24, "rgba(255,255,255,0.8)");
    layer(h * 0.48, 24, 0.006, 2.5, "#c99a62", "rgba(240,228,206,0.5)");
    layer(h * 0.60, 22, 0.008, 1.3, "#b86b3a", "rgba(226,180,130,0.3)");
    hill(h * 0.76, 18, 0.010, 0.1, "#984f2c");
    // winding road
    g.fillStyle = "#6e6660";
    g.beginPath(); g.moveTo(X(0.52), Y(0.64)); g.bezierCurveTo(X(0.30), Y(0.74), X(0.80), Y(0.82), X(0.46), y + h);
    g.lineTo(X(0.66), y + h); g.bezierCurveTo(X(0.96), Y(0.82), X(0.40), Y(0.74), X(0.56), Y(0.64)); g.closePath(); g.fill();
    g.strokeStyle = "#f0d878"; g.lineWidth = 3; g.setLineDash([12, 10]);
    g.beginPath(); g.moveTo(X(0.54), Y(0.65)); g.bezierCurveTo(X(0.35), Y(0.74), X(0.88), Y(0.82), X(0.56), y + h); g.stroke();
    g.setLineDash([]);
    const trees = [[0.18,0.74,"#d98436"],[0.32,0.78,"#c45232"],[0.86,0.76,"#b8492e"]];
    for (const [tx, ty, col] of trees) leafyTree(X(tx), Y(ty), 100, col, col, "#f0c060");
    // apple tree
    {
      const ax = X(0.76), ay = Y(0.72);
      leafyTree(ax, ay, 110, "#6e8a3a", "#86a046", "#aac25e");
      g.fillStyle = "#d23a2e";
      for (let i = 0; i < 9; i++) { const a = rnd() * Math.PI * 2, rr = rnd() * 40; g.beginPath(); g.arc(ax + Math.cos(a) * rr, ay - 84 + Math.sin(a) * rr * 0.8, 5.5, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = "#c8322c"; g.beginPath(); g.arc(ax - 30, ay - 4, 5, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(ax + 26, ay - 2, 5, 0, Math.PI * 2); g.fill();
    }
    // school bus
    {
      g.save(); g.translate(X(0.57), Y(0.79)); g.scale(1.5, 1.5); g.translate(-X(0.60), -Y(0.86));
      const bx = X(0.60), by = Y(0.86), s = 1.0;
      g.fillStyle = "rgba(40,20,10,0.22)"; g.beginPath(); g.ellipse(bx + 10, by + 4, 62, 6, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#f2b21e"; g.fillRect(bx - 56, by - 40, 104, 36);
      g.beginPath(); g.moveTo(bx + 48, by - 40); g.lineTo(bx + 60, by - 26); g.lineTo(bx + 60, by - 4); g.lineTo(bx + 48, by - 4); g.closePath(); g.fill();
      g.fillStyle = "#2a2a30"; g.fillRect(bx - 56, by - 22, 116, 4);
      g.fillStyle = "#bfe0ee";
      for (let k = 0; k < 4; k++) g.fillRect(bx - 50 + k * 24, by - 36, 18, 12);
      g.fillRect(bx + 48, by - 36, 10, 12);
      g.fillStyle = "#1e1e22";
      for (const wx of [bx - 36, bx + 36]) { g.beginPath(); g.arc(wx, by - 2, 9, 0, Math.PI * 2); g.fill(); g.fillStyle = "#8a8a90"; g.beginPath(); g.arc(wx, by - 2, 4, 0, Math.PI * 2); g.fill(); g.fillStyle = "#1e1e22"; }
      g.fillStyle = "#fff4c0"; g.fillRect(bx + 56, by - 16, 4, 5);
      g.restore();
    }
    hill(h * 0.95, 5, 0.012, 1.4, "#7a3e22");
    // falling leaves
    const leafCols = ["#d98436", "#c45232", "#e0a43b", "#a8432a"];
    for (let i = 0; i < 28; i++) {
      const lx = x + rnd() * w, ly = Y(0.22) + rnd() * h * 0.72, a = rnd() * 3;
      g.save(); g.translate(lx, ly); g.rotate(a);
      g.fillStyle = leafCols[Math.floor(rnd() * 4)];
      g.beginPath(); g.ellipse(0, 0, 8, 4, 0, 0, Math.PI * 2); g.fill();
      g.restore();
    }
  } else if (m === 9) {
    // October: harvest moon & pumpkins + scarecrow, bare tree with crow, pumpkin patch, lantern glow
    g.fillStyle = grad("#272b45", "#5c4a63", "#b87454"); g.fillRect(x, y, w, h);
    starField(h * 0.45, 40, "rgba(255,245,220,0.75)");
    glow(X(0.68), Y(0.30), 140, "rgba(255,220,150,A)", 0.5);
    g.fillStyle = "#fae0a2"; g.beginPath(); g.arc(X(0.68), Y(0.30), 46, 0, Math.PI * 2); g.fill();
    g.fillStyle = "rgba(220,190,130,0.35)"; g.beginPath(); g.arc(X(0.66), Y(0.28), 9, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(X(0.71), Y(0.33), 6, 0, Math.PI * 2); g.fill();
    cloud(X(0.40), Y(0.40), 40, "rgba(70,56,80,0.55)");
    layer(h * 0.60, 16, 0.006, 2.3, "#4a3840", "rgba(184,116,84,0.25)");
    hill(h * 0.68, 18, 0.008, 0.7, "#3b2c32");
    hill(h * 0.80, 12, 0.010, 2.0, "#2b2024");
    // bare tree
    {
      const tx = X(0.18), tb = Y(0.80);
      g.strokeStyle = "#1c1418"; g.lineCap = "round";
      g.lineWidth = 12; g.beginPath(); g.moveTo(tx, tb); g.lineTo(tx + 4, tb - 90); g.stroke();
      g.lineWidth = 7;
      g.beginPath(); g.moveTo(tx + 3, tb - 70); g.lineTo(tx - 40, tb - 120); g.moveTo(tx + 4, tb - 80); g.lineTo(tx + 46, tb - 130); g.moveTo(tx + 4, tb - 90); g.lineTo(tx + 8, tb - 140); g.stroke();
      g.lineWidth = 4;
      g.beginPath(); g.moveTo(tx - 30, tb - 110); g.lineTo(tx - 56, tb - 124); g.moveTo(tx - 34, tb - 114); g.lineTo(tx - 40, tb - 146);
      g.moveTo(tx + 34, tb - 118); g.lineTo(tx + 60, tb - 140); g.moveTo(tx + 36, tb - 120); g.lineTo(tx + 30, tb - 156);
      g.moveTo(tx + 7, tb - 128); g.lineTo(tx - 10, tb - 160); g.moveTo(tx + 7, tb - 130); g.lineTo(tx + 20, tb - 162); g.stroke();
      // crow
      const cx = tx + 40, cy = tb - 126;
      g.fillStyle = "#0c0a0e";
      g.beginPath(); g.ellipse(cx, cy - 8, 13, 8, -0.2, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(cx + 11, cy - 14, 5.5, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.moveTo(cx + 15, cy - 15); g.lineTo(cx + 23, cy - 13); g.lineTo(cx + 15, cy - 11); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(cx - 10, cy - 10); g.lineTo(cx - 24, cy - 16); g.lineTo(cx - 12, cy - 4); g.closePath(); g.fill();
    }
    // scarecrow
    {
      const sx = X(0.50), sb = Y(0.86);
      g.strokeStyle = "#6a4a2c"; g.lineWidth = 6; g.lineCap = "round";
      g.beginPath(); g.moveTo(sx, sb); g.lineTo(sx, sb - 110); g.stroke();
      g.lineWidth = 5; g.beginPath(); g.moveTo(sx - 46, sb - 86); g.lineTo(sx + 46, sb - 90); g.stroke();
      g.fillStyle = "#b8402f"; // shirt
      g.beginPath(); g.moveTo(sx - 24, sb - 92); g.lineTo(sx + 24, sb - 94); g.lineTo(sx + 20, sb - 50); g.lineTo(sx - 20, sb - 48); g.closePath(); g.fill();
      g.fillStyle = "#e8c878"; // straw hands
      g.beginPath(); g.moveTo(sx - 46, sb - 86); g.lineTo(sx - 58, sb - 92); g.lineTo(sx - 56, sb - 80); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(sx + 46, sb - 90); g.lineTo(sx + 58, sb - 96); g.lineTo(sx + 56, sb - 84); g.closePath(); g.fill();
      g.fillStyle = "#3d5a86"; g.fillRect(sx - 16, sb - 50, 13, 34); g.fillRect(sx + 3, sb - 50, 13, 34); // patched pants
      g.fillStyle = "#d9b46a"; g.beginPath(); g.arc(sx, sb - 108, 17, 0, Math.PI * 2); g.fill(); // head
      g.fillStyle = "#3a2a1e"; g.beginPath(); g.arc(sx - 6, sb - 111, 2.5, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(sx + 6, sb - 111, 2.5, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#3a2a1e"; g.lineWidth = 2; g.beginPath(); g.arc(sx, sb - 106, 7, 0.3, Math.PI - 0.3); g.stroke();
      g.fillStyle = "#c9a050"; g.beginPath(); g.ellipse(sx, sb - 122, 30, 6, 0, 0, Math.PI * 2); g.fill(); // hat brim
      g.fillStyle = "#b8903e"; g.fillRect(sx - 15, sb - 146, 30, 25);
      g.fillStyle = "#7a3a2a"; g.fillRect(sx - 15, sb - 128, 30, 5);
    }
    // pumpkin patch
    const pumpkin = (px, py, pr) => {
      g.fillStyle = "rgba(0,0,0,0.25)"; g.beginPath(); g.ellipse(px + pr * 0.5, py + pr * 0.8, pr * 1.4, pr * 0.25, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#b8531c"; g.beginPath(); g.ellipse(px, py, pr * 1.2, pr * 0.9, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#d96a26"; g.beginPath(); g.ellipse(px - pr * 0.1, py, pr * 0.85, pr * 0.88, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#e8823a"; g.beginPath(); g.ellipse(px - pr * 0.1, py, pr * 0.42, pr * 0.86, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#4f6332"; g.fillRect(px - 3, py - pr - 6, 6, 12);
    };
    for (const [px, py, pr] of [[0.70,0.84,22],[0.80,0.87,18],[0.90,0.83,24],[0.76,0.93,26],[0.88,0.94,20],[0.66,0.94,18],[0.30,0.90,24],[0.22,0.94,18]]) pumpkin(X(px), Y(py), pr);
    // lantern
    {
      const lx = X(0.40), ly = Y(0.93);
      glow(lx, ly - 14, 60, "rgba(255,190,80,A)", 0.7);
      g.fillStyle = "#2a2226"; g.fillRect(lx - 11, ly - 28, 22, 28);
      g.fillStyle = "#ffc65a"; g.fillRect(lx - 7, ly - 24, 14, 20);
      g.strokeStyle = "#2a2226"; g.lineWidth = 3; g.beginPath(); g.arc(lx, ly - 28, 7, Math.PI, 0); g.stroke();
    }
  } else if (m === 10) {
    // November: misty mountains + mist band over lake, migrating geese, lit cabin, layered pines
    g.fillStyle = grad("#6a7d94", "#a8b4c0", "#d4cbc0"); g.fillRect(x, y, w, h);
    g.fillStyle = "rgba(240,232,214,0.55)"; g.beginPath(); g.arc(X(0.70), Y(0.20), 30, 0, Math.PI * 2); g.fill();
    layer(h * 0.40, 40, 0.008, 1.2, "#8b98a6", "rgba(220,224,226,0.55)");
    layer(h * 0.48, 34, 0.009, 0.4, "#748394", "rgba(206,212,216,0.45)");
    // geese V
    for (let i = 0; i < 7; i++) { const k = i - 3; bird(X(0.36) + Math.abs(k) * 22 - 0, Y(0.24) + Math.abs(k) * 12, 9, "#3a424c"); }
    for (let i = 0; i < 5; i++) { const k = i - 2; bird(X(0.56) + Math.abs(k) * 18, Y(0.15) + Math.abs(k) * 10, 7, "#454d58"); }
    layer(h * 0.62, 26, 0.011, 2.2, "#566373", "rgba(190,198,204,0.35)");
    hill(h * 0.74, 18, 0.008, 1.0, "#3d4752");
    // lake
    const lk = g.createLinearGradient(0, Y(0.76), 0, y + h); lk.addColorStop(0, "#6f7f8c"); lk.addColorStop(1, "#4a5762");
    g.fillStyle = lk; g.fillRect(x, Y(0.77), w, h * 0.23);
    reflection(X(0.70), Y(0.79), 40, 4, "rgba(230,224,208,0.3)", 12);
    for (const [fx, fy, sc] of [[0.06,0.82,80],[0.14,0.86,100],[0.24,0.90,80]]) pine(X(fx), Y(fy), sc, "#283238");
    for (const [fx, fy, sc] of [[0.86,0.82,70],[0.94,0.86,96]]) pine(X(fx), Y(fy), sc, "#2c363c");
    // lit cabin on shore
    house(X(0.62), Y(0.82), 62, "#5a4030", "#3e2e24", { logs: true, smoke: "rgba(220,222,224,A)", win: "#ffcf70", glow: true });
    reflection(X(0.62), Y(0.84), 50, 3, "rgba(255,207,112,0.28)", 10);
    // soft fog (Pass 2): layered translucent radial patches with soft ends, no stripes
    const fogPatch = (cx, cy, rx, ry, a) => {
      g.save(); g.translate(cx, cy); g.scale(rx, ry);
      const fg = g.createRadialGradient(0, 0, 0.05, 0, 0, 1);
      fg.addColorStop(0, "rgba(234,236,236," + a + ")");
      fg.addColorStop(0.55, "rgba(234,236,236," + (a * 0.55) + ")");
      fg.addColorStop(1, "rgba(234,236,236,0)");
      g.fillStyle = fg; g.beginPath(); g.arc(0, 0, 1, 0, Math.PI * 2); g.fill();
      g.restore();
    };
    fogPatch(X(0.22), Y(0.60), 300, 40, 0.55); fogPatch(X(0.68), Y(0.58), 320, 36, 0.5); fogPatch(X(0.48), Y(0.63), 280, 34, 0.4);
    fogPatch(X(0.40), Y(0.73), 360, 44, 0.5); fogPatch(X(0.85), Y(0.74), 260, 36, 0.45);
    fogPatch(X(0.30), Y(0.86), 340, 40, 0.32); fogPatch(X(0.75), Y(0.88), 300, 34, 0.28);
    for (const [fx, fy, sc] of [[0.04,0.98,120],[0.18,1.0,90]]) pine(X(fx), Y(fy), sc, "#1e262a");
  } else {
    // December: snowy cabin + wreath, string lights, decorated pine, chimney smoke, snowman
    g.fillStyle = grad("#243959", "#4f6f94", "#b8cde0"); g.fillRect(x, y, w, h);
    starField(h * 0.5, 45, "rgba(255,255,240,0.8)");
    glow(X(0.22), Y(0.22), 90, "rgba(244,242,222,A)", 0.45);
    g.fillStyle = "#f4f2de"; g.beginPath(); g.arc(X(0.22), Y(0.22), 26, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#3a5278"; g.beginPath(); g.arc(X(0.235), Y(0.205), 22, 0, Math.PI * 2); g.fill();
    layer(h * 0.56, 18, 0.006, 2.0, "#8aa4c0", "rgba(200,216,232,0.4)");
    layer(h * 0.66, 20, 0.008, 0.9, "#cddce8", null);
    hill(h * 0.78, 14, 0.010, 2.5, "#eaf1f6");
    for (const [fx, fy, sc] of [[0.16,0.84,110],[0.30,0.82,95],[0.88,0.87,95]]) pine(X(fx), Y(fy), sc, "#244038", "#e6eef5");
    house(X(0.54), Y(0.80), 92, "#5c3d28", "#4a3122", { logs: true, snowRoof: "#f2f6fa", smoke: "rgba(215,222,230,A)", win: "#ffd670", glow: true, wreath: true, lights: true });
    // decorated pine
    {
      const px = X(0.78), py = Y(0.86), s = 130;
      pine(px, py, s, "#1f3d34", "#e6eef5");
      const orn = ["#e23b3b", "#f2c53d", "#4f8fe0", "#e23b3b", "#f2c53d", "#f4f4f4", "#e23b3b"];
      for (let i = 0; i < 7; i++) {
        const oy = py - s * (0.32 + i * 0.1), ox = px + (rnd() - 0.5) * s * (0.6 - i * 0.06);
        g.fillStyle = orn[i]; g.beginPath(); g.arc(ox, oy, 4.5, 0, Math.PI * 2); g.fill();
      }
      // star
      g.fillStyle = "#ffe27a"; const sx = px, sy = py - s * 1.2;
      g.beginPath();
      for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 4.5 : 11; g.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r); }
      g.closePath(); g.fill();
    }
    hill(h * 0.93, 5, 0.012, 0.6, "#dbe6ef");
    // snowman
    {
      const sx = X(0.36), sb = Y(0.97);
      g.fillStyle = "rgba(80,100,130,0.18)"; g.beginPath(); g.ellipse(sx + 20, sb + 2, 40, 6, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#f7fafc"; g.beginPath(); g.arc(sx, sb - 26, 28, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(sx, sb - 66, 20, 0, Math.PI * 2); g.fill();
      g.fillStyle = "rgba(170,190,210,0.5)"; g.beginPath(); g.arc(sx + 8, sb - 22, 20, -0.6, 1.4); g.arc(sx, sb - 26, 28, 1.4, -0.6, true); g.fill();
      g.strokeStyle = "#5a3e2a"; g.lineWidth = 3; g.lineCap = "round";
      g.beginPath(); g.moveTo(sx - 18, sb - 68); g.lineTo(sx - 44, sb - 84); g.moveTo(sx + 18, sb - 68); g.lineTo(sx + 42, sb - 86); g.stroke();
      g.fillStyle = "#c8322c"; g.fillRect(sx - 18, sb - 88, 36, 8); g.fillRect(sx + 8, sb - 84, 9, 22); // scarf
      g.fillStyle = "#2a2a30";
      g.beginPath(); g.arc(sx - 6, sb - 72, 2.5, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(sx + 6, sb - 72, 2.5, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(sx, sb - 34, 3, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(sx, sb - 22, 3, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#e8802a"; g.beginPath(); g.moveTo(sx, sb - 67); g.lineTo(sx + 14, sb - 64); g.lineTo(sx, sb - 62); g.closePath(); g.fill();
      g.fillStyle = "#2a2a30"; g.fillRect(sx - 16, sb - 90, 32, 5); g.fillRect(sx - 11, sb - 112, 22, 23); // top hat
      g.fillStyle = "#b8302c"; g.fillRect(sx - 11, sb - 95, 22, 4);
    }
    snowfall(60, h, "rgba(255,255,255,0.85)");
  }
  g.restore();
}

// ---- Pass 1 sandbox: offscreen scene cache (LRU, max 3), keyed by set:month ----
const calSceneCache = new Map();
A.calSceneDrawMs = {};
A.calSceneCacheStats = { hits: 0, misses: 0, blits: 0 };
function calSceneSet(year) { return (((Math.floor(Number(year)) % 2) + 2) % 2); }
function getCalendarScene(m, set) {
  const key = set + ":" + m;
  let cv = calSceneCache.get(key);
  if (cv) {
    calSceneCache.delete(key); calSceneCache.set(key, cv); // refresh LRU order
    A.calSceneCacheStats.hits++;
    return cv;
  }
  cv = document.createElement("canvas");
  cv.width = Math.round(684 * CAL_TEX_SCALE);
  cv.height = Math.round(468 * CAL_TEX_SCALE);
  const cg = cv.getContext("2d");
  cg.setTransform(CAL_TEX_SCALE, 0, 0, CAL_TEX_SCALE, 0, 0);
  const t0 = performance.now();
  drawGenericMonthArt(cg, m, set, 0, 0, 684, 468);
  const ms = performance.now() - t0;
  A.calSceneDrawMs[key] = Math.round(ms * 100) / 100;
  A.calSceneCacheStats.misses++;
  try { console.log("[calendar scene] first draw " + key + ": " + ms.toFixed(2) + " ms"); } catch (_) {}
  calSceneCache.set(key, cv);
  while (calSceneCache.size > 3) calSceneCache.delete(calSceneCache.keys().next().value);
  return cv;
}
A.getCalendarScene = getCalendarScene;
A.drawGenericMonthArt = drawGenericMonthArt;
A.getCalendarSceneCacheKeys = () => Array.from(calSceneCache.keys());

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
  // Year-month override key "YYYY-M" first, then the existing month-only key
  const ymKey = A.calYear + "-" + (A.calMonth + 1);
  const ymSrc = A.CALENDAR_MONTH_IMAGES[ymKey];
  const customSrc = (ymSrc && typeof ymSrc === "string") ? ymSrc : A.CALENDAR_MONTH_IMAGES[A.calMonth];
  let drewCustom = false;
  if (customSrc && typeof customSrc === "string") {
    let entry = calImgCache.get(customSrc);
    if (!entry) {
      entry = { img: new Image(), loaded: false, failed: false };
      if (/^https?:/i.test(customSrc)) entry.img.crossOrigin = "anonymous";
      entry.img.onload = () => { entry.loaded = true; calDirty = true; A.ensureCalendarTexture(true); };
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
    const sceneCv = getCalendarScene(A.calMonth, calSceneSet(A.calYear));
    g.drawImage(sceneCv, picX, picY, picW, picH);
    A.calSceneCacheStats.blits++;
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
    const cap = A.CAL_MONTH_NAMES[A.calMonth] + "   •   " + A.calYear;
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
    const ttl = A.CAL_MONTH_NAMES[A.calMonth] + " " + A.calYear;
    const mt = g.measureText(ttl);
    g.fillText(ttl, CAL_W / 2 + (mt.actualBoundingBoxLeft - mt.actualBoundingBoxRight) / 2, hdrY + hdrH / 2 + (mt.actualBoundingBoxAscent - mt.actualBoundingBoxDescent) / 2);
  }
  try { g.letterSpacing = "0px"; } catch (_) {}

  // Weekday header row (SUN..SAT)
  const gx0 = 34, gy0 = 750, gw = 700, gh = 396;
  const colW = gw / 7;
  // Pass 12 fix #2: dynamic 5- vs 6-row grid (no wasted empty 6th row on 5-week months)
  const nRows = Math.max(4, Math.ceil((new Date(A.calYear, A.calMonth, 1).getDay() + new Date(A.calYear, A.calMonth + 1, 0).getDate()) / 7));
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
  const firstDow = new Date(A.calYear, A.calMonth, 1).getDay();
  const daysInMonth = new Date(A.calYear, A.calMonth + 1, 0).getDate();
  const nowD = (typeof _C.xo === "function") ? _C.xo() : new Date();
  const isRealMonth = (A.calYear === nowD.getFullYear() && A.calMonth === nowD.getMonth());
  const todayNum = nowD.getDate();

  for (let d = 1; d <= daysInMonth; d++) {
    const idx = firstDow + d - 1;
    const c = idx % 7, r = Math.floor(idx / 7);
    const cx = gx0 + c * colW, cy = gy0 + r * rowH;
    const isToday = isRealMonth && d === todayNum;
    const isSel = A.calSelected && A.calSelected.y === A.calYear && A.calSelected.m === A.calMonth && A.calSelected.d === d;
    const hasNote = !!calNotes[calNoteKey(A.calYear, A.calMonth, d)];
    const bills = A.getCalendarBillsForDay(A.calYear, A.calMonth, d);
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
    // Past days: semi-transparent red marker X, drawn only onto the calendar image
    const gameToday = new Date(nowD.getFullYear(), nowD.getMonth(), nowD.getDate());
    if (new Date(A.calYear, A.calMonth, d) < gameToday) {
      g.save();
      g.strokeStyle = "#c42b23";
      g.globalAlpha = 0.48;
      g.lineWidth = 3.2;
      g.lineCap = "round";
      g.lineJoin = "round";
      const v1 = Math.sin(d * 12.9898 + A.calMonth * 4.1) * 1.6;
      const v2 = Math.cos(d * 7.233 + A.calYear * 0.7) * 1.6;
      const l = cx + 17, rgt = cx + colW - 17;
      const top = cy + 9, bot = cy + rowH - 9;
      g.beginPath();
      g.moveTo(l + v1, top + v2);
      g.quadraticCurveTo(cx + colW * 0.52 + v2, cy + rowH * 0.46 - v1, rgt - v2, bot + v1 * 0.5);
      g.stroke();
      g.beginPath();
      g.moveTo(rgt + v2 * 0.5, top - v1 * 0.5);
      g.quadraticCurveTo(cx + colW * 0.46 - v1, cy + rowH * 0.55 + v2, l - v1 * 0.5, bot - v2 * 0.5);
      g.stroke();
      g.restore();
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
  const rentAmt = (typeof _C.z0 === "number") ? _C.z0 : 100;
  const elecAmt = (typeof _C.H1 === "number") ? _C.H1 : 10;
  let footTxt = "RENT (SUN) $" + rentAmt + "   ·   ELEC (WED/SAT) $" + elecAmt + "   ·   TAP DAY";
  let footBg = "#e7dec9", footFg = "#4a3c2d";
  if (A.calSelected && A.calSelected.y === A.calYear && A.calSelected.m === A.calMonth) {
    const k = calNoteKey(A.calSelected.y, A.calSelected.m, A.calSelected.d);
    const isT = isRealMonth && A.calSelected.d === todayNum;
    const selBills = A.getCalendarBillsForDay(A.calSelected.y, A.calSelected.m, A.calSelected.d);
    const dateHdr = CAL_MONTH_SHORT[A.calMonth] + " " + A.calSelected.d;
    if (selBills.length > 0) {
      const parts = selBills.map(b => {
        const name = b.kind === "rent" ? "RENT" : "ELECTRIC";
        if (b.free) return name + " FREE";
        if (b.paid) return name + " PAID ($" + (b.full || b.price || 0) + ")";
        if (b.overdue) return name + " OVERDUE $" + b.price;
        if (b.early && b.kind === "rent") return name + " DUE $" + (b.full || b.price) + " (EARLY $" + b.price + ")";
        return name + " DUE $" + b.price;
      });
      footTxt = dateHdr + "  •  " + parts.join(" / ");
      if (selBills.some(b => b.overdue)) { footBg = "#f4d6d2"; footFg = "#8f1b16"; }
      else if (selBills.every(b => b.paid || b.free)) { footBg = "#d7eadc"; footFg = "#1f5a38"; }
      else { footBg = "#efe2c6"; footFg = "#5e2c16"; }
    } else if (calNotes[k]) {
      footTxt = dateHdr + ", " + A.calYear + "  •  " + calNotes[k].slice(0, 36);
    } else if (isT) {
      footTxt = dateHdr + ", " + A.calYear + "  •  TODAY  •  NO BILLS DUE";
    } else {
      footTxt = dateHdr + ", " + A.calYear + "  •  NO BILLS DUE";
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
  A.calVer++;
  calLastSharpKey = "";
  calLastProjKey = "";
  calLastSig = calStateSig();
  return calCanvas;
}

let calLastSig = "";

function getCalendarBillsForDay(y, m, d) {
  const iso = y + "-" + String(m + 1).padStart(2, "0") + "-" + String(d).padStart(2, "0");
  try {
    if (typeof _C.getBillsForDate === "function") {
      const info = _C.getBillsForDate(iso);
      if (info && Array.isArray(info.items) && info.items.length > 0) return info.items;
      // For dates strictly before move-in (wi) or first rent (hf) when browsing past months, show standard cycle preview
      const dtObj = new Date(y, m, d);
      const dow = dtObj.getDay();
      const moveIn = (typeof _C.wi === "function") ? _C.wi() : null;
      const firstRent = (typeof _C.hf === "function") ? _C.hf() : null;
      if (dow === 0 && firstRent && dtObj < firstRent) {
        const rentAmt = (typeof _C.z0 === "number") ? _C.z0 : 100;
        return [{ kind: "rent", iso, paid: false, early: false, overdue: false, due: false, price: rentAmt, full: rentAmt, free: false, label: "RENT CYCLE" }];
      }
      if ((dow === 3 || dow === 6) && moveIn && dtObj < moveIn) {
        const elecAmt = (typeof _C.H1 === "number") ? _C.H1 : 10;
        return [{ kind: "elec", iso, paid: false, early: false, overdue: false, due: false, price: elecAmt, full: elecAmt, free: false, label: "ELECTRIC CYCLE" }];
      }
      return [];
    }
  } catch (_) {}
  const dow = new Date(y, m, d).getDay();
  if (dow === 0) return [{ kind: "rent", iso, paid: false, early: true, overdue: false, due: false, price: 100, full: 100, free: false, label: "RENT DUE" }];
  if (dow === 3 || dow === 6) return [{ kind: "elec", iso, paid: false, early: false, overdue: false, due: false, price: 10, full: 10, free: false, label: "PAY ELECTRIC" }];
  return [];
}

function calStateSig() {
  let rp = 0, ep = 0, td = "";
  try {
    if (typeof _C.ao === "object" && _C.ao) {
      rp = Array.isArray(_C.ao.rentPaid) ? _C.ao.rentPaid.length : 0;
      ep = Array.isArray(_C.ao.elecPaid) ? _C.ao.elecPaid.length : 0;
    }
    if (typeof _C.xo === "function" && typeof _C.we === "function") td = _C.we(_C.xo());
  } catch (_) {}
  const sel = A.calSelected ? (A.calSelected.y + "-" + A.calSelected.m + "-" + A.calSelected.d) : "";
  return A.calYear + "|" + A.calMonth + "|" + sel + "|" + rp + "|" + ep + "|" + td;
}

A.CORK = { u0: 0.14, u1: 0.86, yBot: 1.029, yTop: 2.251 };

let calSharpCv = null;

function calPageQuad(y0w, y1w, off) {
  const { u0, u1 } = A.CAL;
  const pts = [A.blPt(u0, y1w, off), A.blPt(u1, y1w, off), A.blPt(u1, y0w, off), A.blPt(u0, y0w, off)]; // tl, tr, br, bl
  const out = [];
  for (const p of pts) {
    const c = A.camSpace(p);
    if (c[2] < A.NEAR) return null;
    const q = A.projC(c);
    out.push([q.x, q.y]);
  }
  return out;
}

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
  A.ctx.save();
  A.ctx.beginPath(); A.ctx.moveTo(e0[0], e0[1]); A.ctx.lineTo(e1[0], e1[1]); A.ctx.lineTo(e2[0], e2[1]); A.ctx.closePath(); A.ctx.clip();
  A.ctx.transform(a, b, c, dd, e, f);
  A.ctx.imageSmoothingEnabled = true;
  A.ctx.imageSmoothingQuality = "high";
  A.ctx.drawImage(img, 0, 0);
  A.ctx.restore();
}

function calPathQuad(q) {
  A.ctx.beginPath();
  A.ctx.moveTo(q[0][0], q[0][1]); A.ctx.lineTo(q[1][0], q[1][1]); A.ctx.lineTo(q[2][0], q[2][1]); A.ctx.lineTo(q[3][0], q[3][1]);
  A.ctx.closePath();
}

function drawSharpCalendar(ti, lightMix) {
  if (A.view !== "calendar" || A.camAnim || !calCanvas) {
    if (calProjCv && A.view !== "calendar" && calProjCv.width > 1) {
      calProjCv.width = 1; calProjCv.height = 1; calLastProjKey = "";
    }
    return;
  }
  A.updateProj();
  const { yBot, yMid, yTop } = A.CAL;
  const upQ = calPageQuad(yMid + 0.005, yTop, A.CAL.offTop);
  const loQ = calPageQuad(yBot, yMid - 0.005, A.CAL.offBot);
  if (!upQ || !loQ) return;

  // 1 & 2. Compute lighting tint matching real room darkness (no artificial light-off floor) + lightning flash
  const day = A.clamp(ti.dayMix, 0, 1), dusk = A.clamp(ti.duskMix || 0, 0, 1), lit = A.clamp(lightMix, 0, 1);
  const ws = window.__ydtbWeatherState || {};
  const wStorm = A.clamp(ws.stormMix || 0, 0, 1);
  const wRain = A.clamp(ws.rainMix || 0, 0, 1);
  const wBolt = A.clamp(ws.lightning || 0, 0, 1);
  // cp42: no brightening of its own. Follow the room light at the calendar wall (left wall, away from the window):
  // day sky, dusk, bulb, weather dimming, faint clear-night moon spill, lightning. Never lifts above the room.
  const moonW = (1 - wStorm) * (1 - wRain * 0.80);
  const moonN = A.clamp((0.30 - day) / 0.26, 0, 1) * (1 - dusk * 0.60) * moonW;
  const dayBase = 0.92 * day * (1 - wRain * 0.30) * (1 - wStorm * 0.45) + 0.30 * dusk * (1 - day) ;
  const bulbBase = lit * (0.62 + 0.30 * day);
  const nightBase = (1 - day) * (0.018 + 0.030 * moonN);
  const roomVis = A.clamp(Math.max(dayBase, bulbBase, nightBase) * (1 - wStorm * 0.25 * (1 - lit)) + wBolt * 0.10 * (1 - lit * 0.5), 0.012, 1.0);
  let tr = A.lerp(0.76, 1.0, Math.max(day, lit)), tg = A.lerp(0.72, 0.98, Math.max(day, lit)), tb = A.lerp(0.84, 0.94, Math.max(day, lit));
  if (lit > 0.05 && day < 0.8) {
    // Warm Edison tint when bulb lights the dark room
    tr = A.lerp(tr, 1.0, lit * (1 - day) * 0.55);
    tg = A.lerp(tg, 0.88, lit * (1 - day) * 0.55);
    tb = A.lerp(tb, 0.72, lit * (1 - day) * 0.55);
  }
  tr = A.lerp(tr, 1.0, dusk * 0.45); tg = A.lerp(tg, 0.88, dusk * 0.45); tb = A.lerp(tb, 0.76, dusk * 0.45);
  if (wBolt > 0.02) {
    tr = A.lerp(tr, 0.85, wBolt * 0.5); tg = A.lerp(tg, 0.92, wBolt * 0.5); tb = A.lerp(tb, 1.0, wBolt * 0.5);
  }
  tr *= roomVis; tg *= roomVis; tb *= roomVis;
  // cp45: match the close-up to the calendar as lit in the room view (measured room/close-up per channel).
  // Day close-up was ~1.9x too bright; clear night, bulb-lit night and lightning close-ups were too dark and missed the room tint.
  {
    const wDay = A.clamp(day, 0, 1);
    const wLit = lit * (1 - day);
    const wBoltK = wBolt * (1 - lit) * (1 - day);
    const wNight = (1 - day) * (1 - lit) * (1 - wBolt) * (1 - dusk);
    const gR = 1 + wDay * (0.51 - 1) + wLit * (0.94 - 1) + wBoltK * (1.28 - 1) + wNight * (1.40 - 1);
    const gG = 1 + wDay * (0.56 - 1) + wLit * (0.80 - 1) + wBoltK * (1.38 - 1) + wNight * (1.80 - 1);
    const gB = 1 + wDay * (0.63 - 1) + wLit * (0.65 - 1) + wBoltK * (1.47 - 1) + wNight * (2.38 - 1);
    tr *= gR; tg *= gG; tb *= gB;
  }
  const trI = Math.round(tr * 255), tgI = Math.round(tg * 255), tbI = Math.round(tb * 255);

  const m = A.ctx.getTransform();
  const devScale = Math.max(0.5, Math.hypot(m.a, m.b) || 1);
  const pageWs = Math.max(Math.hypot(upQ[1][0] - upQ[0][0], upQ[1][1] - upQ[0][1]), Math.hypot(loQ[1][0] - loQ[0][0], loQ[1][1] - loQ[0][1]));
  const k = Math.min(CAL_TEX_SCALE, Math.max(1, (pageWs * devScale) / CAL_W * 1.02));
  const SW = Math.round(CAL_W * k), SH = Math.round(CAL_H * k);
  const cvHost = A.ctx.canvas;
  const pw = cvHost ? cvHost.width : Math.round(A.LW * devScale);
  const ph = cvHost ? cvHost.height : Math.round(A.LH * devScale);
  const sharpKey = A.calVer + "|" + SW + "x" + SH + "|" + trI + "," + tgI + "," + tbI;
  const projKey = sharpKey + "|" + pw + "x" + ph + "|" + A.cam.x.toFixed(4) + "," + A.cam.y.toFixed(4) + "," + A.cam.z.toFixed(4) + "," + A.cam.yaw.toFixed(4) + "," + A.cam.pitch.toFixed(4) + "|" + Math.round(lit * 100) + "," + Math.round(day * 100);

  if (calProjCv && calProjCrop && calLastProjKey === projKey && calProjCrop.pw === pw && calProjCrop.ph === ph &&
      calProjCv.width === calProjCrop.w && calProjCv.height === calProjCrop.h) {
    const smPrev = A.ctx.imageSmoothingEnabled;
    A.ctx.imageSmoothingEnabled = false;
    // Pass 1b: blit only the tight calendar rectangle (device-pixel aligned) instead of the full viewport
    A.ctx.drawImage(calProjCv, calProjCrop.x / calProjCrop.sx, calProjCrop.y / calProjCrop.sy, calProjCrop.w / calProjCrop.sx, calProjCrop.h / calProjCrop.sy);
    A.ctx.imageSmoothingEnabled = smPrev;
    A.aptPerfStats.calCacheHits++;
    return;
  }

  // Pass 1b: tight bounding box of both pages plus the wire-O rings (which bulge out to the left of the pages),
  // padded by 4 logical px, snapped outward to whole device pixels and clamped to the viewport.
  let bbX0 = Infinity, bbY0 = Infinity, bbX1 = -Infinity, bbY1 = -Infinity;
  const bbAdd = (x, y) => { if (x < bbX0) bbX0 = x; if (y < bbY0) bbY0 = y; if (x > bbX1) bbX1 = x; if (y > bbY1) bbY1 = y; };
  for (const Q of [upQ, loQ]) for (const pt of Q) bbAdd(pt[0], pt[1]);
  {
    const { u0, u1 } = A.CAL;
    const holeU = (i) => u0 + (u1 - u0) * ((46 + (CAL_W - 92) * (i / 13)) / CAL_W);
    const upY = (cy) => A.lerp(yTop, yMid + 0.005, cy / 600);
    const loY = (cy) => A.lerp(yMid - 0.005, yBot, (cy - 600) / 600);
    for (let ci = 0; ci < 14; ci++) {
      const cu = holeU(ci);
      const hT = A.proj(A.blPt(cu, upY(586), A.CAL.offTop + 0.0015));
      const hB = A.proj(A.blPt(cu, loY(614), A.CAL.offBot + 0.0015));
      const hTc = A.proj(A.blPt(cu, upY(586 - 6), A.CAL.offTop + 0.0015));
      if (hT.d < A.NEAR || hB.d < A.NEAR) continue;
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
  const sxD = pw / A.LW, syD = ph / A.LH;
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
    if (tr <= 1 && tg <= 1 && tb <= 1) {
      sg.save();
      sg.globalCompositeOperation = "multiply";
      sg.fillStyle = "rgb(" + trI + "," + tgI + "," + tbI + ")";
      sg.fillRect(0, 0, SW, SH);
      sg.restore();
    } else {
      // cp45: a channel above 1 brightens past the source art, which a multiply fill cannot do
      const im = sg.getImageData(0, 0, SW, SH), px = im.data;
      for (let i = 0; i < px.length; i += 4) {
        px[i] = Math.min(255, px[i] * tr);
        px[i + 1] = Math.min(255, px[i + 1] * tg);
        px[i + 2] = Math.min(255, px[i + 2] * tb);
      }
      sg.putImageData(im, 0, 0);
    }
    calLastSharpKey = sharpKey;
  }

  if (!calProjCv) calProjCv = document.createElement("canvas");
  if (calProjCv.width !== crW || calProjCv.height !== crH) { calProjCv.width = crW; calProjCv.height = crH; }
  const pg = calProjCv.getContext("2d");
  pg.setTransform(1, 0, 0, 1, 0, 0);
  pg.clearRect(0, 0, crW, crH);
  pg.setTransform(sxD, 0, 0, syD, -crX, -crY);
  const _savedCalCtx = A.ctx;
  A.ctx = pg;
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
  A.ctx.save();
  for (const Q of [upQ, loQ]) {
    calPathQuad(Q);
    A.ctx.save();
    A.ctx.clip();
    const topY = Math.min(Q[0][1], Q[1][1]), botY = Math.max(Q[2][1], Q[3][1]);
    const grd = A.ctx.createLinearGradient(0, topY, 0, botY);
    grd.addColorStop(0, "rgba(255,236,200," + (0.05 * lit + 0.02).toFixed(3) + ")");
    grd.addColorStop(0.55, "rgba(0,0,0,0)");
    grd.addColorStop(1, "rgba(40,26,14," + (0.07 + 0.05 * (1 - day)).toFixed(3) + ")");
    A.ctx.fillStyle = grd;
    A.ctx.fillRect(-4, topY - 2, A.LW + 8, botY - topY + 4);
    A.ctx.restore();
    // thin inner edge shading (paper thickness shadow)
    A.ctx.save();
    A.ctx.clip();
    A.ctx.strokeStyle = "rgba(60,42,26,0.22)";
    A.ctx.lineWidth = 1.2;
    calPathQuad(Q);
    A.ctx.stroke();
    A.ctx.restore();
  }
  A.ctx.restore();

  // 5. Pass 12 fix #6: crisp metallic wire-O rings, each loop passing exactly through its punched hole pair
  const { u0, u1 } = A.CAL;
  A.ctx.save();
  // cp45: binding rings get the same light tint as the pages (they were drawn untinted and glowed white at night)
  const ringRGB = (r, g, b, a) => {
    const R = Math.min(255, Math.round(r * tr)), G = Math.min(255, Math.round(g * tg)), B = Math.min(255, Math.round(b * tb));
    return a == null ? "rgb(" + R + "," + G + "," + B + ")" : "rgba(" + R + "," + G + "," + B + "," + a + ")";
  };
  A.ctx.lineCap = "round";
  A.ctx.lineJoin = "round";
  const holeU = (i) => u0 + (u1 - u0) * ((46 + (CAL_W - 92) * (i / 13)) / CAL_W);
  // upper page: canvas y 0..600 -> world yTop .. yMid+0.005 ; lower page: canvas y 600..1200 -> yMid-0.005 .. yBot
  const upY = (cy) => A.lerp(yTop, yMid + 0.005, cy / 600);
  const loY = (cy) => A.lerp(yMid - 0.005, yBot, (cy - 600) / 600);
  for (let ci = 0; ci < 14; ci++) {
    const cu = holeU(ci);
    const hT = A.proj(A.blPt(cu, upY(586), A.CAL.offTop + 0.0015));
    const hB = A.proj(A.blPt(cu, loY(614), A.CAL.offBot + 0.0015));
    const hTc = A.proj(A.blPt(cu, upY(586 - 6), A.CAL.offTop + 0.0015));
    if (hT.d < A.NEAR || hB.d < A.NEAR) continue;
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
      A.ctx.beginPath();
      A.ctx.moveTo(pts[0][0] + dx, pts[0][1] + dy);
      for (let k = 1; k < pts.length; k++) A.ctx.lineTo(pts[k][0] + dx, pts[k][1] + dy);
      A.ctx.stroke();
    };
    const wire = Math.max(2.2, holeR * 0.95);
    // soft drop shadow on paper
    A.ctx.strokeStyle = ringRGB(28, 22, 16, 0.38);
    A.ctx.lineWidth = wire * 1.15;
    strokePts(wire * 0.35, wire * 0.45);
    // dark steel edge (cylinder silhouette)
    A.ctx.strokeStyle = ringRGB(58, 61, 66);
    A.ctx.lineWidth = wire;
    strokePts(0, 0);
    // mid steel body
    A.ctx.strokeStyle = ringRGB(132, 137, 144);
    A.ctx.lineWidth = wire * 0.72;
    strokePts(0, 0);
    // cylindrical specular highlight offset toward the upper-left light
    A.ctx.strokeStyle = ringRGB(236, 240, 246, 0.95);
    A.ctx.lineWidth = wire * 0.26;
    strokePts(-wire * 0.18, -wire * 0.16);
    // punched-hole shadow where the wire enters the paper (keeps ring seated in its hole)
    for (const hp of [hT, hB]) {
      A.ctx.fillStyle = ringRGB(24, 19, 14, 0.55);
      A.ctx.beginPath(); A.ctx.ellipse(hp.x, hp.y, holeR * 0.62, holeR * 0.42, 0, 0, Math.PI * 2); A.ctx.fill();
      A.ctx.strokeStyle = ringRGB(120, 124, 130);
      A.ctx.lineWidth = wire * 0.7;
      A.ctx.beginPath(); A.ctx.moveTo(hp.x, hp.y - holeR * 0.1); A.ctx.lineTo(pts[hp === hT ? 1 : pts.length - 2][0], pts[hp === hT ? 1 : pts.length - 2][1]); A.ctx.stroke();
    }
  }
  A.ctx.restore();
  } finally {
    A.ctx = _savedCalCtx;
  }
  calLastProjKey = projKey;
  calProjCrop = { x: crX, y: crY, w: crW, h: crH, sx: sxD, sy: syD, pw, ph };
  A.aptPerfStats.calCacheMisses++;
  const smPrev2 = A.ctx.imageSmoothingEnabled;
  A.ctx.imageSmoothingEnabled = false;
  A.ctx.drawImage(calProjCv, crX / sxD, crY / syD, crW / sxD, crH / syD);
  A.ctx.imageSmoothingEnabled = smPrev2;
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
  const u = A.lerp(A.CAL.u0, A.CAL.u1, cx / CAL_W);
  const y = A.lerp(A.CAL.yMid - 0.005, A.CAL.yBot, (cy - 600) / 600);
  return A.proj(A.blPt(u, y, A.CAL.offBot));
}

function calRectFromCanvas(x0, y0, x1, y1, pad) {
  const p = pad || 0;
  const pts = [calLowerProj(x0, y0), calLowerProj(x1, y0), calLowerProj(x1, y1), calLowerProj(x0, y1)];
  const xs = pts.map(q => q.x), ys = pts.map(q => q.y);
  const rx = Math.min(...xs) - p, ry = Math.min(...ys) - p;
  return { x: rx, y: ry, w: Math.max(...xs) - rx + p, h: Math.max(...ys) - ry + p };
}

function computeCalendarHits() {
  A.updateProj();
  const prev = calRectFromCanvas(34, 634, 128, 704, 4);
  const next = calRectFromCanvas(640, 634, 734, 704, 4);
  const days = [];
  const gx0 = 34, gy0 = 750, colW = 100;
  const nRows = Math.max(4, Math.ceil((new Date(A.calYear, A.calMonth, 1).getDay() + new Date(A.calYear, A.calMonth + 1, 0).getDate()) / 7));
  const rowH = 396 / nRows;
  const firstDow = new Date(A.calYear, A.calMonth, 1).getDay();
  const daysInMonth = new Date(A.calYear, A.calMonth + 1, 0).getDate();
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
  A.calMonth += delta;
  while (A.calMonth < 0) { A.calMonth += 12; A.calYear -= 1; }
  while (A.calMonth > 11) { A.calMonth -= 12; A.calYear += 1; }
  calDirty = true;
  A.ensureCalendarTexture(true);
  A.sndTink(0.45);
}

function onCalendarClick(p) {
  if (A.view !== "calendar" || A.camAnim) return false;
  if (!A.calHits) A.calHits = A.computeCalendarHits();
  if (A.hitRect(A.calHits.prev, p)) {
    A.changeCalendarMonth(-1);
    return true;
  }
  if (A.hitRect(A.calHits.next, p)) {
    A.changeCalendarMonth(1);
    return true;
  }
  for (let i = 0; i < A.calHits.days.length; i++) {
    const item = A.calHits.days[i];
    if (A.hitRect(item.rect, p)) {
      if (A.calSelected && A.calSelected.y === A.calYear && A.calSelected.m === A.calMonth && A.calSelected.d === item.day) {
        A.calSelected = null;
      } else {
        A.calSelected = { y: A.calYear, m: A.calMonth, d: item.day };
      }
      calDirty = true;
      A.ensureCalendarTexture(true);
      A.sndTink(0.4);
      return true;
    }
  }
  return false;
}

addEventListener("keydown", (ev) => {
  if (!A.isApartmentActive()) return;
  if (A.view === "corkboard" && !A.camAnim && A.corkHandPicker) {
    if (ev.key === "ArrowLeft") { A.stepHandPicker(-1); ev.preventDefault(); return; }
    if (ev.key === "ArrowRight") { A.stepHandPicker(1); ev.preventDefault(); return; }
    if (ev.key === "Enter" || ev.key === " ") {
      const st = A.getCorkboardLiveState();
      const h = st.hands[A.corkHandPicker.idx];
      if (h) A.selectCorkHand(h.id);
      ev.preventDefault();
      return;
    }
    if (ev.key === "Escape") { A.closeHandPicker(); ev.preventDefault(); return; }
  }
  if (ev.key !== "Escape") return;
  if (A.view === "corkboard" && !A.camAnim && A.corkPerkCard) {
    if (!A.corkPerkCard.closing) { A.corkPerkCard.closing = true; A.corkPerkCard.closeT0 = performance.now(); }
    try { const C = window._YDTB_CORE; if (C && typeof C.nd === "function") C.nd("cardPlace"); else A.sndTink(0.45); } catch (_) { A.sndTink(0.45); }
    ev.preventDefault();
    return;
  }
  if (A.view === "corkboard" && !A.camAnim && A.corkNoteZoom) {
    if (!A.corkNoteZoom.closing) { A.corkNoteZoom.closing = true; A.corkNoteZoom.closeT0 = performance.now(); }
    // Category 1 Pass A (C1-2): match the tap-to-close note sound (cardPlace), sndTink only as fallback
    try { const C = window._YDTB_CORE; if (C && typeof C.nd === "function") C.nd("cardPlace"); else A.sndTink(0.45); } catch (_) { A.sndTink(0.45); }
    ev.preventDefault();
    return;
  }
  if (A.view === "hallway" && A.exitHallway) {
    A.exitHallway();
    ev.preventDefault();
    return;
  }
  if ((A.view === "window" || A.view === "windowClose" || A.view === "calendar" || A.view === "corkboard") && !A.camAnim) {
    A.stepBack();
    ev.preventDefault();
    return;
  }
  let onPc = false;
  const C = window._YDTB_CORE;
  try { onPc = !!(C && C.currentScreen === "pc" && !C.ee); } catch (_) { onPc = false; }
  if (!onPc || A.camAnim) return;
  try {
    C.Zr = { key: "pcClose", t: performance.now() };
    C.Le = null; C.transitionToScreen("main"); C.Xn();
    (C.R.menu = C.R.menu || []).push("pc>main (esc)");
    ev.preventDefault();
  } catch (err) { console.error("REAL_APT esc", err); }
}, false);

A.catReset();

try {
  window.addEventListener("keydown", (ev) => {
    if (A.view !== "painting" || A.camAnim) return;
    if (ev.key === "ArrowLeft" || ev.key === "a" || ev.key === "A") { A.nudgePainting(-2.2); ev.preventDefault(); }
    else if (ev.key === "ArrowRight" || ev.key === "d" || ev.key === "D") { A.nudgePainting(2.2); ev.preventDefault(); }
    else if (ev.key === " " || ev.key === "Enter") { if (A.paintMG.hammerHeld) A.strikePaintingNail(); else A.paintMG.hammerHeld = true; ev.preventDefault(); }
    else if (ev.key === "Escape") { A.stepBack(); ev.preventDefault(); }
  });
} catch (_) {}
})();
