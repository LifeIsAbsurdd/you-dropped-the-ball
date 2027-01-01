/* ==== kitty-groom-wipe.js — kt35 groom mouth wipes ====
 * Replaces the face-lick strokes with 3 downward wipes (0.50 s each) in both
 * lick paw and re-lick. The paw pad (toes up) presses directly onto the mouth
 * just under the nose, slides evenly down to the chin in contact with the
 * muzzle surface, lifts ~0.012 off the face, and returns to the top.
 * Uses exact ray-triangle depth to the rendered head surface directly behind
 * the pad center along world Z, so there is zero slope bias and zero gap.
 */
(function () {
"use strict";

const sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const lerp = (a, b, t) => a + (b - a) * t;
const unit = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const WIPE = 0.50;
const WIPES = 3;
const CONTACT = 0.0006;
const LIFT = 0.012;

// Re-time groom F so both lick paw and re-lick fit exactly 3 wipes of WIPE s,
// shifting the subsequent wash phases cleanly without cutting wipes.
function retimeGroom() {
  const g = window.KITTY_GROOM_GPU;
  if (!g || !g.F || g.__kt35Retimed) return;
  const F = g.F;
  F.up = 0.30;
  F.lick0 = 0.30;
  F.lick1 = +(F.lick0 + WIPES * WIPE).toFixed(4);     // 1.80
  F.ear = +(F.lick1 + 0.30).toFixed(4);               // 2.10
  F.w1 = +(F.ear + 0.75).toFixed(4);                  // 2.85
  F.back0 = F.re0 = +(F.w1 + 0.25).toFixed(4);        // 3.10
  F.re1 = +(F.re0 + WIPES * WIPE).toFixed(4);         // 4.60
  F.ear2 = +(F.re1 + 0.30).toFixed(4);                // 4.90
  F.w2 = +(F.ear2 + 0.75).toFixed(4);                 // 5.65
  F.ret = +(F.w2 + 0.38).toFixed(4);                  // 6.03
  if (g.END) g.END.face = F.ret;
  if (g.CYCLE) g.CYCLE.face = Math.ceil((F.ret + 0.8) * 10) / 10;
  g.__kt35Retimed = true;
}
retimeGroom();

const state = {
  padGapZ: null,
  padCenterGapZ: null,
  pawY: null,
  wipe: -1,
  phase: "idle",
  slide: 0,
  want: CONTACT,
};

function xf(M, id, p) {
  const m = id * 16;
  return [
    M[m] * p[0] + M[m + 4] * p[1] + M[m + 8] * p[2] + M[m + 12],
    M[m + 1] * p[0] + M[m + 5] * p[1] + M[m + 9] * p[2] + M[m + 13],
    M[m + 2] * p[0] + M[m + 6] * p[1] + M[m + 10] * p[2] + M[m + 14],
  ];
}

function mulMat3(A, B) {
  const out = new Array(9);
  for (let c = 0; c < 3; c++) {
    for (let r = 0; r < 3; r++) {
      out[c * 3 + r] = A[r] * B[c * 3] + A[4 + r] * B[c * 3 + 1] + A[8 + r] * B[c * 3 + 2];
    }
  }
  return out;
}

// Exact max Z on a triangle mesh at (x, y) via 2D barycentric ray-triangle test along Z.
function surfaceZAt(tris, x, y) {
  let best = -1e9;
  for (let i = 0; i < tris.length; i++) {
    const t = tris[i];
    if (x < t.minX || x > t.maxX || y < t.minY || y > t.maxY) continue;
    const a = t.a, b = t.b, c = t.c;
    const den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
    if (Math.abs(den) < 1e-12) continue;
    const w0 = ((b[1] - c[1]) * (x - c[0]) + (c[0] - b[0]) * (y - c[1])) / den;
    if (w0 < -1e-4) continue;
    const w1 = ((c[1] - a[1]) * (x - c[0]) + (a[0] - c[0]) * (y - c[1])) / den;
    if (w1 < -1e-4) continue;
    const w2 = 1 - w0 - w1;
    if (w2 < -1e-4) continue;
    const z = w0 * a[2] + w1 * b[2] + w2 * c[2];
    if (z > best) best = z;
  }
  return best > -1e8 ? best : null;
}

let cache = null, cacheData = null;
function geometry(model, data) {
  if (cache && cacheData === data) return cache;
  const grab = name => {
    const p = model.parts.find(x => x.name === name);
    const out = [];
    if (!p) return out;
    for (let v = p.start; v < p.start + p.count; v++) {
      out.push([data[v * 13], data[v * 13 + 1], data[v * 13 + 2]]);
    }
    return out;
  };
  const head = grab("head");
  const pawL = grab("frontPawL");
  const pawR = grab("frontPawR");

  // Front-facing head triangles in head-local space (z > 0.01) for fast exact surface queries.
  const headTrisLocal = [];
  for (let i = 0; i + 2 < head.length; i += 3) {
    const a = head[i], b = head[i + 1], c = head[i + 2];
    if (a[2] < 0.01 && b[2] < 0.01 && c[2] < 0.01) continue;
    headTrisLocal.push({
      a, b, c,
      minX: Math.min(a[0], b[0], c[0]), maxX: Math.max(a[0], b[0], c[0]),
      minY: Math.min(a[1], b[1], c[1]), maxY: Math.max(a[1], b[1], c[1]),
    });
  }

  let minY = 1e9, maxY = -1e9;
  for (const p of head) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
  const mouthTopY = minY + (maxY - minY) * 0.282; // ~0.223, top of mouth just under nose
  const chinY = minY + (maxY - minY) * 0.085;     // ~0.195, chin

  // Exact local muzzle z(y) via ray-triangle intersection, smoothed slightly for normal slope.
  const muzzleZLocal = y => {
    const z = surfaceZAt(headTrisLocal, 0, y);
    return z != null ? z : 0.07;
  };
  const muzzleSlopeLocal = y => {
    const h = 0.012;
    const y1 = Math.min(0.242, y + h), y0 = Math.max(0.188, y - h);
    const z1 = muzzleZLocal(y1), z0 = muzzleZLocal(y0);
    return Math.max(0.35, Math.min(1.45, (z1 - z0) / (y1 - y0 || 0.01)));
  };

  const padInfo = verts => {
    let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of verts) {
      for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); }
    }
    const cx = (lo[0] + hi[0]) * 0.5, cz = (lo[2] + hi[2]) * 0.5;
    const center = [cx, lo[1], cz];
    // Sample vertices on the flat central pad surface facing -Y.
    const patch = [];
    for (let i = 0; i < verts.length; i += 2) {
      const p = verts[i];
      if (Math.abs(p[0] - cx) < 0.010 && p[1] < lo[1] + 0.0035 && Math.abs(p[2] - cz) < 0.012) patch.push(p);
    }
    return { center, patch: patch.length ? patch : [center], lo, hi };
  };

  cache = {
    head, headTrisLocal, pawL, pawR,
    padL: padInfo(pawL),
    padR: padInfo(pawR),
    muzzleZLocal,
    muzzleSlopeLocal,
    mouthTopY,
    chinY,
  };
  cacheData = data;
  return cache;
}

// Even downward slide from frame 1, lift off at chin, return up off the face, touch at top.
function wipeCurve(u) {
  if (u < 0.62) {
    const s = u / 0.62;
    const slide = 0.35 * s + 0.65 * sm(s);
    return { slide, gap: CONTACT };
  }
  if (u < 0.72) {
    return { slide: 1, gap: lerp(CONTACT, LIFT, sm((u - 0.62) / 0.10)) };
  }
  if (u < 0.92) {
    return { slide: 1 - sm((u - 0.72) / 0.20), gap: LIFT };
  }
  return { slide: 0, gap: lerp(LIFT, CONTACT, sm((u - 0.92) / 0.08)) };
}

function buildWipeMatrix(HM, mir, geo, curve) {
  const y = lerp(geo.mouthTopY, geo.chinY, curve.slide);
  const z0 = geo.muzzleZLocal(y);
  const dzdy = geo.muzzleSlopeLocal(y);
  // Outward muzzle normal in head-local space: points +Z and -Y along the curved muzzle.
  const n = unit([0, -dzdy * 0.85, 1]);
  // Upward tangent along the muzzle surface (toes point up toward the nose).
  const tUp = unit([0, n[2], -n[1]]);
  // Right-handed basis: col1 (+Y dorsal paw) = n, col2 (+Z toes) = tUp, col0 (+X) = col1 x col2.
  const xAxis = [
    n[1] * tUp[2] - n[2] * tUp[1],
    n[2] * tUp[0] - n[0] * tUp[2],
    n[0] * tUp[1] - n[1] * tUp[0],
  ];
  const Rlocal = [
    xAxis[0], xAxis[1], xAxis[2],
    n[0], n[1], n[2],
    tUp[0], tUp[1], tUp[2],
  ];

  const Rw = mulMat3(HM, Rlocal);

  // Target pad-center point on the exact muzzle surface in head-local space -> world space.
  const pLocal = [mir * 0.002, y, z0];
  const pWorld = [
    HM[0] * pLocal[0] + HM[4] * pLocal[1] + HM[8] * pLocal[2] + HM[12],
    HM[1] * pLocal[0] + HM[5] * pLocal[1] + HM[9] * pLocal[2] + HM[13],
    HM[2] * pLocal[0] + HM[6] * pLocal[1] + HM[10] * pLocal[2] + HM[14],
  ];
  // Lift outward along world Z/normal so side view clearly shows the lift between wipes.
  const nw = unit([
    HM[0] * n[0] + HM[4] * n[1] + HM[8] * n[2],
    HM[1] * n[0] + HM[5] * n[1] + HM[9] * n[2],
    HM[2] * n[0] + HM[6] * n[1] + HM[10] * n[2],
  ]);

  const pad = mir > 0 ? geo.padR : geo.padL;
  const pc = pad.center;
  const rotatedC = [
    Rw[0] * pc[0] + Rw[3] * pc[1] + Rw[6] * pc[2],
    Rw[1] * pc[0] + Rw[4] * pc[1] + Rw[7] * pc[2],
    Rw[2] * pc[0] + Rw[5] * pc[1] + Rw[8] * pc[2],
  ];

  const tx = pWorld[0] + nw[0] * curve.gap - rotatedC[0];
  const ty = pWorld[1] + nw[1] * curve.gap - rotatedC[1];
  const tz = pWorld[2] + nw[2] * curve.gap - rotatedC[2];

  const mat = [
    Rw[0], Rw[1], Rw[2], 0,
    Rw[3], Rw[4], Rw[5], 0,
    Rw[6], Rw[7], Rw[8], 0,
    tx, ty, tz, 1,
  ];
  return { mat, norm: Rw, nw, pad };
}

function blendPaw(frame, pawId, targetMat, targetNorm, w) {
  const M = frame.mats, N = frame.norms, m = pawId * 16, n = pawId * 9;
  if (w >= 0.999) {
    for (let i = 0; i < 16; i++) M[m + i] = targetMat[i];
    if (N) for (let i = 0; i < 9; i++) N[n + i] = targetNorm[i];
    return;
  }
  for (let i = 0; i < 12; i++) M[m + i] = lerp(M[m + i], targetMat[i], w);
  const c0 = unit([M[m], M[m + 1], M[m + 2]]);
  let c1 = [M[m + 4], M[m + 5], M[m + 6]];
  const d01 = c0[0] * c1[0] + c0[1] * c1[1] + c0[2] * c1[2];
  c1 = unit([c1[0] - d01 * c0[0], c1[1] - d01 * c0[1], c1[2] - d01 * c0[2]]);
  const c2 = [c0[1] * c1[2] - c0[2] * c1[1], c0[2] * c1[0] - c0[0] * c1[2], c0[0] * c1[1] - c0[1] * c1[0]];
  M[m] = c0[0]; M[m + 1] = c0[1]; M[m + 2] = c0[2]; M[m + 3] = 0;
  M[m + 4] = c1[0]; M[m + 5] = c1[1]; M[m + 6] = c1[2]; M[m + 7] = 0;
  M[m + 8] = c2[0]; M[m + 9] = c2[1]; M[m + 10] = c2[2]; M[m + 11] = 0;
  M[m + 12] = lerp(M[m + 12], targetMat[12], w);
  M[m + 13] = lerp(M[m + 13], targetMat[13], w);
  M[m + 14] = lerp(M[m + 14], targetMat[14], w);
  M[m + 15] = 1;
  if (N) {
    N[n] = c0[0]; N[n + 1] = c0[1]; N[n + 2] = c0[2];
    N[n + 3] = c1[0]; N[n + 4] = c1[1]; N[n + 5] = c1[2];
    N[n + 6] = c2[0]; N[n + 7] = c2[1]; N[n + 8] = c2[2];
  }
}

function buildWorldHeadTris(M, geo) {
  const out = new Array(geo.headTrisLocal.length);
  for (let i = 0; i < geo.headTrisLocal.length; i++) {
    const t = geo.headTrisLocal[i];
    const a = xf(M, 2, t.a), b = xf(M, 2, t.b), c = xf(M, 2, t.c);
    out[i] = {
      a, b, c,
      minX: Math.min(a[0], b[0], c[0]), maxX: Math.max(a[0], b[0], c[0]),
      minY: Math.min(a[1], b[1], c[1]), maxY: Math.max(a[1], b[1], c[1]),
    };
  }
  return out;
}

function measurePadToMuzzle(M, pawId, geo, mir, worldTris) {
  const pad = mir > 0 ? geo.padR : geo.padL;
  const padC = xf(M, pawId, pad.center);
  const mzCenter = surfaceZAt(worldTris, padC[0], padC[1]);
  const padCenterGapZ = mzCenter != null ? padC[2] - mzCenter : null;
  let minPatchGap = 1e9;
  for (let i = 0; i < pad.patch.length; i++) {
    const w = xf(M, pawId, pad.patch[i]);
    const mz = surfaceZAt(worldTris, w[0], w[1]);
    if (mz != null) {
      const g = w[2] - mz;
      if (g < minPatchGap) minPatchGap = g;
    }
  }
  const padGapZ = minPatchGap < 1e8 ? minPatchGap : padCenterGapZ;
  return { padCenterGapZ, padGapZ, pawY: padC[1], muzzleZ: mzCenter };
}

function applyWipe(model, data, frame) {
  retimeGroom();
  const g = window.KITTY_GROOM_GPU;
  if (!g || !g.state || !frame || !frame.mats) return false;
  const ph = g.state.phase;
  const t = g.state.time || 0;
  const F = g.F;
  const mir = g.state.mirror || 1;
  const pawId = mir > 0 ? 4 : 3;
  const M = frame.mats;
  const geo = geometry(model, data);

  let weight = 0, curve = null, wi = -1;
  if (ph === "lick paw" || ph === "re-lick") {
    const t0 = ph === "lick paw" ? F.lick0 : F.re0;
    const local = Math.max(0, t - t0);
    wi = Math.min(WIPES - 1, Math.floor(local / WIPE));
    const u = Math.max(0, Math.min(1, (local - wi * WIPE) / WIPE));
    curve = wipeCurve(u);
    weight = 1;
  } else if (ph === "paw up" && t > F.up - 0.14) {
    weight = sm((t - (F.up - 0.14)) / 0.14);
    curve = { slide: 0, gap: lerp(LIFT * 1.4, CONTACT, weight) };
  } else if (ph === "to ear") {
    const t0 = t < F.ear ? F.lick1 : F.re1;
    const dt = t - t0;
    if (dt >= 0 && dt < 0.14) {
      weight = 1 - sm(dt / 0.14);
      curve = { slide: 0, gap: lerp(CONTACT, LIFT, 1 - weight) };
    }
  } else if (ph === "back to mouth" && t > F.re0 - 0.12) {
    weight = sm((t - (F.re0 - 0.12)) / 0.12);
    curve = { slide: 0, gap: lerp(LIFT, CONTACT, weight) };
  }

  if (weight <= 0.001 || !curve) {
    state.phase = ph || "idle";
    return false;
  }

  // Gentle head nod following the downward slide.
  M[2 * 16 + 13] -= curve.slide * 0.0028 * weight;

  const HM = M.subarray(32, 48);
  const built = buildWipeMatrix(HM, mir, geo, curve);
  blendPaw(frame, pawId, built.mat, built.norm, weight);

  const worldTris = buildWorldHeadTris(M, geo);
  if (weight >= 0.999) {
    const m0 = measurePadToMuzzle(M, pawId, geo, mir, worldTris);
    if (m0.padCenterGapZ != null) {
      M[pawId * 16 + 14] += (curve.gap - m0.padCenterGapZ);
    }
  }

  const meas = measurePadToMuzzle(M, pawId, geo, mir, worldTris);
  state.padGapZ = meas.padGapZ;
  state.padCenterGapZ = meas.padCenterGapZ;
  state.pawY = meas.pawY;
  state.wipe = wi;
  state.phase = ph;
  state.slide = curve.slide;
  state.want = curve.gap;
  return true;
}

if (window.KITTY_GPU_PARTS && KITTY_GPU_PARTS.bindAndUpload) {
  const orig = KITTY_GPU_PARTS.bindAndUpload;
  KITTY_GPU_PARTS.bindAndUpload = function (gl, gpu, data, frame) {
    const result = orig.apply(this, arguments);
    if (gpu && gpu.parts && gpu.parts.model && frame) {
      const active = applyWipe(gpu.parts.model, data, frame);
      if (active) {
        window.__ktWipeUpload = true;
        orig.call(this, gl, gpu, data, frame);
        window.__ktWipeUpload = false;
      }
    }
    return result;
  };
}

window.KITTY_GROOM_WIPE = { state, WIPE, WIPES, CONTACT, LIFT };
})();
