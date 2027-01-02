/* ==== kitty-tail-float.js — detached floating tail with smooth rounded base cap ====
 * Replaces the torso-attached open-root tail with a floating tail whose base is closed
 * by a smooth hemispherical cap, placed at a fixed gap off the torso surface (default
 * 0.021 world units, ~half the 0.0426 paw-to-body gap; tunable via ?tailgap=).
 * Provides base-pivot lookup, pose cap preservation + gap placement, and torso-follow
 * delta so every pose and animation preserves the gap cleanly.
 */
(function () {
"use strict";

const DEFAULT_GAP = 0.0168; // 0.021 * 0.8 (~20% closer; half paw gap * 0.8)
const BASE_RADIUS = 0.0162;
const TORSO_REAR_Z = -0.100;
const CAP_PHIS = [-Math.PI * 0.5, -Math.PI * 0.375, -Math.PI * 0.25, -Math.PI * 0.125, -Math.PI * 0.05];
const CAP_VS = [0.000, 0.005, 0.012, 0.020, 0.028];
const CAP_RINGS = CAP_PHIS.length;
const TUBE_V0 = 0.035;

function readGap() {
  if (typeof location === "undefined") return DEFAULT_GAP;
  const raw = new URLSearchParams(location.search || "").get("tailgap");
  if (raw == null || raw === "") return DEFAULT_GAP;
  const v = Number(raw);
  return Number.isFinite(v) ? Math.max(0, Math.min(0.12, v)) : DEFAULT_GAP;
}

const gap = readGap();

const sm = (t) => { const c = t < 0 ? 0 : t > 1 ? 1 : t; return c * c * (3 - 2 * c); };
const v3sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const v3add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const v3scale = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const v3cross = (a, b) => [a[1]*b[2] - a[2]*b[1], a[2]*b[0] - a[0]*b[2], a[0]*b[1] - a[1]*b[0]];
const v3norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0]/l, a[1]/l, a[2]/l]; };

function frameFromTang(tang, prevUp) {
  let side = v3cross(prevUp, tang);
  if (Math.hypot(side[0], side[1], side[2]) < 1e-4) side = v3cross([1, 0, 0], tang);
  side = v3norm(side);
  const up = v3norm(v3cross(tang, side));
  return { side, up };
}

function buildTail(ctx) {
  const gGap = readGap();
  const ns = 14, reg = 8;
  // Base hemisphere center sits at TORSO_REAR_Z - gGap - BASE_RADIUS so the cap pole
  // sits at TORSO_REAR_Z - gGap (exact surface gap = gGap from torso rear).
  const rootZ = TORSO_REAR_Z - gGap - BASE_RADIUS;
  const dz = rootZ - (-0.080); // shift relative to old embedded root (-0.080)
  // Scale shift gently along the S-curve so tail stays compact and balanced
  const baseCtrl = [
    [0.000, 0.102, -0.080],
    [0.010, 0.100, -0.114],
    [0.026, 0.108, -0.146],
    [0.044, 0.130, -0.170],
    [0.056, 0.162, -0.180],
    [0.060, 0.196, -0.176],
    [0.054, 0.222, -0.162],
    [0.046, 0.234, -0.146],
  ];
  const ctrl = baseCtrl.map((p, idx) => {
    const f = idx === 0 ? 1.0 : 0.72 + 0.28 * (1 - idx / (baseCtrl.length - 1));
    return [p[0], p[1], p[2] + dz * f];
  });
  // Keep ctrl[0] -> ctrl[1] tangent pointing cleanly away from torso (-z)
  ctrl[1][2] = Math.min(ctrl[1][2], ctrl[0][2] - 0.028);

  const pts = [], rads = [];
  for (let i = 0; i < ctrl.length - 1; i++) {
    const p0 = ctrl[Math.max(0, i - 1)], p1 = ctrl[i], p2 = ctrl[i + 1], p3 = ctrl[Math.min(ctrl.length - 1, i + 2)];
    for (const s of (i === ctrl.length - 2 ? [0, 0.5, 1] : [0, 0.5])) {
      const s2 = s * s, s3 = s2 * s;
      const pt = [0, 1, 2].map(k => 0.5 * ((2*p1[k]) + (-p0[k]+p2[k])*s + (2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*s2 + (-p0[k]+3*p1[k]-3*p2[k]+p3[k])*s3));
      const u = (i + s) / (ctrl.length - 1);
      pts.push(pt);
      const tq = Math.min(1, Math.max(0, (u - 0.40) / 0.60));   // even taper (same curve as KITTY_TAIL_PROFILE, cap at u=1)
      rads.push(BASE_RADIUS * (1 - 0.70 * ((tq < 0.2 ? tq * tq / 0.4 : tq - 0.1) / 0.9)));
    }
  }

  const g = [];
  // 1. Smooth hemispherical base cap (5 rings from pole phi=-PI/2 to -0.05*PI)
  const tang0 = v3norm(v3sub(pts[1], pts[0]));
  const f0 = frameFromTang(tang0, [0, 1, 0]);
  const r0 = rads[0];
  for (let ci = 0; ci < CAP_RINGS; ci++) {
    const phi = CAP_PHIS[ci];
    const kR = Math.cos(phi);
    const kZ = Math.sin(phi); // negative: extends toward torso (-tang0)
    const cP = v3add(pts[0], v3scale(tang0, r0 * kZ));
    const ring = [];
    for (let j = 0; j < ns; j++) {
      const a = (j / ns) * Math.PI * 2;
      const off = v3add(v3scale(f0.side, Math.cos(a) * r0 * kR), v3scale(f0.up, Math.sin(a) * r0 * kR));
      ring.push({ p: v3add(cP, off), u: j / ns, v: CAP_VS[ci], reg });
    }
    g.push(ring);
  }

  // 2. Main S-curve tube (v = TUBE_V0 .. 0.965)
  let prevUp = f0.up;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], r = rads[i];
    const vv = TUBE_V0 + (i / (pts.length - 1)) * (0.965 - TUBE_V0);
    const tang = i === 0 ? tang0
      : i === pts.length - 1 ? v3norm(v3sub(pts[i], pts[i - 1]))
      : v3norm(v3sub(pts[i + 1], pts[i - 1]));
    const fr = frameFromTang(tang, prevUp);
    prevUp = fr.up;
    const ring = [];
    for (let j = 0; j < ns; j++) {
      const a = (j / ns) * Math.PI * 2;
      const off = v3add(v3scale(fr.side, Math.cos(a) * r), v3scale(fr.up, Math.sin(a) * r));
      ring.push({ p: v3add(p, off), u: j / ns, v: vv, reg });
    }
    g.push(ring);
  }

  // 3. Smooth hemispherical tip cap
  const pL = pts[pts.length - 1], rL = rads[rads.length - 1];
  const tangL = v3norm(v3sub(pL, pts[pts.length - 2]));
  const fL = frameFromTang(tangL, prevUp);
  for (const [kR, kZ, vv] of [[0.86, 0.42, 0.978], [0.52, 0.78, 0.990], [0.0, 0.98, 1.0]]) {
    const cP = v3add(pL, v3scale(tangL, rL * kZ * 3.0));   // elongated round bullet tip
    const ring = [];
    for (let j = 0; j < ns; j++) {
      const a = (j / ns) * Math.PI * 2;
      const off = v3add(v3scale(fL.side, Math.cos(a) * rL * kR), v3scale(fL.up, Math.sin(a) * rL * kR));
      ring.push({ p: v3add(cP, off), u: j / ns, v: vv, reg });
    }
    g.push(ring);
  }

  ctx.emitGrid(g, true);
  return { root: pts[0], gap: gGap, radius: BASE_RADIUS };
}

function groupRings(src, tail) {
  const byV = new Map();
  for (let v = tail.start; v < tail.start + tail.count; v++) {
    const key = Math.round(src[v * 13 + 7] * 1000);
    if (!byV.has(key)) byV.set(key, []);
    byV.get(key).push(v);
  }
  return [...byV.entries()].sort((a, b) => a[0] - b[0]).map(([k, idx]) => ({ v: k / 1000, idx }));
}

function ringCenter(data, idx) {
  let x = 0, y = 0, z = 0;
  for (const v of idx) { const o = v * 13; x += data[o]; y += data[o + 1]; z += data[o + 2]; }
  const n = idx.length || 1;
  return [x / n, y / n, z / n];
}

function basePivot(model, data) {
  const tail = model.parts.find(p => p.name === "tail");
  if (!tail) return [0, 0, 0];
  const rings = groupRings(data, tail);
  // Base hemisphere center is ring CAP_RINGS (the first tube ring where cap meets tube)
  const rIdx = rings.length > CAP_RINGS ? CAP_RINGS : 0;
  return ringCenter(data, rings[rIdx].idx);
}

// Rebuilds the 5 hemispherical base cap rings smoothly at the pose's remapped tube start (ring CAP_RINGS)
// so posing never crushes or pinches the rounded cap.
function rebuildPoseCap(src, out, tail) {
  const rings = groupRings(src, tail);
  if (rings.length <= CAP_RINGS + 1) return;
  const r0 = rings[CAP_RINGS], r1 = rings[CAP_RINGS + 1];
  const c0 = ringCenter(out, r0.idx);
  const c1 = ringCenter(out, r1.idx);
  const tang = v3norm(v3sub(c1, c0));

  // Measure actual remapped tube radius at ring CAP_RINGS and build per-u radial directions
  let avgR = 0;
  const dirByU = new Map();
  for (const v of r0.idx) {
    const o = v * 13;
    const dx = out[o] - c0[0], dy = out[o + 1] - c0[1], dz = out[o + 2] - c0[2];
    const dot = dx * tang[0] + dy * tang[1] + dz * tang[2];
    const rx = dx - tang[0] * dot, ry = dy - tang[1] * dot, rz = dz - tang[2] * dot;
    const rl = Math.hypot(rx, ry, rz) || 1;
    avgR += rl / r0.idx.length;
    const uk = Math.round(out[o + 6] * 1000);
    dirByU.set(uk, [rx / rl, ry / rl, rz / rl]);
  }
  const rad = avgR || BASE_RADIUS;

  for (let ci = 0; ci < CAP_RINGS; ci++) {
    const phi = CAP_PHIS[ci];
    const kR = Math.cos(phi), kZ = Math.sin(phi);
    const cP = v3add(c0, v3scale(tang, rad * kZ));
    for (const v of rings[ci].idx) {
      const o = v * 13;
      const uk = Math.round(out[o + 6] * 1000);
      const dir = dirByU.get(uk) || [1, 0, 0];
      out[o]     = cP[0] + dir[0] * rad * kR;
      out[o + 1] = cP[1] + dir[1] * rad * kR;
      out[o + 2] = cP[2] + dir[2] * rad * kR;
      // Smooth spherical outward normal on the hemisphere
      const nx = dir[0] * kR + tang[0] * kZ;
      const ny = dir[1] * kR + tang[1] * kZ;
      const nz = dir[2] * kR + tang[2] * kZ;
      const nl = Math.hypot(nx, ny, nz) || 1;
      out[o + 3] = nx / nl; out[o + 4] = ny / nl; out[o + 5] = nz / nl;
    }
  }
}

function uniquePts(data, part) {
  const seen = new Set(), pts = [];
  for (let v = part.start; v < part.start + part.count; v++) {
    const o = v * 13;
    const k = Math.round(data[o]*2000) + "," + Math.round(data[o+1]*2000) + "," + Math.round(data[o+2]*2000);
    if (seen.has(k)) continue;
    seen.add(k);
    pts.push([data[o], data[o + 1], data[o + 2]]);
  }
  return pts;
}

function minGapPair(a, b) {
  let best = Infinity, bestA = a[0], bestB = b[0];
  for (let i = 0; i < a.length; i++) {
    const ax = a[i][0], ay = a[i][1], az = a[i][2];
    for (let j = 0; j < b.length; j++) {
      const dx = b[j][0] - ax, dy = b[j][1] - ay, dz = b[j][2] - az;
      const d2 = dx*dx + dy*dy + dz*dz;
      if (d2 < best) { best = d2; bestA = a[i]; bestB = b[j]; }
    }
  }
  return { gap: Math.sqrt(best), a: bestA, b: bestB };
}

// Rebuilds the smooth cap and places the tail at the exact fixed gap off the torso surface.
function placePoseTail(model, src, out, poseName) {
  const P = Object.fromEntries(model.parts.map(p => [p.name, p]));
  if (!P.tail || !P.torso) return;
  rebuildPoseCap(src, out, P.tail);

  // Keep floor-resting poses grounded at y = 0.0012
  const grounded = poseName === "loaf" || poseName === "donut" || poseName === "sit" || poseName === "lie";
  if (grounded) {
    let minY = Infinity;
    for (let v = P.tail.start; v < P.tail.start + P.tail.count; v++) {
      const y = out[v * 13 + 1]; if (y < minY) minY = y;
    }
    const dy = 0.0012 - minY;
    for (let v = P.tail.start; v < P.tail.start + P.tail.count; v++) out[v * 13 + 1] += dy;
  }

  const targetGap = readGap();
  const torsoPts = uniquePts(out, P.torso);
  const torsoC = [0, 0, 0];
  for (const p of torsoPts) { torsoC[0] += p[0]; torsoC[1] += p[1]; torsoC[2] += p[2]; }
  torsoC[0] /= torsoPts.length; torsoC[1] /= torsoPts.length; torsoC[2] /= torsoPts.length;

  // Outward direction from torso center to tail base pivot (horizontal XZ for grounded poses)
  const piv = basePivot(model, out);
  let dir = [piv[0] - torsoC[0], grounded ? 0 : piv[1] - torsoC[1], piv[2] - torsoC[2]];
  dir = v3norm(dir);

  // Iteratively shift tail along outward dir so min surface gap == targetGap (converges in ~3-5 steps)
  for (let iter = 0; iter < 8; iter++) {
    const tailPts = uniquePts(out, P.tail);
    const mg = minGapPair(torsoPts, tailPts);
    const err = targetGap - mg.gap;
    if (Math.abs(err) < 0.0003) break;
    // Check if tail is currently penetrating torso (closest tail point closer to torsoC than closest torso point)
    const dTail = Math.hypot(mg.b[0] - torsoC[0], mg.b[2] - torsoC[2]);
    const dTorso = Math.hypot(mg.a[0] - torsoC[0], mg.a[2] - torsoC[2]);
    const step = dTail < dTorso ? (dTorso - dTail + targetGap) : err * 0.95;
    for (let v = P.tail.start; v < P.tail.start + P.tail.count; v++) {
      const o = v * 13;
      out[o] += dir[0] * step;
      out[o + 1] += dir[1] * step;
      out[o + 2] += dir[2] * step;
    }
  }
}

// Compute exact (dx, dy, dz) for the tail base pivot to follow a torso transform
// (scale sx,sy,sz -> rotX -> rotZ around torsoPivot, then translate dx,dy,dz).
function followTorso(tailRoot, torsoTr) {
  if (!torsoTr) return [0, 0, 0];
  const pv = torsoTr.pivot || [0, 0, 0];
  let x = (tailRoot[0] - pv[0]) * (torsoTr.sx != null ? torsoTr.sx : 1);
  let y = (tailRoot[1] - pv[1]) * (torsoTr.sy != null ? torsoTr.sy : 1);
  let z = (tailRoot[2] - pv[2]) * (torsoTr.sz != null ? torsoTr.sz : 1);
  const rx = torsoTr.rotX || 0, rz = torsoTr.rotZ || 0;
  if (rx) {
    const cx = Math.cos(rx), sx = Math.sin(rx);
    const y1 = y * cx - z * sx, z1 = y * sx + z * cx;
    y = y1; z = z1;
  }
  if (rz) {
    const cz = Math.cos(rz), sz = Math.sin(rz);
    const x1 = x * cz - y * sz, y1 = x * sz + y * cz;
    x = x1; y = y1;
  }
  return [
    pv[0] + x + (torsoTr.dx || 0) - tailRoot[0],
    pv[1] + y + (torsoTr.dy || 0) - tailRoot[1],
    pv[2] + z + (torsoTr.dz || 0) - tailRoot[2],
  ];
}

// Pin tail part (pid=1) to the torso's rear attachment point with the exact surface gap,
// carrying the torso's full rotation (rotX, rotZ) around tailRoot and translating tailRoot
// to A' + n' * (gap + BASE_RADIUS), where A' = T_torso(A) and n' = R_torso * (0,0,-1).
function pinTailToTorso(frame, tailRoot, torsoTr, G) {
  if (!torsoTr || !G || !G.setTRS) return;
  const pv = torsoTr.pivot || [0, 0.102, -0.002];
  const sx = torsoTr.sx != null ? torsoTr.sx : 1;
  const sy = torsoTr.sy != null ? torsoTr.sy : 1;
  const sz = torsoTr.sz != null ? torsoTr.sz : 1;
  const rx = torsoTr.rotX || 0, rz = torsoTr.rotZ || 0;
  const cx = Math.cos(rx), snx = Math.sin(rx);
  const cz = Math.cos(rz), snz = Math.sin(rz);
  function rotZX(vx, vy, vz) {
    // Rz * Rx * v
    const y1 = vy * cx - vz * snx, z1 = vy * snx + vz * cx;
    const x2 = vx * cz - y1 * snz, y2 = vx * snz + y1 * cz;
    return [x2, y2, z1];
  }
  // Rest torso rear surface attachment point A = [0, 0.102, TORSO_REAR_Z]
  const ax = (0 - pv[0]) * sx, ay = (0.102 - pv[1]) * sy, az = (TORSO_REAR_Z - pv[2]) * sz;
  const aRot = rotZX(ax, ay, az);
  const aW = [pv[0] + aRot[0] + (torsoTr.dx || 0), pv[1] + aRot[1] + (torsoTr.dy || 0), pv[2] + aRot[2] + (torsoTr.dz || 0)];
  // Rotated outward rear normal n' = R_torso * (0, 0, -1)
  const nW = rotZX(0, 0, -1);
  const dist = readGap() + BASE_RADIUS;
  const targetRoot = [aW[0] + nW[0] * dist, aW[1] + nW[1] * dist, aW[2] + nW[2] * dist];
  const tx = targetRoot[0] - tailRoot[0];
  const ty = targetRoot[1] - tailRoot[1];
  const tz = targetRoot[2] - tailRoot[2];
  G.setTRS(frame, 1, tailRoot, 1, 1, 1, rx, 0, rz, tx, ty, tz, "ZX");
}

const api = {
  DEFAULT_GAP,
  BASE_RADIUS,
  CAP_RINGS,
  TUBE_V0,
  get gap() { return readGap(); },
  buildTail,
  basePivot,
  rebuildPoseCap,
  placePoseTail,
  followTorso,
  pinTailToTorso,
};
if (typeof window !== "undefined") window.KITTY_TAIL_FLOAT = api;
if (typeof globalThis !== "undefined") globalThis.KITTY_TAIL_FLOAT = api;
if (typeof module !== "undefined" && module.exports) module.exports = api;
})();
