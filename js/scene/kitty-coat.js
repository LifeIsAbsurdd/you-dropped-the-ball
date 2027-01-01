/* ==== kitty-coat.js — swappable coat palettes for the floating big-head kitten ====
 * Colors the 13-float vertex buffer [x,y,z, nx,ny,nz, u,v, region, r,g,b, extra] using
 * clean region IDs + smooth parametric markings (tabby forehead/cheek/body/tail stripes,
 * cream muzzle/chest/belly/tail-tip/paws, pink nose/inner-ear, sky-blue eyes).
 * Region IDs:
 *   0 = torso, 1 = head, 2 = cheek tuft, 3 = paws, 5 = ear outer, 6 = ear inner,
 *   7 = nose, 8 = tail, 9 = white detail (eye shine, whiskers),
 *   10 = dark detail (pupil, lash rim, smile), 11 = eye iris, 12 = contact shadow.
 */
(function () {
"use strict";

const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const sm = (a, b, t) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

// Swappable coat presets (linear-ish studio RGB matching pure_code_cat_sprite.png for orangeTabby).
const COATS = {
  orangeTabby: {
    base:     [0.95, 0.58, 0.16],
    stripe:   [0.64, 0.25, 0.05],
    white:    [0.98, 0.94, 0.86],
    earInner: [0.95, 0.66, 0.72],
    nose:     [0.94, 0.54, 0.64],
    irisTop:  [0.14, 0.56, 0.88],
    irisBot:  [0.34, 0.86, 0.98],
    dark:     [0.10, 0.08, 0.11],
    smile:    [0.24, 0.11, 0.07],
    shine:    [1.00, 1.00, 1.00],
    whisker:  [0.96, 0.95, 0.93],
    pattern:  "tabby",
  },
  blueTuxedo: {
    base:     [0.28, 0.44, 0.76],
    stripe:   [0.18, 0.30, 0.56],
    white:    [0.96, 0.96, 0.97],
    earInner: [0.94, 0.64, 0.70],
    nose:     [0.92, 0.54, 0.62],
    irisTop:  [0.20, 0.68, 0.42],
    irisBot:  [0.45, 0.92, 0.58],
    dark:     [0.09, 0.09, 0.12],
    smile:    [0.18, 0.12, 0.14],
    shine:    [1.00, 1.00, 1.00],
    whisker:  [0.97, 0.97, 0.98],
    pattern:  "solid",
  },
  creamCalico: {
    base:     [0.96, 0.93, 0.88],
    stripe:   [0.90, 0.50, 0.16],
    white:    [0.98, 0.96, 0.93],
    earInner: [0.95, 0.66, 0.72],
    nose:     [0.93, 0.56, 0.64],
    irisTop:  [0.16, 0.58, 0.88],
    irisBot:  [0.36, 0.86, 0.98],
    dark:     [0.10, 0.08, 0.11],
    smile:    [0.24, 0.12, 0.09],
    shine:    [1.00, 1.00, 1.00],
    whisker:  [0.98, 0.97, 0.96],
    pattern:  "tabby",
  },
};

function applyCoat(data, coat, meta) {
  coat = coat || COATS.orangeTabby;
  const hc = (meta && meta.headCenter) || [0, 0.236, 0.072];
  const tc = (meta && meta.torsoCenter) || [0, 0.102, -0.002];
  const out = data.slice();
  const nV = out.length / 13;

  for (let v = 0; v < nV; v++) {
    const o = v * 13;
    const x = out[o], y = out[o + 1], z = out[o + 2];
    const u = out[o + 6], vv = out[o + 7];
    const reg = Math.round(out[o + 8]);
    const bakedShade = clamp(out[o + 9], 0.35, 1.0); // optional baked AO/crease shade
    let c = coat.base.slice();

    if (reg === 12 || reg === 13 || (reg === 11 && out[o + 12] < -0.75)) continue; // shadow / lids / shader iris keep own data
    else if (reg === 6) c = coat.earInner.slice();
    else if (reg === 7) c = coat.nose.slice();
    else if (reg === 9) c = (u > 0.5 ? coat.whisker : coat.shine).slice();
    else if (reg === 10) c = (u > 0.5 ? coat.smile : coat.dark).slice();
    else if (reg === 11) {
      // Sky-blue iris with brighter cyan-blue lower half (matching sprite)
      const grad = sm(0.75, 0.15, vv);
      c = mix3(coat.irisTop, coat.irisBot, grad);
    } else if (reg === 3) {
      // Oversized cream mitten paws with soft toe-crease darkening
      const crease = clamp(bakedShade, 0.52, 1.0);
      c = [coat.white[0] * crease, coat.white[1] * crease, coat.white[2] * crease];
    } else if (reg === 5 || reg === 2) {
      // Outer ear & cheek fluff tufts
      c = coat.base.slice();
      if (reg === 2) {
        const tipLight = sm(0.2, 0.9, u) * 0.25;
        c = mix3(c, coat.white, tipLight);
      }
    } else if (reg === 1) {
      // HEAD: base coat only. Crisp markings are drawn per pixel by kitty-pattern.js.
      c = coat.base.slice();
    } else if (reg === 0) {
      // TORSO: oval bean with tabby saddle stripes + cream chest & belly patch
      const bx = x - tc[0], by = y - tc[1], bz = z - tc[2];
      if (coat.pattern === "tabby") {
        const wave = Math.sin(bz * 82 + Math.abs(bx) * 14);
        const bands = sm(0.28, 0.66, wave) * sm(-0.015, 0.018, by);
        c = mix3(c, coat.stripe, bands * 0.78);
      }
      // Cream chest bib & lower belly patch
      const chest = (1 - sm(0.68, 1.05, Math.hypot(bx / 0.034, (by - 0.002) / 0.036))) * sm(0.030, 0.068, bz);
      const belly = (1 - sm(0.65, 1.05, Math.hypot(bx / 0.036, bz / 0.088))) * sm(0.002, -0.026, by);
      c = mix3(c, coat.white, clamp(chest + belly, 0, 1));
    } else if (reg === 8) {
      // TAIL: tabby bands along uv.y (0..1) + cream-white tip (uv.y > 0.76)
      if (coat.pattern === "tabby") {
        const rings = sm(0.20, 0.62, Math.sin(vv * 24.0)) * sm(0.80, 0.68, vv);
        c = mix3(c, coat.stripe, rings * 0.85);
      }
      const tip = sm(0.75, 0.85, vv);
      c = mix3(c, coat.white, tip);
    }

    out[o + 9] = c[0]; out[o + 10] = c[1]; out[o + 11] = c[2];
  }
  const PAT = typeof KITTY_PATTERN !== "undefined" ? KITTY_PATTERN : (typeof globalThis !== "undefined" ? globalThis.KITTY_PATTERN : null);
  if (PAT) PAT.tagHead(out, meta); // head-local coords for the per-pixel pattern
  return out;
}

const api = { COATS, applyCoat };
if (typeof window !== "undefined") window.KITTY_COAT = api;
if (typeof globalThis !== "undefined") globalThis.KITTY_COAT = api;
if (typeof module !== "undefined" && module.exports) module.exports = api;
})();
