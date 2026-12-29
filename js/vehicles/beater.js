// Safe Max Beat-Up Commuter Sedan (dead duplicate fleet builders removed)
(function (globalScope) {
  "use strict";
  const { v3Sub, v3Add, v3Cross, v3Norm, CabMeshBuilder, PAL } = globalScope.YDTB_VEHICLES_COMMON;
  const { wheelCenterY, addWheelSM, addArchSM, sideStrip, addFourWheels, loftZ, addSportSpokes, addBoxNoBot, paintOf, tint, recenterZ, addWheelsAt, addSpokesAt, addDiscZ, addCylZ, FLEET, SPORT, B1 } = globalScope.YDTB_VEHICLES_COMMON.lightHelpers;

  function addWheelSteelie(m, cx, cy, cz, rTire, hw, sideSign, segs) {
    const steel = [0.13, 0.135, 0.145, 2];
    const steelDk = [0.07, 0.072, 0.078, 2];
    const lug = [0.34, 0.35, 0.37, 2];
    const rRim = rTire * 0.62;
    const rHub = rTire * 0.20;
    const xOut = cx + sideSign * hw;
    const xRimDish = cx + sideSign * (hw - 0.034);
    const xHubOut = cx + sideSign * (hw - 0.016);
    m.addCylinderX(cx, cy, cz, rTire, hw, segs, 16, PAL.tire, true, sideSign > 0, sideSign < 0);
    const nOut = [sideSign, 0, 0];
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      const c0 = Math.cos(a0), s0 = Math.sin(a0);
      const c1 = Math.cos(a1), s1 = Math.sin(a1);
      const o0 = [xOut, cy + s0 * rTire, cz + c0 * rTire];
      const o1 = [xOut, cy + s1 * rTire, cz + c1 * rTire];
      const r0 = [xOut, cy + s0 * rRim, cz + c0 * rRim];
      const r1 = [xOut, cy + s1 * rRim, cz + c1 * rRim];
      const d0 = [xRimDish, cy + s0 * rRim * 0.92, cz + c0 * rRim * 0.92];
      const d1 = [xRimDish, cy + s1 * rRim * 0.92, cz + c1 * rRim * 0.92];
      const h0 = [xHubOut, cy + s0 * rHub, cz + c0 * rHub];
      const h1 = [xHubOut, cy + s1 * rHub, cz + c1 * rHub];
      if (sideSign > 0) {
        m.addQuad(o0, o1, r1, r0, 16, PAL.tire, nOut);
        m.addQuad(r0, r1, d1, d0, 16, steel);
        m.addTri([xRimDish, cy, cz], d0, d1, 16, steelDk, nOut, nOut, nOut);
        m.addTri([xHubOut, cy, cz], h0, h1, 16, steel, nOut, nOut, nOut);
      } else {
        m.addQuad(o1, o0, r0, r1, 16, PAL.tire, nOut);
        m.addQuad(r1, r0, d0, d1, 16, steel);
        m.addTri([xRimDish, cy, cz], d1, d0, 16, steelDk, nOut, nOut, nOut);
        m.addTri([xHubOut, cy, cz], h1, h0, 16, steel, nOut, nOut, nOut);
      }
    }
    const lugR = rRim * 0.46;
    const xLug0 = cx + sideSign * (hw - 0.020);
    const xLug1 = cx + sideSign * (hw - 0.004);
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
      const ly = cy + Math.sin(a) * lugR;
      const lz = cz + Math.cos(a) * lugR;
      const s = 0.016;
      m.addBox(Math.min(xLug0, xLug1), ly - s, lz - s, Math.max(xLug0, xLug1), ly + s, lz + s, 16, lug);
    }
  }

  // Rotate a point about a center: roll around Z (droop) then yaw around Y.
  function tiltPoint(p, c, roll, yaw) {
    let x = p[0] - c[0], y = p[1] - c[1], z = p[2] - c[2];
    const cr = Math.cos(roll), sr = Math.sin(roll);
    const xr = x * cr - y * sr;
    const yr = x * sr + y * cr;
    x = xr; y = yr;
    const cyw = Math.cos(yaw), syw = Math.sin(yaw);
    const xy = x * cyw + z * syw;
    const zy = -x * syw + z * cyw;
    return [xy + c[0], y + c[1], zy + c[2]];
  }

  function addTiltedBox(m, x0, y0, z0, x1, y1, z1, mat, ex, center, roll, yaw) {
    const T = (x, y, z) => tiltPoint([x, y, z], center, roll, yaw);
    const p = [
      T(x0, y0, z0), T(x1, y0, z0), T(x1, y0, z1), T(x0, y0, z1),
      T(x0, y1, z0), T(x1, y1, z0), T(x1, y1, z1), T(x0, y1, z1),
    ];
    m.addQuad(p[3], p[2], p[6], p[7], mat, ex);
    m.addQuad(p[1], p[0], p[4], p[5], mat, ex);
    m.addQuad(p[2], p[1], p[5], p[6], mat, ex);
    m.addQuad(p[0], p[3], p[7], p[4], mat, ex);
    m.addQuad(p[7], p[6], p[5], p[4], mat, ex);
    m.addQuad(p[0], p[1], p[2], p[3], mat, ex);
  }

  // Left (-X) greenhouse glass plane of the sedan.
  function glassLeft(y, z, out) {
    const t = (y - 0.675) / (1.04 - 0.675);
    const x = -0.45 + t * 0.09 - out;
    return [x, y, z];
  }

  function glassRibbon(m, pts, width, col, out) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const dy = b[0] - a[0], dz = b[1] - a[1];
      const L = Math.hypot(dy, dz) || 1;
      const oy = (-dz / L) * width * 0.5;
      const oz = (dy / L) * width * 0.5;
      const p0 = glassLeft(a[0] + oy, a[1] + oz, out);
      const p1 = glassLeft(b[0] + oy, b[1] + oz, out);
      const p2 = glassLeft(b[0] - oy, b[1] - oz, out);
      const p3 = glassLeft(a[0] - oy, a[1] - oz, out);
      m.addQuad(p0, p1, p2, p3, 16, col, [-1, 0, 0]);
    }
  }

  function glassPoly(m, pts, col, out) {
    // fan
    const c0 = glassLeft(pts[0][0], pts[0][1], out);
    for (let i = 1; i < pts.length - 1; i++) {
      m.addTri(c0, glassLeft(pts[i][0], pts[i][1], out), glassLeft(pts[i + 1][0], pts[i + 1][1], out), 16, col, [-1, 0, 0], [-1, 0, 0], [-1, 0, 0]);
    }
  }

  // Left body side x at height y (lower flank + shoulder).
  function bodyLeftX(y) {
    if (y <= 0.54) {
      const t = (y - 0.28) / (0.54 - 0.28);
      return -0.51 + t * (-0.525 - (-0.51));
    }
    const t = (y - 0.54) / (0.68 - 0.54);
    return -0.525 + t * (-0.48 - (-0.525));
  }

  function bodySideQuad(m, y0, y1, z0, z1, col, out) {
    const x0 = bodyLeftX(y0) - out;
    const x1 = bodyLeftX(y1) - out;
    m.addQuad([x0, y0, z0], [x0, y0, z1], [x1, y1, z1], [x1, y1, z0], 16, col, [-1, 0, 0]);
  }

  // =========================================================================
  // BEAT-UP COMMUTER SEDAN — same body as buildSedanSafeMax, worn NYC beater
  // Driver side is -X (left when facing +Z).
  // =========================================================================
  function buildBeaterSedanSafeMax(paint) {
    const m = new CabMeshBuilder();
    const P = paintOf(paint, FLEET.burgundy);
    const T = paint
      ? [Math.min(1, P[0] * 1.22 + 0.03), Math.min(1, P[1] * 1.22 + 0.03), Math.min(1, P[2] * 1.22 + 0.03), P[3]]
      : FLEET.burgTrim.slice();
    const primer = [0.48, 0.49, 0.50, 2];
    const primerDk = [0.34, 0.35, 0.36, 2];
    const rust = [0.32, 0.16, 0.08, 2];
    const rustDk = [0.20, 0.10, 0.06, 2];
    const scuff = [0.18, 0.16, 0.15, 2];
    const segs = 10;
    const rWheel = 0.205;
    const wzF = 0.70, wzR = -0.70;
    const cy = wheelCenterY(rWheel, segs);

    m.addFrustum(-0.45, 0.45, -1.06, 1.06, 0.15, -0.51, 0.51, -1.12, 1.12, 0.28, 16, PAL.rubber, false, true);
    m.addFrustum(-0.51, 0.51, -1.12, 1.12, 0.28, -0.525, 0.525, -1.11, 1.11, 0.54, 16, P, true, true);
    m.addFrustum(-0.525, 0.525, -1.11, 1.11, 0.54, -0.48, 0.48, -0.70, 0.50, 0.68, 16, P, true, false);

    const hoodT = [[-0.47, 0.68, 0.48], [0.47, 0.68, 0.48], [0.43, 0.58, 1.12], [-0.43, 0.58, 1.12]];
    const hoodB = [[-0.48, 0.54, 0.48], [0.48, 0.54, 0.48], [0.46, 0.54, 1.12], [-0.46, 0.54, 1.12]];
    m.addQuad(hoodT[3], hoodT[2], hoodT[1], hoodT[0], 16, P);
    m.addQuad(hoodB[3], hoodB[2], hoodT[2], hoodT[3], 16, P);
    m.addQuad(hoodB[2], hoodB[1], hoodT[1], hoodT[2], 16, P);
    m.addQuad(hoodB[0], hoodB[3], hoodT[3], hoodT[0], 16, P);

    const trT = [[-0.47, 0.68, -0.66], [0.47, 0.68, -0.66], [0.44, 0.62, -1.12], [-0.44, 0.62, -1.12]];
    const trB = [[-0.48, 0.54, -0.66], [0.48, 0.54, -0.66], [0.46, 0.54, -1.12], [-0.46, 0.54, -1.12]];
    m.addQuad(trT[0], trT[1], trT[2], trT[3], 16, P);
    m.addQuad(trB[2], trB[3], trT[3], trT[2], 16, P);
    m.addQuad(trB[1], trB[2], trT[2], trT[1], 16, P);
    m.addQuad(trB[3], trB[0], trT[0], trT[3], 16, P);
    m.addBox(-0.40, 0.62, -1.14, 0.40, 0.665, -1.06, 16, T);
    m.addBox(-0.38, 0.655, -1.15, 0.38, 0.685, -1.08, 16, P);

    m.addFrustum(-0.45, 0.45, -0.64, 0.46, 0.675, -0.36, 0.36, -0.30, 0.16, 1.04, 16, PAL.glass, true, true);
    m.addFrustum(-0.37, 0.37, -0.32, 0.18, 1.03, -0.30, 0.30, -0.26, 0.12, 1.075, 16, P, false, false);

    for (const sx of [-1, 1]) {
      m.addStrut([sx * 0.455, 0.68, 0.455], [sx * 0.365, 1.035, 0.155], 0.042, 0.040, 16, P);
      m.addStrut([sx * 0.448, 0.68, -0.06], [sx * 0.368, 1.035, -0.06], 0.040, 0.032, 16, P);
      m.addStrut([sx * 0.455, 0.68, -0.62], [sx * 0.365, 1.035, -0.30], 0.070, 0.046, 16, P);
    }

    // Front bumper unchanged
    m.addFrustum(-0.535, 0.535, 1.08, 1.20, 0.17, -0.525, 0.525, 1.08, 1.185, 0.32, 16, PAL.bumper, false, false);
    m.addBox(-0.54, 0.21, 1.13, 0.54, 0.275, 1.208, 16, PAL.rubber);

    // Rear bumper: passenger half stays level; driver (-X) half sags, drops, and kicks outward.
    m.addBox(0.00, 0.17, -1.20, 0.535, 0.32, -1.08, 16, PAL.bumper);
    m.addBox(0.00, 0.21, -1.208, 0.54, 0.275, -1.13, 16, PAL.rubber);
    function droopPt(x, y, z) {
      // x from ~0 at the split to -0.56 at the driver tip
      const t = Math.max(0, Math.min(1, (0.02 - x) / 0.58));
      return [x, y - 0.055 - 0.075 * t, z - 0.055 * t];
    }
    function droopBox(x0, y0, z0, x1, y1, z1, mat, ex) {
      const p = [
        droopPt(x0, y0, z0), droopPt(x1, y0, z0), droopPt(x1, y0, z1), droopPt(x0, y0, z1),
        droopPt(x0, y1, z0), droopPt(x1, y1, z0), droopPt(x1, y1, z1), droopPt(x0, y1, z1),
      ];
      m.addQuad(p[3], p[2], p[6], p[7], mat, ex);
      m.addQuad(p[1], p[0], p[4], p[5], mat, ex);
      m.addQuad(p[2], p[1], p[5], p[6], mat, ex);
      m.addQuad(p[0], p[3], p[7], p[4], mat, ex);
      m.addQuad(p[7], p[6], p[5], p[4], mat, ex);
      m.addQuad(p[0], p[1], p[2], p[3], mat, ex);
    }
    droopBox(-0.555, 0.17, -1.20, 0.02, 0.32, -1.08, 16, [0.16, 0.165, 0.18, 2]);
    droopBox(-0.56, 0.21, -1.208, 0.02, 0.275, -1.13, 16, PAL.rubber);

    m.addBox(-0.24, 0.36, 1.115, 0.24, 0.52, 1.15, 16, PAL.grilleDark);
    for (const gy of [0.40, 0.445, 0.49]) {
      m.addBox(-0.22, gy - 0.009, 1.145, 0.22, gy + 0.009, 1.162, 16, PAL.chrome);
    }
    m.addBox(-0.11, 0.20, 1.202, 0.11, 0.29, 1.216, 16, PAL.plate);
    m.addBox(-0.11, 0.38, -1.145, 0.11, 0.47, -1.128, 16, PAL.plate);

    for (const sx of [-1, 1]) {
      const hx0 = Math.min(sx * 0.28, sx * 0.44), hx1 = Math.max(sx * 0.28, sx * 0.44);
      if (sx < 0) {
        // Driver headlight: yellowed, cracked MAT 16 lens (MAT 17 ignores tint)
        m.addBox(hx0, 0.38, 1.10, hx1, 0.50, 1.155, 16, [0.62, 0.52, 0.22, 2]);
        m.addBox(hx0 + 0.01, 0.392, 1.156, hx1 - 0.01, 0.488, 1.164, 16, [0.74, 0.64, 0.30, 2]);
        // crack lines across the yellowed lens
        const crack = [0.18, 0.14, 0.08, 2];
        m.addQuad([hx0 + 0.02, 0.40, 1.166], [hx0 + 0.035, 0.40, 1.166], [hx1 - 0.03, 0.485, 1.166], [hx1 - 0.045, 0.485, 1.166], 16, crack, [0, 0, 1]);
        m.addQuad([hx0 + 0.03, 0.475, 1.166], [hx0 + 0.045, 0.475, 1.166], [hx1 - 0.02, 0.395, 1.166], [hx1 - 0.035, 0.395, 1.166], 16, crack, [0, 0, 1]);
      } else {
        m.addBox(hx0, 0.38, 1.10, hx1, 0.50, 1.155, 17, PAL.headlight);
      }
      const tx0 = Math.min(sx * 0.30, sx * 0.50), tx1 = Math.max(sx * 0.30, sx * 0.50);
      m.addBox(tx0, 0.42, -1.155, tx1, 0.54, -1.07, 17, PAL.taillight);
    }

    for (const sx of [-1, 1]) {
      sideStrip(m, sx, sx * 0.528, 0.545, 0.575, -0.62, 0.46, PAL.chrome);
      // Door shut-lines centered on the pillar bases: C-pillar / quarter (-0.62), B-pillar (-0.06), A-pillar (0.455).
      // Vertical span stays between the rocker and the underside of the chrome beltline.
      for (const zSeam of [-0.62, -0.06, 0.455]) {
        sideStrip(m, sx, sx * 0.530, 0.305, 0.545, zSeam - 0.007, zSeam + 0.007, PAL.black);
      }
      for (const zH of [0.02, -0.36]) {
        const xH0 = sx > 0 ? 0.50 : -0.548, xH1 = sx > 0 ? 0.548 : -0.50;
        m.addBox(xH0, 0.575, zH - 0.04, xH1, 0.605, zH + 0.04, 16, PAL.chrome);
      }
      m.addBox(sx > 0 ? 0.46 : -0.60, 0.68, 0.30, sx > 0 ? 0.60 : -0.46, 0.76, 0.40, 16, P);
      m.addBox(sx > 0 ? 0.45 : -0.54, 0.69, 0.33, sx > 0 ? 0.54 : -0.45, 0.725, 0.37, 16, PAL.black);
    }

    for (const sx of [-1, 1]) {
      for (const wz of [wzF, wzR]) {
        m.addBox(sx > 0 ? 0.30 : -0.38, 0.15, wz - 0.24, sx > 0 ? 0.38 : -0.30, 0.44, wz + 0.24, 16, PAL.wheelWell);
        addArchSM(m, sx, wz, cy, rWheel + 0.01, sx * 0.522, sx * 0.552, T, 5);
      }
    }

    // Wheels: 3 alloy, rear driver (-X, wzR) bare steelie
    for (const sx of [-1, 1]) {
      for (const wz of [wzF, wzR]) {
        if (sx < 0 && wz === wzR) addWheelSteelie(m, sx * 0.468, cy, wz, rWheel, 0.072, sx, segs);
        else addWheelSM(m, sx * 0.468, cy, wz, rWheel, 0.072, sx, segs);
      }
    }

    // Mismatched matte grey primer front fender on the driver side (-X).
    // Skin stays on the outer body-side plane (bodyLeftX). The top edge follows
    // the shoulder and then the hood slope y(z), so it never stands above the hood.
    const seamA = 0.455;
    const fZ0 = seamA + 0.012;
    const fZ1 = 1.070;
    function hoodTopY(z) {
      const t = (z - 0.48) / (1.12 - 0.48);
      return 0.68 + t * (0.58 - 0.68);
    }
    function fenderTopY(z) {
      if (z <= 0.48) return 0.672;
      return hoodTopY(z) - 0.006;
    }
    function sideSkin(y, z, out) {
      return [bodyLeftX(y) - out, y, z];
    }
    function fenderBand(yLoFn, yHiFn, z0, z1, col, out, steps) {
      const n = steps || 1;
      for (let i = 0; i < n; i++) {
        const za = z0 + (z1 - z0) * (i / n);
        const zb = z0 + (z1 - z0) * ((i + 1) / n);
        const ya0 = yLoFn(za), ya1 = yHiFn(za);
        const yb0 = yLoFn(zb), yb1 = yHiFn(zb);
        if (ya1 - ya0 < 0.002 && yb1 - yb0 < 0.002) continue;
        m.addQuad(
          sideSkin(ya0, za, out),
          sideSkin(yb0, zb, out),
          sideSkin(yb1, zb, out),
          sideSkin(ya1, za, out),
          16, col, [-1, 0, 0]
        );
      }
    }
    fenderBand(() => 0.305, () => 0.54, fZ0, fZ1, primer, 0.008, 1);
    fenderBand(() => 0.54, fenderTopY, fZ0, fZ1, primer, 0.008, 10);
    // thin rear panel gap just ahead of the A-pillar seam, clipped to the sloped top
    fenderBand(() => 0.305, fenderTopY, fZ0, fZ0 + 0.010, primerDk, 0.010, 2);
    // uneven primer blotch, kept below the sloped top
    fenderBand(() => 0.46, (z) => Math.min(0.555, fenderTopY(z) - 0.018), 0.54, 0.78, [0.40, 0.40, 0.39, 2], 0.011, 3);

    // Rust / scuff patches along driver rocker and wheel arches
    bodySideQuad(m, 0.285, 0.345, -0.42, 0.36, rust, 0.007);
    bodySideQuad(m, 0.30, 0.36, -0.30, -0.05, rustDk, 0.009);
    bodySideQuad(m, 0.29, 0.33, 0.05, 0.28, scuff, 0.009);
    // rust creeping at rear arch lip
    bodySideQuad(m, 0.40, 0.50, -0.98, -0.90, rust, 0.012);
    bodySideQuad(m, 0.42, 0.52, -0.50, -0.42, rustDk, 0.012);
    // rust at front arch, over primer edge so it looks neglected
    bodySideQuad(m, 0.40, 0.48, 0.42, 0.50, rust, 0.013);
    bodySideQuad(m, 0.31, 0.38, 0.96, 1.06, rustDk, 0.012);

    // passenger-side rocker scuffs, lighter
    sideStrip(m, 1, 0.536, 0.29, 0.34, -0.36, 0.30, rustDk);

    // ---- Cracked rear driver-side window (no tape, no plastic patch) ----
    const crackDk = [0.015, 0.018, 0.022, 2];
    const crackLt = [0.88, 0.92, 0.96, 2];

    // Rear driver-side glass opening, in (y, z), bounded by the B-pillar,
    // the sloped C-pillar, the beltline and the roofline. Inset ~0.03.
    const winY0 = 0.675 + 0.030;
    const winY1 = 1.030 - 0.030;
    const winZB = -0.080 - 0.030; // rear edge of B-pillar is z=-0.080
    const cSlope = 0.901667;     // C-pillar front edge dz/dy
    function cFrontZ(y) { return -0.5622 + (y - 0.70) * cSlope; }
    function rearLimitZ(y) { return cFrontZ(y) + 0.030; }

    function clipHalf(poly, inside, hit) {
      if (!poly.length) return poly;
      const out = [];
      for (let i = 0; i < poly.length; i++) {
        const a = poly[i], b = poly[(i + 1) % poly.length];
        const ia = inside(a), ib = inside(b);
        if (ia) out.push(a);
        if (ia !== ib) out.push(hit(a, b));
      }
      return out;
    }
    function lerpYZ(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
    function clipWindow(poly) {
      let p = poly;
      p = clipHalf(p, (q) => q[0] >= winY0 - 1e-9, (a, b) => lerpYZ(a, b, (winY0 - a[0]) / ((b[0] - a[0]) || 1e-12)));
      p = clipHalf(p, (q) => q[0] <= winY1 + 1e-9, (a, b) => lerpYZ(a, b, (winY1 - a[0]) / ((b[0] - a[0]) || 1e-12)));
      p = clipHalf(p, (q) => q[1] <= winZB + 1e-9, (a, b) => lerpYZ(a, b, (winZB - a[1]) / ((b[1] - a[1]) || 1e-12)));
      const f = (q) => q[1] - rearLimitZ(q[0]);
      p = clipHalf(p, (q) => f(q) >= -1e-9, (a, b) => {
        const fa = f(a), fb = f(b);
        const t = fa / ((fa - fb) || 1e-12);
        return lerpYZ(a, b, t);
      });
      return p;
    }
    function emitClipped(poly, col, out) {
      const clipped = clipWindow(poly);
      if (clipped.length < 3) return;
      const c0 = glassLeft(clipped[0][0], clipped[0][1], out);
      for (let i = 1; i < clipped.length - 1; i++) {
        const p1 = glassLeft(clipped[i][0], clipped[i][1], out);
        const p2 = glassLeft(clipped[i + 1][0], clipped[i + 1][1], out);
        m.addTri(c0, p1, p2, 16, col, [-1, 0, 0], [-1, 0, 0], [-1, 0, 0]);
      }
    }
    function clippedRibbon(pts, width, col, out) {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const dy = b[0] - a[0], dz = b[1] - a[1];
        const L = Math.hypot(dy, dz) || 1;
        const oy = (-dz / L) * width * 0.5;
        const oz = (dy / L) * width * 0.5;
        emitClipped([
          [a[0] + oy, a[1] + oz],
          [b[0] + oy, b[1] + oz],
          [b[0] - oy, b[1] - oz],
          [a[0] - oy, a[1] - oz],
        ], col, out);
      }
    }

    // spiderweb cracks, flush on the sloped glass (x = xGlass(y) - 0.004)
    const iy = 0.88, iz = -0.30;
    const radials = [
      [[iy, iz], [0.96, -0.26], [1.02, -0.22]],
      [[iy, iz], [0.95, -0.34], [1.01, -0.40]],
      [[iy, iz], [0.90, -0.40], [0.84, -0.52]],
      [[iy, iz], [0.80, -0.36], [0.72, -0.42]],
      [[iy, iz], [0.78, -0.26], [0.72, -0.16]],
      [[iy, iz], [0.86, -0.20], [0.94, -0.10]],
      [[iy, iz], [0.94, -0.22], [1.00, -0.14]],
      [[iy, iz], [0.82, -0.32], [0.74, -0.48]],
    ];
    for (const r of radials) {
      clippedRibbon(r, 0.011, crackDk, 0.0036);
      clippedRibbon(r, 0.0045, crackLt, 0.0046);
    }
    clippedRibbon([[0.93, -0.28], [0.91, -0.34], [0.84, -0.35], [0.83, -0.27], [0.90, -0.24], [0.93, -0.28]], 0.008, crackDk, 0.0036);
    clippedRibbon([[0.93, -0.28], [0.91, -0.34], [0.84, -0.35], [0.83, -0.27], [0.90, -0.24], [0.93, -0.28]], 0.0035, crackLt, 0.0046);
    clippedRibbon([[0.97, -0.25], [0.95, -0.37], [0.80, -0.41], [0.76, -0.28], [0.86, -0.17], [0.95, -0.18], [0.97, -0.25]], 0.007, crackDk, 0.0036);
    clippedRibbon([[0.97, -0.25], [0.95, -0.37], [0.80, -0.41], [0.76, -0.28], [0.86, -0.17], [0.95, -0.18], [0.97, -0.25]], 0.003, crackLt, 0.0046);

    return m.toResult();
  }

  
  
  
  globalScope.buildBeaterSedanSafeMax = buildBeaterSedanSafeMax;
  
  
})(typeof window !== "undefined" ? window : globalThis);
