// 2D fallback apartment painters (hallway, door, window, desk, stool, bulb, cat, buttons)
(function () {
  "use strict";
  const A = (window._YDTB_APT = window._YDTB_APT || {});

  A.blPt = blPt;
  A.buildRoom = buildRoom;
  A.drawCat = drawCat;
  A.drawCenteredButton = drawCenteredButton;
  A.drawWeatherButton = drawWeatherButton;

A.ctx = null;

A.drawQ = [];
A.shellQ = [];

let shellMode = false;

function pushPoly(pts, fill, stroke, lw, bias) {
  const cs = pts.map(A.camSpace);
  const clipped = A.clipNear(cs);
  if (clipped.length < 3) return;
  const sp = clipped.map(c => { const p = A.projC(c); return [p.x, p.y]; });
  const anyBehind = cs.some(c => c[2] < A.NEAR);
  const d = A.depthOf(pts) + (bias || 0);
  (shellMode ? A.shellQ : A.drawQ).push({
    d,
    fn: () => {
      A.ctx.beginPath();
      for (let i = 0; i < sp.length; i++) i ? A.ctx.lineTo(sp[i][0], sp[i][1]) : A.ctx.moveTo(sp[i][0], sp[i][1]);
      A.ctx.closePath();
      if (fill) { A.ctx.fillStyle = fill; A.ctx.fill(); }
      if (stroke) {
        A.ctx.strokeStyle = stroke; A.ctx.lineWidth = lw || 1; A.ctx.lineJoin = "round";
        if (!anyBehind) A.ctx.stroke();
        else {
          A.ctx.beginPath();
          for (let i = 0; i < cs.length; i++) {
            const a = cs[i], b = cs[(i + 1) % cs.length];
            if (a[2] < A.NEAR && b[2] < A.NEAR) continue;
            let pa = a, pb = b;
            if (a[2] < A.NEAR) { const t = (A.NEAR - a[2]) / (b[2] - a[2]); pa = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, A.NEAR]; }
            else if (b[2] < A.NEAR) { const t = (A.NEAR - b[2]) / (a[2] - b[2]); pb = [b[0] + (a[0] - b[0]) * t, b[1] + (a[1] - b[1]) * t, A.NEAR]; }
            const sa = A.projC(pa), sb = A.projC(pb);
            A.ctx.moveTo(sa.x, sa.y); A.ctx.lineTo(sb.x, sb.y);
          }
          A.ctx.stroke();
        }
      }
    }
  });
}

function pushLine3(a, b, stroke, lw, bias) {
  let ca = A.camSpace(a), cb = A.camSpace(b);
  if (ca[2] < A.NEAR && cb[2] < A.NEAR) return;
  if (ca[2] < A.NEAR) { const t = (A.NEAR - ca[2]) / (cb[2] - ca[2]); ca = [ca[0] + (cb[0] - ca[0]) * t, ca[1] + (cb[1] - ca[1]) * t, A.NEAR]; }
  else if (cb[2] < A.NEAR) { const t = (A.NEAR - cb[2]) / (ca[2] - cb[2]); cb = [cb[0] + (ca[0] - cb[0]) * t, cb[1] + (ca[1] - cb[1]) * t, A.NEAR]; }
  const pa = A.projC(ca), pb = A.projC(cb);
  const d = (ca[2] + cb[2]) / 2 + (bias || 0);
  (shellMode ? A.shellQ : A.drawQ).push({
    d,
    fn: () => {
      A.ctx.beginPath(); A.ctx.moveTo(pa.x, pa.y); A.ctx.lineTo(pb.x, pb.y);
      A.ctx.strokeStyle = stroke; A.ctx.lineWidth = lw || 1; A.ctx.lineCap = "round"; A.ctx.stroke();
    }
  });
}

function shade(rgb, k) {
  return "rgb(" + Math.round(A.clamp(rgb[0] * k, 0, 255)) + "," + Math.round(A.clamp(rgb[1] * k, 0, 255)) + "," + Math.round(A.clamp(rgb[2] * k, 0, 255)) + ")";
}

function rgba(rgb, a) {
  return "rgba(" + Math.round(A.clamp(rgb[0], 0, 255)) + "," + Math.round(A.clamp(rgb[1], 0, 255)) + "," + Math.round(A.clamp(rgb[2], 0, 255)) + "," + a.toFixed(3) + ")";
}

function wallQuad(a, b, y1, y2) { return [[a[0], y1, a[1]], [b[0], y1, b[1]], [b[0], y2, b[1]], [a[0], y2, a[1]]]; }

function wallPt(a, b, u, y, off) {
  const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz) || 1;
  // inward normal for CCW room walls
  const nx = -dz / len, nz = dx / len;
  return [a[0] + dx * u + nx * (off || 0), y, a[1] + dz * u + nz * (off || 0)];
}

function blPt(u, y, off) {
  const ax = -A.XW, az = A.ZCH, bx = -A.XB, bz = A.ZB;
  const dx = bx - ax, dz = bz - az, len = Math.hypot(dx, dz);
  const nx = dz / len, nz = -dx / len;
  return [ax + dx * u + nx * (off || 0), y, az + dz * u + nz * (off || 0)];
}

function clipPolyToRoom(poly) {
  let out = poly;
  const edges = [
    [-A.XW, A.ZF, -A.XW, A.ZCH], [-A.XW, A.ZCH, -A.XB, A.ZB], [-A.XB, A.ZB, A.XB, A.ZB],
    [A.XB, A.ZB, A.XW, A.ZCH], [A.XW, A.ZCH, A.XW, A.ZF], [A.XW, A.ZF, -A.XW, A.ZF]
  ];
  for (const e of edges) {
    const inp = out; out = [];
    if (!inp.length) break;
    const dx = e[2] - e[0], dz = e[3] - e[1];
    const inside = p => (p[0] - e[0]) * dz - (p[1] - e[1]) * dx >= -1e-6;
    for (let i = 0; i < inp.length; i++) {
      const A = inp[i], B = inp[(i + 1) % inp.length];
      const ai = inside(A), bi = inside(B);
      if (ai) out.push(A);
      if (ai !== bi) {
        const da = (A[0] - e[0]) * dz - (A[1] - e[1]) * dx;
        const db = (B[0] - e[0]) * dz - (B[1] - e[1]) * dx;
        const t = da / (da - db);
        out.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]);
      }
    }
  }
  return out;
}

function makeColorFn(L, ti) {
  const dayAmbient = A.lerp(0.24, 0.72, ti.dayMix) * (ti.weather === "rain" ? 0.78 : ti.weather === "overcast" ? 0.86 : 1.0);
  const amb = A.clamp(dayAmbient + L * 0.56, 0.20, 1.08);
  const warmR = A.lerp(ti.isNight ? 0.78 : 0.96, 1.06, L);
  const warmG = A.lerp(ti.isNight ? 0.84 : 0.97, 0.99, L);
  const warmB = A.lerp(ti.isNight ? 1.18 : 1.02, 0.86, L);
  return function C(rgb, k) {
    const m = amb * (k == null ? 1 : k);
    return shade([rgb[0] * warmR, rgb[1] * warmG, rgb[2] * warmB], m);
  };
}

function buildHallway(now, ti, drawSwingingLeaf) {
  // Hallway extends behind the back wall (z = ZB = 5.45 to z = 9.4)
  // Clipped cleanly to the doorway opening in screen space!
  const holePts = [[-0.56, 0.0, A.ZB], [0.56, 0.0, A.ZB], [0.56, 2.20, A.ZB], [-0.56, 2.20, A.ZB]];
  const holeSp = A.screenPoly(holePts);
  if (!holeSp) return;
  const dDoor = A.depthOf(holePts) + 0.03; // just behind doorway opening, in front of back wall
  const flick = 0.82 + 0.18 * (Math.sin(now * 0.031) > -0.72 ? 1 : 0.35); // cheap flickering fluorescent
  const hAmb = 0.52 * flick;
  const HC = (rgb, k) => shade([rgb[0] * 0.92, rgb[1] * 0.98, rgb[2] * 0.82], hAmb * (k || 1));

  A.drawQ.push({
    d: dDoor,
    fn: () => {
      A.ctx.save();
      A.ctx.beginPath();
      holeSp.forEach((p, i) => i ? A.ctx.lineTo(p[0], p[1]) : A.ctx.moveTo(p[0], p[1]));
      A.ctx.closePath();
      A.ctx.clip();

      const drawP = (pts, fill, stroke, lw) => {
        const sp = A.screenPoly(pts);
        if (!sp) return;
        A.ctx.beginPath();
        sp.forEach((p, i) => i ? A.ctx.lineTo(p[0], p[1]) : A.ctx.moveTo(p[0], p[1]));
        A.ctx.closePath();
        if (fill) { A.ctx.fillStyle = fill; A.ctx.fill(); }
        if (stroke) { A.ctx.strokeStyle = stroke; A.ctx.lineWidth = lw || 0.8; A.ctx.stroke(); }
      };

      const HZ1 = A.ZB, HZ2 = 8.95, HX = 1.12, HY = 2.48;
      // Hallway ceiling (stained acoustic/plaster)
      drawP([[-HX, HY, HZ1], [HX, HY, HZ1], [HX, HY, HZ2], [-HX, HY, HZ2]], HC([138, 136, 118], 0.72));
      // Hallway floor (dingy stained linoleum)
      drawP([[-HX, 0, HZ1], [HX, 0, HZ1], [HX, 0, HZ2], [-HX, 0, HZ2]], HC([112, 102, 86], 0.85));
      for (let iz = 0; iz < 7; iz++) {
        const z0 = HZ1 + iz * 0.5, z1 = z0 + 0.5;
        for (let ix = -2; ix < 2; ix++) {
          const x0 = ix * 0.56, x1 = x0 + 0.56;
          const k = ((ix + iz) & 1) ? 0.92 : 1.04;
          drawP([[x0, 0.002, z0], [x1, 0.002, z0], [x1, 0.002, z1], [x0, 0.002, z1]], HC([118 * k, 108 * k, 90 * k], 0.88), HC([68, 60, 48], 0.6), 0.5);
        }
      }
      // Hallway left & right walls (sickly institutional beige-green plaster + dark baseboard)
      drawP([[-HX, 0, HZ1], [-HX, 0, HZ2], [-HX, HY, HZ2], [-HX, HY, HZ1]], HC([152, 148, 122], 0.85), HC([50, 48, 38], 0.8), 0.8);
      drawP([[HX, 0, HZ1], [HX, 0, HZ2], [HX, HY, HZ2], [HX, HY, HZ1]], HC([146, 142, 118], 0.82), HC([50, 48, 38], 0.8), 0.8);
      drawP([[-HX, 0, HZ1], [-HX, 0, HZ2], [-HX, 0.14, HZ2], [-HX, 0.14, HZ1]], HC([62, 50, 38], 0.9));
      drawP([[HX, 0, HZ1], [HX, 0, HZ2], [HX, 0.14, HZ2], [HX, 0.14, HZ1]], HC([62, 50, 38], 0.9));
      // Hallway far wall (directly across the hall)
      drawP([[-HX, 0, HZ2], [HX, 0, HZ2], [HX, HY, HZ2], [-HX, HY, HZ2]], HC([134, 130, 108], 0.78), HC([48, 46, 36], 0.9), 0.8);
      drawP([[-HX, 0, HZ2], [HX, 0, HZ2], [HX, 0.14, HZ2], [-HX, 0.14, HZ2]], HC([58, 46, 36], 0.9));

      // Beat-up neighbor apartment door directly across the hall (3B)
      drawP([[-0.46, 0, HZ2 - 0.01], [0.46, 0, HZ2 - 0.01], [0.46, 2.08, HZ2 - 0.01], [-0.46, 2.08, HZ2 - 0.01]], HC([78, 56, 40], 0.95), HC([32, 22, 16], 1), 0.9);
      drawP([[-0.40, 0.02, HZ2 - 0.02], [0.40, 0.02, HZ2 - 0.02], [0.40, 2.02, HZ2 - 0.02], [-0.40, 2.02, HZ2 - 0.02]], HC([108, 76, 52], 0.95), HC([48, 32, 22], 0.9), 0.7);
      // Recessed door panels + scuff marks
      drawP([[-0.28, 1.12, HZ2 - 0.025], [0.28, 1.12, HZ2 - 0.025], [0.28, 1.84, HZ2 - 0.025], [-0.28, 1.84, HZ2 - 0.025]], HC([92, 64, 44], 0.95), HC([56, 38, 26], 0.8), 0.6);
      drawP([[-0.28, 0.18, HZ2 - 0.025], [0.28, 0.18, HZ2 - 0.025], [0.28, 0.96, HZ2 - 0.025], [-0.28, 0.96, HZ2 - 0.025]], HC([92, 64, 44], 0.95), HC([56, 38, 26], 0.8), 0.6);
      // Crooked "3B" plate & doorknob
      const np = A.proj([0, 1.62, HZ2 - 0.03]);
      if (np.d > A.NEAR) {
        A.ctx.save(); A.ctx.translate(np.x, np.y); A.ctx.rotate(0.08);
        A.ctx.fillStyle = HC([205, 190, 140], 1.1); A.ctx.font = "bold 7px monospace";
        A.ctx.textAlign = "center"; A.ctx.textBaseline = "middle";
        A.ctx.fillText("3B", 0, 0); A.ctx.restore();
      }
      const kp = A.proj([0.30, 0.96, HZ2 - 0.03]);
      if (kp.d > A.NEAR) {
        A.ctx.beginPath(); A.ctx.arc(kp.x, kp.y, 1.8, 0, Math.PI * 2);
        A.ctx.fillStyle = HC([195, 165, 95], 1.1); A.ctx.fill();
      }

      // Side neighbor door on left hallway wall (3C)
      drawP([[-HX + 0.01, 0, 6.45], [-HX + 0.01, 0, 7.45], [-HX + 0.01, 2.04, 7.45], [-HX + 0.01, 2.04, 6.45]], HC([96, 68, 48], 0.9), HC([40, 28, 20], 0.9), 0.7);
      // Side neighbor door on right hallway wall (3D)
      drawP([[HX - 0.01, 0, 6.45], [HX - 0.01, 0, 7.45], [HX - 0.01, 2.04, 7.45], [HX - 0.01, 2.04, 6.45]], HC([92, 66, 46], 0.88), HC([40, 28, 20], 0.9), 0.7);

      // Flickering overhead fluorescent tube
      drawP([[-0.16, HY - 0.03, 6.8], [0.16, HY - 0.03, 6.8], [0.16, HY - 0.03, 7.8], [-0.16, HY - 0.03, 7.8]],
        flick > 0.9 ? "rgb(235,248,205)" : "rgb(145,155,120)", "rgb(70,74,62)", 0.7);
      // Soft fluorescent glow pool
      const fp = A.proj([0, HY - 0.05, 7.3]);
      if (fp.d > A.NEAR && flick > 0.9) {
        const g = A.ctx.createRadialGradient(fp.x, fp.y, 1, fp.x, fp.y, 38);
        g.addColorStop(0, "rgba(225,245,180,0.42)");
        g.addColorStop(1, "rgba(225,245,180,0)");
        A.ctx.fillStyle = g; A.ctx.fillRect(0, 0, A.LW, A.LH);
      }
      if (drawSwingingLeaf) drawSwingingLeaf(drawP);
      A.ctx.restore();
    }
  });
}

function buildDoor(C, now, ti) {
  const dw = 1.12, dh = 2.20, frame = 0.07;
  const fFill = C([88, 60, 38], 0.94), fStroke = C([42, 28, 18], 0.95);
  // Outer wooden doorframe: 3 hollow trim pieces (left jamb, right jamb, top lintel) so doorway stays open!
  pushPoly([[-dw / 2 - frame, 0, A.ZB - 0.004], [-dw / 2, 0, A.ZB - 0.004], [-dw / 2, dh + frame, A.ZB - 0.004], [-dw / 2 - frame, dh + frame, A.ZB - 0.004]],
    fFill, fStroke, 1.0, -0.002);
  pushPoly([[dw / 2, 0, A.ZB - 0.004], [dw / 2 + frame, 0, A.ZB - 0.004], [dw / 2 + frame, dh + frame, A.ZB - 0.004], [dw / 2, dh + frame, A.ZB - 0.004]],
    fFill, fStroke, 1.0, -0.002);
  pushPoly([[-dw / 2, dh, A.ZB - 0.004], [dw / 2, dh, A.ZB - 0.004], [dw / 2, dh + frame, A.ZB - 0.004], [-dw / 2, dh + frame, A.ZB - 0.004]],
    fFill, fStroke, 1.0, -0.002);

  // Door leaf hinged on the LEFT edge (-dw/2, ZB-0.012), swings outward into hallway (+z)
  const ang = A.easeIO(A.doorProg) * 1.38; // radians (~79 deg open)
  const hx = -dw / 2, hz = A.ZB - 0.012;
  const dx = Math.cos(ang), dz = Math.sin(ang);
  const D = (u, y, off) => [
    hx + dx * (u * dw) - dz * (off || 0),
    y,
    hz + dz * (u * dw) + dx * (off || 0)
  ];

  if (A.doorProg > 0.01) {
    // Draw gritty hallway behind opening, then swinging 3D door leaf inside the same doorway clip!
    buildHallway(now, ti, (drawP) => {
      const drawL = (p0, p1, col, lw) => {
        const a = A.proj(p0), b = A.proj(p1);
        if (a.d < A.NEAR || b.d < A.NEAR) return;
        A.ctx.strokeStyle = col; A.ctx.lineWidth = lw || 0.7;
        A.ctx.beginPath(); A.ctx.moveTo(a.x, a.y); A.ctx.lineTo(b.x, b.y); A.ctx.stroke();
      };
      // Visible 3D door slab thickness on latch edge (shows true 3D swing)
      const th = 0.048;
      drawP([D(1, 0, 0), D(1, 0, th), D(1, dh, th), D(1, dh, 0)], C([98, 66, 42], 0.92), C([38, 24, 14], 0.95), 0.9);
      // Door face (slightly darker as it turns away from room bulb)
      const turnShade = A.lerp(0.96, 0.74, A.easeIO(A.doorProg));
      drawP([D(0, 0, 0), D(1, 0, 0), D(1, dh, 0), D(0, dh, 0)], C([138, 96, 62], turnShade), C([52, 34, 22], 0.95), 1.0);
      // Wood grain lines
      for (let i = 1; i <= 4; i++) {
        const u = i * 0.2;
        drawL(D(u, 0.04, -0.002), D(u, dh - 0.04, -0.002), C([108, 74, 46], turnShade * 0.75), 0.55);
      }
      // Recessed panels + scuff band
      drawP([D(0.14, 1.18, -0.004), D(0.86, 1.18, -0.004), D(0.86, 2.02, -0.004), D(0.14, 2.02, -0.004)], C([122, 84, 52], turnShade), C([62, 40, 24], 0.9), 0.8);
      drawP([D(0.14, 0.14, -0.004), D(0.86, 0.14, -0.004), D(0.86, 1.02, -0.004), D(0.14, 1.02, -0.004)], C([122, 84, 52], turnShade), C([62, 40, 24], 0.9), 0.8);
      drawP([D(0.02, 0.01, -0.005), D(0.98, 0.01, -0.005), D(0.98, 0.12, -0.005), D(0.02, 0.12, -0.005)], C([82, 56, 36], turnShade * 0.92), null, 0);
      // PLAY plaque
      drawP([D(0.20, 1.25, -0.009), D(0.80, 1.25, -0.009), D(0.80, 1.53, -0.009), D(0.20, 1.53, -0.009)], C([232, 210, 166], turnShade * 1.05), C([76, 54, 34], 0.95), 0.9);
      // Brass deadbolt + doorknob
      const pl = A.proj(D(0.88, 1.06, -0.012)), pk = A.proj(D(0.88, 0.95, -0.014));
      if (pk.d > A.NEAR) {
        A.ctx.fillStyle = C([184, 148, 76], turnShade * 1.08);
        A.ctx.beginPath(); A.ctx.arc(pl.x, pl.y, 1.5, 0, Math.PI * 2); A.ctx.fill();
        A.ctx.beginPath(); A.ctx.arc(pk.x, pk.y, 2.5, 0, Math.PI * 2); A.ctx.fill();
        A.ctx.strokeStyle = C([76, 56, 26], 1); A.ctx.lineWidth = 0.7; A.ctx.stroke();
      }
      if (A.doorProg < 0.35) {
        const pc = A.proj(D(0.50, 1.39, -0.014));
        const plx = A.proj(D(0.20, 1.39, -0.014)), prx = A.proj(D(0.80, 1.39, -0.014));
        const pty = A.proj(D(0.50, 1.53, -0.014)), pby = A.proj(D(0.50, 1.25, -0.014));
        const pw = Math.abs(prx.x - plx.x), ph = Math.abs(pby.y - pty.y);
        if (pc.d > A.NEAR && pw > 6) {
          let fs = ph * 0.48;
          A.ctx.font = fs.toFixed(2) + "px 'Press Start 2P', monospace";
          while (A.ctx.measureText("PLAY").width > pw * 0.80 && fs > 3) {
            fs -= 0.25;
            A.ctx.font = fs.toFixed(2) + "px 'Press Start 2P', monospace";
          }
          const m = A.ctx.measureText("PLAY");
          const asc = m.actualBoundingBoxAscent || fs * 0.7;
          const desc = m.actualBoundingBoxDescent || 0;
          A.ctx.textAlign = "center";
          A.ctx.textBaseline = "alphabetic";
          A.ctx.fillStyle = shade([46, 28, 16], A.lerp(0.58, 1.0, A.lightMix));
          A.ctx.fillText("PLAY", (plx.x + prx.x) / 2, (pty.y + pby.y) / 2 + (asc - desc) / 2);
        }
      }
    });
    return;
  }

  // Closed door leaf (doorProg <= 0.01)
  pushPoly([D(0, 0, 0), D(1, 0, 0), D(1, dh, 0), D(0, dh, 0)], C([138, 96, 62], 0.96), C([52, 34, 22], 0.95), 1.0, -0.006);
  for (let i = 1; i <= 4; i++) {
    const u = i * 0.2;
    pushLine3(D(u, 0.04, -0.002), D(u, dh - 0.04, -0.002), C([108, 74, 46], 0.72), 0.55, -0.007);
  }
  pushPoly([D(0.14, 1.18, -0.004), D(0.86, 1.18, -0.004), D(0.86, 2.02, -0.004), D(0.14, 2.02, -0.004)], C([122, 84, 52], 0.94), C([62, 40, 24], 0.9), 0.85, -0.009);
  pushPoly([D(0.14, 0.14, -0.004), D(0.86, 0.14, -0.004), D(0.86, 1.02, -0.004), D(0.14, 1.02, -0.004)], C([122, 84, 52], 0.94), C([62, 40, 24], 0.9), 0.85, -0.009);
  pushPoly([D(0.02, 0.01, -0.005), D(0.98, 0.01, -0.005), D(0.98, 0.12, -0.005), D(0.02, 0.12, -0.005)], C([82, 56, 36], 0.88), null, 0, -0.0095);

  // PLAY plaque (centered in upper panel)
  const pPts = [D(0.20, 1.25, -0.009), D(0.80, 1.25, -0.009), D(0.80, 1.53, -0.009), D(0.20, 1.53, -0.009)];
  pushPoly(pPts, C([232, 210, 166], 1.02), C([76, 54, 34], 0.95), 0.95, -0.032);

  // Brass deadbolt + doorknob
  const lockP = D(0.88, 1.06, -0.012), knobP = D(0.88, 0.95, -0.014);
  const pl = A.proj(lockP), pk = A.proj(knobP);
  if (pk.d > A.NEAR) {
    A.drawQ.push({
      d: pk.d - 0.015,
      fn: () => {
        A.ctx.fillStyle = C([184, 148, 76], 1.05);
        A.ctx.beginPath(); A.ctx.arc(pl.x, pl.y, 1.6, 0, Math.PI * 2); A.ctx.fill();
        A.ctx.beginPath(); A.ctx.arc(pk.x, pk.y, 2.7, 0, Math.PI * 2); A.ctx.fill();
        A.ctx.strokeStyle = C([76, 56, 26], 1); A.ctx.lineWidth = 0.7; A.ctx.stroke();
      }
    });
  }

  // PLAY text rendered in perspective-centered plaque
  const pc = A.proj(D(0.50, 1.39, -0.014));
  const plx = A.proj(D(0.20, 1.39, -0.014)), prx = A.proj(D(0.80, 1.39, -0.014));
  const pty = A.proj(D(0.50, 1.53, -0.014)), pby = A.proj(D(0.50, 1.25, -0.014));
  const pw = Math.abs(prx.x - plx.x), ph = Math.abs(pby.y - pty.y);
  if (pc.d > A.NEAR && pw > 6) {
    A.drawQ.push({
      d: pc.d - 0.045,
      fn: () => {
        A.ctx.save();
        let fs = ph * 0.48;
        A.ctx.font = fs.toFixed(2) + "px 'Press Start 2P', monospace";
        while (A.ctx.measureText("PLAY").width > pw * 0.80 && fs > 3) {
          fs -= 0.25;
          A.ctx.font = fs.toFixed(2) + "px 'Press Start 2P', monospace";
        }
        const m = A.ctx.measureText("PLAY");
        const asc = m.actualBoundingBoxAscent || fs * 0.7;
        const desc = m.actualBoundingBoxDescent || 0;
        A.ctx.textAlign = "center";
        A.ctx.textBaseline = "alphabetic";
        A.ctx.fillStyle = shade([46, 28, 16], A.lerp(0.58, 1.0, A.lightMix));
        A.ctx.fillText("PLAY", (plx.x + prx.x) / 2, (pty.y + pby.y) / 2 + (asc - desc) / 2);
        A.ctx.restore();
      }
    });
  }
}

function buildWindow(now, C, L, t, ti) {
  const x = A.XW, xOut = A.XW + A.WIN.depth;
  const winOpen = [[x, A.WIN.y1, A.WIN.z1], [x, A.WIN.y1, A.WIN.z2], [x, A.WIN.y2, A.WIN.z2], [x, A.WIN.y2, A.WIN.z1]];
  const sp = A.screenPoly(winOpen);

  if (sp) {
    (shellMode ? A.shellQ : A.drawQ).push({
      d: A.depthOf(winOpen) + 0.25,
      fn: () => {
        A.ctx.save();
        A.ctx.beginPath();
        sp.forEach((p, i) => i ? A.ctx.lineTo(p[0], p[1]) : A.ctx.moveTo(p[0], p[1]));
        A.ctx.closePath();
        A.ctx.clip();

        let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
        for (const p of sp) {
          if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
          if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
        }
        const Ww = maxX - minX, Wh = maxY - minY;

        // Sky gradient driven by real-time dayMix, duskMix, weather
        const sky = A.ctx.createLinearGradient(0, minY, 0, maxY);
        const cloudy = ti.weather === "rain" ? 0.65 : ti.weather === "overcast" ? 0.45 : 0;
        const topDay = [A.lerp(82, 118, cloudy), A.lerp(146, 128, cloudy), A.lerp(214, 144, cloudy)];
        const botDay = [A.lerp(186, 152, cloudy), A.lerp(214, 158, cloudy), A.lerp(236, 168, cloudy)];
        const topNight = [12, 16, 36];
        const botNight = [32, 36, 62];
        const topC = [
          A.lerp(topNight[0], topDay[0], ti.dayMix) + ti.duskMix * 36,
          A.lerp(topNight[1], topDay[1], ti.dayMix) + ti.duskMix * 10,
          A.lerp(topNight[2], topDay[2], ti.dayMix)
        ];
        const botC = [
          A.lerp(botNight[0], botDay[0], ti.dayMix) + ti.duskMix * 110,
          A.lerp(botNight[1], botDay[1], ti.dayMix) + ti.duskMix * 42,
          A.lerp(botNight[2], botDay[2], ti.dayMix) - ti.duskMix * 20
        ];
        sky.addColorStop(0, shade(topC, 1));
        sky.addColorStop(0.62, shade(botC, 1));
        sky.addColorStop(1, shade([botC[0] * 0.72, botC[1] * 0.72, botC[2] * 0.78], 1));
        A.ctx.fillStyle = sky;
        A.ctx.fillRect(minX - 4, minY - 4, Ww + 8, Wh + 8);

        // Stars + Moon at night
        if (ti.dayMix < 0.45 && cloudy < 0.5) {
          const sa = (1 - ti.dayMix / 0.45) * (1 - cloudy);
          for (let i = 0; i < 18; i++) {
            const sx = minX + A.hash2(i, 2.1) * Ww;
            const sy = minY + A.hash2(i, 4.7) * Wh * 0.45;
            const tw = 0.5 + 0.5 * Math.sin(t * 2.3 + i * 1.9);
            A.ctx.fillStyle = "rgba(240,245,255," + (sa * tw * 0.85).toFixed(3) + ")";
            A.ctx.fillRect(sx, sy, 1.3, 1.3);
          }
          const mp = A.proj([A.XW + 6.5, 2.38, 3.65]);
          if (mp.d > A.NEAR) {
            A.ctx.fillStyle = "rgba(248,242,212," + (sa * 0.92).toFixed(3) + ")";
            A.ctx.beginPath(); A.ctx.arc(mp.x, mp.y, 7.5, 0, Math.PI * 2); A.ctx.fill();
            A.ctx.fillStyle = shade(topC, 1);
            A.ctx.beginPath(); A.ctx.arc(mp.x + 2.8, mp.y - 1.5, 6.4, 0, Math.PI * 2); A.ctx.fill();
          }
        }

        // Drifting clouds
        for (const cl of A.clouds) {
          const cz = 0.9 + ((cl.z + t * cl.v) % 4.6);
          const cp = A.proj([A.XW + 5.2, cl.y, cz]);
          if (cp.d < A.NEAR) continue;
          const cr = cl.s * 14;
          const cRgb = ti.isNight ? [46, 52, 74] : ti.weather === "rain" ? [136, 142, 152] : [244, 242, 236];
          A.ctx.fillStyle = rgba(cRgb, ti.isNight ? 0.42 : 0.78);
          A.ctx.beginPath();
          A.ctx.ellipse(cp.x, cp.y, cr * 1.55, cr * 0.52, 0, 0, Math.PI * 2);
          A.ctx.ellipse(cp.x - cr * 0.65, cp.y + 1.5, cr * 0.9, cr * 0.40, 0, 0, Math.PI * 2);
          A.ctx.ellipse(cp.x + cr * 0.72, cp.y + 1.5, cr * 0.95, cr * 0.42, 0, 0, Math.PI * 2);
          A.ctx.fill();
        }

        // Grounded urban horizon base (ensures blue sky NEVER peeks under buildings or street)
        const hzPt = A.proj([A.XW + 18, 1.48, A.WIN_MID_Z]);
        const hzY = hzPt.d > A.NEAR ? A.clamp(hzPt.y, minY, maxY) : minY + Wh * 0.48;
        A.ctx.fillStyle = shade(ti.isNight ? [24, 26, 36] : [74, 72, 70], A.lerp(0.55, 0.92, ti.dayMix));
        A.ctx.fillRect(minX - 4, hzY, Ww + 8, maxY - hzY + 8);

        const fillP = (pts, fill, stroke, lw) => {
          const pp = A.screenPoly(pts);
          if (!pp) return;
          A.ctx.beginPath();
          pp.forEach((p, i) => i ? A.ctx.lineTo(p[0], p[1]) : A.ctx.moveTo(p[0], p[1]));
          A.ctx.closePath();
          if (fill) { A.ctx.fillStyle = fill; A.ctx.fill(); }
          if (stroke) { A.ctx.strokeStyle = stroke; A.ctx.lineWidth = lw || 0.7; A.ctx.stroke(); }
        };

        // Distant skyline silhouette layer (far gritty towers rising from below the horizon)
        const farBldgs = [
          { z1: -1.6, z2: 0.3, h: 2.30, c: [84, 92, 112] },
          { z1: 0.3, z2: 1.5, h: 2.55, c: [76, 84, 104] },
          { z1: 1.5, z2: 2.7, h: 2.85, c: [68, 76, 96] },
          { z1: 2.7, z2: 3.7, h: 2.38, c: [82, 88, 108] },
          { z1: 3.7, z2: 4.9, h: 2.72, c: [72, 80, 100] },
          { z1: 4.9, z2: 6.2, h: 2.42, c: [80, 86, 104] },
          { z1: 6.2, z2: 8.2, h: 2.18, c: [86, 92, 110] }
        ];
        const bMul = A.lerp(0.30, 0.90, ti.dayMix);
        for (let fi = 0; fi < farBldgs.length; fi++) {
          const b = farBldgs[fi];
          fillP([[A.XW + 11.8, -1.2, b.z1], [A.XW + 11.8, -1.2, b.z2], [A.XW + 11.8, b.h, b.z2], [A.XW + 11.8, b.h, b.z1]], shade(b.c, bMul));
          // Distant lit tower flecks at night
          if (ti.dayMix < 0.48) {
            for (let wy = 1.45; wy < b.h - 0.14; wy += 0.24) {
              for (let wz = b.z1 + 0.18; wz < b.z2 - 0.18; wz += 0.28) {
                if (A.hash2(fi * 17 + wy * 9, wz * 11) < 0.35) {
                  const wp = A.proj([A.XW + 11.75, wy, wz]);
                  if (wp.d > A.NEAR) {
                    A.ctx.fillStyle = "rgba(255,222,148," + ((1 - ti.dayMix / 0.48) * 0.55).toFixed(2) + ")";
                    A.ctx.fillRect(wp.x - 0.8, wp.y - 0.8, 1.6, 1.6);
                  }
                }
              }
            }
          }
        }

        // Street canyon far below (stY = -0.45 -> ~2.2m below eye level, looking downward from upper floor!)
        const stY = -0.45;
        const zMin = -1.8, zMax = 8.4;

        // Near sidewalk & lower building apron (extends close to our exterior wall so zero gap appears at sill!)
        fillP([[A.XW + 0.4, stY + 0.03, zMin], [A.XW + 0.4, stY + 0.03, zMax], [A.XW + 2.35, stY + 0.03, zMax], [A.XW + 2.35, stY + 0.03, zMin]],
          shade([102, 98, 92], A.lerp(0.38, 0.90, ti.dayMix)), shade([54, 52, 48], A.lerp(0.4, 0.85, ti.dayMix)), 0.7);
        // Near curb face
        fillP([[A.XW + 2.35, stY, zMin], [A.XW + 2.35, stY, zMax], [A.XW + 2.35, stY + 0.03, zMax], [A.XW + 2.35, stY + 0.03, zMin]],
          shade([72, 70, 66], A.lerp(0.4, 0.9, ti.dayMix)));

        // Far sidewalk along the base of the tenements across the street
        fillP([[A.XW + 5.55, stY + 0.03, zMin], [A.XW + 5.55, stY + 0.03, zMax], [A.XW + 6.45, stY + 0.03, zMax], [A.XW + 6.45, stY + 0.03, zMin]],
          shade([110, 106, 98], A.lerp(0.38, 0.92, ti.dayMix)), shade([54, 52, 48], A.lerp(0.4, 0.85, ti.dayMix)), 0.7);

        // Full asphalt street far below
        const streetP = A.screenPoly([[A.XW + 2.35, stY, zMin], [A.XW + 2.35, stY, zMax], [A.XW + 5.55, stY, zMax], [A.XW + 5.55, stY, zMin]]);
        if (streetP) {
          A.ctx.beginPath(); streetP.forEach((p, i) => i ? A.ctx.lineTo(p[0], p[1]) : A.ctx.moveTo(p[0], p[1])); A.ctx.closePath();
          A.ctx.fillStyle = shade(ti.weather === "rain" ? [40, 44, 52] : [54, 55, 60], A.lerp(0.42, 0.95, ti.dayMix));
          A.ctx.fill();
          // Subtle crosswalk stripes near z = 3.2
          for (let ix = 0; ix < 5; ix++) {
            const cx0 = A.XW + 2.6 + ix * 0.56;
            fillP([[cx0, stY + 0.005, 3.05], [cx0 + 0.30, stY + 0.005, 3.05], [cx0 + 0.30, stY + 0.005, 3.45], [cx0, stY + 0.005, 3.45]],
              rgba([210, 206, 194], A.lerp(0.28, 0.55, ti.dayMix)));
          }
          // Dashed yellow center line
          for (let iz = 0; iz < 14; iz++) {
            const z0 = -0.8 + iz * 0.62;
            const p0 = A.proj([A.XW + 3.95, stY + 0.01, z0]), p1 = A.proj([A.XW + 3.95, stY + 0.01, z0 + 0.30]);
            if (p0.d > A.NEAR && p1.d > A.NEAR) {
              A.ctx.strokeStyle = rgba([228, 192, 74], A.lerp(0.55, 0.88, ti.dayMix));
              A.ctx.lineWidth = 1.1; A.ctx.beginPath(); A.ctx.moveTo(p0.x, p0.y); A.ctx.lineTo(p1.x, p1.y); A.ctx.stroke();
            }
          }
          // Tiny moving cars on the street far below!
          for (const car of A.cars) {
            const cz = -0.6 + (((car.z + car.dir * t * car.v) % 7.4) + 7.4) % 7.4;
            const cx = A.XW + (car.lane === 0 ? 3.20 : 4.70);
            // Car shadow
            fillP([[cx - 0.22, stY + 0.008, cz - 0.26], [cx + 0.22, stY + 0.008, cz - 0.26], [cx + 0.22, stY + 0.008, cz + 0.26], [cx - 0.22, stY + 0.008, cz + 0.26]],
              "rgba(0,0,0,0.32)");
            // Car body
            fillP([[cx - 0.18, stY + 0.06, cz - 0.23], [cx + 0.18, stY + 0.06, cz - 0.23], [cx + 0.18, stY + 0.06, cz + 0.23], [cx - 0.18, stY + 0.06, cz + 0.23]],
              shade(car.col, A.lerp(0.55, 1.0, ti.dayMix)), shade([30, 30, 34], 0.8), 0.5);
            // Car cabin roof
            fillP([[cx - 0.13, stY + 0.13, cz - 0.11], [cx + 0.13, stY + 0.13, cz - 0.11], [cx + 0.13, stY + 0.13, cz + 0.11], [cx - 0.13, stY + 0.13, cz + 0.11]],
              shade([car.col[0] * 0.82, car.col[1] * 0.82, car.col[2] * 0.86], A.lerp(0.58, 1.02, ti.dayMix)));
            // Headlights & taillights
            const headP = A.proj([cx, stY + 0.06, cz + car.dir * 0.25]);
            const tailP = A.proj([cx, stY + 0.06, cz - car.dir * 0.25]);
            if (headP.d > A.NEAR) {
              A.ctx.fillStyle = ti.isNight ? "rgba(255,246,195,0.95)" : "rgba(255,248,220,0.55)";
              A.ctx.beginPath(); A.ctx.arc(headP.x, headP.y, ti.isNight ? 2.2 : 1.1, 0, Math.PI * 2); A.ctx.fill();
            }
            if (tailP.d > A.NEAR) {
              A.ctx.fillStyle = ti.isNight ? "rgba(255,64,48,0.95)" : "rgba(220,55,40,0.55)";
              A.ctx.beginPath(); A.ctx.arc(tailP.x, tailP.y, ti.isNight ? 1.9 : 1.0, 0, Math.PI * 2); A.ctx.fill();
            }
          }
        }

        // Mid-ground gritty brick tenements across the street (grounded directly on far sidewalk + visible rooftops!)
        const midBldgs = [
          { z1: -1.4, z2: 0.72, h: 1.48, c: [118, 86, 72], lit: 0.50 },
          { z1: 0.76, z2: 2.08, h: 1.32, c: [126, 92, 76], lit: 0.52 },
          { z1: 2.12, z2: 3.30, h: 1.56, c: [108, 94, 82], lit: 0.60 },
          { z1: 3.34, z2: 4.52, h: 1.24, c: [128, 98, 80], lit: 0.48 },
          { z1: 4.56, z2: 5.95, h: 1.46, c: [102, 92, 88], lit: 0.55 },
          { z1: 5.99, z2: 7.90, h: 1.38, c: [114, 86, 76], lit: 0.50 }
        ];
        const bx = A.XW + 6.42, bxBack = A.XW + 8.85;
        for (let bi = 0; bi < midBldgs.length; bi++) {
          const b = midBldgs[bi];
          // Visible flat tar rooftop (because we're looking DOWN from a higher floor!)
          fillP([[bx, b.h, b.z1], [bx, b.h, b.z2], [bxBack, b.h, b.z2], [bxBack, b.h, b.z1]],
            shade([76, 74, 72], A.lerp(0.32, 0.92, ti.dayMix)), shade([42, 38, 36], A.lerp(0.45, 0.85, ti.dayMix)), 0.7);
          // Rooftop AC unit / tar vent box
          const vz = (b.z1 + b.z2) * 0.5;
          fillP([[bx + 0.45, b.h, vz - 0.16], [bx + 0.45, b.h, vz + 0.16], [bx + 0.45, b.h + 0.14, vz + 0.16], [bx + 0.45, b.h + 0.14, vz - 0.16]],
            shade([92, 90, 86], A.lerp(0.36, 0.92, ti.dayMix)), shade([44, 42, 40], 0.8), 0.5);
          fillP([[bx + 0.45, b.h + 0.14, vz - 0.16], [bx + 0.45, b.h + 0.14, vz + 0.16], [bx + 0.78, b.h + 0.14, vz + 0.16], [bx + 0.78, b.h + 0.14, vz - 0.16]],
            shade([114, 112, 108], A.lerp(0.36, 0.95, ti.dayMix)));

          // Brick facade grounded cleanly on far sidewalk (stY + 0.03 -> b.h)
          fillP([[bx, stY + 0.03, b.z1], [bx, stY + 0.03, b.z2], [bx, b.h, b.z2], [bx, b.h, b.z1]],
            shade(b.c, A.lerp(0.32, 0.96, ti.dayMix)), shade([40, 34, 30], A.lerp(0.5, 0.9, ti.dayMix)), 0.75);
          // Rooftop parapet trim cap
          fillP([[bx - 0.02, b.h - 0.05, b.z1], [bx - 0.02, b.h - 0.05, b.z2], [bx - 0.02, b.h + 0.03, b.z2], [bx - 0.02, b.h + 0.03, b.z1]],
            shade([96, 86, 76], A.lerp(0.36, 0.96, ti.dayMix)));

          // Ground-floor storefront awning strip along far sidewalk
          fillP([[bx - 0.03, stY + 0.03, b.z1 + 0.06], [bx - 0.03, stY + 0.03, b.z2 - 0.06], [bx - 0.03, stY + 0.34, b.z2 - 0.06], [bx - 0.03, stY + 0.34, b.z1 + 0.06]],
            shade(bi % 2 === 0 ? [68, 76, 82] : [88, 66, 58], A.lerp(0.38, 0.90, ti.dayMix)), shade([32, 28, 26], 0.8), 0.5);

          // Apartment windows on tenement facade
          for (let wy = stY + 0.44; wy < b.h - 0.16; wy += 0.27) {
            for (let wz = b.z1 + 0.16; wz < b.z2 - 0.18; wz += 0.30) {
              const wp = A.screenPoly([[bx - 0.02, wy, wz], [bx - 0.02, wy, wz + 0.15], [bx - 0.02, wy + 0.17, wz + 0.15], [bx - 0.02, wy + 0.17, wz]]);
              if (!wp) continue;
              const isLit = A.hash2(bi * 11 + wy * 7, wz * 13) < b.lit;
              A.ctx.beginPath(); wp.forEach((p, i) => i ? A.ctx.lineTo(p[0], p[1]) : A.ctx.moveTo(p[0], p[1])); A.ctx.closePath();
              if (ti.dayMix < 0.55 && isLit) {
                const warm = A.hash2(wy, wz) > 0.3;
                A.ctx.fillStyle = warm ? "rgba(255,212,118,0.88)" : "rgba(175,222,255,0.78)";
              } else {
                A.ctx.fillStyle = shade([44, 52, 66], A.lerp(0.45, 0.85, ti.dayMix));
              }
              A.ctx.fill();
            }
          }
        }

        // Sodium streetlights along far sidewalk (poles + warm glow pools at night)
        for (let iz = 0; iz < 5; iz++) {
          const lz = 0.3 + iz * 1.45;
          const pBase = A.proj([A.XW + 5.75, stY + 0.03, lz]);
          const pTop = A.proj([A.XW + 5.75, stY + 0.55, lz]);
          const pLamp = A.proj([A.XW + 5.55, stY + 0.55, lz]);
          if (pBase.d > A.NEAR && pTop.d > A.NEAR) {
            A.ctx.strokeStyle = shade([58, 60, 64], A.lerp(0.45, 0.9, ti.dayMix));
            A.ctx.lineWidth = 1.0;
            A.ctx.beginPath(); A.ctx.moveTo(pBase.x, pBase.y); A.ctx.lineTo(pTop.x, pTop.y);
            if (pLamp.d > A.NEAR) A.ctx.lineTo(pLamp.x, pLamp.y);
            A.ctx.stroke();
          }
          if (pLamp.d > A.NEAR && ti.dayMix < 0.75) {
            const g = A.ctx.createRadialGradient(pLamp.x, pLamp.y, 0.5, pLamp.x, pLamp.y, 13);
            g.addColorStop(0, "rgba(255,204,112," + ((1 - ti.dayMix) * 0.88).toFixed(3) + ")");
            g.addColorStop(1, "rgba(255,160,60,0)");
            A.ctx.fillStyle = g; A.ctx.beginPath(); A.ctx.arc(pLamp.x, pLamp.y, 13, 0, Math.PI * 2); A.ctx.fill();
          }
        }

        // Rain streaks if weather === "rain"
        if (ti.weather === "rain") {
          A.ctx.strokeStyle = ti.isNight ? "rgba(170,198,235,0.42)" : "rgba(220,234,248,0.52)";
          A.ctx.lineWidth = 0.9;
          A.ctx.beginPath();
          for (const rd of A.raindrops) {
            const rv = (rd.v + t * rd.sp) % 1;
            const ru = (rd.u + rv * 0.14) % 1;
            const rx = minX + ru * Ww, ry = minY + rv * Wh;
            A.ctx.moveTo(rx, ry);
            A.ctx.lineTo(rx - rd.len * Ww * 0.22, ry + rd.len * Wh);
          }
          A.ctx.stroke();
        }

        // Subtle grimy glass tint
        A.ctx.fillStyle = "rgba(220,235,245,0.06)";
        A.ctx.fillRect(minX, minY, Ww, Wh);
        A.ctx.restore();
      }
    });
  }

  // Deep recessed window jambs & sill (wood grain)
  const sill = C([134, 102, 70], 0.96), jamb = C([158, 134, 106], 0.92), topJ = C([128, 108, 86], 0.88), edge = C([52, 38, 26], 0.92);
  pushPoly([[x, A.WIN.y1, A.WIN.z1], [x, A.WIN.y1, A.WIN.z2], [xOut, A.WIN.y1, A.WIN.z2], [xOut, A.WIN.y1, A.WIN.z1]], sill, edge, 0.9, -0.008);
  pushPoly([[x, A.WIN.y2, A.WIN.z1], [x, A.WIN.y2, A.WIN.z2], [xOut, A.WIN.y2, A.WIN.z2], [xOut, A.WIN.y2, A.WIN.z1]], topJ, edge, 0.9, -0.008);
  pushPoly([[x, A.WIN.y1, A.WIN.z1], [x, A.WIN.y2, A.WIN.z1], [xOut, A.WIN.y2, A.WIN.z1], [xOut, A.WIN.y1, A.WIN.z1]], jamb, edge, 0.9, -0.008);
  pushPoly([[x, A.WIN.y1, A.WIN.z2], [x, A.WIN.y2, A.WIN.z2], [xOut, A.WIN.y2, A.WIN.z2], [xOut, A.WIN.y1, A.WIN.z2]], jamb, edge, 0.9, -0.008);
  // Protruding worn wooden sill lip
  pushPoly([[x - 0.05, A.WIN.y1, A.WIN.z1 - 0.06], [x - 0.05, A.WIN.y1, A.WIN.z2 + 0.06], [x, A.WIN.y1, A.WIN.z2 + 0.06], [x, A.WIN.y1, A.WIN.z1 - 0.06]],
    C([148, 112, 76], 1.02), edge, 0.9, -0.014);
  // Frame trim
  const ft = 0.055;
  const fcol = C([106, 78, 52], 0.95);
  pushPoly([[x - 0.005, A.WIN.y1 - ft, A.WIN.z1 - ft], [x - 0.005, A.WIN.y1, A.WIN.z1 - ft], [x - 0.005, A.WIN.y1, A.WIN.z2 + ft], [x - 0.005, A.WIN.y1 - ft, A.WIN.z2 + ft]], fcol, edge, 0.8, -0.012);
  pushPoly([[x - 0.005, A.WIN.y2, A.WIN.z1 - ft], [x - 0.005, A.WIN.y2 + ft, A.WIN.z1 - ft], [x - 0.005, A.WIN.y2 + ft, A.WIN.z2 + ft], [x - 0.005, A.WIN.y2, A.WIN.z2 + ft]], fcol, edge, 0.8, -0.012);
  pushPoly([[x - 0.005, A.WIN.y1, A.WIN.z1 - ft], [x - 0.005, A.WIN.y2, A.WIN.z1 - ft], [x - 0.005, A.WIN.y2, A.WIN.z1], [x - 0.005, A.WIN.y1, A.WIN.z1]], fcol, edge, 0.8, -0.012);
  pushPoly([[x - 0.005, A.WIN.y1, A.WIN.z2], [x - 0.005, A.WIN.y2, A.WIN.z2], [x - 0.005, A.WIN.y2, A.WIN.z2 + ft], [x - 0.005, A.WIN.y1, A.WIN.z2 + ft]], fcol, edge, 0.8, -0.012);
  // Sash mullions
  const xm = x + 0.09, zm = (A.WIN.z1 + A.WIN.z2) / 2, ym = (A.WIN.y1 + A.WIN.y2) / 2;
  pushLine3([xm, A.WIN.y1, zm], [xm, A.WIN.y2, zm], C([84, 62, 42], 0.96), 2.4, -0.010);
  pushLine3([xm, ym, A.WIN.z1], [xm, ym, A.WIN.z2], C([84, 62, 42], 0.96), 2.4, -0.010);
}

function buildCalendar(C) {
  const pts = [A.blPt(0.56, 1.32, 0.008), A.blPt(0.94, 1.32, 0.008), A.blPt(0.94, 2.02, 0.008), A.blPt(0.56, 2.02, 0.008)];
  pushPoly(pts, C([238, 232, 218], 1.0), C([62, 48, 36], 0.95), 0.9, -0.010);
  // Red header band
  const hdr = [A.blPt(0.56, 1.82, 0.010), A.blPt(0.94, 1.82, 0.010), A.blPt(0.94, 2.02, 0.010), A.blPt(0.56, 2.02, 0.010)];
  pushPoly(hdr, C([184, 52, 44], 1.0), C([72, 26, 22], 0.9), 0.7, -0.012);
  // Calendar grid lines
  for (let r = 1; r <= 4; r++) {
    const y = A.lerp(1.36, 1.79, r / 5);
    pushLine3(A.blPt(0.59, y, 0.011), A.blPt(0.91, y, 0.011), C([160, 148, 134], 0.85), 0.55, -0.013);
  }
  for (let c = 1; c <= 5; c++) {
    const u = A.lerp(0.59, 0.91, c / 6);
    pushLine3(A.blPt(u, 1.36, 0.011), A.blPt(u, 1.79, 0.011), C([160, 148, 134], 0.85), 0.55, -0.013);
  }
  // Red circled day & month label
  const mp = A.proj(A.blPt(0.75, 1.92, 0.013));
  const dp = A.proj(A.blPt(0.81, 1.54, 0.013));
  if (mp.d > A.NEAR) {
    const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
    const mName = months[new Date().getMonth()];
    A.drawQ.push({
      d: mp.d - 0.015,
      fn: () => {
        A.ctx.save();
        A.ctx.fillStyle = "rgba(255,244,230,0.92)";
        A.ctx.font = "bold 5px monospace";
        A.ctx.textAlign = "center"; A.ctx.textBaseline = "middle";
        A.ctx.fillText(mName, mp.x, mp.y);
        A.ctx.strokeStyle = "rgba(205,46,38,0.9)";
        A.ctx.lineWidth = 1.0;
        A.ctx.beginPath(); A.ctx.arc(dp.x, dp.y, 2.3, 0, Math.PI * 2); A.ctx.stroke();
        A.ctx.restore();
      }
    });
  }
}

function buildCorkboard(C) {
  const x = -A.XW + 0.012;
  const z1 = 2.42, z2 = 3.88, y1 = 1.50, y2 = 2.34;
  // Wooden frame + cork surface
  pushPoly([[x, y1, z1], [x, y1, z2], [x, y2, z2], [x, y2, z1]], C([106, 74, 46], 0.96), C([46, 30, 18], 0.95), 1.0, -0.008);
  pushPoly([[x + 0.006, y1 + 0.05, z1 + 0.05], [x + 0.006, y1 + 0.05, z2 - 0.05], [x + 0.006, y2 - 0.05, z2 - 0.05], [x + 0.006, y2 - 0.05, z1 + 0.05]],
    C([166, 120, 74], 0.98), C([88, 60, 36], 0.8), 0.7, -0.010);
  // Pinned notes & flyers + pushpins
  const notes = [
    { z: 2.58, y: 1.92, w: 0.28, h: 0.28, col: [244, 232, 168], pin: [215, 52, 46] }, // yellow sticky
    { z: 2.94, y: 1.66, w: 0.34, h: 0.42, col: [236, 230, 218], pin: [56, 130, 210] }, // rent bill
    { z: 3.36, y: 1.90, w: 0.30, h: 0.26, col: [235, 198, 192], pin: [215, 52, 46] }, // pink notice
    { z: 2.64, y: 1.60, w: 0.22, h: 0.24, col: [204, 224, 212], pin: [235, 195, 62] }, // green receipt
    { z: 3.40, y: 1.60, w: 0.26, h: 0.22, col: [242, 238, 226], pin: [72, 168, 86] }  // photo/note
  ];
  for (const n of notes) {
    pushPoly([
      [x + 0.012, n.y, n.z], [x + 0.012, n.y, n.z + n.w],
      [x + 0.012, n.y + n.h, n.z + n.w], [x + 0.012, n.y + n.h, n.z]
    ], C(n.col, 1.0), C([82, 66, 52], 0.8), 0.6, -0.013);
    // Faint text lines on note
    pushLine3([x + 0.015, n.y + n.h * 0.66, n.z + 0.04], [x + 0.015, n.y + n.h * 0.66, n.z + n.w - 0.04], C([110, 96, 82], 0.7), 0.5, -0.014);
    pushLine3([x + 0.015, n.y + n.h * 0.44, n.z + 0.04], [x + 0.015, n.y + n.h * 0.44, n.z + n.w - 0.07], C([110, 96, 82], 0.7), 0.5, -0.014);
    // Pushpin dot
    const pp = A.proj([x + 0.016, n.y + n.h - 0.03, n.z + n.w * 0.5]);
    if (pp.d > A.NEAR) {
      A.drawQ.push({
        d: pp.d - 0.016,
        fn: () => {
          A.ctx.fillStyle = C(n.pin, 1.1);
          A.ctx.beginPath(); A.ctx.arc(pp.x, pp.y, 1.4, 0, Math.PI * 2); A.ctx.fill();
        }
      });
    }
  }
}

function buildDesk(C, t, powerOn) {
  const x0 = -A.XW + 0.01, x1 = -A.XW + A.DESK.w, z1 = A.DESK.z1, z2 = A.DESK.z2, h = A.DESK.h;
  const ed = C([46, 30, 18], 0.95);
  // Contact shadow on floor under desk
  pushPoly([[x0, 0.003, z1 - 0.06], [x1 + 0.14, 0.003, z1 - 0.06], [x1 + 0.14, 0.003, z2 + 0.06], [x0, 0.003, z2 + 0.06]],
    "rgba(10,8,6,0.34)", null, 0, 0.018);

  // Desk drawer pedestal (back half)
  const dz1 = z2 - 0.44;
  pushPoly([[x1, 0, dz1], [x1, 0, z2], [x1, h - 0.05, z2], [x1, h - 0.05, dz1]], C([108, 76, 48], 0.95), ed, 0.9, -0.004);
  pushPoly([[x0, 0, dz1], [x1, 0, dz1], [x1, h - 0.05, dz1], [x0, h - 0.05, dz1]], C([94, 66, 42], 0.92), ed, 0.9, -0.005);
  // 3 Drawer fronts + metal pulls
  for (let i = 0; i < 3; i++) {
    const dy1 = 0.06 + i * 0.21, dy2 = dy1 + 0.17;
    pushPoly([[x1 + 0.004, dy1, dz1 + 0.04], [x1 + 0.004, dy1, z2 - 0.04], [x1 + 0.004, dy2, z2 - 0.04], [x1 + 0.004, dy2, dz1 + 0.04]],
      C([122, 86, 54], 0.96), ed, 0.7, -0.007);
    pushLine3([x1 + 0.01, (dy1 + dy2) / 2, (dz1 + z2) / 2 - 0.06], [x1 + 0.01, (dy1 + dy2) / 2, (dz1 + z2) / 2 + 0.06], C([190, 168, 122], 1.0), 1.4, -0.009);
  }
  // Front legs
  pushLine3([x1 - 0.03, 0, z1 + 0.04], [x1 - 0.03, h - 0.04, z1 + 0.04], C([84, 58, 36], 0.95), 3.4, -0.005);
  pushLine3([x0 + 0.04, 0, z1 + 0.04], [x0 + 0.04, h - 0.04, z1 + 0.04], C([76, 52, 32], 0.90), 3.0, -0.004);
  // Tabletop + front apron + wood grain
  pushPoly([[x0, h, z1], [x1, h, z1], [x1, h, z2], [x0, h, z2]], C([142, 102, 66], 1.0), ed, 1.0, -0.008);
  pushPoly([[x1, h - 0.055, z1], [x1, h - 0.055, z2], [x1, h, z2], [x1, h, z1]], C([116, 82, 52], 0.96), ed, 0.9, -0.009);
  pushPoly([[x0, h - 0.055, z1], [x1, h - 0.055, z1], [x1, h, z1], [x0, h, z1]], C([106, 74, 46], 0.94), ed, 0.9, -0.009);
  for (let i = 1; i <= 3; i++) {
    const gx = A.lerp(x0 + 0.08, x1 - 0.08, i / 4);
    pushLine3([gx, h + 0.002, z1 + 0.05], [gx, h + 0.002, z2 - 0.05], C([114, 78, 48], 0.72), 0.55, -0.0095);
  }

  // Retro beige CRT Monitor (angled slightly toward room)
  const mx0 = x0 + 0.04, mx1 = x0 + 0.36, mz1 = 2.48, mz2 = 3.04, my0 = h + 0.06, my1 = h + 0.48;
  // Monitor stand
  pushPoly([[mx0 + 0.06, h, mz1 + 0.12], [mx1 - 0.04, h, mz1 + 0.12], [mx1 - 0.04, my0, mz2 - 0.12], [mx0 + 0.06, my0, mz2 - 0.12]],
    C([168, 160, 144], 0.94), ed, 0.7, -0.011);
  // CRT chassis
  pushPoly([[mx0, my1, mz1], [mx1, my1, mz1], [mx1, my1, mz2], [mx0, my1, mz2]], C([204, 196, 176], 1.02), ed, 0.8, -0.014);
  pushPoly([[mx0, my0, mz1], [mx1, my0, mz1], [mx1, my1, mz1], [mx0, my1, mz1]], C([178, 170, 152], 0.95), ed, 0.8, -0.014);
  pushPoly([[mx1, my0, mz1], [mx1, my0, mz2], [mx1, my1, mz2], [mx1, my1, mz1]], C([192, 184, 166], 0.98), ed, 0.9, -0.016);
  // Recessed CRT screen (glows cyan/teal when powerOn, dark glass when off)
  const scPts = [[mx1 + 0.005, my0 + 0.05, mz1 + 0.05], [mx1 + 0.005, my0 + 0.05, mz2 - 0.05], [mx1 + 0.005, my1 - 0.05, mz2 - 0.05], [mx1 + 0.005, my1 - 0.05, mz1 + 0.05]];
  const glowPulse = 0.92 + 0.08 * Math.sin(t * 5.2);
  const scrFill = powerOn ? shade([74, 186, 206], glowPulse) : C([26, 32, 36], 0.9);
  pushPoly(scPts, scrFill, C([42, 46, 48], 0.95), 0.9, -0.018);
  if (powerOn) {
    // Tiny glowing desktop icon lines + green power LED
    pushLine3([mx1 + 0.008, my1 - 0.12, mz1 + 0.10], [mx1 + 0.008, my1 - 0.12, mz1 + 0.34], "rgba(210,250,255,0.75)", 1.0, -0.019);
    pushLine3([mx1 + 0.008, my1 - 0.18, mz1 + 0.10], [mx1 + 0.008, my1 - 0.18, mz1 + 0.28], "rgba(210,250,255,0.55)", 0.9, -0.019);
    const led = A.proj([mx1 + 0.008, my0 + 0.025, mz1 + 0.08]);
    if (led.d > A.NEAR) {
      A.drawQ.push({ d: led.d - 0.02, fn: () => { A.ctx.fillStyle = "#52ff7a"; A.ctx.beginPath(); A.ctx.arc(led.x, led.y, 1.3, 0, Math.PI * 2); A.ctx.fill(); } });
    }
  }

  // Mechanical Keyboard + Mousepad + Mouse
  pushPoly([[mx1 + 0.06, h + 0.012, 2.52], [x1 - 0.06, h + 0.012, 2.52], [x1 - 0.06, h + 0.012, 3.02], [mx1 + 0.06, h + 0.012, 3.02]],
    C([202, 194, 174], 1.0), ed, 0.7, -0.013);
  pushLine3([mx1 + 0.10, h + 0.015, 2.56], [mx1 + 0.10, h + 0.015, 2.98], C([128, 120, 108], 0.8), 1.0, -0.014);
  pushLine3([mx1 + 0.16, h + 0.015, 2.56], [mx1 + 0.16, h + 0.015, 2.98], C([128, 120, 108], 0.8), 1.0, -0.014);
  // Mousepad + Mouse
  pushPoly([[mx1 + 0.08, h + 0.006, 2.18], [x1 - 0.06, h + 0.006, 2.18], [x1 - 0.06, h + 0.006, 2.40], [mx1 + 0.08, h + 0.006, 2.40]],
    C([52, 66, 84], 0.94), null, 0, -0.012);
  pushPoly([[mx1 + 0.13, h + 0.018, 2.25], [mx1 + 0.22, h + 0.018, 2.25], [mx1 + 0.22, h + 0.018, 2.34], [mx1 + 0.13, h + 0.018, 2.34]],
    C([206, 198, 180], 1.0), ed, 0.6, -0.014);
}

function buildStool(C) {
  const cx = A.STOOL.x, cz = A.STOOL.z, r = A.STOOL.r, h = A.STOOL.h;
  const ed = C([46, 30, 18], 0.95);
  // Contact shadow
  const shPts = [];
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    shPts.push([cx + Math.cos(a) * r * 1.18, 0.003, cz + Math.sin(a) * r * 1.18]);
  }
  pushPoly(shPts, "rgba(10,8,6,0.34)", null, 0, 0.018);

  // 4 splayed legs + cross rungs
  const legAngs = [0.6, 2.2, 3.8, 5.4];
  const legs = legAngs.map(a => ({
    top: [cx + Math.cos(a) * r * 0.68, h - 0.03, cz + Math.sin(a) * r * 0.68],
    bot: [cx + Math.cos(a) * r * 0.95, 0, cz + Math.sin(a) * r * 0.95]
  }));
  for (const lg of legs) pushLine3(lg.top, lg.bot, C([106, 74, 46], 0.95), 3.0, -0.005);
  for (let i = 0; i < 4; i++) {
    const a = legs[i], b = legs[(i + 1) % 4];
    const p1 = [A.lerp(a.top[0], a.bot[0], 0.62), h * 0.36, A.lerp(a.top[2], a.bot[2], 0.62)];
    const p2 = [A.lerp(b.top[0], b.bot[0], 0.62), h * 0.36, A.lerp(b.top[2], b.bot[2], 0.62)];
    pushLine3(p1, p2, C([92, 64, 38], 0.92), 1.8, -0.006);
  }
  // Round wooden seat + thickness rim
  const topPts = [], botPts = [];
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * Math.PI * 2;
    topPts.push([cx + Math.cos(a) * r, h, cz + Math.sin(a) * r]);
    botPts.push([cx + Math.cos(a) * r, h - 0.042, cz + Math.sin(a) * r]);
  }
  pushPoly(botPts, C([108, 76, 48], 0.92), ed, 0.8, -0.008);
  pushPoly(topPts, C([148, 108, 70], 1.02), ed, 0.9, -0.011);
  // Seat wood grain
  pushLine3([cx - r * 0.65, h + 0.002, cz - r * 0.25], [cx + r * 0.65, h + 0.002, cz - r * 0.25], C([118, 82, 50], 0.72), 0.6, -0.012);
  pushLine3([cx - r * 0.55, h + 0.002, cz + r * 0.25], [cx + r * 0.55, h + 0.002, cz + r * 0.25], C([118, 82, 50], 0.72), 0.6, -0.012);
}

function buildBulb(C, L) {
  // Skip ceiling bulb when zoomed tightly into windowsill to guarantee zero bleed
  if (A.view === "window" && !A.camAnim) return;
  const bx = A.BULB.x, by = A.BULB.y, bz = A.BULB.z;
  const pCeil = A.proj([bx, A.YC, bz]), pSock = A.proj([bx, by + 0.08, bz]), pBulb = A.proj([bx, by, bz]);
  if (pBulb.d < A.NEAR) return;

  A.drawQ.push({
    d: pBulb.d - 0.04,
    fn: () => {
      // Braided ceiling cord + canopy
      A.ctx.strokeStyle = C([38, 34, 30], 1); A.ctx.lineWidth = 2.0;
      A.ctx.beginPath(); A.ctx.moveTo(pCeil.x, pCeil.y); A.ctx.lineTo(pSock.x, pSock.y); A.ctx.stroke();
      A.ctx.fillStyle = C([54, 48, 42], 1);
      A.ctx.beginPath(); A.ctx.ellipse(pCeil.x, pCeil.y, 7, 2.5, 0, 0, Math.PI * 2); A.ctx.fill();

      // Volumetric warm light cone when lit
      if (L > 0.05) {
        A.ctx.save();
        A.ctx.globalCompositeOperation = "lighter";
        const g1 = A.ctx.createRadialGradient(pBulb.x, pBulb.y, 2, pBulb.x, pBulb.y, 92);
        g1.addColorStop(0, "rgba(255,214,126," + (0.34 * L).toFixed(3) + ")");
        g1.addColorStop(0.45, "rgba(255,176,78," + (0.12 * L).toFixed(3) + ")");
        g1.addColorStop(1, "rgba(255,150,50,0)");
        A.ctx.fillStyle = g1;
        A.ctx.beginPath(); A.ctx.arc(pBulb.x, pBulb.y, 92, 0, Math.PI * 2); A.ctx.fill();
        A.ctx.restore();
      }

      // Brass socket
      A.ctx.fillStyle = C([158, 126, 68], 1.05);
      A.ctx.fillRect(pSock.x - 3.5, pSock.y - 2, 7, 8);
      A.ctx.strokeStyle = C([62, 46, 24], 1); A.ctx.lineWidth = 0.7;
      A.ctx.strokeRect(pSock.x - 3.5, pSock.y - 2, 7, 8);

      // Edison glass bulb + tungsten filament
      A.ctx.beginPath(); A.ctx.ellipse(pBulb.x, pBulb.y + 4, 6.2, 8.2, 0, 0, Math.PI * 2);
      A.ctx.fillStyle = L > 0.2 ? "rgba(255,238,184," + A.lerp(0.45, 0.96, L).toFixed(3) + ")" : "rgba(185,180,168,0.48)";
      A.ctx.fill();
      A.ctx.strokeStyle = L > 0.2 ? "rgba(255,216,120,0.85)" : "rgba(95,90,82,0.75)";
      A.ctx.lineWidth = 0.9; A.ctx.stroke();
      // Glowing filament loop
      A.ctx.strokeStyle = L > 0.2 ? "#fff6cc" : "rgba(90,80,70,0.6)";
      A.ctx.lineWidth = 1.0;
      A.ctx.beginPath();
      A.ctx.moveTo(pBulb.x - 2.2, pBulb.y + 1);
      A.ctx.quadraticCurveTo(pBulb.x, pBulb.y + 8.5, pBulb.x + 2.2, pBulb.y + 1);
      A.ctx.stroke();

      // Pull-cord string with physics jiggle + brass acorn bead
      const cordTop = [pSock.x + 3.5, pSock.y + 3];
      const cordBot = A.proj([bx + 0.055 + A.cordJig * 0.012, by - 0.36, bz]);
      const midX = (cordTop[0] + cordBot.x) / 2 + A.cordJig * 1.4;
      const midY = (cordTop[1] + cordBot.y) / 2;
      A.ctx.strokeStyle = C([192, 180, 152], 0.95); A.ctx.lineWidth = 1.1;
      A.ctx.beginPath();
      A.ctx.moveTo(cordTop[0], cordTop[1]);
      A.ctx.quadraticCurveTo(midX, midY, cordBot.x, cordBot.y);
      A.ctx.stroke();
      A.ctx.fillStyle = C([178, 138, 72], 1.05);
      A.ctx.beginPath(); A.ctx.ellipse(cordBot.x, cordBot.y + 2, 2.3, 3.2, 0, 0, Math.PI * 2); A.ctx.fill();
      A.ctx.strokeStyle = C([68, 48, 22], 1); A.ctx.lineWidth = 0.6; A.ctx.stroke();
    }
  });
}

function buildRoom(now, L, ti, powerOn) {
  const t = now / 1000;
  const flick = 1 + (L > 0.1 ? Math.sin(t * 24) * 0.004 : 0);
  const C = makeColorFn(L, ti);

  shellMode = true;
  A.shellQ.length = 0;

  // Ceiling (skip when zoomed tightly into windowsill so there is zero ceiling seam line)
  if (!(A.view === "window" && !A.camAnim)) {
    pushPoly(A.ROOM.map(p => [p[0], A.YC, p[1]]), C([174, 158, 136], 0.84 * flick), C([62, 50, 40], 0.9), 1.0, 0.04);
    // Subtle ceiling water-stain patch near back-right corner
    pushPoly([[0.65, A.YC - 0.002, 3.4], [1.65, A.YC - 0.002, 3.5], [1.40, A.YC - 0.002, 4.4], [0.55, A.YC - 0.002, 4.2]],
      "rgba(72,58,42,0.14)", null, 0, 0.036);
  }

  // Floor base + worn checkerboard/linoleum tiles cleanly reaching PLAY door at z = 5.45
  pushPoly(A.ROOM.map(p => [p[0], 0, p[1]]), C([162, 144, 120], 0.92), null, 0, 5.0);
  const ts = 0.44;
  for (let gx = -5; gx <= 4; gx++) {
    for (let gz = 0; gz <= 13; gz++) {
      const x0 = gx * ts, x1 = x0 + ts, z0 = gz * ts, z1 = z0 + ts;
      const clipped = clipPolyToRoom([[x0, z0], [x1, z0], [x1, z1], [x0, z1]]);
      if (clipped.length < 3) continue;
      const alt = ((gx + gz) & 1) ? 0.93 : 1.04;
      const wear = 0.94 + A.hash2(gx + 11, gz + 23) * 0.12;
      const dBulb = Math.hypot((x0 + x1) / 2 - A.BULB.x, (z0 + z1) / 2 - A.BULB.z);
      const glow = 1 + L * 0.16 * Math.max(0, 1 - dBulb / 3.4);
      const k = alt * wear;
      pushPoly(clipped.map(p => [p[0], 0.001, p[1]]), C([178 * k, 158 * k, 134 * k], glow), C([118, 102, 84], 0.78), 0.7, 0.026);
    }
  }

  // Window sunbeam (daytime) or cool moonlight shaft (night) on floor
  if (ti.dayMix > 0.12 && ti.weather !== "rain") {
    const beamA = ti.dayMix * (ti.weather === "overcast" ? 0.14 : 0.34);
    pushPoly([[0.15, 0.005, 2.25], [1.38, 0.005, 2.25], [1.18, 0.005, 3.92], [-0.10, 0.005, 3.92]],
      "rgba(255,240,185," + beamA.toFixed(3) + ")", null, 0, 0.020);
    pushLine3([0.68, 0.006, 2.25], [0.52, 0.006, 3.92], "rgba(155,130,95," + (beamA * 0.85).toFixed(3) + ")", 1.3, 0.019);
    pushLine3([0.02, 0.006, 3.08], [1.26, 0.006, 3.08], "rgba(155,130,95," + (beamA * 0.85).toFixed(3) + ")", 1.3, 0.019);
  } else if (ti.isNight && L < 0.5) {
    const mA = (1 - L) * 0.14;
    pushPoly([[0.15, 0.005, 2.25], [1.38, 0.005, 2.25], [1.18, 0.005, 3.92], [-0.10, 0.005, 3.92]],
      "rgba(150,182,235," + mA.toFixed(3) + ")", null, 0, 0.020);
  }

  // Main 4 walls + scuffed baseboards + gritty peeling plaster patches & cracks
  const walls = [
    { a: [-A.XW, A.ZF], b: [-A.XW, A.ZCH], col: [204, 186, 156], k: 0.96 },
    { a: [-A.XW, A.ZCH], b: [-A.XB, A.ZB], col: [194, 174, 144], k: 0.89 },
    { a: [-A.XB, A.ZB], b: [A.XB, A.ZB], col: [188, 168, 138], k: 0.85 },
    { a: [A.XB, A.ZB], b: [A.XW, A.ZCH], col: [196, 178, 148], k: 0.89 }
  ];
  for (let wi = 0; wi < walls.length; wi++) {
    const wl = walls[wi];
    pushPoly(wallQuad(wl.a, wl.b, 0, A.YC), C(wl.col, wl.k * flick), C([54, 44, 36], 0.9), 1.3, 0.28);
    // Damp corner grime band near floor
    pushPoly(wallQuad(wl.a, wl.b, 0.13, 0.42), "rgba(52,42,30,0.08)", null, 0, 0.22);
    // Scuffed baseboard
    pushPoly(wallQuad(wl.a, wl.b, 0, 0.13), C([102, 74, 50], wl.k), C([52, 36, 24], 0.9), 0.85, -0.04);
  }
  // Peeling plaster patches & hairline wall cracks (shitty apartment patina)
  const patches = [
    { a: [A.XB, A.ZB], b: [A.XW, A.ZCH], u1: 0.28, u2: 0.56, y1: 1.48, y2: 1.84 },
    { a: [A.XB, A.ZB], b: [A.XW, A.ZCH], u1: 0.62, u2: 0.78, y1: 0.52, y2: 0.78 },
    { a: [-A.XW, A.ZCH], b: [-A.XB, A.ZB], u1: 0.12, u2: 0.30, y1: 0.46, y2: 0.74 },
    { a: [-A.XB, A.ZB], b: [A.XB, A.ZB], u1: 0.04, u2: 0.16, y1: 2.38, y2: 2.68 }
  ];
  for (const p of patches) {
    const q = [
      wallPt(p.a, p.b, p.u1, p.y1, 0.003), wallPt(p.a, p.b, p.u2, p.y1 + 0.05, 0.003),
      wallPt(p.a, p.b, p.u2 - 0.04, p.y2, 0.003), wallPt(p.a, p.b, p.u1 + 0.03, p.y2 - 0.04, 0.003)
    ];
    pushPoly(q, C([172, 154, 128], 0.90), C([138, 120, 98], 0.55), 0.45, 0.18);
  }
  // Hairline crack on back-right wall
  pushLine3(wallPt([A.XB, A.ZB], [A.XW, A.ZCH], 0.42, 2.65, 0.004), wallPt([A.XB, A.ZB], [A.XW, A.ZCH], 0.47, 2.24, 0.004), C([112, 96, 78], 0.72), 0.65, 0.16);
  pushLine3(wallPt([A.XB, A.ZB], [A.XW, A.ZCH], 0.47, 2.24, 0.004), wallPt([A.XB, A.ZB], [A.XW, A.ZCH], 0.44, 1.96, 0.004), C([112, 96, 78], 0.72), 0.55, 0.16);

  // Right wall split around window
  const rsegs = [
    [[A.XW, A.ZF], [A.XW, A.WIN.z1], 0, A.YC],
    [[A.XW, A.WIN.z2], [A.XW, A.ZCH], 0, A.YC],
    [[A.XW, A.WIN.z1], [A.XW, A.WIN.z2], 0, A.WIN.y1],
    [[A.XW, A.WIN.z1], [A.XW, A.WIN.z2], A.WIN.y2, A.YC]
  ];
  for (const s of rsegs) pushPoly(wallQuad(s[0], s[1], s[2], s[3]), C([208, 190, 162], 0.98 * flick), null, 0, 0.28);
  pushPoly(wallQuad([A.XW, A.ZF], [A.XW, A.WIN.z1], 0, 0.13), C([102, 74, 50], 0.98), C([52, 36, 24], 0.9), 0.85, -0.04);
  pushPoly(wallQuad([A.XW, A.WIN.z2], [A.XW, A.ZCH], 0, 0.13), C([102, 74, 50], 0.98), C([52, 36, 24], 0.9), 0.85, -0.04);
  pushLine3([A.XW, 0, A.ZF], [A.XW, A.YC, A.ZF], C([54, 44, 36], 0.9), 1.3, 0);

  buildWindow(now, C, L, t, ti);
  shellMode = false;

  // Interior furniture & objects (skip desk/corkboard/calendar when fully zoomed on windowsill for zero bleed)
  if (!(A.view === "window" && !A.camAnim)) {
    buildDoor(C, now, ti);
    buildCalendar(C);
    buildCorkboard(C);
    buildDesk(C, t, powerOn);
    buildStool(C);
    buildBulb(C, L);
  }
}

function drawCat(now, L, ti) {
  const C = makeColorFn(L, ti);
  const fur = [226, 152, 72], furD = [194, 122, 52], cream = [248, 226, 190], stripe = [132, 74, 28];
  const base = A.camSpace([A.cat.x, A.cat.y, A.cat.z])[2];
  const parts = [];
  const cy = Math.cos(A.cat.yaw), sy = Math.sin(A.cat.yaw);
  const W = (f, r, u) => [A.cat.x + sy * f + cy * r, A.cat.y + u, A.cat.z + cy * f - sy * r];

  const walking = A.cat.st === "walk";
  const sitting = A.cat.st === "sit" || A.cat.st === "idle";
  const held = A.cat.st === "held";
  const air = A.cat.st === "air";
  const tt = now / 1000;

  // Ground shadow
  const shY = A.cat.onStool ? A.STOOL.h + 0.003 : (A.cat.onCrt ? A.CRT_TOP_Y + 0.003 : (A.cat.onDesk ? A.DESK.h + 0.003 : 0.004));
  const shScale = A.clamp(1 - (A.cat.y - (A.cat.onStool ? A.STOOL.h : 0)) * 0.45, 0.35, 1);
  const shPts = [];
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    shPts.push([A.cat.x + Math.cos(a) * 0.17 * shScale, shY, A.cat.z + Math.sin(a) * 0.14 * shScale]);
  }
  pushPoly(shPts, "rgba(10,8,6," + (0.34 * shScale).toFixed(3) + ")", null, 0, 0.015);

  function ell(c, rf, rr, ru, col, outline) {
    const p = A.proj(c); if (p.d < A.NEAR) return;
    const px = A.proj([c[0] + rr, c[1], c[2]]), py = A.proj([c[0], c[1] + ru, c[2]]);
    const rx = Math.max(0.8, Math.hypot(px.x - p.x, px.y - p.y));
    const ry = Math.max(0.8, Math.abs(py.y - p.y));
    parts.push({
      d: A.camSpace(c)[2],
      fn: () => {
        A.ctx.beginPath(); A.ctx.ellipse(p.x, p.y, rx, ry, 0, 0, Math.PI * 2);
        const g = A.ctx.createRadialGradient(p.x - rx * 0.32, p.y - ry * 0.38, rx * 0.1, p.x, p.y, Math.max(rx, ry) * 1.1);
        g.addColorStop(0, C(col, 1.10)); g.addColorStop(1, C(col, 0.82));
        A.ctx.fillStyle = g; A.ctx.fill();
        if (outline !== false) { A.ctx.strokeStyle = C([86, 48, 18], 0.95); A.ctx.lineWidth = Math.max(0.55, rx * 0.055); A.ctx.stroke(); }
      }
    });
  }
  function tri(pts, col) {
    const sp = A.screenPoly(pts); if (!sp) return;
    parts.push({
      d: A.depthOf(pts) - 0.001,
      fn: () => {
        A.ctx.beginPath(); sp.forEach((p, i) => i ? A.ctx.lineTo(p[0], p[1]) : A.ctx.moveTo(p[0], p[1])); A.ctx.closePath();
        A.ctx.fillStyle = C(col, 1); A.ctx.fill();
        A.ctx.strokeStyle = C([86, 48, 18], 0.95); A.ctx.lineWidth = 0.65; A.ctx.stroke();
      }
    });
  }
  function seg(a, b, wd, col, bias) {
    const ca = A.camSpace(a), cb = A.camSpace(b); if (ca[2] < A.NEAR || cb[2] < A.NEAR) return;
    const pa = A.projC(ca), pb = A.projC(cb);
    const wpx = Math.max(1.1, Math.abs(A.proj([a[0] + wd, a[1], a[2]]).x - pa.x));
    parts.push({
      d: (ca[2] + cb[2]) / 2 + (bias || 0.001),
      fn: () => {
        A.ctx.beginPath(); A.ctx.moveTo(pa.x, pa.y); A.ctx.lineTo(pb.x, pb.y);
        A.ctx.strokeStyle = C(col, 1); A.ctx.lineWidth = wpx; A.ctx.lineCap = "round"; A.ctx.stroke();
      }
    });
  }

  const bob = walking ? Math.abs(Math.sin(A.cat.ph * Math.PI)) * 0.010 : 0;
  const crouch = A.cat.st === "crouch" ? A.cat.crouch * 0.045 : 0;
  const wig = held ? Math.sin(tt * 14) : 0;
  // Realistic cat proportions: compact torso ~0.18m above ground when walking, leg height ~0.11m
  const bodyY = (sitting ? 0.115 : 0.145) + bob - crouch;
  const sqk = A.cat.sq ? Math.max(0, 1 - (now - A.cat.sq) / 220) : 0;
  const squash = 1 - 0.16 * Math.sin(Math.PI * (1 - sqk)) * sqk;

  // Tail (6 curved segments with stripes)
  let prev = W(-0.16, 0, (sitting ? 0.075 : 0.155) + bob);
  for (let i = 1; i <= 6; i++) {
    const u = i / 6;
    const sway = Math.sin(tt * 2.3 + i * 0.6) * (walking ? 0.045 : 0.032) + (held ? wig * 0.03 * u : 0);
    let f = -0.16 - 0.032 * i, up;
    if (sitting) { up = 0.055 + (i > 4 ? (i - 4) * 0.025 : 0); f = -0.12 - 0.042 * i; }
    else if (air || held) up = 0.16 + 0.032 * i;
    else up = 0.155 + 0.028 * i + bob;
    if (A.cat.st === "jump") up = 0.20 + 0.028 * i;
    const p = W(f, sway - (sitting ? 0.095 * u : 0), up);
    seg(prev, p, 0.025 * (1 - u * 0.36), i % 2 ? stripe : fur, 0.002);
    prev = p;
  }

  // Realistic-proportion articulated 4 legs (hip/shoulder -> knee/elbow -> paw)
  // Proportions: shoulder/hip at ~0.105m, realistic short-to-medium cat legs (~0.10m total height, NOT stilt-long)
  const hipY = bodyY - 0.042;
  const legDefs = [
    { f: 0.095, r: 0.056, phase: 0, front: true },
    { f: 0.095, r: -0.056, phase: Math.PI, front: true },
    { f: -0.095, r: 0.060, phase: Math.PI * 0.85, front: false },
    { f: -0.095, r: -0.060, phase: Math.PI * 1.85, front: false }
  ];
  for (let i = 0; i < legDefs.length; i++) {
    const lg = legDefs[i];
    if (sitting && !lg.front) {
      // Folded hind haunch + tucked rear paw
      ell(W(-0.085, lg.r * 1.18, 0.062), 0.068, 0.038, 0.056, furD);
      ell(W(-0.035, lg.r * 1.05, 0.018), 0.028, 0.024, 0.016, cream, false);
      continue;
    }
    let footF = lg.f, footY = 0.016, kneeF = lg.f + (lg.front ? -0.012 : 0.018), kneeY = hipY * 0.52;
    if (walking) {
      const ang = A.cat.ph * Math.PI * 2 + lg.phase;
      const sw = Math.sin(ang);
      const lift = Math.max(0, Math.cos(ang));
      footF += sw * 0.052;
      footY = 0.016 + lift * 0.034;
      kneeF = (lg.f + footF) * 0.5 + (lg.front ? -0.010 : 0.020) + lift * 0.012;
      kneeY = (hipY + footY) * 0.5 + lift * 0.014;
    } else if (sitting && lg.front) {
      footF = 0.088; footY = 0.016;
      kneeF = 0.082; kneeY = hipY * 0.54;
    } else if (held) {
      const kick = Math.sin(tt * 12 + i * 1.6);
      footF = lg.f + kick * 0.025;
      footY = 0.025 + Math.abs(kick) * 0.022;
      kneeF = (lg.f + footF) * 0.5;
      kneeY = (hipY + footY) * 0.5;
    } else if (air || A.cat.st === "jump") {
      footF = lg.f + (lg.front ? 0.055 : -0.055);
      footY = 0.035;
      kneeF = (lg.f + footF) * 0.5;
      kneeY = (hipY + footY) * 0.5 + 0.015;
    }
    const pTop = W(lg.f, lg.r, hipY + bob - crouch);
    const pMid = W(kneeF, lg.r, kneeY);
    const pBot = W(footF, lg.r, footY);
    seg(pTop, pMid, 0.026, furD, 0.001);
    seg(pMid, pBot, 0.022, fur, 0.0005);
    ell(pBot, 0.026, 0.024, 0.016, cream, false);
  }

  // Torso
  if (sitting) {
    ell(W(-0.025, 0, 0.125 * squash), 0.12, 0.10, 0.125 * squash, fur);
    ell(W(0.055, 0, 0.115), 0.055, 0.065, 0.085, cream, false);
  } else {
    ell(W(-0.015, 0, bodyY * squash + 0.012), 0.175, 0.088, 0.080 * squash, fur);
    ell(W(0.095, 0, bodyY - 0.01), 0.065, 0.068, 0.062, cream, false);
  }
  // Tabby back stripes
  for (let k = 0; k < 3; k++) {
    const f = -0.09 + k * 0.055;
    seg(W(f, 0.048, (sitting ? 0.21 : bodyY + 0.068)), W(f, -0.048, (sitting ? 0.21 : bodyY + 0.068)), 0.011, stripe, -0.001);
  }

  // Head + ears + eyes + nose
  const headF = sitting ? 0.065 : 0.175;
  const headU = (sitting ? 0.285 : bodyY + 0.095) + bob - crouch * 0.6;
  const hc = W(headF, 0, headU);
  ell(hc, 0.088, 0.094, 0.082, fur);

  const earTw = (A.cat.earTw && now - A.cat.earTw < 300) ? Math.sin((now - A.cat.earTw) / 300 * Math.PI) * 0.018 : 0;
  for (const sd of [-1, 1]) {
    const b1 = W(headF - 0.018, sd * 0.032, headU + 0.056);
    const b2 = W(headF - 0.018, sd * 0.088, headU + 0.042);
    const tip = W(headF - 0.032 - earTw, sd * 0.075, headU + 0.150 + (held ? wig * 0.005 : 0) - earTw);
    tri([b1, b2, tip], fur);
    tri([
      W(headF - 0.014, sd * 0.046, headU + 0.060),
      W(headF - 0.014, sd * 0.078, headU + 0.050),
      W(headF - 0.028, sd * 0.070, headU + 0.125)
    ], [236, 160, 150]);
  }
  const blinkNow = ((now + A.cat.blink) % A.cat.nextBlink) < 140;
  for (const sd of [-1, 1]) {
    const e = W(headF + 0.072, sd * 0.038, headU + 0.010);
    const p = A.proj(e); if (p.d < A.NEAR) continue;
    const r = Math.max(1.0, Math.abs(A.proj([e[0], e[1] + 0.019, e[2]]).y - p.y));
    parts.push({
      d: A.camSpace(e)[2] - 0.01,
      fn: () => {
        if (blinkNow || held) {
          A.ctx.strokeStyle = C([60, 36, 14], 1); A.ctx.lineWidth = Math.max(0.8, r * 0.24);
          A.ctx.beginPath(); A.ctx.arc(p.x, p.y, r * 0.78, 0.15 * Math.PI, 0.85 * Math.PI); A.ctx.stroke();
          return;
        }
        A.ctx.beginPath(); A.ctx.ellipse(p.x, p.y, r * 0.62, r, 0, 0, Math.PI * 2);
        A.ctx.fillStyle = "#f4d35e"; A.ctx.fill();
        A.ctx.strokeStyle = C([60, 36, 14], 1); A.ctx.lineWidth = 0.6; A.ctx.stroke();
        A.ctx.beginPath(); A.ctx.ellipse(p.x, p.y, r * 0.24, r * 0.78, 0, 0, Math.PI * 2);
        A.ctx.fillStyle = "#1c140c"; A.ctx.fill();
        A.ctx.beginPath(); A.ctx.arc(p.x + r * 0.18, p.y - r * 0.34, r * 0.18, 0, Math.PI * 2);
        A.ctx.fillStyle = "#fff"; A.ctx.fill();
      }
    });
  }
  ell(W(headF + 0.078, 0, headU - 0.032), 0.028, 0.042, 0.025, cream, false);
  const nz = W(headF + 0.102, 0, headU - 0.018), np = A.proj(nz);
  const nr = Math.max(0.8, Math.abs(A.proj([nz[0], nz[1] + 0.011, nz[2]]).y - np.y));
  parts.push({
    d: A.camSpace(nz)[2] - 0.012,
    fn: () => {
      A.ctx.beginPath(); A.ctx.moveTo(np.x - nr, np.y - nr * 0.5); A.ctx.lineTo(np.x + nr, np.y - nr * 0.5); A.ctx.lineTo(np.x, np.y + nr * 0.6); A.ctx.closePath();
      A.ctx.fillStyle = "#d8707a"; A.ctx.fill();
    }
  });

  parts.sort((a, b) => b.d - a.d);
  A.drawQ.push({
    d: base,
    fn: () => {
      A.ctx.save();
      if (air && Math.abs(A.cat.spin) > 0.01) {
        const c = A.proj([A.cat.x, A.cat.y + 0.15, A.cat.z]);
        A.ctx.translate(c.x, c.y); A.ctx.rotate(A.cat.spin); A.ctx.translate(-c.x, -c.y);
      }
      if (held) {
        const c = A.proj([A.cat.x, A.cat.y + 0.32, A.cat.z]);
        A.ctx.translate(c.x, c.y); A.ctx.rotate(Math.sin(tt * 6) * 0.08); A.ctx.translate(-c.x, -c.y);
      }
      for (const p of parts) p.fn();
      A.ctx.restore();
    }
  });
}

function rr(x, y, w, h, r) {
  A.ctx.beginPath();
  A.ctx.moveTo(x + r, y); A.ctx.arcTo(x + w, y, x + w, y + h, r);
  A.ctx.arcTo(x + w, y + h, x, y + h, r); A.ctx.arcTo(x, y + h, x, y, r);
  A.ctx.arcTo(x, y, x + w, y, r); A.ctx.closePath();
}

function drawCenteredButton(x, y, w, h, label, primary) {
  A.ctx.save();
  A.ctx.fillStyle = "rgba(0,0,0,0.58)"; rr(x + 1.5, y + 2, w, h, 4); A.ctx.fill();
  A.ctx.fillStyle = primary ? "rgba(28,22,10,0.95)" : "rgba(16,18,24,0.92)"; rr(x, y, w, h, 4); A.ctx.fill();
  A.ctx.strokeStyle = primary ? "rgb(236,190,90)" : "rgba(200,190,170,0.72)"; A.ctx.lineWidth = 1.2; rr(x + 0.6, y + 0.6, w - 1.2, h - 1.2, 4); A.ctx.stroke();
  A.ctx.font = "8px 'Press Start 2P', monospace";
  A.ctx.textAlign = "center";
  A.ctx.textBaseline = "alphabetic";
  const m = A.ctx.measureText(label);
  const asc = m.actualBoundingBoxAscent || 6;
  const desc = m.actualBoundingBoxDescent || 1;
  A.ctx.fillStyle = primary ? "rgb(255,236,180)" : "rgb(232,226,214)";
  A.ctx.fillText(label, x + w / 2, y + h / 2 + (asc - desc) / 2);
  A.ctx.restore();
  return { x, y, w, h };
}

function drawWeatherButton(x, y, w, h, weather, isNight) {
  const pal = {
    clear: isNight ? { bg: "rgba(14,20,36,0.94)", border: "rgb(148,186,246)", text: "rgb(220,236,255)" }
                   : { bg: "rgba(28,22,10,0.95)", border: "rgb(242,198,92)",  text: "rgb(255,238,182)" },
    rain:  { bg: "rgba(12,22,36,0.94)", border: "rgb(112,184,244)", text: "rgb(208,236,255)" },
    snow:  { bg: "rgba(18,24,36,0.94)", border: "rgb(206,232,255)", text: "rgb(242,250,255)" },
    storm: { bg: "rgba(22,16,34,0.95)", border: "rgb(196,158,255)", text: "rgb(236,222,255)" },
    fog:   { bg: "rgba(20,24,28,0.94)", border: "rgb(186,204,214)", text: "rgb(230,238,244)" },
  }[weather] || { bg: "rgba(28,22,10,0.95)", border: "rgb(242,198,92)", text: "rgb(255,238,182)" };
  const label = "WEATHER: " + String(weather || "clear").toUpperCase();
  A.ctx.save();
  A.ctx.fillStyle = "rgba(0,0,0,0.58)"; rr(x + 1.5, y + 2, w, h, 4); A.ctx.fill();
  A.ctx.fillStyle = pal.bg; rr(x, y, w, h, 4); A.ctx.fill();
  A.ctx.strokeStyle = pal.border; A.ctx.lineWidth = 1.25; rr(x + 0.6, y + 0.6, w - 1.2, h - 1.2, 4); A.ctx.stroke();
  A.ctx.font = "8px 'Press Start 2P', monospace";
  A.ctx.textAlign = "center";
  A.ctx.textBaseline = "alphabetic";
  const m = A.ctx.measureText(label);
  const asc = m.actualBoundingBoxAscent || 6;
  const desc = m.actualBoundingBoxDescent || 1;
  A.ctx.fillStyle = pal.text;
  A.ctx.fillText(label, x + w / 2, y + h / 2 + (asc - desc) / 2);
  A.ctx.restore();
  return { x, y, w, h };
}
})();
