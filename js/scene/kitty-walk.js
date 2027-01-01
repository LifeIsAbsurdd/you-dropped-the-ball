/* ==== kitty-walk.js — walk and idle animations for the floating big-head kitten ====
 * Reuses cat-sketch-float.js foot-path timing (CYCLE 1.0, DUTY 0.62, LH 0 / LF 0.25 / RH 0.5 / RF 0.75)
 * scaled to the kitten's oversized paws & compact oval body:
 *   - applyWalk(t, data): 2x/cycle torso bob + roll + pitch, lagged floating head follow-through
 *     (0.10 s lag, guaranteed clear gap), traveling-wave tail sway, flat stance paws with zero slide,
 *     clearance-guarded swing toe-roll, and dynamic shrinking/fading contact shadows.
 *   - applyIdle(t, data): slow 2.5 s breathing bob on torso, out-of-phase gentle head bob & tilt,
 *     slow tail sway, cute periodic 0.15 s eye blinks (squash around eyeCenterY), planted paws.
 */
(function () {
"use strict";

const CYCLE = 1.0;
const DUTY = 0.62;
const STRIDE = 0.056;       // scaled to kitten's oversized paws & compact stance
const LIFT = 0.022;         // proportional kitten lift with clear torso-paw clearance
const PHASE = { hindPawL: 0, frontPawL: 0.25, hindPawR: 0.5, frontPawR: 0.75 };
const HEAD_PARTS = new Set(["head", "ears", "eyes", "faceDetails", "eyelids"]);
const PAW_PARTS = new Set(["frontPawL", "frontPawR", "hindPawL", "hindPawR"]);
const D = 180 / Math.PI;
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const sm = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

function foot(u) {
  u = ((u % 1) + 1) % 1;
  const half = STRIDE / 2;
  if (u < DUTY) return { z: half - STRIDE * (u / DUTY), y: 0, swing: 0, u, s: 0 };
  const s = (u - DUTY) / (1 - DUTY);
  const e = sm(s);
  const arc = Math.sin(Math.PI * s);
  return { z: -half + STRIDE * e, y: LIFT * arc, swing: arc, u, s };
}

function swingRoll(f, maxDeg) {
  if (!f.swing || f.y < 0.002) return 0;
  const s = f.s, env = Math.sin(Math.PI * s);
  const deg = s < 0.5 ? maxDeg * Math.sin(Math.PI * (s / 0.5)) : -maxDeg * 0.55 * Math.sin(Math.PI * ((s - 0.5) / 0.5));
  const maxSafe = Math.asin(Math.min(1, (f.y * 0.85) / 0.036)) * D;
  return clamp(deg * env, -maxSafe, maxSafe);
}

// Rigid Euler XYZ transform around pivot (px, py, pz) + translation (tx, ty, tz) + optional scale (sx, sy, sz)
function xformRange(src, out, start, count, piv, rotDeg, trans, scale) {
  const rx = rotDeg[0]/D, ry = rotDeg[1]/D, rz = rotDeg[2]/D;
  const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
  // M = Rz * Ry * Rx
  const m00 = cy*cz, m01 = cz*sx*sy - cx*sz, m02 = cx*cz*sy + sx*sz;
  const m10 = cy*sz, m11 = cx*cz + sx*sy*sz, m12 = cx*sy*sz - cz*sx;
  const m20 = -sy,   m21 = cy*sx,            m22 = cx*cy;
  const scx = scale ? scale[0] : 1, scy = scale ? scale[1] : 1, scz = scale ? scale[2] : 1;
  const px = piv[0], py = piv[1], pz = piv[2], tx = trans[0], ty = trans[1], tz = trans[2];
  for (let v = start; v < start + count; v++) {
    const o = v * 13;
    const lx = (src[o] - px) * scx, ly = (src[o+1] - py) * scy, lz = (src[o+2] - pz) * scz;
    out[o]   = px + tx + m00*lx + m01*ly + m02*lz;
    out[o+1] = py + ty + m10*lx + m11*ly + m12*lz;
    out[o+2] = pz + tz + m20*lx + m21*ly + m22*lz;
    const nx = src[o+3], ny = src[o+4], nz = src[o+5];
    const rnx = m00*nx + m01*ny + m02*nz, rny = m10*nx + m11*ny + m12*nz, rnz = m20*nx + m21*ny + m22*nz;
    const l = Math.hypot(rnx, rny, rnz) || 1;
    out[o+3] = rnx/l; out[o+4] = rny/l; out[o+5] = rnz/l;
  }
}

function writeShadowDisc(out, off, cx, cz, rx, rz, strength, floorRgb) {
  const N = 12, y = 0.0004;
  const mixBg = (k) => [floorRgb[0]*(1-k) + 0.04*k, floorRgb[1]*(1-k) + 0.05*k, floorRgb[2]*(1-k) + 0.07*k];
  const c0 = mixBg(0.84 * strength), c1 = mixBg(0.46 * strength), c2 = floorRgb;
  const put = (x, z, col) => {
    out[off] = x; out[off+1] = y; out[off+2] = z;
    out[off+3] = 0; out[off+4] = 1; out[off+5] = 0;
    out[off+6] = 0; out[off+7] = 0; out[off+8] = 12;
    out[off+9] = col[0]; out[off+10] = col[1]; out[off+11] = col[2]; out[off+12] = 0;
    off += 13;
  };
  const rIn = 0.52;
  for (let i = 0; i < N; i++) {
    const a0 = (i/N)*Math.PI*2, a1 = ((i+1)/N)*Math.PI*2;
    const ix0 = cx+Math.cos(a0)*rx*rIn, iz0 = cz+Math.sin(a0)*rz*rIn;
    const ix1 = cx+Math.cos(a1)*rx*rIn, iz1 = cz+Math.sin(a1)*rz*rIn;
    const ox0 = cx+Math.cos(a0)*rx,     oz0 = cz+Math.sin(a0)*rz;
    const ox1 = cx+Math.cos(a1)*rx,     oz1 = cz+Math.sin(a1)*rz;
    put(cx, cz, c0); put(ix1, iz1, c1); put(ix0, iz0, c1);
    put(ix0, iz0, c1); put(ix1, iz1, c1); put(ox1, oz1, c2);
    put(ix0, iz0, c1); put(ox1, oz1, c2); put(ox0, oz0, c2);
  }
  return off;
}

function create(m) {
  const byName = Object.fromEntries(m.parts.map(p => [p.name, p]));
  const tc = m.meta.torsoCenter, hc = m.meta.headCenter, tr = m.meta.tailRoot;
  const floorRgb = m.meta.floorRgb || [0.224, 0.259, 0.329];
  const pawPivots = {};
  for (const [pname, px, pz, isFront] of m.meta.pawSpots) {
    pawPivots[pname] = { px, pz, isFront, piv: [px, 0.014, pz + (isFront ? 0.004 : 0.005)], maxDeg: isFront ? 11 : 9 };
  }

  // Traveling-wave tail deformation on top of torso rigid motion
  function poseTail(src, out, torsoRot, torsoTrans, ph, ampDeg, waveK) {
    const pt = byName.tail;
    xformRange(src, out, pt.start, pt.count, tc, torsoRot, torsoTrans, null);
    // Compute moved tail root
    const rx = torsoRot[0]/D, ry = torsoRot[1]/D, rz = torsoRot[2]/D;
    const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
    const m00 = cy*cz, m01 = cz*sx*sy - cx*sz, m02 = cx*cz*sy + sx*sz;
    const m10 = cy*sz, m11 = cx*cz + sx*sy*sz, m12 = cx*sy*sz - cz*sx;
    const m20 = -sy,   m21 = cy*sx,            m22 = cx*cy;
    const lx = tr[0]-tc[0], ly = tr[1]-tc[1], lz = tr[2]-tc[2];
    const rtx = tc[0] + torsoTrans[0] + m00*lx + m01*ly + m02*lz;
    const rtz = tc[2] + torsoTrans[2] + m20*lx + m21*ly + m22*lz;
    for (let v = pt.start; v < pt.start + pt.count; v++) {
      const o = v * 13, u = out[o+7]; // 0 at root -> 1 at tip
      const ang = (ampDeg * Math.pow(u, 1.15) * Math.sin(2 * Math.PI * ph - waveK * u)) / D;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const dx = out[o] - rtx, dz = out[o+2] - rtz;
      out[o]   = rtx + ca*dx + sa*dz;
      out[o+2] = rtz - sa*dx + ca*dz;
      const nx = out[o+3], nz = out[o+5];
      out[o+3] = ca*nx + sa*nz;
      out[o+5] = -sa*nx + ca*nz;
    }
  }

  function applyWalk(t, data) {
    if (m.eyes && m.eyes.getBlink() !== 0) m.eyes.setBlink(0);
    const src = data || m.data, out = src.slice();
    const ph = t / CYCLE;
    // Torso: 2x/cycle bob (dips as LF/RF land at ph=0.25/0.75), gentle roll toward planted side, small pitch
    const bob = -0.0065 * Math.cos(4 * Math.PI * (ph - 0.25));
    const roll = 3.5 * Math.sin(2 * Math.PI * (ph - 0.25));
    const pitch = 2.4 * Math.sin(4 * Math.PI * (ph - 0.25));
    const tRot = [pitch, 0, roll], tTrans = [0, bob, 0];
    xformRange(src, out, byName.torso.start, byName.torso.count, tc, tRot, tTrans, null);
    poseTail(src, out, tRot, tTrans, ph, 14.0, 1.8);

    // Head: floats independently with gentle bob & tilt lagging 0.10 s behind torso
    const phH = ph - 0.10;
    const hBob = -0.0052 * Math.cos(4 * Math.PI * (phH - 0.25));
    const hRoll = 2.6 * Math.sin(2 * Math.PI * (phH - 0.25));
    const hPitch = -1.4 * Math.sin(4 * Math.PI * (phH - 0.25));
    for (const hname of HEAD_PARTS) {
      const pt = byName[hname];
      if (pt) xformRange(src, out, pt.start, pt.count, hc, [hPitch, 0, hRoll], [0, hBob, 0], null);
    }

    // Paws: exact flat stance on y = 0, zero slide, clearance-guarded swing toe-roll
    let shOff = byName.shadows.start * 13;
    for (const [pname, pm] of Object.entries(pawPivots)) {
      const pt = byName[pname];
      const f = foot(ph - PHASE[pname]);
      const rDeg = swingRoll(f, pm.maxDeg);
      xformRange(src, out, pt.start, pt.count, pm.piv, [rDeg, 0, 0], [0, f.y, f.z], null);
      // Floor guard so no rolled paw vertex ever dips below y = 0
      let minY = 9;
      for (let v = pt.start; v < pt.start + pt.count; v++) if (out[v*13+1] < minY) minY = out[v*13+1];
      if (minY < 0) for (let v = pt.start; v < pt.start + pt.count; v++) out[v*13+1] -= minY;
      // Dynamic contact shadow
      const liftT = clamp(f.y / LIFT, 0, 1);
      const sc = 1 - 0.42 * liftT, str = 1 - 0.72 * liftT;
      shOff = writeShadowDisc(out, shOff, pm.px, pm.pz + (pm.isFront ? 0.006 : 0.008) + f.z, 0.032*sc, 0.038*sc, str, floorRgb);
    }
    return out;
  }

  function applyIdle(t, data) {
    let src = data || m.data;
    if (m.eyes) { m.eyes.setBlink(m.eyes.blinkAt(t)); src = m.data; } // lid blinks (kitty-eyes.js)
    const out = src.slice();
    // Slow 2.5 s breathing bob on torso
    const phB = t / 2.5;
    const tBob = 0.0032 * Math.sin(2 * Math.PI * phB);
    const breath = 1 + 0.016 * Math.sin(2 * Math.PI * phB);
    const tRot = [0.8 * Math.sin(2 * Math.PI * phB), 0, 0];
    xformRange(src, out, byName.torso.start, byName.torso.count, tc, tRot, [0, tBob, 0], [breath, 1 + 0.01*Math.sin(2*Math.PI*phB), breath]);
    poseTail(src, out, tRot, [0, tBob, 0], t / 2.6, 10.0, 1.5);

    // Head: gently bobbing out of phase (~0.35 s lag) + subtle curious tilt
    const hBob = 0.0028 * Math.sin(2 * Math.PI * ((t - 0.35) / 2.5));
    const hRoll = 2.6 * Math.sin(2 * Math.PI * (t / 5.0));
    const hYaw = 3.0 * Math.sin(2 * Math.PI * (t / 8.0));
    const hRot = [1.0 * Math.sin(2 * Math.PI * ((t - 0.35) / 2.5)), hYaw, hRoll];

    for (const hname of HEAD_PARTS) {
      const pt = byName[hname];
      if (pt) xformRange(src, out, pt.start, pt.count, hc, hRot, [0, hBob, 0], null);
    }
    return out;
  }

  return { applyWalk, applyIdle, cycle: CYCLE, stride: STRIDE, lift: LIFT };
}

const api = { create, CYCLE, DUTY, STRIDE, LIFT, PHASE, foot };
if (typeof window !== "undefined") window.KITTY_WALK = api;
if (typeof globalThis !== "undefined") globalThis.KITTY_WALK = api;
if (typeof module !== "undefined" && module.exports) module.exports = api;
})();
