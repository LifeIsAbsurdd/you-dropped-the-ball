// Safe Max Batch 2: Truck+JetSki, Garbage Truck, Food Truck, SUV, Stretch Limo
(function (globalScope) {
  "use strict";
  const { v3Sub, v3Add, v3Cross, v3Norm, CabMeshBuilder, PAL } = globalScope.YDTB_VEHICLES_COMMON;
  const { wheelCenterY, addWheelSM, addArchSM, sideStrip, addFourWheels, loftZ, addSportSpokes, addBoxNoBot, paintOf, tint, recenterZ, addWheelsAt, addSpokesAt, addDiscZ, addCylZ, FLEET, SPORT, B1 } = globalScope.YDTB_VEHICLES_COMMON.darkHelpers;

  const B2 = {
    charcoal:  [0.17, 0.18, 0.20, 2],
    jetTeal:   [0.02, 0.70, 0.72, 2],
    jetTealDk: [0.01, 0.46, 0.50, 2],
    jetYellow: [0.98, 0.84, 0.10, 2],
    jetWhite:  [0.95, 0.96, 0.97, 2],
    jetSeat:   [0.09, 0.09, 0.11, 2],
    jetSeatLt: [0.20, 0.20, 0.23, 2],
    sanWhite:  [0.92, 0.93, 0.94, 2],
    sanGreen:  [0.08, 0.34, 0.20, 2],
    sanGreenDk:[0.05, 0.24, 0.14, 2],
    tacoOrange:[0.96, 0.24, 0.03, 2],
    tacoTeal:  [0.06, 0.56, 0.56, 2],
    tacoYellow:[0.98, 0.80, 0.16, 2],
    tacoShell: [0.94, 0.74, 0.34, 2],
    tacoShellDk:[0.78, 0.56, 0.20, 2],
    lettuce:   [0.30, 0.66, 0.20, 2],
    tomato:    [0.84, 0.12, 0.10, 2],
    meat:      [0.46, 0.26, 0.14, 2],
    suvGreen:  [0.09, 0.27, 0.17, 2],
    cladding:  [0.08, 0.085, 0.095, 2],
    rack:      [0.12, 0.125, 0.135, 2],
    limoBlack: [0.035, 0.037, 0.042, 2],
    limoSheen: [0.07, 0.075, 0.085, 2],
    opera:     [1.00, 0.86, 0.52, 7],
    privacy:   [0.035, 0.045, 0.065, 2],
  };

  // =========================================================================
  // 1. TRUCK TOWING A JET SKI — heavy-duty crew-cab pickup + single-axle PWC trailer + jet ski
  //    Built in absolute Z (truck nose ~ +2.96, trailer rear ~ -2.2) then recentered.
  // =========================================================================
  function buildTruckJetSkiSafeMax(paint) {
    const m = new CabMeshBuilder();
    const P = paintOf(paint, B2.charcoal);
    const T = tint(P, 1.25, 0.04);
    const D = tint(P, 0.68);
    const segs = 10;
    const rW = 0.25;
    const wzF = 2.22, wzR = 0.98;
    const cy = wheelCenterY(rW, segs);

    // ---------------- PICKUP (same crew-cab sculpt as the Batch 1 boat truck) ----------------
    addBoxNoBot(m, -0.36, 0.14, 0.30, 0.36, 0.30, 2.80, 16, PAL.rubber);
    addBoxNoBot(m, -0.30, 0.10, 0.34, -0.22, 0.26, 2.70, 16, PAL.black);
    addBoxNoBot(m,  0.22, 0.10, 0.34,  0.30, 0.26, 2.70, 16, PAL.black);
    addBoxNoBot(m, -0.56, 0.32, 0.92, 0.56, 0.66, 2.78, 16, P);
    m.addFrustum(-0.56, 0.56, 2.06, 2.80, 0.66, -0.53, 0.53, 2.06, 2.80, 0.66, 16, P, true, true);
    m.addQuad([-0.53, 0.84, 2.06], [0.53, 0.84, 2.06], [0.50, 0.72, 2.80], [-0.50, 0.72, 2.80], 16, P);
    m.addQuad([-0.56, 0.66, 2.80], [0.56, 0.66, 2.80], [0.50, 0.72, 2.80], [-0.50, 0.72, 2.80], 16, P);
    m.addQuad([0.56, 0.66, 2.06], [0.56, 0.66, 2.80], [0.50, 0.72, 2.80], [0.53, 0.84, 2.06], 16, P);
    m.addQuad([-0.56, 0.66, 2.80], [-0.56, 0.66, 2.06], [-0.53, 0.84, 2.06], [-0.50, 0.72, 2.80], 16, P);
    m.addQuad([-0.16, 0.845, 2.08], [0.16, 0.845, 2.08], [0.14, 0.735, 2.74], [-0.14, 0.735, 2.74], 16, T, [0, 1, 0]);

    m.addFrustum(-0.50, 0.50, 0.98, 2.04, 0.66, -0.45, 0.45, 1.04, 1.84, 1.30, 16, PAL.glass, true, true);
    m.addFrustum(-0.46, 0.46, 1.02, 1.86, 1.29, -0.42, 0.42, 1.06, 1.80, 1.36, 16, P, false, false);
    for (const sx of [-1, 1]) {
      m.addStrut([sx * 0.505, 0.67, 2.03], [sx * 0.455, 1.29, 1.835], 0.055, 0.05, 16, P);
      m.addStrut([sx * 0.505, 0.67, 0.99], [sx * 0.455, 1.29, 1.045], 0.06, 0.05, 16, P);
      m.addStrut([sx * 0.505, 0.67, 1.50], [sx * 0.455, 1.29, 1.47], 0.045, 0.04, 16, P);
      sideStrip(m, sx, sx * 0.565, 0.36, 0.66, 1.47, 1.485, PAL.black);
      sideStrip(m, sx, sx * 0.565, 0.36, 0.66, 1.00, 1.015, PAL.black);
      sideStrip(m, sx, sx * 0.565, 0.36, 0.66, 1.98, 1.995, PAL.black);
      sideStrip(m, sx, sx * 0.59, 0.60, 0.635, 1.56, 1.68, PAL.chrome);
      sideStrip(m, sx, sx * 0.59, 0.60, 0.635, 1.08, 1.20, PAL.chrome);
      addBoxNoBot(m, sx > 0 ? 0.54 : -0.70, 0.86, 1.86, sx > 0 ? 0.70 : -0.54, 0.90, 1.92, 16, PAL.black);
      addBoxNoBot(m, sx > 0 ? 0.66 : -0.76, 0.78, 1.82, sx > 0 ? 0.76 : -0.66, 1.02, 1.94, 16, PAL.black);
      m.addQuad([sx > 0 ? 0.672 : -0.752, 0.80, 1.810], [sx > 0 ? 0.752 : -0.672, 0.80, 1.810], [sx > 0 ? 0.752 : -0.672, 1.00, 1.810], [sx > 0 ? 0.672 : -0.752, 1.00, 1.810], 16, PAL.mirrorFace, [0, 0, -1]);
      addBoxNoBot(m, sx > 0 ? 0.56 : -0.68, 0.26, 1.00, sx > 0 ? 0.68 : -0.56, 0.31, 2.02, 16, PAL.chrome);
      // red accent rocker stripe (hero charcoal/red colorway)
      sideStrip(m, sx, sx * 0.563, 0.40, 0.45, 0.94, 2.76, B1.hullRed);
    }
    addBoxNoBot(m, -0.50, 0.66, 0.92, 0.50, 1.30, 0.985, 16, P);
    addBoxNoBot(m, -0.34, 0.86, 0.905, 0.34, 1.20, 0.922, 16, PAL.glassDark);

    for (const mx of [-0.32, -0.16, 0.0, 0.16, 0.32]) {
      m.addQuad([mx - 0.04, 1.42, 1.74], [mx + 0.04, 1.42, 1.74], [mx + 0.04, 1.42, 1.66], [mx - 0.04, 1.42, 1.66], 16, PAL.amber, [0, 1, 0]);
      m.addQuad([mx - 0.04, 1.36, 1.74], [mx + 0.04, 1.36, 1.74], [mx + 0.04, 1.42, 1.74], [mx - 0.04, 1.42, 1.74], 16, PAL.amber, [0, 0, 1]);
      m.addQuad([mx - 0.03, 1.37, 1.752], [mx + 0.03, 1.37, 1.752], [mx + 0.03, 1.41, 1.752], [mx - 0.03, 1.41, 1.752], 17, B1.lightAmber, [0, 0, 1]);
    }

    addBoxNoBot(m, -0.60, 0.22, 2.78, 0.60, 0.40, 2.96, 16, PAL.chrome);
    addBoxNoBot(m, -0.52, 0.17, 2.80, 0.52, 0.23, 2.92, 16, PAL.rubber);
    addBoxNoBot(m, -0.30, 0.42, 2.79, 0.30, 0.68, 2.83, 16, PAL.grilleDark);
    for (const gx of [-0.22, -0.11, 0.0, 0.11, 0.22]) {
      m.addQuad([gx - 0.014, 0.435, 2.852], [gx + 0.014, 0.435, 2.852], [gx + 0.014, 0.665, 2.852], [gx - 0.014, 0.665, 2.852], 16, PAL.chrome, [0, 0, 1]);
    }
    addBoxNoBot(m, -0.32, 0.675, 2.785, 0.32, 0.705, 2.845, 16, PAL.chrome);
    m.addQuad([-0.11, 0.25, 2.972], [0.11, 0.25, 2.972], [0.11, 0.35, 2.972], [-0.11, 0.35, 2.972], 16, PAL.plate, [0, 0, 1]);
    for (const sx of [-1, 1]) {
      const x0 = Math.min(sx * 0.33, sx * 0.53), x1 = Math.max(sx * 0.33, sx * 0.53);
      addBoxNoBot(m, x0, 0.44, 2.785, x1, 0.66, 2.835, 16, PAL.black);
      const ix0 = Math.min(sx * 0.345, sx * 0.515), ix1 = Math.max(sx * 0.345, sx * 0.515);
      addBoxNoBot(m, ix0, 0.455, 2.83, ix1, 0.645, 2.85, 17, PAL.headlight);
      const fx0 = Math.min(sx * 0.36, sx * 0.48), fx1 = Math.max(sx * 0.36, sx * 0.48);
      addBoxNoBot(m, fx0, 0.26, 2.955, fx1, 0.35, 2.972, 17, PAL.headlight);
    }

    const bedZ0 = 0.34, bedZ1 = 0.92;
    const wallTop = 0.92, floorY = 0.48;
    addBoxNoBot(m, -0.56, 0.32, bedZ0, 0.56, 0.40, bedZ1, 16, P);
    addBoxNoBot(m,  0.48, 0.34, bedZ0, 0.575, wallTop, bedZ1, 16, P);
    addBoxNoBot(m, -0.575, 0.34, bedZ0, -0.48, wallTop, bedZ1, 16, P);
    addBoxNoBot(m,  0.445, floorY, bedZ0 + 0.05, 0.485, wallTop - 0.03, bedZ1, 16, D);
    addBoxNoBot(m, -0.485, floorY, bedZ0 + 0.05, -0.445, wallTop - 0.03, bedZ1, 16, D);
    addBoxNoBot(m, -0.45, floorY - 0.03, bedZ0 + 0.05, 0.45, floorY, bedZ1, 16, FLEET.bedFloor);
    addBoxNoBot(m, -0.56, 0.36, bedZ0 - 0.02, 0.56, wallTop - 0.02, bedZ0 + 0.05, 16, P);
    addBoxNoBot(m, -0.57, wallTop - 0.03, bedZ0 - 0.03, 0.57, wallTop + 0.015, bedZ0 + 0.06, 16, T);
    addBoxNoBot(m,  0.475, wallTop - 0.015, bedZ0, 0.585, wallTop + 0.02, bedZ1, 16, T);
    addBoxNoBot(m, -0.585, wallTop - 0.015, bedZ0, -0.475, wallTop + 0.02, bedZ1, 16, T);
    addBoxNoBot(m, -0.08, 0.74, bedZ0 - 0.045, 0.08, 0.785, bedZ0 - 0.018, 16, PAL.chrome);
    for (const sx of [-1, 1]) {
      const tx0 = Math.min(sx * 0.47, sx * 0.565), tx1 = Math.max(sx * 0.47, sx * 0.565);
      m.addQuad([tx1, 0.52, bedZ0 - 0.032], [tx0, 0.52, bedZ0 - 0.032], [tx0, 0.84, bedZ0 - 0.032], [tx1, 0.84, bedZ0 - 0.032], 17, PAL.taillight, [0, 0, -1]);
    }
    addBoxNoBot(m, -0.58, 0.20, 0.20, 0.58, 0.33, 0.33, 16, PAL.chrome);
    m.addQuad([0.11, 0.40, 0.304], [-0.11, 0.40, 0.304], [-0.11, 0.50, 0.304], [0.11, 0.50, 0.304], 16, PAL.plate, [0, 0, -1]);

    // Tow hitch: receiver, hitch bar, hitch ball
    addBoxNoBot(m, -0.06, 0.16, 0.22, 0.06, 0.26, 0.40, 16, PAL.black);
    addBoxNoBot(m, -0.035, 0.18, 0.06, 0.035, 0.24, 0.24, 16, B1.trailerDk);
    addBoxNoBot(m, -0.05, 0.235, 0.02, 0.05, 0.255, 0.10, 16, B1.trailerDk);
    m.addCylinderAxis([0, 0.25, 0.06], [0, 0.33, 0.06], 0.022, 0.022, 8, 16, PAL.chrome, false, false, false);
    m.addCylinderAxis([0, 0.33, 0.06], [0, 0.385, 0.06], 0.045, 0.040, 8, 16, PAL.chrome, true, false, true);

    for (const sx of [-1, 1]) {
      for (const wz of [wzF, wzR]) {
        addBoxNoBot(m, sx > 0 ? 0.30 : -0.42, 0.16, wz - 0.30, sx > 0 ? 0.42 : -0.30, 0.52, wz + 0.30, 16, PAL.wheelWell);
        addArchSM(m, sx, wz, cy, rW + 0.02, sx * 0.555, sx * 0.60, T, 6);
      }
    }
    addWheelsAt(m, [-0.52, 0.52], [wzF, wzR], rW, 0.09, segs, 6);

    // ---------------- SINGLE-AXLE JET SKI TRAILER ----------------
    // A-frame tongue from the coupler back to the trailer frame
    m.addStrut([0, 0.36, 0.06], [-0.34, 0.40, -0.56], 0.05, 0.05, 16, B1.trailer);
    m.addStrut([0, 0.36, 0.06], [ 0.34, 0.40, -0.56], 0.05, 0.05, 16, B1.trailer);
    addBoxNoBot(m, -0.06, 0.34, 0.00, 0.06, 0.43, 0.13, 16, B1.trailerDk); // coupler over the ball
    // winch post + winch drum + bow-stop pad
    addBoxNoBot(m, -0.035, 0.40, -0.46, 0.035, 0.80, -0.38, 16, B1.trailer);
    m.addCylinderX(0, 0.78, -0.42, 0.065, 0.065, 8, 16, PAL.chrome, false, true, true);
    addBoxNoBot(m, -0.06, 0.80, -0.56, 0.06, 0.86, -0.46, 16, PAL.rubber);
    addBoxNoBot(m, -0.36, 0.38, -0.60, 0.36, 0.44, -0.52, 16, B1.trailer);

    const trZ0 = -2.16, trZ1 = -0.54;
    addBoxNoBot(m, -0.40, 0.36, trZ0, -0.33, 0.44, trZ1, 16, B1.trailer);
    addBoxNoBot(m,  0.33, 0.36, trZ0,  0.40, 0.44, trZ1, 16, B1.trailer);
    for (const cz of [-0.70, -1.20, -1.70, -2.10]) {
      addBoxNoBot(m, -0.34, 0.37, cz - 0.03, 0.34, 0.43, cz + 0.03, 16, B1.trailer);
    }
    // bunk rails (carpeted) the jet ski hull rests on
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.10 : -0.24, x1 = sx > 0 ? 0.24 : -0.10;
      addBoxNoBot(m, x0, 0.44, -2.06, x1, 0.50, -0.66, 16, B1.teak);
      addBoxNoBot(m, x0 + 0.01, 0.50, -2.06, x1 - 0.01, 0.525, -0.66, 16, PAL.carpet);
    }
    // single axle + wheels + fenders
    const trR = 0.18, trSegs = 8;
    const tzA = -1.36;
    const tcy = wheelCenterY(trR, trSegs);
    m.addCylinderX(0, tcy, tzA, 0.035, 0.46, 6, 16, B1.trailerDk, false, false, false);
    addWheelsAt(m, [-0.47, 0.47], [tzA], trR, 0.065, trSegs, 5);
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.39 : -0.56, x1 = sx > 0 ? 0.56 : -0.39;
      const fTop = tcy + trR + 0.07;
      addBoxNoBot(m, x0, fTop - 0.035, tzA - 0.26, x1, fTop, tzA + 0.26, 16, B1.alum);
      m.addStrut([sx * 0.475, fTop - 0.02, tzA + 0.26], [sx * 0.475, tcy + 0.02, tzA + 0.40], 0.17, 0.035, 16, B1.alum);
      m.addStrut([sx * 0.475, fTop - 0.02, tzA - 0.26], [sx * 0.475, tcy + 0.02, tzA - 0.40], 0.17, 0.035, 16, B1.alum);
      addBoxNoBot(m, sx > 0 ? 0.545 : -0.565, tcy + 0.02, tzA - 0.26, sx > 0 ? 0.565 : -0.545, fTop, tzA + 0.26, 16, B1.alumDk);
    }
    // rear trailer taillight bar + plate
    addBoxNoBot(m, -0.44, 0.34, trZ0 - 0.06, 0.44, 0.44, trZ0 + 0.02, 16, B1.trailerDk);
    for (const sx of [-1, 1]) {
      const x0 = Math.min(sx * 0.24, sx * 0.40), x1 = Math.max(sx * 0.24, sx * 0.40);
      m.addQuad([x1, 0.35, trZ0 - 0.077], [x0, 0.35, trZ0 - 0.077], [x0, 0.43, trZ0 - 0.077], [x1, 0.43, trZ0 - 0.077], 17, PAL.taillight, [0, 0, -1]);
    }
    m.addQuad([0.09, 0.345, trZ0 - 0.08], [-0.09, 0.345, trZ0 - 0.08], [-0.09, 0.425, trZ0 - 0.08], [0.09, 0.425, trZ0 - 0.08], 16, PAL.plate, [0, 0, -1]);

    // ---------------- JET SKI (bow toward the truck, +Z) ----------------
    // stations stern -> bow: [z, halfBeamDeck, halfBeamChine, yDeck, yChine, yKeel]
    const js = [
      [-1.98, 0.30, 0.26, 0.80, 0.60, 0.52],
      [-1.60, 0.33, 0.29, 0.81, 0.59, 0.51],
      [-1.00, 0.34, 0.30, 0.82, 0.59, 0.51],
      [-0.45, 0.32, 0.27, 0.85, 0.62, 0.54],
      [-0.05, 0.24, 0.18, 0.90, 0.68, 0.60],
      [ 0.22, 0.12, 0.08, 0.95, 0.78, 0.70],
      [ 0.40, 0.015, 0.01, 0.98, 0.90, 0.86],
    ];
    const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
    for (let i = 0; i < js.length - 1; i++) {
      const a = js[i], b = js[i + 1];
      for (const sx of [-1, 1]) {
        const dA = [sx * a[1], a[3], a[0]], cA = [sx * a[2], a[4], a[0]];
        const dB = [sx * b[1], b[3], b[0]], cB = [sx * b[2], b[4], b[0]];
        const kA = [0, a[5], a[0]], kB = [0, b[5], b[0]];
        if (sx > 0) { m.addQuad(cA, cB, dB, dA, 16, B2.jetTeal); m.addQuad(kA, kB, cB, cA, 16, B2.jetWhite); }
        else { m.addQuad(dA, dB, cB, cA, 16, B2.jetTeal); m.addQuad(cA, cB, kB, kA, 16, B2.jetWhite); }
        const off = (p) => [p[0] + sx * 0.006, p[1], p[2]];
        const band = (t0, t1, col) => {
          const a0 = off(lerp(dA, cA, t0)), a1 = off(lerp(dA, cA, t1));
          const b0 = off(lerp(dB, cB, t0)), b1 = off(lerp(dB, cB, t1));
          if (sx > 0) m.addQuad(a1, b1, b0, a0, 16, col, [sx, 0.3, 0]);
          else m.addQuad(a0, b0, b1, a1, 16, col, [sx, 0.3, 0]);
        };
        band(0.30, 0.52, B2.jetYellow);
        band(0.56, 0.66, B2.jetWhite);
        // rub rail at deck edge
        const rA = off(dA), rB = off(dB);
        if (sx > 0) m.addQuad([rA[0] + sx * 0.006, rA[1] - 0.025, rA[2]], [rB[0] + sx * 0.006, rB[1] - 0.025, rB[2]], [rB[0] + sx * 0.006, rB[1], rB[2]], [rA[0] + sx * 0.006, rA[1], rA[2]], 16, PAL.black, [sx, 0, 0]);
        else m.addQuad([rA[0] + sx * 0.006, rA[1], rA[2]], [rB[0] + sx * 0.006, rB[1], rB[2]], [rB[0] + sx * 0.006, rB[1] - 0.025, rB[2]], [rA[0] + sx * 0.006, rA[1] - 0.025, rA[2]], 16, PAL.black, [sx, 0, 0]);
      }
      // deck
      m.addQuad([-a[1], a[3], a[0]], [-b[1], b[3], b[0]], [b[1], b[3], b[0]], [a[1], a[3], a[0]], 16, B2.jetWhite, [0, 1, 0]);
    }
    // stern cap
    {
      const s = js[0];
      m.addQuad([s[1], s[3], s[0]], [-s[1], s[3], s[0]], [-s[2], s[4], s[0]], [s[2], s[4], s[0]], 16, B2.jetTeal, [0, 0, -1]);
      m.addTri([s[2], s[4], s[0]], [-s[2], s[4], s[0]], [0, s[5], s[0]], 16, B2.jetWhite, [0, 0, -1], [0, 0, -1], [0, 0, -1]);
      // rear grab handle + boarding step
      m.addStrut([-0.12, 0.84, s[0] - 0.03], [0.12, 0.84, s[0] - 0.03], 0.03, 0.03, 16, PAL.black);
      addBoxNoBot(m, -0.16, 0.66, s[0] - 0.10, 0.16, 0.69, s[0] - 0.01, 16, PAL.rubber);
    }
    // rear jet nozzle
    m.addCylinderAxis([0, 0.60, -1.98], [0, 0.60, -2.10], 0.075, 0.065, 8, 16, PAL.black, false, false, false);
    m.addCylinderAxis([0, 0.60, -2.10], [0, 0.585, -2.17], 0.06, 0.05, 8, 16, B1.trailerDk, false, false, true);
    // side sponsons
    for (const sx of [-1, 1]) {
      m.addStrut([sx * 0.30, 0.66, -1.92], [sx * 0.33, 0.64, -1.50], 0.05, 0.06, 16, B2.jetYellow);
    }
    // footwells: dark traction pads either side of the seat
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.13 : -0.29, x1 = sx > 0 ? 0.29 : -0.13;
      m.addQuad([x0, 0.826, -1.86], [x1, 0.826, -1.86], [x1, 0.846, -0.60], [x0, 0.846, -0.60], 16, PAL.rubber, [0, 1, 0]);
    }
    // sculpted dark seat: long saddle with raised rear hump
    addBoxNoBot(m, -0.125, 0.82, -1.80, 0.125, 0.98, -0.62, 16, B2.jetSeat);
    m.addFrustum(-0.125, 0.125, -1.80, -0.62, 0.98, -0.10, 0.10, -1.78, -0.64, 1.02, 16, B2.jetSeatLt, true, false);
    addBoxNoBot(m, -0.11, 1.00, -1.80, 0.11, 1.10, -1.58, 16, B2.jetSeat); // rear backrest hump
    m.addQuad([-0.10, 1.021, -1.70], [0.10, 1.021, -1.70], [0.10, 1.021, -0.70], [-0.10, 1.021, -0.70], 16, B2.jetTealDk, [0, 1, 0]);
    // front hood cowl rising to the bow
    m.addFrustum(-0.20, 0.20, -0.62, 0.10, 0.86, -0.15, 0.15, -0.56, -0.02, 1.02, 16, B2.jetTeal, true, false);
    m.addQuad([-0.15, 1.02, -0.02], [0.15, 1.02, -0.02], [0.06, 0.99, 0.30], [-0.06, 0.99, 0.30], 16, B2.jetTeal);
    for (const sx of [-1, 1]) {
      m.addQuad([sx * 0.20, 0.86, -0.62], [sx * 0.24, 0.90, 0.22], [sx * 0.06, 0.99, 0.30], [sx * 0.15, 1.02, -0.02], 16, B2.jetTeal);
      // yellow hood accent stripe
      m.addQuad([sx * 0.10, 1.024, -0.50], [sx * 0.14, 1.024, -0.50], [sx * 0.05, 0.994, 0.26], [sx * 0.02, 0.994, 0.26], 16, B2.jetYellow, [0, 1, 0]);
    }
    // steering column + angled handlebars
    m.addStrut([0, 1.00, -0.50], [0, 1.22, -0.62], 0.07, 0.06, 16, B2.jetSeat);
    m.addStrut([-0.26, 1.20, -0.66], [0.26, 1.20, -0.66], 0.035, 0.035, 16, PAL.chrome);
    for (const sx of [-1, 1]) {
      m.addCylinderAxis([sx * 0.20, 1.20, -0.66], [sx * 0.30, 1.19, -0.70], 0.03, 0.03, 6, 16, PAL.black, false, false, true);
      // mirror stalks
      m.addStrut([sx * 0.22, 1.21, -0.64], [sx * 0.30, 1.32, -0.58], 0.015, 0.015, 16, PAL.black);
      addBoxNoBot(m, sx * 0.30 - 0.035, 1.30, -0.60, sx * 0.30 + 0.035, 1.36, -0.56, 16, PAL.black);
    }
    // gauge pod
    addBoxNoBot(m, -0.05, 1.20, -0.58, 0.05, 1.26, -0.52, 16, PAL.dashDark);
    // bow tow eye + strap to the winch
    m.addQuad([-0.03, 0.93, 0.36], [0.03, 0.93, 0.36], [0.03, 0.93, 0.30], [-0.03, 0.93, 0.30], 16, PAL.chrome, [0, 1, 0]);
    m.addStrut([0, 0.92, 0.36], [0, 0.80, -0.40], 0.018, 0.012, 16, PAL.amber);
    // stern tie-down straps
    for (const sx of [-1, 1]) {
      m.addStrut([sx * 0.28, 0.76, -1.94], [sx * 0.38, 0.44, trZ0 + 0.02], 0.022, 0.01, 16, PAL.amber);
    }
    return recenterZ(m);
  }

  // =========================================================================
  // 2. NYC GARBAGE TRUCK — white/forest-green cab-over, ribbed compactor, rear hopper
  // =========================================================================
  function buildGarbageTruckSafeMax(paint) {
    const m = new CabMeshBuilder();
    const P = paintOf(paint, B2.sanGreen);
    const T = tint(P, 1.22, 0.04);
    const D = tint(P, 0.70);
    const W = B2.sanWhite;
    const segs = 10;
    const rW = 0.30;
    const wzF = 1.30, wzR = -1.05;
    const cy = wheelCenterY(rW, segs);

    addBoxNoBot(m, -0.44, 0.14, -2.10, 0.44, 0.38, 2.00, 16, PAL.rubber);
    // lower chassis skirt — narrowed to x ±0.44 inside each wheel zone so the skirt
    // stays inboard of the tire inner faces (|x| 0.47) on both sides, front and rear.
    const skirtSegs = [[-2.12, -1.39, 0.62], [-1.39, -0.71, 0.44], [-0.71, 0.96, 0.62], [0.96, 1.64, 0.44], [1.64, 2.02, 0.62]];
    for (const [sz0, sz1, shw] of skirtSegs) addBoxNoBot(m, -shw, 0.36, sz0, shw, 0.52, sz1, 16, PAL.bumper);

    // Cab-over cab (white) — lower band split so both side skins open above the front
    // wheels (arch crown at y ≈ 0.605); upper cab starts at y 0.62, clear of the tire top (0.585).
    addBoxNoBot(m, -0.62, 0.62, 1.02, 0.62, 1.92, 2.04, 16, W);
    addBoxNoBot(m, -0.62, 0.52, 1.64, 0.62, 0.62, 2.04, 16, W);
    // big flat windshield + side glass
    addBoxNoBot(m, -0.55, 1.22, 2.035, -0.02, 1.80, 2.055, 16, PAL.glass);
    addBoxNoBot(m,  0.02, 1.22, 2.035,  0.55, 1.80, 2.055, 16, PAL.glass);
    addBoxNoBot(m, -0.025, 1.20, 2.035, 0.025, 1.82, 2.058, 16, W);
    // green band under windshield
    addBoxNoBot(m, -0.62, 1.04, 2.035, 0.62, 1.18, 2.05, 16, P);
    addBoxNoBot(m, -0.63, 1.92, 1.00, 0.63, 1.98, 2.05, 16, W);
    for (const sx of [-1, 1]) {
      sideStrip(m, sx, sx * 0.625, 1.22, 1.80, 1.14, 1.96, PAL.glass);
      sideStrip(m, sx, sx * 0.626, 1.22, 1.80, 1.52, 1.55, W);
      sideStrip(m, sx, sx * 0.624, 0.56, 1.86, 1.06, 1.075, B2.sanGreenDk);
      sideStrip(m, sx, sx * 0.624, 1.04, 1.18, 1.02, 2.03, P);
      const hx0 = sx > 0 ? 0.62 : -0.65, hx1 = sx > 0 ? 0.65 : -0.62;
      addBoxNoBot(m, hx0, 1.06, 1.16, hx1, 1.10, 1.30, 16, PAL.chrome);
      // mirrors
      addBoxNoBot(m, sx > 0 ? 0.62 : -0.80, 1.66, 1.88, sx > 0 ? 0.80 : -0.62, 1.70, 1.94, 16, PAL.black);
      addBoxNoBot(m, sx > 0 ? 0.74 : -0.86, 1.34, 1.84, sx > 0 ? 0.86 : -0.74, 1.78, 1.96, 16, PAL.black);
      addBoxNoBot(m, sx > 0 ? 0.752 : -0.852, 1.36, 1.832, sx > 0 ? 0.852 : -0.752, 1.76, 1.846, 16, PAL.mirrorFace);
      // cab step — moved ahead of the front wheel (tire front edge z 1.60) so it no longer passes through the tire
      addBoxNoBot(m, sx > 0 ? 0.62 : -0.70, 0.34, 1.66, sx > 0 ? 0.70 : -0.62, 0.40, 2.02, 16, PAL.chrome);
    }
    // amber roof beacons
    for (const sx of [-1, 1]) {
      m.addCylinderAxis([sx * 0.40, 1.98, 1.86], [sx * 0.40, 2.02, 1.86], 0.075, 0.075, 8, 16, PAL.black, false, true, false);
      m.addCylinderAxis([sx * 0.40, 2.02, 1.86], [sx * 0.40, 2.12, 1.86], 0.065, 0.05, 8, 17, B1.lightAmber, false, false, true);
    }

    // Front: bold chrome grille + heavy bumper
    addBoxNoBot(m, -0.68, 0.20, 2.04, 0.68, 0.44, 2.22, 16, PAL.chrome);
    addBoxNoBot(m, -0.58, 0.15, 2.06, 0.58, 0.21, 2.18, 16, PAL.rubber);
    addBoxNoBot(m, -0.34, 0.50, 2.035, 0.34, 1.00, 2.065, 16, PAL.grilleDark);
    for (const gx of [-0.27, -0.18, -0.09, 0.0, 0.09, 0.18, 0.27]) {
      addBoxNoBot(m, gx - 0.016, 0.52, 2.06, gx + 0.016, 0.98, 2.085, 16, PAL.chrome);
    }
    addBoxNoBot(m, -0.36, 1.00, 2.03, 0.36, 1.04, 2.075, 16, PAL.chrome);
    m.addQuad([-0.11, 0.25, 2.232], [0.11, 0.25, 2.232], [0.11, 0.36, 2.232], [-0.11, 0.36, 2.232], 16, PAL.plate, [0, 0, 1]);
    for (const sx of [-1, 1]) {
      const cx = sx * 0.48;
      addCylZ(m, cx, 0.78, 2.03, 2.08, 0.11, 10, 16, PAL.chrome, false, false);
      addDiscZ(m, cx, 0.78, 2.082, 0.09, 10, 17, PAL.headlight, true);
      addBoxNoBot(m, cx - 0.08, 0.52, 2.035, cx + 0.08, 0.62, 2.065, 17, B1.lightAmber);
    }

    // Compactor box body (forest green) with horizontal ribs
    const bZ0 = -1.62, bZ1 = 0.98;
    addBoxNoBot(m, -0.66, 0.52, bZ0, 0.66, 2.02, bZ1, 16, P);
    addBoxNoBot(m, -0.67, 2.02, bZ0, 0.67, 2.08, bZ1, 16, T);
    for (const sx of [-1, 1]) {
      for (let y = 0.66; y < 1.96; y += 0.16) {
        const x0 = sx > 0 ? 0.66 : -0.69, x1 = sx > 0 ? 0.69 : -0.66;
        addBoxNoBot(m, x0, y, bZ0 + 0.04, x1, y + 0.045, bZ1 - 0.04, 16, D);
      }
      // white sanitation stripe
      sideStrip(m, sx, sx * 0.692, 1.22, 1.34, bZ0 + 0.02, bZ1 - 0.02, W);
      // side access door
      sideStrip(m, sx, sx * 0.693, 0.60, 1.16, 0.30, 0.86, D);
    }
    // roof ribs
    for (let z = bZ0 + 0.12; z < bZ1 - 0.08; z += 0.30) {
      addBoxNoBot(m, -0.62, 2.08, z, 0.62, 2.11, z + 0.05, 16, D);
    }

    // Rear hopper: angled open loading scoop behind the body
    // hopper side walls flare back and down
    const hZ0 = -2.30, hZ1 = bZ0;
    for (const sx of [-1, 1]) {
      const xo = sx * 0.66, xi = sx * 0.60;
      // outer side panel, top edge sloping down toward rear
      if (sx > 0) {
        m.addQuad([xo, 0.62, hZ1], [xo, 0.50, hZ0], [xo, 1.62, hZ0], [xo, 2.02, hZ1], 16, P, [1, 0, 0]);
        m.addQuad([xi, 2.02, hZ1], [xi, 1.62, hZ0], [xi, 0.50, hZ0], [xi, 0.62, hZ1], 16, D, [-1, 0, 0]);
        m.addQuad([xi, 2.02, hZ1], [xo, 2.02, hZ1], [xo, 1.62, hZ0], [xi, 1.62, hZ0], 16, T, [0, 1, 0]);
      } else {
        m.addQuad([xo, 2.02, hZ1], [xo, 1.62, hZ0], [xo, 0.50, hZ0], [xo, 0.62, hZ1], 16, P, [-1, 0, 0]);
        m.addQuad([xi, 0.62, hZ1], [xi, 0.50, hZ0], [xi, 1.62, hZ0], [xi, 2.02, hZ1], 16, D, [1, 0, 0]);
        m.addQuad([xo, 2.02, hZ1], [xi, 2.02, hZ1], [xi, 1.62, hZ0], [xo, 1.62, hZ0], 16, T, [0, 1, 0]);
      }
    }
    // hopper floor sloping down to the rear lip, and rear sill
    m.addQuad([-0.60, 0.62, hZ1], [0.60, 0.62, hZ1], [0.60, 0.50, hZ0], [-0.60, 0.50, hZ0], 16, PAL.bumper, [0, 1, 0]);
    // rear of the hopper is OPEN (loading scoop): only a low tailgate sill closes the bottom
    m.addQuad([-0.66, 0.50, hZ0], [0.66, 0.50, hZ0], [0.66, 0.92, hZ0], [-0.66, 0.92, hZ0], 16, D, [0, 0, -1]);
    m.addQuad([0.60, 0.92, hZ0 + 0.01], [-0.60, 0.92, hZ0 + 0.01], [-0.60, 0.92, hZ0 - 0.10], [0.60, 0.92, hZ0 - 0.10], 16, PAL.bumper, [0, 1, 0]);
    // open hopper interior back wall (packer panel) visible from rear
    m.addQuad([0.60, 0.64, hZ1 - 0.01], [-0.60, 0.64, hZ1 - 0.01], [-0.60, 1.98, hZ1 - 0.01], [0.60, 1.98, hZ1 - 0.01], 16, B1.alumDk, [0, 0, -1]);
    // rear loading lip (yellow/black hazard edge)
    addBoxNoBot(m, -0.68, 0.46, hZ0 - 0.06, 0.68, 0.56, hZ0 + 0.02, 16, PAL.amber);
    // hydraulic arms on each side of the hopper
    for (const sx of [-1, 1]) {
      m.addStrut([sx * 0.70, 1.90, hZ1 + 0.10], [sx * 0.70, 1.30, hZ0 + 0.12], 0.06, 0.06, 16, PAL.chrome);
      m.addStrut([sx * 0.70, 1.62, hZ1 - 0.10], [sx * 0.70, 1.42, hZ0 + 0.20], 0.035, 0.035, 16, PAL.alloy);
      addBoxNoBot(m, sx * 0.70 - 0.04, 1.84, hZ1 + 0.04, sx * 0.70 + 0.04, 1.98, hZ1 + 0.16, 16, PAL.black);
      // rear warning lamps on hopper top corners
      addBoxNoBot(m, sx > 0 ? 0.50 : -0.64, 1.50, hZ0 - 0.005, sx > 0 ? 0.64 : -0.50, 1.62, hZ0 + 0.03, 17, B1.lightAmber);
      const x0 = sx > 0 ? 0.50 : -0.64, x1 = sx > 0 ? 0.64 : -0.50;
      m.addQuad([x1, 0.70, hZ0 - 0.012], [x0, 0.70, hZ0 - 0.012], [x0, 0.92, hZ0 - 0.012], [x1, 0.92, hZ0 - 0.012], 17, PAL.taillight, [0, 0, -1]);
    }
    // rear step
    addBoxNoBot(m, -0.50, 0.30, hZ0 - 0.14, 0.50, 0.36, hZ0 - 0.02, 16, PAL.chrome);

    for (const sx of [-1, 1]) {
      for (const wz of [wzF, wzR]) {
        // wheel-well liner kept inboard of the tire inner face (0.47) and raised to back the opened cab arch
        addBoxNoBot(m, sx > 0 ? 0.34 : -0.45, 0.16, wz - 0.36, sx > 0 ? 0.45 : -0.34, wz == wzF ? 0.63 : 0.58, wz + 0.36, 16, PAL.wheelWell);
        addArchSM(m, sx, wz, cy, rW + 0.02, sx * 0.615, sx * 0.66, PAL.bumper, 6);
      }
    }
    addWheelsAt(m, [-0.57, 0.57], [wzF, wzR], rW, 0.10, segs, 6);
    return recenterZ(m);
  }

  // =========================================================================
  // 3. FOOD / TACO TRUCK — vibrant step-van, open side serving counter, rooftop taco sign
  // =========================================================================
  function buildFoodTruckSafeMax(paint) {
    const m = new CabMeshBuilder();
    const P = paintOf(paint, B2.tacoOrange);
    const T = tint(P, 1.12, 0.03);
    const D = tint(P, 0.72);
    const segs = 12;
    const rW = 0.25;
    const wzF = 1.08, wzR = -0.98;
    const cy = wheelCenterY(rW, segs);

    addBoxNoBot(m, -0.42, 0.12, -1.74, 0.42, 0.32, 1.70, 16, PAL.rubber);
    addBoxNoBot(m, -0.62, 0.32, -1.78, 0.62, 1.50, 1.74, 16, P);
    m.addFrustum(-0.62, 0.62, -1.78, 1.74, 1.50, -0.50, 0.50, -1.70, 1.66, 1.66, 16, P, true, false);
    addBoxNoBot(m, -0.50, 1.64, -1.70, 0.50, 1.68, 1.66, 16, T);
    // teal belt stripe + yellow pinstripe
    for (const sx of [-1, 1]) {
      sideStrip(m, sx, sx * 0.624, 0.56, 0.70, -1.77, 1.73, B2.tacoTeal);
      sideStrip(m, sx, sx * 0.624, 0.48, 0.52, -1.77, 1.73, B2.tacoYellow);
    }
    addBoxNoBot(m, -0.62, 0.56, 1.74, 0.62, 0.70, 1.746, 16, B2.tacoTeal);
    addBoxNoBot(m, -0.62, 0.48, 1.74, 0.62, 0.52, 1.746, 16, B2.tacoYellow);

    // windshield + cab windows
    addBoxNoBot(m, -0.54, 1.04, 1.74, 0.54, 1.46, 1.755, 16, PAL.glass);
    addBoxNoBot(m, -0.015, 1.04, 1.74, 0.015, 1.46, 1.758, 16, P);
    for (const sx of [-1, 1]) {
      sideStrip(m, sx, sx * 0.624, 1.04, 1.44, 1.14, 1.68, PAL.glass);
      sideStrip(m, sx, sx * 0.624, 0.40, 1.46, 0.64, 0.652, D);
      sideStrip(m, sx, sx * 0.624, 0.40, 1.46, 1.08, 1.092, D);
      sideStrip(m, sx, sx * 0.626, 1.04, 1.40, 0.68, 1.04, PAL.glass);
      const hx0 = sx > 0 ? 0.624 : -0.644, hx1 = sx > 0 ? 0.644 : -0.624;
      addBoxNoBot(m, hx0, 0.92, 0.70, hx1, 0.95, 0.80, 16, PAL.chrome);
      addBoxNoBot(m, sx > 0 ? 0.62 : -0.76, 1.32, 1.54, sx > 0 ? 0.76 : -0.62, 1.36, 1.60, 16, PAL.black);
      addBoxNoBot(m, sx > 0 ? 0.72 : -0.80, 1.16, 1.50, sx > 0 ? 0.80 : -0.72, 1.46, 1.62, 16, PAL.black);
    }

    // Open serving window on +X: dark interior, propped-up hatch, counter shelf
    sideStrip(m, 1, 0.625, 0.96, 1.46, -1.40, -0.12, PAL.chrome);
    sideStrip(m, 1, 0.628, 1.00, 1.42, -1.36, -0.16, PAL.dashDark);
    // hatch lid propped open upward/outward
    m.addQuad([0.62, 1.46, -0.12], [0.62, 1.46, -1.40], [0.98, 1.78, -1.40], [0.98, 1.78, -0.12], 16, T);
    m.addQuad([0.98, 1.78, -0.12], [0.98, 1.78, -1.40], [0.98, 1.74, -1.40], [0.98, 1.74, -0.12], 16, B2.tacoTeal, [1, 0, 0]);
    // counter shelf
    addBoxNoBot(m, 0.62, 0.92, -1.44, 0.92, 0.97, -0.08, 16, PAL.chrome);
    addBoxNoBot(m, 0.88, 0.80, -1.42, 0.92, 0.92, -1.36, 16, PAL.chrome);
    addBoxNoBot(m, 0.88, 0.80, -0.16, 0.92, 0.92, -0.10, 16, PAL.chrome);
    // little condiment bottles on the counter
    for (const [cz, col] of [[-1.20, B2.tomato], [-1.08, B2.tacoYellow], [-0.96, B2.lettuce]]) {
      addBoxNoBot(m, 0.74, 0.97, cz - 0.035, 0.81, 1.10, cz + 0.035, 16, col);
    }
    // striped awning above the hatch (teal / white)
    for (let i = 0; i < 8; i++) {
      const za = -1.50 + (i / 8) * 1.48;
      const zb = -1.50 + ((i + 1) / 8) * 1.48;
      const col = i % 2 ? PAL.white : B2.tacoTeal;
      m.addQuad([0.62, 1.62, zb], [0.62, 1.62, za], [1.04, 1.50, za], [1.04, 1.50, zb], 16, col);
      m.addQuad([1.04, 1.50, zb], [1.04, 1.50, za], [1.04, 1.41, za], [1.04, 1.41, zb], 16, col, [1, 0, 0]);
    }
    // menu board on -X flank
    sideStrip(m, -1, -0.625, 0.80, 1.42, -1.46, -0.10, PAL.white);
    sideStrip(m, -1, -0.628, 1.30, 1.38, -1.40, -0.16, B2.tacoTeal);
    for (let r = 0; r < 4; r++) {
      const y = 0.88 + r * 0.10;
      sideStrip(m, -1, -0.629, y, y + 0.035, -1.38, -0.70, B2.meat);
      sideStrip(m, -1, -0.629, y, y + 0.035, -0.58, -0.20, B2.tomato);
    }

    // Front bumper, grille, headlights
    addBoxNoBot(m, -0.64, 0.20, 1.74, 0.64, 0.36, 1.88, 16, PAL.chrome);
    addBoxNoBot(m, -0.26, 0.40, 1.74, 0.26, 0.54, 1.765, 16, PAL.grilleDark);
    for (const gy of [0.44, 0.49]) addBoxNoBot(m, -0.24, gy - 0.008, 1.762, 0.24, gy + 0.008, 1.776, 16, PAL.chrome);
    m.addQuad([-0.11, 0.22, 1.892], [0.11, 0.22, 1.892], [0.11, 0.32, 1.892], [-0.11, 0.32, 1.892], 16, PAL.plate, [0, 0, 1]);
    for (const sx of [-1, 1]) {
      addCylZ(m, sx * 0.45, 0.46, 1.74, 1.785, 0.09, 10, 16, PAL.chrome, false, false);
      addDiscZ(m, sx * 0.45, 0.46, 1.787, 0.072, 10, 17, PAL.headlight, true);
    }
    // rear doors + chrome step bumper
    addBoxNoBot(m, -0.52, 0.40, -1.795, -0.01, 1.44, -1.782, 16, D);
    addBoxNoBot(m,  0.01, 0.40, -1.795,  0.52, 1.44, -1.782, 16, D);
    addBoxNoBot(m, -0.42, 1.04, -1.802, -0.08, 1.34, -1.794, 16, PAL.glassDark);
    addBoxNoBot(m,  0.08, 1.04, -1.802,  0.42, 1.34, -1.794, 16, PAL.glassDark);
    addBoxNoBot(m, -0.62, 0.18, -1.92, 0.62, 0.32, -1.78, 16, PAL.chrome);
    addBoxNoBot(m, -0.26, 0.32, -1.90, 0.26, 0.36, -1.78, 16, PAL.alloy);
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.52 : -0.60, x1 = sx > 0 ? 0.60 : -0.52;
      addBoxNoBot(m, x0, 0.46, -1.796, x1, 0.72, -1.782, 17, PAL.taillight);
    }

    // Rooftop folded golden hard-shell taco sign, lengthwise along Z (front-to-back).
    // Side / 3/4 view sees the crescent half-moon: bottom spine rises toward both ends,
    // top rim stays level, two shell halves open upward into a V/U pocket.
    const rz = -0.30;
    const roofY = 1.68;
    const halfLen = 0.72;
    const yBot = 1.82;
    const rimY = 2.30;
    const endLift = 0.32;
    const shellGold = [0.96, 0.70, 0.14, 2];
    const shellToast = [0.68, 0.42, 0.10, 2];
    const shellRim = [0.84, 0.54, 0.12, 2];
    const shellIn = [0.88, 0.60, 0.18, 2];
    const beef = [0.34, 0.17, 0.08, 2];
    const lettuce = [0.26, 0.72, 0.14, 2];
    const lettuceDk = [0.16, 0.52, 0.10, 2];
    const tomato = [0.90, 0.10, 0.07, 2];
    const cheese = [0.98, 0.42, 0.04, 2];
    const strutDk = [0.10, 0.10, 0.12, 2];

    // Left rim -> bottom spine -> right rim. h = 0 at spine, h = 1 at rim.
    const outerP = [
      [-0.34, 1.00], [-0.29, 0.56], [-0.16, 0.16], [0.00, 0.00],
      [0.16, 0.16], [0.29, 0.56], [0.34, 1.00],
    ];
    const innerP = [
      [-0.285, 1.00], [-0.235, 0.58], [-0.115, 0.24], [0.00, 0.11],
      [0.115, 0.24], [0.235, 0.58], [0.285, 1.00],
    ];
    const NS = 6;
    const stations = [];
    for (let i = 0; i <= NS; i++) {
      const s = -1 + (2 * i) / NS;
      const lift = endLift * s * s;
      const bottomY = yBot + lift;
      const height = rimY - bottomY;
      const xScale = 1 - 0.14 * s * s;
      const z = rz + s * halfLen;
      const map = (prof) => prof.map(([x, h]) => [x * xScale, bottomY + h * height, z]);
      stations.push({ outer: map(outerP), inner: map(innerP) });
    }

    for (let i = 0; i < NS; i++) {
      const A = stations[i], B = stations[i + 1];
      for (let k = 0; k < outerP.length - 1; k++) {
        const spine = (k === 2 || k === 3);
        m.addQuad(A.outer[k], A.outer[k + 1], B.outer[k + 1], B.outer[k], 16, spine ? shellToast : shellGold);
        m.addQuad(A.inner[k], B.inner[k], B.inner[k + 1], A.inner[k + 1], 16, shellIn);
      }
      m.addQuad(A.outer[0], B.outer[0], B.inner[0], A.inner[0], 16, shellRim);
      const last = outerP.length - 1;
      m.addQuad(A.inner[last], B.inner[last], B.outer[last], A.outer[last], 16, shellRim);
    }
    const capRing = (st, front) => {
      for (let k = 0; k < outerP.length - 1; k++) {
        const o0 = st.outer[k], o1 = st.outer[k + 1];
        const n0 = st.inner[k], n1 = st.inner[k + 1];
        if (front) m.addQuad(o0, n0, n1, o1, 16, shellToast);
        else m.addQuad(o1, n1, n0, o0, 16, shellToast);
      }
    };
    capRing(stations[NS], true);
    capRing(stations[0], false);

    // Two short dark struts from the roof up into the curved spine.
    for (const s of [-0.40, 0.40]) {
      const z = rz + s * halfLen;
      const bottomY = yBot + endLift * s * s;
      addBoxNoBot(m, -0.026, roofY, z - 0.026, 0.026, bottomY + 0.015, z + 0.026, 16, strutDk);
    }

    // Beef strip low inside the pocket, kept in the deep middle so it cannot poke through the raised ends.
    addBoxNoBot(m, -0.065, yBot + 0.20, rz - 0.30, 0.065, rimY + 0.025, rz + 0.42, 16, beef);

    // Lettuce chunks along the crest, separated so each reads as a chunk peeking above the rim.
    const lettuceBits = [
      [-0.40, -0.04, 0.075, 0.12, false],
      [-0.16, 0.05, 0.070, 0.15, true],
      [0.08, -0.05, 0.075, 0.13, false],
      [0.32, 0.04, 0.070, 0.11, true],
    ];
    for (const [sz, sx, hw, rise, dark] of lettuceBits) {
      const z = rz + sz;
      addBoxNoBot(m, sx - hw, rimY - 0.08, z - 0.055, sx + hw, rimY + rise, z + 0.055, 16, dark ? lettuceDk : lettuce);
    }

    // Bright-red tomato cubes peeking between the lettuce.
    for (const [sz, sx, rise] of [[-0.28, 0.11, 0.10], [0.00, 0.12, 0.11], [0.22, 0.10, 0.09]]) {
      const z = rz + sz;
      addBoxNoBot(m, sx - 0.040, rimY - 0.03, z - 0.038, sx + 0.040, rimY + rise, z + 0.038, 16, tomato);
    }
    // Warm orange-gold cheese bits.
    for (const [sz, sx, rise] of [[-0.46, 0.06, 0.06], [-0.06, 0.07, 0.07], [0.42, -0.05, 0.055]]) {
      const z = rz + sz;
      addBoxNoBot(m, sx - 0.026, rimY - 0.02, z - 0.048, sx + 0.026, rimY + rise, z + 0.048, 16, cheese);
    }

    for (const sx of [-1, 1]) {
      for (const wz of [wzF, wzR]) {
        addBoxNoBot(m, sx > 0 ? 0.32 : -0.46, 0.14, wz - 0.30, sx > 0 ? 0.46 : -0.32, 0.50, wz + 0.30, 16, PAL.wheelWell);
        addArchSM(m, sx, wz, cy, rW + 0.02, sx * 0.615, sx * 0.655, B2.tacoTeal, 6);
      }
    }
    addWheelsAt(m, [-0.56, 0.56], [wzF, wzR], rW, 0.085, segs, 5);
    return recenterZ(m);
  }

  // Rear-facing spare tire (cylinder along Z) with spoked face.
  function addSpareZ(m, cx, cy, czRear, depth, r, segs, spokes) {
    const z0 = czRear, z1 = czRear + depth;
    m.addCylinderAxis([cx, cy, z0], [cx, cy, z1], r, r, segs, 16, PAL.tire, true, false, false);
    const rRim = r * 0.62, rHub = r * 0.22;
    const zf = z0 - 0.004;
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
      const p = (a, rr, z) => [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, z];
      m.addQuad(p(a1, r, z0), p(a0, r, z0), p(a0, rRim, z0), p(a1, rRim, z0), 16, PAL.tire, [0, 0, -1]);
      m.addQuad(p(a1, rRim, z0), p(a0, rRim, z0), p(a0, rRim * 0.94, zf), p(a1, rRim * 0.94, zf), 16, PAL.alloy);
      m.addTri([cx, cy, zf], p(a1, rRim * 0.94, zf), p(a0, rRim * 0.94, zf), 16, PAL.grilleDark, [0, 0, -1], [0, 0, -1], [0, 0, -1]);
    }
    const xs = zf - 0.006;
    for (let k = 0; k < spokes; k++) {
      const a = -Math.PI / 2 + k * (Math.PI * 2 / spokes);
      const ca = Math.cos(a), sa = Math.sin(a);
      const tx = -sa, ty = ca;
      const wHub = r * 0.07, wTip = r * 0.13;
      const q = (rr, w, s) => [cx + ca * rr + tx * w * s, cy + sa * rr + ty * w * s, xs];
      m.addQuad(q(rHub, wHub, 1), q(r * 0.56, wTip, 1), q(r * 0.56, wTip, -1), q(rHub, wHub, -1), 16, PAL.chrome, [0, 0, -1]);
    }
    m.addCylinderAxis([cx, cy, xs - 0.012], [cx, cy, zf], rHub, rHub, 8, 16, PAL.chrome, false, true, false);
  }

  // =========================================================================
  // 4. URBAN SUV 4x4 — boxy forest-green 4x4, cladding, roof rack, tailgate spare
  // =========================================================================
  function buildSuvSafeMax(paint) {
    const m = new CabMeshBuilder();
    const P = paintOf(paint, B2.suvGreen);
    const T = tint(P, 1.22, 0.04);
    const D = tint(P, 0.70);
    const segs = 10;
    const rW = 0.28;
    const wzF = 1.12, wzR = -1.02;
    const cy = wheelCenterY(rW, segs);

    addBoxNoBot(m, -0.40, 0.16, -1.70, 0.40, 0.36, 1.78, 16, PAL.rubber);
    // skid plate under the nose
    addBoxNoBot(m, -0.34, 0.20, 1.62, 0.34, 0.30, 1.92, 16, PAL.alloy);

    // Lower body
    addBoxNoBot(m, -0.62, 0.40, -1.78, 0.62, 0.92, 1.86, 16, P);
    // hood, slightly crowned, dropping to the nose
    m.addQuad([-0.58, 0.98, 0.92], [0.58, 0.98, 0.92], [0.56, 0.92, 1.86], [-0.56, 0.92, 1.86], 16, P);
    m.addQuad([-0.62, 0.92, 1.86], [0.62, 0.92, 1.86], [0.56, 0.92, 1.86], [-0.56, 0.92, 1.86], 16, P);
    for (const sx of [-1, 1]) {
      m.addQuad([sx * 0.62, 0.92, 0.92], [sx * 0.62, 0.92, 1.86], [sx * 0.56, 0.92, 1.86], [sx * 0.58, 0.98, 0.92], 16, P);
      // hood side filler from body top 0.92
    }
    m.addQuad([-0.62, 0.92, 0.92], [0.62, 0.92, 0.92], [0.58, 0.98, 0.92], [-0.58, 0.98, 0.92], 16, P, [0, 0, -1]);

    // Greenhouse: upright boxy cabin
    m.addFrustum(-0.60, 0.60, -1.74, 0.90, 0.92, -0.56, 0.56, -1.70, 0.62, 1.62, 16, B2.privacy, true, true);
    // roof
    m.addFrustum(-0.57, 0.57, -1.71, 0.64, 1.61, -0.54, 0.54, -1.68, 0.60, 1.68, 16, P, false, false);
    for (const sx of [-1, 1]) {
      m.addStrut([sx * 0.605, 0.93, 0.89], [sx * 0.565, 1.61, 0.625], 0.06, 0.05, 16, P); // A
      m.addStrut([sx * 0.605, 0.93, -0.10], [sx * 0.565, 1.61, -0.10], 0.05, 0.045, 16, P); // B
      m.addStrut([sx * 0.605, 0.93, -0.95], [sx * 0.565, 1.61, -0.95], 0.05, 0.045, 16, P); // C
      m.addStrut([sx * 0.605, 0.93, -1.73], [sx * 0.565, 1.61, -1.695], 0.06, 0.05, 16, P); // D
      // beltline trim
      sideStrip(m, sx, sx * 0.623, 0.90, 0.935, -1.76, 0.90, PAL.black);
      // door seams + handles
      sideStrip(m, sx, sx * 0.623, 0.46, 0.90, -0.12, -0.105, D);
      sideStrip(m, sx, sx * 0.623, 0.46, 0.90, 0.8825, 0.8975, D);
      sideStrip(m, sx, sx * 0.623, 0.46, 0.90, -0.98, -0.965, D);
      sideStrip(m, sx, sx * 0.626, 0.82, 0.855, 0.10, 0.24, PAL.chrome);
      sideStrip(m, sx, sx * 0.626, 0.82, 0.855, -0.80, -0.66, PAL.chrome);
      // mirrors
      addBoxNoBot(m, sx > 0 ? 0.60 : -0.78, 1.00, 0.66, sx > 0 ? 0.78 : -0.60, 1.04, 0.72, 16, PAL.black);
      addBoxNoBot(m, sx > 0 ? 0.72 : -0.84, 0.94, 0.60, sx > 0 ? 0.84 : -0.72, 1.16, 0.74, 16, PAL.black);
      m.addQuad([sx > 0 ? 0.73 : -0.83, 0.96, 0.592], [sx > 0 ? 0.83 : -0.73, 0.96, 0.592], [sx > 0 ? 0.83 : -0.73, 1.14, 0.592], [sx > 0 ? 0.73 : -0.83, 1.14, 0.592], 16, PAL.mirrorFace, [0, 0, -1]);
      // black wheel-arch cladding + rocker cladding
      sideStrip(m, sx, sx * 0.626, 0.40, 0.50, -1.77, 1.85, B2.cladding);
      addBoxNoBot(m, sx > 0 ? 0.62 : -0.68, 0.36, -1.76, sx > 0 ? 0.68 : -0.62, 0.46, 1.84, 16, B2.cladding);
      // side steps
      addBoxNoBot(m, sx > 0 ? 0.62 : -0.74, 0.30, -0.90, sx > 0 ? 0.74 : -0.62, 0.35, 0.80, 16, PAL.black);
    }

    // Roof luggage rack: side rails + crossbars
    for (const sx of [-1, 1]) {
      addBoxNoBot(m, sx * 0.46 - 0.025, 1.68, -1.56, sx * 0.46 + 0.025, 1.76, 0.46, 16, B2.rack);
      for (const z of [-1.52, 0.42]) addBoxNoBot(m, sx * 0.46 - 0.02, 1.66, z - 0.03, sx * 0.46 + 0.02, 1.70, z + 0.03, 16, B2.rack);
    }
    for (const z of [-1.40, -0.90, -0.40, 0.10]) {
      addBoxNoBot(m, -0.48, 1.74, z - 0.025, 0.48, 1.78, z + 0.025, 16, B2.rack);
    }

    // Front: grille, headlights, bumper
    addBoxNoBot(m, -0.64, 0.30, 1.86, 0.64, 0.46, 2.00, 16, B2.cladding);
    addBoxNoBot(m, -0.30, 0.56, 1.855, 0.30, 0.88, 1.885, 16, PAL.grilleDark);
    for (const gy of [0.62, 0.71, 0.80]) addBoxNoBot(m, -0.28, gy - 0.012, 1.88, 0.28, gy + 0.012, 1.90, 16, PAL.chrome);
    m.addQuad([-0.11, 0.33, 2.012], [0.11, 0.33, 2.012], [0.11, 0.43, 2.012], [-0.11, 0.43, 2.012], 16, PAL.plate, [0, 0, 1]);
    for (const sx of [-1, 1]) {
      const x0 = Math.min(sx * 0.33, sx * 0.58), x1 = Math.max(sx * 0.33, sx * 0.58);
      addBoxNoBot(m, x0, 0.62, 1.855, x1, 0.86, 1.895, 16, PAL.black);
      const ix0 = Math.min(sx * 0.35, sx * 0.56), ix1 = Math.max(sx * 0.35, sx * 0.56);
      addBoxNoBot(m, ix0, 0.64, 1.89, ix1, 0.84, 1.905, 17, PAL.headlight);
      // fog lamps
      const fx0 = Math.min(sx * 0.40, sx * 0.54), fx1 = Math.max(sx * 0.40, sx * 0.54);
      addBoxNoBot(m, fx0, 0.33, 1.995, fx1, 0.42, 2.01, 17, PAL.headlight);
    }

    // Rear tailgate, glass, spare tire, bumper, taillights
    addBoxNoBot(m, -0.56, 1.06, -1.79, 0.56, 1.56, -1.745, 16, B2.privacy);
    addBoxNoBot(m, -0.62, 0.40, -1.80, 0.62, 0.50, -1.78, 16, B2.cladding);
    addSpareZ(m, 0.0, 1.00, -1.98, 0.18, 0.27, 10, 6);
    // spare mount bracket
    addBoxNoBot(m, -0.05, 0.92, -1.81, 0.05, 1.08, -1.78, 16, PAL.black);
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.46 : -0.60, x1 = sx > 0 ? 0.60 : -0.46;
      addBoxNoBot(m, x0, 0.62, -1.81, x1, 1.02, -1.785, 17, PAL.taillight);
    }
    addBoxNoBot(m, -0.64, 0.28, -1.92, 0.64, 0.42, -1.78, 16, B2.cladding);
    m.addQuad([0.11, 0.52, -1.812], [-0.11, 0.52, -1.812], [-0.11, 0.62, -1.812], [0.11, 0.62, -1.812], 16, PAL.plate, [0, 0, -1]);

    // Wheel arches with black cladding flares
    for (const sx of [-1, 1]) {
      for (const wz of [wzF, wzR]) {
        addBoxNoBot(m, sx > 0 ? 0.32 : -0.46, 0.16, wz - 0.34, sx > 0 ? 0.46 : -0.32, 0.56, wz + 0.34, 16, PAL.wheelWell);
        addArchSM(m, sx, wz, cy, rW + 0.03, sx * 0.615, sx * 0.69, B2.cladding, 6);
      }
    }
    addWheelsAt(m, [-0.58, 0.58], [wzF, wzR], rW, 0.10, segs, 6);
    return recenterZ(m);
  }

  // =========================================================================
  // 5. STRETCH LIMOUSINE — elongated obsidian sedan, privacy glass, opera lamps
  // =========================================================================
  function buildStretchLimoSafeMax(paint) {
    const m = new CabMeshBuilder();
    const P = paintOf(paint, B2.limoBlack);
    const T = tint(P, 1.0, 0.05);
    const segs = 12;
    const rW = 0.23;
    const wzF = 1.52, wzR = -1.50;
    const cy = wheelCenterY(rW, segs);

    addBoxNoBot(m, -0.36, 0.10, -2.10, 0.36, 0.24, 2.10, 16, PAL.rubber);
    // lower body
    addBoxNoBot(m, -0.58, 0.26, -2.22, 0.58, 0.66, 2.16, 16, P);
    // hood: long, slightly dropping to the nose
    m.addQuad([-0.55, 0.72, 1.30], [0.55, 0.72, 1.30], [0.52, 0.64, 2.16], [-0.52, 0.64, 2.16], 16, T);
    m.addQuad([-0.58, 0.66, 2.16], [0.58, 0.66, 2.16], [0.52, 0.64, 2.16], [-0.52, 0.64, 2.16], 16, P);
    for (const sx of [-1, 1]) {
      m.addQuad([sx * 0.58, 0.66, 1.30], [sx * 0.58, 0.66, 2.16], [sx * 0.52, 0.64, 2.16], [sx * 0.55, 0.72, 1.30], 16, P);
    }
    // trunk deck
    m.addQuad([-0.55, 0.70, -1.62], [-0.52, 0.66, -2.22], [0.52, 0.66, -2.22], [0.55, 0.70, -1.62], 16, T);
    m.addQuad([-0.52, 0.66, -2.22], [-0.58, 0.66, -2.22], [0.58, 0.66, -2.22], [0.52, 0.66, -2.22], 16, P);
    for (const sx of [-1, 1]) {
      m.addQuad([sx * 0.58, 0.66, -2.22], [sx * 0.58, 0.66, -1.62], [sx * 0.55, 0.70, -1.62], [sx * 0.52, 0.66, -2.22], 16, P);
    }

    // Long greenhouse with privacy glass
    m.addFrustum(-0.54, 0.54, -1.64, 1.30, 0.66, -0.48, 0.48, -1.50, 0.98, 1.22, 16, B2.privacy, true, true);
    m.addFrustum(-0.49, 0.49, -1.52, 1.00, 1.21, -0.45, 0.45, -1.46, 0.94, 1.27, 16, P, false, false);
    const pillars = [
      [1.29, 0.975, 0.06],   // A
      [0.62, 0.62, 0.045],
      [-0.10, -0.10, 0.05],
      [-0.80, -0.80, 0.05],
      [-1.63, -1.495, 0.06], // C/rear
    ];
    for (const sx of [-1, 1]) {
      for (const [zb, zt, w] of pillars) {
        m.addStrut([sx * 0.545, 0.67, zb], [sx * 0.485, 1.21, zt], w, 0.045, 16, P);
      }
      // chrome beltline trim
      sideStrip(m, sx, sx * 0.583, 0.64, 0.675, -2.20, 2.14, PAL.chrome);
      // chrome window surround strips (top rail under roof edge)
      sideStrip(m, sx, sx * 0.50, 1.17, 1.20, -1.46, 0.94, PAL.chrome);
      // chrome rocker trim
      sideStrip(m, sx, sx * 0.583, 0.27, 0.30, -2.18, 2.12, PAL.chrome);
      // door seams
      for (const z of [0.60, -0.12, -0.82]) sideStrip(m, sx, sx * 0.583, 0.30, 0.64, z, z + 0.012, B2.limoSheen);
      // handles
      for (const z of [0.30, -0.46]) sideStrip(m, sx, sx * 0.586, 0.57, 0.60, z, z + 0.12, PAL.chrome);
      // opera lamps on the middle pillars (small glowing rectangles)
      for (const z of [-0.10, -0.80]) {
        const x0 = sx > 0 ? 0.545 : -0.565, x1 = sx > 0 ? 0.565 : -0.545;
        addBoxNoBot(m, x0, 0.98, z - 0.035, x1, 1.10, z + 0.035, 17, B2.opera);
      }
      // mirrors
      addBoxNoBot(m, sx > 0 ? 0.56 : -0.70, 0.74, 1.10, sx > 0 ? 0.70 : -0.56, 0.77, 1.16, 16, P);
      addBoxNoBot(m, sx > 0 ? 0.66 : -0.76, 0.70, 1.06, sx > 0 ? 0.76 : -0.66, 0.86, 1.18, 16, P);
      m.addQuad([sx > 0 ? 0.67 : -0.75, 0.72, 1.052], [sx > 0 ? 0.75 : -0.67, 0.72, 1.052], [sx > 0 ? 0.75 : -0.67, 0.84, 1.052], [sx > 0 ? 0.67 : -0.75, 0.84, 1.052], 16, PAL.mirrorFace, [0, 0, -1]);
    }

    // Front: wide luxury chrome grille, headlights, bumper
    addBoxNoBot(m, -0.60, 0.18, 2.16, 0.60, 0.32, 2.28, 16, PAL.chrome);
    addBoxNoBot(m, -0.30, 0.36, 2.155, 0.30, 0.62, 2.19, 16, PAL.grilleDark);
    for (let gx = -0.26; gx <= 0.261; gx += 0.052) {
      m.addQuad([gx - 0.008, 0.37, 2.196], [gx + 0.008, 0.37, 2.196], [gx + 0.008, 0.61, 2.196], [gx - 0.008, 0.61, 2.196], 16, PAL.chrome, [0, 0, 1]);
    }
    addBoxNoBot(m, -0.32, 0.62, 2.15, 0.32, 0.65, 2.20, 16, PAL.chrome);
    // hood ornament
    addBoxNoBot(m, -0.012, 0.70, 1.36, 0.012, 0.80, 1.39, 16, PAL.chrome);
    m.addQuad([-0.11, 0.20, 2.292], [0.11, 0.20, 2.292], [0.11, 0.29, 2.292], [-0.11, 0.29, 2.292], 16, PAL.plate, [0, 0, 1]);
    for (const sx of [-1, 1]) {
      const x0 = Math.min(sx * 0.33, sx * 0.55), x1 = Math.max(sx * 0.33, sx * 0.55);
      addBoxNoBot(m, x0, 0.42, 2.155, x1, 0.60, 2.19, 16, PAL.chrome);
      const ix0 = Math.min(sx * 0.345, sx * 0.535), ix1 = Math.max(sx * 0.345, sx * 0.535);
      addBoxNoBot(m, ix0, 0.435, 2.185, ix1, 0.585, 2.20, 17, PAL.headlight);
    }

    // Rear: taillights, bumper, dual exhausts
    addBoxNoBot(m, -0.60, 0.18, -2.34, 0.60, 0.32, -2.22, 16, PAL.chrome);
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.36 : -0.56, x1 = sx > 0 ? 0.56 : -0.36;
      addBoxNoBot(m, x0, 0.46, -2.235, x1, 0.60, -2.215, 17, PAL.taillight);
      m.addCylinderAxis([sx * 0.36, 0.16, -2.22], [sx * 0.36, 0.16, -2.36], 0.035, 0.038, 8, 16, PAL.chrome, false, false, false);
    }
    m.addQuad([0.11, 0.36, -2.232], [-0.11, 0.36, -2.232], [-0.11, 0.46, -2.232], [0.11, 0.46, -2.232], 16, PAL.plate, [0, 0, -1]);

    for (const sx of [-1, 1]) {
      for (const wz of [wzF, wzR]) {
        addBoxNoBot(m, sx > 0 ? 0.30 : -0.42, 0.12, wz - 0.28, sx > 0 ? 0.42 : -0.30, 0.46, wz + 0.28, 16, PAL.wheelWell);
        addArchSM(m, sx, wz, cy, rW + 0.02, sx * 0.575, sx * 0.61, T, 6);
      }
    }
    addWheelsAt(m, [-0.53, 0.53], [wzF, wzR], rW, 0.08, segs, 8);
    // chrome window divider trim on the privacy glass pillars (both flanks)
    for (const sx of [-1, 1]) {
      for (const z of [0.62, -0.10, -0.80]) {
        sideStrip(m, sx, sx * 0.548, 0.70, 1.18, z - 0.012, z + 0.012, PAL.chrome);
      }
      // chrome door handles already; add small chrome fender-skirt trim behind rear wheels
      sideStrip(m, sx, sx * 0.584, 0.36, 0.40, -2.18, -1.86, PAL.chrome);
      sideStrip(m, sx, sx * 0.584, 0.36, 0.40, 1.86, 2.12, PAL.chrome);
    }
    // chrome roof-rail drip trim along the top edge of the privacy glass
    for (const sx of [-1, 1]) {
      m.addStrut([sx * 0.49, 1.20, -1.48], [sx * 0.49, 1.20, 0.96], 0.018, 0.018, 16, PAL.chrome);
    }
    // small chrome bumper guards (front and rear)
    for (const sx of [-1, 1]) {
      addBoxNoBot(m, sx * 0.40 - 0.025, 0.18, 2.28, sx * 0.40 + 0.025, 0.40, 2.31, 16, PAL.chrome);
      addBoxNoBot(m, sx * 0.40 - 0.025, 0.18, -2.37, sx * 0.40 + 0.025, 0.40, -2.34, 16, PAL.chrome);
    }
    // chrome rocker panel strip low on each flank + front fender chrome spear
    for (const sx of [-1, 1]) {
      sideStrip(m, sx, sx * 0.583, 0.31, 0.345, -2.10, 2.06, PAL.chrome);
    }
    const res = recenterZ(m);
    // keep overall length within the ~4.2-4.6 stretch-limo target
    const k = 4.56 / (res.zMax - res.zMin);
    if (k < 1) {
      for (let i = 0; i < m.v.length; i += 13) m.v[i + 2] *= k;
      res.zMin *= k; res.zMax *= k;
    }
    const out = m.toResult();
    out.zMin = res.zMin; out.zMax = res.zMax;
    return out;
  }
  globalScope.buildTruckJetSkiSafeMax = buildTruckJetSkiSafeMax;
  globalScope.buildGarbageTruckSafeMax = buildGarbageTruckSafeMax;
  globalScope.buildFoodTruckSafeMax = buildFoodTruckSafeMax;
  globalScope.buildSuvSafeMax = buildSuvSafeMax;
  globalScope.buildStretchLimoSafeMax = buildStretchLimoSafeMax;
  globalScope.Batch2Models = { buildTruckJetSkiSafeMax, buildGarbageTruckSafeMax, buildFoodTruckSafeMax, buildSuvSafeMax, buildStretchLimoSafeMax };
})(typeof window !== "undefined" ? window : globalThis);
