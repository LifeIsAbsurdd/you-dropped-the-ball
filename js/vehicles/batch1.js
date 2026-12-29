// Safe Max Batch 1: Truck+Boat, Fire Truck, Ice Cream Truck, Muscle Car, Ambulance
(function (globalScope) {
  "use strict";
  const { v3Sub, v3Add, v3Cross, v3Norm, CabMeshBuilder, PAL } = globalScope.YDTB_VEHICLES_COMMON;
  const { wheelCenterY, addWheelSM, addArchSM, sideStrip, addFourWheels, loftZ, addSportSpokes, addBoxNoBot, paintOf, tint, recenterZ, addWheelsAt, addSpokesAt, addDiscZ, addCylZ, FLEET, SPORT, B1 } = globalScope.YDTB_VEHICLES_COMMON.darkHelpers;

  function buildTruckBoatSafeMax(paint) {
    const m = new CabMeshBuilder();
    const P = paintOf(paint, B1.navy);
    const T = tint(P, 1.25, 0.04);
    const D = tint(P, 0.68);
    const segs = 10;
    const rW = 0.25;
    const wzF = 2.22, wzR = 0.98;
    const cy = wheelCenterY(rW, segs);

    // ---------------- PICKUP ----------------
    // Frame rails + undercarriage
    addBoxNoBot(m, -0.36, 0.14, 0.30, 0.36, 0.30, 2.80, 16, PAL.rubber);
    addBoxNoBot(m, -0.30, 0.10, 0.34, -0.22, 0.26, 2.70, 16, PAL.black);
    addBoxNoBot(m,  0.22, 0.10, 0.34,  0.30, 0.26, 2.70, 16, PAL.black);

    // Lower body: front clip + crew cab rocker
    addBoxNoBot(m, -0.56, 0.32, 0.92, 0.56, 0.66, 2.78, 16, P);
    // Hood: cowl high, nose lower, slight crown
    m.addFrustum(-0.56, 0.56, 2.06, 2.80, 0.66, -0.53, 0.53, 2.06, 2.80, 0.66, 16, P, true, true);
    m.addQuad([-0.53, 0.84, 2.06], [0.53, 0.84, 2.06], [0.50, 0.72, 2.80], [-0.50, 0.72, 2.80], 16, P);
    m.addQuad([-0.56, 0.66, 2.80], [0.56, 0.66, 2.80], [0.50, 0.72, 2.80], [-0.50, 0.72, 2.80], 16, P);
    m.addQuad([0.56, 0.66, 2.06], [0.56, 0.66, 2.80], [0.50, 0.72, 2.80], [0.53, 0.84, 2.06], 16, P);
    m.addQuad([-0.56, 0.66, 2.80], [-0.56, 0.66, 2.06], [-0.53, 0.84, 2.06], [-0.50, 0.72, 2.80], 16, P);
    // hood power bulge
    m.addQuad([-0.16, 0.845, 2.08], [0.16, 0.845, 2.08], [0.14, 0.735, 2.74], [-0.14, 0.735, 2.74], 16, T, [0, 1, 0]);

    // Crew cab greenhouse
    m.addFrustum(-0.50, 0.50, 0.98, 2.04, 0.66, -0.45, 0.45, 1.04, 1.84, 1.30, 16, PAL.glass, true, true);
    // roof
    m.addFrustum(-0.46, 0.46, 1.02, 1.86, 1.29, -0.42, 0.42, 1.06, 1.80, 1.36, 16, P, false, false);
    for (const sx of [-1, 1]) {
      m.addStrut([sx * 0.505, 0.67, 2.03], [sx * 0.455, 1.29, 1.835], 0.055, 0.05, 16, P); // A pillar
      m.addStrut([sx * 0.505, 0.67, 0.99], [sx * 0.455, 1.29, 1.045], 0.06, 0.05, 16, P);  // C pillar
      m.addStrut([sx * 0.505, 0.67, 1.50], [sx * 0.455, 1.29, 1.47], 0.045, 0.04, 16, P);  // B pillar
      // painted lower door band already body; door seams + handles (front & rear doors)
      sideStrip(m, sx, sx * 0.565, 0.36, 0.66, 1.47, 1.485, PAL.black);
      sideStrip(m, sx, sx * 0.565, 0.36, 0.66, 1.00, 1.015, PAL.black);
      sideStrip(m, sx, sx * 0.565, 0.36, 0.66, 1.98, 1.995, PAL.black);
      const hx0 = sx > 0 ? 0.56 : -0.60, hx1 = sx > 0 ? 0.60 : -0.56;
      sideStrip(m, sx, sx * 0.59, 0.60, 0.635, 1.56, 1.68, PAL.chrome);
      sideStrip(m, sx, sx * 0.59, 0.60, 0.635, 1.08, 1.20, PAL.chrome);
      // tow mirrors on long arms
      addBoxNoBot(m, sx > 0 ? 0.54 : -0.70, 0.86, 1.86, sx > 0 ? 0.70 : -0.54, 0.90, 1.92, 16, PAL.black);
      addBoxNoBot(m, sx > 0 ? 0.66 : -0.76, 0.78, 1.82, sx > 0 ? 0.76 : -0.66, 1.02, 1.94, 16, PAL.black);
      m.addQuad([sx > 0 ? 0.672 : -0.752, 0.80, 1.810], [sx > 0 ? 0.752 : -0.672, 0.80, 1.810], [sx > 0 ? 0.752 : -0.672, 1.00, 1.810], [sx > 0 ? 0.672 : -0.752, 1.00, 1.810], 16, PAL.mirrorFace, [0, 0, -1]);
      // running board
      addBoxNoBot(m, sx > 0 ? 0.56 : -0.68, 0.26, 1.00, sx > 0 ? 0.68 : -0.56, 0.31, 2.02, 16, PAL.chrome);
    }
    // cab back panel (painted) behind rear glass
    addBoxNoBot(m, -0.50, 0.66, 0.92, 0.50, 1.30, 0.985, 16, P);
    addBoxNoBot(m, -0.34, 0.86, 0.905, 0.34, 1.20, 0.922, 16, PAL.glassDark);

    // Roof marker lights (5 amber, heavy-duty)
    for (const mx of [-0.32, -0.16, 0.0, 0.16, 0.32]) {
      m.addQuad([mx - 0.04, 1.42, 1.74], [mx + 0.04, 1.42, 1.74], [mx + 0.04, 1.42, 1.66], [mx - 0.04, 1.42, 1.66], 16, PAL.amber, [0, 1, 0]);
      m.addQuad([mx - 0.04, 1.36, 1.74], [mx + 0.04, 1.36, 1.74], [mx + 0.04, 1.42, 1.74], [mx - 0.04, 1.42, 1.74], 16, PAL.amber, [0, 0, 1]);
      m.addQuad([mx - 0.03, 1.37, 1.752], [mx + 0.03, 1.37, 1.752], [mx + 0.03, 1.41, 1.752], [mx - 0.03, 1.41, 1.752], 17, B1.lightAmber, [0, 0, 1]);
    }

    // Front clip: chrome bumper, grille, swept headlights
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
      // swept headlight: bezel + lens, slightly taller at outer edge
      addBoxNoBot(m, x0, 0.44, 2.785, x1, 0.66, 2.835, 16, PAL.black);
      const ix0 = Math.min(sx * 0.345, sx * 0.515), ix1 = Math.max(sx * 0.345, sx * 0.515);
      addBoxNoBot(m, ix0, 0.455, 2.83, ix1, 0.645, 2.85, 17, PAL.headlight);
      // fog lamps in bumper
      const fx0 = Math.min(sx * 0.36, sx * 0.48), fx1 = Math.max(sx * 0.36, sx * 0.48);
      addBoxNoBot(m, fx0, 0.26, 2.955, fx1, 0.35, 2.972, 17, PAL.headlight);
    }

    // Open bed
    const bedZ0 = 0.34, bedZ1 = 0.92;
    const wallTop = 0.92, floorY = 0.48;
    addBoxNoBot(m, -0.56, 0.32, bedZ0, 0.56, 0.40, bedZ1, 16, P);
    addBoxNoBot(m,  0.48, 0.34, bedZ0, 0.575, wallTop, bedZ1, 16, P);
    addBoxNoBot(m, -0.575, 0.34, bedZ0, -0.48, wallTop, bedZ1, 16, P);
    addBoxNoBot(m,  0.445, floorY, bedZ0 + 0.05, 0.485, wallTop - 0.03, bedZ1, 16, D);
    addBoxNoBot(m, -0.485, floorY, bedZ0 + 0.05, -0.445, wallTop - 0.03, bedZ1, 16, D);
    addBoxNoBot(m, -0.45, floorY - 0.03, bedZ0 + 0.05, 0.45, floorY, bedZ1, 16, FLEET.bedFloor);
    // tailgate
    addBoxNoBot(m, -0.56, 0.36, bedZ0 - 0.02, 0.56, wallTop - 0.02, bedZ0 + 0.05, 16, P);
    addBoxNoBot(m, -0.57, wallTop - 0.03, bedZ0 - 0.03, 0.57, wallTop + 0.015, bedZ0 + 0.06, 16, T);
    addBoxNoBot(m,  0.475, wallTop - 0.015, bedZ0, 0.585, wallTop + 0.02, bedZ1, 16, T);
    addBoxNoBot(m, -0.585, wallTop - 0.015, bedZ0, -0.475, wallTop + 0.02, bedZ1, 16, T);
    addBoxNoBot(m, -0.08, 0.74, bedZ0 - 0.045, 0.08, 0.785, bedZ0 - 0.018, 16, PAL.chrome);
    for (const sx of [-1, 1]) {
      const tx0 = Math.min(sx * 0.47, sx * 0.565), tx1 = Math.max(sx * 0.47, sx * 0.565);
      m.addQuad([tx1, 0.52, bedZ0 - 0.032], [tx0, 0.52, bedZ0 - 0.032], [tx0, 0.84, bedZ0 - 0.032], [tx1, 0.84, bedZ0 - 0.032], 17, PAL.taillight, [0, 0, -1]);
    }
    // rear bumper
    addBoxNoBot(m, -0.58, 0.20, 0.20, 0.58, 0.33, 0.33, 16, PAL.chrome);
    m.addQuad([0.11, 0.40, 0.304], [-0.11, 0.40, 0.304], [-0.11, 0.50, 0.304], [0.11, 0.50, 0.304], 16, PAL.plate, [0, 0, -1]);

    // Tow hitch: receiver under bumper, hitch bar, hitch ball
    addBoxNoBot(m, -0.06, 0.16, 0.22, 0.06, 0.26, 0.40, 16, PAL.black);
    addBoxNoBot(m, -0.035, 0.18, 0.06, 0.035, 0.24, 0.24, 16, B1.trailerDk);
    addBoxNoBot(m, -0.05, 0.235, 0.02, 0.05, 0.255, 0.10, 16, B1.trailerDk);
    m.addCylinderAxis([0, 0.25, 0.06], [0, 0.33, 0.06], 0.022, 0.022, 8, 16, PAL.chrome, false, false, false);
    m.addCylinderAxis([0, 0.33, 0.06], [0, 0.385, 0.06], 0.045, 0.040, 8, 16, PAL.chrome, true, false, true);

    // Wheel arches
    for (const sx of [-1, 1]) {
      for (const wz of [wzF, wzR]) {
        addBoxNoBot(m, sx > 0 ? 0.30 : -0.42, 0.16, wz - 0.30, sx > 0 ? 0.42 : -0.30, 0.52, wz + 0.30, 16, PAL.wheelWell);
        addArchSM(m, sx, wz, cy, rW + 0.02, sx * 0.555, sx * 0.60, T, 6);
      }
    }
    addWheelsAt(m, [-0.52, 0.52], [wzF, wzR], rW, 0.09, segs, 6);

    const truckVertCount = m.v.length;

    // ---------------- TRAILER ----------------
    // A-frame tongue: two rails from coupler back to trailer frame
    m.addStrut([0, 0.36, 0.06], [-0.40, 0.40, -0.62], 0.05, 0.05, 16, B1.trailer);
    m.addStrut([0, 0.36, 0.06], [ 0.40, 0.40, -0.62], 0.05, 0.05, 16, B1.trailer);
    // coupler socket sitting over the hitch ball
    addBoxNoBot(m, -0.06, 0.34, 0.00, 0.06, 0.43, 0.13, 16, B1.trailerDk);
    // winch post + winch at the tongue apex area
    addBoxNoBot(m, -0.035, 0.40, -0.50, 0.035, 0.86, -0.42, 16, B1.trailer);
    m.addCylinderX(0, 0.84, -0.46, 0.07, 0.07, 8, 16, PAL.chrome, false, true, true);
    addBoxNoBot(m, -0.05, 0.86, -0.62, 0.05, 0.90, -0.50, 16, B1.trailerDk); // bow stop pad
    // cross member
    addBoxNoBot(m, -0.42, 0.38, -0.66, 0.42, 0.44, -0.58, 16, B1.trailer);

    // Trailer frame rails + cross members
    const trZ0 = -2.78, trZ1 = -0.60;
    addBoxNoBot(m, -0.46, 0.36, trZ0, -0.38, 0.44, trZ1, 16, B1.trailer);
    addBoxNoBot(m,  0.38, 0.36, trZ0,  0.46, 0.44, trZ1, 16, B1.trailer);
    for (const cz of [-0.80, -1.30, -2.20, -2.72]) {
      addBoxNoBot(m, -0.40, 0.37, cz - 0.03, 0.40, 0.43, cz + 0.03, 16, B1.trailer);
    }
    // Bunk rails (carpeted boards) the hull rests on
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.16 : -0.30, x1 = sx > 0 ? 0.30 : -0.16;
      addBoxNoBot(m, x0, 0.44, -2.62, x1, 0.50, -0.70, 16, B1.teak);
      addBoxNoBot(m, x0 + 0.01, 0.50, -2.62, x1 - 0.01, 0.525, -0.70, 16, PAL.carpet);
    }
    // keel roller under the bow
    m.addCylinderX(0, 0.50, -0.66, 0.05, 0.10, 8, 16, PAL.rubber, true, true, true);

    // Tandem axle wheels + fenders
    const trR = 0.19, trSegs = 8;
    const tzA = -1.42, tzB = -1.92;
    const tcy = wheelCenterY(trR, trSegs);
    addWheelsAt(m, [-0.52, 0.52], [tzA, tzB], trR, 0.07, trSegs, 5);
    for (const sx of [-1, 1]) {
      // fender: flat top with sloped ends over both tandem wheels
      const x0 = sx > 0 ? 0.44 : -0.62, x1 = sx > 0 ? 0.62 : -0.44;
      const fTop = tcy + trR + 0.07;
      addBoxNoBot(m, x0, fTop - 0.035, tzB - 0.10, x1, fTop, tzA + 0.10, 16, B1.alum);
      m.addStrut([sx * 0.53, fTop - 0.02, tzA + 0.10], [sx * 0.53, tcy + 0.02, tzA + 0.30], 0.18, 0.035, 16, B1.alum);
      m.addStrut([sx * 0.53, fTop - 0.02, tzB - 0.10], [sx * 0.53, tcy + 0.02, tzB - 0.30], 0.18, 0.035, 16, B1.alum);
      // fender side skirt outer lip
      addBoxNoBot(m, sx > 0 ? 0.605 : -0.625, tcy + 0.02, tzB - 0.10, sx > 0 ? 0.625 : -0.605, fTop, tzA + 0.10, 16, B1.alumDk);
    }

    // Rear trailer crossbar with taillights + plate
    addBoxNoBot(m, -0.50, 0.34, trZ0 - 0.06, 0.50, 0.44, trZ0 + 0.02, 16, B1.trailerDk);
    for (const sx of [-1, 1]) {
      const x0 = Math.min(sx * 0.30, sx * 0.46), x1 = Math.max(sx * 0.30, sx * 0.46);
      m.addQuad([x1, 0.35, trZ0 - 0.077], [x0, 0.35, trZ0 - 0.077], [x0, 0.43, trZ0 - 0.077], [x1, 0.43, trZ0 - 0.077], 17, PAL.taillight, [0, 0, -1]);
      // guide poles at rear corners
      m.addCylinderAxis([sx * 0.50, 0.44, trZ0 - 0.02], [sx * 0.50, 1.05, trZ0 - 0.02], 0.015, 0.015, 6, 16, B1.alum, false, false, false);
      addBoxNoBot(m, sx * 0.50 - 0.03, 1.00, trZ0 - 0.05, sx * 0.50 + 0.03, 1.07, trZ0 + 0.01, 17, B1.lightAmber);
    }
    m.addQuad([0.10, 0.345, trZ0 - 0.08], [-0.10, 0.345, trZ0 - 0.08], [-0.10, 0.425, trZ0 - 0.08], [0.10, 0.425, trZ0 - 0.08], 16, PAL.plate, [0, 0, -1]);

    // ---------------- SPEEDBOAT ----------------
    // V-hull stations stern -> bow: [z, halfBeamDeck, halfBeamChine, yDeck, yChine, yKeel]
    const hs = [
      [-2.50, 0.44, 0.38, 0.98, 0.66, 0.52],
      [-1.90, 0.47, 0.41, 0.99, 0.64, 0.50],
      [-1.10, 0.47, 0.41, 1.00, 0.64, 0.50],
      [-0.40, 0.42, 0.35, 1.03, 0.68, 0.55],
      [ 0.10, 0.28, 0.21, 1.07, 0.76, 0.64],
      [ 0.42, 0.03, 0.02, 1.12, 0.92, 0.84],
    ];
    const hullCol = B1.hullWhite;
    for (let i = 0; i < hs.length - 1; i++) {
      const a = hs[i], b = hs[i + 1];
      for (const sx of [-1, 1]) {
        // topside: deck edge -> chine
        const dA = [sx * a[1], a[3], a[0]], cA = [sx * a[2], a[4], a[0]];
        const dB = [sx * b[1], b[3], b[0]], cB = [sx * b[2], b[4], b[0]];
        // bottom: chine -> keel
        const kA = [0, a[5], a[0]], kB = [0, b[5], b[0]];
        if (sx > 0) {
          m.addQuad(cA, cB, dB, dA, 16, hullCol);
          m.addQuad(kA, kB, cB, cA, 16, hullCol);
        } else {
          m.addQuad(dA, dB, cB, cA, 16, hullCol);
          m.addQuad(cA, cB, kB, kA, 16, hullCol);
        }
        // sheer stripe: navy band just below deck edge, red pinstripe under it
        const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
        const off = (p) => [p[0] + sx * 0.006, p[1], p[2]];
        const band = (t0, t1, col) => {
          const a0 = off(lerp(dA, cA, t0)), a1 = off(lerp(dA, cA, t1));
          const b0 = off(lerp(dB, cB, t0)), b1 = off(lerp(dB, cB, t1));
          if (sx > 0) m.addQuad(a1, b1, b0, a0, 16, col, [sx, 0.3, 0]);
          else m.addQuad(a0, b0, b1, a1, 16, col, [sx, 0.3, 0]);
        };
        band(0.10, 0.42, B1.hullNavy);
        band(0.46, 0.56, B1.hullRed);
        // deck edge rub rail
        const rA0 = off(lerp(dA, cA, 0.0)), rA1 = [rA0[0] + sx * 0.004, rA0[1] - 0.025, rA0[2]];
        const rB0 = off(lerp(dB, cB, 0.0)), rB1 = [rB0[0] + sx * 0.004, rB0[1] - 0.025, rB0[2]];
        if (sx > 0) m.addQuad([rA1[0] + sx * 0.006, rA1[1], rA1[2]], [rB1[0] + sx * 0.006, rB1[1], rB1[2]], [rB0[0] + sx * 0.006, rB0[1], rB0[2]], [rA0[0] + sx * 0.006, rA0[1], rA0[2]], 16, PAL.chrome, [sx, 0, 0]);
        else m.addQuad([rA0[0] + sx * 0.006, rA0[1], rA0[2]], [rB0[0] + sx * 0.006, rB0[1], rB0[2]], [rB1[0] + sx * 0.006, rB1[1], rB1[2]], [rA1[0] + sx * 0.006, rA1[1], rA1[2]], 16, PAL.chrome, [sx, 0, 0]);
      }
    }
    // transom (stern cap)
    {
      const s = hs[0];
      m.addQuad([s[1], s[3], s[0]], [-s[1], s[3], s[0]], [-s[2], s[4], s[0]], [s[2], s[4], s[0]], 16, hullCol, [0, 0, -1]);
      m.addTri([s[2], s[4], s[0]], [-s[2], s[4], s[0]], [0, s[5], s[0]], 16, hullCol, [0, 0, -1], [0, 0, -1], [0, 0, -1]);
      // transom navy panel + name plate
      m.addQuad([s[1] - 0.04, s[3] - 0.06, s[0] - 0.006], [-s[1] + 0.04, s[3] - 0.06, s[0] - 0.006], [-s[1] + 0.04, s[3] - 0.16, s[0] - 0.006], [s[1] - 0.04, s[3] - 0.16, s[0] - 0.006], 16, B1.hullNavy, [0, 0, -1]);
    }
    // deck: foredeck from bow to windshield, side decks, cockpit sole
    for (let i = 0; i < hs.length - 1; i++) {
      const a = hs[i], b = hs[i + 1];
      m.addQuad([-a[1], a[3], a[0]], [-b[1], b[3], b[0]], [b[1], b[3], b[0]], [a[1], a[3], a[0]], 16, B1.deck, [0, 1, 0]);
    }
    // cockpit opening: recessed sole between side decks (overlay darker well)
    addBoxNoBot(m, -0.34, 0.80, -2.40, 0.34, 0.83, -1.02, 16, PAL.carpet);
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.34 : -0.46, x1 = sx > 0 ? 0.46 : -0.34;
      addBoxNoBot(m, x0, 0.83, -2.40, x1, 0.985, -1.02, 16, hullCol); // inner cockpit wall
    }
    addBoxNoBot(m, -0.34, 0.83, -1.06, 0.34, 0.99, -1.02, 16, hullCol);
    // rear bench seat + two bucket seats
    addBoxNoBot(m, -0.32, 0.83, -2.38, 0.32, 0.98, -2.14, 16, B1.seatWhite);
    addBoxNoBot(m, -0.32, 0.98, -2.40, 0.32, 1.16, -2.32, 16, B1.seatWhite);
    m.addQuad([-0.32, 1.00, -2.308], [0.32, 1.00, -2.308], [0.32, 1.06, -2.308], [-0.32, 1.06, -2.308], 16, B1.hullNavy, [0, 0, 1]);
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.05 : -0.29, x1 = sx > 0 ? 0.29 : -0.05;
      addBoxNoBot(m, x0, 0.83, -1.78, x1, 0.96, -1.50, 16, B1.seatWhite);
      addBoxNoBot(m, x0, 0.96, -1.54, x1, 1.20, -1.47, 16, B1.seatWhite);
      m.addQuad([x0 + 0.02, 1.02, -1.460], [x1 - 0.02, 1.02, -1.460], [x1 - 0.02, 1.08, -1.460], [x0 + 0.02, 1.08, -1.460], 16, B1.hullNavy, [0, 0, 1]);
    }
    // helm console (starboard) with wheel
    addBoxNoBot(m, 0.05, 0.83, -1.40, 0.32, 1.12, -1.16, 16, hullCol);
    m.addQuad([0.07, 1.12, -1.17], [0.30, 1.12, -1.17], [0.30, 1.20, -1.30], [0.07, 1.20, -1.30], 16, PAL.dashDark);
    m.addTorus([0.185, 1.10, -1.40], [0, 0.25, -0.97], 0.075, 0.014, 8, 3, 16, PAL.black);

    // Wrap-around tinted windshield
    const wsY0 = 1.00, wsY1 = 1.30;
    m.addQuad([-0.30, wsY0, -0.92], [0.30, wsY0, -0.92], [0.26, wsY1, -1.06], [-0.26, wsY1, -1.06], 16, PAL.glass);
    for (const sx of [-1, 1]) {
      m.addQuad([sx * 0.30, wsY0, -0.92], [sx * 0.40, wsY0, -1.30], [sx * 0.36, wsY1 - 0.02, -1.34], [sx * 0.26, wsY1, -1.06], 16, PAL.glass);
      // windshield frame
      m.addStrut([sx * 0.30, wsY0, -0.915], [sx * 0.26, wsY1 + 0.01, -1.06], 0.025, 0.025, 16, PAL.chrome);
    }
    m.addStrut([-0.265, wsY1, -1.062], [0.265, wsY1, -1.062], 0.025, 0.025, 16, PAL.chrome);
    // bow rail (stainless)
    for (const sx of [-1, 1]) {
      m.addStrut([sx * 0.26, 1.07, 0.08], [sx * 0.40, 1.04, -0.50], 0.018, 0.018, 16, PAL.chrome);
      m.addCylinderAxis([sx * 0.26, 1.06, 0.08], [sx * 0.26, 1.14, 0.08], 0.012, 0.012, 5, 16, PAL.chrome, false, false, false);
      m.addCylinderAxis([sx * 0.40, 1.02, -0.50], [sx * 0.40, 1.12, -0.50], 0.012, 0.012, 5, 16, PAL.chrome, false, false, false);
    }
    m.addStrut([-0.26, 1.14, 0.08], [0.26, 1.14, 0.08], 0.018, 0.018, 16, PAL.chrome);
    // bow cleat
    m.addQuad([-0.05, 1.132, 0.26], [0.05, 1.132, 0.26], [0.05, 1.132, 0.20], [-0.05, 1.132, 0.20], 16, PAL.chrome, [0, 1, 0]);

    // Outboard motor on the transom
    const tz = hs[0][0];
    addBoxNoBot(m, -0.05, 0.86, tz - 0.10, 0.05, 1.00, tz - 0.01, 16, B1.motorBlk); // bracket
    // cowling
    m.addFrustum(-0.15, 0.15, tz - 0.40, tz - 0.10, 0.98, -0.13, 0.13, tz - 0.37, tz - 0.13, 1.30, 16, B1.motorBlk, false, false);
    addBoxNoBot(m, -0.155, 1.08, tz - 0.405, 0.155, 1.14, tz - 0.095, 16, B1.hullNavy); // accent band
    addBoxNoBot(m, -0.10, 1.30, tz - 0.34, 0.10, 1.32, tz - 0.16, 16, PAL.alloy); // top badge
    // midsection + lower unit
    addBoxNoBot(m, -0.08, 0.62, tz - 0.34, 0.08, 0.98, tz - 0.16, 16, B1.motorBlk);
    addBoxNoBot(m, -0.06, 0.30, tz - 0.36, 0.06, 0.62, tz - 0.14, 16, B1.motorBlk);
    addBoxNoBot(m, -0.07, 0.40, tz - 0.46, 0.07, 0.46, tz - 0.30, 16, B1.motorBlk); // anti-cavitation plate
    // propeller
    m.addCylinderAxis([0, 0.40, tz - 0.36], [0, 0.40, tz - 0.44], 0.035, 0.02, 8, 16, PAL.alloy, false, false, true);
    for (let k = 0; k < 3; k++) {
      const a = k * Math.PI * 2 / 3 + 0.4;
      const px = Math.cos(a), py = Math.sin(a);
      m.addStrut([px * 0.03, 0.40 + py * 0.03, tz - 0.41], [px * 0.12, 0.40 + py * 0.12, tz - 0.42], 0.05, 0.012, 16, PAL.alloy);
    }
    // stern tie-down straps to trailer
    for (const sx of [-1, 1]) {
      m.addStrut([sx * 0.40, 0.70, tz + 0.02], [sx * 0.44, 0.42, trZ0 - 0.02], 0.025, 0.01, 16, PAL.amber);
    }

    // Separate the boat/trailer from the truck: shift them rearward, keep the
    // coupler on the hitch ball, and compress the stern so total length stays ~6.1.
    for (let i = truckVertCount; i < m.v.length; i += 13) {
      let z = m.v[i + 2];
      const y = m.v[i + 1];
      const isCoupler = y < 0.47 && z > -0.04;
      if (!isCoupler) z -= 0.72;
      if (z < -1.55) z = -1.55 + (z + 1.55) * 0.74;
      m.v[i + 2] = z;
    }

    return recenterZ(m);
  }

  // =========================================================================
  // 2. NYC FIRE TRUCK — red cab-over pumper with roof ladder rack
  // =========================================================================
  function buildFireTruckSafeMax(paint) {
    const m = new CabMeshBuilder();
    const P = paintOf(paint, B1.fireRed);
    const T = tint(P, 1.18, 0.05);
    const D = tint(P, 0.70);
    const segs = 10;
    const rW = 0.29;
    const wzF = 1.18, wzR = -1.02;
    const cy = wheelCenterY(rW, segs);

    // chassis
    addBoxNoBot(m, -0.42, 0.14, -1.95, 0.42, 0.36, 1.90, 16, PAL.rubber);
    // body tub
    addBoxNoBot(m, -0.60, 0.36, -1.98, 0.60, 1.02, 1.96, 16, P);
    // cab-over upper cab
    addBoxNoBot(m, -0.58, 1.02, 0.62, 0.58, 1.78, 1.94, 16, P);
    // windshield (two panes) + side windows
    addBoxNoBot(m, -0.52, 1.18, 1.935, -0.02, 1.66, 1.955, 16, PAL.glass);
    addBoxNoBot(m,  0.02, 1.18, 1.935,  0.52, 1.66, 1.955, 16, PAL.glass);
    addBoxNoBot(m, -0.025, 1.16, 1.935, 0.025, 1.68, 1.958, 16, P);
    for (const sx of [-1, 1]) {
      sideStrip(m, sx, sx * 0.585, 1.16, 1.66, 0.78, 1.84, PAL.glass);
      sideStrip(m, sx, sx * 0.597, 1.16, 1.66, 1.28, 1.31, P); // window divider, 0.012 m proud of the side glass (0.585)
      // cab door seam + handle
      sideStrip(m, sx, sx * 0.604, 0.44, 1.70, 0.66, 0.675, D);
      sideStrip(m, sx, sx * 0.604, 0.44, 1.70, 1.86, 1.875, D);
      const hx0 = sx > 0 ? 0.60 : -0.63, hx1 = sx > 0 ? 0.63 : -0.60;
      addBoxNoBot(m, hx0, 0.98, 0.76, hx1, 1.02, 0.90, 16, PAL.chrome);
      // big mirrors
      addBoxNoBot(m, sx > 0 ? 0.58 : -0.74, 1.50, 1.80, sx > 0 ? 0.74 : -0.58, 1.54, 1.86, 16, PAL.black);
      addBoxNoBot(m, sx > 0 ? 0.70 : -0.80, 1.26, 1.76, sx > 0 ? 0.80 : -0.70, 1.66, 1.88, 16, PAL.black);
      addBoxNoBot(m, sx > 0 ? 0.712 : -0.792, 1.28, 1.752, sx > 0 ? 0.792 : -0.712, 1.64, 1.766, 16, PAL.mirrorFace);
      // cab steps — moved ahead of the front tire (front edge z ≈ 1.47) so the step no longer passes through the wheel
      addBoxNoBot(m, sx > 0 ? 0.58 : -0.66, 0.30, 1.54, sx > 0 ? 0.66 : -0.58, 0.36, 1.90, 16, PAL.chrome);
      // white reflective stripe along body — kept proud of the compartment shutters / pump panel (0.618) and their slats (0.630)
      sideStrip(m, sx, sx * 0.646, 0.86, 0.94, -1.96, 0.60, PAL.white);
      sideStrip(m, sx, sx * 0.584, 0.86, 0.94, 0.62, 1.92, PAL.white);
    }
    // cab roof
    addBoxNoBot(m, -0.59, 1.78, 0.60, 0.59, 1.84, 1.95, 16, T);

    // Roof emergency lightbar (red / white / red) across cab roof front
    addBoxNoBot(m, -0.46, 1.84, 1.62, 0.46, 1.88, 1.84, 16, PAL.black);
    addBoxNoBot(m, -0.44, 1.88, 1.64, -0.16, 2.00, 1.82, 17, B1.lightRed);
    addBoxNoBot(m, -0.14, 1.88, 1.64,  0.14, 2.00, 1.82, 17, B1.lightWhite);
    addBoxNoBot(m,  0.16, 1.88, 1.64,  0.44, 2.00, 1.82, 17, B1.lightRed);
    // rear warning lights on body corners
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.40 : -0.56, x1 = sx > 0 ? 0.56 : -0.40;
      addBoxNoBot(m, x0, 1.02, -1.96, x1, 1.14, -1.84, 17, B1.lightRed);
    }

    // Front: bold chrome bumper, vertical chrome grille, twin round headlights
    addBoxNoBot(m, -0.64, 0.22, 1.96, 0.64, 0.44, 2.12, 16, PAL.chrome);
    addBoxNoBot(m, -0.56, 0.17, 1.98, 0.56, 0.23, 2.08, 16, PAL.rubber);
    addBoxNoBot(m, -0.30, 0.48, 1.955, 0.30, 1.00, 1.985, 16, PAL.grilleDark);
    for (const gx of [-0.24, -0.16, -0.08, 0.0, 0.08, 0.16, 0.24]) {
      addBoxNoBot(m, gx - 0.014, 0.50, 1.98, gx + 0.014, 0.98, 2.005, 16, PAL.chrome);
    }
    addBoxNoBot(m, -0.32, 1.00, 1.95, 0.32, 1.05, 1.995, 16, PAL.chrome);
    addBoxNoBot(m, -0.11, 0.26, 2.115, 0.11, 0.37, 2.132, 16, PAL.plate);
    for (const sx of [-1, 1]) {
      const cx = sx * 0.44;
      addCylZ(m, cx, 0.80, 1.95, 2.00, 0.115, 12, PAL.chrome, false, false);
      addDiscZ(m, cx, 0.80, 2.002, 0.095, 12, 17, PAL.headlight, true);
      // amber turn signal below
      addBoxNoBot(m, cx - 0.08, 0.52, 1.955, cx + 0.08, 0.62, 1.985, 17, B1.lightAmber);
    }
    // front bumper hose connection caps
    for (const sx of [-1, 1]) {
      addCylZ(m, sx * 0.20, 0.33, 2.12, 2.15, 0.05, 8, PAL.alloy, true, false);
    }

    // Side equipment: roll-up compartment doors + pump panel gauges
    for (const sx of [-1, 1]) {
      // Shutters + pump panel sit 0.018 m proud of the red body skin (x ±0.600) on both sides.
      const xo = sx * 0.618;
      const doors = [[-1.90, -1.36], [-1.30, -0.62], [0.02, 0.54]];
      for (const [z0, z1] of doors) {
        sideStrip(m, sx, xo, 0.46, 0.98, z0, z1, B1.alum);
        // roll-up slats, 0.012 m proud of the shutter face
        for (let y = 0.52; y < 0.96; y += 0.075) {
          sideStrip(m, sx, sx * 0.630, y, y + 0.012, z0 + 0.02, z1 - 0.02, B1.alumDk);
        }
        // door frame, 0.008 m proud of the shutter face and behind the slats
        sideStrip(m, sx, sx * 0.626, 0.44, 0.47, z0 - 0.01, z1 + 0.01, PAL.chrome);
        sideStrip(m, sx, sx * 0.626, 0.97, 1.00, z0 - 0.01, z1 + 0.01, PAL.chrome);
      }
      // pump panel between rear wheels and compartments
      sideStrip(m, sx, xo, 0.46, 0.98, -0.56, -0.04, PAL.black);
      for (const gz of [-0.46, -0.30, -0.14]) {
        // gauge discs face sideways: build small boxes as gauge faces
        const gx0 = sx > 0 ? 0.604 : -0.614, gx1 = sx > 0 ? 0.614 : -0.604;
        sideStrip(m, sx, sx * 0.638, 0.80, 0.90, gz - 0.05, gz + 0.05, B1.gauge);
        sideStrip(m, sx, sx * 0.638, 0.62, 0.68, gz - 0.035, gz + 0.035, PAL.chrome);
      }
      // intake/discharge caps lower
      for (const gz of [-0.48, -0.16]) {
        const gx0 = sx > 0 ? 0.60 : -0.66, gx1 = sx > 0 ? 0.66 : -0.60;
        addBoxNoBot(m, gx0, 0.48, gz - 0.05, gx1, 0.58, gz + 0.05, 16, PAL.chrome);
      }
    }

    // Rear: hose bed with folded hose, rear step, taillights
    addBoxNoBot(m, -0.50, 1.02, -1.96, 0.50, 1.06, -0.10, 16, D); // body top deck behind cab
    addBoxNoBot(m, -0.42, 1.06, -1.92, 0.42, 1.10, -1.20, 16, PAL.black); // hose bed floor
    for (let i = 0; i < 6; i++) {
      const x = -0.36 + i * 0.13;
      m.addQuad([x, 1.20, -1.22], [x + 0.10, 1.20, -1.22], [x + 0.10, 1.20, -1.90], [x, 1.20, -1.90], 16, i % 2 ? B1.hose : tint(B1.hose, 0.85), [0, 1, 0]);
      m.addQuad([x + 0.10, 1.10, -1.90], [x + 0.10, 1.20, -1.90], [x, 1.20, -1.90], [x, 1.10, -1.90], 16, i % 2 ? B1.hose : tint(B1.hose, 0.85), [0, 0, -1]);
    }
    addBoxNoBot(m, -0.56, 0.30, -2.08, 0.56, 0.40, -1.98, 16, PAL.chrome); // rear step bumper
    addBoxNoBot(m, -0.50, 0.42, -1.99, 0.50, 0.98, -1.975, 16, D);
    // rear roll-up door
    addBoxNoBot(m, -0.36, 0.48, -1.995, 0.36, 0.94, -1.985, 16, B1.alum);
    for (let y = 0.54; y < 0.92; y += 0.075) m.addQuad([0.34, y, -2.002], [-0.34, y, -2.002], [-0.34, y + 0.012, -2.002], [0.34, y + 0.012, -2.002], 16, B1.alumDk, [0, 0, -1]);
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.40 : -0.54, x1 = sx > 0 ? 0.54 : -0.40;
      addBoxNoBot(m, x0, 0.56, -1.995, x1, 0.86, -1.98, 17, PAL.taillight);
    }
    addBoxNoBot(m, -0.10, 0.42, -2.0, 0.10, 0.50, -1.99, 16, PAL.plate);

    // Angled extendable ladder rack on top: rises from rear toward cab
    const lad = (zRear, yRear, zFront, yFront) => {};
    void lad;
    const zA = -1.86, yA = 1.22, zB = 0.52, yB = 1.62;
    for (const sx of [-1, 1]) {
      m.addStrut([sx * 0.24, yA, zA], [sx * 0.24, yB, zB], 0.055, 0.09, 16, B1.alumDk);
      // inner fly section rails
      m.addStrut([sx * 0.15, yA + 0.06, zA + 0.05], [sx * 0.15, yB + 0.06, zB - 0.05], 0.035, 0.05, 16, B1.alumDk);
      // support brackets
      addBoxNoBot(m, sx * 0.24 - 0.03, 1.06, zA + 0.10, sx * 0.24 + 0.03, yA, zA + 0.18, 16, PAL.black);
      addBoxNoBot(m, sx * 0.24 - 0.03, 1.06, zB - 0.20, sx * 0.24 + 0.03, yB - 0.02, zB - 0.12, 16, PAL.black);
    }
    const rungs = 11;
    for (let i = 0; i < rungs; i++) {
      const t = (i + 0.5) / rungs;
      const z = zA + (zB - zA) * t, y = yA + (yB - yA) * t + 0.035;
      m.addQuad([-0.22, y + 0.02, z + 0.02], [0.22, y + 0.02, z + 0.02], [0.22, y + 0.02, z - 0.02], [-0.22, y + 0.02, z - 0.02], 16, PAL.black, [0, 1, 0]);
    }
    // smaller roof ladder lying flat beside? skip to keep budget

    // Wheel arches
    for (const sx of [-1, 1]) {
      for (const wz of [wzF, wzR]) {
        // wheel-well liner outer face kept inboard of the tire inner face (0.455)
        addBoxNoBot(m, sx > 0 ? 0.32 : -0.445, 0.16, wz - 0.34, sx > 0 ? 0.445 : -0.32, 0.56, wz + 0.34, 16, PAL.wheelWell);
        addArchSM(m, sx, wz, cy, rW + 0.02, sx * 0.595, sx * 0.64, T, 6);
      }
    }
    addWheelsAt(m, [-0.55, 0.55], [wzF, wzR], rW, 0.095, segs, 6);
    // Open the side skins and rear compartment shutters around each tire on both sides.
    // The body side (x ±0.600) and shutter faces sit inside the tire X span (0.455..0.645),
    // so without this cut they slice through the wheels.
    clipFireTruckWheelOpenings(m, cy, rW + 0.022, [wzF, wzR]);
    return recenterZ(m);
  }

  function clipFireTruckWheelOpenings(m, cy, cutR, wzs) {
    const v = m.v;
    const out = [];
    const MAXE = 0.010;
    const lerp = (a, b, t) => a.map((c, i) => c + (b[i] - c) * t);
    const dist = (p, cz) => Math.hypot(p[1] - cy, p[2] - cz);
    const isArchTrim = (tri) => tri.every(p => Math.abs(p[9] - 0.9704) < 0.01 && Math.abs(p[10] - 0.1326) < 0.01 && Math.abs(p[11] - 0.1208) < 0.01);
    const isTireish = (tri) => tri.every(p => p[8] === 16 && Math.abs(p[9] - 0.07) < 1e-3 && Math.abs(p[10] - 0.075) < 1e-3);
    const sidePanel = (tri) => {
      const xs = tri.map(p => p[0]);
      if (Math.max(...xs) - Math.min(...xs) > 0.002) return 0;
      const x = (xs[0] + xs[1] + xs[2]) / 3;
      if (Math.abs(x) < 0.56 || Math.abs(x) > 0.66) return 0;
      const nx = (tri[0][3] + tri[1][3] + tri[2][3]) / 3;
      if (Math.abs(nx) < 0.7) return 0;
      return x > 0 ? 1 : -1;
    };
    const overlaps = (tri, cz) => {
      const ds = tri.map(p => dist(p, cz));
      if (ds.some(d => d < cutR - 1e-6)) return true;
      const cen = [0, 1, 2].map(k => (tri[0][k] + tri[1][k] + tri[2][k]) / 3);
      if (dist(cen, cz) < cutR) return true;
      for (let e = 0; e < 3; e++) {
        const a = tri[e], b = tri[(e + 1) % 3];
        const dy = b[1] - a[1], dz = b[2] - a[2];
        const len2 = dy * dy + dz * dz;
        let t = len2 > 1e-12 ? ((cy - a[1]) * dy + (cz - a[2]) * dz) / len2 : 0;
        t = Math.max(0, Math.min(1, t));
        if (Math.hypot(a[1] + dy * t - cy, a[2] + dz * t - cz) < cutR - 1e-6) return true;
      }
      return false;
    };
    const sub = (tri, depth, cz) => {
      if (!overlaps(tri, cz)) return [tri];
      const cen = [0, 1, 2].map(k => (tri[0][k] + tri[1][k] + tri[2][k]) / 3);
      const maxE = Math.max(
        Math.hypot(tri[0][1] - tri[1][1], tri[0][2] - tri[1][2]),
        Math.hypot(tri[1][1] - tri[2][1], tri[1][2] - tri[2][2]),
        Math.hypot(tri[2][1] - tri[0][1], tri[2][2] - tri[0][2])
      );
      if (maxE <= MAXE || depth > 14) return dist(cen, cz) < cutR ? [] : [tri];
      const m01 = lerp(tri[0], tri[1], 0.5), m12 = lerp(tri[1], tri[2], 0.5), m20 = lerp(tri[2], tri[0], 0.5);
      return [[tri[0], m01, m20], [m01, tri[1], m12], [m20, m12, tri[2]], [m01, m12, m20]].flatMap(t => sub(t, depth + 1, cz));
    };
    for (let i = 0; i < v.length; i += 39) {
      const tri = [0, 1, 2].map(k => v.slice(i + k * 13, i + k * 13 + 13));
      const side = sidePanel(tri);
      const wheelPart = tri.every(p => {
        const ax = Math.abs(p[0]);
        if (ax < 0.44 || ax > 0.66) return false;
        return wzs.some(wz => Math.hypot(p[1] - cy, p[2] - wz) <= (cutR - 0.022) + 0.012);
      });
      if (!side || isArchTrim(tri) || isTireish(tri) || wheelPart) {
        out.push(...tri[0], ...tri[1], ...tri[2]);
        continue;
      }
      let pieces = [tri];
      for (const wz of wzs) {
        const next = [];
        for (const piece of pieces) next.push(...sub(piece, 0, wz));
        pieces = next;
      }
      for (const piece of pieces) out.push(...piece[0], ...piece[1], ...piece[2]);
    }
    m.v = out;
    m.tris = out.length / 39;
  }

  // =========================================================================
  // 3. ICE CREAM TRUCK — pastel step-van, striped serving awning, roof soft-serve cone
  // =========================================================================
  function buildIceCreamTruckSafeMax(paint) {
    const m = new CabMeshBuilder();
    const P = paintOf(paint, B1.cream);
    const T = tint(P, 0.94);
    const segs = 12;
    const rW = 0.25;
    const wzF = 1.05, wzR = -0.95;
    const cy = wheelCenterY(rW, segs);

    addBoxNoBot(m, -0.42, 0.12, -1.70, 0.42, 0.32, 1.66, 16, PAL.rubber);
    // Step-van body with beveled roof shoulders
    addBoxNoBot(m, -0.60, 0.32, -1.74, 0.60, 1.46, 1.70, 16, P);
    // beveled roof: sloped shoulders up to flat roof
    m.addFrustum(-0.60, 0.60, -1.74, 1.70, 1.46, -0.48, 0.48, -1.66, 1.62, 1.62, 16, P, true, false);
    addBoxNoBot(m, -0.48, 1.60, -1.66, 0.48, 1.64, 1.62, 16, T);

    // Pink stripes wrapping the body
    for (const sx of [-1, 1]) {
      sideStrip(m, sx, sx * 0.604, 0.62, 0.74, -1.73, 1.69, B1.pink);
      sideStrip(m, sx, sx * 0.604, 0.52, 0.57, -1.73, 1.69, B1.pinkDeep);
    }
    addBoxNoBot(m, -0.60, 0.62, 1.70, 0.60, 0.74, 1.706, 16, B1.pink);
    addBoxNoBot(m, -0.60, 0.52, 1.70, 0.60, 0.57, 1.706, 16, B1.pinkDeep);
    addBoxNoBot(m, -0.60, 0.62, -1.746, 0.60, 0.74, -1.74, 16, B1.pink);

    // Windshield + cab side windows (step van: flat front, big glass)
    addBoxNoBot(m, -0.52, 1.02, 1.70, 0.52, 1.42, 1.715, 16, PAL.glass);
    addBoxNoBot(m, -0.015, 1.02, 1.70, 0.015, 1.42, 1.718, 16, P);
    for (const sx of [-1, 1]) {
      sideStrip(m, sx, sx * 0.604, 1.02, 1.40, 1.12, 1.64, PAL.glass);
      // cab door (driver / passenger) with handle
      sideStrip(m, sx, sx * 0.604, 0.40, 1.44, 0.62, 1.08, T);
      sideStrip(m, sx, sx * 0.606, 0.40, 1.44, 0.62, 0.632, B1.pinkDeep);
      sideStrip(m, sx, sx * 0.606, 0.40, 1.44, 1.068, 1.08, B1.pinkDeep);
      sideStrip(m, sx, sx * 0.606, 1.02, 1.38, 0.66, 1.04, PAL.glass);
      const hx0 = sx > 0 ? 0.604 : -0.624, hx1 = sx > 0 ? 0.624 : -0.604;
      addBoxNoBot(m, hx0, 0.90, 0.68, hx1, 0.93, 0.78, 16, PAL.chrome);
      // mirrors
      addBoxNoBot(m, sx > 0 ? 0.60 : -0.74, 1.30, 1.52, sx > 0 ? 0.74 : -0.60, 1.34, 1.58, 16, PAL.black);
      addBoxNoBot(m, sx > 0 ? 0.70 : -0.78, 1.14, 1.48, sx > 0 ? 0.78 : -0.70, 1.44, 1.60, 16, PAL.black);
    }

    // Serving window on +X flank with striped awning
    sideStrip(m, 1, 0.605, 0.92, 1.40, -1.30, -0.10, PAL.chrome); // frame
    sideStrip(m, 1, 0.608, 0.96, 1.36, -1.26, -0.14, PAL.glass);
    // sliding pane divider
    sideStrip(m, 1, 0.611, 0.96, 1.36, -0.72, -0.69, PAL.chrome);
    // serving ledge
    addBoxNoBot(m, 0.60, 0.88, -1.32, 0.76, 0.92, -0.08, 16, PAL.chrome);
    // awning: sloped canopy, alternating pink/white stripes
    const stripes = 8;
    for (let i = 0; i < stripes; i++) {
      const z0 = -1.36 + (1.36 - 0.04) * (i / stripes) * -1 * -1;
      const za = -1.36 + (i / stripes) * 1.32;
      const zb = -1.36 + ((i + 1) / stripes) * 1.32;
      void z0;
      const col = i % 2 ? PAL.white : B1.pink;
      m.addQuad([0.60, 1.50, zb], [0.60, 1.50, za], [0.92, 1.36, za], [0.92, 1.36, zb], 16, col);
      // scalloped valance
      m.addQuad([0.92, 1.36, zb], [0.92, 1.36, za], [0.92, 1.27, za], [0.92, 1.27, zb], 16, col, [1, 0, 0]);
    }
    // awning arms
    m.addStrut([0.61, 1.20, -1.34], [0.91, 1.35, -1.34], 0.02, 0.02, 16, PAL.chrome);
    m.addStrut([0.61, 1.20, -0.06], [0.91, 1.35, -0.06], 0.02, 0.02, 16, PAL.chrome);

    // Menu board decals on -X flank (and behind serving side lower)
    sideStrip(m, -1, -0.605, 0.84, 1.40, -1.40, -0.10, PAL.white);
    sideStrip(m, -1, -0.608, 1.30, 1.37, -1.34, -0.16, B1.pink);
    for (let r = 0; r < 4; r++) {
      const y = 0.92 + r * 0.09;
      sideStrip(m, -1, -0.609, y, y + 0.035, -1.32, -0.62, B1.navy);
      sideStrip(m, -1, -0.609, y, y + 0.035, -0.52, -0.20, B1.hullRed);
    }
    // small menu decal on +X behind the cab
    sideStrip(m, 1, 0.605, 0.84, 1.30, 0.10, 0.56, PAL.white);
    for (let r = 0; r < 3; r++) {
      const y = 0.90 + r * 0.11;
      sideStrip(m, 1, 0.608, y, y + 0.035, 0.14, 0.52, B1.pinkDeep);
    }

    // Front: chrome bumper, grille, round headlights
    addBoxNoBot(m, -0.62, 0.20, 1.70, 0.62, 0.36, 1.84, 16, PAL.chrome);
    addBoxNoBot(m, -0.26, 0.40, 1.70, 0.26, 0.58, 1.725, 16, PAL.grilleDark);
    for (const gy of [0.45, 0.50, 0.55]) addBoxNoBot(m, -0.24, gy - 0.008, 1.722, 0.24, gy + 0.008, 1.736, 16, PAL.chrome);
    addBoxNoBot(m, -0.11, 0.22, 1.835, 0.11, 0.32, 1.85, 16, PAL.plate);
    for (const sx of [-1, 1]) {
      addCylZ(m, sx * 0.44, 0.48, 1.70, 1.745, 0.09, 10, PAL.chrome, false, false);
      addDiscZ(m, sx * 0.44, 0.48, 1.747, 0.072, 10, 17, PAL.headlight, true);
    }
    // Rear doors + taillights
    addBoxNoBot(m, -0.50, 0.40, -1.755, -0.01, 1.40, -1.742, 16, T);
    addBoxNoBot(m,  0.01, 0.40, -1.755,  0.50, 1.40, -1.742, 16, T);
    addBoxNoBot(m, -0.40, 1.02, -1.762, -0.08, 1.32, -1.754, 16, PAL.glassDark);
    addBoxNoBot(m,  0.08, 1.02, -1.762,  0.40, 1.32, -1.754, 16, PAL.glassDark);
    addBoxNoBot(m, -0.58, 0.18, -1.84, 0.58, 0.32, -1.74, 16, PAL.chrome);
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.50 : -0.58, x1 = sx > 0 ? 0.58 : -0.50;
      addBoxNoBot(m, x0, 0.46, -1.756, x1, 0.72, -1.742, 17, PAL.taillight);
    }
    addBoxNoBot(m, -0.10, 0.42, -1.77, 0.10, 0.52, -1.756, 16, PAL.plate);

    // Giant soft-serve cone on the roof
    const coneBase = 1.64;
    m.addCylinderAxis([0, coneBase - 0.01, 0.10], [0, coneBase + 0.045, 0.10], 0.09, 0.08, 6, 16, PAL.chrome, false, true, true);
    m.addCylinderAxis([0, coneBase + 0.62, 0.10], [0, coneBase, 0.10], 0.26, 0.02, 8, 16, B1.cone, false, true, true);
    // waffle bands
    for (const [yy, rr] of [[0.18, 0.095], [0.36, 0.17], [0.52, 0.225]]) {
      m.addCylinderAxis([0, coneBase + yy - 0.012, 0.10], [0, coneBase + yy + 0.012, 0.10], rr + 0.006, rr + 0.006, 8, 16, B1.coneDk, false, false, false);
    }
    // soft serve swirl: stacked tapering tiers, slightly offset
    const tiers = [
      [0.60, 0.70, 0.27, 0.25, 0.00],
      [0.70, 0.82, 0.25, 0.20, 0.02],
      [0.82, 0.94, 0.20, 0.14, -0.015],
      [0.94, 1.06, 0.14, 0.07, 0.01],
      [1.06, 1.18, 0.07, 0.015, 0.0],
    ];
    tiers.forEach((t, i) => {
      const col = i % 2 ? B1.softPink : B1.softServe;
      m.addCylinderAxis([t[4], coneBase + t[0], 0.10], [t[4] * 0.5, coneBase + t[1], 0.10], t[2], t[3], 8, 16, col, false, false, i === tiers.length - 1);
    });
    // cherry on top
    m.addCylinderAxis([0, coneBase + 1.17, 0.10], [0, coneBase + 1.27, 0.10], 0.045, 0.05, 8, 16, B1.cherry, true, true, true);
    m.addCylinderAxis([0.0, coneBase + 1.26, 0.10], [0.03, coneBase + 1.34, 0.10], 0.01, 0.008, 5, 16, B1.teak, false, false, false);

    // Wheel arches
    for (const sx of [-1, 1]) {
      for (const wz of [wzF, wzR]) {
        addBoxNoBot(m, sx > 0 ? 0.32 : -0.46, 0.14, wz - 0.30, sx > 0 ? 0.46 : -0.32, 0.50, wz + 0.30, 16, PAL.wheelWell);
        addArchSM(m, sx, wz, cy, rW + 0.02, sx * 0.595, sx * 0.635, B1.pink, 6);
      }
    }
    addWheelsAt(m, [-0.55, 0.55], [wzF, wzR], rW, 0.085, segs, 5);
    return recenterZ(m);
  }

  // =========================================================================
  // 4. CLASSIC MUSCLE CAR — wide 70s fastback, hood scoop, quad round headlights
  // =========================================================================
  function buildMuscleCarSafeMax(paint) {
    const m = new CabMeshBuilder();
    const P = paintOf(paint, B1.crimson);
    const T = tint(P, 1.22, 0.04);
    const D = tint(P, 0.68);
    const segs = 12;
    const rW = 0.215;
    const wzF = 0.82, wzR = -0.80;
    const cy = wheelCenterY(rW, segs);

    m.addBox(-0.50, 0.07, -1.22, 0.50, 0.16, 1.20, 16, PAL.rubber);
    // wide body
    loftZ(m, [
      [-1.28, 0.56, 0.54, 0.16, 0.60],
      [-1.10, 0.62, 0.62, 0.15, 0.64],
      [-0.80, 0.64, 0.66, 0.15, 0.66],
      [-0.40, 0.62, 0.63, 0.15, 0.62],
      [ 0.10, 0.62, 0.63, 0.15, 0.61],
      [ 0.46, 0.63, 0.65, 0.15, 0.62],
      [ 0.82, 0.64, 0.67, 0.15, 0.62],
      [ 1.12, 0.62, 0.62, 0.15, 0.58],
      [ 1.28, 0.58, 0.56, 0.16, 0.54],
    ], 16, P, true, true, true);

    // twin racing stripes over hood, roof, deck
    const stripeTop = (z0, z1, y0, y1) => {
      for (const sx of [-1, 1]) {
        const a = sx * 0.07, b = sx * 0.17;
        const x0 = Math.min(a, b), x1 = Math.max(a, b);
        m.addQuad([x0, y1 + 0.008, z1], [x1, y1 + 0.008, z1], [x1, y0 + 0.008, z0], [x0, y0 + 0.008, z0], 16, PAL.white, [0, 1, 0]);
      }
    };

    // hood skin slightly proud
    m.addQuad([-0.60, 0.625, 0.46], [0.60, 0.625, 0.46], [0.55, 0.548, 1.27], [-0.55, 0.548, 1.27], 16, P);
    stripeTop(0.46, 1.26, 0.625, 0.55);

    // raised hood scoop / blower
    m.addFrustum(-0.17, 0.17, 0.62, 1.02, 0.60, -0.15, 0.15, 0.66, 1.06, 0.74, 16, D, true, false);
    m.addBox(-0.14, 0.66, 1.02, 0.14, 0.725, 1.075, 16, PAL.black); // scoop mouth
    m.addBox(-0.15, 0.735, 0.66, 0.15, 0.75, 1.04, 16, T);

    // Greenhouse: long hood, short fastback cabin
    const gb = { f: 0.44, r: -0.98, x: 0.56, y: 0.62 };
    const gt = { f: 0.02, r: -0.40, x: 0.44, y: 0.98 };
    m.addQuad([-gb.x, gb.y, gb.f], [gb.x, gb.y, gb.f], [gt.x, gt.y, gt.f], [-gt.x, gt.y, gt.f], 16, PAL.glass); // windshield
    m.addQuad([gb.x, gb.y, gb.r], [-gb.x, gb.y, gb.r], [-gt.x, gt.y, gt.r], [gt.x, gt.y, gt.r], 16, PAL.glassDark); // fastback
    m.addQuad([-gb.x, gb.y, gb.r], [-gb.x, gb.y, gb.f], [-gt.x, gt.y, gt.f], [-gt.x, gt.y, gt.r], 16, PAL.glass);
    m.addQuad([gb.x, gb.y, gb.f], [gb.x, gb.y, gb.r], [gt.x, gt.y, gt.r], [gt.x, gt.y, gt.f], 16, PAL.glass);
    m.addQuad([-gt.x, gt.y, gt.f], [gt.x, gt.y, gt.f], [gt.x, gt.y, gt.r], [-gt.x, gt.y, gt.r], 16, P, [0, 1, 0]);
    stripeTop(gt.f, gt.r, gt.y, gt.y);
    for (const sx of [-1, 1]) {
      m.addStrut([sx * 0.555, 0.625, 0.43], [sx * 0.445, 0.98, 0.02], 0.05, 0.045, 16, P);
      m.addStrut([sx * 0.555, 0.625, -0.96], [sx * 0.445, 0.98, -0.40], 0.09, 0.05, 16, P); // wide fastback sail panel
      m.addStrut([sx * 0.445, 0.98, 0.02], [sx * 0.445, 0.98, -0.40], 0.04, 0.035, 16, P);
      // side window divider
      m.addStrut([sx * 0.55, 0.63, -0.30], [sx * 0.445, 0.975, -0.28], 0.03, 0.025, 16, PAL.chrome);
    }
    // rear deck
    m.addQuad([-0.54, 0.625, -0.98], [0.54, 0.625, -0.98], [0.53, 0.605, -1.28], [-0.53, 0.605, -1.28], 16, P, [0, 1, 0]);
    stripeTop(-0.98, -1.27, 0.625, 0.607);
    // ducktail lip
    m.addBox(-0.54, 0.60, -1.31, 0.54, 0.65, -1.26, 16, D);

    // Front: dark grille, recessed quad round headlights, chrome bumper
    m.addBox(-0.56, 0.30, 1.275, 0.56, 0.52, 1.30, 16, PAL.grilleDark);
    for (const sx of [-1, 1]) {
      for (const off of [0.24, 0.42]) {
        const cx = sx * off;
        addCylZ(m, cx, 0.41, 1.29, 1.315, 0.078, 10, PAL.chrome, false, false);
        addDiscZ(m, cx, 0.41, 1.317, 0.062, 10, 17, PAL.headlight, true);
      }
    }
    m.addBox(-0.10, 0.36, 1.30, 0.10, 0.46, 1.312, 16, PAL.black);
    m.addBox(-0.62, 0.16, 1.26, 0.62, 0.28, 1.38, 16, PAL.chrome);
    m.addBox(-0.60, 0.12, 1.27, 0.60, 0.16, 1.34, 16, PAL.rubber);
    m.addBox(-0.10, 0.175, 1.375, 0.10, 0.255, 1.39, 16, PAL.plate);

    // Rear: chrome bumper, triple taillights each side, dual exhaust
    m.addBox(-0.62, 0.16, -1.40, 0.62, 0.28, -1.27, 16, PAL.chrome);
    m.addBox(-0.50, 0.40, -1.295, 0.50, 0.54, -1.278, 16, PAL.black);
    for (const sx of [-1, 1]) {
      for (const off of [0.18, 0.31, 0.44]) {
        const x0 = Math.min(sx * (off - 0.05), sx * (off + 0.05)), x1 = Math.max(sx * (off - 0.05), sx * (off + 0.05));
        m.addBox(x0, 0.415, -1.302, x1, 0.525, -1.292, 17, PAL.taillight);
      }
    }
    m.addBox(-0.10, 0.30, -1.30, 0.10, 0.39, -1.29, 16, PAL.plate);
    for (const sx of [-1, 1]) {
      m.addCylinderAxis([sx * 0.34, 0.14, -1.30], [sx * 0.34, 0.14, -1.42], 0.036, 0.040, 8, 16, PAL.chrome, true, false, true);
      m.addCylinderAxis([sx * 0.34, 0.14, -1.405], [sx * 0.34, 0.14, -1.422], 0.026, 0.026, 8, 16, PAL.grilleDark, true, false, true);
    }

    // sides: chrome rocker trim, door seams, handles, mirrors, side scoops
    for (const sx of [-1, 1]) {
      sideStrip(m, sx, sx * 0.632, 0.17, 0.21, -1.10, 1.10, PAL.chrome);
      sideStrip(m, sx, sx * 0.642, 0.24, 0.60, 0.424, 0.436, D);
      sideStrip(m, sx, sx * 0.642, 0.24, 0.60, -0.62, -0.608, D);
      const hx0 = sx > 0 ? 0.635 : -0.665, hx1 = sx > 0 ? 0.665 : -0.635;
      m.addBox(hx0, 0.54, -0.50, hx1, 0.568, -0.38, 16, PAL.chrome);
      // side scoop ahead of rear wheel
      sideStrip(m, sx, sx * 0.648, 0.34, 0.48, -0.66, -0.40, PAL.black);
      // mirror
      m.addBox(sx > 0 ? 0.60 : -0.66, 0.63, 0.30, sx > 0 ? 0.66 : -0.60, 0.66, 0.36, 16, PAL.chrome);
      m.addBox(sx > 0 ? 0.64 : -0.78, 0.62, 0.26, sx > 0 ? 0.78 : -0.64, 0.71, 0.38, 16, PAL.chrome);
      m.addBox(sx > 0 ? 0.65 : -0.775, 0.635, 0.255, sx > 0 ? 0.775 : -0.65, 0.695, 0.268, 16, PAL.mirrorFace);
      // fender badges
      sideStrip(m, sx, sx * 0.652, 0.46, 0.52, 0.56, 0.70, PAL.chrome);
    }

    // wheel arches
    for (const sx of [-1, 1]) {
      for (const wz of [wzF, wzR]) {
        m.addBox(sx > 0 ? 0.34 : -0.48, 0.12, wz - 0.28, sx > 0 ? 0.48 : -0.34, 0.46, wz + 0.28, 16, PAL.wheelWell);
        addArchSM(m, sx, wz, cy, rW + 0.02, sx * 0.655, sx * 0.70, T, 6);
      }
    }
    // wider rear tires
    addWheelsAt(m, [-0.60, 0.60], [wzF], rW, 0.085, segs, 5);
    addWheelsAt(m, [-0.60, 0.60], [wzR], rW + 0.01, 0.11, segs, 5);
    return recenterZ(m);
  }

  // =========================================================================
  // 5. NYC AMBULANCE — white van cab + modular rescue box, red/orange stripe
  // =========================================================================
  function buildAmbulanceSafeMax(paint) {
    const m = new CabMeshBuilder();
    const P = paintOf(paint, B1.ambWhite);
    const T = tint(P, 0.92);
    const segs = 12;
    const rW = 0.26;
    const wzF = 1.22, wzR = -1.05;
    const cy = wheelCenterY(rW, segs);

    addBoxNoBot(m, -0.44, 0.12, -2.05, 0.44, 0.32, 1.95, 16, PAL.rubber);

    // Van cab (front)
    addBoxNoBot(m, -0.58, 0.32, 0.70, 0.58, 1.00, 2.00, 16, P);
    // cab upper with raked windshield
    m.addFrustum(-0.57, 0.57, 0.72, 1.98, 1.00, -0.54, 0.54, 0.76, 1.72, 1.62, 16, P, true, true);
    // windshield on the raked front face
    const wz0 = 1.98, wz1 = 1.72;
    const wy = (z) => 1.00 + (1.98 - z) / (1.98 - 1.72) * 0.62;
    void wy;
    m.addQuad([-0.50, 1.08, wz0 + 0.004], [0.50, 1.08, wz0 + 0.004], [0.47, 1.54, wz1 + 0.004], [-0.47, 1.54, wz1 + 0.004], 16, PAL.glass);
    addBoxNoBot(m, -0.55, 1.62, 0.74, 0.55, 1.68, 1.74, 16, T); // cab roof
    for (const sx of [-1, 1]) {
      sideStrip(m, sx, sx * 0.575, 1.06, 1.54, 0.84, 1.80, PAL.glass);
      sideStrip(m, sx, sx * 0.582, 0.40, 1.56, 0.74, 0.755, tint(P, 0.75));
      sideStrip(m, sx, sx * 0.582, 0.40, 1.00, 1.84, 1.855, tint(P, 0.75));
      const hx0 = sx > 0 ? 0.58 : -0.61, hx1 = sx > 0 ? 0.61 : -0.58;
      addBoxNoBot(m, hx0, 0.92, 0.84, hx1, 0.955, 0.96, 16, PAL.chrome);
      // mirrors
      addBoxNoBot(m, sx > 0 ? 0.57 : -0.72, 1.30, 1.70, sx > 0 ? 0.72 : -0.57, 1.34, 1.76, 16, PAL.black);
      addBoxNoBot(m, sx > 0 ? 0.68 : -0.78, 1.10, 1.66, sx > 0 ? 0.78 : -0.68, 1.44, 1.78, 16, PAL.black);
      addBoxNoBot(m, sx > 0 ? 0.692 : -0.772, 1.12, 1.652, sx > 0 ? 0.772 : -0.692, 1.42, 1.666, 16, PAL.mirrorFace);
    }

    // Modular rescue box, wider than the cab
    addBoxNoBot(m, -0.70, 0.40, -2.08, 0.70, 1.86, 0.66, 16, P);
    addBoxNoBot(m, -0.70, 1.86, -2.08, 0.70, 1.90, 0.66, 16, T);
    // box front face above cab roof (visible step)
    // stripe wrap: red band with orange pinstripes, around box and cab
    for (const sx of [-1, 1]) {
      sideStrip(m, sx, sx * 0.704, 0.92, 1.12, -2.07, 0.65, B1.rescueRed);
      sideStrip(m, sx, sx * 0.704, 0.86, 0.90, -2.07, 0.65, B1.rescueOrg);
      sideStrip(m, sx, sx * 0.704, 1.14, 1.18, -2.07, 0.65, B1.rescueOrg);
      sideStrip(m, sx, sx * 0.584, 0.78, 0.94, 0.70, 1.99, B1.rescueRed);
      sideStrip(m, sx, sx * 0.584, 0.73, 0.765, 0.70, 1.99, B1.rescueOrg);
      // red cross / medical emblem on box flank
      const xo = sx * 0.708;
      sideStrip(m, sx, xo, 1.26, 1.74, -0.92, -0.44, PAL.white);
      sideStrip(m, sx, sx * 0.711, 1.44, 1.56, -0.86, -0.50, B1.rescueRed);
      sideStrip(m, sx, sx * 0.711, 1.32, 1.68, -0.74, -0.62, B1.rescueRed);
      // side entry door seam
      sideStrip(m, sx, sx * 0.704, 0.46, 1.78, 0.10, 0.112, tint(P, 0.72));
      sideStrip(m, sx, sx * 0.704, 0.46, 1.78, 0.52, 0.532, tint(P, 0.72));
      const dx0 = sx > 0 ? 0.70 : -0.725, dx1 = sx > 0 ? 0.725 : -0.70;
      addBoxNoBot(m, dx0, 0.80, 0.16, dx1, 0.835, 0.26, 16, PAL.chrome);
      // side window on box
      sideStrip(m, sx, sx * 0.704, 1.30, 1.62, -1.90, -1.30, PAL.glassDark);
    }
    // stripe across front of cab
    addBoxNoBot(m, -0.58, 0.78, 2.00, 0.58, 0.94, 2.006, 16, B1.rescueRed);
    addBoxNoBot(m, -0.58, 0.73, 2.00, 0.58, 0.765, 2.006, 16, B1.rescueOrg);

    // Roof lightbars: front cab + rear box corners
    addBoxNoBot(m, -0.44, 1.68, 1.30, 0.44, 1.72, 1.50, 16, PAL.black);
    addBoxNoBot(m, -0.42, 1.72, 1.32, -0.06, 1.82, 1.48, 17, B1.lightRed);
    addBoxNoBot(m, -0.04, 1.72, 1.32,  0.04, 1.82, 1.48, 17, B1.lightWhite);
    addBoxNoBot(m,  0.06, 1.72, 1.32,  0.42, 1.82, 1.48, 17, B1.lightRed);
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.40 : -0.66, x1 = sx > 0 ? 0.66 : -0.40;
      addBoxNoBot(m, x0, 1.90, -2.04, x1, 2.02, -1.86, 17, B1.lightRed);
      const fx0 = sx > 0 ? 0.42 : -0.66, fx1 = sx > 0 ? 0.66 : -0.42;
      addBoxNoBot(m, fx0, 1.90, 0.44, fx1, 2.00, 0.62, 17, sx > 0 ? B1.lightRed : B1.lightWhite);
    }
    // roof vent
    addBoxNoBot(m, -0.22, 1.90, -0.90, 0.22, 1.98, -0.50, 16, PAL.white);
    addBoxNoBot(m, -0.18, 1.98, -0.86, 0.18, 2.00, -0.54, 16, B1.alumDk);

    // Front clip
    addBoxNoBot(m, -0.60, 0.20, 2.00, 0.60, 0.38, 2.14, 16, PAL.chrome);
    addBoxNoBot(m, -0.28, 0.42, 2.00, 0.28, 0.70, 2.025, 16, PAL.grilleDark);
    for (const gy of [0.48, 0.56, 0.64]) addBoxNoBot(m, -0.26, gy - 0.01, 2.022, 0.26, gy + 0.01, 2.036, 16, PAL.chrome);
    addBoxNoBot(m, -0.11, 0.23, 2.135, 0.11, 0.33, 2.15, 16, PAL.plate);
    for (const sx of [-1, 1]) {
      const x0 = Math.min(sx * 0.32, sx * 0.54), x1 = Math.max(sx * 0.32, sx * 0.54);
      addBoxNoBot(m, x0, 0.44, 2.00, x1, 0.66, 2.03, 16, PAL.black);
      addBoxNoBot(m, x0 + 0.012, 0.455, 2.028, x1 - 0.012, 0.645, 2.042, 17, PAL.headlight);
      // grille guard bars
    }
    addBoxNoBot(m, -0.60, 0.40, 2.12, -0.56, 0.74, 2.16, 16, PAL.chrome);
    addBoxNoBot(m,  0.56, 0.40, 2.12,  0.60, 0.74, 2.16, 16, PAL.chrome);
    addBoxNoBot(m, -0.60, 0.70, 2.12, 0.60, 0.75, 2.16, 16, PAL.chrome);

    // Rear double doors with windows, step bumper, taillights
    addBoxNoBot(m, -0.66, 0.46, -2.095, -0.01, 1.80, -2.082, 16, T);
    addBoxNoBot(m,  0.01, 0.46, -2.095,  0.66, 1.80, -2.082, 16, T);
    addBoxNoBot(m, -0.54, 1.26, -2.102, -0.12, 1.68, -2.094, 16, PAL.glassDark);
    addBoxNoBot(m,  0.12, 1.26, -2.102,  0.54, 1.68, -2.094, 16, PAL.glassDark);
    // door handles
    addBoxNoBot(m, -0.08, 0.92, -2.11, -0.03, 1.10, -2.094, 16, PAL.chrome);
    addBoxNoBot(m,  0.03, 0.92, -2.11,  0.08, 1.10, -2.094, 16, PAL.chrome);
    // rear stripe + cross
    addBoxNoBot(m, -0.70, 0.92, -2.086, 0.70, 1.12, -2.08, 16, B1.rescueRed);
    addBoxNoBot(m, -0.16, 1.40, -2.09, 0.16, 1.50, -2.084, 16, B1.rescueRed);
    addBoxNoBot(m, -0.05, 1.28, -2.09, 0.05, 1.62, -2.084, 16, B1.rescueRed);
    // chrome step bumper
    addBoxNoBot(m, -0.70, 0.18, -2.22, 0.70, 0.34, -2.08, 16, PAL.chrome);
    addBoxNoBot(m, -0.30, 0.34, -2.20, 0.30, 0.38, -2.08, 16, PAL.alloy); // step tread
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.60 : -0.69, x1 = sx > 0 ? 0.69 : -0.60;
      addBoxNoBot(m, x0, 0.50, -2.10, x1, 0.84, -2.085, 17, PAL.taillight);
      addBoxNoBot(m, x0, 1.70, -2.10, x1, 1.82, -2.085, 17, B1.lightRed);
    }
    addBoxNoBot(m, -0.10, 0.40, -2.10, 0.10, 0.48, -2.088, 16, PAL.plate);

    // Wheel arches
    for (const sx of [-1, 1]) {
      const outer = wzF > 0 ? 0.60 : 0.72;
      void outer;
      addBoxNoBot(m, sx > 0 ? 0.32 : -0.46, 0.14, wzF - 0.30, sx > 0 ? 0.46 : -0.32, 0.52, wzF + 0.30, 16, PAL.wheelWell);
      addArchSM(m, sx, wzF, cy, rW + 0.02, sx * 0.575, sx * 0.615, tint(P, 0.85), 6);
      addBoxNoBot(m, sx > 0 ? 0.34 : -0.50, 0.14, wzR - 0.32, sx > 0 ? 0.50 : -0.34, 0.54, wzR + 0.32, 16, PAL.wheelWell);
      addArchSM(m, sx, wzR, cy, rW + 0.02, sx * 0.695, sx * 0.735, tint(P, 0.85), 6);
    }
    addWheelsAt(m, [-0.54, 0.54], [wzF], rW, 0.085, segs, 5);
    addWheelsAt(m, [-0.64, 0.64], [wzR], rW, 0.09, segs, 5);
    return recenterZ(m);
  }

  globalScope.buildTruckBoatSafeMax = buildTruckBoatSafeMax;
  globalScope.buildFireTruckSafeMax = buildFireTruckSafeMax;
  globalScope.buildIceCreamTruckSafeMax = buildIceCreamTruckSafeMax;
  globalScope.buildMuscleCarSafeMax = buildMuscleCarSafeMax;
  globalScope.buildAmbulanceSafeMax = buildAmbulanceSafeMax;
  globalScope.Batch1Models = {
    buildTruckBoatSafeMax, buildFireTruckSafeMax, buildIceCreamTruckSafeMax,
    buildMuscleCarSafeMax, buildAmbulanceSafeMax,
  };
})(typeof window !== "undefined" ? window : globalThis);
