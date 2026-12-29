// Safe Max NYC street fleet: Pickup, Bus, Sedan, Delivery Van
(function (globalScope) {
  "use strict";
  const { v3Sub, v3Add, v3Cross, v3Norm, CabMeshBuilder, PAL } = globalScope.YDTB_VEHICLES_COMMON;
  const { wheelCenterY, addWheelSM, addArchSM, sideStrip, addFourWheels, loftZ, addSportSpokes, addBoxNoBot, paintOf, tint, recenterZ, addWheelsAt, addSpokesAt, addDiscZ, addCylZ, FLEET, SPORT, B1 } = globalScope.YDTB_VEHICLES_COMMON.lightHelpers;

  function buildPickupSafeMax(paint) {
    const m = new CabMeshBuilder();
    const P = paint ? [paint[0], paint[1], paint[2], 2] : FLEET.forest, T = paint ? [Math.min(1, paint[0]*1.15+0.03), Math.min(1, paint[1]*1.15+0.03), Math.min(1, paint[2]*1.15+0.03), 2] : FLEET.forestTrim;
    const segs = 12;
    const rWheel = 0.245;
    const wzF = 0.82, wzR = -0.78;
    const cy = wheelCenterY(rWheel, segs);

    // Undercarriage + frame rails
    m.addBox(-0.40, 0.12, -1.22, 0.40, 0.30, 1.18, 16, PAL.rubber);
    m.addBox(-0.46, 0.26, -1.26, 0.46, 0.36, 1.22, 16, PAL.black);

    // Lower painted body: front clip through cab
    m.addFrustum(-0.52, 0.52, -0.26, 1.16, 0.32, -0.55, 0.55, -0.26, 1.16, 0.58, 16, P, false, true);
    // Cab lower sides continue a touch rearward under the cab
    m.addBox(-0.545, 0.34, -0.28, 0.545, 0.62, 0.42, 16, P);

    // Sculpted hood, cowl high, nose lower
    const hood = {
      b: [[-0.55, 0.58, 0.40], [0.55, 0.58, 0.40], [0.55, 0.58, 1.16], [-0.55, 0.58, 1.16]],
      t: [[-0.51, 0.78, 0.40], [0.51, 0.78, 0.40], [0.48, 0.66, 1.16], [-0.48, 0.66, 1.16]],
    };
    m.addQuad(hood.t[3], hood.t[2], hood.t[1], hood.t[0], 16, P); // hood top
    m.addQuad(hood.b[3], hood.b[2], hood.t[2], hood.t[3], 16, P); // nose
    m.addQuad(hood.b[2], hood.b[1], hood.t[1], hood.t[2], 16, P);
    m.addQuad(hood.b[0], hood.b[3], hood.t[3], hood.t[0], 16, P);
    // Hood center crease
    m.addQuad([-0.018, 0.785, 0.42], [0.018, 0.785, 0.42], [0.016, 0.668, 1.12], [-0.016, 0.668, 1.12], 16, T, [0, 1, 0]);

    // Cab greenhouse: slightly raked windshield, upright rear glass
    m.addFrustum(-0.48, 0.48, -0.22, 0.40, 0.62, -0.42, 0.42, -0.16, 0.22, 1.16, 16, PAL.glass, true, true);
    // Roof cap
    m.addFrustum(-0.43, 0.43, -0.18, 0.24, 1.15, -0.38, 0.38, -0.14, 0.18, 1.22, 16, P, false, false);
    // Painted pillars
    for (const sx of [-1, 1]) {
      m.addStrut([sx * 0.485, 0.63, 0.395], [sx * 0.425, 1.15, 0.215], 0.050, 0.046, 16, P); // A
      m.addStrut([sx * 0.485, 0.63, -0.21], [sx * 0.425, 1.15, -0.155], 0.055, 0.046, 16, P); // C/rear
      // Cab side window divider isn't needed (single cab)
    }
    // Rear cab panel painted below rear glass already glass; add painted roof rear lip
    m.addBox(-0.42, 1.10, -0.24, 0.42, 1.20, -0.16, 16, P);

    // Cab roof marker lights (3 amber)
    for (const mx of [-0.22, 0.0, 0.22]) {
      m.addBox(mx - 0.045, 1.215, 0.10, mx + 0.045, 1.275, 0.20, 16, PAL.amber);
      m.addBox(mx - 0.032, 1.225, 0.195, mx + 0.032, 1.265, 0.212, 17, FLEET.destGlow);
    }

    // ---- Open cargo bed ----
    const bedZ0 = -1.28, bedZ1 = -0.30;
    const wallTop = 0.86, floorY = 0.46;
    // Outer side walls
    m.addBox(0.48, 0.34, bedZ0, 0.575, wallTop, bedZ1, 16, P);
    m.addBox(-0.575, 0.34, bedZ0, -0.48, wallTop, bedZ1, 16, P);
    // Inner side liners (visible inside the bed)
    m.addBox(0.445, floorY, bedZ0 + 0.06, 0.485, wallTop - 0.03, bedZ1 - 0.02, 16, FLEET.bedInner);
    m.addBox(-0.485, floorY, bedZ0 + 0.06, -0.445, wallTop - 0.03, bedZ1 - 0.02, 16, FLEET.bedInner);
    // Bed floor
    m.addBox(-0.45, floorY - 0.03, bedZ0 + 0.05, 0.45, floorY, bedZ1 - 0.02, 16, FLEET.bedFloor);
    // Front bulkhead behind cab
    m.addBox(-0.50, 0.36, bedZ1 - 0.02, 0.50, wallTop, bedZ1 + 0.06, 16, P);
    m.addBox(-0.445, floorY, bedZ1 - 0.04, 0.445, wallTop - 0.03, bedZ1 - 0.005, 16, FLEET.bedInner);
    // Rear window of cab facing bed (small)
    m.addBox(-0.30, 0.78, -0.235, 0.30, 1.06, -0.215, 16, PAL.glassDark);

    // Tailgate (closed) with inner face
    m.addBox(-0.56, 0.36, bedZ0 - 0.02, 0.56, wallTop - 0.02, bedZ0 + 0.055, 16, P);
    m.addBox(-0.46, floorY, bedZ0 + 0.055, 0.46, wallTop - 0.06, bedZ0 + 0.075, 16, FLEET.bedInner);
    // Tailgate handle + latch
    m.addBox(-0.08, 0.70, bedZ0 - 0.045, 0.08, 0.745, bedZ0 - 0.018, 16, PAL.chrome);
    // Tailgate top rail
    m.addBox(-0.57, wallTop - 0.03, bedZ0 - 0.03, 0.57, wallTop + 0.015, bedZ0 + 0.07, 16, T);
    // Side bed top rails
    m.addBox(0.475, wallTop - 0.015, bedZ0, 0.585, wallTop + 0.02, bedZ1, 16, T);
    m.addBox(-0.585, wallTop - 0.015, bedZ0, -0.475, wallTop + 0.02, bedZ1, 16, T);

    // Wheel well humps inside bed
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.30 : -0.445, x1 = sx > 0 ? 0.445 : -0.30;
      m.addBox(x0, floorY, wzR - 0.22, x1, floorY + 0.16, wzR + 0.22, 16, FLEET.bedInner);
    }

    // Wheel arches
    for (const sx of [-1, 1]) {
      for (const wz of [wzF, wzR]) {
        m.addBox(sx > 0 ? 0.28 : -0.40, 0.16, wz - 0.28, sx > 0 ? 0.40 : -0.28, 0.50, wz + 0.28, 16, PAL.wheelWell);
        addArchSM(m, sx, wz, cy, rWheel + 0.02, sx * 0.545, sx * 0.595, T, 6);
      }
    }

    // Chrome front bumper + lower valance
    m.addBox(-0.57, 0.20, 1.16, 0.57, 0.36, 1.30, 16, PAL.chrome);
    m.addBox(-0.50, 0.16, 1.18, 0.50, 0.22, 1.28, 16, PAL.rubber);
    // Rear bumper
    m.addBox(-0.56, 0.18, -1.40, 0.56, 0.32, -1.28, 16, PAL.chrome);
    // Chrome grille, recessed, with vertical bars
    m.addBox(-0.28, 0.40, 1.155, 0.28, 0.62, 1.195, 16, PAL.grilleDark);
    for (const gx of [-0.20, -0.10, 0.0, 0.10, 0.20]) {
      m.addBox(gx - 0.012, 0.415, 1.190, gx + 0.012, 0.605, 1.212, 16, PAL.chrome);
    }
    m.addBox(-0.30, 0.615, 1.15, 0.30, 0.645, 1.205, 16, PAL.chrome);
    // Plate
    m.addBox(-0.11, 0.225, 1.295, 0.11, 0.315, 1.312, 16, PAL.plate);
    m.addBox(-0.11, 0.40, -1.305, 0.11, 0.50, -1.285, 16, PAL.plate);

    // Headlights, amber corners, taillights
    for (const sx of [-1, 1]) {
      const hx0 = Math.min(sx * 0.32, sx * 0.50), hx1 = Math.max(sx * 0.32, sx * 0.50);
      m.addBox(hx0, 0.42, 1.15, hx1, 0.60, 1.205, 17, PAL.headlight);
      m.addBox(hx0, 0.40, 1.145, hx1, 0.415, 1.21, 16, PAL.chrome);
      const tx0 = Math.min(sx * 0.46, sx * 0.565), tx1 = Math.max(sx * 0.46, sx * 0.565);
      m.addBox(tx0, 0.50, bedZ0 - 0.03, tx1, 0.78, bedZ0 + 0.01, 17, PAL.taillight);
    }

    // Side mirrors + door handles + door seam
    for (const sx of [-1, 1]) {
      m.addBox(sx > 0 ? 0.50 : -0.62, 0.78, 0.22, sx > 0 ? 0.62 : -0.50, 0.90, 0.32, 16, PAL.black);
      m.addBox(sx > 0 ? 0.48 : -0.56, 0.80, 0.26, sx > 0 ? 0.56 : -0.48, 0.84, 0.30, 16, PAL.black);
      const xH0 = sx > 0 ? 0.545 : -0.585, xH1 = sx > 0 ? 0.585 : -0.545;
      m.addBox(xH0, 0.66, -0.02, xH1, 0.695, 0.08, 16, PAL.chrome);
      sideStrip(m, sx, sx * 0.552, 0.36, 0.74, -0.20, -0.185, PAL.black);
      sideStrip(m, sx, sx * 0.552, 0.36, 0.74, 0.3875, 0.4025, PAL.black);
    }

    addFourWheels(m, 0.50, rWheel, 0.085, [wzF, wzR], segs);
    return m.toResult();
  }

  // =========================================================================
  // 2. NYC CITY BUS — white body, MTA blue stripe
  // =========================================================================
  function buildBusSafeMax() {
    const m = new CabMeshBuilder();
    const W = FLEET.busWhite, B = FLEET.mtaBlue;
    const segs = 10;
    const rWheel = 0.30;
    const wzF = 1.35, wzR = -1.25;
    const cy = wheelCenterY(rWheel, segs);
    const zF = 2.15, zR = -2.15;
    const hw = 0.64;

    // Skirt / undercarriage
    m.addBox(-0.56, 0.16, zR + 0.06, 0.56, 0.40, zF - 0.06, 16, PAL.rubber);
    // Main white body (lower half upright, upper front slopes back cleanly for windshield)
    m.addFrustum(-hw, hw, zR, zF, 0.38, -hw, hw, zR, zF, 0.96, 16, W, false, true);
    m.addFrustum(-hw, hw, zR, zF, 0.96, -hw, hw, zR, zF - 0.14, 1.62, 16, W, true, true);
    // Roof crown
    m.addFrustum(-hw + 0.01, hw - 0.01, zR + 0.02, zF - 0.14, 1.61, -hw + 0.08, hw - 0.08, zR + 0.10, zF - 0.22, 1.74, 16, W, false, false);

    // Blue belt stripe along both sides + front + rear
    for (const sx of [-1, 1]) {
      sideStrip(m, sx, sx * (hw + 0.006), 0.70, 0.92, zR + 0.04, zF - 0.04, B);
      sideStrip(m, sx, sx * (hw + 0.006), 0.62, 0.68, zR + 0.04, zF - 0.04, FLEET.mtaBlueDk);
    }
    m.addBox(-hw + 0.02, 0.70, zF - 0.01, hw - 0.02, 0.92, zF + 0.012, 16, B);
    m.addBox(-hw + 0.02, 0.70, zR - 0.012, hw - 0.02, 0.92, zR + 0.01, 16, B);

    // Side windows: dark band with white pillar mullions
    const winY0 = 1.04, winY1 = 1.50;
    const winZ0 = -1.85, winZ1 = 1.55;
    for (const sx of [-1, 1]) {
      sideStrip(m, sx, sx * (hw + 0.008), winY0, winY1, winZ0, winZ1, PAL.glassDark);
    }
    const pillars = [-1.85, -1.42, -0.99, -0.56, -0.13, 0.30, 0.73, 1.16, 1.55];
    for (const sx of [-1, 1]) {
      for (const pz of pillars) {
        const x0 = sx > 0 ? hw - 0.01 : -hw - 0.028;
        const x1 = sx > 0 ? hw + 0.028 : -hw + 0.01;
        m.addBox(x0, winY0 - 0.01, pz - 0.028, x1, winY1 + 0.01, pz + 0.028, 16, W);
      }
      // Window sill + header rails
      const x0 = sx > 0 ? hw - 0.005 : -hw - 0.022;
      const x1 = sx > 0 ? hw + 0.022 : -hw + 0.005;
      m.addBox(x0, winY0 - 0.025, winZ0, x1, winY0 + 0.01, winZ1, 16, W);
      m.addBox(x0, winY1 - 0.01, winZ0, x1, winY1 + 0.03, winZ1, 16, W);
    }

    // Passenger door on right side (+X), front
    m.addBox(hw - 0.01, 0.40, 1.58, hw + 0.02, 1.50, 1.98, 16, PAL.glassDark);
    m.addBox(hw + 0.005, 0.40, 1.76, hw + 0.028, 1.50, 1.80, 16, PAL.chrome);
    m.addBox(hw - 0.005, 1.48, 1.56, hw + 0.03, 1.54, 2.00, 16, W);

    // Sloped front windshield (sits cleanly in front of sloped upper front face)
    m.addQuad([-0.56, 0.98, zF + 0.016], [0.56, 0.98, zF + 0.016], [0.54, 1.48, zF - 0.095], [-0.54, 1.48, zF - 0.095], 16, PAL.glassDark, [0, 0.22, 0.975]);
    // Windshield frame & center divider
    m.addStrut([-0.58, 0.96, zF + 0.016], [-0.56, 1.50, zF - 0.10], 0.045, 0.04, 16, PAL.black);
    m.addStrut([0.58, 0.96, zF + 0.016], [0.56, 1.50, zF - 0.10], 0.045, 0.04, 16, PAL.black);
    m.addStrut([0.0, 0.98, zF + 0.020], [0.0, 1.48, zF - 0.09], 0.032, 0.026, 16, PAL.black);

    // Destination header sign above windshield (black housing + glowing amber LED strip)
    m.addBox(-0.52, 1.50, zF - 0.20, 0.52, 1.68, zF - 0.06, 16, PAL.black);
    m.addBox(-0.46, 1.53, zF - 0.062, 0.46, 1.65, zF - 0.045, 16, PAL.amber);
    m.addQuad([-0.44, 1.545, zF - 0.040], [0.44, 1.545, zF - 0.040], [0.44, 1.635, zF - 0.040], [-0.44, 1.635, zF - 0.040], 17, FLEET.destGlow, [0, 0, 1]);
    // Centered "M14" glyphs proud of amber bar
    const gz = zF - 0.036;
    m.addBox(-0.19, 1.555, gz, -0.172, 1.625, gz + 0.010, 16, PAL.black);
    m.addBox(-0.11, 1.555, gz, -0.092, 1.625, gz + 0.010, 16, PAL.black);
    m.addStrut([-0.175, 1.62, gz + 0.005], [-0.141, 1.568, gz + 0.005], 0.016, 0.010, 16, PAL.black);
    m.addStrut([-0.107, 1.62, gz + 0.005], [-0.141, 1.568, gz + 0.005], 0.016, 0.010, 16, PAL.black);
    m.addBox(-0.02, 1.555, gz, 0.00, 1.625, gz + 0.010, 16, PAL.black);
    m.addBox(0.08, 1.585, gz, 0.096, 1.625, gz + 0.010, 16, PAL.black);
    m.addBox(0.13, 1.555, gz, 0.148, 1.625, gz + 0.010, 16, PAL.black);
    m.addBox(0.08, 1.580, gz, 0.152, 1.596, gz + 0.010, 16, PAL.black);

    // Rear window
    m.addBox(-0.46, 1.10, zR - 0.014, 0.46, 1.48, zR + 0.004, 16, PAL.glassDark);
    // Rear engine door seams
    m.addBox(-0.40, 0.46, zR - 0.012, 0.40, 0.475, zR + 0.002, 16, PAL.black);
    m.addBox(-0.012, 0.42, zR - 0.012, 0.012, 1.02, zR + 0.002, 16, PAL.black);

    // Roof AC pods
    m.addBox(-0.28, 1.73, 0.15, 0.28, 1.86, 0.85, 16, [0.78, 0.80, 0.82, 2]);
    m.addBox(-0.26, 1.73, -1.15, 0.26, 1.84, -0.55, 16, [0.78, 0.80, 0.82, 2]);
    m.addBox(-0.22, 1.84, 0.22, 0.22, 1.875, 0.78, 16, PAL.alloy);

    // Bumpers
    m.addBox(-0.66, 0.22, zF - 0.02, 0.66, 0.42, zF + 0.10, 16, PAL.bumper);
    m.addBox(-0.66, 0.22, zR - 0.10, 0.66, 0.42, zR + 0.02, 16, PAL.bumper);
    m.addBox(-0.62, 0.28, zF + 0.08, 0.62, 0.36, zF + 0.115, 16, PAL.rubber);

    // Headlights + taillights
    for (const sx of [-1, 1]) {
      const hx0 = Math.min(sx * 0.36, sx * 0.56), hx1 = Math.max(sx * 0.36, sx * 0.56);
      m.addBox(hx0, 0.46, zF - 0.01, hx1, 0.62, zF + 0.03, 17, PAL.headlight);
      const tx0 = Math.min(sx * 0.40, sx * 0.58), tx1 = Math.max(sx * 0.40, sx * 0.58);
      m.addBox(tx0, 0.48, zR - 0.03, tx1, 0.66, zR + 0.005, 17, PAL.taillight);
    }
    // Front plate
    m.addBox(-0.12, 0.26, zF + 0.10, 0.12, 0.36, zF + 0.118, 16, PAL.plate);

    // Mirrors
    for (const sx of [-1, 1]) {
      m.addBox(sx > 0 ? hw : -hw - 0.16, 1.18, zF - 0.28, sx > 0 ? hw + 0.16 : -hw, 1.36, zF - 0.18, 16, PAL.black);
      m.addStrut([sx * hw, 1.22, zF - 0.16], [sx * (hw + 0.12), 1.26, zF - 0.22], 0.025, 0.025, 16, PAL.black);
    }

    // Wheel wells + arches
    for (const sx of [-1, 1]) {
      for (const wz of [wzF, wzR]) {
        m.addBox(sx > 0 ? 0.34 : -0.46, 0.16, wz - 0.34, sx > 0 ? 0.46 : -0.34, 0.62, wz + 0.34, 16, PAL.wheelWell);
        addArchSM(m, sx, wz, cy, rWheel + 0.015, sx * (hw - 0.01), sx * (hw + 0.035), W, 6);
      }
    }

    addFourWheels(m, 0.55, rWheel, 0.09, [wzF, wzR], segs);
    return m.toResult();
  }

  // =========================================================================
  // 3. COMMUTER SEDAN — burgundy, sleek 4-door
  // =========================================================================
  function buildSedanSafeMax(paint) {
    const m = new CabMeshBuilder();
    const P = paint ? [paint[0], paint[1], paint[2], 2] : FLEET.burgundy, T = paint ? [Math.min(1, paint[0]*1.18+0.03), Math.min(1, paint[1]*1.18+0.03), Math.min(1, paint[2]*1.18+0.03), 2] : FLEET.burgTrim;
    const segs = 10;
    const rWheel = 0.205;
    const wzF = 0.70, wzR = -0.70;
    const cy = wheelCenterY(rWheel, segs);
    const hw = 0.53, hl = 1.16;

    m.addFrustum(-0.45, 0.45, -1.06, 1.06, 0.15, -0.51, 0.51, -1.12, 1.12, 0.28, 16, PAL.rubber, false, true);
    m.addFrustum(-0.51, 0.51, -1.12, 1.12, 0.28, -0.525, 0.525, -1.11, 1.11, 0.54, 16, P, true, true);
    // Shoulder
    m.addFrustum(-0.525, 0.525, -1.11, 1.11, 0.54, -0.48, 0.48, -0.70, 0.50, 0.68, 16, P, true, false);

    // Hood
    const hoodT = [[-0.47, 0.68, 0.48], [0.47, 0.68, 0.48], [0.43, 0.58, 1.12], [-0.43, 0.58, 1.12]];
    const hoodB = [[-0.48, 0.54, 0.48], [0.48, 0.54, 0.48], [0.46, 0.54, 1.12], [-0.46, 0.54, 1.12]];
    m.addQuad(hoodT[3], hoodT[2], hoodT[1], hoodT[0], 16, P);
    m.addQuad(hoodB[3], hoodB[2], hoodT[2], hoodT[3], 16, P);
    m.addQuad(hoodB[2], hoodB[1], hoodT[1], hoodT[2], 16, P);
    m.addQuad(hoodB[0], hoodB[3], hoodT[3], hoodT[0], 16, P);

    // Trunk deck + lip
    const trT = [[-0.47, 0.68, -0.66], [0.47, 0.68, -0.66], [0.44, 0.62, -1.12], [-0.44, 0.62, -1.12]];
    const trB = [[-0.48, 0.54, -0.66], [0.48, 0.54, -0.66], [0.46, 0.54, -1.12], [-0.46, 0.54, -1.12]];
    m.addQuad(trT[0], trT[1], trT[2], trT[3], 16, P);
    m.addQuad(trB[2], trB[3], trT[3], trT[2], 16, P);
    m.addQuad(trB[1], trB[2], trT[2], trT[1], 16, P);
    m.addQuad(trB[3], trB[0], trT[0], trT[3], 16, P);
    // Trunk lip spoiler
    m.addBox(-0.40, 0.62, -1.14, 0.40, 0.665, -1.06, 16, T);
    m.addBox(-0.38, 0.655, -1.15, 0.38, 0.685, -1.08, 16, P);

    // Greenhouse, sleeker / lower than cab, sloped A & C
    m.addFrustum(-0.45, 0.45, -0.64, 0.46, 0.675, -0.36, 0.36, -0.30, 0.16, 1.04, 16, PAL.glass, true, true);
    m.addFrustum(-0.37, 0.37, -0.32, 0.18, 1.03, -0.30, 0.30, -0.26, 0.12, 1.075, 16, P, false, false);

    for (const sx of [-1, 1]) {
      m.addStrut([sx * 0.455, 0.68, 0.455], [sx * 0.365, 1.035, 0.155], 0.042, 0.040, 16, P); // A sloped
      m.addStrut([sx * 0.448, 0.68, -0.06], [sx * 0.368, 1.035, -0.06], 0.040, 0.032, 16, P); // B
      m.addStrut([sx * 0.455, 0.68, -0.62], [sx * 0.365, 1.035, -0.30], 0.070, 0.046, 16, P); // C sloped
    }

    // Bumpers
    m.addFrustum(-0.535, 0.535, 1.08, 1.20, 0.17, -0.525, 0.525, 1.08, 1.185, 0.32, 16, PAL.bumper, false, false);
    m.addBox(-0.54, 0.21, 1.13, 0.54, 0.275, 1.208, 16, PAL.rubber);
    m.addFrustum(-0.535, 0.535, -1.20, -1.08, 0.17, -0.525, 0.525, -1.185, -1.08, 0.32, 16, PAL.bumper, false, false);
    m.addBox(-0.54, 0.21, -1.208, 0.54, 0.275, -1.13, 16, PAL.rubber);

    // Recessed grille + chrome slats
    m.addBox(-0.24, 0.36, 1.115, 0.24, 0.52, 1.15, 16, PAL.grilleDark);
    for (const gy of [0.40, 0.445, 0.49]) {
      m.addBox(-0.22, gy - 0.009, 1.145, 0.22, gy + 0.009, 1.162, 16, PAL.chrome);
    }
    m.addBox(-0.11, 0.20, 1.202, 0.11, 0.29, 1.216, 16, PAL.plate);
    m.addBox(-0.11, 0.38, -1.145, 0.11, 0.47, -1.128, 16, PAL.plate);

    for (const sx of [-1, 1]) {
      const hx0 = Math.min(sx * 0.28, sx * 0.44), hx1 = Math.max(sx * 0.28, sx * 0.44);
      m.addBox(hx0, 0.38, 1.10, hx1, 0.50, 1.155, 17, PAL.headlight);
      const tx0 = Math.min(sx * 0.30, sx * 0.50), tx1 = Math.max(sx * 0.30, sx * 0.50);
      m.addBox(tx0, 0.42, -1.155, tx1, 0.54, -1.07, 17, PAL.taillight);
    }

    // Door seams, handles, mirrors, chrome belt
    for (const sx of [-1, 1]) {
      sideStrip(m, sx, sx * 0.528, 0.545, 0.575, -0.62, 0.46, PAL.chrome);
      for (const zSeam of [-0.62, -0.06, 0.455]) {
        sideStrip(m, sx, sx * 0.530, 0.30, 0.66, zSeam - 0.007, zSeam + 0.007, PAL.black);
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

    addFourWheels(m, 0.468, rWheel, 0.072, [wzF, wzR], segs);
    return m.toResult();
  }

  // =========================================================================
  // 4. BOX DELIVERY VAN — white cargo box, blue stripe, roll-up rear door
  // =========================================================================
  function buildDeliveryVanSafeMax(paint) {
    const m = new CabMeshBuilder();
    const W = paint ? [paint[0], paint[1], paint[2], 2] : FLEET.vanWhite, S = FLEET.vanStripe;
    const segs = 10;
    const rWheel = 0.23;
    const wzF = 0.95, wzR = -0.85;
    const cy = wheelCenterY(rWheel, segs);

    // Chassis
    m.addBox(-0.46, 0.14, -1.42, 0.46, 0.32, 1.42, 16, PAL.rubber);

    // Front cab (distinct, lower than box) with proper sloped hood cap
    m.addFrustum(-0.54, 0.54, 0.62, 1.42, 0.30, -0.55, 0.55, 0.66, 1.40, 0.64, 16, W, false, false);
    m.addFrustum(-0.545, 0.545, 0.66, 1.08, 0.64, -0.53, 0.53, 0.66, 1.08, 0.73, 16, W, true, false);
    // Sloped hood from cowl (z=1.08, y=0.73) to nose (z=1.40, y=0.64)
    m.addQuad([-0.53, 0.73, 1.08], [0.53, 0.73, 1.08], [0.53, 0.64, 1.40], [-0.53, 0.64, 1.40], 16, W);
    m.addQuad([0.545, 0.64, 1.08], [0.545, 0.64, 1.40], [0.53, 0.64, 1.40], [0.53, 0.73, 1.08], 16, W);
    m.addQuad([-0.545, 0.64, 1.40], [-0.545, 0.64, 1.08], [-0.53, 0.73, 1.08], [-0.53, 0.64, 1.40], 16, W);
    // Cab greenhouse
    m.addFrustum(-0.50, 0.50, 0.66, 1.08, 0.72, -0.46, 0.46, 0.70, 0.86, 1.18, 16, PAL.glass, true, true);
    m.addBox(-0.48, 1.16, 0.68, 0.48, 1.24, 0.90, 16, W);
    for (const sx of [-1, 1]) {
      m.addStrut([sx * 0.505, 0.73, 1.06], [sx * 0.465, 1.17, 0.86], 0.045, 0.04, 16, W);
      m.addStrut([sx * 0.505, 0.73, 0.68], [sx * 0.465, 1.17, 0.70], 0.05, 0.04, 16, W);
    }
    // Windshield
    m.addQuad([-0.44, 0.78, 1.085], [0.44, 0.78, 1.085], [0.42, 1.14, 0.875], [-0.42, 1.14, 0.875], 16, PAL.glass, [0, 0.3, 0.95]);

    // Cargo box, taller, starts behind cab
    m.addBox(-0.62, 0.34, -1.48, 0.62, 1.58, 0.64, 16, W);
    // Box roof lip
    m.addBox(-0.64, 1.56, -1.50, 0.64, 1.64, 0.66, 16, [0.80, 0.82, 0.84, 2]);
    // Blue stripe around box
    for (const sx of [-1, 1]) {
      sideStrip(m, sx, sx * 0.626, 0.86, 1.02, -1.46, 0.62, S);
    }
    m.addBox(-0.60, 0.86, 0.635, 0.60, 1.02, 0.652, 16, S);

    // Roll-up rear door with horizontal ridges
    m.addBox(-0.52, 0.42, -1.505, 0.52, 1.50, -1.475, 16, FLEET.rollup);
    for (let i = 0; i < 8; i++) {
      const y = 0.50 + i * 0.12;
      m.addBox(-0.50, y, -1.522, 0.50, y + 0.028, -1.502, 16, FLEET.rollupDk);
    }
    // Door frame
    m.addBox(-0.56, 0.40, -1.51, -0.50, 1.54, -1.47, 16, PAL.alloy);
    m.addBox(0.50, 0.40, -1.51, 0.56, 1.54, -1.47, 16, PAL.alloy);
    m.addBox(-0.56, 1.48, -1.515, 0.56, 1.55, -1.47, 16, PAL.alloy);

    // Cab grille + bumper
    m.addBox(-0.22, 0.38, 1.395, 0.22, 0.56, 1.43, 16, PAL.grilleDark);
    for (const gy of [0.42, 0.47, 0.52]) {
      m.addBox(-0.20, gy - 0.008, 1.425, 0.20, gy + 0.008, 1.442, 16, PAL.chrome);
    }
    m.addBox(-0.58, 0.18, 1.38, 0.58, 0.34, 1.50, 16, PAL.bumper);
    m.addBox(-0.60, 0.20, -1.58, 0.60, 0.36, -1.46, 16, PAL.bumper);
    m.addBox(-0.11, 0.21, 1.495, 0.11, 0.30, 1.51, 16, PAL.plate);

    for (const sx of [-1, 1]) {
      const hx0 = Math.min(sx * 0.28, sx * 0.46), hx1 = Math.max(sx * 0.28, sx * 0.46);
      m.addBox(hx0, 0.40, 1.39, hx1, 0.54, 1.44, 17, PAL.headlight);
      const tx0 = Math.min(sx * 0.50, sx * 0.60), tx1 = Math.max(sx * 0.50, sx * 0.60);
      m.addBox(tx0, 0.42, -1.525, tx1, 0.62, -1.475, 17, PAL.taillight);
      // Marker lights on box top corners
      const mx0 = Math.min(sx * 0.50, sx * 0.60), mx1 = Math.max(sx * 0.50, sx * 0.60);
      m.addBox(mx0, 1.50, 0.62, mx1, 1.56, 0.665, 16, PAL.amber);
      m.addBox(mx0, 1.50, -1.50, mx1, 1.56, -1.455, 17, PAL.taillight);
      // Mirrors
      m.addBox(sx > 0 ? 0.52 : -0.70, 0.86, 0.92, sx > 0 ? 0.70 : -0.52, 1.04, 1.02, 16, PAL.black);
      // Cab door seam
      sideStrip(m, sx, sx * 0.555, 0.36, 0.72, 0.6725, 0.6875, PAL.black);
    }

    // Wheel wells
    for (const sx of [-1, 1]) {
      for (const wz of [wzF, wzR]) {
        const outer = wz === wzF ? 0.56 : 0.63;
        m.addBox(sx > 0 ? 0.30 : -0.42, 0.15, wz - 0.26, sx > 0 ? 0.42 : -0.30, 0.50, wz + 0.26, 16, PAL.wheelWell);
        addArchSM(m, sx, wz, cy, rWheel + 0.012, sx * (outer - 0.02), sx * (outer + 0.03), wz === wzF ? W : [0.78, 0.80, 0.82, 2], 5);
      }
    }

    addFourWheels(m, 0.50, rWheel, 0.078, [wzF, wzR], segs);
    return m.toResult();
  }

  globalScope.buildPickupSafeMax = buildPickupSafeMax;
  globalScope.buildBusSafeMax = buildBusSafeMax;
  globalScope.buildSedanSafeMax = buildSedanSafeMax;
  globalScope.buildDeliveryVanSafeMax = buildDeliveryVanSafeMax;
  globalScope.FleetModels = {
    buildPickupSafeMax,
    buildBusSafeMax,
    buildSedanSafeMax,
    buildDeliveryVanSafeMax,
  };
})(typeof window !== "undefined" ? window : globalThis);
