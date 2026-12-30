// Procedural 2D textures: crooked painting, corkboard, DTB pack art, props atlas
(function () {
  "use strict";
  const S = window._YDTB_SCENE;
function makePaintingCanvas() {
  const cv = document.createElement("canvas");
  cv.width = 512; cv.height = 640;
  const g = cv.getContext("2d");

  // Aged gloomy oil painting sky (muted teal-ochre storm clouds)
  const sky = g.createLinearGradient(0, 0, 0, 390);
  sky.addColorStop(0, "#243033");
  sky.addColorStop(0.45, "#4d5952");
  sky.addColorStop(0.82, "#8f7a53");
  sky.addColorStop(1, "#b48b55");
  g.fillStyle = sky;
  g.fillRect(0, 0, 512, 640);

  // Expressive oil-paint cloud swirls
  for (let i = 0; i < 42; i++) {
    const x = ((i * 97) % 512);
    const y = 30 + ((i * 53) % 270);
    const r = 35 + (i % 5) * 18;
    const gr = g.createRadialGradient(x, y, 4, x, y, r);
    gr.addColorStop(0, i % 2 === 0 ? "rgba(218,195,148,0.22)" : "rgba(32,38,36,0.28)");
    gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }

  // Distant dark moody mountain ridge
  g.fillStyle = "#2b3230";
  g.beginPath();
  g.moveTo(0, 390); g.lineTo(70, 315); g.lineTo(155, 345); g.lineTo(255, 278);
  g.lineTo(350, 330); g.lineTo(435, 290); g.lineTo(512, 340); g.lineTo(512, 420); g.lineTo(0, 420);
  g.closePath(); g.fill();

  // Foreground dark stormy sea / rolling field
  const fg = g.createLinearGradient(0, 370, 0, 640);
  fg.addColorStop(0, "#3b3a2e");
  fg.addColorStop(0.5, "#28241b");
  fg.addColorStop(1, "#18140f");
  g.fillStyle = fg;
  g.fillRect(0, 375, 512, 265);

  // Lonely crooked cypress/dead tree silhouette + moody glowing moon/orb
  g.fillStyle = "rgba(235,212,158,0.72)";
  g.beginPath(); g.arc(368, 148, 32, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#17130e"; g.lineWidth = 11; g.lineCap = "round";
  g.beginPath(); g.moveTo(138, 520); g.quadraticCurveTo(148, 400, 126, 265); g.stroke();
  g.lineWidth = 5;
  g.beginPath(); g.moveTo(133, 355); g.lineTo(82, 305); g.moveTo(131, 315); g.lineTo(186, 274); g.stroke();

  // Water-damage brown stain bloom creeping up bottom-right & top-left
  const st1 = g.createRadialGradient(415, 540, 20, 415, 540, 210);
  st1.addColorStop(0, "rgba(44,24,10,0.82)");
  st1.addColorStop(0.55, "rgba(68,42,18,0.48)");
  st1.addColorStop(0.88, "rgba(38,20,8,0.38)");
  st1.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = st1; g.fillRect(0, 0, 512, 640);

  const st2 = g.createRadialGradient(70, 95, 10, 70, 95, 135);
  st2.addColorStop(0, "rgba(52,32,14,0.58)");
  st2.addColorStop(0.8, "rgba(76,50,24,0.25)");
  st2.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = st2; g.fillRect(0, 0, 512, 640);

  // Diagonal jagged TEAR / GASH across the canvas revealing dark raw backing!
  g.save();
  g.beginPath();
  g.moveTo(168, 125); g.lineTo(208, 195); g.lineTo(222, 268); g.lineTo(278, 360);
  g.lineTo(318, 468); g.lineTo(298, 474); g.lineTo(255, 366); g.lineTo(204, 275);
  g.lineTo(189, 200); g.closePath();
  g.fillStyle = "#0e0a07";
  g.fill();
  // Frayed pale canvas fibers along the tear lip
  g.strokeStyle = "#cdb892"; g.lineWidth = 3.2;
  g.stroke();
  g.restore();

  // Craquelure (fine spiderweb oil-paint aging cracks)
  g.strokeStyle = "rgba(18,12,8,0.42)";
  g.lineWidth = 1.2;
  for (let i = 0; i < 36; i++) {
    let x = (i * 73) % 512, y = (i * 119) % 640;
    g.beginPath(); g.moveTo(x, y);
    for (let s = 0; s < 6; s++) {
      x += Math.cos(i * 1.7 + s * 1.3) * 26;
      y += Math.sin(i * 2.1 + s * 0.9) * 26;
      g.lineTo(x, y);
    }
    g.stroke();
  }

  // Flaking missing paint patches exposing pale gesso
  const chips = [[92, 430, 26, 14], [385, 290, 22, 16], [240, 140, 18, 11], [150, 560, 30, 16]];
  for (const [cx, cy, rw, rh] of chips) {
    g.fillStyle = "#bfa985";
    g.beginPath(); g.ellipse(cx, cy, rw, rh, 0.3, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "rgba(25,16,9,0.7)"; g.lineWidth = 1.5; g.stroke();
  }

  // Aged sepia varnish & inner frame shadow vignette
  const vig = g.createRadialGradient(256, 320, 140, 256, 320, 380);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(16,10,5,0.62)");
  g.fillStyle = vig; g.fillRect(0, 0, 512, 640);
  return cv;
}

// 1b. Pass 22 Showcase High-Res Interactive Corkboard Canvas (1024x1024 @ 2x = 2048x2048, live state -> mat 12)
const CORK_W = 1024, CORK_H = 1024;
const CORK_LAYOUT = {
  W: CORK_W,
  H: CORK_H,
  handStack: { x: 156, y: 152, w: 248, h: 244, rot: -0.024 },
  hands: [
    { id: "light",  name: "LIGHT",  x: 156, y: 152, w: 248, h: 244, rot: -0.024 }
  ],
  notes: {
    card:   { id: "card",   label: "REPORT CARD", x: 548, y: 96,  w: 438, h: 298, rot:  0.016 },
    tasks:  { id: "tasks",  label: "TASKS",       x: 40,  y: 414, w: 446, h: 282, rot: -0.014 },
    goals:  { id: "goals",  label: "GOALS",       x: 512, y: 416, w: 230, h: 276, rot:  0.026 },
    quests: { id: "quests", label: "QUESTS",      x: 764, y: 418, w: 222, h: 274, rot: -0.020 }
  },
  // v131 cp47: 2 rows of 3 enamel perk badges (visual r=56, hitR=72 -> >=44 CSS px tap targets on phone)
  perks: [
    { i: 0, cx: 400, cy: 791, r: 56, hitR: 72 },
    { i: 1, cx: 616, cy: 791, r: 56, hitR: 72 },
    { i: 2, cx: 832, cy: 791, r: 56, hitR: 72 },
    { i: 3, cx: 400, cy: 923, r: 56, hitR: 72 },
    { i: 4, cx: 616, cy: 923, r: 56, hitR: 72 },
    { i: 5, cx: 832, cy: 923, r: 56, hitR: 72 }
  ]
};

// Reusable crisp vector painters shared by the 3D corkboard texture AND native-DPI lifted papers / locked perk card
function _corkFitText(g, txt, maxW, px, fontSpec) {
  let sz = px;
  g.font = fontSpec(sz);
  const mw = g.measureText(txt).width;
  if (mw > maxW && mw > 0) {
    sz = Math.max(10, sz * (maxW / mw));
    g.font = fontSpec(sz);
  }
  return sz;
}

function drawCorkNote(g, id, w, h, st, opts) {
  st = st || {};
  const lifted = !!(opts && opts.lifted);
  const fElite = '"Cork Elite", "Courier New", monospace';
  const fKalam = '"Cork Kalam", "Comic Sans MS", cursive';
  const fPat   = '"Cork Patrick", "Trebuchet MS", sans-serif';
  const fitText = (txt, maxW, px, fontSpec) => _corkFitText(g, txt, maxW, px, fontSpec);

  if (id === "card") {
    const rank = st.rank != null ? st.rank : 0;
    const bosses = st.bosses != null ? st.bosses : 0;
    const title = st.title || "LAME";
    const checkpoint = st.checkpoint != null ? st.checkpoint : 1;
    const worthText = st.worthText || "W0";

    const rcBg = g.createLinearGradient(-w * 0.5, -h * 0.5, w * 0.5, h * 0.5);
    rcBg.addColorStop(0, "#fbf5e6");
    rcBg.addColorStop(1, "#ede1c6");
    g.fillStyle = rcBg;
    g.beginPath(); g.roundRect(-w * 0.5, -h * 0.5, w, h, 4); g.fill();
    g.shadowColor = "transparent"; g.shadowBlur = 0; g.shadowOffsetX = 0; g.shadowOffsetY = 0;

    // Classic index card top crimson double-rule + pale blue horizontal lines
    g.strokeStyle = "rgba(196,64,54,0.68)"; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(-w * 0.5 + 18, -h * 0.5 + 62); g.lineTo(w * 0.5 - 18, -h * 0.5 + 62); g.stroke();
    g.lineWidth = 1;
    g.beginPath(); g.moveTo(-w * 0.5 + 18, -h * 0.5 + 67); g.lineTo(w * 0.5 - 18, -h * 0.5 + 67); g.stroke();
    g.strokeStyle = "rgba(74,118,166,0.25)"; g.lineWidth = 1.2;
    for (let ly = -h * 0.5 + 108; ly < h * 0.5 - 14; ly += 42) {
      g.beginPath(); g.moveTo(-w * 0.5 + 18, ly); g.lineTo(w * 0.5 - 18, ly); g.stroke();
    }
    g.strokeStyle = "rgba(130,104,70,0.34)"; g.lineWidth = 1.5;
    g.strokeRect(-w * 0.5 + 1, -h * 0.5 + 1, w - 2, h - 2);

    // Header + Rank Title Stamp
    g.textAlign = "left"; g.textBaseline = "middle";
    g.fillStyle = "#26140a";
    g.font = "700 28px " + fElite;
    g.fillText("REPORT CARD", -w * 0.5 + 24, -h * 0.5 + 36);

    // Crimson stamped tier pill on top-right
    const pillW = 136, pillH = 32, pillX = w * 0.5 - pillW - 18, pillY = -h * 0.5 + 19;
    g.strokeStyle = "#9c1e15"; g.lineWidth = 2.8;
    g.fillStyle = "rgba(184,46,36,0.14)";
    g.beginPath(); g.roundRect(pillX, pillY, pillW, pillH, 5); g.fill(); g.stroke();
    g.textAlign = "center"; g.fillStyle = "#8e1911";
    fitText(String(title).toUpperCase(), pillW - 14, 18.5, (s) => "700 " + s.toFixed(1) + "px " + fElite);
    g.fillText(String(title).toUpperCase(), pillX + pillW * 0.5, pillY + pillH * 0.5 + 1);

    // Live stats rows (rank & boss count split cleanly; Worth gold everywhere)
    const rows = [
      ["RANK", "RANK " + rank],
      ["BOSSES BEATEN", String(bosses)],
      ["CHECKPOINT", "LV " + checkpoint],
      ["TOTAL WORTH", String(worthText).replace(/₩/g, "W")]
    ];
    let ry = -h * 0.5 + 94;
    for (const [k, v] of rows) {
      g.textAlign = "left"; g.fillStyle = "#523826";
      g.font = "700 20px " + fElite;
      g.fillText(k, -w * 0.5 + 24, ry);
      g.textAlign = "right";
      g.font = "700 24px " + fElite;
      if (k === "TOTAL WORTH") {
        g.lineWidth = 3.2; g.strokeStyle = "rgba(42,26,12,0.88)"; g.lineJoin = "round";
        g.strokeText(v, w * 0.5 - 24, ry);
        g.fillStyle = "#F6D678";
      } else {
        g.fillStyle = "#1b0e06";
      }
      g.fillText(v, w * 0.5 - 24, ry);
      ry += 42;
    }

    g.textAlign = "center"; g.fillStyle = "#5c3f28";
    g.font = "700 15.5px " + fPat;
    g.fillText(lifted ? "LIVE PLAYER REPORT • APT 67D" : "TAP ANY CARD TO ZOOM IN", 0, h * 0.5 - 16);
    return;
  }

  if (id === "tasks") {
    const tasks = Array.isArray(st.tasks) && st.tasks.length ? st.tasks : [
      ["BEAT LEVEL 1", false], ["COLLECT A CARD", false], ["BEAT A BOSS", false], ["SAVE 100 WORTH", false]
    ];
    const shown = tasks.slice(0, 4);
    const doneCount = shown.filter((t) => !!(t && t[1])).length;
    const totalCount = shown.length;

    const tkBg = g.createLinearGradient(-w * 0.5, -h * 0.5, -w * 0.5, h * 0.5);
    tkBg.addColorStop(0, "#fdf6dc");
    tkBg.addColorStop(1, "#f2e5ba");
    g.fillStyle = tkBg;
    g.beginPath(); g.roundRect(-w * 0.5, -h * 0.5, w, h, 4); g.fill();
    g.shadowColor = "transparent"; g.shadowBlur = 0; g.shadowOffsetX = 0; g.shadowOffsetY = 0;

    // Notepad header bar
    g.fillStyle = "#325278";
    g.beginPath(); g.roundRect(-w * 0.5, -h * 0.5, w, 50, [4, 4, 0, 0]); g.fill();
    g.textAlign = "left"; g.textBaseline = "middle";
    g.fillStyle = "#faf5e6";
    g.font = "700 24px " + fKalam;
    g.fillText("TASKS CHECKLIST", -w * 0.5 + 46, -h * 0.5 + 26);

    // Live "x of 4 done" progress pill in header
    const progTxt = doneCount + " OF " + totalCount + " DONE";
    const ppW = 122, ppH = 26, ppX = w * 0.5 - ppW - 44, ppY = -h * 0.5 + 12;
    g.fillStyle = doneCount >= totalCount ? "rgba(44,148,76,0.92)" : "rgba(22,36,56,0.72)";
    g.beginPath(); g.roundRect(ppX, ppY, ppW, ppH, 13); g.fill();
    g.strokeStyle = doneCount >= totalCount ? "#9ef0b8" : "rgba(244,232,198,0.58)";
    g.lineWidth = 1.4; g.stroke();
    g.textAlign = "center"; g.fillStyle = "#fff8e6";
    g.font = "700 13.5px " + fElite;
    g.fillText(progTxt, ppX + ppW * 0.5, ppY + ppH * 0.5 + 0.5);

    // Ruled lines & 4 live tasks
    g.strokeStyle = "rgba(80,114,154,0.22)"; g.lineWidth = 1.2;
    for (let i = 0; i < 4; i++) {
      const ly = -h * 0.5 + 104 + i * 44;
      g.beginPath(); g.moveTo(-w * 0.5 + 22, ly); g.lineTo(w * 0.5 - 22, ly); g.stroke();
    }
    shown.forEach(([txt, done], idx) => {
      const iy = -h * 0.5 + 84 + idx * 44;
      const bx0 = -w * 0.5 + 28;
      g.strokeStyle = done ? "#26703d" : "#4a3828";
      g.lineWidth = 2.4;
      g.fillStyle = done ? "rgba(44,148,76,0.18)" : "rgba(255,255,255,0.58)";
      g.beginPath(); g.roundRect(bx0, iy - 12, 24, 24, 4); g.fill(); g.stroke();
      if (done) {
        g.strokeStyle = "#1f6e38"; g.lineWidth = 3.6; g.lineCap = "round"; g.lineJoin = "round";
        g.beginPath(); g.moveTo(bx0 + 4, iy + 1); g.lineTo(bx0 + 10, iy + 8); g.lineTo(bx0 + 21, iy - 8); g.stroke();
      }
      g.textAlign = "left"; g.textBaseline = "middle";
      g.fillStyle = done ? "#4e5d4f" : "#1c120a";
      const label = String(txt);
      fitText(label, w - 86, 23, (s) => "700 " + s.toFixed(1) + "px " + fKalam);
      g.fillText(label, bx0 + 38, iy + 1);
      if (done) {
        const tw = Math.min(w - 86, g.measureText(label).width);
        g.strokeStyle = "rgba(46,96,58,0.65)"; g.lineWidth = 2.0;
        g.beginPath(); g.moveTo(bx0 + 36, iy + 1); g.lineTo(bx0 + 40 + tw, iy + 1); g.stroke();
      }
    });

    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = doneCount >= totalCount ? "#1f6e38" : "#5c4a32";
    g.font = "700 14.5px " + fPat;
    g.fillText(doneCount >= totalCount ? "ALL TASKS COMPLETE!" : (progTxt + " • CHECKS UPDATE LIVE"), 0, h * 0.5 - 16);

    g.strokeStyle = "rgba(120,96,60,0.34)"; g.lineWidth = 1.5;
    g.strokeRect(-w * 0.5 + 1, -h * 0.5 + 1, w - 2, h - 2);
    return;
  }

  if (id === "goals") {
    const goals = Array.isArray(st.goals) && st.goals.length ? st.goals : ["BEAT LEVEL 1", "BOSS AT LEVEL 10", "RANK 1 NEXT"];
    const glBg = g.createLinearGradient(-w * 0.5, -h * 0.5, w * 0.5, h * 0.5);
    glBg.addColorStop(0, "#ffe885");
    glBg.addColorStop(1, "#f2ce58");
    g.fillStyle = glBg;
    g.beginPath(); g.roundRect(-w * 0.5, -h * 0.5, w, h, 3); g.fill();
    g.shadowColor = "transparent"; g.shadowBlur = 0; g.shadowOffsetX = 0; g.shadowOffsetY = 0;

    g.fillStyle = "rgba(196,154,32,0.22)";
    g.fillRect(-w * 0.5, -h * 0.5, w, 34);
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = "#3a1e08";
    g.font = "700 28px " + fKalam;
    g.fillText("GOALS", 0, -h * 0.5 + 48);
    g.strokeStyle = "rgba(128,74,18,0.45)"; g.lineWidth = 2;
    g.beginPath(); g.moveTo(-w * 0.36, -h * 0.5 + 66); g.lineTo(w * 0.36, -h * 0.5 + 66); g.stroke();

    goals.slice(0, 3).forEach((line, idx) => {
      const gy = -h * 0.5 + 108 + idx * 52;
      g.fillStyle = "#261204";
      fitText("• " + String(line), w - 26, 21.5, (s) => "700 " + s.toFixed(1) + "px " + fKalam);
      g.fillText("• " + String(line), 0, gy);
    });
    if (lifted) {
      g.fillStyle = "rgba(92,52,14,0.78)";
      g.font = "700 13.5px " + fPat;
      g.fillText("NEXT MILESTONES", 0, h * 0.5 - 16);
    }
    return;
  }

  if (id === "quests") {
    const qsBg = g.createLinearGradient(-w * 0.5, -h * 0.5, w * 0.5, h * 0.5);
    qsBg.addColorStop(0, "#e3f0e8");
    qsBg.addColorStop(1, "#cde0d5");
    g.fillStyle = qsBg;
    g.beginPath(); g.roundRect(-w * 0.5, -h * 0.5, w, h, 3); g.fill();
    g.shadowColor = "transparent"; g.shadowBlur = 0; g.shadowOffsetX = 0; g.shadowOffsetY = 0;
    g.strokeStyle = "rgba(48,96,74,0.34)"; g.lineWidth = 1.6;
    g.strokeRect(-w * 0.5 + 8, -h * 0.5 + 8, w - 16, h - 16);

    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = "#173428";
    g.font = "700 28px " + fKalam;
    g.fillText("QUESTS", 0, -h * 0.5 + 48);
    g.strokeStyle = "rgba(42,96,72,0.42)"; g.lineWidth = 2;
    g.beginPath(); g.moveTo(-w * 0.34, -h * 0.5 + 66); g.lineTo(w * 0.34, -h * 0.5 + 66); g.stroke();

    g.fillStyle = "#1d382c";
    g.font = "700 21px " + fKalam;
    g.fillText("COMING SOON", 0, -6);
    g.fillStyle = "#3b564a";
    g.font = "700 18px " + fKalam;
    g.fillText("NO QUESTS YET", 0, 28);

    g.save();
    g.translate(0, 76);
    g.rotate(-0.08);
    g.strokeStyle = "rgba(42,98,74,0.72)"; g.lineWidth = 2.2;
    g.strokeRect(-58, -15, 116, 30);
    g.fillStyle = "rgba(42,98,74,0.82)";
    g.font = "700 15px " + fElite;
    g.fillText("STANDBY", 0, 1);
    g.restore();
  }
}

function drawCorkPerkCard(g, w, h, slotIdx) {
  const fElite = '"Cork Elite", "Courier New", monospace';
  const fKalam = '"Cork Kalam", "Comic Sans MS", cursive';
  const fPat   = '"Cork Patrick", "Trebuchet MS", sans-serif';
  const slot = (slotIdx | 0) + 1;

  // Same aged index-card paper stock & double-rule aesthetic as the Report Card
  const bg = g.createLinearGradient(-w * 0.5, -h * 0.5, w * 0.5, h * 0.5);
  bg.addColorStop(0, "#fbf5e6");
  bg.addColorStop(1, "#ede1c6");
  g.fillStyle = bg;
  g.beginPath(); g.roundRect(-w * 0.5, -h * 0.5, w, h, 5); g.fill();
  g.shadowColor = "transparent"; g.shadowBlur = 0; g.shadowOffsetX = 0; g.shadowOffsetY = 0;

  // Double crimson/brass top rule + pale blue index lines
  g.strokeStyle = "rgba(196,64,54,0.68)"; g.lineWidth = 2.2;
  g.beginPath(); g.moveTo(-w * 0.5 + 18, -h * 0.5 + 58); g.lineTo(w * 0.5 - 18, -h * 0.5 + 58); g.stroke();
  g.lineWidth = 1;
  g.beginPath(); g.moveTo(-w * 0.5 + 18, -h * 0.5 + 63); g.lineTo(w * 0.5 - 18, -h * 0.5 + 63); g.stroke();
  g.strokeStyle = "rgba(74,118,166,0.22)"; g.lineWidth = 1.2;
  for (let ly = -h * 0.5 + 102; ly < h * 0.5 - 24; ly += 36) {
    g.beginPath(); g.moveTo(-w * 0.5 + 18, ly); g.lineTo(w * 0.5 - 18, ly); g.stroke();
  }
  g.strokeStyle = "rgba(130,104,70,0.38)"; g.lineWidth = 1.6;
  g.strokeRect(-w * 0.5 + 1, -h * 0.5 + 1, w - 2, h - 2);

  // Header: PERK SLOT N + LOCKED crimson stamp
  g.textAlign = "left"; g.textBaseline = "middle";
  g.fillStyle = "#26140a";
  g.font = "700 26px " + fElite;
  g.fillText("PERK SLOT " + slot, -w * 0.5 + 22, -h * 0.5 + 34);

  const stW = 104, stH = 28, stX = w * 0.5 - stW - 18, stY = -h * 0.5 + 20;
  g.save();
  g.translate(stX + stW * 0.5, stY + stH * 0.5);
  g.rotate(-0.05);
  g.strokeStyle = "#9c1e15"; g.lineWidth = 2.6;
  g.fillStyle = "rgba(184,46,36,0.14)";
  g.beginPath(); g.roundRect(-stW * 0.5, -stH * 0.5, stW, stH, 4); g.fill(); g.stroke();
  g.textAlign = "center"; g.fillStyle = "#8e1911";
  g.font = "700 17px " + fElite;
  g.fillText("LOCKED", 0, 1);
  g.restore();

  // Left brass-and-enamel pin emblem (matches the board's perk badges)
  const bx = -w * 0.5 + 78, by = 14, br = 44;
  g.save();
  g.fillStyle = "rgba(0,0,0,0.28)";
  g.beginPath(); g.arc(bx + 2, by + 4, br, 0, Math.PI * 2); g.fill();
  const bzg = g.createLinearGradient(bx - br, by - br, bx + br, by + br);
  bzg.addColorStop(0, "#e6c37a"); bzg.addColorStop(0.5, "#a77b34"); bzg.addColorStop(1, "#6b4a1a");
  g.fillStyle = bzg;
  g.beginPath(); g.arc(bx, by, br, 0, Math.PI * 2); g.fill();
  const eng = g.createRadialGradient(bx - 6, by - 8, 4, bx, by, br - 6);
  eng.addColorStop(0, "#3d4654"); eng.addColorStop(1, "#1e242e");
  g.fillStyle = eng;
  g.beginPath(); g.arc(bx, by, br - 6, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "rgba(255,228,162,0.48)"; g.lineWidth = 1.5;
  g.beginPath(); g.arc(bx, by, br - 9, 0, Math.PI * 2); g.stroke();
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = "#f4e6c6";
  g.font = "700 32px " + fElite;
  g.fillText(String(slot), bx, by - 4);
  g.fillStyle = "#e8cb8e";
  g.font = "700 11.5px " + fPat;
  g.fillText("LOCKED", bx, by + 20);
  g.restore();

  // Right copy block (auto-fit width with 18px right margin so mobile never clips)
  const tx = -w * 0.5 + 142;
  const maxCopyW = Math.max(80, w * 0.5 - 18 - tx);
  g.textAlign = "left"; g.textBaseline = "middle";
  g.fillStyle = "#2b160a";
  let titleSz = 22;
  g.font = "700 " + titleSz + "px " + fKalam;
  const titleText = "PERKS COMING SOON";
  const titleW = g.measureText(titleText).width;
  if (titleW > maxCopyW && titleW > 0) {
    titleSz = Math.max(12, Math.floor((titleSz * (maxCopyW / titleW)) * 10) / 10);
    g.font = "700 " + titleSz + "px " + fKalam;
  }
  g.fillText(titleText, tx, -20, maxCopyW);

  g.fillStyle = "#4d3522";
  const bodyLines = [
    "Unlock perks in a future",
    "update to equip passive",
    "bonuses for your runs.",
  ];
  let bodySz = 16.5;
  g.font = "700 " + bodySz + "px " + fPat;
  let maxBodyW = 0;
  for (const bl of bodyLines) maxBodyW = Math.max(maxBodyW, g.measureText(bl).width);
  if (maxBodyW > maxCopyW && maxBodyW > 0) {
    bodySz = Math.max(11, Math.floor((bodySz * (maxCopyW / maxBodyW)) * 10) / 10);
    g.font = "700 " + bodySz + "px " + fPat;
  }
  g.fillText(bodyLines[0], tx, 14, maxCopyW);
  g.fillText(bodyLines[1], tx, 36, maxCopyW);
  g.fillText(bodyLines[2], tx, 58, maxCopyW);

  // Subtle bottom footer
  g.textAlign = "center"; g.fillStyle = "#6a4c32";
  g.font = "700 14px " + fElite;
  g.fillText("SLOT " + slot + " OF 6  •  UNAVAILABLE", 0, h * 0.5 - 18);
}

let corkBaseCache = null;
function getCorkBaseCanvas() {
  if (corkBaseCache) return corkBaseCache;
  const W = CORK_W, H = CORK_H, RES = 2;
  const cv = document.createElement("canvas");
  cv.width = W * RES; cv.height = H * RES;
  const g = cv.getContext("2d");
  g.scale(RES, RES);

  let seed = 90421;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

  // Warm multi-tone natural cork base gradient
  const bg = g.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#b88652");
  bg.addColorStop(0.45, "#a67543");
  bg.addColorStop(1, "#8f6033");
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);

  // Broad organic cork mottling patches
  for (let i = 0; i < 160; i++) {
    const x = rnd() * W, y = rnd() * H, r = 24 + rnd() * 72;
    const warm = rnd() > 0.45;
    const rg = g.createRadialGradient(x, y, 2, x, y, r);
    rg.addColorStop(0, warm ? "rgba(218,174,116,0.16)" : "rgba(62,36,15,0.15)");
    rg.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = rg;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Multi-scale natural cork granules & flakes
  const corkTones = [
    "rgba(58,34,15,0.40)", "rgba(84,52,24,0.36)", "rgba(128,88,46,0.34)",
    "rgba(202,158,104,0.32)", "rgba(226,186,130,0.26)", "rgba(44,26,11,0.44)"
  ];
  for (let i = 0; i < 5600; i++) {
    const x = rnd() * W, y = rnd() * H;
    const rw = 1.8 + rnd() * 8.5, rh = 1.4 + rnd() * 5.2;
    g.fillStyle = corkTones[(rnd() * corkTones.length) | 0];
    g.save();
    g.translate(x, y);
    g.rotate(rnd() * Math.PI);
    g.beginPath();
    g.roundRect(-rw * 0.5, -rh * 0.5, rw, rh, 1.4);
    g.fill();
    g.restore();
  }

  // Fine fibrous cork strands
  for (let i = 0; i < 1100; i++) {
    const x = rnd() * W, y = rnd() * H, a = rnd() * Math.PI, l = 4 + rnd() * 13;
    g.strokeStyle = rnd() > 0.5 ? "rgba(232,194,142,0.18)" : "rgba(48,28,12,0.22)";
    g.lineWidth = 0.7 + rnd() * 0.8;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }

  // Micro-pores & subtle worn pinhole clusters
  g.fillStyle = "rgba(34,19,8,0.52)";
  for (let i = 0; i < 1500; i++) {
    const x = rnd() * W, y = rnd() * H, r = 0.55 + rnd() * 1.3;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 36; i++) {
    const x = 40 + rnd() * (W - 80), y = 40 + rnd() * (H - 80);
    g.fillStyle = "rgba(26,14,6,0.72)";
    g.beginPath(); g.arc(x, y, 2.0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "rgba(234,196,144,0.24)";
    g.beginPath(); g.arc(x + 1.1, y + 1.1, 1.6, 0, Math.PI * 2); g.fill();
  }

  // Recessed wooden-frame inner ambient occlusion shadow (stronger top & left)
  const shT = g.createLinearGradient(0, 0, 0, 44);
  shT.addColorStop(0, "rgba(24,13,5,0.68)"); shT.addColorStop(1, "rgba(24,13,5,0)");
  g.fillStyle = shT; g.fillRect(0, 0, W, 44);
  const shB = g.createLinearGradient(0, H, 0, H - 34);
  shB.addColorStop(0, "rgba(24,13,5,0.52)"); shB.addColorStop(1, "rgba(24,13,5,0)");
  g.fillStyle = shB; g.fillRect(0, H - 34, W, 34);
  const shL = g.createLinearGradient(0, 0, 44, 0);
  shL.addColorStop(0, "rgba(24,13,5,0.62)"); shL.addColorStop(1, "rgba(24,13,5,0)");
  g.fillStyle = shL; g.fillRect(0, 0, 44, H);
  const shR = g.createLinearGradient(W, 0, W - 34, 0);
  shR.addColorStop(0, "rgba(24,13,5,0.48)"); shR.addColorStop(1, "rgba(24,13,5,0)");
  g.fillStyle = shR; g.fillRect(W - 34, 0, 34, H);

  corkBaseCache = cv;
  return cv;
}

function makeCorkboardCanvas(state) {
  const W = CORK_W, H = CORK_H, RES = 2;
  const cv = document.createElement("canvas");
  cv.width = W * RES; cv.height = H * RES;
  const g = cv.getContext("2d");

  // 1. Blit pre-rendered 2048x1792 natural cork base
  g.drawImage(getCorkBaseCanvas(), 0, 0);
  g.scale(RES, RES);

  // Pull live game state safely (or fallback defaults at early boot)
  const st = state || {};
  const hands = Array.isArray(st.hands) && st.hands.length ? st.hands : [
    { id: "light", name: "LIGHT" },
    { id: "brown", name: "BROWN" },
    { id: "yellow", name: "YELLOW" }
  ];
  const activeHandId = st.activeHandId || "light";
  const rank = st.rank != null ? st.rank : 0;
  const title = st.title || "ROOKIE";
  const bosses = st.bosses != null ? st.bosses : rank;
  const checkpoint = st.checkpoint != null ? st.checkpoint : 1;
  const worthText = st.worthText || "W0";
  const goals = Array.isArray(st.goals) && st.goals.length ? st.goals : ["BEAT LEVEL 1", "BOSS AT LEVEL 10", "RANK 1 NEXT"];
  const tasks = Array.isArray(st.tasks) && st.tasks.length ? st.tasks : [
    ["BEAT LEVEL 1", false],
    ["COLLECT A CARD", false],
    ["BEAT A BOSS", false],
    ["SAVE 100 WORTH", false]
  ];
  const getHandImg = typeof st.getHandImg === "function" ? st.getHandImg : (() => null);

  const fElite = '"Cork Elite", "Courier New", monospace';
  const fKalam = '"Cork Kalam", "Comic Sans MS", cursive';
  const fPat   = '"Cork Patrick", "Trebuchet MS", sans-serif';

  // Helper: 3D-shaded pushpin with cast shadow & specular highlight
  const drawPin = (x, y, col, rim, size) => {
    const r = size || 11.5;
    g.save();
    // Cast shadow on paper/cork
    g.fillStyle = "rgba(18,10,4,0.44)";
    g.beginPath(); g.ellipse(x + r * 0.48, y + r * 0.72, r * 1.05, r * 0.72, 0.25, 0, Math.PI * 2); g.fill();
    // Metallic pin shaft glint
    g.strokeStyle = "rgba(65,68,74,0.75)";
    g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(x + 1, y + r * 0.35); g.lineTo(x + r * 0.32, y + r * 0.68); g.stroke();
    // Pin head body
    const pg = g.createRadialGradient(x - r * 0.32, y - r * 0.34, r * 0.14, x, y, r);
    pg.addColorStop(0, rim || "#ff9b8f");
    pg.addColorStop(0.55, col || "#c82d24");
    pg.addColorStop(1, "rgba(28,12,8,0.92)");
    g.fillStyle = pg;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    // Crisp specular dot
    g.fillStyle = "rgba(255,255,255,0.68)";
    g.beginPath(); g.arc(x - r * 0.30, y - r * 0.32, r * 0.26, 0, Math.PI * 2); g.fill();
    g.restore();
  };

  // Helper: translucent masking tape strip with torn ends
  const drawTape = (cx, cy, w, h, rot) => {
    g.save();
    g.translate(cx, cy);
    g.rotate(rot || 0);
    g.fillStyle = "rgba(28,18,8,0.14)";
    g.fillRect(-w * 0.5 + 2, -h * 0.5 + 3, w, h);
    g.fillStyle = "rgba(244,231,196,0.72)";
    g.beginPath();
    g.moveTo(-w * 0.5, -h * 0.5);
    g.lineTo(w * 0.5, -h * 0.5);
    g.lineTo(w * 0.48, -h * 0.16);
    g.lineTo(w * 0.51, h * 0.18);
    g.lineTo(w * 0.49, h * 0.5);
    g.lineTo(-w * 0.5, h * 0.5);
    g.lineTo(-w * 0.48, h * 0.16);
    g.lineTo(-w * 0.51, -h * 0.18);
    g.closePath();
    g.fill();
    g.strokeStyle = "rgba(182,160,118,0.38)";
    g.lineWidth = 1;
    g.stroke();
    g.restore();
  };

  // Helper: fit text cleanly inside maxW
  const fitText = (txt, maxW, px, fontSpec) => {
    let sz = px;
    g.font = fontSpec(sz);
    const mw = g.measureText(txt).width;
    if (mw > maxW && mw > 0) {
      sz = Math.max(10, sz * (maxW / mw));
      g.font = fontSpec(sz);
    }
    return sz;
  };

  // === 0. TOP HEADER BANNER: APT 67D • PLAYER BOARD ===
  g.save();
  const bx = 262, by = 22, bw = 500, bh = 54;
  g.shadowColor = "rgba(20,11,4,0.44)"; g.shadowBlur = 12; g.shadowOffsetX = 3; g.shadowOffsetY = 5;
  const banG = g.createLinearGradient(bx, by, bx, by + bh);
  banG.addColorStop(0, "#3a2515");
  banG.addColorStop(1, "#26170c");
  g.fillStyle = banG;
  g.beginPath(); g.roundRect(bx, by, bw, bh, 6); g.fill();
  g.shadowColor = "transparent"; g.shadowBlur = 0; g.shadowOffsetX = 0; g.shadowOffsetY = 0;
  g.strokeStyle = "#c89d54";
  g.lineWidth = 2.6;
  g.beginPath(); g.roundRect(bx + 3, by + 3, bw - 6, bh - 6, 4); g.stroke();
  g.fillStyle = "#f6e7c6";
  g.textAlign = "center"; g.textBaseline = "middle";
  fitText("APT 67D  •  PLAYER BOARD", bw - 48, 28, (s) => "700 " + s.toFixed(1) + "px " + fElite);
  g.fillText("APT 67D  •  PLAYER BOARD", bx + bw * 0.5, by + bh * 0.5 + 1);
  g.restore();
  drawPin(bx + 18, by + bh * 0.5, "#c99638", "#ffe7a3", 8.5);
  drawPin(bx + bw - 18, by + bh * 0.5, "#c99638", "#ffe7a3", 8.5);

  // === 1. TOP-LEFT SECTION: CHOOSE YOUR HAND (Pass 23: Scalable Featured Polaroid Stack -> Full-Screen Picker!) ===
  const activeIdx = Math.max(0, hands.findIndex((x) => x.id === activeHandId));
  const activeHand = hands[activeIdx] || hands[0] || { id: "light", name: "LIGHT" };
  const totalHands = Math.max(1, hands.length);

  // Kraft header strip above the Polaroid stack
  g.save();
  const hx = 44, hy = 98, hw = 472, hh = 50;
  g.shadowColor = "rgba(22,12,5,0.38)"; g.shadowBlur = 10; g.shadowOffsetX = 3; g.shadowOffsetY = 5;
  g.fillStyle = "#f1e3c4";
  g.beginPath(); g.roundRect(hx, hy, hw, hh, 4); g.fill();
  g.shadowColor = "transparent"; g.shadowBlur = 0; g.shadowOffsetX = 0; g.shadowOffsetY = 0;
  g.strokeStyle = "rgba(120,86,48,0.45)"; g.lineWidth = 1.6;
  g.strokeRect(hx + 4, hy + 4, hw - 8, hh - 8);
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = "#2b160b";
  g.font = "700 22px " + fElite;
  g.fillText("CHOOSE YOUR HAND", hx + hw * 0.5, hy + 20);
  g.fillStyle = "#5c2512";
  g.font = "700 15.5px " + fPat;
  g.fillText("TAP PHOTO TO BROWSE ALL (" + totalHands + ")", hx + hw * 0.5, hy + 39);
  g.restore();
  drawTape(hx + 34, hy + 2, 54, 18, -0.22);
  drawTape(hx + hw - 34, hy + 2, 54, 18, 0.20);

  // Scalable Polaroid Stack: 2 fanned backing Polaroids behind the featured active Polaroid
  const stk = CORK_LAYOUT.handStack;
  const scx = stk.x + stk.w * 0.5, scy = stk.y + stk.h * 0.5;
  const pw = 196, ph = 228;
  const backCards = [
    { dx: -44, dy: 6, rot: -0.155, col: "#e4d8c2" },
    { dx:  46, dy: 8, rot:  0.145, col: "#ebe0cc" }
  ];
  for (const bc of backCards) {
    g.save();
    g.translate(scx + bc.dx, scy + bc.dy);
    g.rotate(bc.rot);
    g.shadowColor = "rgba(18,10,4,0.42)"; g.shadowBlur = 12; g.shadowOffsetX = 3; g.shadowOffsetY = 6;
    g.fillStyle = bc.col;
    g.beginPath(); g.roundRect(-pw * 0.46, -ph * 0.46, pw * 0.92, ph * 0.92, 3); g.fill();
    g.shadowColor = "transparent"; g.shadowBlur = 0; g.shadowOffsetX = 0; g.shadowOffsetY = 0;
    g.strokeStyle = "rgba(105,82,56,0.38)"; g.lineWidth = 1.4;
    g.strokeRect(-pw * 0.46 + 1, -ph * 0.46 + 1, pw * 0.92 - 2, ph * 0.92 - 2);
    g.fillStyle = "#3f4650";
    g.fillRect(-pw * 0.46 + 11, -ph * 0.46 + 12, pw * 0.92 - 22, ph * 0.54);
    g.restore();
  }

  // Top Featured Active Hand Polaroid
  g.save();
  g.translate(scx, scy);
  g.rotate(stk.rot);

  // v130 WIP Pass 1: crisp glowing border around the active Hand Selection Polaroid.
  // Soft outer halo + a crisp bright rim line so the selected hand reads unmistakably.
  // v130 WIP Pass 1 (glow crisp-up): resting glow raised 0.82 -> 0.96, wider warm halo + thicker gold rim
  // so the Hand Selection border reads unmistakably on the overview even before hover/click.
  const handGlow = st.handHover ? 1.0 : 0.96;
  g.save();
  g.shadowColor = "rgba(255,200,80," + (1.0 * handGlow).toFixed(3) + ")";
  g.shadowBlur = 46; g.shadowOffsetX = 0; g.shadowOffsetY = 0;
  g.strokeStyle = "rgba(255,196,60," + (1.0 * handGlow).toFixed(3) + ")";
  g.lineWidth = 9;
  g.beginPath(); g.roundRect(-pw * 0.5 - 4, -ph * 0.5 - 4, pw + 8, ph + 8, 8); g.stroke();
  g.shadowBlur = 22;
  g.beginPath(); g.roundRect(-pw * 0.5 - 4, -ph * 0.5 - 4, pw + 8, ph + 8, 8); g.stroke();
  g.restore();
  g.save();
  g.strokeStyle = "rgba(255,214,96," + (0.95 * handGlow).toFixed(3) + ")";
  g.lineWidth = 5;
  g.beginPath(); g.roundRect(-pw * 0.5 - 4, -ph * 0.5 - 4, pw + 8, ph + 8, 8); g.stroke();
  g.restore();
  g.save();
  g.strokeStyle = "rgba(255,240,186,1.0)";
  g.lineWidth = 2.8;
  g.beginPath(); g.roundRect(-pw * 0.5 - 3, -ph * 0.5 - 3, pw + 6, ph + 6, 7); g.stroke();
  g.restore();

  // Cream Polaroid stock + natural drop shadow
  g.shadowColor = "rgba(18,10,4,0.48)"; g.shadowBlur = 16; g.shadowOffsetX = 4; g.shadowOffsetY = 8;
  g.fillStyle = "#fffaf0";
  g.beginPath(); g.roundRect(-pw * 0.5, -ph * 0.5, pw, ph, 4); g.fill();
  g.shadowColor = "transparent"; g.shadowBlur = 0; g.shadowOffsetX = 0; g.shadowOffsetY = 0;

  // Delicate warm paper edge (replaces hard crimson border)
  g.strokeStyle = "rgba(148,122,86,0.42)";
  g.lineWidth = 1.4;
  g.strokeRect(-pw * 0.5 + 1, -ph * 0.5 + 1, pw - 2, ph - 2);

  // Photo window
  const pad = 13, winW = pw - pad * 2, winH = 138;
  const wx = -pw * 0.5 + pad, wy = -ph * 0.5 + pad + 2;
  const bgP = g.createLinearGradient(wx, wy, wx, wy + winH);
  bgP.addColorStop(0, "#4f667c");
  bgP.addColorStop(1, "#2a3848");
  g.fillStyle = bgP;
  g.fillRect(wx, wy, winW, winH);

  const img = getHandImg(activeHand);
  if (img && img.width && img.height) {
    g.save();
    g.beginPath(); g.rect(wx, wy, winW, winH); g.clip();
    const sc = Math.min(winW / (img.width * 0.52), winH / (img.height * 0.52)) * 0.94;
    const dw = img.width * 0.52 * sc, dh = img.height * 0.52 * sc;
    g.imageSmoothingEnabled = false;
    g.drawImage(img, wx + (winW - dw) * 0.5, wy + winH - dh - winH * 0.06, dw, dh);
    g.restore();
  } else {
    const skinFill = activeHand.id === "brown" ? "#8c5638" : activeHand.id === "yellow" ? "#e8bd46" : "#e5b89a";
    g.fillStyle = skinFill;
    g.beginPath(); g.roundRect(wx + winW * 0.30, wy + winH * 0.30, winW * 0.40, winH * 0.52, 12); g.fill();
  }
  g.strokeStyle = "rgba(0,0,0,0.28)"; g.lineWidth = 1.6;
  g.strokeRect(wx, wy, winW, winH);

  // Corner count tag inside photo window ("1 / N")
  const tagTxt = (activeIdx + 1) + " / " + totalHands;
  g.fillStyle = "rgba(18,14,10,0.78)";
  g.beginPath(); g.roundRect(wx + winW - 56, wy + 6, 50, 22, 4); g.fill();
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = "#ffe8b4";
  g.font = "700 13px " + fElite;
  g.fillText(tagTxt, wx + winW - 31, wy + 17.5);

  // Chin caption + ACTIVE pill
  const chinY0 = wy + winH;
  const chinH = (ph * 0.5) - chinY0;
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = "#1c1008";
  const capTxt = String(activeHand.name || "LIGHT").toUpperCase() + " HAND";
  fitText(capTxt, pw - 18, 22, (s) => "700 " + s.toFixed(1) + "px " + fPat);
  g.fillText(capTxt, 0, chinY0 + chinH * 0.30);

  const bw2 = 138, bh2 = 26;
  g.fillStyle = "rgba(52,36,20,0.90)";
  g.beginPath(); g.roundRect(-bw2 * 0.5, chinY0 + chinH * 0.68 - bh2 * 0.5, bw2, bh2, 13); g.fill();
  g.strokeStyle = "rgba(232,194,114,0.68)"; g.lineWidth = 1.3; g.stroke();
  g.fillStyle = "#ffecc0";
  g.font = "700 14px " + fElite;
  g.fillText("★ ACTIVE • SWITCH", 0, chinY0 + chinH * 0.68 + 1);

  g.restore();

  // Crimson pushpin at top center of featured Polaroid
  const pinX = scx + Math.sin(stk.rot) * (ph * 0.46);
  const pinY = scy - Math.cos(stk.rot) * (ph * 0.46) + 2;
  drawPin(pinX, pinY, "#d42b22", "#ff9e92", 12.5);

  // === 2. TOP-RIGHT SECTION: REPORT CARD (Live Typewriter Index Card) ===
  if (st.hideItem !== "card") { // v130: lifted-off item hidden on the board while pulled close
  const rc = CORK_LAYOUT.notes.card;
  const rcCx = rc.x + rc.w * 0.5, rcCy = rc.y + rc.h * 0.5;
  g.save();
  g.translate(rcCx, rcCy);
  g.rotate(rc.rot);
  g.shadowColor = "rgba(18,10,4,0.46)"; g.shadowBlur = 16; g.shadowOffsetX = 5; g.shadowOffsetY = 8;
  drawCorkNote(g, "card", rc.w, rc.h, st, { lifted: false });
  g.restore();
  drawPin(rcCx, rc.y + 8, "#cf3428", "#ff9e92", 11);
  }

  // === 3. MIDDLE-LEFT: TASKS CHECKLIST (Live Cream Notepad) ===
  if (st.hideItem !== "tasks") {
  const tk = CORK_LAYOUT.notes.tasks;
  const tkCx = tk.x + tk.w * 0.5, tkCy = tk.y + tk.h * 0.5;
  g.save();
  g.translate(tkCx, tkCy);
  g.rotate(tk.rot);
  g.shadowColor = "rgba(18,10,4,0.46)"; g.shadowBlur = 16; g.shadowOffsetX = 4; g.shadowOffsetY = 8;
  drawCorkNote(g, "tasks", tk.w, tk.h, st, { lifted: false });
  g.restore();
  drawPin(tk.x + 26, tk.y + 22, "#2f64a8", "#9bc4f8", 9.5);
  drawPin(tk.x + tk.w - 26, tk.y + 22, "#2f64a8", "#9bc4f8", 9.5);
  }

  // === 4. MIDDLE-CENTER: GOALS (Warm Canary Sticky Note) ===
  if (st.hideItem !== "goals") {
  const gl = CORK_LAYOUT.notes.goals;
  const glCx = gl.x + gl.w * 0.5, glCy = gl.y + gl.h * 0.5;
  g.save();
  g.translate(glCx, glCy);
  g.rotate(gl.rot);
  g.shadowColor = "rgba(18,10,4,0.44)"; g.shadowBlur = 14; g.shadowOffsetX = 4; g.shadowOffsetY = 8;
  drawCorkNote(g, "goals", gl.w, gl.h, st, { lifted: false });
  g.restore();
  drawPin(glCx, gl.y + 12, "#cf3428", "#ff9e92", 10.5);
  }

  // === 5. MIDDLE-RIGHT: QUESTS (Mint Memo Card) ===
  if (st.hideItem !== "quests") {
  const qs = CORK_LAYOUT.notes.quests;
  const qsCx = qs.x + qs.w * 0.5, qsCy = qs.y + qs.h * 0.5;
  g.save();
  g.translate(qsCx, qsCy);
  g.rotate(qs.rot);
  g.shadowColor = "rgba(18,10,4,0.44)"; g.shadowBlur = 14; g.shadowOffsetX = 4; g.shadowOffsetY = 8;
  drawCorkNote(g, "quests", qs.w, qs.h, st, { lifted: false });
  g.restore();
  drawPin(qsCx, qs.y + 12, "#2f8a5b", "#9ef0c2", 10.5);
  }

  // === 6. SUBTLE DRAPED RED TWINE (Top Banner Tacks -> Side Framing, Zero Text Overlap!) ===
  g.save();
  g.lineCap = "round";
  const twL = [bx + 18, by + bh * 0.5], twR = [bx + bw - 18, by + bh * 0.5];
  g.strokeStyle = "rgba(24,11,5,0.32)"; g.lineWidth = 4.0;
  g.beginPath(); g.moveTo(46, 54); g.quadraticCurveTo(150, 80, twL[0], twL[1] + 4); g.stroke();
  g.beginPath(); g.moveTo(twR[0], twR[1] + 4); g.quadraticCurveTo(874, 80, 978, 54); g.stroke();
  g.strokeStyle = "#b82a22"; g.lineWidth = 2.6;
  g.beginPath(); g.moveTo(44, 50); g.quadraticCurveTo(150, 76, twL[0], twL[1]); g.stroke();
  g.beginPath(); g.moveTo(twR[0], twR[1]); g.quadraticCurveTo(874, 76, 976, 50); g.stroke();
  g.restore();
  drawPin(44, 50, "#c82c24", "#ff9e90", 8.5);
  drawPin(976, 50, "#c82c24", "#ff9e90", 8.5);

  // === 7. BOTTOM STRIP: PERKS ENAMEL PIN BAR (2 Rows of 3 Interactive Slots!) ===
  g.save();
  const px0 = 40, py0 = 716, pw0 = 944, ph0 = 282;
  g.shadowColor = "rgba(18,10,4,0.48)"; g.shadowBlur = 14; g.shadowOffsetX = 3; g.shadowOffsetY = 6;
  const barBg = g.createLinearGradient(px0, py0, px0, py0 + ph0);
  barBg.addColorStop(0, "#332216");
  barBg.addColorStop(1, "#22150d");
  g.fillStyle = barBg;
  g.beginPath(); g.roundRect(px0, py0, pw0, ph0, 10); g.fill();
  g.shadowColor = "transparent"; g.shadowBlur = 0; g.shadowOffsetX = 0; g.shadowOffsetY = 0;

  // Stitched warm tan border
  g.strokeStyle = "rgba(210,168,106,0.45)";
  g.lineWidth = 2;
  g.setLineDash([7, 5]);
  g.beginPath(); g.roundRect(px0 + 8, py0 + 8, pw0 - 16, ph0 - 16, 6); g.stroke();
  g.setLineDash([]);

  // Left brass PERKS nameplate (centered vertically in taller 2-row bar)
  const npX = px0 + 26, npY = py0 + 82, npW = 192, npH = 118;
  const npG = g.createLinearGradient(npX, npY, npX, npY + npH);
  npG.addColorStop(0, "#d7ad5c");
  npG.addColorStop(0.5, "#b68838");
  npG.addColorStop(1, "#8e6624");
  g.fillStyle = npG;
  g.beginPath(); g.roundRect(npX, npY, npW, npH, 6); g.fill();
  g.strokeStyle = "#f7dc9b"; g.lineWidth = 1.8;
  g.strokeRect(npX + 3, npY + 3, npW - 6, npH - 6);
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = "#221409";
  g.font = "700 32px " + fElite;
  g.fillText("PERKS", npX + npW * 0.5, npY + 42);
  g.font = "700 16.5px " + fPat;
  g.fillText("TAP ANY PIN", npX + npW * 0.5, npY + 76);
  g.font = "700 14.5px " + fPat;
  g.fillText("FOR DETAILS", npX + npW * 0.5, npY + 96);

  // 6 circular enamel/brass Perk Badges in 2 rows of 3
  for (const pk of CORK_LAYOUT.perks) {
    const { cx, cy, r, i } = pk;
    g.save();
    // Drop shadow
    g.fillStyle = "rgba(0,0,0,0.42)";
    g.beginPath(); g.arc(cx + 2, cy + 4, r, 0, Math.PI * 2); g.fill();
    // Outer brass bezel
    const bzg = g.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    bzg.addColorStop(0, "#e6c37a");
    bzg.addColorStop(0.5, "#a77b34");
    bzg.addColorStop(1, "#6b4a1a");
    g.fillStyle = bzg;
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
    // Recessed dark enamel center
    const eng = g.createRadialGradient(cx - 10, cy - 12, 4, cx, cy, r - 7);
    eng.addColorStop(0, "#3d4654");
    eng.addColorStop(1, "#1e242e");
    g.fillStyle = eng;
    g.beginPath(); g.arc(cx, cy, r - 7, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "rgba(255,228,162,0.48)"; g.lineWidth = 1.6;
    g.beginPath(); g.arc(cx, cy, r - 11, 0, Math.PI * 2); g.stroke();
    // Centered Perk slot number
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = "#f4e6c6";
    g.font = "700 36px " + fElite;
    g.fillText(String(i + 1), cx, cy - 6);
    // Crisp LOCKED label
    g.fillStyle = "#e8cb8e";
    g.font = "700 14.5px " + fPat;
    g.fillText("LOCKED", cx, cy + 25);
    g.restore();
  }
  g.restore();
  drawPin(px0 + 18, py0 + 16, "#c99638", "#ffe7a3", 8);
  drawPin(px0 + pw0 - 18, py0 + 16, "#c99638", "#ffe7a3", 8);

  return cv;
}

// v128 sandbox: DTB sealed-pack art for the 3D pack stack (embedded copy of the current PACK_ORIG pack art)
const DTB_PACK_ART_SRC = "./assets/img_214_PACK_ORIG.webp";
// Pass 2: pack geometry now matches the art aspect, so the art fills the whole quadrant.
let dtbPackImg = null;
let dtbPackAtlas = null;
let dtbPackUploadedCanvas = null;
let dtbPackPropsTex = null; // { gl, tex } captured when the renderer uploads the props atlas
function paintDtbPackFallback(g) {
  const grd = g.createLinearGradient(0, 0, 512, 512);
  grd.addColorStop(0, "#0b1416"); grd.addColorStop(0.5, "#070d0f"); grd.addColorStop(1, "#04080a");
  g.fillStyle = grd; g.fillRect(0, 0, 512, 512);
  for (const y0 of [0, 470]) {
    g.fillStyle = "#0a1113"; g.fillRect(0, y0, 512, 42);
    g.fillStyle = "rgba(120,160,165,0.16)";
    for (let y = y0 + 3; y < y0 + 42; y += 6) g.fillRect(0, y, 512, 2);
  }
}
function paintDtbPackArt(g, img) {
  // Pass 2: edge-to-edge. The source has a ~5 px transparent border; crop it so the foil reaches the edges.
  paintDtbPackFallback(g);
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = "high";
  const sx = img.naturalWidth * (5 / 548), sy = img.naturalHeight * (6 / 1080);
  const sw = img.naturalWidth - 2 * sx, sh = img.naturalHeight - 2 * sy;
  g.drawImage(img, sx, sy, sw, sh, 0, 0, 512, 512);
  // 3 px solid dark gutter on the quadrant's right/bottom borders (shared with neighbouring quadrants)
  g.fillStyle = "#05090b";
  g.fillRect(509, 0, 3, 512); g.fillRect(0, 509, 512, 3);
}
function dtbPackInstallTexHook() {
  if (typeof WebGL2RenderingContext === "undefined") return;
  const proto = WebGL2RenderingContext.prototype;
  if (proto.__dtbPackHooked) return;
  const orig = proto.texImage2D;
  proto.texImage2D = function (...args) {
    const src = args[args.length - 1];
    if (src && src.__ydtbPropsAtlas && src === dtbPackUploadedCanvas) {
      try { dtbPackPropsTex = { gl: this, tex: this.getParameter(this.TEXTURE_BINDING_2D) }; } catch (_) {}
    }
    return orig.apply(this, args);
  };
  proto.__dtbPackHooked = true;
}
function dtbPackReupload() {
  if (!dtbPackPropsTex || !dtbPackPropsTex.tex || !dtbPackUploadedCanvas) return;
  const gl = dtbPackPropsTex.gl;
  try {
    const prev = gl.getParameter(gl.TEXTURE_BINDING_2D);
    gl.bindTexture(gl.TEXTURE_2D, dtbPackPropsTex.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, dtbPackUploadedCanvas);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.bindTexture(gl.TEXTURE_2D, prev);
  } catch (e) { console.warn("DTB pack texture refresh", e); }
}
dtbPackInstallTexHook();
(function loadDtbPackArt() {
  if (typeof Image === "undefined") return;
  const im = new Image();
  im.onload = () => {
    dtbPackImg = im;
    if (dtbPackAtlas) {
      const { cv, g } = dtbPackAtlas;
      g.save();
      g.beginPath(); g.rect(0, 0, 512, 512); g.clip();
      paintDtbPackArt(g, im);
      g.restore();
      dtbPackReupload();
      dtbPackAtlas = null;
    }
  };
  im.src = DTB_PACK_ART_SRC;
})();

// 2. Props Atlas (1024x1024): PLAY plaque, Calendar, Corkboard, 3B plaque
function makePropsAtlas() {
  const cv = document.createElement("canvas");
  cv.width = 1024; cv.height = 1024;
  const g = cv.getContext("2d");
  g.fillStyle = "#5a422b"; g.fillRect(0, 0, 1024, 1024);

  // --- Quadrant 1 (0..512, 0..512): Nailed wooden PLAY sign ---
  g.save();
  g.fillStyle = "#a37b4b";
  g.fillRect(0, 0, 512, 512);
  // Horizontal wood grain streaks
  for (let y = 0; y < 512; y += 6) {
    g.fillStyle = (y % 12 === 0) ? "rgba(62,38,18,0.16)" : "rgba(225,190,130,0.08)";
    g.fillRect(0, y, 512, 3);
  }
  g.strokeStyle = "#3a2514"; g.lineWidth = 14;
  g.strokeRect(10, 10, 492, 492);
  // 4 rusted nails
  for (const [nx, ny] of [[42, 62], [470, 62], [42, 450], [470, 450]]) {
    g.fillStyle = "#2b1d12"; g.beginPath(); g.arc(nx, ny, 14, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#6e4e34"; g.beginPath(); g.arc(nx - 3, ny - 3, 6, 0, Math.PI * 2); g.fill();
  }
  // Bold distressed stenciled PLAY text
  g.save();
  g.translate(256, 262);
  g.scale(1.05, 1.85);
  g.fillStyle = "#1c1008";
  g.font = "900 165px monospace";
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("PLAY", 0, 0);
  g.restore();
  g.restore();

  // --- Quadrant 2 (512..1024, 0..512): Wall Calendar ---
  g.save();
  g.translate(512, 0);
  g.fillStyle = "#e6dcc8";
  g.fillRect(0, 0, 512, 512);
  // Top illustration / red header band
  g.fillStyle = "#9b3328";
  g.fillRect(0, 0, 512, 118);
  const months = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];
  const mName = months[new Date().getMonth()];
  g.fillStyle = "#f4ead5";
  g.font = "bold 72px monospace";
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(mName, 256, 62);
  // Small sepia scenic band
  g.fillStyle = "#c8bba0"; g.fillRect(28, 134, 456, 92);
  g.fillStyle = "#5c574e";
  g.beginPath(); g.moveTo(28, 226); g.lineTo(140, 168); g.lineTo(255, 204); g.lineTo(368, 156); g.lineTo(484, 226); g.closePath(); g.fill();
  // Calendar grid (5 rows x 7 cols)
  g.strokeStyle = "#6c5d49"; g.lineWidth = 4;
  const gx0 = 28, gy0 = 244, gw = 456, gh = 242;
  g.strokeRect(gx0, gy0, gw, gh);
  for (let c = 1; c < 7; c++) { g.beginPath(); g.moveTo(gx0 + c*gw/7, gy0); g.lineTo(gx0 + c*gw/7, gy0+gh); g.stroke(); }
  for (let r = 1; r < 5; r++) { g.beginPath(); g.moveTo(gx0, gy0 + r*gh/5); g.lineTo(gx0+gw, gy0 + r*gh/5); g.stroke(); }
  // X'd out past days
  const today = Math.min(28, new Date().getDate());
  g.strokeStyle = "#3f3327"; g.lineWidth = 4.5;
  for (let d = 1; d < today && d <= 30; d++) {
    const c = (d - 1) % 7, r = Math.floor((d - 1) / 7);
    if (r >= 5) break;
    const x = gx0 + c*gw/7 + 8, y = gy0 + r*gh/5 + 8, cw = gw/7 - 16, ch = gh/5 - 16;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x+cw, y+ch); g.moveTo(x+cw, y); g.lineTo(x, y+ch); g.stroke();
  }
  // Red circled today
  const tc = (today - 1) % 7, tr = Math.min(4, Math.floor((today - 1) / 7));
  g.strokeStyle = "#c92b24"; g.lineWidth = 7;
  g.beginPath(); g.arc(gx0 + (tc + 0.5)*gw/7, gy0 + (tr + 0.5)*gh/5, 22, 0, Math.PI * 2); g.stroke();
  g.restore();

  // --- Quadrant 3 (0..512, 512..1024): Corkboard with Pinned Notes ---
  g.save();
  g.translate(0, 512);
  g.fillStyle = "#9c7042";
  g.fillRect(0, 0, 512, 512);
  // Cork grain dots
  for (let i = 0; i < 1600; i++) {
    g.fillStyle = (i % 2 === 0) ? "rgba(58,36,16,0.28)" : "rgba(210,165,112,0.22)";
    g.fillRect((i * 197) % 512, (i * 313) % 512, 5, 4);
  }
  // Pinned yellowed papers
  const notes = [
    { x: 38, y: 42, w: 145, h: 195, rot: -0.05, col: "#ece2c8", pin: "#c83228", title: "RENT DUE" },
    { x: 205, y: 58, w: 122, h: 155, rot: 0.04, col: "#cde0b8", pin: "#3278b8", title: "NOTES" },
    { x: 348, y: 48, w: 126, h: 175, rot: -0.03, col: "#f0e6cc", pin: "#d8a828", title: "3B" },
    { x: 64, y: 268, w: 160, h: 185, rot: 0.06, col: "#e7d8b4", pin: "#c83228", title: "BILLS" },
    { x: 265, y: 260, w: 185, h: 190, rot: -0.04, col: "#efe7d2", pin: "#2e8a4c", title: "TODO" }
  ];
  for (const n of notes) {
    g.save();
    g.translate(n.x + n.w/2, n.y + n.h/2);
    g.rotate(n.rot);
    g.fillStyle = "rgba(24,14,6,0.34)";
    g.fillRect(-n.w/2 + 7, -n.h/2 + 8, n.w, n.h);
    g.fillStyle = n.col;
    g.fillRect(-n.w/2, -n.h/2, n.w, n.h);
    g.fillStyle = "#3a2e22";
    g.font = "bold 20px monospace"; g.textAlign = "left";
    g.fillText(n.title, -n.w/2 + 12, -n.h/2 + 30);
    g.fillStyle = "rgba(62,50,38,0.45)";
    for (let l = 0; l < 6; l++) g.fillRect(-n.w/2 + 12, -n.h/2 + 48 + l*20, n.w - 28 - (l%3)*18, 5);
    // Pushpin
    g.fillStyle = n.pin;
    g.beginPath(); g.arc(0, -n.h/2 + 12, 9, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  g.restore();

  // --- Quadrant 4 (512..1024, 512..1024): Hallway 3B Brass Plaque ---
  g.save();
  g.translate(512, 512);
  g.fillStyle = "#b89040";
  g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "#4c3614"; g.lineWidth = 18;
  g.strokeRect(18, 18, 476, 476);
  g.fillStyle = "#221608";
  g.font = "bold 230px serif";
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("3B", 256, 265);
  g.restore();


  // --- v128 WIP 3D Card Album: repaint legacy (unused) atlas quadrants 1 & 2 ---
  // --- Quadrant 1 (0..512, 0..512): sealed DTB pack foil wrapper (mat 7) ---
  // Matches the current 2D pack art (PACK_ORIG / DTB PACK): black-teal foil, crimped seals,
  // skeletal hand + iridescent orb, three glass shelves, silver "DTB PACK" lettering.
  // The quadrant is square but the pack top face is 0.196 x 0.256 m (w/d = 0.7656), so the
  // Pass 2: the pack geometry matches the art aspect (548x1080 = 0.5074), so the art is drawn
  // edge-to-edge across the quadrant.
  cv.__ydtbPropsAtlas = true;
  g.save();
  g.beginPath(); g.rect(0, 0, 512, 512); g.clip();
  paintDtbPackFallback(g);
  if (dtbPackImg && dtbPackImg.complete && dtbPackImg.naturalWidth) paintDtbPackArt(g, dtbPackImg);
  else dtbPackAtlas = { cv, g };
  dtbPackUploadedCanvas = cv;
  g.restore();

  // --- Quadrant 2 (512..1024, 0..512): v130 closed rectangular Flip Album cover with gold CARD ALBUM lettering (mat 7) ---
  // Drawn upright in portrait cover space; the 3D shelf replica rotates 90 deg sideways so the cover & lettering tilt naturally.
  g.save();
  g.translate(512, 0);
  {
    // Warm stitched saddle-brown leather matching the OG Flip Album (album_flip)
    const grd = g.createLinearGradient(0, 0, 512, 512);
    grd.addColorStop(0, "#875030"); grd.addColorStop(0.45, "#6e3c20"); grd.addColorStop(1, "#4e2713");
    g.fillStyle = grd; g.fillRect(0, 0, 512, 512);
    // Fine leather pebble grain
    for (let k = 0; k < 3200; k++) {
      const x = (k * 197 + ((k * 13) % 7)) % 512, y = (k * 313 + ((k * 17) % 11)) % 512;
      g.fillStyle = (k % 2) ? "rgba(255,214,172,0.06)" : "rgba(24,8,4,0.11)";
      g.fillRect(x, y, 4, 3);
    }
    // Top-bound flip-pad leather spine band (matching the OG top-throw Flip Album!)
    const spGrd = g.createLinearGradient(0, 0, 0, 58);
    spGrd.addColorStop(0, "#432010"); spGrd.addColorStop(0.6, "#5a2d17"); spGrd.addColorStop(1, "#3b1b0d");
    g.fillStyle = spGrd; g.fillRect(0, 0, 512, 58);
    g.fillStyle = "rgba(242,207,98,0.65)"; g.fillRect(0, 54, 512, 4);
    g.fillStyle = "rgba(20,6,2,0.45)"; g.fillRect(0, 58, 512, 6);
    // Stitched leather perimeter border (dashed warm tan stitching like OG Flip Album)
    g.save();
    g.strokeStyle = "rgba(218,170,122,0.78)";
    g.lineWidth = 4;
    g.setLineDash([12, 8]);
    g.strokeRect(20, 74, 472, 418);
    g.restore();
    // Embossed gold double-frame border inside the stitching
    g.strokeStyle = "#e8bf55"; g.lineWidth = 8; g.strokeRect(42, 92, 428, 382);
    g.strokeStyle = "rgba(255,236,174,0.78)"; g.lineWidth = 3; g.strokeRect(58, 108, 396, 350);
    // Subtle embossed gold corner accents
    for (const [cx, cy, sx, sy] of [[42,92,1,1],[470,92,-1,1],[42,474,1,-1],[470,474,-1,-1]]) {
      g.fillStyle = "#f2c95a";
      g.fillRect(cx - (sx < 0 ? 22 : 0), cy - (sy < 0 ? 8 : 0), 22, 8);
      g.fillRect(cx - (sx < 0 ? 8 : 0), cy - (sy < 0 ? 22 : 0), 8, 22);
    }
    // Central gold card-diamond emblem
    g.save(); g.translate(256, 190);
    g.fillStyle = "#3a2206";
    g.beginPath(); g.moveTo(3, -52); g.lineTo(43, 3); g.lineTo(3, 58); g.lineTo(-37, 3); g.closePath(); g.fill();
    g.fillStyle = "#e8bf55";
    g.beginPath(); g.moveTo(0, -55); g.lineTo(40, 0); g.lineTo(0, 55); g.lineTo(-40, 0); g.closePath(); g.fill();
    g.fillStyle = "#69381e";
    g.beginPath(); g.moveTo(0, -35); g.lineTo(25, 0); g.lineTo(0, 35); g.lineTo(-25, 0); g.closePath(); g.fill();
    g.fillStyle = "#f8db82";
    g.beginPath(); g.arc(0, 0, 11, 0, Math.PI * 2); g.fill();
    g.restore();
    // Embossed gold "CARD ALBUM" lettering (stacked cleanly for portrait rectangular cover)
    g.textAlign = "center"; g.textBaseline = "middle";
    const drawGoldWord = (txt, y, size) => {
      g.font = "900 " + size + "px serif";
      g.fillStyle = "#361e05";
      g.fillText(txt, 260, y + 5);
      const tg = g.createLinearGradient(0, y - size * 0.45, 0, y + size * 0.45);
      tg.addColorStop(0, "#fff4be"); tg.addColorStop(0.48, "#f2c95a"); tg.addColorStop(1, "#b48124");
      g.fillStyle = tg;
      g.fillText(txt, 256, y);
    };
    drawGoldWord("CARD", 296, 86);
    drawGoldWord("ALBUM", 378, 86);
    // Decorative gold rule below title
    g.fillStyle = "rgba(242,207,98,0.85)";
    g.fillRect(118, 428, 276, 4);
  }
  g.restore();

  return cv;
}

// =========================================================================
// Static Room & Props Geometry
// =========================================================================

// v129 WIP Pass 3: desk computer power cord -> bright ivory duplex outlet on the lit left wall
// just past the desk's far (right) end, between the desk and the end table, plus plug-state hook.
  Object.assign(S, {
    CORK_W, CORK_H, CORK_LAYOUT,
    drawCorkNote, drawCorkPerkCard,
    makePaintingCanvas, makeCorkboardCanvas, makePropsAtlas,
    propsAtlasCanvas: () => dtbPackUploadedCanvas,
  });
})();
