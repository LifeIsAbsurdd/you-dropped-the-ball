// cp99: surface-following cat grab. Target comes from a finger ray into room geometry,
// offset out of the hit surface by the live body capsule (getBodyMetrics) plus a margin.
// The held cat follows that target on a slightly underdamped spring, integrated
// independently of frame rate. Legs/tail swing is written to A.cat.heldDangle.
// A fast hit against a hard surface breaks the hold into the existing air state.
(function () {
  "use strict";
  const A = (window._YDTB_APT = window._YDTB_APT || {});

  const CEIL_MARGIN = 0.07; // same cp96 ear clearance above heldTop
  const SPRING_OMEGA = 16;  // rad/s
  const SPRING_ZETA = 0.82; // slightly underdamped
  const MARGIN_FRAC = 0.28; // extra gap as a fraction of capsule radius
  const BREAK_GRACE_MS = 180;
  const DANGLE_OMEGA = 11;
  const DANGLE_ZETA = 0.38;

  function settings() { return window.YDTB_CAT_TEST_SETTINGS || {}; }
  function mode() { return settings().grabMode || "surface"; }
  function metrics() {
    try { return typeof window.getBodyMetrics === "function" ? window.getBodyMetrics() : null; } catch (_) { return null; }
  }
  function capsuleR() {
    const m = metrics();
    if (m && m.capsuleRadius > 0) return m.capsuleRadius;
    if (m && m.width > 0) return m.width / 2;
    return 0.09;
  }
  function heldTop() {
    const m = metrics();
    if (m && m.heldTop > 0) return m.heldTop;
    if (m && m.height > 0) return m.height;
    return 0.37;
  }
  function gap() { const r = capsuleR(); return r + r * MARGIN_FRAC; }
  function ceilY() { return A.YC - heldTop() - CEIL_MARGIN; }

  function rayDir(sx, sy) {
    const nx = (sx - A.CX) / A.FX, ny = (A.CY - sy) / A.FY;
    const B = A.B;
    return [
      B.r[0] * nx + B.u[0] * ny + B.f[0],
      B.r[1] * nx + B.u[1] * ny + B.f[1],
      B.r[2] * nx + B.u[2] * ny + B.f[2]
    ];
  }

  function consider(best, t, nx, ny, nz, kind, hx, hy, hz) {
    if (!(t > 1e-4) || !isFinite(t)) return best;
    if (best && t >= best.t) return best;
    return { t: t, n: [nx, ny, nz], kind: kind, x: hx, y: hy, z: hz };
  }

  function hitPoint(o, d, t) { return [o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t]; }

  function rayAABB(o, d, b) {
    let tmin = -Infinity, tmax = Infinity, n = [0, 0, 0];
    const axes = [
      [0, b.x0, b.x1],
      [1, b.y0, b.y1],
      [2, b.z0, b.z1]
    ];
    for (let i = 0; i < 3; i++) {
      const ax = axes[i][0], lo = axes[i][1], hi = axes[i][2];
      if (Math.abs(d[ax]) < 1e-9) {
        if (o[ax] < lo || o[ax] > hi) return null;
        continue;
      }
      let t1 = (lo - o[ax]) / d[ax], t2 = (hi - o[ax]) / d[ax];
      let sign = -1;
      if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; sign = 1; }
      if (t1 > tmin) {
        tmin = t1;
        n = [0, 0, 0];
        n[ax] = sign;
      }
      if (t2 < tmax) tmax = t2;
      if (tmin > tmax) return null;
    }
    if (tmax < 1e-4) return null;
    const t = tmin > 1e-4 ? tmin : null;
    if (t == null) return null;
    const p = hitPoint(o, d, t);
    return { t: t, n: n, x: p[0], y: p[1], z: p[2] };
  }

  function rayCylinder(o, d, cx, cz, r, y0, y1) {
    const ox = o[0] - cx, oz = o[2] - cz;
    const a = d[0] * d[0] + d[2] * d[2];
    const b = 2 * (ox * d[0] + oz * d[2]);
    const c = ox * ox + oz * oz - r * r;
    let best = null;
    if (a > 1e-10) {
      const disc = b * b - 4 * a * c;
      if (disc >= 0) {
        const s = Math.sqrt(disc);
        const ts = [(-b - s) / (2 * a), (-b + s) / (2 * a)];
        for (let i = 0; i < 2; i++) {
          const t = ts[i];
          if (t > 1e-4) {
            const y = o[1] + d[1] * t;
            if (y >= y0 - 1e-4 && y <= y1 + 1e-4) {
              const x = o[0] + d[0] * t, z = o[2] + d[2] * t;
              let nx = x - cx, nz = z - cz;
              const nl = Math.hypot(nx, nz) || 1;
              best = { t: t, n: [nx / nl, 0, nz / nl], x: x, y: y, z: z };
              break;
            }
          }
        }
      }
    }
    if (d[1] < -1e-8) {
      const t = (y1 - o[1]) / d[1];
      if (t > 1e-4) {
        const x = o[0] + d[0] * t, z = o[2] + d[2] * t;
        if (Math.hypot(x - cx, z - cz) <= r && (!best || t < best.t)) best = { t: t, n: [0, 1, 0], x: x, y: y1, z: z };
      }
    }
    return best;
  }

  function furniture() {
    const list = [];
    const deskH = A.DESK.h;
    list.push({ kind: "desk", box: { x0: A.DESK_X0, x1: A.DESK_X1, y0: 0, y1: deskH, z0: A.DESK.z1, z1: A.DESK.z2 } });
    if (A.CRT_BOX) list.push({ kind: "crt", box: { x0: A.CRT_BOX.x0, x1: A.CRT_BOX.x1, y0: A.CRT_BOX.y0, y1: A.CRT_BOX.y1, z0: A.CRT_BOX.z0, z1: A.CRT_BOX.z1 } });
    const alb = (window._YDTB_SCENE && window._YDTB_SCENE.ALBUM_SPOT) || null;
    const spot = alb || { shelfU0: 0.05, shelfU1: 0.49, shelfY: 1.38, shelfDepth: 0.25, tableU0: 0.07, tableU1: 0.48, tableY: 0.64, tableDepth: 0.38 };
    list.push({ kind: "shelf", chamfer: true, u0: spot.shelfU0, u1: spot.shelfU1, y0: spot.shelfY - 0.044, y1: spot.shelfY, o0: 0, o1: spot.shelfDepth });
    list.push({ kind: "table", chamfer: true, u0: spot.tableU0, u1: spot.tableU1, y0: 0, y1: spot.tableY, o0: 0, o1: spot.tableDepth });
    const W = A.WIN;
    list.push({ kind: "sill", box: { x0: A.XW - 0.084, x1: A.XW, y0: W.y1 - 0.044, y1: W.y1, z0: W.z1 - 0.098, z1: W.z2 + 0.098 } });
    return list;
  }

  // Back-left chamfer frame: u along the wall, off along inward normal (1,0,-1)/sqrt(2).
  function chamferLocal(x, z) {
    const n = Math.SQRT1_2;
    const ax = -A.XW, az = A.ZCH;
    const tx = (A.XW - A.XB), tz = (A.ZB - A.ZCH);
    const len = Math.hypot(tx, tz) || 1;
    const dx = x - ax, dz = z - az;
    const u = (dx * tx + dz * tz) / (len * len);
    const off = (dx * n + dz * -n);
    return { u: u, off: off };
  }
  function chamferWorld(u, off) {
    const n = Math.SQRT1_2;
    return [-A.XW + (A.XW - A.XB) * u + n * off, A.ZCH + (A.ZB - A.ZCH) * u - n * off];
  }

  function rayChamferBox(o, d, f) {
    // Sample the oriented box as an AABB in (u, y, off).
    const lo = chamferLocal(o[0], o[2]);
    const p1 = chamferLocal(o[0] + d[0], o[2] + d[2]);
    const ld = [p1.u - lo.u, d[1], p1.off - lo.off];
    const hit = rayAABB([lo.u, o[1], lo.off], ld, { x0: f.u0, x1: f.u1, y0: f.y0, y1: f.y1, z0: f.o0, z1: f.o1 });
    if (!hit) return null;
    const w = chamferWorld(hit.x, hit.z);
    // normal in local (u, y, off) -> world. u axis and off axis.
    const tx = (A.XW - A.XB), tz = (A.ZB - A.ZCH), len = Math.hypot(tx, tz) || 1;
    const n = Math.SQRT1_2;
    const nu = hit.n[0], ny = hit.n[1], no = hit.n[2];
    let nx = nu * (tx / len) + no * n;
    let nz = nu * (tz / len) + no * -n;
    const nl = Math.hypot(nx, ny, nz) || 1;
    return { t: hit.t, n: [nx / nl, ny / nl, nz / nl], x: w[0], y: hit.y, z: w[1] };
  }

  function raycast(sx, sy) {
    const d = rayDir(sx, sy);
    const o = [A.cam.x, A.cam.y, A.cam.z];
    let best = null;
    const addPlane = (t, nx, ny, nz, kind) => {
      if (!(t > 1e-4)) return;
      const p = hitPoint(o, d, t);
      best = consider(best, t, nx, ny, nz, kind, p[0], p[1], p[2]);
    };
    if (d[1] < -1e-6) addPlane(-o[1] / d[1], 0, 1, 0, "floor");
    if (d[1] > 1e-6) addPlane((A.YC - o[1]) / d[1], 0, -1, 0, "ceiling");
    if (d[0] > 1e-6) addPlane((A.XW - o[0]) / d[0], -1, 0, 0, "wall");
    if (d[0] < -1e-6) addPlane((-A.XW - o[0]) / d[0], 1, 0, 0, "wall");
    if (d[2] > 1e-6) addPlane((A.ZB - o[2]) / d[2], 0, 0, -1, "wall");
    if (d[2] < -1e-6) addPlane((A.ZF - o[2]) / d[2], 0, 0, 1, "wall");
    const ax = A.ZB - A.ZCH, az = A.XW - A.XB, len = Math.hypot(ax, az) || 1;
    const denR = d[0] * ax + d[2] * az;
    if (Math.abs(denR) > 1e-9) addPlane(((A.XW - o[0]) * ax - (o[2] - A.ZCH) * az) / denR, -ax / len, 0, -az / len, "chamfer");
    const denL = -d[0] * ax + d[2] * az;
    if (Math.abs(denL) > 1e-9) addPlane(((A.XW + o[0]) * ax - (o[2] - A.ZCH) * az) / denL, ax / len, 0, -az / len, "chamfer");

    const furn = furniture();
    for (let i = 0; i < furn.length; i++) {
      const f = furn[i];
      const h = f.chamfer ? rayChamferBox(o, d, f) : rayAABB(o, d, f.box);
      if (h) best = consider(best, h.t, h.n[0], h.n[1], h.n[2], f.kind, h.x, h.y, h.z);
    }
    const st = A.STOOL;
    const cyl = rayCylinder(o, d, st.x, st.z, st.r, 0, st.h);
    if (cyl) best = consider(best, cyl.t, cyl.n[0], cyl.n[1], cyl.n[2], "stool", cyl.x, cyl.y, cyl.z);

    if (!best) return null;
    // Reject shell hits that fall outside the room polygon (infinite wall planes).
    if (best.kind === "wall" || best.kind === "chamfer" || best.kind === "floor" || best.kind === "ceiling") {
      if (best.y < -0.05 || best.y > A.YC + 0.05) return best;
    }
    return best;
  }

  function targetFromScreen(sx, sy) {
    const hit = raycast(sx, sy);
    if (!hit) return null;
    const g = gap();
    let x = hit.x + hit.n[0] * g;
    let y = hit.y + hit.n[1] * g;
    let z = hit.z + hit.n[2] * g;
    y = Math.max(0, Math.min(ceilY(), y));
    const pushed = collide(x, y, z, false);
    return { x: pushed.x, y: pushed.y, z: pushed.z, kind: hit.kind, hit: hit, gap: g, contact: pushed.contact };
  }

  function pushBox(x, y, z, b, pad, contact) {
    const x0 = b.x0 - pad, x1 = b.x1 + pad, y0 = b.y0 - pad, y1 = b.y1 + pad, z0 = b.z0 - pad, z1 = b.z1 + pad;
    if (x <= x0 || x >= x1 || y <= y0 || y >= y1 || z <= z0 || z >= z1) return { x: x, y: y, z: z };
    const dx0 = x - x0, dx1 = x1 - x, dy0 = y - y0, dy1 = y1 - y, dz0 = z - z0, dz1 = z1 - z;
    const m = Math.min(dx0, dx1, dy0, dy1, dz0, dz1);
    let nx = 0, ny = 0, nz = 0;
    if (m === dy1) { y = y1; ny = 1; }
    else if (m === dx1) { x = x1; nx = 1; }
    else if (m === dx0) { x = x0; nx = -1; }
    else if (m === dz1) { z = z1; nz = 1; }
    else if (m === dz0) { z = z0; nz = -1; }
    else { y = y0; ny = -1; }
    contact.hit = true;
    contact.n = [nx, ny, nz];
    contact.hard = true;
    return { x: x, y: y, z: z };
  }

  function collide(x, y, z, record) {
    const pad = gap();
    const contact = { hit: false, hard: false, n: [0, 1, 0] };
    const r = capsuleR();
    if (y < 0) { y = 0; }
    if (y > ceilY()) { y = ceilY(); contact.hit = true; contact.hard = true; contact.n = [0, -1, 0]; }
    if (!A.inRoom(x, z, r)) {
      const q = A.nearestWallPush(x, z, r);
      const nx = q[0] - x, nz = q[1] - z;
      x = q[0]; z = q[1];
      contact.hit = true; contact.hard = true;
      const nl = Math.hypot(nx, nz) || 1;
      contact.n = [nx / nl, 0, nz / nl];
    }
    const furn = furniture();
    for (let i = 0; i < furn.length; i++) {
      const f = furn[i];
      if (f.chamfer) {
        const loc = chamferLocal(x, z);
        const b = { x0: f.u0, x1: f.u1, y0: f.y0, y1: f.y1, z0: f.o0, z1: f.o1 };
        const before = { u: loc.u, y: y, off: loc.off };
        const p = pushBox(loc.u, y, loc.off, b, pad * 0.85, contact);
        if (p.x !== before.u || p.y !== before.y || p.z !== before.off) {
          const w = chamferWorld(p.x, p.z);
          x = w[0]; y = p.y; z = w[1];
        }
      } else {
        const p = pushBox(x, y, z, f.box, pad, contact);
        x = p.x; y = p.y; z = p.z;
      }
    }
    const st = A.STOOL;
    const sd = Math.hypot(x - st.x, z - st.z);
    if (sd < st.r + pad && y < st.h + pad && y > -0.02) {
      if (y > st.h - pad * 0.35 && sd < st.r + pad) {
        y = st.h + pad;
        contact.hit = true; contact.hard = true; contact.n = [0, 1, 0];
      } else if (sd < st.r + pad) {
        const nx = sd > 1e-4 ? (x - st.x) / sd : -1;
        const nz = sd > 1e-4 ? (z - st.z) / sd : 0;
        x = st.x + nx * (st.r + pad);
        z = st.z + nz * (st.r + pad);
        contact.hit = true; contact.hard = true; contact.n = [nx, 0, nz];
      }
    }
    y = Math.max(0, Math.min(ceilY(), y));
    if (!A.inRoom(x, z, r)) {
      const q = A.nearestWallPush(x, z, r);
      x = q[0]; z = q[1];
    }
    return { x: x, y: y, z: z, contact: contact };
  }

  function springStep(pos, vel, target, dt, omega, zeta) {
    // Exact integration of a damped spring, stable for any dt.
    const x0 = pos - target;
    const v0 = vel;
    if (zeta < 0.999) {
      const wd = omega * Math.sqrt(1 - zeta * zeta);
      const e = Math.exp(-zeta * omega * dt);
      const c = Math.cos(wd * dt), s = Math.sin(wd * dt);
      const x = e * (x0 * c + ((v0 + zeta * omega * x0) / wd) * s);
      const v = e * (v0 * c - ((omega * omega * x0 + zeta * omega * v0) / wd) * s);
      return [target + x, v];
    }
    const e = Math.exp(-omega * dt);
    const x = e * (x0 + (v0 + omega * x0) * dt);
    const v = e * (v0 - omega * (v0 + omega * x0) * dt);
    return [target + x, v];
  }

  const S = {
    active: false,
    tx: 0, ty: 0, tz: 0,
    vx: 0, vy: 0, vz: 0,
    kind: null,
    ptrSpeed: 0,
    broken: false,
    dx: 0, dvx: 0, dz: 0, dvz: 0,
    lastKind: null
  };

  function pointerSpeed() {
    const g = A.grab;
    if (!g || !g.hist || g.hist.length < 2) return S.ptrSpeed;
    const a = g.hist[0], b = g.hist[g.hist.length - 1];
    const dt = Math.max(0.016, (b.t - a.t) / 1000);
    return Math.hypot(b.x - a.x, b.y - a.y) / dt;
  }

  function screenScale() {
    try {
      const ap = A.worldToAp(A.cat.x, A.cat.y, A.cat.z);
      const sc = A.sScale(ap.zy);
      return sc > 1e-4 ? sc : 80;
    } catch (_) { return 80; }
  }


  function nearHardSurface(x, y, z) {
    const r = capsuleR();
    const eps = r * 0.35;
    const pad = gap();
    if (y >= ceilY() - eps && S.vy > 0.02) return [0, -1, 0];
    if (!A.inRoom(x, z, r + eps)) {
      const q = A.nearestWallPush(x, z, r + eps);
      const nx = q[0] - x, nz = q[1] - z;
      const nl = Math.hypot(nx, nz) || 1;
      const nnx = nx / nl, nnz = nz / nl;
      if (S.vx * -nnx + S.vz * -nnz > 0.02 || Math.hypot(S.tx - x, S.tz - z) < pad) return [nnx, 0, nnz];
    }
    const furn = furniture();
    for (let i = 0; i < furn.length; i++) {
      const f = furn[i];
      if (f.chamfer) continue;
      const b = f.box;
      const insideXZ = x > b.x0 - pad - eps && x < b.x1 + pad + eps && z > b.z0 - pad - eps && z < b.z1 + pad + eps;
      const insideY = y > b.y0 - pad - eps && y < b.y1 + pad + eps;
      if (insideXZ && insideY) {
        const dx1 = Math.abs(b.x1 + pad - x), dx0 = Math.abs(x - (b.x0 - pad));
        const dz1 = Math.abs(b.z1 + pad - z), dz0 = Math.abs(z - (b.z0 - pad));
        const dy1 = Math.abs(b.y1 + pad - y);
        const m = Math.min(dx0, dx1, dz0, dz1, dy1);
        if (m < eps) {
          if (m === dy1) return [0, 1, 0];
          if (m === dx1) return [1, 0, 0];
          if (m === dx0) return [-1, 0, 0];
          if (m === dz1) return [0, 0, 1];
          return [0, 0, -1];
        }
      }
    }
    const st = A.STOOL;
    const sd = Math.hypot(x - st.x, z - st.z);
    if (y < st.h + pad && sd < st.r + pad + eps && sd > st.r + pad - eps) {
      const nx = sd > 1e-4 ? (x - st.x) / sd : -1;
      const nz = sd > 1e-4 ? (z - st.z) / sd : 0;
      return [nx, 0, nz];
    }
    return null;
  }

  function breakFree(n) {
    const cat = A.cat;
    S.broken = true;
    S.active = false;
    A.grab = null;
    const ap = A.worldToAp(cat.x, cat.y, cat.z);
    const bounce = 120;
    cat.st = "air";
    cat.air = true;
    cat.onStool = false; cat.onDesk = false; cat.onCrt = false;
    cat.ap = {
      sx: ap.sx, zy: ap.zy, ha: Math.max(ap.ha, 8),
      vx: (n[0] || 0) * bounce + S.vx * screenScale() * 0.15,
      vz: (n[2] || 0) * bounce * 0.55,
      vh: Math.max(70, (n[1] || 0) * 90 + 60)
    };
    cat.spin = 0;
    cat.spinV = (n[0] || 0) >= 0 ? 0.12 : -0.12;
    if (A.catBrain) A.catBrain.notifyEvent("breakFree", 1);
    S.vx = S.vy = S.vz = 0;
  }

  function place(p, isInitialGrab) {
    if (!p || !A.grab) return;
    if (A.grab.inspect) return;
    A.grab.lastP = { x: p.x, y: p.y };
    const sx = A.clamp(p.x + (A.grab.anchorX ? A.grab.anchorX : 0), 0, A.LW);
    const sy = A.clamp(p.y + (A.grab.dy || 0), 0, A.LH);
    const tgt = targetFromScreen(sx, sy);
    if (!tgt) return;
    S.tx = tgt.x; S.ty = tgt.y; S.tz = tgt.z;
    S.kind = tgt.kind;
    S.active = true;
    S.ptrSpeed = pointerSpeed();
    if (isInitialGrab && !S.started) {
      S.vx = S.vy = S.vz = 0;
    }
    S.started = true;
    A.cat.st = "held";
  }

  function step(dt) {
    if (!A.grab || A.grab.inspect || A.cat.st !== "held") {
      if (!A.grab) { S.active = false; S.started = false; }
      decayDangle(dt);
      return;
    }
    if (mode() === "threeBand") return;
    if (!S.active) {
      if (A.grab.lastP) place(A.grab.lastP, false);
      else return;
    }
    dt = Math.max(0.001, Math.min(0.05, dt || 0.016));
    const px = A.cat.x, py = A.cat.y, pz = A.cat.z;
    const sx = springStep(px, S.vx, S.tx, dt, SPRING_OMEGA, SPRING_ZETA);
    const sy = springStep(py, S.vy, S.ty, dt, SPRING_OMEGA, SPRING_ZETA);
    const sz = springStep(pz, S.vz, S.tz, dt, SPRING_OMEGA, SPRING_ZETA);
    let x = sx[0], y = sy[0], z = sz[0];
    S.vx = sx[1]; S.vy = sy[1]; S.vz = sz[1];
    const resolved = collide(x, y, z, true);
    const contact = resolved.contact;
    if (!contact.hit) {
      const near = nearHardSurface(resolved.x, resolved.y, resolved.z);
      if (near) { contact.hit = true; contact.hard = true; contact.n = near; }
    }
    x = resolved.x; y = resolved.y; z = resolved.z;

    const worldSpeed = Math.hypot(S.vx, S.vy, S.vz);
    const catPx = worldSpeed * screenScale();
    const spd = Math.max(pointerSpeed(), catPx);
    S.ptrSpeed = spd;
    const limit = +(settings().breakFreeSpeed || 900);
    const grace = A.grab.startedAt && (performance.now() - A.grab.startedAt < BREAK_GRACE_MS);
    if (contact.hit && contact.hard && !grace && spd > limit) {
      A.cat.x = x; A.cat.y = y; A.cat.z = z;
      breakFree(contact.n);
      return;
    }
    // Kill velocity into the contact so a slow drag slides instead of jittering.
    if (contact.hit) {
      const vn = S.vx * contact.n[0] + S.vy * contact.n[1] + S.vz * contact.n[2];
      if (vn < 0) {
        S.vx -= vn * contact.n[0];
        S.vy -= vn * contact.n[1];
        S.vz -= vn * contact.n[2];
      }
    }
    const ax = (S.vx - (A.cat._gvx || 0)) / dt;
    const az = (S.vz - (A.cat._gvz || 0)) / dt;
    A.cat._gvx = S.vx; A.cat._gvz = S.vz;
    A.cat.x = x; A.cat.y = y; A.cat.z = z;
    A.cat.onStool = false; A.cat.onDesk = false;
    stepDangle(dt, ax, az);
  }

  function stepDangle(dt, ax, az) {
    const driveX = Math.max(-1.2, Math.min(1.2, -az * 0.012));
    const driveZ = Math.max(-1.2, Math.min(1.2, -ax * 0.012));
    const a = springStep(S.dz, S.dvz, driveX, dt, DANGLE_OMEGA, DANGLE_ZETA);
    const b = springStep(S.dx, S.dvx, driveZ, dt, DANGLE_OMEGA, DANGLE_ZETA);
    S.dz = a[0]; S.dvz = a[1];
    S.dx = b[0]; S.dvx = b[1];
    A.cat.heldDangle = { x: S.dx, z: S.dz };
  }
  function decayDangle(dt) {
    if (!dt) return;
    dt = Math.min(0.05, dt);
    const a = springStep(S.dz, S.dvz, 0, dt, DANGLE_OMEGA, DANGLE_ZETA);
    const b = springStep(S.dx, S.dvx, 0, dt, DANGLE_OMEGA, DANGLE_ZETA);
    S.dz = a[0]; S.dvz = a[1]; S.dx = b[0]; S.dvx = b[1];
    if (A.cat) A.cat.heldDangle = { x: S.dx, z: S.dz };
  }

  function beforeRelease() {
    if (A.catBrain && A.grab) A.catBrain.notifyEvent("release", 1);
    S.active = false;
    S.started = false;
  }

  window.YDTB_CAT_GRAB = {
    mode: mode,
    place: place,
    step: step,
    beforeRelease: beforeRelease,
    targetFromScreen: targetFromScreen,
    raycast: raycast,
    collide: collide,
    state: function () {
      return { active: S.active, tx: S.tx, ty: S.ty, tz: S.tz, vx: S.vx, vy: S.vy, vz: S.vz, kind: S.kind, ptrSpeed: S.ptrSpeed, broken: S.broken, dangle: { x: S.dx, z: S.dz }, gap: gap(), ceilY: ceilY(), capsuleR: capsuleR() };
    },
    resetBreak: function () { S.broken = false; },
    tunables: { springOmega: SPRING_OMEGA, springZeta: SPRING_ZETA, marginFrac: MARGIN_FRAC, breakGraceMs: BREAK_GRACE_MS, dangleOmega: DANGLE_OMEGA, dangleZeta: DANGLE_ZETA }
  };
})();
