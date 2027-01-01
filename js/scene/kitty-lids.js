/* ==== kitty-lids.js — curved blink lids inside the eye, with a thin closed seam ====
 * Hooked from kitty-eyes.js after the existing lid placement.
 * Blink 0 is left untouched so the open eye stays the same.
 * No lash strokes: the only line is the closed seam.
 */
(function () {
"use strict";
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

const EYE = { x: 0.030, yOff: -0.004, zOff: 0.065 };
const NU = 48, NV = 5;
const LID_VERTS = NV * NU * 6;

function prepare(model) {
  const HC = model.meta.headCenter;
  const FP = 0.05, FC = Math.cos(FP), FS = Math.sin(FP);
  const front = p => [p[0], FC * p[1] - FS * p[2], FS * p[1] + FC * p[2]];
  const world = (X, Y, Z) => [X, FC * Y + FS * Z, -FS * Y + FC * Z];
  const PX = (2 * 0.245) / 640;
  const base = front([HC[0] + EYE.x, HC[1] + EYE.yOff, HC[2] + EYE.zOff]);
  const CX = HC[0] + 43.25 * PX;
  const CY = base[1] + 6.206 * PX;
  const RX = 27 * PX, RY = 28 * PX;

  const GN = 48, EXT = 1.15, GW = GN + 1;
  const field = new Float32Array(GW * GW).fill(-Infinity);
  const hp = model.parts.find(p => p.name === "head");
  const d = model.raw;
  const gx0 = CX - EXT * RX, gy0 = CY - EXT * RY;
  const stepX = 2 * EXT * RX / GN, stepY = 2 * EXT * RY / GN;
  for (let v = hp.start; v < hp.start + hp.count; v += 3) {
    const t = [0, 1, 2].map(k => front([d[(v+k)*13], d[(v+k)*13+1], d[(v+k)*13+2]]));
    const xs = t.map(p => (p[0] - gx0) / stepX), ys = t.map(p => (p[1] - gy0) / stepY);
    const i0 = Math.max(0, Math.ceil(Math.min(...xs))), i1 = Math.min(GN, Math.floor(Math.max(...xs)));
    const j0 = Math.max(0, Math.ceil(Math.min(...ys))), j1 = Math.min(GN, Math.floor(Math.max(...ys)));
    if (i0 > i1 || j0 > j1) continue;
    const den = (ys[1]-ys[2])*(xs[0]-xs[2]) + (xs[2]-xs[1])*(ys[0]-ys[2]);
    if (Math.abs(den) < 1e-10) continue;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const a = ((ys[1]-ys[2])*(i-xs[2]) + (xs[2]-xs[1])*(j-ys[2])) / den;
      const b = ((ys[2]-ys[0])*(i-xs[2]) + (xs[0]-xs[2])*(j-ys[2])) / den;
      const c = 1 - a - b;
      if (a < -1e-6 || b < -1e-6 || c < -1e-6) continue;
      const z = a*t[0][2] + b*t[1][2] + c*t[2][2], k = j*GW+i;
      if (z > field[k]) field[k] = z;
    }
  }
  function depth(ex, ey) {
    const x = clamp((ex + EXT) / (2 * EXT), 0, 1) * GN;
    const y = clamp((ey + EXT) / (2 * EXT), 0, 1) * GN;
    const i = Math.min(GN - 1, Math.floor(x)), j = Math.min(GN - 1, Math.floor(y));
    const a = x - i, b = y - j, k = j * GW + i;
    return lerp(lerp(field[k], field[k+1], a), lerp(field[k+GW], field[k+GW+1], a), b);
  }
  function point(sx, ex, ey, lift) {
    return world(sx * (CX + ex * RX), CY + ey * RY, depth(ex, ey) + lift);
  }
  function normal(sx, ex, ey) {
    const e = 0.04;
    const dx = (depth(ex+e, ey) - depth(ex-e, ey)) / (2*e*RX);
    const dy = (depth(ex, ey+e) - depth(ex, ey-e)) / (2*e*RY);
    // Eyeball bulge: the lid curves forward toward the center of the eye.
    const rr = clamp(ex*ex + ey*ey, 0, 1);
    const bulge = 0.55 * Math.sqrt(Math.max(0, 1 - rr));
    const n = world(-dx - ex * 0.42, -dy - ey * 0.42, 1 + bulge);
    const l = Math.hypot(...n) || 1;
    return [sx*n[0]/l, n[1]/l, n[2]/l];
  }

  const lidsPart = model.parts.find(p => p.name === "eyelids");
  const eyes = model.parts.find(p => p.name === "eyes");
  if (!lidsPart || !eyes) return null;

  function corner(local, sx, upper) {
    const cell = Math.floor(local / 6), k = local % 6;
    const j = Math.floor(cell / NU), i = cell % NU;
    const alt = (sx < 0) !== upper;
    const order = alt
      ? [[j,i],[j+1,i+1],[j+1,i],[j,i],[j,i+1],[j+1,i+1]]
      : [[j,i],[j+1,i],[j+1,i+1],[j,i],[j+1,i+1],[j,i+1]];
    const [jj, ii] = order[k];
    return { ex: -Math.cos(Math.PI * ii / NU), t: jj / NV };
  }

  return function apply(blink) {
    if (blink <= 0) return;
    const bl = smooth(blink);
    const buffers = [...new Set([model.raw, model.data])];
    const start = lidsPart.start;
    let cursor = 0;
    for (const sx of [-1, 1]) for (const upper of [true, false]) {
      for (let local = 0; local < LID_VERTS; local++, cursor++) {
        const { ex, t } = corner(local, sx, upper);
        const c = Math.sqrt(Math.max(0, 1 - ex*ex));
        // Stay just inside the eye outline so no coin edge shows past the eye.
        const inset = 1.0;
        const root = (upper ? c : -c) * inset;
        // Closed seam: gentle upward curve, higher in the middle.
        const seam = 0.16 * (1 - ex*ex);
        const meet = upper ? seam - 0.035 : seam + 0.035;
        const margin = upper ? lerp(c * inset, meet, bl) : lerp(-c * inset, meet, bl);
        const ey = lerp(root, margin, t);
        const exi = ex * inset;
        // Curve the lid forward over the eyeball.
        const rr = clamp(exi*exi + ey*ey, 0, 1);
        const lift = 0.0034 + 0.0007 * Math.sqrt(Math.max(0, 1 - rr)) + (upper ? 0.00012 : 0);
        const p = point(sx, exi, ey, lift);
        const n = normal(sx, exi, ey);
        const o = (start + cursor) * 13;
        for (const buf of buffers) {
          buf[o] = p[0]; buf[o+1] = p[1]; buf[o+2] = p[2];
          buf[o+3] = n[0]; buf[o+4] = n[1]; buf[o+5] = n[2];
          buf[o+6] = blink;
          buf[o+7] = t;
          buf[o+12] = exi; // horizontal eye coordinate for the seam
        }
      }
    }
    // Hide the old lash strip while blinking so it cannot read as lashes.
    // At blink 0 this function returns before touching it.
    for (let v = eyes.start; v < eyes.start + eyes.count; v++) {
      const o = v * 13;
      if (Math.round(model.raw[o+8]) !== 10) continue;
      const hidden = point(model.raw[o] < 0 ? -1 : 1, 0, 0, -0.012);
      for (const buf of buffers) {
        buf[o] = hidden[0]; buf[o+1] = hidden[1]; buf[o+2] = hidden[2];
      }
    }
  };
}

const LID_GLSL = `
vec3 kittyCurvedLid(vec3 base, vec3 n, vec2 uv, float ex) {
  vec3 nn = normalize(n);
  if (!gl_FrontFacing) nn = -nn;
  vec3 L = normalize(vec3(0.45, 0.85, 0.55));
  vec3 L2 = normalize(vec3(-0.6, 0.25, -0.3));
  float d = max(dot(nn, L), 0.0), d2 = max(dot(nn, L2), 0.0);
  float amb = 0.44 + 0.16 * nn.y;
  vec3 c = base * (amb + 0.60 * d + 0.18 * d2) * 1.20;
  float bl = uv.x;
  // Thin darker seam only once the lids have met. uv.y is 1 at the lid margin.
  float seamBand = smoothstep(0.90, 0.985, uv.y) * smoothstep(0.82, 0.98, bl);
  c = mix(c, base * vec3(0.42, 0.34, 0.30), seamBand * 0.85);
  return c;
}
`;

const api = { prepare, LID_GLSL };
if (typeof window !== "undefined") window.KITTY_LIDS = api;
if (typeof globalThis !== "undefined") globalThis.KITTY_LIDS = api;
})();
