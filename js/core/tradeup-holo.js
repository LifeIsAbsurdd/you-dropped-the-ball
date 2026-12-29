// Card holo canvas renderer (k1), trade-up system, wildcard picker & FX
(function () {
  "use strict";
  const _C = (window._YDTB_CORE = window._YDTB_CORE || {});

  _C.k1 = k1;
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
  _C.S1 = S1;
  _C.qg = qg;
  _C.bk = bk;
  _C.wk = wk;
  _C.vk = vk;
  _C.Zg = Zg;
  _C.kk = kk;
  _C.Sk = Sk;
  _C.Mk = Mk;
  _C.v122AllCounts = v122AllCounts;
  _C.v122CardCounts = v122CardCounts;
  _C.v122TotalDupes = v122TotalDupes;
  _C.v122SaveCol = v122SaveCol;
  _C.v122AddCard = v122AddCard;
  _C.v124WPInspectOn = v124WPInspectOn;
  _C.Ak = Ak;
  _C.v122TrTap = v122TrTap;
  _C.v123TUTestStart = v123TUTestStart;
  _C.v123TUTestEnd = v123TUTestEnd;
  _C.Tk = Tk;
  _C.Rk = Rk;
  _C.Ks = Ks;
  _C.yp = yp;
  _C.R2 = R2;

function k1(t, e, n) {
    const l = n || _C.It.getContext("2d"),
      i = _C.L === "ciView" || _C.v124WPInspectOn() ? _C.ciHoloPhase() : performance.now() / 1e3;
    const ax = -t / 2 + (38 / 512) * t,
      ay = -e / 2 + (116 / 768) * e,
      aw = (436 / 512) * t,
      ah = (539 / 768) * e;
    const mode =
      _C.L === "ciView" || _C.v124WPInspectOn()
        ? 5
        : _C.L === "hvView"
          ? _C.hvMode
          : _C.L === "devPO" || (_C.Vl && _C.Vl.devTest)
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
          const cache = _C.k1.pal || (_C.k1.pal = {});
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
            if (Object.keys(cache).length > 40) _C.k1.pal = {};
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
    const i = _C.a.imageSmoothingEnabled,
      c = _C.a.imageSmoothingQuality;
    ((_C.a.imageSmoothingEnabled = !0),
      (_C.a.imageSmoothingQuality = "high"),
      _C.a.drawImage(t, 0, 0, t.width, t.height, e, n, l, o),
      (_C.a.imageSmoothingEnabled = i),
      (_C.a.imageSmoothingQuality = c));
  }

function xk(t, e, n) {
    const l = _C.j.cardBack;
    if (l && l.width) {
      _C.M2(l, -t / 2, -e / 2, t, e);
      return;
    }
    ((_C.a.fillStyle = "rgb(40,16,22)"),
      _C.a.fillRect(-t / 2, -e / 2, t, e),
      (_C.a.fillStyle = n || "rgb(160,50,58)"),
      _C.a.fillRect(-t / 2, -e / 2, t, 3),
      _C.a.fillRect(-t / 2, e / 2 - 3, t, 3),
      _C.a.fillRect(-t / 2, -e / 2, 3, e),
      _C.a.fillRect(t / 2 - 3, -e / 2, 3, e),
      (_C.a.fillStyle = "rgb(246,214,120)"),
      _C.a.fillRect(-8, -8, 16, 16),
      (_C.a.fillStyle = "rgb(80,24,28)"),
      _C.a.fillRect(-t / 2 + 6, e / 2 - 12, t - 12, 5));
  }

function A2(t, e, n, l, o, i) {
    const c = _C.S2(o, !1);
    if (c) {
      _C.M2(c, t, e, n, l);
      if (i && _C.V122HB.complete && _C.V122HB.naturalWidth) _C.M2(_C.V122HB, t, e, n, l);
      return;
    }
    ((_C.a.fillStyle = "rgb(8,13,27)"), _C.a.fillRect(t, e, n, l));
  }

function T2(t, e, n, l, o, i, c) {
    const s = _C.Gs[o.r],
      f = o.holo ? "rgb(255,230,140)" : _C.v2[s];
    if ((_C.a.save(), _C.a.translate(t, e), _C.a.scale(Math.max(0.06, Math.abs(i)), 1), c && i > 0)) {
      _C.a.fillStyle = o.r === 3 ? "rgba(255,200,70,0.28)" : o.holo ? "rgba(255,230,140,0.22)" : "rgba(186,110,255,0.18)";
      for (let u = 8; u >= 2; u -= 2) _C.a.fillRect(-n / 2 - u, -l / 2 - u, n + 2 * u, l + 2 * u);
    }
    ((_C.a.fillStyle = "rgba(0,0,0,0.65)"),
      _C.a.fillRect(-n / 2 + 2, -l / 2 + 3, n, l),
      i < 0 ? _C.xk(n, l, f) : (_C.A2(-n / 2, -l / 2, n, l, o.id, o.holo), o.holo && _C.k1(n, l)),
      _C.a.restore());
  }

_C.Y0 = { w: 80, h: 146 };

function $g(t, e, n, l, o) {
    _C.a.save();
    const i = 1 + 0.35 * (l || 0);
    _C.a.translate(t + (n ? Math.round(Math.sin(n) * 3.5 * i) : 0), e + (n ? Math.round(Math.cos(n * 1.3) * 2.5 * i) : 0));
    const c = _C.Y0.w,
      s = _C.Y0.h,
      f = -c / 2,
      u = -s / 2;
    if (o) {
      _C.a.fillStyle = `rgba(255,220,120,${0.1 + 0.16 * o})`;
      for (let d = 16; d >= 4; d -= 3) _C.a.fillRect(f - d, u - d, c + 2 * d, s + 2 * d);
    }
    if (((_C.a.fillStyle = "rgba(0,0,0,0.55)"), _C.a.fillRect(f + 5, u + 7, c, s), _C.j.packArt && _C.j.packArt.width))
      _C.M2(_C.j.packArt, f, u, c, s);
    else {
      ((_C.a.fillStyle = "rgb(118,32,40)"),
        _C.a.fillRect(f, u, c, s),
        (_C.a.fillStyle = "rgb(154,46,54)"),
        _C.a.fillRect(f, u, c, 22),
        (_C.a.fillStyle = "rgb(246,214,120)"),
        _C.a.fillRect(f, u, c, 4),
        _C.a.fillRect(f, u + s - 4, c, 4),
        _C.a.fillRect(f, u, 4, s),
        _C.a.fillRect(f + c - 4, u, 4, s),
        _C.a.fillRect(f + 8, u + 20, c - 16, 2));
      const d = -10,
        h = u + 32;
      ((_C.a.fillStyle = "rgb(80,28,32)"),
        _C.a.fillRect(d + 6, h + 18, 12, 10),
        (_C.a.fillStyle = "rgb(232,196,150)"),
        _C.a.fillRect(d, h, 22, 18),
        _C.a.fillRect(d + 2, h - 10, 5, 12),
        _C.a.fillRect(d + 9, h - 12, 5, 14),
        _C.a.fillRect(d + 16, h - 10, 5, 12),
        _C.a.fillRect(d - 7, h + 3, 9, 6),
        _C.a.fillRect(d + 7, h + 16, 10, 8),
        (_C.a.fillStyle = "rgb(236,236,228)"),
        _C.a.fillRect(d + 5, h + 34, 14, 14),
        (_C.a.fillStyle = "rgb(70,72,80)"),
        _C.a.fillRect(d + 7, h + 36, 10, 10),
        (_C.a.fillStyle = "rgb(255,255,248)"),
        _C.a.fillRect(d + 8, h + 37, 3, 3));
      const y = [
        [-32, u + s - 38],
        [-8, u + s - 44],
        [16, u + s - 38],
      ];
      for (const [x, g] of y)
        ((_C.a.fillStyle = "rgb(210,154,64)"),
          _C.a.fillRect(x, g, 20, 4),
          (_C.a.fillStyle = "rgb(168,108,42)"),
          _C.a.fillRect(x + 2, g + 4, 16, 18),
          (_C.a.fillStyle = "rgb(120,72,28)"),
          _C.a.fillRect(x + 4, g + 16, 12, 7));
    }
    if (l > 0) {
      _C.a.fillStyle = "rgb(255,236,180)";
      for (let d = 0; d < l; d++) {
        const h = f + 16 + d * 20,
          y = u + 26 + d * 12;
        (_C.a.fillRect(h, y, 2, 34 + d * 6), _C.a.fillRect(h, y + 18, 16, 2));
      }
    }
    _C.a.restore();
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
      ((t.phase = "burst"), (t.burstAt = _C.Ua()), (_C.dt += 3), _C.U("shatter", 0.9), _C.U("boom"), _C.U("crack", 0.8));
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
    ((_C.dt += 3), _C.U("win", 1), _C.U("boom"), _C.U("coin"));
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
        t === 1 && n.r === 3 ? gk(e, _C.Jg()[1]) : t === 1 || n.holo ? _C.U("win", 0.9) : _C.v122CardClink(0.7),
        e.cards.every((l) => l.face) && (e.phase = "done"),
        !0);
  }

function S1(t) {
    if (!t || t.id == null) return;
    const e = _C.Kr(t.id) || {};
    ((_C.Ut = { card: { ...e, ...t, face: 1, flavor: t.flavor || e.flavor || "" }, t0: _C.Ua() }), _C.U("tink", 0.5));
  }

let Vs = null;

function mk() {
    return (
      Vs ||
        ((Vs = document.createElement("canvas")),
        (Vs.id = "zoomCv"),
        (Vs.style.cssText = "position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;display:none"),
        (document.getElementById("wrap") || document.body).appendChild(Vs)),
      Vs
    );
  }

function qg() {
    (Vs && (Vs.style.display = "none"), (_C.w.zoomFull = null));
  }

function bk() {
    const t = _C.Ut && _C.Ut.card;
    if (!t) {
      _C.qg();
      return;
    }
    const e = !1,
      n = _C.L === "packLab" && typeof _C.v1 == "function",
      l = mk();
    l.style.display = "block";
    const o = _C.It.getBoundingClientRect(),
      i = Math.min(4, window.devicePixelRatio || 1),
      c = Math.max(1, Math.round(o.width * i)),
      s = Math.max(1, Math.round(o.height * i));
    (l.width !== c || l.height !== s) && ((l.width = c), (l.height = s));
    const f = l.getContext("2d");
    (f.setTransform(1, 0, 0, 1, 0, 0), (f.fillStyle = "rgb(4,5,9)"), f.fillRect(0, 0, c, s));
    const u = e ? _C.X : _C.S,
      d = e ? _C.S : _C.X,
      h = e ? c / _C.X : c / _C.S;
    (f.save(),
      e
        ? (f.translate(c / 2, s / 2), f.rotate(Math.PI / 2), f.scale(h, h), f.translate(-u / 2, -d / 2))
        : f.scale(h, h));
    const y = n ? 44 : 0;
    let x = u,
      g = x * 1.5;
    g > d - y && ((g = d - y), (x = g / 1.5));
    const b = u / 2,
      m = (d - y) / 2,
      k = _C.g1(t.id);
    if (
      (f.save(),
      (f.imageSmoothingEnabled = !0),
      (f.imageSmoothingQuality = "high"),
      k && k.complete && k.naturalWidth
        ? (f.drawImage(k, b - x / 2, m - g / 2, x, g),
          t.holo && _C.V122HB.complete && _C.V122HB.naturalWidth && f.drawImage(_C.V122HB, b - x / 2, m - g / 2, x, g))
        : ((f.fillStyle = "rgb(8,13,27)"), f.fillRect(b - x / 2, m - g / 2, x, g)),
      f.restore(),
      t.holo && (f.save(), f.translate(b, m), _C.k1(x, g, f), f.restore()),
      n)
    ) {
      const v = _C.v1(t) >= 0,
        A = 160,
        T = 28,
        C = u / 2 - A / 2,
        H = d - 36;
      ((f.fillStyle = "rgba(0,0,0,0.55)"),
        f.fillRect(C + 2, H + 3, A, T),
        (f.fillStyle = v ? "rgba(28,22,10,0.95)" : "rgba(16,18,24,0.92)"),
        f.fillRect(C, H, A, T),
        (f.fillStyle = "rgb(236,190,90)"),
        f.fillRect(C, H, A, 1),
        f.fillRect(C, H + T - 1, A, 1),
        f.fillRect(C, H, 1, T),
        f.fillRect(C + A - 1, H, 1, T),
        (f.fillStyle = "#7FE3FF"),
        (f.font = "8px 'Press Start 2P',monospace"),
        (f.textAlign = "center"),
        (f.textBaseline = "middle"),
        f.fillText(v ? "REMOVE FROM PACK" : "ADD TO PACK", u / 2, H + T / 2),
        (_C.w.labPick = { x: C, y: H, w: A, h: T }));
    }
    if (!n && typeof _C.v122CardCounts === "function") {
      const cc = _C.v122CardCounts(t.id);
      if (cc.total > 0) {
        const lbl = "OWNED: " + cc.total + " (" + (cc.h || 0) + " HOLO)";
        f.font = "7px 'Press Start 2P',monospace";
        const tw = Math.ceil(f.measureText(lbl).width),
          bw = Math.min(u - 16, tw + 28),
          bh = 22,
          bx = (u - bw) / 2,
          by = d - 26;
        ((f.fillStyle = "rgba(8,12,20,0.92)"),
          f.fillRect(bx, by, bw, bh),
          (f.strokeStyle = cc.total > 1 ? "rgb(245,204,96)" : "rgba(127,227,255,0.8)"),
          (f.lineWidth = 1),
          f.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1),
          (f.font = "7px 'Press Start 2P',monospace"),
          (f.textAlign = "left"),
          (f.textBaseline = "middle"));
        {
          const hcol = cc.total > 1 ? "#FFE68C" : "#7FE3FF",
            pre = "OWNED: " + cc.total + " ",
            hol = "(" + (cc.h || 0) + " HOLO)",
            wp = f.measureText(pre).width,
            wh = f.measureText(hol).width,
            x0 = u / 2 - (wp + wh) / 2 + 1.3,
            ty = by + bh / 2 + 0.4;
          {
            const _n = "" + cc.total,
              _d = 7 * (_n[0] === "1" ? 0.25 : 0.125),
              _x = x0 + _d / 2;
            ((f.fillStyle = hcol), f.fillText("OWNED: ", _x, ty));
            f.fillText(_n, _x + f.measureText("OWNED:").width - _d, ty);
            const hg = f.createLinearGradient(_x + wp - _d, ty - 3.5, _x + wp - _d + wh, ty + 3.5);
            (hg.addColorStop(0, "#FBF6B0"),
              hg.addColorStop(0.18, "#F6F45A"),
              hg.addColorStop(0.34, "#7BF25A"),
              hg.addColorStop(0.5, "#2FDCA0"),
              hg.addColorStop(0.66, "#2FC8F5"),
              hg.addColorStop(0.84, "#5AA8FF"),
              hg.addColorStop(1, "#C9B8FF"));
            const num = "" + (cc.h || 0),
              wb = f.measureText("(").width,
              wn = f.measureText(num).width,
              hx = _x + wp - _d + wb + wn + f.measureText(" ").width;
            (f.save(),
              f.beginPath(),
              f.rect(hx, ty - 12, f.measureText("HOLO").width + 1, 24),
              f.clip(),
              (f.fillStyle = hg),
              f.fillText(hol, _x + wp - _d, ty),
              f.restore());
            const seg = (t, x, w) => {
              const g2 = f.createLinearGradient(x, ty - 4, x + w, ty + 4);
              (g2.addColorStop(0, "#F6F45A"),
                g2.addColorStop(0.3, "#7BF25A"),
                g2.addColorStop(0.55, "#2FDCA0"),
                g2.addColorStop(0.78, "#2FC8F5"),
                g2.addColorStop(1, "#A98CFF"));
              ((f.fillStyle = g2), f.fillText(t, x, ty));
            };
            (seg("(", _x + wp - _d, wb),
              seg(num, _x + wp - _d + wb, wn),
              seg(")", _x + wp - _d + wh - f.measureText(")").width, f.measureText(")").width));
          }
        }
      }
    }
    (f.restore(),
      (_C.w.zoomFull = {
        cw: +x.toFixed(1),
        ch: +g.toFixed(1),
        rot: e,
        pw: c,
        ph: s,
        dpr: i,
        src: k ? k.naturalWidth + "x" + k.naturalHeight : null,
      }),
      (_C.w.flavor = { x: 0, y: 0, w: _C.S, h: _C.X }));
  }

function wk(t) {
    (_C.w2(), _C.j.home_pack && _C.a.drawImage(_C.j.home_pack, 0, 0, _C.S, _C.X));
    const e = _C.ht >= _C.Gr;
    (_C.Sb(0, 0, _C.S, 24, "rgb(8,8,10)"), _C.Sb(0, 24, _C.S, 1, "rgb(70,54,28)"), _C.G("PACK SHOP", _C.S / 2, 6, 2, _C.tt, 1));
    const n = "WORTH",
      l = " " + _C.vn(_C.ht),
      o = _C.wt(n, 1.5) + _C.wt(l, 1.5);
    (_C.an(n, _C.S - 6 - o, 16, 1.5, _C.tt, 1),
      _C.an(l, _C.S - 6 - o + _C.wt(n, 1.5), 16, 1.5, _C.Bn, 1),
      _C.n2(),
      (_C.w.packHud = { worth: _C.ht }));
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
      (_C.w.open = { x: f, y: u, w: 98, h: 28, lab: "OPEN PACK" }),
      (_C.w.albums = { x: f + 106, y: u, w: 98, h: 28, lab: "ALBUMS" }),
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
      ((_C.w.buy = { x: d.x, y: d.y, w: d.w, h: d.h, lab: "BUY PACK", can: e }),
      h &&
        ((_C.a.strokeStyle = "rgb(255,236,160)"),
        (_C.a.lineWidth = 1.5),
        _C.a.strokeRect(d.x - 1, d.y - 1, d.w + 2, d.h + 2),
        (_C.a.globalCompositeOperation = "lighter"),
        (_C.a.fillStyle = "rgba(255,230,160,0.16)"),
        _C.a.fillRect(d.x, d.y, d.w, d.h),
        (_C.a.globalCompositeOperation = "source-over")),
      e || ((_C.a.fillStyle = "rgba(0,0,0,0.38)"), _C.a.fillRect(d.x + 1, d.y + 1, d.w - 2, d.h - 2)),
      _C.a.save(),
      _C.a.translate(248, 473),
      _C.a.rotate(0.16),
      (_C.a.fillStyle = "rgba(0,0,0,0.5)"),
      _C.a.fillRect(-23, -14, 48, 30),
      (_C.a.fillStyle = "rgb(226,206,164)"),
      _C.a.fillRect(-24, -15, 48, 30),
      (_C.a.fillStyle = "rgb(92,62,34)"),
      _C.a.fillRect(-24, -15, 48, 1),
      _C.a.fillRect(-24, 14, 48, 1),
      _C.a.fillRect(-24, -15, 1, 30),
      _C.a.fillRect(23, -15, 1, 30),
      (_C.a.fillStyle = "rgb(120,86,52)"),
      _C.a.fillRect(-21, -1, 0, 0),
      _C.a.restore(),
      _C.a.save(),
      _C.a.translate(248, 473),
      _C.a.rotate(0.16),
      _C.G(_C.vn(_C.Gr), 0, -6, 2, e ? _C.Bn : "rgb(180,80,70)", 1),
      _C.a.restore(),
      (_C.w.priceTag = { x: 224, y: 458, w: 48, h: 30, txt: _C.vn(_C.Gr) }),
      _C.ga && performance.now() - _C.ga.f < 2e3)
    ) {
      const y = _C.ga.txt.indexOf("NEED") >= 0;
      _C.J0("packMsg", 58, 426, 172, 16, [[_C.ga.txt, y ? "rgb(255,150,130)" : "rgb(150,232,150)", [1.5]]], !1);
    }
  }

function vk(t) {
    ((_C.a.fillStyle = "rgb(5,6,9)"), _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8));
    const e = _C.es;
    (_C.j.home_pc && _C.a.drawImage(_C.j.home_pc, e.x, e.y, e.w, e.h),
      (_C.w.monitor = { x: e.x, y: e.y, w: e.w, h: e.h }),
      (_C.w.pcGlass = { ..._C.Ai }));
    const n = (o, i, c, s, f) => {
        _C.nl(o, i, c, s, f) &&
          ((_C.a.strokeStyle = "rgba(127,227,255,0.85)"),
          (_C.a.lineWidth = 1.5),
          _C.a.strokeRect(i - 1, c - 1, s + 2, f + 2),
          (_C.a.globalCompositeOperation = "lighter"),
          (_C.a.fillStyle = "rgba(127,227,255,0.10)"),
          _C.a.fillRect(i, c, s, f),
          (_C.a.globalCompositeOperation = "source-over"));
      },
      l = [
        ["pcPay", 53, 186, 56, 62, "PAYCHECK"],
        ["pcBills", 121, 186, 54, 62, "BILLS"],
        ["pcStores", 183, 186, 54, 62, "STORES"],
        ["pcTrader", 53, 258, 56, 62, "TRADER"],
        ["pcData", 121, 258, 54, 62, "DATA"],
        ["pcOther", 183, 258, 54, 62, "OTHER"],
      ];
    for (const [o, i, c, s, f, u] of l) ((_C.w[o] = { x: i, y: c, w: s, h: f, lab: u }), n(o, i, c, s, f));
    {
      const o = { x: 244, y: 151, w: 24, h: 24, lab: "CLOSE" };
      ((_C.w.pcClose = o),
        _C.nl("pcClose", o.x, o.y, o.w, o.h) &&
          ((_C.a.strokeStyle = "rgba(127,227,255,0.9)"),
          (_C.a.lineWidth = 1.5),
          _C.a.strokeRect(o.x + 1, o.y + 1, o.w - 2, o.h - 2)));
    }
    {
      const o = { x: 8, y: 6, w: 48, h: 28, lab: "BACK" };
      _C.w.back = o;
      const i = _C.nl("back", o.x, o.y, o.w, o.h);
      ((_C.a.fillStyle = "rgba(6,10,22,0.82)"),
        _C.a.fillRect(10, 8, 44, 24),
        (_C.a.strokeStyle = i ? "rgba(127,227,255,0.95)" : "rgba(127,227,255,0.55)"),
        (_C.a.lineWidth = 1),
        _C.a.strokeRect(10.5, 8.5, 43, 23),
        i &&
          ((_C.a.globalCompositeOperation = "lighter"),
          (_C.a.fillStyle = "rgba(127,227,255,0.14)"),
          _C.a.fillRect(10, 8, 44, 24),
          (_C.a.globalCompositeOperation = "source-over")),
        _C.G("BACK", 32, 16, 1.5, _C.tt, 1, "T"));
    }
  }

function Zg(t) {
    return (
      (_C.K = { kind: "coming", title: t || "APP", f: _C.O, t0: performance.now() }),
      _C.le(),
      (_C.dt += 1),
      _C.U("thunk", 0.45),
      (_C.R.menu = _C.R.menu || []).push("pc>soon:" + t),
      typeof _C.ft == "function" && _C.ft(),
      _C.K
    );
  }

function kk(t, e) {
    const n = (o) => {
        _C.Zr = { key: o, t: performance.now() };
      },
      l = (o, i, c, s) => {
        (n(o),
          (_C.dt += 1),
          _C.Cr("mouse", 0.9),
          (_C.R.v121snd = _C.R.v121snd || []).push("mouse:pc-icon"),
          (_C.Le = "pc"),
          _C.Wl("iris", i, { dir: "in", bell: !!s, focus: _C.w[o] || _C.xr("pc") }),
          (_C.R.menu = _C.R.menu || []).push("pc>" + c));
      };
    if (e(_C.w.pcClose, 16)) {
      (n("pcClose"), (_C.Le = null), _C.gl("main"), _C.Xn(), (_C.R.menu = _C.R.menu || []).push("pc>main"));
      return;
    }
    if (e(_C.w.back, 0)) {
      (n("pcClose"),
        (_C.Le = null),
        _C.gl("main"),
        (_C.en = "btn"),
        _C.U("tink", 0.5),
        (_C.en = null),
        (_C.R.menu = _C.R.menu || []).push("pc>main"));
      return;
    }
    if (e(_C.w.pcPay, 0)) {
      l("pcPay", "paycheck", "paycheck");
      return;
    }
    if (e(_C.w.pcBills, 0)) {
      l("pcBills", "pcbills", "bills");
      return;
    }
    if (e(_C.w.pcStores, 0)) {
      l("pcStores", "pcstores", "stores");
      return;
    }
    if (e(_C.w.pcTrader, 0)) {
      l("pcTrader", "pctrader", "trader");
      return;
    }
    if (e(_C.w.pcData, 0)) {
      l("pcData", "pcdata", "data");
      return;
    }
    if (e(_C.w.pcOther, 0)) {
      l("pcOther", "pcother", "other");
      return;
    }
    if (_C.w.pcGlass && e(_C.w.pcGlass, 0)) {
      _C.Xn();
      return;
    }
  }

function M1(t) {
    ((_C.a.fillStyle = "rgb(8,10,18)"), _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8));
    for (let e = 24; e < _C.X; e += 4) ((_C.a.fillStyle = "rgba(255,255,255,0.015)"), _C.a.fillRect(0, e, _C.S, 1));
    (_C.G(t, _C.S / 2, 28, 3, _C.tt, 1),
      (_C.w.back = _C.w.playBack = { x: 8, y: 6, w: 48, h: 28, lab: "BACK" }),
      (_C.w.pcClose = { x: _C.S - 36, y: 6, w: 28, h: 28, lab: "X" }),
      _C.Js("pcClose", _C.S - 24, 8, 22, !0));
  }

function Sk() {
    (_C.t0(), _C.Fo(), M1("BILLS"));
    const t = _C.we(_C.xo()),
      e = [],
      n = [];
    for (let s = -21; s <= 21; s++) n.push(_C.we(_C.dr(_C.xo(), s)));
    (n.forEach((s) => {
      (_C.X2(s).items || []).forEach((u) => e.push(u));
    }),
      e.sort((s, f) => (s.iso < f.iso ? -1 : s.iso > f.iso ? 1 : 0)));
    const l = new Set(),
      o = [];
    e.forEach((s) => {
      const f = s.kind + "@" + s.iso;
      l.has(f) || (l.add(f), (!s.paid || s.price > 0 || s.overdue || s.due || s.early) && o.push(s));
    });
    const i = o.filter((s) => s.overdue || s.due || s.early || (s.paid && s.iso === t)).slice(0, 6);
    if (((_C.w.billRows = []), (_C.w.billShown = []), !i.length)) {
      _C.G("NO BILLS DUE", _C.S / 2, 120, 1.7, _C.tt, 1);
      return;
    }
    let c = 70;
    i.forEach((s, f) => {
      const u = s.free && s.kind === "elec" ? "ELECTRIC FREE" : s.label || (s.kind === "rent" ? "RENT" : "ELECTRIC");
      if (
        ((_C.a.fillStyle = "rgba(255,255,255,0.05)"),
        _C.a.fillRect(14, c - 12, 260, 40),
        _C.G(u, 90, c - 2, 1.3, s.overdue ? _C._1 : _C.tt, 1),
        _C.G((s.iso || "").slice(5), 90, c + 12, 1.2, _C.tt, 1),
        _C.w.billShown.push({ lab: u, right: s.paid ? "PAID" : s.price + " W", paid: !!s.paid }),
        s.paid ? _C.G("PAID", 232, c + 4, 1.5, _C.i0, 1) : _C.G(s.price + " " + _C.De, 232, c + 4, 1.5, _C.Bn, 1),
        !s.paid && s.price > 0)
      ) {
        const d = { x: 200, y: c + 8, w: 68, h: 18, lab: "PAY", kind: s.kind, iso: s.iso, act: "paybill" };
        _C.w.billRows.push(d);
      }
      c += 46;
    });
  }

function Mk() {
    M1("STORES");
    const t = [
      ["furn", "FURNITURE SHOP", !1],
      ["packs", "PACK SHOP", !1],
      ["pet", "PET SHOP", !1],
      ["homes", "NESTQUEST HOMES", !1],
      ["row", "GAMBLERS ROW", !1],
    ];
    ((_C.w.storeRows = []),
      t.forEach((e, n) => {
        const l = 80 + n * 52,
          o = 24,
          i = 240,
          c = 42;
        ((_C.a.fillStyle = "rgba(255,255,255,0.05)"),
          _C.a.fillRect(o, l, i, c),
          (_C.a.strokeStyle = _C.tt),
          _C.a.strokeRect(o + 0.5, l + 0.5, i - 1, c - 1),
          _C.G(e[1], _C.S / 2, l + 10, 1.5, _C.tt, 1, "T", i - 12),
          _C.G(e[2] ? "COMING SOON" : "VISIT SHOP", _C.S / 2, l + 26, 1.2, e[2] ? "rgba(127,227,255,0.7)" : _C.tt, 1),
          _C.w.storeRows.push({ x: o, y: l, w: i, h: c, id: e[0], soon: e[2], lab: e[1] }));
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
    _C.Ee();
    return !0;
  }

function v122RemoveCard(id, holo) {
    const want = !!holo;
    const idx = _C.hn.findIndex((e) => e && e.id === id && !!e.holo === want);
    if (idx < 0) return !1;
    _C.hn.splice(idx, 1);
    _C.Ee();
    return !0;
  }

const V122_RN = ["COMMON", "RARE", "EPIC", "LEGENDARY"],
    V122_RC = ["rgb(180,192,204)", "rgb(96,192,255)", "rgb(206,126,255)", "rgb(255,214,94)"];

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
        if (_C.L === "pctrader") v124I3Load();
        const an = V124I3.an;
        if (an) {
          if (_C.v122Tr.anim !== an || _C.L !== "pctrader") {
            v124I3Stop("left");
            V124I3.an = null;
          } else if (an.sndRev && V124I3.src) v124I3Stop("rarity");
        }
      }
    } catch (_) {}
    setTimeout(_v124I3Loop, typeof _C.L !== "undefined" && _C.L === "pctrader" && V124I3.an ? 25 : 250);
  })();

const V124CHOIR_SRC = "./assets/snd_018_V124CHOIR_SRC.mp3";

const V124CHOIR = { buf: null, loading: false, src: null, gain: null, pending: null, log: [] };

function v124ChoirLoad() {
    if (V124CHOIR.buf || V124CHOIR.loading || !_C.ut) return;
    V124CHOIR.loading = true;
    try {
      const _decC = (buf) =>
        _C.ut.decodeAudioData(
          buf,
          (b) => {
            V124CHOIR.buf = b;
            V124CHOIR.loading = false;
            const pn = V124CHOIR.pending;
            V124CHOIR.pending = null;
            if (pn && pn === _C.v122Tr.anim && pn.wildSeq === "intro" && _C.Ot.sound) v124ChoirPlay(pn);
          },
          () => {
            V124CHOIR.loading = false;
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
            V124CHOIR.loading = false;
          });
      }
    } catch (_) {
      V124CHOIR.loading = false;
    }
  }

function v124ChoirStop(why) {
    const n = V124CHOIR.src,
      g = V124CHOIR.gain;
    V124CHOIR.src = null;
    V124CHOIR.gain = null;
    V124CHOIR.pending = null;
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
    V124CHOIR.log.push({ ev: "stop", why: why, t: +performance.now().toFixed(1) });
  }

function v124ChoirPlay(an) {
    if (!_C.ut || !V124CHOIR.buf) return;
    v124ChoirStop("restart");
    try {
      _C.ut.state === "suspended" && _C.ut.resume().catch(() => {});
      const n = _C.ut.createBufferSource();
      n.buffer = V124CHOIR.buf;
      const g = _C.ut.createGain();
      g.gain.value = 1;
      n.connect(g);
      g.connect(_C.$l);
      n.start();
      V124CHOIR.src = n;
      V124CHOIR.gain = g;
      n.onended = () => {
        if (V124CHOIR.src === n) {
          V124CHOIR.src = null;
          V124CHOIR.gain = null;
        }
      };
      V124CHOIR.log.push({
        ev: "play",
        t: +performance.now().toFixed(1),
        el: +(performance.now() - an.t0).toFixed(1),
        dur: +V124CHOIR.buf.duration.toFixed(4),
      });
    } catch (_) {}
  }

function v124ChoirFrame(an, el) {
    if (!an || an.wildSeq !== "intro" || an.choirDone || el < 1680) return;
    an.choirDone = !0;
    v124ChoirLoad();
    if (!_C.Ot.sound) return;
    if (V124CHOIR.buf) v124ChoirPlay(an);
    else V124CHOIR.pending = an;
  }

(function _v124ChoirLoop() {
    try {
      if (typeof _C.v122Tr !== "undefined") {
        if (_C.L === "pctrader") v124ChoirLoad();
        if (V124CHOIR.src || V124CHOIR.pending) {
          const an = _C.v122Tr.anim;
          if (!an || an.wildSeq !== "intro" || _C.L !== "pctrader") v124ChoirStop("left");
        }
      }
    } catch (_) {}
    setTimeout(
      _v124ChoirLoop,
      typeof _C.L !== "undefined" && _C.L === "pctrader" && (V124CHOIR.src || V124CHOIR.pending) ? 25 : 250,
    );
  })();

const V124WILD_SRC = "./assets/img_126_V124WILD_SRC.png";

const V124WILD_IMG = (() => {
    const im = new Image();
    im.src = V124WILD_SRC;
    return im;
  })();

function v124WildImgOk() {
    return V124WILD_IMG.complete && V124WILD_IMG.naturalWidth > 0;
  }

function v124WildBegin() {
    const sl = _C.v122Tr.slots;
    if (sl.length !== 2 || sl[0].r !== 3) return !1;
    const inputs = sl.slice();
    _C.v122Tr.anim = {
      t0: performance.now(),
      inputs,
      out: { id: inputs[0].id, name: inputs[0].name, r: 3, album: inputs[0].album, holo: !0 },
      isWild: !0,
      fx: 4,
      wildSeq: "intro",
      isNew: !1,
      isNewHolo: !1,
      nowTotal: 0,
      nowHolo: 0,
      holoPct: 100,
      sndFlash: !1,
      sndRev: !1,
      ticks: 0,
    };
    _C.v122Tr.wildOpen = !1;
    _C.v122Tr.wildPick = null;
    v124I3Start(_C.v122Tr.anim);
    return !0;
  }

function v124WildChoose(chosenId) {
    const an = _C.v122Tr.anim;
    if (!an || an.wildSeq !== "intro" || !_C.Kr(chosenId)) return !1;
    const inputs = _C.v122Tr.slots.slice();
    if (inputs.length !== 2 || inputs[0].r !== 3) return !1;
    const holoCnt = inputs.filter((s) => s.holo).length;
    for (const s of inputs) v122RemoveCard(s.id, s.holo);
    const outCard = _C.Kr(chosenId),
      outHolo = !0;
    const prev = _C.v122CardCounts(outCard.id);
    _C.v122AddCard(outCard.id, outHolo);
    const now = _C.v122CardCounts(outCard.id);
    _C.g1(outCard.id);
    an.inputs = inputs;
    an.out = { id: outCard.id, name: outCard.name, r: outCard.r, album: outCard.album, holo: outHolo };
    an.isNew = prev.total === 0;
    an.isNewHolo = outHolo && prev.h === 0;
    an.nowTotal = now.total;
    an.nowHolo = now.h;
    an.sndRev = !1;
    an.wildSeq = "reveal";
    an.t0 = performance.now() - 1680;
    _C.v122Tr.slots = [];
    _C.v122Tr.wildOpen = !1;
    _C.v122Tr.wildPick = null;
    (_C.R.v122tradeup = _C.R.v122tradeup || []).push({
      fromR: 3,
      n: inputs.length,
      holoIn: holoCnt,
      outId: outCard.id,
      outR: outCard.r,
      outHolo,
      isWild: !0,
    });
    return !0;
  }

function v122TrRun(chosenId) {
    const sl = _C.v122Tr.slots;
    if (!sl.length) return !1;
    const sr = sl[0].r,
      need = sr === 3 ? 2 : 5;
    if (sl.length !== need) return !1;
    if (sr === 3 && !_C.Kr(chosenId)) return !1;
    const inputs = sl.slice();
    const holoCnt = inputs.filter((s) => s.holo).length;
    for (const s of inputs) v122RemoveCard(s.id, s.holo);
    let outCard,
      outHolo,
      isWild = !1;
    if (sr === 3) {
      outCard = _C.Kr(chosenId);
      outHolo = !0;
      isWild = !0;
    } else {
      const pool = _C.Ka.filter((c) => c.r === sr + 1);
      outCard = pool[Math.floor(Math.random() * pool.length)] || _C.Ka[0];
      outHolo = Math.random() < holoCnt * 0.2;
    }
    const prev = _C.v122CardCounts(outCard.id);
    _C.v122AddCard(outCard.id, outHolo);
    const now = _C.v122CardCounts(outCard.id);
    _C.g1(outCard.id);
    _C.v122Tr.anim = {
      t0: performance.now(),
      inputs,
      out: { id: outCard.id, name: outCard.name, r: outCard.r, album: outCard.album, holo: outHolo },
      isWild,
      isNew: prev.total === 0,
      isNewHolo: outHolo && prev.h === 0,
      nowTotal: now.total,
      nowHolo: now.h,
      holoPct: isWild ? 100 : holoCnt * 20,
      sndFlash: !1,
      sndRev: !1,
      ticks: 0,
    };
    _C.v122Tr.slots = [];
    _C.v122Tr.wildOpen = !1;
    _C.v122Tr.wildPick = null;
    v124I3Start(_C.v122Tr.anim);
    (_C.R.v122tradeup = _C.R.v122tradeup || []).push({
      fromR: sr,
      n: inputs.length,
      holoIn: holoCnt,
      outId: outCard.id,
      outR: outCard.r,
      outHolo,
      isWild,
    });
    return !0;
  }

const V124WP_IMG = (() => {
    const m = {};
    const d = {
      bg: "./assets/img_127_bg.webp",
      all: "./assets/img_128_all.webp",
      need: "./assets/img_129_need.webp",
      com: "./assets/img_130_com.webp",
      rar: "./assets/img_131_rar.webp",
      epi: "./assets/img_132_epi.webp",
      leg: "./assets/img_133_leg.webp",
      thisone: "./assets/img_134_thisone.webp",
      repick: "./assets/img_135_repick.webp",
    };
    for (const k in d) {
      const im = new Image();
      im.src = d[k];
      m[k] = im;
    }
    return m;
  })();

function v124WPImg(k) {
    const im = V124WP_IMG[k];
    return im && im.complete && im.naturalWidth ? im : null;
  }

function v124WPDraw(k, x, y, w, h, al) {
    const im = v124WPImg(k);
    if (!im) return;
    if (al != null && al < 1) {
      _C.a.save();
      _C.a.globalAlpha = al;
      _C.M2(im, x, y, w, h);
      _C.a.restore();
    } else _C.M2(im, x, y, w, h);
  }

const V124WP = {
    gridTop: 2,
    gridBot: 474,
    xs: [8, 148],
    W: 132,
    H: 154,
    gx: 8,
    gy: 4,
    tabY: 477,
    tabH: 28,
    tabW: 50,
    tabGap: 6,
    tabX0: 7,
    tabs: [
      ["missing", "need", "NEED H", "rgb(255,232,150)"],
      ["0", "com", "COM", "rgb(222,228,232)"],
      ["1", "rar", "RAR", "rgb(165,228,238)"],
      ["2", "epi", "EPI", "rgb(212,182,244)"],
      ["3", "leg", "LEG", "rgb(240,214,140)"],
    ],
    insBtnY: 462,
    insBtnH: 38,
    insThis: { x: 10, w: 130 },
    insRepick: { x: 148, w: 130 },
  };

function v124WPInspectOn() {
    return !!(_C.v122Tr.wildOpen && _C.v122Tr.wpInspect != null);
  }

function v124WPList() {
    const m = _C.v122AllCounts(),
      f = _C.v122Tr.wildFilter,
      list = [];
    for (const c of _C.Ka) {
      const ct = m.get(c.id) || { n: 0, h: 0, total: 0 };
      if (f === "missing" && ct.total > 0) continue;
      if (f === "0" && c.r !== 0) continue;
      if (f === "1" && c.r !== 1) continue;
      if (f === "2" && c.r !== 2) continue;
      if (f === "3" && c.r !== 3) continue;
      list.push({ id: c.id, name: c.name, r: c.r, n: ct.n, h: ct.h, total: ct.total });
    }
    return list;
  }

function v124WPMaxScroll(n) {
    const P = V124WP,
      rows = Math.ceil(n / 2);
    if (rows <= 0) return 0;
    return Math.max(0, rows * P.H + (rows - 1) * P.gy - (P.gridBot - P.gridTop));
  }

function v124WPCount(txt, ax, ay, alignRight, isHolo, k) {
    // ax, ay: anchor in logical units; ay is the ink bottom. k = device px per logical unit
    _C.a.save();
    _C.a.setTransform(1, 0, 0, 1, 0, 0);
    _C.a.textAlign = "left";
    _C.a.textBaseline = "alphabetic";
    const px = Math.max(1, Math.round(8.6 * k));
    const font = px + "px 'Press Start 2P',monospace";
    _C.a.font = font;
    const ink = v123TInk(txt, font),
      iw = ink.w,
      ih = ink.h;
    const inkL = ax * k - (alignRight ? iw : 0),
      inkB = ay * k;
    const x = Math.round(inkL + ink.dx),
      y = Math.round(inkB - ih + ink.dy);
    _C.a.save();
    _C.a.fillStyle = "rgba(0,0,0,0.62)";
    _C.a.shadowColor = "rgba(0,0,0,0.65)";
    _C.a.shadowBlur = Math.max(1, 0.6 * k);
    _C.a.fillText(txt, x, y + Math.round(0.6 * k));
    _C.a.restore();
    const ow = Math.max(1, Math.round(0.8 * k));
    _C.a.fillStyle = "rgba(8,10,8,0.94)";
    for (let dx = -ow; dx <= ow; dx++) for (let dy = -ow; dy <= ow; dy++) if (dx || dy) _C.a.fillText(txt, x + dx, y + dy);
    if (isHolo) {
      const g = _C.a.createLinearGradient(inkL, inkB - ih, inkL + iw, inkB - ih);
      const st = [
        [0, "#F8F580"],
        [0.2, "#96F25A"],
        [0.4, "#50E687"],
        [0.6, "#2FCCE5"],
        [0.8, "#78AAFF"],
        [1, "#C8AAFA"],
      ];
      for (const [p, c] of st) g.addColorStop(p, c);
      _C.a.fillStyle = g;
    } else _C.a.fillStyle = "rgb(255,255,255)";
    _C.a.fillText(txt, x, y);
    _C.a.restore();
  }

function v124WPDrawGrid() {
    const P = V124WP;
    const bg = v124WPImg("bg");
    if (bg) _C.M2(bg, 0, 0, _C.S, _C.X);
    else {
      _C.a.fillStyle = "rgb(8,10,18)";
      _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8);
    }
    _C.w.back = _C.w.playBack = null;
    _C.w.pcClose = null;
    _C.w.trWildPrev = _C.w.trWildNext = _C.w.trWildCancel = _C.w.trWildGo = null;
    const list = v124WPList(),
      maxS = v124WPMaxScroll(list.length);
    _C.v122Tr.wildScroll = Math.max(0, Math.min(maxS, _C.v122Tr.wildScroll || 0));
    _C.w.wpGrid = { x: 0, y: P.gridTop, w: _C.S, h: P.gridBot - P.gridTop, max: maxS };
    _C.w.trWildCards = [];
    const k = _C.a.getTransform().a;
    _C.a.save();
    _C.a.beginPath();
    _C.a.rect(0, P.gridTop, _C.S, P.gridBot - P.gridTop);
    _C.a.clip();
    if (!list.length) {
      _C.G("NO CARDS IN THIS FILTER", _C.S / 2, 220, 1.3, _C.tt, 1, "S");
    }
    list.forEach((c, i) => {
      const col = i % 2,
        row = (i / 2) | 0;
      const bx = P.xs[col],
        by = P.gridTop + row * (P.H + P.gy) - (_C.v122Tr.wildScroll || 0);
      if (by + P.H < P.gridTop || by > P.gridBot) return;
      const missing = c.total === 0;
      // card art, always shown as the holo it would become
      const iw = 90,
        ih = 135,
        ix = bx + (P.W - iw) / 2,
        iy = by + 1;
      _C.a.save();
      v123TRR(_C.a, ix, iy, iw, ih, (iw * 30) / 512);
      _C.a.clip();
      _C.a.translate(ix + iw / 2, iy + ih / 2);
      if (missing) _C.a.globalAlpha = 0.38;
      _C.A2(-iw / 2, -ih / 2, iw, ih, c.id, !0);
      _C.a.restore();
      if (missing) {
        const mw = 64,
          mh = 21,
          mx = ix + (iw - mw) / 2,
          my = iy + (ih - mh) / 2;
        v123BDraw("badgeMissing", mx, my, mw, mh);
        v123TText("MISSING", mx * 2.5, my * 2.5, mw * 2.5, mh * 2.5, 18, "PS", "rgb(255,255,255)");
      } else {
        const inset = (iw * 17) / 336,
          insetB = (ih * 29) / 504;
        if (c.h > 0) v124WPCount("Hx" + c.h, ix + inset, iy + ih - insetB, false, true, k);
        if (c.n > 0) v124WPCount("Rx" + c.n, ix + iw - inset, iy + ih - insetB, true, false, k);
      }
      const nm = c.name;
      _C.G(
        nm,
        bx + P.W / 2,
        by + 138,
        _C.Tn(nm, P.W - 8, 1.15, "S"),
        missing ? "rgb(150,158,166)" : "rgb(235,242,248)",
        1,
        "S",
      );
      _C.G(
        "#" + String(c.id).padStart(3, "0") + " " + V122_RN[c.r].slice(0, 3),
        bx + P.W / 2,
        by + 150,
        1.05,
        missing ? "rgb(120,128,136)" : V122_RC[c.r],
        1,
        "S",
      );
      const vy0 = Math.max(by, P.gridTop),
        vy1 = Math.min(by + P.H, P.gridBot);
      if (vy1 - vy0 > 6) _C.w.trWildCards.push({ x: bx, y: vy0, w: P.W, h: vy1 - vy0, id: c.id });
    });
    _C.a.restore();
    // bottom sort buttons
    _C.w.trWildTabs = [];
    P.tabs.forEach((tb, idx) => {
      const bx = P.tabX0 + idx * (P.tabW + P.tabGap),
        on = _C.v122Tr.wildFilter === tb[0];
      const anyOn = _C.v122Tr.wildFilter !== "all";
      const al = on ? 1 : anyOn ? 0.45 : 0.8;
      v124WPDraw(tb[1], bx, P.tabY, P.tabW, P.tabH, al);
      if (tb[0] === "missing") {
        _C.a.save();
        if (al < 1) _C.a.globalAlpha = al;
        _C.G("NEED", bx + P.tabW / 2, P.tabY + P.tabH / 2 - 2.4, 1.15, "rgb(255,232,150)", 1, "S");
        _C.a.restore();
      }
      _C.w.trWildTabs.push({ x: bx, y: P.tabY, w: P.tabW, h: P.tabH, id: tb[0] });
    });
  }

function v124WPDrawInspect() {
    const P = V124WP;
    const bg = v124WPImg("bg");
    if (bg) _C.M2(bg, 0, 0, _C.S, _C.X);
    else {
      _C.a.fillStyle = "rgb(6,8,12)";
      _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8);
    }
    _C.w.back = _C.w.playBack = null;
    _C.w.pcClose = null;
    _C.w.trWildTabs = [];
    _C.w.trWildCards = [];
    _C.w.wpGrid = null;
    _C.G("CARD INSPECT", _C.S / 2, 12, 2, _C.We, 1);
    const c = _C.Ka.find((o) => o.id === _C.v122Tr.wpInspect) || _C.Ka[0];
    const cw = 220,
      ch = 330,
      cx = _C.S / 2,
      cy = 40 + ch / 2;
    const OW = 496,
      OH = 744;
    if (!_C.ciOff) {
      _C.ciOff = document.createElement("canvas");
      _C.ciOff.width = OW;
      _C.ciOff.height = OH;
    }
    const o = _C.ciOff.getContext("2d");
    const front = Math.cos(_C.ciYaw) * Math.cos(_C.ciPitch) >= 0;
    o.setTransform(1, 0, 0, 1, 0, 0);
    o.globalCompositeOperation = "source-over";
    o.clearRect(0, 0, OW, OH);
    o.save();
    o.translate(OW / 2, OH / 2);
    if (front) {
      const img = _C.g1(c.id);
      o.imageSmoothingEnabled = true;
      o.imageSmoothingQuality = "high";
      if (img && img.complete && img.naturalWidth) {
        o.drawImage(img, 0, 0, img.width, img.height, -OW / 2, -OH / 2, OW, OH);
        if (typeof _C.V122HB !== "undefined" && _C.V122HB && _C.V122HB.complete && _C.V122HB.naturalWidth)
          o.drawImage(
            _C.V122HB,
            0,
            0,
            _C.V122HB.width,
            _C.V122HB.height,
            -OW / 2,
            -OH / 2,
            OW,
            OH,
          ); /* v125border: wildcard inspection shows the holo this card would become */
      } else {
        o.fillStyle = "rgb(8,13,27)";
        o.fillRect(-OW / 2, -OH / 2, OW, OH);
      }
      if (isHolo) _C.k1(OW, OH, o); /* v125shared: fronts are cleaned once in the shared pool Ag */
    } else {
      o.scale(-1, 1);
      const b = _C.j.cardBack;
      if (b && b.width) {
        o.imageSmoothingEnabled = true;
        o.imageSmoothingQuality = "high";
        o.drawImage(b, 0, 0, b.width, b.height, -OW / 2, -OH / 2, OW, OH);
      } else {
        o.fillStyle = "rgb(40,16,22)";
        o.fillRect(-OW / 2, -OH / 2, OW, OH);
      }
    }
    o.restore();
    const cy_ = Math.cos(_C.ciYaw),
      sy_ = Math.sin(_C.ciYaw),
      cp = Math.cos(_C.ciPitch),
      sp = Math.sin(_C.ciPitch),
      F = 900;
    const PP = (x, y) => {
      const x1 = x * cy_,
        z1 = -x * sy_;
      const y2 = y * cp - z1 * sp,
        z2 = y * sp + z1 * cy_;
      const kk = F / (F + z2);
      return { x: cx + x1 * kk, y: cy + y2 * kk };
    };
    const tri = (s0, s1, s2, d0, d1, d2) => {
      const den = s0.x * (s1.y - s2.y) + s1.x * (s2.y - s0.y) + s2.x * (s0.y - s1.y);
      if (Math.abs(den) < 1e-9) return;
      const A = (d0.x * (s1.y - s2.y) + d1.x * (s2.y - s0.y) + d2.x * (s0.y - s1.y)) / den;
      const Cc = (d0.x * (s2.x - s1.x) + d1.x * (s0.x - s2.x) + d2.x * (s1.x - s0.x)) / den;
      const E =
        (d0.x * (s1.x * s2.y - s2.x * s1.y) + d1.x * (s2.x * s0.y - s0.x * s2.y) + d2.x * (s0.x * s1.y - s1.x * s0.y)) /
        den;
      const B = (d0.y * (s1.y - s2.y) + d1.y * (s2.y - s0.y) + d2.y * (s0.y - s1.y)) / den;
      const D = (d0.y * (s2.x - s1.x) + d1.y * (s0.x - s2.x) + d2.y * (s1.x - s0.x)) / den;
      const Ff =
        (d0.y * (s1.x * s2.y - s2.x * s1.y) + d1.y * (s2.x * s0.y - s0.x * s2.y) + d2.y * (s0.x * s1.y - s1.x * s0.y)) /
        den;
      const mx = (d0.x + d1.x + d2.x) / 3,
        my = (d0.y + d1.y + d2.y) / 3;
      const ex = (q) => {
        const dx = q.x - mx,
          dy = q.y - my,
          dd = Math.hypot(dx, dy) || 1;
        return { x: q.x + (dx / dd) * 0.6, y: q.y + (dy / dd) * 0.6 };
      };
      const e0 = ex(d0),
        e1 = ex(d1),
        e2 = ex(d2);
      _C.a.save();
      _C.a.beginPath();
      _C.a.moveTo(e0.x, e0.y);
      _C.a.lineTo(e1.x, e1.y);
      _C.a.lineTo(e2.x, e2.y);
      _C.a.closePath();
      _C.a.clip();
      _C.a.transform(A, B, Cc, D, E, Ff);
      _C.a.imageSmoothingEnabled = true;
      _C.a.imageSmoothingQuality = "high";
      _C.a.drawImage(_C.ciOff, 0, 0);
      _C.a.restore();
    };
    const N = 10;
    for (let gy = 0; gy < N; gy++)
      for (let gx = 0; gx < N; gx++) {
        const u0 = gx / N,
          u1 = (gx + 1) / N,
          v0 = gy / N,
          v1 = (gy + 1) / N;
        const a0 = { x: u0 * OW, y: v0 * OH },
          a1 = { x: u1 * OW, y: v0 * OH },
          a2 = { x: u1 * OW, y: v1 * OH },
          a3 = { x: u0 * OW, y: v1 * OH };
        const b0 = PP(-cw / 2 + u0 * cw, -ch / 2 + v0 * ch),
          b1 = PP(-cw / 2 + u1 * cw, -ch / 2 + v0 * ch),
          b2 = PP(-cw / 2 + u1 * cw, -ch / 2 + v1 * ch),
          b3 = PP(-cw / 2 + u0 * cw, -ch / 2 + v1 * ch);
        tri(a0, a1, a2, b0, b1, b2);
        tri(a0, a2, a3, b0, b2, b3);
      }
    _C.w.ciCardBox = { x: cx - cw / 2, y: cy - ch / 2, w: cw, h: ch };
    const deg = (r) => Math.round(((((r * 180) / Math.PI) % 360) + 360) % 360);
    _C.G("#" + String(c.id).padStart(3, "0") + " " + c.name + (front ? "  FRONT" : "  BACK"), _C.S / 2, 414, 1.2, _C.he, 1, "S");
    _C.G(
      "YAW " + deg(_C.ciYaw) + "  TILT " + Math.round((_C.ciPitch * 180) / Math.PI),
      _C.S / 2,
      426,
      1.5,
      "rgb(255,230,140)",
      1,
      "S",
    );
    _C.G("DRAG THE CARD TO TURN IT", _C.S / 2, 444, 1.2, _C.he, 1, "S");
    const tb = { x: P.insThis.x, y: P.insBtnY, w: P.insThis.w, h: P.insBtnH },
      rb = { x: P.insRepick.x, y: P.insBtnY, w: P.insRepick.w, h: P.insBtnH };
    v124WPDraw("thisone", tb.x, tb.y, tb.w, tb.h);
    _C.G("THIS ONE!", tb.x + tb.w / 2, tb.y + tb.h / 2 - 4.2, 1.5, "rgb(228,248,232)", 1, "S");
    v124WPDraw("repick", rb.x, rb.y, rb.w, rb.h);
    _C.G("REPICK", rb.x + rb.w / 2, rb.y + rb.h / 2 - 4.2, 1.5, "rgb(200,226,240)", 1, "S");
    _C.w.wpThis = tb;
    _C.w.wpRepick = rb;
  }

function v122TrDrawWild() {
    if (_C.v124WPInspectOn()) v124WPDrawInspect();
    else v124WPDrawGrid();
  }

const V123B_IMG = (() => {
    const m = {};
    const d = {
      fx4txt_upgraded: "./assets/img_136_fx4txt_upgraded.webp",
      fx4txt_wildcard: "./assets/img_137_fx4txt_wildcard.webp",
      fx4txt_newcard: "./assets/img_138_fx4txt_newcard.webp",
      fx4txt_common: "./assets/img_139_fx4txt_common.webp",
      fx4txt_rare: "./assets/img_140_fx4txt_rare.webp",
      fx4txt_epic: "./assets/img_141_fx4txt_epic.webp",
      fx4txt_legendary: "./assets/img_142_fx4txt_legendary.webp",
      fx4txt_duplicate: "./assets/img_143_fx4txt_duplicate.webp",
      fx4txt_newholo: "./assets/img_144_fx4txt_newholo.webp",
      bg: "./assets/img_145_bg.webp",
      tab0: "./assets/img_146_tab0.webp",
      tab1: "./assets/img_147_tab1.webp",
      tab2: "./assets/img_148_tab2.webp",
      tab3: "./assets/img_149_tab3.webp",
      tab4: "./assets/img_150_tab4.webp",
      btnTrade: "./assets/img_151_btnTrade.webp",
      btnClear: "./assets/img_152_btnClear.webp",
      btnMode: "./assets/img_153_btnMode.webp",
      badgeMissing: "./assets/img_154_badgeMissing.webp",
      rev0: "./assets/img_155_rev0.jpg",
      rev1: "./assets/img_156_rev1.jpg",
      rev2: "./assets/img_157_rev2.jpg",
      rev3: "./assets/img_158_rev3.jpg",
    };
    for (const [k, v] of Object.entries(d)) {
      const im = new Image();
      im.src = v;
      m[k] = im;
    }
    return m;
  })();

function v123BImg(k) {
    const im = V123B_IMG[k];
    return im && im.complete && im.naturalWidth ? im : null;
  }

function v123BDraw(k, x, y, w, h, al) {
    const im = v123BImg(k);
    if (!im) return;
    if (al != null && al < 1) {
      _C.a.save();
      _C.a.globalAlpha = al;
      _C.M2(im, x, y, w, h);
      _C.a.restore();
    } else _C.M2(im, x, y, w, h);
  }

const V123B = {
    K: 2.5,
    tabY: 8,
    tabH: 44,
    tabs: [
      { f: -1, k: "tab0", lb: "ALL", x: 16, w: 130, col: "rgb(190,255,210)" },
      { f: 0, k: "tab1", lb: "COMMON", x: 156, w: 129, col: "rgb(222,228,232)" },
      { f: 1, k: "tab2", lb: "RARE", x: 295, w: 130, col: "rgb(165,228,238)" },
      { f: 2, k: "tab3", lb: "EPIC", x: 435, w: 129, col: "rgb(212,182,244)" },
      { f: 3, k: "tab4", lb: "LEGENDARY", x: 574, w: 130, col: "rgb(240,214,140)" },
    ],
    sw: 126,
    sh: 189,
    cy: 67,
    bandY: 60,
    bandH: 203,
    gy: 273,
    slotX: [16, 156, 297, 438, 578],
    numSize: 46,
    gridB: 1208,
    xs: [16, 368],
    W: 336,
    H: 504,
    rgap: 12,
    btnY: 1216,
    btnH: 56,
    btnTrade: { x: 16, w: 328 },
    btnClear: { x: 356, w: 200 },
    btnMode: { x: 568, w: 136 },
  };

const V123T_CACHE = {};

const V123T_RGB = [
    [180, 192, 204],
    [96, 192, 255],
    [206, 126, 255],
    [255, 214, 94],
  ];

function v123TRGBA(c, al) {
    return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + al.toFixed(3) + ")";
  }

function v123TRR(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

function v123TGlowCanvas(w, h, rgb) {
    const col = rgb || [90, 240, 110];
    const key = "g_" + w + "_" + h + "_" + col.join("_");
    if (V123T_CACHE[key]) return V123T_CACHE[key];
    const pad = 24,
      cv = document.createElement("canvas");
    cv.width = w + 2 * pad;
    cv.height = h + 2 * pad;
    const g = cv.getContext("2d"),
      rad = Math.round((30 / 512) * w);
    const c0 = v123TRGBA(col, 0.95);
    const c1 = v123TRGBA([Math.min(255, col[0] + 20), Math.min(255, col[1] + 20), Math.min(255, col[2] + 20)], 0.9);
    const c2 = v123TRGBA([Math.min(255, col[0] + 80), Math.min(255, col[1] + 80), Math.min(255, col[2] + 80)], 0.92);
    for (const [c, blur] of [
      [c0, 11],
      [c1, 5],
      [c2, 2],
    ]) {
      g.save();
      g.shadowColor = c;
      g.shadowBlur = blur;
      g.shadowOffsetX = 0;
      g.shadowOffsetY = 0;
      g.fillStyle = c;
      v123TRR(g, pad, pad, w, h, rad);
      g.fill();
      g.restore();
    }
    g.save();
    g.globalCompositeOperation = "destination-out";
    v123TRR(g, pad, pad, w, h, rad);
    g.fill();
    g.restore();
    return (V123T_CACHE[key] = { cv, pad });
  }

function v123TCard(x, y, w, h, id, holo, al) {
    const k = V123B.K,
      P = (v) => v / k,
      rad = P((30 / 512) * w);
    _C.a.save();
    if (al != null && al < 1) _C.a.globalAlpha = al;
    v123TRR(_C.a, P(x), P(y), P(w), P(h), rad);
    _C.a.clip();
    _C.a.translate(P(x + w / 2), P(y + h / 2));
    _C.A2(-P(w) / 2, -P(h) / 2, P(w), P(h), id, holo);
    _C.a.restore();
  }

function v123TInk(txt, font) {
    const key = "ink|" + font + "|" + txt;
    if (V123T_CACHE[key]) return V123T_CACHE[key];
    const cv = document.createElement("canvas");
    cv.width = 512;
    cv.height = 128;
    const g = cv.getContext("2d");
    g.font = font;
    g.textAlign = "left";
    g.textBaseline = "alphabetic";
    g.fillStyle = "#fff";
    g.fillText(txt, 64, 96);
    const d = g.getImageData(0, 0, 512, 128).data;
    let x0 = 512,
      y0 = 128,
      x1 = 0,
      y1 = 0;
    for (let y = 0; y < 128; y++)
      for (let x = 0; x < 512; x++)
        if (d[(y * 512 + x) * 4 + 3] > 40) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
    if (x1 < x0) return (V123T_CACHE[key] = { dx: 0, dy: 0, w: 0, h: 0 });
    return (V123T_CACHE[key] = { dx: 64 - x0, dy: 96 - y0, w: x1 - x0 + 1, h: y1 - y0 + 1 });
  }

function v123TText(txt, bx, by, bw, bh, size, fontFam, col, maxW) {
    const tr = _C.a.getTransform(),
      sx = tr.a / V123B.K,
      sy = tr.d / V123B.K,
      ox = tr.e,
      oy = tr.f;
    let sz = size,
      font,
      ink;
    for (;;) {
      const px = Math.max(1, Math.round(sz * sx));
      font = fontFam === "SIL" ? "bold " + px + "px Silkscreen,monospace" : px + "px 'Press Start 2P',monospace";
      ink = v123TInk(txt, font);
      if (!maxW || ink.w <= maxW * sx || sz <= 8) break;
      sz--;
    }
    const x = Math.round(ox + bx * sx + (bw * sx - ink.w) / 2 + ink.dx - 1);
    const y = Math.round(oy + by * sy + (bh * sy - ink.h) / 2 + ink.dy - 0.5);
    _C.a.save();
    _C.a.setTransform(1, 0, 0, 1, 0, 0);
    _C.a.font = font;
    _C.a.textAlign = "left";
    _C.a.textBaseline = "alphabetic";
    _C.a.fillStyle = col;
    _C.a.fillText(txt, x, y);
    _C.a.restore();
  }

function v123TCount(txt, cx, cy, cw, ch, isHolo) {
    const tr = _C.a.getTransform(),
      sc = tr.a / V123B.K,
      sy = tr.d / V123B.K,
      ox = tr.e,
      oy = tr.f;
    _C.a.save();
    _C.a.setTransform(1, 0, 0, 1, 0, 0);
    _C.a.textAlign = "left";
    _C.a.textBaseline = "alphabetic";
    const px = Math.max(1, Math.round(22 * sc));
    const font = px + "px 'Press Start 2P',monospace";
    _C.a.font = font;
    const ink = v123TInk(txt, font),
      iw = ink.w,
      ih = ink.h;
    const insetX = 17 * sc,
      insetB = 29 * sy;
    const inkL = ox + (isHolo ? cx * sc + insetX : cx * sc + cw * sc - insetX - iw);
    const inkB = oy + cy * sy + ch * sy - insetB;
    const x = Math.round(inkL + ink.dx);
    const y = Math.round(inkB - ih + ink.dy);
    _C.a.save();
    _C.a.fillStyle = "rgba(0,0,0,0.62)";
    _C.a.shadowColor = "rgba(0,0,0,0.65)";
    _C.a.shadowBlur = Math.max(1, 1.5 * sc);
    _C.a.fillText(txt, x, y + Math.round(1.5 * sc));
    _C.a.restore();
    const ow = Math.max(1, Math.round(2 * sc));
    _C.a.fillStyle = "rgba(8,10,8,0.94)";
    for (let dx = -ow; dx <= ow; dx++) for (let dy = -ow; dy <= ow; dy++) if (dx || dy) _C.a.fillText(txt, x + dx, y + dy);
    if (isHolo) {
      const g = _C.a.createLinearGradient(inkL, inkB - ih, inkL + iw, inkB - ih);
      const st = [
        [0, "#F8F580"],
        [0.2, "#96F25A"],
        [0.4, "#50E687"],
        [0.6, "#2FCCE5"],
        [0.8, "#78AAFF"],
        [1, "#C8AAFA"],
      ];
      for (const [p, c] of st) g.addColorStop(p, c);
      _C.a.fillStyle = g;
    } else _C.a.fillStyle = "rgb(255,255,255)";
    _C.a.fillText(txt, x, y);
    _C.a.restore();
  }

function v123BList() {
    const m = _C.v122AllCounts(),
      sl = _C.v122Tr.slots,
      sr = sl.length ? sl[0].r : -1;
    const f = sr >= 0 ? sr : _C.v122Tr.filter;
    const usedN = new Map(),
      usedH = new Map();
    for (const s of sl) {
      const mp = s.holo ? usedH : usedN;
      mp.set(s.id, (mp.get(s.id) || 0) + 1);
    }
    const list = [];
    for (const c of _C.Ka) {
      if (f >= 0 && c.r !== f) continue;
      const ct = m.get(c.id) || { n: 0, h: 0, total: 0 };
      list.push({
        id: c.id,
        name: c.name,
        r: c.r,
        n: ct.n,
        h: ct.h,
        total: ct.total,
        usedN: usedN.get(c.id) || 0,
        usedH: usedH.get(c.id) || 0,
      });
    }
    return list;
  }

function v123BMaxScroll(n) {
    const rows = Math.ceil(n / 2);
    if (rows <= 0) return 0;
    return Math.max(0, V123B.gy + (rows - 1) * (V123B.H + V123B.rgap) + V123B.H + 8 - V123B.gridB) / V123B.K;
  }

function v123TDrawUI(drawSlots) {
    if (!_C.v122Tr.fx) _C.v122Tr.fx = 4;
    const B = V123B,
      k = B.K,
      P = (v) => v / k;
    v123BDraw("bg", 0, 0, _C.S, _C.X);
    _C.w.back = _C.w.playBack = null;
    _C.w.pcClose = { x: _C.S - 14, y: 0, w: 14, h: 12, lab: "X" };
    const sl = _C.v122Tr.slots,
      sr = sl.length ? sl[0].r : -1,
      need = sr === 3 ? 2 : 5;
    const pulse = 0.82 + 0.18 * (typeof _C.ep === "function" ? _C.ep() : 1);
    // 1. Top rarity tabs
    _C.w.trTabs = [];
    for (const tb of B.tabs) {
      const on = sr >= 0 ? tb.f === sr : _C.v122Tr.filter === tb.f;
      const al = sr >= 0 ? (on ? 1 : 0.38) : on ? 1 : 0.72;
      v123BDraw(tb.k, P(tb.x), P(B.tabY), P(tb.w), P(B.tabH), al);
      _C.a.save();
      if (al < 1) _C.a.globalAlpha = al;
      v123TText(tb.lb, tb.x, B.tabY, tb.w, B.tabH, 15, "SIL", tb.col, tb.w - 14);
      _C.a.restore();
      _C.w.trTabs.push({ x: P(tb.x), y: P(B.tabY), w: P(tb.w), h: P(B.tabH), f: tb.f });
    }
    // 2. Top 5X slot band (or 2-slot Legendary)
    _C.w.trSlots = [];
    if (drawSlots) {
      const glowObj = v123TGlowCanvas(B.sw, B.sh);
      const xs = need === 2 ? [222, 372] : B.slotX;
      for (let i = 0; i < need; i++) {
        const sx = xs[i],
          sy = B.cy,
          c = sl[i];
        if (c) {
          _C.a.save();
          _C.a.globalAlpha = pulse;
          _C.M2(glowObj.cv, P(sx - glowObj.pad), P(sy - glowObj.pad), P(glowObj.cv.width), P(glowObj.cv.height));
          _C.a.restore();
          v123TCard(sx, sy, B.sw, B.sh, c.id, c.holo);
        } else v123TText(String(i + 1), sx, sy, B.sw, B.sh, B.numSize, "SIL", "rgb(118,124,120)");
        _C.w.trSlots.push({ x: P(sx), y: P(sy), w: P(B.sw), h: P(B.sh), i });
      }
    }
    // 3. 2-column scrollable card grid
    const list = v123BList(),
      maxS = v123BMaxScroll(list.length);
    _C.v122Tr.scroll = Math.max(0, Math.min(maxS, _C.v122Tr.scroll || 0));
    const gTop = P(B.gy),
      gBot = P(B.gridB);
    _C.w.trGrid = { x: 0, y: gTop, w: _C.S, h: gBot - gTop, max: maxS };
    _C.w.trCards = [];
    _C.a.save();
    _C.a.beginPath();
    _C.a.rect(0, gTop, _C.S, gBot - gTop);
    _C.a.clip();
    if (!list.length) {
      _C.G("NO CARDS", _C.S / 2, gTop + 40, 1.3, _C.tt, 1, "S");
    }
    list.forEach((c, i) => {
      const col = i % 2,
        row = (i / 2) | 0;
      const bx = B.xs[col],
        by = B.gy + row * (B.H + B.rgap) - _C.v122Tr.scroll * k;
      if (by + B.H < B.gy || by > B.gridB) return;
      const used = c.usedN + c.usedH,
        avail = c.total - used;
      const locked = sr >= 0 && c.r !== sr;
      const missing = c.total === 0;
      const al = missing ? 0.38 : locked || avail <= 0 ? 0.5 : 1;
      v123TCard(bx, by, B.W, B.H, c.id, c.h > 0 && c.n === 0, al);
      const card = {
        x: P(bx),
        y: P(by),
        w: P(B.W),
        h: P(B.H),
        id: c.id,
        r: c.r,
        name: c.name,
        missing,
        locked,
        availN: c.n - c.usedN,
        availH: c.h - c.usedH,
        holoBox: null,
      };
      if (missing) {
        const mw = 195,
          mh = 64,
          mx = bx + Math.round((B.W - mw) / 2),
          my = by + Math.round((B.H - mh) / 2);
        v123BDraw("badgeMissing", P(mx), P(my), P(mw), P(mh));
        v123TText("MISSING", mx, my, mw, mh, 18, "PS", "rgb(255,255,255)");
      } else {
        if (c.n > 0) v123TCount("Rx" + c.n, bx, by, B.W, B.H, false);
        if (c.h > 0) {
          v123TCount("Hx" + c.h, bx, by, B.W, B.H, true);
          card.holoBox = [bx, by + B.H - 82, 124, 82];
        }
      }
      _C.w.trCards.push(card);
    });
    _C.a.restore();
    // 4. Bottom bar: TRADE UP | CLEAR | FX 1..4
    const trReady = sl.length === need,
      clReady = sl.length > 0;
    v123BDraw("btnTrade", P(B.btnTrade.x), P(B.btnY), P(B.btnTrade.w), P(B.btnH), trReady ? 1 : 0.78);
    v123TText("TRADE UP", B.btnTrade.x, B.btnY, B.btnTrade.w, B.btnH, 30, "SIL", "rgb(228,248,232)");
    v123BDraw("btnClear", P(B.btnClear.x), P(B.btnY), P(B.btnClear.w), P(B.btnH), clReady ? 1 : 0.72);
    v123TText("CLEAR", B.btnClear.x, B.btnY, B.btnClear.w, B.btnH, 30, "SIL", "rgb(242,204,204)");
    const fxLab = "FX " + _C.v122Tr.fx;
    v123BDraw("btnMode", P(B.btnMode.x), P(B.btnY), P(B.btnMode.w), P(B.btnH), 1);
    v123TText(fxLab, B.btnMode.x, B.btnY, B.btnMode.w, B.btnH, 28, "SIL", "rgb(165,228,238)");
    _C.w.trGo = { x: P(B.btnTrade.x), y: P(B.btnY), w: P(B.btnTrade.w), h: P(B.btnH) };
    _C.w.trClear = { x: P(B.btnClear.x), y: P(B.btnY), w: P(B.btnClear.w), h: P(B.btnH) };
    _C.w.trMode = { x: P(B.btnMode.x), y: P(B.btnY), w: P(B.btnMode.w), h: P(B.btnH), fx: _C.v122Tr.fx };
    if (drawSlots && _C.v122Tr.msg) {
      if (performance.now() - _C.v122Tr.msg.t < 1800) {
        const ty = P(B.gridB - 52);
        _C.a.fillStyle = "rgba(6,12,8,0.92)";
        _C.a.fillRect(14, ty, _C.S - 28, 16);
        _C.G(_C.v122Tr.msg.txt, _C.S / 2, ty + 4, _C.Tn(_C.v122Tr.msg.txt, _C.S - 36, 1, "S"), _C.v122Tr.msg.col, 1, "S");
      } else _C.v122Tr.msg = null;
    }
    _C.w.trPrev = null;
    _C.w.trNext = null;
  }

function Ak() {
    if (_C.v122Tr.wildOpen) {
      v122TrDrawWild();
      return;
    }
    if (_C.v122Tr.anim) {
      v122TrDrawAnim();
      return;
    }
    if (_C.v122Tr.wildOpen) {
      v122TrDrawWild();
      return;
    }
    v123TDrawUI(true);
  }

function v123TEaseIO(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

function v123TEaseOut(t) {
    return 1 - Math.pow(1 - t, 3);
  }

function v123TEaseIn(t) {
    return t * t * t;
  }

function v123TClamp(t) {
    return t < 0 ? 0 : t > 1 ? 1 : t;
  }

function v123TMakeSnap() {
    const cv = document.createElement("canvas");
    cv.width = _C.It.width;
    cv.height = _C.It.height;
    const g = cv.getContext("2d");
    _C.a.save();
    v123TDrawUI(false);
    _C.a.restore();
    g.drawImage(_C.It, 0, 0);
    return cv;
  }

function v123TDrawRevealStage(an, el, revStart, scalePop) {
    const cx = _C.S / 2,
      cy = 224,
      rc = V122_RC[an.out.r] || _C.tt;
    _C.a.fillStyle = "rgb(6,8,16)";
    _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8);
    for (let e = 24; e < _C.X; e += 4) {
      _C.a.fillStyle = "rgba(255,255,255,0.015)";
      _C.a.fillRect(0, e, _C.S, 1);
    }
    v123TRaritySound(an);
    const rp = v123TClamp((el - revStart) / 380);
    const sc = scalePop ? 0.78 + 0.22 * v123TEaseOut(rp) : 1;
    const rgb = V123T_RGB[an.out.r] || [255, 214, 94];
    _C.a.save();
    const ag = _C.a.createRadialGradient(cx, cy, 18, cx, cy, 140);
    ag.addColorStop(0, an.out.holo ? "rgba(127,227,255,0.44)" : v123TRGBA(rgb, 0.38));
    ag.addColorStop(0.55, v123TRGBA(rgb, 0.15));
    ag.addColorStop(1, "rgba(0,0,0,0)");
    _C.a.fillStyle = ag;
    _C.a.fillRect(0, 56, _C.S, 350);
    _C.a.restore();

    _C.G(an.isWild ? "WILDCARD HOLO!" : "UPGRADED CARD!", cx, 24, 2, an.out.holo ? "rgb(127,227,255)" : rc, 1, "T");
    const sub = V122_RN[an.out.r] + (an.out.holo ? "  * HOLO *" : "");
    _C.G(sub, cx, 52, 1.5, an.out.holo ? "rgb(255,230,130)" : rc, 1, "S");

    const cw = 154,
      ch = 231;
    _C.a.save();
    _C.a.translate(cx, cy);
    _C.a.scale(sc, sc);
    _C.A2(-cw / 2, -ch / 2, cw, ch, an.out.id, an.out.holo);
    if (an.out.holo) _C.k1(cw, ch);
    _C.a.restore();

    const nm = "#" + String(an.out.id).padStart(3, "0") + " " + an.out.name;
    _C.G(nm, cx, 356, _C.Tn(nm, 268, 1.5, "S"), "rgb(245,248,255)", 1, "S");
    const tag = an.isNew
      ? "NEW CARD!"
      : an.isNewHolo
        ? "NEW HOLO! (OWN x" + an.nowTotal + ")"
        : "DUPLICATE (NOW x" + an.nowTotal + (an.nowHolo ? " | " + an.nowHolo + "H" : "") + ")";
    const tagCol = an.isNew || an.isNewHolo ? "rgb(140,255,155)" : "rgb(127,227,255)";
    _C.G(tag, cx, 378, _C.Tn(tag, 268, 1.3, "S"), tagCol, 1, "S");

    const db = { x: 44, y: 418, w: 200, h: 34, lab: "COLLECT & CONTINUE" };
    _C.a.fillStyle = "rgba(18,34,48,0.95)";
    _C.a.fillRect(db.x, db.y, db.w, db.h);
    _C.a.strokeStyle = _C.tt;
    _C.a.lineWidth = 1.5;
    _C.a.strokeRect(db.x + 0.5, db.y + 0.5, db.w - 1, db.h - 1);
    _C.G(db.lab, cx, db.y + 11, _C.Tn(db.lab, db.w - 14, 1.3, "S"), _C.tt, 1, "S");
    _C.w.trDone = db;
  }

function v123TDrawFlash(rgb, al, holo) {
    if (al <= 0.005) return;
    _C.a.save();
    const g = _C.a.createRadialGradient(_C.S / 2, 224, 10, _C.S / 2, 224, _C.S * 1.15);
    g.addColorStop(0, "rgba(255,255,255," + Math.min(1, al * 1.08).toFixed(3) + ")");
    g.addColorStop(0.5, v123TRGBA(rgb, al * 0.92));
    g.addColorStop(1, holo ? "rgba(160,120,255," + (al * 0.75).toFixed(3) + ")" : v123TRGBA(rgb, al * 0.75));
    _C.a.fillStyle = g;
    _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8);
    _C.a.restore();
  }

function v123TDrawGlowAt(cx, cy, w, h, rgb, al) {
    const P = (v) => v / V123B.K,
      gl = v123TGlowCanvas(Math.round(w), Math.round(h), rgb);
    _C.a.save();
    _C.a.globalAlpha = Math.min(1, al);
    _C.M2(gl.cv, P(cx - w / 2 - gl.pad), P(cy - h / 2 - gl.pad), P(gl.cv.width), P(gl.cv.height));
    _C.a.restore();
  }

function v123TCardC(cx, cy, w, h, id, holo, al, rot) {
    const P = (v) => v / V123B.K,
      rad = P((30 / 512) * w);
    _C.a.save();
    if (al != null && al < 1) _C.a.globalAlpha = al;
    _C.a.translate(P(cx), P(cy));
    if (rot) _C.a.rotate(rot);
    v123TRR(_C.a, -P(w / 2), -P(h / 2), P(w), P(h), rad);
    _C.a.clip();
    _C.A2(-P(w / 2), -P(h / 2), P(w), P(h), id, holo);
    _C.a.restore();
  }

function v123TLerpRGB(a0, b0, t) {
    return [
      Math.round(a0[0] + (b0[0] - a0[0]) * t),
      Math.round(a0[1] + (b0[1] - a0[1]) * t),
      Math.round(a0[2] + (b0[2] - a0[2]) * t),
    ];
  }

function v123TRaritySound(an) {
    if (an.sndRev) return;
    an.sndRev = !0;
    _C.dt += 1;
    if (an.out.r === 3 && typeof _C.v122yP === "function") {
      _C.v122yP("legendary", 0.55);
    } else if (an.out.r === 2 && typeof _C.v122yP === "function") {
      _C.v122yP("shimmer", 0.52);
    } else if (an.out.r === 1 && typeof _C.v122RareClink === "function") {
      _C.v122RareClink();
    } else if (typeof _C.v122CardClink === "function") {
      _C.v122CardClink(0.8);
    } else {
      _C.U("clink", 0.7);
    }
    if (an.out.holo && an.out.r !== 2 && typeof _C.v122yP === "function") _C.v122yP("shimmer", 0.26, 0.09);
  }

function v123TDrawGlitterTwinkle(rgb, el, al) {
    if (al <= 0.01) return;
    _C.a.save();
    const t = el * 0.001;
    for (let k = 0; k < 28; k++) {
      const ang = k * 2.39996 + t * (0.06 + (k % 3) * 0.025);
      const ring = 0.52 + (((k * 37) % 100) / 100) * 0.44;
      const gx = _C.S / 2 + Math.cos(ang) * _C.S * 0.49 * ring;
      const gy = 224 + Math.sin(ang) * 225 * ring;
      // Keep center clear behind the card
      if (Math.abs(gx - _C.S / 2) < 66 && Math.abs(gy - 216) < 98) continue;
      const tw = 0.5 + 0.5 * Math.sin(t * (2.2 + (k % 5) * 0.7) + k * 1.7);
      const pa = al * tw * tw * 0.92;
      if (pa < 0.04) continue;
      const sz = 1.5 + (k % 4) * 1.15;
      _C.a.strokeStyle = "rgba(255,255,255," + pa.toFixed(3) + ")";
      _C.a.lineWidth = 1;
      _C.a.beginPath();
      _C.a.moveTo(gx - sz, gy);
      _C.a.lineTo(gx + sz, gy);
      _C.a.moveTo(gx, gy - sz);
      _C.a.lineTo(gx, gy + sz);
      _C.a.stroke();
      _C.a.fillStyle = v123TRGBA(rgb, pa * 0.85);
      _C.a.beginPath();
      _C.a.arc(gx, gy, sz * 0.42, 0, Math.PI * 2);
      _C.a.fill();
    }
    _C.a.restore();
  }

const V123I1_GLYPH_SRC = {
    A: "./assets/img_159.webp",
    B: "./assets/img_160.webp",
    C: "./assets/img_161.webp",
    D: "./assets/img_162.webp",
    E: "./assets/img_163.webp",
    F: "./assets/img_164.webp",
    G: "./assets/img_165.webp",
    H: "./assets/img_166.webp",
    I: "./assets/img_167.webp",
    J: "./assets/img_168.webp",
    K: "./assets/img_169.webp",
    L: "./assets/img_170.webp",
    M: "./assets/img_171.webp",
    N: "./assets/img_172.webp",
    O: "./assets/img_173.webp",
    P: "./assets/img_174.webp",
    Q: "./assets/img_175.webp",
    R: "./assets/img_176.webp",
    S: "./assets/img_177.webp",
    T: "./assets/img_178.webp",
    U: "./assets/img_179.webp",
    V: "./assets/img_180.webp",
    W: "./assets/img_181.webp",
    X: "./assets/img_182.webp",
    Y: "./assets/img_183.webp",
    Z: "./assets/img_184.webp",
    0: "./assets/img_185.webp",
    1: "./assets/img_186.webp",
    2: "./assets/img_187.webp",
    3: "./assets/img_188.webp",
    4: "./assets/img_189.webp",
    5: "./assets/img_190.webp",
    6: "./assets/img_191.webp",
    7: "./assets/img_192.webp",
    8: "./assets/img_193.webp",
    9: "./assets/img_194.webp",
    hash: "./assets/img_195_hash.webp",
    lp: "./assets/img_196_lp.webp",
    rp: "./assets/img_197_rp.webp",
    excl: "./assets/img_198_excl.webp",
    star: "./assets/img_199_star.webp",
    bar: "./assets/img_200_bar.webp",
  };

const V123I1_GLYPH_KEY = {
    A: "A",
    B: "B",
    C: "C",
    D: "D",
    E: "E",
    F: "F",
    G: "G",
    H: "H",
    I: "I",
    J: "J",
    K: "K",
    L: "L",
    M: "M",
    N: "N",
    O: "O",
    P: "P",
    Q: "Q",
    R: "R",
    S: "S",
    T: "T",
    U: "U",
    V: "V",
    W: "W",
    X: "X",
    Y: "Y",
    Z: "Z",
    0: "0",
    1: "1",
    2: "2",
    3: "3",
    4: "4",
    5: "5",
    6: "6",
    7: "7",
    8: "8",
    9: "9",
    "#": "hash",
    "(": "lp",
    ")": "rp",
    "!": "excl",
    "*": "star",
    "|": "bar",
  };

const V123I1_GLYPH = {};

for (const k in V123I1_GLYPH_SRC) {
    const im = new Image();
    im.src = V123I1_GLYPH_SRC[k];
    V123I1_GLYPH[k] = im;
  }

const V123I1_TINT = {};

const V123I1_CAP = 127;

function v123I1Glyph(ch, tint) {
    const k = V123I1_GLYPH_KEY[ch];
    if (!k) return null;
    const im = V123I1_GLYPH[k];
    if (!im || !im.complete || !im.naturalWidth) return null;
    if (!tint) return im;
    const ck = k + tint.join("");
    if (V123I1_TINT[ck]) return V123I1_TINT[ck];
    const cv = document.createElement("canvas");
    cv.width = im.naturalWidth;
    cv.height = im.naturalHeight;
    const g = cv.getContext("2d");
    const grd = g.createLinearGradient(0, 0, 0, cv.height);
    grd.addColorStop(0, tint[0]);
    grd.addColorStop(1, tint[1] || tint[0]);
    g.fillStyle = grd;
    g.fillRect(0, 0, cv.width, cv.height);
    g.globalCompositeOperation = "multiply";
    g.drawImage(im, 0, 0);
    g.globalCompositeOperation = "destination-in";
    g.drawImage(im, 0, 0);
    V123I1_TINT[ck] = cv;
    return cv;
  }

const V123I5_RAIN = [
    [255, 40, 40],
    [255, 140, 0],
    [255, 230, 0],
    [40, 210, 60],
    [30, 110, 255],
    [80, 40, 220],
    [170, 50, 240],
  ];

const V123I5_DIAG = {};

function v123I5Rain(u) {
    u = Math.max(0, Math.min(1, u)) * (V123I5_RAIN.length - 1);
    const i0 = Math.floor(u),
      i1 = Math.min(i0 + 1, V123I5_RAIN.length - 1),
      f = u - i0;
    return [0, 1, 2].map((q) => V123I5_RAIN[i0][q] * (1 - f) + V123I5_RAIN[i1][q] * f);
  }

function v123I1GlyphDiag(ch, p, idx) {
    const k = V123I1_GLYPH_KEY[ch];
    if (!k) return null;
    const im = V123I1_GLYPH[k];
    if (!im || !im.complete || !im.naturalWidth) return null;
    const ck = k + "|" + p.t + "|" + idx;
    if (V123I5_DIAG[ck]) return V123I5_DIAG[ck];
    // layout of the word in source pixels
    const gap = p.h * 0.11;
    let xs = [],
      tot = 0,
      n = 0;
    for (const c of p.t) {
      const kk = V123I1_GLYPH_KEY[c];
      const m = kk && V123I1_GLYPH[kk];
      if (c === " " || !m || !m.naturalWidth) {
        xs.push(null);
        continue;
      }
      const w = m.naturalWidth;
      if (n > 0) tot += gap / v123I1Scale(c, m, p.h);
      xs.push(tot);
      tot += w;
      n++;
    }
    const W = tot,
      H = im.naturalHeight,
      x0 = xs[idx];
    const cv = document.createElement("canvas");
    cv.width = im.naturalWidth;
    cv.height = H;
    const g = cv.getContext("2d");
    g.drawImage(im, 0, 0);
    const d = g.getImageData(0, 0, cv.width, H),
      px = d.data;
    const kx = 0.62,
      ky = 0.38; // diagonal: color changes with x and y
    for (let y = 0; y < H; y++)
      for (let x = 0; x < cv.width; x++) {
        const o = (y * cv.width + x) * 4;
        if (px[o + 3] === 0) continue;
        const u = kx * ((x0 + x) / Math.max(1, W - 1)) + ky * (y / Math.max(1, H - 1));
        const un = (u - ky * 0) / (kx + ky); // normalize so corners reach the ends
        const col = v123I5Rain(un);
        const v = Math.max(px[o], px[o + 1], px[o + 2]) / 255;
        const sat =
          (Math.max(px[o], px[o + 1], px[o + 2]) - Math.min(px[o], px[o + 1], px[o + 2])) /
          Math.max(1, Math.max(px[o], px[o + 1], px[o + 2]));
        const hi = Math.max(0, Math.min(1, (v - 0.93) / 0.07)) * Math.max(0, Math.min(1, (0.35 - sat) / 0.35));
        for (let q = 0; q < 3; q++) {
          let c = col[q] * Math.min(1, v / 0.92);
          c = c * (1 - 0.55 * hi) + 255 * 0.55 * hi;
          px[o + q] = Math.round(Math.max(0, Math.min(255, c)));
        }
      }
    g.putImageData(d, 0, 0);
    V123I5_DIAG[ck] = cv;
    return cv;
  }

function v123I1Scale(ch, im, h) {
    const ih = im.height || im.naturalHeight;
    if (ch === "|") return (h * 1.02) / ih;
    if (ch === "*") return (h * 0.62) / ih;
    return h / V123I1_CAP;
  }

function v123I1Measure(parts) {
    let w = 0,
      n = 0;
    for (const p of parts) {
      const gap = p.h * 0.11;
      for (const ch of p.t) {
        if (ch === " ") {
          w += p.h * 0.4;
          continue;
        }
        const k = V123I1_GLYPH_KEY[ch];
        const im = k && V123I1_GLYPH[k];
        if (!im || !im.naturalWidth) continue;
        const s = v123I1Scale(ch, im, p.h);
        if (n > 0) w += gap;
        w += (im.width || im.naturalWidth) * s;
        n++;
      }
    }
    return w;
  }

function v123I1Line(parts, cx, cyMid, alpha, maxW) {
    let w = v123I1Measure(parts);
    if (maxW && w > maxW) {
      const sh = maxW / w;
      parts = parts.map((p) => Object.assign({}, p, { h: p.h * sh }));
      w = v123I1Measure(parts);
    }
    let x = cx - w / 2,
      n = 0;
    const rec = { x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9, t: parts.map((p) => p.t).join(""), cx: cx };
    _C.a.save();
    if (alpha != null && alpha < 1) _C.a.globalAlpha = Math.max(0, alpha);
    _C.a.imageSmoothingEnabled = true;
    _C.a.imageSmoothingQuality = "high";
    for (const p of parts) {
      const gap = p.h * 0.11;
      for (const ch of p.t) {
        if (ch === " ") {
          x += p.h * 0.4;
          continue;
        }
        let im;
        if (p.rb && p.diag) {
          // idea1 v5: diagonal full-spectrum rainbow across the whole word, recoloring the generated glyphs
          const idx = p.t.indexOf(ch, (p._k = p._k || 0));
          p._k = idx + 1;
          im = v123I1GlyphDiag(ch, p, idx);
        } else if (p.rb) {
          // idea1 v4: rainbow across the part, recoloring the generated glyphs
          const RB = [
            [255, 150, 205],
            [255, 220, 130],
            [160, 240, 160],
            [120, 225, 235],
            [155, 175, 255],
            [215, 155, 255],
          ];
          const idx = p.t.indexOf(ch, (p._k = p._k || 0));
          p._k = idx + 1;
          const u = (p.t.length > 1 ? idx / (p.t.length - 1) : 0) * (RB.length - 1);
          const i0 = Math.floor(u),
            i1 = Math.min(i0 + 1, RB.length - 1),
            fr = u - i0;
          const mix = (q) => RB[i0][q] * (1 - fr) + RB[i1][q] * fr;
          const hx = (q) => Math.round(mix(q)).toString(16).padStart(2, "0");
          const top =
            "#" +
            [0, 1, 2]
              .map((q) =>
                Math.round(mix(q) + (255 - mix(q)) * 0.35)
                  .toString(16)
                  .padStart(2, "0"),
              )
              .join("");
          const bot = "#" + hx(0) + hx(1) + hx(2);
          im = v123I1Glyph(ch, [top, bot]);
        } else im = v123I1Glyph(ch, p.c);
        if (!im) continue;
        const iw = im.width || im.naturalWidth,
          ih = im.height || im.naturalHeight;
        const s = v123I1Scale(ch, im, p.h);
        if (n > 0) x += gap;
        const dw = iw * s,
          dh = ih * s;
        let y;
        if (ch === "*" || ch === "#" || ch === "(" || ch === ")" || ch === "|" || ch === "!") y = cyMid - dh / 2;
        else y = cyMid - p.h / 2;
        if (p.mid) y = cyMid - dh / 2;
        _C.M2(im, x, y, dw, dh);
        rec.x0 = Math.min(rec.x0, x);
        rec.x1 = Math.max(rec.x1, x + dw);
        rec.y0 = Math.min(rec.y0, y);
        rec.y1 = Math.max(rec.y1, y + dh);
        x += dw;
        n++;
      }
    }
    _C.a.restore();
    if (window.__i1log) {
      rec.alpha = alpha;
      window.__i1log.push(rec);
    }
  }

const V123I1_HEAD_Y = 88;

const V123I1_Y_RAR = 353.2,
    V123I1_Y_NAME = 377.2,
    V123I1_Y_ST = 401.2;

const V123I1_H_RAR = 15,
    V123I1_H_NAME = 13,
    V123I1_H_ST = 15,
    V123I1_H_CNT = 11;

const V123I1_RARCOL = {
    0: ["#ffffff", "#c8ccd4"],
    1: ["#c8f0ff", "#1e9cff"],
    2: ["#ecc8ff", "#9a2cf0"],
    3: ["#fff6b0", "#ffb800"],
  };

function v123Fx4Img(k, cx, cyMid, h, al) {
    const im = v123BImg(k);
    if (!im) return 0;
    const w = (h * im.naturalWidth) / im.naturalHeight;
    if (al != null && al < 1) {
      _C.a.save();
      _C.a.globalAlpha = Math.max(0, al);
      _C.M2(im, cx - w / 2, cyMid - h / 2, w, h);
      _C.a.restore();
    } else _C.M2(im, cx - w / 2, cyMid - h / 2, w, h);
    return w;
  }

function v123Fx4BackdropIn(revKey, rgb, el, al) {
    if (al <= 0.005) return;
    v123BDraw(revKey, 0, 0, _C.S, _C.X, al);
    v123TDrawGlitterTwinkle(rgb, el, al * 0.9);
  }

function v124WildDraw(x, y, w, h) {
    _C.a.save();
    v123TRR(_C.a, x, y, w, h, (30 / 512) * w);
    _C.a.clip();
    if (v124WildImgOk()) _C.M2(V124WILD_IMG, x, y, w, h);
    _C.a.restore();
  }

function v123TDrawV4(an, el) {
    v124ChoirFrame(an, el);
    const B = V123B,
      P = (v) => v / B.K,
      n = an.inputs.length;
    const xs = n === 2 ? [222, 372] : B.slotX;
    const rgb = V123T_RGB[an.out.r] || [255, 214, 94];
    const rc = V122_RC[an.out.r] || _C.tt;
    const green = [90, 240, 110];
    const topIdx = n === 2 ? 1 : 2;
    const targetCX = 360,
      slotCY = B.cy + B.sh / 2,
      midCY = 540; // 216 logical
    const finalW = 356,
      finalH = 534; // lush centerpiece card size (720-space)
    const revKey = "rev" + (an.out.r >= 0 && an.out.r <= 3 ? an.out.r : 1);

    // PHASE 1 (0..720ms): Collapse into slot 3 + selective fade of everything except the 5 cards
    if (el < 720) {
      _C.w.trDone = null;
      _C.w.trRevealCardY = null;
      const tk = Math.floor(el / 240);
      if (tk > an.ticks) {
        an.ticks = tk;
        _C.dt += 1;
      }
      const p = v123TEaseIO(el / 720);
      _C.M2(an.bgSnap, 0, 0, _C.S, _C.X);
      _C.a.fillStyle = "rgba(5,7,14," + (p * 0.97).toFixed(3) + ")";
      _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8);
      for (let i = 0; i < n; i++) {
        if (i === topIdx) continue;
        const sx = xs[i] + B.sw / 2,
          cx = sx + (targetCX - sx) * p;
        v123TDrawGlowAt(cx, slotCY, B.sw, B.sh, green, 0.78 * (1 - p * 0.45));
        v123TCardC(cx, slotCY, B.sw, B.sh, an.inputs[i].id, an.inputs[i].holo, 1 - p * 0.18);
      }
      const cTop = an.inputs[topIdx];
      const sxTop = xs[topIdx] + B.sw / 2,
        cxTop = sxTop + (targetCX - sxTop) * p;
      v123TDrawGlowAt(cxTop, slotCY, B.sw, B.sh, green, 0.92 + 0.12 * p);
      v123TCardC(cxTop, slotCY, B.sw, B.sh, cTop.id, cTop.holo, 1);
      return;
    }

    // PHASE 2 (720..1680ms): Center glide + tension-building anticipation shake
    if (el < 1680) {
      _C.w.trDone = null;
      _C.w.trRevealCardY = null;
      const tk = Math.floor((el - 720) / 220);
      if (tk + 3 > an.ticks && el < 1600) {
        an.ticks = tk + 3;
        _C.dt += 1;
      }
      _C.a.fillStyle = "rgb(5,7,14)";
      _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8);
      v123Fx4BackdropIn(
        an.wildSeq === "intro" ? "rev3" : revKey,
        rgb,
        el,
        0.55 * v123TEaseIO(v123TClamp((el - 1150) / 530)),
      );
      const gp = v123TEaseIO(v123TClamp((el - 720) / 420));
      const sp = v123TClamp((el - 960) / 640);
      const inPause = el >= 1610;
      const cyBase = slotCY + (midCY - slotCY) * gp;
      const wNow = B.sw + (finalW - B.sw) * gp,
        hNow = B.sh + (finalH - B.sh) * gp;
      const col = v123TLerpRGB(green, rgb, v123TEaseIO(v123TClamp((el - 780) / 820)));
      // Anticipation rattle: frequency & amplitude ramp up smoothly, then micro-pause snap!
      let jx = 0,
        jy = 0,
        rot = 0;
      if (sp > 0 && !inPause) {
        const env = Math.pow(sp, 1.25);
        const phase = (el - 960) * 0.036 * (1 + sp * 0.75);
        jx = Math.sin(phase) * (5 + 11 * env) * 0.5;
        jy = Math.cos(phase * 1.35) * (2 + 4 * env) * 0.5;
        rot = Math.sin(phase * 0.88) * (0.032 + 0.072 * env) * 0.5; // +-2 deg -> +-6 deg
      }
      const pulse = 0.88 + 0.24 * Math.sin(el * 0.028);
      // Growing rarity radial aura behind the shaking card
      _C.a.save();
      const ar = 65 + 115 * v123TEaseOut(v123TClamp((el - 720) / 900));
      const rg = _C.a.createRadialGradient(_C.S / 2, P(cyBase), 10, _C.S / 2, P(cyBase), ar);
      rg.addColorStop(0, v123TRGBA(col, 0.48 * pulse * (0.3 + 0.7 * sp)));
      rg.addColorStop(0.55, v123TRGBA(col, 0.16 * sp));
      rg.addColorStop(1, "rgba(0,0,0,0)");
      _C.a.fillStyle = rg;
      _C.a.beginPath();
      _C.a.arc(_C.S / 2, P(cyBase), ar, 0, Math.PI * 2);
      _C.a.fill();
      _C.a.restore();
      // Rising anticipation glitter sparks in target rarity color
      if (sp > 0.08) {
        _C.a.save();
        for (let k = 0; k < 16; k++) {
          const pSpark = (el * 0.0009 + k * 0.17) % 1;
          const sx0 = _C.S / 2 + Math.sin(k * 4.1) * 85 * (0.5 + 0.5 * pSpark);
          const sy0 = P(cyBase) + 95 - pSpark * 210;
          const sa = (1 - Math.abs(pSpark * 2 - 1)) * sp * 0.85;
          _C.a.fillStyle = k % 3 === 0 ? "rgba(255,255,255," + sa.toFixed(3) + ")" : v123TRGBA(col, sa);
          _C.a.beginPath();
          _C.a.arc(sx0, sy0, 1.2 + (k % 3) * 0.6, 0, Math.PI * 2);
          _C.a.fill();
        }
        _C.a.restore();
      }
      // Draw shaking card + intensifying rarity glow
      const cTop = an.inputs[topIdx];
      _C.a.save();
      _C.a.translate(P(targetCX + jx), P(cyBase + jy));
      _C.a.rotate(rot);
      const gl = v123TGlowCanvas(Math.round(wNow), Math.round(hNow), col);
      _C.a.save();
      _C.a.globalAlpha = Math.min(1, 0.85 + 0.35 * sp * pulse);
      _C.M2(gl.cv, -P(wNow / 2 + gl.pad), -P(hNow / 2 + gl.pad), P(gl.cv.width), P(gl.cv.height));
      _C.a.restore();
      v123TRR(_C.a, -P(wNow / 2), -P(hNow / 2), P(wNow), P(hNow), P((30 / 512) * wNow));
      _C.a.clip();
      _C.A2(-P(wNow / 2), -P(hNow / 2), P(wNow), P(hNow), cTop.id, cTop.holo);
      _C.a.restore();
      return;
    }

    // PHASE 3 (1680..2280ms): 3D horizontal flip + exact rarity sound cue at midpoint + backdrop bloom
    if (el < 2280) {
      _C.w.trDone = null;
      _C.w.trRevealCardY = null;
      const fp = v123TClamp((el - 1680) / 600);
      const ang = fp * Math.PI;
      const cosA = Math.cos(ang),
        sinA = Math.sin(ang);
      const faceUp = fp >= 0.5;
      if (faceUp && !an.sndRev && an.wildSeq !== "intro") v123TRaritySound(an);
      _C.a.fillStyle = "rgb(5,7,14)";
      _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8);
      // fx4fix: glitter backdrop keeps building through the flip instead of a plain dark field + flat color flash
      const bgAl = 0.55 + 0.45 * v123TEaseIO(fp);
      v123Fx4BackdropIn(an.wildSeq === "intro" ? "rev3" : revKey, rgb, el, bgAl);
      const liftY = -16 * sinA;
      const scaleX = Math.max(0.03, Math.abs(cosA));
      const scaleY = 1 + 0.035 * sinA;
      const cyNow = midCY + liftY;
      // Soft rarity glow behind flipping card
      _C.a.save();
      const rg = _C.a.createRadialGradient(_C.S / 2, P(cyNow), 14, _C.S / 2, P(cyNow), 150);
      rg.addColorStop(0, v123TRGBA(rgb, 0.52));
      rg.addColorStop(0.55, v123TRGBA(rgb, 0.18));
      rg.addColorStop(1, "rgba(0,0,0,0)");
      _C.a.fillStyle = rg;
      _C.a.beginPath();
      _C.a.arc(_C.S / 2, P(cyNow), 150, 0, Math.PI * 2);
      _C.a.fill();
      _C.a.restore();
      // 3D scaled card
      _C.a.save();
      _C.a.translate(P(targetCX), P(cyNow));
      _C.a.scale(scaleX, scaleY);
      const gl = v123TGlowCanvas(finalW, finalH, rgb);
      _C.M2(gl.cv, -P(finalW / 2 + gl.pad), -P(finalH / 2 + gl.pad), P(gl.cv.width), P(gl.cv.height));
      v123TRR(_C.a, -P(finalW / 2), -P(finalH / 2), P(finalW), P(finalH), P((30 / 512) * finalW));
      _C.a.clip();
      if (!faceUp) {
        if (an.wildSeq === "reveal") v124WildDraw(-P(finalW / 2), -P(finalH / 2), P(finalW), P(finalH));
        else {
          const cTop = an.inputs[topIdx];
          _C.A2(-P(finalW / 2), -P(finalH / 2), P(finalW), P(finalH), cTop.id, cTop.holo);
        }
      } else if (an.wildSeq === "intro") {
        v124WildDraw(-P(finalW / 2), -P(finalH / 2), P(finalW), P(finalH));
      } else {
        _C.A2(-P(finalW / 2), -P(finalH / 2), P(finalW), P(finalH), an.out.id, an.out.holo);
        if (an.out.holo) _C.k1(P(finalW), P(finalH));
      }
      // Specular sheen sweep across the turning card face
      const shX = (-0.8 + fp * 1.6) * P(finalW);
      const sg = _C.a.createLinearGradient(shX - 28, -P(finalH / 2), shX + 28, P(finalH / 2));
      sg.addColorStop(0, "rgba(255,255,255,0)");
      sg.addColorStop(0.5, "rgba(255,255,255," + (0.26 * sinA).toFixed(3) + ")");
      sg.addColorStop(1, "rgba(255,255,255,0)");
      _C.a.fillStyle = sg;
      _C.a.fillRect(-P(finalW / 2), -P(finalH / 2), P(finalW), P(finalH));
      _C.a.restore();
      return;
    }

    // v124 wildcard sequence: the Click Here wildcard is born and waits for a tap anywhere on the card
    if (an.wildSeq === "intro") {
      an.wildBorn = !0;
      v123BDraw("rev3", 0, 0, _C.S, _C.X);
      v123TDrawGlitterTwinkle(rgb, el, 1);
      const wbFade = v123TEaseIO(v123TClamp((el - 2280) / 560));
      const wbBob = (el - 2280) * 0.001;
      const wbY = Math.sin(wbBob * 2.7) * 8.0;
      const wbSc = 1 + Math.sin(wbBob * 2.7 - 0.55) * 0.015;
      const wbCY = midCY + wbY;
      _C.a.save();
      _C.a.globalAlpha = wbFade;
      const wg = _C.a.createRadialGradient(_C.S / 2, P(wbCY), 18, _C.S / 2, P(wbCY), 155);
      wg.addColorStop(0, v123TRGBA(rgb, 0.42));
      wg.addColorStop(0.55, v123TRGBA(rgb, 0.14));
      wg.addColorStop(1, "rgba(0,0,0,0)");
      _C.a.fillStyle = wg;
      _C.a.beginPath();
      _C.a.arc(_C.S / 2, P(wbCY), 155, 0, Math.PI * 2);
      _C.a.fill();
      _C.a.restore();
      _C.a.save();
      _C.a.translate(P(targetCX), P(wbCY));
      _C.a.scale(wbSc, wbSc);
      const wgl = v123TGlowCanvas(finalW, finalH, rgb);
      _C.a.save();
      _C.a.globalAlpha = 0.82 + 0.18 * Math.sin(wbBob * 2.7);
      _C.M2(wgl.cv, -P(finalW / 2 + wgl.pad), -P(finalH / 2 + wgl.pad), P(wgl.cv.width), P(wgl.cv.height));
      _C.a.restore();
      v124WildDraw(-P(finalW / 2), -P(finalH / 2), P(finalW), P(finalH));
      _C.a.restore();
      _C.w.trWildBorn = {
        x: P(targetCX - (finalW * wbSc) / 2),
        y: P(wbCY - (finalH * wbSc) / 2),
        w: P(finalW * wbSc),
        h: P(finalH * wbSc),
      };
      _C.w.trDone = null;
      return;
    }
    // PHASE 4 (2280ms+): Living Centerpiece Reveal over generated glowing-glitter backdrop + alive bounce!
    if (!an.sndRev) v123TRaritySound(an);
    v123BDraw(revKey, 0, 0, _C.S, _C.X);
    v123TDrawGlitterTwinkle(rgb, el, 1);
    // fx4fade: the reveal scene (shadow, aura, text, button) fades in by transparency over the kept glitter backdrop
    const fx4Fade = v123TEaseIO(v123TClamp((el - 2280) / 560));
    const tBob = (el - 2280) * 0.001;
    const bobY = Math.sin(tBob * 2.7) * 8.0; // smooth +-8px vertical bounce (720-space)
    const bobSc = 1 + Math.sin(tBob * 2.7 - 0.55) * 0.015; // subtle +-1.5% living breath
    const cyNow = midCY + bobY;
    _C.w.trRevealCardY = Math.round(cyNow);

    // idea1 v2: shadow underneath the card removed (user request 8:05 AM ET)

    // Soft living rarity aura behind the card
    _C.a.save();
    _C.a.globalAlpha = fx4Fade;
    const ag = _C.a.createRadialGradient(_C.S / 2, P(cyNow), 18, _C.S / 2, P(cyNow), 155);
    ag.addColorStop(0, v123TRGBA(rgb, 0.42));
    ag.addColorStop(0.55, v123TRGBA(rgb, 0.14));
    ag.addColorStop(1, "rgba(0,0,0,0)");
    _C.a.fillStyle = ag;
    _C.a.beginPath();
    _C.a.arc(_C.S / 2, P(cyNow), 155, 0, Math.PI * 2);
    _C.a.fill();
    _C.a.restore();

    // Header (idea1: moved down to sit just above the card top)
    _C.a.save();
    _C.a.globalAlpha = fx4Fade;
    const fx4hk = an.isWild ? "fx4txt_wildcard" : "fx4txt_upgraded";
    if (v123BImg(fx4hk)) v123Fx4Img(fx4hk, _C.S / 2, V123I1_HEAD_Y, an.isWild ? 34 : 31);
    else
      _C.G(
        an.isWild ? "WILDCARD HOLO!" : "UPGRADED CARD!",
        _C.S / 2,
        V123I1_HEAD_Y - 4,
        2,
        an.out.holo ? "rgb(127,227,255)" : rc,
        fx4Fade,
        "T",
      );
    _C.a.globalAlpha = fx4Fade;

    // Living bouncing centerpiece card with rarity glow
    _C.a.globalAlpha = 1; // card stays fully visible; only the reveal overlays fade in
    _C.a.save();
    _C.a.translate(P(targetCX), P(cyNow));
    _C.a.scale(bobSc, bobSc);
    const gl = v123TGlowCanvas(finalW, finalH, rgb);
    _C.a.save();
    _C.a.globalAlpha = 0.82 + 0.18 * Math.sin(tBob * 2.7);
    _C.M2(gl.cv, -P(finalW / 2 + gl.pad), -P(finalH / 2 + gl.pad), P(gl.cv.width), P(gl.cv.height));
    _C.a.restore();
    v123TRR(_C.a, -P(finalW / 2), -P(finalH / 2), P(finalW), P(finalH), P((30 / 512) * finalW));
    _C.a.clip();
    _C.A2(-P(finalW / 2), -P(finalH / 2), P(finalW), P(finalH), an.out.id, an.out.holo);
    if (an.out.holo) _C.k1(P(finalW), P(finalH));
    _C.a.restore();

    _C.a.save();
    _C.a.globalAlpha = fx4Fade;
    // idea1: bottom info block, one generated glyph font; order: rarity, card number + name, status (+ counts)
    {
      const RN = String(V122_RN[an.out.r] || "").toUpperCase();
      const rarTint = V123I1_RARCOL[an.out.r] || null; // idea1 v3: holo rarity word keeps its own rarity color
      const rp = [];
      rp.push({ t: RN, h: V123I1_H_RAR, c: rarTint });
      if (an.out.holo) {
        rp.push({ t: " ", h: V123I1_H_RAR, c: null });
        rp.push({ t: "HOLO", h: V123I1_H_RAR, c: ["#ffd6ee", "#ff4fae"], rb: true, diag: true });
      } // idea1 v5: asterisks removed, one space, diagonal full-spectrum rainbow // idea1 v4: rainbow HOLO // idea1 v3: holo marker pink
      v123I1Line(rp, _C.S / 2, V123I1_Y_RAR, fx4Fade, _C.S - 24);
      const nm = "#" + String(an.out.id).padStart(3, "0") + " " + String(an.out.name).toUpperCase();
      v123I1Line([{ t: nm, h: V123I1_H_NAME, c: null }], _C.S / 2, V123I1_Y_NAME, fx4Fade, _C.S - 20);
      const stTxt = an.isNew ? "NEW CARD!" : an.isNewHolo ? "NEW HOLO!" : "DUPLICATE";
      const stTint = an.isNew || an.isNewHolo ? ["#e6ff8a", "#7cf00e"] : ["#bffff6", "#00d2c0"]; // idea1 v3: DUPLICATE teal
      const parts = [{ t: stTxt, h: V123I1_H_ST, c: stTint }];
      if (!an.isNew && an.isNewHolo) {
        // idea1 v2: duplicate shows only "DUPLICATE", centered
        const suf = " (OWN X" + an.nowTotal + ")";
        parts.push({ t: suf, h: V123I1_H_CNT, c: ["#ffffff", "#c9d6e6"], mid: true });
      }
      v123I1Line(parts, _C.S / 2, V123I1_Y_ST, fx4Fade, _C.S - 16);
    }

    // Generated-image COLLECT & CONTINUE button (centered at x=360.0)
    const bx = 120,
      by = 1072,
      bw = 480,
      bh = 64;
    _C.a.globalAlpha = fx4Fade;
    v123BDraw("btnTrade", P(bx), P(by), P(bw), P(bh), fx4Fade);
    v123TText("COLLECT & CONTINUE", bx, by, bw, bh, 22, "SIL", "rgb(228,248,232)", bw - 24);
    _C.a.restore();
    _C.w.trDone = { x: P(bx), y: P(by), w: P(bw), h: P(bh), lab: "COLLECT & CONTINUE" };
  }

function v122TrDrawAnim() {
    const an = _C.v122Tr.anim;
    if (!an.fx) an.fx = _C.v122Tr.fx || 4;
    if (!an.bgSnap) an.bgSnap = v123TMakeSnap();
    const el = performance.now() - an.t0;
    const B = V123B,
      P = (v) => v / B.K,
      n = an.inputs.length;
    const xs = n === 2 ? [222, 372] : B.slotX;
    const rgb = V123T_RGB[an.out.r] || [255, 214, 94];
    const green = [90, 240, 110];
    const topIdx = n === 2 ? 1 : 2;
    const targetCX = 360,
      slotCY = B.cy + B.sh / 2,
      midCY = 224 * B.K;

    // === FX 1: Collapse into Slot 3 + Screen Pull-In + Flash Reveal (~1.6s) ===
    if (an.fx === 1) {
      if (el < 1180) {
        _C.w.trDone = null;
        const tk = Math.floor(el / 210);
        if (tk > an.ticks && el < 1050) {
          an.ticks = tk;
          _C.dt += 1;
        }
        if (el < 450) {
          const p = v123TEaseIO(el / 450);
          _C.M2(an.bgSnap, 0, 0, _C.S, _C.X);
          for (let i = 0; i < n; i++) {
            if (i === topIdx) continue;
            const sx = xs[i] + B.sw / 2,
              cx = sx + (targetCX - sx) * p;
            v123TDrawGlowAt(cx, slotCY, B.sw, B.sh, green, 0.8 * (1 - p * 0.4));
            v123TCardC(cx, slotCY, B.sw, B.sh, an.inputs[i].id, an.inputs[i].holo, 1 - p * 0.15);
          }
          const cTop = an.inputs[topIdx];
          const sxTop = xs[topIdx] + B.sw / 2,
            cxTop = sxTop + (targetCX - sxTop) * p;
          v123TDrawGlowAt(cxTop, slotCY, B.sw, B.sh, green, 0.9 + 0.3 * p);
          v123TCardC(cxTop, slotCY, B.sw, B.sh, cTop.id, cTop.holo, 1);
        } else {
          const p = v123TClamp((el - 450) / 600),
            ep = v123TEaseIn(p),
            eo = v123TEaseIO(p);
          _C.a.fillStyle = "rgb(6,8,16)";
          _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8);
          const scBg = Math.max(0.01, 1 - ep * 0.98);
          _C.a.save();
          _C.a.translate(P(targetCX), P(slotCY));
          _C.a.rotate(ep * 0.28);
          _C.a.scale(scBg, scBg);
          _C.a.globalAlpha = Math.max(0, 1 - ep * 1.05);
          _C.M2(an.bgSnap, -P(targetCX), -P(slotCY), _C.S, _C.X);
          _C.a.restore();
          _C.a.save();
          for (let k = 0; k < 12; k++) {
            const ang = k * ((Math.PI * 2) / 12) + p * 2.6;
            const r1 = (1 - p) * 220 + 18,
              r2 = r1 + 48 * (1 - p * 0.5);
            _C.a.strokeStyle = v123TRGBA(rgb, 0.55 * p);
            _C.a.lineWidth = 1.5;
            _C.a.beginPath();
            _C.a.moveTo(P(targetCX) + Math.cos(ang) * P(r1), P(slotCY) + Math.sin(ang) * P(r1));
            _C.a.lineTo(P(targetCX) + Math.cos(ang) * P(r2), P(slotCY) + Math.sin(ang) * P(r2));
            _C.a.stroke();
          }
          _C.a.restore();
          const cyNow = slotCY + (midCY - slotCY) * eo;
          const scCard = 1 + 0.35 * eo;
          const col = v123TLerpRGB(green, rgb, eo);
          v123TDrawGlowAt(targetCX, cyNow, B.sw * scCard, B.sh * scCard, col, 1);
          v123TCardC(targetCX, cyNow, B.sw * scCard, B.sh * scCard, an.inputs[topIdx].id, an.inputs[topIdx].holo, 1);
          if (el >= 1050) {
            if (!an.sndFlash) {
              an.sndFlash = !0;
              _C.dt += 1;
              _C.U("coin", 0.85);
            }
            v123TDrawFlash(rgb, (el - 1050) / 130, an.out.holo);
          }
        }
        return;
      }
      v123TDrawRevealStage(an, el, 1180, true);
      if (el < 1600) v123TDrawFlash(rgb, 1 - (el - 1180) / 420, an.out.holo);
      return;
    }

    // === FX 2: Synchronized Glow-Up + Flash Burst (~1.35s) ===
    if (an.fx === 2) {
      if (el < 820) {
        _C.w.trDone = null;
        const tk = Math.floor(el / 170);
        if (tk > an.ticks && el < 700) {
          an.ticks = tk;
          _C.dt += 1;
        }
        const p = v123TClamp(el / 700);
        _C.M2(an.bgSnap, 0, 0, _C.S, _C.X);
        _C.a.fillStyle = "rgba(4,8,12," + (p * 0.42).toFixed(3) + ")";
        _C.a.fillRect(0, 0, _C.S, _C.X);
        const col = v123TLerpRGB(green, rgb, v123TEaseIn(p));
        const pulse = 0.75 + 0.25 * Math.sin(el * 0.028 * (1 + p * 1.6));
        const shake = p > 0.55 ? (p - 0.55) * 9 : 0;
        const sc = 1 + 0.12 * v123TEaseIn(p);
        for (let i = 0; i < n; i++) {
          const c = an.inputs[i];
          const cx = xs[i] + B.sw / 2 + (shake ? Math.sin(el * 0.09 + i * 2.1) * shake : 0);
          const cy = slotCY + (shake ? Math.cos(el * 0.11 + i * 1.7) * shake : 0);
          _C.a.save();
          const rad = P(95 * (0.6 + p * 0.8));
          const rg = _C.a.createRadialGradient(P(cx), P(cy), 6, P(cx), P(cy), rad);
          rg.addColorStop(0, v123TRGBA(col, 0.65 * p * pulse));
          rg.addColorStop(1, "rgba(0,0,0,0)");
          _C.a.fillStyle = rg;
          _C.a.beginPath();
          _C.a.arc(P(cx), P(cy), rad, 0, Math.PI * 2);
          _C.a.fill();
          _C.a.restore();
          v123TDrawGlowAt(cx, cy, B.sw * sc, B.sh * sc, col, 0.85 + 0.35 * pulse);
          v123TCardC(cx, cy, B.sw * sc, B.sh * sc, c.id, c.holo, 1);
        }
        if (el >= 700) {
          if (!an.sndFlash) {
            an.sndFlash = !0;
            _C.dt += 1;
            _C.U("coin", 0.85);
          }
          v123TDrawFlash(rgb, (el - 700) / 120, an.out.holo);
        }
        return;
      }
      v123TDrawRevealStage(an, el, 820, true);
      if (el < 1350) {
        const bp = (el - 820) / 530;
        _C.a.save();
        for (let r = 0; r < 2; r++) {
          const rad = 24 + bp * (190 + r * 65);
          _C.a.strokeStyle = v123TRGBA(rgb, (1 - bp) * 0.75);
          _C.a.lineWidth = 3 - bp * 2;
          _C.a.beginPath();
          _C.a.arc(_C.S / 2, 224, rad, 0, Math.PI * 2);
          _C.a.stroke();
        }
        for (let k = 0; k < 20; k++) {
          const ang = k * ((Math.PI * 2) / 20) + 0.2;
          const dist = 20 + v123TEaseOut(bp) * (140 + (k % 3) * 35);
          _C.a.fillStyle = k % 2 ? "rgba(255,255,255," + (1 - bp).toFixed(3) + ")" : v123TRGBA(rgb, 1 - bp);
          _C.a.beginPath();
          _C.a.arc(_C.S / 2 + Math.cos(ang) * dist, 224 + Math.sin(ang) * dist, 2.5 * (1 - bp * 0.6), 0, Math.PI * 2);
          _C.a.fill();
        }
        _C.a.restore();
        v123TDrawFlash(rgb, Math.max(0, 1 - bp * 1.45), an.out.holo);
      }
      return;
    }

    // === FX 3: Quick Fade to Dark + 5-Card Droplet Merge (~1.75s) ===
    if (an.fx === 3) {
      if (el < 1360) {
        _C.w.trDone = null;
        const tk = Math.floor(el / 220);
        if (tk > an.ticks && el > 280 && el < 1250) {
          an.ticks = tk;
          _C.dt += 1;
        }
        if (el < 300) {
          const p = v123TEaseOut(el / 300);
          _C.M2(an.bgSnap, 0, 0, _C.S, _C.X);
          for (let i = 0; i < n; i++) {
            const cx = xs[i] + B.sw / 2;
            v123TDrawGlowAt(cx, slotCY, B.sw, B.sh, green, 0.9);
            v123TCardC(cx, slotCY, B.sw, B.sh, an.inputs[i].id, an.inputs[i].holo, 1);
          }
          _C.a.fillStyle = "rgba(6,8,16," + p.toFixed(3) + ")";
          _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8);
        } else {
          const p = v123TClamp((el - 300) / 950),
            eo = v123TEaseIO(p);
          _C.a.fillStyle = "rgb(6,8,16)";
          _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8);
          const col = v123TLerpRGB(green, rgb, eo);
          const coreR = 12 + eo * 74;
          _C.a.save();
          const cg = _C.a.createRadialGradient(_C.S / 2, 224, 2, _C.S / 2, 224, coreR);
          cg.addColorStop(0, "rgba(255,255,255," + (0.25 + 0.7 * eo).toFixed(3) + ")");
          cg.addColorStop(0.5, v123TRGBA(col, 0.2 + 0.6 * eo));
          cg.addColorStop(1, "rgba(0,0,0,0)");
          _C.a.fillStyle = cg;
          _C.a.beginPath();
          _C.a.arc(_C.S / 2, 224, coreR, 0, Math.PI * 2);
          _C.a.fill();
          _C.a.restore();
          const dist = (1 - v123TEaseIn(p)) * 230;
          for (let i = 0; i < n; i++) {
            const ang = (i / n) * Math.PI * 2 - Math.PI / 2 + eo * Math.PI * 1.35;
            const cx = 360 + Math.cos(ang) * dist,
              cy = midCY + Math.sin(ang) * dist;
            if (p > 0.2) {
              const dp = v123TClamp((p - 0.2) / 0.8);
              _C.a.save();
              const dr = P(48 + dp * 30);
              const dg = _C.a.createRadialGradient(P(cx), P(cy), 3, P(cx), P(cy), dr);
              dg.addColorStop(0, "rgba(255,255,255," + (0.55 * dp).toFixed(3) + ")");
              dg.addColorStop(0.5, v123TRGBA(col, 0.65 * dp));
              dg.addColorStop(1, "rgba(0,0,0,0)");
              _C.a.fillStyle = dg;
              _C.a.beginPath();
              _C.a.arc(P(cx), P(cy), dr, 0, Math.PI * 2);
              _C.a.fill();
              _C.a.strokeStyle = v123TRGBA(col, 0.45 * dp * (1 - dp * 0.3));
              _C.a.lineWidth = 4 + dp * 8;
              _C.a.lineCap = "round";
              _C.a.beginPath();
              _C.a.moveTo(P(cx), P(cy));
              _C.a.lineTo(_C.S / 2, 224);
              _C.a.stroke();
              _C.a.restore();
            }
            const cardSc = 1 - v123TEaseIn(p) * 0.55;
            const cardAl = v123TClamp(1 - (p - 0.65) / 0.35);
            if (cardAl > 0.02)
              v123TCardC(
                cx,
                cy,
                B.sw * cardSc,
                B.sh * cardSc,
                an.inputs[i].id,
                an.inputs[i].holo,
                cardAl,
                ang + Math.PI / 2,
              );
          }
          if (el >= 1250) {
            if (!an.sndFlash) {
              an.sndFlash = !0;
              _C.dt += 1;
              _C.U("coin", 0.85);
            }
            v123TDrawFlash(rgb, (el - 1250) / 110, an.out.holo);
          }
        }
        return;
      }
      v123TDrawRevealStage(an, el, 1360, true);
      if (el < 1750) v123TDrawFlash(rgb, 1 - (el - 1360) / 390, an.out.holo);
      return;
    }

    // === FX 4 (V4): Slowed-down Collapse + Selective Fade + Shake + 3D Flip + Generated Glitter Backdrop + Alive Bounce ===
    v123TDrawV4(an, el);
  }

function v122TrTap(t, e) {
    const mc = () => {
      _C.dt += 1;
      _C.Cr("mouse", 0.9);
      (_C.R.v121snd = _C.R.v121snd || []).push("mouse:trader");
    };
    if (_C.v122Tr.anim && !_C.v122Tr.wildOpen) {
      const an = _C.v122Tr.anim;
      if (an.wildSeq === "intro") {
        if (an.wildBorn && _C.w.trWildBorn && e(_C.w.trWildBorn, 2)) {
          mc();
          _C.v122Tr.wildOpen = !0;
          _C.v122Tr.wildPage = 0;
          _C.v122Tr.wildPick = null;
          _C.v122Tr.wpInspect = null;
          _C.v122Tr.wildScroll = 0;
          _C.v122Tr.wildFilter = "all";
          an.wildBornTap = performance.now();
        }
        return !0;
      }
      if (_C.w.trDone && e(_C.w.trDone, 2)) {
        mc();
        _C.v122Tr.anim = null;
        return !0;
      }
      return !0;
    }
    if (_C.v122Tr.wildOpen) {
      if (_C.v124WPInspectOn()) {
        if (e(_C.w.wpThis, 0)) {
          mc();
          const id = _C.v122Tr.wpInspect;
          _C.v122Tr.wildPick = id;
          _C.v122Tr.wpInspect = null;
          if (_C.v122Tr.anim && _C.v122Tr.anim.wildSeq === "intro") v124WildChoose(id);
          else v122TrRun(id);
          return !0;
        }
        if (e(_C.w.wpRepick, 0)) {
          mc();
          _C.v122Tr.wpInspect = null;
          _C.v122Tr.wildPick = null;
          return !0;
        }
        return !0;
      }
      for (const tb of _C.w.trWildTabs || [])
        if (e(tb, 0)) {
          mc();
          _C.v122Tr.wildFilter = _C.v122Tr.wildFilter === tb.id ? "all" : tb.id;
          _C.v122Tr.wildScroll = 0;
          return !0;
        }
      if (_C.w.wpGrid && e(_C.w.wpGrid, 0)) {
        for (const c of _C.w.trWildCards || [])
          if (e(c, 0)) {
            mc();
            _C.v122Tr.wildPick = c.id;
            _C.v122Tr.wpInspect = c.id;
            _C.ciYaw = 0;
            _C.ciPitch = 0;
            _C.ciDrag = null;
            return !0;
          }
      }
      return !0;
    }
    if (_C.w.trMode && e(_C.w.trMode, 0)) {
      mc();
      _C.v122Tr.fx = ((_C.v122Tr.fx || 4) % 4) + 1;
      return !0;
    }
    if (e(_C.w.trClear, 0)) {
      mc();
      _C.v122Tr.slots = [];
      return !0;
    }
    if (e(_C.w.trGo, 0)) {
      mc();
      const sl = _C.v122Tr.slots,
        sr = sl.length ? sl[0].r : -1,
        need = sr === 3 ? 2 : 5;
      if (sl.length !== need) {
        v122TrMsg("ADD " + (need - sl.length) + " MORE " + (sr >= 0 ? V122_RN[sr] : "CARDS"));
        return !0;
      }
      if (sr === 3) {
        v124WildBegin();
        return !0;
      }
      v122TrRun();
      return !0;
    }
    for (const tb of _C.w.trTabs || [])
      if (e(tb, 0)) {
        mc();
        const sr = _C.v122Tr.slots.length ? _C.v122Tr.slots[0].r : -1;
        if (sr >= 0) {
          if (tb.f !== sr) v122TrMsg("LOCKED TO " + V122_RN[sr] + " - CLEAR TO SWITCH");
          return !0;
        }
        _C.v122Tr.filter = tb.f >= 0 && _C.v122Tr.filter === tb.f ? -1 : tb.f;
        _C.v122Tr.scroll = 0;
        return !0;
      }
    for (const s of _C.w.trSlots || [])
      if (e(s, 0) && _C.v122Tr.slots[s.i]) {
        mc();
        _C.v122Tr.slots.splice(s.i, 1);
        return !0;
      }
    if (_C.w.trGrid && e(_C.w.trGrid, 0)) {
      for (const c of _C.w.trCards || [])
        if (e(c, 0)) {
          mc();
          if (c.missing) {
            v122TrMsg("NOT COLLECTED YET");
            return !0;
          }
          if (c.locked) {
            v122TrMsg("MATCH SLOT RARITY OR CLEAR");
            return !0;
          }
          const need = c.r === 3 ? 2 : 5;
          if (_C.v122Tr.slots.length >= need) {
            v122TrMsg("SLOTS FULL - TAP TRADE UP");
            return !0;
          }
          let wantHolo = false;
          if (c.holoBox) {
            const k = V123B.K,
              hb = { x: c.holoBox[0] / k, y: c.holoBox[1] / k, w: c.holoBox[2] / k, h: c.holoBox[3] / k };
            if (e(hb, 0)) wantHolo = true;
          }
          let holo;
          if (wantHolo) {
            if (c.availH <= 0) {
              v122TrMsg("ALL HOLO COPIES ALREADY LOADED");
              return !0;
            }
            holo = true;
          } else if (c.availN > 0) holo = false;
          else if (c.availH > 0) holo = true;
          else {
            v122TrMsg("ALL COPIES ALREADY LOADED");
            return !0;
          }
          _C.v122Tr.slots.push({ id: c.id, holo, r: c.r, name: c.name });
          return !0;
        }
    }
    return !1;
  }

_C.v123TUT = { active: !1, snap: null, ls: null, wrap: !1 };

function v123TUTWrapStorage() {
    if (_C.v123TUT.wrap) return;
    _C.v123TUT.wrap = !0;
    const P = Storage.prototype,
      si = P.setItem,
      ri = P.removeItem,
      cl = P.clear;
    P.setItem = function (k, v) {
      if (_C.v123TUT.active && this === window.localStorage) return;
      return si.call(this, k, v);
    };
    P.removeItem = function (k) {
      if (_C.v123TUT.active && this === window.localStorage) return;
      return ri.call(this, k);
    };
    P.clear = function () {
      if (_C.v123TUT.active && this === window.localStorage) return;
      return cl.call(this);
    };
  }

function v123TUTLS() {
    const o = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        o[k] = localStorage.getItem(k);
      }
    } catch {}
    return o;
  }

function v123TUTestStart() {
    v123TUTWrapStorage();
    if (!_C.v123TUT.active) {
      _C.v123TUT.snap = _C.hn.slice();
      _C.v123TUT.ls = v123TUTLS();
      _C.v123TUT.active = !0;
    }
    const plan = [
      [0, 7, 20, 8],
      [1, 7, 20, 8],
      [2, 6, 15, 6],
      [3, 3, 10, 5],
    ];
    const test = [];
    for (const [r, cnt, n, h] of plan) {
      const list = _C.Ka.filter((c) => c.r === r).slice(0, cnt);
      for (const c of list) {
        for (let i = 0; i < n; i++) test.push({ id: c.id, name: c.name, r: c.r, album: c.album, holo: !1 });
        for (let i = 0; i < h; i++) test.push({ id: c.id, name: c.name, r: c.r, album: c.album, holo: !0 });
      }
    }
    _C.hn = test;
    _C.v122Tr.slots = [];
    _C.v122Tr.filter = -1;
    _C.v122Tr.scroll = 0;
    _C.v122Tr.anim = null;
    _C.v122Tr.wildOpen = !1;
    _C.v122Tr.wildPick = null;
    _C.v122Tr.msg = null;
    _C.K = null;
    _C.Le = "pc";
    _C.L = "pctrader";
    _C.Ut = null;
    _C.dt += 1;
    _C.Cr("mouse", 0.9);
    (_C.R.v121snd = _C.R.v121snd || []).push("mouse:trader");
    (_C.R.menu = _C.R.menu || []).push("dev trade-up test start");
  }

function v123TUTestEnd() {
    if (_C.v123TUT.snap) _C.hn = _C.v123TUT.snap;
    _C.v123TUT.active = !1;
    _C.v123TUT.snap = null;
    _C.v122Tr.slots = [];
    _C.v122Tr.anim = null;
    _C.v122Tr.wildOpen = !1;
    _C.v122Tr.wildPick = null;
    _C.Le = null;
    _C.L = "main";
    _C.K = { kind: "devmenu", f: _C.O };
    _C.Xn();
    (_C.R.menu = _C.R.menu || []).push("dev trade-up test end");
  }

function Tk() {
    M1("DATA");
    const t = (typeof _C.qs == "function" && _C.qs()) || "";
    (_C.G("MOVE-IN DATE", _C.S / 2, 52, 1.3, _C.tt, 1),
      _C.G(t || "\u2014", _C.S / 2, 68, 1.7, _C.Bn, 1),
      _C.G("LEVELS BEATEN", _C.S / 2, 96, 1.3, _C.tt, 1),
      _C.G("COMING SOON", _C.S / 2, 110, 1.3, _C.tt, 1),
      _C.G("BALLS DROPPED", _C.S / 2, 134, 1.3, _C.tt, 1),
      _C.G("COMING SOON", _C.S / 2, 148, 1.3, _C.tt, 1),
      _C.G("COLLECTED " + _C.up() + " / " + _C.Ka.length, _C.S / 2, 180, 1.5, _C.tt, 1),
      (_C.w.dataRows = []),
      _C.yp().forEach((e, n) => {
        const l = 202 + n * 30,
          o = 14,
          i = 260,
          c = 26,
          s = e.id !== "holo" && e.prog.n === e.prog.total;
        ((_C.a.fillStyle = "rgba(255,255,255,0.05)"), _C.a.fillRect(o, l, i, c));
        const f = e.name.toUpperCase().replace(/&/g, "AND"),
          u = e.id === "holo" ? String(e.prog.n) : e.prog.n + " / " + e.prog.total,
          d = 1.3;
        (_C.an(f, o + 8, l + 9, f.length > 20 ? 1.1 : d, _C.tt, 1),
          _C.an(u, o + i - 8 - _C.wt(u, _C.Tc(d)), l + 9, d, s ? _C.i0 : _C.tt, 1),
          _C.w.dataRows.push({ id: e.id, n: e.prog.n, total: e.prog.total, x: o, y: l, w: i, h: c }));
      }));
  }

function Rk() {
    M1("OTHER");
    const t = [
      ["how", "HOW TO PLAY"],
      ["set", "SETTINGS"],
      ["dev", "DEV"],
      ["led", "DESIGNER"],
    ];
    ((_C.w.otherRows = []),
      t.forEach((e, n) => {
        const l = 90 + n * 52,
          o = 24,
          i = 240,
          c = 42;
        ((_C.a.fillStyle = "rgba(255,255,255,0.05)"),
          _C.a.fillRect(o, l, i, c),
          (_C.a.strokeStyle = _C.tt),
          _C.a.strokeRect(o + 0.5, l + 0.5, i - 1, c - 1),
          _C.G(e[1], _C.S / 2, l + 16, 1.7, _C.tt, 1, "T", i - 12),
          _C.w.otherRows.push({ x: o, y: l, w: i, h: c, id: e[0], lab: e[1] }));
      }));
  }

_C.Nn = 0;

const Ek = { w: 1536, h: 2752 };
const pp = (288 * 2752) / (512 * 1536);
_C.Zc = { x: (288 - (512 * pp * 1536) / 2752) / 2, y: 0, w: (512 * pp * 1536) / 2752, h: 512 * pp };
const Pk = [
      [219, 387, 761, 793],
      [797, 387, 1352, 793],
      [219, 827, 761, 1243],
      [797, 827, 1352, 1243],
      [219, 1502, 761, 1914],
      [797, 1502, 1352, 1914],
      [219, 1946, 761, 2357],
      [797, 1946, 1352, 2357],
    ];

function Ks(t, e) {
    const n = _C.Zc.h / Ek.h;
    return { x: _C.Zc.x + t * n, y: _C.Zc.y + e * n };
  }

function Ok(t) {
    const e = Pk[t],
      n = _C.Ks(e[0], e[1]),
      l = _C.Ks(e[2], e[3]);
    return { x: n.x, y: n.y, w: l.x - n.x, h: l.y - n.y, i: t };
  }

function yp() {
    const t = _C.w1(),
      e = _C.x1.map((l) => ({
        id: l.id,
        name: l.name,
        list: l.cards.map((o) => {
          const c = _C.v122CardCounts(o);
          return { id: o, has: c.total > 0, n: c.n, h: c.h, total: c.total, holo: !1, src: _C.Kr(o) };
        }),
        prog: _C.uk(l),
      })),
      n = _C.Bg().map((l) => ({ id: l.id, has: !0, n: l.n, holo: !0, src: l.src }));
    return (e.push({ id: "holo", name: "HOLOS", list: n, prog: { n: n.reduce((l, o) => l + o.n, 0), total: 0 } }), e);
  }

function R2() {
    const t = [];
    for (const e of _C.yp()) {
      const n = Math.max(1, Math.ceil(e.list.length / 4));
      for (let l = 0; l < n; l++) t.push({ sec: e, p: l, n });
    }
    return t;
  }
})();
