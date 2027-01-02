/* ==== apt-kitty-move.js — 2D grid A* pathfinding & floor locomotion for the floating kitten ====
 * Uses APT_KITTY_WORLD for solid/wall clearance (zero old-cat movement code).
 * Preallocates all A* buffers so pathing & per-frame stepping do zero heap allocations.
 * Drives APT_KITTY_DRAW.state (x, z, yaw) smoothly while apt-kitty-host runs KITTY_WALK_GPU.
 */
(function () {
  "use strict";

  const W = window.APT_KITTY_WORLD;
  if (!W) return;

  // 2D navigation grid covering [-2.05, 2.05] x [0.00, 5.45] at 0.10 m resolution
  const CELL = 0.10;
  const MIN_X = -2.05;
  const MIN_Z = 0.00;
  const COLS = 42;
  const ROWS = 56;
  const N_CELLS = COLS * ROWS;
  const NAV_RADIUS = W.KITTY_RADIUS + 0.035; // safety buffer so turns/smoothing stay clear
  const SEG_RADIUS = W.KITTY_RADIUS + 0.020;

  const walkable = new Uint8Array(N_CELLS);
  const gScore = new Float32Array(N_CELLS);
  const fScore = new Float32Array(N_CELLS);
  const cameFrom = new Int32Array(N_CELLS);
  const closed = new Uint8Array(N_CELLS);
  const inOpen = new Uint8Array(N_CELLS);
  const heap = new Int32Array(N_CELLS + 4);
  let heapLen = 0;

  function cellX(gx) { return MIN_X + (gx + 0.5) * CELL; }
  function cellZ(gz) { return MIN_Z + (gz + 0.5) * CELL; }
  function toGX(x) { return Math.max(0, Math.min(COLS - 1, Math.floor((x - MIN_X) / CELL))); }
  function toGZ(z) { return Math.max(0, Math.min(ROWS - 1, Math.floor((z - MIN_Z) / CELL))); }

  // Build static floor walkability grid once
  for (let gz = 0; gz < ROWS; gz++) {
    const cz = cellZ(gz);
    for (let gx = 0; gx < COLS; gx++) {
      walkable[gz * COLS + gx] = W.isFloorClear(cellX(gx), cz, NAV_RADIUS) ? 1 : 0;
    }
  }

  function nearestWalkableCell(gx, gz) {
    if (walkable[gz * COLS + gx]) return gz * COLS + gx;
    let best = -1, bestD2 = 1e9;
    for (let r = 1; r <= 10; r++) {
      for (let dz = -r; dz <= r; dz++) {
        const nz = gz + dz;
        if (nz < 0 || nz >= ROWS) continue;
        for (let dx = -r; dx <= r; dx++) {
          if (Math.abs(dx) !== r && Math.abs(dz) !== r) continue;
          const nx = gx + dx;
          if (nx < 0 || nx >= COLS) continue;
          const idx = nz * COLS + nx;
          if (walkable[idx]) {
            const d2 = dx * dx + dz * dz;
            if (d2 < bestD2) { bestD2 = d2; best = idx; }
          }
        }
      }
      if (best >= 0) return best;
    }
    return -1;
  }

  function heapPush(node) {
    let i = heapLen++;
    heap[i] = node;
    const f = fScore[node];
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (fScore[heap[p]] <= f) break;
      heap[i] = heap[p];
      i = p;
    }
    heap[i] = node;
  }

  function heapPop() {
    const top = heap[0];
    const last = heap[--heapLen];
    if (heapLen > 0) {
      const f = fScore[last];
      let i = 0;
      while (true) {
        let l = (i << 1) + 1;
        if (l >= heapLen) break;
        let r = l + 1;
        let sm = (r < heapLen && fScore[heap[r]] < fScore[heap[l]]) ? r : l;
        if (f <= fScore[heap[sm]]) break;
        heap[i] = heap[sm];
        i = sm;
      }
      heap[i] = last;
    }
    return top;
  }

  // Reusable raw & smoothed waypoint buffers (flat x, z pairs — zero per-call allocs)
  const MAX_WP = 256;
  const rawX = new Float32Array(MAX_WP);
  const rawZ = new Float32Array(MAX_WP);
  const wpX = new Float64Array(MAX_WP);
  const wpZ = new Float64Array(MAX_WP);
  let wpCount = 0;
  let wpIdx = 0;

  const NB_DX = [1, -1, 0, 0, 1, 1, -1, -1];
  const NB_DZ = [0, 0, 1, -1, 1, -1, 1, -1];
  const NB_COST = [1, 1, 1, 1, Math.SQRT2, Math.SQRT2, Math.SQRT2, Math.SQRT2];

  function findPath(sx, sz, tx, tz) {
    wpCount = 0;
    wpIdx = 0;
    const U = window.APT_KITTY_UNSTUCK;
    if (U) { U.reset(); if (U.needsEscape(sx, sz)) return U.plan(NAV, sx, sz, tx, tz); }

    // Snap target to nearest clear floor point if requested inside a solid/wall
    const clearT = W.nearestClearFloor(tx, tz, NAV_RADIUS);
    if (!clearT.ok) return false;
    const gx1 = clearT.x, gz1 = clearT.z;

    // Direct straight-line shortcut when completely clear
    if (W.isSegmentClear(sx, sz, gx1, gz1, SEG_RADIUS)) {
      wpX[0] = sx; wpZ[0] = sz;
      wpX[1] = gx1; wpZ[1] = gz1;
      wpCount = 2;
      wpIdx = 1;
      return true;
    }

    const startCell = nearestWalkableCell(toGX(sx), toGZ(sz));
    const goalCell = nearestWalkableCell(toGX(gx1), toGZ(gz1));
    if (startCell < 0 || goalCell < 0) return false;

    const goalX = goalCell % COLS;
    const goalZ = (goalCell / COLS) | 0;

    gScore.fill(1e9);
    cameFrom.fill(-1);
    closed.fill(0);
    inOpen.fill(0);
    heapLen = 0;

    gScore[startCell] = 0;
    fScore[startCell] = Math.hypot(goalX - (startCell % COLS), goalZ - ((startCell / COLS) | 0));
    heapPush(startCell);
    inOpen[startCell] = 1;

    let found = false;
    while (heapLen > 0) {
      const cur = heapPop();
      if (closed[cur]) continue;
      if (cur === goalCell) { found = true; break; }
      closed[cur] = 1;

      const cx = cur % COLS;
      const cz = (cur / COLS) | 0;
      const gCur = gScore[cur];

      for (let k = 0; k < 8; k++) {
        const nx = cx + NB_DX[k];
        const nz = cz + NB_DZ[k];
        if (nx < 0 || nx >= COLS || nz < 0 || nz >= ROWS) continue;
        const nIdx = nz * COLS + nx;
        if (!walkable[nIdx] || closed[nIdx]) continue;
        // No corner-cutting on diagonals
        if (k >= 4 && (!walkable[cz * COLS + nx] || !walkable[nz * COLS + cx])) continue;

        const ng = gCur + NB_COST[k];
        if (ng < gScore[nIdx]) {
          cameFrom[nIdx] = cur;
          gScore[nIdx] = ng;
          fScore[nIdx] = ng + Math.hypot(goalX - nx, goalZ - nz);
          heapPush(nIdx);
          inOpen[nIdx] = 1;
        }
      }
    }

    if (!found) return false;

    // Reconstruct backwards into rawX/rawZ
    let rawLen = 0;
    let cur = goalCell;
    while (cur >= 0 && rawLen < MAX_WP - 2) {
      rawX[rawLen] = cellX(cur % COLS);
      rawZ[rawLen] = cellZ((cur / COLS) | 0);
      rawLen++;
      if (cur === startCell) break;
      cur = cameFrom[cur];
    }
    // Reverse in-place
    for (let i = 0, j = rawLen - 1; i < j; i++, j--) {
      let tmp = rawX[i]; rawX[i] = rawX[j]; rawX[j] = tmp;
      tmp = rawZ[i]; rawZ[i] = rawZ[j]; rawZ[j] = tmp;
    }
    // Replace endpoints with exact start/goal if segments stay clear
    if (rawLen >= 2) {
      if (W.isSegmentClear(sx, sz, rawX[1], rawZ[1], SEG_RADIUS)) { rawX[0] = sx; rawZ[0] = sz; }
      if (W.isSegmentClear(rawX[rawLen - 2], rawZ[rawLen - 2], gx1, gz1, SEG_RADIUS)) {
        rawX[rawLen - 1] = gx1; rawZ[rawLen - 1] = gz1;
      }
    }

    // Greedy line-of-sight string-pulling
    wpX[0] = rawX[0]; wpZ[0] = rawZ[0];
    wpCount = 1;
    let anchor = 0;
    while (anchor < rawLen - 1 && wpCount < MAX_WP) {
      let far = rawLen - 1;
      while (far > anchor + 1 && !W.isSegmentClear(rawX[anchor], rawZ[anchor], rawX[far], rawZ[far], SEG_RADIUS)) {
        far--;
      }
      wpX[wpCount] = rawX[far];
      wpZ[wpCount] = rawZ[far];
      wpCount++;
      anchor = far;
    }
    wpIdx = wpCount > 1 && W.isSegmentClear(sx, sz, wpX[1], wpZ[1], W.KITTY_RADIUS) ? 1 : 0;
    if (wpCount > 1 && wpIdx === 0 && Math.hypot(sx - wpX[0], sz - wpZ[0]) < 1e-6) wpIdx = 1;
    return wpCount >= 2;
  }

  // ---- Locomotion state ----
  const WALK_SPEED = 0.56;
  const ZOOM_SPEED = 1.05;
  const TURN_RATE = 5.8;      // rad/s
  const ARRIVE_DIST = 0.045;
  const EASE_DIST = 0.32;

  let moving = false;
  let zoomies = false;
  let curSpeed = 0;
  let moveElapsed = 0;
  let maxDuration = 18;
  let destLabel = "";
  let destReason = "";
  let destX = 0, destZ = 0;
  let lastSpotId = "floor_center";
  let rng = 27182818;

  function nextRng() {
    rng = (Math.imul(rng, 1664525) + 1013904223) >>> 0;
    return rng / 4294967296;
  }

  function wrapAngle(a) {
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
  }

  const NAV = {
    x: wpX, z: wpZ, max: MAX_WP, radius: NAV_RADIUS, find: findPath, stop: function () { stop(); },
    get count() { return wpCount; }, set count(v) { wpCount = v; },
    get index() { return wpIdx; }, set index(v) { wpIdx = v; },
    destination: function () { destX = wpX[wpCount - 1]; destZ = wpZ[wpCount - 1]; },
    label: function (v) { destLabel = v; }
  };
  function goTo(x, z, opts) {
    const st = window.APT_KITTY_DRAW && APT_KITTY_DRAW.state;
    if (!st) return false;
    opts = opts || {};
    const ok = findPath(st.x, st.z, x, z);
    if (!ok) {
      moving = false;
      curSpeed = 0;
      return false;
    }
    if (window.APT_KITTY_UNSTUCK) APT_KITTY_UNSTUCK.begin(x, z);
    moving = true;
    zoomies = !!opts.zoomies;
    curSpeed = 0;
    moveElapsed = 0;
    maxDuration = opts.maxDuration || 18;
    destX = wpX[wpCount - 1];
    destZ = wpZ[wpCount - 1];
    destLabel = opts.label || "point";
    destReason = opts.reason || "manual";
    return true;
  }

  function stop() {
    moving = false;
    zoomies = false;
    curSpeed = 0;
    wpCount = 0;
    wpIdx = 0;
  }

  function chooseAIDestination(brain, curX, curZ) {
    const needs = brain && brain.getNeeds ? brain.getNeeds() : { energy: 0.7, boredom: 0.3, affection: 0.3 };
    const sun = W.getSunnyFloorPatch();

    // 1. Low-to-mid energy + active sunny floor patch -> head for the sun!
    if (sun.active && needs.energy < 0.62 && Math.hypot(sun.x - curX, sun.z - curZ) > 0.55 && nextRng() < 0.55) {
      return { x: sun.x, z: sun.z, id: "sunny_patch", label: "Sunny patch", reason: "sun+energy" };
    }

    // 2. Bored -> gravitate toward the window or door
    const spots = W.FLOOR_SPOTS;
    let best = null;
    let bestScore = -1e9;
    for (let i = 0; i < spots.length; i++) {
      const sp = spots[i];
      const dist = Math.hypot(sp.x - curX, sp.z - curZ);
      if (dist < 0.65) continue;
      let sc = nextRng() * 0.65 + Math.min(1.0, dist / 2.2) * 0.35;
      if (sp.id === lastSpotId) sc -= 0.45;
      if (needs.boredom > 0.45 && (sp.tags.indexOf("window") >= 0 || sp.tags.indexOf("door") >= 0)) {
        sc += 0.42;
      }
      if (needs.affection > 0.50 && sp.tags.indexOf("front") >= 0) {
        sc += 0.35;
      }
      if (sc > bestScore) { bestScore = sc; best = sp; }
    }
    if (!best) best = spots[(nextRng() * spots.length) | 0];
    // Small random jitter inside the spot radius while staying clear
    const jAngle = nextRng() * Math.PI * 2;
    const jRad = nextRng() * (best.radius * 0.45);
    const tx = best.x + Math.cos(jAngle) * jRad;
    const tz = best.z + Math.sin(jAngle) * jRad;
    const clear = W.isFloorClear(tx, tz, NAV_RADIUS) ? { x: tx, z: tz } : { x: best.x, z: best.z };
    lastSpotId = best.id;
    return {
      x: clear.x, z: clear.z, id: best.id, label: best.label,
      reason: needs.boredom > 0.45 ? "boredom" : (needs.affection > 0.50 ? "affection" : "wander")
    };
  }

  function startAIWalk(brain, isZoomies) {
    const st = window.APT_KITTY_DRAW && APT_KITTY_DRAW.state;
    if (!st) return false;
    const pick = chooseAIDestination(brain, st.x, st.z);
    return goTo(pick.x, pick.z, {
      zoomies: !!isZoomies,
      label: pick.label,
      reason: pick.reason,
      maxDuration: isZoomies ? 12 : 18
    });
  }

  function step(dt) {
    if (!moving || dt <= 0) return false;
    const st = window.APT_KITTY_DRAW && APT_KITTY_DRAW.state;
    if (!st) { stop(); return false; }

    // Sub-step if dt is large (e.g., high sim speed in tests) so we never overshoot or clip
    const subSteps = Math.max(1, Math.ceil(dt / 0.05));
    const h = dt / subSteps;
    const topSpeed = zoomies ? ZOOM_SPEED : WALK_SPEED;

    for (let s = 0; s < subSteps; s++) {
      if (!moving) break;
      moveElapsed += h;
      if (moveElapsed >= maxDuration) { stop(); break; }

      // Advance past reached intermediate waypoints
      while (wpIdx < wpCount - 1) {
        const wdx = wpX[wpIdx] - st.x;
        const wdz = wpZ[wpIdx] - st.z;
        if (wdx * wdx + wdz * wdz < 0.09 * 0.09 && (wdx * wdx + wdz * wdz < 1e-10 ||
            (window.APT_KITTY_UNSTUCK ? APT_KITTY_UNSTUCK.canSkip(st, wpX[wpIdx + 1], wpZ[wpIdx + 1], wpIdx) : W.isSegmentClear(st.x, st.z, wpX[wpIdx + 1], wpZ[wpIdx + 1], W.KITTY_RADIUS)))) wpIdx++;
        else break;
      }

      const tx = wpX[wpIdx], tz = wpZ[wpIdx];
      const dx = tx - st.x, dz = tz - st.z;
      const dist = Math.hypot(dx, dz);
      const isFinal = wpIdx >= wpCount - 1;

      if (isFinal && dist <= ARRIVE_DIST) {
        if (W.isFloorClear(tx, tz, W.KITTY_RADIUS)) {
          st.x = tx; st.z = tz;
        }
        stop();
        break;
      }

      // Smooth yaw turn toward waypoint (yaw = atan2(dx, dz) matches local +Z forward)
      const desiredYaw = Math.atan2(dx, dz);
      const diff = wrapAngle(desiredYaw - st.yaw);
      const maxTurn = TURN_RATE * h;
      if (Math.abs(diff) <= maxTurn) st.yaw = desiredYaw;
      else st.yaw = wrapAngle(st.yaw + (diff > 0 ? maxTurn : -maxTurn));

      // Compute target speed with turn slowdown & arrival ease-out
      const align = Math.max(0.18, Math.cos(Math.min(Math.PI * 0.5, Math.abs(diff))));
      const remDist = isFinal ? dist : dist + 0.5;
      const ease = remDist < EASE_DIST ? Math.max(0.22, remDist / EASE_DIST) : 1.0;
      const wantSpeed = topSpeed * align * ease;
      const accel = 2.6 * h;
      if (curSpeed < wantSpeed) curSpeed = Math.min(wantSpeed, curSpeed + accel);
      else curSpeed = Math.max(wantSpeed, curSpeed - accel * 1.4);

      const stepDist = Math.min(dist, curSpeed * h);
      const invD = dist > 1e-6 ? 1 / dist : 0;
      const nx = st.x + dx * invD * stepDist;
      const nz = st.z + dz * invD * stepDist;

      // Hard clearance guard: never step into a solid or outside the room
      if (window.APT_KITTY_UNSTUCK ? APT_KITTY_UNSTUCK.allowed(st, nx, nz, wpIdx) : W.isFloorClear(nx, nz, W.KITTY_RADIUS)) {
        st.x = nx;
        st.z = nz;
      } else {
        if (!(window.APT_KITTY_UNSTUCK && APT_KITTY_UNSTUCK.blocked(NAV, st))) break;
      }
    }
    return moving;
  }

  function getAnimRate() {
    if (!moving) return 1.0;
    return 0.75 + 2.4 * (curSpeed / WALK_SPEED);
  }

  function getDebugPath() {
    if (!moving || wpCount < 2) return null;
    const out = [];
    const st = window.APT_KITTY_DRAW && APT_KITTY_DRAW.state;
    if (st) out.push([st.x, st.z]);
    for (let i = wpIdx; i < wpCount; i++) out.push([wpX[i], wpZ[i]]);
    return out;
  }

  function getState() {
    return {
      moving,
      zoomies,
      speed: curSpeed,
      destX,
      destZ,
      destLabel,
      destReason,
      wpCount,
      wpIdx,
      elapsed: moveElapsed
    };
  }

  window.APT_KITTY_MOVE = {
    CELL,
    COLS,
    ROWS,
    NAV_RADIUS,
    goTo,
    stop,
    startAIWalk,
    chooseAIDestination,
    step,
    isMoving: function () { return moving; },
    getAnimRate,
    getDebugPath,
    getState,
    findPath
  };
})();
