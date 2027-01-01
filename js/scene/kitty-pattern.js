/* ==== kitty-pattern.js — soft fur head markings + gentle velvet sheen ====
 * Head markings are evaluated per pixel from head-local coordinates.
 * Head vertices (region 1) store rest-pose local coords so the pattern follows head motion:
 *   u = hx, v = hy, extra = hz - 1
 * Coat colors stay the existing palette entries: base, stripe, white (muzzle/chest).
 * Markings are soft tapered fur patches, not constant-width lines.
 */
(function () {
"use strict";

function tagHead(data, meta) {
  const hc = (meta && meta.headCenter) || [0, 0.236, 0.072];
  const nV = data.length / 13;
  for (let v = 0; v < nV; v++) {
    const o = v * 13;
    if (Math.round(data[o + 8]) !== 1) continue;
    data[o + 6] = data[o] - hc[0];
    data[o + 7] = data[o + 1] - hc[1];
    data[o + 12] = data[o + 2] - hc[2] - 1;
  }
  return data;
}

const PATTERN_GLSL = `
float kittyHash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float kittyNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = kittyHash(i);
  float b = kittyHash(i + vec2(1.0, 0.0));
  float c = kittyHash(i + vec2(0.0, 1.0));
  float d = kittyHash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
// Soft tapered patch along a segment. w0 at a (root), w1 at b (tip).
float kittySoftSeg(vec2 p, vec2 a, vec2 b, float w0, float w1, float feather) {
  vec2 ba = b - a;
  float len2 = max(dot(ba, ba), 1e-8);
  float t = clamp(dot(p - a, ba) / len2, 0.0, 1.0);
  vec2 q = p - (a + ba * t);
  float w = mix(w0, w1, t * t * (3.0 - 2.0 * t));
  float d = length(q);
  float core = 1.0 - smoothstep(max(w - feather, 0.0), w + feather, d);
  // Soften the ends so they fade instead of stopping on a hard cap.
  float endFade = smoothstep(0.0, 0.18, t) * smoothstep(1.0, 0.78, t);
  return core * mix(0.55, 1.0, endFade);
}
// Smooth quadratic sweep with a single continuous taper and soft ends.
float kittySoftCurve(vec2 p, vec2 a, vec2 ctrl, vec2 b, float w0, float w1, float feather) {
  float best = 1.0, bt = 0.0;
  vec2 prev = a;
  for (int i = 1; i <= 6; i++) {
    float s = float(i) / 6.0;
    vec2 cur = mix(mix(a, ctrl, s), mix(ctrl, b, s), s);
    vec2 ba = cur - prev;
    float t = clamp(dot(p - prev, ba) / max(dot(ba, ba), 1e-8), 0.0, 1.0);
    float d = length(p - (prev + ba * t));
    if (d < best) { best = d; bt = (float(i) - 1.0 + t) / 6.0; }
    prev = cur;
  }
  float w = mix(w0, w1, smoothstep(0.0, 1.0, bt));
  float core = 1.0 - smoothstep(max(w - feather, 0.0), w + feather, best);
  float endFade = smoothstep(0.0, 0.16, bt) * (1.0 - smoothstep(0.80, 1.0, bt));
  return core * mix(0.72, 1.0, endFade);
}
float kittyCrownStripe(float offset, float hz, float frontZ, float backZ, float width) {
  float t = clamp((frontZ - hz) / (frontZ - backZ), 0.0, 1.0);
  float taper = sin(3.14159265 * t);
  float w = width * (0.25 + 0.75 * sqrt(max(taper, 0.0)));
  float m = 1.0 - smoothstep(max(w - 0.0040, 0.0), w + 0.0044, abs(offset));
  return m * smoothstep(backZ, backZ + 0.014, hz) * (1.0 - smoothstep(frontZ - 0.012, frontZ, hz));
}
// returns stripe mask in x, muzzle mask in y
vec2 kittyHeadMasks(vec3 h, float tabby) {
  float hx = h.x, hy = h.y, hz = h.z;
  float ax = abs(hx);
  vec2 p = vec2(ax, hy);

  // Soft, mirrored kitten M above the eyes. Rounded lower tips keep it gentle.
  float fore = 0.0;
  vec2 mPeak = vec2(0.0255, 0.0515);
  fore = max(fore, kittySoftCurve(p, vec2(0.0290, 0.0285), vec2(0.0300, 0.0420), mPeak, 0.0045, 0.0048, 0.0028));
  fore = max(fore, kittySoftCurve(p, mPeak, vec2(0.0130, 0.0370), vec2(0.0000, 0.0330), 0.0048, 0.0038, 0.0028));
  float front = smoothstep(0.004, 0.022, hz) * (1.0 - smoothstep(0.056, 0.069, hy));
  fore *= front;

  // Crown stripes curve and spread backward, with different lengths and spacing.
  float wobble = (kittyNoise(vec2(hz * 18.0, ax * 12.0)) - 0.5) * 0.0016;
  float back = clamp((0.040 - hz) / 0.105, 0.0, 1.0);
  float bend = sin(3.14159265 * back);
  float top = smoothstep(0.034, 0.050, hy);
  float c0 = 0.0;
  float c1 = 0.0150 + 0.0190 * back * (2.0 - back);
  float c2 = 0.0400 + 0.0200 * sin(1.5707963 * back);
  float crown = kittyCrownStripe(hx - c0 + wobble, hz, 0.034, -0.068, 0.0066);
  float crownSide = kittyCrownStripe(ax - c1 + wobble * 0.8, hz, 0.041, -0.052, 0.0055);
  float crownOuter = kittyCrownStripe(ax - c2 - wobble * 0.6, hz, 0.018, -0.035, 0.0048);
  crown = max(crown, max(crownSide, crownOuter * 0.90));
  // Let the forehead M remain distinct where the crown starts behind it.
  crown *= top * (1.0 - 0.55 * smoothstep(0.020, 0.045, hz) * (1.0 - smoothstep(0.060, 0.071, hy)));

  // Two tapered cheek sweeps arc outward and upward toward the ears.
  float cheek = 0.0;
  cheek = max(cheek, kittySoftCurve(p, vec2(0.054, 0.000), vec2(0.071, -0.003), vec2(0.080, 0.025), 0.0046, 0.0006, 0.0032));
  cheek = max(cheek, kittySoftCurve(p, vec2(0.055, -0.019), vec2(0.075, -0.026), vec2(0.087, 0.004), 0.0039, 0.0006, 0.0032));
  cheek *= smoothstep(-0.024, 0.002, hz) * smoothstep(0.048, 0.056, ax);

  float other = pow(clamp(max(crown, cheek), 0.0, 1.0), 0.85) * 0.82;
  float stripe = max(other, pow(clamp(fore, 0.0, 1.0), 0.85) * 0.97) * tabby;

  // Cream muzzle and chin: short soft blend, no wide muddy band. Kept from Build A.
  float md = length(vec3(hx / 0.046, (hy + 0.030) / 0.032, (hz - 0.062) / 0.040));
  float muzzle = 1.0 - smoothstep(0.78, 0.96, md);
  float chin = (1.0 - smoothstep(0.72, 0.94, length(vec2(hx / 0.034, (hy + 0.056) / 0.024)))) * smoothstep(0.000, 0.030, hz);
  float cream = clamp(max(muzzle, chin), 0.0, 1.0);
  cream *= smoothstep(-0.010, 0.012, hz);
  stripe *= 1.0 - cream;
  return vec2(stripe, cream);
}
vec3 kittySheen(vec3 col, vec3 n, float amount) {
  float ndv = max(n.z, 0.0);
  float velvet = pow(1.0 - ndv, 2.5);
  col += (col * 0.16 + vec3(0.030, 0.026, 0.022)) * velvet * 0.42 * amount;
  return col;
}
vec3 kittyFur(vec3 col, vec3 n, vec3 pos, float amount) {
  // Very fine, very faint grain. Low amplitude so it cannot read as blotches.
  float fine = kittyNoise(pos.xy * 420.0 + vec2(pos.z * 360.0, -pos.y * 310.0));
  float fine2 = kittyNoise(pos.xz * 510.0 + pos.y * 470.0);
  float g = mix(fine, fine2, 0.5) - 0.5;
  col *= 1.0 + g * 0.035 * amount;
  return kittySheen(col, n, amount);
}
`;

const api = { tagHead, PATTERN_GLSL };
// Fur hook: the locked clump/strand shader (js/scene/kitty-fur.js) joins the pattern source.
Object.defineProperty(api, "PATTERN_GLSL", { get() {
  const F = typeof FUR_BLEND !== "undefined" ? FUR_BLEND : (typeof window !== "undefined" ? window.FUR_BLEND : null);
  return PATTERN_GLSL + (F ? F.CLUMP_GLSL : "");
}});
if (typeof window !== "undefined") window.KITTY_PATTERN = api;
if (typeof globalThis !== "undefined") globalThis.KITTY_PATTERN = api;
if (typeof module !== "undefined" && module.exports) module.exports = api;
})();
