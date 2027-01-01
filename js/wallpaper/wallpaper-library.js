/* ==== wallpaper-library.js — named wallpaper patterns ====
 * Texture u runs along the part's long axis; v runs around it (or across it).
 * Each pattern is { color(u, v), repeatU, repeatV }.
 */
(function () {
"use strict";
const root = typeof window !== "undefined" ? window : globalThis;

function hsv(h, s, v) {
  h = ((h % 1) + 1) % 1;
  const i = Math.floor(h * 6), f = h * 6 - i;
  const p = v * (1 - s), q = v * (1 - f * s), t = v * (1 - (1 - f) * s);
  switch (i % 6) {
    case 0: return [v, t, p];
    case 1: return [q, v, p];
    case 2: return [p, v, t];
    case 3: return [p, q, v];
    case 4: return [t, p, v];
    default: return [v, p, q];
  }
}
const smooth = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const mix = (a, b, t) => a.map((x, k) => x + (b[k] - x) * t);

const PATTERNS = {
  // Six evenly spaced, muted bands from red at the start to violet at the end.
  rainbow: {
    repeatU: false, repeatV: true,
    color(u) {
      const bands = [
        [0.76, 0.35, 0.31], // red
        [0.81, 0.51, 0.26], // orange
        [0.82, 0.71, 0.36], // yellow
        [0.44, 0.70, 0.41], // green
        [0.39, 0.59, 0.81], // blue
        [0.64, 0.48, 0.79]  // violet
      ];
      const n = bands.length;
      // Each band keeps its color through the middle, then blends into the next.
      const t = Math.max(0, Math.min(1, u)) * n - 0.5;
      if (t <= 0) return bands[0].slice();
      if (t >= n - 1) return bands[n - 1].slice();
      const i = Math.floor(t);
      return mix(bands[i], bands[i + 1], smooth(0.38, 0.62, t - i));
    }
  },
  // Soft bands across the long axis.
  stripes: {
    repeatU: true, repeatV: true,
    color(u) {
      const band = 0.5 + 0.5 * Math.cos(u * Math.PI * 2 * 6);
      const k = smooth(0.35, 0.65, band);
      return mix([0.88, 0.78, 0.60], [0.75, 0.43, 0.32], k);
    }
  },
  // Round dots on a staggered grid.
  dots: {
    repeatU: true, repeatV: true,
    color(u, v) {
      const cols = 3, rows = 3;
      let best = 9;
      const gx = u * cols, gy = v * rows;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
        const cx = Math.floor(gx) + i, cy = Math.floor(gy) + j;
        const ox = cx + 0.5 + ((cy & 1) ? 0.5 : 0), oy = cy + 0.5;
        let dx = gx - ox, dy = gy - oy;
        dx -= Math.round(dx / cols) * cols; dy -= Math.round(dy / rows) * rows;
        best = Math.min(best, Math.hypot(dx, dy));
      }
      const dot = 1 - smooth(0.30, 0.40, best);
      return mix([0.89, 0.85, 0.77], [0.78, 0.34, 0.46], dot);
    }
  }
};

const api = {
  PATTERNS,
  get(name) { return Object.prototype.hasOwnProperty.call(PATTERNS, name) ? PATTERNS[name] : null; },
  names() { return Object.keys(PATTERNS); }
};
root.WALLPAPER_LIBRARY = api;
if (typeof globalThis !== "undefined") globalThis.WALLPAPER_LIBRARY = api;
})();
