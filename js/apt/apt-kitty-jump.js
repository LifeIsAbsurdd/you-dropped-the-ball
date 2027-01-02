/* ==== apt-kitty-jump.js — floating kitten 3D jump planner, swept arc collision & surface state ====
 * Handles jumping onto main elevated surfaces (stool_top, desk_top_front, desk_top_back,
 * window_sill, end_table_top, crt_top), chained multi-hop routes, dynamic end-table pack avoidance,
 * jumping back down to clear floor spots, and GPU jump animations (crouch, flight, landing squash).
 * Wall shelf (wall_shelf_top) and album are strictly off limits.
 */
(function () {
  "use strict";

  const W = window.APT_KITTY_WORLD;
  if (!W) return;

  const AIR_R = W.KITTY_AIR_RADIUS || 0.14;
  const BODY_H = W.KITTY_HEIGHT || 0.38;
  const CEIL_LIMIT = W.CEIL_Y - BODY_H - 0.03;

  // Surface specifications (every elevated jump target; wall_shelf_top intentionally excluded)
  const SURFACES = {
    floor: {
      id: "floor", solidId: null, y: 0.002,
      defaultPos: [0.12, 0.002, 3.35], defaultYaw: Math.PI
    },
    stool_top: {
      id: "stool_top", solidId: "stool", y: 0.810,
      defaultPos: [1.71, 0.810, 3.24], defaultYaw: -Math.PI * 0.5,
      footprint: { kind: "cyl", cx: 1.71, cz: 3.24, r: 0.10 },
      launchDist: [0.54, 0.78]
    },
    desk_top_front: {
      id: "desk_top_front", solidId: "desk", y: 0.780,
      defaultPos: [-1.64, 0.780, 2.26], defaultYaw: Math.PI * 0.5,
      footprint: { kind: "aabb", xMin: -1.85, xMax: -1.52, zMin: 2.16, zMax: 2.38 },
      launchDist: [0.56, 0.82]
    },
    desk_top_back: {
      id: "desk_top_back", solidId: "desk", y: 0.780,
      defaultPos: [-1.66, 0.780, 3.36], defaultYaw: Math.PI * 0.5,
      footprint: { kind: "aabb", xMin: -1.85, xMax: -1.56, zMin: 3.26, zMax: 3.44 },
      launchDist: [0.56, 0.82]
    },
    window_sill: {
      id: "window_sill", solidId: "window_sill", y: 1.020,
      defaultPos: [2.025, 1.020, 3.64], defaultYaw: Math.PI * 0.5,
      panes: {
        front: { x: 2.025, y: 1.020, z: 2.84 },
        back:  { x: 2.025, y: 1.020, z: 3.64 }
      },
      footprint: { kind: "aabb", xMin: 2.005, xMax: 2.055, zMin: 2.55, zMax: 3.93 },
      chainVia: "stool_top"
    },
    end_table_top: {
      id: "end_table_top", solidId: "end_table", y: 0.640,
      defaultPos: [-1.586, 0.640, 4.446], defaultYaw: Math.PI * 0.75,
      // Clear positions beside the center pack stack along the back-left diagonal wall (off=0.25 keeps clear of wall_shelf above)
      packSideSpots: [
        { x: -1.760, y: 0.640, z: 4.200 }, // front-left end of table (u ~ 0.10, off ~ 0.24)
        { x: -1.345, y: 0.640, z: 4.615 }  // back-right end of table (u ~ 0.44, off ~ 0.24)
      ],
      footprint: { kind: "obb", solidId: "end_table", marginT: 0.04, marginN: 0.05 },
      launchDist: [0.54, 0.82]
    },
    crt_top: {
      id: "crt_top", solidId: "crt_monitor", y: 1.334,
      defaultPos: [-1.71, 1.334, 2.78], defaultYaw: Math.PI * 0.5,
      footprint: { kind: "aabb", xMin: -1.79, xMax: -1.64, zMin: 2.66, zMax: 2.90 },
      chainVia: "desk_top_front"
    }
  };

  const TARGET_IDS = ["stool_top", "desk_top_front", "desk_top_back", "window_sill", "end_table_top", "crt_top"];

  let currentSurface = "floor";
  let currentPane = "back";
  let active = false;
  let phase = "idle"; // idle | walk_to_launch | turn | crouch | flight | land | hop_pause
  let phaseT = 0;
  let phaseDur = 0;
  let routeQueue = [];
  let targetFinalId = null;
  let pendingWindowPaws = null;
  let onCompleteCb = null;

  // Reusable active hop state (zero per-frame allocations)
  const hop = {
    fromId: "floor", toId: "floor",
    sx: 0, sy: 0, sz: 0,
    ex: 0, ey: 0, ez: 0,
    startYaw: 0, jumpYaw: 0, landYaw: 0,
    lift: 0.30, peakY: 1.0, dur: 0.48
  };
  let lastHopArc = [];
  let rng = 918273645;
  function nextRng() {
    rng = (Math.imul(rng, 1664525) + 1013904223) >>> 0;
    return rng / 4294967296;
  }

  function wrapAngle(a) {
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
  }

  function clamp01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function smoothstep(x) { x = clamp01(x); return x * x * (3 - 2 * x); }

  // Check if (x, z) keeps the kitten's footprint center safely within a surface
  function isWithinSurface(surfaceId, x, z) {
    if (surfaceId === "floor") return W.isFloorClear(x, z, W.KITTY_RADIUS);
    const surf = SURFACES[surfaceId];
    if (!surf || !surf.footprint) return false;
    const fp = surf.footprint;
    if (fp.kind === "cyl") {
      const dx = x - fp.cx, dz = z - fp.cz;
      return dx * dx + dz * dz <= fp.r * fp.r + 1e-4;
    }
    if (fp.kind === "aabb") {
      return x >= fp.xMin - 1e-4 && x <= fp.xMax + 1e-4 && z >= fp.zMin - 1e-4 && z <= fp.zMax + 1e-4;
    }
    if (fp.kind === "obb") {
      const s = W.getSolidById(fp.solidId);
      if (!s) return false;
      const dx = x - s.cx, dz = z - s.cz;
      const u = dx * s.tx + dz * s.tz;
      const v = dx * s.nx + dz * s.nz;
      return Math.abs(u) <= (s.hT - fp.marginT) + 1e-4 && Math.abs(v) <= (s.hN - fp.marginN) + 1e-4;
    }
    return false;
  }

  // Resolve exact landing point on a surface (handles dynamic end-table card packs & window panes)
  const _landOut = { x: 0, y: 0, z: 0, yaw: 0 };
  function resolveLanding(surfaceId, opts) {
    opts = opts || {};
    const surf = SURFACES[surfaceId];
    if (!surf) return null;
    if (surfaceId === "window_sill") {
      const paneKey = opts.pane === "front" ? "front" : "back";
      const p = surf.panes[paneKey];
      _landOut.x = p.x; _landOut.y = p.y; _landOut.z = p.z;
      _landOut.yaw = opts.yaw != null ? opts.yaw : Math.PI * 0.5;
      return _landOut;
    }
    if (surfaceId === "end_table_top") {
      const packs = W.getEndTablePacksSolid();
      if (packs) {
        for (let i = 0; i < surf.packSideSpots.length; i++) {
          const c = surf.packSideSpots[i];
          if (W.isPointClear3D(c.x, c.y, c.z, AIR_R * 0.85, BODY_H, false, "end_table")) {
            _landOut.x = c.x; _landOut.y = c.y; _landOut.z = c.z;
            _landOut.yaw = surf.defaultYaw;
            return _landOut;
          }
        }
      }
    }
    _landOut.x = surf.defaultPos[0];
    _landOut.y = surf.defaultPos[1];
    _landOut.z = surf.defaultPos[2];
    _landOut.yaw = surf.defaultYaw;
    return _landOut;
  }

  // Parabolic arc height at u in [0, 1] with peak above max(sy, ey) by lift
  function evalArcY(sy, ey, lift, u) {
    const base = sy + (ey - sy) * u;
    return base + 4 * lift * u * (1 - u);
  }

  // Swept 3D arc collision check against all solids, walls, glass, and ceiling
  function testArcClear(sx, sy, sz, ex, ey, ez, lift, fromSolidId, toSolidId) {
    const maxY = Math.max(sy, ey) + lift;
    if (maxY > CEIL_LIMIT) return false;
    const steps = 48;
    for (let i = 1; i < steps; i++) {
      const u = i / steps;
      const px = sx + (ex - sx) * u;
      const pz = sz + (ez - sz) * u;
      const py = evalArcY(sy, ey, lift, u);
      if (py > CEIL_LIMIT) return false;
      // Only ignore takeoff solid right at takeoff (above its top) or landing solid right at landing (above its top)
      const ign1 = (u < 0.16 && py >= sy - 0.01) ? fromSolidId : null;
      const ign2 = (u > 0.84 && py >= ey - 0.01) ? toSolidId : null;
      // Slightly tighter horizontal check on window sill recess (glass at 2.176 still strictly respected)
      const rCheck = (toSolidId === "window_sill" || fromSolidId === "window_sill") && px > 1.85 ? 0.11 : AIR_R;
      if (!W.isPointClear3D(px, py, pz, rCheck, BODY_H, true, ign1, ign2)) {
        return false;
      }
    }
    return true;
  }

  function solveClearLift(sx, sy, sz, ex, ey, ez, fromSolidId, toSolidId) {
    const dy = Math.abs(ey - sy);
    const baseLift = Math.max(0.28, Math.min(0.44, 0.26 + dy * 0.22));
    const lifts = [baseLift, baseLift + 0.10, baseLift + 0.20, baseLift - 0.06, baseLift + 0.30];
    for (let i = 0; i < lifts.length; i++) {
      const lf = lifts[i];
      if (lf < 0.16) continue;
      if (Math.max(sy, ey) + lf > CEIL_LIMIT) continue;
      if (testArcClear(sx, sy, sz, ex, ey, ez, lf, fromSolidId, toSolidId)) return lf;
    }
    return -1;
  }

  // Find best clear floor launch point around an elevated target with a verified 3D arc
  const _launchOut = { ok: false, x: 0, z: 0, lift: 0.30 };
  function findFloorLaunchPoint(curX, curZ, targetId, ex, ey, ez) {
    const surf = SURFACES[targetId];
    const dMin = (surf && surf.launchDist) ? surf.launchDist[0] : 0.54;
    const dMax = (surf && surf.launchDist) ? surf.launchDist[1] : 0.80;
    const dists = [dMin, (dMin + dMax) * 0.5, dMax];
    let bestScore = Infinity;
    _launchOut.ok = false;

    for (let di = 0; di < dists.length; di++) {
      const d = dists[di];
      const n = 20;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const lx = ex + Math.cos(a) * d;
        const lz = ez + Math.sin(a) * d;
        if (!W.isFloorClear(lx, lz, W.KITTY_RADIUS + 0.02)) continue;
        const lift = solveClearLift(lx, 0.002, lz, ex, ey, ez, null, surf.solidId);
        if (lift < 0) continue;
        const distToCur = Math.hypot(lx - curX, lz - curZ);
        const score = distToCur + di * 0.15;
        if (score < bestScore) {
          bestScore = score;
          _launchOut.ok = true;
          _launchOut.x = lx;
          _launchOut.z = lz;
          _launchOut.lift = lift;
        }
      }
    }
    return _launchOut;
  }

  // Find best clear floor landing spot when jumping down from an elevated surface
  const _downOut = { ok: false, x: 0, z: 0, lift: 0.25 };
  function findFloorLandingPoint(sx, sy, sz, fromSolidId) {
    const dists = [0.64, 0.78, 0.54, 0.92];
    const toCenterAngle = Math.atan2(3.2 - sz, 0.0 - sx);
    let bestScore = Infinity;
    _downOut.ok = false;

    for (let di = 0; di < dists.length; di++) {
      const d = dists[di];
      const n = 20;
      for (let i = 0; i < n; i++) {
        const a = toCenterAngle + ((i / n) - 0.5) * Math.PI * 2;
        const lx = sx + Math.cos(a) * d;
        const lz = sz + Math.sin(a) * d;
        if (!W.isFloorClear(lx, lz, W.KITTY_RADIUS + 0.02)) continue;
        const lift = solveClearLift(sx, sy, sz, lx, 0.002, lz, fromSolidId, null);
        if (lift < 0) continue;
        const angDiff = Math.abs(wrapAngle(a - toCenterAngle));
        const score = angDiff * 0.4 + di * 0.15;
        if (score < bestScore) {
          bestScore = score;
          _downOut.ok = true;
          _downOut.x = lx;
          _downOut.z = lz;
          _downOut.lift = lift;
        }
      }
    }
    return _downOut;
  }

  // Plan multi-hop route from currentSurface to targetId
  function buildRoute(fromId, toId, curX, curZ) {
    if (fromId === toId) return [];
    if (!SURFACES[toId]) return null;
    if (toId === "floor") {
      if (fromId === "window_sill") return ["stool_top", "floor"];
      if (fromId === "crt_top") return [curZ < 2.8 ? "desk_top_front" : "desk_top_back", "floor"];
      return ["floor"];
    }
    if (fromId === "floor") {
      if (toId === "window_sill") return ["stool_top", "window_sill"];
      if (toId === "crt_top") {
        const df = SURFACES.desk_top_front.defaultPos;
        const db = SURFACES.desk_top_back.defaultPos;
        const d1 = Math.hypot(curX - df[0], curZ - df[2]);
        const d2 = Math.hypot(curX - db[0], curZ - db[2]);
        return [d1 <= d2 ? "desk_top_front" : "desk_top_back", "crt_top"];
      }
      return [toId];
    }
    // Direct adjacent hops between elevated surfaces
    if (fromId === "stool_top" && toId === "window_sill") return ["window_sill"];
    if (fromId === "window_sill" && toId === "stool_top") return ["stool_top"];
    if ((fromId === "desk_top_front" || fromId === "desk_top_back") && toId === "crt_top") return ["crt_top"];
    if (fromId === "crt_top" && (toId === "desk_top_front" || toId === "desk_top_back")) return [toId];
    // Cross-room elevated-to-elevated: go down to floor first, then up to target
    const down = buildRoute(fromId, "floor", curX, curZ);
    const up = buildRoute("floor", toId, curX, curZ);
    return down.concat(up);
  }

  function recordDebugArc() {
    lastHopArc = [];
    for (let i = 0; i <= 16; i++) {
      const u = i / 16;
      lastHopArc.push([
        hop.sx + (hop.ex - hop.sx) * u,
        evalArcY(hop.sy, hop.ey, hop.lift, u),
        hop.sz + (hop.ez - hop.sz) * u
      ]);
    }
  }

  function beginNextHop(opts) {
    const st = window.APT_KITTY_DRAW && APT_KITTY_DRAW.state;
    if (!st || routeQueue.length === 0) {
      finishRoute();
      return false;
    }
    const nextId = routeQueue[0];
    const fromSurf = SURFACES[currentSurface];
    const toSurf = SURFACES[nextId];
    if (!toSurf) { abort(); return false; }

    if (nextId === "floor") {
      const land = findFloorLandingPoint(st.x, st.y, st.z, fromSurf ? fromSurf.solidId : null);
      if (!land.ok) { abort(); return false; }
      hop.fromId = currentSurface; hop.toId = "floor";
      hop.sx = st.x; hop.sy = st.y; hop.sz = st.z;
      hop.ex = land.x; hop.ey = 0.002; hop.ez = land.z;
      hop.lift = land.lift;
      hop.startYaw = st.yaw;
      hop.jumpYaw = Math.atan2(hop.ex - hop.sx, hop.ez - hop.sz);
      hop.landYaw = hop.jumpYaw;
      hop.dur = Math.max(0.40, Math.min(0.58, 0.34 + Math.hypot(hop.ex - hop.sx, hop.ez - hop.sz) * 0.24));
      recordDebugArc();
      phase = "turn"; phaseT = 0; phaseDur = 0.16;
      return true;
    }

    const land = resolveLanding(nextId, opts);
    if (!land) { abort(); return false; }
    if (nextId === "window_sill" && opts && opts.pane) currentPane = opts.pane === "back" ? "back" : "front";

    if (currentSurface === "floor") {
      // Check if current floor pos already has a clear arc within good range
      const curDist = Math.hypot(land.x - st.x, land.z - st.z);
      let lift = -1;
      if (curDist >= 0.42 && curDist <= 0.90) {
        lift = solveClearLift(st.x, st.y, st.z, land.x, land.y, land.z, null, toSurf.solidId);
      }
      if (lift >= 0) {
        hop.fromId = "floor"; hop.toId = nextId;
        hop.sx = st.x; hop.sy = st.y; hop.sz = st.z;
        hop.ex = land.x; hop.ey = land.y; hop.ez = land.z;
        hop.lift = lift;
        hop.startYaw = st.yaw;
        hop.jumpYaw = Math.atan2(hop.ex - hop.sx, hop.ez - hop.sz);
        hop.landYaw = land.yaw;
        hop.dur = Math.max(0.42, Math.min(0.60, 0.34 + curDist * 0.24));
        recordDebugArc();
        phase = "turn"; phaseT = 0; phaseDur = 0.18;
        return true;
      }
      // Walk to the best launch point on the floor
      const launch = findFloorLaunchPoint(st.x, st.z, nextId, land.x, land.y, land.z);
      if (!launch.ok || !window.APT_KITTY_MOVE) { abort(); return false; }
      const moved = APT_KITTY_MOVE.goTo(launch.x, launch.z, { label: "launch:" + nextId, reason: "jump_approach" });
      if (!moved) { abort(); return false; }
      hop.fromId = "floor"; hop.toId = nextId;
      hop.sx = launch.x; hop.sy = 0.002; hop.sz = launch.z;
      hop.ex = land.x; hop.ey = land.y; hop.ez = land.z;
      hop.lift = launch.lift;
      hop.landYaw = land.yaw;
      phase = "walk_to_launch"; phaseT = 0; phaseDur = 18;
      return true;
    }

    // Elevated -> elevated direct hop (e.g. stool_top -> window_sill, desk -> crt_top)
    const lift = solveClearLift(st.x, st.y, st.z, land.x, land.y, land.z, fromSurf ? fromSurf.solidId : null, toSurf.solidId);
    if (lift < 0) { abort(); return false; }
    hop.fromId = currentSurface; hop.toId = nextId;
    hop.sx = st.x; hop.sy = st.y; hop.sz = st.z;
    hop.ex = land.x; hop.ey = land.y; hop.ez = land.z;
    hop.lift = lift;
    hop.startYaw = st.yaw;
    hop.jumpYaw = Math.atan2(hop.ex - hop.sx, hop.ez - hop.sz);
    hop.landYaw = land.yaw;
    hop.dur = Math.max(0.38, Math.min(0.56, 0.30 + Math.hypot(hop.ex - hop.sx, hop.ez - hop.sz) * 0.28));
    recordDebugArc();
    phase = "turn"; phaseT = 0; phaseDur = 0.16;
    return true;
  }

  function finishRoute() {
    active = false;
    phase = "idle";
    phaseT = 0;
    routeQueue = [];
    const wp = pendingWindowPaws;
    const cb = onCompleteCb;
    pendingWindowPaws = null;
    onCompleteCb = null;
    if (wp && currentSurface === "window_sill" && window.APT_KITTY_WINDOW) {
      APT_KITTY_WINDOW.start(wp);
    }
    if (typeof cb === "function") cb(true, currentSurface);
  }

  function abort() {
    active = false;
    phase = "idle";
    phaseT = 0;
    routeQueue = [];
    pendingWindowPaws = null;
    if (window.APT_KITTY_MOVE) APT_KITTY_MOVE.stop();
    const cb = onCompleteCb;
    onCompleteCb = null;
    if (typeof cb === "function") cb(false, currentSurface);
  }

  let _routeOpts = null;
  function jumpTo(targetId, opts) {
    const st = window.APT_KITTY_DRAW && APT_KITTY_DRAW.state;
    if (!st) return false;
    if (targetId === "wall_shelf_top") return false; // strictly off limits
    if (!SURFACES[targetId]) return false;
    opts = opts || {};
    if (window.APT_KITTY_WINDOW && APT_KITTY_WINDOW.isActive()) APT_KITTY_WINDOW.stop();
    if (window.APT_KITTY_MOVE) APT_KITTY_MOVE.stop();

    if (currentSurface === targetId) {
      if (targetId === "window_sill" && opts.pane && opts.pane !== currentPane) {
        // Hop smoothly to the other pane on the sill? Simpler: slide/hop to that pane center
        currentPane = opts.pane === "back" ? "back" : "front";
        const p = SURFACES.window_sill.panes[currentPane];
        st.x = p.x; st.y = p.y; st.z = p.z; st.yaw = Math.PI * 0.5;
      }
      if (opts.thenWindowPaws && targetId === "window_sill" && window.APT_KITTY_WINDOW) {
        APT_KITTY_WINDOW.start(opts.windowPawsOpts || { pane: currentPane });
      }
      if (typeof opts.onComplete === "function") opts.onComplete(true, currentSurface);
      return true;
    }

    const route = buildRoute(currentSurface, targetId, st.x, st.z);
    if (!route || route.length === 0) return false;
    routeQueue = route;
    targetFinalId = targetId;
    _routeOpts = opts;
    pendingWindowPaws = opts.thenWindowPaws ? (opts.windowPawsOpts || { pane: opts.pane || "front" }) : null;
    onCompleteCb = opts.onComplete || null;
    active = true;
    return beginNextHop(_routeOpts);
  }

  function step(dt) {
    if (!active) return;
    const st = window.APT_KITTY_DRAW && APT_KITTY_DRAW.state;
    if (!st) { abort(); return; }
    dt = Math.max(0, Math.min(0.1, dt));
    phaseT += dt;

    if (phase === "walk_to_launch") {
      if (window.APT_KITTY_MOVE && APT_KITTY_MOVE.isMoving()) {
        APT_KITTY_MOVE.step(dt);
        if (window.KITTY_TROT) KITTY_TROT.enabled = true;
        return;
      }
      if (window.KITTY_TROT) KITTY_TROT.enabled = false;
      // Arrived at launch point: verify arc from exact actual position
      const toSurf = SURFACES[hop.toId];
      hop.sx = st.x; hop.sy = st.y; hop.sz = st.z;
      const lift = solveClearLift(hop.sx, hop.sy, hop.sz, hop.ex, hop.ey, hop.ez, null, toSurf ? toSurf.solidId : null);
      if (lift < 0) { abort(); return; }
      hop.lift = lift;
      hop.startYaw = st.yaw;
      hop.jumpYaw = Math.atan2(hop.ex - hop.sx, hop.ez - hop.sz);
      hop.dur = Math.max(0.42, Math.min(0.60, 0.34 + Math.hypot(hop.ex - hop.sx, hop.ez - hop.sz) * 0.24));
      recordDebugArc();
      phase = "turn"; phaseT = 0; phaseDur = 0.16;
      return;
    }

    if (phase === "turn") {
      const u = smoothstep(phaseT / phaseDur);
      st.yaw = wrapAngle(hop.startYaw + wrapAngle(hop.jumpYaw - hop.startYaw) * u);
      if (phaseT >= phaseDur) {
        st.yaw = hop.jumpYaw;
        phase = "crouch"; phaseT = 0; phaseDur = 0.26;
      }
      return;
    }

    if (phase === "crouch") {
      if (phaseT >= phaseDur) {
        // Spend stamina on jump launch
        if (window.KITTY_STAMINA && KITTY_STAMINA.spend) {
          const climb = Math.max(0, hop.ey - hop.sy);
          KITTY_STAMINA.spend(0.025 + climb * 0.035, "jump");
        }
        phase = "flight"; phaseT = 0; phaseDur = hop.dur;
      }
      return;
    }

    if (phase === "flight") {
      const u = clamp01(phaseT / phaseDur);
      st.x = hop.sx + (hop.ex - hop.sx) * u;
      st.z = hop.sz + (hop.ez - hop.sz) * u;
      st.y = evalArcY(hop.sy, hop.ey, hop.lift, u);
      // Gradually align yaw toward landing yaw in second half of flight
      if (u > 0.55) {
        const yw = smoothstep((u - 0.55) / 0.45);
        st.yaw = wrapAngle(hop.jumpYaw + wrapAngle(hop.landYaw - hop.jumpYaw) * yw);
      }
      if (phaseT >= phaseDur) {
        st.x = hop.ex; st.y = hop.ey; st.z = hop.ez; st.yaw = hop.landYaw;
        currentSurface = hop.toId;
        routeQueue.shift();
        phase = "land"; phaseT = 0; phaseDur = 0.22;
      }
      return;
    }

    if (phase === "land") {
      if (phaseT >= phaseDur) {
        if (routeQueue.length > 0) {
          phase = "hop_pause"; phaseT = 0; phaseDur = 0.18;
        } else {
          finishRoute();
        }
      }
      return;
    }

    if (phase === "hop_pause") {
      if (phaseT >= phaseDur) {
        beginNextHop(_routeOpts);
      }
    }
  }

  // ---- GPU part animation during crouch / flight / land (zero per-frame allocations) ----
  let _gpuFrame = null;
  const _TORSO_PIV = [0, 0.102, -0.002];
  const _HEAD_PIV = [0, 0.236, 0.072];
  const _TAIL_ROOT = [0, 0.118, -0.095];

  function applyGpu(model, nowT, poseName, data, prevFrame) {
    if (!active || phase === "walk_to_launch" || phase === "idle" || phase === "hop_pause") return prevFrame;
    const G = window.KITTY_GPU_PARTS;
    if (!G) return prevFrame;
    if (!_gpuFrame) _gpuFrame = G.makeIdentity();
    G.setIdentity(_gpuFrame);
    _gpuFrame.base = data;

    let torsoSx = 1, torsoSy = 1, torsoSz = 1, torsoRx = 0, torsoDy = 0, torsoDz = 0;
    let headDy = 0, headDz = 0, headRx = 0;
    let fpY = 0, fpZ = 0, hpY = 0, hpZ = 0;
    let tailPitch = 0, tailYaw = 0;

    if (phase === "crouch") {
      const u = clamp01(phaseT / phaseDur);
      const s = Math.sin(u * Math.PI * 0.5);
      torsoSx = 1 + 0.08 * s;
      torsoSy = 1 - 0.16 * s;
      torsoSz = 1 + 0.07 * s;
      torsoRx = 0.14 * s;
      torsoDy = -0.022 * s;
      torsoDz = -0.010 * s;
      headDy = -0.032 * s;
      headDz = 0.012 * s;
      headRx = -0.10 * s; // look up at target
      fpZ = 0.008 * s;
      hpZ = -0.010 * s;
      tailPitch = -0.22 * s;
      tailYaw = Math.sin(phaseT * 18) * 0.18 * s; // excited pre-jump tail twitch
    } else if (phase === "flight") {
      const u = clamp01(phaseT / phaseDur);
      const rise = Math.max(0, 1 - u * 2);      // 1 at launch -> 0 at apex
      const fall = Math.max(0, u * 2 - 1);      // 0 at apex -> 1 at land
      const arch = Math.sin(u * Math.PI);       // 0 -> 1 -> 0
      torsoSx = 0.94;
      torsoSy = 1 + 0.10 * arch;
      torsoSz = 1 + 0.10 * arch;
      torsoRx = -0.34 * rise + 0.28 * fall;     // pitch nose up on launch, down on descent
      torsoDy = 0.018 * arch;
      headDy = 0.015 * rise - 0.008 * fall;
      headDz = 0.014 * arch;
      headRx = -0.16 * rise + 0.10 * fall;
      // Keep paws strictly >= 0 local Y so they never hang below the swept bounding box!
      fpY = 0.045 * rise + 0.030 * arch;
      fpZ = 0.032 * rise + 0.018 * fall;
      hpY = 0.025 * arch + 0.035 * fall;
      hpZ = -0.035 * rise + 0.010 * fall;
      tailPitch = -0.35 * rise + 0.18 * fall;
      tailYaw = 0;
    } else if (phase === "land") {
      const u = clamp01(phaseT / phaseDur);
      const squash = Math.sin(u * Math.PI) * (1 - u * 0.4);
      torsoSx = 1 + 0.09 * squash;
      torsoSy = 1 - 0.15 * squash;
      torsoSz = 1 + 0.07 * squash;
      torsoDy = -0.018 * squash;
      headDy = -0.026 * squash;
      tailPitch = 0.22 * squash;
    } else if (phase === "turn") {
      const u = Math.sin(clamp01(phaseT / phaseDur) * Math.PI);
      torsoDy = -0.006 * u;
      headDy = -0.006 * u;
    }

    G.setTRS(_gpuFrame, 0, _TORSO_PIV, torsoSx, torsoSy, torsoSz, torsoRx, 0, 0, 0, torsoDy, torsoDz);
    G.setShift(_gpuFrame, 1, 0, torsoDy, torsoDz);
    G.setTRS(_gpuFrame, 2, _HEAD_PIV, 1, 1, 1, headRx, 0, 0, 0, headDy, headDz);
    G.setShift(_gpuFrame, 3, 0, fpY, fpZ);
    G.setShift(_gpuFrame, 4, 0, fpY, fpZ);
    G.setShift(_gpuFrame, 5, 0, hpY, hpZ);
    G.setShift(_gpuFrame, 6, 0, hpY, hpZ);
    _gpuFrame.tailRoot[0] = _TAIL_ROOT[0];
    _gpuFrame.tailRoot[1] = _TAIL_ROOT[1];
    _gpuFrame.tailRoot[2] = _TAIL_ROOT[2];
    _gpuFrame.tailPitch = tailPitch;
    _gpuFrame.tailYaw = tailYaw;
    return _gpuFrame;
  }

  // ---- AI target selection tied to needs, mood, rhythm & stamina ----
  function chooseAITarget(brain) {
    const needs = brain && brain.getNeeds ? brain.getNeeds() : { energy: 0.7, boredom: 0.3, affection: 0.3 };
    const mood = brain && brain.getMood ? brain.getMood() : "content";
    const stam = window.KITTY_STAMINA && KITTY_STAMINA.get ? KITTY_STAMINA.get() : 0.8;

    // If on an elevated perch and either tired of it or wanting to roam, jump down
    if (currentSurface !== "floor" && nextRng() < 0.38) {
      return "floor";
    }
    if (stam < 0.25) {
      return currentSurface !== "floor" ? "floor" : null;
    }

    const candidates = [];
    for (let i = 0; i < TARGET_IDS.length; i++) {
      const id = TARGET_IDS[i];
      if (id === currentSurface) continue;
      let w = 0.25;
      if (id === "window_sill") {
        w += needs.boredom * 1.1 + (mood === "playful" || mood === "restless" ? 0.35 : 0);
      } else if (id === "crt_top") {
        w += needs.affection * 0.9 + needs.boredom * 0.4 + (needs.energy < 0.5 ? 0.25 : 0);
      } else if (id === "desk_top_front" || id === "desk_top_back") {
        w += needs.affection * 0.85 + (needs.energy < 0.55 ? 0.3 : 0);
      } else if (id === "stool_top") {
        w += (1 - needs.energy) * 0.7 + needs.boredom * 0.35;
      } else if (id === "end_table_top") {
        w += (1 - needs.energy) * 0.6 + 0.2;
      }
      candidates.push({ id, w: Math.max(0.05, w) });
    }
    let sum = 0;
    for (let i = 0; i < candidates.length; i++) sum += candidates[i].w;
    let r = nextRng() * sum;
    for (let i = 0; i < candidates.length; i++) {
      r -= candidates[i].w;
      if (r <= 0) return candidates[i].id;
    }
    return candidates[0] ? candidates[0].id : null;
  }

  function getState() {
    return {
      active,
      phase,
      phaseT,
      phaseDur,
      currentSurface,
      currentPane,
      targetFinalId,
      routeRemaining: routeQueue.slice(),
      hop: {
        fromId: hop.fromId, toId: hop.toId,
        sx: hop.sx, sy: hop.sy, sz: hop.sz,
        ex: hop.ex, ey: hop.ey, ez: hop.ez,
        lift: hop.lift, dur: hop.dur
      }
    };
  }

  window.APT_KITTY_JUMP = {
    SURFACES,
    TARGET_IDS,
    jumpTo,
    step,
    abort,
    applyGpu,
    chooseAITarget,
    isWithinSurface,
    resolveLanding,
    testArcClear,
    isActive: function () { return active; },
    getSurface: function () { return currentSurface; },
    setSurface: function (id) { if (SURFACES[id]) currentSurface = id; },
    getPane: function () { return currentPane; },
    getState,
    getDebugArc: function () { return active ? lastHopArc : null; }
  };
})();
