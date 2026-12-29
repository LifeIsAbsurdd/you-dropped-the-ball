// Apartment door canvas/plaque/mesh, Edison bulb, sunbeams, weather curtains, window glass
(function () {
  "use strict";
  const S = window._YDTB_SCENE;
  const { XW, WIN, BULB, v3Norm, MeshBuilder } = S;
function makeDoorCanvas() {
  const W = 1024, H = 2048;
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const g = cv.getContext("2d", { willReadFrequently: true });
  let seed = 1337;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const X = (x) => x / 1.10 * W;
  const Y = (y) => (1 - y / 2.20) * H;

  // Base stain
  g.fillStyle = "#6b4526";
  g.fillRect(0, 0, W, H);

  // Vertical planks (6) with per-plank tone variation
  const nPlanks = 6;
  for (let p = 0; p < nPlanks; p++) {
    const x0 = (p / nPlanks) * W, x1 = ((p + 1) / nPlanks) * W;
    const tone = 0.86 + rnd() * 0.26;
    g.fillStyle = "rgb(" + Math.round(112 * tone) + "," + Math.round(72 * tone) + "," + Math.round(40 * tone) + ")";
    g.fillRect(x0, 0, x1 - x0 + 1, H);
    // long flowing grain lines
    for (let i = 0; i < 70; i++) {
      const gx = x0 + rnd() * (x1 - x0);
      const dark = rnd() > 0.35;
      g.strokeStyle = dark ? "rgba(48,28,14," + (0.10 + rnd() * 0.22).toFixed(3) + ")" : "rgba(196,146,92," + (0.06 + rnd() * 0.12).toFixed(3) + ")";
      g.lineWidth = 0.8 + rnd() * 2.2;
      g.beginPath();
      const ph = rnd() * 6.28, amp = 1.5 + rnd() * 5, freq = 0.002 + rnd() * 0.004;
      g.moveTo(gx, 0);
      for (let y = 0; y <= H; y += 24) g.lineTo(gx + Math.sin(y * freq + ph) * amp + Math.sin(y * 0.021 + ph * 2) * 0.8, y);
      g.stroke();
    }
    // fine hairline grain
    for (let i = 0; i < 160; i++) {
      const gx = x0 + rnd() * (x1 - x0);
      g.strokeStyle = "rgba(36,20,10," + (0.05 + rnd() * 0.10).toFixed(3) + ")";
      g.lineWidth = 0.6;
      g.beginPath(); g.moveTo(gx, 0); g.lineTo(gx + (rnd() - 0.5) * 6, H); g.stroke();
    }
    // occasional knots
    if (p % 2 === 1) {
      const kx = x0 + (x1 - x0) * (0.3 + rnd() * 0.4), ky = H * (0.15 + rnd() * 0.7);
      for (let r = 26; r > 2; r -= 3) {
        g.strokeStyle = "rgba(40,22,10," + (0.10 + (26 - r) * 0.012).toFixed(3) + ")";
        g.lineWidth = 1.6;
        g.beginPath(); g.ellipse(kx, ky, r * 0.55, r, 0.1, 0, Math.PI * 2); g.stroke();
      }
    }
  }
  // Plank seams: dark groove + lit edge on the right
  for (let p = 1; p < nPlanks; p++) {
    const sx = (p / nPlanks) * W;
    g.fillStyle = "rgba(18,10,5,0.85)"; g.fillRect(sx - 2.5, 0, 5, H);
    g.fillStyle = "rgba(210,160,104,0.30)"; g.fillRect(sx + 2.5, 0, 2.5, H);
    g.fillStyle = "rgba(20,11,5,0.30)"; g.fillRect(sx - 6, 0, 3.5, H);
  }

  // Recessed panels: crisp bevel grooves (shadow top/left, highlight bottom/right) + inner field slightly darker
  const panel = (x0, y0, x1, y1) => {
    const px0 = X(x0), px1 = X(x1), py0 = Y(y1), py1 = Y(y0);
    const bw = 22; // bevel width px
    // recessed field
    g.fillStyle = "rgba(30,16,8,0.16)";
    g.fillRect(px0 + bw, py0 + bw, px1 - px0 - 2 * bw, py1 - py0 - 2 * bw);
    // outer groove line
    g.strokeStyle = "rgba(16,8,4,0.75)"; g.lineWidth = 3;
    g.strokeRect(px0, py0, px1 - px0, py1 - py0);
    // bevel bands
    const band = (pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fill(); };
    band([[px0, py0], [px1, py0], [px1 - bw, py0 + bw], [px0 + bw, py0 + bw]], "rgba(14,7,3,0.55)");        // top bevel in shadow
    band([[px0, py0], [px0, py1], [px0 + bw, py1 - bw], [px0 + bw, py0 + bw]], "rgba(20,10,5,0.42)");       // left bevel
    band([[px0, py1], [px1, py1], [px1 - bw, py1 - bw], [px0 + bw, py1 - bw]], "rgba(214,164,108,0.34)");   // bottom bevel lit
    band([[px1, py0], [px1, py1], [px1 - bw, py1 - bw], [px1 - bw, py0 + bw]], "rgba(204,154,100,0.26)");   // right bevel lit
    // inner crisp lip lines
    g.strokeStyle = "rgba(12,6,3,0.65)"; g.lineWidth = 2.5;
    g.strokeRect(px0 + bw, py0 + bw, px1 - px0 - 2 * bw, py1 - py0 - 2 * bw);
    g.strokeStyle = "rgba(222,172,116,0.22)"; g.lineWidth = 2;
    g.beginPath(); g.moveTo(px0 + bw + 3, py1 - bw - 3); g.lineTo(px1 - bw - 3, py1 - bw - 3); g.stroke();
    // raised molding bead just outside the panel
    g.strokeStyle = "rgba(226,176,120,0.20)"; g.lineWidth = 3;
    g.strokeRect(px0 - 12, py0 - 12, px1 - px0 + 24, py1 - py0 + 24);
    g.strokeStyle = "rgba(18,9,4,0.40)"; g.lineWidth = 2.5;
    g.strokeRect(px0 - 16, py0 - 16, px1 - px0 + 32, py1 - py0 + 32);
  };
  panel(0.1835, 1.50, 0.9165, 2.04);  // upper panel (Pass 11: stiles widened to ~15%) (PLAY plaque sits centered on it)
  panel(0.1835, 0.30, 0.9165, 1.36);  // lower panel (Pass 11: stiles widened to ~15%)

  // Kick area wear & scuffs at the bottom
  const kickTop = Y(0.26);
  const kg = g.createLinearGradient(0, H, 0, kickTop);
  kg.addColorStop(0, "rgba(24,16,10,0.55)");
  kg.addColorStop(1, "rgba(24,16,10,0)");
  g.fillStyle = kg; g.fillRect(0, kickTop, W, H - kickTop);
  for (let i = 0; i < 90; i++) {
    const sx = rnd() * W, sy = kickTop + rnd() * (H - kickTop);
    const len = 20 + rnd() * 120, ang = (rnd() - 0.5) * 0.5;
    g.strokeStyle = rnd() > 0.5 ? "rgba(196,160,118," + (0.08 + rnd() * 0.16).toFixed(3) + ")" : "rgba(20,12,6," + (0.10 + rnd() * 0.2).toFixed(3) + ")";
    g.lineWidth = 1 + rnd() * 2.5;
    g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + Math.cos(ang) * len, sy + Math.sin(ang) * len); g.stroke();
  }
  // Pass 13: the bottom rail (below the lower panel, y < 0.30) becomes continuous solid wood.
  // Root cause of the "floor grout bleeding onto the door": the 6 door planks are 1.10/6 = 0.1833 m wide, so the
  // seams at door-local 1/6, 3/6, 5/6 land at world x = -0.367, 0, +0.367, i.e. exactly on the floor grout lines at
  // x = -0.36, 0, +0.36 (tileSize 0.36). Darkened by the kick gradient, those 3 seams read as the grout continuing
  // up the door. Here the seams (and their grooves in the height map) are erased on the bottom rail only, with the
  // plank tone/grain of each seam's neighbourhood copied across and a short feathered transition at the rail top.
  {
    const railTopY = Y(0.315), railFullY = Y(0.285);
    const src = g.getImageData(0, 0, W, H);
    const sd = src.data;
    const out = g.createImageData(W, H);
    out.data.set(sd);
    const od = out.data;
    const seamHalf = 9; // px covered on each side of a seam
    for (let y = Math.floor(railTopY); y < H; y++) {
      const t = Math.min(1, Math.max(0, (y - railTopY) / Math.max(1, railFullY - railTopY)));
      const k = t * t * (3 - 2 * t);
      if (k <= 0) continue;
      for (let p = 1; p < nPlanks; p++) {
        const sx = (p / nPlanks) * W;
        const xa = Math.round(sx - seamHalf - 3), xb = Math.round(sx + seamHalf + 3);
        for (let x = xa; x <= xb; x++) {
          const u = (x - xa) / (xb - xa);
          const iL = (y * W + xa) * 4, iR = (y * W + xb) * 4, i = (y * W + x) * 4;
          for (let c = 0; c < 3; c++) {
            const fill = sd[iL + c] * (1 - u) + sd[iR + c] * u;
            od[i + c] = Math.round(sd[i + c] * (1 - k) + fill * k);
          }
        }
      }
    }
    g.putImageData(out, 0, 0);
  }

  // scuffs around the latch side at hand height
  for (let i = 0; i < 26; i++) {
    const sx = X(0.80) + rnd() * X(0.26), sy = Y(1.25) + rnd() * (Y(0.75) - Y(1.25));
    g.strokeStyle = "rgba(30,18,9," + (0.08 + rnd() * 0.14).toFixed(3) + ")";
    g.lineWidth = 1 + rnd() * 2;
    g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + (rnd() - 0.5) * 40, sy + (rnd() - 0.5) * 30); g.stroke();
  }

  // Height in alpha: planks flat, seams & panel grooves lowered, bevels sloped
  const img = g.getImageData(0, 0, W, H);
  const d = img.data;
  const hgt = new Float32Array(W * H).fill(0.8);
  const setRect = (x0, y0, x1, y1, fn) => {
    for (let y = Math.max(0, Math.floor(y0)); y < Math.min(H, Math.ceil(y1)); y++)
      for (let x = Math.max(0, Math.floor(x0)); x < Math.min(W, Math.ceil(x1)); x++) hgt[y * W + x] = fn(x, y, hgt[y * W + x]);
  };
  // Pass 13: seam grooves stop at the bottom rail (rail is one continuous solid board at the bottom)
  for (let p = 1; p < nPlanks; p++) { const sx = (p / nPlanks) * W; setRect(sx - 3, 0, sx + 3, Y(0.30), () => 0.45); }
  const hPanel = (x0, y0, x1, y1) => {
    const px0 = X(x0), px1 = X(x1), py0 = Y(y1), py1 = Y(y0), bw = 22;
    setRect(px0 - 16, py0 - 16, px1 + 16, py1 + 16, (x, y, h) => {
      const dl = x - px0, dr = px1 - x, dt = y - py0, db = py1 - y;
      const dm = Math.min(dl, dr, dt, db);
      if (dm < -16) return h;
      if (dm < -11) return 0.86;                // raised molding bead
      if (dm < 0) return h;
      if (dm < bw) return 0.8 - 0.42 * (dm / bw); // sloping bevel down into recess
      return 0.36;                               // recessed field
    });
  };
  hPanel(0.1835, 1.50, 0.9165, 2.04);
  hPanel(0.1835, 0.30, 0.9165, 1.36);
  for (let i = 0; i < W * H; i++) {
    const grain = (d[i * 4] / 255 - 0.4) * 0.06;
    d[i * 4 + 3] = Math.round(Math.max(0, Math.min(1, hgt[i] + grain)) * 255);
  }
  g.putImageData(img, 0, 0);
  return cv;
}

// Pass 10: crisp PLAY nameplate texture (1024x384) — aged brass plate, beveled rim, centered engraved PLAY, corner screws
function makePlayPlaqueCanvas() {
  const W = 1024, H = 384;
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const g = cv.getContext("2d");
  // plate body
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#c9a256");
  bg.addColorStop(0.45, "#b48a3e");
  bg.addColorStop(1, "#8e6a2c");
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  // brushed metal streaks
  let seed = 77;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  for (let i = 0; i < 420; i++) {
    const y = rnd() * H;
    g.strokeStyle = rnd() > 0.5 ? "rgba(255,236,180,0.07)" : "rgba(60,40,12,0.07)";
    g.lineWidth = 1;
    g.beginPath(); g.moveTo(0, y); g.lineTo(W, y + (rnd() - 0.5) * 3); g.stroke();
  }
  // beveled rim
  g.fillStyle = "rgba(255,232,170,0.55)"; g.fillRect(0, 0, W, 14); g.fillRect(0, 0, 14, H);
  g.fillStyle = "rgba(50,32,8,0.55)"; g.fillRect(0, H - 14, W, 14); g.fillRect(W - 14, 0, 14, H);
  g.strokeStyle = "rgba(40,26,8,0.9)"; g.lineWidth = 6; g.strokeRect(3, 3, W - 6, H - 6);
  g.strokeStyle = "rgba(70,46,14,0.75)"; g.lineWidth = 4; g.strokeRect(34, 34, W - 68, H - 68);
  // corner screws
  for (const [sx, sy] of [[58, 58], [W - 58, 58], [58, H - 58], [W - 58, H - 58]]) {
    const rg = g.createRadialGradient(sx - 5, sy - 5, 2, sx, sy, 18);
    rg.addColorStop(0, "#f2dc9c"); rg.addColorStop(0.6, "#a9843c"); rg.addColorStop(1, "#5a3e14");
    g.fillStyle = rg; g.beginPath(); g.arc(sx, sy, 18, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "rgba(40,26,8,0.9)"; g.lineWidth = 4;
    g.beginPath(); g.moveTo(sx - 12, sy + 4); g.lineTo(sx + 12, sy - 4); g.stroke();
  }
  // Pass 12: centered engraved PLAY — heavy blocky sans strokes + wide tracking so it stays crisp
  // when the plaque shrinks to ~50-60 px wide at full-room distance (thin serifs vanished under mipmaps)
  const word = "PLAY";
  const spacing = 34;
  const fontPx = 236;
  g.font = fontPx + "px 'Archivo Black', 'Arial Black', 'Liberation Sans', sans-serif";
  g.textAlign = "left";
  g.textBaseline = "alphabetic";
  const widths = [...word].map(ch => g.measureText(ch).width);
  const totalW = widths.reduce((x, y) => x + y, 0) + spacing * (word.length - 1);
  let asc = 0, desc = 0;
  for (const ch of word) { const m = g.measureText(ch); asc = Math.max(asc, m.actualBoundingBoxAscent); desc = Math.max(desc, m.actualBoundingBoxDescent); }
  const baseY = H / 2 + (asc - desc) / 2;
  const drawWord = (dx, dy, col, stroke) => {
    let x = W / 2 - totalW / 2 + dx;
    g.fillStyle = col;
    if (stroke) { g.strokeStyle = col; g.lineWidth = stroke; g.lineJoin = "round"; }
    for (let i = 0; i < word.length; i++) {
      if (stroke) g.strokeText(word[i], x, baseY + dy);
      g.fillText(word[i], x, baseY + dy);
      x += widths[i] + spacing;
    }
  };
  // engraved look: light lower-right lip, deep dark cut, slight inner shade
  drawWord(4, 5, "rgba(255,236,184,0.75)", 6);
  drawWord(0, 0, "#1c1206", 7);
  drawWord(-1.5, -2, "rgba(70,46,14,0.45)", 0);
  drawWord(0, 0, "#1c1206", 0);
  return cv;
}

// =========================================================================
// Dynamic Swinging 3D PLAY Door Mesh (in Door Local Space, Hinge at (0,0,0))
// =========================================================================
function buildDoorMesh() {
  const m = new MeshBuilder();
  const W = 1.10, H = 2.20, T = 0.055;
  const F = -T / 2; // front face z (toward room)
  // Main door slab: edges/back stay procedural plank wood (MAT 2)
  m.addBox(0, 0, -T/2, W, H, T/2, 2, [0.40, 0.26, 0.15, 1]);
  // Pass 10: dedicated high-res door face texture (MAT 13 -> uTexDoor, alpha = height)
  m.addQuad([0, 0, F - 0.0012], [W, 0, F - 0.0012], [W, H, F - 0.0012], [0, H, F - 0.0012],
    [0, 1], [1, 1], [1, 0], [0, 0], 13, [1, 1, 1, 0], [0, 0, -1]);

  // --- Crisp 3D PLAY nameplate: brass plate mounted proud of the door, razor-sharp centered lettering (MAT 14) ---
  const px0 = 0.2018, px1 = 0.8982, py0 = 1.655, py1 = 1.935; // Pass 11: scaled with narrowed panel
  const plateBack = F - 0.003, plateFront = F - 0.014;
  m.addBox(px0 - 0.008, py0 - 0.008, plateFront + 0.006, px1 + 0.008, py1 + 0.008, plateBack, 3, [0.20, 0.13, 0.06, 0]);
  m.addBox(px0, py0, plateFront, px1, py1, plateBack, 5, [0.62, 0.45, 0.20, 0]);
  m.addQuad([px0, py0, plateFront - 0.0008], [px1, py0, plateFront - 0.0008], [px1, py1, plateFront - 0.0008], [px0, py1, plateFront - 0.0008],
    [0, 1], [1, 1], [1, 0], [0, 0], 14, [1, 1, 1, 0], [0, 0, -1]);

  // --- Brass hardware (Pass 11: centered on the solid right lock stile, crisp beveled metal) ---
  const brass = [0.80, 0.62, 0.28, 0], brassDk = [0.58, 0.43, 0.18, 0], brassHi = [0.95, 0.80, 0.42, 0];
  const brassMid = [0.72, 0.55, 0.24, 0];
  const outline = [0.13, 0.08, 0.035, 0];   // dark recessed shadow ring / silhouette
  const HB = 15;
  // Right lock stile: outer molding edge of panels at x=0.9350, slab edge x=1.10 -> stile center
  const KX = 1.0175;
  // helper: beveled rectangular plate (dark shadow ring, dark rim, sloped bevel band, raised face, top lip highlight)
  const plate = (x0, y0, x1, y1, bv) => {
    m.addBox(x0 - 0.005, y0 - 0.005, F - 0.0030, x1 + 0.005, y1 + 0.005, F - 0.0014, HB, outline); // recessed shadow ring on wood
    m.addBox(x0, y0, F - 0.0075, x1, y1, F - 0.0015, HB, brassDk);                               // plate side / rim
    m.addBox(x0 + bv * 0.45, y0 + bv * 0.45, F - 0.0105, x1 - bv * 0.45, y1 - bv * 0.45, F - 0.0070, HB, brassMid); // bevel band
    m.addBox(x0 + bv, y0 + bv, F - 0.0135, x1 - bv, y1 - bv, F - 0.0100, HB, brass);            // raised face
    m.addBox(x0 + bv, y1 - bv - 0.004, F - 0.0140, x1 - bv, y1 - bv, F - 0.0134, HB, brassHi);  // lit top lip
    m.addBox(x0 + bv, y0 + bv, F - 0.0140, x1 - bv, y0 + bv + 0.003, F - 0.0134, HB, brassDk);  // shaded bottom lip
  };
  // small screw head (slotted)
  const screw = (sx, sy, z) => {
    m.addCyl([sx, sy, z], [sx, sy, z - 0.0018], 0.0046, 0.0042, 14, HB, brassHi);
    m.addBox(sx - 0.0036, sy - 0.0007, z - 0.0024, sx + 0.0036, sy + 0.0007, z - 0.0017, HB, outline);
  };
  // Doorknob backplate (rectangular rose) + knob
  plate(KX - 0.060, 0.875, KX + 0.060, 1.125, 0.011);
  screw(KX, 0.893, F - 0.0135); screw(KX, 1.107, F - 0.0135);
  m.addCyl([KX, 1.00, F - 0.0125], [KX, 1.00, F - 0.0165], 0.030, 0.030, 28, HB, outline);      // dark shadow ring at neck base
  m.addCyl([KX, 1.00, F - 0.0135], [KX, 1.00, F - 0.0205], 0.0255, 0.0245, 28, HB, brassMid);   // rose collar
  m.addCyl([KX, 1.00, F - 0.0205], [KX, 1.00, F - 0.0470], 0.0200, 0.0165, 28, HB, brassDk);    // neck
  m.addCyl([KX, 1.00, F - 0.0440], [KX, 1.00, F - 0.0480], 0.0195, 0.0195, 28, HB, brassHi);    // bright collar ring under knob
  m.addEllipsoid(KX, 1.00, F - 0.059, 0.0375, 0.0375, 0.0285, 32, 20, HB, brass);
  m.addEllipsoid(KX - 0.010, 1.011, F - 0.0805, 0.011, 0.009, 0.0045, 16, 10, HB, [1.0, 0.92, 0.66, 0]); // specular highlight
  // Deadbolt lock above the knob: rectangular escutcheon + round cylinder + thumb-turn (interior side)
  plate(KX - 0.056, 1.200, KX + 0.056, 1.320, 0.010);
  screw(KX, 1.213, F - 0.0135); screw(KX, 1.307, F - 0.0135);
  m.addCyl([KX, 1.26, F - 0.0125], [KX, 1.26, F - 0.0150], 0.0425, 0.0425, 32, HB, [0.22, 0.15, 0.06, 0]);    // dark recessed shadow ring
  m.addCyl([KX, 1.26, F - 0.0135], [KX, 1.26, F - 0.0250], 0.0395, 0.0365, 32, HB, brassMid);   // cylinder body (beveled edge)
  m.addCyl([KX, 1.26, F - 0.0250], [KX, 1.26, F - 0.0268], 0.0365, 0.0365, 32, HB, brassDk);    // rim
  m.addCyl([KX, 1.26, F - 0.0268], [KX, 1.26, F - 0.0282], 0.0325, 0.0325, 32, HB, brassHi);    // bright inner ring
  m.addCyl([KX, 1.26, F - 0.0282], [KX, 1.26, F - 0.0292], 0.0295, 0.0295, 32, HB, brass);      // cylinder face
  m.addBox(KX - 0.0072, 1.2305, F - 0.0375, KX + 0.0072, 1.2895, F - 0.0290, HB, [0.46, 0.33, 0.13, 0]);      // thumb-turn base
  m.addBox(KX - 0.0044, 1.2335, F - 0.0385, KX + 0.0044, 1.2865, F - 0.0372, HB, brassHi);      // thumb-turn lit face
  // Small brass peephole near upper center (above the PLAY plaque)
  m.addCyl([0.55, 1.995, F - 0.0015], [0.55, 1.995, F - 0.0040], 0.0225, 0.0225, 24, HB, outline);
  m.addCyl([0.55, 1.995, F - 0.0025], [0.55, 1.995, F - 0.011], 0.019, 0.015, 24, HB, brass);
  m.addCyl([0.55, 1.995, F - 0.011], [0.55, 1.995, F - 0.013], 0.008, 0.008, 16, HB, [0.08, 0.09, 0.12, 0]);
  // Pass 11: aged/brushed antique brass hinges on the hinge edge (left), lit by the normal room PBR path
  const hingeBrass = [0.62, 0.47, 0.21, 1], hingeHi = [0.72, 0.56, 0.27, 1], hingeDk = [0.40, 0.29, 0.12, 1];
  const hingeRim = [0.16, 0.11, 0.05, 1];
  // Hinge fix: shadow rim starts flush at the door edge x = 0 (was -0.002, buried 2 mm inside the left jamb
  // solid whose inner face is x = 0). Plate backs keep their 0.2-0.3 mm seat in front of the door face F - 0.0012.
  for (const hy of [0.34, 1.08, 1.84]) {
    m.addBox(0.000, hy - 0.066, F - 0.0028, 0.060, hy + 0.066, F - 0.0014, HB, hingeRim);
    m.addBox(0.000, hy - 0.064, F - 0.0042, 0.058, hy + 0.064, F - 0.0015, HB, hingeDk);
    m.addBox(0.003, hy - 0.058, F - 0.0055, 0.052, hy + 0.058, F - 0.0040, HB, hingeBrass);
    m.addCyl([0.006, hy - 0.066, F - 0.009], [0.006, hy + 0.066, F - 0.009], 0.0095, 0.0095, 16, HB, hingeHi);
    m.addCyl([0.006, hy - 0.069, F - 0.009], [0.006, hy - 0.066, F - 0.009], 0.0100, 0.0100, 16, HB, hingeDk);
    m.addCyl([0.006, hy + 0.066, F - 0.009], [0.006, hy + 0.069, F - 0.009], 0.0100, 0.0100, 16, HB, hingeDk);
    for (const sy of [hy - 0.034, hy + 0.034]) {
      m.addEllipsoid(0.032, sy, F - 0.0058, 0.0058, 0.0058, 0.0020, 12, 6, HB, hingeDk);
      m.addBox(0.0275, sy - 0.0007, F - 0.0080, 0.0365, sy + 0.0007, F - 0.0072, HB, hingeRim);
    }
  }
  return m.toFloat32();
}

// =========================================================================
// Volumetric Sunbeam Shafts + Edison Bulb Glass + Dynamic Pull-Cord + 3D Cat
// =========================================================================
function buildBulbAndSunbeams(cordJig, showBulb) {
  const m = new MeshBuilder();
  if (showBulb) {
    // Edison glass bulb (MAT 10, w=0)
    m.addEllipsoid(BULB.x, BULB.y - 0.01, BULB.z, 0.042, 0.058, 0.042, 12, 10, 10, [1,1,1,0]);
    // Dangling pull-cord string + brass bead (swings with cordJig!)
    const swingX = Math.sin(cordJig) * 0.07;
    const pTop = [BULB.x + 0.032, BULB.y + 0.05, BULB.z];
    const pBot = [BULB.x + 0.038 + swingX, BULB.y - 0.24, BULB.z];
    m.addCyl(pTop, pBot, 0.004, 0.004, 5, 5, [0.70, 0.60, 0.42, 0]);
    m.addEllipsoid(pBot[0], pBot[1] - 0.015, pBot[2], 0.016, 0.022, 0.016, 8, 6, 5, [0.86, 0.68, 0.30, 0]);
  }
  return m.toFloat32();
}

function buildSunbeamMesh() {
  const m = new MeshBuilder();
  // 2 diagonal translucent sunbeam curtains entering from the right window into the room
  const sunDir = v3Norm([-0.82, -0.56, 0.14]);
  const len = 2.65;
  const addBeam = (zA, zB, yTop, yBot, alpha) => {
    const p0 = [XW - 0.02, yTop, zA];
    const p1 = [XW - 0.02, yTop, zB];
    const p2 = [p1[0] + sunDir[0]*len, Math.max(0.01, p1[1] + sunDir[1]*len), p1[2] + sunDir[2]*len];
    const p3 = [p0[0] + sunDir[0]*len, Math.max(0.01, p0[1] + sunDir[1]*len), p0[2] + sunDir[2]*len];
    m.addQuad(p0, p1, p2, p3, [0,0],[1,0],[1,1],[0,1], 10, [alpha, 0, 0, 1]);
    // Lower face
    const q0 = [XW - 0.02, yBot, zA];
    const q1 = [XW - 0.02, yBot, zB];
    const q2 = [q1[0] + sunDir[0]*len*0.85, Math.max(0.01, q1[1] + sunDir[1]*len*0.85), q1[2] + sunDir[2]*len*0.85];
    const q3 = [q0[0] + sunDir[0]*len*0.85, Math.max(0.01, q0[1] + sunDir[1]*len*0.85), q0[2] + sunDir[2]*len*0.85];
    m.addQuad(q0, q1, q2, q3, [0,0],[1,0],[1,1],[0,1], 10, [alpha * 0.75, 0, 0, 1]);
  };
  addBeam(WIN.z1 + 0.08, WIN.z2 - 0.08, WIN.y2 - 0.05, WIN.y1 + 0.45, 0.13);
  return m.toFloat32();
}

// Pass 21 + v130cp23: True 3D Depth-Tested Glass Pane + Full-Width Multi-Depth Exterior Rain/Storm/Snow/Fog Curtains (MAT 18)
function buildWeatherCurtainsMesh() {
  const m = new MeshBuilder();
  const wxOut = XW + WIN.depth;
  const wmY = (WIN.y1 + WIN.y2) / 2;
  // Exterior 4-depth curtains spanning the ENTIRE leaned-left (past bus stop) to leaned-right (past far-right storefront) frustum
  const layers = [
    { x: wxOut + 10.50, z0: -42.0, z1: 56.0, y0: -6.5, y1: 16.0, idx: 1.0  },
    { x: wxOut +  5.80, z0: -32.0, z1: 44.0, y0: -5.0, y1: 12.0, idx: 0.66 },
    { x: wxOut +  2.40, z0: -24.0, z1: 34.0, y0: -4.0, y1:  9.5, idx: 0.33 },
    { x: wxOut +  0.55, z0: -16.0, z1: 26.0, y0: -3.2, y1:  7.5, idx: 0.0  }
  ];
  for (const L of layers) {
    m.addQuad([L.x, L.y0, L.z1], [L.x, L.y0, L.z0], [L.x, L.y1, L.z0], [L.x, L.y1, L.z1],
              [0, 0], [1, 0], [1, 1], [0, 1], 18, [L.idx, 0, 0, 1], [-1, 0, 0]);
  }
  return m.toFloat32();
}

// 4 tight glass pane quads (8 triangles total, 1 draw call) sitting strictly inside the wooden sash & muntin openings (MAT 20)
function buildWindowGlassMesh() {
  const m = new MeshBuilder();
  const wmZ = (WIN.z1 + WIN.z2) / 2;
  const wmY = (WIN.y1 + WIN.y2) / 2;
  const uGlassX = XW + 0.175;
  const lGlassX = XW + 0.126;
  const panes = [
    { x: uGlassX, z0: WIN.z1 + 0.053, z1: wmZ - 0.017, y0: wmY + 0.025, y1: WIN.y2 - 0.053, idx: 0.0, upper: 1.0 },
    { x: uGlassX, z0: wmZ + 0.017,    z1: WIN.z2 - 0.053, y0: wmY + 0.025, y1: WIN.y2 - 0.053, idx: 1.0, upper: 1.0 },
    { x: lGlassX, z0: WIN.z1 + 0.053, z1: wmZ - 0.018, y0: WIN.y1 + 0.063, y1: wmY - 0.027, idx: 2.0, upper: 0.0 },
    { x: lGlassX, z0: wmZ + 0.018,    z1: WIN.z2 - 0.053, y0: WIN.y1 + 0.063, y1: wmY - 0.027, idx: 3.0, upper: 0.0 }
  ];
  for (const P of panes) {
    const aspect = (P.z1 - P.z0) / Math.max(0.01, P.y1 - P.y0);
    m.addQuad([P.x, P.y0, P.z1], [P.x, P.y0, P.z0], [P.x, P.y1, P.z0], [P.x, P.y1, P.z1],
              [0, 0], [1, 0], [1, 1], [0, 1], 20, [P.idx, aspect, P.upper, 1.0], [-1, 0, 0]);
  }
  return m.toFloat32();
}

// v130 Pass 3: Lightweight 3D Blocky Passing Cars on the Street Below
// 4 stylized vehicles cruising smoothly along +Z (x=6.15) and -Z (x=8.45) lanes at STREET_Y = -3.35
  Object.assign(S, {
    makeDoorCanvas, makePlayPlaqueCanvas, buildDoorMesh,
    buildBulbAndSunbeams, buildSunbeamMesh, buildWeatherCurtainsMesh, buildWindowGlassMesh,
  });
})();
