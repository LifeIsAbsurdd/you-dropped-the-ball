// Apartment Exit & Loop Hallways (Stage A: 1.6m entry corridor + 1.8m loop around 10x10m central block)
(function () {
  "use strict";
  const S = (window._YDTB_SCENE = window._YDTB_SCENE || {});
  const { ZB, MeshBuilder } = S;

  // Dimensions (meters), continuous with apartment back wall at z = ZB (5.45)
  const HY = 2.75;          // hallway ceiling height
  const ENTRY_HW = 0.80;    // 1.60m wide entry corridor (clears outward-swinging 1.10m apartment door)
  const ENTRY_Z0 = ZB + 0.06; // 5.51 (clears apartment back wall z=5.45 & jamb reveal, zero z-fighting)
  const ENTRY_Z1 = ZB + 3.00; // 8.45 (3.00m entry corridor)
  const LOOP_W = 1.80;      // 1.80m wide loop hallways
  const BLOCK_HW = 5.00;    // 10.00m wide central room block (x: -5..+5)
  const BLOCK_D = 10.00;    // 10.00m deep central room block (z: 10.25..20.25)

  const Z_S0 = ENTRY_Z1;              // 8.45 (south outer wall)
  const Z_S1 = Z_S0 + LOOP_W;         // 10.25 (central block south face)
  const Z_N0 = Z_S1 + BLOCK_D;        // 20.25 (central block north face)
  const Z_N1 = Z_N0 + LOOP_W;         // 22.05 (north outer wall)
  const X_W1 = -BLOCK_HW;             // -5.00 (central block west face)
  const X_W0 = X_W1 - LOOP_W;         // -6.80 (west outer wall)
  const X_E0 = BLOCK_HW;              // +5.00 (central block east face)
  const X_E1 = X_E0 + LOOP_W;         // +6.80 (east outer wall)

  const CX_W = (X_W0 + X_W1) * 0.5;   // -5.90
  const CX_E = (X_E0 + X_E1) * 0.5;   // +5.90
  const CZ_S = (Z_S0 + Z_S1) * 0.5;   // 9.35
  const CZ_N = (Z_N0 + Z_N1) * 0.5;   // 21.15
  const CZ_M = (Z_S1 + Z_N0) * 0.5;   // 15.25

  const HALL_SPEC = {
    HY, ENTRY_HW, ENTRY_Z0, ENTRY_Z1, LOOP_W, BLOCK_HW, BLOCK_D,
    Z_S0, Z_S1, Z_N0, Z_N1, X_W0, X_W1, X_E0, X_E1,
    CX_W, CX_E, CZ_S, CZ_N, CZ_M,
  };

  // Walkable floor stain/dirt spots around entry corridor & full loop (y = 1.48 eye height)
  const HALL_SPOTS = [
    { id: "entry",     section: "hall_entry", x: 0.00, y: 1.48, z: 7.10,  yaw: 0,              pitch: -0.04, neighbors: ["south_mid"] },
    { id: "south_mid", section: "hall_south", x: 0.00, y: 1.48, z: CZ_S,  yaw: 0,              pitch: -0.04, neighbors: ["entry", "south_w", "south_e"] },
    { id: "south_w",   section: "hall_south", x: -3.20, y: 1.48, z: CZ_S, yaw: -Math.PI * 0.5, pitch: -0.04, neighbors: ["south_mid", "corner_sw"] },
    { id: "corner_sw", section: "hall_south", x: CX_W,  y: 1.48, z: CZ_S, yaw: 0,              pitch: -0.04, neighbors: ["south_w", "west_mid"] },
    { id: "west_mid",  section: "hall_west",  x: CX_W,  y: 1.48, z: CZ_M, yaw: -Math.PI * 0.5, pitch: -0.04, neighbors: ["corner_sw", "corner_nw"] },
    { id: "corner_nw", section: "hall_north", x: CX_W,  y: 1.48, z: CZ_N, yaw: Math.PI * 0.5,  pitch: -0.04, neighbors: ["west_mid", "north_w"] },
    { id: "north_w",   section: "hall_north", x: -3.20, y: 1.48, z: CZ_N, yaw: Math.PI * 0.5,  pitch: -0.04, neighbors: ["corner_nw", "north_mid"] },
    { id: "north_mid", section: "hall_north", x: 0.00,  y: 1.48, z: CZ_N, yaw: 0,              pitch: -0.04, neighbors: ["north_w", "north_e"] },
    { id: "north_e",   section: "hall_north", x: 3.20,  y: 1.48, z: CZ_N, yaw: Math.PI * 0.5,  pitch: -0.04, neighbors: ["north_mid", "corner_ne"] },
    { id: "corner_ne", section: "hall_north", x: CX_E,  y: 1.48, z: CZ_N, yaw: Math.PI,        pitch: -0.04, neighbors: ["north_e", "east_mid"] },
    { id: "east_mid",  section: "hall_east",  x: CX_E,  y: 1.48, z: CZ_M, yaw: Math.PI * 0.5,  pitch: -0.04, neighbors: ["corner_ne", "corner_se"] },
    { id: "corner_se", section: "hall_south", x: CX_E,  y: 1.48, z: CZ_S, yaw: -Math.PI * 0.5, pitch: -0.04, neighbors: ["east_mid", "south_e"] },
    { id: "south_e",   section: "hall_south", x: 3.20,  y: 1.48, z: CZ_S, yaw: -Math.PI * 0.5, pitch: -0.04, neighbors: ["corner_se", "south_mid"] },
  ];

  // Hallway doors (all closed; Stage B adds locked rattle/sound & DTB plaque/launch)
  const HALL_DOORS = [
    { id: "apt_home",      section: "hall_entry", kind: "home",   x: 0.00, z: ENTRY_Z0, face: [0, 0, 1],  w: 1.10, h: 2.20, locked: false, knobPos: [-0.35, 1.023, ENTRY_Z0 + 0.04] },
    { id: "door_center_s", section: "hall_south", kind: "locked", x: 0.00, z: Z_S1,     face: [0, 0, -1], w: 0.96, h: 2.16, locked: true,  knobPos: [-0.35, 1.023, Z_S1 - 0.04] },
    { id: "door_dtb",      section: "hall_west",  kind: "dtb",    x: X_W0, z: CZ_M,     face: [1, 0, 0],  w: 0.96, h: 2.16, locked: false, knobPos: [X_W0 + 0.04, 1.023, CZ_M - 0.35] },
    { id: "door_north_mid",section: "hall_north", kind: "locked", x: 0.00, z: Z_N1,     face: [0, 0, -1], w: 0.96, h: 2.16, locked: true,  knobPos: [-0.35, 1.023, Z_N1 - 0.04] },
    { id: "door_ne_corner",section: "hall_north", kind: "locked", x: CX_E, z: Z_N1,     face: [0, 0, -1], w: 0.96, h: 2.16, locked: true,  knobPos: [CX_E - 0.35, 1.023, Z_N1 - 0.04] },
    { id: "door_east_mid", section: "hall_east",  kind: "locked", x: X_E1, z: CZ_M,     face: [-1, 0, 0], w: 0.96, h: 2.16, locked: true,  knobPos: [X_E1 - 0.04, 1.023, CZ_M + 0.35] },
  ];

  // 4 small high windows (recessed metal frames, clear glass placeholder in Stage A)
  const HALL_WINDOWS = [
    { id: "win_sw", section: "hall_south", x: X_W0, z0: 8.80,  z1: 9.90,  y0: 2.02, y1: 2.54, face: [1, 0, 0],  eastFacing: false },
    { id: "win_se", section: "hall_south", x: X_E1, z0: 8.80,  z1: 9.90,  y0: 2.02, y1: 2.54, face: [-1, 0, 0], eastFacing: true },
    { id: "win_nw", section: "hall_north", x: X_W0, z0: 20.60, z1: 21.70, y0: 2.02, y1: 2.54, face: [1, 0, 0],  eastFacing: false },
    { id: "win_ne", section: "hall_north", x: X_E1, z0: 20.60, z1: 21.70, y0: 2.02, y1: 2.54, face: [-1, 0, 0], eastFacing: true },
  ];

  // Dim warm always-on ceiling light fixture positions (shared with shader)
  const HALL_LIGHTS = [
    [0.00,  2.71, 6.95],  // entry corridor
    [CX_W,  2.71, CZ_S],  // SW corner
    [0.00,  2.71, CZ_S],  // south mid
    [CX_E,  2.71, CZ_S],  // SE corner
    [CX_W,  2.71, CZ_M],  // west mid
    [CX_E,  2.71, CZ_M],  // east mid
    [CX_W,  2.71, CZ_N],  // NW corner
    [0.00,  2.71, CZ_N],  // north mid
    [CX_E,  2.71, CZ_N],  // NE corner
  ];

  // Deterministic solid-block occlusion visibility set (PVS) — enforces standing rule:
  // sections hidden behind the 10x10 central block or closed door are never submitted.
  function getVisibleHallSections(camX, camZ, inHallway, doorProg) {
    if (inHallway && camX < X_W0 - 0.02 && Math.abs(camZ - CZ_M) < 1.85) return ["hall_west"];
    if (!inHallway) {
      if (!(doorProg > 0.001)) return [];
      return ["hall_entry", "hall_south"];
    }
    if (camZ < Z_S0) {
      return ["hall_entry", "hall_south"];
    }
    if (camZ < Z_S1) {
      if (camX < X_W1) return ["hall_south", "hall_west", "hall_north", "hall_entry"];
      if (camX > X_E0) return ["hall_south", "hall_east", "hall_north", "hall_entry"];
      return ["hall_south", "hall_entry", "hall_west", "hall_east"];
    }
    if (camZ > Z_N0) {
      if (camX < X_W1) return ["hall_north", "hall_west", "hall_south"];
      if (camX > X_E0) return ["hall_north", "hall_east", "hall_south"];
      return ["hall_north", "hall_west", "hall_east"];
    }
    if (camX < X_W1) return ["hall_west", "hall_south", "hall_north"];
    if (camX > X_E0) return ["hall_east", "hall_south", "hall_north"];
    return ["hall_south", "hall_entry"];
  }

  // Build static hallway geometry partitioned into 5 independent cullable sections.
  function buildHallwayScene() {
    const m = new MeshBuilder();
    const sections = [];
    let curSec = null;

    const beginSection = (name) => {
      curSec = { name, start: m.v.length / 13 };
    };
    const endSection = () => {
      if (!curSec) return;
      const end = m.v.length / 13;
      const count = end - curSec.start;
      let x0 = Infinity, y0 = Infinity, z0 = Infinity;
      let x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
      for (let i = curSec.start; i < end; i++) {
        const b = i * 13;
        const x = m.v[b], y = m.v[b + 1], z = m.v[b + 2];
        if (x < x0) x0 = x; if (x > x1) x1 = x;
        if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (z < z0) z0 = z; if (z > z1) z1 = z;
      }
      sections.push({
        name: curSec.name,
        start: curSec.start,
        count,
        aabb: [x0 - 0.05, y0 - 0.05, z0 - 0.05, x1 + 0.05, y1 + 0.05, z1 + 0.05],
      });
      curSec = null;
    };

    // Palette: gritty stained beige-green plaster, dark wood baseboards, worn linoleum, brass/metal
    const C_WALL  = [0.54, 0.56, 0.45, 0]; // stained beige-green plaster
    const C_CEIL  = [0.43, 0.44, 0.37, 1]; // water-stained ceiling plaster
    const C_FLOOR = [0.40, 0.37, 0.31, 0]; // worn mottled linoleum
    const C_BASE  = [0.16, 0.11, 0.075, 0]; // dark wood baseboard
    const C_TRIM  = [0.22, 0.15, 0.095, 0]; // dark wood door casing
    const C_DOOR  = [0.28, 0.19, 0.12, 1];  // weathered hallway wood door leaf
    const C_PANEL = [0.21, 0.14, 0.088, 1]; // recessed door panel
    const C_BRASS = [0.68, 0.54, 0.25, 0];  // aged brass knob / plate
    const C_METAL = [0.36, 0.38, 0.40, 1];  // brushed gray metal window frame
    const C_FIXM  = [0.20, 0.19, 0.17, 1];  // fixture housing
    const C_GLOW  = [1.00, 0.86, 0.62, 0];  // warm dim ceiling diffuser
    const C_GLASS = [0.48, 0.56, 0.66, 0];  // Stage A high window placeholder pane

    const BB_H = 0.125, BB_T = 0.026;

    // Helpers
    const addFloor = (x0, x1, z0, z1) => {
      m.addQuad([x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1],
        [x0, z0], [x1, z0], [x1, z1], [x0, z1], 1, C_FLOOR, [0, 1, 0]);
    };
    const addCeil = (x0, x1, z0, z1) => {
      m.addQuad([x0, HY, z1], [x1, HY, z1], [x1, HY, z0], [x0, HY, z0],
        [x0, z1], [x1, z1], [x1, z0], [x0, z0], 0, C_CEIL, [0, -1, 0]);
    };
    const addWallZ = (x0, x1, y0, y1, z, nz) => {
      if (x1 <= x0 + 1e-4 || y1 <= y0 + 1e-4) return;
      if (nz > 0) {
        m.addQuad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z],
          [x0, y0], [x1, y0], [x1, y1], [x0, y1], 0, C_WALL, [0, 0, 1]);
      } else {
        m.addQuad([x1, y0, z], [x0, y0, z], [x0, y1, z], [x1, y1, z],
          [x1, y0], [x0, y0], [x0, y1], [x1, y1], 0, C_WALL, [0, 0, -1]);
      }
    };
    const addWallX = (z0, z1, y0, y1, x, nx) => {
      if (z1 <= z0 + 1e-4 || y1 <= y0 + 1e-4) return;
      if (nx > 0) {
        m.addQuad([x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1],
          [z1, y0], [z0, y0], [z0, y1], [z1, y1], 0, C_WALL, [1, 0, 0]);
      } else {
        m.addQuad([x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0],
          [z0, y0], [z1, y0], [z1, y1], [z0, y1], 0, C_WALL, [-1, 0, 0]);
      }
    };

    const addBaseboardZ = (x0, x1, z, nz) => {
      if (x1 <= x0 + 1e-4) return;
      const za = nz > 0 ? z : z - BB_T;
      const zb = nz > 0 ? z + BB_T : z;
      m.addBox(x0, 0, za, x1, BB_H, zb, 2, C_BASE);
    };
    const addBaseboardX = (z0, z1, x, nx) => {
      if (z1 <= z0 + 1e-4) return;
      const xa = nx > 0 ? x : x - BB_T;
      const xb = nx > 0 ? x + BB_T : x;
      m.addBox(xa, 0, z0, xb, BB_H, z1, 2, C_BASE);
    };

    // Industrial flush-mount dim warm ceiling light fixture
    const addFixture = (fx, fz) => {
      m.addBox(fx - 0.16, HY - 0.035, fz - 0.16, fx + 0.16, HY, fz + 0.16, 3, C_FIXM);
      m.addBox(fx - 0.115, HY - 0.085, fz - 0.115, fx + 0.115, HY - 0.032, fz + 0.115, 4, C_GLOW);
      // Thin metal cross guard bars
      m.addBox(fx - 0.125, HY - 0.092, fz - 0.008, fx + 0.125, HY - 0.080, fz + 0.008, 3, C_FIXM);
      m.addBox(fx - 0.008, HY - 0.092, fz - 0.125, fx + 0.008, HY - 0.080, fz + 0.125, 3, C_FIXM);
    };

    // Walkable floor dirt / stain mark (organic layered irregular scuff/stain decals)
    const addFloorStain = (sx, sz, seed) => {
      let s = (seed * 9301 + 49297) % 233280;
      const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
      const addBlob = (cx, cz, rx, rz, y, col, sides) => {
        for (let i = 1; i < sides - 1; i++) {
          const a0 = 0;
          const a1 = (i / sides) * Math.PI * 2;
          const a2 = ((i + 1) / sides) * Math.PI * 2;
          const j = (a) => 0.78 + 0.34 * Math.sin(a * 3 + seed * 1.7) * Math.cos(a * 2 - seed);
          const p0 = [cx + Math.cos(a0) * rx * j(a0), y, cz + Math.sin(a0) * rz * j(a0)];
          const p1 = [cx + Math.cos(a1) * rx * j(a1), y, cz + Math.sin(a1) * rz * j(a1)];
          const p2 = [cx + Math.cos(a2) * rx * j(a2), y, cz + Math.sin(a2) * rz * j(a2)];
          m.pushVert(p0, [0, 1, 0], [p0[0], p0[2]], 1, col);
          m.pushVert(p1, [0, 1, 0], [p1[0], p1[2]], 1, col);
          m.pushVert(p2, [0, 1, 0], [p2[0], p2[2]], 1, col);
        }
      };
      // Outer faded grime halo + darker organic central dirt stain + 2 satellite scuffs (readable walkable marks)
      addBlob(sx, sz, 0.42 + rnd() * 0.06, 0.35 + rnd() * 0.06, 0.0025, [0.20, 0.17, 0.125, 1], 11);
      addBlob(sx + (rnd() - 0.5) * 0.06, sz + (rnd() - 0.5) * 0.06, 0.25, 0.20, 0.0042, [0.105, 0.088, 0.065, 1], 10);
      addBlob(sx + 0.20 * (rnd() > 0.5 ? 1 : -1), sz + 0.14 * (rnd() > 0.5 ? 1 : -1), 0.10, 0.08, 0.0032, [0.19, 0.16, 0.12, 1], 7);
      addBlob(sx - 0.16 * (rnd() > 0.5 ? 1 : -1), sz + 0.18 * (rnd() > 0.5 ? 1 : -1), 0.08, 0.07, 0.0032, [0.17, 0.14, 0.10, 1], 7);
    };

    // Closed recessed-panel hallway door on a Z-facing wall (nz = +1 or -1)
    const addClosedDoorZ = (cx, z, nz, w, h) => {
      const hw = w * 0.5, cs = 0.095, csD = 0.045;
      const s = nz; // +1 faces +Z, -1 faces -Z
      const zFace = z + s * 0.015;
      // Outer wooden casing (left, right, header)
      const zC0 = Math.min(z, z + s * csD), zC1 = Math.max(z, z + s * csD);
      m.addBox(cx - hw - cs, 0, zC0, cx - hw, h + cs, zC1, 2, C_TRIM);
      m.addBox(cx + hw, 0, zC0, cx + hw + cs, h + cs, zC1, 2, C_TRIM);
      m.addBox(cx - hw - cs, h, zC0, cx + hw + cs, h + cs, zC1, 2, C_TRIM);
      // Door slab
      const zD0 = Math.min(z, zFace), zD1 = Math.max(z, zFace);
      m.addBox(cx - hw + 0.01, 0.01, zD0, cx + hw - 0.01, h - 0.01, zD1, 2, C_DOOR);
      // Two recessed decorative panels (upper & lower)
      const zP0 = Math.min(zFace, zFace + s * 0.012), zP1 = Math.max(zFace, zFace + s * 0.012);
      m.addBox(cx - hw + 0.14, 1.18, zP0, cx + hw - 0.14, h - 0.18, zP1, 2, C_PANEL);
      m.addBox(cx - hw + 0.14, 0.22, zP0, cx + hw - 0.14, 1.02, zP1, 2, C_PANEL);
      // Brass doorknob + escutcheon plate on right side (facing the door)
      const kx = cx + s * (hw - 0.13);
      const zK0 = Math.min(zFace, zFace + s * 0.065), zK1 = Math.max(zFace, zFace + s * 0.065);
      if (!window.YDTB_HALL_ROUND_HARDWARE) {
      m.addBox(kx - 0.025, 0.96, zFace, kx + 0.025, 1.09, zFace + s * 0.010, 3, C_BRASS);
      m.addBox(kx - 0.028, 0.995, zK0, kx + 0.028, 1.051, zK1, 3, C_BRASS);
      m.addBox(cx - 0.014, 1.54, zFace, cx + 0.014, 1.568, zFace + s * 0.016, 3, C_BRASS);
      }
    };

    // Closed recessed-panel hallway door on an X-facing wall (nx = +1 or -1)
    const addClosedDoorX = (x, cz, nx, w, h, skipLeaf) => {
      const hw = w * 0.5, cs = 0.095, csD = 0.045;
      const s = nx;
      const xFace = x + s * 0.015;
      const xC0 = Math.min(x, x + s * csD), xC1 = Math.max(x, x + s * csD);
      m.addBox(xC0, 0, cz - hw - cs, xC1, h + cs, cz - hw, 2, C_TRIM);
      m.addBox(xC0, 0, cz + hw, xC1, h + cs, cz + hw + cs, 2, C_TRIM);
      m.addBox(xC0, h, cz - hw - cs, xC1, h + cs, cz + hw + cs, 2, C_TRIM);
      const xD0 = Math.min(x, xFace), xD1 = Math.max(x, xFace);
      if (!skipLeaf) m.addBox(xD0, 0.01, cz - hw + 0.01, xD1, h - 0.01, cz + hw - 0.01, 2, C_DOOR);
      const xP0 = Math.min(xFace, xFace + s * 0.012), xP1 = Math.max(xFace, xFace + s * 0.012);
      if (!skipLeaf) m.addBox(xP0, 1.18, cz - hw + 0.14, xP1, h - 0.18, cz + hw - 0.14, 2, C_PANEL);
      if (!skipLeaf) m.addBox(xP0, 0.22, cz - hw + 0.14, xP1, 1.02, cz + hw - 0.14, 2, C_PANEL);
      const kz = cz - s * (hw - 0.13);
      const xK0 = Math.min(xFace, xFace + s * 0.065), xK1 = Math.max(xFace, xFace + s * 0.065);
      if (!skipLeaf && !window.YDTB_HALL_ROUND_HARDWARE) m.addBox(xFace, 0.96, kz - 0.025, xFace + s * 0.010, 1.09, kz + 0.025, 3, C_BRASS);
      if (!skipLeaf && !window.YDTB_HALL_ROUND_HARDWARE) m.addBox(xK0, 0.995, kz - 0.028, xK1, 1.051, kz + 0.028, 3, C_BRASS);
      if (!skipLeaf && !window.YDTB_HALL_ROUND_HARDWARE) m.addBox(xFace, 1.54, cz - 0.014, xFace + s * 0.016, 1.568, cz + 0.014, 3, C_BRASS);
    };

    // High small window on an X-facing outer wall (cuts wall around opening + recessed metal frame + placeholder pane)
    const addOuterWallXWithHighWindow = (zWall0, zWall1, xWall, nx, win) => {
      // Wall around the window opening: below sill, above header, left, right
      addWallX(zWall0, zWall1, 0, win.y0, xWall, nx);
      addWallX(zWall0, zWall1, win.y1, HY, xWall, nx);
      addWallX(zWall0, win.z0, win.y0, win.y1, xWall, nx);
      addWallX(win.z1, zWall1, win.y0, win.y1, xWall, nx);
      addBaseboardX(zWall0, zWall1, xWall, nx);

      // Recessed gray metal frame (matches ref_high_window.png: clean horizontal hopper/awning frame)
      const depth = 0.16;
      const xOut = xWall - nx * depth; // recess goes outward away from hallway
      const xMin = Math.min(xWall, xOut), xMax = Math.max(xWall, xOut);
      const ft = 0.042; // outer frame thickness
      // Jambs, sill, header
      m.addBox(xMin, win.y0, win.z0, xMax, win.y0 + ft, win.z1, 3, C_METAL);
      m.addBox(xMin, win.y1 - ft, win.z0, xMax, win.y1, win.z1, 3, C_METAL);
      m.addBox(xMin, win.y0, win.z0, xMax, win.y1, win.z0 + ft, 3, C_METAL);
      m.addBox(xMin, win.y0, win.z1 - ft, xMax, win.y1, win.z1, 3, C_METAL);
      // Inner sash frame lip
      const xSash = xWall - nx * (depth * 0.65);
      const sMin = Math.min(xSash - 0.015, xSash + 0.015), sMax = Math.max(xSash - 0.015, xSash + 0.015);
      const st = 0.028;
      m.addBox(sMin, win.y0 + ft, win.z0 + ft, sMax, win.y0 + ft + st, win.z1 - ft, 3, C_METAL);
      m.addBox(sMin, win.y1 - ft - st, win.z0 + ft, sMax, win.y1 - ft, win.z1 - ft, 3, C_METAL);
      m.addBox(sMin, win.y0 + ft, win.z0 + ft, sMax, win.y1 - ft, win.z0 + ft + st, 3, C_METAL);
      m.addBox(sMin, win.y0 + ft, win.z1 - ft - st, sMax, win.y1 - ft, win.z1 - ft, 3, C_METAL);
      // Stage B clear glass pane showing live sky, clouds, weather & raindrops (eastFacing in vExtra.x)
      const xPane = xOut + nx * 0.01;
      const winEx = [win.eastFacing ? 1.0 : 0.0, 0, 0, 0];
      if (nx > 0) {
        m.addQuad([xPane, win.y0 + ft, win.z1 - ft], [xPane, win.y0 + ft, win.z0 + ft],
          [xPane, win.y1 - ft, win.z0 + ft], [xPane, win.y1 - ft, win.z1 - ft],
          [0, 0], [1, 0], [1, 1], [0, 1], 5, winEx, [1, 0, 0]);
      } else {
        m.addQuad([xPane, win.y0 + ft, win.z0 + ft], [xPane, win.y0 + ft, win.z1 - ft],
          [xPane, win.y1 - ft, win.z1 - ft], [xPane, win.y1 - ft, win.z0 + ft],
          [0, 0], [1, 0], [1, 1], [0, 1], 5, winEx, [-1, 0, 0]);
      }
    };

    // =========================================================================
    // SECTION 1: hall_entry (x: -0.80..+0.80, z: 5.45..8.45)
    // =========================================================================
    beginSection("hall_entry");
    addFloor(-ENTRY_HW, ENTRY_HW, ENTRY_Z0, ENTRY_Z1);
    addCeil(-ENTRY_HW, ENTRY_HW, ENTRY_Z0, ENTRY_Z1);
    // South wall around apartment doorway opening (x: -0.55..+0.55, y: 0..2.20)
    addWallZ(-ENTRY_HW, -0.55, 0, HY, ENTRY_Z0, 1);
    addWallZ(0.55, ENTRY_HW, 0, HY, ENTRY_Z0, 1);
    addWallZ(-0.55, 0.55, 2.20, HY, ENTRY_Z0, 1);
    addBaseboardZ(-ENTRY_HW, -0.64, ENTRY_Z0, 1);
    addBaseboardZ(0.64, ENTRY_HW, ENTRY_Z0, 1);
    // Hallway-side wooden casing around apartment doorway
    m.addBox(-0.645, 0, ENTRY_Z0, -0.55, 2.295, ENTRY_Z0 + 0.045, 2, C_TRIM);
    m.addBox(0.55, 0, ENTRY_Z0, 0.645, 2.295, ENTRY_Z0 + 0.045, 2, C_TRIM);
    m.addBox(-0.645, 2.20, ENTRY_Z0, 0.645, 2.295, ENTRY_Z0 + 0.045, 2, C_TRIM);
    // Side walls of entry corridor
    addWallX(ENTRY_Z0, ENTRY_Z1, 0, HY, -ENTRY_HW, 1);
    addWallX(ENTRY_Z0, ENTRY_Z1, 0, HY, ENTRY_HW, -1);
    addBaseboardX(ENTRY_Z0, ENTRY_Z1, -ENTRY_HW, 1);
    addBaseboardX(ENTRY_Z0, ENTRY_Z1, ENTRY_HW, -1);
    addFixture(0.00, 6.95);
    addFloorStain(0.00, 7.10, 11);
    endSection();

    // =========================================================================
    // SECTION 2: hall_south (x: -6.80..+6.80, z: 8.45..10.25)
    // =========================================================================
    beginSection("hall_south");
    addFloor(X_W0, X_E1, Z_S0, Z_S1);
    addCeil(X_W0, X_E1, Z_S0, Z_S1);
    // South outer wall (split around entry corridor opening -0.80..+0.80)
    addWallZ(X_W0, -ENTRY_HW, 0, HY, Z_S0, 1);
    addWallZ(ENTRY_HW, X_E1, 0, HY, Z_S0, 1);
    addBaseboardZ(X_W0, -ENTRY_HW, Z_S0, 1);
    addBaseboardZ(ENTRY_HW, X_E1, Z_S0, 1);
    // Central block south face (z = Z_S1 = 10.25, x: -5..+5) + bottom-center locked door
    addWallZ(X_W1, X_E0, 0, HY, Z_S1, -1);
    addBaseboardZ(X_W1, -0.58, Z_S1, -1);
    addBaseboardZ(0.58, X_E0, Z_S1, -1);
    addClosedDoorZ(0.00, Z_S1, -1, 0.96, 2.16);
    // West & East end walls with high windows (SW & SE)
    addOuterWallXWithHighWindow(Z_S0, Z_S1, X_W0, 1, HALL_WINDOWS[0]);
    addOuterWallXWithHighWindow(Z_S0, Z_S1, X_E1, -1, HALL_WINDOWS[1]);
    // Fixtures & floor dirt stains
    addFixture(CX_W, CZ_S);
    addFixture(0.00, CZ_S);
    addFixture(CX_E, CZ_S);
    addFloorStain(CX_W, CZ_S, 21);
    addFloorStain(-3.20, CZ_S, 22);
    addFloorStain(0.00, CZ_S, 23);
    addFloorStain(3.20, CZ_S, 24);
    addFloorStain(CX_E, CZ_S, 25);
    endSection();

    // =========================================================================
    // SECTION 3: hall_west (x: -6.80..-5.00, z: 10.25..20.25)
    // =========================================================================
    beginSection("hall_west");
    addFloor(X_W0, X_W1, Z_S1, Z_N0);
    addCeil(X_W0, X_W1, Z_S1, Z_N0);
    // Outer west wall + DTB door at z = 15.25
    // cp54: doorway opening for door_dtb so the dark room behind it is visible when the leaf opens
    addWallX(Z_S1, CZ_M - 0.48, 0, HY, X_W0, 1);
    addWallX(CZ_M + 0.48, Z_N0, 0, HY, X_W0, 1);
    addWallX(CZ_M - 0.48, CZ_M + 0.48, 2.16, HY, X_W0, 1);
    addBaseboardX(Z_S1, CZ_M - 0.58, X_W0, 1);
    addBaseboardX(CZ_M + 0.58, Z_N0, X_W0, 1);
    // cp51: door_dtb leaf (slab, panels, knob, plaque) is its own mesh so it can swing open (buildDtbDoorLeafMesh)
    addClosedDoorX(X_W0, CZ_M, 1, 0.96, 2.16, true);
    // cp54: shallow dark box removed; the dark room is js/scene/hallway-dtb-room.js
    // Central block west face
    addWallX(Z_S1, Z_N0, 0, HY, X_W1, -1);
    addBaseboardX(Z_S1, Z_N0, X_W1, -1);
    // Fixtures & floor dirt stain
    addFixture(CX_W, CZ_M);
    addFloorStain(CX_W, CZ_M, 31);
    endSection();

    // =========================================================================
    // SECTION 4: hall_east (x: +5.00..+6.80, z: 10.25..20.25)
    // =========================================================================
    beginSection("hall_east");
    addFloor(X_E0, X_E1, Z_S1, Z_N0);
    addCeil(X_E0, X_E1, Z_S1, Z_N0);
    // Outer east wall + right-wall locked door at z = 15.25
    addWallX(Z_S1, Z_N0, 0, HY, X_E1, -1);
    addBaseboardX(Z_S1, CZ_M - 0.58, X_E1, -1);
    addBaseboardX(CZ_M + 0.58, Z_N0, X_E1, -1);
    addClosedDoorX(X_E1, CZ_M, -1, 0.96, 2.16);
    // Central block east face
    addWallX(Z_S1, Z_N0, 0, HY, X_E0, 1);
    addBaseboardX(Z_S1, Z_N0, X_E0, 1);
    // Fixtures & floor dirt stain
    addFixture(CX_E, CZ_M);
    addFloorStain(CX_E, CZ_M, 41);
    endSection();

    // =========================================================================
    // SECTION 5: hall_north (x: -6.80..+6.80, z: 20.25..22.05)
    // =========================================================================
    beginSection("hall_north");
    addFloor(X_W0, X_E1, Z_N0, Z_N1);
    addCeil(X_W0, X_E1, Z_N0, Z_N1);
    // Outer north wall + top-center locked door (x = 0) + top-right corner locked door (x = +5.90)
    addWallZ(X_W0, X_E1, 0, HY, Z_N1, -1);
    addBaseboardZ(X_W0, -0.58, Z_N1, -1);
    addBaseboardZ(0.58, CX_E - 0.58, Z_N1, -1);
    addBaseboardZ(CX_E + 0.58, X_E1, Z_N1, -1);
    addClosedDoorZ(0.00, Z_N1, -1, 0.96, 2.16);
    addClosedDoorZ(CX_E, Z_N1, -1, 0.96, 2.16);
    // Central block north face
    addWallZ(X_W1, X_E0, 0, HY, Z_N0, 1);
    addBaseboardZ(X_W1, X_E0, Z_N0, 1);
    // West & East end walls with high windows (NW & NE)
    addOuterWallXWithHighWindow(Z_N0, Z_N1, X_W0, 1, HALL_WINDOWS[2]);
    addOuterWallXWithHighWindow(Z_N0, Z_N1, X_E1, -1, HALL_WINDOWS[3]);
    // Fixtures & floor dirt stains
    addFixture(CX_W, CZ_N);
    addFixture(0.00, CZ_N);
    addFixture(CX_E, CZ_N);
    addFloorStain(CX_W, CZ_N, 51);
    addFloorStain(-3.20, CZ_N, 52);
    addFloorStain(0.00, CZ_N, 53);
    addFloorStain(3.20, CZ_N, 54);
    addFloorStain(CX_E, CZ_N, 55);
    endSection();

    return { verts: new Float32Array(m.v), sections };
  }

  S.HALL_SPEC = HALL_SPEC;
  S.HALL_SPOTS = HALL_SPOTS;
  S.HALL_DOORS = HALL_DOORS;
  S.HALL_WINDOWS = HALL_WINDOWS;
  S.HALL_LIGHTS = HALL_LIGHTS;
  S.getVisibleHallSections = getVisibleHallSections;
  function buildHallKnobMesh() {
    const m = new MeshBuilder();
    const C_BRASS = [0.76, 0.60, 0.28, 0];
    const C_HI = [0.92, 0.78, 0.42, 0];
    m.addBox(-0.032, -0.032, -0.032, 0.032, 0.032, 0.032, 3, C_BRASS);
    m.addBox(-0.018, -0.018, -0.044, 0.018, 0.018, 0.044, 3, C_HI);
    return new Float32Array(m.v);
  }
  // cp51: door_dtb leaf in world space, closed pose (same shapes as addClosedDoorX + Stage B plaque).
  // Hinge on the +Z jamb edge; the renderer rotates it about that hinge.
  function buildDtbDoorLeafMesh() {
    const m = new MeshBuilder();
    const C_DOOR  = [0.28, 0.19, 0.12, 1];
    const C_PANEL = [0.21, 0.14, 0.088, 1];
    const C_BRASS = [0.68, 0.54, 0.25, 0];
    const x = X_W0, cz = CZ_M, s = 1, w = 0.96, h = 2.16, hw = w * 0.5;
    const xFace = x + s * 0.015;
    const xD0 = Math.min(x, xFace), xD1 = Math.max(x, xFace);
    m.addBox(xD0, 0.01, cz - hw + 0.01, xD1, h - 0.01, cz + hw - 0.01, 2, C_DOOR);
    const xP0 = Math.min(xFace, xFace + s * 0.012), xP1 = Math.max(xFace, xFace + s * 0.012);
    m.addBox(xP0, 1.18, cz - hw + 0.14, xP1, h - 0.18, cz + hw - 0.14, 2, C_PANEL);
    m.addBox(xP0, 0.22, cz - hw + 0.14, xP1, 1.02, cz + hw - 0.14, 2, C_PANEL);
    const kz = cz - s * (hw - 0.13);
    const xK0 = Math.min(xFace, xFace + s * 0.065), xK1 = Math.max(xFace, xFace + s * 0.065);
    m.addBox(xFace, 0.96, kz - 0.025, xFace + s * 0.010, 1.09, kz + 0.025, 3, C_BRASS);
    m.addBox(xK0, 0.995, kz - 0.028, xK1, 1.051, kz + 0.028, 3, C_BRASS);
    m.addBox(xFace, 1.54, cz - 0.014, xFace + s * 0.016, 1.568, cz + 0.014, 3, C_BRASS);
    const pz0 = cz - 0.30, pz1 = cz + 0.30, py0 = 1.56, py1 = 1.80;
    const pxBack = x + 0.025, pxFront = x + 0.038;
    m.addBox(pxBack, py0 - 0.008, pz0 - 0.008, pxFront - 0.005, py1 + 0.008, pz1 + 0.008, 2, [0.16, 0.10, 0.05, 0]);
    m.addBox(pxBack, py0, pz0, pxFront, py1, pz1, 3, C_BRASS);
    m.addQuad(
      [pxFront + 0.001, py0, pz0], [pxFront + 0.001, py0, pz1],
      [pxFront + 0.001, py1, pz1], [pxFront + 0.001, py1, pz0],
      [0, 1], [1, 1], [1, 0], [0, 0], 6, [1, 1, 1, 0], [1, 0, 0]
    );
    return { verts: new Float32Array(m.v), hinge: [x + 0.0075, 0, cz + hw - 0.01] };
  }
  S.buildDtbDoorLeafMesh = buildDtbDoorLeafMesh;
  S.buildHallKnobMesh = buildHallKnobMesh;
  S.buildHallwayScene = buildHallwayScene;
  if (window.REAL_APT_SCENE) {
    Object.assign(window.REAL_APT_SCENE, { HALL_SPEC, HALL_SPOTS, HALL_DOORS, HALL_WINDOWS, HALL_LIGHTS, getVisibleHallSections, buildHallwayScene, buildHallKnobMesh, buildDtbDoorLeafMesh, buildApartmentHallFaceMesh: window._YDTB_SCENE.buildApartmentHallFaceMesh, buildLockedDoorHardwareMesh: window._YDTB_SCENE.buildLockedDoorHardwareMesh });
  }
})();
