// Static apartment room geometry (floor, walls, window, desk, PC, stool, corkboard, calendar) + pcPluggedIn
(function () {
  "use strict";
  const S = window._YDTB_SCENE;
  const { XW, ZF, ZCH, XB, ZB, YC, WIN, STOOL, DESK, BULB, CAL, ALBUM_SPOT, CORK, STANDING_SPOTS, v3Norm, MeshBuilder, CORK_W, CORK_H, CORK_LAYOUT } = S;
let pcPluggedIn = true;
// v130 WIP Pass 1: outlet moved left to the exact middle of the left-wall section between the desk's far
// end (z = DESK.z2 = 3.55) and the left-wall / back-left chamfer corner (z = ZCH = 4.25): centre z = 3.90.
// Raised to y 0.60..0.96 so the desk top no longer hides it from the center standing view.
const PC_OUTLET = { z0: 3.79, z1: 4.01, y0: 0.60, y1: 0.96 };
function addCordTube(m, pts, radius, mat, col) {
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    if (Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) < 1e-5) continue;
    m.addCyl(a, b, radius, radius, 10, mat, col);
  }
  // rounded joints so the tube reads as one smooth rubber cord
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i];
    m.addCyl([p[0], p[1] - radius * 0.6, p[2]], [p[0], p[1] + radius * 0.6, p[2]], radius, radius, 10, mat, col);
  }
}
function addPcPowerCord(m) {
  const rubber = [0.105, 0.100, 0.098, 0];   // dark charcoal rubber, light enough to read in under-desk shade
  const plugCol = [0.06, 0.058, 0.055, 0];
  const strain = [0.13, 0.125, 0.12, 0];
  const wall = -XW;
  const rearX = -XW + 0.05;
  const rearY = DESK.h + 0.052;
  const rearZ = 3.04;                        // rear / right-rear of the computer chassis (chassis z 2.46..3.10)
  m.addCyl([rearX + 0.004, rearY, rearZ], [rearX - 0.014, rearY, rearZ], 0.010, 0.008, 10, 5, strain);
  const gapX = wall + 0.040;                 // in front of the left-wall baseboard (proud 0.032)
  const R = 0.0125;                          // v130: ~12.5 mm radius cord, reads from standing views without looking cartoonish
  const zc = (PC_OUTLET.z0 + PC_OUTLET.z1) * 0.5;
  const pts = [
    [rearX - 0.012, rearY, rearZ],
    [gapX, rearY - 0.03, rearZ + 0.03],
    [gapX, 0.66, 3.12],
    [gapX, 0.46, 3.24],
    [gapX, 0.30, 3.38],
    [gapX + 0.004, 0.20, 3.52],
    [gapX + 0.006, 0.150, 3.66],
    [gapX + 0.008, 0.135, 3.74]
  ];
  if (pcPluggedIn) {
    // smooth hanging loop rising into the molded plug seated in the lower socket of the centered outlet
    const dy = PC_OUTLET.y0 - 0.27;           // follow the raised outlet
    pts.push([gapX + 0.010, 0.20, 3.80]);
    pts.push([gapX + 0.030, 0.40, 3.86]);
    pts.push([wall + 0.070, 0.27 + dy, zc]);
    pts.push([wall + 0.086, 0.335 + dy, zc]);
    addCordTube(m, pts, R, 5, rubber);
    const face = wall + 0.056;
    m.addBox(face - 0.002, 0.335 + dy, zc - 0.040, face + 0.062, 0.425 + dy, zc + 0.040, 5, plugCol);   // plug head
    m.addBox(face + 0.060, 0.348 + dy, zc - 0.026, face + 0.080, 0.412 + dy, zc + 0.026, 5, strain);    // plug shoulder
    m.addCyl([wall + 0.078, 0.372 + dy, zc], [wall + 0.090, 0.345 + dy, zc], 0.012, 0.010, 10, 5, strain); // cord boot
  } else {
    pts.push([gapX + 0.05, 0.012, 4.02]);
    addCordTube(m, pts, R, 5, rubber);
    m.addBox(gapX + 0.04, 0.004, 3.64, gapX + 0.10, 0.030, 3.70, 5, plugCol);
  }
}

function buildStaticScene() {
  const m = new MeshBuilder();
  const _cp8Marks = [];
  const _cp8Mark = (name) => { _cp8Marks.push({ name, at: m.mark() }); };
  _cp8Mark("floor");

  // --- 1. Floor (Octagonal V4 footprint, MAT 1 = Beveled Cracked Floor Tiles) ---
  // Main rectangle x in [-XW, XW], z in [ZF, ZCH]
  m.addQuad([-XW, 0, ZF], [XW, 0, ZF], [XW, 0, ZCH], [-XW, 0, ZCH],
    [0,0],[1,0],[1,1],[0,1], 1, [1,1,1,0], [0,1,0]);
  // Back trapezoid (from z=ZCH to z=ZB)
  m.addQuad([-XW, 0, ZCH], [XW, 0, ZCH], [XB, 0, ZB], [-XB, 0, ZB],
    [0,0],[1,0],[1,1],[0,1], 1, [1,1,1,0], [0,1,0]);

  // --- 1b. 4 Diegetic Cracked-Tile Standing Spots (y = 0.0024..0.0038, zero HUD rings!) ---
  {
    const addCrackSeg = (x0, z0, x1, z1, w0, w1, y, mat, col) => {
      const dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz) || 1;
      const px = -dz / l, pz = dx / l;
      m.addQuad(
        [x0 + px * w0, y, z0 + pz * w0],
        [x0 - px * w0, y, z0 - pz * w0],
        [x1 - px * w1, y, z1 - pz * w1],
        [x1 + px * w1, y, z1 + pz * w1],
        [0, 0], [1, 0], [1, 1], [0, 1], mat, col, [0, 1, 0]
      );
    };
    const addTileChipPoly = (cx, cz, r, a0, sides, y, mat, col) => {
      for (let i = 1; i < sides - 1; i++) {
        const t0 = a0, t1 = a0 + (i / sides) * Math.PI * 2, t2 = a0 + ((i + 1) / sides) * Math.PI * 2;
        const r0 = r * (0.85 + 0.25 * Math.sin(t0 * 3 + cx * 7));
        const r1 = r * (0.85 + 0.25 * Math.sin(t1 * 3 + cz * 7));
        const r2 = r * (0.85 + 0.25 * Math.sin(t2 * 3 + (cx + cz) * 5));
        m.pushVert([cx + Math.cos(t0) * r0, y, cz + Math.sin(t0) * r0], [0, 1, 0], [0, 0], mat, col);
        m.pushVert([cx + Math.cos(t1) * r1, y, cz + Math.sin(t1) * r1], [0, 1, 0], [1, 0], mat, col);
        m.pushVert([cx + Math.cos(t2) * r2, y, cz + Math.sin(t2) * r2], [0, 1, 0], [1, 1], mat, col);
      }
    };
    // YDTB-4: 4 distinct, diegetic floor fractures (front / center / album / cork).
    // Each spot has its own hand-authored fracture: different paths, branch angles, chips and mortar wear.
    // All geometry is baked once into the static floor VBO (mat 3 = lit, tinted by vExtra.rgb; zero per-frame cost).
    const C_CREVICE = [0.040, 0.030, 0.021, 0]; // deep dark crack interior
    const C_HAIR    = [0.085, 0.064, 0.044, 0]; // thinner hairline cracks
    const C_LIP     = [0.64, 0.56, 0.43, 0];    // freshly chipped, lighter ceramic edge
    const C_DUST    = [0.42, 0.36, 0.27, 0];    // dusty worn stone beside the break
    const C_SPALL   = [0.25, 0.20, 0.145, 0];   // spalled / exposed tile body
    const C_MORTAR  = [0.105, 0.080, 0.058, 0]; // crumbled grout / mortar pit
    const C_FLAKE   = [0.36, 0.30, 0.22, 0];    // loose broken flake
    const Y_PATCH = 0.0016, Y_CHIP = 0.0021, Y_LIP = 0.0027, Y_CRACK = 0.0035;
    const WS = 2.3; // crack width scale for eye-level readability

    const addPoly = (pts, y, col) => {
      let cx = 0, cz = 0;
      for (const p of pts) { cx += p[0]; cz += p[1]; }
      cx /= pts.length; cz /= pts.length;
      for (let i = 0; i < pts.length; i++) {
        const p0 = pts[i], p1 = pts[(i + 1) % pts.length];
        m.pushVert([cx, y, cz], [0, 1, 0], [0, 0], 3, col);
        m.pushVert([p0[0], y, p0[1]], [0, 1, 0], [1, 0], 3, col);
        m.pushVert([p1[0], y, p1[1]], [0, 1, 0], [0, 1], 3, col);
      }
    };
    const addPath = (pts, hwIn, col, lip) => {
      const hw = hwIn.map((w) => w * WS);
      const n = pts.length;
      const nrm = [];
      for (let i = 0; i < n; i++) {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
        const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
        nrm.push([-dz / l, dx / l]);
      }
      if (lip) {
        const off = lip.off || 0.0045, sc = lip.scale || 1.35;
        for (let i = 0; i < n - 1; i++) {
          const w0 = hw[i] * sc, w1 = hw[i + 1] * sc;
          const o0x = nrm[i][0] * off * lip.side, o0z = nrm[i][1] * off * lip.side;
          const o1x = nrm[i + 1][0] * off * lip.side, o1z = nrm[i + 1][1] * off * lip.side;
          m.addQuad(
            [pts[i][0] + o0x + nrm[i][0] * w0, Y_LIP, pts[i][1] + o0z + nrm[i][1] * w0],
            [pts[i][0] + o0x - nrm[i][0] * w0, Y_LIP, pts[i][1] + o0z - nrm[i][1] * w0],
            [pts[i + 1][0] + o1x - nrm[i + 1][0] * w1, Y_LIP, pts[i + 1][1] + o1z - nrm[i + 1][1] * w1],
            [pts[i + 1][0] + o1x + nrm[i + 1][0] * w1, Y_LIP, pts[i + 1][1] + o1z + nrm[i + 1][1] * w1],
            [0, 0], [1, 0], [1, 1], [0, 1], 3, lip.col || C_LIP, [0, 1, 0]
          );
        }
      }
      for (let i = 0; i < n - 1; i++) {
        addCrackSeg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], hw[i], hw[i + 1], Y_CRACK, 3, col);
      }
    };
    const P = (ox, oz, pts) => pts.map((p) => [ox + p[0], oz + p[1]]);

    for (const sp of STANDING_SPOTS) {
      const X = sp.x, Z = sp.z;
      if (sp.id === "front") {
        // FRONT: grout-crossroads break at (0, 0.36). Four tile corners chipped away around a crumbled
        // mortar joint; one bold diagonal fracture SW->NE kinks through the joint, a shorter crack runs
        // south down the grout, and one branch leaves the diagonal toward the west.
        // Pass 5: all filled chip / spall / mortar patches removed; only the crack lines remain.
        addPath(P(X, Z, [[-0.293, -0.208], [-0.224, -0.159], [-0.185, -0.094], [-0.12, -0.07], [-0.065, -0.016],
                         [-0.016, 0.008], [0.039, 0.055], [0.07, 0.125], [0.138, 0.151], [0.185, 0.213], [0.267, 0.252]]),
                [0.0014, 0.0032, 0.0044, 0.0052, 0.0064, 0.0072, 0.0062, 0.0050, 0.0042, 0.0030, 0.0012],
                C_CREVICE, { side: 1 });
        addPath(P(X, Z, [[-0.12, -0.07], [-0.172, -0.039], [-0.2, 0.018], [-0.268, 0.052]]),
                [0.0038, 0.0030, 0.0022, 0.0009], C_CREVICE, { side: -1, col: C_DUST });
        addPath(P(X, Z, [[0.005, -0.031], [-0.01, -0.096], [0.013, -0.153], [-0.008, -0.216], [0.01, -0.28]]),
                [0.0052, 0.0044, 0.0034, 0.0024, 0.0009], C_CREVICE, { side: 1, col: C_DUST });
      } else if (sp.id === "center") {
        // CENTER: one long, nearly straight transverse fracture splitting the tile and crossing the grout
        // line at x = 0 into the next tile; a shallow fork rises near the east end, a loose triangular
        // flake lies beside the west half. (Pass 2: the wide worn-grout patch along the vertical
        // grout line was removed so the grout keeps its normal width.)
        // Pass 5: loose triangular flake and its lip beside the west half removed.
        addPath(P(X, Z, [[-0.260, 0.064], [-0.210, 0.040], [-0.162, 0.052], [-0.112, 0.020], [-0.064, 0.030],
                         [-0.020, 0.004], [0.026, 0.014], [0.070, -0.012], [0.118, -0.004], [0.166, -0.032], [0.216, -0.020], [0.262, -0.046]]),
                [0.0012, 0.0036, 0.0048, 0.0060, 0.0068, 0.0074, 0.0070, 0.0062, 0.0052, 0.0040, 0.0028, 0.0010],
                C_CREVICE, { side: -1 });
        addPath(P(X, Z, [[0.070, -0.012], [0.106, 0.032], [0.130, 0.082], [0.176, 0.118]]),
                [0.0040, 0.0030, 0.0020, 0.0008], C_CREVICE, { side: 1, col: C_DUST });
        addPath(P(X, Z, [[-0.162, 0.052], [-0.180, 0.006], [-0.212, -0.032]]),
                [0.0032, 0.0022, 0.0008], C_HAIR, null);
      } else if (sp.id === "album") {
        // ALBUM: north-west tile corner where two grout lines meet; three cracks fan out from the corner
        // into the tile at uneven angles (steep south, diagonal south-east, shallow east), with crumbled
        // mortar along the two adjacent grout edges. (Pass 3: filled corner chip triangle removed; the
        // three radiating cracks now start at the corner itself. Pass 4: moved onto the tile face,
        // grout-edge mortar strips removed, convergence point thinned.)
        // Pass 4: shifted 0.035 m south-east so the whole fracture sits on the tile face, clear of both grout lines.
        const cx = -0.18 + 0.035, cz = 0.18 - 0.035;
        addPath(P(X, Z, [[cx + 0.000, cz - 0.000], [cx + 0.048, cz - 0.100], [cx + 0.062, cz - 0.146], [cx + 0.040, cz - 0.192], [cx + 0.066, cz - 0.238], [cx + 0.052, cz - 0.296]]),
                [0.0034, 0.0052, 0.0050, 0.0040, 0.0026, 0.0009], C_CREVICE, { side: -1 });
        addPath(P(X, Z, [[cx + 0.000, cz - 0.000], [cx + 0.078, cz - 0.066], [cx + 0.116, cz - 0.102], [cx + 0.140, cz - 0.150], [cx + 0.186, cz - 0.182], [cx + 0.210, cz - 0.232], [cx + 0.256, cz - 0.262]]),
                [0.0036, 0.0056, 0.0054, 0.0044, 0.0032, 0.0022, 0.0008], C_CREVICE, { side: 1 });
        addPath(P(X, Z, [[cx + 0.000, cz - 0.000], [cx + 0.118, cz - 0.030], [cx + 0.164, cz - 0.046], [cx + 0.208, cz - 0.032], [cx + 0.254, cz - 0.056], [cx + 0.306, cz - 0.044]]),
                [0.0030, 0.0044, 0.0040, 0.0028, 0.0018, 0.0007], C_CREVICE, { side: -1, col: C_DUST });
        addPath(P(X, Z, [[cx + 0.140, cz - 0.150], [cx + 0.122, cz - 0.196], [cx + 0.136, cz - 0.236]]),
                [0.0028, 0.0020, 0.0007], C_HAIR, null);
      } else if (sp.id === "cork") {
        // CORK (Pass 2): natural broken-tile fracture. A jagged zig-zag stress crack runs from the
        // tile's east grout edge toward the south-west, forking once into a thinner branch that dies
        // out mid-tile, with a fine hairline split. (Pass 3: the small chip beside the trunk at the grout edge was removed.)
        addPath(P(X, Z, [[0.180, 0.094], [0.146, 0.080], [0.124, 0.046], [0.086, 0.034], [0.062, -0.004],
                         [0.022, -0.012], [-0.004, -0.050], [-0.044, -0.058], [-0.070, -0.098], [-0.112, -0.112], [-0.140, -0.150]]),
                [0.0056, 0.0052, 0.0048, 0.0044, 0.0040, 0.0036, 0.0030, 0.0024, 0.0018, 0.0012, 0.0006],
                C_CREVICE, { side: 1 });
        addPath(P(X, Z, [[0.062, -0.004], [0.050, 0.040], [0.014, 0.066], [0.006, 0.110], [-0.032, 0.136], [-0.044, 0.176]]),
                [0.0034, 0.0028, 0.0022, 0.0016, 0.0011, 0.0005], C_CREVICE, { side: -1, col: C_DUST });
        addPath(P(X, Z, [[-0.004, -0.050], [0.012, -0.088], [-0.002, -0.124], [0.014, -0.158]]),
                [0.0022, 0.0016, 0.0011, 0.0005], C_HAIR, null);
      }
    }
  }

  _cp8Mark("ceiling");
  // --- 2. Ceiling (MAT 0 = Plaster, patchMode 0) ---
  m.addQuad([-XW, YC, ZCH], [XW, YC, ZCH], [XW, YC, ZF], [-XW, YC, ZF],
    [0,ZCH],[2*XW,ZCH],[2*XW,ZF],[0,ZF], 0, [1,1,1,0], [0,-1,0]);
  m.addQuad([-XB, YC, ZB], [XB, YC, ZB], [XW, YC, ZCH], [-XW, YC, ZCH],
    [0,ZB],[2*XB,ZB],[2*XW,ZCH],[0,ZCH], 0, [1,1,1,0], [0,-1,0]);

  _cp8Mark("backWall");
  // --- 3. Back Wall with HOLLOW 3-piece Doorway (x in [-0.55, 0.55], y in [0, 2.20]) ---
  // patchMode = 1 -> Hero exposed brick patches above & beside PLAY door!
  const DX = 0.55, DY = 2.20;
  // Left of door
  m.addQuad([-XB, 0, ZB], [-DX, 0, ZB], [-DX, YC, ZB], [-XB, YC, ZB],
    [0,0],[XB-DX,0],[XB-DX,YC],[0,YC], 0, [1,1,1,1], [0,0,-1]);
  // Right of door
  m.addQuad([DX, 0, ZB], [XB, 0, ZB], [XB, YC, ZB], [DX, YC, ZB],
    [XB+DX,0],[2*XB,0],[2*XB,YC],[XB+DX,YC], 0, [1,1,1,1], [0,0,-1]);
  // Header above door
  m.addQuad([-DX, DY, ZB], [DX, DY, ZB], [DX, YC, ZB], [-DX, YC, ZB],
    [XB-DX,DY],[XB+DX,DY],[XB+DX,YC],[XB-DX,YC], 0, [1,1,1,1], [0,0,-1]);

  _cp8Mark("chamferBL");
  // --- 4. Back-Left 45-deg Chamfer Wall (patchMode = 2) ---
  const chamLen = Math.hypot(XW - XB, ZB - ZCH);
  const nBL = v3Norm([1, 0, -1]);
  m.addQuad([-XW, 0, ZCH], [-XB, 0, ZB], [-XB, YC, ZB], [-XW, YC, ZCH],
    [0,0],[chamLen,0],[chamLen,YC],[0,YC], 0, [1,1,1,2], nBL);

  _cp8Mark("chamferBR");
  // --- 5. Back-Right 45-deg Chamfer Wall (patchMode = 3, behind crooked painting!) ---
  const nBR = v3Norm([-1, 0, -1]);
  m.addQuad([XB, 0, ZB], [XW, 0, ZCH], [XW, YC, ZCH], [XB, YC, ZB],
    [0,0],[chamLen,0],[chamLen,YC],[0,YC], 0, [1,1,1,3], nBR);

  _cp8Mark("leftWall");
  // --- 6. Left Wall (x = -XW, patchMode = 4) ---
  m.addQuad([-XW, 0, ZF], [-XW, 0, ZCH], [-XW, YC, ZCH], [-XW, YC, ZF],
    [ZF,0],[ZCH,0],[ZCH,YC],[ZF,YC], 0, [1,1,1,4], [1,0,0]);

  _cp8Mark("rightWall");
  // --- 7. Right Wall around Recessed Window Opening (x = XW, patchMode = 4) ---
  // Front strip (ZF .. WIN.z1)
  m.addQuad([XW, 0, WIN.z1], [XW, 0, ZF], [XW, YC, ZF], [XW, YC, WIN.z1],
    [WIN.z1,0],[ZF,0],[ZF,YC],[WIN.z1,YC], 0, [1,1,1,4], [-1,0,0]);
  // Back strip (WIN.z2 .. ZCH)
  m.addQuad([XW, 0, ZCH], [XW, 0, WIN.z2], [XW, YC, WIN.z2], [XW, YC, ZCH],
    [ZCH,0],[WIN.z2,0],[WIN.z2,YC],[ZCH,YC], 0, [1,1,1,4], [-1,0,0]);
  // Below window
  m.addQuad([XW, 0, WIN.z2], [XW, 0, WIN.z1], [XW, WIN.y1, WIN.z1], [XW, WIN.y1, WIN.z2],
    [WIN.z2,0],[WIN.z1,0],[WIN.z1,WIN.y1],[WIN.z2,WIN.y1], 0, [1,1,1,4], [-1,0,0]);
  // Above window
  m.addQuad([XW, WIN.y2, WIN.z2], [XW, WIN.y2, WIN.z1], [XW, YC, WIN.z1], [XW, YC, WIN.z2],
    [WIN.z2,WIN.y2],[WIN.z1,WIN.y2],[WIN.z1,YC],[WIN.z2,YC], 0, [1,1,1,4], [-1,0,0]);

  _cp8Mark("frontWall");
  // --- 7b. Front Wall (z = ZF, patchMode = 4, closes in the room for 360-degree look-around) ---
  m.addQuad([-XW, 0, ZF], [XW, 0, ZF], [XW, YC, ZF], [-XW, YC, ZF],
    [0,0],[2*XW,0],[2*XW,YC],[0,YC], 0, [1,1,1,4], [0,0,1]);

  _cp8Mark("trimDoorframe");
  // --- 8. Scuffed Wooden Baseboards along ALL floor-wall junctions (including 45-deg chamfers!) ---
  const bbCol = [0.22, 0.15, 0.09, 0];
  const bbTop = [0.28, 0.19, 0.12, 0];
  m.addBox(-XW, 0, ZF, -XW + 0.032, 0.115, ZCH, 2, bbCol);
  m.addBox(XW - 0.032, 0, ZF, XW, 0.115, ZCH, 2, bbCol);
  m.addBox(-XW, 0, ZF, XW, 0.115, ZF + 0.032, 2, bbCol);
  // Pass 13: baseboards run right up to (and 0.006 into) the door casing plinth blocks.
  // Before, they stopped at +/-(DX + 0.04) = +/-0.59 while the plinth outer face is at +/-(DX + jW + csW + 0.008)
  // = +/-0.675 and the plinth is only 0.030 proud, so a ~0.085 gap showed the dark AO-shadowed wall/jamb side
  // as a dark notch beside each plinth.
  // Pass 16: plinth blocks removed -> baseboards now run flush to the outer face of the casing (+/-(csIn + csW) = +/-(DX + 0.117)),
  // overlapping 0.004 into the casing side so no dark notch shows.
  m.addBox(-XB, 0, ZB - 0.032, -DX - 0.113, 0.115, ZB, 2, bbCol);
  m.addBox(DX + 0.113, 0, ZB - 0.032, XB, 0.115, ZB, 2, bbCol);
  // Back-left 45-deg chamfer baseboard (front face + top ledge)
  const blB0 = [-XW + nBL[0]*0.032, 0, ZCH + nBL[2]*0.032];
  const blB1 = [-XB + nBL[0]*0.032, 0, ZB + nBL[2]*0.032];
  m.addQuad(blB0, blB1, [blB1[0], 0.115, blB1[2]], [blB0[0], 0.115, blB0[2]], [0,0],[chamLen,0],[chamLen,0.12],[0,0.12], 2, bbCol, nBL);
  m.addQuad([blB0[0], 0.115, blB0[2]], [blB1[0], 0.115, blB1[2]], [-XB, 0.115, ZB], [-XW, 0.115, ZCH], [0,0],[chamLen,0],[chamLen,0.04],[0,0.04], 2, bbTop, [0,1,0]);
  // Back-right 45-deg chamfer baseboard (front face + top ledge)
  const brB0 = [XB + nBR[0]*0.032, 0, ZB + nBR[2]*0.032];
  const brB1 = [XW + nBR[0]*0.032, 0, ZCH + nBR[2]*0.032];
  m.addQuad(brB0, brB1, [brB1[0], 0.115, brB1[2]], [brB0[0], 0.115, brB0[2]], [0,0],[chamLen,0],[chamLen,0.12],[0,0.12], 2, bbCol, nBR);
  m.addQuad([brB0[0], 0.115, brB0[2]], [brB1[0], 0.115, brB1[2]], [XW, 0.115, ZCH], [XB, 0.115, ZB], [0,0],[chamLen,0],[chamLen,0.04],[0,0.04], 2, bbTop, [0,1,0]);

  // Weathered wall light-switch plate beside PLAY door & duplex power outlet near desk baseboard
  m.addBox(DX + 0.11, 1.16, ZB - 0.018, DX + 0.185, 1.28, ZB, 3, [0.70, 0.65, 0.56, 0]);
  m.addBox(DX + 0.14, 1.205, ZB - 0.032, DX + 0.155, 1.235, ZB - 0.016, 3, [0.56, 0.52, 0.44, 0]);
  // v129 WIP Pass 3: high-contrast ivory duplex outlet on the lit left wall just past the desk's far end
  {
    const O = PC_OUTLET, zc = (O.z0 + O.z1) * 0.5, yc = (O.y0 + O.y1) * 0.5;
    m.addBox(-XW, O.y0 - 0.012, O.z0 - 0.012, -XW + 0.036, O.y1 + 0.012, O.z1 + 0.012, 3, [0.16, 0.13, 0.10, 0]); // dark rim for contrast
    m.addBox(-XW + 0.030, O.y0, O.z0, -XW + 0.050, O.y1, O.z1, 3, [0.97, 0.94, 0.84, 0]);                          // ivory faceplate
    m.addBox(-XW + 0.050, O.y0 + 0.012, O.z0 + 0.012, -XW + 0.056, O.y1 - 0.012, O.z1 - 0.012, 3, [0.90, 0.86, 0.74, 0]); // raised face
    m.addCyl([-XW + 0.056, yc, zc], [-XW + 0.060, yc, zc], 0.007, 0.007, 10, 5, [0.55, 0.50, 0.38, 0]);           // center screw
    for (const sy of [yc - 0.085, yc + 0.085]) {
      m.addBox(-XW + 0.056, sy - 0.034, zc - 0.030, -XW + 0.058, sy + 0.034, zc + 0.030, 3, [0.84, 0.80, 0.68, 0]); // socket outline
      m.addBox(-XW + 0.057, sy - 0.020, zc - 0.020, -XW + 0.060, sy - 0.006, zc - 0.010, 5, [0.05, 0.045, 0.04, 0]);
      m.addBox(-XW + 0.057, sy - 0.020, zc + 0.010, -XW + 0.060, sy - 0.006, zc + 0.020, 5, [0.05, 0.045, 0.04, 0]);
      m.addBox(-XW + 0.057, sy + 0.010, zc - 0.006, -XW + 0.060, sy + 0.024, zc + 0.006, 5, [0.05, 0.045, 0.04, 0]);
    }
  }
  addPcPowerCord(m);

  // --- 9. Hollow 3-Piece Wooden Doorframe ---
  const dfCol = [0.36, 0.24, 0.14, 0];
  const jW = 0.065, jD = 0.12;
  m.addBox(-DX - jW, 0, ZB - 0.04, -DX, DY + jW, ZB + jD, 2, dfCol); // Left jamb
  m.addBox(DX, 0, ZB - 0.04, DX + jW, DY + jW, ZB + jD, 2, dfCol);   // Right jamb
  m.addBox(-DX - jW, DY, ZB - 0.04, DX + jW, DY + jW, ZB + jD, 2, dfCol); // Top lintel

  // --- 9b. Pass 10: protruding wooden casing / architrave molding around the PLAY door frame ---
  const csCol = [0.40, 0.27, 0.15, 0];
  const csHi = [0.48, 0.33, 0.19, 0];
  const csIn = DX + jW, csW = 0.052;
  // flat casing boards (proud of the wall by 0.022)
  m.addBox(-csIn - csW, 0, ZB - 0.022, -csIn, DY + jW + csW, ZB, 2, csCol);
  m.addBox(csIn, 0, ZB - 0.022, csIn + csW, DY + jW + csW, ZB, 2, csCol);
  m.addBox(-csIn - csW, DY + jW, ZB - 0.022, csIn + csW, DY + jW + csW, ZB, 2, csCol);
  // raised outer bead + inner fillet strips for a molded profile
  m.addBox(-csIn - csW, 0, ZB - 0.032, -csIn - csW + 0.014, DY + jW + csW, ZB - 0.022, 2, csHi);
  m.addBox(csIn + csW - 0.014, 0, ZB - 0.032, csIn + csW, DY + jW + csW, ZB - 0.022, 2, csHi);
  m.addBox(-csIn - csW, DY + jW + csW - 0.014, ZB - 0.032, csIn + csW, DY + jW + csW, ZB - 0.022, 2, csHi);
  m.addBox(-csIn - 0.012, 0, ZB - 0.030, -csIn, DY + jW + 0.012, ZB - 0.022, 2, csHi);
  m.addBox(csIn, 0, ZB - 0.030, csIn + 0.012, DY + jW + 0.012, ZB - 0.022, 2, csHi);
  m.addBox(-csIn - 0.012, DY + jW, ZB - 0.030, csIn + 0.012, DY + jW + 0.012, ZB - 0.022, 2, csHi);
  // header cap (cornice) projecting further, with a shadow lip underneath
  m.addBox(-csIn - csW - 0.018, DY + jW + csW, ZB - 0.040, csIn + csW + 0.018, DY + jW + csW + 0.030, ZB, 2, csHi);
  m.addBox(-csIn - csW - 0.010, DY + jW + csW - 0.010, ZB - 0.030, csIn + csW + 0.010, DY + jW + csW, ZB - 0.022, 2, [0.30, 0.20, 0.11, 0]);
  // Pass 16: the skinny protruding plinth blocks at the base of each casing leg are removed so the
  // door casing runs straight down and meets the floor / baseboard cleanly (no wider/prouder foot blocks).

  // Pass 13: recessed door threshold / weatherstrip along y = 0 under the closed PLAY door.
  // Sits in the doorway opening between the jambs, from just in front of the door slab's room-side face back
  // into the jamb reveal, slightly raised (8 mm) with a darker rubber seal line where the door meets it.
  {
    const thZ0 = ZB - 0.050, thZ1 = ZB + 0.075;
    m.addBox(-DX + 0.002, 0, thZ0, DX - 0.002, 0.009, thZ1, 2, [0.33, 0.23, 0.13, 0]);          // oak threshold body
    m.addBox(-DX + 0.002, 0.009, thZ0, DX - 0.002, 0.0105, thZ0 + 0.009, 2, [0.44, 0.32, 0.19, 0]); // worn front lip highlight
    m.addBox(-DX + 0.002, 0.008, ZB - 0.006, DX - 0.002, 0.0105, ZB + 0.004, 5, [0.07, 0.055, 0.045, 0]); // rubber seal under door
  }

  _cp8Mark("hallway");
  // --- 10. Gritty 3B Indoor Hallway Behind Doorway ---
  const HZ1 = ZB + 0.10, HZ2 = ZB + 2.30, HX = 1.65;
  // Hallway tiled floor (MAT 3, w=1)
  m.addQuad([-HX, 0, HZ1], [HX, 0, HZ1], [HX, 0, HZ2], [-HX, 0, HZ2],
    [0,0],[3,0],[3,2],[0,2], 3, [0.44, 0.39, 0.31, 1], [0,1,0]);
  // Hallway ceiling
  m.addQuad([-HX, 2.75, HZ2], [HX, 2.75, HZ2], [HX, 2.75, HZ1], [-HX, 2.75, HZ1],
    [0,0],[3,0],[3,2],[0,2], 3, [0.36, 0.32, 0.26, 0], [0,-1,0]);
  // Hallway opposite wall
  m.addQuad([-HX, 0, HZ2], [HX, 0, HZ2], [HX, 2.75, HZ2], [-HX, 2.75, HZ2],
    [0,0],[3,0],[3,2.75],[0,2.75], 3, [0.48, 0.43, 0.34, 0], [0,0,-1]);
  // Opposite apartment door + brass 3B plaque
  m.addBox(-0.46, 0, HZ2 - 0.04, 0.46, 2.15, HZ2 - 0.005, 2, [0.34, 0.22, 0.13, 1]);
  m.addQuad([-0.11, 1.56, HZ2 - 0.045], [0.11, 1.56, HZ2 - 0.045], [0.11, 1.72, HZ2 - 0.045], [-0.11, 1.72, HZ2 - 0.045],
    [0.52, 0.98], [0.98, 0.98], [0.98, 0.52], [0.52, 0.52], 7, [1,1,1,0], [0,0,-1]);
  // Hallway side walls
  m.addQuad([-HX, 0, HZ1], [-HX, 0, HZ2], [-HX, 2.75, HZ2], [-HX, 2.75, HZ1],
    [0,0],[2,0],[2,2.75],[0,2.75], 3, [0.42, 0.38, 0.30, 0], [1,0,0]);
  m.addQuad([HX, 0, HZ2], [HX, 0, HZ1], [HX, 2.75, HZ1], [HX, 2.75, HZ2],
    [0,0],[2,0],[2,2.75],[0,2.75], 3, [0.42, 0.38, 0.30, 0], [-1,0,0]);

  _cp8Mark("windowFrameA");
  // --- 11. Pass 18: High-Detail PBR Recessed Double-Hung Window (Sill, Apron, Casing, Sashes, Beveled Mullions & Brass Hardware) ---
  const wxOut = XW + WIN.depth;
  const wmZ = (WIN.z1 + WIN.z2) / 2, wmY = (WIN.y1 + WIN.y2) / 2;
  // vExtra.w = 2.0 enables Pass 18 weathered painted-wood trim shader (grain + micro-chipped edges + sill grime + satin roughness)
  const sillWood   = [0.54, 0.40, 0.27, 2]; // warm worn oak/painted sill
  const casingWood = [0.47, 0.34, 0.22, 2]; // stepped jamb & header architrave
  const jambWood   = [0.42, 0.30, 0.20, 2]; // deeper recessed jamb liner
  const sashWood   = [0.44, 0.32, 0.21, 2]; // upper & lower double-hung sash rails/stiles
  const barWood    = [0.39, 0.28, 0.19, 2]; // crisp beveled mullion bars
  const brassHw    = [0.74, 0.58, 0.28, 0]; // aged brushed brass hardware (MAT 5)
  const darkBrass  = [0.48, 0.36, 0.18, 0]; // darker hardware base/shadow

  _cp8Mark("city");
  // Pass 21: True 3D Multi-Layered Outdoor Cityscape, Street Canyon & 3D Sky Dome (strictly x >= wxOut)
  {
    const extSillCol = [0.30, 0.28, 0.26, 2]; // dark weathered stone exterior window sill (sits below sash, catches snow cap!)
    m.addBox(wxOut, WIN.y1 - 0.088, WIN.z1 - 0.12, wxOut + 0.26, WIN.y1 - 0.012, WIN.z2 + 0.12, 16, extSillCol);
    // Exterior brick wall reveal lip just outside the jambs so lean-in sees real wall thickness
    m.addBox(wxOut, WIN.y1 - 0.065, WIN.z1 - 0.22, wxOut + 0.18, WIN.y2 + 0.18, WIN.z1 - 0.02, 16, [0.46, 0.24, 0.18, 2]);
    m.addBox(wxOut, WIN.y1 - 0.065, WIN.z2 + 0.02, wxOut + 0.18, WIN.y2 + 0.18, WIN.z2 + 0.22, 16, [0.46, 0.24, 0.18, 2]);
    m.addBox(wxOut, WIN.y2 + 0.02, WIN.z1 - 0.22, wxOut + 0.18, WIN.y2 + 0.22, WIN.z2 + 0.22, 16, extSillCol);

    // 1. Massive 3D Sky Dome Backdrop (MAT 8) — spans full ROOM_CAM & WIN_CAM sightlines with zero gaps
    // Pass 24: sky backdrop moved to x = 64 (still behind the farthest skyline at x <= 58) and extended far past every extreme close lean-in look-up / side angle so no
    // clear-colour (black) gaps can ever show through the window opening corners.
    m.addQuad([64, -120, 420], [64, -120, -390], [64, 260, -390], [64, 260, 420],
              [0, 0], [1, 0], [1, 1], [0, 1], 8, [1, 1, 1, 0], [-1, 0, 0]);

    // 2. Lower City Street Canyon, Raised Sidewalks, Curbs & Streetlamps (v130 Pass 3: y = -2.65, road x = 6.5..11.5 so full street, crosswalk, doors & cars are visible right in Window View!)
    const STREET_Y = -2.65;
    m.addQuad([2.6, STREET_Y, -30], [18.5, STREET_Y, -30], [18.5, STREET_Y, 76], [2.6, STREET_Y, 76],
              [0, 0], [16, 0], [16, 106], [0, 106], 16, [0.22, 0.23, 0.25, 4], [0, 1, 0]);
    const curbCol = [0.44, 0.43, 0.41, 2];
    const walkCol = [0.38, 0.37, 0.35, 2];
    m.addBox(2.6, STREET_Y, -30, 6.45, STREET_Y + 0.14, 76, 16, walkCol);
    m.addBox(6.36, STREET_Y, -30, 6.52, STREET_Y + 0.15, 76, 16, curbCol);
    m.addBox(11.55, STREET_Y, -30, 18.5, STREET_Y + 0.14, 76, 16, walkCol);
    m.addBox(11.48, STREET_Y, -30, 11.64, STREET_Y + 0.15, 76, 16, curbCol);
    for (let lz = -16; lz <= 56; lz += 9.5) {
      for (const lx of [6.22, 11.82]) {
        const arm = lx < 9 ? 0.80 : -0.80;
        const postH = 2.95;
        const lampZ = (lx > 9 && Math.abs(lz - 12.5) < 0.05) ? 12.62 : lz;
        m.addBox(lx - 0.12, STREET_Y + 0.14, lampZ - 0.12, lx + 0.12, STREET_Y + 0.52, lampZ + 0.12, 16, [0.16, 0.17, 0.19, 2]);
        m.addBox(lx - 0.06, STREET_Y + 0.52, lampZ - 0.06, lx + 0.06, STREET_Y + postH, lampZ + 0.06, 16, [0.13, 0.14, 0.16, 2]);
        m.addBox(Math.min(lx, lx + arm), STREET_Y + postH - 0.11, lampZ - 0.05, Math.max(lx, lx + arm), STREET_Y + postH, lampZ + 0.05, 16, [0.13, 0.14, 0.16, 2]);
        m.addBox(lx + arm - 0.17, STREET_Y + postH - 0.42, lampZ - 0.17, lx + arm + 0.17, STREET_Y + postH - 0.10, lampZ + 0.17, 17, [1.0, 0.74, 0.36, 6]);
      }
    }

    // Helper: High-detail rooftop wooden water tower with timber/steel X-bracing, banded barrel & finial
    const addWaterTower = (cx, yBase, cz, sc) => {
      const s = sc || 1.0;
      const legH = 1.24 * s, r = 0.70 * s, tankH = 1.48 * s;
      const steel = [0.15, 0.16, 0.19, 2], braceCol = [0.19, 0.20, 0.23, 2];
      const wood = [0.38, 0.26, 0.17, 2], deckWood = [0.30, 0.21, 0.14, 2];
      const hoop = [0.11, 0.12, 0.14, 2], roof = [0.22, 0.23, 0.27, 2];
      const off = 0.48 * s;
      const corners = [[-off, -off], [off, -off], [off, off], [-off, off]];
      // 4 sturdy steel/timber trestle legs + concrete footing pads
      for (const [dx, dz] of corners) {
        m.addBox(cx + dx - 0.09*s, yBase, cz + dz - 0.09*s, cx + dx + 0.09*s, yBase + 0.10*s, cz + dz + 0.09*s, 16, [0.34, 0.33, 0.31, 2]);
        m.addBox(cx + dx - 0.055*s, yBase + 0.08*s, cz + dz - 0.055*s, cx + dx + 0.055*s, yBase + legH, cz + dz + 0.055*s, 16, steel);
      }
      // Diagonal X-bracing struts on all 4 sides + mid horizontal tie-beams
      const yB0 = yBase + 0.14*s, yB1 = yBase + legH - 0.10*s, yMid = (yB0 + yB1) * 0.5;
      for (let i = 0; i < 4; i++) {
        const [xA, zA] = corners[i];
        const [xB, zB] = corners[(i + 1) % 4];
        m.addCyl([cx + xA, yB0, cz + zA], [cx + xB, yB1, cz + zB], 0.028*s, 0.028*s, 5, 16, braceCol);
        m.addCyl([cx + xB, yB0, cz + zB], [cx + xA, yB1, cz + zA], 0.028*s, 0.028*s, 5, 16, braceCol);
        m.addCyl([cx + xA, yMid, cz + zA], [cx + xB, yMid, cz + zB], 0.030*s, 0.030*s, 5, 16, steel);
      }
      // Platform dunnage beams & plank deck
      m.addBox(cx - 0.62*s, yBase + legH - 0.10*s, cz - 0.62*s, cx + 0.62*s, yBase + legH + 0.02*s, cz + 0.62*s, 16, steel);
      m.addBox(cx - 0.72*s, yBase + legH + 0.02*s, cz - 0.72*s, cx + 0.72*s, yBase + legH + 0.10*s, cz + 0.72*s, 16, deckWood);
      // Banded wooden barrel tank (staves + 4 dark-iron tension hoops)
      const yTank0 = yBase + legH + 0.09*s;
      m.addCyl([cx, yTank0, cz], [cx, yTank0 + tankH, cz], r, r * 0.96, 12, 16, wood);
      for (const frac of [0.14, 0.36, 0.62, 0.86]) {
        const yh = yTank0 + tankH * frac;
        const rh = r * (1.0 - 0.04 * frac) + 0.022*s;
        m.addCyl([cx, yh - 0.032*s, cz], [cx, yh + 0.032*s, cz], rh, rh, 12, 16, hoop);
      }
      // Side maintenance ladder running up -X face of trestle & tank
      const lx = cx - r - 0.08*s;
      m.addBox(lx - 0.02*s, yBase + 0.10*s, cz - 0.14*s, lx + 0.02*s, yTank0 + tankH, cz - 0.10*s, 16, hoop);
      m.addBox(lx - 0.02*s, yBase + 0.10*s, cz + 0.10*s, lx + 0.02*s, yTank0 + tankH, cz + 0.14*s, 16, hoop);
      // Conical shingled roof cap + overhanging eaves + spire finial
      m.addCyl([cx, yTank0 + tankH - 0.03*s, cz], [cx, yTank0 + tankH + 0.62*s, cz], r * 1.12, 0.05*s, 12, 16, roof);
      m.addCyl([cx, yTank0 + tankH + 0.58*s, cz], [cx, yTank0 + tankH + 0.94*s, cz], 0.035*s, 0.012*s, 6, 16, hoop);
    };

    // Helper: 3D iron fire escape balconies + diagonal ladder on -X facing facade
    const addFireEscape = (xFront, zCenter, yStart, floors) => {
      const iron = [0.10, 0.11, 0.13, 2];
      for (let f = 0; f < floors; f++) {
        const yb = yStart + f * 2.55;
        // Balcony floor grating & front/side rails
        m.addBox(xFront - 0.62, yb, zCenter - 1.15, xFront + 0.02, yb + 0.09, zCenter + 1.15, 16, iron);
        m.addBox(xFront - 0.62, yb + 0.72, zCenter - 1.15, xFront - 0.55, yb + 0.80, zCenter + 1.15, 16, iron);
        m.addBox(xFront - 0.62, yb + 0.36, zCenter - 1.15, xFront - 0.55, yb + 0.42, zCenter + 1.15, 16, iron);
        for (const rz of [-1.12, -0.56, 0, 0.56, 1.12]) {
          m.addBox(xFront - 0.62, yb, zCenter + rz - 0.03, xFront - 0.55, yb + 0.80, zCenter + rz + 0.03, 16, iron);
        }
        // Pass 24 finish: vertical dark-iron ladder on the front rail of the fire escape
        // (two side rails + evenly spaced rungs), running from this balcony down to the one below / toward the street.
        {
          const ladX = xFront - 0.70;
          const ladZ0 = zCenter + 0.42, ladZ1 = zCenter + 0.92;
          const ladTop = yb + 0.80;
          const ladBot = (f == 0) ? Math.max(STREET_Y + 1.1, yb - 2.55) : yb - 2.55 + 0.09;
          const rail = [0.075, 0.08, 0.095, 2];
          m.addBox(ladX - 0.035, ladBot, ladZ0 - 0.035, ladX + 0.035, ladTop, ladZ0 + 0.035, 16, rail);
          m.addBox(ladX - 0.035, ladBot, ladZ1 - 0.035, ladX + 0.035, ladTop, ladZ1 + 0.035, 16, rail);
          const nR = Math.max(2, Math.floor((ladTop - ladBot - 0.25) / 0.32));
          for (let k = 0; k <= nR; k++) {
            const ry = ladBot + 0.18 + k * ((ladTop - ladBot - 0.30) / nR);
            m.addBox(ladX - 0.028, ry - 0.022, ladZ0, ladX + 0.028, ry + 0.022, ladZ1, 16, rail);
          }
        }
        // Angled connecting stair to next floor
        if (f < floors - 1) {
          m.addCyl([xFront - 0.42, yb + 0.08, zCenter - 0.65], [xFront - 0.42, yb + 2.58, zCenter + 0.65], 0.04, 0.04, 5, 16, iron);
          m.addCyl([xFront - 0.22, yb + 0.08, zCenter - 0.65], [xFront - 0.22, yb + 2.58, zCenter + 0.65], 0.04, 0.04, 5, 16, iron);
        }
      }
    };

    // 3. LAYER 1 — Foreground Across-the-Street Brick & Limestone Apartment Row (x ≈ 9.6..15.8, z = -18..+52)
    // Heights carefully composed with rhythm & gaps so midground towers, distant skyline & moon shine through!
    const fgBuildings = [
      // [x0, x1, z0, z1, yTop, rgb, style, extras] — v130 Pass 3: wide sunlit avenue with visible roadway, cars & storefronts
      [12.9, 18.2, -18.0, -9.2,  4.8, [0.40, 0.18, 0.13], 0, { cornice: true, wt: true, fe: false }],
      [12.6, 17.8,  -9.0, -2.2,  3.6, [0.46, 0.38, 0.30], 1, { cornice: true, ac: 2, fe: false }],
      [13.0, 18.0,  -2.0,  2.5,  2.8, [0.42, 0.17, 0.12], 0, { cornice: true, fe: true, ac: 1 }],
      [13.5, 18.5,   2.7,  7.4,  2.1, [0.36, 0.26, 0.19], 0, { cornice: true, wt: true, ac: 2 }], // dramatic open valley right across window!
      [12.7, 17.9,   7.6, 13.0,  3.1, [0.44, 0.19, 0.13], 0, { cornice: true, fe: true, ac: 1 }],
      [13.4, 18.6,  13.2, 18.8,  2.3, [0.42, 0.38, 0.33], 1, { cornice: true, ac: 2 }],          // open valley for ROOM_CAM sky & moon!
      [12.9, 18.1,  19.0, 25.2,  3.7, [0.39, 0.17, 0.12], 0, { cornice: true, wt: true, fe: true }],
      [13.2, 18.4,  25.4, 32.0,  2.9, [0.40, 0.31, 0.22], 0, { cornice: true, ac: 2 }],
      [12.7, 17.9,  32.2, 39.6,  4.2, [0.38, 0.18, 0.14], 0, { cornice: true, fe: true }],
      [13.0, 18.4,  39.8, 48.0,  3.3, [0.44, 0.40, 0.35], 1, { cornice: true, wt: true }],
      [12.9, 18.2,  48.2, 56.0,  4.8, [0.40, 0.20, 0.15], 0, { cornice: true }]
    ];
    for (let bIdx = 0; bIdx < fgBuildings.length; bIdx++) {
      const [x0, x1, z0, z1, yTop, rgb, style, ex] = fgBuildings[bIdx];
      m.addBox(x0, STREET_Y, z0, x1, yTop, z1, 16, [rgb[0], rgb[1], rgb[2], style]);
      const isDeli = Math.abs(z0 - (-9.0)) < 0.05 && Math.abs(z1 - (-2.2)) < 0.05;
      const trimPal = [
        [rgb[0]*0.65 + 0.20, rgb[1]*0.65 + 0.18, rgb[2]*0.65 + 0.15, 2], // warm sandstone
        [0.54, 0.51, 0.46, 2], // pale Indiana limestone
        [0.34, 0.26, 0.21, 2], // carved brownstone
        [0.44, 0.41, 0.37, 2], // weathered cast-stone
      ];
      const trim = isDeli ? [0.50, 0.47, 0.42, 2] : trimPal[bIdx % trimPal.length];
      const trimDark = [trim[0]*0.74, trim[1]*0.74, trim[2]*0.74, 2];
      const copingCol = [Math.min(0.68, trim[0] + 0.10), Math.min(0.66, trim[1] + 0.10), Math.min(0.62, trim[2] + 0.09), 2];
      const ironCol = [0.11, 0.12, 0.14, 2];
      const pipeCol = [0.18, 0.19, 0.21, 2];
      const roofCol = [0.20, 0.21, 0.23, 2];
      const yWalk = STREET_Y + 0.14;
      const zMid = (z0 + z1) * 0.5;
      const spanZ = z1 - z0;

      // --- A. Roof Tar Cap, Stepped Brick Parapets & Pale Stone Coping ---
      m.addBox(x0 + 0.15, yTop, z0 + 0.15, x1 - 0.15, yTop + 0.08, z1 - 0.15, 16, roofCol);
      const paraH = (bIdx % 3 === 0) ? 0.44 : 0.36;
      // Front & side parapet walls
      m.addBox(x0 - 0.04, yTop, z0 - 0.04, x0 + 0.22, yTop + paraH, z1 + 0.04, 16, [rgb[0]*0.92, rgb[1]*0.92, rgb[2]*0.92, 2]);
      m.addBox(x0, yTop, z0 - 0.04, x1, yTop + paraH - 0.04, z0 + 0.22, 16, trimDark);
      m.addBox(x0, yTop, z1 - 0.22, x1, yTop + paraH - 0.04, z1 + 0.04, 16, trimDark);
      // Overhanging pale stone coping cap along top of parapet
      m.addBox(x0 - 0.09, yTop + paraH, z0 - 0.08, x0 + 0.26, yTop + paraH + 0.08, z1 + 0.08, 16, copingCol);
      m.addBox(x0 - 0.02, yTop + paraH - 0.04, z0 - 0.07, x1 + 0.02, yTop + paraH + 0.03, z0 + 0.25, 16, copingCol);
      m.addBox(x0 - 0.02, yTop + paraH - 0.04, z1 - 0.25, x1 + 0.02, yTop + paraH + 0.03, z1 + 0.07, 16, copingCol);
      // Raised corner parapet piers + central stepped tenement pediment crest on alternating brick buildings
      for (const pz of [z0 + 0.16, z1 - 0.16]) {
        m.addBox(x0 - 0.08, yTop + paraH, pz - 0.20, x0 + 0.26, yTop + paraH + 0.24, pz + 0.20, 16, trim);
        m.addBox(x0 - 0.11, yTop + paraH + 0.24, pz - 0.23, x0 + 0.29, yTop + paraH + 0.30, pz + 0.23, 16, copingCol);
      }
      if (style === 0 && (bIdx % 2 === 0)) {
        const crestW = Math.min(1.35, spanZ * 0.24);
        m.addBox(x0 - 0.07, yTop + paraH + 0.06, zMid - crestW, x0 + 0.24, yTop + paraH + 0.32, zMid + crestW, 16, trim);
        m.addBox(x0 - 0.10, yTop + paraH + 0.32, zMid - crestW * 0.65, x0 + 0.26, yTop + paraH + 0.48, zMid + crestW * 0.65, 16, copingCol);
      }

      // --- B. Ornate Stepped Roof Cornice with Carved 3D Dentil Trim ---
      if (ex.cornice) {
        // Upper crown overhang
        m.addBox(x0 - 0.34, yTop - 0.14, z0 - 0.14, x0 + 0.04, yTop + 0.05, z1 + 0.14, 16, copingCol);
        // Middle frieze band
        m.addBox(x0 - 0.23, yTop - 0.32, z0 - 0.09, x0 + 0.02, yTop - 0.14, z1 + 0.09, 16, trim);
        // Lower bed mould
        m.addBox(x0 - 0.13, yTop - 0.42, z0 - 0.05, x0 + 0.02, yTop - 0.32, z1 + 0.05, 16, trimDark);
        // Row of carved 3D dentil blocks tucked under crown overhang
        const dentStep = 0.36;
        for (let dz = z0 + 0.18; dz <= z1 - 0.18; dz += dentStep) {
          m.addBox(x0 - 0.30, yTop - 0.28, dz - 0.065, x0 - 0.18, yTop - 0.14, dz + 0.065, 16, trimDark);
        }
        // Decorative end corbel brackets flanking the cornice
        for (const cz of [z0 + 0.12, z1 - 0.12]) {
          m.addBox(x0 - 0.31, yTop - 0.50, cz - 0.10, x0 + 0.01, yTop - 0.14, cz + 0.10, 16, trim);
        }
      }

      // --- C. Vertical Corner Brick Pilasters / Stone Quoins & Horizontal Floor Belt Courses ---
      if (style === 0) {
        // Alternating staggered stone quoins at left & right facade corners
        const qH = 0.38;
        let qi = 0;
        for (let qy = yWalk + 2.35; qy < yTop - 0.55; qy += qH) {
          const qW = (qi % 2 === 0) ? 0.30 : 0.19;
          m.addBox(x0 - 0.048, qy, z0 - 0.01, x0 + 0.01, Math.min(qy + qH - 0.04, yTop - 0.45), z0 + qW, 16, trim);
          m.addBox(x0 - 0.048, qy, z1 - qW, x0 + 0.01, Math.min(qy + qH - 0.04, yTop - 0.45), z1 + 0.01, 16, trim);
          qi++;
        }
      } else {
        // Fluted continuous limestone pilasters with base & capital blocks
        for (const pz0 of [z0 - 0.01, z1 - 0.25]) {
          m.addBox(x0 - 0.052, yWalk + 2.25, pz0, x0 + 0.01, yTop - 0.42, pz0 + 0.26, 16, trim);
          m.addBox(x0 - 0.085, yTop - 0.62, pz0 - 0.03, x0 + 0.01, yTop - 0.42, pz0 + 0.29, 16, copingCol);
        }
      }
      // Horizontal floor belt courses separating stories
      const cellW = (style === 0) ? (1.0 / 0.56) : (1.0 / 0.46);
      const cellH = (style === 0) ? (1.0 / 0.36) : (1.0 / 0.38);
      const xPad = (style === 0) ? 0.21 : 0.14;
      const yBotF = (style === 0) ? 0.20 : 0.22;
      const yTopF = (style === 0) ? 0.82 : 0.84;
      for (let row = 1; row <= 4; row++) {
        const yBelt = STREET_Y + row * cellH - 0.06;
        if (yBelt > yWalk + 2.25 && yBelt < yTop - 0.65) {
          m.addBox(x0 - 0.075, yBelt, z0 - 0.03, x0 + 0.01, yBelt + 0.11, z1 + 0.03, 16, trim);
          m.addBox(x0 - 0.045, yBelt - 0.04, z0 - 0.02, x0 + 0.01, yBelt, z1 + 0.02, 16, trimDark);
        }
      }

      // --- D. Exact-Aligned 3D Upper-Story Window Architecture (Lintels, Keystones, Sills, Mullions, Blinds/Curtains, AC Units & Flower Boxes) ---
      const sashCol = (style === 0) ? [0.13, 0.11, 0.10, 2] : [0.16, 0.17, 0.19, 2];
      const blindPal = [[0.84, 0.81, 0.74, 2], [0.78, 0.75, 0.68, 2], [0.88, 0.85, 0.78, 2]];
      const curtPal = [[0.56, 0.22, 0.20, 2], [0.24, 0.38, 0.32, 2], [0.68, 0.58, 0.44, 2], [0.26, 0.32, 0.46, 2]];
      const flwPal = [[0.82, 0.24, 0.20, 2], [0.90, 0.68, 0.18, 2], [0.86, 0.42, 0.54, 2], [0.92, 0.88, 0.76, 2]];
      const maxCols = Math.ceil(spanZ / cellW);
      const maxRows = Math.ceil((yTop - STREET_Y) / cellH);
      for (let row = 0; row < maxRows; row++) {
        const wy0 = STREET_Y + (row + yBotF) * cellH;
        const wy1 = STREET_Y + (row + yTopF) * cellH;
        if (wy0 < yWalk + 2.38 || wy1 > yTop - 0.48) continue;
        const wyMid = (wy0 + wy1) * 0.5;
        const wH = wy1 - wy0;
        for (let col = 0; col < maxCols; col++) {
          const wz0 = z0 + (col + xPad) * cellW;
          const wz1 = z0 + (col + 1.0 - xPad) * cellW;
          if (wz0 < z0 + 0.22 || wz1 > z1 - 0.22) continue;
          const wzMid = (wz0 + wz1) * 0.5;
          const wW = wz1 - wz0;
          const wHash = Math.abs(Math.sin((bIdx + 1) * 17.3 + col * 31.7 + row * 53.1) * 43758.5453) % 1;
          const wHash2 = Math.abs(Math.sin((bIdx + 3) * 29.1 + col * 19.3 + row * 71.9) * 23421.631) % 1;

          // 1. Carved stone header lintel + keystone/corbels
          m.addBox(x0 - 0.095, wy1 - 0.01, wz0 - 0.08, x0 + 0.01, wy1 + 0.14, wz1 + 0.08, 16, trim);
          m.addBox(x0 - 0.125, wy1 + 0.11, wz0 - 0.10, x0 + 0.01, wy1 + 0.17, wz1 + 0.10, 16, copingCol);
          if (style === 0) {
            // Central raised keystone
            m.addBox(x0 - 0.135, wy1 - 0.03, wzMid - 0.085, x0 + 0.01, wy1 + 0.19, wzMid + 0.085, 16, copingCol);
          } else {
            // Side bracket corbels under limestone lintel
            m.addBox(x0 - 0.115, wy1 - 0.10, wz0 - 0.08, x0 + 0.01, wy1 + 0.02, wz0 + 0.02, 16, trimDark);
            m.addBox(x0 - 0.115, wy1 - 0.10, wz1 - 0.02, x0 + 0.01, wy1 + 0.02, wz1 + 0.08, 16, trimDark);
          }

          // 2. Projecting carved stone sill + 2 tiny sill corbels underneath
          m.addBox(x0 - 0.125, wy0 - 0.10, wz0 - 0.09, x0 + 0.01, wy0 + 0.015, wz1 + 0.09, 16, copingCol);
          m.addBox(x0 - 0.095, wy0 - 0.19, wz0 - 0.05, x0 + 0.01, wy0 - 0.10, wz0 + 0.07, 16, trimDark);
          m.addBox(x0 - 0.095, wy0 - 0.19, wz1 - 0.07, x0 + 0.01, wy0 - 0.10, wz1 + 0.05, 16, trimDark);

          // 3. Dark recessed sash frame & crisp multi-pane mullions (x0 - 0.036 .. x0 - 0.008)
          const sOut = x0 - 0.036, sIn = x0 - 0.008;
          m.addBox(sOut, wy0, wz0, sIn, wy1, wz0 + 0.045, 16, sashCol);
          m.addBox(sOut, wy0, wz1 - 0.045, sIn, wy1, wz1, 16, sashCol);
          m.addBox(sOut, wy1 - 0.045, wz0, sIn, wy1, wz1, 16, sashCol);
          m.addBox(sOut, wy0, wz0, sIn, wy0 + 0.04, wz1, 16, sashCol);
          // Thicker horizontal double-hung meeting rail + fine vertical & upper-sash horizontal muntin bars
          m.addBox(x0 - 0.040, wyMid - 0.028, wz0 + 0.03, sIn, wyMid + 0.028, wz1 - 0.03, 16, sashCol);
          m.addBox(x0 - 0.030, wy0 + 0.03, wzMid - 0.016, sIn, wy1 - 0.03, wzMid + 0.016, 16, sashCol);
          m.addBox(x0 - 0.028, wyMid + wH * 0.25 - 0.013, wz0 + 0.03, sIn, wyMid + wH * 0.25 + 0.013, wz1 - 0.03, 16, sashCol);

          // 4. Subtle interior blind / curtain depth (sitting behind front mullion plane: x0 - 0.016 .. x0 - 0.006)
          if (wHash < 0.48) {
            // Half-drawn slatted venetian blinds covering upper 24%..38% of sash
            const bCol = blindPal[Math.floor(wHash2 * blindPal.length)];
            const bDrop = wH * (0.24 + wHash * 0.28);
            m.addBox(x0 - 0.018, wy1 - 0.09, wz0 + 0.045, x0 - 0.006, wy1 - 0.04, wz1 - 0.045, 16, bCol);
            for (let s = 1; s <= 3; s++) {
              const sy = wy1 - 0.06 - (bDrop / 3.2) * s;
              if (sy > wyMid + 0.05) {
                m.addBox(x0 - 0.015, sy - 0.026, wz0 + 0.05, x0 - 0.006, sy + 0.012, wz1 - 0.05, 16, bCol);
              }
            }
          } else if (wHash < 0.80) {
            // Warm draped side curtains framing the edges (keeps glowing center glass unobstructed at night!)
            const cCol = curtPal[Math.floor(wHash2 * curtPal.length)];
            const cW = wW * 0.16;
            m.addBox(x0 - 0.016, wy0 + 0.05, wz0 + 0.045, x0 - 0.006, wy1 - 0.045, wz0 + 0.045 + cW, 16, cCol);
            m.addBox(x0 - 0.016, wy0 + 0.05, wz1 - 0.045 - cW, x0 - 0.006, wy1 - 0.045, wz1 - 0.045, 16, cCol);
          }

          // 5. Lived-in NYC window-mounted AC units & tiny flower boxes (skip fire-escape center zone)
          const nearFE = ex.fe && Math.abs(wzMid - zMid) < 1.25;
          if (!nearFE && wHash > 0.72 && wW > 0.78) {
            // Window-mounted AC unit: metal box + dark front louver grille + angled steel support bracket
            const acW = Math.min(0.54, wW * 0.56);
            const acH = 0.36;
            const acZ0 = wzMid - acW * 0.5, acZ1 = wzMid + acW * 0.5;
            m.addBox(x0 - 0.34, wy0 + 0.015, acZ0, x0 + 0.01, wy0 + 0.015 + acH, acZ1, 16, [0.74, 0.73, 0.69, 2]);
            m.addBox(x0 - 0.355, wy0 + 0.05, acZ0 + 0.04, x0 - 0.33, wy0 + acH - 0.04, acZ1 - 0.04, 16, [0.22, 0.24, 0.26, 2]);
            // Louver slats across front face
            for (let sl = 0; sl < 3; sl++) {
              const ly = wy0 + 0.09 + sl * 0.08;
              m.addBox(x0 - 0.362, ly, acZ0 + 0.05, x0 - 0.345, ly + 0.022, acZ1 - 0.05, 16, [0.58, 0.58, 0.55, 2]);
            }
            // Diagonal support brackets resting against wall below sill
            m.addCyl([x0 - 0.30, wy0 + 0.01, acZ0 + 0.07], [x0 - 0.01, wy0 - 0.24, acZ0 + 0.07], 0.016, 0.016, 4, 16, ironCol);
            m.addCyl([x0 - 0.30, wy0 + 0.01, acZ1 - 0.07], [x0 - 0.01, wy0 - 0.24, acZ1 - 0.07], 0.016, 0.016, 4, 16, ironCol);
          } else if (!nearFE && wHash < 0.26 && wW > 0.72) {
            // Tiny window flower box: dark cedar/iron planter + green foliage + warm flower pops
            const fbW = Math.min(wW * 0.84, 0.92);
            const fbZ0 = wzMid - fbW * 0.5, fbZ1 = wzMid + fbW * 0.5;
            m.addBox(x0 - 0.23, wy0 + 0.01, fbZ0, x0 - 0.02, wy0 + 0.16, fbZ1, 16, [0.24, 0.16, 0.11, 2]);
            m.addBox(x0 - 0.245, wy0 + 0.135, fbZ0 - 0.015, x0 - 0.015, wy0 + 0.175, fbZ1 + 0.015, 16, ironCol);
            // Small lush foliage clusters
            const leafA = [0.16, 0.34, 0.16, 2], leafB = [0.22, 0.42, 0.19, 2];
            for (let fi = 0; fi < 4; fi++) {
              const fz = fbZ0 + 0.10 + (fbW - 0.20) * (fi / 3);
              const fh = 0.09 + ((fi + col) % 2) * 0.05;
              m.addBox(x0 - 0.22, wy0 + 0.16, fz - 0.09, x0 - 0.04, wy0 + 0.16 + fh, fz + 0.09, 16, (fi % 2 === 0) ? leafA : leafB);
              if (fi % 2 === (row % 2)) {
                const fCol = flwPal[(bIdx + col + fi) % flwPal.length];
                m.addBox(x0 - 0.21, wy0 + 0.16 + fh - 0.01, fz - 0.045, x0 - 0.11, wy0 + 0.16 + fh + 0.06, fz + 0.045, 16, fCol);
              }
            }
          }
        }
      }

      // --- E. Exterior Vertical Drain / Conduit Pipe Running Down Building Seam ---
      {
        const pz = (bIdx % 2 === 0) ? (z1 - 0.11) : (z0 + 0.11);
        const px = x0 - 0.065;
        m.addCyl([px, yWalk + 0.08, pz], [px, yTop - 0.34, pz], 0.042, 0.042, 6, 16, pipeCol);
        // Elbow into cornice + kickout shoe at sidewalk
        m.addCyl([px, yTop - 0.34, pz], [x0 + 0.02, yTop - 0.26, pz], 0.042, 0.042, 6, 16, pipeCol);
        m.addCyl([px, yWalk + 0.14, pz], [px - 0.12, yWalk + 0.04, pz], 0.042, 0.038, 6, 16, pipeCol);
        for (let sy = yWalk + 1.4; sy < yTop - 0.8; sy += 1.9) {
          m.addBox(px - 0.055, sy - 0.03, pz - 0.065, x0 + 0.01, sy + 0.03, pz + 0.065, 16, ironCol);
        }
      }

      // --- F. Richer Rooftop Silhouettes: Water Towers, Chimneys, Bulkheads, Hatches & Turbine Vents ---
      if (ex.wt) {
        addWaterTower((x0 + x1) * 0.5 + 0.4, yTop + 0.06, zMid + 0.45, 0.94);
      }
      if (ex.ac) {
        // Rooftop HVAC box + upgraded brick/metal stair bulkhead with roof lip & door
        const zm = zMid - 0.85;
        m.addBox(x0 + 0.75, yTop + 0.06, zm - 0.55, x0 + 1.95, yTop + 0.74, zm + 0.55, 16, [0.42, 0.44, 0.48, 2]);
        m.addBox(x0 + 0.70, yTop + 0.72, zm - 0.58, x0 + 2.00, yTop + 0.78, zm + 0.58, 16, [0.32, 0.34, 0.38, 2]);
        if (ex.ac >= 2) {
          const bx0 = x0 + 2.25, bx1 = x0 + 3.65, bz0 = zm + 0.85, bz1 = zm + 2.05;
          m.addBox(bx0, yTop + 0.06, bz0, bx1, yTop + 1.42, bz1, 16, [0.36, 0.34, 0.33, 2]);
          m.addBox(bx0 - 0.08, yTop + 1.40, bz0 - 0.08, bx1 + 0.08, yTop + 1.50, bz1 + 0.08, 16, copingCol);
          m.addBox(bx0 - 0.03, yTop + 0.10, bz0 + 0.28, bx0 + 0.02, yTop + 1.24, bz0 + 0.86, 16, ironCol);
        }
      }
      // Brick chimneys with stepped stone cap & terracotta flue pots (1..2 per building)
      {
        const chZ = (bIdx % 2 === 0) ? (z0 + 0.85) : (z1 - 0.85);
        const chX = x0 + 0.75;
        const chH = 1.05 + (bIdx % 3) * 0.22;
        const chBrick = [rgb[0]*0.86 + 0.04, rgb[1]*0.84 + 0.02, rgb[2]*0.82 + 0.02, 2];
        m.addBox(chX - 0.34, yTop + 0.06, chZ - 0.42, chX + 0.34, yTop + chH, chZ + 0.42, 16, chBrick);
        m.addBox(chX - 0.40, yTop + chH, chZ - 0.48, chX + 0.40, yTop + chH + 0.12, chZ + 0.48, 16, copingCol);
        // Pair of terracotta flue pots
        const terra = [0.58, 0.30, 0.20, 2];
        m.addCyl([chX, yTop + chH + 0.12, chZ - 0.18], [chX, yTop + chH + 0.42, chZ - 0.18], 0.11, 0.095, 7, 16, terra);
        m.addCyl([chX, yTop + chH + 0.12, chZ + 0.18], [chX, yTop + chH + 0.38, chZ + 0.18], 0.11, 0.095, 7, 16, terra);
        // Metal turbine/pipe roof vent on opposite side of roof
        const vZ = (bIdx % 2 === 0) ? (z1 - 1.15) : (z0 + 1.15);
        const vX = x0 + 1.45;
        m.addCyl([vX, yTop + 0.06, vZ], [vX, yTop + 0.66, vZ], 0.09, 0.09, 7, 16, [0.46, 0.48, 0.52, 2]);
        m.addCyl([vX, yTop + 0.62, vZ], [vX, yTop + 0.88, vZ], 0.19, 0.15, 8, 16, [0.54, 0.56, 0.60, 2]);
      }

      // Pass 3 bus-stop pocket: skip the low fire escape on the far-left bay (z 7.6..13.0)
      // so its balcony cannot clip the shelter canopy.
      const busStopBay = Math.abs(z0 - 7.6) < 0.05 && Math.abs(z1 - 13.0) < 0.05;
      if (ex.fe && !busStopBay) {
        addFireEscape(x0, zMid, Math.max(STREET_Y + 2.4, yTop - 4.2), 2);
      }

      // Helper: warm wrought-iron & amber-glass entry sconce (subtle lantern by day, warm glow at night via MAT 17 w=6)
      const addEntrySconce = (sx, sy, sz) => {
        m.addBox(sx - 0.04, sy - 0.11, sz - 0.055, sx + 0.01, sy + 0.11, sz + 0.055, 16, ironCol);
        m.addBox(sx - 0.15, sy + 0.06, sz - 0.075, sx - 0.03, sy + 0.11, sz + 0.075, 16, ironCol);
        m.addBox(sx - 0.13, sy - 0.08, sz - 0.055, sx - 0.05, sy + 0.06, sz + 0.055, 17, [1.0, 0.74, 0.36, 6]);
        m.addBox(sx - 0.14, sy - 0.11, sz - 0.065, sx - 0.04, sy - 0.075, sz + 0.065, 16, ironCol);
      };

      // --- G. Street-Level Storefronts, Intact Green-Striped Deli, Wrought-Iron Stoop Railings, Cellar Hatches & Entry Sconces ---
      if (isDeli) {
        // v130cp11: cohesive NYC neighborhood green-striped deli storefront on the right-side grey limestone building (KEPT INTACT + refined cornice cap & entry sconces).
        const xf = x0;                 // facade plane
        const xBack = xf - 0.03;       // interior back wall, just in front of facade
        const xFront = xf - 0.26;      // front trim / mullion plane
        const zL = z0 + 0.10, zR = z1 - 0.10;
        const frame = [0.13, 0.12, 0.11, 2];
        const bronze = [0.34, 0.26, 0.16, 2];
        const tile = [0.20, 0.24, 0.23, 2];
        const tileLip = [0.30, 0.32, 0.30, 2];
        const pier = [0.36, 0.34, 0.31, 2];
        const shelf = [0.16, 0.11, 0.08, 2];
        const counter = [0.22, 0.15, 0.10, 2];
        const awnG = [0.11, 0.30, 0.20, 2];
        const awnC = [0.84, 0.78, 0.64, 2];
        const fascia = [0.09, 0.18, 0.14, 2];
        const brass = [0.78, 0.64, 0.30, 2];
        const glass = [1.0, 0.86, 0.58, 11];

        const zPierL0 = zR - 0.22, zPierL1 = zR;
        const zDoor1 = zPierL0, zDoor0 = zDoor1 - 1.15;
        const zPierM1 = zDoor0, zPierM0 = zPierM1 - 0.18;
        const zWin1 = zPierM0, zWin0 = zL + 0.22;
        const zPierR0 = zL, zPierR1 = zWin0;

        const yBulk = yWalk + 0.46;
        const yGlassTop = yWalk + 1.90;
        const yDoorTop = yWalk + 1.82;
        const yTrans0 = yWalk + 1.86;
        const yTrans1 = yWalk + 2.04;
        const yHead = yWalk + 2.16;

        // Stone side piers grounding the shop on the sidewalk
        m.addBox(xFront - 0.02, yWalk, zPierL0, xf + 0.01, yHead, zPierL1, 16, pier);
        m.addBox(xFront - 0.02, yWalk, zPierM0, xf + 0.01, yHead, zPierM1, 16, pier);
        m.addBox(xFront - 0.02, yWalk, zPierR0, xf + 0.01, yHead, zPierR1, 16, pier);

        // Low tile bulkhead under the display glass and door
        // cp21: zDoor0 and zWin1 are the two side planes of the middle pier. Inset both
        // end caps by 0.02 m so they sit inside the pier instead of z-fighting its side faces.
        m.addBox(xFront, yWalk, zDoor0 - 0.02, xf - 0.01, yBulk, zWin1 + 0.02, 16, tile);
        m.addBox(xFront - 0.015, yBulk - 0.035, zDoor0 - 0.02, xFront + 0.01, yBulk, zWin1 + 0.02, 16, tileLip);

        // Recessed interior back wall (shop glass tint / night glow)
        m.addBox(xBack, yBulk, zWin0 - 0.02, xBack + 0.025, yGlassTop, zWin1 + 0.02, 17, glass);
        // Interior side reveals showing real depth
        m.addBox(xBack, yBulk, zWin0 - 0.02, xFront, yGlassTop, zWin0 + 0.03, 16, frame);
        m.addBox(xBack, yBulk, zWin1 - 0.03, xFront, yGlassTop, zWin1 + 0.02, 16, frame);
        m.addBox(xBack, yGlassTop - 0.03, zWin0 - 0.02, xFront, yGlassTop, zWin1 + 0.02, 16, frame);

        // Understated counter + shelf silhouettes inside the recess
        m.addBox(xBack + 0.03, yBulk, zWin0 + 0.18, xBack + 0.16, yBulk + 0.42, zWin1 - 0.22, 16, counter);
        m.addBox(xBack + 0.03, yBulk + 0.78, zWin0 + 0.22, xBack + 0.12, yBulk + 0.84, zWin0 + 1.15, 16, shelf);
        m.addBox(xBack + 0.03, yBulk + 1.12, zWin0 + 0.28, xBack + 0.12, yBulk + 1.18, zWin0 + 1.05, 16, shelf);

        // Front charcoal/bronze display frame
        m.addBox(xFront - 0.03, yBulk, zWin0 - 0.02, xFront + 0.02, yGlassTop, zWin0 + 0.055, 16, frame);
        m.addBox(xFront - 0.03, yBulk, zWin1 - 0.055, xFront + 0.02, yGlassTop, zWin1 + 0.02, 16, frame);
        m.addBox(xFront - 0.03, yGlassTop - 0.055, zWin0 - 0.02, xFront + 0.02, yGlassTop + 0.02, zWin1 + 0.02, 16, frame);
        m.addBox(xFront - 0.03, yBulk - 0.02, zWin0 - 0.02, xFront + 0.02, yBulk + 0.045, zWin1 + 0.02, 16, bronze);

        // Vertical and horizontal mullions across the display window
        const winSpan = zWin1 - zWin0;
        for (let k = 1; k <= 2; k++) {
          const mz = zWin0 + winSpan * (k / 3);
          m.addBox(xFront - 0.025, yBulk, mz - 0.028, xFront + 0.01, yGlassTop, mz + 0.028, 16, frame);
        }
        const my = yBulk + (yGlassTop - yBulk) * 0.62;
        m.addBox(xFront - 0.025, my - 0.026, zWin0 - 0.02, xFront + 0.01, my + 0.026, zWin1 + 0.02, 16, frame);

        // Recessed glass shop door + transom
        m.addBox(xBack, yBulk, zDoor0 + 0.06, xBack + 0.025, yDoorTop, zDoor1 - 0.06, 17, glass);
        m.addBox(xBack, yTrans0, zDoor0 + 0.06, xBack + 0.025, yTrans1, zDoor1 - 0.06, 17, glass);
        m.addBox(xBack, yBulk, zDoor0 - 0.02, xFront, yTrans1, zDoor0 + 0.05, 16, frame);
        m.addBox(xBack, yBulk, zDoor1 - 0.05, xFront, yTrans1, zDoor1 + 0.02, 16, frame);
        // Door frame at front plane
        m.addBox(xFront - 0.03, yBulk, zDoor0 - 0.02, xFront + 0.02, yTrans1 + 0.04, zDoor0 + 0.06, 16, frame);
        m.addBox(xFront - 0.03, yBulk, zDoor1 - 0.06, xFront + 0.02, yTrans1 + 0.04, zDoor1 + 0.02, 16, frame);
        m.addBox(xFront - 0.03, yDoorTop, zDoor0 - 0.02, xFront + 0.02, yTrans0, zDoor1 + 0.02, 16, frame);
        m.addBox(xFront - 0.03, yTrans1, zDoor0 - 0.02, xFront + 0.02, yTrans1 + 0.05, zDoor1 + 0.02, 16, bronze);
        // Door glass mullion + brass handle
        const dzc = (zDoor0 + zDoor1) * 0.5;
        m.addBox(xFront - 0.02, yBulk + 0.04, dzc - 0.022, xFront + 0.005, yDoorTop - 0.02, dzc + 0.022, 16, frame);
        m.addBox(xFront - 0.02, yBulk + (yDoorTop - yBulk) * 0.55, zDoor0 + 0.08, xFront + 0.005, yBulk + (yDoorTop - yBulk) * 0.55 + 0.04, zDoor1 - 0.08, 16, frame);
        m.addBox(xFront - 0.055, yWalk + 0.92, zDoor1 - 0.22, xFront - 0.02, yWalk + 1.16, zDoor1 - 0.17, 16, brass);

        // Header band under the awning
        // cp21: header front/back/top matched the pier faces exactly; inset the front 0.02 m
        // and drop the top 0.02 m so those planes are no longer coplanar with the piers.
        m.addBox(xFront, yHead - 0.06, zL, xf + 0.01, yHead - 0.02, zR, 16, frame);

        // Sloped fabric awning: back high at the wall, front lower, with side cheeks and a hanging valance
        const zA0 = zL - 0.02, zA1 = zR + 0.02;
        const xAwBack = xf - 0.02;
        const xAwFront = xf - 0.92;
        const yAwBack = yWalk + 2.34;
        const yAwFront = yWalk + 1.98;
        const stripes = 8;
        for (let i = 0; i < stripes; i++) {
          const za = zA0 + (zA1 - zA0) * (i / stripes);
          const zb = zA0 + (zA1 - zA0) * ((i + 1) / stripes);
          const col = (i % 2 === 0) ? awnG : awnC;
          m.addQuad(
            [xAwBack, yAwBack, za], [xAwFront, yAwFront, za], [xAwFront, yAwFront, zb], [xAwBack, yAwBack, zb],
            [0, 0], [1, 0], [1, 1], [0, 1], 16, col, [-0.35, 0.94, 0]
          );
          m.addQuad(
            [xAwBack, yAwBack - 0.025, zb], [xAwFront, yAwFront - 0.025, zb], [xAwFront, yAwFront - 0.025, za], [xAwBack, yAwBack - 0.025, za],
            [0, 0], [1, 0], [1, 1], [0, 1], 16, [col[0] * 0.72, col[1] * 0.72, col[2] * 0.72, 2], [0.2, -0.98, 0]
          );
        }
        // Front valance
        m.addBox(xAwFront - 0.02, yAwFront - 0.22, zA0, xAwFront + 0.03, yAwFront, zA1, 16, awnG);
        m.addBox(xAwFront - 0.025, yAwFront - 0.24, zA0, xAwFront - 0.005, yAwFront - 0.20, zA1, 16, awnC);
        // Side cheeks
        const cheek = (z, n) => {
          m.addQuad(
            [xAwBack, yAwBack, z], [xAwFront, yAwFront, z], [xAwFront, yAwFront - 0.22, z], [xAwBack, yAwBack - 0.34, z],
            [0, 0], [1, 0], [1, 1], [0, 1], 16, awnG, n
          );
        };
        cheek(zA0, [0, 0, -1]);
        cheek(zA1, [0, 0, 1]);

        // Clean sign fascia directly above the awning + refined upper cornice moulding cap
        m.addBox(xf - 0.10, yWalk + 2.38, zL, xf - 0.01, yWalk + 2.74, zR, 16, fascia);
        m.addBox(xf - 0.115, yWalk + 2.38, zL, xf - 0.09, yWalk + 2.42, zR, 16, bronze);
        m.addBox(xf - 0.115, yWalk + 2.70, zL, xf - 0.09, yWalk + 2.74, zR, 16, bronze);
        m.addBox(xf - 0.115, yWalk + 2.38, zL, xf - 0.09, yWalk + 2.74, zL + 0.04, 16, bronze);
        m.addBox(xf - 0.115, yWalk + 2.38, zR - 0.04, xf - 0.09, yWalk + 2.74, zR, 16, bronze);
        m.addBox(xf - 0.18, yWalk + 2.74, zL - 0.05, xf + 0.01, yWalk + 2.84, zR + 0.05, 16, copingCol);
        // Warm brass entry sconces flanking the deli piers
        addEntrySconce(xFront - 0.02, yWalk + 1.56, (zPierL0 + zPierL1) * 0.5);
        addEntrySconce(xFront - 0.02, yWalk + 1.56, (zPierM0 + zPierM1) * 0.5);
      } else if (!busStopBay) {
        const awningPal = [
          [0.54, 0.15, 0.14, 2], // burgundy
          [0.14, 0.34, 0.22, 2], // forest green
          [0.16, 0.24, 0.42, 2], // navy
          [0.60, 0.42, 0.14, 2], // warm ochre
          [0.48, 0.22, 0.15, 2], // terracotta
        ];
        const awIdx = Math.abs(Math.round(zMid * 1.7)) % awningPal.length;
        const awCol = awningPal[awIdx];
        const awTrim = [Math.min(0.90, awCol[0] + 0.28), Math.min(0.86, awCol[1] + 0.26), Math.min(0.76, awCol[2] + 0.22), 2];
        const doorFrame = [0.24, 0.22, 0.20, 2];
        const doorWood = [0.30, 0.17, 0.10, 2];
        const stoopCol = [0.44, 0.42, 0.39, 2];
        const bronze = [0.36, 0.28, 0.17, 2];
        // Main recessed entryway door + stone surround + stoop steps
        const dz = spanZ > 5.5 ? zMid - 1.15 : zMid;
        // Stone stoop steps
        m.addBox(x0 - 0.58, yWalk, dz - 0.74, x0 + 0.02, yWalk + 0.16, dz + 0.74, 16, stoopCol);
        m.addBox(x0 - 0.34, yWalk + 0.16, dz - 0.66, x0 + 0.02, yWalk + 0.30, dz + 0.66, 16, stoopCol);
        // Wrought-iron stoop railings & handrails flanking both sides of steps
        for (const rSign of [-1, 1]) {
          const rz = dz + rSign * 0.68;
          // Bottom & top newel posts with ball finial
          m.addBox(x0 - 0.58, yWalk, rz - 0.028, x0 - 0.52, yWalk + 0.86, rz + 0.028, 16, ironCol);
          m.addBox(x0 - 0.59, yWalk + 0.86, rz - 0.04, x0 - 0.51, yWalk + 0.93, rz + 0.04, 16, ironCol);
          m.addBox(x0 - 0.16, yWalk + 0.28, rz - 0.026, x0 - 0.10, yWalk + 1.12, rz + 0.026, 16, ironCol);
          // Sloped iron handrail + lower parallel rail + 3 vertical balusters
          m.addCyl([x0 - 0.55, yWalk + 0.85, rz], [x0 - 0.13, yWalk + 1.10, rz], 0.024, 0.024, 5, 16, ironCol);
          m.addCyl([x0 - 0.55, yWalk + 0.20, rz], [x0 - 0.13, yWalk + 0.44, rz], 0.016, 0.016, 4, 16, ironCol);
          for (let bk = 1; bk <= 3; bk++) {
            const bt = bk / 4;
            const bx = (x0 - 0.55) + bt * 0.42;
            const by0 = yWalk + 0.14 + bt * 0.20;
            const by1 = yWalk + 0.85 + bt * 0.25;
            m.addBox(bx - 0.012, by0, rz - 0.012, bx + 0.012, by1, rz + 0.012, 16, ironCol);
          }
        }
        // Doorway frame pilasters + carved lintel
        m.addBox(x0 - 0.16, yWalk + 0.30, dz - 0.62, x0 + 0.02, yWalk + 2.08, dz - 0.48, 16, doorFrame);
        m.addBox(x0 - 0.16, yWalk + 0.30, dz + 0.48, x0 + 0.02, yWalk + 2.08, dz + 0.62, 16, doorFrame);
        m.addBox(x0 - 0.22, yWalk + 2.04, dz - 0.70, x0 + 0.02, yWalk + 2.24, dz + 0.70, 16, doorFrame);
        m.addBox(x0 - 0.25, yWalk + 2.22, dz - 0.74, x0 + 0.02, yWalk + 2.30, dz + 0.74, 16, copingCol);
        // Recessed wooden door panel + brass handle
        m.addBox(x0 - 0.08, yWalk + 0.30, dz - 0.48, x0 + 0.01, yWalk + 1.82, dz + 0.48, 16, doorWood);
        m.addBox(x0 - 0.12, yWalk + 0.96, dz + 0.26, x0 - 0.06, yWalk + 1.12, dz + 0.34, 16, [0.76, 0.62, 0.28, 2]);
        // Warm glowing transom light above doorway (MAT 17, w=9)
        m.addBox(x0 - 0.10, yWalk + 1.84, dz - 0.42, x0 - 0.02, yWalk + 2.02, dz + 0.42, 17, [1.0, 0.78, 0.44, 9]);
        // Warm entry sconces flanking doorway pilasters
        addEntrySconce(x0 - 0.16, yWalk + 1.66, dz - 0.56);
        addEntrySconce(x0 - 0.16, yWalk + 1.66, dz + 0.56);

        // Basement cellar sidewalk hatch doors / iron grates beside stoop
        const hatchZ = (spanZ > 5.5) ? (z0 + 0.68) : (dz + 1.25);
        if (hatchZ > z0 + 0.35 && hatchZ < z1 - 0.35 && Math.abs(hatchZ - dz) > 0.95) {
          m.addBox(x0 - 0.92, yWalk, hatchZ - 0.54, x0 - 0.04, yWalk + 0.065, hatchZ + 0.54, 16, [0.20, 0.21, 0.23, 2]);
          m.addBox(x0 - 0.88, yWalk + 0.065, hatchZ - 0.50, x0 - 0.08, yWalk + 0.085, hatchZ - 0.02, 16, [0.26, 0.28, 0.30, 2]);
          m.addBox(x0 - 0.88, yWalk + 0.065, hatchZ + 0.02, x0 - 0.08, yWalk + 0.085, hatchZ + 0.50, 16, [0.26, 0.28, 0.30, 2]);
          m.addBox(x0 - 0.90, yWalk + 0.065, hatchZ - 0.015, x0 - 0.06, yWalk + 0.092, hatchZ + 0.015, 16, ironCol);
        }

        // Storefront awning + refined signboard fascia + display mullions next to the door on wider buildings
        if (spanZ > 4.4) {
          const sz = spanZ > 5.5 ? zMid + 1.25 : dz;
          const sw = spanZ > 5.5 ? 1.35 : 0.95;
          if (spanZ > 5.5) {
            // Shopfront sill + warm display glass + vertical/horizontal mullions
            m.addBox(x0 - 0.14, yWalk, sz - sw, x0 + 0.02, yWalk + 0.52, sz + sw, 16, doorFrame);
            m.addBox(x0 - 0.16, yWalk + 0.48, sz - sw - 0.02, x0 + 0.02, yWalk + 0.54, sz + sw + 0.02, 16, bronze);
            m.addBox(x0 - 0.08, yWalk + 0.52, sz - sw + 0.10, x0 + 0.01, yWalk + 1.92, sz + sw - 0.10, 17, [0.95, 0.76, 0.46, 9]);
            m.addBox(x0 - 0.14, yWalk + 0.52, sz - sw, x0 + 0.02, yWalk + 1.98, sz - sw + 0.10, 16, doorFrame);
            m.addBox(x0 - 0.14, yWalk + 0.52, sz + sw - 0.10, x0 + 0.02, yWalk + 1.98, sz + sw, 16, doorFrame);
            // Crisp vertical display mullions + transom bar
            m.addBox(x0 - 0.12, yWalk + 0.52, sz - sw * 0.34, x0 - 0.06, yWalk + 1.94, sz - sw * 0.34 + 0.05, 16, doorFrame);
            m.addBox(x0 - 0.12, yWalk + 0.52, sz + sw * 0.34 - 0.05, x0 - 0.06, yWalk + 1.94, sz + sw * 0.34, 16, doorFrame);
            m.addBox(x0 - 0.12, yWalk + 1.48, sz - sw + 0.08, x0 - 0.06, yWalk + 1.53, sz + sw - 0.08, 16, doorFrame);
          }
          // Stepped storefront awning + crisp cream valance trim
          m.addBox(x0 - 0.78, yWalk + 1.96, sz - sw - 0.06, x0 + 0.02, yWalk + 2.24, sz + sw + 0.06, 16, awCol);
          m.addBox(x0 - 0.92, yWalk + 1.84, sz - sw - 0.06, x0 - 0.68, yWalk + 2.02, sz + sw + 0.06, 16, awCol);
          m.addBox(x0 - 0.935, yWalk + 1.82, sz - sw - 0.06, x0 - 0.90, yWalk + 1.87, sz + sw + 0.06, 16, awTrim);
          // Framed signboard fascia + subtle cornice moulding cap above awning
          const signCol = [awCol[0]*0.32 + 0.06, awCol[1]*0.32 + 0.06, awCol[2]*0.32 + 0.06, 2];
          m.addBox(x0 - 0.10, yWalk + 2.28, sz - sw, x0 + 0.01, yWalk + 2.62, sz + sw, 16, signCol);
          m.addBox(x0 - 0.12, yWalk + 2.28, sz - sw, x0 - 0.08, yWalk + 2.32, sz + sw, 16, bronze);
          m.addBox(x0 - 0.12, yWalk + 2.58, sz - sw, x0 - 0.08, yWalk + 2.62, sz + sw, 16, bronze);
          m.addBox(x0 - 0.16, yWalk + 2.62, sz - sw - 0.06, x0 + 0.01, yWalk + 2.71, sz + sw + 0.06, 16, trim);
        }
      }
    }

    // 4. LAYER 2 — Midground Layered Mid-Rise & Loft Towers (x ≈ 19..32, z = -28..+66)
    const mgBuildings = [
      [22.0, 28.5, -28, -17,  8.0, [0.32, 0.35, 0.40], 1, true],
      [23.5, 31.0, -16,  -7,  9.4, [0.38, 0.30, 0.24], 0, false],
      [21.5, 28.0,  -6,   1,  6.2, [0.40, 0.38, 0.34], 1, true],
      [25.5, 32.5,   2,   9,  5.6, [0.34, 0.37, 0.42], 1, false],
      [22.5, 29.0,  10,  18,  7.0, [0.40, 0.27, 0.21], 0, true],
      [25.5, 32.5,  19,  27,  8.8, [0.36, 0.38, 0.43], 1, false],
      [22.5, 29.5,  28,  36,  6.4, [0.42, 0.39, 0.34], 1, true],
      [24.5, 31.5,  37,  46,  9.8, [0.32, 0.35, 0.41], 1, false],
      [22.0, 29.0,  47,  57,  8.4, [0.39, 0.28, 0.22], 0, false],
      [24.0, 31.0,  58,  68,  9.6, [0.34, 0.37, 0.42], 1, false]
    ];
    for (const [x0, x1, z0, z1, yTop, rgb, style, hasWt] of mgBuildings) {
      m.addBox(x0, STREET_Y, z0, x1, yTop, z1, 16, [rgb[0], rgb[1], rgb[2], style]);
      const cap = [rgb[0]*0.82, rgb[1]*0.82, rgb[2]*0.84, 2];
      // Stepped penthouse crown
      const inset = 1.1;
      m.addBox(x0 + inset, yTop, z0 + inset, x1 - inset, yTop + 1.45, z1 - inset, 16, cap);
      if (hasWt) addWaterTower(x0 + 2.2, yTop + 0.05, z0 + 2.4, 1.05);
    }

    // 5. LAYER 3 — Distant Iconic Skyline Towers & Blinking Aviation Beacons (x ≈ 39..62, z = -44..+92)
    const skyline = [
      // [x0, x1, z0, z1, yTop, rgb, spireH, phase] — sculpted skyline framing a dramatic open sky valley for the moon!
      [43, 51, -44, -33, 14.5, [0.28, 0.32, 0.40], 3.5, 0.12],
      [47, 56, -31, -21, 17.0, [0.31, 0.35, 0.43], 4.6, 0.47],
      [42, 50, -19, -10, 12.0, [0.30, 0.33, 0.40], 0.0, 0.00],
      [48, 57,  -8,   0, 16.2, [0.30, 0.34, 0.43], 4.8, 0.81],
      [46, 53,   2,   9,  9.2, [0.32, 0.35, 0.41], 0.0, 0.00],
      [50, 58,  11,  19, 10.0, [0.29, 0.34, 0.42], 0.0, 0.00],
      [47, 56,  21,  30, 16.8, [0.31, 0.34, 0.42], 5.0, 0.29],
      [43, 51,  32,  41, 11.4, [0.32, 0.34, 0.40], 2.8, 0.64],
      [49, 58,  43,  54, 17.4, [0.28, 0.33, 0.42], 4.8, 0.93],
      [45, 53,  56,  67, 11.8, [0.31, 0.34, 0.40], 0.0, 0.00],
      [48, 57,  69,  82, 18.0, [0.29, 0.33, 0.42], 5.2, 0.38],
      [45, 54,  84,  96, 14.5, [0.30, 0.34, 0.40], 3.5, 0.72]
    ];
    for (const [x0, x1, z0, z1, yTop, rgb, spireH, phase] of skyline) {
      m.addBox(x0, STREET_Y, z0, x1, yTop, z1, 16, [rgb[0], rgb[1], rgb[2], 3]);
      // Art-Deco stepped upper tier
      m.addBox(x0 + 1.4, yTop, z0 + 1.4, x1 - 1.4, yTop + 2.4, z1 - 1.4, 16, [rgb[0]*0.9, rgb[1]*0.9, rgb[2]*0.95, 3]);
      if (spireH > 0.5) {
        const cx = (x0 + x1) * 0.5, cz = (z0 + z1) * 0.5;
        // Pass 24: clearly visible slim dark-steel antenna mast anchored into the rooftop crown,
        // with a small steel collar at its base, so the red beacon never floats detached.
        const mastBase = yTop + 2.4;
        m.addCyl([cx, mastBase - 0.05, cz], [cx, mastBase + spireH, cz], 0.62, 0.40, 8, 16, [0.50, 0.54, 0.60, 2]); // Pass 24 finish: sturdier moonlit steel mast
        m.addBox(cx - 0.85, mastBase - 0.02, cz - 0.85, cx + 0.85, mastBase + 0.34, cz + 0.85, 16, [0.42, 0.45, 0.50, 2]); // Pass 24 finish: visible roof base collar
        // Blinking red aviation beacon seated squarely on the mast tip (MAT 17, w = phase)
        const by = mastBase + spireH;
        m.addBox(cx - 0.30, by - 0.10, cz - 0.30, cx + 0.30, by + 0.40, cz + 0.30, 17, [1.0, 0.1, 0.08, phase]);
      }
    }
  }

  _cp8Mark("windowFrameB");
  // 11a. Beveled Overhanging Window Sill + Nose + Side Horns + Sill Apron Molding
  // Deep sill bed (recessed to exterior)
  m.addBox(XW - 0.068, WIN.y1 - 0.044, WIN.z1 - 0.092, wxOut, WIN.y1, WIN.z2 + 0.092, 2, sillWood);
  // Protruding beveled bullnose lip along room-facing front edge
  m.addBox(XW - 0.084, WIN.y1 - 0.036, WIN.z1 - 0.098, XW - 0.066, WIN.y1 - 0.006, WIN.z2 + 0.098, 2, sillWood);
  // Angled top bevel chamfer along sill front nose (catches bulb + moonlight specular!)
  m.addQuad(
    [XW - 0.084, WIN.y1 - 0.006, WIN.z1 - 0.098], [XW - 0.084, WIN.y1 - 0.006, WIN.z2 + 0.098],
    [XW - 0.068, WIN.y1, WIN.z2 + 0.092],         [XW - 0.068, WIN.y1, WIN.z1 - 0.092],
    [0, 0], [1.8, 0], [1.8, 0.06], [0, 0.06], 2, sillWood, v3Norm([-0.55, 0.84, 0])
  );
  // Under-sill shadow cove & sculpted Apron Molding
  m.addBox(XW - 0.052, WIN.y1 - 0.056, WIN.z1 - 0.082, XW + 0.004, WIN.y1 - 0.044, WIN.z2 + 0.082, 2, jambWood);
  m.addBox(XW - 0.036, WIN.y1 - 0.112, WIN.z1 - 0.074, XW + 0.004, WIN.y1 - 0.056, WIN.z2 + 0.074, 2, casingWood);
  m.addBox(XW - 0.024, WIN.y1 - 0.124, WIN.z1 - 0.068, XW + 0.004, WIN.y1 - 0.112, WIN.z2 + 0.068, 2, jambWood);

  // 11b. Deep Recessed Jambs & Header Liners + Parting Beads (window tracks)
  // Pass 24 finish: header liner ends flush at the side jamb inner faces (was +/-0.032 past them -> red triangular step at the upper corners)
  m.addBox(XW, WIN.y2, WIN.z1, wxOut, WIN.y2 + 0.046, WIN.z2, 2, jambWood);
  m.addBox(XW, WIN.y1, WIN.z1 - 0.036, wxOut, WIN.y2, WIN.z1, 2, jambWood);
  m.addBox(XW, WIN.y1, WIN.z2, wxOut, WIN.y2, WIN.z2 + 0.036, 2, jambWood);
  // Parting beads & inner sash stops along left/right jambs
  m.addBox(XW + 0.086, WIN.y1, WIN.z1, XW + 0.104, WIN.y2, WIN.z1 + 0.014, 2, casingWood);
  m.addBox(XW + 0.086, WIN.y1, WIN.z2 - 0.014, XW + 0.104, WIN.y2, WIN.z2, 2, casingWood);
  m.addBox(XW + 0.144, WIN.y1, WIN.z1, XW + 0.156, WIN.y2, WIN.z1 + 0.010, 2, jambWood);
  m.addBox(XW + 0.144, WIN.y1, WIN.z2 - 0.010, XW + 0.156, WIN.y2, WIN.z2, 2, jambWood);

  // 11c. Stepped Interior Jamb & Header Casing (Architrave Molding + Crown Header Cap)
  // Left & right flat casing boards
  m.addBox(XW - 0.028, WIN.y1, WIN.z1 - 0.088, XW + 0.004, WIN.y2 + 0.088, WIN.z1 - 0.008, 2, casingWood);
  m.addBox(XW - 0.028, WIN.y1, WIN.z2 + 0.008, XW + 0.004, WIN.y2 + 0.088, WIN.z2 + 0.088, 2, casingWood);
  // Raised inner bead trim along jambs
  m.addBox(XW - 0.038, WIN.y1, WIN.z1 - 0.028, XW - 0.026, WIN.y2 + 0.028, WIN.z1 - 0.004, 2, sillWood);
  m.addBox(XW - 0.038, WIN.y1, WIN.z2 + 0.004, XW - 0.026, WIN.y2 + 0.028, WIN.z2 + 0.028, 2, sillWood);
  // Top header casing board + raised inner bead + overhanging crown cap
  m.addBox(XW - 0.028, WIN.y2 + 0.008, WIN.z1 - 0.088, XW + 0.004, WIN.y2 + 0.092, WIN.z2 + 0.088, 2, casingWood);
  m.addBox(XW - 0.038, WIN.y2 + 0.004, WIN.z1 - 0.028, XW - 0.026, WIN.y2 + 0.028, WIN.z2 + 0.028, 2, sillWood);
  m.addBox(XW - 0.052, WIN.y2 + 0.090, WIN.z1 - 0.104, XW + 0.004, WIN.y2 + 0.118, WIN.z2 + 0.104, 2, sillWood);

  // 11d. Double-Hung Upper & Lower Sashes (offset in depth for realistic shadow step!)
  // Upper sash (further out: x = XW + 0.156 .. XW + 0.194)
  const ux0 = XW + 0.156, ux1 = XW + 0.194;
  m.addBox(ux0, WIN.y2 - 0.052, WIN.z1 + 0.006, ux1, WIN.y2 - 0.002, WIN.z2 - 0.006, 2, sashWood); // top rail
  m.addBox(ux0, wmY - 0.016,    WIN.z1 + 0.006, ux1, wmY + 0.024,    WIN.z2 - 0.006, 2, sashWood); // upper meeting rail
  m.addBox(ux0, wmY - 0.016,    WIN.z1 + 0.006, ux1, WIN.y2 - 0.002, WIN.z1 + 0.052, 2, sashWood); // left stile
  m.addBox(ux0, wmY - 0.016,    WIN.z2 - 0.052, ux1, WIN.y2 - 0.002, WIN.z2 - 0.006, 2, sashWood); // right stile
  // Upper sash beveled vertical center mullion
  m.addBox(ux0 + 0.006, wmY + 0.020, wmZ - 0.016, ux1 - 0.006, WIN.y2 - 0.050, wmZ + 0.016, 2, barWood);
  m.addBox(ux0,         wmY + 0.020, wmZ - 0.010, ux0 + 0.008, WIN.y2 - 0.050, wmZ + 0.010, 2, sillWood); // front bevel ridge

  // Lower sash (closer in: x = XW + 0.106 .. XW + 0.146)
  const lx0 = XW + 0.106, lx1 = XW + 0.146;
  m.addBox(lx0, WIN.y1 + 0.002, WIN.z1 + 0.006, lx1, WIN.y1 + 0.062, WIN.z2 - 0.006, 2, sashWood); // deep bottom rail
  m.addBox(lx0, wmY - 0.026,    WIN.z1 + 0.006, lx1, wmY + 0.018,    WIN.z2 - 0.006, 2, sashWood); // lower meeting rail
  m.addBox(lx0 - 0.006, wmY - 0.020, WIN.z1 + 0.006, lx0 + 0.002, wmY + 0.012, WIN.z2 - 0.006, 2, sillWood); // front meeting rail bevel
  m.addBox(lx0, WIN.y1 + 0.002, WIN.z1 + 0.006, lx1, wmY + 0.018,    WIN.z1 + 0.052, 2, sashWood); // left stile
  m.addBox(lx0, WIN.y1 + 0.002, WIN.z2 - 0.052, lx1, wmY + 0.018,    WIN.z2 - 0.006, 2, sashWood); // right stile
  // Lower sash beveled vertical center mullion
  m.addBox(lx0 + 0.006, WIN.y1 + 0.060, wmZ - 0.017, lx1 - 0.006, wmY - 0.024, wmZ + 0.017, 2, barWood);
  m.addBox(lx0 - 0.004, WIN.y1 + 0.060, wmZ - 0.010, lx0 + 0.008, wmY - 0.024, wmZ + 0.010, 2, sillWood); // front bevel ridge

  // 11e. Aged Brushed-Brass Window Hardware (MAT 5: Center Sash Lock + Dual Bottom Sash Lifts)
  // Center sash lock on meeting rail — Pass 24: sits flat & flush on the rail top (no lever sticking up into the skyline)
  m.addBox(lx0 + 0.004, wmY + 0.018, wmZ - 0.040, lx1 - 0.002, wmY + 0.026, wmZ + 0.040, 5, darkBrass); // base plate
  m.addBox(ux0 + 0.002, wmY + 0.024, wmZ - 0.030, ux0 + 0.024, wmY + 0.033, wmZ + 0.030, 5, brassHw);   // upper keeper strike
  m.addCyl([lx0 + 0.022, wmY + 0.026, wmZ - 0.004], [lx0 + 0.022, wmY + 0.034, wmZ - 0.004], 0.011, 0.009, 10, 5, brassHw); // low pivot barrel
  m.addBox(lx0 + 0.012, wmY + 0.030, wmZ - 0.010, lx0 + 0.032, wmY + 0.037, wmZ + 0.052, 5, brassHw);   // flat cam lever lying along the rail
  m.addBox(lx0 + 0.010, wmY + 0.030, wmZ + 0.046, lx0 + 0.034, wmY + 0.039, wmZ + 0.060, 5, brassHw);   // flat thumb tab
  // Dual brass sash lift handles near bottom rail
  for (const lz of [wmZ - 0.44, wmZ + 0.44]) {
    m.addBox(lx0 - 0.004, WIN.y1 + 0.020, lz - 0.056, lx0 + 0.003, WIN.y1 + 0.044, lz + 0.056, 5, darkBrass); // backplate
    m.addBox(lx0 - 0.024, WIN.y1 + 0.026, lz - 0.042, lx0 - 0.003, WIN.y1 + 0.038, lz - 0.030, 5, brassHw);   // left post
    m.addBox(lx0 - 0.024, WIN.y1 + 0.026, lz + 0.030, lx0 - 0.003, WIN.y1 + 0.038, lz + 0.042, 5, brassHw);   // right post
    m.addBox(lx0 - 0.028, WIN.y1 + 0.025, lz - 0.044, lx0 - 0.018, WIN.y1 + 0.039, lz + 0.044, 5, brassHw);   // grip bar
  }

  // --- 12. Hero CROOKED WALL PAINTING moved to dynamic buildPaintingMiniGameMesh() ---

  _cp8Mark("calendarAlbum");
  // --- 13. Tactile 3D Wall Calendar (Back-Left 45-deg Chamfer Wall -> CALENDAR) ---
  const blPt = (u, y, off) => [
    -XW + (XW - XB) * u + nBL[0] * off,
    y,
    ZCH + (ZB - ZCH) * u + nBL[2] * off
  ];
  const tBL = [Math.SQRT1_2, 0, Math.SQRT1_2];
  const addWallSlab = (u0, u1, y0, y1, o0, o1, mat, col) => {
    // 4 perimeter edges (left, right, top, bottom) for 3D page-stack thickness
    m.addQuad(blPt(u0, y0, o0), blPt(u0, y0, o1), blPt(u0, y1, o1), blPt(u0, y1, o0), [0,0],[1,0],[1,1],[0,1], mat, col, [-tBL[0], 0, -tBL[2]]);
    m.addQuad(blPt(u1, y0, o1), blPt(u1, y0, o0), blPt(u1, y1, o0), blPt(u1, y1, o1), [0,0],[1,0],[1,1],[0,1], mat, col, tBL);
    m.addQuad(blPt(u0, y1, o1), blPt(u1, y1, o1), blPt(u1, y1, o0), blPt(u0, y1, o0), [0,0],[1,0],[1,1],[0,1], mat, col, [0, 1, 0]);
    m.addQuad(blPt(u0, y0, o0), blPt(u1, y0, o0), blPt(u1, y0, o1), blPt(u0, y0, o1), [0,0],[1,0],[1,1],[0,1], mat, col, [0, -1, 0]);
  };
  {
    const { u0, u1, yBot, yMid, yTop } = CAL;
    const uMid = (u0 + u1) * 0.5;
    const paperEdge = [0.80, 0.75, 0.66, 0];
    const paperEdgeDark = [0.68, 0.63, 0.54, 0];
    const shadowCol = [0.16, 0.13, 0.10, 0];
    const brassCol = [0.76, 0.59, 0.28, 0];
    const steelCol = [0.58, 0.60, 0.63, 0];
    const creaseCol = [0.20, 0.18, 0.16, 0];

    // 1. Soft cast shadow on plaster wall (shifted slightly down-right)
    m.addQuad(
      blPt(u0 + 0.012, yBot - 0.018, 0.003), blPt(u1 + 0.016, yBot - 0.018, 0.003),
      blPt(u1 + 0.016, yTop - 0.012, 0.003), blPt(u0 + 0.012, yTop - 0.012, 0.003),
      [0,0],[1,0],[1,1],[0,1], 3, shadowCol, nBL
    );

    // 2. Subtle back-sheet offset peeking under lower page (tactile multi-month stack)
    addWallSlab(u0 + 0.003, u1 + 0.005, yBot - 0.006, yMid - 0.004, 0.004, 0.011, 3, paperEdgeDark);
    m.addQuad(
      blPt(u0 + 0.003, yBot - 0.006, 0.011), blPt(u1 + 0.005, yBot - 0.006, 0.011),
      blPt(u1 + 0.005, yMid - 0.004, 0.011), blPt(u0 + 0.003, yMid - 0.004, 0.011),
      [0,0],[1,0],[1,1],[0,1], 3, paperEdge, nBL
    );

    // 3. Upper & lower heavy matte paper page-stack thickness
    const offTop = 0.016, offBot = 0.020;
    addWallSlab(u0, u1, yMid + 0.005, yTop, 0.005, offTop, 3, paperEdge);
    addWallSlab(u0, u1, yBot, yMid - 0.005, 0.008, offBot, 3, paperEdge);

    // 4. Center fold dark crease behind spiral binding
    m.addQuad(
      blPt(u0, yMid - 0.008, 0.014), blPt(u1, yMid - 0.008, 0.014),
      blPt(u1, yMid + 0.008, 0.014), blPt(u0, yMid + 0.008, 0.014),
      [0,0],[1,0],[1,1],[0,1], 3, creaseCol, nBL
    );

    // 5. Front printed calendar faces (mat = 10 -> dynamic high-res uTexCalendar)
    // Upper picture page (canvas y = 0..600 -> v = 0..0.5)
    m.addQuad(
      blPt(u0, yMid + 0.005, offTop), blPt(u1, yMid + 0.005, offTop),
      blPt(u1, yTop, offTop), blPt(u0, yTop, offTop),
      [0, 0.5], [1, 0.5], [1, 0], [0, 0], 11, [1,1,1,0], nBL
    );
    // Lower month/grid page (canvas y = 600..1200 -> v = 0.5..1.0)
    m.addQuad(
      blPt(u0, yBot, offBot), blPt(u1, yBot, offBot),
      blPt(u1, yMid - 0.005, offBot), blPt(u0, yMid - 0.005, offBot),
      [0, 1], [1, 1], [1, 0.5], [0, 0.5], 11, [1,1,1,0], nBL
    );

    // 6. Wire-O metal spiral coil binding across center fold (14 twin-loop steel rings)
    const nCoils = 14;
    for (let ci = 0; ci < nCoils; ci++) {
      const cu = u0 + 0.022 + (u1 - u0 - 0.044) * (ci / (nCoils - 1));
      const pTop = blPt(cu, yMid + 0.012, offTop + 0.001);
      const pMid = blPt(cu, yMid, offBot + 0.011);
      const pBot = blPt(cu, yMid - 0.012, offBot + 0.001);
      m.addCyl(pTop, pMid, 0.0032, 0.0036, 6, 5, steelCol);
      m.addCyl(pMid, pBot, 0.0036, 0.0032, 6, 5, steelCol);
    }

    // 7. Top brass hanging grommet + protruding wall pin
    const pinBase = blPt(uMid, yTop - 0.032, 0.002);
    const pinTip = blPt(uMid, yTop - 0.032, offTop + 0.014);
    const gromA = blPt(uMid, yTop - 0.032, offTop - 0.001);
    const gromB = blPt(uMid, yTop - 0.032, offTop + 0.0035);
    m.addCyl(gromA, gromB, 0.013, 0.013, 10, 5, brassCol);
    m.addCyl(pinBase, pinTip, 0.0055, 0.0072, 8, 5, [0.42, 0.36, 0.28, 0]);
  }


  // --- 13b. v128 WIP 3D Card Album: weathered-wood wall shelf + 3D album, end table (back-left chamfer, left half) ---
  const ALB = ALBUM_SPOT;
  {
    const wood = [0.34, 0.22, 0.12, 0];
    const woodDark = [0.25, 0.16, 0.09, 0];
    const iron = [0.13, 0.12, 0.11, 0];
    const leatherEdge = [0.30, 0.14, 0.10, 0];
    const pageCol = [0.90, 0.87, 0.78, 0];
    const brass = [0.80, 0.62, 0.28, 0];
    const addBLBox = (u0, u1, y0, y1, o0, o1, mat, col) => {
      const P = blPt;
      m.addQuad(P(u0, y0, o1), P(u1, y0, o1), P(u1, y1, o1), P(u0, y1, o1), [0,0],[1,0],[1,1],[0,1], mat, col, nBL);
      m.addQuad(P(u1, y0, o0), P(u0, y0, o0), P(u0, y1, o0), P(u1, y1, o0), [0,0],[1,0],[1,1],[0,1], mat, col, [-nBL[0], 0, -nBL[2]]);
      m.addQuad(P(u1, y0, o1), P(u1, y0, o0), P(u1, y1, o0), P(u1, y1, o1), [0,0],[1,0],[1,1],[0,1], mat, col, tBL);
      m.addQuad(P(u0, y0, o0), P(u0, y0, o1), P(u0, y1, o1), P(u0, y1, o0), [0,0],[1,0],[1,1],[0,1], mat, col, [-tBL[0], 0, -tBL[2]]);
      m.addQuad(P(u0, y1, o1), P(u1, y1, o1), P(u1, y1, o0), P(u0, y1, o0), [0,0],[1,0],[1,1],[0,1], mat, col, [0, 1, 0]);
      m.addQuad(P(u0, y0, o0), P(u1, y0, o0), P(u1, y0, o1), P(u0, y0, o1), [0,0],[1,0],[1,1],[0,1], mat, col, [0, -1, 0]);
    };
    // Wall shelf plank (top surface y = 1.38) + front lip
    addBLBox(ALB.shelfU0, ALB.shelfU1, ALB.shelfY - 0.032, ALB.shelfY, 0.0, ALB.shelfDepth, 2, wood);
    addBLBox(ALB.shelfU0, ALB.shelfU1, ALB.shelfY - 0.044, ALB.shelfY - 0.032, ALB.shelfDepth - 0.018, ALB.shelfDepth + 0.004, 2, woodDark);
    // Two dark-iron L brackets under the plank (vertical wall plate + diagonal strut)
    for (const bu of [ALB.shelfU0 + 0.07, ALB.shelfU1 - 0.07]) {
      addBLBox(bu - 0.012, bu + 0.012, ALB.shelfY - 0.20, ALB.shelfY - 0.032, 0.0, 0.018, 5, iron);
      addBLBox(bu - 0.010, bu + 0.010, ALB.shelfY - 0.050, ALB.shelfY - 0.032, 0.018, ALB.shelfDepth - 0.03, 5, iron);
      const s0 = blPt(bu, ALB.shelfY - 0.19, 0.016), s1 = blPt(bu, ALB.shelfY - 0.05, ALB.shelfDepth - 0.05);
      m.addCyl(s0, s1, 0.008, 0.008, 6, 5, iron);
    }
    // v130 WIP Pass 2: 3D Card Album is now built as a dynamic transformable mesh via buildAlbumMesh()

    // Weathered-wood end table under the shelf (top y = 0.64)
    const tU0 = ALB.tableU0, tU1 = ALB.tableU1, tD = ALB.tableDepth, tY = ALB.tableY;
    addBLBox(tU0, tU1, tY - 0.036, tY, 0.0, tD, 2, wood);
    // apron
    addBLBox(tU0 + 0.012, tU1 - 0.012, tY - 0.11, tY - 0.036, tD - 0.05, tD - 0.022, 2, woodDark);
    addBLBox(tU0 + 0.012, tU1 - 0.012, tY - 0.11, tY - 0.036, 0.012, 0.040, 2, woodDark);
    addBLBox(tU0 + 0.012, tU0 + 0.030, tY - 0.11, tY - 0.036, 0.03, tD - 0.03, 2, woodDark);
    addBLBox(tU1 - 0.030, tU1 - 0.012, tY - 0.11, tY - 0.036, 0.03, tD - 0.03, 2, woodDark);
    // 4 legs
    const lg = 0.026, inU = 0.018 / ALB.chamLen;
    const legU = [[tU0 + inU, tU0 + inU + lg / ALB.chamLen], [tU1 - inU - lg / ALB.chamLen, tU1 - inU]];
    const legO = [[0.018, 0.018 + lg], [tD - 0.018 - lg, tD - 0.018]];
    for (const [lu0, lu1] of legU) for (const [lo0, lo1] of legO) addBLBox(lu0, lu1, 0.0, tY - 0.036, lo0, lo1, 2, woodDark);
    // lower stretcher shelf
    addBLBox(tU0 + inU, tU1 - inU, 0.15, 0.168, 0.02, tD - 0.02, 2, wood);
  }
  _cp8Mark("corkboard");
  // --- 14. Redesigned 3D Corkboard (Pass 9: Back-Right 45-deg Chamfer Wall, opposite Calendar!) ---
  {
    const brPt = (u, y, off) => [
      XB + (XW - XB) * u + nBR[0] * off,
      y,
      ZB + (ZCH - ZB) * u + nBR[2] * off
    ];
    const wallLen = Math.hypot(XW - XB, ZCH - ZB);
    const { u0, u1, yBot, yTop } = CORK;
    const fw = 0.044;          // wooden frame bar width (m)
    const du = fw / wallLen;   // frame width in wall-u units
    const fOff = 0.036;        // outer front of beveled wooden frame
    const bOff = 0.028;        // inner bevel lip offset
    const cOff = 0.014;        // recessed cork surface offset
    const frameWood = [0.42, 0.27, 0.15, 0];
    const frameBevel = [0.31, 0.19, 0.10, 0];
    const shadowCol = [0.15, 0.12, 0.09, 0];

    // 1. Cast wall shadow behind frame (shifted slightly down-right)
    m.addQuad(
      brPt(u0 + 0.010, yBot - 0.020, 0.003), brPt(u1 + 0.014, yBot - 0.020, 0.003),
      brPt(u1 + 0.014, yTop - 0.014, 0.003), brPt(u0 + 0.010, yTop - 0.014, 0.003),
      [0,0],[1,0],[1,1],[0,1], 3, shadowCol, nBR
    );

    // 2. Recessed high-res corkboard surface (MAT 12 -> uTexCorkboard, uploaded once at boot)
    m.addQuad(
      brPt(u0 + du, yBot + fw, cOff), brPt(u1 - du, yBot + fw, cOff),
      brPt(u1 - du, yTop - fw, cOff), brPt(u0 + du, yTop - fw, cOff),
      [0, 1], [1, 1], [1, 0], [0, 0], 12, [1,1,1,0], nBR
    );

    // 3. 3D beveled warm-oak/walnut mitered wooden frame (outer sides + front face + inner bevel lip)
    const addMiterBar = (a0, a1, i1, i0) => {
      // Front face
      const fA0 = brPt(a0[0], a0[1], fOff), fA1 = brPt(a1[0], a1[1], fOff);
      const fI1 = brPt(i1[0], i1[1], bOff), fI0 = brPt(i0[0], i0[1], bOff);
      m.addQuad(fA0, fA1, fI1, fI0, [0,0],[1,0],[1,0.18],[0,0.18], 2, frameWood, nBR);
      // Outer side wall to plaster
      const wA0 = brPt(a0[0], a0[1], 0.002), wA1 = brPt(a1[0], a1[1], 0.002);
      m.addQuad(wA0, wA1, fA1, fA0, [0,0],[1,0],[1,0.1],[0,0.1], 2, frameBevel);
      // Inner recessed lip down to cork
      const cI0 = brPt(i0[0], i0[1], cOff), cI1 = brPt(i1[0], i1[1], cOff);
      m.addQuad(fI0, fI1, cI1, cI0, [0,0],[1,0],[1,0.08],[0,0.08], 2, frameBevel);
    };
    const oBL = [u0, yBot], oBR = [u1, yBot], oTR = [u1, yTop], oTL = [u0, yTop];
    const iBL = [u0 + du, yBot + fw], iBR = [u1 - du, yBot + fw], iTR = [u1 - du, yTop - fw], iTL = [u0 + du, yTop - fw];
    addMiterBar(oBL, oBR, iBR, iBL); // Bottom miter bar
    addMiterBar(oTR, oTL, iTL, iTR); // Top miter bar
    addMiterBar(oTL, oBL, iBL, iTL); // Left miter bar
    addMiterBar(oBR, oTR, iTR, iBR); // Right miter bar

    // 4. Brushed-brass L-shaped corner brackets & rivets at all 4 miter corners
    const brassCol = [0.78, 0.62, 0.30, 0];
    const brkOff = fOff + 0.004;
    const armU = 0.078 / wallLen, armY = 0.078, thU = 0.022 / wallLen, thY = 0.022;
    const addCornerBracket = (cu, cy, su, sy) => {
      // Horizontal arm
      const uA = cu, uB = cu + su * armU, yA = cy, yB = cy + sy * thY;
      const p0 = brPt(Math.min(uA, uB), Math.min(yA, yB), brkOff);
      const p1 = brPt(Math.max(uA, uB), Math.min(yA, yB), brkOff);
      const p2 = brPt(Math.max(uA, uB), Math.max(yA, yB), brkOff);
      const p3 = brPt(Math.min(uA, uB), Math.max(yA, yB), brkOff);
      m.addQuad(p0, p1, p2, p3, [0,0],[1,0],[1,1],[0,1], 5, brassCol, nBR);
      // Vertical arm
      const vuA = cu, vuB = cu + su * thU, vyA = cy, vyB = cy + sy * armY;
      const q0 = brPt(Math.min(vuA, vuB), Math.min(vyA, vyB), brkOff);
      const q1 = brPt(Math.max(vuA, vuB), Math.min(vyA, vyB), brkOff);
      const q2 = brPt(Math.max(vuA, vuB), Math.max(vyA, vyB), brkOff);
      const q3 = brPt(Math.min(vuA, vuB), Math.max(vyA, vyB), brkOff);
      m.addQuad(q0, q1, q2, q3, [0,0],[1,0],[1,1],[0,1], 5, brassCol, nBR);
    };
    addCornerBracket(u0, yBot,  1,  1);
    addCornerBracket(u1, yBot, -1,  1);
    addCornerBracket(u0, yTop,  1, -1);
    addCornerBracket(u1, yTop, -1, -1);

    // 5. Corkboard Phase 1: Real 3D physical pushpins protruding from the recessed cork surface
    const innerU0 = u0 + du, innerU1 = u1 - du, innerYBot = yBot + fw, innerYTop = yTop - fw;
    const pinSteel = [0.72, 0.74, 0.78, 0];
    const addCorkPin = (px, py, col, rScale) => {
      const wu = innerU0 + (px / CORK_W) * (innerU1 - innerU0);
      const wy = innerYTop - (py / CORK_H) * (innerYTop - innerYBot);
      const rs = rScale || 1.0;
      const p0 = brPt(wu, wy, cOff - 0.0005);
      const p1 = brPt(wu, wy, cOff + 0.0055);
      const p2 = brPt(wu, wy, cOff + 0.0115);
      const p3 = brPt(wu, wy, cOff + 0.0145);
      m.addCyl(p0, p1, 0.0018 * rs, 0.0022 * rs, 8, 5, pinSteel);
      m.addCyl(p1, p2, 0.0068 * rs, 0.0080 * rs, 10, 5, col);
      m.addCyl(p2, p3, 0.0080 * rs, 0.0046 * rs, 10, 5, col);
    };
    const pBrass = [0.80, 0.62, 0.28, 0];
    const pRed   = [0.80, 0.19, 0.15, 0];
    const pBlue  = [0.20, 0.42, 0.68, 0];
    const pGreen = [0.20, 0.56, 0.37, 0];
    // Top banner brass pins
    addCorkPin(280, 49, pBrass, 0.85);
    addCorkPin(744, 49, pBrass, 0.85);
    // Corner twine red pins
    addCorkPin(44, 50, pRed, 0.85);
    addCorkPin(976, 50, pRed, 0.85);
    // Featured Polaroid top center red pin
    const stkL = CORK_LAYOUT.handStack;
    addCorkPin(stkL.x + stkL.w * 0.5 + Math.sin(stkL.rot) * (228 * 0.46), stkL.y + stkL.h * 0.5 - Math.cos(stkL.rot) * (228 * 0.46) + 2, pRed, 1.15);
    // Report Card, Tasks (2), Goals, Quests pins
    const nC = CORK_LAYOUT.notes;
    addCorkPin(nC.card.x + nC.card.w * 0.5, nC.card.y + 8, pRed, 1.05);
    addCorkPin(nC.tasks.x + 26, nC.tasks.y + 22, pBlue, 0.92);
    addCorkPin(nC.tasks.x + nC.tasks.w - 26, nC.tasks.y + 22, pBlue, 0.92);
    addCorkPin(nC.goals.x + nC.goals.w * 0.5, nC.goals.y + 12, pRed, 1.0);
    addCorkPin(nC.quests.x + nC.quests.w * 0.5, nC.quests.y + 12, pGreen, 1.0);
    // Bottom perks bar brass pins (aligned to py0=716 in 1024x1024 layout)
    addCorkPin(58, 732, pBrass, 0.82);
    addCorkPin(966, 732, pBrass, 0.82);
  }

  _cp8Mark("desk");
  // --- 15. Wooden Desk + Glowing Retro CRT Monitor + Keyboard + PC Tower ---
  const dCol = [0.30, 0.19, 0.10, 0];
  const dX1 = -XW + DESK.w;
  // Tabletop + apron
  m.addBox(-XW, DESK.h - 0.045, DESK.z1, dX1, DESK.h, DESK.z2, 2, dCol);
  m.addBox(-XW + 0.03, DESK.h - 0.12, DESK.z1 + 0.04, dX1 - 0.04, DESK.h - 0.045, DESK.z2 - 0.04, 2, [0.30, 0.20, 0.12, 0]);
  // 4 Desk legs
  const lg = 0.055;
  m.addBox(-XW + 0.03, 0, DESK.z1 + 0.03, -XW + 0.03 + lg, DESK.h - 0.045, DESK.z1 + 0.03 + lg, 2, dCol);
  m.addBox(dX1 - 0.03 - lg, 0, DESK.z1 + 0.03, dX1 - 0.03, DESK.h - 0.045, DESK.z1 + 0.03 + lg, 2, dCol);
  m.addBox(-XW + 0.03, 0, DESK.z2 - 0.03 - lg, -XW + 0.03 + lg, DESK.h - 0.045, DESK.z2 - 0.03, 2, dCol);
  m.addBox(dX1 - 0.03 - lg, 0, DESK.z2 - 0.03 - lg, dX1 - 0.03, DESK.h - 0.045, DESK.z2 - 0.03, 2, dCol);
  // Under-desk space left clear (old grey placeholder crate removed)

  // === MUSEUM-GRADE ULTRA-DETAILED RETRO 80s PC (Desktop Chassis + Beveled CRT + Individual 3D Keycaps + Mouse) ===
  const beige      = [0.69, 0.65, 0.56, 0];
  const warmBeige  = [0.62, 0.58, 0.49, 0];
  const darkBeige  = [0.42, 0.39, 0.33, 0];
  const keyCream   = [0.78, 0.74, 0.65, 0];
  const keyGrey    = [0.52, 0.49, 0.43, 0];
  const charcoal   = [0.15, 0.15, 0.14, 0];
  const darkSlot   = [0.07, 0.07, 0.07, 0];
  const redBtn     = [0.68, 0.18, 0.14, 0];
  const amberLed   = [0.95, 0.62, 0.12, 0];

  // 1. Detailed Desktop Chassis (under monitor)
  const bx0 = -XW + 0.05, bx1 = -XW + 0.515, by0 = DESK.h, by1 = DESK.h + 0.118;
  m.addBox(bx0, by0, 2.46, bx1, by1, 3.10, 3, beige); // Main chassis body
  m.addBox(bx1 - 0.012, by0 + 0.008, 2.47, bx1 + 0.006, by1 - 0.008, 3.09, 3, warmBeige); // Recessed front faceplate
  // 5.25" Floppy drive bay (right side) + slot + black latch lever
  m.addBox(bx1 + 0.004, by0 + 0.056, 2.83, bx1 + 0.012, by0 + 0.098, 3.05, 5, charcoal);
  m.addBox(bx1 + 0.010, by0 + 0.073, 2.85, bx1 + 0.015, by0 + 0.080, 3.03, 5, darkSlot); // Disk slot
  m.addBox(bx1 + 0.011, by0 + 0.064, 2.92, bx1 + 0.019, by0 + 0.088, 2.95, 5, [0.22, 0.21, 0.20, 0]); // Latch lever
  // 3.5" Floppy drive bay (below 5.25") + slot + eject button
  m.addBox(bx1 + 0.004, by0 + 0.018, 2.86, bx1 + 0.012, by0 + 0.048, 3.03, 3, darkBeige);
  m.addBox(bx1 + 0.010, by0 + 0.032, 2.88, bx1 + 0.015, by0 + 0.037, 3.01, 5, darkSlot);
  m.addBox(bx1 + 0.010, by0 + 0.022, 2.98, bx1 + 0.016, by0 + 0.029, 3.005, 3, keyCream); // Eject button
  // Vertical air-intake louvers/vents (left side of faceplate)
  for (let vi = 0; vi < 8; vi++) {
    const vz = 2.50 + vi * 0.020;
    m.addBox(bx1 + 0.004, by0 + 0.022, vz, bx1 + 0.011, by0 + 0.096, vz + 0.009, 5, darkSlot);
  }
  // Power toggle switch, Turbo button, and Power (green) + HDD (amber) LEDs
  m.addBox(bx1 + 0.004, by0 + 0.062, 2.70, bx1 + 0.015, by0 + 0.088, 2.735, 3, redBtn); // Red power switch
  m.addBox(bx1 + 0.004, by0 + 0.028, 2.70, bx1 + 0.014, by0 + 0.048, 2.735, 3, keyGrey); // Turbo button
  m.addBox(bx1 + 0.005, by0 + 0.072, 2.76, bx1 + 0.014, by0 + 0.083, 2.775, 6, [1,1,1,0]); // Glowing green Power LED
  m.addBox(bx1 + 0.005, by0 + 0.048, 2.76, bx1 + 0.014, by0 + 0.059, 2.775, 5, amberLed); // Amber HDD activity LED

  // 2. Swivel-Tilt Pedestal Stand + Stepped Beveled CRT Monitor Housing
  m.addBox(-XW + 0.17, by1, 2.66, -XW + 0.39, by1 + 0.016, 2.90, 3, darkBeige); // Swivel base plate
  m.addBox(-XW + 0.21, by1 + 0.016, 2.70, -XW + 0.35, by1 + 0.042, 2.86, 3, charcoal); // Tilt neck
  // Tapered CRT rear shell + main front housing
  m.addBox(-XW + 0.06, by1 + 0.075, 2.58, -XW + 0.22, by1 + 0.400, 2.98, 3, warmBeige); // Rear CRT tube housing
  m.addBox(-XW + 0.20, by1 + 0.030, 2.53, -XW + 0.475, by1 + 0.432, 3.03, 3, beige); // Main front monitor box
  // Top cooling vents
  for (let vi = 0; vi < 6; vi++) {
    const vz = 2.62 + vi * 0.055;
    m.addBox(-XW + 0.25, by1 + 0.430, vz, -XW + 0.42, by1 + 0.436, vz + 0.022, 5, darkSlot);
  }
  // 4-piece deep stepped front bezel framing recessed CRT glass
  const fX0 = -XW + 0.472, fX1 = -XW + 0.514;
  m.addBox(fX0, by1 + 0.030, 2.53, fX1, by1 + 0.076, 3.03, 3, beige); // Lower chin bar (houses controls!)
  m.addBox(fX0, by1 + 0.378, 2.53, fX1, by1 + 0.432, 3.03, 3, beige); // Top bezel
  m.addBox(fX0, by1 + 0.076, 2.53, fX1, by1 + 0.378, 2.585, 3, beige); // Left bezel
  m.addBox(fX0, by1 + 0.076, 2.975, fX1, by1 + 0.378, 3.03, 3, beige); // Right bezel
  // Dark inner chamfer recess framing the glass
  m.addBox(-XW + 0.486, by1 + 0.076, 2.585, -XW + 0.506, by1 + 0.086, 2.975, 5, charcoal);
  m.addBox(-XW + 0.486, by1 + 0.366, 2.585, -XW + 0.506, by1 + 0.378, 2.975, 5, charcoal);
  m.addBox(-XW + 0.486, by1 + 0.086, 2.585, -XW + 0.506, by1 + 0.366, 2.596, 5, charcoal);
  m.addBox(-XW + 0.486, by1 + 0.086, 2.964, -XW + 0.506, by1 + 0.366, 2.975, 5, charcoal);
  // Front chin details: vintage metallic badge, brightness/contrast rotary dials, power switch & green LED
  m.addBox(fX1 - 0.002, by1 + 0.044, 2.565, fX1 + 0.005, by1 + 0.064, 2.635, 5, [0.24, 0.23, 0.22, 0]); // Brand badge
  m.addCyl([fX1, by1 + 0.053, 2.86], [fX1 + 0.012, by1 + 0.053, 2.86], 0.010, 0.009, 8, 5, charcoal); // Brightness dial
  m.addCyl([fX1, by1 + 0.053, 2.895], [fX1 + 0.012, by1 + 0.053, 2.895], 0.010, 0.009, 8, 5, charcoal); // Contrast dial
  m.addBox(fX1 - 0.002, by1 + 0.047, 2.935, fX1 + 0.006, by1 + 0.058, 2.948, 6, [1,1,1,4]); // Monitor power LED (w=4 tags it: glows red/green with the monitor switch)
  m.addBox(fX1 - 0.002, by1 + 0.040, 2.965, fX1 + 0.011, by1 + 0.065, 3.005, 3, keyGrey); // Monitor power button
  // Glowing green CRT screen recessed inside dark bezel, facing +X into room (exact natural 3D angle!)
  m.addQuad(
    [-XW + 0.492, by1 + 0.085, 2.595], [-XW + 0.492, by1 + 0.085, 2.965],
    [-XW + 0.492, by1 + 0.367, 2.965], [-XW + 0.492, by1 + 0.367, 2.595],
    [0, 0], [1, 0], [1, 1], [0, 1], 6, [1,1,1,0], [1,0,0]
  );

  // 3. Sculpted Vintage Mechanical Keyboard with ACTUAL Individual 3D Keycaps!
  const kbX0 = -XW + 0.522, kbX1 = -XW + 0.665, kbZ0 = 2.52, kbZ1 = 3.00;
  // Wedge base chassis (slightly higher at rear kbX0, lower at front kbX1) + dark recessed key-well
  m.addBox(kbX0, DESK.h, kbZ0, kbX1, DESK.h + 0.020, kbZ1, 3, beige);
  m.addBox(kbX0, DESK.h + 0.020, kbZ0, kbX0 + 0.055, DESK.h + 0.032, kbZ1, 3, warmBeige); // Rear stepped deck
  m.addBox(kbX0 + 0.014, DESK.h + 0.019, kbZ0 + 0.014, kbX1 - 0.012, DESK.h + 0.023, kbZ1 - 0.014, 5, darkSlot); // Dark key-well
  // Top-right keyboard LED badge (NUM / CAPS / SCRL)
  m.addBox(kbX0 + 0.010, DESK.h + 0.031, kbZ1 - 0.075, kbX0 + 0.028, DESK.h + 0.035, kbZ1 - 0.016, 5, charcoal);
  m.addBox(kbX0 + 0.016, DESK.h + 0.034, kbZ1 - 0.064, kbX0 + 0.022, DESK.h + 0.037, kbZ1 - 0.055, 6, [1,1,1,0]);
  // Individual sculpted 3D keycaps arranged in 6 realistic vintage rows!
  const addKeyRow = (rowIdx, rowX, rowH, zStart, specs) => {
    let cz = zStart;
    for (const [w, isMod] of specs) {
      const kW = w * 0.0245;
      const gap = 0.0032;
      const kCol = isMod ? keyGrey : keyCream;
      // Sculpted keycap (slightly recessed top lip via tiered box)
      m.addBox(rowX, DESK.h + 0.021, cz + gap*0.5, rowX + 0.0165, DESK.h + rowH, cz + kW - gap*0.5, 3, kCol);
      cz += kW;
    }
  };
  // Row 0: Function row (ESC + F1-F12)
  addKeyRow(0, kbX0 + 0.018, 0.039, kbZ0 + 0.018, [
    [1,1],[0.5,0],[1,0],[1,0],[1,0],[1,0],[0.4,0],[1,0],[1,0],[1,0],[1,0],[0.4,0],[1,0],[1,0],[1,0]
  ]);
  // Row 1: Number row + wide Backspace
  addKeyRow(1, kbX0 + 0.044, 0.036, kbZ0 + 0.018, [
    [1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1.8,1],[0.5,0],[1,1],[1,1]
  ]);
  // Row 2: TAB + QWERTY
  addKeyRow(2, kbX0 + 0.065, 0.034, kbZ0 + 0.018, [
    [1.4,1],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1.4,1],[0.5,0],[1,1],[1,1]
  ]);
  // Row 3: CAPS + Home row + wide ENTER
  addKeyRow(3, kbX0 + 0.086, 0.032, kbZ0 + 0.018, [
    [1.7,1],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[2.1,1],[0.5,0],[1,1],[1,1]
  ]);
  // Row 4: SHIFT + ZXCV + wide R-SHIFT + Up arrow
  addKeyRow(4, kbX0 + 0.107, 0.030, kbZ0 + 0.018, [
    [2.1,1],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[2.7,1],[0.5,0],[1,1],[1,1]
  ]);
  // Row 5: CTRL + ALT + Wide Spacebar + ALT + CTRL + Arrow keys
  addKeyRow(5, kbX0 + 0.128, 0.029, kbZ0 + 0.018, [
    [1.5,1],[1.3,1],[6.8,0],[1.3,1],[1.5,1],[0.5,0],[1,1],[1,1],[1,1]
  ]);
  // Coiled keyboard cable connecting rear of keyboard to desktop chassis
  m.addCyl([kbX0, DESK.h + 0.018, 2.74], [bx1, DESK.h + 0.022, 2.72], 0.005, 0.005, 6, 5, charcoal);

  // 4. Retro Beige 2-Button Mouse on Worn Dark Mousepad beside keyboard
  m.addBox(-XW + 0.51, DESK.h, 3.06, -XW + 0.65, DESK.h + 0.004, 3.24, 5, [0.16, 0.18, 0.20, 0]); // Mousepad
  m.addBox(-XW + 0.545, DESK.h + 0.004, 3.115, -XW + 0.625, DESK.h + 0.024, 3.175, 3, beige); // Mouse body
  m.addBox(-XW + 0.546, DESK.h + 0.023, 3.118, -XW + 0.578, DESK.h + 0.027, 3.143, 3, keyCream); // Left click button
  m.addBox(-XW + 0.546, DESK.h + 0.023, 3.147, -XW + 0.578, DESK.h + 0.027, 3.172, 3, keyCream); // Right click button
  m.addCyl([-XW + 0.545, DESK.h + 0.012, 3.145], [bx1, DESK.h + 0.020, 3.08], 0.0035, 0.0035, 5, 5, charcoal); // Mouse cable

  _cp8Mark("stool");
  // --- 16. Taller Vintage Wooden Counter/Bar Stool (seat top STOOL.h; cat standing on it sees over the sill) ---
  const stCol = [0.46, 0.30, 0.17, 0];
  const legCol = [0.38, 0.24, 0.14, 0];
  const rungCol = [0.35, 0.22, 0.13, 0];
  const seatT = 0.048;
  // Seat: slightly dished round top with a turned lower rim
  m.addCyl([STOOL.x, STOOL.h - seatT, STOOL.z], [STOOL.x, STOOL.h - 0.012, STOOL.z], STOOL.r * 1.0, STOOL.r * 1.0, 20, 2, [0.40, 0.25, 0.14, 0]);
  m.addCyl([STOOL.x, STOOL.h - 0.014, STOOL.z], [STOOL.x, STOOL.h, STOOL.z], STOOL.r * 0.99, STOOL.r * 0.94, 20, 2, stCol);
  // Turned center post (vintage counter-stool column) with rings
  m.addCyl([STOOL.x, 0.02, STOOL.z], [STOOL.x, STOOL.h - seatT, STOOL.z], 0.034, 0.030, 12, 2, legCol);
  for (const ry of [0.10, 0.30, STOOL.h * 0.62]) {
    m.addCyl([STOOL.x, ry, STOOL.z], [STOOL.x, ry + 0.035, STOOL.z], 0.046, 0.046, 12, 2, [0.42, 0.27, 0.15, 0]);
  }
  // 4 splayed legs joined to the column by stretchers (bar-stool stance)
  const legTopY = 0.30, rTop = STOOL.r * 0.50, rBot = STOOL.r * 1.02;
  const legAt = (a, y) => {
    const t = 1 - y / legTopY;
    const rr = rTop + (rBot - rTop) * t;
    return [STOOL.x + Math.cos(a) * rr, y, STOOL.z + Math.sin(a) * rr];
  };
  const legAng = [0, 1, 2, 3].map(i => (i / 4) * Math.PI * 2 + Math.PI / 4);
  for (const a of legAng) {
    m.addCyl(legAt(a, 0), legAt(a, legTopY), 0.018, 0.023, 8, 2, legCol);
    // stretcher from column to leg
    const lp = legAt(a, 0.27);
    m.addCyl([STOOL.x, 0.27, STOOL.z], lp, 0.012, 0.012, 6, 2, rungCol);
  }
  // Footrest ring segments between adjacent legs
  for (let i = 0; i < 4; i++) {
    const p0 = legAt(legAng[i], 0.24), p1 = legAt(legAng[(i + 1) % 4], 0.24);
    m.addCyl(p0, p1, 0.013, 0.013, 6, 2, rungCol);
  }

  _cp8Mark("canopy");
  // --- 17. Edison Hanging Ceiling Canopy + Braided Cord + Brass Socket ---
  m.addCyl([BULB.x, YC - 0.03, BULB.z], [BULB.x, YC, BULB.z], 0.075, 0.08, 14, 5, [0.16, 0.14, 0.12, 0]);
  m.addCyl([BULB.x, BULB.y + 0.11, BULB.z], [BULB.x, YC - 0.02, BULB.z], 0.011, 0.011, 8, 5, [0.12, 0.10, 0.09, 0]);
  m.addCyl([BULB.x, BULB.y + 0.04, BULB.z], [BULB.x, BULB.y + 0.12, BULB.z], 0.028, 0.032, 12, 5, [0.76, 0.58, 0.28, 0]);

  _cp8Mark("end");
  const out = m.toFloat32();
  const ranges = [];
  for (let i = 0; i < _cp8Marks.length; i++) {
    const start = _cp8Marks[i].at;
    const end = i + 1 < _cp8Marks.length ? _cp8Marks[i + 1].at : out.length / 13;
    if (end > start) ranges.push({ name: _cp8Marks[i].name, start, count: end - start });
  }
  for (let i = 0; i < ranges.length; i++) {
    if (ranges[i].name === "calendarAlbum" || ranges[i].name === "windowFrameB" || ranges[i].name === "stool" || ranges[i].name === "canopy") ensureOutwardCCW(out, ranges[i].start, ranges[i].count);
  }
  out.ranges = ranges;
  return out;
}

// v131cp11: Enforce outward-CCW triangle winding against each triangle's explicit outward vertex normals
function ensureOutwardCCW(arr, startVert, vertCount) {
  const s = startVert || 0;
  const n = vertCount != null ? vertCount : (arr.length / 13);
  for (let i = s; i < s + n; i += 3) {
    const i0 = i * 13, i1 = (i + 1) * 13, i2 = (i + 2) * 13;
    const ex1 = arr[i1] - arr[i0], ey1 = arr[i1 + 1] - arr[i0 + 1], ez1 = arr[i1 + 2] - arr[i0 + 2];
    const ex2 = arr[i2] - arr[i0], ey2 = arr[i2 + 1] - arr[i0 + 1], ez2 = arr[i2 + 2] - arr[i0 + 2];
    const cx = ey1 * ez2 - ez1 * ey2;
    const cy = ez1 * ex2 - ex1 * ez2;
    const cz = ex1 * ey2 - ey1 * ex2;
    const nx = arr[i0 + 3] + arr[i1 + 3] + arr[i2 + 3];
    const ny = arr[i0 + 4] + arr[i1 + 4] + arr[i2 + 4];
    const nz = arr[i0 + 5] + arr[i1 + 5] + arr[i2 + 5];
    if (cx * nx + cy * ny + cz * nz > 0) {
      for (let k = 0; k < 13; k++) {
        const tmp = arr[i1 + k];
        arr[i1 + k] = arr[i2 + k];
        arr[i2 + k] = tmp;
      }
    }
  }
  return arr;
}



// =========================================================================
// Pass 10: Dedicated high-resolution procedural front door texture (1024x2048)
//   R,G,B = albedo, A = height (for shader-derived crisp normal map)
//   Door slab local: x 0..1.10, y 0..2.20  ->  u = x/1.10, v = 1 - y/2.20
// =========================================================================
  Object.assign(S, {
    buildStaticScene, ensureOutwardCCW,
    getPcPluggedIn: () => pcPluggedIn,
    setPcPluggedIn: (v) => { pcPluggedIn = !!v; window.pcPluggedIn = pcPluggedIn; return pcPluggedIn; },
  });
  Object.defineProperty(window, "pcPluggedIn", {
    configurable: true,
    enumerable: true,
    get: () => pcPluggedIn,
    set: (v) => { pcPluggedIn = !!v; },
  });
})();
