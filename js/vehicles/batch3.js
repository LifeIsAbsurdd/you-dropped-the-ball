// Safe Max Batch 3: Mail Truck, Concrete Mixer, Camper Van, Hatchback, Tow Truck
(function (globalScope) {
  "use strict";
  const { v3Sub, v3Add, v3Cross, v3Norm, CabMeshBuilder, PAL } = globalScope.YDTB_VEHICLES_COMMON;
  const { wheelCenterY, addWheelSM, addArchSM, sideStrip, addFourWheels, loftZ, addSportSpokes, addBoxNoBot, paintOf, tint, recenterZ, addWheelsAt, addSpokesAt, addDiscZ, addCylZ, FLEET, SPORT, B1 } = globalScope.YDTB_VEHICLES_COMMON.darkHelpers;

  const B3 = {
    postalWhite: [0.93, 0.94, 0.95, 2],
    postalNavy:  [0.07, 0.14, 0.40, 2],
    postalRed:   [0.80, 0.10, 0.12, 2],
    mixerOrange: [0.96, 0.46, 0.06, 2],
    drumGrey:    [0.76, 0.78, 0.80, 2],
    drumGreyDk:  [0.55, 0.57, 0.60, 2],
    steel:       [0.34, 0.36, 0.39, 2],
    steelDk:     [0.20, 0.21, 0.23, 2],
    diamond:     [0.64, 0.67, 0.71, 2],
    diamondLt:   [0.82, 0.85, 0.88, 2],
    camperTeal:  [0.18, 0.62, 0.60, 2],
    camperCream: [0.95, 0.91, 0.80, 2],
    wood:        [0.62, 0.44, 0.25, 2],
    woodDk:      [0.44, 0.30, 0.16, 2],
    surf:        [0.97, 0.80, 0.22, 2],
    surfStripe:  [0.90, 0.22, 0.24, 2],
    hatchLime:   [0.60, 0.82, 0.12, 2],
    towAmber:    [0.98, 0.70, 0.08, 2],
    beacon:      [1.00, 0.62, 0.12, 7],
    beaconBase:  [0.18, 0.18, 0.20, 2],
    curtain:     [0.84, 0.76, 0.60, 2],
  };

  // Front-facing (+Z) plate
  function frontPlate(m, x0, x1, y0, y1, z, col, mat) {
    m.addQuad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], mat || 16, col, [0, 0, 1]);
  }
  // Rear-facing (-Z) plate
  function rearPlate(m, x0, x1, y0, y1, z, col, mat) {
    m.addQuad([x1, y0, z], [x0, y0, z], [x0, y1, z], [x1, y1, z], mat || 16, col, [0, 0, -1]);
  }
  function topPlate(m, x0, x1, z0, z1, y, col) {
    m.addQuad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], 16, col, [0, 1, 0]);
  }
  // Box mirrored onto side sx (+1 / -1); xIn/xOut are positive distances from center
  function sideBox(m, sx, xIn, xOut, y0, y1, z0, z1, mat, col) {
    const a = sx > 0 ? xIn : -xOut, b = sx > 0 ? xOut : -xIn;
    addBoxNoBot(m, a, y0, z0, b, y1, z1, mat, col);
  }
  // Dark wheel well + painted arch lip on one side
  function archSide(m, sx, wz, cy, rW, xBody, trim, halfLen) {
    const hl = halfLen || 0.30;
    sideBox(m, sx, xBody - 0.30, xBody - 0.17, 0.12, cy + rW * 0.85, wz - hl, wz + hl, 16, PAL.wheelWell);
    addArchSM(m, sx, wz, cy, rW + 0.02, sx * (xBody - 0.004), sx * (xBody + 0.034), trim, 6);
  }
  // Chrome hubcaps (vintage vans) laid over the alloy dish
  function addHubcaps(m, xs, wzs, r, hw, segs) {
    const cy = wheelCenterY(r, segs);
    for (const cx of xs) {
      const sx = cx >= 0 ? 1 : -1;
      const xFace = cx + sx * (hw - 0.020);
      const nOut = [sx, 0, 0];
      for (const wz of wzs) {
        const rc = r * 0.50;
        for (let i = 0; i < segs; i++) {
          const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
          const p0 = [xFace, cy + Math.sin(a0) * rc, wz + Math.cos(a0) * rc];
          const p1 = [xFace, cy + Math.sin(a1) * rc, wz + Math.cos(a1) * rc];
          const c = [xFace + sx * 0.016, cy, wz];
          if (sx > 0) m.addTri(c, p0, p1, 16, PAL.chrome, nOut, nOut, nOut);
          else m.addTri(c, p1, p0, 16, PAL.chrome, nOut, nOut, nOut);
        }
        const rd = r * 0.15, xd = xFace + sx * 0.018;
        for (let i = 0; i < 6; i++) {
          const a0 = (i / 6) * Math.PI * 2, a1 = ((i + 1) / 6) * Math.PI * 2;
          const p0 = [xd, cy + Math.sin(a0) * rd, wz + Math.cos(a0) * rd];
          const p1 = [xd, cy + Math.sin(a1) * rd, wz + Math.cos(a1) * rd];
          if (sx > 0) m.addTri([xd, cy, wz], p0, p1, 16, PAL.alloy, nOut, nOut, nOut);
          else m.addTri([xd, cy, wz], p1, p0, 16, PAL.alloy, nOut, nOut, nOut);
        }
      }
    }
  }
  // Side mirror on stalk
  function sideMirror(m, sx, xBody, y, z, col) {
    sideBox(m, sx, xBody - 0.01, xBody + 0.10, y, y + 0.03, z - 0.02, z + 0.02, 16, PAL.black);
    sideBox(m, sx, xBody + 0.08, xBody + 0.14, y - 0.12, y + 0.10, z - 0.05, z + 0.05, 16, col || PAL.black);
  }

  // =========================================================================
  // 1. POSTAL MAIL TRUCK (LLV) — boxy white delivery truck, sloped short hood
  // =========================================================================
  function buildMailTruckSafeMax(paint) {
    const m = new CabMeshBuilder();
    const P = paintOf(paint, B3.postalWhite);
    const T = tint(P, 0.90);
    const segs = 12, rW = 0.27;
    const wzF = 1.00, wzR = -0.96;
    const cy = wheelCenterY(rW, segs);
    const xb = 0.64;

    addBoxNoBot(m, -0.42, 0.14, -1.60, 0.42, 0.34, 1.60, 16, PAL.rubber);

    // Main box body, cab through tail
    addBoxNoBot(m, -xb, 0.34, -1.70, xb, 1.72, 0.60, 16, P);
    // Roof lip
    addBoxNoBot(m, -xb + 0.015, 1.72, -1.68, xb - 0.015, 1.755, 0.58, 16, T);

    // Short sloped hood: rear edge at cab front (z 0.60, top 1.02), nose (z 1.64, top 0.80)
    {
      const x0 = -0.62, x1 = 0.62;
      const zA = 0.60, zB = 1.66, yA = 1.02, yB = 0.80, yBot = 0.34;
      m.addQuad([x0, yB, zB], [x1, yB, zB], [x1, yA, zA], [x0, yA, zA], 16, P);
      m.addQuad([x0, yBot, zB], [x1, yBot, zB], [x1, yB, zB], [x0, yB, zB], 16, P, [0, 0, 1]);
      m.addQuad([x1, yBot, zB], [x1, yBot, zA], [x1, yA, zA], [x1, yB, zB], 16, P, [1, 0, 0]);
      m.addQuad([x0, yBot, zA], [x0, yBot, zB], [x0, yB, zB], [x0, yA, zA], 16, P, [-1, 0, 0]);
      // hood panel seam
      m.addQuad([-0.40, yB + 0.004, zB - 0.02], [0.40, yB + 0.004, zB - 0.02], [0.40, yA - 0.01, zA + 0.06], [-0.40, yA - 0.01, zA + 0.06], 16, tint(P, 0.97));
    }

    // Windshield, slightly raked, split into two panes.
    // Top stays in front of the cab face (z 0.60) so the glass reaches the side-window top (y 1.60).
    {
      const zB = 0.616, zT = 0.608;
      const yB = 1.06, yT = 1.60;
      m.addQuad([-0.57, yB, zB], [-0.016, yB, zB], [-0.016, yT, zT], [-0.55, yT, zT], 16, PAL.glass, [0, 0.04, 1]);
      m.addQuad([0.016, yB, zB], [0.57, yB, zB], [0.55, yT, zT], [0.016, yT, zT], 16, PAL.glass, [0, 0.04, 1]);
      m.addQuad([-0.016, yB, zB + 0.003], [0.016, yB, zB + 0.003], [0.016, yT, zT + 0.003], [-0.016, yT, zT + 0.003], 16, P, [0, 0, 1]);
      // Thin dark windshield wipers parked flush at the bottom of both panes (4 tris total, zero z-fighting)
      const zW = zB + 0.005;
      m.addQuad([-0.50, yB + 0.022, zW], [-0.09, yB + 0.044, zW - 0.0005], [-0.09, yB + 0.062, zW - 0.0008], [-0.50, yB + 0.040, zW - 0.0003], 16, PAL.black, [0, 0.04, 1]);
      m.addQuad([ 0.09, yB + 0.022, zW], [ 0.50, yB + 0.044, zW - 0.0005], [ 0.50, yB + 0.062, zW - 0.0008], [ 0.09, yB + 0.040, zW - 0.0003], 16, PAL.black, [0, 0.04, 1]);
    }

    // Side glass: cab door windows + cargo windows
    for (const sx of [-1, 1]) {
      const x = sx * (xb + 0.004);
      // cab door window (front)
      sideStrip(m, sx, x, 1.08, 1.60, 0.10, 0.56, PAL.glass);
      // door outline
      sideStrip(m, sx, x, 0.42, 1.62, 0.06, 0.072, tint(P, 0.72));
      sideStrip(m, sx, x, 0.42, 0.432, 0.06, 0.58, tint(P, 0.72));
      // handle
      sideStrip(m, sx, sx * (xb + 0.012), 0.92, 0.955, 0.12, 0.22, PAL.black);

      // Recessed sliding side door (curb side is +X here so the 3/4 view shows it): darker inset panel
      if (sx > 0) {
        sideStrip(m, sx, x, 0.40, 1.62, -0.62, 0.02, tint(P, 0.80));
        sideStrip(m, sx, sx * (xb + 0.008), 1.08, 1.56, -0.56, -0.06, PAL.glassDark);
        // slide track above door
        sideStrip(m, sx, sx * (xb + 0.010), 1.63, 1.665, -0.70, 0.10, PAL.alloy);
        sideStrip(m, sx, sx * (xb + 0.012), 0.90, 0.94, -0.56, -0.46, PAL.black);
        // vertical recess edges
        sideStrip(m, sx, sx * (xb + 0.008), 0.40, 1.62, -0.62, -0.606, tint(P, 0.62));
        sideStrip(m, sx, sx * (xb + 0.008), 0.40, 1.62, 0.006, 0.02, tint(P, 0.62));
      } else {
        // left side: small window in cargo area
        sideStrip(m, sx, x, 1.10, 1.56, -0.56, -0.08, PAL.glassDark);
      }
      // rear side window
      sideStrip(m, sx, x, 1.12, 1.56, -1.50, -0.86, PAL.glassDark);

      // USPS-style stripes: bold navy over red, full length including hood side
      sideStrip(m, sx, sx * (xb + 0.006), 0.78, 0.92, -1.69, 0.595, B3.postalNavy);
      sideStrip(m, sx, sx * (xb + 0.006), 0.70, 0.77, -1.69, 0.595, B3.postalRed);
      // hood side stripes follow the hood (hood is narrower: 0.62)
      sideStrip(m, sx, sx * 0.624, 0.66, 0.78, 0.60, 1.64, B3.postalNavy);
      sideStrip(m, sx, sx * 0.624, 0.59, 0.65, 0.60, 1.64, B3.postalRed);
      // eagle roundel hint: navy disc with white bar
      sideStrip(m, sx, sx * (xb + 0.010), 0.98, 1.06, -1.30, -0.86, B3.postalNavy);

      sideMirror(m, sx, xb, 1.36, 0.50, PAL.black);
      archSide(m, sx, wzF, cy, rW, xb, tint(P, 0.75), 0.31);
      archSide(m, sx, wzR, cy, rW, xb, tint(P, 0.75), 0.31);
    }

    // Front: dark grille, rectangular headlights, black rubber bumper
    frontPlate(m, -0.30, 0.30, 0.46, 0.72, 1.666, PAL.grilleDark);
    for (const gy of [0.52, 0.59, 0.66]) frontPlate(m, -0.28, 0.28, gy - 0.008, gy + 0.008, 1.670, PAL.alloy);
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.34 : -0.56, x1 = sx > 0 ? 0.56 : -0.34;
      addBoxNoBot(m, x0, 0.50, 1.66, x1, 0.70, 1.685, 16, PAL.black);
      frontPlate(m, x0 + 0.02, x1 - 0.02, 0.52, 0.68, 1.688, PAL.headlight, 17);
      // amber turn signal below
      frontPlate(m, x0 + 0.02, x1 - 0.02, 0.40, 0.47, 1.666, PAL.amber);
    }
    addBoxNoBot(m, -0.68, 0.18, 1.64, 0.68, 0.36, 1.80, 16, PAL.rubber);
    frontPlate(m, -0.12, 0.12, 0.21, 0.32, 1.804, PAL.plate);

    // Rear roll-up door with horizontal slats
    rearPlate(m, -0.52, 0.52, 0.42, 1.60, -1.704, FLEET.rollup);
    for (let i = 0; i < 8; i++) {
      const y = 0.50 + i * 0.135;
      rearPlate(m, -0.50, 0.50, y, y + 0.018, -1.708, FLEET.rollupDk);
    }
    // door frame
    rearPlate(m, -0.56, -0.52, 0.40, 1.64, -1.706, tint(P, 0.78));
    rearPlate(m, 0.52, 0.56, 0.40, 1.64, -1.706, tint(P, 0.78));
    rearPlate(m, -0.56, 0.56, 1.60, 1.64, -1.706, tint(P, 0.78));
    // rear stripes
    rearPlate(m, -xb, xb, 0.78, 0.92, -1.703, B3.postalNavy);
    rearPlate(m, -xb, xb, 0.70, 0.77, -1.703, B3.postalRed);
    // black rubber rear bumper
    addBoxNoBot(m, -0.68, 0.18, -1.84, 0.68, 0.36, -1.70, 16, PAL.rubber);
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.54 : -0.62, x1 = sx > 0 ? 0.62 : -0.54;
      addBoxNoBot(m, x0, 0.40, -1.725, x1, 0.66, -1.704, 17, PAL.taillight);
    }
    rearPlate(m, -0.11, 0.11, 0.42, 0.53, -1.712, PAL.plate);

    // Small roof vent
    addBoxNoBot(m, -0.16, 1.755, -0.70, 0.16, 1.84, -0.40, 16, PAL.white);
    addBoxNoBot(m, -0.18, 1.84, -0.72, 0.18, 1.865, -0.38, 16, tint(P, 0.85));

    // Rear corner marker lamps
    for (const sx of [-1, 1]) sideBox(m, sx, xb - 0.005, xb + 0.012, 1.60, 1.68, -1.66, -1.56, 16, PAL.amber);
    // Sliding-door window frame, cab mirror stalks already, plus side steps under doors
    for (const sx of [-1, 1]) {
      sideBox(m, sx, xb - 0.01, xb + 0.06, 0.30, 0.36, 0.02, 0.52, 16, PAL.rubber);
      sideStrip(m, sx, sx * (xb + 0.009), 1.06, 1.09, -1.52, -0.84, tint(P, 0.7));
      sideStrip(m, sx, sx * (xb + 0.009), 1.54, 1.58, -1.52, -0.84, tint(P, 0.7));
    }
    sideStrip(m, 1, xb + 0.012, 1.06, 1.09, -0.58, -0.04, PAL.black);
    sideStrip(m, 1, xb + 0.012, 1.54, 1.58, -0.58, -0.04, PAL.black);
    // front bumper corner caps
    for (const sx of [-1, 1]) sideBox(m, sx, 0.62, 0.70, 0.18, 0.36, 1.64, 1.80, 16, PAL.rubber);
    // Postal eagle roundels on both flanks + vertical grille bars + cab visor
    for (const sx of [-1, 1]) {
      sideStrip(m, sx, sx * (xb + 0.012), 1.00, 1.04, -1.26, -0.90, PAL.white);
      sideStrip(m, sx, sx * (xb + 0.008), 0.36, 1.68, -1.69, -1.676, tint(P, 0.78));
      sideStrip(m, sx, sx * 0.626, 0.84, 0.88, 0.70, 1.50, tint(P, 0.80));
    }
    for (const gx of [-0.18, -0.06, 0.06, 0.18]) frontPlate(m, gx - 0.008, gx + 0.008, 0.47, 0.71, 1.672, PAL.alloy);
    addBoxNoBot(m, -0.60, 1.62, 0.58, 0.60, 1.68, 0.70, 16, tint(P, 0.88));
    // rear bumper step pads
    addBoxNoBot(m, -0.22, 0.36, -1.86, 0.22, 0.40, -1.72, 16, PAL.alloy);
    // Extra LLV detail: side marker lamps, rub rails, rear door handle, mud flaps
    for (const sx of [-1, 1]) {
      sideStrip(m, sx, sx * (xb + 0.010), 0.46, 0.52, 1.30, 1.52, PAL.amber);
      sideStrip(m, sx, sx * (xb + 0.010), 0.46, 0.52, -1.62, -1.42, PAL.taillight ? PAL.amber : PAL.amber);
      // black rub rail along the lower body
      sideStrip(m, sx, sx * (xb + 0.008), 0.40, 0.46, -1.68, 0.58, PAL.rubber);
      sideBox(m, sx, xb - 0.02, xb + 0.03, 0.10, 0.36, wzR - 0.46, wzR - 0.40, 16, PAL.rubber);
      // window frames
      sideStrip(m, sx, sx * (xb + 0.007), 1.58, 1.62, 0.08, 0.58, tint(P, 0.75));
    }
    // rear roll-up door pull handle
    rearPlate(m, -0.10, 0.10, 0.46, 0.52, -1.712, PAL.black);
    // hood latch
    frontPlate(m, -0.04, 0.04, 0.74, 0.78, 1.664, PAL.black);
    // roof marker lamps
    for (const sx of [-1, 1]) sideBox(m, sx, 0.46, 0.54, 1.755, 1.80, 0.40, 0.50, 16, PAL.amber);
    addBoxNoBot(m, -0.05, 1.755, 0.46, 0.05, 1.80, 0.54, 16, PAL.amber);
    addWheelsAt(m, [-0.58, 0.58], [wzF, wzR], rW, 0.085, segs, 5);
    return recenterZ(m);
  }

  // =========================================================================
  // 2. CONCRETE MIXER TRUCK — heavy cab + angled faceted drum, chute, A-frame
  // =========================================================================
  function buildConcreteMixerSafeMax(paint) {
    const m = new CabMeshBuilder();
    const P = paintOf(paint, B3.mixerOrange);
    const T = tint(P, 1.12, 0.02);
    const D = tint(P, 0.72);
    const segs = 10, rW = 0.34;
    const wzF = 1.62, wzR1 = -0.55, wzR2 = -1.35;
    const cy = wheelCenterY(rW, segs);

    // chassis frame rails
    addBoxNoBot(m, -0.40, 0.30, -2.25, 0.40, 0.52, 2.30, 16, B3.steelDk);
    sideBox(m, 1, 0.40, 0.46, 0.34, 0.50, -2.20, 2.20, 16, B3.steel);
    sideBox(m, -1, 0.40, 0.46, 0.34, 0.50, -2.20, 2.20, 16, B3.steel);

    // ---- Cab (conventional heavy truck) ----
    // hood
    addBoxNoBot(m, -0.56, 0.52, 1.30, 0.56, 1.22, 2.28, 16, P);
    // hood top slightly crowned via bevel shoulders
    m.addFrustum(-0.56, 0.56, 1.30, 2.28, 1.22, -0.48, 0.48, 1.32, 2.26, 1.30, 16, T, true, false);
    // cab
    addBoxNoBot(m, -0.66, 0.52, 0.62, 0.66, 1.86, 1.32, 16, P);
    m.addFrustum(-0.66, 0.66, 0.62, 1.32, 1.86, -0.58, 0.58, 0.66, 1.28, 1.96, 16, T, true, false);
    // windshield
    frontPlate(m, -0.58, 0.58, 1.34, 1.80, 1.326, PAL.glass);
    frontPlate(m, -0.02, 0.02, 1.34, 1.80, 1.330, P);
    // sun visor
    addBoxNoBot(m, -0.62, 1.80, 1.32, 0.62, 1.86, 1.42, 16, D);
    for (const sx of [-1, 1]) {
      sideStrip(m, sx, sx * 0.664, 1.32, 1.80, 0.72, 1.24, PAL.glass);
      // door seam + handle
      sideStrip(m, sx, sx * 0.664, 0.62, 1.30, 0.70, 1.26, T);
      sideStrip(m, sx, sx * 0.670, 0.62, 1.84, 0.70, 0.712, D);
      sideStrip(m, sx, sx * 0.670, 0.62, 1.84, 1.248, 1.26, D);
      sideStrip(m, sx, sx * 0.672, 1.16, 1.20, 0.76, 0.88, PAL.chrome);
      // hood side vent slats
      for (let k = 0; k < 3; k++) sideStrip(m, sx, sx * 0.564, 0.86 + k * 0.09, 0.90 + k * 0.09, 1.70, 2.10, D);
      // big vertical mirrors
      sideBox(m, sx, 0.66, 0.80, 1.30, 1.34, 1.18, 1.24, 16, PAL.black);
      sideBox(m, sx, 0.76, 0.84, 1.02, 1.70, 1.14, 1.26, 16, PAL.black);
      sideBox(m, sx, 0.835, 0.85, 1.06, 1.66, 1.15, 1.25, 16, PAL.mirrorFace);
      // step
      sideBox(m, sx, 0.46, 0.70, 0.36, 0.42, 0.66, 1.22, 16, PAL.alloy);
      archSide(m, sx, wzF, cy, rW, 0.66, D, 0.38);
    }
    // front grille chrome with dark slots
    addBoxNoBot(m, -0.40, 0.60, 2.28, 0.40, 1.18, 2.32, 16, PAL.chrome);
    for (let k = 0; k < 4; k++) frontPlate(m, -0.34, 0.34, 0.68 + k * 0.12, 0.73 + k * 0.12, 2.324, PAL.grilleDark);
    // headlights in chrome bezels
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.42 : -0.56, x1 = sx > 0 ? 0.56 : -0.42;
      addBoxNoBot(m, x0, 0.78, 2.28, x1, 1.02, 2.33, 16, PAL.chrome);
      frontPlate(m, x0 + 0.015, x1 - 0.015, 0.80, 1.00, 2.334, PAL.headlight, 17);
    }
    // chrome bumper
    addBoxNoBot(m, -0.72, 0.30, 2.28, 0.72, 0.52, 2.46, 16, PAL.chrome);
    frontPlate(m, -0.12, 0.12, 0.34, 0.46, 2.464, PAL.plate);

    // amber roof beacons
    for (const sx of [-1, 1]) {
      sideBox(m, sx, 0.30, 0.44, 1.96, 2.00, 0.86, 1.04, 16, B3.beaconBase);
      sideBox(m, sx, 0.31, 0.43, 2.00, 2.12, 0.87, 1.03, 16, PAL.amber);
    }

    // chrome vertical exhaust stack behind cab (left side)
    m.addCylinderAxis([-0.74, 0.60, 0.46], [-0.74, 2.30, 0.46], 0.055, 0.055, 8, 16, PAL.chrome, false, false, false);
    m.addCylinderAxis([-0.74, 2.30, 0.46], [-0.74, 2.36, 0.40], 0.055, 0.05, 8, 16, PAL.chrome, false, false, true);
    // heat shield
    m.addCylinderAxis([-0.74, 0.80, 0.46], [-0.74, 1.60, 0.46], 0.075, 0.075, 8, 16, PAL.alloy, false, false, false);

    // ---- Mixing drum, axis tilted up toward the rear ----
    const A = [0, 1.22, 0.50];   // front (low) end
    const Bp = [0, 1.78, -1.70]; // rear (high) discharge end
    const axis = v3Norm(v3Sub(Bp, A));
    const uAx = [1, 0, 0];
    const vAx = v3Norm(v3Cross(axis, uAx));
    const drumSegs = 8;
    // stations: t along axis, radius
    const stations = [
      [0.00, 0.30],
      [0.10, 0.52],
      [0.30, 0.70],
      [0.62, 0.72],
      [0.86, 0.58],
      [1.00, 0.40],
    ];
    const ringPt = (t, r, a) => {
      const c = Math.cos(a), s = Math.sin(a);
      const base = [A[0] + (Bp[0] - A[0]) * t, A[1] + (Bp[1] - A[1]) * t, A[2] + (Bp[2] - A[2]) * t];
      return [base[0] + (uAx[0] * c + vAx[0] * s) * r, base[1] + (uAx[1] * c + vAx[1] * s) * r, base[2] + (uAx[2] * c + vAx[2] * s) * r];
    };
    for (let si = 0; si < stations.length - 1; si++) {
      const [t0, r0] = stations[si], [t1, r1] = stations[si + 1];
      for (let i = 0; i < drumSegs; i++) {
        const a0 = (i / drumSegs) * Math.PI * 2, a1 = ((i + 1) / drumSegs) * Math.PI * 2;
        const p00 = ringPt(t0, r0, a0), p01 = ringPt(t0, r0, a1);
        const p10 = ringPt(t1, r1, a0), p11 = ringPt(t1, r1, a1);
        // spiral stripe: band index shifts with station
        const band = Math.floor(i + si * 1.0) % 4;
        let col = B3.drumGrey;
        if (band === 0) col = tint(P, 0.95);
        else if (band === 2) col = B3.drumGreyDk;
        m.addQuad(p00, p01, p11, p10, 16, col);
      }
    }
    // front drum cap
    for (let i = 0; i < drumSegs; i++) {
      const a0 = (i / drumSegs) * Math.PI * 2, a1 = ((i + 1) / drumSegs) * Math.PI * 2;
      m.addTri(A, ringPt(0, 0.30, a1), ringPt(0, 0.30, a0), 16, B3.drumGreyDk);
    }
    // rear opening ring (dark mouth)
    for (let i = 0; i < drumSegs; i++) {
      const a0 = (i / drumSegs) * Math.PI * 2, a1 = ((i + 1) / drumSegs) * Math.PI * 2;
      m.addQuad(ringPt(1.0, 0.40, a0), ringPt(1.0, 0.40, a1), ringPt(1.0, 0.26, a1), ringPt(1.0, 0.26, a0), 16, PAL.chrome);
      m.addTri(Bp, ringPt(1.0, 0.26, a0), ringPt(1.0, 0.26, a1), 16, PAL.grilleDark);
    }
    // drum roller ring near front
    for (let i = 0; i < drumSegs; i++) {
      const a0 = (i / drumSegs) * Math.PI * 2, a1 = ((i + 1) / drumSegs) * Math.PI * 2;
      m.addQuad(ringPt(0.16, 0.60, a0), ringPt(0.16, 0.60, a1), ringPt(0.20, 0.62, a1), ringPt(0.20, 0.62, a0), 16, B3.steel);
    }

    // front drum pedestal behind cab
    addBoxNoBot(m, -0.34, 0.52, 0.30, 0.34, 1.10, 0.62, 16, B3.steel);
    // rear support A-frame
    for (const sx of [-1, 1]) {
      m.addStrut([sx * 0.46, 0.52, -1.95], [sx * 0.16, 1.62, -1.62], 0.07, 0.07, 16, B3.steel);
      m.addStrut([sx * 0.46, 0.52, -1.50], [sx * 0.16, 1.62, -1.62], 0.06, 0.06, 16, B3.steel);
    }
    addBoxNoBot(m, -0.50, 0.50, -2.00, 0.50, 0.60, -1.46, 16, B3.steel);
    addBoxNoBot(m, -0.20, 1.52, -1.72, 0.20, 1.66, -1.52, 16, B3.steelDk);

    // rear pouring chute: trough angled down and back from drum mouth
    {
      const c0 = [0, 1.62, -1.78], c1 = [0, 1.05, -2.40];
      m.addStrut([c0[0], c0[1] - 0.06, c0[2]], [c1[0], c1[1] - 0.06, c1[2]], 0.34, 0.04, 16, B3.steel);
      m.addStrut([c0[0] - 0.16, c0[1] + 0.04, c0[2]], [c1[0] - 0.16, c1[1] + 0.04, c1[2]], 0.035, 0.16, 16, B3.drumGreyDk);
      m.addStrut([c0[0] + 0.16, c0[1] + 0.04, c0[2]], [c1[0] + 0.16, c1[1] + 0.04, c1[2]], 0.035, 0.16, 16, B3.drumGreyDk);
      // swing joint
      m.addCylinderAxis([0, 1.50, -1.70], [0, 1.66, -1.70], 0.05, 0.05, 6, 16, PAL.chrome, false, true, true);
    }
    // fold-down extension chute tucked under
    m.addStrut([0.0, 1.00, -2.36], [0.22, 0.78, -2.05], 0.26, 0.04, 16, B3.steel);

    // side water tank (right side), horizontal cylinder
    m.addCylinderAxis([0.62, 0.78, -0.30], [0.62, 0.78, 0.42], 0.20, 0.20, 10, 16, PAL.alloy, false, true, true);
    for (const zz of [-0.22, 0.34]) m.addCylinderAxis([0.62, 0.78, zz - 0.015], [0.62, 0.78, zz + 0.015], 0.208, 0.208, 10, 16, B3.steel, false, false, false);
    // left side toolbox
    sideBox(m, -1, 0.46, 0.78, 0.52, 0.92, -0.26, 0.40, 16, D);
    sideBox(m, -1, 0.78, 0.79, 0.70, 0.74, -0.10, 0.02, 16, PAL.chrome);

    // rear mud flaps + tail lights + underride bar
    for (const sx of [-1, 1]) {
      sideBox(m, sx, 0.50, 0.74, 0.10, 0.50, -2.22, -2.18, 16, PAL.rubber);
      sideBox(m, sx, 0.50, 0.66, 0.56, 0.70, -2.27, -2.22, 17, PAL.taillight);
    }
    addBoxNoBot(m, -0.70, 0.30, -2.30, 0.70, 0.42, -2.22, 16, B3.steel);
    rearPlate(m, -0.62, 0.62, 0.62, 0.74, -2.26, B3.steel);
    // rear fenders over tandem axles
    for (const sx of [-1, 1]) {
      sideBox(m, sx, 0.50, 0.80, cy + rW + 0.06, cy + rW + 0.12, wzR2 - 0.42, wzR1 + 0.42, 16, B3.steelDk);
    }

    // wheels: front single, rear tandem with duals (outer + inner)
    addWheelsAt(m, [-0.62, 0.62], [wzF], rW, 0.10, segs, 6);
    addWheelsAt(m, [-0.70, 0.70], [wzR1, wzR2], rW, 0.10, segs, 6);
    return recenterZ(m);
  }

  // =========================================================================
  // 3. VINTAGE CAMPER VAN — two-tone rounded van, V-nose, roof rack + surfboard
  // =========================================================================
  function buildCamperVanSafeMax(paint) {
    const m = new CabMeshBuilder();
    const P = paintOf(paint, B3.camperTeal);      // lower body
    const U = B3.camperCream;                      // upper body stays cream (two-tone)
    const D = tint(P, 0.72);
    const segs = 12, rW = 0.26;
    const wzF = 1.12, wzR = -1.08;
    const cy = wheelCenterY(rW, segs);

    // Lower body via loft: rounded tail, broad flat-ish VW front panel. station [z, xBottom, xTop, yBottom, yTop]
    const belt = 1.02;
    const lower = [
      [-1.78, 0.50, 0.56, 0.30, 0.62],
      [-1.70, 0.58, 0.64, 0.28, belt],
      [-1.40, 0.62, 0.68, 0.28, belt],
      [ 1.20, 0.62, 0.68, 0.28, belt],
      [ 1.56, 0.61, 0.67, 0.28, belt],
      [ 1.72, 0.55, 0.61, 0.30, belt],
    ];
    loftZ(m, lower, 16, P, true, true, false);
    const zF = 1.72; // lower front panel plane
    // Upper body, cream, with rounded roof; front left open for the raked split windshield
    const upper = [
      [-1.76, 0.50, 0.44, belt, 1.30],
      [-1.68, 0.62, 0.56, belt, 1.62],
      [-1.40, 0.66, 0.60, belt, 1.70],
      [ 1.10, 0.66, 0.60, belt, 1.70],
      [ 1.36, 0.65, 0.59, belt, 1.70],
    ];
    loftZ(m, upper, 16, U, true, false, false);
    // belt stripe (cream pinstripe over teal)
    for (const sx of [-1, 1]) sideStrip(m, sx, sx * 0.684, belt - 0.03, belt + 0.01, -1.66, 1.56, U);

    // ---- Front: gently raked split windshield + VW bus nose ----
    // Windshield plane: bottom edge on the beltline, top edge tucked under the roof brow.
    const wsB = { y: 1.06, z: 1.705 };
    const wsT = { y: 1.585, z: 1.50 };
    const wsDY = wsT.y - wsB.y, wsDZ = wsT.z - wsB.z;
    const wsL = Math.hypot(wsDY, wsDZ);
    const wsN = [0, -wsDZ / wsL, wsDY / wsL]; // outward: +Z and slightly +Y
    const zOnWs = (y) => wsB.z + (y - wsB.y) * (wsDZ / wsDY);
    const wsOff = 0.008;
    const zp = (y, o) => zOnWs(y) + o;
    const xWsB = 0.585, xWsT = 0.545; // half-width of glass at bottom / top

    // Cream A-pillar cheeks + roof, closing the cabin from the loft end (z 1.36) to the raked front
    for (const sx of [-1, 1]) {
      const nOut = [sx, 0, 0];
      // side cheek: rear edge at loft end, front edge follows windshield rake
      const a = [sx * 0.65, belt, 1.36];          // belt rear
      const b = [sx * 0.61, belt, wsB.z];         // belt front
      const c = [sx * 0.55, wsT.y, wsT.z];        // top front
      const d = [sx * 0.59, 1.70, 1.36];          // top rear
      const e = [sx * 0.555, 1.685, 1.565];       // brow front corner
      if (sx > 0) {
        m.addQuad(a, b, c, d, 16, U, nOut);
        m.addTri(d, c, e, 16, U, nOut, nOut, nOut);
      } else {
        m.addQuad(b, a, d, c, 16, U, nOut);
        m.addTri(d, e, c, 16, U, nOut, nOut, nOut);
      }
    }
    // Roof top from loft end to the brow lip
    m.addQuad([-0.59, 1.70, 1.36], [-0.555, 1.685, 1.565], [0.555, 1.685, 1.565], [0.59, 1.70, 1.36], 16, U, [0, 1, 0]);
    // Brow front lip (overhang above the windshield)
    m.addQuad([-0.555, 1.60, 1.575], [0.555, 1.60, 1.575], [0.555, 1.685, 1.565], [-0.555, 1.685, 1.565], 16, U, [0, 0.15, 1]);
    // Brow underside from lip back down to the windshield top
    m.addQuad([-0.545, 1.60, 1.575], [-0.545, wsT.y, wsT.z - 0.004], [0.545, wsT.y, wsT.z - 0.004], [0.545, 1.60, 1.575], 16, tint(U, 0.86), [0, -1, 0.2]);

    // Windshield surround (cream frame) slightly proud of the raked plane, then glass on top
    {
      const o = 0.004;
      m.addQuad([-0.60, belt, zp(belt, o)], [0.60, belt, zp(belt, o)], [0.565, 1.60, zp(1.60, o)], [-0.565, 1.60, zp(1.60, o)], 16, U, wsN);
    }
    // Two split panes in light/medium blue-tinted glass (same PAL.glass as the side windows)
    const gY0 = 1.085, gY1 = 1.565;
    const gx = (y, xb, xt) => xb + (xt - xb) * (y - wsB.y) / wsDY;
    for (const sx of [-1, 1]) {
      const inB = 0.022, outPad = 0.028;
      const xi0 = sx * inB, xo0 = sx * (gx(gY0, xWsB, xWsT) - outPad + 0.0);
      const xi1 = sx * inB, xo1 = sx * (gx(gY1, xWsB, xWsT) - outPad + 0.0);
      const q = [
        [xi0, gY0, zp(gY0, wsOff)],
        [xo0, gY0, zp(gY0, wsOff)],
        [xo1, gY1, zp(gY1, wsOff)],
        [xi1, gY1, zp(gY1, wsOff)],
      ];
      if (sx > 0) m.addQuad(q[0], q[1], q[2], q[3], 16, PAL.glass, wsN);
      else m.addQuad(q[1], q[0], q[3], q[2], 16, PAL.glass, wsN);
    }
    // Thin vertical center mullion
    {
      const o = wsOff + 0.004;
      m.addQuad([-0.020, gY0 - 0.01, zp(gY0 - 0.01, o)], [0.020, gY0 - 0.01, zp(gY0 - 0.01, o)], [0.020, gY1 + 0.01, zp(gY1 + 0.01, o)], [-0.020, gY1 + 0.01, zp(gY1 + 0.01, o)], 16, tint(U, 0.92), wsN);
    }
    // Subtle wipers: two thin dark blades resting along the bottom of each pane
    for (const sx of [-1, 1]) {
      const o = wsOff + 0.005;
      const y0 = gY0 + 0.012, y1 = gY0 + 0.034;
      const xa = sx * 0.07, xb2 = sx * 0.47;
      const q = [
        [xa, y0, zp(y0, o)], [xb2, y0 + 0.05, zp(y0 + 0.05, o)],
        [xb2, y1 + 0.05, zp(y1 + 0.05, o)], [xa, y1, zp(y1, o)],
      ];
      if (sx > 0) m.addQuad(q[0], q[1], q[2], q[3], 16, PAL.black, wsN);
      else m.addQuad(q[1], q[0], q[3], q[2], 16, PAL.black, wsN);
    }

    // V-shaped two-tone contour: cream panel sweeping down from under the windshield corners to the emblem
    {
      const z = zF + 0.006;
      const n = [0, 0, 1];
      // cream band across the top of the nose, V bottom edge
      m.addQuad([-0.60, 0.93, z], [0.60, 0.93, z], [0.605, belt, z], [-0.605, belt, z], 16, U, n);
      m.addTri([-0.60, 0.93, z], [0, 0.70, z], [0.60, 0.93, z], 16, U, n, n, n);
      // thin darker V crease lines just below the contour for definition
      const z2 = z + 0.003;
      for (const sx of [-1, 1]) {
        const q = [
          [sx * 0.60, 0.915, z2], [sx * 0.0, 0.685, z2],
          [sx * 0.0, 0.715, z2], [sx * 0.60, 0.945, z2],
        ];
      }
      // bold dark knockoff circular car badge: charcoal ring, cream field, dark V-over-W monogram
      const badgeY = 0.735;
      const badgeDark = [0.14, 0.15, 0.17, 2];
      const badgeR = 0.112;
      // proud charcoal rim (side wall catches edge light) + dark face
      addCylZ(m, 0, badgeY, zF + 0.008, zF + 0.020, badgeR, 16, 16, badgeDark, false, false);
      addDiscZ(m, 0, badgeY, zF + 0.020, badgeR, 16, 16, badgeDark, true);
      // clean cream inner backing, inset so the dark ring reads as a bold border
      addDiscZ(m, 0, badgeY, zF + 0.024, 0.086, 16, 16, tint(U, 1.0), true);
      const mz = zF + 0.028;
      const barW = 0.017;
      function badgeBar(x0, y0, x1, y1) {
        const dx = x1 - x0, dy = y1 - y0;
        const len = Math.hypot(dx, dy) || 1;
        const px = (-dy / len) * (barW * 0.5);
        const py = ( dx / len) * (barW * 0.5);
        const a = [x0 + px, badgeY + y0 + py, mz];
        const b = [x1 + px, badgeY + y1 + py, mz];
        const c = [x1 - px, badgeY + y1 - py, mz];
        const d = [x0 - px, badgeY + y0 - py, mz];
        m.addQuad(a, d, c, b, 16, badgeDark, [0, 0, 1]);
      }
      // horizontal divider across the cream field (classic round car-badge split)
      badgeBar(-0.078, 0.0, 0.078, 0.0);
      // upper V, arms meeting just above the divider
      badgeBar(-0.046, 0.066, 0.0, 0.010);
      badgeBar( 0.046, 0.066, 0.0, 0.010);
      // lower W: outer legs down to the valleys, inner legs up to the center peak
      badgeBar(-0.070, -0.008, -0.036, -0.064);
      badgeBar(-0.036, -0.064,  0.0,   -0.014);
      badgeBar( 0.0,   -0.014,  0.036, -0.064);
      badgeBar( 0.036, -0.064,  0.070, -0.008);
    }
    // Round headlights: thin dark bezel, chrome ring, bright warm-white lens
    for (const sx of [-1, 1]) {
      const hx = sx * 0.41, hy = 0.70;
      addCylZ(m, hx, hy, zF - 0.01, zF + 0.030, 0.128, 12, 16, PAL.black, false, false);
      addDiscZ(m, hx, hy, zF + 0.031, 0.128, 12, 16, PAL.black, true);
      addCylZ(m, hx, hy, zF + 0.026, zF + 0.046, 0.108, 12, 16, PAL.chrome, false, false);
      addDiscZ(m, hx, hy, zF + 0.048, 0.092, 12, 17, PAL.headlight, true);
      // small amber turn-signal lens above/beside, toward the outer corner
      const tx = sx * 0.455, ty = 0.885;
      addCylZ(m, tx, ty, zF - 0.005, zF + 0.026, 0.046, 8, 16, PAL.chrome, false, false);
      addDiscZ(m, tx, ty, zF + 0.028, 0.036, 8, 16, PAL.amber, true);
    }
    // chrome front bumper with overriders + small front license plate
    addBoxNoBot(m, -0.68, 0.24, 1.66, 0.68, 0.35, 1.84, 16, PAL.chrome);
    for (const sx of [-1, 1]) sideBox(m, sx, 0.24, 0.30, 0.30, 0.52, 1.78, 1.85, 16, PAL.chrome);
    frontPlate(m, -0.12, 0.12, 0.255, 0.34, 1.844, PAL.plate);

    // Side windows: wrap-around multi-pane
    for (const sx of [-1, 1]) {
      const x = sx * 0.664;
      // front door window
      sideStrip(m, sx, x, 1.10, 1.56, 0.62, 1.30, PAL.glass);
      // middle windows (two panes)
      sideStrip(m, sx, x, 1.10, 1.56, -0.30, 0.56, PAL.glass);
      sideStrip(m, sx, sx * 0.668, 1.10, 1.56, 0.12, 0.15, U);
      // rear side window
      sideStrip(m, sx, x, 1.10, 1.54, -1.36, -0.38, PAL.glass);
      sideStrip(m, sx, sx * 0.668, 1.10, 1.54, -0.90, -0.87, U);
      // curtain hint in rear window
      sideStrip(m, sx, sx * 0.667, 1.12, 1.30, -1.32, -0.94, B3.curtain);
      // door seams
      sideStrip(m, sx, sx * 0.686, 0.36, 1.58, 0.58, 0.592, D);
      sideStrip(m, sx, sx * 0.686, 0.36, 1.58, 1.32, 1.332, D);
      sideStrip(m, sx, sx * 0.688, 0.94, 0.975, 0.66, 0.78, PAL.chrome);
      // sliding side panel line (camper)
      sideStrip(m, sx, sx * 0.686, 0.36, 1.02, -0.34, -0.328, D);
      sideMirror(m, sx, 0.66, 1.30, 1.34, PAL.chrome);
      archSide(m, sx, wzF, cy, rW, 0.68, tint(P, 0.85), 0.30);
      archSide(m, sx, wzR, cy, rW, 0.68, tint(P, 0.85), 0.30);
      // lower rocker chrome trim
      sideStrip(m, sx, sx * 0.684, 0.30, 0.35, -1.62, 1.50, PAL.chrome);
    }

    // Rear: engine lid with vents, window, taillights, bumper
    rearPlate(m, -0.40, 0.40, 1.12, 1.50, -1.766, PAL.glass);
    for (let k = 0; k < 4; k++) rearPlate(m, -0.30, 0.30, 0.62 + k * 0.08, 0.65 + k * 0.08, -1.786, D);
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.44 : -0.56, x1 = sx > 0 ? 0.56 : -0.44;
      addBoxNoBot(m, x0, 0.62, -1.80, x1, 0.80, -1.77, 17, PAL.taillight);
    }
    addBoxNoBot(m, -0.64, 0.24, -1.90, 0.64, 0.34, -1.76, 16, PAL.chrome);
    rearPlate(m, -0.11, 0.11, 0.40, 0.50, -1.79, PAL.plate);

    // Rooftop wood-slat luggage rack
    const ry = 1.72;
    for (const sx of [-1, 1]) {
      sideBox(m, sx, 0.44, 0.48, ry, ry + 0.07, -1.30, 0.90, 16, PAL.chrome);
      for (const zz of [-1.22, -0.20, 0.82]) sideBox(m, sx, 0.44, 0.47, 1.69, ry, zz - 0.02, zz + 0.02, 16, PAL.chrome);
    }
    for (let k = 0; k < 6; k++) {
      const zz = -1.22 + k * 0.40;
      addBoxNoBot(m, -0.44, ry + 0.01, zz - 0.035, 0.44, ry + 0.045, zz + 0.035, 16, k % 2 ? B3.wood : B3.woodDk);
    }
    // cross rails front/back
    addBoxNoBot(m, -0.48, ry, -1.32, 0.48, ry + 0.06, -1.28, 16, PAL.chrome);
    addBoxNoBot(m, -0.48, ry, 0.88, 0.48, ry + 0.06, 0.92, 16, PAL.chrome);

    // Surfboard strapped on the rack (pointed nose +Z), slightly to one side
    {
      const by = ry + 0.05, sx0 = 0.10;
      const outline = [
        [0.86, 0.00], [0.70, 0.13], [0.30, 0.17], [-0.40, 0.17], [-0.95, 0.14], [-1.12, 0.08],
        [-1.12, -0.08], [-0.95, -0.14], [-0.40, -0.17], [0.30, -0.17], [0.70, -0.13],
      ];
      const th = 0.05;
      const n = outline.length;
      for (let i = 0; i < n; i++) {
        const a = outline[i], b = outline[(i + 1) % n];
        m.addQuad([sx0 + a[1], by, a[0]], [sx0 + b[1], by, b[0]], [sx0 + b[1], by + th, b[0]], [sx0 + a[1], by + th, a[0]], 16, B3.surf);
      }
      for (let i = 1; i < n - 1; i++) {
        m.addTri([sx0, by + th, -0.1], [sx0 + outline[i][1], by + th, outline[i][0]], [sx0 + outline[i + 1][1], by + th, outline[i + 1][0]], 16, B3.surf, [0, 1, 0], [0, 1, 0], [0, 1, 0]);
      }
      m.addTri([sx0, by + th, -0.1], [sx0 + outline[n - 1][1], by + th, outline[n - 1][0]], [sx0 + outline[0][1], by + th, outline[0][0]], 16, B3.surf, [0, 1, 0], [0, 1, 0], [0, 1, 0]);
      // center stripe
      topPlate(m, sx0 - 0.025, sx0 + 0.025, -1.05, 0.74, by + th + 0.003, B3.surfStripe);
      // straps
      for (const zz of [-0.70, 0.40]) addBoxNoBot(m, sx0 - 0.19, by - 0.005, zz - 0.02, sx0 + 0.19, by + th + 0.012, zz + 0.02, 16, PAL.black);
    }

    addWheelsAt(m, [-0.62, 0.62], [wzF, wzR], rW, 0.08, segs, false);
    addHubcaps(m, [-0.62, 0.62], [wzF, wzR], rW, 0.08, segs);
    return recenterZ(m);
  }

  // =========================================================================
  // 4. CITY HATCHBACK — zippy 5-door compact, steep rear hatch, roof spoiler
  // =========================================================================
  function buildHatchbackSafeMax(paint) {
    const m = new CabMeshBuilder();
    const P = paintOf(paint, B3.hatchLime);
    const T = tint(P, 1.10, 0.02);
    const D = tint(P, 0.70);
    const segs = 12, rW = 0.25;
    const wzF = 0.98, wzR = -0.92;
    const cy = wheelCenterY(rW, segs);

    // Lower body: station [z, xBottom, xTop, yBottom, yTop]
    const lower = [
      [-1.62, 0.52, 0.58, 0.22, 0.62],
      [-1.54, 0.60, 0.66, 0.20, 0.74],
      [-1.20, 0.62, 0.69, 0.18, 0.78],
      [ 0.90, 0.62, 0.69, 0.18, 0.76],
      [ 1.30, 0.60, 0.66, 0.20, 0.70],
      [ 1.52, 0.54, 0.60, 0.22, 0.62],
      [ 1.62, 0.46, 0.50, 0.26, 0.56],
    ];
    loftZ(m, lower, 16, P, true, true, true);

    // Hood top (short, slightly sloped) from windshield base z 0.62 to nose
    m.addQuad([-0.66, 0.76, 0.62], [0.66, 0.76, 0.62], [0.60, 0.62, 1.52], [-0.60, 0.62, 1.52], 16, T);
    // nose top cap
    m.addQuad([-0.60, 0.62, 1.52], [0.60, 0.62, 1.52], [0.50, 0.56, 1.62], [-0.50, 0.56, 1.62], 16, T);
    // rear deck behind hatch (short)
    m.addQuad([-0.58, 0.74, -1.54], [0.58, 0.74, -1.54], [0.66, 0.78, -1.30], [-0.66, 0.78, -1.30], 16, P);

    // Greenhouse: windshield base z 0.62 -> roof front 0.10; roof to -0.95; steep hatch to -1.42
    // Use side profile quads + glass panels.
    const roofY = 1.30;
    // roof
    m.addQuad([-0.54, roofY, -0.95], [0.54, roofY, -0.95], [0.56, roofY, 0.08], [-0.56, roofY, 0.08], 16, T);
    // windshield (raked)
    m.addQuad([-0.62, 0.78, 0.64], [0.62, 0.78, 0.64], [0.56, roofY, 0.08], [-0.56, roofY, 0.08], 16, PAL.glass);
    // A-pillar edges painted
    for (const sx of [-1, 1]) {
      m.addQuad([sx * 0.62, 0.78, 0.64], [sx * 0.66, 0.76, 0.62], [sx * 0.60, roofY, 0.06], [sx * 0.56, roofY, 0.08], 16, P);
    }
    // rear hatch glass, steep
    m.addQuad([-0.54, roofY, -0.95], [0.54, roofY, -0.95], [0.60, 0.80, -1.44], [-0.60, 0.80, -1.44], 16, PAL.glassDark);
    // hatch panel below glass down to bumper line
    m.addQuad([-0.60, 0.80, -1.44], [0.60, 0.80, -1.44], [0.58, 0.40, -1.56], [-0.58, 0.40, -1.56], 16, P);
    // C-pillars
    for (const sx of [-1, 1]) {
      m.addQuad([sx * 0.54, roofY, -0.95], [sx * 0.60, roofY - 0.02, -0.93], [sx * 0.66, 0.78, -1.40], [sx * 0.60, 0.80, -1.44], 16, P);
    }
    // Side glass: front door window + rear quarter window, with a painted B-pillar between them.
    // Greenhouse sides taper inward toward the roof.
    function sideGlass(sx, zBotF, zBotR, zTopF, zTopR, yBot, yTop, col) {
      const xB = sx * 0.672, xT = sx * 0.575;
      const bF = [xB, yBot, zBotF], bR = [xB, yBot, zBotR];
      const tR = [xT, yTop, zTopR], tF = [xT, yTop, zTopF];
      if (sx > 0) m.addQuad(bF, bR, tR, tF, 16, col, [sx, 0.25, 0]);
      else m.addQuad(bR, bF, tF, tR, 16, col, [sx, 0.25, 0]);
    }
    for (const sx of [-1, 1]) {
      sideGlass(sx, 0.50, -0.02, 0.06, -0.02, 0.80, roofY - 0.03, PAL.glass);
      sideGlass(sx, -0.10, -0.86, -0.10, -0.78, 0.80, roofY - 0.03, PAL.glass);
      // B-pillar
      sideGlass(sx, -0.02, -0.10, -0.02, -0.10, 0.79, roofY - 0.01, P);
      // beltline trim under the glass
      sideStrip(m, sx, sx * 0.676, 0.765, 0.80, -1.30, 0.56, D);
      // rear quarter painted panel behind the quarter glass, filling to the C-pillar
      sideGlass(sx, -0.86, -1.28, -0.78, -0.95, 0.80, roofY - 0.03, P);
    }

    // dark lower rocker trim
    for (const sx of [-1, 1]) sideStrip(m, sx, sx * 0.692, 0.18, 0.30, -1.40, 1.30, PAL.rubber);

    // front: grille, headlights, bumper
    frontPlate(m, -0.30, 0.30, 0.36, 0.50, 1.624, PAL.grilleDark);
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.32 : -0.56, x1 = sx > 0 ? 0.56 : -0.32;
      addBoxNoBot(m, x0, 0.44, 1.56, x1, 0.58, 1.63, 16, PAL.black);
      frontPlate(m, x0 + 0.015, x1 - 0.015, 0.455, 0.565, 1.634, PAL.headlight, 17);
    }
    addBoxNoBot(m, -0.62, 0.18, 1.56, 0.62, 0.32, 1.70, 16, PAL.bumper);
    frontPlate(m, -0.20, 0.20, 0.20, 0.28, 1.704, PAL.grilleDark);
    frontPlate(m, -0.10, 0.10, 0.33, 0.41, 1.626, PAL.plate);

    // rear bumper + taillights wrapping
    addBoxNoBot(m, -0.62, 0.18, -1.70, 0.62, 0.32, -1.56, 16, PAL.bumper);
    for (const sx of [-1, 1]) {
      sideBox(m, sx, 0.46, 0.62, 0.62, 0.86, -1.56, -1.40, 17, PAL.taillight);
      rearPlate(m, sx > 0 ? 0.40 : -0.62, sx > 0 ? 0.62 : -0.40, 0.64, 0.84, -1.566, PAL.taillight, 17);
    }
    rearPlate(m, -0.10, 0.10, 0.42, 0.52, -1.566, PAL.plate);

    // sporty rear roof spoiler
    addBoxNoBot(m, -0.56, roofY - 0.02, -1.10, 0.56, roofY + 0.03, -0.94, 16, D);
    for (const sx of [-1, 1]) sideBox(m, sx, 0.50, 0.56, roofY - 0.06, roofY, -1.08, -0.96, 16, D);

    for (const sx of [-1, 1]) {
      sideMirror(m, sx, 0.66, 0.92, 0.50, P);
      archSide(m, sx, wzF, cy, rW, 0.69, D, 0.29);
      archSide(m, sx, wzR, cy, rW, 0.69, D, 0.29);
      // door seams
      sideStrip(m, sx, sx * 0.694, 0.32, 0.78, -0.04, -0.028, D);
      sideStrip(m, sx, sx * 0.694, 0.32, 0.78, 0.634, 0.646, D);
      sideStrip(m, sx, sx * 0.696, 0.70, 0.73, 0.02, 0.12, PAL.chrome);
    }

    // Fog lamps, rear diffuser fins, roof rails hint
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.40 : -0.52, x1 = sx > 0 ? 0.52 : -0.40;
      frontPlate(m, x0, x1, 0.24, 0.31, 1.708, PAL.headlight, 17);
      sideStrip(m, sx, sx * 0.694, 0.32, 0.78, -0.866, -0.854, D);
    }
    for (const fx of [-0.30, -0.10, 0.10, 0.30]) addBoxNoBot(m, fx - 0.015, 0.16, -1.72, fx + 0.015, 0.28, -1.60, 16, PAL.black);
    // Extra compact detail: window trim, fuel door, rear wiper, antenna, side markers
    for (const sx of [-1, 1]) {
      sideStrip(m, sx, sx * 0.678, 0.80, 0.825, -1.22, 0.52, PAL.black);
      sideBox(m, sx, 0.66, 0.685, 0.50, 0.58, -1.10, -1.00, 16, D); // fuel door
      sideStrip(m, sx, sx * 0.695, 0.62, 0.66, 1.20, 1.34, PAL.amber);
      // door handles already; add rear door handle
      sideStrip(m, sx, sx * 0.696, 0.68, 0.71, -0.22, -0.12, PAL.chrome);
    }
    // rear wiper on hatch glass
    m.addStrut([0.02, 0.86, -1.40], [0.28, 1.02, -1.22], 0.018, 0.012, 16, PAL.black);
    // roof antenna
    m.addCylinderAxis([0.0, roofY, -0.70], [0.0, roofY + 0.16, -0.78], 0.012, 0.006, 5, 16, PAL.black, false, false, true);
    // lower front intake
    frontPlate(m, -0.28, 0.28, 0.22, 0.32, 1.706, PAL.grilleDark);
    addWheelsAt(m, [-0.62, 0.62], [wzF, wzR], rW, 0.08, segs, 5);
    return recenterZ(m);
  }

  // =========================================================================
  // 5. FLATBED TOW TRUCK — work cab, headache rack + lightbar, rollback deck, stinger
  // =========================================================================
  function buildTowTruckSafeMax(paint) {
    const m = new CabMeshBuilder();
    const P = paintOf(paint, B3.towAmber);
    const T = tint(P, 1.08, 0.02);
    const D = tint(P, 0.70);
    const segs = 12, rW = 0.32;
    const wzF = 1.55, wzR = -1.25;
    const cy = wheelCenterY(rW, segs);

    // frame
    addBoxNoBot(m, -0.38, 0.30, -2.55, 0.38, 0.50, 2.25, 16, B3.steelDk);

    // Cab + hood
    addBoxNoBot(m, -0.58, 0.50, 1.22, 0.58, 1.16, 2.22, 16, P);
    m.addFrustum(-0.58, 0.58, 1.22, 2.22, 1.16, -0.50, 0.50, 1.24, 2.20, 1.23, 16, T, true, false);
    addBoxNoBot(m, -0.66, 0.50, 0.52, 0.66, 1.82, 1.24, 16, P);
    m.addFrustum(-0.66, 0.66, 0.52, 1.24, 1.82, -0.58, 0.58, 0.56, 1.20, 1.90, 16, T, true, false);
    frontPlate(m, -0.58, 0.58, 1.28, 1.76, 1.246, PAL.glass);
    frontPlate(m, -0.018, 0.018, 1.28, 1.76, 1.250, P);
    for (const sx of [-1, 1]) {
      sideStrip(m, sx, sx * 0.664, 1.26, 1.76, 0.62, 1.16, PAL.glass);
      sideStrip(m, sx, sx * 0.664, 0.58, 1.24, 0.60, 1.18, T);
      sideStrip(m, sx, sx * 0.670, 0.58, 1.78, 0.60, 0.612, D);
      sideStrip(m, sx, sx * 0.670, 0.58, 1.78, 1.168, 1.18, D);
      sideStrip(m, sx, sx * 0.672, 1.12, 1.155, 0.66, 0.78, PAL.chrome);
      sideMirror(m, sx, 0.66, 1.50, 1.12, PAL.black);
      sideBox(m, sx, 0.72, 0.80, 1.10, 1.62, 1.08, 1.18, 16, PAL.black);
      archSide(m, sx, wzF, cy, rW, 0.66, D, 0.36);
      // hood side stripe
      sideStrip(m, sx, sx * 0.584, 0.84, 0.92, 1.30, 2.18, D);
    }
    // chrome grille
    addBoxNoBot(m, -0.36, 0.62, 2.22, 0.36, 1.12, 2.27, 16, PAL.chrome);
    for (let k = 0; k < 4; k++) frontPlate(m, -0.32, 0.32, 0.68 + k * 0.105, 0.72 + k * 0.105, 2.274, PAL.grilleDark);
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.40 : -0.56, x1 = sx > 0 ? 0.56 : -0.40;
      addBoxNoBot(m, x0, 0.76, 2.22, x1, 1.00, 2.27, 16, PAL.chrome);
      frontPlate(m, x0 + 0.015, x1 - 0.015, 0.78, 0.98, 2.274, PAL.headlight, 17);
    }
    addBoxNoBot(m, -0.72, 0.30, 2.22, 0.72, 0.50, 2.40, 16, PAL.chrome);
    frontPlate(m, -0.12, 0.12, 0.33, 0.45, 2.404, PAL.plate);

    // Headache rack behind cab
    for (const sx of [-1, 1]) {
      sideBox(m, sx, 0.58, 0.64, 0.56, 1.92, 0.36, 0.44, 16, B3.steel);
    }
    addBoxNoBot(m, -0.64, 1.84, 0.36, 0.64, 1.92, 0.44, 16, B3.steel);
    addBoxNoBot(m, -0.64, 1.20, 0.36, 0.64, 1.26, 0.44, 16, B3.steel);
    // mesh bars
    for (let k = 0; k < 5; k++) {
      const x = -0.44 + k * 0.22;
      addBoxNoBot(m, x - 0.012, 1.26, 0.38, x + 0.012, 1.84, 0.42, 16, B3.steelDk);
    }
    // amber lightbar on top of rack
    addBoxNoBot(m, -0.56, 1.92, 0.34, 0.56, 1.97, 0.46, 16, B3.beaconBase);
    for (let k = 0; k < 6; k++) {
      const x0 = -0.54 + k * 0.18;
      addBoxNoBot(m, x0, 1.97, 0.35, x0 + 0.15, 2.06, 0.45, 16, PAL.amber);
    }
    // twin work spotlights
    for (const sx of [-1, 1]) {
      sideBox(m, sx, 0.40, 0.52, 1.70, 1.82, 0.28, 0.36, 16, PAL.black);
      rearPlate(m, sx > 0 ? 0.41 : -0.51, sx > 0 ? 0.51 : -0.41, 1.71, 1.81, 0.276, PAL.headlight, 17);
    }

    // Winch drum behind cab, between rack and bed
    m.addCylinderX(0, 0.70, 0.16, 0.13, 0.22, 10, 16, B3.steelDk, false, true, true);
    m.addCylinderX(-0.22, 0.70, 0.16, 0.16, 0.03, 10, 16, PAL.alloy, false, true, true);
    m.addCylinderX( 0.22, 0.70, 0.16, 0.16, 0.03, 10, 16, PAL.alloy, false, true, true);
    // cable hint
    m.addStrut([0, 0.70, 0.02], [0, 0.62, -0.30], 0.02, 0.02, 16, PAL.chrome);

    // Flatbed rollback deck
    const bedY0 = 0.56, bedY1 = 0.68;
    addBoxNoBot(m, -0.78, bedY0, -2.50, 0.78, bedY1, 0.30, 16, B3.diamond);
    // diamond-plate pattern: small raised diamonds on deck top
    for (let iz = 0; iz < 9; iz++) {
      for (let ix = 0; ix < 5; ix++) {
        const cx = -0.60 + ix * 0.30 + (iz % 2) * 0.15;
        const cz = -2.36 + iz * 0.31;
        if (cx > 0.70 || cx < -0.70) continue;
        const s = 0.045;
        m.addQuad([cx, bedY1 + 0.008, cz + s], [cx + s, bedY1 + 0.008, cz], [cx, bedY1 + 0.008, cz - s], [cx - s, bedY1 + 0.008, cz], 16, (ix + iz) % 2 ? B3.diamondLt : B3.steel, [0, 1, 0]);
      }
    }
    // side rails of bed (painted)
    for (const sx of [-1, 1]) {
      sideBox(m, sx, 0.78, 0.82, bedY0 - 0.02, bedY1 + 0.02, -2.50, 0.30, 16, P);
      // safety rails: posts + top rail
      for (const zz of [-2.40, -1.60, -0.80, 0.10]) sideBox(m, sx, 0.76, 0.80, bedY1, bedY1 + 0.26, zz - 0.02, zz + 0.02, 16, B3.steel);
      sideBox(m, sx, 0.755, 0.805, bedY1 + 0.24, bedY1 + 0.29, -2.46, 0.16, 16, B3.steel);
      // amber marker lights on rail
      sideBox(m, sx, 0.805, 0.815, bedY1 + 0.10, bedY1 + 0.16, -2.30, -2.22, 17, B3.beacon);
    }
    // rear tail-bar
    addBoxNoBot(m, -0.82, 0.40, -2.62, 0.82, 0.56, -2.50, 16, B3.steel);
    for (const sx of [-1, 1]) {
      sideBox(m, sx, 0.62, 0.78, 0.42, 0.54, -2.63, -2.615, 17, PAL.taillight);
      // mud flap
      sideBox(m, sx, 0.52, 0.78, 0.08, 0.40, -2.10, -2.06, 16, PAL.rubber);
    }
    rearPlate(m, -0.12, 0.12, 0.43, 0.53, -2.624, PAL.plate);
    // reflective chevrons on tail bar
    for (let k = 0; k < 4; k++) {
      const x = -0.40 + k * 0.20;
      rearPlate(m, x, x + 0.10, 0.42, 0.54, -2.623, k % 2 ? B3.towAmber : PAL.white);
    }

    // wheel-lift stinger extending rearward and down
    m.addStrut([0, 0.46, -2.50], [0, 0.34, -3.05], 0.14, 0.10, 16, B3.steel);
    addBoxNoBot(m, -0.46, 0.26, -3.16, 0.46, 0.36, -3.02, 16, B3.steel);
    for (const sx of [-1, 1]) sideBox(m, sx, 0.34, 0.48, 0.24, 0.42, -3.20, -3.00, 16, PAL.rubber);

    // rear fenders
    for (const sx of [-1, 1]) {
      sideBox(m, sx, 0.46, 0.80, cy + rW + 0.04, cy + rW + 0.10, wzR - 0.40, wzR + 0.40, 16, B3.steelDk);
    }

    addWheelsAt(m, [-0.62, 0.62], [wzF], rW, 0.10, segs, 6);
    addWheelsAt(m, [-0.68, 0.68], [wzR], rW, 0.10, segs, 6);
    return recenterZ(m);
  }

  globalScope.buildMailTruckSafeMax = buildMailTruckSafeMax;
  globalScope.buildConcreteMixerSafeMax = buildConcreteMixerSafeMax;
  globalScope.buildCamperVanSafeMax = buildCamperVanSafeMax;
  globalScope.buildHatchbackSafeMax = buildHatchbackSafeMax;
  globalScope.buildTowTruckSafeMax = buildTowTruckSafeMax;
  globalScope.Batch3Models = {
    buildMailTruckSafeMax, buildConcreteMixerSafeMax, buildCamperVanSafeMax,
    buildHatchbackSafeMax, buildTowTruckSafeMax,
  };
})(typeof window !== "undefined" ? window : globalThis);
