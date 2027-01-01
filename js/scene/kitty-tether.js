/* ==== kitty-tether.js — invisible leashes from the torso to head, paws and tail root ====
 * Each piece keeps a rest offset relative to the torso. resolve() pulls softly toward
 * that rest while the surface gap stays inside [minDist, maxDist], and clamps exactly
 * at either limit. loosen() temporarily raises maxDist, then eases it back.
 */
(function () {
"use strict";
const EPS = 0.0008;
const MARGIN = 0.0046;
const SPRING = 0.18;

function partsOf(model) {
  return Object.fromEntries(model.parts.map(p => [p.name, p]));
}
function center(data, part) {
  const c = [0, 0, 0];
  for (let v = part.start; v < part.start + part.count; v++) {
    const o = v * 13;
    c[0] += data[o]; c[1] += data[o + 1]; c[2] += data[o + 2];
  }
  const n = part.count || 1;
  return [c[0] / n, c[1] / n, c[2] / n];
}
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
  let best = Infinity;
  let ai = 0, bi = 0;
  for (let i = 0; i < a.length; i++) {
    for (let j = 0; j < b.length; j++) {
      const dx = a[i][0] - b[j][0], dy = a[i][1] - b[j][1], dz = a[i][2] - b[j][2];
      const d = dx * dx + dy * dy + dz * dz;
      if (d < best) { best = d; ai = i; bi = j; }
    }
  }
  return { gap: Math.sqrt(best), a: a[ai], b: b[bi] };
}
function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function len(v) { return Math.hypot(v[0], v[1], v[2]); }
function norm(v) {
  const l = len(v) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
}

const PIECES = {
  head: ["head", "ears", "eyes", "faceDetails"],
  frontPawL: ["frontPawL"],
  frontPawR: ["frontPawR"],
  hindPawL: ["hindPawL"],
  hindPawR: ["hindPawR"],
  tail: ["tail"],
};

function create(model, restData, poseName) {
  const P = partsOf(model);
  const torsoPts = uniquePoints(restData, [[P.torso.start, P.torso.count]]);
  const torsoC = center(restData, P.torso);
  const pieces = {};

  for (const name of Object.keys(PIECES)) {
    const ranges = PIECES[name].filter(n => P[n]).map(n => [P[n].start, P[n].count]);
    const pts = uniquePoints(restData, ranges);
    const c = [0, 0, 0];
    let n = 0;
    for (const nm of PIECES[name]) {
      if (!P[nm]) continue;
      const cc = center(restData, P[nm]);
      c[0] += cc[0] * P[nm].count; c[1] += cc[1] * P[nm].count; c[2] += cc[2] * P[nm].count;
      n += P[nm].count;
    }
    const pc = [c[0] / n, c[1] / n, c[2] / n];
    const g = minGap(torsoPts, pts);
    const restGap = g.gap;
    const minDist = Math.max(EPS, restGap - MARGIN);
    const allowance = Math.max(0.012, restGap * 0.85);
    pieces[name] = {
      names: PIECES[name],
      ranges,
      restOffset: sub(pc, torsoC),
      restCenter: pc,
      restGap,
      minDist,
      maxDist: restGap + allowance,
      baseMax: restGap + allowance,
      loose: null,
    };
  }

  let last = null;
  let clock = 0;

  function currentMax(p, t) {
    if (!p.loose) return p.baseMax;
    const u = (t - p.loose.start) / p.loose.duration;
    if (u >= 1) { p.loose = null; return p.baseMax; }
    const ease = u < 0 ? 1 : 0.5 + 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, u)));
    return p.baseMax + p.loose.extra * ease;
  }

  function shiftPiece(data, piece, dx, dy, dz) {
    for (const [s, c] of piece.ranges) {
      for (let v = s; v < s + c; v++) {
        const o = v * 13;
        data[o] += dx; data[o + 1] += dy; data[o + 2] += dz;
      }
    }
  }

  function pieceCenter(data, piece) {
    const c = [0, 0, 0];
    let n = 0;
    for (const [s, count] of piece.ranges) {
      for (let v = s; v < s + count; v++) {
        const o = v * 13;
        c[0] += data[o]; c[1] += data[o + 1]; c[2] += data[o + 2];
        n++;
      }
    }
    return [c[0] / n, c[1] / n, c[2] / n];
  }

  function gapOf(data, piece) {
    const torso = uniquePoints(data, [[P.torso.start, P.torso.count]]);
    const pts = uniquePoints(data, piece.ranges);
    return minGap(torso, pts);
  }

  function resolve(data, opts) {
    const t = opts && opts.t != null ? opts.t : clock;
    clock = t;
    const out = data;
    const torsoNow = center(out, P.torso);
    const report = { t, pose: poseName || "stand", gaps: {}, violations: [] };

    for (const name of Object.keys(pieces)) {
      const piece = pieces[name];
      const planted = opts && opts.planted && opts.planted.indexOf(name) >= 0;
      if (!planted) {
        const pc = pieceCenter(out, piece);
        const rest = [
          torsoNow[0] + piece.restOffset[0],
          torsoNow[1] + piece.restOffset[1],
          torsoNow[2] + piece.restOffset[2],
        ];
        shiftPiece(out, piece,
          (rest[0] - pc[0]) * SPRING,
          (rest[1] - pc[1]) * SPRING,
          (rest[2] - pc[2]) * SPRING);
      }

      const maxD = currentMax(piece, t);
      let g = gapOf(out, piece);
      // Push out or pull in along the closest-point direction until the gap sits on the limit.
      for (let iter = 0; iter < 12; iter++) {
        let target = null;
        if (g.gap < piece.minDist - 1e-7) target = piece.minDist;
        else if (g.gap > maxD + 1e-7) target = maxD;
        if (target == null) break;
        let dir;
        if (target === piece.minDist) {
          // Overlap makes the closest-point direction unreliable, so separate along the rest offset.
          dir = piece.restOffset.slice();
        } else {
          dir = sub(g.b, g.a);
          if (len(dir) < 1e-8) dir = sub(pieceCenter(out, piece), torsoNow);
        }
        dir = norm(dir);
        const delta = target - g.gap;
        if (planted) {
          // Planted pieces stay put; move is not applied to them.
          break;
        }
        shiftPiece(out, piece, dir[0] * delta, dir[1] * delta, dir[2] * delta);
        g = gapOf(out, piece);
      }

      // Keep pieces on or above the ground.
      let minY = Infinity;
      for (const [s, c] of piece.ranges) {
        for (let v = s; v < s + c; v++) minY = Math.min(minY, out[v * 13 + 1]);
      }
      if (minY < 0) shiftPiece(out, piece, 0, -minY, 0);

      g = gapOf(out, piece);
      const viol = [];
      if (g.gap < piece.minDist - 1e-5) viol.push("below minDist");
      if (g.gap > maxD + 1e-5) viol.push("beyond maxDist");
      report.gaps[name] = {
        gap: g.gap,
        minDist: piece.minDist,
        maxDist: maxD,
        restGap: piece.restGap,
        violations: viol,
      };
      if (viol.length) report.violations.push(name + ": " + viol.join(", "));
    }
    last = report;
    return out;
  }

  function loosen(pieceName, extraDist, durationSec, t) {
    const p = pieces[pieceName];
    if (!p) return;
    p.loose = { extra: extraDist, duration: Math.max(1e-3, durationSec), start: t == null ? clock : t };
  }

  function report() {
    return last;
  }

  function limits() {
    const out = {};
    for (const name of Object.keys(pieces)) {
      const p = pieces[name];
      out[name] = { restGap: p.restGap, minDist: p.minDist, maxDist: p.baseMax, restOffset: p.restOffset.slice() };
    }
    return out;
  }

  return { resolve, loosen, report, limits, pieces, gpu: { torsoC, poseName, currentMax, setLast(r) { last = r; } } };
}

const api = { create, EPS, MARGIN };
if (typeof window !== "undefined") window.KITTY_TETHER = api;
if (typeof globalThis !== "undefined") globalThis.KITTY_TETHER = api;
})();
