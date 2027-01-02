/* kitty-death-tail-frames.js (kt44): per-ring tangent frames for the stiff death tail.
 * The rest tail curves, so each ring's circle lies in a tilted plane. Straightening it
 * needs each vertex's offset measured in that ring's own frame (lateral X and in-plane N),
 * or the rings get squeezed and the tail pinches (the kt42 bug: only off.x/off.z were kept).
 * build(rings, part) -> { list:[{L,T}], uniform: Float32Array(32*4) of (L, Tx, Ty, Tz) }
 * local(frames, L, off) -> [a, b] offset in the straight tail's x/z, with the kt46 taper
 * (full radius at the base easing to 70% near the tip, rounded cap kept).
 */
(function () {
"use strict";
const MAX = 32;
function norm(v){const l=Math.hypot(v[0],v[1],v[2])||1;return [v[0]/l,v[1]/l,v[2]/l];}
function build(rings, p) {
  const byL = new Map();
  if (rings && p) for (let v = p.start; v < p.start + p.count; v++) {
    const L = rings[v*4+3], key = L.toFixed(5);
    if (!byL.has(key)) byL.set(key, { L, c: [rings[v*4], rings[v*4+1], rings[v*4+2]] });
  }
  const list = [...byL.values()].sort((a, b) => a.L - b.L);
  for (let i = 0; i < list.length; i++) {
    const a = list[Math.max(0, i-1)].c, b = list[Math.min(list.length-1, i+1)].c;
    list[i].T = norm([b[0]-a[0], b[1]-a[1], b[2]-a[2]]);
  }
  const uniform = new Float32Array(MAX*4);
  for (let i = 0; i < MAX; i++) {
    const r = list[Math.min(i, list.length-1)] || { L: 1e6, T: [0,1,0] };
    uniform.set([i < list.length ? r.L : 1e6, r.T[0], r.T[1], r.T[2]], i*4);
  }
  return { list, uniform };
}
function local(frames, L, off) {
  let T = [0,1,0], best = Infinity;
  for (const r of frames.list) { const d = Math.abs(r.L - L); if (d < best) { best = d; T = r.T; } }
  const X = norm([1 - T[0]*T[0], -T[1]*T[0], -T[2]*T[0]]);
  const N = [T[1]*X[2]-T[2]*X[1], T[2]*X[0]-T[0]*X[2], T[0]*X[1]-T[1]*X[0]];
  const len = frames.list.length ? frames.list[frames.list.length-1].L : 1;
  const ss = (e0, e1, x) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
  const u = L / Math.max(len, 1e-4), R0 = 0.0162;
  const Rt = R0 * 0.30;
  const prof = KITTY_TAIL_PROFILE(u, (len - 3 * Rt) / Math.max(len, 1e-4));
  let r = R0 * prof;
  const capStart = len - 3 * Rt;
  if (L > capStart) { const z = (L - capStart) / (len - capStart); r = Rt * Math.sqrt(Math.max(1 - z * z, 0)); }
  const a0 = off[0]*X[0]+off[1]*X[1]+off[2]*X[2], b0 = off[0]*N[0]+off[1]*N[1]+off[2]*N[2];
  const l0 = Math.hypot(a0, b0);
  const rr = u < 0.5 ? l0 * prof : r;   // mirrors the shader: gentle taper, hard end taper, round cap
  return l0 > 1e-6 ? [a0 / l0 * rr, b0 / l0 * rr] : [0, 0];
}
// Even taper: full radius to 40%, short eased start, then a straight line down to 30% at the cap.
function KITTY_TAIL_PROFILE(u, capU) {
  const t = Math.min(1, Math.max(0, (u - 0.40) / Math.max(capU - 0.40, 1e-4)));
  return 1 - 0.70 * ((t < 0.2 ? t * t / 0.4 : t - 0.1) / 0.9);
}
window.KITTY_TAIL_PROFILE = KITTY_TAIL_PROFILE;
window.KITTY_DEATH_TAIL_FRAMES = { build, local, MAX };
})();
