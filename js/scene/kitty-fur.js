/* ==== fur-blend.js — sample-only clumped fur plus light strands, no edge notches ====
 * Procedural, one pass, no texture. uClump is the single strength (0 = off).
 * Soft teardrop tufts are stamped on a jittered, staggered grid in flow
 * coordinates, so they overlap like painted fur instead of outlined cells.
 * Flow coordinates are planar or along the tail, with no spherical pole.
 * Near the back of the head, under the chin, the belly and the tail tip,
 * the directional tufts blend into a flow-free soft blob pattern.
 */
(function () {
"use strict";
const CLUMP_GLSL = `
uniform float uClump;

float clumpHash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

// Soft teardrop in local cell coordinates.
// lx across, about -0.5..0.5. ly along, 0 at the root row, 1 at the next row.
float tuftStamp(float lx, float ly, float rnd, out float tip) {
  float u = ly; // 0 root, 1 tip
  float w = mix(0.46, 0.10, smoothstep(0.05, 0.92, u));
  w *= mix(0.86, 1.12, rnd);
  float radial = abs(lx) / max(w, 0.04);
  radial += 0.15 * lx * lx;
  float ends = smoothstep(-0.08, 0.10, u) * smoothstep(1.08, 0.78, u);
  float stamp = (1.0 - smoothstep(0.08, 1.20, radial)) * ends;
  tip = stamp * smoothstep(0.28, 0.82, u);
  return stamp;
}

// Head only: varied, softly bent clumps with rounded, faded ends.
float headStretch = 1.0;
float tuftStampHead(float lx, float ly, vec2 c, out float tip) {
  vec3 q = fract(vec3(c.x, c.y, c.x + c.y * 0.731) * vec3(.1031, .1030, .0973));
  q += dot(q, q.yxz + 33.33);
  q = fract((q.xxy + q.yxx) * q.zyx) * 2.0 - 1.0;
  float y = (ly - 0.46) / (0.660 * (1.0 + 0.35 * q.x) * headStretch);
  float x = (lx - 0.30 * q.z * sin(y * 1.25) - 0.16 * q.x * tanh(y)) / (0.390 * (1.0 + 0.35 * q.y));
  float stamp = exp(-x * x * 1.55 - y * y * 1.45) * (1.0 - smoothstep(1.8, 2.6, abs(y)));
  tip = stamp * exp(-(y - 0.05) * (y - 0.05));
  return stamp;
}

// Body and tail only: longer rounded streak with the same soft faded ends.
float tuftStampBody(float lx, float ly, float rnd, out float tip) {
  float w = 0.32 * mix(0.90, 1.08, rnd);
  float radial = abs(lx) / w;
  float across = exp(-radial * radial * 1.80);
  float along = (ly - 0.46) / 0.510;
  float fade = exp(-along * along * 1.57);
  float stamp = min(1.0, across * fade * 1.15);
  tip = stamp * exp(-(along - 0.05) * (along - 0.05) * 1.0);
  return stamp;
}

// x tone, y tip, z coverage
vec3 furTuftsLive(float across, float along, float colW, float rowH, float rounded) {
  float rowF = along / rowH;
  float cover = 0.0;
  float tip = 0.0;
  float rndKeep = 0.5;
  vec3 headSum = vec3(0.0);
  // Check this row and the two rows behind, so tufts can overlap forward.
  for (int k = (rounded > 2.5 ? -2 : -1); k <= 2; k++) {
    float ri = floor(rowF) + float(k);
    float stagger = clumpHash(vec2(ri, 8.3));
    float jitterRow = (clumpHash(vec2(ri, 2.7)) - 0.5) * 0.38;
    float colF = across / colW + stagger;
    for (int j = (rounded > 2.5 ? -2 : -1); j <= (rounded > 2.5 ? 2 : 1); j++) {
      float ci = floor(colF) + float(j);
      float rnd = clumpHash(vec2(ci, ri));
      float rnd2 = clumpHash(vec2(ci + 4.1, ri - 1.7));
      float lx = colF - (ci + 0.5 + (rnd - 0.5) * 0.46);
      float ly = (rowF - ri) - jitterRow + (rnd2 - 0.5) * 0.10;
      float t;
      float stamp = (rounded > 2.5 || (rounded > 0.5 && rounded < 1.5)) ? tuftStampHead(lx, ly, vec2(ci, ri), t) : (rounded > 1.5 ? tuftStampBody(lx, ly, rnd2, t) : tuftStamp(lx, ly, rnd2, t));
      if (rounded > 2.5) {
        float dx = colF - ci;
        float dy = rowF - ri;
        float window = smoothstep(-2.0, -1.2, dx) * (1.0 - smoothstep(2.2, 3.0, dx))
                     * smoothstep(-2.0, -1.25, dy) * (1.0 - smoothstep(2.25, 3.0, dy));
        stamp *= window;
        t *= window;
        cover = 1.0 - (1.0 - cover) * (1.0 - stamp * 0.85);
        headSum += vec3(t * stamp, (rnd - 0.5) * stamp * stamp, stamp * stamp);
      } else if (stamp > cover) {
        cover = stamp;
        tip = t;
        rndKeep = rnd;
      }
    }
  }
  if (rounded > 2.5) {
    float norm = cover / max(headSum.z, 0.00001);
    tip = headSum.x * norm * 0.85;
    rndKeep = 0.5 + headSum.y / max(headSum.z, 0.00001);
  }
  float gap = 1.0 - smoothstep(0.05, 0.55, cover);
  float tone = tip * 0.42 + cover * 0.20 - gap * 0.16 + (rndKeep - 0.5) * cover * 0.18;
  return vec3(tone, tip, cover);
}


uniform float uFurMode;
uniform float uFurN;
uniform float uFurS0;
precision highp sampler2DArray;
precision highp sampler2D;
uniform sampler2DArray uFurHead;
uniform sampler2D uFurBody;
uniform sampler2D uFurDrop;
vec3 furTuftsLive(float across, float along, float colW, float rowH, float rounded);
vec3 furTufts(float across, float along, float colW, float rowH, float rounded) {
  if (uFurMode > 1.5) return vec3(0.0);
  if (uFurMode > 0.5) {
    vec2 uv = (vec2(across / colW, along / rowH) - uFurS0) / uFurN;
    if (rounded > 2.5) {
      float layer = clamp((headStretch - 1.0) / 0.275, 0.0, 2.0);
      return texture(uFurHead, vec3(uv, layer)).rgb;
    }
    if (rounded > 1.5) return texture(uFurBody, uv).rgb;
    return texture(uFurDrop, uv).rgb;
  }
  return furTuftsLive(across, along, colW, rowH, rounded);
}

vec3 furBlobs(vec3 pos, float cell) {
  // Cheap flow-free soft mottling for pole areas. 4 hashes, no 27-cell search.
  vec2 p = pos.xy / cell + pos.z / cell * vec2(0.37, 0.61);
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = clumpHash(i);
  float b = clumpHash(i + vec2(1.0, 0.0));
  float c = clumpHash(i + vec2(0.0, 1.0));
  float d = clumpHash(i + vec2(1.0, 1.0));
  float n = mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  float cover = smoothstep(0.28, 0.72, n);
  float tone = cover * 0.26 - (1.0 - cover) * 0.12 + (n - 0.5) * 0.08;
  return vec3(tone, cover * 0.45, cover);
}

vec3 applyClumps(vec3 col, vec3 st, float strength, float quiet) {
  if (uClump <= 0.001) return col;
  float k = strength * quiet;
  col *= 1.0 + st.x * 0.18 * k;
  col += vec3(0.040, 0.030, 0.016) * st.y * 0.35 * k;
  return col;
}

vec3 kittyHeadClumps(vec3 col, vec3 h, float cream, float strength, vec3 nModel) {
  float ax = abs(h.x);
  float sgn = h.x >= 0.0 ? 1.0 : -1.0;
  float cheekW = smoothstep(0.028, 0.058, ax) * smoothstep(0.038, -0.002, h.y) * smoothstep(-0.030, 0.020, h.z);
  // Forehead/crown: across = x, along runs up the forehead and back over the crown.
  float crownAcross = h.x;
  float crownAlong = h.y * 0.85 - h.z * 0.75;
  // Cheeks: down and outward.
  float cheekAcross = 0.55 * h.x + sgn * 0.85 * h.y;
  float cheekAlong = 0.85 * ax - 0.55 * h.y;
  float across = mix(crownAcross, cheekAcross, cheekW);
  float along = mix(crownAlong, cheekAlong, cheekW);
  float colW = mix(0.0135, 0.0074, cream);
  colW = mix(colW, 0.0155, cheekW * (1.0 - cream));
  float rowH = colW * 1.05;
  vec2 hp = h.xy + h.z * vec2(0.37, -0.61);
  vec2 warp = (0.0060) * (vec2(kittyNoise(hp * 26.0 + 3.1), kittyNoise(hp * 26.0 + 17.7)) - 0.5
            + 0.45 * (vec2(kittyNoise(hp * 63.0 + 8.3), kittyNoise(hp * 63.0 + 29.1)) - 0.5)) * 2.0;
  headStretch = 1.0 + 0.55 * (1.0 - smoothstep(0.15, 0.80, abs(normalize(vN).z)));
  across += warp.x;
  along += warp.y;
  vec3 tuft = furTufts(across, along, colW, rowH, 3.0);
  float pole = max(smoothstep(-0.028, -0.060, h.z), smoothstep(-0.044, -0.068, h.y));
  vec3 blob = furBlobs(vec3(h.x + warp.x, h.y * 0.55 + warp.y * 0.55, h.z), colW * 1.15);
  vec3 st = mix(tuft, mix(tuft, blob, 0.45), pole);
  float quiet = mix(1.0, 0.30, cream);
  float eyeBand = smoothstep(0.016, 0.038, ax) * smoothstep(0.064, 0.042, ax) * smoothstep(-0.030, 0.004, h.y) * smoothstep(0.036, 0.010, h.y);
  quiet *= mix(1.0, 0.42, eyeBand);
  return applyClumps(col, st, strength, quiet);
}

vec3 kittyBodyClumps(vec3 col, vec3 pos, float strength, float tail, vec3 nModel) {
  vec3 st;
  if (tail > 0.5) {
    float up = smoothstep(0.112, 0.198, pos.y);
    // Along the tail from root toward the tip: backward at the base, upward later.
    float along = mix(-pos.z, pos.y, up);
    float across = pos.x * 0.85 + (pos.y - 0.15) * (1.0 - up) * 0.15;
    // Around the tail, x alone flattens on the sides. Add a vertical component blended by facing.
    float side = smoothstep(0.35, 0.75, abs(normalize(nModel).x));
    across = mix(pos.x, pos.y * 0.35 + pos.x * 0.4, side);
    st = furTufts(across, along, 0.0120, 0.0130, 2.0);
    float tipPole = smoothstep(0.214, 0.238, pos.y);
    st = mix(st, furBlobs(pos, 0.012), tipPole);
  } else {
    float side = smoothstep(0.30, 0.72, abs(normalize(nModel).x));
    float across = mix(pos.x, pos.y, side);
    float along = -pos.z;
    st = furTufts(across, along, 0.0155, 0.0165, 2.0);
    float belly = smoothstep(-0.018, -0.040, pos.y - 0.102);
    // Front chest tip: z barely changes across the tip, so directional rows
    // turn into rings. Blend to flow-free blobs there.
    float chestTip = smoothstep(0.048, 0.082, pos.z) * (1.0 - smoothstep(0.018, 0.046, abs(pos.x)));
    st = mix(st, furBlobs(pos, 0.015), max(belly, chestTip));
  }
  return applyClumps(col, st, strength * 0.55, 1.0);
}


uniform float uStrand;
uniform mat3 uN;

float strandHash(float id, float salt) {
  return fract(sin(id * 127.1 + salt * 311.7) * 43758.5453);
}
vec2 furStrand(float across, float along, float freq, float segLen) {
  float warp = kittyNoise(vec2(across * 26.0, along * 9.0)) - 0.5;
  float warp2 = kittyNoise(vec2(across * 11.0 + 3.0, along * 5.0)) - 0.5;
  float u = (across + warp * 0.0032 + warp2 * 0.0022) * freq;
  float id = floor(u);
  float f = fract(u);
  float rnd = strandHash(id, 1.7);
  float rnd2 = strandHash(id, 4.3);
  float center = 0.50 + (rnd - 0.5) * 0.22;
  float dist = abs(f - center);
  float width = mix(0.16, 0.30, rnd2);
  float ridge = 1.0 - smoothstep(width * 0.25, width, dist);
  float v = along / max(segLen, 1e-4) + rnd2 * 4.0;
  float seg = kittyNoise(vec2(id * 0.37, v));
  float life = smoothstep(0.28, 0.70, seg);
  ridge *= mix(0.04, 1.0, life);
  float tone = (ridge - 0.22) * 0.32 + (seg - 0.5) * 0.10;
  return vec2(tone, ridge);
}
vec3 furFlow(vec3 col, vec3 nView, vec3 flowModel, vec2 st, float strength) {
  if (strength <= 0.001) return col;
  vec3 T = uN * flowModel;
  T = T - nView * dot(T, nView);
  float tl = length(T);
  T = tl > 1e-4 ? T / tl : vec3(1.0, 0.0, 0.0);
  vec3 L = normalize(vec3(0.45, 0.85, 0.55));
  vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
  float td = dot(T, H);
  float aniso = pow(sqrt(max(1.0 - td * td, 0.0)), 18.0);
  col *= 1.0 + st.x * 0.07 * strength;
  col += (col * 0.35 + vec3(0.05, 0.045, 0.035)) * aniso * st.y * 0.70 * strength;
  return col;
}
vec3 kittyHeadStrands(vec3 col, vec3 nView, vec3 h, float cream, float strength) {
  if (uStrand <= 0.001) return col;
  float hx = h.x, hy = h.y, hz = h.z;
  float ax = abs(hx);
  float alongCrown = hy * 0.65 - hz;
  vec2 crown = furStrand(hx, alongCrown, 340.0, 0.055);
  float sgn = hx >= 0.0 ? 1.0 : -1.0;
  float acrossCheek = 0.55 * hx + sgn * 0.85 * hy;
  float alongCheek = 0.85 * ax - 0.55 * hy;
  vec2 cheek = furStrand(acrossCheek, alongCheek, 300.0, 0.028);
  float cheekW = smoothstep(0.034, 0.058, ax) * smoothstep(0.030, 0.004, hy) * smoothstep(-0.02, 0.02, hz);
  vec2 st = mix(crown, cheek, cheekW);
  float faceShort = mix(1.0, 0.28, cream);
  // Fade strands near the back of the head and under the chin, where flow stalls.
  float pole = max(smoothstep(-0.020, -0.055, hz), smoothstep(-0.040, -0.066, hy));
  vec3 flow = mix(vec3(0.0, 0.55, -0.85), vec3(sgn * 0.85, -0.55, 0.15), cheekW);
  return furFlow(col, nView, flow, st, strength * faceShort * (1.0 - pole));
}
vec3 kittyBodyStrands(vec3 col, vec3 nView, vec3 pos, float strength, float tail) {
  if (uStrand <= 0.001) return col;
  if (tail > 0.5) {
    // Tail strands run along the tail, from the root up toward the tip.
    // across is around the tail only as a spacing coordinate; the lines follow along.
    float up = smoothstep(0.112, 0.198, pos.y);
    float along = mix(-pos.z, pos.y, up);
    float across = pos.x;
    float side = smoothstep(0.35, 0.75, abs(normalize(vec3(pos.x, 0.0, pos.z + 0.10)).x));
    across = mix(pos.x, pos.z * 0.55 + pos.x * 0.35, side * (1.0 - up));
    vec2 st = furStrand(across, along, 280.0, 0.030);
    float tip = smoothstep(0.200, 0.232, pos.y);
    vec3 flow = normalize(mix(vec3(0.0, 0.15, -1.0), vec3(0.15, 1.0, -0.25), up));
    return furFlow(col, nView, flow, st, strength * (1.0 - tip));
  }
  // Body: front-to-back. The front chest is a pole of the cylindrical map, so fade there.
  float across = pos.x;
  float side = smoothstep(0.30, 0.72, abs(normalize(vec3(pos.x, pos.y - 0.10, 0.0)).x));
  across = mix(pos.x, pos.y, side);
  float along = -pos.z;
  vec2 st = furStrand(across, along, 300.0, 0.026);
  float chestTip = smoothstep(0.040, 0.078, pos.z) * (1.0 - smoothstep(0.012, 0.050, abs(pos.x)));
  float belly = smoothstep(-0.020, -0.046, pos.y - 0.102);
  float fade = 1.0 - max(chestTip, belly * 0.65);
  vec3 flow = vec3(0.0, 0.0, -1.0);
  return furFlow(col, nView, flow, st, strength * fade * 0.45);
}
`;
const api = { CLUMP_GLSL };
if (typeof window !== "undefined") window.FUR_BLEND = api;
if (typeof globalThis !== "undefined") globalThis.FUR_BLEND = api;
})();
