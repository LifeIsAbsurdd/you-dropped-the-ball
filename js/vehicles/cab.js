// NYC Yellow Cab tiers (Current, Safe Max, Ultra)
(function (globalScope) {
  "use strict";
  const { v3Sub, v3Add, v3Cross, v3Norm, CabMeshBuilder, PAL } = globalScope.YDTB_VEHICLES_COMMON;

  function buildCabCurrent() {
    const m = new CabMeshBuilder();
    const len = 2.35, w = 1.08, hBody = 0.56, hCab = 0.46;
    const hw = w * 0.5, hl = len * 0.5;
    const y0 = 0.18, y1 = y0 + hBody;
    const bodyCol = [0.92, 0.72, 0.12, 2];
    const glassCol = [0.12, 0.16, 0.22, 2];
    const wheelCol = [0.08, 0.08, 0.09, 2];
    const bumpCol = [0.22, 0.23, 0.25, 2];

    m.addBox(-hw, y0, -hl, hw, y1, hl, 16, bodyCol);
    m.addBox(-hw - 0.03, y0 - 0.02, -hl - 0.06, hw + 0.03, y0 + 0.16, -hl + 0.04, 16, bumpCol);
    m.addBox(-hw - 0.03, y0 - 0.02, hl - 0.04, hw + 0.03, y0 + 0.16, hl + 0.06, 16, bumpCol);

    const cabZ0 = -hl * 0.52, cabZ1 = hl * 0.54;
    m.addBox(-hw + 0.07, y1, cabZ0, hw - 0.07, y1 + hCab, cabZ1, 16, bodyCol);
    m.addBox(-hw + 0.04, y1 + 0.06, cabZ0 - 0.02, hw - 0.04, y1 + hCab - 0.07, cabZ1 + 0.02, 16, glassCol);

    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const wx = sx * (hw - 0.04), wz = sz * (hl - 0.42);
        m.addBox(wx - 0.10, 0.0, wz - 0.22, wx + 0.10, 0.38, wz + 0.22, 16, wheelCol);
      }
    }
    const frontZ = hl + 0.02, rearZ = -hl - 0.02;
    for (const sx of [-0.34, 0.34]) {
      m.addBox(sx - 0.11, y0 + 0.16, frontZ - 0.05, sx + 0.11, y0 + 0.34, frontZ + 0.05, 17, [1.0, 0.92, 0.72, 7]);
      m.addBox(sx - 0.11, y0 + 0.16, rearZ - 0.05, sx + 0.11, y0 + 0.34, rearZ + 0.05, 17, [1.0, 0.16, 0.12, 8]);
    }
    return m.toResult();
  }

  // =========================================================================
  // TIER 2: SAFE MAX CAB (~850–1,050 tris — zero FPS impact on static VBO)
  // =========================================================================
  function addWheelSafeMax(m, cx, cy, cz, rTire, hw, sideSign) {
    const segs = 10;
    const rRim = rTire * 0.62;
    const rHub = rTire * 0.24;
    const xOut = cx + sideSign * hw;
    const xIn = cx - sideSign * hw;
    const xRimDish = cx + sideSign * (hw - 0.032);
    const xHubOut = cx + sideSign * (hw - 0.012);

    // Outer tire tread + inner cap
    m.addCylinderX(cx, cy, cz, rTire, hw, segs, 16, PAL.tire, true, sideSign > 0, sideSign < 0);

    // Outer tire sidewall ring + recessed rim dish + rim disc + hubcap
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
      const d0 = [xRimDish, cy + s0 * rRim * 0.94, cz + c0 * rRim * 0.94];
      const d1 = [xRimDish, cy + s1 * rRim * 0.94, cz + c1 * rRim * 0.94];
      const h0 = [xHubOut, cy + s0 * rHub, cz + c0 * rHub];
      const h1 = [xHubOut, cy + s1 * rHub, cz + c1 * rHub];

      if (sideSign > 0) {
        m.addQuad(o0, o1, r1, r0, 16, PAL.tire, nOut);
        m.addQuad(r0, r1, d1, d0, 16, PAL.alloy);
        m.addTri([xRimDish, cy, cz], d0, d1, 16, PAL.alloy, nOut, nOut, nOut);
        m.addTri([xHubOut, cy, cz], h0, h1, 16, PAL.chrome, nOut, nOut, nOut);
      } else {
        m.addQuad(o1, o0, r0, r1, 16, PAL.tire, nOut);
        m.addQuad(r1, r0, d0, d1, 16, PAL.alloy);
        m.addTri([xRimDish, cy, cz], d1, d0, 16, PAL.alloy, nOut, nOut, nOut);
        m.addTri([xHubOut, cy, cz], h1, h0, 16, PAL.chrome, nOut, nOut, nOut);
      }
    }
  }

  function addFenderArchSafeMax(m, sx, cz, cy, rArch, xInner, xOuter) {
    // 5-segment sculpted wheel arch flare + recessed dark wheel well backing
    const segs = 5;
    const thick = 0.048;
    const nSide = [sx, 0, 0];
    for (let i = 0; i < segs; i++) {
      const a0 = Math.PI - (i / segs) * Math.PI;
      const a1 = Math.PI - ((i + 1) / segs) * Math.PI;
      const c0 = Math.cos(a0), s0 = Math.sin(a0);
      const c1 = Math.cos(a1), s1 = Math.sin(a1);
      const p0i = [xInner, cy + s0 * rArch, cz + c0 * rArch];
      const p1i = [xInner, cy + s1 * rArch, cz + c1 * rArch];
      const p0o = [xOuter, cy + s0 * (rArch + thick), cz + c0 * (rArch + thick)];
      const p1o = [xOuter, cy + s1 * (rArch + thick), cz + c1 * (rArch + thick)];
      const p0b = [xOuter, cy + s0 * rArch, cz + c0 * rArch];
      const p1b = [xOuter, cy + s1 * rArch, cz + c1 * rArch];
      if (sx > 0) {
        m.addQuad(p0b, p1b, p1o, p0o, 16, PAL.yellowTrim, nSide);
        m.addQuad(p0i, p1i, p1b, p0b, 16, PAL.wheelWell);
      } else {
        m.addQuad(p1b, p0b, p0o, p1o, 16, PAL.yellowTrim, nSide);
        m.addQuad(p1i, p0i, p0b, p1b, 16, PAL.wheelWell);
      }
    }
  }

  function buildCabSafeMax() {
    const m = new CabMeshBuilder();
    const hw = 0.54, hl = 1.175;
    const wzF = 0.72, wzR = -0.72, rWheel = 0.215;

    // 1. Lower tapered chassis/body core (between & around wheel wells)
    // Dark lower rocker skirt & undercarriage pan
    m.addFrustum(-0.46, 0.46, -1.08, 1.08, 0.16, -0.525, 0.525, -1.14, 1.14, 0.30, 16, PAL.rubber, false, true);
    // Main lower painted body (tapered subtly inward toward bottom, beltline at y = 0.71)
    m.addFrustum(-0.525, 0.525, -1.14, 1.14, 0.30, -0.535, 0.535, -1.13, 1.13, 0.56, 16, PAL.yellow, true, true);
    // Upper shoulder tumblehome (beltline y=0.56 -> 0.71, slightly narrower)
    m.addFrustum(-0.535, 0.535, -1.13, 1.13, 0.56, -0.495, 0.495, -0.64, 0.56, 0.72, 16, PAL.yellow, true, false);

    // 2. Sculpted sloped hood (front cowl z=0.54, y=0.72 sloping down to nose z=1.14, y=0.61)
    const hoodB = [[-0.495, 0.56, 0.54], [0.495, 0.56, 0.54], [0.48, 0.56, 1.14], [-0.48, 0.56, 1.14]];
    const hoodT = [[-0.485, 0.72, 0.54], [0.485, 0.72, 0.54], [0.45, 0.615, 1.14], [-0.45, 0.615, 1.14]];
    m.addQuad(hoodT[3], hoodT[2], hoodT[1], hoodT[0], 16, PAL.yellow); // top sloped hood
    m.addQuad(hoodB[3], hoodB[2], hoodT[2], hoodT[3], 16, PAL.yellow); // front nose slope
    m.addQuad(hoodB[2], hoodB[1], hoodT[1], hoodT[2], 16, PAL.yellow); // +X front fender top
    m.addQuad(hoodB[0], hoodB[3], hoodT[3], hoodT[0], 16, PAL.yellow); // -X front fender top

    // 3. Sculpted sloped trunk deck (rear glass z=-0.62, y=0.72 sloping to tail z=-1.14, y=0.65)
    const trB = [[-0.495, 0.56, -0.62], [0.495, 0.56, -0.62], [0.48, 0.56, -1.14], [-0.48, 0.56, -1.14]];
    const trT = [[-0.485, 0.72, -0.62], [0.485, 0.72, -0.62], [0.455, 0.65, -1.14], [-0.455, 0.65, -1.14]];
    m.addQuad(trT[0], trT[1], trT[2], trT[3], 16, PAL.yellow); // top trunk lid
    m.addQuad(trB[2], trB[3], trT[3], trT[2], 16, PAL.yellow); // rear tail fascia
    m.addQuad(trB[1], trB[2], trT[2], trT[1], 16, PAL.yellow); // +X rear quarter
    m.addQuad(trB[3], trB[0], trT[0], trT[3], 16, PAL.yellow); // -X rear quarter

    // 4. Sculpted wheel wells & fender arch flares (all 4 corners)
    for (const sx of [-1, 1]) {
      for (const wz of [wzF, wzR]) {
        // Dark recessed wheel well box behind the wheel
        m.addBox(sx > 0 ? 0.30 : -0.38, 0.16, wz - 0.25, sx > 0 ? 0.38 : -0.30, 0.46, wz + 0.25, 16, PAL.wheelWell);
        addFenderArchSafeMax(m, sx, wz, rWheel + 0.008, 0.238, sx * 0.532, sx * 0.562);
      }
    }

    // 5. Greenhouse / Cabin with raked windshield, raked rear window, crowned roof & distinct A/B/C pillars
    // Dark tinted glass frustum core
    m.addFrustum(-0.465, 0.465, -0.61, 0.52, 0.715, -0.385, 0.385, -0.34, 0.23, 1.115, 16, PAL.glass, true, true);
    // Slightly crowned roof cap (2-tier low-poly crown)
    m.addFrustum(-0.395, 0.395, -0.35, 0.24, 1.11, -0.32, 0.32, -0.29, 0.18, 1.155, 16, PAL.yellow, false, false);

    // Distinct painted yellow A, B, and C pillars standing proud of glass
    for (const sx of [-1, 1]) {
      // A-pillar (sloped along windshield)
      m.addStrut([sx * 0.472, 0.715, 0.515], [sx * 0.392, 1.115, 0.228], 0.045, 0.045, 16, PAL.yellow);
      // B-pillar (center vertical door post)
      m.addStrut([sx * 0.462, 0.715, -0.04], [sx * 0.392, 1.115, -0.04], 0.048, 0.036, 16, PAL.yellow);
      // C-pillar (wider rear quarter pillar)
      m.addStrut([sx * 0.472, 0.715, -0.585], [sx * 0.392, 1.115, -0.335], 0.075, 0.050, 16, PAL.yellow);
    }

    // 6. Sculpted front & rear bumpers with black rubber impact strips
    // Front bumper
    m.addFrustum(-0.545, 0.545, 1.10, 1.21, 0.18, -0.54, 0.54, 1.10, 1.195, 0.33, 16, PAL.bumper, false, false);
    m.addBox(-0.552, 0.22, 1.14, 0.552, 0.29, 1.218, 16, PAL.rubber);
    // Rear bumper
    m.addFrustum(-0.545, 0.545, -1.21, -1.10, 0.18, -0.54, 0.54, -1.195, -1.10, 0.33, 16, PAL.bumper, false, false);
    m.addBox(-0.552, 0.22, -1.218, 0.552, 0.29, -1.14, 16, PAL.rubber);

    // 7. Front recessed radiator grille + 3 horizontal chrome slats + NY license plates
    m.addBox(-0.27, 0.36, 1.135, 0.27, 0.55, 1.168, 16, PAL.grilleDark);
    for (const gy of [0.405, 0.455, 0.505]) {
      m.addBox(-0.255, gy - 0.011, 1.158, 0.255, gy + 0.011, 1.178, 16, PAL.chrome);
    }
    // Front & rear NY license plates
    m.addBox(-0.12, 0.21, 1.212, 0.12, 0.305, 1.226, 16, PAL.plate);
    m.addBox(-0.12, 0.39, -1.155, 0.12, 0.485, -1.138, 16, PAL.plate);

    // 8. Headlights (MAT 17), amber corner blinkers (MAT 16), wrap-around taillights (MAT 17) & reverse lights
    for (const sx of [-1, 1]) {
      const xA = sx * 0.30, xB = sx * 0.45;
      const xMin = Math.min(xA, xB), xMax = Math.max(xA, xB);
      // Warm-white headlight
      m.addBox(xMin, 0.39, 1.12, xMax, 0.52, 1.172, 17, PAL.headlight);
      // Amber corner turn signal
      const cA = sx * 0.455, cB = sx * 0.535;
      m.addBox(Math.min(cA, cB), 0.39, 1.07, Math.max(cA, cB), 0.51, 1.158, 16, PAL.amber);
      // Red wrap-around taillight
      const tA = sx * 0.31, tB = sx * 0.525;
      m.addBox(Math.min(tA, tB), 0.41, -1.168, Math.max(tA, tB), 0.55, -1.08, 17, PAL.taillight);
      // White reverse light inner lens
      const rA = sx * 0.21, rB = sx * 0.305;
      m.addBox(Math.min(rA, rB), 0.42, -1.166, Math.max(rA, rB), 0.53, -1.12, 17, PAL.headlight);
    }

    // 9. Side details: NYC black-and-white checker stripe, door seam lines, door handles, side mirrors
    const nTiles = 10;
    const zStart = -0.56, zEnd = 0.54, dzTile = (zEnd - zStart) / nTiles;
    for (const sx of [-1, 1]) {
      const xStrip = sx * 0.537;
      for (let i = 0; i < nTiles; i++) {
        const z0 = zStart + i * dzTile, z1 = z0 + dzTile;
        // 2-row staggered checker (2 quads per tile = 40 tris total? Keep 1-row alternating crisp tiles = 20 quads = 40 tris!)
        const col = (i % 2 === 0) ? PAL.black : PAL.white;
        if (sx > 0) {
          m.addQuad([xStrip, 0.51, z1], [xStrip, 0.51, z0], [xStrip, 0.57, z0], [xStrip, 0.57, z1], 16, col, [1, 0, 0]);
        } else {
          m.addQuad([xStrip, 0.51, z0], [xStrip, 0.51, z1], [xStrip, 0.57, z1], [xStrip, 0.57, z0], 16, col, [-1, 0, 0]);
        }
      }
      // Door seam vertical lines (3 thin dark lines)
      // v130cp25: thinner door shut-lines; rear seam (-0.585) stops cleanly at the beltline.
      for (const zSeam of [-0.585, -0.04, 0.515]) {
        const xS = sx * 0.538;
        const hwS = 0.005;
        const ySeamTop = (zSeam < -0.5) ? 0.675 : 0.69;
        if (sx > 0) {
          m.addQuad([xS, 0.31, zSeam + hwS], [xS, 0.31, zSeam - hwS], [xS, ySeamTop, zSeam - hwS], [xS, ySeamTop, zSeam + hwS], 16, PAL.black, [1, 0, 0]);
        } else {
          m.addQuad([xS, 0.31, zSeam - hwS], [xS, 0.31, zSeam + hwS], [xS, ySeamTop, zSeam + hwS], [xS, ySeamTop, zSeam - hwS], 16, PAL.black, [-1, 0, 0]);
        }
      }
      // 2 door handles per side
      for (const zH of [0.04, -0.36]) {
        const xH0 = sx > 0 ? 0.51 : -0.558, xH1 = sx > 0 ? 0.558 : -0.51;
        m.addBox(xH0, 0.61, zH - 0.045, xH1, 0.642, zH + 0.045, 16, PAL.chrome);
      }
      // Side mirror on stalk
      const xM0 = sx > 0 ? 0.48 : -0.615, xM1 = sx > 0 ? 0.615 : -0.48;
      m.addBox(sx > 0 ? 0.46 : -0.55, 0.72, 0.34, sx > 0 ? 0.55 : -0.46, 0.755, 0.39, 16, PAL.black);
      m.addBox(xM0, 0.73, 0.31, xM1, 0.81, 0.41, 16, PAL.yellow);
    }

    // 10. Iconic glowing NYC TAXI roof topper light (MAT 17 glow + dark housing frame)
    m.addFrustum(-0.22, 0.22, -0.11, 0.09, 1.145, -0.19, 0.19, -0.08, 0.06, 1.255, 16, PAL.black, true, false);
    // Front & rear glowing yellow-white panels (MAT 17)
    m.addQuad([-0.18, 1.16, 0.092], [0.18, 1.16, 0.092], [0.16, 1.242, 0.065], [-0.16, 1.242, 0.065], 17, PAL.taxiGlow, [0, 0.2, 0.98]);
    m.addQuad([0.18, 1.16, -0.112], [-0.18, 1.16, -0.112], [-0.16, 1.242, -0.085], [0.16, 1.242, -0.085], 17, PAL.taxiGlow, [0, 0.2, -0.98]);

    // 11. Four 10-sided rounded wheels with alloy rims & chrome hubcaps
    for (const sx of [-1, 1]) {
      for (const wz of [wzF, wzR]) {
        addWheelSafeMax(m, sx * 0.478, rWheel * Math.cos(Math.PI / 10), wz, rWheel, 0.076, sx);
      }
    }

    return m.toResult();
  }

  // =========================================================================
  // TIER 3: ALL-OUT ULTRA CAB (~18,000–28,000 tris — no-holds-barred showcase)
  // =========================================================================
  function addWheelUltra(m, cx, cy, cz, rTire, hw, sideSign) {
    // 1. Smooth toroidal tire with curved sidewalls (24 radial x 12 profile rings = 576 tris)
    const rSegs = 32, pSegs = 16;
    const rRim = rTire * 0.61;
    const grid = [];
    for (let i = 0; i <= rSegs; i++) {
      const a = (i / rSegs) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const ring = [];
      for (let j = 0; j < pSegs; j++) {
        const b = (j / pSegs) * Math.PI * 2;
        // Superellipse-ish tire cross-section: flatter tread, rounded shoulders
        const cb = Math.cos(b), sb = Math.sin(b);
        const rMid = (rTire + rRim) * 0.5;
        const rAmp = (rTire - rRim) * 0.5;
        const r = rMid + rAmp * Math.sign(cb) * Math.pow(Math.abs(cb), 0.72);
        const xOff = hw * Math.sign(sb) * Math.pow(Math.abs(sb), 0.65);
        ring.push([cx + xOff, cy + sa * r, cz + ca * r]);
      }
      grid.push(ring);
    }
    m.addSmoothGrid(grid, 16, PAL.tire, true, false);

    // 2. Deep-dish alloy rim barrel + polished outer lip (24 x 6 = 288 tris)
    const rimProf = [
      [cx - sideSign * (hw * 0.72), rRim * 0.88],
      [cx - sideSign * (hw * 0.72), rRim * 1.01],
      [cx + sideSign * (hw * 0.86), rRim * 1.02],
      [cx + sideSign * (hw * 0.92), rRim * 0.97],
      [cx + sideSign * (hw * 0.80), rRim * 0.89],
      [cx + sideSign * (hw * 0.25), rRim * 0.86],
      [cx - sideSign * (hw * 0.50), rRim * 0.86],
    ];
    const rimGrid = [];
    for (let i = 0; i <= rSegs; i++) {
      const a = (i / rSegs) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const ring = [];
      for (const [rx, rr] of rimProf) {
        ring.push([rx, cy + sa * rr, cz + ca * rr]);
      }
      rimGrid.push(ring);
    }
    m.addSmoothGrid(rimGrid, 16, PAL.alloy, false, sideSign < 0);

    // 3. Center alloy hub + 5 sculpted tapered alloy spokes + 5 chrome lug nuts
    const xHubIn = cx + sideSign * (hw * 0.10);
    const xHubOut = cx + sideSign * (hw * 0.70);
    m.addCylinderAxis([xHubIn, cy, cz], [xHubOut, cy, cz], rRim * 0.34, rRim * 0.28, 16, 16, PAL.alloy, true, false, true);
    m.addCylinderAxis([xHubOut, cy, cz], [xHubOut + sideSign * 0.012, cy, cz], rRim * 0.15, rRim * 0.12, 12, 16, PAL.chrome, true, false, true);

    for (let s = 0; s < 5; s++) {
      const a = (s / 5) * Math.PI * 2 + 0.22;
      const ca = Math.cos(a), sa = Math.sin(a);
      const pStart = [cx + sideSign * (hw * 0.52), cy + sa * (rRim * 0.24), cz + ca * (rRim * 0.24)];
      const pMid   = [cx + sideSign * (hw * 0.68), cy + sa * (rRim * 0.62), cz + ca * (rRim * 0.62)];
      const pEnd   = [cx + sideSign * (hw * 0.72), cy + sa * (rRim * 0.90), cz + ca * (rRim * 0.90)];
      // Twin split-spoke ribs per spoke for true alloy look
      m.addStrut(pStart, pMid, 0.022, 0.032, 16, PAL.alloy);
      m.addStrut(pMid, pEnd, 0.018, 0.026, 16, PAL.chrome);
      // Lug nut
      const aLug = a + Math.PI / 5;
      const lx = cx + sideSign * (hw * 0.66);
      const ly = cy + Math.sin(aLug) * (rRim * 0.20);
      const lz = cz + Math.cos(aLug) * (rRim * 0.20);
      m.addCylinderAxis([lx, ly, lz], [lx + sideSign * 0.018, ly, lz], 0.009, 0.008, 6, 16, PAL.chrome, false, false, true);
    }

    // 4. Visible inner ventilated brake rotor disc + red brake caliper!
    const xRotor = cx + sideSign * (hw * 0.32);
    m.addCylinderX(xRotor, cy, cz, rRim * 0.74, 0.014, 32, 16, PAL.rotor, true, true, true);
    // Red caliper hugging the upper-rear quadrant of the rotor
    const calAng = Math.PI * 0.78;
    const calR = rRim * 0.66;
    const calY = cy + Math.sin(calAng) * calR;
    const calZ = cz + Math.cos(calAng) * calR;
    m.addBox(xRotor - 0.028, calY - 0.032, calZ - 0.035, xRotor + 0.028, calY + 0.032, calZ + 0.035, 16, PAL.caliper);
  }

  function addWheelArchUltra(m, sx, cz, cy, rInner, xBody) {
    // Smooth 18-segment beveled fender flare + smooth curved inner wheel-well liner
    const segs = 28;
    const prof = [
      [xBody - sx * 0.14, rInner - 0.005],
      [xBody - sx * 0.01, rInner],
      [xBody + sx * 0.034, rInner + 0.010],
      [xBody + sx * 0.044, rInner + 0.032],
      [xBody + sx * 0.025, rInner + 0.056],
      [xBody - sx * 0.005, rInner + 0.064],
    ];
    const grid = [];
    for (let i = 0; i <= segs; i++) {
      const a = Math.PI * 1.06 - (i / segs) * (Math.PI * 1.12);
      const ca = Math.cos(a), sa = Math.sin(a);
      const ring = [];
      for (const [px, pr] of prof) {
        ring.push([px, Math.max(0.16, cy + sa * pr), cz + ca * pr]);
      }
      grid.push(ring);
    }
    m.addSmoothGrid(grid, 16, PAL.yellowTrim, false, sx < 0);

    // Smooth dark inner wheel-well tub
    const tubGrid = [];
    for (let i = 0; i <= segs; i++) {
      const a = Math.PI * 1.05 - (i / segs) * (Math.PI * 1.10);
      const ca = Math.cos(a), sa = Math.sin(a);
      tubGrid.push([
        [xBody - sx * 0.22, Math.max(0.16, cy + sa * (rInner - 0.01)), cz + ca * (rInner - 0.01)],
        [xBody - sx * 0.01, Math.max(0.16, cy + sa * (rInner - 0.01)), cz + ca * (rInner - 0.01)],
      ]);
    }
    m.addSmoothGrid(tubGrid, 16, PAL.wheelWell, false, sx > 0);
  }

  function addLetterBar(m, x, y, z, w, h, d, mat, ex) {
    m.addBox(x - w * 0.5, y - h * 0.5, z - d * 0.5, x + w * 0.5, y + h * 0.5, z + d * 0.5, mat, ex);
  }

  // Crisp 3D "TAXI" lettering on front (+Z) and rear (-Z) of Ultra roof sign
  function addTaxiLetters3D(m, zFace, dirSign, yMid) {
    const d = 0.008;
    const z = zFace + dirSign * 0.004;
    const s = dirSign; // flip X order on rear face so it reads left-to-right from behind
    // T
    addLetterBar(m, s * -0.105, yMid + 0.022, z, 0.044, 0.010, d, 16, PAL.black);
    addLetterBar(m, s * -0.105, yMid - 0.003, z, 0.011, 0.044, d, 16, PAL.black);
    // A
    addLetterBar(m, s * -0.048, yMid, z, 0.010, 0.052, d, 16, PAL.black);
    addLetterBar(m, s * -0.018, yMid, z, 0.010, 0.052, d, 16, PAL.black);
    addLetterBar(m, s * -0.033, yMid + 0.022, z, 0.038, 0.010, d, 16, PAL.black);
    addLetterBar(m, s * -0.033, yMid - 0.002, z, 0.034, 0.009, d, 16, PAL.black);
    // X
    m.addStrut([s * 0.015, yMid - 0.025, z], [s * 0.055, yMid + 0.025, z], 0.009, d, 16, PAL.black);
    m.addStrut([s * 0.015, yMid + 0.025, z], [s * 0.055, yMid - 0.025, z], 0.009, d, 16, PAL.black);
    // I
    addLetterBar(m, s * 0.095, yMid, z, 0.012, 0.052, d, 16, PAL.black);
    addLetterBar(m, s * 0.095, yMid + 0.022, z, 0.030, 0.009, d, 16, PAL.black);
    addLetterBar(m, s * 0.095, yMid - 0.022, z, 0.030, 0.009, d, 16, PAL.black);
  }

  function buildCabUltra() {
    const m = new CabMeshBuilder();
    const wzF = 0.72, wzR = -0.72, rWheel = 0.215;

    // -----------------------------------------------------------------------
    // 1. SMOOTH LOFTED & BEVELED CURVED LOWER BODYWORK (~3,200 tris)
    // -----------------------------------------------------------------------
    // Parametric longitudinal profile from rear (-1.16) to front (+1.16)
    const zStations = 64;
    const uSegs = 32; // cross-section around left-bottom -> left-side -> top -> right-side -> right-bottom
    const bodyGrid = [];
    for (let i = 0; i <= zStations; i++) {
      const t = i / zStations; // 0 = rear (-1.16), 1 = front (+1.16)
      const z = -1.16 + t * 2.32;

      // Longitudinal width taper (rounded nose & tail)
      let hw = 0.535;
      if (z > 0.85) {
        const k = (z - 0.85) / 0.31;
        hw = 0.535 - 0.085 * k * k;
      } else if (z < -0.85) {
        const k = (-0.85 - z) / 0.31;
        hw = 0.535 - 0.075 * k * k;
      }

      // Top deck height: trunk -> cabin beltline -> sloped hood -> rounded nose
      let yTop = 0.725;
      let crown = 0.022;
      if (z > 0.50) {
        const k = (z - 0.50) / 0.66;
        yTop = 0.725 - 0.115 * Math.pow(k, 1.25);
        crown = 0.030 * (1 - 0.4 * k);
      } else if (z < -0.60) {
        const k = (-0.60 - z) / 0.56;
        yTop = 0.725 - 0.075 * Math.pow(k, 1.2);
        crown = 0.022 * (1 - 0.35 * k);
      }
      // Subtle rounded nose/tail drop right at the ends
      if (z > 1.09) yTop -= 0.055 * Math.pow((z - 1.09) / 0.07, 1.6);
      if (z < -1.09) yTop -= 0.045 * Math.pow((-1.09 - z) / 0.07, 1.6);

      // Cabin opening cutout: in the cabin region (-0.56 < z < 0.48), we want open interior!
      // So we build the exterior side-panels & hood/trunk smoothly, and recess the top inside the cabin!
      const inCabin = (z > -0.56 && z < 0.48);

      const yBot = 0.19;
      const ring = [];
      for (let j = 0; j <= uSegs; j++) {
        const u = j / uSegs; // 0 = bottom-left, 0.5 = top-center, 1 = bottom-right
        // Symmetric cross-section
        const s = (u - 0.5) * 2; // -1..+1
        const absS = Math.abs(s);
        const signS = s < 0 ? -1 : 1;

        let x, y;
        if (absS >= 0.72) {
          // Lower rocker tuck (0.72..1.0 -> y goes from 0.32 down to 0.19, x tucks in)
          const k = (absS - 0.72) / 0.28;
          x = signS * (hw - 0.015 - 0.08 * k * k);
          y = 0.32 - (0.32 - yBot) * k;
        } else if (absS >= 0.36) {
          // Contoured door/fender side wall with subtle mid-body bulge & shoulder bevel
          const k = (absS - 0.36) / 0.36; // 0 = shoulder, 1 = lower door
          const bulge = Math.sin(k * Math.PI) * 0.022;
          x = signS * (hw - 0.042 * (1 - k) + bulge);
          y = yTop - (yTop - 0.32) * k;
        } else {
          // Upper deck (hood / trunk / beltline)
          const k = absS / 0.36; // 0 = center, 1 = shoulder edge
          x = signS * (hw - 0.042) * k;
          if (inCabin) {
            // Dip cleanly into the open interior cabin tub!
            const rimK = Math.max(0, (k - 0.84) / 0.16);
            y = 0.23 + (yTop - 0.23) * rimK;
          } else {
            // Smooth hood power-dome / trunk crown
            y = yTop + crown * Math.cos(k * Math.PI * 0.5);
          }
        }
        // Carve recessed wheel well arches into lower body sides around front & rear axles
        if (absS >= 0.38) {
          const dF = Math.hypot(z - wzF, y - (rWheel + 0.015));
          const dR = Math.hypot(z - wzR, y - (rWheel + 0.015));
          const dMin = Math.min(dF, dR);
          if (dMin < 0.242) {
            const blend = Math.min(1, (0.242 - dMin) / 0.035);
            x = signS * (Math.abs(x) - 0.18 * blend);
          }
        }
        ring.push([x, y, z]);
      }
      bodyGrid.push(ring);
    }
    m.addSmoothGrid(bodyGrid, 16, PAL.yellow, false, false);

    // Front & rear nose/tail caps closing the loft cleanly
    m.addFrustum(-0.43, 0.43, 1.12, 1.16, 0.21, -0.42, 0.42, 1.12, 1.155, 0.56, 16, PAL.yellow, false, false);
    m.addFrustum(-0.44, 0.44, -1.16, -1.12, 0.21, -0.43, 0.43, -1.155, -1.12, 0.60, 16, PAL.yellow, false, false);
    // Undercarriage pan
    m.addBox(-0.44, 0.18, -1.10, 0.44, 0.22, 1.10, 16, PAL.black);

    // -----------------------------------------------------------------------
    // 2. SMOOTH WHEEL ARCH FLARES & WHEEL WELLS (~1,400 tris)
    // -----------------------------------------------------------------------
    for (const sx of [-1, 1]) {
      for (const wz of [wzF, wzR]) {
        addWheelArchUltra(m, sx, wz, rWheel + 0.012, 0.240, sx * 0.532);
      }
    }

    // -----------------------------------------------------------------------
    // 3. CONTOURED BUMPERS + CHROME OVERRIDERS + TWIN EXHAUST TIPS (~1,100 tris)
    // -----------------------------------------------------------------------
    for (const zSign of [1, -1]) {
      const bGrid = [];
      const bSegs = 32;
      const bProf = [
        [0.00, 0.175], [0.06, 0.18], [0.085, 0.21], [0.092, 0.26], [0.082, 0.315], [0.05, 0.335], [0.00, 0.335],
      ];
      for (let i = 0; i <= bSegs; i++) {
        const s = (i / bSegs) * 2 - 1; // -1..+1
        const x = s * 0.545;
        const wrap = 0.115 * s * s; // curved wrap-around ends
        const zBase = zSign * (1.125 - wrap);
        const ring = [];
        for (const [dz, py] of bProf) {
          ring.push([x, py, zBase + zSign * dz]);
        }
        bGrid.push(ring);
      }
      m.addSmoothGrid(bGrid, 16, PAL.bumper, false, zSign < 0);

      // Black rubber impact strip along bumper center
      const rGrid = [];
      for (let i = 0; i <= 16; i++) {
        const s = (i / 16) * 2 - 1;
        const x = s * 0.535;
        const wrap = 0.112 * s * s;
        const zB = zSign * (1.216 - wrap);
        rGrid.push([[x, 0.225, zB], [x, 0.285, zB]]);
      }
      m.addSmoothGrid(rGrid, 16, PAL.rubber, false, zSign < 0);

      // Pair of chrome bumper overriders
      for (const ox of [-0.26, 0.26]) {
        m.addCylinderAxis([ox, 0.185, zSign * 1.21], [ox, 0.345, zSign * 1.21], 0.022, 0.018, 12, 16, PAL.chrome, true, true, true);
      }
    }
    // Twin chrome rear exhaust tips with dark inner bores
    for (const ex of [-0.32, -0.24]) {
      m.addCylinderAxis([ex, 0.165, -1.06], [ex, 0.165, -1.23], 0.026, 0.026, 16, 16, PAL.chrome, true, false, false);
      m.addCylinderAxis([ex, 0.165, -1.225], [ex, 0.165, -1.232], 0.020, 0.020, 12, 16, PAL.black, false, false, true);
    }

    // -----------------------------------------------------------------------
    // 4. FULL 3D INTERIOR CABIN + CROWNED ROOF + BEVELED PILLARS (~4,500 tris)
    // -----------------------------------------------------------------------
    // Interior floorpan & center transmission tunnel
    m.addBox(-0.44, 0.22, -0.56, 0.44, 0.255, 0.48, 16, PAL.carpet);
    m.addFrustum(-0.11, 0.11, -0.45, 0.44, 0.25, -0.08, 0.08, -0.42, 0.40, 0.41, 16, PAL.dashDark, true, false);
    // Gearshift stalk & knob
    m.addCylinderAxis([0.0, 0.40, 0.14], [0.0, 0.56, 0.10], 0.010, 0.008, 8, 16, PAL.chrome, true, false, false);
    m.addCylinderAxis([0.0, 0.555, 0.10], [0.0, 0.59, 0.095], 0.019, 0.016, 10, 16, PAL.black, true, true, true);

    // Sculpted front bucket seats (left driver + right passenger) with bolsters & headrests
    for (const sx of [-0.23, 0.23]) {
      // Seat cushion with side bolsters
      m.addFrustum(sx - 0.16, sx + 0.16, -0.06, 0.24, 0.30, sx - 0.15, sx + 0.15, -0.05, 0.23, 0.41, 16, PAL.seatTan, false, false);
      for (const bs of [-1, 1]) {
        m.addCylinderAxis([sx + bs * 0.145, 0.40, -0.04], [sx + bs * 0.145, 0.40, 0.21], 0.032, 0.028, 10, 16, PAL.seatDark, true, true, true);
      }
      // Sculpted reclined backrest
      const backGrid = [];
      for (let i = 0; i <= 8; i++) {
        const k = i / 8;
        const y = 0.40 + k * 0.42;
        const z = -0.05 - k * 0.10;
        const wSeat = 0.155 - 0.022 * k;
        const row = [];
        for (let j = 0; j <= 8; j++) {
          const s = (j / 8) * 2 - 1;
          const x = sx + s * wSeat;
          const curveZ = -0.025 * (1 - s * s);
          row.push([x, y, z + curveZ]);
        }
        backGrid.push(row);
      }
      m.addSmoothGrid(backGrid, 16, PAL.seatTan, false, false);
      // Backrest thickness box
      m.addFrustum(sx - 0.15, sx + 0.15, -0.10, -0.04, 0.40, sx - 0.13, sx + 0.13, -0.19, -0.14, 0.82, 16, PAL.seatDark, true, false);
      // Twin chrome headrest posts + sculpted headrest pillow
      for (const ps of [-0.045, 0.045]) {
        m.addCylinderAxis([sx + ps, 0.81, -0.155], [sx + ps, 0.885, -0.17], 0.007, 0.007, 8, 16, PAL.chrome, true, false, false);
      }
      m.addCylinderAxis([sx - 0.075, 0.92, -0.17], [sx + 0.075, 0.92, -0.17], 0.046, 0.046, 12, 16, PAL.seatTan, true, true, true);
    }

    // Sculpted rear bench seat + backrest + 2 rear headrests
    m.addFrustum(-0.42, 0.42, -0.50, -0.22, 0.30, -0.41, 0.41, -0.49, -0.21, 0.43, 16, PAL.seatTan, false, false);
    m.addFrustum(-0.41, 0.41, -0.58, -0.49, 0.42, -0.39, 0.39, -0.62, -0.54, 0.83, 16, PAL.seatTan, true, false);
    for (const rx of [-0.22, 0.22]) {
      m.addCylinderAxis([rx - 0.07, 0.87, -0.57], [rx + 0.07, 0.87, -0.57], 0.040, 0.040, 10, 16, PAL.seatDark, true, true, true);
    }

    // Dashboard console + instrument binnacle + center fare meter + steering wheel!
    m.addFrustum(-0.44, 0.44, 0.26, 0.50, 0.48, -0.43, 0.43, 0.30, 0.50, 0.69, 16, PAL.dashDark, false, false);
    // Curved instrument cluster hood on driver side (-X is left when facing +Z!)
    // Wait: facing +Z, +Y up -> cross(+Z, +Y) = -X is RIGHT, +X is LEFT! Let's check:
    // Looking toward +Z (driver looking forward): up is +Y, forward is +Z. Right hand rule: +Y x +Z = +X? No:
    // Standard right-handed: X x Y = Z. So looking toward +Z with +Y up, +X is to the LEFT!
    // Yes! In right-handed coords, camera at -Z looking at +Z has +X to the LEFT!
    // So US driver's left seat is at +X (+0.23)!
    const xDrv = 0.23;
    m.addCylinderAxis([xDrv - 0.13, 0.70, 0.39], [xDrv + 0.13, 0.70, 0.39], 0.048, 0.048, 14, 16, PAL.black, true, true, true);
    // Glowing taxi fare meter display in center of dash
    m.addBox(-0.065, 0.59, 0.285, 0.065, 0.655, 0.32, 16, PAL.black);
    m.addBox(-0.052, 0.605, 0.280, 0.052, 0.642, 0.292, 17, PAL.taillight); // glowing red LED fare digits!

    // Steering column + 3-spoke circular torus steering wheel!
    const swCenter = [xDrv, 0.655, 0.21];
    const swAxis = [0, -0.42, -0.91]; // angled toward driver
    m.addCylinderAxis([xDrv, 0.59, 0.38], swCenter, 0.024, 0.020, 12, 16, PAL.black, true, false, true);
    m.addTorus(swCenter, swAxis, 0.105, 0.015, 28, 14, 16, PAL.black);
    // Center horn pad + 3 spokes
    m.addCylinderAxis(swCenter, [swCenter[0], swCenter[1] - 0.012, swCenter[2] - 0.025], 0.032, 0.028, 12, 16, PAL.dashDark, true, true, true);
    for (const ang of [0, 2.2, 4.08]) {
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const pEnd = [swCenter[0] + ca * 0.098, swCenter[1] + sa * 0.098 * 0.91, swCenter[2] - sa * 0.098 * 0.42];
      m.addStrut(swCenter, pEnd, 0.014, 0.012, 16, PAL.chrome);
    }

    // Interior rearview mirror hanging from upper windshield
    m.addCylinderAxis([0, 1.11, 0.20], [0, 1.03, 0.18], 0.008, 0.007, 8, 16, PAL.black, true, false, false);
    m.addBox(-0.085, 0.995, 0.165, 0.085, 1.045, 0.195, 16, PAL.black);
    m.addBox(-0.076, 1.002, 0.162, 0.076, 1.038, 0.168, 16, PAL.mirrorFace);

    // Smoothly crowned curved roof (14 x 12 smooth grid) + dark interior headliner + rain gutters
    const roofGrid = [];
    const rI = 24, rJ = 20;
    for (let i = 0; i <= rI; i++) {
      const tz = i / rI; // 0 = rear (-0.37), 1 = front (+0.25)
      const z = -0.37 + tz * 0.62;
      const archZ = Math.sin(tz * Math.PI) * 0.024;
      const hwRoof = 0.405 - 0.018 * Math.pow((tz - 0.45) * 2, 2);
      const row = [];
      for (let j = 0; j <= rJ; j++) {
        const s = (j / rJ) * 2 - 1;
        const x = s * hwRoof;
        const archX = (1 - s * s) * 0.042;
        const y = 1.112 + archX + archZ;
        row.push([x, y, z]);
      }
      roofGrid.push(row);
    }
    m.addSmoothGrid(roofGrid, 16, PAL.yellow, false, false);
    // Roof interior headliner underside + roof edge trim / rain gutters
    m.addFrustum(-0.39, 0.39, -0.36, 0.24, 1.095, -0.395, 0.395, -0.365, 0.245, 1.118, 16, PAL.seatDark, false, true);
    for (const sx of [-1, 1]) {
      m.addCylinderAxis([sx * 0.405, 1.112, -0.36], [sx * 0.405, 1.112, 0.24], 0.010, 0.010, 8, 16, PAL.chrome, true, true, true);
    }

    // Sculpted beveled A, B, and C pillars + chrome/black window frames (open sightlines into 3D interior!)
    for (const sx of [-1, 1]) {
      // A-pillar (painted yellow outer + dark inner trim)
      m.addCylinderAxis([sx * 0.478, 0.715, 0.51], [sx * 0.398, 1.115, 0.235], 0.028, 0.024, 10, 16, PAL.yellow, true, true, true);
      m.addCylinderAxis([sx * 0.466, 0.720, 0.498], [sx * 0.388, 1.110, 0.228], 0.014, 0.012, 8, 16, PAL.black, true, false, false);
      // B-pillar
      m.addStrut([sx * 0.468, 0.715, -0.04], [sx * 0.398, 1.115, -0.04], 0.052, 0.036, 16, PAL.yellow);
      m.addStrut([sx * 0.472, 0.72, -0.04], [sx * 0.402, 1.11, -0.04], 0.020, 0.040, 16, PAL.black);
      // C-pillar (sculpted wider rear sail panel)
      m.addFrustum(
        sx > 0 ? 0.445 : -0.490, sx > 0 ? 0.490 : -0.445, -0.63, -0.49, 0.715,
        sx > 0 ? 0.375 : -0.408, sx > 0 ? 0.408 : -0.375, -0.37, -0.26, 1.115,
        16, PAL.yellow, true, true
      );
      // Lower chrome window beltline trim bar along side windows
      m.addCylinderAxis([sx * 0.486, 0.725, -0.56], [sx * 0.486, 0.725, 0.48], 0.009, 0.009, 8, 16, PAL.chrome, true, true, true);
    }
    // Front & rear window header/cowl chrome trim bars
    m.addCylinderAxis([-0.47, 0.722, 0.515], [0.47, 0.722, 0.515], 0.010, 0.010, 8, 16, PAL.black, true, true, true);
    m.addCylinderAxis([-0.395, 1.112, 0.242], [0.395, 1.112, 0.242], 0.010, 0.010, 8, 16, PAL.chrome, true, true, true);
    m.addCylinderAxis([-0.47, 0.722, -0.625], [0.47, 0.722, -0.625], 0.010, 0.010, 8, 16, PAL.chrome, true, true, true);
    m.addCylinderAxis([-0.395, 1.112, -0.368], [0.395, 1.112, -0.368], 0.010, 0.010, 8, 16, PAL.chrome, true, true, true);

    // -----------------------------------------------------------------------
    // 5. HIGH-DETAIL EXTERIOR HARDWARE (~5,200 tris)
    // -----------------------------------------------------------------------
    // A. Multi-slat chrome front grille with beveled surround bezel
    m.addBox(-0.285, 0.355, 1.132, 0.285, 0.555, 1.168, 16, PAL.grilleDark);
    // Chrome surround frame (4 smooth tubes)
    m.addCylinderAxis([-0.288, 0.555, 1.168], [0.288, 0.555, 1.168], 0.012, 0.012, 10, 16, PAL.chrome, true, true, true);
    m.addCylinderAxis([-0.288, 0.355, 1.168], [0.288, 0.355, 1.168], 0.012, 0.012, 10, 16, PAL.chrome, true, true, true);
    m.addCylinderAxis([-0.288, 0.355, 1.168], [-0.288, 0.555, 1.168], 0.012, 0.012, 10, 16, PAL.chrome, true, true, true);
    m.addCylinderAxis([0.288, 0.355, 1.168], [0.288, 0.555, 1.168], 0.012, 0.012, 10, 16, PAL.chrome, true, true, true);
    // Center vertical divider + 7 horizontal chrome slats
    m.addCylinderAxis([0, 0.36, 1.174], [0, 0.55, 1.174], 0.010, 0.010, 8, 16, PAL.chrome, true, false, false);
    for (let g = 0; g < 7; g++) {
      const gy = 0.38 + (g / 6) * 0.15;
      m.addCylinderAxis([-0.278, gy, 1.170], [0.278, gy, 1.170], 0.0065, 0.0065, 8, 16, PAL.chrome, true, false, false);
    }

    // B. Sculpted chrome hood ornament / emblem
    m.addCylinderAxis([0, 0.61, 1.07], [0, 0.655, 1.08], 0.014, 0.008, 10, 16, PAL.chrome, true, true, true);
    m.addTorus([0, 0.678, 1.085], [0, 0, 1], 0.022, 0.006, 14, 8, 16, PAL.chrome);
    m.addBox(-0.045, 0.612, 1.055, 0.045, 0.625, 1.095, 16, PAL.chrome);

    // B2. Cowl vent intake grille slats (12 crisp vents at base of windshield)
    for (let v = 0; v < 12; v++) {
      const vx = -0.34 + (v / 11) * 0.68;
      m.addBox(vx - 0.014, 0.715, 0.515, vx + 0.014, 0.728, 0.575, 16, PAL.grilleDark);
    }
    // B3. Sculpted interior door panels & armrests
    for (const sx of [-1, 1]) {
      const xIn = sx * 0.445;
      m.addBox(sx > 0 ? xIn - 0.025 : xIn, 0.30, -0.48, sx > 0 ? xIn : xIn + 0.025, 0.68, 0.40, 16, PAL.dashDark);
      m.addCylinderAxis([sx * 0.415, 0.50, -0.34], [sx * 0.415, 0.50, 0.24], 0.022, 0.022, 10, 16, PAL.seatDark, true, true, true);
    }

    // C. Articulated twin windshield wipers resting at bottom of windshield
    for (const wx of [-0.04, 0.28]) {
      const base = [wx, 0.728, 0.505];
      const elbow = [wx - 0.14, 0.768, 0.478];
      const tip = [wx - 0.30, 0.752, 0.488];
      m.addCylinderAxis(base, [base[0], base[1] + 0.016, base[2]], 0.010, 0.009, 8, 16, PAL.black, true, true, true);
      m.addCylinderAxis([base[0], base[1] + 0.012, base[2]], elbow, 0.006, 0.005, 8, 16, PAL.black, true, false, false);
      m.addCylinderAxis(elbow, tip, 0.006, 0.005, 8, 16, PAL.rubber, true, true, true);
    }

    // D. Multi-element projector headlights + fog lights + amber corner blinkers
    for (const sx of [-1, 1]) {
      const hx = sx * 0.385;
      // Outer chrome housing bezel
      m.addBox(hx - 0.088, 0.385, 1.115, hx + 0.088, 0.530, 1.160, 16, PAL.chrome);
      m.addBox(hx - 0.078, 0.395, 1.125, hx + 0.078, 0.520, 1.165, 16, PAL.grilleDark);
      // Twin circular projector lenses (glowing MAT 17 + chrome rings)
      for (const ox of [-0.036, 0.036]) {
        m.addCylinderAxis([hx + ox, 0.458, 1.148], [hx + ox, 0.458, 1.174], 0.032, 0.028, 14, 17, PAL.headlight, true, false, true);
        m.addTorus([hx + ox, 0.458, 1.168], [0, 0, 1], 0.033, 0.005, 14, 6, 16, PAL.chrome);
      }
      // Sculpted amber wrap-around corner blinker
      const cxA = sx * 0.470, cxB = sx * 0.532;
      m.addFrustum(Math.min(cxA, cxB), Math.max(cxA, cxB), 1.045, 1.148, 0.395, Math.min(cxA, cxB), Math.max(cxA, cxB), 1.055, 1.140, 0.520, 16, PAL.amber, false, false);
      // Lower bumper fog light (circular MAT 17 + chrome ring)
      m.addCylinderAxis([sx * 0.39, 0.255, 1.175], [sx * 0.39, 0.255, 1.215], 0.028, 0.024, 12, 17, PAL.headlight, true, false, true);
      m.addTorus([sx * 0.39, 0.255, 1.210], [0, 0, 1], 0.028, 0.005, 12, 6, 16, PAL.chrome);
    }

    // E. Detailed multi-lens taillights + chrome trunk trim + framed NY license plates
    for (const sx of [-1, 1]) {
      const txA = sx * 0.27, txB = sx * 0.515;
      const x0 = Math.min(txA, txB), x1 = Math.max(txA, txB);
      m.addBox(x0 - 0.008, 0.405, -1.164, x1 + 0.008, 0.562, -1.100, 16, PAL.chrome);
      // Upper red brake lens (MAT 17)
      m.addBox(x0, 0.478, -1.172, x1, 0.552, -1.115, 17, PAL.taillight);
      // Lower-outer amber turn lens + lower-inner white reverse lens
      const xMid = (x0 + x1) * 0.5;
      if (sx > 0) {
        m.addBox(x0, 0.415, -1.170, xMid - 0.005, 0.470, -1.125, 17, PAL.headlight); // reverse
        m.addBox(xMid + 0.005, 0.415, -1.170, x1, 0.470, -1.115, 16, PAL.amber);     // turn
      } else {
        m.addBox(xMid + 0.005, 0.415, -1.170, x1, 0.470, -1.125, 17, PAL.headlight); // reverse
        m.addBox(x0, 0.415, -1.170, xMid - 0.005, 0.470, -1.115, 16, PAL.amber);     // turn
      }
    }
    // Rear chrome trunk bar & keyhole
    m.addCylinderAxis([-0.24, 0.555, -1.160], [0.24, 0.555, -1.160], 0.009, 0.009, 10, 16, PAL.chrome, true, true, true);
    m.addCylinderAxis([0, 0.525, -1.158], [0, 0.525, -1.168], 0.012, 0.011, 10, 16, PAL.chrome, true, false, true);
    // Framed NY license plates (front & rear)
    m.addBox(-0.128, 0.205, 1.216, 0.128, 0.312, 1.230, 16, PAL.chrome);
    m.addBox(-0.118, 0.214, 1.224, 0.118, 0.303, 1.235, 16, PAL.plate);
    m.addBox(-0.128, 0.395, -1.168, 0.128, 0.502, -1.154, 16, PAL.chrome);
    m.addBox(-0.118, 0.404, -1.173, 0.118, 0.493, -1.162, 16, PAL.plate);

    // F. Side mirrors on stalks, raised pull-style door handles, chrome side molding & high-res checker stripe
    const nCheck = 16;
    const zC0 = -0.58, zC1 = 0.54, dzC = (zC1 - zC0) / nCheck;
    for (const sx of [-1, 1]) {
      // Sculpted aerodynamic side mirror on angled stalk
      m.addCylinderAxis([sx * 0.485, 0.725, 0.37], [sx * 0.555, 0.755, 0.35], 0.014, 0.012, 10, 16, PAL.black, true, true, true);
      m.addCylinderAxis([sx * 0.545, 0.775, 0.35], [sx * 0.635, 0.778, 0.34], 0.046, 0.038, 14, 16, PAL.yellow, true, true, true);
      // Mirror glass face facing rear (-Z)
      const mx0 = sx > 0 ? 0.550 : -0.625, mx1 = sx > 0 ? 0.625 : -0.550;
      m.addBox(mx0, 0.745, 0.302, mx1, 0.808, 0.315, 16, PAL.mirrorFace);

      // Chrome side beltline trim molding (along full side between wheel arches)
      m.addCylinderAxis([sx * 0.538, 0.605, -0.56], [sx * 0.538, 0.605, 0.52], 0.008, 0.008, 8, 16, PAL.chrome, true, true, true);
      m.addCylinderAxis([sx * 0.532, 0.285, -0.44], [sx * 0.532, 0.285, 0.44], 0.009, 0.009, 8, 16, PAL.chrome, true, true, true);

      // 2-row classic NYC black-and-white checker stripe (16 x 2 = 32 crisp beveled tiles per side!)
      const xChk = sx * 0.539;
      for (let i = 0; i < nCheck; i++) {
        const za = zC0 + i * dzC, zb = za + dzC;
        for (let row = 0; row < 2; row++) {
          const ya = 0.515 + row * 0.034, yb = ya + 0.034;
          const col = ((i + row) % 2 === 0) ? PAL.black : PAL.white;
          if (sx > 0) {
            m.addQuad([xChk, ya, zb], [xChk, ya, za], [xChk, yb, za], [xChk, yb, zb], 16, col, [1, 0, 0]);
          } else {
            m.addQuad([xChk, ya, za], [xChk, ya, zb], [xChk, yb, zb], [xChk, yb, za], 16, col, [-1, 0, 0]);
          }
        }
      }

      // 2 raised pull-style chrome door handles per side (handle bar + 2 end-mounts)
      for (const zH of [0.04, -0.36]) {
        const xBase = sx * 0.522, xPull = sx * 0.556;
        m.addCylinderAxis([xBase, 0.638, zH - 0.042], [xPull, 0.638, zH - 0.042], 0.009, 0.008, 8, 16, PAL.chrome, true, false, false);
        m.addCylinderAxis([xBase, 0.638, zH + 0.042], [xPull, 0.638, zH + 0.042], 0.009, 0.008, 8, 16, PAL.chrome, true, false, false);
        m.addCylinderAxis([xPull, 0.638, zH - 0.045], [xPull, 0.638, zH + 0.045], 0.010, 0.010, 10, 16, PAL.chrome, true, true, true);
      }

      // Vertical door panel seams
      for (const zSeam of [-0.46, -0.04, 0.42]) {
        const xS = sx * 0.539;
        if (sx > 0) {
          m.addQuad([xS, 0.29, zSeam + 0.005], [xS, 0.29, zSeam - 0.005], [xS, 0.70, zSeam - 0.005], [xS, 0.70, zSeam + 0.005], 16, PAL.black, [1, 0, 0]);
        } else {
          m.addQuad([xS, 0.29, zSeam - 0.005], [xS, 0.29, zSeam + 0.005], [xS, 0.70, zSeam + 0.005], [xS, 0.70, zSeam - 0.005], 16, PAL.black, [-1, 0, 0]);
        }
      }
    }

    // G. Sculpted glowing NYC TAXI roof light housing with side bevels & 3D "TAXI" lettering
    // Base rubber gasket + beveled pod housing
    m.addFrustum(-0.23, 0.23, -0.115, 0.095, 1.155, -0.215, 0.215, -0.105, 0.085, 1.178, 16, PAL.black, true, false);
    m.addFrustum(-0.21, 0.21, -0.10, 0.08, 1.175, -0.185, 0.185, -0.075, 0.055, 1.275, 16, PAL.black, true, false);
    // Chrome end-cap accents on left/right sides of roof light
    for (const sx of [-1, 1]) {
      m.addCylinderAxis([sx * 0.195, 1.225, -0.085], [sx * 0.195, 1.225, 0.065], 0.016, 0.016, 10, 16, PAL.chrome, true, true, true);
    }
    // Glowing front & rear translucent panels (MAT 17)
    m.addQuad([-0.180, 1.182, 0.082], [0.180, 1.182, 0.082], [0.165, 1.264, 0.058], [-0.165, 1.264, 0.058], 17, PAL.taxiGlow, [0, 0.22, 0.97]);
    m.addQuad([0.180, 1.182, -0.102], [-0.180, 1.182, -0.102], [-0.165, 1.264, -0.078], [0.165, 1.264, -0.078], 17, PAL.taxiGlow, [0, 0.22, -0.97]);
    // 3D "TAXI" letters on front & rear faces!
    addTaxiLetters3D(m, 0.074, 1, 1.223);
    addTaxiLetters3D(m, -0.094, -1, 1.223);

    // H. Roof radio antenna (chrome base + tapered whip tilted slightly back)
    m.addCylinderAxis([0.24, 1.135, -0.26], [0.24, 1.160, -0.26], 0.014, 0.008, 10, 16, PAL.chrome, true, true, true);
    m.addCylinderAxis([0.24, 1.158, -0.26], [0.24, 1.460, -0.35], 0.0045, 0.0020, 8, 16, PAL.chrome, true, false, true);

    // -----------------------------------------------------------------------
    // 6. FOUR 24-SIDED HIGH-POLY 5-SPOKE ALLOY WHEELS + BRAKES (~6,000 tris)
    // -----------------------------------------------------------------------
    for (const sx of [-1, 1]) {
      for (const wz of [wzF, wzR]) {
        addWheelUltra(m, sx * 0.468, rWheel, wz, rWheel, 0.076, sx);
      }
    }

    return m.toResult();
  }

  globalScope.buildCabCurrent = buildCabCurrent;
  globalScope.buildCabSafeMax = buildCabSafeMax;
  globalScope.buildCabUltra = buildCabUltra;
  globalScope.CabModels = { buildCabCurrent, buildCabSafeMax, buildCabUltra };
})(typeof window !== "undefined" ? window : globalThis);
