/* ==== kitty-tether-gpu.js — tether resolve on per-part transforms ====
 * Precomputes small surface samples once per tether, then resolveTransforms()
 * updates part offsets instead of rewriting vertex data. CPU resolve() stays in kitty-tether.js.
 */
(function () {
"use strict";
const SPRING = 0.18;
const SAMPLE = 48;

function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function len(v) { return Math.hypot(v[0], v[1], v[2]); }
function norm(v) {
  const l = len(v) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
}


function closestSample(pts, target, limit) {
  const idx = pts.map((p, i) => {
    const dx = p[0] - target[0], dy = p[1] - target[1], dz = p[2] - target[2];
    return [dx * dx + dy * dy + dz * dz, i];
  });
  idx.sort((a, b) => a[0] - b[0]);
  const n = Math.min(limit, idx.length);
  const out = new Float32Array(n * 3);
  for (let k = 0; k < n; k++) {
    const p = pts[idx[k][1]];
    out[k * 3] = p[0]; out[k * 3 + 1] = p[1]; out[k * 3 + 2] = p[2];
  }
  return out;
}
function tailUniqueWithUv(data, ranges) {
  const map = new Map();
  const list = [];
  for (const [s, c] of ranges) {
    for (let v = s; v < s + c; v++) {
      const o = v * 13;
      const key = data[o].toFixed(5) + "," + data[o + 1].toFixed(5) + "," + data[o + 2].toFixed(5);
      let e = map.get(key);
      if (!e) {
        e = { x: data[o], y: data[o + 1], z: data[o + 2], uvy: data[o + 7], w: 0 };
        map.set(key, e);
        list.push(e);
      }
      e.w++;
    }
  }
  return list;
}


function attach(tether, model, restData) {
  const P = Object.fromEntries(model.parts.map(p => [p.name, p]));
  const pieces = tether.pieces;
  // Rebuild the same unique rest points the CPU tether used, then keep a small facing sample.
  function uniquePoints(data, ranges) {
    const seen = new Set();
    const out = [];
    for (const [s, c] of ranges) {
      for (let v = s; v < s + c; v++) {
        const o = v * 13;
        const key = data[o].toFixed(5) + "," + data[o + 1].toFixed(5) + "," + data[o + 2].toFixed(5);
        if (seen.has(key)) continue;
        seen.add(key);
        out.push([data[o], data[o + 1], data[o + 2]]);
      }
    }
    return out;
  }
  function minGap(a, b) {
    let best = Infinity, ai = 0, bi = 0;
    for (let i = 0; i < a.length; i++) {
      for (let j = 0; j < b.length; j++) {
        const dx = a[i][0] - b[j][0], dy = a[i][1] - b[j][1], dz = a[i][2] - b[j][2];
        const d = dx * dx + dy * dy + dz * dz;
        if (d < best) { best = d; ai = i; bi = j; }
      }
    }
    return { gap: Math.sqrt(best), a: a[ai], b: b[bi] };
  }
  const torsoPts = uniquePoints(restData, [[P.torso.start, P.torso.count]]);
  for (const name of Object.keys(pieces)) {
    const piece = pieces[name];
    if (piece.torsoSample) continue;
    const pts = uniquePoints(restData, piece.ranges);
    const g = minGap(torsoPts, pts);
    piece.restMinY = pts.reduce((m, p) => Math.min(m, p[1]), Infinity);
    piece.torsoSample = closestSample(torsoPts, g.a, SAMPLE);
    piece.pieceSample = closestSample(pts, g.b, SAMPLE);
    piece.torsoBuf = new Float32Array(Math.min(SAMPLE, torsoPts.length) * 3);
    piece.pieceBuf = new Float32Array(Math.min(SAMPLE, pts.length) * 3);
    if (name === "tail") {
      const tu = tailUniqueWithUv(restData, piece.ranges);
      const s = piece.pieceSample;
      const uvy = new Float32Array(s.length / 3);
      const m = new Map(tu.map(e => [e.x.toFixed(5)+","+e.y.toFixed(5)+","+e.z.toFixed(5), e.uvy]));
      for (let k = 0; k < uvy.length; k++) uvy[k] = m.get(s[k*3].toFixed(5)+","+s[k*3+1].toFixed(5)+","+s[k*3+2].toFixed(5)) || 0;
      piece.pieceSampleUvY = uvy;
      piece.tailUnique = tu;
    } else {
      piece.pieceSampleUvY = null;
      piece.tailUnique = null;
    }
  }

  let clock = 0;
  function minGapFlat(a, b) {
    let best = Infinity, ai = 0, bi = 0;
    for (let i = 0; i < a.length; i += 3) {
      const ax = a[i], ay = a[i + 1], az = a[i + 2];
      for (let j = 0; j < b.length; j += 3) {
        const dx = ax - b[j], dy = ay - b[j + 1], dz = az - b[j + 2];
        const d = dx * dx + dy * dy + dz * dz;
        if (d < best) { best = d; ai = i; bi = j; }
      }
    }
    return { gap: Math.sqrt(best), a: [a[ai], a[ai + 1], a[ai + 2]], b: [b[bi], b[bi + 1], b[bi + 2]] };
  }

  function resolveTransforms(tr, opts) {
    const t = opts && opts.t != null ? opts.t : clock;
    clock = t;
    const G = tether.gpu;
    const torsoC = G.torsoC;
    const tTr = tr.torso;
    const pv = tTr.pivot || torsoC;
    const sx = tTr.sx == null ? 1 : tTr.sx, sy = tTr.sy == null ? 1 : tTr.sy, sz = tTr.sz == null ? 1 : tTr.sz;
    const torsoNow = [
      pv[0] + (torsoC[0] - pv[0]) * sx + tTr.dx,
      pv[1] + (torsoC[1] - pv[1]) * sy + tTr.dy,
      pv[2] + (torsoC[2] - pv[2]) * sz + tTr.dz,
    ];
    const report = { t, pose: G.poseName || "stand", gaps: {}, violations: [] };

    for (const name of Object.keys(pieces)) {
      const piece = pieces[name];
      const pTr = tr[name];
      if (!pTr) continue;
      const planted = opts && opts.planted && opts.planted.indexOf(name) >= 0;

      // Compute piece center under current transform
      let pcx, pcy, pcz;
      if (name === "tail" && piece.tailUnique && (pTr.pitch || pTr.yaw)) {
        const r = pTr.root || [0, 0, 0];
        let cx = 0, cy = 0, cz = 0, wsum = 0;
        for (let i = 0; i < piece.tailUnique.length; i++) {
          const e = piece.tailUnique[i];
          let x = e.x, y = e.y, z = e.z;
          if (pTr.pitch) {
            const a = pTr.pitch * Math.min(1, Math.max(0, e.uvy / 0.28));
            const c = Math.cos(a), s = Math.sin(a);
            const dy = y - r[1], dz = z - r[2];
            y = r[1] + dy * c - dz * s; z = r[2] + dy * s + dz * c;
          }
          if (pTr.yaw) {
            const a = pTr.yaw * Math.min(1, Math.max(0, e.uvy / (pTr.yawDiv || 0.35)));
            const c = Math.cos(a), s = Math.sin(a);
            const dx = x - r[0], dz = z - r[2];
            x = r[0] + dx * c + dz * s; z = r[2] - dx * s + dz * c;
          }
          cx += x * e.w; cy += y * e.w; cz += z * e.w; wsum += e.w;
        }
        pcx = cx / wsum + pTr.dx; pcy = cy / wsum + pTr.dy; pcz = cz / wsum + pTr.dz;
      } else if (pTr.rotZ && pTr.pivot) {
        const c = Math.cos(pTr.rotZ), s = Math.sin(pTr.rotZ);
        const dx = piece.restCenter[0] - pTr.pivot[0], dy = piece.restCenter[1] - pTr.pivot[1];
        pcx = pTr.pivot[0] + dx * c - dy * s + pTr.dx;
        pcy = pTr.pivot[1] + dx * s + dy * c + pTr.dy;
        pcz = piece.restCenter[2] + pTr.dz;
      } else {
        pcx = piece.restCenter[0] + pTr.dx;
        pcy = piece.restCenter[1] + pTr.dy;
        pcz = piece.restCenter[2] + pTr.dz;
      }

      if (!planted) {
        pTr.dx += (torsoNow[0] + piece.restOffset[0] - pcx) * SPRING;
        pTr.dy += (torsoNow[1] + piece.restOffset[1] - pcy) * SPRING;
        pTr.dz += (torsoNow[2] + piece.restOffset[2] - pcz) * SPRING;
      }

      // Transform torso sample once for this piece
      const ts = piece.torsoSample, tb = piece.torsoBuf;
      const tRotX = tTr.rotX || 0, tRotZ = tTr.rotZ || 0;
      const tcx = Math.cos(tRotX), tsx = Math.sin(tRotX);
      const tcz = Math.cos(tRotZ), tsz = Math.sin(tRotZ);
      for (let i = 0; i < ts.length; i += 3) {
        let x = (ts[i]     - pv[0]) * sx;
        let y = (ts[i + 1] - pv[1]) * sy;
        let z = (ts[i + 2] - pv[2]) * sz;
        if (tRotX) { const y1 = y * tcx - z * tsx, z1 = y * tsx + z * tcx; y = y1; z = z1; }
        if (tRotZ) { const x1 = x * tcz - y * tsz, y1 = x * tsz + y * tcz; x = x1; y = y1; }
        tb[i] = pv[0] + x + tTr.dx;
        tb[i + 1] = pv[1] + y + tTr.dy;
        tb[i + 2] = pv[2] + z + tTr.dz;
      }

      const fillPiece = () => {
        const ps = piece.pieceSample, pb = piece.pieceBuf;
        const r = pTr.root || [0, 0, 0];
        const hasPitch = name === "tail" && (pTr.pitch || pTr.pitchBase);
        const hasRoll = name === "tail" && pTr.roll;
        const hasYaw = name === "tail" && pTr.yaw;
        const hasRotX = pTr.rotX && pTr.pivot;
        const hasRotY = pTr.rotY && pTr.pivot;
        const hasRotZ = pTr.rotZ && pTr.pivot;
        const rxc = hasRotX ? Math.cos(pTr.rotX) : 1, rxs = hasRotX ? Math.sin(pTr.rotX) : 0;
        const ryc = hasRotY ? Math.cos(pTr.rotY) : 1, rys = hasRotY ? Math.sin(pTr.rotY) : 0;
        const rzc = hasRotZ ? Math.cos(pTr.rotZ) : 1, rzs = hasRotZ ? Math.sin(pTr.rotZ) : 0;
        const trc = hasRoll ? Math.cos(pTr.roll) : 1, trs = hasRoll ? Math.sin(pTr.roll) : 0;
        for (let i = 0, k = 0; i < ps.length; i += 3, k++) {
          let x = ps[i], y = ps[i + 1], z = ps[i + 2];
          if (hasPitch) {
            const a = (pTr.pitchBase || 0) + (pTr.pitch || 0) * Math.min(1, Math.max(0, piece.pieceSampleUvY[k] / (pTr.pitchDiv || 0.28)));
            const c = Math.cos(a), s = Math.sin(a);
            const dy = y - r[1], dz = z - r[2];
            y = r[1] + dy * c - dz * s; z = r[2] + dy * s + dz * c;
          }
          if (hasRoll) {
            const dx = x - r[0], dy = y - r[1];
            x = r[0] + dx * trc - dy * trs; y = r[1] + dx * trs + dy * trc;
          }
          if (hasYaw) {
            const a = pTr.yaw * Math.min(1, Math.max(0, piece.pieceSampleUvY[k] / (pTr.yawDiv || 0.35)));
            const c = Math.cos(a), s = Math.sin(a);
            const dx = x - r[0], dz = z - r[2];
            x = r[0] + dx * c + dz * s; z = r[2] - dx * s + dz * c;
          }
          if (hasRotX) {
            const dy = y - pTr.pivot[1], dz = z - pTr.pivot[2];
            y = pTr.pivot[1] + dy * rxc - dz * rxs; z = pTr.pivot[2] + dy * rxs + dz * rxc;
          }
          if (hasRotY) {
            const dx = x - pTr.pivot[0], dz = z - pTr.pivot[2];
            x = pTr.pivot[0] + dx * ryc + dz * rys; z = pTr.pivot[2] - dx * rys + dz * ryc;
          }
          if (hasRotZ) {
            const dx = x - pTr.pivot[0], dy = y - pTr.pivot[1];
            x = pTr.pivot[0] + dx * rzc - dy * rzs;
            y = pTr.pivot[1] + dx * rzs + dy * rzc;
          }
          pb[i] = x + pTr.dx; pb[i + 1] = y + pTr.dy; pb[i + 2] = z + pTr.dz;
        }
        return minGapFlat(tb, pb);
      };

      const maxD = G.currentMax(piece, t);
      let g = fillPiece();
      for (let iter = 0; iter < 12; iter++) {
        let target = null;
        if (g.gap < piece.minDist - 1e-7) target = piece.minDist;
        else if (g.gap > maxD + 1e-7) target = maxD;
        if (target == null) break;
        let dir;
        if (target === piece.minDist) dir = piece.restOffset.slice();
        else {
          dir = sub(g.b, g.a);
          if (len(dir) < 1e-8) dir = [piece.restCenter[0] + pTr.dx - torsoNow[0], piece.restCenter[1] + pTr.dy - torsoNow[1], piece.restCenter[2] + pTr.dz - torsoNow[2]];
        }
        dir = norm(dir);
        if (planted) break;
        const delta = target - g.gap;
        pTr.dx += dir[0] * delta; pTr.dy += dir[1] * delta; pTr.dz += dir[2] * delta;
        g = fillPiece();
      }

      let minY;
      if (name === "tail" && piece.tailUnique && (pTr.pitch || pTr.yaw)) {
        const r = pTr.root || [0, 0, 0];
        minY = Infinity;
        for (let i = 0; i < piece.tailUnique.length; i++) {
          const e = piece.tailUnique[i];
          let y = e.y, z = e.z;
          if (pTr.pitch) {
            const a = pTr.pitch * Math.min(1, Math.max(0, e.uvy / 0.28));
            y = r[1] + (y - r[1]) * Math.cos(a) - (z - r[2]) * Math.sin(a);
          }
          if (y + pTr.dy < minY) minY = y + pTr.dy;
        }
      } else {
        minY = piece.restMinY + pTr.dy;
      }
      if (minY < 0) pTr.dy += -minY;

      g = fillPiece();
      const viol = [];
      if (g.gap < piece.minDist - 1e-5) viol.push("below minDist");
      if (g.gap > maxD + 1e-5) viol.push("beyond maxDist");
      report.gaps[name] = { gap: g.gap, minDist: piece.minDist, maxDist: maxD, restGap: piece.restGap, violations: viol };
      if (viol.length) report.violations.push(name + ": " + viol.join(", "));
    }
    G.setLast(report);
    return tr;
  }

  tether.resolveTransforms = resolveTransforms;
}

const orig = KITTY_TETHER.create;
KITTY_TETHER.create = function (model, restData, poseName) {
  const tether = orig(model, restData, poseName);
  if (tether.gpu) attach(tether, model, restData);
  return tether;
};

const api = { attach };
if (typeof window !== "undefined") window.KITTY_TETHER_GPU = api;
})();
