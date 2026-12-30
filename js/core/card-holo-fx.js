// Card holo shader/canvas (drawCardHoloOverlay), burst/shatter FX, card collection counts & save, PC desktop/bills/stores menus (handlePcDesktopTap, drawPcBillsScreen, drawPcStoresMenu)
(function () {
  "use strict";
  const _C = (window._YDTB_CORE = window._YDTB_CORE || {});

  _C.drawCardHoloOverlay = drawCardHoloOverlay;
  _C.S2 = S2;
  _C.jg = jg;
  _C.M2 = M2;
  _C.xk = xk;
  _C.A2 = A2;
  _C.T2 = T2;
  _C.$g = $g;
  _C.Jg = Jg;
  _C.hp = hp;
  _C.Qg = Qg;
  _C.openCardZoom = openCardZoom;
  _C.closeCardZoom = closeCardZoom;
  _C.isCardZoomOpen = isCardZoomOpen;
  _C.drawCardZoom = drawCardZoom;
  _C.S1 = S1;
  _C.qg = qg;
  _C.bk = bk;
  _C.wk = wk;
  _C.vk = vk;
  _C.Zg = Zg;
  _C.handlePcDesktopTap = handlePcDesktopTap;
  _C.M1 = M1;
  _C.drawPcBillsScreen = drawPcBillsScreen;
  _C.drawPcStoresMenu = drawPcStoresMenu;
  _C.v122AllCounts = v122AllCounts;
  _C.v122CardCounts = v122CardCounts;
  _C.v122TotalDupes = v122TotalDupes;
  _C.v122SaveCol = v122SaveCol;
  _C.v122AddCard = v122AddCard;
  _C.v122RemoveCard = v122RemoveCard;
  _C.v122TrMsg = v122TrMsg;
  _C.v124I3Start = v124I3Start;
  _C.v124ChoirLoad = v124ChoirLoad;

function drawCardHoloOverlay(t, e, n) {
    const l = n || _C.It.getContext("2d"),
      i = _C.currentScreen === "ciView" ? _C.ciHoloPhase() : performance.now() / 1e3;
    const ax = -t / 2 + (38 / 512) * t,
      ay = -e / 2 + (116 / 768) * e,
      aw = (436 / 512) * t,
      ah = (539 / 768) * e;
    const mode =
      _C.currentScreen === "ciView"
        ? 5
        : _C.currentScreen === "hvView"
          ? _C.hvMode
          : _C.currentScreen === "devPO" || (_C.Vl && _C.Vl.devTest)
            ? _C.v122hm
            : 0;
    l.save();
    l.beginPath();
    l.rect(ax, ay, aw, ah);
    l.clip();
    const cx = ax + aw / 2,
      cy = ay + ah / 2,
      D = Math.hypot(aw, ah);
    const cols = [
      [255, 120, 170],
      [255, 200, 110],
      [170, 255, 150],
      [110, 230, 255],
      [150, 150, 255],
      [230, 130, 255],
    ];
    const drawStar4 = (x, y, R, al, rot) => {
      l.save();
      l.translate(x, y);
      l.rotate(rot);
      const rg = l.createRadialGradient(0, 0, 0, 0, 0, R * 0.45);
      rg.addColorStop(0, "rgba(255,255,255," + al + ")");
      rg.addColorStop(1, "rgba(255,255,255,0)");
      l.fillStyle = rg;
      l.beginPath();
      l.arc(0, 0, R * 0.45, 0, Math.PI * 2);
      l.fill();
      l.fillStyle = "rgba(255,255,255," + al + ")";
      l.beginPath();
      for (let k = 0; k < 8; k++) {
        const an = (k * Math.PI) / 4,
          rr = k % 2 ? R * 0.13 : R,
          px = Math.cos(an) * rr,
          py = Math.sin(an) * rr;
        k ? l.lineTo(px, py) : l.moveTo(px, py);
      }
      l.closePath();
      l.fill();
      l.restore();
    };
    if (mode === 0) {
      l.globalCompositeOperation = "screen";
      let g = l.createLinearGradient(cx - D / 2, cy - D / 2, cx + D / 2, cy + D / 2);
      const p = ((i * 0.11) % 1.6) - 0.3;
      const add = (gr, u, c, a) => {
        if (u >= 0 && u <= 1) gr.addColorStop(u, "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")");
      };
      const feather = (gr, lo, hi) => {
        if (lo > 0 && lo < 1) gr.addColorStop(lo, "rgba(0,0,0,0)");
        if (hi > 0 && hi < 1) gr.addColorStop(hi, "rgba(0,0,0,0)");
      };
      g.addColorStop(0, "rgba(0,0,0,0)");
      feather(g, p - 4 * 0.075, p + 4 * 0.075);
      for (let q = 0; q < 7; q++) {
        const u = p + (q - 3) * 0.075;
        add(g, u, cols[(q + 6) % cols.length], q === 3 ? 0.34 : 0.16);
      }
      g.addColorStop(1, "rgba(0,0,0,0)");
      l.fillStyle = g;
      l.fillRect(ax, ay, aw, ah);
      g = l.createLinearGradient(cx + D / 2, cy - D / 2, cx - D / 2, cy + D / 2);
      const p2 = ((i * 0.07 + 0.45) % 1.6) - 0.3;
      g.addColorStop(0, "rgba(0,0,0,0)");
      feather(g, p2 - 3 * 0.06, p2 + 3 * 0.06);
      for (let q = 0; q < 5; q++) {
        const u = p2 + (q - 2) * 0.06;
        add(g, u, cols[(q * 2 + 1) % cols.length], q === 2 ? 0.14 : 0.07);
      }
      g.addColorStop(1, "rgba(0,0,0,0)");
      l.fillStyle = g;
      l.fillRect(ax, ay, aw, ah);
      l.globalCompositeOperation = "overlay";
      for (let q = 0; q < aw / 3 + 1; q++) {
        const x = ax + q * 3;
        const v = 0.5 + 0.5 * Math.sin(x * 0.21 + i * 1.3 + Math.sin(i * 0.7) * 2);
        l.fillStyle = "rgba(255,255,255," + (0.05 + 0.07 * v) + ")";
        l.fillRect(x, ay, 1.2, ah);
      }
      l.globalCompositeOperation = "lighter";
      const SP = [
        [0.18, 0.14],
        [0.72, 0.22],
        [0.4, 0.38],
        [0.84, 0.52],
        [0.22, 0.62],
        [0.58, 0.74],
        [0.36, 0.88],
        [0.78, 0.9],
        [0.52, 0.1],
        [0.12, 0.4],
      ];
      for (let q = 0; q < SP.length; q++) {
        const ph = (i * 0.55 + q * 0.37) % 1;
        const tw = Math.pow(Math.max(0, Math.sin(ph * Math.PI)), 3);
        if (tw < 0.03) continue;
        drawStar4(
          ax + SP[q][0] * aw,
          ay + SP[q][1] * ah,
          (5 + 3 * (q % 3)) * tw * Math.max(0.6, t / 220),
          0.85 * tw,
          q * 0.4,
        );
      }
    } else if (mode === 1) {
      l.globalCompositeOperation = "screen";
      for (let b = 0; b < 2; b++) {
        const ox = cx + Math.cos(i * (0.42 + b * 0.17) + b * 2.4) * aw * 0.28,
          oy = cy + Math.sin(i * (0.36 + b * 0.19) + b * 1.7) * ah * 0.28;
        const rg = l.createRadialGradient(ox, oy, 0, ox, oy, D * 0.52);
        const c1 = cols[(b * 2) % cols.length],
          c2 = cols[(b * 2 + 3) % cols.length];
        rg.addColorStop(0, "rgba(" + c1[0] + "," + c1[1] + "," + c1[2] + ",.26)");
        rg.addColorStop(0.5, "rgba(" + c2[0] + "," + c2[1] + "," + c2[2] + ",.14)");
        rg.addColorStop(1, "rgba(0,0,0,0)");
        l.fillStyle = rg;
        l.fillRect(ax, ay, aw, ah);
      }
      const ORBS = [
        [0.16, 0.18, 0.11, 0],
        [0.76, 0.2, 0.09, 1],
        [0.48, 0.32, 0.13, 2],
        [0.24, 0.5, 0.1, 3],
        [0.8, 0.56, 0.12, 4],
        [0.42, 0.68, 0.11, 5],
        [0.18, 0.82, 0.09, 1],
        [0.72, 0.84, 0.12, 3],
        [0.58, 0.14, 0.08, 4],
        [0.34, 0.86, 0.08, 0],
      ];
      for (let q = 0; q < ORBS.length; q++) {
        const o = ORBS[q],
          ph = (i * 0.38 + q * 0.29) % 1,
          tw = 0.35 + 0.65 * Math.sin(ph * Math.PI);
        const ox = ax + (o[0] + 0.04 * Math.sin(i * 0.6 + q)) * aw,
          oy = ay + (o[1] + 0.04 * Math.cos(i * 0.5 + q * 1.3)) * ah,
          rr = o[2] * aw;
        const c = cols[o[3]];
        const rg = l.createRadialGradient(ox, oy, rr * 0.15, ox, oy, rr);
        rg.addColorStop(0, "rgba(255,255,255," + 0.22 * tw + ")");
        rg.addColorStop(0.55, "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + 0.28 * tw + ")");
        rg.addColorStop(1, "rgba(0,0,0,0)");
        l.fillStyle = rg;
        l.beginPath();
        l.arc(ox, oy, rr, 0, Math.PI * 2);
        l.fill();
      }
      l.globalCompositeOperation = "lighter";
      const SP = [
        [0.15, 0.15],
        [0.82, 0.18],
        [0.46, 0.28],
        [0.28, 0.46],
        [0.74, 0.52],
        [0.52, 0.66],
        [0.2, 0.78],
        [0.8, 0.82],
        [0.62, 0.38],
        [0.36, 0.12],
        [0.14, 0.58],
        [0.66, 0.88],
      ];
      for (let q = 0; q < SP.length; q++) {
        const ph = (i * 0.62 + q * 0.31) % 1,
          tw = Math.pow(Math.max(0, Math.sin(ph * Math.PI)), 3);
        if (tw < 0.03) continue;
        drawStar4(
          ax + SP[q][0] * aw,
          ay + SP[q][1] * ah,
          (4.5 + 3.5 * (q % 3)) * tw * Math.max(0.6, t / 220),
          0.9 * tw,
          q * 0.5 + i * 0.3,
        );
      }
    } else if (mode === 2) {
      l.globalCompositeOperation = "screen";
      const nx = 4,
        ny = 5,
        pts = [];
      for (let gy = 0; gy <= ny; gy++)
        for (let gx = 0; gx <= nx; gx++) {
          const jx = gx > 0 && gx < nx ? Math.sin(gx * 12.7 + gy * 31.1) * 0.26 : 0,
            jy = gy > 0 && gy < ny ? Math.cos(gx * 23.3 + gy * 17.9) * 0.26 : 0;
          pts.push([ax + ((gx + jx) / nx) * aw, ay + ((gy + jy) / ny) * ah]);
        }
      const sw = ((i * 0.28) % 1.8) - 0.4;
      for (let gy = 0; gy < ny; gy++)
        for (let gx = 0; gx < nx; gx++) {
          const p00 = pts[gy * (nx + 1) + gx],
            p10 = pts[gy * (nx + 1) + gx + 1],
            p01 = pts[(gy + 1) * (nx + 1) + gx],
            p11 = pts[(gy + 1) * (nx + 1) + gx + 1];
          const tris =
            (gx + gy) % 2
              ? [
                  [p00, p10, p11],
                  [p00, p11, p01],
                ]
              : [
                  [p00, p10, p01],
                  [p10, p11, p01],
                ];
          for (let ti = 0; ti < 2; ti++) {
            const tr = tris[ti],
              tx = (tr[0][0] + tr[1][0] + tr[2][0]) / 3,
              ty = (tr[0][1] + tr[1][1] + tr[2][1]) / 3;
            const u = ((tx - ax) / aw + (ty - ay) / ah) * 0.5,
              dist = Math.abs(u - sw);
            const hash = Math.abs(Math.sin(gx * 9.1 + gy * 15.7 + ti * 4.3));
            const wave = Math.max(0, 1 - dist * 3.2) * (0.45 + 0.55 * Math.sin(i * 2.4 + hash * 6.28));
            const al = 0.04 + 0.3 * wave;
            const c = cols[(gx * 2 + gy * 3 + ti + Math.floor(i * 0.8)) % cols.length];
            l.fillStyle = "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + al.toFixed(3) + ")";
            l.beginPath();
            l.moveTo(tr[0][0], tr[0][1]);
            l.lineTo(tr[1][0], tr[1][1]);
            l.lineTo(tr[2][0], tr[2][1]);
            l.closePath();
            l.fill();
            if (wave > 0.35) {
              l.strokeStyle = "rgba(255,255,255," + (0.38 * wave).toFixed(3) + ")";
              l.lineWidth = Math.max(0.5, t / 240);
              l.stroke();
            }
          }
        }
      l.globalCompositeOperation = "lighter";
      for (let q = 0; q < 6; q++) {
        const ph = (i * 0.7 + q * 0.41) % 1,
          tw = Math.pow(Math.max(0, Math.sin(ph * Math.PI)), 3);
        if (tw < 0.04) continue;
        drawStar4(
          ax + ((0.16 + q * 0.14) % 1) * aw,
          ay + ((0.2 + q * 0.17) % 1) * ah,
          (4 + 2.5 * (q % 2)) * tw * Math.max(0.6, t / 220),
          0.85 * tw,
          q * 0.6,
        );
      }
    } else if (mode === 3) {
      l.globalCompositeOperation = "screen";
      const fx = cx + Math.cos(i * 0.45) * aw * 0.14,
        fy = cy + Math.sin(i * 0.37) * ah * 0.14,
        rays = 12,
        R = D * 0.78;
      for (let q = 0; q < rays; q++) {
        const a0 = i * 0.35 + q * ((Math.PI * 2) / rays),
          a1 = a0 + (Math.PI / rays) * 0.72;
        const c = cols[(q + Math.floor(i * 0.7)) % cols.length];
        const rg = l.createRadialGradient(fx, fy, 0, fx, fy, R);
        rg.addColorStop(0, "rgba(255,255,255,.26)");
        rg.addColorStop(0.35, "rgba(" + c[0] + "," + c[1] + "," + c[2] + ",.22)");
        rg.addColorStop(1, "rgba(0,0,0,0)");
        l.fillStyle = rg;
        l.beginPath();
        l.moveTo(fx, fy);
        l.arc(fx, fy, R, a0, a1);
        l.closePath();
        l.fill();
      }
      const cg = l.createRadialGradient(fx, fy, 0, fx, fy, aw * 0.32);
      cg.addColorStop(0, "rgba(255,255,255,.24)");
      cg.addColorStop(1, "rgba(0,0,0,0)");
      l.fillStyle = cg;
      l.fillRect(ax, ay, aw, ah);
      l.globalCompositeOperation = "lighter";
      const SP = [
        [0.22, 0.2],
        [0.78, 0.24],
        [0.34, 0.58],
        [0.7, 0.68],
        [0.5, 0.4],
        [0.2, 0.82],
        [0.82, 0.8],
      ];
      for (let q = 0; q < SP.length; q++) {
        const ph = (i * 0.58 + q * 0.33) % 1,
          tw = Math.pow(Math.max(0, Math.sin(ph * Math.PI)), 3);
        if (tw < 0.03) continue;
        drawStar4(
          ax + SP[q][0] * aw,
          ay + SP[q][1] * ah,
          (4.5 + 2.5 * (q % 3)) * tw * Math.max(0.6, t / 220),
          0.8 * tw,
          i * 0.5 + q,
        );
      }
    } else if (mode === 5) {
      // v122holohybrid2: CLASSIC + COSMOS hybrid with colors matched to the card art (test mode only); v123holoviewer: strengths lowered to reduce wash-out; block 7pm: screen-blend diagonal bands and orb white centers lowered further
      let PAL = null;
      try {
        const tf = l.getTransform();
        const P1 = tf.transformPoint({ x: ax, y: ay }),
          P2 = tf.transformPoint({ x: ax + aw, y: ay + ah });
        const sx0 = Math.max(0, Math.floor(Math.min(P1.x, P2.x))),
          sy0 = Math.max(0, Math.floor(Math.min(P1.y, P2.y)));
        const sw0 = Math.min(l.canvas.width - sx0, Math.ceil(Math.abs(P2.x - P1.x))),
          sh0 = Math.min(l.canvas.height - sy0, Math.ceil(Math.abs(P2.y - P1.y)));
        if (sw0 > 4 && sh0 > 4) {
          const key = l.canvas.width + "x" + l.canvas.height + ":" + sx0 + "," + sy0 + "," + sw0 + "," + sh0;
          const cache = _C.drawCardHoloOverlay.pal || (_C.drawCardHoloOverlay.pal = {});
          PAL = cache[key];
          if (!PAL) {
            const img = l.getImageData(sx0, sy0, sw0, sh0).data;
            const bins = [];
            for (let b = 0; b < 12; b++) bins.push({ w: 0, x: 0, y: 0, n: 0, sr: 0, sg: 0, sb: 0 });
            let ar = 0,
              ag = 0,
              ab = 0,
              an = 0;
            const st = Math.max(1, Math.floor(Math.min(sw0, sh0) / 48));
            for (let yy = 0; yy < sh0; yy += st)
              for (let xx = 0; xx < sw0; xx += st) {
                const o = (yy * sw0 + xx) * 4;
                const r = img[o],
                  g2 = img[o + 1],
                  b2 = img[o + 2];
                ar += r;
                ag += g2;
                ab += b2;
                an++;
                const mx = Math.max(r, g2, b2),
                  mn = Math.min(r, g2, b2),
                  d = mx - mn;
                if (mx < 28 || d < 14) continue;
                let h;
                if (mx === r) h = ((g2 - b2) / d) % 6;
                else if (mx === g2) h = (b2 - r) / d + 2;
                else h = (r - g2) / d + 4;
                h = (h * 60 + 360) % 360;
                const bi = Math.floor(h / 30) % 12,
                  sat = d / mx,
                  wt = sat * Math.sqrt(mx / 255);
                const B = bins[bi];
                B.w += wt;
                B.n++;
                B.sr += r * wt;
                B.sg += g2 * wt;
                B.sb += b2 * wt;
              }
            const avg = an ? [ar / an, ag / an, ab / an] : [128, 128, 128];
            const order = bins.map((B, k) => ({ B, k })).sort((p, q) => q.B.w - p.B.w);
            const pick = [];
            for (const it of order) {
              if (it.B.w <= 0) break;
              if (
                pick.some((q) => {
                  const dd = Math.abs(q.k - it.k);
                  return Math.min(dd, 12 - dd) < 2;
                })
              )
                continue;
              pick.push(it);
              if (pick.length === 3) break;
            }
            let pc = pick.map((it) => [it.B.sr / it.B.w, it.B.sg / it.B.w, it.B.sb / it.B.w]);
            if (!pc.length) pc = [avg];
            // lift each art color toward a soft pastel of itself so it reads as foil, keeping its hue
            const pastel = (c) => {
              const m = (c[0] + c[1] + c[2]) / 3;
              const sat = c.map((v) => m + (v - m) * 1.25);
              return sat.map((v) => Math.max(0, Math.min(255, v + (255 - v) * 0.38)));
            };
            const pal = pc.map(pastel);
            while (pal.length < 3) pal.push(pastel(avg.map((v, j) => (v + pal[pal.length - 1][j]) / 2)));
            PAL = pal.map((c) => c.map((v) => Math.round(v)));
            cache[key] = PAL;
            if (Object.keys(cache).length > 40) _C.drawCardHoloOverlay.pal = {};
          }
        }
      } catch (e) {
        PAL = null;
      }
      if (!PAL)
        PAL = [
          [150, 175, 225],
          [225, 200, 160],
          [170, 200, 190],
        ];
      const PC = (q) => PAL[((q % PAL.length) + PAL.length) % PAL.length];
      const mix = (c, f) => c.map((v) => Math.round(v + (255 - v) * f));
      // Cosmos drifting colored glows, in the art's own colors
      l.globalCompositeOperation = "overlay";
      for (let b = 0; b < 2; b++) {
        const ox = cx + Math.cos(i * (0.42 + b * 0.17) + b * 2.4) * aw * 0.28,
          oy = cy + Math.sin(i * (0.36 + b * 0.19) + b * 1.7) * ah * 0.28;
        const rg = l.createRadialGradient(ox, oy, 0, ox, oy, D * 0.52);
        const c1 = PC(b),
          c2 = PC(b + 1);
        rg.addColorStop(0, "rgba(" + c1[0] + "," + c1[1] + "," + c1[2] + ",.24)");
        rg.addColorStop(0.5, "rgba(" + c2[0] + "," + c2[1] + "," + c2[2] + ",.13)");
        rg.addColorStop(1, "rgba(0,0,0,0)");
        l.fillStyle = rg;
        l.fillRect(ax, ay, aw, ah);
      }
      // Cosmos glowing colored orbs that pulse
      l.globalCompositeOperation = "screen"; // block 712: orbs drawn like Cosmos (screen) so they show on the dark top of the art too
      const ORBS = [
        [0.16, 0.18, 0.11, 0],
        [0.76, 0.2, 0.09, 1],
        [0.48, 0.32, 0.13, 2],
        [0.24, 0.5, 0.1, 3],
        [0.8, 0.56, 0.12, 4],
        [0.42, 0.68, 0.11, 5],
        [0.18, 0.82, 0.09, 1],
        [0.72, 0.84, 0.12, 3],
        [0.58, 0.14, 0.08, 4],
        [0.34, 0.86, 0.08, 0],
      ];
      for (let q = 0; q < ORBS.length; q++) {
        const o = ORBS[q],
          ph = (i * 0.38 + q * 0.29) % 1,
          tw = 0.35 + 0.65 * Math.sin(ph * Math.PI);
        const ox = ax + (o[0] + 0.04 * Math.sin(i * 0.6 + q)) * aw,
          oy = ay + (o[1] + 0.04 * Math.cos(i * 0.5 + q * 1.3)) * ah,
          rr = o[2] * aw;
        const c = PC(o[3]);
        const rg = l.createRadialGradient(ox, oy, rr * 0.15, ox, oy, rr);
        rg.addColorStop(0, "rgba(255,255,255," + 0.06 * tw + ")");
        rg.addColorStop(0.55, "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + 0.3 * tw + ")");
        rg.addColorStop(1, "rgba(0,0,0,0)");
        l.fillStyle = rg;
        l.beginPath();
        l.arc(ox, oy, rr, 0, Math.PI * 2);
        l.fill();
      }
      // block 743: lower orbs on the sand get an extra art-colored overlay pass, scaled by how low they sit, so they read closer to the sky orbs
      l.globalCompositeOperation = "overlay";
      for (let q = 0; q < ORBS.length; q++) {
        const o = ORBS[q],
          k = Math.max(0, Math.min(1, (o[1] - 0.45) / 0.3));
        if (k <= 0) continue;
        const ph = (i * 0.38 + q * 0.29) % 1,
          tw = 0.35 + 0.65 * Math.sin(ph * Math.PI);
        const ox = ax + (o[0] + 0.04 * Math.sin(i * 0.6 + q)) * aw,
          oy = ay + (o[1] + 0.04 * Math.cos(i * 0.5 + q * 1.3)) * ah,
          rr = o[2] * aw;
        const c = PC(o[3]);
        const rg = l.createRadialGradient(ox, oy, rr * 0.15, ox, oy, rr);
        rg.addColorStop(0, "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + 0.85 * tw * k + ")");
        rg.addColorStop(0.55, "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + 0.75 * tw * k + ")");
        rg.addColorStop(1, "rgba(0,0,0,0)");
        l.fillStyle = rg;
        l.beginPath();
        l.arc(ox, oy, rr, 0, Math.PI * 2);
        l.fill();
      }
      // Classic two crossing diagonal bands, colored from the art palette
      l.globalCompositeOperation = "screen";
      {
        let g = l.createLinearGradient(cx - D / 2, cy - D / 2, cx + D / 2, cy + D / 2);
        const p = ((i * 0.11) % 1.6) - 0.3;
        const add = (gr, u, c, a) => {
          if (u >= 0 && u <= 1) gr.addColorStop(u, "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")");
        };
        const feather = (gr, lo, hi) => {
          if (lo > 0 && lo < 1) gr.addColorStop(lo, "rgba(0,0,0,0)");
          if (hi > 0 && hi < 1) gr.addColorStop(hi, "rgba(0,0,0,0)");
        };
        g.addColorStop(0, "rgba(0,0,0,0)");
        feather(g, p - 4 * 0.075, p + 4 * 0.075);
        for (let q = 0; q < 7; q++) {
          const u = p + (q - 3) * 0.075;
          add(g, u, q === 3 ? mix(PC(1), 0.15) : PC(q), q === 3 ? 0.07 : 0.04);
        }
        g.addColorStop(1, "rgba(0,0,0,0)");
        l.fillStyle = g;
        l.fillRect(ax, ay, aw, ah);
        g = l.createLinearGradient(cx + D / 2, cy - D / 2, cx - D / 2, cy + D / 2);
        const p2 = ((i * 0.07 + 0.45) % 1.6) - 0.3;
        g.addColorStop(0, "rgba(0,0,0,0)");
        feather(g, p2 - 3 * 0.06, p2 + 3 * 0.06);
        for (let q = 0; q < 5; q++) {
          const u = p2 + (q - 2) * 0.06;
          add(g, u, PC(q * 2 + 1), q === 2 ? 0.04 : 0.024);
        }
        g.addColorStop(1, "rgba(0,0,0,0)");
        l.fillStyle = g;
        l.fillRect(ax, ay, aw, ah);
        // same diagonal bands with overlay so the diagonal sheen reads without lifting dark areas
        l.globalCompositeOperation = "overlay";
        g = l.createLinearGradient(cx - D / 2, cy - D / 2, cx + D / 2, cy + D / 2);
        g.addColorStop(0, "rgba(0,0,0,0)");
        feather(g, p - 4 * 0.075, p + 4 * 0.075);
        for (let q = 0; q < 7; q++) {
          const u = p + (q - 3) * 0.075;
          add(g, u, PC(q), q === 3 ? 0.24 : 0.16);
        }
        g.addColorStop(1, "rgba(0,0,0,0)");
        l.fillStyle = g;
        l.fillRect(ax, ay, aw, ah);
        g = l.createLinearGradient(cx + D / 2, cy - D / 2, cx - D / 2, cy + D / 2);
        g.addColorStop(0, "rgba(0,0,0,0)");
        feather(g, p2 - 3 * 0.06, p2 + 3 * 0.06);
        for (let q = 0; q < 5; q++) {
          const u = p2 + (q - 2) * 0.06;
          add(g, u, PC(q * 2 + 1), q === 2 ? 0.15 : 0.09);
        }
        g.addColorStop(1, "rgba(0,0,0,0)");
        l.fillStyle = g;
        l.fillRect(ax, ay, aw, ah);
      }
      // Classic fine vertical shimmer lines
      l.globalCompositeOperation = "overlay";
      for (let q = 0; q < aw / 3 + 1; q++) {
        const x = ax + q * 3;
        const v = 0.5 + 0.5 * Math.sin(x * 0.21 + i * 1.3 + Math.sin(i * 0.7) * 2);
        l.fillStyle = "rgba(255,255,255," + (0.028 + 0.04 * v) + ")";
        l.fillRect(x, ay, 1.2, ah);
      }
      // Classic flashing four-point star glints
      l.globalCompositeOperation = "lighter";
      const SP = [
        [0.18, 0.14],
        [0.72, 0.22],
        [0.4, 0.38],
        [0.84, 0.52],
        [0.22, 0.62],
        [0.58, 0.74],
        [0.36, 0.88],
        [0.78, 0.9],
        [0.52, 0.1],
        [0.12, 0.4],
      ];
      for (let q = 0; q < SP.length; q++) {
        const ph = (i * 0.55 + q * 0.37) % 1;
        const tw = Math.pow(Math.max(0, Math.sin(ph * Math.PI)), 3);
        if (tw < 0.03) continue;
        drawStar4(
          ax + SP[q][0] * aw,
          ay + SP[q][1] * ah,
          (5 + 3 * (q % 3)) * tw * Math.max(0.6, t / 220),
          0.62 * tw,
          q * 0.4,
        );
      }
      // Cosmos twinkling four-point star glints that rotate
      const SP2 = [
        [0.15, 0.15],
        [0.82, 0.18],
        [0.46, 0.28],
        [0.28, 0.46],
        [0.74, 0.52],
        [0.52, 0.66],
        [0.2, 0.78],
        [0.8, 0.82],
        [0.62, 0.38],
        [0.36, 0.12],
        [0.14, 0.58],
        [0.66, 0.88],
      ];
      for (let q = 0; q < SP2.length; q++) {
        const ph = (i * 0.62 + q * 0.31 + 0.5) % 1,
          tw = Math.pow(Math.max(0, Math.sin(ph * Math.PI)), 3);
        if (tw < 0.03) continue;
        drawStar4(
          ax + SP2[q][0] * aw,
          ay + SP2[q][1] * ah,
          (4.5 + 3.5 * (q % 3)) * tw * Math.max(0.6, t / 220),
          0.6 * tw,
          q * 0.5 + i * 0.3,
        );
      }
    } else {
      // v122holodiag2: shiny diagonal rainbow foil across the art (test mode only)
      {
        const gx = Math.cos(-0.62),
          gy = Math.sin(-0.62);
        const g0x = cx - (gx * D) / 2,
          g0y = cy - (gy * D) / 2,
          g1x = cx + (gx * D) / 2,
          g1y = cy + (gy * D) / 2;
        const ph = (i * 0.09) % 1,
          cyc = 3.2,
          N = 120;
        const dcol = (f) => {
          f = (((f % 1) + 1) % 1) * cols.length;
          const a = Math.floor(f) % cols.length,
            b = (a + 1) % cols.length,
            tt2 = f - Math.floor(f),
            s = tt2 * tt2 * (3 - 2 * tt2);
          return [0, 1, 2].map((j) => Math.round(cols[a][j] + (cols[b][j] - cols[a][j]) * s));
        };
        const sp = (p0, p1, pw, q, sh, k, qd) =>
          Math.min(1, (pw + q * Math.max(0, Math.sin((p0 * k - p1 * sh) * Math.PI * 2))) * qd);
        // tinted foil colour, overlay keeps the art's contrast
        l.globalCompositeOperation = "overlay";
        let g = l.createLinearGradient(g0x, g0y, g1x, g1y);
        for (let k = 0; k <= N; k++) {
          const u = k / N;
          const c = dcol(u * cyc - ph);
          const v = sp(u, ph, 0.25, 0.75, cyc, 2, 1);
          g.addColorStop(u, "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + (0.55 * v).toFixed(3) + ")");
        }
        l.fillStyle = g;
        l.fillRect(ax, ay, aw, ah);
        // bright saturated rainbow sheen bands
        l.globalCompositeOperation = "lighter";
        g = l.createLinearGradient(g0x, g0y, g1x, g1y);
        for (let k = 0; k <= N; k++) {
          const u = k / N;
          const c = dcol(u * cyc - ph);
          const v = Math.pow(sp(u, ph, 0, 1, cyc, 1, 0.5), 3);
          g.addColorStop(u, "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + (0.42 * v).toFixed(3) + ")");
        }
        l.fillStyle = g;
        l.fillRect(ax, ay, aw, ah);
        // moving specular light sweep with rainbow fringes
        const p = ((i * 0.13) % 1.6) - 0.3;
        const w = l.createLinearGradient(g0x, g0y, g1x, g1y);
        const wk = (u, col) => {
          if (u > 0 && u < 1) w.addColorStop(u, col);
        };
        w.addColorStop(0, "rgba(0,0,0,0)");
        wk(p - 0.09, "rgba(0,0,0,0)");
        wk(p - 0.05, "rgba(255,80,220,.22)");
        wk(p - 0.025, "rgba(120,230,255,.32)");
        wk(p, "rgba(255,255,255,.55)");
        wk(p + 0.025, "rgba(255,240,150,.32)");
        wk(p + 0.05, "rgba(140,255,170,.22)");
        wk(p + 0.09, "rgba(0,0,0,0)");
        w.addColorStop(1, "rgba(0,0,0,0)");
        l.fillStyle = w;
        l.fillRect(ax, ay, aw, ah);
        // second, softer counter-sweep
        const p2 = ((i * 0.08 + 0.5) % 1.6) - 0.3;
        const w2 = l.createLinearGradient(g0x, g0y, g1x, g1y);
        const wk2 = (u, col) => {
          if (u > 0 && u < 1) w2.addColorStop(u, col);
        };
        w2.addColorStop(0, "rgba(0,0,0,0)");
        wk2(p2 - 0.08, "rgba(0,0,0,0)");
        wk2(p2, "rgba(255,255,255,.18)");
        wk2(p2 + 0.08, "rgba(0,0,0,0)");
        w2.addColorStop(1, "rgba(0,0,0,0)");
        l.fillStyle = w2;
        l.fillRect(ax, ay, aw, ah);
        // fine diagonal foil grain lines
        l.globalCompositeOperation = "overlay";
        l.save();
        l.translate(cx, cy);
        l.rotate(-0.62 + Math.PI / 2);
        const step = Math.max(2.2, t / 150);
        for (let x = -D / 2; x < D / 2; x += step) {
          const v = 0.5 + 0.5 * Math.sin(x * 0.9 + i * 2.2);
          l.fillStyle = "rgba(255,255,255," + (0.1 + 0.14 * v).toFixed(3) + ")";
          l.fillRect(x, -D / 2, step * 0.38, D);
        }
        l.restore();
        // glints that flash along the diagonal
        l.globalCompositeOperation = "lighter";
        const SP = [
          [0.18, 0.14],
          [0.72, 0.22],
          [0.4, 0.38],
          [0.84, 0.52],
          [0.22, 0.62],
          [0.58, 0.74],
          [0.36, 0.88],
          [0.78, 0.9],
          [0.52, 0.1],
          [0.12, 0.4],
        ];
        for (let q = 0; q < SP.length; q++) {
          const tw2 = (i * 0.55 + q * 0.37) % 1;
          const tw = Math.pow(Math.max(0, Math.sin(tw2 * Math.PI)), 4);
          if (tw < 0.03) continue;
          drawStar4(
            ax + SP[q][0] * aw,
            ay + SP[q][1] * ah,
            (4 + 3 * (q % 3)) * tw * Math.max(0.6, t / 220),
            0.9 * tw,
            q * 0.4 - 0.62,
          );
        }
      }
    }
    l.restore();
  }

function S2(t, e) {
    const n = _C.g1(t);
    return n && n.complete && n.naturalWidth ? n : null;
  }

function jg(t) {
    return !1;
  }

function M2(t, e, n, l, o) {
    const i = _C.ctx2d.imageSmoothingEnabled,
      c = _C.ctx2d.imageSmoothingQuality;
    ((_C.ctx2d.imageSmoothingEnabled = !0),
      (_C.ctx2d.imageSmoothingQuality = "high"),
      _C.ctx2d.drawImage(t, 0, 0, t.width, t.height, e, n, l, o),
      (_C.ctx2d.imageSmoothingEnabled = i),
      (_C.ctx2d.imageSmoothingQuality = c));
  }

function xk(t, e, n) {
    const l = _C.j.cardBack;
    if (l && l.width) {
      _C.M2(l, -t / 2, -e / 2, t, e);
      return;
    }
    ((_C.ctx2d.fillStyle = "rgb(40,16,22)"),
      _C.ctx2d.fillRect(-t / 2, -e / 2, t, e),
      (_C.ctx2d.fillStyle = n || "rgb(160,50,58)"),
      _C.ctx2d.fillRect(-t / 2, -e / 2, t, 3),
      _C.ctx2d.fillRect(-t / 2, e / 2 - 3, t, 3),
      _C.ctx2d.fillRect(-t / 2, -e / 2, 3, e),
      _C.ctx2d.fillRect(t / 2 - 3, -e / 2, 3, e),
      (_C.ctx2d.fillStyle = "rgb(246,214,120)"),
      _C.ctx2d.fillRect(-8, -8, 16, 16),
      (_C.ctx2d.fillStyle = "rgb(80,24,28)"),
      _C.ctx2d.fillRect(-t / 2 + 6, e / 2 - 12, t - 12, 5));
  }

function A2(t, e, n, l, o, i) {
    const c = _C.S2(o, !1);
    if (c) {
      _C.M2(c, t, e, n, l);
      if (i && _C.V122HB.complete && _C.V122HB.naturalWidth) _C.M2(_C.V122HB, t, e, n, l);
      return;
    }
    ((_C.ctx2d.fillStyle = "rgb(8,13,27)"), _C.ctx2d.fillRect(t, e, n, l));
  }

function T2(t, e, n, l, o, i, c) {
    const s = _C.Gs[o.r],
      f = o.holo ? "rgb(255,230,140)" : _C.v2[s];
    if ((_C.ctx2d.save(), _C.ctx2d.translate(t, e), _C.ctx2d.scale(Math.max(0.06, Math.abs(i)), 1), c && i > 0)) {
      _C.ctx2d.fillStyle = o.r === 3 ? "rgba(255,200,70,0.28)" : o.holo ? "rgba(255,230,140,0.22)" : "rgba(186,110,255,0.18)";
      for (let u = 8; u >= 2; u -= 2) _C.ctx2d.fillRect(-n / 2 - u, -l / 2 - u, n + 2 * u, l + 2 * u);
    }
    ((_C.ctx2d.fillStyle = "rgba(0,0,0,0.65)"),
      _C.ctx2d.fillRect(-n / 2 + 2, -l / 2 + 3, n, l),
      i < 0 ? _C.xk(n, l, f) : (_C.A2(-n / 2, -l / 2, n, l, o.id, o.holo), o.holo && _C.drawCardHoloOverlay(n, l)),
      _C.ctx2d.restore());
  }

_C.Y0 = { w: 80, h: 146 };

function $g(t, e, n, l, o) {
    _C.ctx2d.save();
    const i = 1 + 0.35 * (l || 0);
    _C.ctx2d.translate(t + (n ? Math.round(Math.sin(n) * 3.5 * i) : 0), e + (n ? Math.round(Math.cos(n * 1.3) * 2.5 * i) : 0));
    const c = _C.Y0.w,
      s = _C.Y0.h,
      f = -c / 2,
      u = -s / 2;
    if (o) {
      _C.ctx2d.fillStyle = `rgba(255,220,120,${0.1 + 0.16 * o})`;
      for (let d = 16; d >= 4; d -= 3) _C.ctx2d.fillRect(f - d, u - d, c + 2 * d, s + 2 * d);
    }
    if (((_C.ctx2d.fillStyle = "rgba(0,0,0,0.55)"), _C.ctx2d.fillRect(f + 5, u + 7, c, s), _C.j.packArt && _C.j.packArt.width))
      _C.M2(_C.j.packArt, f, u, c, s);
    else {
      ((_C.ctx2d.fillStyle = "rgb(118,32,40)"),
        _C.ctx2d.fillRect(f, u, c, s),
        (_C.ctx2d.fillStyle = "rgb(154,46,54)"),
        _C.ctx2d.fillRect(f, u, c, 22),
        (_C.ctx2d.fillStyle = "rgb(246,214,120)"),
        _C.ctx2d.fillRect(f, u, c, 4),
        _C.ctx2d.fillRect(f, u + s - 4, c, 4),
        _C.ctx2d.fillRect(f, u, 4, s),
        _C.ctx2d.fillRect(f + c - 4, u, 4, s),
        _C.ctx2d.fillRect(f + 8, u + 20, c - 16, 2));
      const d = -10,
        h = u + 32;
      ((_C.ctx2d.fillStyle = "rgb(80,28,32)"),
        _C.ctx2d.fillRect(d + 6, h + 18, 12, 10),
        (_C.ctx2d.fillStyle = "rgb(232,196,150)"),
        _C.ctx2d.fillRect(d, h, 22, 18),
        _C.ctx2d.fillRect(d + 2, h - 10, 5, 12),
        _C.ctx2d.fillRect(d + 9, h - 12, 5, 14),
        _C.ctx2d.fillRect(d + 16, h - 10, 5, 12),
        _C.ctx2d.fillRect(d - 7, h + 3, 9, 6),
        _C.ctx2d.fillRect(d + 7, h + 16, 10, 8),
        (_C.ctx2d.fillStyle = "rgb(236,236,228)"),
        _C.ctx2d.fillRect(d + 5, h + 34, 14, 14),
        (_C.ctx2d.fillStyle = "rgb(70,72,80)"),
        _C.ctx2d.fillRect(d + 7, h + 36, 10, 10),
        (_C.ctx2d.fillStyle = "rgb(255,255,248)"),
        _C.ctx2d.fillRect(d + 8, h + 37, 3, 3));
      const y = [
        [-32, u + s - 38],
        [-8, u + s - 44],
        [16, u + s - 38],
      ];
      for (const [x, g] of y)
        ((_C.ctx2d.fillStyle = "rgb(210,154,64)"),
          _C.ctx2d.fillRect(x, g, 20, 4),
          (_C.ctx2d.fillStyle = "rgb(168,108,42)"),
          _C.ctx2d.fillRect(x + 2, g + 4, 16, 18),
          (_C.ctx2d.fillStyle = "rgb(120,72,28)"),
          _C.ctx2d.fillRect(x + 4, g + 16, 12, 7));
    }
    if (l > 0) {
      _C.ctx2d.fillStyle = "rgb(255,236,180)";
      for (let d = 0; d < l; d++) {
        const h = f + 16 + d * 20,
          y = u + 26 + d * 12;
        (_C.ctx2d.fillRect(h, y, 2, 34 + d * 6), _C.ctx2d.fillRect(h, y + 18, 16, 2));
      }
    }
    _C.ctx2d.restore();
  }

function Jg() {
    return [
      { x: _C.S / 2 - 88, y: 252, w: 76, h: 114 },
      { x: _C.S / 2, y: 236, w: 92, h: 138 },
      { x: _C.S / 2 + 88, y: 252, w: 76, h: 114 },
    ];
  }

function hp() {
    const t = _C.ye;
    if (!(!t || t.phase === "burst")) {
      ((t.phase = "burst"), (t.burstAt = _C.Ua()), (_C.dt += 3), _C.playSfxCue("shatter", 0.9), _C.playSfxCue("boom"), _C.playSfxCue("crack", 0.8));
      for (let e = 0; e < 56; e++) {
        const n = Math.random() * 6.28,
          l = 1.2 + Math.random() * 3.4;
        t.fx.push({
          x: _C.S / 2,
          y: 210,
          vx: Math.cos(n) * l,
          vy: Math.sin(n) * l - 1.1,
          life: 50 + Math.random() * 30,
          max: 80,
          c: Math.random() > 0.45 ? "rgb(255,220,120)" : Math.random() > 0.5 ? "rgb(255,255,240)" : "rgb(200,60,70)",
        });
      }
      for (let e = 0; e < 10; e++)
        t.fx.push({
          x: _C.S / 2 + (Math.random() * 2 - 1) * 20,
          y: 210 + (Math.random() * 2 - 1) * 16,
          vx: (Math.random() * 2 - 1) * 1.6,
          vy: -1.2 - Math.random() * 1.8,
          life: 40 + Math.random() * 20,
          max: 70,
          c: "rgb(246,214,120)",
        });
    }
  }

function gk(t, e) {
    ((_C.dt += 3), _C.playSfxCue("win", 1), _C.playSfxCue("boom"), _C.playSfxCue("coin"));
    for (let n = 0; n < 46; n++) {
      const l = Math.random() * 6.28,
        o = 1.2 + Math.random() * 2.6;
      t.fx.push({
        x: e.x,
        y: e.y,
        vx: Math.cos(l) * o,
        vy: Math.sin(l) * o - 0.4,
        life: 50 + Math.random() * 30,
        max: 80,
        c: Math.random() > 0.4 ? "rgb(255,210,80)" : "rgb(255,255,220)",
      });
    }
  }

function Qg(t) {
    const e = _C.ye;
    if (!e || (e.phase !== "pick" && e.phase !== "done")) return !1;
    const n = e.cards[t];
    return !n || n.face
      ? !1
      : ((n.face = 1),
        (n.flipAt = _C.Ua()),
        (_C.dt += 2),
        t === 1 && n.r === 3 ? gk(e, _C.Jg()[1]) : t === 1 || n.holo ? _C.playSfxCue("win", 0.9) : _C.v122CardClink(0.7),
        e.cards.every((l) => l.face) && (e.phase = "done"),
        !0);
  }

let Vs = null;
let zoomStaticCv = null;
let zoomCacheKey = null;
let zoomSettledKey = null;
let zoomLastUt = null;
let zoomPtr = null;

function zoomIsPcScreen(scr) {
    const s = scr != null ? scr : _C.currentScreen;
    return s === "pcsets" || s === "pctrader" || !!(_C.o6 && _C.o6.has(s));
  }

function zoomPlaySfx(kind, scr) {
    try {
      if (zoomIsPcScreen(scr)) {
        if (typeof _C.playSampledSfx === "function") _C.playSampledSfx("mouse", 0.9);
        (_C.R.v121snd = _C.R.v121snd || []).push("mouse:pc-inside");
      } else if (typeof _C.playSfxCue === "function") {
        _C.playSfxCue("tink", kind === "open" ? 0.5 : 0.4);
      }
    } catch (_) {}
  }

function zoomClearHitboxes() {
    if (!_C.uiHitboxes) return;
    _C.uiHitboxes.zoomFull = null;
    _C.uiHitboxes.zoomClose = null;
    _C.uiHitboxes.zoomActions = null;
    _C.uiHitboxes.zoomNav = null;
    _C.uiHitboxes.labPick = null;
    _C.uiHitboxes.wpThis = null;
    _C.uiHitboxes.wpRepick = null;
  }

function zoomReleaseCache() {
    zoomCacheKey = null;
    zoomSettledKey = null;
    if (zoomStaticCv) {
      zoomStaticCv.width = 0;
      zoomStaticCv.height = 0;
    }
  }

function zoomFinalizeExternalClear(prev) {
    if (!prev || prev._closed) return;
    prev._closed = true;
    zoomPtr = null;
    zoomClearHitboxes();
    zoomReleaseCache();
    if (prev.opts && typeof prev.opts.onClose === "function") {
      try {
        prev.opts.onClose("external");
      } catch (err) {
        console.error("cardZoom onClose", err);
      }
    }
  }

function isCardZoomOpen() {
    return !!(_C.Ut && _C.Ut.card);
  }

function openCardZoom(card, opts) {
    if (!card || card.id == null) return !1;
    const o = opts || {};
    const base = _C.Kr(card.id) || {};
    const merged = { ...base, ...card, face: 1, flavor: card.flavor || base.flavor || "" };
    const prev = _C.Ut;
    const isReplace = !!o.replace && !!prev;
    if (
      !isReplace &&
      prev &&
      prev.card &&
      prev.card.id === merged.id &&
      !!prev.card.holo === !!merged.holo &&
      ((prev.opts && prev.opts.source) || "") === (o.source || "")
    ) {
      return !0;
    }
    if (prev && !isReplace && !prev._closed) {
      prev._closed = true;
      if (prev.opts && typeof prev.opts.onClose === "function") {
        try {
          prev.opts.onClose("replaced");
        } catch (err) {
          console.error("cardZoom onClose", err);
        }
      }
    }
    const nowPerf = performance.now();
    _C.Ut = {
      card: merged,
      t0: _C.Ua(),
      animT0: isReplace && prev && prev.animT0 ? prev.animT0 : nowPerf,
      screen: _C.currentScreen,
      opts: o,
      _closed: false,
    };
    zoomLastUt = _C.Ut;
    zoomCacheKey = null;
    zoomSettledKey = null;
    zoomPtr = null;
    if (!o.silentOpen) zoomPlaySfx("open", _C.currentScreen);
    return !0;
  }

function closeCardZoom(reason, silent) {
    const why = reason || "dismiss";
    const prev = _C.Ut;
    _C.Ut = null;
    zoomLastUt = null;
    zoomPtr = null;
    if (Vs) Vs.style.display = "none";
    zoomClearHitboxes();
    zoomReleaseCache();
    if (!prev) return !1;
    if (!silent && why !== "screenChange" && why !== "debug" && why !== "external") {
      zoomPlaySfx("close", prev.screen != null ? prev.screen : _C.currentScreen);
    }
    if (!prev._closed) {
      prev._closed = true;
      if (prev.opts && typeof prev.opts.onClose === "function") {
        try {
          prev.opts.onClose(why);
        } catch (err) {
          console.error("cardZoom onClose", err);
        }
      }
    }
    return !0;
  }

function S1(t) {
    return openCardZoom(t, { source: "legacy" });
  }

function mk() {
    return (
      Vs ||
        ((Vs = document.createElement("canvas")),
        (Vs.id = "zoomCv"),
        (Vs.style.cssText = "position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;display:none;z-index:50"),
        (document.getElementById("wrap") || document.body).appendChild(Vs)),
      Vs
    );
  }

function qg() {
    if (zoomLastUt && zoomLastUt !== _C.Ut) {
      const stale = zoomLastUt;
      zoomLastUt = null;
      zoomFinalizeExternalClear(stale);
    }
    if (Vs) Vs.style.display = "none";
    zoomClearHitboxes();
    zoomReleaseCache();
  }

function zoomFitText(ctx, text, x, y, maxW, baseSize, fontFam, color) {
    let sz = baseSize;
    ctx.font = sz + "px " + fontFam;
    const tw = ctx.measureText(text).width;
    if (tw > maxW && tw > 0) {
      sz = Math.max(5, Math.floor((sz * (maxW / tw)) * 10) / 10);
      ctx.font = sz + "px " + fontFam;
    }
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, x, y, maxW);
  }

function zoomDrawButton(ctx, bx, by, bw, bh, label, style) {
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.fillRect(bx + 2, by + 3, bw, bh);
    let fill = "rgba(16,18,24,0.94)";
    let border = "rgb(236,190,90)";
    let txtCol = "#7FE3FF";
    if (style === "gold") {
      fill = "rgba(28,22,10,0.95)";
      border = "rgb(236,190,90)";
      txtCol = "#FFE68C";
    } else if (style === "green") {
      fill = "rgba(18,54,32,0.96)";
      border = "rgb(96,216,126)";
      txtCol = "#E4F8E8";
    } else if (style === "blue") {
      fill = "rgba(18,34,54,0.96)";
      border = "rgb(112,174,218)";
      txtCol = "#C8E2F0";
    } else if (style === "nav") {
      fill = "rgba(14,20,44,0.94)";
      border = "rgba(127,227,255,0.75)";
      txtCol = "#F4F1E6";
    }
    ctx.fillStyle = fill;
    ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = border;
    ctx.fillRect(bx, by, bw, 1);
    ctx.fillRect(bx, by + bh - 1, bw, 1);
    ctx.fillRect(bx, by, 1, bh);
    ctx.fillRect(bx + bw - 1, by, 1, bh);
    zoomFitText(ctx, label, bx + bw / 2, by + bh / 2 + 0.5, bw - 10, 7.5, "'Press Start 2P',monospace", txtCol);
  }

function zoomDrawOwnedBadge(ctx, cardId, u, by) {
    if (typeof _C.v122CardCounts !== "function") return;
    const cc = _C.v122CardCounts(cardId);
    if (!cc || cc.total <= 0) return;
    const lbl = "OWNED: " + cc.total + " (" + (cc.h || 0) + " HOLO)";
    ctx.font = "7px 'Press Start 2P',monospace";
    const tw = Math.ceil(ctx.measureText(lbl).width),
      bw = Math.min(u - 16, tw + 28),
      bh = 22,
      bx = (u - bw) / 2;
    ctx.fillStyle = "rgba(8,12,20,0.92)";
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = cc.total > 1 ? "rgb(245,204,96)" : "rgba(127,227,255,0.8)";
    ctx.lineWidth = 1;
    ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
    ctx.font = "7px 'Press Start 2P',monospace";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    const hcol = cc.total > 1 ? "#FFE68C" : "#7FE3FF",
      pre = "OWNED: " + cc.total + " ",
      hol = "(" + (cc.h || 0) + " HOLO)",
      wp = ctx.measureText(pre).width,
      wh = ctx.measureText(hol).width,
      x0 = u / 2 - (wp + wh) / 2 + 1.3,
      ty = by + bh / 2 + 0.4,
      _n = "" + cc.total,
      _d = 7 * (_n[0] === "1" ? 0.25 : 0.125),
      _x = x0 + _d / 2;
    ctx.fillStyle = hcol;
    ctx.fillText("OWNED: ", _x, ty);
    ctx.fillText(_n, _x + ctx.measureText("OWNED:").width - _d, ty);
    const hg = ctx.createLinearGradient(_x + wp - _d, ty - 3.5, _x + wp - _d + wh, ty + 3.5);
    hg.addColorStop(0, "#FBF6B0");
    hg.addColorStop(0.18, "#F6F45A");
    hg.addColorStop(0.34, "#7BF25A");
    hg.addColorStop(0.5, "#2FDCA0");
    hg.addColorStop(0.66, "#2FC8F5");
    hg.addColorStop(0.84, "#5AA8FF");
    hg.addColorStop(1, "#C9B8FF");
    const num = "" + (cc.h || 0),
      wb = ctx.measureText("(").width,
      wn = ctx.measureText(num).width,
      hx = _x + wp - _d + wb + wn + ctx.measureText(" ").width;
    ctx.save();
    ctx.beginPath();
    ctx.rect(hx, ty - 12, ctx.measureText("HOLO").width + 1, 24);
    ctx.clip();
    ctx.fillStyle = hg;
    ctx.fillText(hol, _x + wp - _d, ty);
    ctx.restore();
    const seg = (txt, sx, sw) => {
      const g2 = ctx.createLinearGradient(sx, ty - 4, sx + sw, ty + 4);
      g2.addColorStop(0, "#F6F45A");
      g2.addColorStop(0.3, "#7BF25A");
      g2.addColorStop(0.55, "#2FDCA0");
      g2.addColorStop(0.78, "#2FC8F5");
      g2.addColorStop(1, "#A98CFF");
      ctx.fillStyle = g2;
      ctx.fillText(txt, sx, ty);
    };
    seg("(", _x + wp - _d, wb);
    seg(num, _x + wp - _d + wb, wn);
    seg(")", _x + wp - _d + wh - ctx.measureText(")").width, ctx.measureText(")").width);
  }

function zoomDrawInfoLine(ctx, infoLine, u, y) {
    if (!infoLine) return;
    const segs = Array.isArray(infoLine) ? infoLine : [{ text: String(infoLine), color: "#E6E9FB" }];
    const fullText = segs.map((s) => s.text).join("");
    if (!fullText) return;
    const maxW = u - 20;
    let sz = 6.2;
    const fam = "'Press Start 2P',monospace";
    ctx.font = sz + "px " + fam;
    const totalW = ctx.measureText(fullText).width;
    if (totalW > maxW && totalW > 0) {
      sz = Math.max(4.5, Math.floor((sz * (maxW / totalW)) * 10) / 10);
      ctx.font = sz + "px " + fam;
    }
    const drawW = ctx.measureText(fullText).width;
    let curX = (u - drawW) / 2;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    for (const s of segs) {
      ctx.fillStyle = s.color || "#E6E9FB";
      ctx.fillText(s.text, curX, y);
      curX += ctx.measureText(s.text).width;
    }
  }

function drawCardZoom() {
    if (zoomLastUt && zoomLastUt !== _C.Ut) {
      const stale = zoomLastUt;
      zoomLastUt = null;
      zoomFinalizeExternalClear(stale);
    }
    const ut = _C.Ut;
    const t = ut && ut.card;
    if (!t) {
      _C.qg();
      return;
    }
    if (!_C.currentScreen || _C.ee || (ut.screen && ut.screen !== _C.currentScreen)) {
      closeCardZoom("screenChange", !0);
      return;
    }
    zoomLastUt = ut;
    const opts = ut.opts || {};
    const l = mk();
    l.style.display = "block";
    const rect = _C.It.getBoundingClientRect();
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    const c = Math.max(1, Math.round(rect.width * dpr));
    const s = Math.max(1, Math.round(rect.height * dpr));
    if (l.width !== c || l.height !== s) {
      l.width = c;
      l.height = s;
      zoomCacheKey = null;
      zoomSettledKey = null;
    }
    const u = _C.S,
      d = _C.X,
      sx = c / u,
      sy = s / d;

    // Consistent reserved bands across every screen: same 256x384 card size on 288x512
    const topBand = 40;
    const hasActions = Array.isArray(opts.actions) && opts.actions.length > 0;
    const hasNav = !!(opts.nav && opts.nav.total > 1);
    const hasInfo = !!opts.infoLine;
    const botBand = hasInfo && (hasNav || hasActions) ? 62 : 52;
    const sideMargin = 16;
    const gap = 8;
    const availW = Math.max(60, u - sideMargin * 2);
    const availH = Math.max(90, d - topBand - botBand - gap * 2);
    const cw = Math.min(availW, (availH * 2) / 3);
    const ch = cw * 1.5;
    const cx = u / 2;
    const cy = topBand + gap + availH / 2;

    // Compute hitboxes every frame (cheap & keeps uiHitboxes fresh after frame reset)
    _C.uiHitboxes.zoomClose = { x: u - 42, y: 2, w: 40, h: 40 };
    _C.uiHitboxes.zoomActions = [];
    _C.uiHitboxes.zoomNav = null;
    _C.uiHitboxes.labPick = null;
    _C.uiHitboxes.wpThis = null;
    _C.uiHitboxes.wpRepick = null;

    const resolvedActions = [];
    if (hasActions) {
      const nAct = Math.min(2, opts.actions.length);
      const bh = 26;
      const by = d - 34;
      if (nAct === 1) {
        const a = opts.actions[0];
        const bw = 176;
        const bx = u / 2 - bw / 2;
        const lbl = typeof a.label === "function" ? a.label() : a.label;
        const st = typeof a.style === "function" ? a.style() : a.style;
        const box = { x: bx, y: by, w: bw, h: bh, id: a.id, label: lbl, style: st, onPress: a.onPress };
        resolvedActions.push(box);
        _C.uiHitboxes.zoomActions.push(box);
        if (a.id === "labPick") _C.uiHitboxes.labPick = box;
      } else {
        const bw = 122,
          bgap = 12,
          x0 = u / 2 - bw - bgap / 2;
        for (let idx = 0; idx < 2; idx++) {
          const a = opts.actions[idx];
          const bx = x0 + idx * (bw + bgap);
          const lbl = typeof a.label === "function" ? a.label() : a.label;
          const st = typeof a.style === "function" ? a.style() : a.style;
          const box = { x: bx, y: by, w: bw, h: bh, id: a.id, label: lbl, style: st, onPress: a.onPress };
          resolvedActions.push(box);
          _C.uiHitboxes.zoomActions.push(box);
          if (a.id === "wpThis") _C.uiHitboxes.wpThis = box;
          if (a.id === "wpRepick") _C.uiHitboxes.wpRepick = box;
        }
      }
    }
    let navBoxes = null;
    if (hasNav) {
      const bh = 24,
        bw = 86,
        by = d - 30;
      navBoxes = {
        prev: { x: 16, y: by, w: bw, h: bh },
        next: { x: u - 16 - bw, y: by, w: bw, h: bh },
      };
      _C.uiHitboxes.zoomNav = navBoxes;
    }

    const img = _C.g1(t.id);
    const imgOk = !!(img && img.complete && img.naturalWidth);
    const wantBorder = !!(t.holo || opts.holoBorder);
    const hbOk = !!(wantBorder && _C.V122HB && _C.V122HB.complete && _C.V122HB.naturalWidth);
    const cc = typeof _C.v122CardCounts === "function" ? _C.v122CardCounts(t.id) : null;
    const ownedSig = cc ? cc.total + ":" + (cc.h || 0) : "0";
    const infoSig = hasInfo
      ? Array.isArray(opts.infoLine)
        ? opts.infoLine.map((q) => q.text + "@" + q.color).join("|")
        : String(opts.infoLine)
      : "";
    const actSig = resolvedActions.map((a) => a.id + ":" + a.label + ":" + a.style).join("|");
    const navSig = hasNav ? opts.nav.index + "/" + opts.nav.total : "";
    const cacheKey = [t.id, t.holo ? 1 : 0, opts.holoBorder ? 1 : 0, imgOk ? 1 : 0, hbOk ? 1 : 0, ownedSig, infoSig, actSig, navSig, c, s].join("#");

    const elapsed = Math.max(0, performance.now() - (ut.animT0 || 0));
    const rawT = Math.min(1, elapsed / 150);
    const eased = 1 - Math.pow(1 - rawT, 3);
    const animating = rawT < 1;

    // Skip full redraw once settled and non-holo (saves phone GPU/battery)
    if (!animating && !t.holo && zoomSettledKey === cacheKey) {
      _C.uiHitboxes.zoomFull = {
        cw: +cw.toFixed(1),
        ch: +ch.toFixed(1),
        rot: !1,
        pw: c,
        ph: s,
        dpr,
        src: imgOk ? img.naturalWidth + "x" + img.naturalHeight : null,
      };
      return;
    }

    // Rebuild static offscreen cache when needed
    if (zoomCacheKey !== cacheKey) {
      if (!zoomStaticCv) zoomStaticCv = document.createElement("canvas");
      if (zoomStaticCv.width !== c || zoomStaticCv.height !== s) {
        zoomStaticCv.width = c;
        zoomStaticCv.height = s;
      }
      const sc = zoomStaticCv.getContext("2d");
      sc.setTransform(1, 0, 0, 1, 0, 0);
      sc.clearRect(0, 0, c, s);
      sc.save();
      sc.scale(sx, sy);

      // Card art + optional holo border
      sc.save();
      sc.imageSmoothingEnabled = !0;
      sc.imageSmoothingQuality = "high";
      if (imgOk) {
        sc.drawImage(img, cx - cw / 2, cy - ch / 2, cw, ch);
        if (hbOk) sc.drawImage(_C.V122HB, cx - cw / 2, cy - ch / 2, cw, ch);
      } else {
        sc.fillStyle = "rgb(8,13,27)";
        sc.fillRect(cx - cw / 2, cy - ch / 2, cw, ch);
      }
      sc.restore();

      // Top-right close X button (28x28 visual inside 40x40 touch target)
      const xbx = u - 36,
        xby = 8,
        xbs = 28;
      sc.fillStyle = "rgba(0,0,0,0.5)";
      sc.fillRect(xbx + 1.5, xby + 2, xbs, xbs);
      sc.fillStyle = "rgba(16,18,24,0.92)";
      sc.fillRect(xbx, xby, xbs, xbs);
      sc.strokeStyle = "rgb(236,190,90)";
      sc.lineWidth = 1;
      sc.strokeRect(xbx + 0.5, xby + 0.5, xbs - 1, xbs - 1);
      sc.fillStyle = "#FFE68C";
      sc.font = "10px 'Press Start 2P',monospace";
      sc.textAlign = "center";
      sc.textBaseline = "middle";
      sc.fillText("X", xbx + xbs / 2 + 0.5, xby + xbs / 2 + 0.5);

      // Optional small info line directly under card (Card Sets rarity / copies / quality)
      if (hasInfo) {
        const infoY = hasNav || hasActions ? d - 44 : d - 24;
        zoomDrawInfoLine(sc, opts.infoLine, u, infoY);
      }

      // Optional footer action buttons (Pack Lab, Trade Up)
      if (resolvedActions.length) {
        for (const a of resolvedActions) zoomDrawButton(sc, a.x, a.y, a.w, a.h, a.label, a.style);
      } else if (hasNav && navBoxes) {
        zoomDrawButton(sc, navBoxes.prev.x, navBoxes.prev.y, navBoxes.prev.w, navBoxes.prev.h, "< PREV", "nav");
        zoomDrawButton(sc, navBoxes.next.x, navBoxes.next.y, navBoxes.next.w, navBoxes.next.h, "NEXT >", "nav");
        const pageLbl = (opts.nav.index + 1) + "/" + opts.nav.total;
        zoomFitText(sc, pageLbl, u / 2, navBoxes.prev.y + navBoxes.prev.h / 2 + 0.5, 76, 7, "'Press Start 2P',monospace", "#C9D0F0");
      } else if (!hasInfo) {
        zoomDrawOwnedBadge(sc, t.id, u, d - 30);
      }

      sc.restore();
      zoomCacheKey = cacheKey;
    }

    const f = l.getContext("2d");
    f.setTransform(1, 0, 0, 1, 0, 0);
    f.clearRect(0, 0, c, s);
    f.fillStyle = "rgba(4,5,9," + (0.78 * eased).toFixed(3) + ")";
    f.fillRect(0, 0, c, s);
    const footTopPx = Math.floor((d - botBand - 4) * sy);
    f.fillStyle = "rgba(4,5,9," + (0.98 * eased).toFixed(3) + ")";
    f.fillRect(0, footTopPx, c, s - footTopPx);

    if (animating) {
      const scAnim = 0.92 + 0.08 * eased;
      f.save();
      f.globalAlpha = eased;
      f.translate(c / 2, s / 2);
      f.scale(scAnim, scAnim);
      f.translate(-c / 2, -s / 2);
      f.drawImage(zoomStaticCv, 0, 0);
      if (t.holo) {
        f.save();
        f.scale(sx, sy);
        f.translate(cx, cy);
        _C.drawCardHoloOverlay(cw, ch, f);
        f.restore();
      }
      f.restore();
      zoomSettledKey = null;
    } else {
      f.drawImage(zoomStaticCv, 0, 0);
      if (t.holo) {
        f.save();
        f.scale(sx, sy);
        f.translate(cx, cy);
        _C.drawCardHoloOverlay(cw, ch, f);
        f.restore();
        zoomSettledKey = null;
      } else {
        zoomSettledKey = cacheKey;
      }
    }

    _C.uiHitboxes.zoomFull = {
      cw: +cw.toFixed(1),
      ch: +ch.toFixed(1),
      rot: !1,
      pw: c,
      ph: s,
      dpr,
      src: imgOk ? img.naturalWidth + "x" + img.naturalHeight : null,
    };
    _C.uiHitboxes.flavor = { x: 0, y: 0, w: _C.S, h: _C.X };
  }

function bk() {
    return drawCardZoom();
  }

// Central capture-phase input blocking & dismissal for shared card zoom
(function () {
    const hit = (b, p) => b && p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;
    addEventListener(
      "pointerdown",
      (ev) => {
        if (!isCardZoomOpen()) return;
        ev.stopImmediatePropagation();
        ev.preventDefault();
        if (zoomPtr) return; // ignore extra fingers
        zoomPtr = { id: ev.pointerId, sx: ev.clientX, sy: ev.clientY, moved: 0 };
      },
      true,
    );
    addEventListener(
      "pointermove",
      (ev) => {
        if (!isCardZoomOpen()) return;
        ev.stopImmediatePropagation();
        ev.preventDefault();
        if (zoomPtr && zoomPtr.id === ev.pointerId) {
          zoomPtr.moved = Math.max(zoomPtr.moved, Math.hypot(ev.clientX - zoomPtr.sx, ev.clientY - zoomPtr.sy));
        }
      },
      true,
    );
    addEventListener(
      "pointerup",
      (ev) => {
        if (!isCardZoomOpen()) {
          zoomPtr = null;
          return;
        }
        ev.stopImmediatePropagation();
        ev.preventDefault();
        if (!zoomPtr || zoomPtr.id !== ev.pointerId) return;
        const moved = Math.max(zoomPtr.moved, Math.hypot(ev.clientX - zoomPtr.sx, ev.clientY - zoomPtr.sy));
        zoomPtr = null;
        if (moved > 14) return; // drag ignored, does not close
        const p = _C.lc(ev);
        const acts = _C.uiHitboxes && _C.uiHitboxes.zoomActions;
        if (Array.isArray(acts)) {
          for (const a of acts) {
            if (hit(a, p)) {
              if (typeof a.onPress === "function") a.onPress();
              return;
            }
          }
        }
        const nav = _C.uiHitboxes && _C.uiHitboxes.zoomNav;
        const opts = _C.Ut && _C.Ut.opts;
        if (nav && opts && opts.nav) {
          if (hit(nav.prev, p) && typeof opts.nav.prev === "function") {
            opts.nav.prev();
            return;
          }
          if (hit(nav.next, p) && typeof opts.nav.next === "function") {
            opts.nav.next();
            return;
          }
        }
        if (hit(_C.uiHitboxes && _C.uiHitboxes.zoomClose, p)) {
          closeCardZoom("x");
          return;
        }
        closeCardZoom("tap");
      },
      true,
    );
    addEventListener(
      "pointercancel",
      (ev) => {
        if (zoomPtr && zoomPtr.id === ev.pointerId) zoomPtr = null;
        if (!isCardZoomOpen()) return;
        ev.stopImmediatePropagation();
        ev.preventDefault();
      },
      true,
    );
    addEventListener(
      "wheel",
      (ev) => {
        if (!isCardZoomOpen()) return;
        ev.stopImmediatePropagation();
        ev.preventDefault();
      },
      { capture: true, passive: false },
    );
    addEventListener(
      "click",
      (ev) => {
        if (!isCardZoomOpen()) return;
        ev.stopImmediatePropagation();
        ev.preventDefault();
      },
      true,
    );
    addEventListener("blur", () => {
      zoomPtr = null;
    });
    addEventListener(
      "keydown",
      (ev) => {
        if (!isCardZoomOpen()) return;
        ev.stopImmediatePropagation();
        ev.preventDefault();
        if (ev.key === "Escape") closeCardZoom("escape");
      },
      true,
    );
  })();

function wk(t) {
    (_C.w2(), _C.j.home_pack && _C.ctx2d.drawImage(_C.j.home_pack, 0, 0, _C.S, _C.X));
    const e = _C.ht >= _C.Gr;
    (_C.Sb(0, 0, _C.S, 24, "rgb(8,8,10)"), _C.Sb(0, 24, _C.S, 1, "rgb(70,54,28)"), _C.drawPixelText("PACK SHOP", _C.S / 2, 6, 2, _C.tt, 1));
    const n = "WORTH",
      l = " " + _C.formatWorth(_C.ht),
      o = _C.wt(n, 1.5) + _C.wt(l, 1.5);
    (_C.an(n, _C.S - 6 - o, 16, 1.5, _C.tt, 1),
      _C.an(l, _C.S - 6 - o + _C.wt(n, 1.5), 16, 1.5, _C.Bn, 1),
      _C.n2(),
      (_C.uiHitboxes.packHud = { worth: _C.ht }));
    const i = _C.hn.filter((y) => y.holo).length,
      c = "COLLECTED " + _C.up() + "/50" + (i ? " - " + i + " HOLO" : "");
    _C.J0("packInfo", Math.round((_C.S - 250) / 2), 30, 250, 16, [[c, "rgb(214,222,226)", [1.5]]], !1);
    const s = _C._e > 0,
      f = 8,
      u = 398;
    if (
      (_C.J0(
        "open",
        f,
        u,
        98,
        28,
        [[s ? "OPEN PACK x" + _C._e : "OPEN PACK", s ? "rgb(255,226,140)" : "rgb(160,168,176)", [1.5], "T"]],
        s && _C.nl("open", f, u, 98, 28),
      ),
      _C.J0("albums", f + 106, u, 98, 28, [["ALBUMS", _C.tt, [1.5], "T"]], _C.nl("albums", f + 106, u, 98, 28)),
      (_C.uiHitboxes.open = { x: f, y: u, w: 98, h: 28, lab: "OPEN PACK" }),
      (_C.uiHitboxes.albums = { x: f + 106, y: u, w: 98, h: 28, lab: "ALBUMS" }),
      _C.hn.length)
    ) {
      const y = _C.hn[_C.hn.length - 1];
      _C.J0(
        "last",
        8,
        366,
        204,
        24,
        [
          [
            "LAST: " + (y.holo ? "HOLO " : "") + _C.Gs[y.r] + " " + y.name,
            y.holo ? "rgb(255,230,140)" : _C.v2[_C.Gs[y.r]],
            [1.5, 1],
          ],
        ],
        !1,
      );
    }
    const d = { x: 66, y: 444, w: 156, h: 54 },
      h = _C.nl("buy", d.x, d.y, d.w, d.h);
    if (
      ((_C.uiHitboxes.buy = { x: d.x, y: d.y, w: d.w, h: d.h, lab: "BUY PACK", can: e }),
      h &&
        ((_C.ctx2d.strokeStyle = "rgb(255,236,160)"),
        (_C.ctx2d.lineWidth = 1.5),
        _C.ctx2d.strokeRect(d.x - 1, d.y - 1, d.w + 2, d.h + 2),
        (_C.ctx2d.globalCompositeOperation = "lighter"),
        (_C.ctx2d.fillStyle = "rgba(255,230,160,0.16)"),
        _C.ctx2d.fillRect(d.x, d.y, d.w, d.h),
        (_C.ctx2d.globalCompositeOperation = "source-over")),
      e || ((_C.ctx2d.fillStyle = "rgba(0,0,0,0.38)"), _C.ctx2d.fillRect(d.x + 1, d.y + 1, d.w - 2, d.h - 2)),
      _C.ctx2d.save(),
      _C.ctx2d.translate(248, 473),
      _C.ctx2d.rotate(0.16),
      (_C.ctx2d.fillStyle = "rgba(0,0,0,0.5)"),
      _C.ctx2d.fillRect(-23, -14, 48, 30),
      (_C.ctx2d.fillStyle = "rgb(226,206,164)"),
      _C.ctx2d.fillRect(-24, -15, 48, 30),
      (_C.ctx2d.fillStyle = "rgb(92,62,34)"),
      _C.ctx2d.fillRect(-24, -15, 48, 1),
      _C.ctx2d.fillRect(-24, 14, 48, 1),
      _C.ctx2d.fillRect(-24, -15, 1, 30),
      _C.ctx2d.fillRect(23, -15, 1, 30),
      (_C.ctx2d.fillStyle = "rgb(120,86,52)"),
      _C.ctx2d.fillRect(-21, -1, 0, 0),
      _C.ctx2d.restore(),
      _C.ctx2d.save(),
      _C.ctx2d.translate(248, 473),
      _C.ctx2d.rotate(0.16),
      _C.drawPixelText(_C.formatWorth(_C.Gr), 0, -6, 2, e ? _C.Bn : "rgb(180,80,70)", 1),
      _C.ctx2d.restore(),
      (_C.uiHitboxes.priceTag = { x: 224, y: 458, w: 48, h: 30, txt: _C.formatWorth(_C.Gr) }),
      _C.ga && performance.now() - _C.ga.f < 2e3)
    ) {
      const y = _C.ga.txt.indexOf("NEED") >= 0;
      _C.J0("packMsg", 58, 426, 172, 16, [[_C.ga.txt, y ? "rgb(255,150,130)" : "rgb(150,232,150)", [1.5]]], !1);
    }
  }

function vk(t) {
    ((_C.ctx2d.fillStyle = "rgb(5,6,9)"), _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8));
    const e = _C.es;
    (_C.j.home_pc && _C.ctx2d.drawImage(_C.j.home_pc, e.x, e.y, e.w, e.h),
      (_C.uiHitboxes.monitor = { x: e.x, y: e.y, w: e.w, h: e.h }),
      (_C.uiHitboxes.pcGlass = { ..._C.Ai }));
    const n = (o, i, c, s, f) => {
        _C.nl(o, i, c, s, f) &&
          ((_C.ctx2d.strokeStyle = "rgba(127,227,255,0.85)"),
          (_C.ctx2d.lineWidth = 1.5),
          _C.ctx2d.strokeRect(i - 1, c - 1, s + 2, f + 2),
          (_C.ctx2d.globalCompositeOperation = "lighter"),
          (_C.ctx2d.fillStyle = "rgba(127,227,255,0.10)"),
          _C.ctx2d.fillRect(i, c, s, f),
          (_C.ctx2d.globalCompositeOperation = "source-over"));
      },
      l = [
        ["pcPay", 53, 186, 56, 62, "PAYCHECK"],
        ["pcBills", 121, 186, 54, 62, "BILLS"],
        ["pcStores", 183, 186, 54, 62, "STORES"],
        ["pcTrader", 53, 258, 56, 62, "TRADER"],
        ["pcData", 121, 258, 54, 62, "DATA"],
        ["pcOther", 183, 258, 54, 62, "OTHER"],
      ];
    for (const [o, i, c, s, f, u] of l) ((_C.uiHitboxes[o] = { x: i, y: c, w: s, h: f, lab: u }), n(o, i, c, s, f));
    {
      const o = { x: 244, y: 151, w: 24, h: 24, lab: "CLOSE" };
      ((_C.uiHitboxes.pcClose = o),
        _C.nl("pcClose", o.x, o.y, o.w, o.h) &&
          ((_C.ctx2d.strokeStyle = "rgba(127,227,255,0.9)"),
          (_C.ctx2d.lineWidth = 1.5),
          _C.ctx2d.strokeRect(o.x + 1, o.y + 1, o.w - 2, o.h - 2)));
    }
    {
      const o = { x: 8, y: 6, w: 48, h: 28, lab: "BACK" };
      _C.uiHitboxes.back = o;
      const i = _C.nl("back", o.x, o.y, o.w, o.h);
      ((_C.ctx2d.fillStyle = "rgba(6,10,22,0.82)"),
        _C.ctx2d.fillRect(10, 8, 44, 24),
        (_C.ctx2d.strokeStyle = i ? "rgba(127,227,255,0.95)" : "rgba(127,227,255,0.55)"),
        (_C.ctx2d.lineWidth = 1),
        _C.ctx2d.strokeRect(10.5, 8.5, 43, 23),
        i &&
          ((_C.ctx2d.globalCompositeOperation = "lighter"),
          (_C.ctx2d.fillStyle = "rgba(127,227,255,0.14)"),
          _C.ctx2d.fillRect(10, 8, 44, 24),
          (_C.ctx2d.globalCompositeOperation = "source-over")),
        _C.drawPixelText("BACK", 32, 16, 1.5, _C.tt, 1, "T"));
    }
  }

function Zg(t) {
    return (
      (_C.K = { kind: "coming", title: t || "APP", f: _C.simFrame, t0: performance.now() }),
      _C.ensureAudioContext(),
      (_C.dt += 1),
      _C.playSfxCue("thunk", 0.45),
      (_C.R.menu = _C.R.menu || []).push("pc>soon:" + t),
      typeof _C.renderMenuFrame == "function" && _C.renderMenuFrame(),
      _C.K
    );
  }

function handlePcDesktopTap(t, e) {
    const n = (o) => {
        _C.Zr = { key: o, t: performance.now() };
      },
      l = (o, i, c, s) => {
        (n(o),
          (_C.dt += 1),
          _C.playSampledSfx("mouse", 0.9),
          (_C.R.v121snd = _C.R.v121snd || []).push("mouse:pc-icon"),
          (_C.Le = "pc"),
          _C.startScreenTransition("iris", i, { dir: "in", bell: !!s, focus: _C.uiHitboxes[o] || _C.xr("pc") }),
          (_C.R.menu = _C.R.menu || []).push("pc>" + c));
      };
    if (e(_C.uiHitboxes.pcClose, 16)) {
      (n("pcClose"), (_C.Le = null), _C.transitionToScreen("main"), _C.Xn(), (_C.R.menu = _C.R.menu || []).push("pc>main"));
      return;
    }
    if (e(_C.uiHitboxes.back, 0)) {
      (n("pcClose"),
        (_C.Le = null),
        _C.transitionToScreen("main"),
        (_C.en = "btn"),
        _C.playSfxCue("tink", 0.5),
        (_C.en = null),
        (_C.R.menu = _C.R.menu || []).push("pc>main"));
      return;
    }
    if (e(_C.uiHitboxes.pcPay, 0)) {
      l("pcPay", "paycheck", "paycheck");
      return;
    }
    if (e(_C.uiHitboxes.pcBills, 0)) {
      l("pcBills", "pcbills", "bills");
      return;
    }
    if (e(_C.uiHitboxes.pcStores, 0)) {
      l("pcStores", "pcstores", "stores");
      return;
    }
    if (e(_C.uiHitboxes.pcTrader, 0)) {
      l("pcTrader", "pctrader", "trader");
      return;
    }
    if (e(_C.uiHitboxes.pcData, 0)) {
      l("pcData", "pcdata", "data");
      return;
    }
    if (e(_C.uiHitboxes.pcOther, 0)) {
      l("pcOther", "pcother", "other");
      return;
    }
    if (_C.uiHitboxes.pcGlass && e(_C.uiHitboxes.pcGlass, 0)) {
      _C.Xn();
      return;
    }
  }

function M1(t) {
    ((_C.ctx2d.fillStyle = "rgb(8,10,18)"), _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8));
    for (let e = 24; e < _C.X; e += 4) ((_C.ctx2d.fillStyle = "rgba(255,255,255,0.015)"), _C.ctx2d.fillRect(0, e, _C.S, 1));
    (_C.drawPixelText(t, _C.S / 2, 28, 3, _C.tt, 1),
      (_C.uiHitboxes.back = _C.uiHitboxes.playBack = { x: 8, y: 6, w: 48, h: 28, lab: "BACK" }),
      (_C.uiHitboxes.pcClose = { x: _C.S - 36, y: 6, w: 28, h: 28, lab: "X" }),
      _C.Js("pcClose", _C.S - 24, 8, 22, !0));
  }

function drawPcBillsScreen() {
    (_C.t0(), _C.refreshRentStatus(), M1("BILLS"));
    const t = _C.we(_C.xo()),
      e = [],
      n = [];
    for (let s = -21; s <= 21; s++) n.push(_C.we(_C.dr(_C.xo(), s)));
    (n.forEach((s) => {
      (_C.getBillsForDate(s).items || []).forEach((u) => e.push(u));
    }),
      e.sort((s, f) => (s.iso < f.iso ? -1 : s.iso > f.iso ? 1 : 0)));
    const l = new Set(),
      o = [];
    e.forEach((s) => {
      const f = s.kind + "@" + s.iso;
      l.has(f) || (l.add(f), (!s.paid || s.price > 0 || s.overdue || s.due || s.early) && o.push(s));
    });
    const i = o.filter((s) => s.overdue || s.due || s.early || (s.paid && s.iso === t)).slice(0, 6);
    if (((_C.uiHitboxes.billRows = []), (_C.uiHitboxes.billShown = []), !i.length)) {
      _C.drawPixelText("NO BILLS DUE", _C.S / 2, 120, 1.7, _C.tt, 1);
      return;
    }
    let c = 70;
    i.forEach((s, f) => {
      const u = s.free && s.kind === "elec" ? "ELECTRIC FREE" : s.label || (s.kind === "rent" ? "RENT" : "ELECTRIC");
      if (
        ((_C.ctx2d.fillStyle = "rgba(255,255,255,0.05)"),
        _C.ctx2d.fillRect(14, c - 12, 260, 40),
        _C.drawPixelText(u, 90, c - 2, 1.3, s.overdue ? _C._1 : _C.tt, 1),
        _C.drawPixelText((s.iso || "").slice(5), 90, c + 12, 1.2, _C.tt, 1),
        _C.uiHitboxes.billShown.push({ lab: u, right: s.paid ? "PAID" : s.price + " W", paid: !!s.paid }),
        s.paid ? _C.drawPixelText("PAID", 232, c + 4, 1.5, _C.i0, 1) : _C.drawPixelText(s.price + " " + _C.De, 232, c + 4, 1.5, _C.Bn, 1),
        !s.paid && s.price > 0)
      ) {
        const d = { x: 200, y: c + 8, w: 68, h: 18, lab: "PAY", kind: s.kind, iso: s.iso, act: "paybill" };
        _C.uiHitboxes.billRows.push(d);
      }
      c += 46;
    });
  }

function drawPcStoresMenu() {
    M1("STORES");
    const t = [
      ["furn", "FURNITURE SHOP", !1],
      ["packs", "PACK SHOP", !1],
      ["pet", "PET SHOP", !1],
      ["homes", "NESTQUEST HOMES", !1],
      ["row", "GAMBLERS ROW", !1],
    ];
    ((_C.uiHitboxes.storeRows = []),
      t.forEach((e, n) => {
        const l = 80 + n * 52,
          o = 24,
          i = 240,
          c = 42;
        ((_C.ctx2d.fillStyle = "rgba(255,255,255,0.05)"),
          _C.ctx2d.fillRect(o, l, i, c),
          (_C.ctx2d.strokeStyle = _C.tt),
          _C.ctx2d.strokeRect(o + 0.5, l + 0.5, i - 1, c - 1),
          _C.drawPixelText(e[1], _C.S / 2, l + 10, 1.5, _C.tt, 1, "T", i - 12),
          _C.drawPixelText(e[2] ? "COMING SOON" : "VISIT SHOP", _C.S / 2, l + 26, 1.2, e[2] ? "rgba(127,227,255,0.7)" : _C.tt, 1),
          _C.uiHitboxes.storeRows.push({ x: o, y: l, w: i, h: c, id: e[0], soon: e[2], lab: e[1] }));
      }));
  }

const v122ColKey = _C.Oe + "v122.colCounts";

function v122AllCounts() {
    const m = new Map();
    for (const e of _C.hn) {
      if (!e || e.id == null) continue;
      let c = m.get(e.id);
      c || ((c = { n: 0, h: 0, total: 0 }), m.set(e.id, c));
      e.holo ? c.h++ : c.n++;
      c.total++;
    }
    return m;
  }

function v122CardCounts(id) {
    let n = 0,
      h = 0;
    for (const e of _C.hn) if (e && e.id === id) e.holo ? h++ : n++;
    return { n, h, total: n + h };
  }

function v122TotalDupes() {
    let d = 0;
    for (const c of _C.v122AllCounts().values()) if (c.total > 1) d += c.total - 1;
    return d;
  }

function v122SaveCol() {
    try {
      const rows = [];
      for (const [id, c] of _C.v122AllCounts().entries()) if (c.n > 0 || c.h > 0) rows.push([id, c.n, c.h]);
      localStorage.setItem(v122ColKey, JSON.stringify(rows));
    } catch {}
  }

(function v122LoadCol() {
    try {
      const raw = localStorage.getItem(v122ColKey);
      if (!raw) return;
      const rows = JSON.parse(raw);
      if (!Array.isArray(rows)) return;
      const rebuilt = [];
      for (const r of rows) {
        if (!Array.isArray(r) || r.length < 3) continue;
        const card = _C.Kr(r[0]);
        if (!card) continue;
        const nc = Math.max(0, Math.min(500, r[1] | 0)),
          hc = Math.max(0, Math.min(500, r[2] | 0));
        for (let i = 0; i < nc; i++)
          rebuilt.push({ id: card.id, name: card.name, r: card.r, album: card.album, holo: !1 });
        for (let i = 0; i < hc; i++)
          rebuilt.push({ id: card.id, name: card.name, r: card.r, album: card.album, holo: !0 });
      }
      _C.hn = rebuilt;
    } catch {}
  })();

function v122AddCard(id, holo) {
    const c = _C.Kr(id);
    if (!c) return !1;
    _C.hn.push({ id: c.id, name: c.name, r: c.r, album: c.album, holo: !!holo });
    _C.scheduleEconomySave();
    return !0;
  }

function v122RemoveCard(id, holo) {
    const want = !!holo;
    const idx = _C.hn.findIndex((e) => e && e.id === id && !!e.holo === want);
    if (idx < 0) return !1;
    _C.hn.splice(idx, 1);
    _C.scheduleEconomySave();
    return !0;
  }

_C.V122_RN = ["COMMON", "RARE", "EPIC", "LEGENDARY"];
  _C.V122_RC = ["rgb(180,192,204)", "rgb(96,192,255)", "rgb(206,126,255)", "rgb(255,214,94)"];

_C.v122Tr = {
    slots: [],
    filter: -1,
    page: 0,
    wildOpen: !1,
    wildFilter: "all",
    wildPage: 0,
    wildPick: null,
    anim: null,
    msg: null,
  };

function v122TrMsg(txt, col) {
    _C.v122Tr.msg = { txt, col: col || "rgb(255,150,130)", t: performance.now() };
  }

function v122TrOwnedList() {
    const m = _C.v122AllCounts(),
      list = [];
    const usedN = new Map(),
      usedH = new Map();
    for (const s of _C.v122Tr.slots) {
      const mp = s.holo ? usedH : usedN;
      mp.set(s.id, (mp.get(s.id) || 0) + 1);
    }
    for (const c of _C.Ka) {
      const ct = m.get(c.id);
      if (!ct) continue;
      if (_C.v122Tr.filter >= 0 && c.r !== _C.v122Tr.filter) continue;
      if (ct.n > 0) list.push({ id: c.id, name: c.name, r: c.r, holo: !1, owned: ct.n, used: usedN.get(c.id) || 0 });
      if (ct.h > 0) list.push({ id: c.id, name: c.name, r: c.r, holo: !0, owned: ct.h, used: usedH.get(c.id) || 0 });
    }
    return list;
  }

function v122TrWildList() {
    const m = _C.v122AllCounts(),
      f = _C.v122Tr.wildFilter,
      list = [];
    for (const c of _C.Ka) {
      const ct = m.get(c.id) || { n: 0, h: 0, total: 0 };
      if (f === "missing" && ct.h > 0) continue;
      if (f === "0" && c.r !== 0) continue;
      if (f === "1" && c.r !== 1) continue;
      if (f === "2" && c.r !== 2) continue;
      if (f === "3" && c.r !== 3) continue;
      list.push({ id: c.id, name: c.name, r: c.r, n: ct.n, h: ct.h, total: ct.total });
    }
    return list;
  }

const V124I3_SRC = "./assets/snd_017_V124I3_SRC.mp3";

const V124I3 = { buf: null, loading: false, src: null, gain: null, an: null, log: [] };

function v124I3Load() {
    if (V124I3.buf || V124I3.loading || !_C.ut) return;
    V124I3.loading = true;
    try {
      const onOk = (b) => {
          V124I3.buf = b;
          V124I3.loading = false;
          if (V124I3.an && V124I3.an === _C.v122Tr.anim && !V124I3.src) v124I3Play(V124I3.an);
        },
        onErr = () => {
          V124I3.loading = false;
        };
      if (V124I3_SRC.startsWith("data:")) {
        const e = atob(V124I3_SRC.split(",")[1]),
          n = new Uint8Array(e.length);
        for (let c = 0; c < e.length; c++) n[c] = e.charCodeAt(c);
        _C.ut.decodeAudioData(n.buffer, onOk, onErr);
      } else {
        fetch(V124I3_SRC)
          .then((r) => r.arrayBuffer())
          .then((buf) => _C.ut.decodeAudioData(buf, onOk, onErr))
          .catch(onErr);
      }
    } catch (_) {
      V124I3.loading = false;
    }
  }

function v124I3Stop(why) {
    const n = V124I3.src,
      g = V124I3.gain;
    V124I3.src = null;
    V124I3.gain = null;
    if (!n) return;
    try {
      const t = _C.ut.currentTime;
      g.gain.cancelScheduledValues(t);
      g.gain.setValueAtTime(g.gain.value, t);
      g.gain.linearRampToValueAtTime(0, t + 0.04);
      n.stop(t + 0.05);
    } catch (_) {
      try {
        n.stop();
      } catch (__) {}
    }
    V124I3.log.push({ ev: "stop", why: why, t: +performance.now().toFixed(1) });
  }

function v124I3Play(an) {
    if (!_C.ut || !V124I3.buf) return;
    v124I3Stop("restart");
    try {
      _C.ut.state === "suspended" && _C.ut.resume().catch(() => {});
      const n = _C.ut.createBufferSource();
      n.buffer = V124I3.buf;
      const g = _C.ut.createGain();
      g.gain.value = 1;
      n.connect(g);
      g.connect(_C.$l);
      n.start();
      V124I3.src = n;
      V124I3.gain = g;
      n.onended = () => {
        if (V124I3.src === n) {
          V124I3.src = null;
          V124I3.gain = null;
        }
      };
      V124I3.log.push({ ev: "play", t: +performance.now().toFixed(1), dur: +V124I3.buf.duration.toFixed(4) });
    } catch (_) {}
  }

function v124I3Start(an) {
    V124I3.an = an;
    v124I3Load();
    if (V124I3.buf && _C.Ot.sound) v124I3Play(an);
  }

(function _v124I3Loop() {
    try {
      if (typeof _C.v122Tr !== "undefined") {
        if (_C.currentScreen === "pctrader") v124I3Load();
        const an = V124I3.an;
        if (an) {
          if (_C.v122Tr.anim !== an || _C.currentScreen !== "pctrader") {
            v124I3Stop("left");
            V124I3.an = null;
          } else if (an.sndRev && V124I3.src) v124I3Stop("rarity");
        }
      }
    } catch (_) {}
    setTimeout(_v124I3Loop, typeof _C.currentScreen !== "undefined" && _C.currentScreen === "pctrader" && V124I3.an ? 25 : 250);
  })();

const V124CHOIR_SRC = "./assets/snd_018_V124CHOIR_SRC.mp3";

_C.V124CHOIR = { buf: null, loading: false, src: null, gain: null, pending: null, log: [] };

function v124ChoirLoad() {
    if (_C.V124CHOIR.buf || _C.V124CHOIR.loading || !_C.ut) return;
    _C.V124CHOIR.loading = true;
    try {
      const _decC = (buf) =>
        _C.ut.decodeAudioData(
          buf,
          (b) => {
            _C.V124CHOIR.buf = b;
            _C.V124CHOIR.loading = false;
            const pn = _C.V124CHOIR.pending;
            _C.V124CHOIR.pending = null;
            if (pn && pn === _C.v122Tr.anim && pn.wildSeq === "intro" && _C.Ot.sound) _C.v124ChoirPlay(pn);
          },
          () => {
            _C.V124CHOIR.loading = false;
          },
        );
      if (V124CHOIR_SRC.startsWith("data:")) {
        const e = atob(V124CHOIR_SRC.split(",")[1]),
          n = new Uint8Array(e.length);
        for (let c = 0; c < e.length; c++) n[c] = e.charCodeAt(c);
        _decC(n.buffer);
      } else {
        fetch(V124CHOIR_SRC)
          .then((r) => r.arrayBuffer())
          .then(_decC)
          .catch(() => {
            _C.V124CHOIR.loading = false;
          });
      }
    } catch (_) {
      _C.V124CHOIR.loading = false;
    }
  }
})();
