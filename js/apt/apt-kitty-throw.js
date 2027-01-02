/* ==== apt-kitty-throw.js — kitten throw on the apartment kitty TEST page (ak6) ====
 * Built fresh for the kitten. Release speed comes from the finger swipe (apt-kitty-grab.js
 * tracks the last ~100 ms of drag on the drag plane and passes it to onRelease hooks).
 * A gentle release (slow swipe, or wriggling free) is left to the grab's normal drop.
 * A real throw: gravity arc, sub-stepped swept collision against walls, ceiling, floor and
 * every world-map solid (radius 0.206 m, body height 0.38 m), damped bounces off walls,
 * ceiling and furniture sides, landing feet-down on the floor or a furniture top, a brief
 * settle, then the jump module is told the surface and the AI resumes.
 * In flight the kitten uses the pickup clip's limp/paddle pose and rights itself feet-first.
 */
(function () {
  "use strict";
  const W = window.APT_KITTY_WORLD;
  const G = window.APT_KITTY_GRAB;
  if (!W || !G || !window.APT_KITTY_DRAW) return;

  const GRAVITY = 9.8;
  const R = 0.206;                 // kitten collision radius (m)
  const BODY_H = 0.38;
  const CEIL_MAX_Y = 2.975 - BODY_H;
  const FLOOR_Y = 0.002;
  const WALL_PAD = W.BASEBOARD_T || 0.032;
  const GENTLE_SPEED = 0.6;        // m/s: at or below this the release is the normal drop
  const MAX_SPEED = 5.0;           // m/s cap so a flick can't launch it absurdly
  const REST_SIDE = 0.22;          // bounce off walls / furniture sides (kittens don't bounce much)
  const SIDE_KEEP = 0.55;          // tangential speed kept on a side hit
  const REST_CEIL = 0.15;
  const SUB_LEN = 0.035;           // max travel per collision sub-step (m)
  const SETTLE_T = 0.45;

  const T = {
    phase: "idle",                 // idle | flight | settle
    px: 0, py: 0, pz: 0, vx: 0, vy: 0, vz: 0,
    t: 0, settleT: 0, spin: 0, spinV: 0, tilt: 0,
    bounces: 0, hits: "", landSurface: "floor", landX: 0, landZ: 0,
    startX: 0, startY: 0, startZ: 0, v0x: 0, v0y: 0, v0z: 0, maxY: 0,
    gentle: 0, throws: 0, lastWall: null, frozen: false
  };
  const _res = { x: 0, y: 0, z: 0, nx: 0, nz: 0, hit: "", ceil: false, under: false };
  const _land = { y: FLOOR_Y, surface: "floor" };

  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function st() { return APT_KITTY_DRAW.state; }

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

  // Highest surface the feet can land on below (or at) height y at (x, z).
  function surfaceBelow(x, z, y) {
    _land.y = FLOOR_Y; _land.surface = "floor";
    const solids = W.SOLIDS;
    for (let i = 0; i < solids.length; i++) {
      const s = solids[i];
      if (s.standableTop == null) continue;
      const top = s.standableTop;
      if (top > y + 0.02 || top <= _land.y) continue;
      if (!insideSolidXZ(s, x, z, -0.03)) continue;
      _land.y = top; _land.surface = s.id;
    }
    return _land;
  }
  function jumpSurfaceFor(id, z) {
    if (id === "floor") return "floor";
    if (id === "desk") return z < 2.8 ? "desk_top_front" : "desk_top_back";
    if (id === "stool") return "stool_top";
    if (id === "crt_monitor") return "crt_top";
    if (id === "pc_chassis") return z < 2.8 ? "desk_top_front" : "desk_top_back";
    if (id === "end_table") return "end_table_top";
    if (id === "window_sill") return "window_sill";
    return "floor";
  }

  // Push the body out of walls, ceiling and solids. Records the push normal for the bounce.
  function resolve(x, y, z) {
    const o = _res;
    o.hit = ""; o.nx = 0; o.nz = 0; o.ceil = false; o.under = false;
    const bx = x, bz = z;
    if (y < FLOOR_Y) y = FLOOR_Y;
    if (y > CEIL_MAX_Y) { y = CEIL_MAX_Y; o.ceil = true; o.hit = "ceiling"; }
    const m = R + WALL_PAD;
    if (x < -2.05 + m) { x = -2.05 + m; o.hit = "wall_left"; }
    if (x > 2.05 - m) { x = 2.05 - m; o.hit = "wall_right"; }
    if (z < m) { z = m; o.hit = "wall_front"; }
    if (z > 5.45 - m) { z = 5.45 - m; o.hit = "wall_back"; }
    const INV = Math.SQRT1_2;
    let d = (x + 2.05 - (z - 4.25)) * INV;
    if (d < m) { const k = (m - d) * INV; x += k; z -= k; o.hit = "wall_diag_bl"; }
    d = (-(x - 0.85) - (z - 5.45)) * INV;
    if (d < m) { const k = (m - d) * INV; x -= k; z -= k; o.hit = "wall_diag_br"; }
    const yTop = y + BODY_H, yBot = y + 0.01;
    const solids = W.SOLIDS;
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < solids.length; i++) {
        const s = solids[i];
        if (!s.blocksAir) continue;
        if (yTop <= s.yMin + 0.005) continue;
        if (yBot >= s.yMax - 0.005) continue;
        // head hits the underside of a raised solid (shelf, bulb): push down instead of sideways
        if (s.yMin > 0.3 && y < s.yMin && yTop > s.yMin && yTop - s.yMin < 0.12 && insideSolidXZ(s, x, z, 0)) {
          y = s.yMin - BODY_H; o.under = true; o.hit = s.id; continue;
        }
        if (s.kind === "aabb") {
          const ex0 = s.xMin - R, ex1 = s.xMax + R, ez0 = s.zMin - R, ez1 = s.zMax + R;
          if (x <= ex0 || x >= ex1 || z <= ez0 || z >= ez1) continue;
          // gaps between furniture and the left wall are too narrow: never push in there
          const leftGap = s.xMin + 2.05 < 2 * R + WALL_PAD;
          const dl = leftGap ? Infinity : x - ex0, dr = ex1 - x, db = z - ez0, df = ez1 - z;
          const mn = Math.min(dl, dr, db, df);
          if (mn === dl) x = ex0; else if (mn === dr) x = ex1; else if (mn === db) z = ez0; else z = ez1;
          o.hit = s.id;
        } else if (s.kind === "cyl") {
          const dx = x - s.cx, dz = z - s.cz, rr = s.r + R;
          const dd = Math.hypot(dx, dz);
          if (dd < rr) { const k = dd > 1e-5 ? rr / dd : 0; if (k) { x = s.cx + dx * k; z = s.cz + dz * k; } else x = s.cx + rr; o.hit = s.id; }
        } else if (s.kind === "obb") {
          const dx = x - s.cx, dz = z - s.cz;
          let u = dx * s.tx + dz * s.tz, v = dx * s.nx + dz * s.nz;
          const cu = clamp(u, -s.hT, s.hT), cv = clamp(v, -s.hN, s.hN);
          const du = u - cu, dv = v - cv, dd = Math.hypot(du, dv);
          if (dd >= R) continue;
          if (dd > 1e-5) { u = cu + du / dd * R; v = cv + dv / dd * R; }
          else {
            const pu = s.hT - Math.abs(u) + R, pv = s.hN - Math.abs(v) + R;
            if (pu < pv) u = (u < 0 ? -1 : 1) * (s.hT + R); else v = (v < 0 ? -1 : 1) * (s.hN + R);
          }
          x = s.cx + u * s.tx + v * s.nx; z = s.cz + u * s.tz + v * s.nz;
          o.hit = s.id;
        }
      }
    }
    o.x = x; o.y = y; o.z = z;
    const pl = Math.hypot(x - bx, z - bz);
    if (pl > 1e-6) { o.nx = (x - bx) / pl; o.nz = (z - bz) / pl; }
    return o;
  }

  function noteHit(id) {
    T.bounces++;
    if (T.hits.length < 120) T.hits += (T.hits ? "," : "") + id;
  }

  function sideBounce(nx, nz) {
    const vn = T.vx * nx + T.vz * nz;
    if (vn < 0) { T.vx -= (1 + REST_SIDE) * vn * nx; T.vz -= (1 + REST_SIDE) * vn * nz; }
    T.vx *= SIDE_KEEP; T.vz *= SIDE_KEEP;
    T.vy *= 0.85;
  }

  // One small piece of the flight. Returns true if the kitten landed.
  function substep(h) {
    T.vy -= GRAVITY * h;
    const py = T.py;
    const nx = T.px + T.vx * h, ny = py + T.vy * h, nz = T.pz + T.vz * h;
    // landing: falling onto the floor or a furniture top under the feet
    if (T.vy <= 0) {
      const lb = surfaceBelow(nx, nz, py);
      if (py >= lb.y - 0.012 && ny <= lb.y + 0.004) {
        T.px = nx; T.pz = nz; T.py = lb.y;
        T.landSurface = lb.surface;
        return true;
      }
    }
    const r = resolve(nx, ny, nz);
    T.px = r.x; T.py = r.y; T.pz = r.z;
    if (r.ceil || r.under) {
      if (T.vy > 0) T.vy = -T.vy * REST_CEIL;
      T.vx *= 0.7; T.vz *= 0.7;
      noteHit(r.ceil ? "ceiling" : r.hit);
    }
    if (r.nx !== 0 || r.nz !== 0) {
      sideBounce(r.nx, r.nz);
      noteHit(r.hit || "side");
    } else if (r.hit && !r.ceil && !r.under && (Math.abs(r.x - nx) > 1e-6 || Math.abs(r.z - nz) > 1e-6)) {
      T.vx *= 0.4; T.vz *= 0.4; noteHit(r.hit);
    }
    // floor safety (only reached if the landing test did not catch it)
    if (T.py <= FLOOR_Y + 1e-4 && T.vy < 0) {
      const lb = surfaceBelow(T.px, T.pz, T.py + 0.05);
      T.py = lb.y; T.landSurface = lb.surface;
      return true;
    }
    if (T.py > T.maxY) T.maxY = T.py;
    return false;
  }

  function beginSettle() {
    T.phase = "settle"; T.settleT = 0;
    T.vx = T.vy = T.vz = 0;
    let x = T.px, z = T.pz;
    if (T.landSurface === "floor" && !W.isFloorClear(x, z, W.KITTY_RADIUS)) {
      const n = W.nearestClearFloor(x, z, W.KITTY_RADIUS);
      x = n.x; z = n.z;
    }
    // never settle inside anything: final push-out
    const r = resolve(x, T.py, z);
    T.px = r.x; T.pz = r.z;
    T.landX = T.px; T.landZ = T.pz;
    T.spin = 0;
    const s = st();
    s.x = T.px; s.y = T.py; s.z = T.pz;
    if (window.AK && AK.play) AK.play("stand", { holdSec: 1.2 });
  }

  function finish() {
    const s = st();
    s.x = T.px; s.y = T.py; s.z = T.pz;
    T.phase = "idle";
    if (G.endThrow) G.endThrow();
    const J = window.APT_KITTY_JUMP;
    if (J && J.setSurface) {
      const js = jumpSurfaceFor(T.landSurface, T.pz);
      J.setSurface(js);
      if (js === "window_sill" && J.setPane) J.setPane(T.pz < 3.24 ? "front" : "back");
    }
    if (window.AK && AK.play) AK.play("stand", { holdSec: 0.6 });
    if (window.AK && AK.resumeAI) setTimeout(function () { if (T.phase === "idle" && window.AK) AK.resumeAI(); }, 700);
  }

  function stepFlight(dt) {
    const speed = Math.hypot(T.vx, T.vy, T.vz);
    const n = Math.max(1, Math.min(64, Math.ceil(speed * dt / SUB_LEN) + 1));
    const h = dt / n;
    for (let i = 0; i < n; i++) {
      if (substep(h)) { beginSettle(); return; }
    }
    T.t += dt;
    // righting reflex: tumble from the throw fades out, and fades fully as it nears landing
    T.spin += T.spinV * dt;
    T.spinV *= Math.exp(-2.2 * dt);
    const lb = surfaceBelow(T.px, T.pz, T.py);
    const near = clamp((T.py - lb.y) / 0.45, 0, 1);
    const early = clamp(T.t / 0.12, 0, 1);
    T.tilt = Math.sin(T.spin) * 0.55 * near * early;
    if (T.t > 6) { // safety: never fly forever
      T.landSurface = lb.surface; T.py = lb.y; beginSettle(); return;
    }
    const s = st();
    s.x = T.px; s.y = T.py; s.z = T.pz;
  }

  function step(dtReal, fromTest) {
    if (T.phase === "idle" || (T.frozen && !fromTest)) return;
    const dt = clamp(dtReal || 0.016, 0.001, 0.05);
    if (T.phase === "flight") stepFlight(dt);
    else if (T.phase === "settle") {
      T.settleT += dt;
      const s = st();
      s.x = T.px; s.y = T.py; s.z = T.pz;
      if (T.settleT >= SETTLE_T) finish();
    }
  }

  // Start a throw from the current kitten position. Returns false if the release is gentle.
  function startThrow(v) {
    const vx = v && isFinite(v.x) ? v.x : 0, vy = v && isFinite(v.y) ? v.y : 0, vz = v && isFinite(v.z) ? v.z : 0;
    let sp = Math.hypot(vx, vy, vz);
    if (sp <= GENTLE_SPEED) { T.gentle++; return false; }
    const k = sp > MAX_SPEED ? MAX_SPEED / sp : 1;
    const s = st();
    T.phase = "flight"; T.t = 0; T.landSurface = "floor"; T.bounces = 0; T.hits = ""; T.settleT = 0;
    T.px = s.x; T.py = s.y; T.pz = s.z;
    T.startX = s.x; T.startY = s.y; T.startZ = s.z; T.maxY = s.y;
    T.vx = vx * k; T.vy = vy * k; T.vz = vz * k;
    T.v0x = T.vx; T.v0y = T.vy; T.v0z = T.vz;
    T.spin = 0; T.spinV = clamp(Math.hypot(T.vx, T.vz) * 1.6, 0, 7) * (T.vx + T.vz >= 0 ? 1 : -1);
    T.tilt = 0; T.throws++;
    if (window.APT_KITTY_MOVE && APT_KITTY_MOVE.isMoving()) APT_KITTY_MOVE.stop();
    // start clear of anything
    const r = resolve(T.px, T.py, T.pz);
    T.px = r.x; T.py = r.y; T.pz = r.z;
    return true;
  }

  G.onRelease(function (v, info) {
    if (info && info.brokeFree) return false;
    if (T.phase !== "idle") return false;
    return startThrow(v);
  });

  // ---- pose: pickup clip limp/paddle in flight, with the righting tilt ----
  const swingFrame = window.KITTY_GPU_PARTS ? KITTY_GPU_PARTS.makeIdentity() : null;
  function tiltAll(f, roll, px, py, pz) {
    const cr = Math.cos(roll), sr = Math.sin(roll);
    for (let p = 0; p < 8; p++) {
      const m = p * 16, M = f.mats;
      for (let c = 0; c < 3; c++) {
        const a0 = M[m + c * 4], a1 = M[m + c * 4 + 1];
        M[m + c * 4] = cr * a0 + sr * a1;
        M[m + c * 4 + 1] = -sr * a0 + cr * a1;
      }
      const tx = M[m + 12] - px, ty = M[m + 13] - py;
      M[m + 12] = px + cr * tx + sr * ty;
      M[m + 13] = py - sr * tx + cr * ty;
      const n = p * 9, N = f.norms;
      for (let c = 0; c < 3; c++) {
        const a0 = N[n + c * 3], a1 = N[n + c * 3 + 1];
        N[n + c * 3] = cr * a0 + sr * a1;
        N[n + c * 3 + 1] = -sr * a0 + cr * a1;
      }
    }
  }
  function applyThrowPose(M, gpuOn, view) {
    if (T.phase !== "flight" || !gpuOn || !window.KITTY_PICKUP_GPU || !swingFrame) return null;
    const pt = 1.0 + 0.22 * Math.sin(T.t * 16);   // paddle phase of the pickup clip
    const f = KITTY_PICKUP_GPU.applyGpu(M, pt, "stand", M.data, { seed: 2, view: view });
    if (!f) return null;
    // no whole-body tilt: rotating the pickup frame split the floating pieces apart in tests.
    // The pickup clip already hangs feet-down, so it lands feet-first.
    return f;
  }
  const origPose = G.applyPose;
  if (typeof origPose === "function") {
    G.applyPose = function (M, gpuFrame, data, gpuOn, view) {
      if (T.phase === "flight") return applyThrowPose(M, gpuOn, view) || gpuFrame;
      return origPose.apply(this, arguments);
    };
  }

  // ---- frame driver: outermost wrapper around renderKitty ----
  (function wrapRender() {
    const orig = window.renderKitty;
    if (!orig || orig._throwWrapped) return;
    const w = function (opts) {
      const wall = performance.now() / 1000;
      const dt = T.lastWall == null ? 0 : wall - T.lastWall;
      T.lastWall = wall;
      const r = orig.apply(this, arguments);
      if (T.phase !== "idle") {
        step(dt);
        if (T.phase !== "idle") { const s = st(); s.x = T.px; s.y = T.py; s.z = T.pz; }
      }
      return r;
    };
    w._throwWrapped = true;
    window.renderKitty = w;
  })();

  function state() {
    return { phase: T.phase, x: T.px, y: T.py, z: T.pz, vx: T.vx, vy: T.vy, vz: T.vz, t: T.t,
      bounces: T.bounces, hits: T.hits, landSurface: T.landSurface, tilt: T.tilt, maxY: T.maxY,
      start: [T.startX, T.startY, T.startZ], v0: [T.v0x, T.v0y, T.v0z], throws: T.throws, gentle: T.gentle,
      grabPhase: G.state().phase, radius: R };
  }

  window.APT_KITTY_THROW = { state: state, startThrow: startThrow, isBusy: function () { return T.phase !== "idle"; } };

  if (window.AK) {
    // Throw from a grabbed position with a given velocity (m/s). Grabs first if not held.
    AK.throwTest = function (vx, vy, vz) {
      const gp = G.state().phase;
      if (gp === "idle") { G.grabAt(); G.setHoldLimit(600); }
      else if (gp !== "held" && gp !== "struggle") return false;
      return G.release({ x: +vx || 0, y: +vy || 0, z: +vz || 0 });
    };
    AK.throwState = state;
    AK.throwFreezeTest = function (v) { T.frozen = !!v; }; // test-only: hold flight while a still is captured
    // test-only: advance throw (and grab) time in 1/60 s steps; software rendering runs ~2 fps
    AK.throwAdvanceTest = function (sec) {
      let left = Math.max(0, Number(sec) || 0), guard = 0;
      T.frozen = true;
      while (left > 1e-9 && guard++ < 20000) {
        const dt = Math.min(1 / 60, left);
        if (T.phase === "idle" && AK.grabAdvanceTest) AK.grabAdvanceTest(dt);
        else step(dt, true);
        left -= dt;
      }
      T.frozen = false;
      if (T.phase !== "idle") { const s = st(); s.x = T.px; s.y = T.py; s.z = T.pz; }
      return state();
    };
    AK.throwStepTest = function () { // advance until next event or 1 frame; used for frame captures
      T.frozen = true; step(1 / 60, true); T.frozen = false;
      if (T.phase !== "idle") { const s = st(); s.x = T.px; s.y = T.py; s.z = T.pz; }
      return state();
    };
  }
})();
