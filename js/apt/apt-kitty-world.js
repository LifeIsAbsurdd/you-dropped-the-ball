/* ==== apt-kitty-world.js — data-driven apartment room map & debug overlay for the floating kitten ====
 * Built fresh from /tmp/aptplan/kitten_world_inventory.md (visible geometry only; zero old-cat collider bugs).
 * Exposes window.APT_KITTY_WORLD: ROOM_POLY, WALLS, SOLIDS, SPOTS, WINDOW_PANES, KITTY_RADIUS,
 * inRoom, overlapsSolid2D, isFloorClear, isSegmentClear, nearestClearFloor, getSunnyFloorPatch,
 * setDebug, drawDebug.
 */
(function () {
  "use strict";

  const INV_SQRT2 = Math.SQRT1_2;
  const FLOOR_Y = 0;
  const CEIL_Y = 3.00;
  const BASEBOARD_T = 0.032;
  const KITTY_RADIUS = 0.22;

  // Room floor polygon (x, z) — js/scene/scene-common.js:7, js/scene/room.js:70-76
  const ROOM_POLY = [
    [-2.05, 0.00],
    [-2.05, 4.25],
    [-0.85, 5.45],
    [ 0.85, 5.45],
    [ 2.05, 4.25],
    [ 2.05, 0.00]
  ];

  // Room walls with inward unit normals (nx, nz)
  const WALLS = [
    { id: "wall_front",   ax: -2.05, az: 0.00, bx:  2.05, bz: 0.00, nx:  0,         nz:  1 },
    { id: "wall_left",    ax: -2.05, az: 0.00, bx: -2.05, bz: 4.25, nx:  1,         nz:  0 },
    { id: "wall_right",   ax:  2.05, az: 0.00, bx:  2.05, bz: 4.25, nx: -1,         nz:  0 },
    { id: "wall_back",    ax: -0.85, az: 5.45, bx:  0.85, bz: 5.45, nx:  0,         nz: -1 },
    { id: "wall_diag_bl", ax: -2.05, az: 4.25, bx: -0.85, bz: 5.45, nx:  INV_SQRT2, nz: -INV_SQRT2 },
    { id: "wall_diag_br", ax:  0.85, az: 5.45, bx:  2.05, bz: 4.25, nx: -INV_SQRT2, nz: -INV_SQRT2 }
  ];

  // Helper to build an oriented box (OBB) along the back-left diagonal wall
  // Point(u, off) = (-2.05 + 1.2*u + INV_SQRT2*off, y, 4.25 + 1.2*u - INV_SQRT2*off)
  const DIAG_BL_LEN = 1.2 * Math.SQRT2;
  function makeDiagBLBox(id, label, u0, u1, off0, off1, y0, y1, opts) {
    const uMid = (u0 + u1) * 0.5;
    const offMid = (off0 + off1) * 0.5;
    const cx = -2.05 + 1.2 * uMid + INV_SQRT2 * offMid;
    const cz =  4.25 + 1.2 * uMid - INV_SQRT2 * offMid;
    const hT = (u1 - u0) * 0.5 * DIAG_BL_LEN;
    const hN = (off1 - off0) * 0.5;
    return Object.assign({
      id, label, kind: "obb",
      cx, cz,
      tx: INV_SQRT2, tz: INV_SQRT2,   // wall tangent axis
      nx: INV_SQRT2, nz: -INV_SQRT2,  // inward normal axis
      hT, hN,
      yMin: y0, yMax: y1,
      blocksFloor: false,
      blocksAir: true,
      standableTop: null,
      tags: []
    }, opts);
  }

  // Exact window pane rects for paws-on-glass (js/scene/door.js:392-407)
  const WINDOW_PANES = [
    { id: "pane_upper_front", x: 2.225, zMin: 2.453, zMax: 3.223, yMin: 1.725, yMax: 2.327, nx: -1, nz: 0 },
    { id: "pane_upper_back",  x: 2.225, zMin: 3.257, zMax: 4.027, yMin: 1.725, yMax: 2.327, nx: -1, nz: 0 },
    { id: "pane_lower_front", x: 2.176, zMin: 2.453, zMax: 3.222, yMin: 1.083, yMax: 1.673, nx: -1, nz: 0 },
    { id: "pane_lower_back",  x: 2.176, zMin: 3.258, zMax: 4.027, yMin: 1.083, yMax: 1.673, nx: -1, nz: 0 }
  ];

  // Solid collision shapes matching VISIBLE geometry (no phantom crate, PC starts at x=-2.00 not -2.05)
  const SOLIDS = [
    {
      id: "desk", label: "Desk", kind: "aabb",
      xMin: -2.05, xMax: -1.37, yMin: 0.00, yMax: 0.78, zMin: 2.05, zMax: 3.55,
      blocksFloor: true, blocksAir: true, standableTop: 0.78, tags: ["furniture", "desk"]
    },
    {
      id: "pc_chassis", label: "Desktop PC chassis", kind: "aabb",
      xMin: -2.00, xMax: -1.516, yMin: 0.78, yMax: 0.898, zMin: 2.46, zMax: 3.10,
      blocksFloor: false, blocksAir: true, standableTop: 0.898, tags: ["furniture", "pc"]
    },
    {
      id: "crt_monitor", label: "CRT monitor", kind: "aabb",
      xMin: -1.99, xMax: -1.536, yMin: 0.898, yMax: 1.334, zMin: 2.53, zMax: 3.03,
      blocksFloor: false, blocksAir: true, standableTop: 1.332, tags: ["furniture", "pc", "crt"]
    },
    {
      id: "keyboard", label: "Keyboard", kind: "aabb",
      xMin: -1.54, xMax: -1.383, yMin: 0.78, yMax: 0.819, zMin: 2.52, zMax: 3.00,
      blocksFloor: false, blocksAir: true, standableTop: null, tags: ["prop", "pc"]
    },
    {
      id: "mousepad", label: "Mouse & mousepad", kind: "aabb",
      xMin: -1.54, xMax: -1.40, yMin: 0.78, yMax: 0.807, zMin: 3.06, zMax: 3.24,
      blocksFloor: false, blocksAir: true, standableTop: null, tags: ["prop", "pc"]
    },
    {
      id: "stool", label: "Stool", kind: "cyl",
      cx: 1.71, cz: 3.24, r: 0.21, yMin: 0.00, yMax: 0.81,
      blocksFloor: true, blocksAir: true, standableTop: 0.81, tags: ["furniture", "stool", "window"]
    },
    makeDiagBLBox("end_table", "End table", 0.07, 0.48, 0.00, 0.38, 0.00, 0.64, {
      blocksFloor: true, blocksAir: true, standableTop: 0.64, tags: ["furniture", "table"]
    }),
    makeDiagBLBox("wall_shelf", "Wall shelf", 0.05, 0.49, 0.00, 0.254, 1.18, 1.38, {
      blocksFloor: false, blocksAir: true, standableTop: 1.38, tags: ["furniture", "shelf"]
    }),
    {
      id: "window_sill", label: "Window sill", kind: "aabb",
      xMin: 1.966, xMax: 2.33, yMin: 0.976, yMax: 1.02, zMin: 2.302, zMax: 4.178,
      blocksFloor: false, blocksAir: true, standableTop: 1.02, tags: ["window", "sill"]
    },
    {
      id: "window_apron", label: "Under-sill apron", kind: "aabb",
      xMin: 1.998, xMax: 2.054, yMin: 0.896, yMax: 0.976, zMin: 2.318, zMax: 4.162,
      blocksFloor: false, blocksAir: true, standableTop: null, tags: ["window"]
    },
    {
      id: "window_glass", label: "Window glass", kind: "aabb",
      xMin: 2.176, xMax: 2.225, yMin: 1.083, yMax: 2.327, zMin: 2.453, zMax: 4.027,
      blocksFloor: false, blocksAir: true, standableTop: null, tags: ["window", "glass"],
      panes: WINDOW_PANES
    },
    {
      id: "door_closed", label: "Apartment door", kind: "aabb",
      xMin: -0.559, xMax: 0.55, yMin: 0.00, yMax: 2.20, zMin: 5.355, zMax: 5.585,
      blocksFloor: true, blocksAir: true, standableTop: null, tags: ["door"]
    },
    {
      id: "door_frame", label: "Door frame", kind: "aabb",
      xMin: -0.685, xMax: 0.685, yMin: 0.00, yMax: 2.347, zMin: 5.40, zMax: 5.57,
      blocksFloor: true, blocksAir: true, standableTop: null, tags: ["door"]
    },
    {
      id: "painting", label: "Crooked painting", kind: "aabb",
      xMin: -2.048, xMax: -1.928, yMin: 1.388, yMax: 2.566, zMin: 2.551, zMax: 3.541,
      blocksFloor: false, blocksAir: true, standableTop: null, tags: ["wall_decor"]
    },
    {
      id: "calendar", label: "Calendar", kind: "aabb",
      xMin: -1.374, xMax: -0.908, yMin: 1.114, yMax: 2.18, zMin: 4.908, zMax: 5.381,
      blocksFloor: false, blocksAir: true, standableTop: null, tags: ["wall_decor"]
    },
    {
      id: "corkboard", label: "Corkboard", kind: "aabb",
      xMin: 0.99, xMax: 1.881, yMin: 1.029, yMax: 2.251, zMin: 4.39, zMax: 5.281,
      blocksFloor: false, blocksAir: true, standableTop: null, tags: ["wall_decor"]
    },
    {
      id: "hanging_bulb", label: "Hanging bulb & canopy", kind: "aabb",
      xMin: -0.078, xMax: 0.078, yMin: 1.963, yMax: 3.00, zMin: 2.67, zMax: 2.83,
      blocksFloor: false, blocksAir: true, standableTop: null, tags: ["light"]
    }
  ];

  // Floor-blocking solids cached once for fast 2D collision checks
  const FLOOR_SOLIDS = SOLIDS.filter(function (s) { return s.blocksFloor; });

  // Named spots (floor walkable areas + elevated perch targets marked for the next jumping build)
  const SPOTS = [
    // Walkable floor areas (y = 0.002)
    { id: "floor_center",       label: "Center floor",     type: "floor", x:  0.12, y: 0.002, z: 3.35, yaw: Math.PI,     radius: 0.35, walkable: true,  jumpTarget: false, tags: ["floor", "home"] },
    { id: "floor_front",        label: "Front floor",      type: "floor", x:  0.00, y: 0.002, z: 1.25, yaw: Math.PI,     radius: 0.40, walkable: true,  jumpTarget: false, tags: ["floor", "front"] },
    { id: "floor_front_left",   label: "Front-left floor", type: "floor", x: -0.95, y: 0.002, z: 1.15, yaw: Math.PI*0.7, radius: 0.35, walkable: true,  jumpTarget: false, tags: ["floor", "front"] },
    { id: "floor_front_right",  label: "Front-right floor",type: "floor", x:  1.10, y: 0.002, z: 1.35, yaw: Math.PI*1.2, radius: 0.35, walkable: true,  jumpTarget: false, tags: ["floor", "front"] },
    { id: "floor_window",       label: "By window/stool",  type: "floor", x:  1.15, y: 0.002, z: 3.24, yaw: Math.PI*0.5, radius: 0.28, walkable: true,  jumpTarget: false, tags: ["floor", "window"] },
    { id: "floor_window_front", label: "Window front",     type: "floor", x:  1.40, y: 0.002, z: 2.35, yaw: Math.PI*0.5, radius: 0.30, walkable: true,  jumpTarget: false, tags: ["floor", "window"] },
    { id: "floor_desk_side",    label: "By desk",          type: "floor", x: -0.90, y: 0.002, z: 2.80, yaw: -Math.PI*0.5,radius: 0.28, walkable: true,  jumpTarget: false, tags: ["floor", "desk"] },
    { id: "floor_door",         label: "By door",          type: "floor", x:  0.00, y: 0.002, z: 4.75, yaw: 0,           radius: 0.30, walkable: true,  jumpTarget: false, tags: ["floor", "door"] },
    { id: "floor_cork",         label: "By corkboard",     type: "floor", x:  0.95, y: 0.002, z: 4.15, yaw: Math.PI*0.25,radius: 0.30, walkable: true,  jumpTarget: false, tags: ["floor", "cork"] },
    { id: "floor_table_side",   label: "By end table",     type: "floor", x: -0.88, y: 0.002, z: 4.05, yaw: -Math.PI*0.25,radius: 0.28, walkable: true, jumpTarget: false, tags: ["floor", "table"] },

    // Elevated perches (marked for next build — not jumped to in floor-movement build)
    { id: "stool_top",          label: "Stool top",        type: "perch", x:  1.71,  y: 0.810, z: 3.24,  yaw: Math.PI*0.5,  radius: 0.18, walkable: false, jumpTarget: true, tags: ["perch", "stool", "window", "nap"] },
    { id: "desk_top_front",     label: "Desk top (front)", type: "perch", x: -1.62,  y: 0.780, z: 2.26,  yaw: Math.PI*0.5,  radius: 0.16, walkable: false, jumpTarget: true, tags: ["perch", "desk", "nap"] },
    { id: "desk_top_back",      label: "Desk top (back)",  type: "perch", x: -1.66,  y: 0.780, z: 3.36,  yaw: Math.PI*0.5,  radius: 0.15, walkable: false, jumpTarget: true, tags: ["perch", "desk"] },
    { id: "window_sill",        label: "Window sill",      type: "perch", x:  2.025, y: 1.020, z: 3.64,  yaw: Math.PI*0.5,  radius: 0.09, walkable: false, jumpTarget: true, tags: ["perch", "window", "glass", "nap"] },
    { id: "end_table_top",      label: "End table top",    type: "perch", x: -1.586, y: 0.640, z: 4.446, yaw: Math.PI*0.75, radius: 0.16, walkable: false, jumpTarget: true, tags: ["perch", "table"] },
    { id: "crt_top",            label: "Computer top",     type: "perch", x: -1.71,  y: 1.332, z: 2.78,  yaw: Math.PI*0.5,  radius: 0.14, walkable: false, jumpTarget: true, tags: ["perch", "crt", "warm"] },
    { id: "wall_shelf_top",     label: "Wall shelf (hold)",type: "perch", x: -1.63,  y: 1.380, z: 4.49,  yaw: Math.PI*0.75, radius: 0.10, walkable: false, jumpTarget: false, onHold: true, tags: ["perch", "shelf", "hold"] }
  ];

  const FLOOR_SPOTS = SPOTS.filter(function (s) { return s.walkable; });

  // Pure math room-interior check with wall margin (accounts for all 6 walls including diagonals)
  function inRoom(x, z, margin) {
    const m = margin || 0;
    if (x < -2.05 + m || x > 2.05 - m || z < 0.00 + m || z > 5.45 - m) return false;
    // Back-left diagonal: (x - (-2.05))*INV_SQRT2 - (z - 4.25)*INV_SQRT2 >= m
    if ((x + 2.05 - (z - 4.25)) * INV_SQRT2 < m) return false;
    // Back-right diagonal: -(x - 0.85)*INV_SQRT2 - (z - 5.45)*INV_SQRT2 >= m
    if ((-(x - 0.85) - (z - 5.45)) * INV_SQRT2 < m) return false;
    return true;
  }

  function circleOverlapsSolid2D(x, z, r, s) {
    if (s.kind === "aabb") {
      const cx = x < s.xMin ? s.xMin : (x > s.xMax ? s.xMax : x);
      const cz = z < s.zMin ? s.zMin : (z > s.zMax ? s.zMax : z);
      const dx = x - cx, dz = z - cz;
      return dx * dx + dz * dz < r * r;
    }
    if (s.kind === "cyl") {
      const dx = x - s.cx, dz = z - s.cz;
      const rr = r + s.r;
      return dx * dx + dz * dz < rr * rr;
    }
    if (s.kind === "obb") {
      const dx = x - s.cx, dz = z - s.cz;
      const u = dx * s.tx + dz * s.tz;
      const v = dx * s.nx + dz * s.nz;
      const cu = u < -s.hT ? -s.hT : (u > s.hT ? s.hT : u);
      const cv = v < -s.hN ? -s.hN : (v > s.hN ? s.hN : v);
      const du = u - cu, dv = v - cv;
      return du * du + dv * dv < r * r;
    }
    return false;
  }

  function overlapsSolid2D(x, z, radius, includeAll) {
    const r = radius == null ? KITTY_RADIUS : radius;
    const list = includeAll ? SOLIDS : FLOOR_SOLIDS;
    for (let i = 0; i < list.length; i++) {
      if (circleOverlapsSolid2D(x, z, r, list[i])) return list[i];
    }
    return null;
  }

  function isFloorClear(x, z, radius) {
    const r = radius == null ? KITTY_RADIUS : radius;
    if (!inRoom(x, z, r + BASEBOARD_T)) return false;
    return !overlapsSolid2D(x, z, r, false);
  }

  function isSegmentClear(ax, az, bx, bz, radius) {
    const r = radius == null ? KITTY_RADIUS : radius;
    const dx = bx - ax, dz = bz - az;
    const dist = Math.hypot(dx, dz);
    const steps = Math.max(2, Math.ceil(dist / 0.05));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      if (!isFloorClear(ax + dx * t, az + dz * t, r)) return false;
    }
    return true;
  }

  const _nearOut = { x: 0.12, z: 3.35, ok: false };
  function nearestClearFloor(x, z, radius) {
    const r = radius == null ? KITTY_RADIUS : radius;
    if (isFloorClear(x, z, r)) {
      _nearOut.x = x; _nearOut.z = z; _nearOut.ok = true;
      return _nearOut;
    }
    for (let ring = 1; ring <= 24; ring++) {
      const d = ring * 0.08;
      const n = 16;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const tx = x + Math.cos(a) * d;
        const tz = z + Math.sin(a) * d;
        if (isFloorClear(tx, tz, r)) {
          _nearOut.x = tx; _nearOut.z = tz; _nearOut.ok = true;
          return _nearOut;
        }
      }
    }
    _nearOut.x = 0.12; _nearOut.z = 3.35; _nearOut.ok = false;
    return _nearOut;
  }


  const KITTY_HEIGHT = 0.38;
  const KITTY_AIR_RADIUS = 0.14;
  const JUMP_SPOTS = SPOTS.filter(function (s) { return s.jumpTarget && !s.onHold; });
  const _spotById = Object.create(null);
  for (let i = 0; i < SPOTS.length; i++) _spotById[SPOTS[i].id] = SPOTS[i];
  const _solidById = Object.create(null);
  for (let i = 0; i < SOLIDS.length; i++) _solidById[SOLIDS[i].id] = SOLIDS[i];

  function getSpotById(id) { return _spotById[id] || null; }
  function getSolidById(id) { return _solidById[id] || null; }

  // Dynamic card packs on end table (0..9 packs from A.heldPackCount()), OBB aligned to end table
  const _packsSolid = makeDiagBLBox("end_table_packs", "Card packs", 0.21, 0.34, 0.11, 0.27, 0.640, 0.640, {
    blocksFloor: false, blocksAir: true, standableTop: null, tags: ["prop", "packs"]
  });
  function getEndTablePacksSolid() {
    const A = window._YDTB_APT;
    const count = A && typeof A.heldPackCount === "function" ? A.heldPackCount() : 0;
    if (!count || count <= 0) return null;
    _packsSolid.yMax = 0.640 + Math.min(9, count) * 0.018;
    return _packsSolid;
  }

  // 3D solid overlap: vertical capsule [y + 0.01, y + h] with horizontal radius r.
  // Resting cleanly on top of a surface (y >= s.yMax - 0.008) does not count as clipping its interior.
  function overlapsSolid3D(x, y, z, radius, height, ignoreId1, ignoreId2) {
    const r = radius == null ? KITTY_AIR_RADIUS : radius;
    const h = height == null ? KITTY_HEIGHT : height;
    const yBot = y + 0.010;
    const yTop = y + h;
    for (let i = 0; i < SOLIDS.length; i++) {
      const s = SOLIDS[i];
      if (!s.blocksAir) continue;
      if (s.id === ignoreId1 || s.id === ignoreId2) continue;
      if (yTop <= s.yMin + 0.005 || yBot >= s.yMax - 0.005) continue;
      if (circleOverlapsSolid2D(x, z, r, s)) return s;
    }
    const packs = getEndTablePacksSolid();
    if (packs && packs.id !== ignoreId1 && packs.id !== ignoreId2) {
      if (yTop > packs.yMin + 0.005 && yBot < packs.yMax - 0.005) {
        if (circleOverlapsSolid2D(x, z, r, packs)) return packs;
      }
    }
    return null;
  }

  // Full 3D clearance: floor, ceiling, walls (allowing window sill recess up to glass x=2.176), and all 3D solids
  function isPointClear3D(x, y, z, radius, height, allowWindowRecess, ignoreId1, ignoreId2) {
    const r = radius == null ? KITTY_AIR_RADIUS : radius;
    const h = height == null ? KITTY_HEIGHT : height;
    if (y < FLOOR_Y - 0.005) return false;
    if (y + h > CEIL_Y - 0.025) return false;
    const inWinOpening = allowWindowRecess && y >= 1.005 && (y + h) <= 2.38 && z >= 2.40 + r && z <= 4.08 - r;
    if (inWinOpening) {
      if (x < -2.05 + r || x > 2.176 - r * 0.65) return false;
    } else {
      if (!inRoom(x, z, r)) return false;
    }
    return !overlapsSolid3D(x, y, z, r, h, ignoreId1, ignoreId2);
  }

  // Sunny floor patch from A.getTimeInfo() (matches apt-shaders.js:539-566 projection)
  const _sunOut = { active: false, intensity: 0, x: 0, z: 0, minX: 0, maxX: 0, minZ: 0, maxZ: 0 };
  function getSunnyFloorPatch() {
    _sunOut.active = false;
    _sunOut.intensity = 0;
    const A = window._YDTB_APT;
    if (!A || !A.getTimeInfo) return _sunOut;
    const ti = A.getTimeInfo();
    if (!ti || !ti.sunDir || ti.sunDir[1] <= 0.08 || ti.dayMix <= 0.30) return _sunOut;
    const w = ti.weather || "clear";
    const wMult = w === "clear" ? 1.0 : (w === "cloudy" ? 0.35 : 0.0);
    if (wMult <= 0.05) return _sunOut;
    const dayFade = Math.min(1, Math.max(0, (ti.dayMix - 0.28) / 0.40));
    const intensity = dayFade * wMult;
    if (intensity <= 0.1) return _sunOut;

    const sx = ti.sunDir[0], sy = ti.sunDir[1], sz = ti.sunDir[2];
    const tLow = 1.02 / sy, tHigh = 2.38 / sy;
    const x1 = 2.05 - sx * tHigh, x2 = 2.05 - sx * tLow;
    const z1 = 2.40 - sz * tHigh, z2 = 4.08 - sz * tLow;
    const minX = Math.max(-1.80, Math.min(x1, x2));
    const maxX = Math.min( 1.80, Math.max(x1, x2));
    const minZ = Math.max( 0.25, Math.min(z1, z2));
    const maxZ = Math.min( 5.15, Math.max(z1, z2));
    if (maxX - minX < 0.20 || maxZ - minZ < 0.20) return _sunOut;

    const cx = (minX + maxX) * 0.5;
    const cz = (minZ + maxZ) * 0.5;
    const clear = nearestClearFloor(cx, cz, KITTY_RADIUS + 0.03);
    if (!clear.ok) return _sunOut;

    _sunOut.active = true;
    _sunOut.intensity = intensity;
    _sunOut.x = clear.x;
    _sunOut.z = clear.z;
    _sunOut.minX = minX;
    _sunOut.maxX = maxX;
    _sunOut.minZ = minZ;
    _sunOut.maxZ = maxZ;
    return _sunOut;
  }

  // ---- Optional debug wireframe overlay (?akmap=1) ----
  const q = new URLSearchParams(location.search || "");
  let debugOn = q.get("akmap") === "1";
  let _dbg = null;
  let _dbgVerts = null;
  let _dbgCount = 0;

  function initDebugGL(gl) {
    const vsSrc = "#version 300 es\n" +
      "layout(location=0) in vec3 aP;\n" +
      "layout(location=1) in vec3 aC;\n" +
      "uniform mat4 uVP;\n" +
      "out vec3 vC;\n" +
      "void main(){ vC=aC; gl_Position=uVP*vec4(aP,1.0); }";
    const fsSrc = "#version 300 es\n" +
      "precision mediump float;\n" +
      "in vec3 vC; out vec4 oC;\n" +
      "void main(){ oC=vec4(vC,1.0); }";
    function comp(type, src) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    }
    const prog = gl.createProgram();
    gl.attachShader(prog, comp(gl.VERTEX_SHADER, vsSrc));
    gl.attachShader(prog, comp(gl.FRAGMENT_SHADER, fsSrc));
    gl.linkProgram(prog);
    const vao = gl.createVertexArray();
    const buf = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
    gl.bindVertexArray(null);
    _dbg = { gl, prog, vao, buf, uVP: gl.getUniformLocation(prog, "uVP") };
    _dbgVerts = new Float32Array(24000);
  }

  function pushLine(ax, ay, az, bx, by, bz, r, g, b) {
    if (_dbgCount + 12 > _dbgVerts.length) return;
    let o = _dbgCount;
    _dbgVerts[o++] = ax; _dbgVerts[o++] = ay; _dbgVerts[o++] = az; _dbgVerts[o++] = r; _dbgVerts[o++] = g; _dbgVerts[o++] = b;
    _dbgVerts[o++] = bx; _dbgVerts[o++] = by; _dbgVerts[o++] = bz; _dbgVerts[o++] = r; _dbgVerts[o++] = g; _dbgVerts[o++] = b;
    _dbgCount = o;
  }

  function pushBox8(c, r, g, b) {
    const e = [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
    for (let i = 0; i < e.length; i++) {
      const a = c[e[i][0]], d = c[e[i][1]];
      pushLine(a[0], a[1], a[2], d[0], d[1], d[2], r, g, b);
    }
  }

  function pushSolidWire(s) {
    const col = s.blocksFloor ? [1.0, 0.22, 0.15] : [0.15, 0.85, 1.0];
    if (s.kind === "aabb") {
      const x0 = s.xMin, x1 = s.xMax, y0 = s.yMin + 0.01, y1 = s.yMax, z0 = s.zMin, z1 = s.zMax;
      pushBox8([
        [x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],
        [x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]
      ], col[0], col[1], col[2]);
    } else if (s.kind === "obb") {
      const y0 = s.yMin + 0.01, y1 = s.yMax;
      const pts = [[-1,-1],[1,-1],[1,1],[-1,1]].map(function (p) {
        return [
          s.cx + p[0] * s.hT * s.tx + p[1] * s.hN * s.nx,
          s.cz + p[0] * s.hT * s.tz + p[1] * s.hN * s.nz
        ];
      });
      pushBox8([
        [pts[0][0],y0,pts[0][1]],[pts[1][0],y0,pts[1][1]],[pts[2][0],y0,pts[2][1]],[pts[3][0],y0,pts[3][1]],
        [pts[0][0],y1,pts[0][1]],[pts[1][0],y1,pts[1][1]],[pts[2][0],y1,pts[2][1]],[pts[3][0],y1,pts[3][1]]
      ], col[0], col[1], col[2]);
    } else if (s.kind === "cyl") {
      const segs = 16;
      const y0 = s.yMin + 0.01, y1 = s.yMax;
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2;
        const a1 = ((i + 1) / segs) * Math.PI * 2;
        const ax = s.cx + Math.cos(a0) * s.r, az = s.cz + Math.sin(a0) * s.r;
        const bx = s.cx + Math.cos(a1) * s.r, bz = s.cz + Math.sin(a1) * s.r;
        pushLine(ax, y0, az, bx, y0, bz, col[0], col[1], col[2]);
        pushLine(ax, y1, az, bx, y1, bz, col[0], col[1], col[2]);
        if ((i & 3) === 0) pushLine(ax, y0, az, ax, y1, az, col[0], col[1], col[2]);
      }
    }
  }

  function pushDiamond(x, y, z, rad, r, g, b) {
    pushLine(x - rad, y, z, x, y, z + rad, r, g, b);
    pushLine(x, y, z + rad, x + rad, y, z, r, g, b);
    pushLine(x + rad, y, z, x, y, z - rad, r, g, b);
    pushLine(x, y, z - rad, x - rad, y, z, r, g, b);
    pushLine(x, y, z, x, y + 0.14, z, r, g, b);
  }

  function drawDebug(gl, vp) {
    if (!debugOn || !gl || !vp) return;
    if (!_dbg || _dbg.gl !== gl) initDebugGL(gl);
    _dbgCount = 0;

    // Room floor outline (green)
    for (let i = 0; i < ROOM_POLY.length; i++) {
      const a = ROOM_POLY[i], b = ROOM_POLY[(i + 1) % ROOM_POLY.length];
      pushLine(a[0], 0.015, a[1], b[0], 0.015, b[1], 0.2, 1.0, 0.35);
    }
    // Solids
    for (let i = 0; i < SOLIDS.length; i++) pushSolidWire(SOLIDS[i]);
    // Spots (floor = lime, jump perches = magenta/gold)
    for (let i = 0; i < SPOTS.length; i++) {
      const sp = SPOTS[i];
      if (sp.walkable) pushDiamond(sp.x, sp.y + 0.02, sp.z, 0.09, 0.3, 1.0, 0.4);
      else if (sp.jumpTarget) pushDiamond(sp.x, sp.y + 0.02, sp.z, 0.10, 1.0, 0.25, 0.95);
    }
    // Sunny floor patch (warm yellow)
    const sun = getSunnyFloorPatch();
    if (sun.active) {
      const y = 0.022;
      pushLine(sun.minX, y, sun.minZ, sun.maxX, y, sun.minZ, 1.0, 0.92, 0.2);
      pushLine(sun.maxX, y, sun.minZ, sun.maxX, y, sun.maxZ, 1.0, 0.92, 0.2);
      pushLine(sun.maxX, y, sun.maxZ, sun.minX, y, sun.maxZ, 1.0, 0.92, 0.2);
      pushLine(sun.minX, y, sun.maxZ, sun.minX, y, sun.minZ, 1.0, 0.92, 0.2);
      pushDiamond(sun.x, y, sun.z, 0.11, 1.0, 0.92, 0.2);
    }
    // Active path from APT_KITTY_MOVE (bright white)
    if (window.APT_KITTY_MOVE && APT_KITTY_MOVE.getDebugPath) {
      const path = APT_KITTY_MOVE.getDebugPath();
      if (path && path.length >= 2) {
        for (let i = 0; i < path.length - 1; i++) {
          pushLine(path[i][0], 0.04, path[i][1], path[i + 1][0], 0.04, path[i + 1][1], 1.0, 1.0, 1.0);
        }
      }
    }

    // Active jump arc from APT_KITTY_JUMP (bright cyan-yellow)
    if (window.APT_KITTY_JUMP && APT_KITTY_JUMP.getDebugArc) {
      const arc = APT_KITTY_JUMP.getDebugArc();
      if (arc && arc.length >= 2) {
        for (let i = 0; i < arc.length - 1; i++) {
          pushLine(arc[i][0], arc[i][1] + 0.02, arc[i][2], arc[i + 1][0], arc[i + 1][1] + 0.02, arc[i + 1][2], 0.2, 0.95, 1.0);
        }
      }
    }

    const prevProg = gl.getParameter(gl.CURRENT_PROGRAM);
    const prevVao = gl.getParameter(gl.VERTEX_ARRAY_BINDING);
    const prevBuf = gl.getParameter(gl.ARRAY_BUFFER_BINDING);
    gl.useProgram(_dbg.prog);
    gl.uniformMatrix4fv(_dbg.uVP, false, vp);
    gl.bindVertexArray(_dbg.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, _dbg.buf);
    gl.bufferData(gl.ARRAY_BUFFER, _dbgVerts.subarray(0, _dbgCount), gl.DYNAMIC_DRAW);
    gl.drawArrays(gl.LINES, 0, _dbgCount / 6);
    gl.bindVertexArray(prevVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, prevBuf);
    gl.useProgram(prevProg);
  }

  window.APT_KITTY_WORLD = {
    FLOOR_Y,
    CEIL_Y,
    BASEBOARD_T,
    KITTY_RADIUS,
    KITTY_HEIGHT,
    KITTY_AIR_RADIUS,
    ROOM_POLY,
    WALLS,
    SOLIDS,
    FLOOR_SOLIDS,
    SPOTS,
    FLOOR_SPOTS,
    JUMP_SPOTS,
    WINDOW_PANES,
    inRoom,
    overlapsSolid2D,
    isFloorClear,
    isSegmentClear,
    nearestClearFloor,
    getSunnyFloorPatch,
    getSpotById,
    getSolidById,
    getEndTablePacksSolid,
    overlapsSolid3D,
    isPointClear3D,
    get debug() { return debugOn; },
    setDebug: function (v) { debugOn = !!v; },
    drawDebug
  };
})();
