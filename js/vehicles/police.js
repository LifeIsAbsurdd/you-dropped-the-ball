// Safe Max NYC Police Car (Vehicle #23) + flash overlays
(function (globalScope) {
  "use strict";
  const { v3Sub, v3Add, v3Cross, v3Norm, CabMeshBuilder, PAL } = globalScope.YDTB_VEHICLES_COMMON;
  const { wheelCenterY, addWheelSM, addArchSM, sideStrip, addFourWheels, loftZ, addSportSpokes, addBoxNoBot, paintOf, tint, recenterZ, addWheelsAt, addSpokesAt, addDiscZ, addCylZ, FLEET, SPORT, B1 } = globalScope.YDTB_VEHICLES_COMMON.lightHelpers;

  const POL = {
    white:      [0.93, 0.94, 0.96, 2],
    whiteTrim:  [0.86, 0.88, 0.91, 2],
    nypdBlue:   [0.07, 0.20, 0.62, 2],
    nypdBlueLt: [0.12, 0.30, 0.76, 2],
    shieldW:    [0.95, 0.96, 0.98, 2],
    glassBlue:  [0.11, 0.24, 0.42, 2],
    glassBlueDk:[0.08, 0.18, 0.33, 2],
    steelie:    [0.10, 0.105, 0.115, 2],
    steelieDk:  [0.06, 0.062, 0.068, 2],
    pushBar:    [0.07, 0.072, 0.080, 2],
    pushBarLt:  [0.12, 0.125, 0.135, 2],
    lensRedOff: [0.62, 0.06, 0.06, 2],
    lensBlueOff:[0.06, 0.12, 0.62, 2],
    lensClear:  [0.80, 0.84, 0.90, 2],
    silver:     [0.74, 0.77, 0.81, 2],
    exhaust:    [0.55, 0.57, 0.60, 2],
    flashRed:   [1.00, 0.10, 0.08, 8],  // MAT 17 red (live shader w=8 -> red)
    flashBlue:  [0.12, 0.32, 1.00, 10], // MAT 17 blue (preview w=10 -> blue; live needs blue branch)
  };

  // Black interceptor steel wheel with chrome center hubcap.
  function addWheelPoliceSteelie(m, cx, cy, cz, rTire, hw, sideSign, segs) {
    const rRim = rTire * 0.64;
    const rCap = rTire * 0.38;
    const xOut = cx + sideSign * hw;
    const xDish = cx + sideSign * (hw - 0.028);
    const xCap = cx + sideSign * (hw + 0.002);
    m.addCylinderX(cx, cy, cz, rTire, hw, segs, 16, PAL.tire, true, sideSign > 0, sideSign < 0);
    const nOut = [sideSign, 0, 0];
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      const c0 = Math.cos(a0), s0 = Math.sin(a0);
      const c1 = Math.cos(a1), s1 = Math.sin(a1);
      const P = (x, rr, c, s) => [x, cy + s * rr, cz + c * rr];
      const o0 = P(xOut, rTire, c0, s0), o1 = P(xOut, rTire, c1, s1);
      const r0 = P(xOut, rRim, c0, s0), r1 = P(xOut, rRim, c1, s1);
      const d0 = P(xDish, rCap, c0, s0), d1 = P(xDish, rCap, c1, s1);
      const k0 = P(xCap, rCap, c0, s0), k1 = P(xCap, rCap, c1, s1);
      if (sideSign > 0) {
        m.addQuad(o0, o1, r1, r0, 16, PAL.tire, nOut);
        m.addQuad(r0, r1, d1, d0, 16, POL.steelie);
        m.addQuad(d0, d1, k1, k0, 16, PAL.chrome);
        m.addTri([xCap, cy, cz], k0, k1, 16, PAL.chrome, nOut, nOut, nOut);
      } else {
        m.addQuad(o1, o0, r0, r1, 16, PAL.tire, nOut);
        m.addQuad(r1, r0, d0, d1, 16, POL.steelie);
        m.addQuad(d1, d0, k0, k1, 16, PAL.chrome);
        m.addTri([xCap, cy, cz], k1, k0, 16, PAL.chrome, nOut, nOut, nOut);
      }
    }
  }

  // Body side skin x at height y (matches the sedan frustums).
  function policeSideX(y) {
    if (y <= 0.28) return 0.45 + (y - 0.15) / 0.13 * 0.06;
    if (y <= 0.54) return 0.51 + (y - 0.28) / 0.26 * 0.015;
    return 0.525 + (y - 0.54) / 0.14 * -0.045;
  }

  // Flat decal quad on a flank, offset outward by `out`.
  function flankQuad(m, sx, y0, y1, z0, z1, col, out) {
    const xa = sx * (policeSideX(y0) + out), xb = sx * (policeSideX(y1) + out);
    if (sx > 0) m.addQuad([xa, y0, z1], [xa, y0, z0], [xb, y1, z0], [xb, y1, z1], 16, col, [1, 0, 0]);
    else m.addQuad([xa, y0, z0], [xa, y0, z1], [xb, y1, z1], [xb, y1, z0], 16, col, [-1, 0, 0]);
  }
  // Flat decal polygon on a flank (fan from centroid), pts = [[z, y], ...] CCW seen from +X.
  function flankPoly(m, sx, pts, col, out) {
    let cz = 0, cy = 0;
    for (const p of pts) { cz += p[0]; cy += p[1]; }
    cz /= pts.length; cy /= pts.length;
    const P = (z, y) => [sx * (policeSideX(y) + out), y, z];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      if (sx > 0) m.addTri(P(cz, cy), P(a[0], a[1]), P(b[0], b[1]), 16, col, [1, 0, 0], [1, 0, 0], [1, 0, 0]);
      else m.addTri(P(cz, cy), P(b[0], b[1]), P(a[0], a[1]), 16, col, [-1, 0, 0], [-1, 0, 0], [-1, 0, 0]);
    }
  }

  // Stroked "NYPD" door lettering. Strokes are [u0, v0, u1, v1] in a 5x7 cell, v measured upward.
  const STROKE = {
    N: [[0,0,1,7],[4,0,5,7],[0.6,7,4.4,0,1]],
    Y: [[0.4,7,2.5,3.6,1],[4.6,7,2.5,3.6,1],[2,0,3,3.8]],
    P: [[0,0,1,7],[1,6,5,7],[4,3.6,5,6],[1,3.4,5,4.4]],
    D: [[0,0,1,7],[1,6,4,7],[1,0,4,1],[4,1,5,6]],
  };
  function flankText(m, sx, text, zCenter, yBottom, px, col, out) {
    const cols = text.length * 6 - 1;
    const totalW = cols * px;
    const Z = (u) => {
      // u grows left->right as seen from outside the flank
      if (sx < 0) return zCenter - totalW / 2 + u * px;
      return zCenter + totalW / 2 - u * px;
    };
    const P = (u, v) => [sx * (policeSideX(yBottom + v * px) + out), yBottom + v * px, Z(u)];
    for (let li = 0; li < text.length; li++) {
      const base = li * 6;
      for (const st of STROKE[text[li]]) {
        if (st.length === 5) {
          // diagonal stroke from (u0,v0) to (u1,v1), thickness ~1 cell
          const u0 = base + st[0], v0 = st[1], u1 = base + st[2], v1 = st[3];
          const du = u1 - u0, dv = v1 - v0;
          const L = Math.hypot(du, dv) || 1;
          const ox = -dv / L * 0.55, oy = du / L * 0.55;
          const q = [P(u0 + ox, v0 + oy), P(u1 + ox, v1 + oy), P(u1 - ox, v1 - oy), P(u0 - ox, v0 - oy)];
          const n = [sx, 0, 0];
          if (sx > 0) m.addQuad(q[0], q[1], q[2], q[3], 16, col, n);
          else m.addQuad(q[3], q[2], q[1], q[0], 16, col, n);
        } else {
          const u0 = base + Math.min(st[0], st[2]), u1 = base + Math.max(st[0], st[2]);
          const v0 = Math.min(st[1], st[3]), v1 = Math.max(st[1], st[3]);
          const zA = Z(u0), zB = Z(u1);
          flankQuad(m, sx, yBottom + v0 * px, yBottom + v1 * px, Math.min(zA, zB), Math.max(zA, zB), col, out);
        }
      }
    }
  }

  const LB = {
    x0: -0.405, x1: 0.405,
    y0: 1.112, y1: 1.196,
    zF: 0.030, zR: -0.190,
    redX: [-0.392, -0.112],
    blueX: [0.112, 0.392],
    midX: [-0.100, 0.100],
  };

  function buildPoliceCarSafeMax() {
    const m = new CabMeshBuilder();
    const P = POL.white, T = POL.whiteTrim;
    const segs = 10;
    const rWheel = 0.205;
    const wzF = 0.70, wzR = -0.70;
    const cy = wheelCenterY(rWheel, segs);

    // ---- Body (Crown Vic style 4-door sedan, same shell family as buildSedanSafeMax) ----
    m.addFrustum(-0.45, 0.45, -1.06, 1.06, 0.15, -0.51, 0.51, -1.12, 1.12, 0.28, 16, PAL.rubber, false, true);
    m.addFrustum(-0.51, 0.51, -1.12, 1.12, 0.28, -0.525, 0.525, -1.11, 1.11, 0.54, 16, P, true, true);
    m.addFrustum(-0.525, 0.525, -1.11, 1.11, 0.54, -0.48, 0.48, -0.70, 0.50, 0.68, 16, P, true, false);

    // Hood
    const hoodT = [[-0.47, 0.68, 0.48], [0.47, 0.68, 0.48], [0.43, 0.58, 1.12], [-0.43, 0.58, 1.12]];
    const hoodB = [[-0.48, 0.54, 0.48], [0.48, 0.54, 0.48], [0.46, 0.54, 1.12], [-0.46, 0.54, 1.12]];
    m.addQuad(hoodT[3], hoodT[2], hoodT[1], hoodT[0], 16, P);
    m.addQuad(hoodB[3], hoodB[2], hoodT[2], hoodT[3], 16, P);
    m.addQuad(hoodB[2], hoodB[1], hoodT[1], hoodT[2], 16, P);
    m.addQuad(hoodB[0], hoodB[3], hoodT[3], hoodT[0], 16, P);

    // Trunk deck
    const trT = [[-0.47, 0.68, -0.66], [0.47, 0.68, -0.66], [0.44, 0.62, -1.12], [-0.44, 0.62, -1.12]];
    const trB = [[-0.48, 0.54, -0.66], [0.48, 0.54, -0.66], [0.46, 0.54, -1.12], [-0.46, 0.54, -1.12]];
    m.addQuad(trT[0], trT[1], trT[2], trT[3], 16, P);
    m.addQuad(trB[2], trB[3], trT[3], trT[2], 16, P);
    m.addQuad(trB[1], trB[2], trT[2], trT[1], 16, P);
    m.addQuad(trB[3], trB[0], trT[0], trT[3], 16, P);

    // Greenhouse: blue-tinted glass, black roof panel
    m.addFrustum(-0.45, 0.45, -0.64, 0.46, 0.675, -0.36, 0.36, -0.30, 0.16, 1.04, 16, POL.glassBlue, true, true);
    m.addFrustum(-0.37, 0.37, -0.32, 0.18, 1.03, -0.30, 0.30, -0.26, 0.12, 1.075, 16, P, false, false);

    // Black A / B / C pillars
    for (const sx of [-1, 1]) {
      m.addStrut([sx * 0.455, 0.68, 0.455], [sx * 0.365, 1.035, 0.155], 0.042, 0.040, 16, PAL.black); // A
      m.addStrut([sx * 0.448, 0.68, -0.06], [sx * 0.368, 1.035, -0.06], 0.040, 0.032, 16, PAL.black); // B
      m.addStrut([sx * 0.455, 0.68, -0.62], [sx * 0.365, 1.035, -0.30], 0.070, 0.046, 16, PAL.black); // C
    }
    // Black windshield / rear window header strips
    m.addStrut([-0.37, 1.035, 0.158], [0.37, 1.035, 0.158], 0.026, 0.022, 16, PAL.black);
    m.addStrut([-0.37, 1.035, -0.302], [0.37, 1.035, -0.302], 0.026, 0.022, 16, PAL.black);

    // Windshield wipers (dark), lying at the base of the sloped windshield
    for (const wx of [-0.20, 0.17]) {
      m.addStrut([wx - 0.15, 0.706, 0.440], [wx + 0.15, 0.716, 0.414], 0.016, 0.012, 16, PAL.black);
    }
    // Rear window wiper? no.

    // ---- Bumpers ----
    m.addFrustum(-0.535, 0.535, 1.08, 1.20, 0.17, -0.525, 0.525, 1.08, 1.185, 0.32, 16, PAL.bumper, false, false);
    m.addBox(-0.54, 0.21, 1.13, 0.54, 0.275, 1.208, 16, PAL.rubber);
    m.addFrustum(-0.535, 0.535, -1.20, -1.08, 0.17, -0.525, 0.525, -1.185, -1.08, 0.32, 16, PAL.bumper, false, false);
    m.addBox(-0.54, 0.21, -1.208, 0.54, 0.275, -1.13, 16, PAL.rubber);

    // Grille + chrome slats
    m.addBox(-0.24, 0.36, 1.115, 0.24, 0.52, 1.15, 16, PAL.grilleDark);
    for (const gy of [0.40, 0.445, 0.49]) {
      m.addBox(-0.22, gy - 0.009, 1.145, 0.22, gy + 0.009, 1.162, 16, PAL.chrome);
    }
    // Plates (NY gold)
    m.addBox(-0.11, 0.205, 1.209, 0.11, 0.285, 1.222, 16, PAL.plate);
    m.addBox(-0.11, 0.38, -1.215, 0.11, 0.47, -1.198, 16, PAL.plate);

    // ---- Heavy-duty black front push bumper (ram bar) ----
    const PB = POL.pushBar;
    for (const sx of [-1, 1]) {
      // mounting brackets from bumper face to the guard
      m.addBox(sx * 0.30 - 0.035, 0.22, 1.19, sx * 0.30 + 0.035, 0.30, 1.30, 16, PB);
      // vertical uprights
      m.addBox(sx * 0.30 - 0.030, 0.20, 1.285, sx * 0.30 + 0.030, 0.60, 1.345, 16, PB);
    }
    // crossbars
    m.addBox(-0.40, 0.225, 1.292, 0.40, 0.285, 1.340, 16, PB);          // lower
    m.addBox(-0.40, 0.505, 1.292, 0.40, 0.575, 1.340, 16, POL.pushBarLt); // upper
    // outer wrap-around wings to the bumper corners
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.40 : -0.50, x1 = sx > 0 ? 0.50 : -0.40;
      m.addBox(x0, 0.225, 1.20, x1, 0.285, 1.340, 16, PB);
    }

    // ---- Lights ----
    for (const sx of [-1, 1]) {
      const hx0 = Math.min(sx * 0.28, sx * 0.44), hx1 = Math.max(sx * 0.28, sx * 0.44);
      m.addBox(hx0, 0.38, 1.10, hx1, 0.50, 1.155, 17, PAL.headlight);
      // amber corner markers on the front bumper corners
      const ax0 = Math.min(sx * 0.455, sx * 0.525), ax1 = Math.max(sx * 0.455, sx * 0.525);
      m.addBox(ax0, 0.345, 1.186, ax1, 0.405, 1.206, 16, PAL.amber);
      // rear taillights (wrap onto the rear corners)
      const tx0 = Math.min(sx * 0.30, sx * 0.50), tx1 = Math.max(sx * 0.30, sx * 0.50);
      m.addBox(tx0, 0.42, -1.155, tx1, 0.54, -1.07, 17, PAL.taillight);
      const rx0 = Math.min(sx * 0.50, sx * 0.527), rx1 = Math.max(sx * 0.50, sx * 0.527);
      m.addBox(rx0, 0.42, -1.14, rx1, 0.54, -1.02, 17, PAL.taillight);
    }

    // Dual exhaust tips
    for (const ex of [-0.36, 0.36]) {
      m.addCylinderAxis([ex, 0.135, -1.17], [ex, 0.135, -1.245], 0.030, 0.030, 8, 16, POL.exhaust, true, false, false);
      m.addCylinderAxis([ex, 0.135, -1.236], [ex, 0.135, -1.246], 0.021, 0.021, 8, 16, PAL.grilleDark, false, false, true);
    }

    // Rear trunk whip antenna (driver side)
    m.addCylinderAxis([-0.36, 0.64, -1.02], [-0.36, 0.675, -1.02], 0.022, 0.016, 6, 16, PAL.black, false, false, false);
    m.addCylinderAxis([-0.36, 0.675, -1.02], [-0.375, 1.20, -1.10], 0.008, 0.0035, 5, 16, PAL.black, false, false, true);

    // ---- Side details: belt trim, seams, handles, mirrors, livery ----
    for (const sx of [-1, 1]) {
      flankQuad(m, sx, 0.545, 0.575, -0.62, 0.46, PAL.chrome, 0.003);
      // Door seams strictly under the A / B / C pillar bases
      for (const zSeam of [-0.62, -0.06, 0.455]) {
        flankQuad(m, sx, 0.30, 0.66, zSeam - 0.007, zSeam + 0.007, PAL.black, 0.012);
      }
      for (const zH of [0.02, -0.36]) {
        const xH0 = sx > 0 ? 0.50 : -0.548, xH1 = sx > 0 ? 0.548 : -0.50;
        m.addBox(xH0, 0.575, zH - 0.04, xH1, 0.605, zH + 0.04, 16, PAL.black);
      }
      // mirrors (black housings)
      m.addBox(sx > 0 ? 0.46 : -0.60, 0.68, 0.30, sx > 0 ? 0.60 : -0.46, 0.76, 0.40, 16, PAL.black);

      // NYPD livery: bold royal-blue band + thin lower accent
      flankQuad(m, sx, 0.395, 0.525, -1.085, 1.085, POL.nypdBlue, 0.004);
      flankQuad(m, sx, 0.345, 0.368, -1.085, 1.085, POL.nypdBlue, 0.004);
      // white "NYPD" lettering on the rear door
      flankText(m, sx, "NYPD", -0.335, 0.414, 0.0135, POL.shieldW, 0.007);
      // shield badge on the front door: white outline shield + blue inset
      const shield = (s) => {
        const zc = 0.20, top = 0.512, bot = 0.408;
        return [
          [zc - 0.050 * s, top], [zc + 0.050 * s, top],
          [zc + 0.050 * s, 0.452], [zc, bot], [zc - 0.050 * s, 0.452],
        ];
      };
      flankPoly(m, sx, shield(1.0), POL.shieldW, 0.007);
      flankPoly(m, sx, shield(0.70).map(p => [p[0], p[1] - 0.004]), POL.nypdBlueLt, 0.009);
    }

    // ---- Wheel wells + arches ----
    for (const sx of [-1, 1]) {
      for (const wz of [wzF, wzR]) {
        m.addBox(sx > 0 ? 0.30 : -0.38, 0.15, wz - 0.24, sx > 0 ? 0.38 : -0.30, 0.44, wz + 0.24, 16, PAL.wheelWell);
        addArchSM(m, sx, wz, cy, rWheel + 0.01, sx * 0.522, sx * 0.552, T, 6);
      }
    }
    for (const sx of [-1, 1]) {
      for (const wz of [wzF, wzR]) addWheelPoliceSteelie(m, sx * 0.468, cy, wz, rWheel, 0.072, sx, segs);
    }

    // ---- Roof lightbar (housing + OFF-state lenses; flash overlays are separate) ----
    for (const fx of [-0.27, 0.27]) {
      m.addBox(fx - 0.045, 1.070, -0.150, fx + 0.045, LB.y0 + 0.004, -0.010, 16, PAL.black);
    }
    // base tray
    m.addBox(LB.x0 - 0.008, LB.y0 - 0.012, LB.zR - 0.006, LB.x1 + 0.008, LB.y0 + 0.006, LB.zF + 0.006, 16, PAL.black);
    // red driver-side (-X) lenses, blue passenger-side (+X) lenses, silver center module
    m.addBox(LB.redX[0], LB.y0, LB.zR, LB.redX[1], LB.y1, LB.zF, 16, POL.lensRedOff);
    m.addBox(LB.blueX[0], LB.y0, LB.zR, LB.blueX[1], LB.y1, LB.zF, 16, POL.lensBlueOff);
    m.addBox(LB.midX[0], LB.y0, LB.zR - 0.004, LB.midX[1], LB.y1 + 0.008, LB.zF + 0.004, 16, POL.silver);
    // end caps
    m.addBox(LB.x0 - 0.012, LB.y0 - 0.004, LB.zR - 0.006, LB.x0 + 0.004, LB.y1 + 0.004, LB.zF + 0.006, 16, POL.lensRedOff);
    m.addBox(LB.x1 - 0.004, LB.y0 - 0.004, LB.zR - 0.006, LB.x1 + 0.012, LB.y1 + 0.004, LB.zF + 0.006, 16, POL.lensBlueOff);
    // LED cell dividers on the lens tops (dark ribs)
    for (const dx of [-0.30, -0.20, 0.20, 0.30]) {
      m.addBox(dx - 0.006, LB.y1 - 0.002, LB.zR + 0.004, dx + 0.006, LB.y1 + 0.004, LB.zF - 0.004, 16, PAL.black);
    }

    return m.toResult();
  }

  // Emissive flash overlays: slightly inflated shells around each lens bank,
  // drawn only on the phase where that color is ON.
  function flashShell(m, x0, x1, col) {
    const e = 0.005;
    m.addBox(x0 - e, LB.y0 - e, LB.zR - e, x1 + e, LB.y1 + e, LB.zF + e, 17, col);
  }
  function buildPoliceCarFlashData() {
    const red = new CabMeshBuilder();
    flashShell(red, LB.redX[0], LB.redX[1], POL.flashRed);
    const blue = new CabMeshBuilder();
    flashShell(blue, LB.blueX[0], LB.blueX[1], POL.flashBlue);
    const r = red.toResult(), b = blue.toResult();
    return {
      stride: 13,
      redFlashVerts: r.data,
      redFlashTris: r.tris,
      blueFlashVerts: b.data,
      blueFlashTris: b.tris,
      // Where each bank sits (car-local), for glow pools / point lights.
      redCenter: [(LB.redX[0] + LB.redX[1]) / 2, (LB.y0 + LB.y1) / 2, (LB.zR + LB.zF) / 2],
      blueCenter: [(LB.blueX[0] + LB.blueX[1]) / 2, (LB.y0 + LB.y1) / 2, (LB.zR + LB.zF) / 2],
      phases: [
        { name: "RED_ON_BLUE_OFF", red: 1, blue: 0 },
        { name: "BLUE_ON_RED_OFF", red: 0, blue: 1 },
      ],
      pools: {
        red: { color: [1.0, 0.12, 0.08], center: [-0.95, 0.0, -0.08], radius: 1.25 },
        blue: { color: [0.12, 0.30, 1.0], center: [0.95, 0.0, -0.08], radius: 1.25 },
      },
      liveShaderNote: "redFlash uses MAT 17 w=8 (existing red taillight branch). blueFlash uses MAT 17 w=10, which the current live MAT 17 shader would treat as the w=9 transom branch; add a blue branch (vExtra.w > 9.5) when wiring in.",
    };
  }


  // v130 WIP: wheel-arch Z-fighting fix (arch cutouts, >=0.026m clearance) + spoke/lug contrast for solid rims.

  // Wheel-arch clearance + spoke contrast post-processor for Safe Max street vehicles.
  const CLEAR = 0.026;      // minimum X clearance between body panels and tire outer face
  const ARCH_GAP = 0.014;   // radial gap of the cut around the tire

  const TIRE = [0.07, 0.075, 0.085];
  const isTireTri = (v, i) => [0, 13, 26].every(k => v[i + k + 8] === 16 && Math.abs(v[i + k + 9] - TIRE[0]) < 1e-4 && Math.abs(v[i + k + 10] - TIRE[1]) < 1e-4 && Math.abs(v[i + k + 11] - TIRE[2]) < 1e-4);

  function triList(v) { const T = []; for (let i = 0; i < v.length; i += 39) T.push(i); return T; }
  const P = (v, i, k) => [v[i + k * 13], v[i + k * 13 + 1], v[i + k * 13 + 2]];

  function findWheels(v) {
    const tris = triList(v).filter(i => isTireTri(v, i));
    const cent = tris.map(i => [0, 1, 2].map(k => (v[i + k] + v[i + 13 + k] + v[i + 26 + k]) / 3));
    const parent = tris.map((_, i) => i);
    const find = i => { while (parent[i] !== i) { parent[i] = parent[parent[i]]; i = parent[i]; } return i; };
    for (let a = 0; a < tris.length; a++) for (let b = a + 1; b < tris.length; b++) {
      const A = cent[a], B = cent[b];
      if (Math.sign(A[0]) !== Math.sign(B[0])) continue;
      if (Math.abs(A[0] - B[0]) < 0.3 && Math.abs(A[2] - B[2]) < 0.25 && Math.abs(A[1] - B[1]) < 0.45) parent[find(a)] = find(b);
    }
    const groups = new Map();
    tris.forEach((t, i) => { const r = find(i); if (!groups.has(r)) groups.set(r, []); groups.get(r).push(t); });
    const wheels = [];
    const bounds = (list) => {
      let xmin = 1e9, xmax = -1e9, ymin = 1e9, ymax = -1e9, zmin = 1e9, zmax = -1e9;
      for (const i of list) for (let k = 0; k < 3; k++) { const p = P(v, i, k); xmin = Math.min(xmin, p[0]); xmax = Math.max(xmax, p[0]); ymin = Math.min(ymin, p[1]); ymax = Math.max(ymax, p[1]); zmin = Math.min(zmin, p[2]); zmax = Math.max(zmax, p[2]); }
      return { xmin, xmax, ymin, ymax, zmin, zmax };
    };
    for (const g of groups.values()) {
      if (g.length < 12) continue; // tire-colored decals (limo door handles etc.)
      const b = bounds(g);
      if (b.ymin > 0.05) continue; // rear-mounted spare (axis along Z) — not a rolling road wheel
      // split dual/tandem wheels merged along Z
      const rEst = (b.ymax - b.ymin) / 2;
      let parts = [g];
      if (b.zmax - b.zmin > 2 * rEst * 1.25) {
        const zc = (b.zmin + b.zmax) / 2;
        parts = [g.filter((i, j) => { const c = [0,1,2].map(k => (v[i+k]+v[i+13+k]+v[i+26+k])/3); return c[2] >= zc; }), g.filter((i) => { const c = [0,1,2].map(k => (v[i+k]+v[i+13+k]+v[i+26+k])/3); return c[2] < zc; })];
      }
      for (const part of parts) {
        if (!part.length) continue;
        const bb = bounds(part);
        const cz = (bb.zmin + bb.zmax) / 2;
        let r = 0, cySum = 0, n = 0;
        for (const i of part) for (let k = 0; k < 3; k++) { const p = P(v, i, k); cySum += p[1]; n++; }
        // axle height: tire rests on y=0 -> cy = max radial... use (ymin+ymax)/2
        const cy = (bb.ymin + bb.ymax) / 2;
        for (const i of part) for (let k = 0; k < 3; k++) { const p = P(v, i, k); r = Math.max(r, Math.hypot(p[1] - cy, p[2] - cz)); }
        const side = (bb.xmin + bb.xmax) >= 0 ? 1 : -1;
        wheels.push({ side, cy, cz, r, xmin: bb.xmin, xmax: bb.xmax, xOut: side > 0 ? bb.xmax : bb.xmin, xIn: side > 0 ? bb.xmin : bb.xmax, tireTris: new Set(part) });
      }
    }
    return wheels;
  }

  function wheelOfVertexSet(v, i, wheels) {
    // returns wheel if triangle i belongs to that wheel assembly (tire/rim/hub/spokes/lugs)
    for (const w of wheels) {
      let ok = true;
      for (let k = 0; k < 3 && ok; k++) {
        const p = P(v, i, k);
        const xo = w.side > 0 ? p[0] : -p[0];
        const outMax = (w.side > 0 ? w.xmax : -w.xmin) + 0.03;
        const inMin = (w.side > 0 ? w.xmin : -w.xmax) - 0.012;
        if (xo > outMax || xo < inMin) ok = false;
        if (Math.hypot(p[1] - w.cy, p[2] - w.cz) > w.r + 0.006) ok = false;
      }
      if (ok) return w;
    }
    return null;
  }

  // ---- polygon clipping helpers (operate on vertices = arrays of 13 floats) ----
  function lerpV(a, b, t) { const o = new Array(a.length); for (let k = 0; k < a.length; k++) o[k] = a[k] + (b[k] - a[k]) * t; return o; }
  function distYZ(p, w) { return Math.hypot(p[1] - w.cy, p[2] - w.cz); }
  function segCircle(a, b, w, R) {
    // returns t values in (0,1) where segment crosses circle
    const ay = a[1] - w.cy, az = a[2] - w.cz, dy = b[1] - a[1], dz = b[2] - a[2];
    const A = dy * dy + dz * dz; if (A < 1e-14) return [];
    const B = 2 * (ay * dy + az * dz), C = ay * ay + az * az - R * R;
    const disc = B * B - 4 * A * C; if (disc <= 0) return [];
    const s = Math.sqrt(disc); const out = [];
    for (const t of [(-B - s) / (2 * A), (-B + s) / (2 * A)]) if (t > 1e-7 && t < 1 - 1e-7) out.push(t);
    return out.sort((x, y) => x - y);
  }
  function containsYZ(tri, w) {
    const s = (p1, p2, p3) => (p1[1] - p3[1]) * (p2[2] - p3[2]) - (p2[1] - p3[1]) * (p1[2] - p3[2]);
    const c = [0, w.cy, w.cz];
    const d1 = s(c, tri[0], tri[1]), d2 = s(c, tri[1], tri[2]), d3 = s(c, tri[2], tri[0]);
    const neg = d1 < 0 || d2 < 0 || d3 < 0, pos = d1 > 0 || d2 > 0 || d3 > 0;
    return !(neg && pos);
  }
  function triAreaYZ(t) { return Math.abs((t[1][1] - t[0][1]) * (t[2][2] - t[0][2]) - (t[2][1] - t[0][1]) * (t[1][2] - t[0][2])) / 2; }

  // Clip triangle to OUTSIDE circle. Returns list of polygons (arrays of verts).
  function clipOutside(tri, w, R, depth = 0) {
    const d = tri.map(p => distYZ(p, w));
    const inside = d.map(x => x < R - 1e-7);
    const cross = [0, 1, 2].some(e => segCircle(tri[e], tri[(e + 1) % 3], w, R).length > 0);
    if (!cross) {
      if (inside.every(Boolean)) return [];
      if (containsYZ(tri, w) && d.every(x => x >= R)) {
        // circle fully inside triangle -> split into 4 and recurse
        if (depth > 6) return [tri];
        const m01 = lerpV(tri[0], tri[1], 0.5), m12 = lerpV(tri[1], tri[2], 0.5), m20 = lerpV(tri[2], tri[0], 0.5);
        const subs = [[tri[0], m01, m20], [m01, tri[1], m12], [m20, m12, tri[2]], [m01, m12, m20]];
        return subs.flatMap(s => clipOutside(s, w, R, depth + 1));
      }
      return [tri];
    }
    // Build boundary path of outside portions, inserting arc points
    const path = [];
    const n = 3;
    for (let e = 0; e < n; e++) {
      const a = tri[e], b = tri[(e + 1) % n];
      const aIn = distYZ(a, w) < R - 1e-7;
      if (!aIn) path.push({ p: a, arc: false });
      const ts = segCircle(a, b, w, R);
      for (const t of ts) path.push({ p: lerpV(a, b, t), arc: true });
    }
    if (path.length < 3) return [];
    // Insert arc points between consecutive arc nodes that are connected through outside
    const out = [];
    for (let i = 0; i < path.length; i++) {
      const cur = path[i], nxt = path[(i + 1) % path.length];
      out.push(cur.p);
      if (cur.arc && nxt.arc) {
        // arc from cur to nxt is part of boundary only if the midpoint of the arc (short way) is outside the triangle? 
        // Boundary arc is the one outside the triangle interior. Determine by testing midpoint of chord vs triangle: if chord midpoint is inside triangle, the arc bulging... 
        const a0 = Math.atan2(cur.p[2] - w.cz, cur.p[1] - w.cy);
        const a1 = Math.atan2(nxt.p[2] - w.cz, nxt.p[1] - w.cy);
        let da = a1 - a0; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
        const midA = a0 + da / 2;
        const my = w.cy + Math.cos(midA) * R, mz = w.cz + Math.sin(midA) * R;
        // chord midpoint
        const chy = (cur.p[1] + nxt.p[1]) / 2, chz = (cur.p[2] + nxt.p[2]) / 2;
        const chordInsideTri = pointInTriYZ(chy, chz, tri);
        // If chord midpoint is inside the triangle, the region between chord and arc (toward center) is inside triangle -> the outside boundary follows the arc.
        // If chord midpoint is outside triangle, arc between them lies outside triangle -> not boundary.
        if (chordInsideTri && Math.abs(da) > 1e-4) {
          const steps = Math.max(1, Math.ceil(Math.abs(da) / (Math.PI / 7)));
          for (let s = 1; s < steps; s++) {
            const a = a0 + da * s / steps;
            const q = lerpV(cur.p, nxt.p, s / steps); // interpolate attributes
            q[1] = w.cy + Math.cos(a) * R; q[2] = w.cz + Math.sin(a) * R;
            out.push(q);
          }
        }
      }
    }
    return [out];
  }
  function pointInTriYZ(y, z, tri) {
    const s = (p1y, p1z, p2, p3) => (p1y - p3[1]) * (p2[2] - p3[2]) - (p2[1] - p3[1]) * (p1z - p3[2]);
    const d1 = s(y, z, tri[0], tri[1]), d2 = s(y, z, tri[1], tri[2]), d3 = s(y, z, tri[2], tri[0]);
    const neg = d1 < -1e-12 || d2 < -1e-12 || d3 < -1e-12, pos = d1 > 1e-12 || d2 > 1e-12 || d3 > 1e-12;
    return !(neg && pos);
  }

  function fixWheelArches(src, opts = {}) {
    const v = Array.from(src);
    const wheels = findWheels(v);
    const tris = triList(v);
    const owner = tris.map(i => wheelOfVertexSet(v, i, wheels));
    const out = [];
    const stats = { clipped: 0, wheels: wheels.length };
    const MAXE = 0.024;
    const yzLen = (a, b) => Math.hypot(a[1]-b[1], a[2]-b[2]);
    const conflicts = (tri, w) => {
      const cx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3;
      if (Math.sign(cx) !== w.side && Math.abs(cx) > 0.05) return false;
      if (triAreaYZ(tri) < 1e-10) return false;
      const R = w.r + ARCH_GAP;
      const ds = tri.map(p => distYZ(p, w));
      const overlap = ds.some(d => d < R) || containsYZ(tri, w) || [0,1,2].some(e => segCircle(tri[e], tri[(e+1)%3], w, R).length);
      if (!overlap) return false;
      const inSpan = tri.some(p => (w.side > 0 ? p[0] > w.xIn + 0.01 : p[0] < w.xIn - 0.01));
      if (!inSpan) return false;
      const outD = tri.map(p => w.side > 0 ? p[0] - w.xOut : w.xOut - p[0]);
      if (Math.max(...outD) <= -CLEAR) return false;
      return true;
    };
    const sub = (tri, depth, active) => {
      const ws = active.filter(w => conflicts(tri, w));
      if (!ws.length) return [tri];
      // Entirely outside every conflicting arch circle -> keep whole (no subdivision needed)
      const outsideAll = ws.every(w => {
        const R = w.r + ARCH_GAP;
        if (!tri.every(p => distYZ(p, w) >= R - 1e-9)) return false;
        if (containsYZ(tri, w)) return false;
        return ![0,1,2].some(e => segCircle(tri[e], tri[(e+1)%3], w, R).length);
      });
      if (outsideAll) return [tri];
      const cen = [0,1,2].map(k => (tri[0][k] + tri[1][k] + tri[2][k]) / 3);
      const insideAny = ws.some(w => distYZ(cen, w) < w.r + ARCH_GAP);
      const maxE = Math.max(yzLen(tri[0], tri[1]), yzLen(tri[1], tri[2]), yzLen(tri[2], tri[0]));
      if (maxE <= MAXE || depth > 12) return insideAny ? [] : [tri];
      const m01 = lerpV(tri[0], tri[1], 0.5), m12 = lerpV(tri[1], tri[2], 0.5), m20 = lerpV(tri[2], tri[0], 0.5);
      return [[tri[0], m01, m20], [m01, tri[1], m12], [m20, m12, tri[2]], [m01, m12, m20]].flatMap(t => sub(t, depth + 1, ws));
    };
    tris.forEach((i, ti) => {
      const tri0 = [0, 1, 2].map(k => Array.from(v.slice(i + k * 13, i + k * 13 + 13)));
      if (owner[ti]) { out.push(...tri0[0], ...tri0[1], ...tri0[2]); return; }
      const res = sub(tri0, 0, wheels);
      if (!(res.length === 1 && res[0] === tri0)) stats.clipped++;
      for (const t of res) out.push(...t[0], ...t[1], ...t[2]);
    });
    return { data: new Float32Array(out), wheels, stats };
  }
  function area3(t) {
    const u = [t[1][0]-t[0][0], t[1][1]-t[0][1], t[1][2]-t[0][2]], w = [t[2][0]-t[0][0], t[2][1]-t[0][1], t[2][2]-t[0][2]];
    return Math.hypot(u[1]*w[2]-u[2]*w[1], u[2]*w[0]-u[0]*w[2], u[0]*w[1]-u[1]*w[0]) / 2;
  }

  // Ear clipping in the YZ plane (handles concave arc bites).
  function earClip(poly) {
    let pts = poly.slice();
    // drop consecutive duplicates
    pts = pts.filter((p, i) => { const q = pts[(i + 1) % pts.length]; return Math.hypot(p[1]-q[1], p[2]-q[2]) > 1e-7 || Math.abs(p[0]-q[0]) > 1e-7; });
    if (pts.length < 3) return [];
    const area = pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[1] * q[2] - q[1] * p[2]; }, 0);
    if (area < 0) pts.reverse();
    const res = [];
    let guard = 0;
    const cross = (a, b, c) => (b[1]-a[1])*(c[2]-a[2]) - (b[2]-a[2])*(c[1]-a[1]);
    const inTri = (p, a, b, c) => {
      const d1 = cross(a, b, p), d2 = cross(b, c, p), d3 = cross(c, a, p);
      const neg = d1 < -1e-12 || d2 < -1e-12 || d3 < -1e-12, pos = d1 > 1e-12 || d2 > 1e-12 || d3 > 1e-12;
      return !(neg && pos);
    };
    while (pts.length > 3 && guard++ < 500) {
      let clipped = false;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[(i + pts.length - 1) % pts.length], b = pts[i], c = pts[(i + 1) % pts.length];
        if (cross(a, b, c) <= 1e-12) continue;
        let any = false;
        for (let j = 0; j < pts.length; j++) {
          if (j === i || j === (i + pts.length - 1) % pts.length || j === (i + 1) % pts.length) continue;
          if (inTri(pts[j], a, b, c)) { any = true; break; }
        }
        if (any) continue;
        res.push([a, b, c]); pts.splice(i, 1); clipped = true; break;
      }
      if (!clipped) break;
    }
    if (pts.length === 3) res.push([pts[0], pts[1], pts[2]]);
    else if (pts.length > 3) { for (let k = 1; k + 1 < pts.length; k++) res.push([pts[0], pts[k], pts[k+1]]); }
    return res;
  }

  // ---- spoke / lug contrast for solid single-color rims ----
  function addSpokeContrast(data, wheels) {
    const v = Array.from(data);
    const T = triList(v);
    const out = v.slice();
    let added = 0; const touched = [];
    for (const w of wheels) {
      const own = [];
      for (const i of T) {
        const ok = [0,1,2].every(k => { const p = P(v, i, k); const xo = w.side > 0 ? p[0] : -p[0]; return xo <= (w.side > 0 ? w.xmax : -w.xmin) + 0.03 && xo >= (w.side > 0 ? w.xmin : -w.xmax) - 0.012 && Math.hypot(p[1]-w.cy, p[2]-w.cz) <= w.r + 0.006; });
        if (ok) own.push(i);
      }
      const hasDarkDish = own.some(i => Math.abs(v[i+9]-0.05)<0.01 && Math.abs(v[i+10]-0.05)<0.01 && Math.abs(v[i+11]-0.06)<0.01);
      const hasLugs = own.some(i => Math.abs(v[i+9]-0.34)<0.01 && Math.abs(v[i+10]-0.35)<0.01);
      // outer face plane of rim dish: outermost non-tire side-facing wheel triangle
      let dishX = null, dishR = 0, capX = null, capR = 0;
      const sx = w.side;
      for (const i of own) {
        if (Math.abs(v[i+3]) < 0.5) continue;
        const tire = isTireTri(v, i);
        if (tire) continue;
        const xs = [0,1,2].map(k => v[i+k*13]);
        if (!xs.every(x => Math.abs(x - xs[0]) < 1e-5)) continue;
        const x = xs[0];
        let rmax = 0; for (let k=0;k<3;k++){ const p=P(v,i,k); rmax=Math.max(rmax, Math.hypot(p[1]-w.cy, p[2]-w.cz)); }
        const xo = sx*x;
        if (dishX === null || xo > sx*dishX + 1e-6) { dishX = x; dishR = rmax; }
        else if (Math.abs(x - dishX) < 1e-6) dishR = Math.max(dishR, rmax);
      }
      if (hasDarkDish || hasLugs || dishX === null) continue;
      // chrome hub cap?
      for (const i of own) {
        if (Math.abs(v[i+3]) < 0.5) continue;
        const xs = [0,1,2].map(k => v[i+k*13]);
        if (!xs.every(x => Math.abs(x - xs[0]) < 1e-5)) continue;
        if (sx*xs[0] > sx*dishX + 1e-6) { capX = xs[0]; let rmax=0; for (let k=0;k<3;k++){ const p=P(v,i,k); rmax=Math.max(rmax, Math.hypot(p[1]-w.cy,p[2]-w.cz)); } capR = Math.max(capR, rmax); }
      }
      const template = own[0];
      const base = Array.from(v.slice(template, template + 13));
      const nOut = [sx, 0, 0];
      const pushTri = (a, b, c, col) => {
        const tri = sx > 0 ? [a, b, c] : [a, c, b];
        for (const p of tri) {
          const q = base.slice();
          q[0]=p[0]; q[1]=p[1]; q[2]=p[2]; q[3]=nOut[0]; q[4]=0; q[5]=0; q[8]=16; q[9]=col[0]; q[10]=col[1]; q[11]=col[2]; q[12]=2;
          out.push(...q);
        }
        added++;
      };
      const xOutAbs = sx * w.xOut;
      if (capX !== null && sx*capX > xOutAbs - 0.004) {
        // solid chrome cap (police steelie): 5 dark lug dots just proud of the cap
        const xF = capX + sx*0.0025;
        const lugR = capR * 0.62, dot = capR * 0.17;
        for (let k=0;k<5;k++) {
          const a = -Math.PI/2 + k*Math.PI*2/5;
          const cyk = w.cy + Math.sin(a)*lugR, czk = w.cz + Math.cos(a)*lugR;
          for (let s=0;s<6;s++) {
            const b0 = s/6*Math.PI*2, b1 = (s+1)/6*Math.PI*2;
            pushTri([xF, cyk, czk], [xF, cyk + Math.sin(b0)*dot, czk + Math.cos(b0)*dot], [xF, cyk + Math.sin(b1)*dot, czk + Math.cos(b1)*dot], [0.08,0.085,0.095]);
          }
        }
        touched.push(`${w.side}@${w.cz.toFixed(2)} lugs`);
      } else {
        // solid alloy dish: 5 dark spoke slots between hub and rim edge
        const xF = dishX + sx*0.003;
        const rHub = Math.max(capR, dishR*0.30) + dishR*0.06;
        const rOuter = dishR * 0.90;
        const dark = [0.10, 0.105, 0.115];
        for (let k=0;k<5;k++) {
          const a = -Math.PI/2 + k*Math.PI*2/5 + Math.PI/5;
          const ca = Math.cos(a), sa = Math.sin(a);
          const tz = -sa, ty = ca;
          const wHub = dishR*0.11, wTip = dishR*0.20;
          const z0 = w.cz + ca*rHub, y0 = w.cy + sa*rHub;
          const z1 = w.cz + ca*rOuter, y1 = w.cy + sa*rOuter;
          const p0 = [xF, y0 + ty*wHub, z0 + tz*wHub];
          const p1 = [xF, y0 - ty*wHub, z0 - tz*wHub];
          const p2 = [xF, y1 - ty*wTip, z1 - tz*wTip];
          const p3 = [xF, y1 + ty*wTip, z1 + tz*wTip];
          pushTri(p0, p3, p2, dark); pushTri(p0, p2, p1, dark);
        }
        touched.push(`${w.side}@${w.cz.toFixed(2)} spokes`);
      }
    }
    return { data: new Float32Array(out), added, touched };
  }
  function prepareVehicleMesh(src) {
    const fixed = fixWheelArches(src);
    const sp = addSpokeContrast(fixed.data, findWheels(fixed.data));
    return { data: sp.data, wheels: fixed.wheels, spokesAdded: sp.added, touched: sp.touched };
  }

  // Tag wheel vertices with (axleY, axleZ, radius) and expand stride 13 -> 16 (adds aWheelTag vec3: axleY, axleZ, radius).
  function tagWheelVertices(data, yShift) {
    const wheels = findWheels(data);
    const n = data.length / 13;
    const out = new Float32Array(n * 16);
    const triOwner = [];
    for (let i = 0; i < data.length; i += 39) {
      let owner = null;
      for (const w of wheels) {
        let ok = true;
        for (let k = 0; k < 3 && ok; k++) {
          const o = i + k * 13;
          const x = data[o], y = data[o+1], z = data[o+2];
          const xo = w.side > 0 ? x : -x;
          if (xo > (w.side > 0 ? w.xmax : -w.xmin) + 0.03 || xo < (w.side > 0 ? w.xmin : -w.xmax) - 0.012) ok = false;
          if (Math.hypot(y - w.cy, z - w.cz) > w.r + 0.006) ok = false;
        }
        if (ok) { owner = w; break; }
      }
      for (let k = 0; k < 3; k++) {
        const si = i + k * 13, di = (i / 13 + k) * 16;
        for (let c = 0; c < 13; c++) out[di + c] = data[si + c];
        out[di + 1] += yShift;
        if (owner) { out[di + 13] = owner.cy + yShift; out[di + 14] = owner.cz; out[di + 15] = owner.r; }
        else { out[di + 13] = 0; out[di + 14] = 0; out[di + 15] = 0; }
      }

      triOwner.push(owner);
    }
    return { out, wheels };
  }

  const __ydtbPrepCache = new Map();
  function __ydtbPrepResult(res) {
    if (!res || !res.data) return res;
    let fixed = __ydtbPrepCache.get(res.data);
    if (!fixed) { fixed = prepareVehicleMesh(res.data).data; __ydtbPrepCache.set(res.data, fixed); }
    const out = Object.assign({}, res);
    out.data = fixed;
    out.tris = fixed.length / 39;
    return out;
  }
  { const __orig = buildPoliceCarSafeMax; buildPoliceCarSafeMax = function (...args) { return __ydtbPrepResult(__orig.apply(this, args)); }; }

  globalScope.buildPoliceCarSafeMax = buildPoliceCarSafeMax;
  globalScope.buildPoliceCarFlashData = buildPoliceCarFlashData;
  globalScope.PoliceCarModel = { buildPoliceCarSafeMax, buildPoliceCarFlashData };
})(typeof window !== "undefined" ? window : globalThis);
