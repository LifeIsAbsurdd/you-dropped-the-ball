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
  const customSrc = A.CALENDAR_MONTH_IMAGES[A.calMonth];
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
    drawGenericMonthArt(g, A.calMonth, picX, picY, picW, picH);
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

A.CORK = { u0: 0.14, u1: 0.86, yBot: 1.10, yTop: 2.18 };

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

  // 1 & 2. Compute lighting tint + device-pixel scale; check full projected close-up cache first (Perf Pass 1 Fix 3)
  const day = A.clamp(ti.dayMix, 0, 1), dusk = A.clamp(ti.duskMix || 0, 0, 1), lit = A.clamp(lightMix, 0, 1);
  let tr = A.lerp(0.80, 1.0, day), tg = A.lerp(0.72, 0.985, day), tb = A.lerp(0.62, 0.955, day);
  tr = A.lerp(tr, 1.0, dusk * 0.5); tg = A.lerp(tg, 0.90, dusk * 0.5); tb = A.lerp(tb, 0.80, dusk * 0.5);
  const dim = A.lerp(0.46, 1.0, lit);
  tr *= dim; tg *= dim; tb *= dim;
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
    A.ctx.strokeStyle = "rgba(28,22,16,0.38)";
    A.ctx.lineWidth = wire * 1.15;
    strokePts(wire * 0.35, wire * 0.45);
    // dark steel edge (cylinder silhouette)
    A.ctx.strokeStyle = "rgb(58,61,66)";
    A.ctx.lineWidth = wire;
    strokePts(0, 0);
    // mid steel body
    A.ctx.strokeStyle = "rgb(132,137,144)";
    A.ctx.lineWidth = wire * 0.72;
    strokePts(0, 0);
    // cylindrical specular highlight offset toward the upper-left light
    A.ctx.strokeStyle = "rgba(236,240,246,0.95)";
    A.ctx.lineWidth = wire * 0.26;
    strokePts(-wire * 0.18, -wire * 0.16);
    // punched-hole shadow where the wire enters the paper (keeps ring seated in its hole)
    for (const hp of [hT, hB]) {
      A.ctx.fillStyle = "rgba(24,19,14,0.55)";
      A.ctx.beginPath(); A.ctx.ellipse(hp.x, hp.y, holeR * 0.62, holeR * 0.42, 0, 0, Math.PI * 2); A.ctx.fill();
      A.ctx.strokeStyle = "rgb(120,124,130)";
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
  if (A.view === "corkboard" && !A.camAnim && A.corkNoteZoom) {
    if (!A.corkNoteZoom.closing) { A.corkNoteZoom.closing = true; A.corkNoteZoom.closeT0 = performance.now(); }
    // Category 1 Pass A (C1-2): match the tap-to-close note sound (cardPlace), sndTink only as fallback
    try { if (typeof nd === "function") nd("cardPlace"); else A.sndTink(0.45); } catch (_) { A.sndTink(0.45); }
    ev.preventDefault();
    return;
  }
  if ((A.view === "window" || A.view === "windowClose" || A.view === "calendar" || A.view === "corkboard") && !A.camAnim) {
    A.stepBack();
    ev.preventDefault();
    return;
  }
  let onPc = false;
  try { onPc = (L === "pc" && !ee); } catch (_) { onPc = false; }
  if (!onPc || A.camAnim) return;
  try {
    Zr = { key: "pcClose", t: performance.now() };
    Le = null; gl("main"); Xn();
    (R.menu = R.menu || []).push("pc>main (esc)");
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
