// Corkboard paper painters (moved from js/scene/textures.js, v131 WIP cp52)
(function () {
  "use strict";
  const S = (window._YDTB_SCENE = window._YDTB_SCENE || {});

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
  S.drawCorkNote = drawCorkNote;
  S.drawCorkPerkCard = drawCorkPerkCard;
})();
