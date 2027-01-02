/* ==== apt-kitty-nudge.js — ak14: per-piece safety nudge ====
 * Just before the kitten's part matrices are uploaded, read the final frame (after every
 * animation wrapper), place small spheres on the head, the 4 paws, the tail tip and 2 mid-tail
 * points, and test them against walls and hard solids. A penetrating piece gets a small eased
 * offset toward the clear side (tail, head, paws are separate floating parts).
 * The hook wraps the GL context's uniformMatrix4fv once, so it sees the frame every wrapper produced.
 */
(function () {
  "use strict";
  const W = window.APT_KITTY_WORLD;
  if (!W || !window.APT_KITTY_DRAW) return;

  // Local-space sample spheres (model units, before the 1.08 scale): part, x, y, z, radius, tail uv
  const SP = [
    [2, 0, 0.235, 0.075, 0.088, 0],
    [2, 0, 0.215, 0.150, 0.045, 0],
    [3, -0.037, 0.014, 0.074, 0.026, 0],
    [4, 0.037, 0.014, 0.074, 0.026, 0],
    [5, -0.042, 0.014, -0.054, 0.026, 0],
    [6, 0.042, 0.014, -0.054, 0.026, 0],
    [1, 0.041, 0.240, -0.172, 0.020, 1.0],
    [1, 0.020, 0.190, -0.160, 0.020, 0.62],
    [1, 0.004, 0.140, -0.145, 0.020, 0.30]
  ];
  const NS = SP.length;
  const MAX_PUSH = 0.07; // metres, world
  const RATE = 14;

  // correction per part (model-local units), target per part
  const cur = new Float32Array(8 * 3);
  const tgt = new Float32Array(8 * 3);
  const need = new Uint8Array(8);
  const P = new Float32Array(3);
  const stats = { frames: 0, hits: 0, maxPen: 0, lastMs: 0 };
  let lastT = 0;
  let supportId = null, supportTop = 0;

  function support() {
    const J = window.APT_KITTY_JUMP;
    const surf = J ? J.getSurface() : "floor";
    const sp = J && J.SURFACES ? J.SURFACES[surf] : null;
    supportId = sp && surf !== "floor" ? sp.solidId : null;
    supportTop = sp ? sp.y : 0.002;
  }

  // Penetration of sphere (x,y,z,r) into walls/solids. Writes push vector (world) into P. Returns depth.
  function pen(x, y, z, r, isPaw) {
    let depth = 0;
    P[0] = 0; P[1] = 0; P[2] = 0;
    const walls = W.WALLS;
    for (let i = 0; i < walls.length; i++) {
      const w = walls[i];
      const d = (x - w.ax) * w.nx + (z - w.az) * w.nz; // distance inside from wall plane
      const p = r - d;
      if (p > depth) { depth = p; P[0] = w.nx * p; P[1] = 0; P[2] = w.nz * p; }
    }
    const solids = W.SOLIDS;
    for (let i = 0; i <= solids.length; i++) {
      const s = i < solids.length ? solids[i] : (W.getEndTablePacksSolid ? W.getEndTablePacksSolid() : null);
      if (!s || !s.blocksAir) continue;
      if (y - r > s.yMax || y + r < s.yMin) continue;
      if (s.id === supportId && isPaw && y >= supportTop - 0.03) continue;
      if (s.id === supportId && !isPaw && y - r >= s.yMax - 0.03) continue;
      let p = 0, nx = 0, ny = 0, nz = 0;
      if (s.kind === "aabb") {
        const cx = x < s.xMin ? s.xMin : (x > s.xMax ? s.xMax : x);
        const cy = y < s.yMin ? s.yMin : (y > s.yMax ? s.yMax : y);
        const cz = z < s.zMin ? s.zMin : (z > s.zMax ? s.zMax : z);
        if (cx === x && cy === y && cz === z) {
          // inside: exit through nearest face
          const dx0 = x - s.xMin, dx1 = s.xMax - x, dz0 = z - s.zMin, dz1 = s.zMax - z, dy1 = s.yMax - y;
          let m = dy1; nx = 0; ny = 1; nz = 0;
          if (dx0 < m) { m = dx0; nx = -1; ny = 0; nz = 0; }
          if (dx1 < m) { m = dx1; nx = 1; ny = 0; nz = 0; }
          if (dz0 < m) { m = dz0; nx = 0; ny = 0; nz = -1; }
          if (dz1 < m) { m = dz1; nx = 0; ny = 0; nz = 1; }
          p = m + r;
        } else {
          const dx = x - cx, dy = y - cy, dz = z - cz;
          const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
          if (d < r && d > 1e-6) { p = r - d; nx = dx / d; ny = dy / d; nz = dz / d; }
        }
      } else if (s.kind === "cyl") {
        const dx = x - s.cx, dz = z - s.cz;
        const d = Math.sqrt(dx * dx + dz * dz);
        if (y >= s.yMax - 0.005 && d < s.r) { p = 0; }
        else if (d < s.r) { p = s.r - d + r; nx = d > 1e-6 ? dx / d : 1; nz = d > 1e-6 ? dz / d : 0; }
        else if (d < s.r + r) { p = s.r + r - d; nx = dx / d; nz = dz / d; }
      } else if (s.kind === "obb") {
        const dx = x - s.cx, dz = z - s.cz;
        const u = dx * s.tx + dz * s.tz, v = dx * s.nx + dz * s.nz;
        const cu = Math.max(-s.hT, Math.min(s.hT, u)), cv = Math.max(-s.hN, Math.min(s.hN, v));
        if (cu === u && cv === v) {
          if (y >= s.yMax - 0.005) continue;
          const du0 = u + s.hT, du1 = s.hT - u, dv0 = v + s.hN, dv1 = s.hN - v;
          let m = du0, su = -1, sv = 0;
          if (du1 < m) { m = du1; su = 1; sv = 0; }
          if (dv0 < m) { m = dv0; su = 0; sv = -1; }
          if (dv1 < m) { m = dv1; su = 0; sv = 1; }
          p = m + r; nx = s.tx * su + s.nx * sv; nz = s.tz * su + s.nz * sv;
        } else {
          const du = u - cu, dv = v - cv;
          const d = Math.sqrt(du * du + dv * dv);
          if (d < r) { p = r - d; nx = (s.tx * du + s.nx * dv) / d; nz = (s.tz * du + s.nz * dv) / d; }
        }
      }
      if (p > depth) { depth = p; P[0] = nx * p; P[1] = ny * p; P[2] = nz * p; }
    }
    return depth;
  }

  const TP = new Float32Array(3);

  function apply(mats, data, frame) {
    const t0 = performance.now();
    const st = APT_KITTY_DRAW.state;
    const sc = st.scale, cy = Math.cos(st.yaw), sy = Math.sin(st.yaw);
    let dt = lastT ? (t0 - lastT) / 1000 : 0.016;
    lastT = t0;
    if (dt > 0.1) dt = 0.1;
    support();
    tgt.fill(0);
    need.fill(0);
    let hits = 0, maxPen = 0;
    for (let i = 0; i < NS; i++) {
      const sp = SP[i], pid = sp[0], m = pid * 16;
      let lx = sp[1], ly = sp[2], lz = sp[3];
      if (pid === 1) {
        // tail samples: uv stored in SP[..][5]; find matching uv by using stored local coords
        TP[0] = lx; TP[1] = ly; TP[2] = lz;
        bendTail(frame, TP, sp[5]);
        lx = TP[0]; ly = TP[1]; lz = TP[2];
      }
      const k = pid * 3;
      // uncorrected position decides whether a correction is needed at all
      let mx = mats[m] * lx + mats[m + 4] * ly + mats[m + 8] * lz + mats[m + 12];
      let my = mats[m + 1] * lx + mats[m + 5] * ly + mats[m + 9] * lz + mats[m + 13];
      let mz = mats[m + 2] * lx + mats[m + 6] * ly + mats[m + 10] * lz + mats[m + 14];
      let wx = st.x + sc * (cy * mx + sy * mz);
      let wy = st.y + sc * my;
      let wz = st.z + sc * (-sy * mx + cy * mz);
      const raw = pen(wx, wy, wz, sp[4] * sc, pid >= 3 && pid <= 6);
      if (raw <= 0.0005) continue;
      // remaining penetration after the correction currently applied
      lx += cur[k]; ly += cur[k + 1]; lz += cur[k + 2];
      mx = mats[m] * lx + mats[m + 4] * ly + mats[m + 8] * lz + mats[m + 12];
      my = mats[m + 1] * lx + mats[m + 5] * ly + mats[m + 9] * lz + mats[m + 13];
      mz = mats[m + 2] * lx + mats[m + 6] * ly + mats[m + 10] * lz + mats[m + 14];
      wx = st.x + sc * (cy * mx + sy * mz);
      wy = st.y + sc * my;
      wz = st.z + sc * (-sy * mx + cy * mz);
      const depth = pen(wx, wy, wz, sp[4] * sc, pid >= 3 && pid <= 6);
      hits++;
      if (depth > maxPen) maxPen = depth;
      const px = (cy * P[0] - sy * P[2]) / sc;
      const py = P[1] / sc;
      const pz = (sy * P[0] + cy * P[2]) / sc;
      const ax = mats[m] * px + mats[m + 1] * py + mats[m + 2] * pz;
      const ay = mats[m + 4] * px + mats[m + 5] * py + mats[m + 6] * pz;
      const az = mats[m + 8] * px + mats[m + 9] * py + mats[m + 10] * pz;
      const cx = cur[k] + (depth > 0.0005 ? ax : 0);
      const cy2 = cur[k + 1] + (depth > 0.0005 ? ay : 0);
      const cz = cur[k + 2] + (depth > 0.0005 ? az : 0);
      if (!need[pid] || Math.abs(cx) + Math.abs(cy2) + Math.abs(cz) > Math.abs(tgt[k]) + Math.abs(tgt[k + 1]) + Math.abs(tgt[k + 2])) {
        tgt[k] = cx; tgt[k + 1] = cy2; tgt[k + 2] = cz;
      }
      need[pid] = 1;
    }
    const a = 1 - Math.exp(-RATE * dt);
    const lim = MAX_PUSH / sc;
    for (let p = 1; p <= 6; p++) {
      const k = p * 3;
      for (let c = 0; c < 3; c++) {
        const want = need[p] ? tgt[k + c] : 0;
        cur[k + c] += (want - cur[k + c]) * a;
      }
      const L = Math.hypot(cur[k], cur[k + 1], cur[k + 2]);
      if (L > lim) { const f = lim / L; cur[k] *= f; cur[k + 1] *= f; cur[k + 2] *= f; }
      if (L < 1e-5 && tgt[k] === 0 && tgt[k + 1] === 0 && tgt[k + 2] === 0) { cur[k] = 0; cur[k + 1] = 0; cur[k + 2] = 0; continue; }
      mats[p * 16 + 12] += cur[k];
      mats[p * 16 + 13] += cur[k + 1];
      mats[p * 16 + 14] += cur[k + 2];
    }
    stats.frames++;
    stats.hits += hits;
    stats.maxPen = maxPen;
    stats.lastMs = performance.now() - t0;
  }

  function bendTail(frame, p, uv) {
    const R = frame.tailRoot;
    let x = p[0], y = p[1], z = p[2];
    const pb = frame.tailPitchBase || 0, pt = frame.tailPitch || 0;
    if (Math.abs(pt) > 1e-6 || Math.abs(pb) > 1e-6) {
      const div = frame.tailPitchDiv || 0.28;
      const w = Math.min(1, Math.max(0, (uv - 0.035) / div));
      const an = pb + pt * w, c = Math.cos(an), s = Math.sin(an);
      const yy = y - R[1], zz = z - R[2];
      y = R[1] + yy * c - zz * s; z = R[2] + yy * s + zz * c;
    }
    const rl = frame.tailRoll || 0;
    if (Math.abs(rl) > 1e-6) {
      const c = Math.cos(rl), s = Math.sin(rl);
      const xx = x - R[0], yy = y - R[1];
      x = R[0] + xx * c - yy * s; y = R[1] + xx * s + yy * c;
    }
    const ty = frame.tailYaw || 0;
    if (Math.abs(ty) > 1e-6) {
      const div = frame.tailYawDiv || 0.35;
      const w = Math.min(1, Math.max(0, (uv - 0.035) / div));
      const an = ty * w, c = Math.cos(an), s = Math.sin(an);
      const xx = x - R[0], zz = z - R[2];
      x = R[0] + xx * c + zz * s; z = R[2] - xx * s + zz * c;
    }
    p[0] = x; p[1] = y; p[2] = z;
  }

  // Tail uniforms are uploaded after the part matrices, so tail samples use the values
  // captured on the previous upload (one frame old). Head and paws are corrected immediately.
  const TU = { tailPitch: 0, tailPitchBase: 0, tailPitchDiv: 0.28, tailYaw: 0, tailYawDiv: 0.35, tailRoll: 0 };
  const root = [0, 0.102, -0.133];
  TU.tailRoot = root;
  let hooked = null;
  function hookGL() {
    const gl = APT_KITTY_DRAW.getGL && APT_KITTY_DRAW.getGL();
    if (!gl || gl === hooked) return;
    const rend = APT_KITTY_DRAW.getRenderer && APT_KITTY_DRAW.getRenderer();
    const parts = rend && rend.gpu && rend.gpu.parts;
    if (!parts) return;
    hooked = gl;
    const origM = gl.uniformMatrix4fv, origF = gl.uniform1f, orig3 = gl.uniform3fv;
    gl.uniformMatrix4fv = function (loc, transpose, value) {
      if (value && value.length === 128 && window._M && !transpose && loc === parts.uPart) {
        try { apply(value, window._M.data, TU); } catch (e) { stats.err = String(e); }
      }
      return origM.call(this, loc, transpose, value);
    };
    gl.uniform1f = function (loc, v) {
      if (loc === parts.uTailPitch) TU.tailPitch = v;
      else if (loc === parts.uTailPitchBase) TU.tailPitchBase = v;
      else if (loc === parts.uTailPitchDiv) TU.tailPitchDiv = v;
      else if (loc === parts.uTailYaw) TU.tailYaw = v;
      else if (loc === parts.uTailYawDiv) TU.tailYawDiv = v;
      else if (loc === parts.uTailRoll) TU.tailRoll = v;
      return origF.call(this, loc, v);
    };
    gl.uniform3fv = function (loc, v) {
      if (loc === parts.uTailRoot && v) { root[0] = v[0]; root[1] = v[1]; root[2] = v[2]; }
      return orig3.call(this, loc, v);
    };
  }
  function wrapBind() {
    const G = window.KITTY_GPU_PARTS;
    if (!G || !G.bindAndUpload || G.bindAndUpload._nudge) return;
    const orig = G.bindAndUpload;
    function wrapped() {
      hookGL();
      return orig.apply(this, arguments);
    }
    wrapped._nudge = true;
    G.bindAndUpload = wrapped;
  }
  wrapBind();
  window.APT_KITTY_NUDGE = { stats: stats, cur: cur, samples: SP };
})();
