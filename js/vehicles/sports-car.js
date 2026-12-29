// Safe Max Sports Car
(function (globalScope) {
  "use strict";
  const { v3Sub, v3Add, v3Cross, v3Norm, CabMeshBuilder, PAL } = globalScope.YDTB_VEHICLES_COMMON;
  const { wheelCenterY, addWheelSM, addArchSM, sideStrip, addFourWheels, loftZ, addSportSpokes, addBoxNoBot, paintOf, tint, recenterZ, addWheelsAt, addSpokesAt, addDiscZ, addCylZ, FLEET, SPORT, B1 } = globalScope.YDTB_VEHICLES_COMMON.darkHelpers;

  function buildSportsCarSafeMax(paint) {
    const m = new CabMeshBuilder();
    const P = paint ? [paint[0], paint[1], paint[2], 2] : SPORT.cobalt, T = paint ? [Math.min(1, paint[0]*1.18+0.03), Math.min(1, paint[1]*1.18+0.03), Math.min(1, paint[2]*1.18+0.03), 2] : SPORT.cobaltTrim, D = paint ? [paint[0]*0.68, paint[1]*0.68, paint[2]*0.68, 2] : SPORT.cobaltDeep;
    const segs = 12;
    const rWheel = 0.198;
    const wzF = 0.80, wzR = -0.78;
    const cy = wheelCenterY(rWheel, segs);

    // ---- Undercarriage + black rocker skirts ----
    m.addBox(-0.46, 0.07, -1.16, 0.46, 0.16, 1.12, 16, PAL.rubber);
    loftZ(m, [
      [-1.20, 0.50, 0.54, 0.14, 0.24],
      [-0.90, 0.54, 0.58, 0.13, 0.24],
      [ 0.00, 0.55, 0.59, 0.13, 0.23],
      [ 0.90, 0.54, 0.58, 0.13, 0.24],
      [ 1.18, 0.50, 0.54, 0.14, 0.25],
    ], 16, SPORT.skirt, true, true, true);

    // ---- Main painted body: wide stance, shoulders flare over the wheels ----
    // stations rear -> front: [z, xBottom, xTop, yBottom, yTop]
    loftZ(m, [
      [-1.22, 0.52, 0.50, 0.23, 0.56],
      [-1.05, 0.58, 0.60, 0.23, 0.60],
      [-0.78, 0.60, 0.64, 0.23, 0.62], // rear fender crown
      [-0.46, 0.58, 0.60, 0.23, 0.58],
      [-0.05, 0.57, 0.59, 0.23, 0.57],
      [ 0.42, 0.58, 0.60, 0.23, 0.57],
      [ 0.80, 0.60, 0.65, 0.23, 0.56], // front fender crown
      [ 1.06, 0.57, 0.58, 0.23, 0.445],
      [ 1.24, 0.50, 0.48, 0.22, 0.335], // nose drops into a lower, sleeker wedge
    ], 16, P, true, true, true);

    // ---- Aggressive wedge hood (cowl high, nose low) with a center power bulge ----
    // Hood is the top of the body from cowl z=0.42 forward; overlay a sloped hood skin.
    const hood = (x0, x1, yC, yN, col, lift) => {
      const zC = 0.40, zN = 1.235;
      m.addQuad(
        [x0, yN + lift, zN], [x1, yN + lift, zN],
        [x1, yC + lift, zC], [x0, yC + lift, zC],
        16, col
      );
    };
    // left & right hood panels, slightly crowned
    hood(-0.58, -0.075, 0.568, 0.338, P, 0.006);
    hood( 0.075,  0.58, 0.568, 0.338, P, 0.006);
    // center racing stripe down the hood
    hood(-0.075, 0.075, 0.568, 0.338, SPORT.stripe, 0.010);
    // thin silver pinstripes flanking the racing stripe
    hood(-0.092, -0.075, 0.568, 0.338, SPORT.stripeEdge, 0.009);
    hood( 0.075,  0.092, 0.568, 0.338, SPORT.stripeEdge, 0.009);
    // hood side shut lines
    m.addQuad([-0.50, 0.572, 0.40], [-0.46, 0.346, 1.20], [-0.445, 0.346, 1.20], [-0.485, 0.572, 0.40], 16, D);
    m.addQuad([ 0.485, 0.572, 0.40], [ 0.445, 0.346, 1.20], [ 0.46, 0.346, 1.20], [ 0.50, 0.572, 0.40], 16, D);

    // Hood vents (two dark NACA-style slots)
    for (const sx of [-1, 1]) {
      const a = sx * 0.20, b = sx * 0.34;
      const x0 = Math.min(a, b), x1 = Math.max(a, b);
      m.addQuad([x0, 0.530, 0.62], [x1, 0.530, 0.62], [x1, 0.478, 0.86], [x0, 0.478, 0.86], 16, SPORT.intake, [0, 1, 0]);
    }

    // ---- Front clip: recessed air dam / grille, splitter ----
    // Nose face is the loft front cap at z=1.24, y 0.24..0.40. Build bumper below/around it.
    m.addBox(-0.50, 0.16, 1.18, 0.50, 0.26, 1.28, 16, P);
    // Recessed dark intake
    m.addBox(-0.36, 0.175, 1.255, 0.36, 0.30, 1.275, 16, SPORT.intake);
    // Horizontal grille slats
    for (const gy of [0.205, 0.245]) {
      m.addBox(-0.34, gy - 0.007, 1.272, 0.34, gy + 0.007, 1.286, 16, PAL.alloy);
    }
    // Side intakes in the front bumper corners
    for (const sx of [-1, 1]) {
      const x0 = Math.min(sx * 0.38, sx * 0.50), x1 = Math.max(sx * 0.38, sx * 0.50);
      m.addBox(x0, 0.175, 1.25, x1, 0.30, 1.278, 16, SPORT.intake);
    }
    // Front splitter lip: thin black blade tucked under the air dam
    m.addBox(-0.56, 0.085, 1.18, 0.56, 0.125, 1.34, 16, PAL.black);
    m.addBox(-0.07, 0.124, 1.26, 0.07, 0.132, 1.335, 16, SPORT.stripe);
    // Front plate, NY gold, centered on the lower bumper
    m.addBox(-0.10, 0.128, 1.278, 0.10, 0.168, 1.292, 16, PAL.plate);

    // Sharp swept LED/projector lamps: narrow blades along the hood edge, framed by dark bezels.
    // Heights follow the lowered hood plane so the bezel stays a thin border under the lens.
    const hoodY = (z) => 0.568 + (z - 0.40) * ((0.338 - 0.568) / (1.235 - 0.40)) + 0.006;
    for (const sx of [-1, 1]) {
      const inner = sx * 0.400, outer = sx * 0.528;
      const zF = 1.205, zR = 0.905;
      const bez = 0.016;
      const yLens = (z) => hoodY(z) + 0.020;
      const yBez = (z) => hoodY(z) + 0.008;
      const lens = [
        [inner, yLens(zF), zF],
        [outer, yLens(zF - 0.018), zF - 0.018],
        [outer, yLens(zR), zR],
        [inner, yLens(zR + 0.022), zR + 0.022],
      ];
      const bezel = [
        [inner - sx * bez, yBez(zF + 0.012), zF + 0.012],
        [outer + sx * bez, yBez(zF - 0.030), zF - 0.030],
        [outer + sx * bez, yBez(zR - 0.016), zR - 0.016],
        [inner - sx * bez, yBez(zR + 0.034), zR + 0.034],
      ];
      if (sx > 0) {
        m.addQuad(bezel[0], bezel[1], bezel[2], bezel[3], 16, SPORT.intake, [0, 1, 0]);
        m.addQuad(lens[0], lens[1], lens[2], lens[3], 17, PAL.headlight, [0, 1, 0]);
      } else {
        m.addQuad(bezel[1], bezel[0], bezel[3], bezel[2], 16, SPORT.intake, [0, 1, 0]);
        m.addQuad(lens[1], lens[0], lens[3], lens[2], 17, PAL.headlight, [0, 1, 0]);
      }
    }

    // ---- Greenhouse: steeply raked windshield, low fastback ----
    // Glass cabin loft. Base belt, roof.
    // Windshield base z ≈ 0.40 y ≈ 0.57; windshield header z ≈ -0.06 y ≈ 0.90
    // Roof z -0.06 .. -0.30
    // Fastback rear glass down to deck z ≈ -0.86 y ≈ 0.60
    const glassBase = [
      // rear deck edge, sides, front cowl — build as frustum-like cabin
    ];
    void glassBase;
    // Cabin glass volume
    // bottom ring
    const gb = {
      fl: [-0.52, 0.565, 0.40], fr: [0.52, 0.565, 0.40],
      rl: [-0.50, 0.575, -0.86], rr: [0.50, 0.575, -0.86],
    };
    // roof ring
    const gt = {
      fl: [-0.38, 0.895, -0.04], fr: [0.38, 0.895, -0.04],
      rl: [-0.37, 0.905, -0.30], rr: [0.37, 0.905, -0.30],
    };
    // windshield
    m.addQuad(gb.fl, gb.fr, gt.fr, gt.fl, 16, PAL.glass);
    // rear fastback glass
    m.addQuad(gb.rr, gb.rl, gt.rl, gt.rr, 16, PAL.glassDark);
    // side glass left
    m.addQuad(gb.rl, gb.fl, gt.fl, gt.rl, 16, PAL.glass);
    // side glass right
    m.addQuad(gb.fr, gb.rr, gt.rr, gt.fr, 16, PAL.glass);

    // Painted roof
    m.addQuad(gt.fl, gt.fr, gt.rr, gt.rl, 16, P, [0, 1, 0]);
    // roof racing stripe
    m.addQuad([-0.075, 0.912, -0.03], [0.075, 0.912, -0.03], [0.075, 0.918, -0.31], [-0.075, 0.918, -0.31], 16, SPORT.stripe, [0, 1, 0]);

    // A-pillars, C-pillars (fastback)
    for (const sx of [-1, 1]) {
      m.addStrut([sx * 0.515, 0.57, 0.39], [sx * 0.385, 0.90, -0.03], 0.046, 0.040, 16, P);
      m.addStrut([sx * 0.50, 0.58, -0.84], [sx * 0.375, 0.905, -0.30], 0.070, 0.046, 16, P);
      // roof side rail
      m.addStrut([sx * 0.385, 0.90, -0.03], [sx * 0.375, 0.905, -0.31], 0.040, 0.036, 16, P);
    }

    // Rear glass louvers (horizontal slats across the fastback)
    for (let i = 0; i < 4; i++) {
      const t = 0.18 + i * 0.18;
      const z = -0.30 + (-0.86 - -0.30) * t;
      const y = 0.905 + (0.575 - 0.905) * t;
      const hwL = 0.37 + (0.50 - 0.37) * t;
      m.addQuad([-hwL + 0.05, y + 0.028, z + 0.012], [hwL - 0.05, y + 0.028, z + 0.012], [hwL - 0.05, y + 0.012, z - 0.028], [-hwL + 0.05, y + 0.012, z - 0.028], 16, SPORT.intake, [0, 0.7, -0.7]);
    }

    // ---- Rear deck + racing stripe continuation ----
    // Deck from fastback base z=-0.86 to tail z=-1.22
    m.addQuad([-0.50, 0.585, -0.86], [0.50, 0.585, -0.86], [0.48, 0.555, -1.22], [-0.48, 0.555, -1.22], 16, P, [0, 1, 0]);
    m.addQuad([-0.07, 0.592, -0.86], [0.07, 0.592, -0.86], [0.07, 0.562, -1.20], [-0.07, 0.562, -1.20], 16, SPORT.stripe, [0, 1, 0]);

    // Raised rear wing: taller blade on two short struts, with crisp upright endplates
    m.addBox(-0.285, 0.548, -1.235, -0.245, 0.715, -1.175, 16, SPORT.skirt);
    m.addBox( 0.245, 0.548, -1.235,  0.285, 0.715, -1.175, 16, SPORT.skirt);
    m.addBox(-0.545, 0.705, -1.325, 0.545, 0.752, -1.155, 16, P);
    m.addBox(-0.545, 0.748, -1.318, 0.545, 0.762, -1.162, 16, D);
    // crisp endplates rising above the wing blade
    m.addBox(-0.575, 0.655, -1.345, -0.530, 0.835, -1.135, 16, SPORT.skirt);
    m.addBox( 0.530, 0.655, -1.345,  0.575, 0.835, -1.135, 16, SPORT.skirt);
    // stripe on wing
    m.addBox(-0.07, 0.762, -1.312, 0.07, 0.774, -1.168, 16, SPORT.stripe);

    // Rear bumper + diffuser
    m.addBox(-0.54, 0.16, -1.30, 0.54, 0.34, -1.20, 16, SPORT.skirt);
    m.addBox(-0.50, 0.08, -1.32, 0.50, 0.17, -1.18, 16, SPORT.splitter);
    // diffuser fins
    for (const fx of [-0.36, -0.18, 0.0, 0.18, 0.36]) {
      m.addBox(fx - 0.012, 0.07, -1.34, fx + 0.012, 0.20, -1.20, 16, PAL.black);
    }
    // dual metallic exhaust tips
    for (const sx of [-1, 1]) {
      m.addCylinderAxis([sx * 0.28, 0.20, -1.26], [sx * 0.28, 0.20, -1.36], 0.038, 0.042, 8, 16, PAL.chrome, true, false, true);
      m.addCylinderAxis([sx * 0.28, 0.20, -1.345], [sx * 0.28, 0.20, -1.362], 0.028, 0.028, 8, 16, PAL.grilleDark, true, false, true);
    }
    // rear plate
    m.addBox(-0.10, 0.36, -1.305, 0.10, 0.45, -1.292, 16, PAL.plate);

    // Wrap-around red taillights: full-width bar + side returns
    m.addBox(-0.46, 0.46, -1.245, 0.46, 0.525, -1.215, 17, PAL.taillight);
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.50 : -0.62, x1 = sx > 0 ? 0.62 : -0.50;
      m.addBox(x0, 0.46, -1.22, x1, 0.525, -1.02, 17, PAL.taillight);
    }

    // ---- Side details: intakes, skirts already dark, mirrors, door seams, handles ----
    for (const sx of [-1, 1]) {
      // side air intake behind the door, ahead of rear wheel
      const ix = sx * 0.605;
      if (sx > 0) {
        m.addQuad([ix, 0.32, -0.18], [ix, 0.32, -0.46], [ix, 0.50, -0.42], [ix, 0.50, -0.16], 16, SPORT.intake, [1, 0, 0]);
        m.addQuad([ix + 0.012, 0.34, -0.20], [ix + 0.012, 0.34, -0.44], [ix + 0.012, 0.40, -0.42], [ix + 0.012, 0.40, -0.19], 16, PAL.alloy, [1, 0, 0]);
      } else {
        m.addQuad([ix, 0.32, -0.46], [ix, 0.32, -0.18], [ix, 0.50, -0.16], [ix, 0.50, -0.42], 16, SPORT.intake, [-1, 0, 0]);
        m.addQuad([ix - 0.012, 0.34, -0.44], [ix - 0.012, 0.34, -0.20], [ix - 0.012, 0.40, -0.19], [ix - 0.012, 0.40, -0.42], 16, PAL.alloy, [-1, 0, 0]);
      }
      // door seam
      sideStrip(m, sx, sx * 0.602, 0.26, 0.55, 0.383, 0.397, PAL.black);
      sideStrip(m, sx, sx * 0.602, 0.26, 0.55, -0.10, -0.086, PAL.black);
      // door handle
      const hx0 = sx > 0 ? 0.595 : -0.625, hx1 = sx > 0 ? 0.625 : -0.595;
      m.addBox(hx0, 0.50, 0.02, hx1, 0.528, 0.12, 16, PAL.chrome);
      // sleek side mirror on a short stalk
      const mx0 = sx > 0 ? 0.58 : -0.74, mx1 = sx > 0 ? 0.74 : -0.58;
      m.addBox(sx > 0 ? 0.56 : -0.62, 0.575, 0.26, sx > 0 ? 0.62 : -0.56, 0.60, 0.32, 16, SPORT.skirt);
      m.addBox(mx0, 0.575, 0.22, mx1, 0.655, 0.34, 16, P);
      const gx0 = sx > 0 ? 0.60 : -0.735, gx1 = sx > 0 ? 0.735 : -0.60;
      m.addBox(gx0, 0.59, 0.215, gx1, 0.642, 0.232, 16, PAL.mirrorFace);
      // lower side stripe accent along rocker? skip
    }

    // ---- Wheel arches: sculpted wide fenders ----
    for (const sx of [-1, 1]) {
      for (const wz of [wzF, wzR]) {
        // Front wells sit under the lowered nose; keep their lid below the hood skin.
        const wellTop = (wz > 0) ? 0.30 : 0.46;
        m.addBox(sx > 0 ? 0.32 : -0.44, 0.14, wz - 0.26, sx > 0 ? 0.44 : -0.32, wellTop, wz + 0.26, 16, PAL.wheelWell);
        addArchSM(m, sx, wz, cy, rWheel + 0.018, sx * 0.635, sx * 0.675, T, 5);
      }
    }

    // Low-profile 12-sided tires, wider, larger alloy face
    addFourWheels(m, 0.575, rWheel, 0.092, [wzF, wzR], segs);
    addSportSpokes(m, 0.575, rWheel, 0.092, [wzF, wzR], segs);

    return m.toResult();
  }

  globalScope.buildSportsCarSafeMax = buildSportsCarSafeMax;
  globalScope.SportsCarModel = { buildSportsCarSafeMax };
})(typeof window !== "undefined" ? window : globalThis);
