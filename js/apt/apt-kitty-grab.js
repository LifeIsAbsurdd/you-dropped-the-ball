/* ==== apt-kitty-grab.js — kitten grab / carry / dangle / wriggle free / drop (ak5) ====
 * Apartment kitty TEST page only. Feel borrowed from the old cat grab (js/apt/cat-grab.js):
 * surface-following pickup target, slightly underdamped spring carry, pendulum dangle,
 * and breaking free. Limits are NEW and come from the kitten world map (apt-kitty-world.js):
 *   ceiling  y + 0.38 <= 2.975, room walls, all map solids (incl. the gap behind the CRT).
 * The dangle pose is the kitten's own pickup clip (KITTY_PICKUP_GPU, limp phase).
 * Throw is a later build: onRelease(velocity) is the hook and currently ignores velocity.
 */
(function () {
  "use strict";
  const W = window.APT_KITTY_WORLD;
  const D = function () { return window.APT_KITTY_DRAW; };
  if (!W || !window.APT_KITTY_DRAW) return;

  const CPU_POSE = new URLSearchParams(location.search).get("akcpu") === "1";
  const cpuFrame = window.KITTY_GPU_PARTS ? KITTY_GPU_PARTS.makeIdentity() : {};
  const BODY_H = 0.38;            // same height the jump ceiling rule uses
  const CEIL_MAX_Y = 2.975 - BODY_H;
  const FLOOR_Y = 0.002;
  const SPRING_OMEGA = 16, SPRING_ZETA = 0.82;   // old carry spring feel
  const DANGLE_OMEGA = 11, DANGLE_ZETA = 0.38;   // old pendulum feel
  const GRAVITY = 9.8;
  const HOLD_MIN = 4.0, HOLD_MAX = 7.0;          // wriggle-free window (s)
  const STRUGGLE_T = 0.9;
  const LIFT_T = 0.35;
  const TOUCH_PAD_PX = 10;        // finger slop around the measured body box
  const WALL_PAD = W.BASEBOARD_T || 0.032;

  const S = {
    phase: "idle",               // idle | held | struggle | fall
    px: 0, py: 0, pz: 0, vx: 0, vy: 0, vz: 0,
    tx: 0, ty: 0, tz: 0,
    dx: 0, dz: 0, dvx: 0, dvz: 0, pvx: 0, pvz: 0,
    heldT: 0, holdLimit: HOLD_MIN, struggleT: 0, liftT: 0, fallT: 0,
    pointerId: null, planeN: [0, 0, 0], planeD: 0, off: [0, 0, 0],
    landSurface: "floor", brokeFree: false, blocked: "", lastWall: null,
    radius: 0.14, ext: null, hitBox: null
  };
  const _spr = [0, 0];
  const _ray = { ox: 0, oy: 0, oz: 0, dx: 0, dy: 0, dz: 0 };
  const _hit = { x: 0, y: 0, z: 0, nx: 0, ny: 0, nz: 0, kind: "" };
  const _res = { x: 0, y: 0, z: 0, blocked: "" };
  const _land = { y: FLOOR_Y, surface: "floor" };
  const _vel = { x: 0, y: 0, z: 0 };
  const releaseHooks = [];
  // ak6: finger swipe samples (world space on the drag plane), fixed ring, no allocations
  const SW_N = 24, swT = new Float64Array(SW_N), swX = new Float64Array(SW_N), swY = new Float64Array(SW_N), swZ = new Float64Array(SW_N);
  let swCount = 0, swHead = 0;
  const _swipe = { x: 0, y: 0, z: 0, speed: 0, samples: 0 };
  function swReset() { swCount = 0; swHead = 0; }
  function swPush() {
    const i = swHead;
    swT[i] = performance.now(); swX[i] = S.tx; swY[i] = S.ty; swZ[i] = S.tz;
    swHead = (swHead + 1) % SW_N; if (swCount < SW_N) swCount++;
  }
  function swipeVelocity() {
    _swipe.x = _swipe.y = _swipe.z = _swipe.speed = 0; _swipe.samples = 0;
    if (swCount < 2) return _swipe;
    const now = performance.now();
    const li = (swHead - 1 + SW_N) % SW_N;
    if (now - swT[li] > 120) return _swipe;          // finger had stopped before letting go
    let oi = li, n = 1;
    while (n < swCount) {
      const pi = (oi - 1 + SW_N) % SW_N;
      if (swT[li] - swT[pi] > 100) break;            // last ~100 ms
      oi = pi; n++;
    }
    const dt = (swT[li] - swT[oi]) / 1000;
    if (n < 2 || dt < 0.008) return _swipe;
    _swipe.x = (swX[li] - swX[oi]) / dt; _swipe.y = (swY[li] - swY[oi]) / dt; _swipe.z = (swZ[li] - swZ[oi]) / dt;
    _swipe.speed = Math.hypot(_swipe.x, _swipe.y, _swipe.z); _swipe.samples = n;
    return _swipe;
  }

  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function smooth(x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }
  function springStep(pos, vel, target, dt, omega, zeta) {
    const x0 = pos - target;
    const wd = omega * Math.sqrt(1 - zeta * zeta);
    const e = Math.exp(-zeta * omega * dt);
    const c = Math.cos(wd * dt), s = Math.sin(wd * dt);
    _spr[0] = target + e * (x0 * c + ((vel + zeta * omega * x0) / wd) * s);
    _spr[1] = e * (vel * c - ((omega * omega * x0 + zeta * omega * vel) / wd) * s);
  }
  function st() { return APT_KITTY_DRAW.state; }

  // ---- measured body extents (model units, from the built kitten mesh) ----
  function measure() {
    if (S.ext) return S.ext;
    const M = APT_KITTY_DRAW.model;
    const d = M.data;
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const p of M.parts) {
      if (p.name === "shadows") continue;
      for (let v = p.start; v < p.start + p.count; v++) {
        const o = v * 13;
        if (d[o] < x0) x0 = d[o]; if (d[o] > x1) x1 = d[o];
        if (d[o + 1] < y0) y0 = d[o + 1]; if (d[o + 1] > y1) y1 = d[o + 1];
        if (d[o + 2] < z0) z0 = d[o + 2]; if (d[o + 2] > z1) z1 = d[o + 2];
      }
    }
    const s = st().scale || 1.08;
    S.ext = { x0, x1, y0, y1, z0, z1, scale: s,
      halfW: Math.max(-x0, x1) * s, halfD: Math.max(-z0, z1) * s, top: y1 * s };
    // horizontal clearance radius: half the larger footprint side, capped by the map's floor radius
    S.radius = clamp(Math.max(S.ext.halfW, S.ext.halfD * 0.8), 0.12, W.KITTY_RADIUS || 0.22);
    return S.ext;
  }

  // ---- camera ray (matches apt-kitty-draw buildVP: 72 deg HFOV, logical 288x512) ----
  const PROJ_SX = 1.0 / Math.tan(72 * Math.PI / 180 * 0.5);
  const PROJ_SY = PROJ_SX * (288 / 512);
  function setRay(clientX, clientY) {
    const cam = st().cam; if (!cam) return false;
    const cv = APT_KITTY_DRAW.getGL() ? APT_KITTY_DRAW.getGL().canvas : document.getElementById("c");
    const r = cv.getBoundingClientRect();
    const ndcX = ((clientX - r.left) / r.width) * 2 - 1;
    const ndcY = 1 - ((clientY - r.top) / r.height) * 2;
    const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw);
    const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
    const ax = ndcX / PROJ_SX, ay = ndcY / PROJ_SY;
    let dx = sy * cp + cy * ax + (-sy * sp) * ay;
    let dy = sp + cp * ay;
    let dz = cy * cp + (-sy) * ax + (-cy * sp) * ay;
    const l = Math.hypot(dx, dy, dz) || 1;
    _ray.ox = cam.x; _ray.oy = cam.y; _ray.oz = cam.z;
    _ray.dx = dx / l; _ray.dy = dy / l; _ray.dz = dz / l;
    return true;
  }

  function insideSolidXZ(s, x, z, pad) {
    if (s.kind === "aabb") return x >= s.xMin - pad && x <= s.xMax + pad && z >= s.zMin - pad && z <= s.zMax + pad;
    if (s.kind === "cyl") { const dx = x - s.cx, dz = z - s.cz; return dx * dx + dz * dz <= (s.r + pad) * (s.r + pad); }
    if (s.kind === "obb") {
      const dx = x - s.cx, dz = z - s.cz;
      const u = dx * s.tx + dz * s.tz, v = dx * s.nx + dz * s.nz;
      return Math.abs(u) <= s.hT + pad && Math.abs(v) <= s.hN + pad;
    }
    return false;
  }

  // Surface under the finger: nearest of floor, furniture tops, walls. Target = hit + normal * gap.
  function surfaceTarget() {
    const R = S.radius;
    let best = Infinity;
    const o = _ray, e = measure();
    function consider(t, nx, ny, nz, kind) {
      if (t > 0.01 && t < best) {
        best = t; _hit.x = o.ox + o.dx * t; _hit.y = o.oy + o.dy * t; _hit.z = o.oz + o.dz * t;
        _hit.nx = nx; _hit.ny = ny; _hit.nz = nz; _hit.kind = kind;
      }
    }
    if (o.dy < -1e-6) {
      const t = (FLOOR_Y - o.oy) / o.dy;
      const hx = o.ox + o.dx * t, hz = o.oz + o.dz * t;
      if (W.inRoom(hx, hz, 0)) consider(t, 0, 1, 0, "floor");
    }
    const solids = W.SOLIDS;
    for (let i = 0; i < solids.length; i++) {
      const s = solids[i];
      if (s.standableTop == null) continue;
      const top = s.standableTop;
      if (o.dy < -1e-6) {
        const t = (top - o.oy) / o.dy;
        if (insideSolidXZ(s, o.ox + o.dx * t, o.oz + o.dz * t, 0)) consider(t, 0, 1, 0, s.id);
      }
    }
    // walls of the room polygon
    const walls = W.WALLS || [];
    for (let i = 0; i < walls.length; i++) {
      const w = walls[i];
      const den = o.dx * w.nx + o.dz * w.nz;
      if (Math.abs(den) < 1e-6) continue;
      const t = ((w.ax - o.ox) * w.nx + (w.az - o.oz) * w.nz) / den;
      if (t <= 0.01) continue;
      const hx = o.ox + o.dx * t, hy = o.oy + o.dy * t, hz = o.oz + o.dz * t;
      if (hy < 0 || hy > 3) continue;
      const ex = w.bx - w.ax, ez = w.bz - w.az, len2 = ex * ex + ez * ez;
      const u = ((hx - w.ax) * ex + (hz - w.az) * ez) / len2;
      if (u < 0 || u > 1) continue;
      consider(t, w.nx, 0, w.nz, w.id);
    }
    if (o.dy > 1e-6) {
      const t = (3.0 - o.oy) / o.dy;
      consider(t, 0, -1, 0, "ceiling");
    }
    if (best === Infinity) return false;
    const gap = R + 0.02;
    let x = _hit.x + _hit.nx * gap, y = _hit.y + _hit.ny * gap, z = _hit.z + _hit.nz * gap;
    if (_hit.ny > 0) y = _hit.y + 0.03;                 // lifted just off the surface
    if (_hit.ny < 0) y = _hit.y - e.top - 0.02;         // hanging under the ceiling hit
    if (_hit.ny === 0) y = _hit.y - e.top * 0.55;       // held against a wall: body centered on the finger
    _hit.tx = x; _hit.ty = y; _hit.tz = z;
    return true;
  }

  // ---- limits ----
  function resolve(x, y, z) {
    const R = S.radius;
    _res.blocked = "";
    if (y < FLOOR_Y) y = FLOOR_Y;
    if (y + BODY_H > 2.975) { y = CEIL_MAX_Y; _res.blocked = "ceiling"; }
    // walls (with baseboard)
    const m = R + WALL_PAD;
    if (x < -2.05 + m) { x = -2.05 + m; _res.blocked = "wall_left"; }
    if (x > 2.05 - m) { x = 2.05 - m; _res.blocked = "wall_right"; }
    if (z < m) { z = m; _res.blocked = "wall_front"; }
    if (z > 5.45 - m) { z = 5.45 - m; _res.blocked = "wall_back"; }
    const INV = Math.SQRT1_2;
    let d = (x + 2.05 - (z - 4.25)) * INV;
    if (d < m) { const k = (m - d) * INV; x += k; z -= k; _res.blocked = "wall_diag_bl"; }
    d = (-(x - 0.85) - (z - 5.45)) * INV;
    if (d < m) { const k = (m - d) * INV; x -= k; z -= k; _res.blocked = "wall_diag_br"; }
    // solids: push the body circle out horizontally, unless it is fully above the solid top
    const yTop = y + BODY_H, yBot = y + 0.01;
    const solids = W.SOLIDS;
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < solids.length; i++) {
        const s = solids[i];
        if (!s.blocksAir) continue;
        if (yTop <= s.yMin + 0.005 || yBot >= s.yMax - 0.005) continue;
        if (s.kind === "aabb") {
          const ex0 = s.xMin - R, ex1 = s.xMax + R, ez0 = s.zMin - R, ez1 = s.zMax + R;
          if (x <= ex0 || x >= ex1 || z <= ez0 || z >= ez1) continue;
          // behind-the-furniture gaps against the left wall are too narrow: never push there
          const leftGap = s.xMin + 2.05 < 2 * R + WALL_PAD;
          const dl = leftGap ? Infinity : x - ex0, dr = ex1 - x, db = z - ez0, df = ez1 - z;
          const mn = Math.min(dl, dr, db, df);
          if (mn === dl) x = ex0; else if (mn === dr) x = ex1; else if (mn === db) z = ez0; else z = ez1;
          _res.blocked = s.id;
        } else if (s.kind === "cyl") {
          const dx = x - s.cx, dz = z - s.cz, rr = s.r + R;
          const dd = Math.hypot(dx, dz);
          if (dd < rr) { const k = dd > 1e-5 ? rr / dd : 0; if (k) { x = s.cx + dx * k; z = s.cz + dz * k; } else x = s.cx + rr; _res.blocked = s.id; }
        } else if (s.kind === "obb") {
          const dx = x - s.cx, dz = z - s.cz;
          let u = dx * s.tx + dz * s.tz, v = dx * s.nx + dz * s.nz;
          const cu = clamp(u, -s.hT, s.hT), cv = clamp(v, -s.hN, s.hN);
          const du = u - cu, dv = v - cv, dd = Math.hypot(du, dv);
          if (dd >= R) continue;
          if (dd > 1e-5) { u = cu + du / dd * R; v = cv + dv / dd * R; }
          else { // center inside: exit through nearest face
            const pu = s.hT - Math.abs(u) + R, pv = s.hN - Math.abs(v) + R;
            if (pu < pv) u = (u < 0 ? -1 : 1) * (s.hT + R); else v = (v < 0 ? -1 : 1) * (s.hN + R);
          }
          x = s.cx + u * s.tx + v * s.nx; z = s.cz + u * s.tz + v * s.nz;
          _res.blocked = s.id;
        }
      }
    }
    _res.x = x; _res.y = y; _res.z = z;
    return _res;
  }

  // ---- landing surface below a point ----
  function surfaceBelow(x, z, y) {
    _land.y = FLOOR_Y; _land.surface = "floor";
    const solids = W.SOLIDS;
    for (let i = 0; i < solids.length; i++) {
      const s = solids[i];
      if (s.standableTop == null) continue;
      const top = s.standableTop;
      if (top > y + 0.02 || top <= _land.y) continue;
      if (!insideSolidXZ(s, x, z, -0.04)) continue;
      _land.y = top; _land.surface = s.id;
    }
    return _land;
  }
  function jumpSurfaceFor(id, x, z) {
    const J = window.APT_KITTY_JUMP;
    if (id === "floor") return "floor";
    if (id === "desk") return z < 2.8 ? "desk_top_front" : "desk_top_back";
    if (id === "stool") return "stool_top";
    if (id === "crt_monitor" || id === "pc_chassis") return id === "crt_monitor" ? "crt_top" : (z < 2.8 ? "desk_top_front" : "desk_top_back");
    if (id === "end_table") return "end_table_top";
    if (id === "window_sill") return "window_sill";
    return "floor";
  }

  // ---- AI pause ----
  function pauseAI() {
    if (window.APT_KITTY_WINDOW && APT_KITTY_WINDOW.isActive()) APT_KITTY_WINDOW.stop();
    if (window.APT_KITTY_JUMP && APT_KITTY_JUMP.isActive()) APT_KITTY_JUMP.abort();
    if (window.APT_KITTY_MOVE) APT_KITTY_MOVE.stop();
    if (window.AK && AK.play) AK.play("stand", { holdSec: 600 });
  }
  function wrapBusy(obj, name) {
    if (!obj || typeof obj[name] !== "function" || obj[name]._grabWrapped) return;
    const orig = obj[name];
    const w = function () { if (S.phase !== "idle") return false; return orig.apply(this, arguments); };
    w._grabWrapped = true;
    obj[name] = w;
  }
  function installGuards() {
    wrapBusy(window.APT_KITTY_MOVE, "step");
    wrapBusy(window.APT_KITTY_MOVE, "goTo");
    wrapBusy(window.APT_KITTY_MOVE, "startAIWalk");
    wrapBusy(window.APT_KITTY_JUMP, "step");
    wrapBusy(window.APT_KITTY_JUMP, "jumpTo");
    wrapBusy(window.APT_KITTY_WINDOW, "step");
    wrapBusy(window.APT_KITTY_WINDOW, "start");
  }

  function beginHold() {
    const s = st();
    pauseAI();
    S.phase = "held";
    S.px = s.x; S.py = s.y; S.pz = s.z;
    S.vx = S.vy = S.vz = 0;
    S.heldT = 0; S.struggleT = 0; S.liftT = 0; S.brokeFree = false;
    S.holdLimit = HOLD_MIN + Math.random() * (HOLD_MAX - HOLD_MIN);
    S.dx = S.dz = S.dvx = S.dvz = 0;
    swReset(); swPush();
    // pickup: rise a little off the surface right away
    const lb = surfaceBelow(s.x, s.z, s.y);
    S.tx = s.x; S.tz = s.z; S.ty = Math.max(s.y, lb.y) + 0.22;
  }

  function release(velocity, brokeFree) {
    if (S.phase !== "held" && S.phase !== "struggle") return false;
    // ak6: hooks get the finger swipe velocity (explicit velocity wins, e.g. AK.throwTest)
    const sw = velocity || (brokeFree ? _vel : swipeVelocity());
    if (brokeFree && !velocity) { _vel.x = _vel.y = _vel.z = 0; }
    let taken = false;
    for (let i = 0; i < releaseHooks.length; i++) {
      try { if (releaseHooks[i](sw, { brokeFree: !!brokeFree }) === true) taken = true; } catch (e) {}
    }
    if (taken) { S.phase = "thrown"; S.pointerId = null; return true; } // ak6: throw module owns the kitten
    // ak5: velocity ignored (throw comes later) -> simple gravity drop
    S.phase = "fall";
    S.vy = Math.min(0, S.vy * 0.2); S.vx *= 0.2; S.vz *= 0.2;
    S.fallT = 0; S.brokeFree = !!brokeFree;
    S.pointerId = null;
    return true;
  }

  function land() {
    const s = st();
    const lb = surfaceBelow(S.px, S.pz, S.py + 0.05);
    let x = S.px, z = S.pz;
    if (lb.surface === "floor" && !W.isFloorClear(x, z, W.KITTY_RADIUS)) {
      const n = W.nearestClearFloor(x, z, W.KITTY_RADIUS);
      x = n.x; z = n.z;
    }
    s.x = x; s.y = lb.y; s.z = z;
    S.phase = "idle";
    S.landSurface = lb.surface;
    if (window.APT_KITTY_JUMP && APT_KITTY_JUMP.setSurface) {
      const js = jumpSurfaceFor(lb.surface, x, z);
      APT_KITTY_JUMP.setSurface(js);
      if (js === "window_sill" && APT_KITTY_JUMP.setPane) APT_KITTY_JUMP.setPane(z < 3.24 ? "front" : "back");
    }
    if (window.AK && AK.play) AK.play("stand", { holdSec: 0.6 });
    if (window.AK && AK.resumeAI) setTimeout(function () { if (S.phase === "idle" && window.AK) AK.resumeAI(); }, 700);
  }

  function stepCarry(dt) {
    springStep(S.px, S.vx, S.tx, dt, SPRING_OMEGA, SPRING_ZETA); let nx = _spr[0], nvx = _spr[1];
    springStep(S.py, S.vy, S.ty, dt, SPRING_OMEGA, SPRING_ZETA); let ny = _spr[0], nvy = _spr[1];
    springStep(S.pz, S.vz, S.tz, dt, SPRING_OMEGA, SPRING_ZETA); let nz = _spr[0], nvz = _spr[1];
    // swept: substeps so a fast spring never tunnels through a solid
    const dist = Math.hypot(nx - S.px, ny - S.py, nz - S.pz);
    const n = Math.max(1, Math.ceil(dist / 0.04));
    let cx = S.px, cy = S.py, cz = S.pz, blocked = "";
    for (let i = 1; i <= n; i++) {
      const r = resolve(S.px + (nx - S.px) * i / n, S.py + (ny - S.py) * i / n, S.pz + (nz - S.pz) * i / n);
      cx = r.x; cy = r.y; cz = r.z; if (r.blocked) blocked = r.blocked;
    }
    S.vx = nvx; S.vy = nvy; S.vz = nvz;
    if (blocked) {
      if (Math.abs(cx - nx) > 1e-4) S.vx = 0;
      if (Math.abs(cy - ny) > 1e-4) S.vy = 0;
      if (Math.abs(cz - nz) > 1e-4) S.vz = 0;
    }
    const ax = (S.vx - S.pvx) / dt, az = (S.vz - S.pvz) / dt;
    S.pvx = S.vx; S.pvz = S.vz;
    S.px = cx; S.py = cy; S.pz = cz;
    S.blocked = blocked;
    // pendulum dangle driven by carry acceleration, plus a slow idle sway
    const driveZ = clamp(-ax * 0.012, -1.2, 1.2), driveX = clamp(-az * 0.012, -1.2, 1.2);
    springStep(S.dz, S.dvz, driveX, dt, DANGLE_OMEGA, DANGLE_ZETA); S.dz = _spr[0]; S.dvz = _spr[1];
    springStep(S.dx, S.dvx, driveZ, dt, DANGLE_OMEGA, DANGLE_ZETA); S.dx = _spr[0]; S.dvx = _spr[1];
    const s = st();
    s.x = S.px; s.y = S.py; s.z = S.pz;
  }

  function step(dtReal, wall) {
    if (S.phase === "idle" || S.phase === "thrown") return;
    const dt = clamp(dtReal || 0.016, 0.001, 0.05);
    const s = st();
    if (S.phase === "held" || S.phase === "struggle") {
      S.heldT += dt;
      S.liftT += dt;
      // keep AI from moving the body
      if (window.APT_KITTY_MOVE && APT_KITTY_MOVE.isMoving()) APT_KITTY_MOVE.stop();
      stepCarry(dt);
      if (S.phase === "held" && S.heldT > S.holdLimit) { S.phase = "struggle"; S.struggleT = 0; }
      else if (S.phase === "struggle") {
        S.struggleT += dt;
        if (S.struggleT >= STRUGGLE_T) release(null, true);
      }
    } else if (S.phase === "fall") {
      S.fallT += dt;
      S.vy -= GRAVITY * dt;
      let ny = S.py + S.vy * dt;
      const lb = surfaceBelow(S.px, S.pz, S.py);
      if (ny <= lb.y) { S.py = lb.y; land(); return; }
      S.py = ny;
      s.x = S.px; s.y = S.py; s.z = S.pz;
    }
  }

  // ---- pose: kitten pickup clip ----
  function poseTime() {
    if (S.phase === "held") {
      // lift 0.30 -> 0.70, then settle into limp dangle (~2.3)
      return 0.30 + Math.min(2.0, S.liftT * (2.0 / 1.2));
    }
    if (S.phase === "struggle") return 1.0 + 0.3 * Math.sin(S.struggleT * 18);  // paddle phase
    if (S.phase === "fall") return 2.4;
    return null;
  }

  // ak5b: the dangle is the kitten's own pickup clip (KITTY_PICKUP_GPU), the same call
  // kitty-test.html makes: applyGpu(model, t, "stand", data, {seed:2, view}).
  // The kitten is built from separate floating pieces (head, body, paws, tail with gaps),
  // and the pickup clip keeps those same gaps, on kitty-test.html as well as here.
  // On top of the clip, the carry pendulum swings the whole kitten about the scruff,
  // and the tail swings a bit extra so legs and tail trail the swing.
  const swingFrame = window.KITTY_GPU_PARTS ? KITTY_GPU_PARTS.makeIdentity() : null;
  const swingN = new Float32Array(9);
  const SCRUFF_D = [0, 0.30, 0.06];
  function mul3(out, a, b) { // column-major 3x3
    for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++)
      out[c * 3 + r] = a[r] * b[c * 3] + a[3 + r] * b[c * 3 + 1] + a[6 + r] * b[c * 3 + 2];
  }
  const _r3 = new Float32Array(9), _t3 = new Float32Array(9);
  function swingAll(f, pitch, roll, px, py, pz) {
    const cp = Math.cos(pitch), sp = Math.sin(pitch), cr = Math.cos(roll), sr = Math.sin(roll);
    // R = Rz(roll) * Rx(pitch)
    const R = [cr, sr, 0, -sr * cp, cr * cp, sp, sr * sp, -cr * sp, cp];
    for (let p = 0; p < 8; p++) {
      const m = p * 16, M = f.mats;
      // rotation part
      for (let c = 0; c < 3; c++) {
        const a0 = M[m + c * 4], a1 = M[m + c * 4 + 1], a2 = M[m + c * 4 + 2];
        for (let r = 0; r < 3; r++) M[m + c * 4 + r] = R[r] * a0 + R[3 + r] * a1 + R[6 + r] * a2;
      }
      const tx = M[m + 12] - px, ty = M[m + 13] - py, tz = M[m + 14] - pz;
      M[m + 12] = px + R[0] * tx + R[3] * ty + R[6] * tz;
      M[m + 13] = py + R[1] * tx + R[4] * ty + R[7] * tz;
      M[m + 14] = pz + R[2] * tx + R[5] * ty + R[8] * tz;
      const n = p * 9, N = f.norms;
      for (let i = 0; i < 9; i++) _t3[i] = N[n + i];
      for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++)
        N[n + c * 3 + r] = R[r] * _t3[c * 3] + R[3 + r] * _t3[c * 3 + 1] + R[6 + r] * _t3[c * 3 + 2];
    }
  }
  function applyPose(M, gpuFrame, data, gpuOn, view) {
    if (S.phase === "idle" || !gpuOn || !window.KITTY_PICKUP_GPU || !swingFrame) return null;
    let pt = poseTime();
    if (pt == null) return null;
    let w = 1;
    if (S.phase === "fall") w = 1 - smooth(S.fallT / 0.25);
    if (w <= 0.001) return null;
    if (S.phase === "fall") pt = 2.4;
    const f = KITTY_PICKUP_GPU.applyGpu(M, pt, "stand", data, { seed: 2, view: view });
    if (!f) return null;
    // pendulum: body trails the carry motion; idle sway keeps it alive when still
    const t = S.heldT;
    let pitch = clamp(S.dz, -0.6, 0.6) * 0.55;
    let roll = clamp(S.dx, -0.6, 0.6) * 0.55;
    if (S.phase === "struggle") {
      pitch += 0.10 * Math.sin(S.struggleT * 22);
      roll += 0.20 * Math.sin(S.struggleT * 17);
    } else {
      pitch += 0.035 * Math.sin(t * 2.6);
      roll += 0.05 * Math.sin(t * 2.1);
    }
    // scruff point: top of the lifted head in the clip (head rises with the clip)
    swingAll(f, pitch * w, roll * w, SCRUFF_D[0], SCRUFF_D[1] + 0.42, SCRUFF_D[2]);
    // tail trails the swing a little more
    f.tailRoll = (f.tailRoll || 0) + roll * 0.6 * w;
    f.tailPitch = (f.tailPitch || 0) + pitch * 0.5 * w;
    return f;
  }

  // ---- hit box ----
  function projectBodyBox() {
    const s = st(); const cam = s.cam; if (!cam) return null;
    const e = measure();
    const gl = APT_KITTY_DRAW.getGL(); const cv = gl ? gl.canvas : document.getElementById("c");
    const r = cv.getBoundingClientRect();
    const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
    const fx = sy * cp, fy = sp, fz = cy * cp, rx = cy, rz = -sy, ux = -sy * sp, uy = cp, uz = -cy * sp;
    const ky = Math.cos(s.yaw), kyy = Math.sin(s.yaw), sc = s.scale;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (let i = 0; i < 8; i++) {
      const lx = (i & 1 ? e.x1 : e.x0) * sc, ly = (i & 2 ? e.y1 : e.y0) * sc, lz = (i & 4 ? e.z1 : e.z0) * sc;
      const wx = s.x + ky * lx + kyy * lz, wy = s.y + ly, wz = s.z - kyy * lx + ky * lz;
      const vx = (wx - cam.x) * rx + (wz - cam.z) * rz;
      const vy = (wx - cam.x) * ux + (wy - cam.y) * uy + (wz - cam.z) * uz;
      const vz = (wx - cam.x) * fx + (wy - cam.y) * fy + (wz - cam.z) * fz;
      if (vz <= 0.01) return null;
      const sx = r.left + (vx / vz * PROJ_SX * 0.5 + 0.5) * r.width;
      const syy = r.top + (0.5 - vy / vz * PROJ_SY * 0.5) * r.height;
      if (sx < minX) minX = sx; if (sx > maxX) maxX = sx; if (syy < minY) minY = syy; if (syy > maxY) maxY = syy;
    }
    S.hitBox = { minX, minY, maxX, maxY };
    return S.hitBox;
  }
  function hitTest(cx, cy) {
    const b = projectBodyBox(); if (!b) return false;
    return cx >= b.minX - TOUCH_PAD_PX && cx <= b.maxX + TOUCH_PAD_PX && cy >= b.minY - TOUCH_PAD_PX && cy <= b.maxY + TOUCH_PAD_PX;
  }

  // ---- pointer: drag on a plane facing the camera through the kitten ----
  function setDragPlane() {
    const cam = st().cam;
    const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
    S.planeN[0] = sy * cp; S.planeN[1] = sp; S.planeN[2] = cy * cp;
    S.planeD = S.planeN[0] * S.px + S.planeN[1] * (S.py + 0.18) + S.planeN[2] * S.pz;
  }
  function dragTo(cx, cy) {
    if (!setRay(cx, cy)) return;
    const n = S.planeN;
    const den = _ray.dx * n[0] + _ray.dy * n[1] + _ray.dz * n[2];
    if (Math.abs(den) < 1e-5) return;
    const t = (S.planeD - (_ray.ox * n[0] + _ray.oy * n[1] + _ray.oz * n[2])) / den;
    if (t <= 0) return;
    S.tx = _ray.ox + _ray.dx * t + S.off[0];
    S.ty = _ray.oy + _ray.dy * t + S.off[1] - 0.18;
    S.tz = _ray.oz + _ray.dz * t + S.off[2];
    swPush();
  }

  function onDown(ev) {
    if (S.phase !== "idle" || !st().visible) return;
    if (ev.pointerType === "mouse" && ev.button !== 0) return;
    if (!hitTest(ev.clientX, ev.clientY)) return;
    ev.stopImmediatePropagation(); ev.preventDefault();
    beginHold();
    S.pointerId = ev.pointerId;
    setDragPlane();
    // surface-following pickup: start from the surface under the finger, then follow the drag plane
    if (setRay(ev.clientX, ev.clientY) && surfaceTarget()) {
      S.tx = _hit.tx; S.ty = Math.max(_hit.ty, S.py + 0.12); S.tz = _hit.tz;
    }
    const n = S.planeN;
    // remember offset between finger ray hit on plane and body, so it doesn't snap
    const den = _ray.dx * n[0] + _ray.dy * n[1] + _ray.dz * n[2];
    if (Math.abs(den) > 1e-5) {
      const t = (S.planeD - (_ray.ox * n[0] + _ray.oy * n[1] + _ray.oz * n[2])) / den;
      S.off[0] = S.tx - (_ray.ox + _ray.dx * t);
      S.off[1] = (S.ty + 0.18) - (_ray.oy + _ray.dy * t);
      S.off[2] = S.tz - (_ray.oz + _ray.dz * t);
    }
    try { ev.target.setPointerCapture && ev.target.setPointerCapture(ev.pointerId); } catch (e) {}
  }
  function onMove(ev) {
    if (S.pointerId == null || ev.pointerId !== S.pointerId) return;
    if (S.phase !== "held" && S.phase !== "struggle") return;
    ev.stopImmediatePropagation();
    dragTo(ev.clientX, ev.clientY);
  }
  function onUp(ev) {
    if (S.pointerId == null || ev.pointerId !== S.pointerId) return;
    ev.stopImmediatePropagation();
    release(null, false);
  }
  function installInput() {
    const cv = document.getElementById("c") || window;
    cv.addEventListener("pointerdown", onDown, { capture: true, passive: false });
    window.addEventListener("pointermove", onMove, { capture: true, passive: false });
    window.addEventListener("pointerup", onUp, { capture: true });
    window.addEventListener("pointercancel", onUp, { capture: true });
  }

  // ---- frame driver: wrap renderKitty (outermost) and store nothing per frame ----
  function wrapRender() {
    const orig = window.renderKitty;
    if (!orig || orig._grabWrapped) return;
    const w = function (opts) {
      const wall = performance.now() / 1000;
      const dt = S.lastWall == null ? 0 : wall - S.lastWall;
      S.lastWall = wall;
      if (opts && opts.cam) st().cam = opts.cam;
      if (S.phase !== "idle") step(dt, wall);
      const r = orig.apply(this, arguments);
      if (S.phase !== "idle" && S.phase !== "thrown") { const s = st(); s.x = S.px; s.y = S.py; s.z = S.pz; }
      return r;
    };
    w._grabWrapped = true;
    window.renderKitty = w;
  }

  installGuards();
  installInput();
  wrapRender();

  const api = {
    state: function () {
      return { phase: S.phase, x: S.px, y: S.py, z: S.pz, tx: S.tx, ty: S.ty, tz: S.tz, heldT: S.heldT,
        holdLimit: S.holdLimit, blocked: S.blocked, brokeFree: S.brokeFree, landSurface: S.landSurface,
        dangle: { x: S.dx, z: S.dz }, radius: S.radius, ceilMaxY: CEIL_MAX_Y };
    },
    poseTime: poseTime,
    isBusy: function () { return S.phase !== "idle"; },
    onRelease: function (fn) { if (typeof fn === "function") releaseHooks.push(fn); },
    measure: measure,
    hitBox: projectBodyBox,
    hitTest: hitTest,
    grabAt: function (x, y, z) {
      if (S.phase !== "idle") return false;
      beginHold();
      if (x != null) { S.tx = x; S.ty = y != null ? y : S.ty; S.tz = z != null ? z : S.tz; }
      return true;
    },
    moveTo: function (x, y, z) {
      if (S.phase !== "held" && S.phase !== "struggle") return false;
      if (x != null) S.tx = x; if (y != null) S.ty = y; if (z != null) S.tz = z;
      return true;
    },
    release: function (v) { return release(v || null, false); },
    setHoldLimit: function (t) { S.holdLimit = t; },
    // ak6: throw module hands the kitten back after it lands
    endThrow: function () { if (S.phase === "thrown") S.phase = "idle"; },
    isThrown: function () { return S.phase === "thrown"; }
  };
  api.applyPose = applyPose;
  window.APT_KITTY_GRAB = api;
  if (window.AK) {
    AK.grabTest = api.grabAt;
    AK.grabMoveTest = api.moveTo;
    AK.releaseTest = function () { return api.release(null); };
    AK.grabState = api.state;
    AK.grabHitBox = projectBodyBox;
    // ak5b test-only: advance grab time in 0.05 s steps (software renderer runs ~2 fps and clamps dt)
    AK.grabAdvanceTest = function (sec) {
      let left = Math.max(0, Number(sec) || 0);
      let guard = 0;
      while (left > 1e-9 && S.phase !== "idle" && guard++ < 20000) {
        const dt = Math.min(0.05, left);
        step(dt, 0);
        left -= dt;
      }
      const s = st();
      if (S.phase !== "idle") { s.x = S.px; s.y = S.py; s.z = S.pz; }
      return api.state();
    };
  }
})();
