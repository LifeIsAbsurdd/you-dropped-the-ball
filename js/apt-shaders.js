/* ==== WebGL2 Procedural PBR Shaders (Pass 2: Crisp Plaster, AA Floor Grout, Layered Brick) ==== */
(function(){
"use strict";

const VERT_SRC = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNorm;
layout(location = 2) in vec2 aUv;
layout(location = 3) in float aMat;
layout(location = 4) in vec4 aExtra;
layout(location = 5) in vec3 aWheelTag; // street cars only: (axleY, axleZ, wheelRadius); (0,0,0) = chassis

uniform mat4 uViewProj;
uniform float uWheelDist; // street cars only: signed distance rolled along local +Z (0 elsewhere)
uniform float uTime;
uniform float uWindStrength; // 0.05 clear, ~0.48 rain, 1.0 storm
uniform mat4 uModel;
uniform mat3 uNormMat;

out vec3 vPos;
out vec3 vNorm;
out vec2 vUv;
out float vMat;
out vec4 vExtra;

void main() {
  vec3 lp = aPos;
  vec3 ln = aNorm;
  // v130 WIP: GPU vertex-shader wheel spin (zero extra draw calls). Positive angle rolls the wheel top toward local +Z (forward).
  if (aWheelTag.z > 0.001) {
    float ang = uWheelDist / aWheelTag.z;
    float c = cos(ang), sn = sin(ang);
    float dy = lp.y - aWheelTag.x;
    float dz = lp.z - aWheelTag.y;
    lp.y = aWheelTag.x + dy * c - dz * sn;
    lp.z = aWheelTag.y + dy * sn + dz * c;
    float ny = ln.y, nz = ln.z;
    ln.y = ny * c - nz * sn;
    ln.z = ny * sn + nz * c;
  } else if (aWheelTag.z < -0.5) {
    // Wind-reactive NYC storefront flag GPU vertex wave (zero CPU rebuilds, 1 draw call)
    // Polish Fix 1: Clear = calm droop, Rain = lively sway, Storm = vigorous whipping wave!
    float u = aWheelTag.x; // 0 at pole .. 1 at free trailing edge
    float v = aWheelTag.y; // 0 bottom .. 1 top
    float w = clamp(uWindStrength, 0.0, 1.0);
    float droop = (1.0 - smoothstep(0.0, 0.55, w)) * u * u * 0.34;
    float freq = mix(2.2, 16.0, w);
    float amp = mix(0.008, 0.34, w * w * 0.55 + w * 0.45) * pow(max(u, 0.001), 0.78);
    float wave1 = sin(u * 6.8 - uTime * freq + v * 1.45) * amp;
    float wave2 = sin(u * 13.2 - uTime * (freq * 1.72) - v * 2.3) * (amp * 0.42 * w);
    lp.x += wave1 + wave2;
    lp.y += -droop + wave1 * 0.58 + wave2 * 0.45 + u * w * 0.24;
    lp.z += u * w * 0.10 - abs(wave1) * 0.22;
    ln = normalize(ln + vec3(-(wave1 * 3.8 + wave2 * 2.8), wave1 * 1.2 - droop * 0.5, -wave1 * 1.4));
  }
  vec4 wp = uModel * vec4(lp, 1.0);
  vPos = wp.xyz;
  vNorm = normalize(uNormMat * ln);
  vUv = aUv;
  vMat = aMat;
  vExtra = aExtra;
  gl_Position = uViewProj * wp;
}
`;

// v131cp14: INTERIOR apartment program (MAT 0-7, 9, 10 bulb/cord/sunbeams, 11-15). Byte-identical cp11 math.
const FRAG_INT_SRC = `#version 300 es
precision highp float;

in vec3 vPos;
in vec3 vNorm;
in vec2 vUv;
in float vMat;
in vec4 vExtra;

uniform vec3 uCamPos;
uniform float uTime;
uniform float uLightMix;
uniform float uDayMix;
uniform float uDuskMix;
uniform float uPowerOn;
uniform float uCrtV;
uniform float uCrtH;
uniform float uCrtLine;
uniform float uCrtFlash;
uniform float uMonLed;
uniform float uDoorProg;
uniform float uRainMix;
uniform float uSnowMix; // Pass 17: snowfall
uniform float uOverMix; // Pass 17: overcast / cloudy / fog
uniform float uStormMix; // v130 Pass 3: dedicated brooding storm + lightning phase
uniform float uFogMix;   // v130 Pass 3: dedicated layered rolling fog phase
uniform float uWetness;       // v130cp23: gradual rain soaking/drying & scattered puddles (0..1)
uniform float uLightning;     // v130cp23: synced storm lightning intensity (0..1)
uniform float uLightningSeed; // v130cp23: per-strike azimuth/seed for jagged skyline bolt
uniform vec3 uCatPos;
uniform vec3 uBulbPos;
uniform vec3 uSunDir;
uniform vec3 uMoonDir; // cp42: moonrise arc direction (toward the moon)
uniform vec3 uCarPaint;
uniform vec4 uCarLightPos[6];
uniform vec4 uCarLightDir[6];
uniform sampler2D uTexPainting;
uniform sampler2D uTexProps;
uniform sampler2D uTexCalendar;
uniform sampler2D uTexCorkboard;
uniform sampler2D uTexDoor;
uniform sampler2D uTexPlaque;
uniform highp sampler2DArray uTexStaticAlbedo;
uniform highp sampler2DArray uTexStaticNorm;
uniform float uStaticBakeReady;
uniform highp sampler2DArray uTexWoodBake;
uniform float uWoodBakeReady;
uniform sampler2D uTexNoise;
uniform float uNoiseTexReady;

out vec4 fragColor;

// --- Hash & Noise ---
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float vnoise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash12(i);
  float b = hash12(i + vec2(1.0, 0.0));
  float c = hash12(i + vec2(0.0, 1.0));
  float d = hash12(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

// v131cp11: Hardware-bilinear 256x256 tileable R8 noise LUT (1 tap instead of 4x hash12)
float vnoise2Fast(vec2 p) {
  if (uNoiseTexReady > 0.5) return texture(uTexNoise, (p + 0.5) * (1.0 / 256.0)).r;
  return vnoise2(p);
}

float fbm2(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 3; i++) {
    v += a * vnoise2(p);
    p = rot * p * 2.04 + vec2(17.1, 31.7);
    a *= 0.5;
  }
  return v;
}

// --- ACES Filmic Tone Mapping ---
vec3 acesFilm(vec3 x) {
  const float a = 2.51;
  const float b = 0.03;
  const float c = 2.43;
  const float d = 0.59;
  const float e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

// --- Cook-Torrance GGX PBR ---
vec3 pbrLight(vec3 N, vec3 V, vec3 L, vec3 radiance, vec3 albedo, float rough, float metal) {
  float NdotL = max(dot(N, L), 0.0);
  if (NdotL <= 0.0) return vec3(0.0);
  vec3 H = normalize(V + L);
  float NdotV = max(dot(N, V), 0.001);
  float NdotH = max(dot(N, H), 0.0);
  float HdotV = max(dot(H, V), 0.0);

  vec3 F0 = mix(vec3(0.04), albedo, metal);
  vec3 F = F0 + (1.0 - F0) * pow(1.0 - HdotV, 5.0);

  float a = max(rough * rough, 0.02);
  float a2 = a * a;
  float denom = NdotH * NdotH * (a2 - 1.0) + 1.0;
  float D = a2 / (3.14159265 * denom * denom + 0.0001);

  float k = (rough + 1.0);
  k = (k * k) / 8.0;
  float Gv = NdotV / (NdotV * (1.0 - k) + k);
  float Gl = NdotL / (NdotL * (1.0 - k) + k);
  float G = Gv * Gl;

  vec3 spec = (D * G * F) / (4.0 * NdotV * NdotL + 0.001);
  vec3 kD = (1.0 - F) * (1.0 - metal);
  return (kD * albedo / 3.14159265 + spec) * radiance * NdotL;
}

// --- Crisp Multi-Scale Plaster, Hairline Cracks & Jagged Exposed Brick ---
void evalPlasterAndBrick(vec3 pos, vec3 N0, vec2 wallUv, float patchMode, out vec3 albedo, out float rough, out vec3 N) {
  vec3 T = abs(N0.y) > 0.9 ? vec3(1.0, 0.0, 0.0) : normalize(cross(vec3(0.0, 1.0, 0.0), N0));
  vec3 B = normalize(cross(N0, T));

  // Crisp multi-scale plaster grit + trowel texture (NO blurry low-freq brown clouds!)
  vec2 wWarp = vec2(fbm2(wallUv * 1.15 + vec2(1.4, 5.2)), fbm2(wallUv * 1.15 + vec2(6.8, 2.1)));
  float nStain = fbm2(wallUv * 0.95 + wWarp * 0.55);
  float nTrowel = fbm2(wallUv * 6.5 + vec2(2.7, 8.3));
  float nGrit = vnoise2(wallUv * 48.0);
  float nMicro = vnoise2(wallUv * 115.0);

  // Warm gritty sepia/ochre/cream plaster palette matching the demo, but CRISP
  vec3 plasterClean = vec3(0.78, 0.67, 0.49);
  vec3 plasterAged  = vec3(0.60, 0.47, 0.32);
  vec3 plasterDamp  = vec3(0.36, 0.25, 0.16);

  // Sharp, well-defined damp stain islands with crisp mineral tide rings (not blurry clouds!)
  float stainMask = smoothstep(0.54, 0.58, nStain);
  float tideRing = exp(-pow((nStain - 0.56) * 42.0, 2.0));

  vec3 pCol = mix(plasterClean, plasterAged, smoothstep(0.34, 0.55, nStain) * 0.72 + (nTrowel - 0.5) * 0.25);
  pCol = mix(pCol, plasterDamp, stainMask * 0.74);
  pCol *= (1.0 - tideRing * 0.26);
  // Crisp sand/plaster grain micro-contrast
  pCol *= (0.90 + 0.12 * nGrit + 0.08 * nMicro);

  // Sharp hairline structural plaster cracks (sparse, crisp dark fissures!)
  float cField = fbm2(wallUv * 2.6 + vec2(11.2, 4.7));
  float cRegion = smoothstep(0.56, 0.72, fbm2(wallUv * 0.85 + vec2(3.3, 9.1)));
  float crackLine = smoothstep(0.012, 0.002, abs(cField - 0.50)) * cRegion;
  pCol *= (1.0 - crackLine * 0.58);

  // Subtle vertical grime/water streaks on walls; crisp aged ceiling plaster
  if (abs(N0.y) < 0.5) {
    float drip = smoothstep(0.74, 0.94, vnoise2(vec2(wallUv.x * 16.0, pos.y * 1.8)));
    pCol *= (1.0 - drip * 0.12 * smoothstep(0.5, 2.6, pos.y));
  } else {
    // Ceiling: finer aged sepia plaster — tone down oversized blotches, keep grit + subtle damp rings
    vec3 fineCeil = mix(plasterClean, plasterAged, 0.30 + (nTrowel - 0.5) * 0.38 + (nGrit - 0.5) * 0.18);
    float ceilDamp = smoothstep(0.60, 0.70, nStain);
    fineCeil = mix(fineCeil, plasterDamp, ceilDamp * 0.34);
    float ceilRing = exp(-pow((nStain - 0.62) * 36.0, 2.0));
    fineCeil *= (1.0 - ceilRing * 0.16);
    fineCeil *= (0.90 + 0.12 * nGrit + 0.08 * nMicro);
    pCol = fineCeil * vec3(0.93, 0.86, 0.75);
  }

  // Baseboard & crown grime gradient
  float lowGrime = smoothstep(0.36, 0.08, pos.y);
  float highGrime = smoothstep(2.68, 3.0, pos.y);
  pCol *= (1.0 - lowGrime * 0.24 - highGrime * 0.18);

  // Crisp trowel + sand-grit normal perturbation
  float eps = 0.008;
  float h0 = nTrowel * 0.45 + nGrit * 0.35 + nMicro * 0.20 - crackLine * 0.65;
  float hx = fbm2((wallUv + vec2(eps, 0.0)) * 6.5 + vec2(2.7, 8.3)) * 0.45 + vnoise2((wallUv + vec2(eps, 0.0)) * 48.0) * 0.35;
  float hy = fbm2((wallUv + vec2(0.0, eps)) * 6.5 + vec2(2.7, 8.3)) * 0.45 + vnoise2((wallUv + vec2(0.0, eps)) * 48.0) * 0.35;
  vec3 Nplaster = normalize(N0 + T * ((h0 - hx) * 1.65) + B * ((h0 - hy) * 1.65));

  albedo = pCol;
  rough = clamp(0.84 - stainMask * 0.08 + (nGrit - 0.5) * 0.18, 0.60, 0.96);
  N = Nplaster;

  // JAGGED, LAYERED-PEELING-PAINT EXPOSED BRICK PATCHES
  if (patchMode > 0.5 && abs(N0.y) < 0.5) {
    float j1 = fbm2(vec2(wallUv.x * 1.4, pos.y * 2.2) + vec2(4.1, 2.7)) - 0.5;
    float j2 = fbm2(vec2(wallUv.x * 4.8, pos.y * 6.8) + vec2(9.3, 1.4)) - 0.5;
    float j3 = vnoise2(vec2(wallUv.x * 18.0, pos.y * 22.0)) - 0.5;
    float jagged = j1 * 0.52 + j2 * 0.24 + j3 * 0.09;

    float dPatch = 99.0;
    float wrapBlend = 0.0;   // Pass 10: left-of-door brick patch wrapping around the back-left corner
    float sWrap = pos.x;     // continuous horizontal wall coordinate (arc length across the corner)
    if (patchMode < 1.5) {
      vec2 q1 = (pos.xy - vec2(0.56, 2.30)) * vec2(1.15, 2.25);
      float d1 = mix(max(abs(q1.x), abs(q1.y)), length(q1), 0.45) + jagged;
      vec2 q2 = (pos.xy - vec2(-0.68, 1.12)) * vec2(1.35, 1.05);
      float d2 = mix(max(abs(q2.x), abs(q2.y)), length(q2), 0.45) + jagged;
      dPatch = min(d1, d2);
      wrapBlend = 1.0;
    } else if (patchMode < 2.5) {
      vec2 q1 = (vec2(wallUv.x, pos.y) - vec2(0.58, 0.78)) * vec2(0.95, 1.30);
      dPatch = mix(max(abs(q1.x), abs(q1.y)), length(q1), 0.40) + jagged;
      // Pass 10: continue the left-of-door patch (patchMode 1, q2) past the corner seam at x = -0.85
      // onto the back-left chamfer, using arc length from the seam so the torn-plaster edge stays organic.
      float chamLenBL = 1.6970563; // hypot(XW - XB, ZB - ZCH) = hypot(1.2, 1.2)
      sWrap = -0.85 - (chamLenBL - wallUv.x);
      vec2 q2w = (vec2(sWrap, pos.y) - vec2(-0.68, 1.12)) * vec2(1.35, 1.05);
      float d2w = mix(max(abs(q2w.x), abs(q2w.y)), length(q2w), 0.45) + jagged;
      // only continue it a natural bit past the seam; never bleed into the chamfer's own patch
      d2w += smoothstep(0.22, 0.40, chamLenBL - wallUv.x) * 2.0;
      wrapBlend = step(d2w, dPatch);
      dPatch = min(dPatch, d2w);
    } else if (patchMode < 3.5) {
      vec2 q1 = (vec2(wallUv.x, pos.y) - vec2(0.92, 1.32)) * vec2(0.85, 0.92);
      dPatch = mix(max(abs(q1.x), abs(q1.y)), length(q1), 0.40) + jagged;
    } else {
      vec2 q1 = (vec2(pos.z, pos.y) - vec2(3.15, 0.62)) * vec2(0.85, 1.35);
      vec2 q2 = (vec2(pos.z, pos.y) - vec2(1.85, 1.85)) * vec2(0.95, 1.15);
      dPatch = min(
        mix(max(abs(q1.x), abs(q1.y)), length(q1), 0.40),
        mix(max(abs(q2.x), abs(q2.y)), length(q2), 0.40)
      ) + jagged;
    }

    float edgeDist = dPatch - 0.36;

    // Layered flaking paint + raw gray-tan gypsum undercoat rim around the exposed brick!
    if (edgeDist > 0.0 && edgeDist < 0.065) {
      float undercoat = smoothstep(0.065, 0.022, edgeDist);
      float flakeEdge = smoothstep(0.024, 0.002, edgeDist);
      vec3 oldPaintLayer = vec3(0.54, 0.46, 0.36) * (0.85 + 0.3 * nGrit);
      vec3 rawGypsum = vec3(0.74, 0.68, 0.58) * (0.85 + 0.3 * nMicro);
      albedo = mix(albedo, oldPaintLayer, undercoat * 0.65);
      albedo = mix(albedo, rawGypsum, flakeEdge * 0.72);
      // Dark crack line right where top paint peels away from undercoat
      float peelLine = exp(-pow((edgeDist - 0.030) * 90.0, 2.0));
      albedo *= (1.0 - peelLine * 0.38);
      N = normalize(N + T * ((flakeEdge - 0.3) * 0.65));
    }

    if (edgeDist < 0.010) {
      // wrapped continuation uses the back wall's own brick coordinate (wallUv.x = pos.x + 0.85) for aligned courses & joints
      float bU = mix(wallUv.x, sWrap + 0.85, wrapBlend * step(1.5, patchMode) * step(patchMode, 2.5));
      vec2 bCoord = vec2(bU / 0.21, pos.y / 0.072);
      float row = floor(bCoord.y);
      bCoord.x += mod(row, 2.0) * 0.5;
      vec2 bId = floor(bCoord);
      vec2 bF = fract(bCoord);

      float jx = (vnoise2(bCoord * 3.1) - 0.5) * 0.04;
      float jy = (vnoise2(bCoord * 3.7 + 9.2) - 0.5) * 0.06;
      vec2 fJ = bF + vec2(jx, jy);

      vec2 bFw = fwidth(bCoord);
      float mX = smoothstep(0.0, max(0.065, bFw.x * 1.4), fJ.x) * smoothstep(1.0, 1.0 - max(0.065, bFw.x * 1.4), fJ.x);
      float mY = smoothstep(0.0, max(0.13, bFw.y * 1.4), fJ.y) * smoothstep(1.0, 1.0 - max(0.13, bFw.y * 1.4), fJ.y);
      float brickMask = mX * mY;

      float rSeed = hash12(bId + vec2(13.7, 5.3));
      float rSeed2 = hash12(bId * 1.7 + vec2(2.1, 19.4));
      vec3 bCol1 = vec3(0.54, 0.20, 0.11);
      vec3 bCol2 = vec3(0.72, 0.31, 0.16);
      vec3 bCol3 = vec3(0.36, 0.15, 0.09);
      vec3 bCol = mix(bCol1, bCol2, rSeed);
      bCol = mix(bCol, bCol3, smoothstep(0.62, 1.0, rSeed2) * 0.72);

      float pit = fbm2(wallUv * 22.0 + bId * 3.1);
      bCol *= (0.70 + 0.48 * pit);
      float dust = smoothstep(0.62, 0.88, fbm2(wallUv * 7.5 + 4.1));
      bCol = mix(bCol, vec3(0.60, 0.50, 0.39), dust * 0.35);

      vec3 mortarCol = vec3(0.17, 0.13, 0.10) * (0.85 + 0.3 * nGrit);
      vec3 brickAlbedo = mix(mortarCol, bCol, brickMask);

      float gx = (fJ.x < 0.14 ? -1.0 : (fJ.x > 0.86 ? 1.0 : 0.0)) * (1.0 - mX * 0.85);
      float gy = (fJ.y < 0.22 ? -1.0 : (fJ.y > 0.78 ? 1.0 : 0.0)) * (1.0 - mY * 0.85);
      float pitDx = (vnoise2((wallUv + vec2(0.008, 0.0)) * 32.0) - vnoise2(wallUv * 32.0)) * 2.4;
      float pitDy = (vnoise2((wallUv + vec2(0.0, 0.008)) * 32.0) - vnoise2(wallUv * 32.0)) * 2.4;
      vec3 Nbrick = normalize(N0 + T * (gx * 0.72 + pitDx) + B * (gy * 0.72 + pitDy));

      float recessShadow = smoothstep(-0.085, 0.008, edgeDist);
      brickAlbedo *= (1.0 - recessShadow * 0.68);

      float blend = smoothstep(0.010, -0.010, edgeDist);
      albedo = mix(albedo, brickAlbedo, blend);
      rough = mix(rough, mix(0.95, 0.76, brickMask), blend);
      N = normalize(mix(N, Nbrick, blend));
    }
  }
}

// --- Analytically Anti-Aliased Beveled Floor Tiles (ZERO stairstepping, organic chips & scuffs!) ---
void evalFloorTiles(vec3 pos, vec3 N0, out vec3 albedo, out float rough, out vec3 N) {
  float tileSize = 0.36;
  vec2 tc = pos.xz / tileSize;
  vec2 tId = floor(tc);
  vec2 tF = fract(tc);

  // Analytic screen-space anti-aliasing via fwidth() so far grout lines NEVER alias/stairstep!
  vec2 fw = fwidth(tc);
  float gW = 0.038;
  vec2 aa = max(vec2(0.012), fw * 1.35);
  float gx = smoothstep(gW - aa.x, gW + aa.x, tF.x) * smoothstep(1.0 - gW + aa.x, 1.0 - gW - aa.x, tF.x);
  float gy = smoothstep(gW - aa.y, gW + aa.y, tF.y) * smoothstep(1.0 - gW + aa.y, 1.0 - gW - aa.y, tF.y);
  float tileMask = gx * gy;

  // Per-tile warm stone-tan variation + subtle wear
  float hTile = hash12(tId + vec2(4.7, 9.1));
  float hTile2 = hash12(tId * 2.3 + vec2(11.3, 2.7));
  vec3 tClean = vec3(0.66, 0.56, 0.42);
  vec3 tWarm  = vec3(0.54, 0.44, 0.31);
  vec3 tDirty = vec3(0.36, 0.28, 0.19);

  vec3 tileCol = mix(tClean, tWarm, hTile);
  float grime = fbm2(pos.xz * 1.55 + vec2(2.3, 5.1));
  tileCol = mix(tileCol, tDirty, smoothstep(0.36, 0.78, grime) * 0.52);

  // Organic corner tile chips on ~22% of tiles (replaces repetitive squiggle cracks!)
  float chipSeed = hash12(tId + vec2(31.2, 17.8));
  float chipMask = 0.0;
  if (chipSeed > 0.78) {
    vec2 corner = vec2(step(0.5, hash12(tId + 1.3)), step(0.5, hash12(tId + 7.9)));
    float dCorner = length(tF - corner) + (vnoise2(pos.xz * 26.0) - 0.5) * 0.08;
    chipMask = smoothstep(0.16, 0.11, dCorner) * tileMask;
    tileCol = mix(tileCol, vec3(0.26, 0.21, 0.16), chipMask * 0.78);
  }

  // Subtle heel scuffs & dust accumulation near walls/baseboards
  float scuff = smoothstep(0.68, 0.88, vnoise2(pos.xz * vec2(7.5, 19.0) + grime * 2.0));
  tileCol *= (1.0 - scuff * 0.16);
  float stoneFine = vnoise2(pos.xz * 34.0);
  tileCol *= (0.91 + 0.18 * stoneFine);

  // Wall-seam dust & grime along baseboards
  float wallDist = min(2.05 - abs(pos.x), min(5.45 - pos.z, 6.30 - (abs(pos.x) + pos.z)));
  float edgeDust = smoothstep(0.38, 0.0, wallDist);
  tileCol = mix(tileCol, vec3(0.24, 0.19, 0.14), edgeDust * 0.42);

  vec3 groutCol = vec3(0.11, 0.085, 0.062);
  albedo = mix(groutCol, tileCol, tileMask);

  // Realistic roughness: worn satin-glossy center catching bulb/window specular, matte scuffs/chips/dust/grout
  float tileRough = clamp(0.20 + grime * 0.30 + scuff * 0.28 + chipMask * 0.45 + edgeDust * 0.35 + hTile2 * 0.10, 0.16, 0.90);
  rough = mix(0.96, tileRough, tileMask);

  // Distance-attenuated 3D beveled tile edges (clean up close, zero aliasing far away!)
  float bevFade = clamp(1.0 - max(fw.x, fw.y) * 4.5, 0.0, 1.0);
  float bev = 0.09;
  float nx = (tF.x < bev ? -(1.0 - tF.x / bev) : (tF.x > 1.0 - bev ? (tF.x - (1.0 - bev)) / bev : 0.0)) * bevFade;
  float nz = (tF.y < bev ? -(1.0 - tF.y / bev) : (tF.y > 1.0 - bev ? (tF.y - (1.0 - bev)) / bev : 0.0)) * bevFade;
  float mDx = (vnoise2((pos.xz + vec2(0.01, 0.0)) * 28.0) - vnoise2(pos.xz * 28.0)) * 0.45 * bevFade;
  float mDz = (vnoise2((pos.xz + vec2(0.0, 0.01)) * 28.0) - vnoise2(pos.xz * 28.0)) * 0.45 * bevFade;
  N = normalize(vec3(nx * 0.38 + mDx, 1.0, nz * 0.38 + mDz));
}

// --- Procedural Wood Grain ---
void evalWood(vec3 pos, vec3 N0, vec2 uv, vec3 tint, float plankMode, out vec3 albedo, out float rough, out vec3 N) {
  vec3 T = abs(N0.y) > 0.9 ? vec3(1.0, 0.0, 0.0) : normalize(cross(vec3(0.0, 1.0, 0.0), N0));

  if (uWoodBakeReady > 0.5) {
    if (plankMode > 1.5) {
      vec3 B = normalize(cross(N0, T));
      vec2 wuv = vec2(dot(pos, T), dot(pos, B));
      vec4 w0 = texture(uTexWoodBake, vec3(wuv, 1.0));
      float wearMask = texture(uTexWoodBake, vec3(pos.zy * 0.45, 1.0)).a;
      float paintRings = w0.r;
      float fineFib = w0.g;
      float edgeChipNoise = w0.b;
      float grimeNoise = w0.a;
      vec3 paintCol = tint * (0.86 + 0.16 * paintRings + 0.08 * fineFib);
      float chip = smoothstep(0.62, 0.80, edgeChipNoise * 0.72 + wearMask * 0.36) * 0.58;
      vec3 rawWood = tint * vec3(0.50, 0.44, 0.36) * (0.78 + 0.35 * fineFib);
      vec3 col = mix(paintCol, rawWood, chip);
      float sillDust = smoothstep(0.55, 0.95, N0.y) * (0.12 + 0.16 * grimeNoise);
      float recessGrime = smoothstep(2.04, 2.26, pos.x) * (0.10 + 0.14 * grimeNoise);
      col *= (1.0 - sillDust * 0.32 - recessGrime * 0.28);
      float bumpU = (paintRings - 0.5) * 0.16 + (fineFib - 0.5) * 0.10 - chip * 0.24;
      float bumpV = (grimeNoise - 0.5) * 0.08 + chip * 0.18;
      albedo = col;
      rough = clamp(0.32 + (1.0 - paintRings) * 0.14 + chip * 0.28 + sillDust * 0.42 + recessGrime * 0.26, 0.22, 0.88);
      N = normalize(N0 + T * bumpU + B * bumpV);
      return;
    }
    vec4 wd = texture(uTexWoodBake, vec3(uv, 0.0));
    float rings = wd.r;
    float fine = wd.g;
    vec3 col = tint * (0.72 + 0.30 * rings + 0.14 * fine);
    float seam = 0.0;
    if (plankMode > 0.5) {
      col *= (0.80 + 0.40 * wd.a);
      seam = wd.b;
      col *= (1.0 - seam * 0.65);
    }
    albedo = col;
    rough = clamp(0.40 + (1.0 - rings) * 0.22 + seam * 0.38, 0.26, 0.88);
    N = normalize(N0 + T * ((rings - 0.5) * 0.22 + seam * 0.50));
    return;
  }

  if (plankMode > 1.5) {
    // Pass 18: High-detail weathered painted-wood window sill/sash/mullion PBR trim
    vec3 B = normalize(cross(N0, T));
    vec2 wuv = vec2(dot(pos, T), dot(pos, B));
    float hiGrain = fbm2(vec2(wuv.x * 38.0, wuv.y * 8.0));
    float fineFib = vnoise2(vec2(wuv.x * 165.0, wuv.y * 28.0));
    float paintRings = sin(wuv.x * 58.0 + hiGrain * 5.2) * 0.5 + 0.5;
    // Layered aged satin paint with subtle brush strokes
    vec3 paintCol = tint * (0.86 + 0.16 * paintRings + 0.08 * fineFib);
    // Organic micro-chipped paint wear revealing darker raw wood underneath (no periodic grid lines)
    float edgeChipNoise = fbm2(wuv * 19.0 + vec2(3.1, 7.4));
    float wearMask = fbm2(pos.zy * 4.5 + vec2(6.2, 1.9));
    float chip = smoothstep(0.62, 0.80, edgeChipNoise * 0.72 + wearMask * 0.36) * 0.58;
    vec3 rawWood = tint * vec3(0.50, 0.44, 0.36) * (0.78 + 0.35 * fineFib);
    vec3 col = mix(paintCol, rawWood, chip);
    // Subtle sill dust / corner grime on upward-facing surfaces & deep jambs
    float grimeNoise = fbm2(pos.zy * 9.5 + vec2(1.7, 4.2));
    float sillDust = smoothstep(0.55, 0.95, N0.y) * (0.12 + 0.16 * grimeNoise);
    float recessGrime = smoothstep(2.04, 2.26, pos.x) * (0.10 + 0.14 * grimeNoise);
    col *= (1.0 - sillDust * 0.32 - recessGrime * 0.28);
    // Micro-bevel normal perturbation from grain + chips
    float bumpU = (paintRings - 0.5) * 0.16 + (fineFib - 0.5) * 0.10 - chip * 0.24;
    float bumpV = (grimeNoise - 0.5) * 0.08 + chip * 0.18;
    albedo = col;
    rough = clamp(0.32 + (1.0 - paintRings) * 0.14 + chip * 0.28 + sillDust * 0.42 + recessGrime * 0.26, 0.22, 0.88);
    N = normalize(N0 + T * bumpU + B * bumpV);
    return;
  }

  float grain = fbm2(vec2(uv.x * 28.0, uv.y * 3.0));
  float rings = sin(uv.x * 42.0 + grain * 6.5) * 0.5 + 0.5;
  float fine = vnoise2(vec2(uv.x * 95.0, uv.y * 16.0));

  vec3 col = tint * (0.72 + 0.30 * rings + 0.14 * fine);

  float seam = 0.0;
  if (plankMode > 0.5) {
    float pCoord = uv.x * 6.0;
    float pId = floor(pCoord);
    float pF = fract(pCoord);
    col *= (0.86 + 0.28 * hash12(vec2(pId, 3.7)));
    seam = 1.0 - smoothstep(0.0, 0.055, pF) * smoothstep(1.0, 0.945, pF);
    col *= (1.0 - seam * 0.65);
  }

  albedo = col;
  rough = clamp(0.40 + (1.0 - rings) * 0.22 + seam * 0.38, 0.26, 0.88);
  N = normalize(N0 + T * ((rings - 0.5) * 0.22 + seam * 0.50));
}

// --- Analytical Window Mullion Sunlight Mask ---
float windowSunMask(vec3 p) {
  vec3 sunDir = normalize(uSunDir);
  if (p.x > 2.04) return 0.0;
  float t = (2.05 - p.x) / sunDir.x;
  if (t <= 0.0) return 0.0;
  vec3 hit = p + sunDir * t;

  float soft = 0.068;
  float inY = smoothstep(1.02, 1.02 + soft, hit.y) * smoothstep(2.38, 2.38 - soft, hit.y);
  float inZ = smoothstep(2.40, 2.40 + soft, hit.z) * smoothstep(4.08, 4.08 - soft, hit.z);
  float mask = inY * inZ;
  if (mask <= 0.001) return 0.0;

  float barY = smoothstep(0.018, 0.062, abs(hit.y - 1.70));
  float barZ = smoothstep(0.018, 0.062, abs(hit.z - 3.24));
  mask *= barY * barZ;

  if (p.y < 0.77) {
    float tDesk = (0.78 - p.y) / sunDir.y;
    if (tDesk > 0.0) {
      vec3 dHit = p + sunDir * tDesk;
      if (dHit.x > -2.06 && dHit.x < -1.35 && dHit.z > 2.04 && dHit.z < 3.56) {
        mask *= 0.10;
      }
    }
  }
  return mask;
}

// Lightweight Lambertian diffuse light (replaces full GGX pbrLight for soft/bounce window fills)
vec3 diffLight(vec3 N, vec3 L, vec3 radiance, vec3 albedo) {
  float NdotL = max(dot(N, L), 0.0);
  return (albedo * 0.318309886) * radiance * NdotL;
}

// Window opening + crossbar aperture mask from point p toward a source outside x = 2.05
float windowApertureMask(vec3 p, vec3 src, float soft, float barSoft) {
  float denom = src.x - p.x;
  if (denom <= 0.001) return 0.0;
  float tHit = (2.05 - p.x) / denom;
  if (tHit < -0.02 || tHit > 1.02) return 0.0;
  float yHit = mix(p.y, src.y, tHit);
  float zHit = mix(p.z, src.z, tHit);
  float inY = smoothstep(1.02 - soft, 1.02 + soft, yHit) * smoothstep(2.38 + soft, 2.38 - soft, yHit);
  float inZ = smoothstep(2.40 - soft, 2.40 + soft, zHit) * smoothstep(4.08 + soft, 4.08 - soft, zHit);
  float mask = inY * inZ;
  if (mask <= 0.001) return 0.0;
  float barY = smoothstep(0.016, 0.016 + barSoft, abs(yHit - 1.70));
  float barZ = smoothstep(0.016, 0.016 + barSoft, abs(zHit - 3.24));
  return mask * barY * barZ;
}

// --- Analytical Window Mullion Moonlight Mask (crossbars fully block moonlight) ---
float windowMoonMask(vec3 p, vec3 moonDir) {
  if (p.x > 2.045) return 0.0;
  float t = (2.05 - p.x) / max(moonDir.x, 0.001);
  if (t <= 0.0) return 0.0;
  vec3 hit = p + moonDir * t;

  float soft = 0.068;
  float inY = smoothstep(1.02, 1.02 + soft, hit.y) * smoothstep(2.38, 2.38 - soft, hit.y);
  float inZ = smoothstep(2.40, 2.40 + soft, hit.z) * smoothstep(4.08, 4.08 - soft, hit.z);
  float mask = inY * inZ;
  if (mask <= 0.001) return 0.0;

  // Mullion crossbars fully block moonlight just like sunlight
  float barY = smoothstep(0.018, 0.064, abs(hit.y - 1.70));
  float barZ = smoothstep(0.018, 0.064, abs(hit.z - 3.24));
  mask *= barY * barZ;
  return mask;
}

// --- Room Corner, Baseboard & Prop Contact Ambient Occlusion ---
float computeRoomAO(vec3 p, vec3 N) {
  float ao = 1.0;

  ao *= mix(0.42, 1.0, smoothstep(0.0, 0.44, p.y));
  ao *= mix(0.48, 1.0, smoothstep(3.00, 2.44, p.y));

  float dWallX = 2.05 - abs(p.x);
  ao *= mix(0.50, 1.0, smoothstep(0.0, 0.48, dWallX));

  float dBack = 5.45 - p.z;
  if (dBack > -0.05) {
    ao *= mix(0.50, 1.0, smoothstep(0.0, 0.52, dBack));
  }

  float dCham = 6.30 - (abs(p.x) + p.z);
  if (dCham > -0.05) {
    ao *= mix(0.52, 1.0, smoothstep(0.0, 0.44, dCham));
  }

  if (p.y < 0.04 && N.y > 0.7) {
    float dDeskX = max(0.0, p.x - (-1.36));
    float dDeskZ = max(0.0, max(2.02 - p.z, p.z - 3.58));
    float dDesk = length(vec2(dDeskX, dDeskZ));
    ao *= mix(0.34, 1.0, smoothstep(0.0, 0.38, dDesk));

    float dStool = length(p.xz - vec2(1.71, 3.24)); // Pass 5: stool moved to window center z=3.24
    ao *= mix(0.34, 1.0, smoothstep(0.08, 0.40, dStool));

    float dCat = length(p.xz - uCatPos.xz);
    float catH = clamp(1.0 - uCatPos.y * 0.65, 0.2, 1.0);
    ao *= mix(1.0 - 0.58 * catH, 1.0, smoothstep(0.06, 0.32, dCat));
  }
  // Pass 19: grounded cat contact shadow on desk tabletop (y=0.78) & stool seat (y=0.81)
  if (abs(p.y - 0.78) < 0.025 && p.x < -1.34 && p.z > 2.02 && p.z < 3.58 && uCatPos.y >= 0.68) {
    float dCatD = length(p.xz - uCatPos.xz);
    float cHD = clamp(1.0 - (uCatPos.y - 0.78) * 1.4, 0.15, 1.0);
    ao *= mix(1.0 - 0.55 * cHD, 1.0, smoothstep(0.05, 0.26, dCatD));
  }
  // Pass 20: grounded cat contact shadow on the warm CRT monitor top (y = 1.332)
  if (abs(p.y - 1.332) < 0.02 && p.x > -1.87 && p.x < -1.55 && p.z > 2.51 && p.z < 3.05 && uCatPos.y >= 1.24) {
    float dCatC = length(p.xz - uCatPos.xz);
    float cHC = clamp(1.0 - (uCatPos.y - 1.332) * 1.4, 0.15, 1.0);
    ao *= mix(1.0 - 0.50 * cHC, 1.0, smoothstep(0.04, 0.20, dCatC));
  }
  if (abs(p.y - 0.81) < 0.025 && length(p.xz - vec2(1.71, 3.24)) < 0.24 && uCatPos.y >= 0.72) {
    float dCatS = length(p.xz - uCatPos.xz);
    float cHS = clamp(1.0 - (uCatPos.y - 0.81) * 1.4, 0.15, 1.0);
    ao *= mix(1.0 - 0.52 * cHS, 1.0, smoothstep(0.04, 0.22, dCatS));
  }

  if (p.x > 0.85 && p.z > 4.25 && p.z < 5.45) {
    vec2 rel = vec2((p.x - 1.44) * 1.414, p.y - 1.62);
    float ca = cos(-0.22), sa = sin(-0.22);
    vec2 pr = vec2(rel.x * ca - rel.y * sa, rel.x * sa + rel.y * ca);
    vec2 boxD = abs(pr - vec2(0.032, -0.035)) - vec2(0.38, 0.46);
    float sd = length(max(boxD, 0.0)) + min(max(boxD.x, boxD.y), 0.0);
    ao *= mix(0.34, 1.0, smoothstep(-0.02, 0.075, sd));
  }

  return clamp(ao, 0.16, 1.0);
}

void main() {
  int mat = int(floor(vMat + 0.5));
  vec3 N = normalize(vNorm);
  vec3 V = normalize(uCamPos - vPos);

  // Material 10: Emissive Edison Bulb Glass, Soft Volumetric Sunbeams & Nighttime Car Headlight Beams
  if (mat == 10) {
    if (vExtra.w > 1.5) {
      // v130 Cherry-Pick 3: ground-projected headlight cones / taillight pools. extra.w - 2 = peak alpha.
      float baseAlpha = vExtra.w - 2.0;
      float nightBoost = smoothstep(0.72, 0.14, uDayMix);
      // v130cp8: police strobe ground pools (extra.w = 2.80) keep a subtle floor at dusk/day.
      float policeDay = step(2.70, vExtra.w) * 0.30;
      float lowVis = max(max(nightBoost, policeDay), max(uStormMix * 0.45, uFogMix * 0.35));
      float edgeX = smoothstep(0.0, 0.46, vUv.x) * smoothstep(1.0, 0.54, vUv.x);
      float fallY = smoothstep(0.0, 0.12, vUv.y) * pow(1.0 - clamp(vUv.y, 0.0, 1.0), 1.75);
      float a = clamp(baseAlpha * lowVis * edgeX * fallY, 0.0, 0.90);
      fragColor = vec4(vExtra.rgb * 1.35, a);
      return;
    }
    if (vExtra.w > 0.5) {
      float beamAlpha = vExtra.x * smoothstep(0.28, 0.68, uDayMix) * (1.0 - clamp(max(uRainMix, max(uSnowMix, max(uStormMix, max(uFogMix, uOverMix)))), 0.0, 1.0));
      vec3 beamCol = mix(vec3(1.0, 0.93, 0.78), vec3(1.0, 0.74, 0.46), uDuskMix) * 0.30;
      float fade = smoothstep(0.0, 0.34, vUv.x) * smoothstep(1.0, 0.66, vUv.x) * smoothstep(0.0, 0.24, vUv.y) * smoothstep(1.0, 0.24, vUv.y);
      fragColor = vec4(beamCol, clamp(beamAlpha * fade, 0.0, 0.18));
      return;
    }
    float fres = pow(1.0 - max(dot(N, V), 0.0), 2.0);
    vec3 offCol = vec3(0.28, 0.25, 0.22) + vec3(0.18) * fres;
    vec3 onCol = mix(vec3(3.2, 2.5, 1.3), vec3(1.5, 0.92, 0.36), fres);
    vec3 bCol = mix(offCol, onCol, uLightMix);
    fragColor = vec4(acesFilm(bCol), 0.95);
    return;
  }

  vec3 albedo = vExtra.rgb;
  float rough = 0.7;
  float metal = 0.0;
  vec3 emissive = vec3(0.0);

  if (mat == 0) {
    if (uStaticBakeReady > 0.5) {
      vec3 N0 = N;
      vec3 T = abs(N0.y) > 0.9 ? vec3(1.0, 0.0, 0.0) : normalize(cross(vec3(0.0, 1.0, 0.0), N0));
      vec3 B = normalize(cross(N0, T));
      float pLayer = 4.0;
      vec2 pUv = vUv / vec2(4.25, 3.00);
      if (abs(N0.y) > 0.5) {
        pLayer = 0.0;
        pUv = vec2(vUv.y / 5.45, vUv.x / 4.10);
      } else if (vExtra.w < 1.5) {
        pLayer = 1.0;
        pUv = vUv / vec2(1.70, 3.00);
      } else if (vExtra.w < 2.5) {
        pLayer = 2.0;
        pUv = vUv / vec2(1.6970563, 3.00);
      } else if (vExtra.w < 3.5) {
        pLayer = 3.0;
        pUv = vUv / vec2(1.6970563, 3.00);
      } else if (abs(N0.z) > 0.5) {
        pLayer = 5.0;
        pUv = vUv / vec2(4.10, 3.00);
      }
      pUv = clamp(pUv, 0.0, 1.0);
      vec4 ar = texture(uTexStaticAlbedo, vec3(pUv, pLayer));
      vec2 tn = texture(uTexStaticNorm, vec3(pUv, pLayer)).rg * 2.0 - 1.0;
      albedo = ar.rgb;
      rough = ar.a;
      float nz = sqrt(max(0.001, 1.0 - dot(tn, tn)));
      N = normalize(T * tn.x + B * tn.y + N0 * nz);
    } else {
      evalPlasterAndBrick(vPos, N, vUv, vExtra.w, albedo, rough, N);
    }
  } else if (mat == 1) {
    if (uStaticBakeReady > 0.5) {
      vec2 fUv = clamp(vec2(vPos.z / 5.45, (vPos.x + 2.05) / 4.10), 0.0, 1.0);
      vec4 ar = texture(uTexStaticAlbedo, vec3(fUv, 6.0));
      vec2 tn = texture(uTexStaticNorm, vec3(fUv, 6.0)).rg * 2.0 - 1.0;
      albedo = ar.rgb;
      rough = ar.a;
      N = normalize(vec3(tn.x, sqrt(max(0.001, 1.0 - dot(tn, tn))), tn.y));
    } else {
      evalFloorTiles(vPos, N, albedo, rough, N);
    }
  } else if (mat == 2) {
    evalWood(vPos, N, vUv, vExtra.rgb, vExtra.w, albedo, rough, N);
  } else if (mat == 3) {
    // Textured plastic/beige CRT casing or Hallway walls
    float n = vnoise2Fast(vUv * 42.0);
    albedo = vExtra.rgb * (0.90 + 0.18 * n);
    rough = 0.62;
    if (vExtra.w > 0.5) {
      vec2 hc = vPos.xz / 0.32;
      vec2 hf = fract(hc);
      vec2 hfw = max(vec2(0.02), fwidth(hc) * 1.4);
      float hm = smoothstep(0.04 - hfw.x, 0.04 + hfw.x, hf.x) * smoothstep(0.96 + hfw.x, 0.96 - hfw.x, hf.x)
               * smoothstep(0.04 - hfw.y, 0.04 + hfw.y, hf.y) * smoothstep(0.96 + hfw.y, 0.96 - hfw.y, hf.y);
      albedo *= mix(0.42, 1.0, hm);
      rough = mix(0.92, 0.44, hm);
    }
  } else if (mat == 4) {
    vec4 tex = texture(uTexPainting, vUv);
    albedo = tex.rgb * 1.18;
    float weave = (vnoise2Fast(vUv * 120.0) - 0.5) * 0.08;
    float tear = smoothstep(0.06, 0.0, abs(vUv.x - (0.35 + vUv.y * 0.25)));
    rough = mix(0.50, 0.92, tear);
    vec3 T = normalize(cross(vec3(0.0, 1.0, 0.0), N));
    vec3 B = normalize(cross(N, T));
    N = normalize(N + T * (weave + tear * 0.28) + B * weave);
  } else if (mat == 5) {
    float brush = vnoise2Fast(vUv * vec2(8.0, 60.0));
    albedo = vExtra.rgb * (0.88 + 0.22 * brush);
    rough = 0.26 + 0.14 * brush;
    metal = 0.88;
  } else if (mat == 6) {
    // Subtle CRT glass barrel curvature + corner mask + scanlines + phosphor flicker
    vec2 cen = vUv - 0.5;
    float r2 = dot(cen, cen);
    vec2 cuv = cen * (1.0 + 0.18 * r2) + 0.5;
    float inGlass = step(0.015, cuv.x) * step(cuv.x, 0.985) * step(0.015, cuv.y) * step(cuv.y, 0.985);
    float scan = 0.84 + 0.16 * sin(cuv.y * 150.0 + uTime * 2.0);
    float flicker = 0.95 + 0.05 * sin(uTime * 37.0) * sin(uTime * 13.0);
    float vig = clamp(1.0 - r2 * 2.0, 0.16, 1.0);

    // Scrolling retro terminal text rows + blinking cursor
    float scrollY = cuv.y * 15.0 + floor(uTime * 0.45) * 0.25;
    float row = floor(scrollY);
    float rowF = fract(scrollY);
    float rowW = 0.22 + 0.58 * hash12(vec2(row, 4.2));
    float textLine = step(0.08, cuv.x) * step(cuv.x, 0.08 + rowW) * step(0.32, rowF) * step(rowF, 0.70);
    float blink = step(0.5, fract(uTime * 1.8)) * step(0.08, cuv.x) * step(cuv.x, 0.15) * step(0.10, cuv.y) * step(cuv.y, 0.17);

    // Periodic retro pop-up alert window (appears for ~2.6s every 6.5s, flashes subtly, then closes!)
    float popCycle = mod(uTime, 6.5);
    float popOn = smoothstep(2.0, 2.15, popCycle) * smoothstep(4.85, 4.70, popCycle);
    float popFlash = 0.88 + 0.12 * sin(uTime * 16.0);
    vec2 pMin = vec2(0.18, 0.26), pMax = vec2(0.84, 0.74);
    float inBox = step(pMin.x, cuv.x) * step(cuv.x, pMax.x) * step(pMin.y, cuv.y) * step(cuv.y, pMax.y);
    float inInner = step(pMin.x + 0.03, cuv.x) * step(cuv.x, pMax.x - 0.03) * step(pMin.y + 0.035, cuv.y) * step(cuv.y, pMax.y - 0.11);
    float inTitle = step(pMin.x + 0.02, cuv.x) * step(cuv.x, pMax.x - 0.02) * step(pMax.y - 0.10, cuv.y) * step(cuv.y, pMax.y - 0.025);
    float pRow = fract((cuv.y - pMin.y) * 14.0);
    float pTxt = inInner * step(pMin.x + 0.08, cuv.x) * step(cuv.x, pMax.x - 0.12) * step(0.35, pRow) * step(pRow, 0.68);
    float boxBorder = inBox * (1.0 - inInner) * (1.0 - inTitle);

    vec3 termCol = vec3(0.06, 0.30, 0.12) + vec3(0.26, 1.18, 0.46) * (textLine * 0.88 + blink * 1.35);
    vec3 popCol = mix(vec3(0.04, 0.16, 0.07), vec3(0.95, 0.84, 0.32), inTitle * 0.92 + boxBorder * 0.85) + vec3(0.45, 1.35, 0.65) * pTxt * 1.15;
    vec3 phos = mix(termCol, popCol * popFlash, inBox * popOn);

    albedo = vec3(0.03, 0.07, 0.05);
    emissive = phos * inGlass * scan * vig * flicker * (0.10 + 1.15 * uPowerOn);
    // Monitor power rebuild: the CRT glass (screen quad sits at x = -1.558) runs its own power animation.
    // uCrtV / uCrtH = vertical / horizontal opening (1 = full picture), uCrtLine = bright collapse line, uCrtFlash = bloom.
    if (vPos.x < -1.545) {
      float vyC = abs(cuv.y - 0.5) * 2.0;
      float vxC = abs(cuv.x - 0.5) * 2.0;
      float inV = 1.0 - smoothstep(uCrtV - 0.012, uCrtV + 0.012, vyC);
      float inH = 1.0 - smoothstep(uCrtH - 0.012, uCrtH + 0.012, vxC);
      float band = exp(-vyC * vyC / 0.0016) * inH * step(0.002, uCrtH);
      emissive = emissive * inV * inH * uPowerOn;
      emissive += vec3(0.70, 1.0, 0.80) * band * uCrtLine * 2.2;
      emissive += vec3(0.85, 1.0, 0.90) * inV * inH * uCrtFlash * 1.6;
    } else if (vExtra.w > 3.5 && vExtra.w < 4.5) {
      // Monitor power LED: the existing small square on the chin, glowing red (off) or green (on).
      emissive = mix(vec3(1.55, 0.10, 0.06), vec3(0.18, 1.45, 0.30), step(0.5, uMonLed));
      albedo = emissive * 0.18;
    }
    rough = 0.12;
    metal = 0.08;
  } else if (mat == 7) {
    vec4 tex = texture(uTexProps, vUv);
    albedo = tex.rgb;
    rough = 0.76;
  } else if (mat == 11) {
    vec4 tex = texture(uTexCalendar, vUv);
    float grain = (vnoise2Fast(vUv * vec2(160.0, 240.0)) - 0.5) * 0.032;
    albedo = clamp(tex.rgb + vec3(grain), 0.0, 1.0);
    rough = 0.84;
  } else if (mat == 12) {
    // Corkboard Phase 1: crisp negative LOD bias + ultra-fine grain so true 3D close-up text & Polaroid stay razor-sharp
    vec4 tex = texture(uTexCorkboard, vUv, -0.55);
    float grain = (vnoise2Fast(vUv * vec2(220.0, 160.0)) - 0.5) * 0.008;
    albedo = clamp(tex.rgb + vec3(grain), 0.0, 1.0);
    rough = 0.86;
  } else if (mat == 13) {
    // Pass 10: high-res door face (rgb = albedo, a = height -> crisp derived normal)
    vec4 td = texture(uTexDoor, vUv);
    albedo = td.rgb;
    float hx = texture(uTexDoor, vUv + vec2(1.0 / 1024.0, 0.0)).a - texture(uTexDoor, vUv - vec2(1.0 / 1024.0, 0.0)).a;
    float hy = texture(uTexDoor, vUv + vec2(0.0, 1.0 / 2048.0)).a - texture(uTexDoor, vUv - vec2(0.0, 1.0 / 2048.0)).a;
    vec3 Td = normalize(cross(vec3(0.0, 1.0, 0.0), N));
    vec3 Bd = normalize(cross(N, Td));
    // texture v runs downward, so flip B
    N = normalize(N - Td * hx * 7.0 + Bd * hy * 7.0);
    float worn = smoothstep(0.0, 0.12, vUv.y) ;
    rough = clamp(0.46 + (1.0 - td.a) * 0.22 + (1.0 - worn) * 0.18, 0.30, 0.90);
  } else if (mat == 14) {
    // Pass 10: crisp brass PLAY nameplate
    // Pass 12: negative LOD bias keeps letter strokes crisp at full-room distance instead of blurring into coarse mips
    vec4 tp = texture(uTexPlaque, vUv, -1.25);
    albedo = tp.rgb;
    rough = 0.34;
    metal = 0.82;
  } else if (mat == 15) {
    // Pass 10: crisp brass door hardware — polished brass with a darker rim for definition
    float brush = vnoise2Fast(vUv * vec2(10.0, 50.0));
    albedo = vExtra.rgb * (0.92 + 0.16 * brush);
    rough = 0.24;
    metal = 0.62;
    // Hinge fix: extra.w = 1 marks the aged-brass hinges. The bulb specular peak lands only on the top hinge
    // (N.H ~0.99) so the middle/lower leaves rendered as dark wood-toned outlines. A small brass self-fill, scaled
    // by the bulb switch and day mix, lifts all three leaves to matching brass without glowing at night.
    if (vExtra.w > 0.5) { emissive += albedo * 0.24 * uLightMix * (0.22 + 0.78 * uDayMix); }
    float rimH = pow(1.0 - max(dot(N, V), 0.0), 3.0);
    albedo *= (1.0 - rimH * 0.50);
  } else if (mat == 9) {
    float fur = vnoise2(vUv * vec2(55.0, 34.0));
    float stripe = smoothstep(0.45, 0.65, sin(vUv.y * 22.0 + fbm2(vUv * 8.0) * 3.0) * 0.5 + 0.5);
    albedo = vExtra.rgb * (0.80 + 0.28 * fur) * mix(1.0, 0.74, stripe * vExtra.w);
    rough = 0.88;
    float rim = pow(1.0 - max(dot(N, V), 0.0), 2.5);
    emissive += albedo * rim * 0.16 * (0.3 + 0.7 * uLightMix);
  }

  vec3 Lo = vec3(0.0);
  float ao = computeRoomAO(vPos, N);

  // 1. Warm Edison Hanging Bulb Light (skip full PBR math when bulb is off)
  if (uLightMix > 0.002) {
    vec3 toBulb = uBulbPos - vPos;
    float bulbDist = length(toBulb);
    vec3 Lb = toBulb / max(bulbDist, 0.001);
    // YDTB-302: Lb.y > 0 means the surface sits below the bulb; Lb.y < 0 means it sits above (ceiling).
    float belowBulb = smoothstep(-0.18, 0.62, Lb.y);
    float aboveBulb = smoothstep(0.00, 0.72, -Lb.y);
    float nightBulb = 1.0 - uDayMix;
    // Push the ceiling hotspot farther away in the falloff so the plaster keeps a warm glow without blowing out.
    float shapedDist = bulbDist + aboveBulb * mix(0.22, 0.72, nightBulb);
    // Gentler quadratic falloff so the tiled floor (~2.2 m under the bulb) still gets a real warm pool.
    float bulbAtt = 1.0 / (1.0 + 0.36 * shapedDist + 0.36 * shapedDist * shapedDist);
    float nightWarmth = mix(2.35, 0.96, uDayMix);
    vec3 bulbRad = vec3(3.25, 2.10, 1.00) * uLightMix * bulbAtt * nightWarmth * (0.985 + 0.015 * sin(uTime * 19.0));
    // Milder night distance shaping than Pass 5, and mostly spared on downward rays so the floor is not sunk.
    float nightFall = 1.22 / (1.0 + 0.20 * bulbDist * bulbDist);
    bulbRad *= mix(1.0, nightFall, nightBulb * mix(0.85, 0.55, belowBulb));
    // Tame upward light and downward-facing ceiling normals; keep a natural warm ceiling glow.
    float ceilFace = smoothstep(0.05, 0.80, -N.y);
    float ceilTame = mix(1.0, mix(0.74, 0.46, nightBulb), clamp(max(aboveBulb, ceilFace * 0.90), 0.0, 1.0));
    bulbRad *= ceilTame;
    // Exchange some of that top intensity downward and sideways onto floor, lower walls, door, desk and stool.
    float sideBulb = (1.0 - aboveBulb) * (1.0 - belowBulb);
    float downBoost = 1.0 + belowBulb * mix(0.12, 0.38, nightBulb) + sideBulb * mix(0.04, 0.16, nightBulb);
    bulbRad *= downBoost;
    if (vPos.y < 0.76 && vPos.x < -1.32 && vPos.z > 1.98 && vPos.z < 3.62) {
      bulbRad *= 0.18;
    }
    if (vPos.z > 5.48) bulbRad *= (0.18 + 0.45 * uDoorProg);
    Lo += pbrLight(N, V, Lb, bulbRad, albedo, rough, metal);
  }

  // Separate rain/overcast dimming from heavy storm cloud cover so storm is distinctly darker than rain
  float rainDim = clamp(max(uRainMix * 0.70, max(uSnowMix * 0.62, max(uFogMix * 0.62, uOverMix * 0.56))), 0.0, 1.0);
  float cloudBlock = clamp(max(rainDim, uStormMix * 0.96), 0.0, 1.0);

  // 2. Direct Window Sunlight (fades cleanly to EXACT 0.0 before moonlight rises)
  float sunVis = smoothstep(0.28, 0.68, uDayMix);
  if (sunVis > 0.001) {
    vec3 sunDir = normalize(uSunDir);
    float sMask = windowSunMask(vPos);
    if (sMask > 0.001) {
      vec3 sunCol = vec3(3.35, 2.85, 2.15);
      sunCol = mix(sunCol, vec3(3.65, 1.88, 0.82), uDuskMix * 0.75);
      sunCol *= (1.0 - cloudBlock * 0.94);
      sunCol = mix(sunCol, vec3(dot(sunCol, vec3(0.33))) * vec3(0.84, 0.90, 1.06), cloudBlock);
      Lo += pbrLight(N, V, sunDir, sunCol * sMask * sunVis, albedo, rough, metal);
    }
  }

  // 2b. Cool Silver-Blue Night Moonlight through the Window (clear = strong, rain = dim, storm = 0)
  float moonWeather = (1.0 - uStormMix) * (1.0 - uRainMix * 0.80) * (1.0 - max(uSnowMix, max(uFogMix, uOverMix)) * 0.72);
  vec3 moonDir = normalize(uMoonDir.x > 0.05 ? uMoonDir : vec3(0.76, 0.56, -0.18));
  float moonElevK = 0.45 + 0.55 * smoothstep(0.0, 0.30, moonDir.y); // cp43: low moon still casts a faint long patch // cp42: fades in as the moon rises
  float moonLowK = 1.0 + 2.4 * (1.0 - smoothstep(0.12, 0.42, moonDir.y)); // cp45: stronger beam while the moon is still low
  float moonAmt = smoothstep(0.30, 0.04, uDayMix) * (1.0 - uDuskMix * 0.25) * clamp(moonWeather, 0.0, 1.0) * moonElevK * moonLowK; // cp45: dusk no longer smothers the rising moon
  float mMask = 0.0;
  if (moonAmt > 0.005) {
    mMask = windowMoonMask(vPos, moonDir);
    if (mMask > 0.001) {
      // Crisp silver-blue directional moonlight pool with full crossbar shadows
      vec3 moonBeamCol = vec3(1.05, 1.40, 2.20) * moonAmt;
      Lo += pbrLight(N, V, moonDir, moonBeamCol * mMask, albedo, rough, metal);
    }
  }

  // 3. Window-Shaped Skylight Fill + Distance-Fading Room Bounce (diffuse-only for FPS, zero night-vision wash)
  vec3 winCenter = vec3(2.05, 1.70, 3.24);
  vec3 toWin = winCenter - vPos;
  float winDist = length(toWin);
  vec3 Lw = toWin / max(winDist, 0.001);
  float winBounceAtt = 1.0 / (1.0 + 0.55 * winDist + 0.42 * winDist * winDist);
  float daySkyVis = max(smoothstep(0.06, 0.95, uDayMix), uDuskMix * 1.85); // cp45: brighter golden dusk
  if (daySkyVis > 0.002) {
    vec3 skySrc = vec3(2.05 + 1.55, 1.92, 3.24);
    float skyMask = windowApertureMask(vPos, skySrc, 0.24, 0.08);
    float winAtt = 1.0 / (1.0 + 0.20 * winDist + 0.12 * winDist * winDist);
    vec3 skyFill = vec3(1.12, 1.24, 1.44) * daySkyVis;
    skyFill = mix(skyFill, vec3(2.20, 1.12, 0.40) * daySkyVis, uDuskMix * 0.95); // cp45: deeper golden-hour tint
    if (vPos.z > 5.48) skyFill *= 0.12;
    // Rain dims & cools the sky; storm darkens it much further
    float skyDim = (1.0 - rainDim * 0.42) * (1.0 - uStormMix * 0.42) * (1.0 + uSnowMix * 0.16 * uDayMix);
    skyFill *= skyDim;
    skyFill = mix(skyFill, vec3(dot(skyFill, vec3(0.33))) * vec3(0.82, 0.90, 1.08), cloudBlock * 0.85);
    // Window-shaped direct sky cone + weak distance-fading indirect bounce
    Lo += diffLight(N, Lw, skyFill * winAtt * skyMask, albedo);
    Lo += diffLight(N, Lw, skyFill * winBounceAtt * 0.30, albedo);
  }
  if (moonAmt > 0.005 && vPos.z <= 5.48) {
    // Window-shaped moonlight scatter near the sill/stool + faint distance-fading cool bounce (not even room fill)
    vec3 moonSrc = vec3(2.05 + 2.2, 2.25, 3.05);
    float moonCone = windowApertureMask(vPos, moonSrc, 0.18, 0.06);
    float moonNearAtt = 1.0 / (1.0 + 0.42 * winDist + 0.38 * winDist * winDist);
    vec3 moonScatter = vec3(0.40, 0.58, 1.00) * moonAmt;
    Lo += diffLight(N, Lw, moonScatter * moonNearAtt * moonCone, albedo);
    Lo += diffLight(N, Lw, moonScatter * winBounceAtt * 0.14, albedo);
  }
  // Storm lightning enters through the window opening with crossbar shadows, then a quick dimmer room bounce
  if (uLightning > 0.005 && vPos.x < 2.05 + 0.05 && vPos.z <= 5.65) {
    float boltAtt = 1.0 / (1.0 + 0.18 * winDist + 0.14 * winDist * winDist);
    float roomReach = clamp(1.0 - winDist * 0.16, 0.12, 1.0);
    // cp42: strike source outside and above the window so the patch projects down onto the floor and back wall
    vec3 boltSrc = vec3(2.05 + 2.2, 4.30, 3.24 + clamp(uLightningSeed, -0.6, 0.6) * 2.2);
    float coneMask = windowApertureMask(vPos, boltSrc, 0.05, 0.035);
    if (coneMask > 0.005) {
      vec3 boltDir = normalize(boltSrc - vPos);
      vec3 boltSpillCol = vec3(4.20, 4.70, 5.80) * uLightning * boltAtt * coneMask;
      Lo += pbrLight(N, V, boltDir, boltSpillCol, albedo, rough, metal);
    }
    // Faint cool bounce close to the window only (no room-wide grey haze)
    float nearWin = 1.0 / (1.0 + 1.6 * winDist * winDist);
    Lo += diffLight(N, Lw, vec3(0.10, 0.12, 0.17) * uLightning * nearWin, albedo);
    // cp44: cool blue-white lightning bounce fills the whole room, strongest near the window, ~20% of the floor patch
    float fillAtt = 1.0 / (1.0 + 0.30 * winDist + 0.16 * winDist * winDist);
    Lo += diffLight(N, Lw, vec3(0.80, 0.92, 1.18) * uLightning * fillAtt, albedo);
  }

  // 4. Alive CRT Phosphor Bounce Spill (breathes & pulses in sync with retro screen pop-ups!)
  vec3 crtPos = vec3(-1.50, 1.10, 2.78);
  vec3 toCrt = crtPos - vPos;
  float crtDist = length(toCrt);
  // Pass 11: extra.w = 1 marks the aged-brass door hinges: skip the green CRT phosphor bounce (it turned the
  // middle hinge leaf green) while keeping normal bulb/sun/ambient lighting so hinges follow day/night.
  // Pass 16: removed the hard circular cutoff (crtDist < 3.2) that drew a visible ring edge on the night
  // floor/wall glow. Replaced by a wide smoothstep window that reaches exactly 0 well before the branch limit.
  if (crtDist < 6.0 && uPowerOn > 0.1 && !(mat == 15 && vExtra.w > 0.5)) {
    float popCycleS = mod(uTime, 6.5);
    float popBoost = smoothstep(2.0, 2.15, popCycleS) * smoothstep(4.85, 4.70, popCycleS);
    float crtPulse = 0.92 + 0.08 * sin(uTime * 2.4) + 0.48 * popBoost * (0.9 + 0.1 * sin(uTime * 16.0));
    vec3 Lc = toCrt / max(crtDist, 0.001);
    float crtAtt = 1.0 / (1.0 + 0.72 * crtDist + 0.92 * crtDist * crtDist);
    // Pass 16: wide, smooth radial feather; normalized so the near-field brightness stays as before.
    float crtEdge = 1.0 - smoothstep(1.0, 3.2, crtDist);
    float crtFar = 1.0 - smoothstep(2.6, 5.8, crtDist);
    crtAtt *= crtFar * crtFar * (0.35 + 0.65 * crtEdge);
    vec3 crtCol = mix(vec3(0.34, 2.35, 0.72), vec3(0.75, 2.55, 0.62), popBoost * 0.45);
    Lo += pbrLight(N, V, Lc, crtCol * crtAtt * crtPulse * uPowerOn, albedo, rough, metal);
  }

  // 5. Hallway Overhead Fixture (v131cp11: skip interior pixels when door is closed)
  if (vPos.z > 5.45 || uDoorProg > 0.001) {
    vec3 hallPos = vec3(0.0, 2.55, 6.85);
    vec3 toH = hallPos - vPos;
    float hDist = length(toH);
    vec3 Lh = toH / max(hDist, 0.001);
    float hAtt = 1.0 / (1.0 + 0.28 * hDist + 0.18 * hDist * hDist);
    float spill = vPos.z > 5.45 ? 1.0 : uDoorProg * 0.55;
    Lo += pbrLight(N, V, Lh, vec3(1.85, 1.52, 1.05) * hAtt * spill, albedo, rough, metal);
  }

  float nightAmt = 1.0 - uDayMix;
  // Zero leftover warm/day ambient when bulb is off or at night; night ambient goes nearly black (darkest in storm)
  vec3 ambWarm = vec3(0.16, 0.115, 0.07) * uLightMix * mix(1.0, 0.10, nightAmt);
  vec3 ambDay  = vec3(0.115, 0.122, 0.134) * uDayMix * (1.0 - rainDim * 0.42) * (1.0 - uStormMix * 0.36);
  float nightAmbWeather = (1.0 - uStormMix * 0.78) * (1.0 - uRainMix * 0.40);
  vec3 ambNight = vec3(0.0024, 0.0028, 0.0046) * nightAmt * clamp(nightAmbWeather, 0.12, 1.0);
  vec3 ambient = (ambWarm + ambDay + ambNight) * albedo * ao;
  if (mat == 1 && vPos.y < 0.05) ambient *= mix(1.0, mix(0.45, 0.56, uLightMix), nightAmt);
  ambient *= mix(1.0, mix(0.42, 0.58, uLightMix), nightAmt);
  // Subtle warm room bounce from the hanging bulb, strongest on the lower room, off when the bulb is off.
  if (uLightMix > 0.002) {
    float bounceLow = 1.0 - smoothstep(0.15, 2.55, vPos.y);
    ambient += vec3(0.042, 0.027, 0.015) * albedo * uLightMix * nightAmt * (0.25 + 0.75 * bounceLow) * ao;
  }

  // Night mood - deepen shadows in room corners, along baseboards, and under the desk
  float nightShade = 1.0;
  if (nightAmt > 0.001) {
    float dWX = 2.05 - abs(vPos.x);
    float dZE = min(vPos.z, 5.45 - vPos.z);
    float cornerD = min(dWX, dZE);
    nightShade *= mix(mix(0.24, 0.42, uLightMix), 1.0, smoothstep(0.0, 0.95, cornerD));
    nightShade *= mix(mix(0.35, 0.58, uLightMix), 1.0, smoothstep(0.0, 0.38, vPos.y));
    float dDeskN = length(vec2(max(0.0, vPos.x - (-1.36)), max(0.0, max(2.02 - vPos.z, vPos.z - 3.58))));
    if (vPos.x < -1.30 || dDeskN < 0.6) nightShade *= mix(0.45, 1.0, smoothstep(0.0, 0.55, dDeskN + (vPos.y > 0.80 ? 1.0 : 0.0)));
  }
  if (moonAmt > 0.005 && mMask > 0.01) {
    nightShade = mix(nightShade, 1.0, mMask * moonAmt * 0.75);
  }
  vec3 color = (ambient + Lo * (0.30 + 0.70 * ao)) * mix(1.0, nightShade, nightAmt) + emissive;
  color *= 1.15;
  color = acesFilm(color);
  color = pow(color, vec3(1.0 / 2.2));

  fragColor = vec4(color, 1.0);
}
`;

// v131cp15: EXTERIOR city/street/sky/vehicle/window program (MAT 8, 16, 17, 19 + MAT 10). MAT 18/20 moved to FRAG_WEATHER_SRC.
const FRAG_EXT_SRC = `#version 300 es
precision highp float;

in vec3 vPos;
in vec3 vNorm;
in vec2 vUv;
in float vMat;
in vec4 vExtra;

uniform vec3 uCamPos;
uniform float uTime;
uniform float uLightMix;
uniform float uDayMix;
uniform float uDuskMix;
uniform float uPowerOn;
uniform float uDoorProg;
uniform float uRainMix;
uniform float uSnowMix; // Pass 17: snowfall
uniform float uOverMix; // Pass 17: overcast / cloudy / fog
uniform float uStormMix; // v130 Pass 3: dedicated brooding storm + lightning phase
uniform float uFogMix;   // v130 Pass 3: dedicated layered rolling fog phase
uniform float uWetness;       // v130cp23: gradual rain soaking/drying & scattered puddles (0..1)
uniform float uLightning;     // v130cp23: synced storm lightning intensity (0..1)
uniform float uLightningSeed; // v130cp23: per-strike azimuth/seed for jagged skyline bolt
uniform vec3 uCatPos;
uniform vec3 uBulbPos;
uniform vec3 uSunDir;
uniform vec3 uCarPaint;
uniform vec4 uCarLightPos[6];
uniform vec4 uCarLightDir[6];
uniform sampler2D uTexPainting;
uniform sampler2D uTexProps;
uniform sampler2D uTexCalendar;
uniform sampler2D uTexCorkboard;
uniform sampler2D uTexDoor;
uniform sampler2D uTexPlaque;
uniform highp sampler2DArray uTexStaticAlbedo;
uniform highp sampler2DArray uTexStaticNorm;
uniform float uStaticBakeReady;
uniform highp sampler2DArray uTexWoodBake;
uniform float uWoodBakeReady;
uniform sampler2D uTexNoise;
uniform float uNoiseTexReady;

out vec4 fragColor;

// --- Hash & Noise ---
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float vnoise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash12(i);
  float b = hash12(i + vec2(1.0, 0.0));
  float c = hash12(i + vec2(0.0, 1.0));
  float d = hash12(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

// v131cp11: Hardware-bilinear 256x256 tileable R8 noise LUT (1 tap instead of 4x hash12)
float vnoise2Fast(vec2 p) {
  if (uNoiseTexReady > 0.5) return texture(uTexNoise, (p + 0.5) * (1.0 / 256.0)).r;
  return vnoise2(p);
}

float fbm2(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 3; i++) {
    v += a * vnoise2(p);
    p = rot * p * 2.04 + vec2(17.1, 31.7);
    a *= 0.5;
  }
  return v;
}

// Exterior concrete windowsill concentric raindrop splash ripple grid
// Returns vec2(ringIntensity, crownSplash)
vec2 sillSplashGrid(vec2 xz, float scale, float t, float speed, float seed, float density) {
  vec2 st = xz * scale;
  vec2 id = floor(st);
  vec2 gv = fract(st) - 0.5;
  float h = hash12(id + vec2(seed * 27.1, seed * 13.7));
  if (h > density) return vec2(0.0);
  vec2 jit = (vec2(hash12(id + vec2(7.3, 19.1)), hash12(id + vec2(31.7, 5.9))) - 0.5) * 0.46;
  float phase = fract(t * (speed * (0.75 + 0.5 * h)) + h * 7.13);
  float d = length(gv - jit);
  float r1 = phase * 0.46;
  float ring1 = exp(-pow((d - r1) / 0.036, 2.0));
  float r2 = max(0.0, (phase - 0.14) * 0.42);
  float ring2 = step(0.14, phase) * exp(-pow((d - r2) / 0.030, 2.0)) * 0.55;
  float fade = pow(1.0 - phase, 1.45) * smoothstep(0.0, 0.06, phase);
  float rings = (ring1 + ring2) * fade;
  float crown = smoothstep(0.065, 0.012, d) * smoothstep(0.18, 0.0, phase);
  return vec2(rings, crown);
}

// --- ACES Filmic Tone Mapping ---
vec3 acesFilm(vec3 x) {
  const float a = 2.51;
  const float b = 0.03;
  const float c = 2.43;
  const float d = 0.59;
  const float e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

void main() {
  int mat = int(floor(vMat + 0.5));
  // v131cp46: facade pixel footprint, taken before any divergent branch
  vec2 fwUv = fwidth(vUv);
  vec3 N = normalize(vNorm);
  vec3 V = normalize(uCamPos - vPos);

  // Pass 21: Shared Outdoor Sky & Atmospheric Haze Palette
  // (Used by MAT 8 Sky Dome, MAT 16 3D City Buildings & Street, MAT 17 Beacons/Lamps, MAT 18 3D Rain/Snow)
  if (mat == 8 || mat == 16 || mat == 17 || mat == 18 || mat == 19 || mat == 20) {
    float fogAmt = max(uFogMix, uOverMix);
    float stormMix = clamp(max(uRainMix, max(uSnowMix * 0.92, max(uStormMix, fogAmt * 0.96))), 0.0, 1.0);
    float nightAmt = 1.0 - uDayMix;
    // v130cp23: Synced storm lightning flash (drives skyline bolt, clouds, exterior street & interior apartment spill!)
    float lightning = clamp(uLightning, 0.0, 1.0);

    // v130 Pass 3: Crisp Clear Day vibrant blue sky (ZERO daytime fog washout!)
    vec3 skyTopDay  = vec3(0.09, 0.37, 0.86);
    vec3 skyHorDay  = vec3(0.52, 0.76, 0.95);
    vec3 skyTopDusk = vec3(0.16, 0.16, 0.42);
    vec3 skyHorDusk = vec3(0.96, 0.46, 0.24);
    vec3 skyTopNite = vec3(0.008, 0.015, 0.044);
    vec3 skyHorNite = vec3(0.036, 0.054, 0.104);

    vec3 topCol = mix(skyTopNite, skyTopDay, uDayMix);
    vec3 horCol = mix(skyHorNite, skyHorDay, uDayMix);
    topCol = mix(topCol, skyTopDusk, uDuskMix * 0.82);
    horCol = mix(horCol, skyHorDusk, uDuskMix * 0.88);

    if (stormMix > 0.01) {
      // Base overcast/rain slate
      vec3 gTop = mix(vec3(0.32, 0.37, 0.44), vec3(0.15, 0.19, 0.26), uRainMix);
      vec3 gHor = mix(vec3(0.52, 0.57, 0.63), vec3(0.27, 0.32, 0.39), uRainMix);
      // Wintry pale silver-blue sky for Snow
      gTop = mix(gTop, vec3(0.46, 0.53, 0.64), uSnowMix * 0.88);
      gHor = mix(gHor, vec3(0.72, 0.77, 0.84), uSnowMix * 0.88);
      // Deep brooding charcoal-indigo sky for Storm
      gTop = mix(gTop, vec3(0.06, 0.075, 0.12), uStormMix * 0.92);
      gHor = mix(gHor, vec3(0.14, 0.17, 0.24), uStormMix * 0.92);
      // Soft cool milky-silver sky for dedicated Fog phase
      gTop = mix(gTop, vec3(0.52, 0.58, 0.64), fogAmt * 0.92);
      gHor = mix(gHor, vec3(0.74, 0.79, 0.84), fogAmt * 0.95);
      float dayScale = 0.15 + 0.85 * uDayMix;
      topCol = mix(topCol, gTop * dayScale, stormMix);
      horCol = mix(horCol, gHor * dayScale, stormMix);
      if (lightning > 0.01) {
        topCol += vec3(0.30, 0.34, 0.46) * lightning; // cp45: bright flash that keeps the street readable
        horCol += vec3(0.36, 0.40, 0.52) * lightning;
      }
    }

    // Pass 23: True world-space high night moon (sits naturally above normal window sightline;
    // clearly visible when leaning up close to the window and looking UP!)
    vec3 moonDir = normalize(vec3(0.74, 0.54, 0.28));
    vec3 extSunDir = normalize(vec3(0.62, 0.56, 0.54));

    // ---- MAT 8: 3D Sky Dome + Stars + Crisp Cratered Moon + Multi-Layer Drifting Clouds ----
    if (mat == 8) {
      vec3 dir = normalize(vPos - uCamPos);
      float elev = dir.y;
      float tSky = pow(clamp((elev + 0.04) / 0.62, 0.0, 1.0), 0.72);
      vec3 col = mix(horCol, topCol, tSky);

      // Subtle warm horizon band in clear day / golden hour, warm city bounce at night
      float horBand = exp(-pow(elev * 6.5, 2.0));
      col += vec3(0.14, 0.10, 0.06) * horBand * uDayMix * (1.0 - stormMix * 0.85);
      col += vec3(0.12, 0.07, 0.03) * horBand * nightAmt * (1.0 - stormMix * 0.5);

      // v128 Daytime Sky Audit: soft Mie solar scatter & gentle atmospheric glow along extSunDir
      float dayClear = uDayMix * (1.0 - stormMix * 0.85);
      if (dayClear > 0.01) {
        float sunCos = max(dot(dir, extSunDir), 0.0);
        float sunWide = pow(sunCos, 6.0) * 0.18 + pow(sunCos, 28.0) * 0.24;
        vec3 sunGlowCol = mix(vec3(1.0, 0.94, 0.80), vec3(1.0, 0.62, 0.34), uDuskMix);
        col += sunGlowCol * sunWide * dayClear;
      }

      // Deep lower street-canyon mist below horizon
      if (elev < -0.02) {
        vec3 abyssCol = mix(vec3(0.03, 0.035, 0.06), horCol * 0.58, uDayMix);
        col = mix(col, abyssCol, smoothstep(-0.02, -0.26, elev));
      }

      // Pass 23: Crisp Multi-Scale Night Starfield (clearly visible through window, zero washout)
      float starVis = smoothstep(0.42, 0.02, uDayMix) * (1.0 - stormMix * 0.92) * smoothstep(0.01, 0.16, elev);
      if (starVis > 0.01) {
        vec2 sUv = vec2(atan(dir.z, dir.x), asin(clamp(dir.y, -1.0, 1.0)));
        // Suppress faint stars right inside the lunar disc
        float moonAng = acos(clamp(dot(dir, moonDir), -1.0, 1.0));
        float awayMoon = smoothstep(0.042, 0.085, moonAng);
        for (int sl = 0; sl < 3; sl++) {
          float scale = (sl == 0) ? 54.0 : ((sl == 1) ? 105.0 : 175.0);
          // Pass 24: big bright foreground star layer (sl 0) made much rarer — only a handful of hero stars
          float thresh = (sl == 0) ? 0.9955 : ((sl == 1) ? 0.918 : 0.910);
          vec2 g = sUv * scale;
          vec2 id = floor(g);
          vec2 f = fract(g) - 0.5;
          float rnd = hash12(id + float(sl) * 19.7);
          if (rnd > thresh) {
            vec2 off = (vec2(hash12(id + 3.1), hash12(id + 9.7)) - 0.5) * 0.56;
            float d = length(f - off);
            float rad = (sl == 0) ? 0.18 : ((sl == 1) ? 0.20 : 0.17);
            float core = smoothstep(rad, rad * 0.12, d);
            float glow = (sl == 0) ? exp(-d * 7.5) * 0.32 : 0.0;
            float tw = 0.72 + 0.28 * sin(uTime * (1.4 + rnd * 2.8) + rnd * 62.8);
            vec3 sCol = mix(vec3(0.76, 0.86, 1.0), vec3(0.98, 0.97, 0.92), hash12(id + 21.4));
            float gain = (sl == 0) ? 1.35 : ((sl == 1) ? 0.92 : 0.58);
            col += sCol * (core + glow) * tw * starVis * awayMoon * gain;
          }
        }
      }

      // Pass 23: Realistic Cool Silver-White Cratered Moon (never golden/sun-like, non-clipping)
      float moonVis = smoothstep(0.42, 0.02, uDayMix) * (1.0 - uDuskMix * 0.50) * (1.0 - stormMix * 0.84);
      if (moonVis > 0.01) {
        float cosA = dot(dir, moonDir);
        float ang = acos(clamp(cosA, -1.0, 1.0));
        // Delicate cool silver-blue atmospheric glow (no blazing sun-flare!)
        float haloOuter = exp(-ang * 13.5) * 0.14 + exp(-ang * 36.0) * 0.22;
        col += vec3(0.42, 0.54, 0.82) * haloOuter * moonVis;
        // Crisp lunar disc with dark maria, subtle craters & gentle 3D gibbous shading
        float discR = 0.038;
        float disc = smoothstep(discR + 0.0022, discR - 0.0022, ang);
        if (disc > 0.001) {
          vec3 mRight = normalize(cross(vec3(0.0, 1.0, 0.0), moonDir));
          vec3 mUp = cross(moonDir, mRight);
          vec2 mUv = vec2(dot(dir, mRight), dot(dir, mUp)) / discR;
          float r2 = dot(mUv, mUv);
          float sphereZ = sqrt(max(0.0, 1.0 - r2));
          vec3 mNorm = normalize(vec3(mUv.x, mUv.y, sphereZ));
          // Waxing gibbous illumination from upper-left so it reads unmistakably as a 3D moon
          float lunarLight = smoothstep(-0.32, 0.58, dot(mNorm, normalize(vec3(-0.48, 0.34, 0.81))));
          float maria = fbm2(mUv * 2.8 + vec2(1.4, 2.7));
          float craters = fbm2(mUv * 8.5 + vec2(5.2, 1.9));
          float mareMask = smoothstep(0.36, 0.62, maria);
          vec3 darkMare = vec3(0.34, 0.39, 0.48);
          vec3 brightHighland = vec3(0.82, 0.86, 0.93);
          vec3 lunarCol = mix(darkMare, brightHighland, mareMask);
          lunarCol *= (0.86 + 0.22 * craters);
          // Cool earthshine on shaded limb + crisp silver-white sunlit side (kept below ACES sun-clip!)
          lunarCol *= mix(0.20, 1.05, lunarLight);
          col = mix(col, lunarCol, disc * moonVis);
        }
      }

      // Multi-Layer Drifting Volumetric-Feel Clouds (projected onto sky plane for true 3D depth)
      if (elev > -0.02) {
        vec2 cProj = dir.zy / max(elev + 0.18, 0.10);
        float c1 = fbm2(cProj * vec2(0.85, 1.15) + vec2(uTime * 0.014, 0.0));
        float c2 = fbm2(cProj * vec2(1.90, 2.30) + vec2(uTime * 0.026 + 4.3, 1.7));
        float cNoise = c1 * 0.68 + c2 * 0.32;
        float cElevFade = smoothstep(-0.01, 0.12, elev) * smoothstep(0.85, 0.25, elev * 0.65);

        float clearMask = smoothstep(0.49, 0.74, cNoise) * cElevFade;
        float stormDeck = smoothstep(0.24, 0.72, cNoise) * smoothstep(-0.02, 0.10, elev);
        float clearOpacity = mix(0.34, 0.72, uDayMix);
        float cMask = mix(clearMask * clearOpacity, stormDeck * 0.92, stormMix);

        // Cloud shading: bright warm tops in day, silver moon-lit wisps at night, layered slate in storm
        float cTop = smoothstep(0.40, 0.78, c2);
        vec3 clDay = mix(vec3(0.72, 0.78, 0.86), vec3(1.02, 1.00, 0.96), cTop);
        vec3 clDusk = mix(vec3(0.42, 0.30, 0.44), vec3(1.05, 0.64, 0.40), cTop);
        vec3 clNite = mix(vec3(0.04, 0.06, 0.12), vec3(0.16, 0.22, 0.34), cTop);
        // Moonlit silver rim on clouds near the moon + sunlit warm rim on daytime clouds
        float nearMoon = exp(-acos(clamp(dot(dir, moonDir), -1.0, 1.0)) * 4.5);
        clNite += vec3(0.32, 0.42, 0.66) * nearMoon * (0.4 + 0.6 * cTop) * (1.0 - stormMix * 0.55);
        float nearSun = pow(max(dot(dir, extSunDir), 0.0), 4.0);
        clDay += vec3(0.18, 0.15, 0.09) * nearSun * (0.35 + 0.65 * cTop) * (1.0 - stormMix * 0.85);

        vec3 clCol = mix(clNite, clDay, uDayMix);
        clCol = mix(clCol, clDusk, uDuskMix * 0.75);
        if (stormMix > 0.01) {
          vec3 stLow = mix(vec3(0.22, 0.25, 0.30), vec3(0.11, 0.13, 0.17), uRainMix);
          vec3 stHi  = mix(vec3(0.48, 0.51, 0.56), vec3(0.28, 0.31, 0.37), uRainMix);
          stLow = mix(stLow, vec3(0.42, 0.46, 0.53), uSnowMix * 0.85);
          stHi  = mix(stHi,  vec3(0.70, 0.74, 0.80), uSnowMix * 0.85);
          vec3 stCol = mix(stLow, stHi, cTop) * (0.15 + 0.85 * uDayMix);
          clCol = mix(clCol, stCol, stormMix * 0.92);
        }
        col = mix(col, clCol, clamp(cMask, 0.0, 0.95));
      }

      // v130cp23: Jagged 3D forked skyline lightning bolt(s) during Storm strikes
      if (lightning > 0.02 && elev > -0.02 && elev < 0.62) {
        float az = atan(dir.z, dir.x);
        float strikeAz = uLightningSeed; // spans full visible skyline window azimuth
        float topY = 0.44;
        float botY = 0.01;
        float tBolt = clamp((topY - elev) / (topY - botY), 0.0, 1.0);
        // Piecewise jagged horizontal kink path down toward skyline
        float jag = sin(tBolt * 19.0 + strikeAz * 17.3) * 0.024
                  + sin(tBolt * 43.0 + strikeAz * 31.7) * 0.011
                  + sin(tBolt * 89.0 + strikeAz * 53.1) * 0.0045;
        float boltAz = strikeAz + jag * smoothstep(0.0, 0.14, tBolt);
        float dMain = abs(az - boltAz);
        float vMask = smoothstep(topY + 0.03, topY - 0.02, elev) * smoothstep(botY - 0.015, botY + 0.025, elev);
        float coreW = mix(0.0038, 0.0018, tBolt);
        float core = exp(-pow(dMain / coreW, 2.0)) * vMask;
        float halo = exp(-dMain * 34.0) * vMask;

        // Secondary forked branch splitting off midway down
        float forkStart = 0.36;
        float forkT = clamp((tBolt - forkStart) / 0.46, 0.0, 1.0);
        float forkDir = (fract(abs(strikeAz) * 13.7) > 0.5) ? 1.0 : -1.0;
        float forkAz = boltAz + forkDir * forkT * 0.085 + sin(forkT * 31.0 + strikeAz * 19.0) * 0.009;
        float dFork = abs(az - forkAz);
        float forkMask = smoothstep(forkStart, forkStart + 0.04, tBolt) * smoothstep(0.86, 0.72, tBolt) * vMask;
        float forkCore = exp(-pow(dFork / 0.0022, 2.0)) * forkMask * 0.78;
        float forkHalo = exp(-dFork * 48.0) * forkMask * 0.45;

        // Cloud sheet discharge glow around bolt top
        float cloudGlow = exp(-pow((az - strikeAz) * 3.8, 2.0) - pow((elev - 0.34) * 5.2, 2.0)) * 0.65;
        vec3 boltCol = vec3(0.76, 0.88, 1.0);
        col += vec3(0.95, 0.98, 1.0) * (core * 3.6 + forkCore * 2.4) * lightning;
        col += boltCol * (halo * 0.95 + forkHalo * 0.60 + cloudGlow) * lightning;
      }

      col = acesFilm(col * 1.12);
      col = pow(max(col, vec3(0.0)), vec3(1.0 / 2.2));
      fragColor = vec4(col, 1.0);
      return;
    }

    // ---- MAT 17: Glowing Beacons, Streetlamp Orbs, Car Headlights/Taillights & Storefront Transoms ----
    if (mat == 17) {
      vec3 col = vExtra.rgb;
      float lowVis = max(nightAmt, max(uRainMix * 0.72, max(uStormMix * 0.90, fogAmt * 0.82)));
      if (vExtra.w < -0.5) {
        // v130cp14: Living Street breakdown hazard lens (w=-1) - warm amber, readable by day, brighter at night
        float hzVis = mix(1.0, 1.22, lowVis);
        col = vec3(2.45, 1.12, 0.14) * hzVis;
      } else if (vExtra.w < 5.0) {
        // Blinking red aviation beacon on distant skyscraper roof
        float blink = smoothstep(0.15, 0.85, sin(uTime * 2.4 + vExtra.w * 6.283) * 0.5 + 0.5);
        float vis = mix(0.25, 1.0, max(nightAmt, stormMix * 0.70));
        col = vec3(2.8, 0.18, 0.12) * (0.25 + 1.35 * blink) * vis;
      } else if (vExtra.w < 6.5) {
        // Warm amber streetlamp globe (w=6)
        float vis = mix(0.28, 1.18, lowVis);
        col = vec3(2.5, 1.72, 0.82) * vis;
      } else if (vExtra.w < 7.5) {
        // Passing car warm-white headlights (w=7) — softly on by day, bright at night/fog/storm
        float vis = mix(0.42, 1.55, lowVis);
        col = vec3(2.6, 2.35, 1.72) * vis;
      } else if (vExtra.w < 8.5) {
        // Passing car red taillights (w=8)
        float vis = mix(0.45, 1.45, lowVis);
        col = vec3(2.5, 0.24, 0.16) * vis;
      } else if (vExtra.w > 11.5) {
        // NYC Bus Stop backlit ad/route kiosk & canopy light strip (w=12)
        float kNight = max(nightAmt, uDuskMix * 0.72);
        vec3 kDay = vExtra.rgb * (0.64 + 0.36 * uDayMix);
        vec3 kGlow = vExtra.rgb * vec3(1.52, 1.30, 0.94) + vec3(0.24, 0.17, 0.07);
        col = mix(kDay, kGlow, kNight);
      } else if (vExtra.w > 10.5) {
        // v130cp11: right-side grey building shop glass (w=11) — dark reflective tint by day, warm inviting interior glow at night
        float shopNight = max(nightAmt, uDuskMix * 0.72);
        vec3 shopDay = mix(vec3(0.055, 0.075, 0.105), vec3(0.16, 0.22, 0.28), 0.35 + 0.25 * uDayMix);
        col = mix(shopDay, vec3(1.62, 1.08, 0.52), shopNight);
      } else if (vExtra.w > 9.5) {
        // v130cp8: NYC Police Car lightbar BLUE strobe bank (w=10) - crisp bright police blue, readable by day
        float vis = mix(0.85, 1.55, lowVis);
        col = vec3(0.22, 0.62, 3.0) * vis;
      } else {
        // Warm lit building doorway transom / storefront glass (w=9)
        float vis = mix(0.22, 1.05, max(lowVis, uDuskMix * 0.75));
        col = mix(vec3(0.28, 0.34, 0.40) * (0.4 + 0.6 * uDayMix), vec3(1.85, 1.32, 0.68), vis);
      }
      // Subtle atmospheric softening in dedicated Fog phase while keeping lights glowing through!
      if (fogAmt > 0.05) {
        float lDist = length(vPos - uCamPos);
        float lFog = clamp(1.0 - exp(-max(0.0, lDist - 12.0) * 0.022 * fogAmt), 0.0, 0.50);
        col = mix(col, horCol * 1.05, lFog);
      }
      col = acesFilm(col * 1.15);
      col = pow(max(col, vec3(0.0)), vec3(1.0 / 2.2));
      fragColor = vec4(col, 1.0);
      return;
    }

    // ---- MAT 19: NYC Bus Stop Translucent Tinted Tempered Glass ----
    if (mat == 19) {
      float gNight = max(nightAmt, uDuskMix * 0.65);
      vec3 gDay = mix(vec3(0.30, 0.44, 0.52), vec3(0.56, 0.70, 0.78), 0.35 + 0.35 * uDayMix);
      vec3 gNightCol = vec3(0.14, 0.20, 0.28) + vec3(0.18, 0.12, 0.05) * gNight;
      vec3 gCol = mix(gDay, gNightCol, gNight);
      float band = smoothstep(0.06, 0.02, abs(vPos.y - (-2.51 + 1.05)));
      gCol = mix(gCol, vec3(0.80, 0.85, 0.90) * (0.45 + 0.55 * uDayMix), band * 0.45);
      gCol = acesFilm(gCol * 1.05);
      gCol = pow(max(gCol, vec3(0.0)), vec3(1.0 / 2.2));
      float gAlpha = clamp(vExtra.a + band * 0.18, 0.18, 0.68);
      fragColor = vec4(gCol, gAlpha);
      return;
    }

    // v131cp15: MAT 18/20 are shaded by progWeather; never shade them as city here.
    if (mat == 18 || mat == 20) { fragColor = vec4(0.0); return; }

    // ---- MAT 16: 3D Exterior City Buildings, Architectural Details & Lower Street ----
    int style = int(floor(vExtra.w + 0.5));
    // Pass 24: side-wall (+/-Z) faces of city buildings carry their horizontal span encoded in the fraction
    float sideSpan = (vExtra.w - float(style)) / 0.045;
    vec3 baseCol = vExtra.rgb;
    vec3 extEmissive = vec3(0.0);
    float extRough = 0.84;

    if (style == 0 || style == 1 || style == 3) {
      // Facade brickwork / concrete paneling + multi-story procedural 3D-feel windows
      vec2 fUv = vUv; // world-meter coordinates on facade (u = horizontal meters, v = vertical meters)
      if (style == 0) {
        // Aged Brooklyn brick courses
        vec2 bCell = vec2(fUv.x * 4.2, fUv.y * 10.5);
        float row = floor(bCell.y);
        bCell.x += mod(row, 2.0) * 0.5;
        vec2 bf = fract(bCell);
        vec2 bid = floor(bCell);
        vec2 fwB = max(fwUv * vec2(4.2, 10.5), vec2(1e-4));
        vec2 bAA = smoothstep(vec2(0.07, 0.11) - fwB, vec2(0.07, 0.11) + fwB, bf)
                 * (vec2(1.0) - smoothstep(vec2(1.0) - fwB, vec2(1.0) + fwB, bf));
        float mortar = bAA.x * bAA.y;
        float bVar = 0.82 + 0.34 * hash12(bid + floor(vPos.x * 0.5));
        float grime = 0.86 + 0.24 * fbm2(fUv * 0.45);
        baseCol = mix(baseCol * 0.42, baseCol * bVar, mortar) * grime;
      } else if (style == 1) {
        // Weathered limestone / concrete mid-rise panels
        float seamY = smoothstep(0.04, 0.0, abs(fract(fUv.y * 0.36) - 0.5));
        float seamX = smoothstep(0.03, 0.0, abs(fract(fUv.x * 0.32) - 0.5));
        float stone = 0.88 + 0.22 * fbm2(fUv * 0.85);
        baseCol = baseCol * stone * (1.0 - max(seamY, seamX) * 0.22);
      } else {
        // Distant high-rise facade
        float panel = 0.88 + 0.20 * vnoise2(fUv * 0.5);
        baseCol *= panel;
      }

      // Apply windows only on vertical walls (not roof tops or undersides)
      if (abs(N.y) < 0.45) {
        vec2 gridScale = (style == 0) ? vec2(0.56, 0.36) : (style == 1 ? vec2(0.46, 0.38) : vec2(0.50, 0.44));
        vec2 gPos = fUv * gridScale;
        vec2 wId = floor(gPos);
        vec2 wF = fract(gPos);
        // Keep a clean solid brick/stone band near ground/cornice edges
        float xPad = (style == 0) ? 0.21 : 0.14;
        float yBot = (style == 0) ? 0.20 : 0.22;
        float yTop = (style == 0) ? 0.82 : 0.84;
        vec2 fwG = fwUv * gridScale; // pixel footprint in window-cell units
        vec2 fwL = fwG / vec2(1.0 - 2.0 * xPad, yTop - yBot); // footprint in localW units
        vec2 fwW = max(fwG, vec2(1e-4));
        vec2 wLo = smoothstep(vec2(xPad, yBot) - fwW, vec2(xPad, yBot) + fwW, wF);
        vec2 wHi = smoothstep(vec2(1.0 - xPad, yTop) - fwW, vec2(1.0 - xPad, yTop) + fwW, wF);
        vec2 wAA = wLo * (vec2(1.0) - wHi);
        float inWin = wAA.x * wAA.y;
        // v130cp11: drop ground-floor procedural windows on the right-side grey storefront front (-X) facade
        // so blue apartment glass cannot poke through or sit glued behind the shopfront.
        if (N.x < -0.5 && vPos.x > 12.45 && vPos.x < 12.85 && vPos.z > -9.05 && vPos.z < -2.15 && wId.y < 0.5) inWin = 0.0;
        // Pass 24: proper horizontal edge margins on the angled side walls (+/-Z faces) — any window
        // whose cell would be clipped by (or crowd) a vertical building corner is dropped entirely,
        // so no bright lit slivers appear right against the corners.
        if (abs(N.z) > 0.5 && sideSpan > 0.05) {
          float cellW = 1.0 / gridScale.x;
          float winL = (wId.x + xPad) * cellW;
          float winR = (wId.x + 1.0 - xPad) * cellW;
          float edgeM = 0.62; // Pass 24 finish: generous corner margin on angled side walls
          if (winL < edgeM || winR > sideSpan - edgeM) inWin = 0.0;
        }

        // Subtle stone header lintel & protruding sill shadow around each window
        float trimX = smoothstep(xPad - 0.04 - fwW.x, xPad - 0.04 + fwW.x, wF.x)
                    * (1.0 - smoothstep(1.0 - xPad + 0.04 - fwW.x, 1.0 - xPad + 0.04 + fwW.x, wF.x));
        float lintel = trimX * smoothstep(yTop - fwW.y, yTop + fwW.y, wF.y)
                     * (1.0 - smoothstep(yTop + 0.07 - fwW.y, yTop + 0.07 + fwW.y, wF.y));
        float sillShadow = trimX * smoothstep(yBot - 0.06 - fwW.y, yBot - 0.06 + fwW.y, wF.y)
                         * (1.0 - smoothstep(yBot - fwW.y, yBot + fwW.y, wF.y));
        baseCol = mix(baseCol, baseCol * 1.24 + vec3(0.05), lintel * 0.65);
        baseCol *= (1.0 - sillShadow * 0.38);

        vec3 wallCol = baseCol;
        float wallRough = extRough;
        if (inWin > 0.001) {
          vec2 localW = vec2((wF.x - xPad) / (1.0 - 2.0 * xPad), (wF.y - yBot) / (yTop - yBot));
          // Pass 23: use ONLY the wall-normal plane coordinate so bSeed is 100% constant across the entire wall face
          // (fixes Pass 21/22 bug where floor(vPos.z * 0.12) changed mid-window and split windows half-lit / half-dark!)
          float facePlane = (abs(N.x) > 0.5) ? floor(vPos.x * 0.5 + 0.25) : floor(vPos.z * 0.5 + 0.25);
          float bSeed = facePlane * 13.7 + float(style) * 31.1;
          float rnd = hash12(wId + vec2(bSeed, 2.9));
          float rnd2 = hash12(wId + vec2(bSeed + 9.1, 7.3));

          // Crisp window muntin crossbars
          float mY = smoothstep(0.055 + fwL.y, 0.018, abs(localW.y - 0.50));
          float mX = smoothstep(0.048 + fwL.x, 0.015, abs(localW.x - 0.50)) * (style == 0 ? 1.0 : 0.45);
          // Fade thin muntins toward their average coverage when they shrink below a pixel
          float fadeY = clamp(0.073 / max(0.073, fwL.y * 1.5), 0.0, 1.0);
          float fadeX = clamp(0.063 / max(0.063, fwL.x * 1.5), 0.0, 1.0);
          float avgY = 0.073;
          float avgX = 0.063 * (style == 0 ? 1.0 : 0.45);
          float muntin = max(mix(avgY, mY, fadeY), mix(avgX, mX, fadeX));

          // Dark reflective exterior glass by day (reflects subtle sky tint!)
          vec3 glassDay = mix(vec3(0.07, 0.10, 0.15), horCol * 0.48, 0.45 + 0.35 * localW.y);
          vec3 glassNite = vec3(0.022, 0.030, 0.052);
          baseCol = mix(glassNite, glassDay, uDayMix);
          extRough = 0.18;

          // Fully-lit edge-to-edge interior windows (zero half-split or half-blind clipping!)
          float litProb = (style == 3) ? 0.56 : 0.52;
          float isLit = step(1.0 - litProb, rnd);
          // Pass 24 finish: switch off a few scattered lit windows so the night facades look more natural
          // 4 specific scattered lit windows on the across-the-street front (-X) facades are switched off:
          // (building z-range, window cell) = (7.6..13.0, 0,2), (2.7..7.4, 1,1), (-2.0..2.5, 1,2), (-9.0..-2.2, 2,0)
          if (N.x < -0.5 && vPos.x < 19.0) {
            bool offWin =
              (vPos.z > 7.6 && vPos.z < 13.0 && wId.x < 0.5 && abs(wId.y - 2.0) < 0.5) ||
              (vPos.z > 2.7 && vPos.z < 7.4 && abs(wId.x - 1.0) < 0.5 && abs(wId.y - 1.0) < 0.5) ||
              (vPos.z > -2.0 && vPos.z < 2.5 && abs(wId.x - 1.0) < 0.5 && abs(wId.y - 2.0) < 0.5) ||
              (vPos.z > -9.0 && vPos.z < -2.2 && abs(wId.x - 2.0) < 0.5 && wId.y < 0.5);
            if (offWin) isLit = 0.0;
          }
          float litStrength = mix(0.08 + uRainMix * 0.30 + uOverMix * 0.12, 1.0, max(nightAmt, uDuskMix * 0.78));
          if (isLit > 0.5) {
            vec3 roomCol = (rnd2 < 0.56) ? vec3(1.22, 0.82, 0.40)
                         : (rnd2 < 0.84) ? vec3(1.16, 0.94, 0.62)
                         : (rnd2 < 0.94) ? vec3(1.08, 0.66, 0.34)
                                         : vec3(0.50, 0.76, 1.08); // subtle cool TV/monitor glow
            // Full edge-to-edge warm interior glow behind crisp mullions
            float depthGrad = 0.80 + 0.20 * (1.0 - localW.y * 0.40);
            float dimVar = 0.72 + 0.38 * hash12(wId + vec2(bSeed + 41.2, 11.7));
            extEmissive = roomCol * depthGrad * dimVar * litStrength * (1.0 - muntin * 0.88);
          }
          // Darken window sash/muntins cleanly over glass
          baseCol = mix(baseCol, vec3(0.06, 0.06, 0.07) * (0.3 + 0.7 * uDayMix), muntin * 0.88);
        }
        baseCol = mix(wallCol, baseCol, inWin);
        extEmissive *= inWin;
        extRough = mix(wallRough, extRough, inWin);
      }
    } else if (style == 4) {
      // v130 Pass 3: Crisp city street asphalt, dashed yellow center line, white crosswalk stripes & warm streetlamp pools
      vec2 sUv = vPos.xz;
      float grain = 0.88 + 0.22 * vnoise2(sUv * 3.5);
      baseCol = mix(vec3(0.035, 0.040, 0.055), vec3(0.19, 0.20, 0.22), uDayMix) * grain;
      float isWalk = step(vPos.x, 6.52) + step(11.48, vPos.x);
      if (isWalk > 0.5) {
        float paver = smoothstep(0.05, 0.0, abs(fract(vPos.z * 0.65) - 0.5)) * 0.14;
        baseCol = mix(vec3(0.08, 0.085, 0.10), vec3(0.38, 0.37, 0.35), uDayMix) * grain * (1.0 - paver);
      } else {
        float inCross = step(1.9, vPos.z) * step(vPos.z, 4.5);
        // v130cp17: drop the WHOLE dash segment if it touches the crosswalk buffer, so no clipped yellow stub remains beside the stripes.
        float dashSeg = floor(vPos.z * 0.28);
        float dashSegA = (dashSeg + 0.45) / 0.28;
        float dashSegB = (dashSeg + 1.0) / 0.28;
        float dashHitsCross = step(dashSegA, 4.5 + 0.35) * step(1.9 - 0.35, dashSegB);
        float dash = smoothstep(0.15, 0.05, abs(vPos.x - 9.0)) * step(0.45, fract(vPos.z * 0.28)) * (1.0 - max(inCross, dashHitsCross));
        baseCol = mix(baseCol, vec3(0.84, 0.66, 0.18) * (0.34 + 0.66 * uDayMix), dash * 0.85);
        float cwBar = step(0.48, fract((vPos.x - 6.65) * 1.15)) * step(6.8, vPos.x) * step(vPos.x, 11.2) * step(2.2, vPos.z) * step(vPos.z, 4.2);
        baseCol = mix(baseCol, vec3(0.86, 0.86, 0.84) * (0.35 + 0.65 * uDayMix), cwBar * 0.78);
      }
      // v130 Pass 7: the old pool peaked BETWEEN lamps (fract-0.5) and barely fell off across X
      // (exp(-((x-9)*0.20)^2) ~= 0.78 at the curbs), and its 0.66 emissive tonemapped to cream.
      // Night asphalt now gets a small cool fill, and streetlamps cast soft localized pools
      // centered on the actual lamp heads (z = -16 + k*9.5, heads at x ~= 7.02 and 11.02).
      float roadMarkDash = 0.0;
      float roadMarkCross = 0.0;
      if (isWalk < 0.5) {
        float inCrossN = step(1.9, vPos.z) * step(vPos.z, 4.5);
        roadMarkDash = smoothstep(0.15, 0.05, abs(vPos.x - 9.0)) * step(0.45, fract(vPos.z * 0.28)) * (1.0 - inCrossN);
        roadMarkCross = step(0.48, fract((vPos.x - 6.65) * 1.15)) * step(6.8, vPos.x) * step(vPos.x, 11.2) * step(2.2, vPos.z) * step(vPos.z, 4.2);
      }
      extEmissive += vec3(0.020, 0.024, 0.036) * nightAmt * grain;
      float lampZf = fract((vPos.z + 16.0) / 9.5);
      float lampDz = min(lampZf, 1.0 - lampZf) * 9.5;
      float lampPoolZ = exp(-(lampDz * lampDz) / (1.45 * 1.45));
      float lampDxL = vPos.x - 7.02;
      float lampDxR = vPos.x - 11.02;
      float lampPoolX = max(exp(-(lampDxL * lampDxL) / (1.20 * 1.20)), exp(-(lampDxR * lampDxR) / (1.20 * 1.20)));
      float lampPool = lampPoolZ * lampPoolX;
      float lampVis = max(nightAmt, max(uRainMix * 0.35, max(uStormMix * 0.45, fogAmt * 0.35)));
      extEmissive += vec3(0.58, 0.36, 0.13) * 0.30 * lampPool * lampVis * (1.0 + uRainMix * 0.35);
      extEmissive += vec3(0.55, 0.40, 0.09) * roadMarkDash * 0.085 * nightAmt;
      extEmissive += vec3(0.50, 0.51, 0.53) * roadMarkCross * 0.095 * nightAmt;
      // Shader-driven per-pixel analytical car headlight & taillight road pools + wet-asphalt rain sheen (0 extra draw calls)
      float carLightVis = max(nightAmt, max(uStormMix * 0.45, uFogMix * 0.35));
      if (carLightVis > 0.02 && vPos.x > 5.0 && vPos.x < 14.0) {
        float wetRoad = clamp(max(uWetness, max(uRainMix, uStormMix) * 0.5), 0.0, 1.0);
        float wetTex = 0.68 + 0.32 * vnoise2(sUv * 2.6);
        for (int k = 0; k < 6; k++) {
          vec4 lp = uCarLightPos[k];
          if (lp.w <= 0.001) continue;
          vec4 ld = uCarLightDir[k];
          vec2 fwd = ld.xz;
          vec2 rgt = vec2(-fwd.y, fwd.x);
          float halfW = ld.w;
          vec2 noseXZ = lp.xz + fwd * lp.w;
          vec2 tailXZ = lp.xz - fwd * ld.y;

          // Twin left/right headlight cones: near-bumper dark gap + U-shaped center pocket that meshes ahead
          vec2 dH = vPos.xz - noseXZ;
          float fwdD = dot(dH, fwd);
          if (fwdD > -0.05 && fwdD < 13.5) {
            float latRaw = dot(dH, rgt);
            float lampSep = clamp(halfW * 0.60, 0.56, 0.62);
            float coneHalfW = 0.22 + 0.34 * max(0.0, fwdD - 0.55);
            coneHalfW = min(coneHalfW, max(1.45, halfW * 1.85));
            float beamL = smoothstep(coneHalfW, coneHalfW * 0.12, abs(latRaw - lampSep));
            float beamR = smoothstep(coneHalfW, coneHalfW * 0.12, abs(latRaw + lampSep));
            beamL = beamL * beamL * (3.0 - 2.0 * beamL);
            beamR = beamR * beamR * (3.0 - 2.0 * beamR);
            float twin = 1.0 - (1.0 - beamL) * (1.0 - beamR);
            float nearGap = smoothstep(0.65, 1.95, fwdD);
            float fwdF = nearGap * (1.0 / (1.0 + 0.115 * fwdD * fwdD)) * smoothstep(13.2, 2.0, fwdD);
            float hPool = twin * fwdF;
            extEmissive += vec3(1.00, 0.92, 0.72) * hPool * 0.86 * carLightVis * (1.0 + wetRoad * 0.48);
            if (wetRoad > 0.05) {
              vec3 lightPosH = vec3(noseXZ.x, lp.y + 0.62, noseXZ.y);
              vec3 Lh = normalize(lightPosH - vPos);
              vec3 Rh = reflect(-Lh, N);
              float specH = pow(max(dot(Rh, V), 0.0), 16.0) * smoothstep(13.0, 1.10, fwdD) * twin * nearGap;
              extEmissive += vec3(1.00, 0.95, 0.80) * specH * 1.05 * wetRoad * wetTex * carLightVis;
            }
          }

          // Taillight analytical rearward crimson wash
          vec2 dT = vPos.xz - tailXZ;
          float rearD = dot(dT, -fwd);
          if (rearD > -0.18 && rearD < 5.8) {
            float latT = abs(dot(dT, rgt));
            float tConeW = mix(halfW * 1.08, halfW * 2.20, clamp(rearD / 4.8, 0.0, 1.0));
            float tSide = smoothstep(tConeW, 0.0, latT);
            tSide = tSide * tSide;
            float tFwd = smoothstep(0.38, 1.20, rearD) * (1.0 / (1.0 + 0.38 * rearD * rearD)) * smoothstep(5.8, 0.7, rearD);
            float tPool = tSide * tFwd;
            extEmissive += vec3(1.00, 0.14, 0.07) * tPool * 0.60 * carLightVis * (1.0 + wetRoad * 0.65);
            if (wetRoad > 0.05) {
              vec3 lightPosT = vec3(tailXZ.x, lp.y + 0.58, tailXZ.y);
              vec3 Lt = normalize(lightPosT - vPos);
              float specT = pow(max(dot(reflect(-Lt, N), V), 0.0), 14.0) * smoothstep(5.8, 0.2, rearD) * tSide * smoothstep(0.38, 1.20, rearD);
              extEmissive += vec3(1.00, 0.18, 0.09) * specT * 0.85 * wetRoad * wetTex * carLightVis;
            }
          }
        }
      }
      // v130cp23: Gradual soaking/drying darkening (~14-18%) + scattered full-street/sidewalk puddles + rain ripples
      if (uWetness > 0.01) {
        float soakVar = 0.85 + 0.30 * vnoise2(sUv * 0.75);
        baseCol *= mix(1.0, 0.83, clamp(uWetness * soakVar, 0.0, 1.0));
        extRough = mix(extRough, 0.22, uWetness);
        // Multi-scale organic puddles spanning the ENTIRE street & sidewalks (left past bus stop to far-right storefront)
        float pNoise = vnoise2(sUv * 0.42 + vec2(3.1, 7.4)) * 0.65 + vnoise2(sUv * 1.18 - vec2(1.7, 4.2)) * 0.35;
        // Puddles expand as uWetness rises and shrink/evaporate as uWetness dries!
        float pThresh = mix(0.84, 0.55, uWetness);
        float puddle = smoothstep(pThresh, pThresh + 0.11, pNoise) * smoothstep(0.05, 0.30, uWetness);
        // Subtle general wet sheen outside puddles + mirror-like sky/building reflection inside puddles
        float wetSheen = (0.08 + 0.14 * vnoise2(sUv * 1.4)) * uWetness;
        vec3 reflSky = mix(horCol, topCol, 0.30) * (0.38 + 0.42 * uDayMix) + vec3(0.45, 0.54, 0.74) * lightning * 0.55;
        float fres = pow(1.0 - max(dot(N, V), 0.0), 2.4);
        baseCol = mix(baseCol, baseCol * 0.78, puddle * 0.65);
        extEmissive += reflSky * (wetSheen * 0.45 + puddle * (0.28 + 0.52 * fres));

        // Expanding concentric rain-impact ripple rings inside puddles while raining/storming!
        float rainAct = max(uRainMix, uStormMix);
        if (puddle > 0.08 && rainAct > 0.05) {
          float ripScale = mix(2.2, 3.1, uStormMix);
          vec2 rUv = sUv * ripScale;
          vec2 rId = floor(rUv);
          vec2 rF = fract(rUv) - 0.5;
          float rSeed = hash12(rId + 27.3);
          float rSpeed = mix(1.45, 2.35, uStormMix) * (0.8 + 0.4 * rSeed);
          float rAge = fract(uTime * rSpeed + rSeed * 13.7);
          vec2 rOff = (vec2(hash12(rId + 5.1), hash12(rId + 14.9)) - 0.5) * 0.44;
          float rDist = length(rF - rOff);
          float rRad = rAge * 0.42;
          float ring = smoothstep(0.045, 0.008, abs(rDist - rRad)) * (1.0 - rAge) * smoothstep(0.0, 0.12, rAge);
          float ringOn = step(mix(0.45, 0.18, uStormMix), hash12(rId + floor(uTime * rSpeed + rSeed * 13.7) * 3.1));
          extEmissive += (vec3(0.68, 0.76, 0.88) * (0.35 + 0.45 * uDayMix) + vec3(0.45, 0.55, 0.75) * lightning) * ring * ringOn * puddle * rainAct * 0.55;
        }
      }
    } else {
      // style == 2: Cornices, parapets, water towers, AC boxes, fire escapes, exterior window sill, fixed-livery car parts
      // style == 5: Paintable vehicle body panels tinted per-slot by uCarPaint
      if (style == 5) {
        baseCol = clamp(baseCol * uCarPaint, 0.0, 1.0);
      }
      float tex = 0.88 + 0.24 * vnoise2(vPos.zy * 2.4 + vPos.xy * 1.8);
      baseCol *= tex;
      // v130cp24: Exterior Concrete/Stone Windowsill Ledge — organic fbm2 puddles, spaced concentric splash ripples & calmer night reflection
      if (style == 2 && N.y > 0.78 && vPos.x > 2.30 && vPos.x < 2.70 && vPos.y > 0.94 && vPos.y < 1.06 && vPos.z > 2.20 && vPos.z < 4.28) {
        float grit = 0.90 + 0.20 * vnoise2(vPos.xz * 26.0);
        baseCol *= grit;
        float sillWet = clamp(uWetness, 0.0, 1.0);
        if (sillWet > 0.01) {
          float rainAct = clamp(max(uRainMix, uStormMix), 0.0, 1.0);
          float stormAmt = clamp(uStormMix, 0.0, 1.0);
          float pNoise = fbm2(vPos.xz * 5.6 + vec2(1.4, 2.9));
          float damp = smoothstep(0.0, 0.40, sillWet);
          float puddle = smoothstep(0.92 - sillWet * 0.82, 0.62 - sillWet * 0.50, pNoise) * smoothstep(0.08, 0.34, sillWet);
          float innerBias = smoothstep(2.62, 2.48, vPos.x);
          puddle = clamp(puddle * (0.68 + 0.32 * innerBias), 0.0, 1.0);

          baseCol *= mix(1.0, 0.48, clamp(damp * 0.48 + puddle * 0.52, 0.0, 1.0));
          extRough = mix(extRough, 0.10, clamp(damp * 0.35 + puddle * 0.65, 0.0, 1.0));

          float ripSum = 0.0;
          float crownSum = 0.0;
          if (rainAct > 0.05) {
            // User Polish Fix: wider ripple spacing for crisp, organic splashes (not overcrowded)
            vec2 rA = sillSplashGrid(vPos.xz, 8.5, uTime, mix(0.85, 1.32, stormAmt), 1.3, mix(0.34, 0.56, stormAmt));
            vec2 rB = sillSplashGrid(vPos.xz + vec2(0.19, 0.31), 12.2, uTime + 1.7, mix(0.95, 1.46, stormAmt), 4.7, mix(0.28, 0.50, stormAmt));
            ripSum = (rA.x + rB.x) * rainAct;
            crownSum = (rA.y + rB.y) * rainAct;
            if (stormAmt > 0.02) {
              vec2 rC = sillSplashGrid(vPos.xz + vec2(0.41, 0.13), 15.5, uTime + 3.1, 1.62, 9.2, 0.50 * stormAmt);
              ripSum += rC.x * stormAmt * 1.05;
              crownSum += rC.y * stormAmt * 1.15;
            }
            float ripWeight = 0.45 + 0.55 * puddle;
            ripSum *= ripWeight * smoothstep(0.05, 0.28, sillWet);
            crownSum *= smoothstep(0.05, 0.25, sillWet);
          }

          // v130cp26: wet exterior sill read as a bright tan sheet at night (full-ledge puddle + warm streetlight reflection).
          // Daytime stays natural light-gray wet concrete; night drops to moody dark wet slate. Lightning glints stay full strength.
          baseCol *= mix(1.0, 0.40, nightAmt * clamp(damp * 0.55 + puddle * 0.45, 0.0, 1.0));
          float fres = pow(1.0 - max(dot(N, V), 0.0), 2.8);
          vec3 skyRefl = mix(horCol, topCol, 0.32) * mix(0.50, 1.12, uDayMix);
          // Night street reflection: faint cool slate with only a whisper of warm sheen (was bright amber ~0.20-0.52)
          vec3 nightStreetRefl = mix(vec3(0.16, 0.19, 0.24), vec3(0.24, 0.21, 0.17), 0.30 * vnoise2(vPos.xz * 3.8)) * nightAmt;
          vec3 lampRefl = vec3(0.85, 0.58, 0.30) * uLightMix * 0.11 * mix(1.0, 0.28, nightAmt);
          vec3 reflCol = skyRefl + nightStreetRefl + lampRefl;
          vec3 flashCol = vec3(0.62, 0.74, 0.96) * lightning * 0.95;

          float sheen = (damp * 0.14 + puddle * (0.46 + 0.50 * fres));
          float nightSheen = mix(1.0, 0.46, nightAmt);
          extEmissive += reflCol * sheen * (0.66 + 0.50 * uDayMix) * nightSheen;
          extEmissive += flashCol * sheen * (0.66 + 0.50 * uDayMix);

          vec3 ringDay = vec3(0.95, 0.98, 1.0);
          vec3 ringNight = vec3(0.40, 0.46, 0.54);
          vec3 ringCol = mix(ringNight, ringDay, uDayMix);
          float ringNightScale = mix(1.0, 0.34, nightAmt);
          extEmissive += ringCol * ripSum * (0.55 + 0.32 * stormAmt) * ringNightScale;
          extEmissive += vec3(0.62, 0.74, 0.96) * lightning * 0.75 * ripSum * (0.55 + 0.32 * stormAmt);
          vec3 crownCol = mix(vec3(0.46, 0.50, 0.56), vec3(0.90, 0.93, 1.0), uDayMix);
          extEmissive += crownCol * crownSum * (0.80 + 0.42 * stormAmt) * mix(1.0, 0.30, nightAmt);
          extEmissive += vec3(0.5, 0.6, 0.85) * lightning * crownSum * (0.80 + 0.42 * stormAmt);
        }
      } else if (uWetness > 0.01 && style == 2 && N.y > 0.65 && vPos.y > -2.62 && vPos.y < -2.42) {
        // v130cp23 preserved: Upward-facing concrete sidewalks/curbs soak, puddle, ripple & dry with uWetness
        vec2 wUv = vPos.xz;
        float soakVar = 0.86 + 0.28 * vnoise2(wUv * 0.9);
        baseCol *= mix(1.0, 0.84, clamp(uWetness * soakVar, 0.0, 1.0));
        float pN = vnoise2(wUv * 0.52 + vec2(2.4, 5.1)) * 0.65 + vnoise2(wUv * 1.248 - vec2(1.2, 3.8)) * 0.35;
        float pTh = mix(0.84, 0.58, uWetness);
        float pud = smoothstep(pTh, pTh + 0.10, pN) * smoothstep(0.05, 0.30, uWetness);
        float fres = pow(1.0 - max(dot(N, V), 0.0), 2.3);
        vec3 reflSky = mix(horCol, topCol, 0.30) * (0.36 + 0.42 * uDayMix) + vec3(0.45, 0.55, 0.78) * lightning * 0.60;
        baseCol = mix(baseCol, baseCol * 0.82, pud * 0.55);
        extEmissive += reflSky * (0.04 * uWetness + pud * (0.24 + 0.46 * fres));
        float rainAct = max(uRainMix, uStormMix);
        if (rainAct > 0.05 && pud > 0.08) {
          float rSc = mix(2.2, 2.9, uStormMix);
          vec2 rId = floor(wUv * rSc);
          vec2 rF = fract(wUv * rSc) - 0.5;
          float rSd = hash12(rId + 43.1);
          float rSp = mix(1.6, 2.6, uStormMix) * (0.8 + 0.4 * rSd);
          float rAg = fract(uTime * rSp + rSd * 9.3);
          float rD = length(rF - (vec2(hash12(rId + 3.7), hash12(rId + 11.2)) - 0.5) * 0.40);
          float rng = smoothstep(0.05, 0.01, abs(rD - rAg * 0.40)) * (1.0 - rAg) * smoothstep(0.0, 0.12, rAg);
          float rOn = step(mix(0.48, 0.22, uStormMix), hash12(rId + floor(uTime * rSp + rSd * 9.3) * 4.7));
          extEmissive += (vec3(0.72, 0.80, 0.92) * (0.35 + 0.45 * uDayMix) + vec3(0.5, 0.6, 0.8) * lightning) * rng * rOn * pud * rainAct * 0.55;
        }
      }
      // Car-to-car night lighting: headlights illuminate rear bumper/trunk ahead; taillights glow on hood/grille behind
      float carSurfVis = max(nightAmt, max(uStormMix * 0.45, uFogMix * 0.35));
      if (carSurfVis > 0.02 && vPos.x > 6.2 && vPos.x < 11.8 && vPos.y > -2.75 && vPos.y < 0.9) {
        for (int k = 0; k < 6; k++) {
          vec4 lp = uCarLightPos[k];
          if (lp.w <= 0.001) continue;
          vec4 ld = uCarLightDir[k];
          vec2 fwd = ld.xz;
          vec2 rgt = vec2(-fwd.y, fwd.x);
          float halfW = ld.w;
          vec2 noseXZ = lp.xz + fwd * lp.w;
          vec2 tailXZ = lp.xz - fwd * ld.y;

          // Warm-white headlights onto the rear of the car directly ahead (fwdD > 0.25 excludes self)
          vec2 dH = vPos.xz - noseXZ;
          float fwdD = dot(dH, fwd);
          if (fwdD > 0.25 && fwdD < 10.5) {
            float latD = abs(dot(dH, rgt));
            float coneW = mix(halfW * 1.20, halfW * 3.15, clamp(fwdD / 9.0, 0.0, 1.0));
            float sideF = smoothstep(coneW, 0.0, latD);
            vec3 lightPosH = vec3(noseXZ.x, lp.y + 0.62, noseXZ.y);
            vec3 toLight = normalize(lightPosH - vPos);
            float ndl = max(dot(N, toLight), 0.0);
            float hMask = smoothstep(2.1, 0.15, vPos.y - lp.y);
            float att = smoothstep(0.25, 0.65, fwdD) * (1.0 / (1.0 + 0.13 * fwdD * fwdD)) * smoothstep(10.5, 2.0, fwdD);
            extEmissive += (baseCol * 0.72 + vec3(0.28)) * vec3(1.00, 0.92, 0.74) * (sideF * ndl * hMask * att) * 1.55 * carSurfVis;
          }

          // Crimson taillights onto the hood/grille of the car directly behind (rearD > 0.25 excludes self)
          vec2 dT = vPos.xz - tailXZ;
          float rearD = dot(dT, -fwd);
          if (rearD > 0.25 && rearD < 6.8) {
            float latT = abs(dot(dT, rgt));
            float tConeW = mix(halfW * 1.20, halfW * 2.25, clamp(rearD / 6.0, 0.0, 1.0));
            float tSide = smoothstep(tConeW, 0.0, latT);
            vec3 lightPosT = vec3(tailXZ.x, lp.y + 0.58, tailXZ.y);
            vec3 toLightT = normalize(lightPosT - vPos);
            float ndlT = max(dot(N, toLightT), 0.0);
            float hMaskT = smoothstep(1.8, 0.15, vPos.y - lp.y);
            float attT = smoothstep(0.25, 0.55, rearD) * (1.0 / (1.0 + 0.26 * rearD * rearD)) * smoothstep(6.8, 1.2, rearD);
            extEmissive += (baseCol * 0.62 + vec3(0.38)) * vec3(1.00, 0.14, 0.07) * (tSide * ndlT * hMaskT * attT) * 1.25 * carSurfVis;
          }
        }
      }
    }

    // Automatic Snow Dusting on Upward-Facing Rooftops, Cornices, Exterior Sill & Sidewalks!
    if (uSnowMix > 0.05 && N.y > 0.52) {
      float snowNoise = 0.72 + 0.28 * vnoise2(vPos.xz * 1.6);
      float snowCap = smoothstep(0.52, 0.85, N.y) * uSnowMix * snowNoise;
      if (style == 4 && vPos.x > 4.4 && vPos.x < 8.6) snowCap *= 0.35; // tire-tracked asphalt gets lighter slush
      vec3 snowCol = mix(vec3(0.55, 0.64, 0.80), vec3(0.95, 0.97, 1.0), uDayMix);
      baseCol = mix(baseCol, snowCol, clamp(snowCap * 0.92, 0.0, 0.94));
    }

    // Exterior Direct & Ambient Lighting (NO interior Edison bulb!)
    float ndlSun = max(dot(N, extSunDir), 0.0);
    float ndlMoon = max(dot(N, moonDir), 0.0);
    float ndlFace = max(dot(N, normalize(vec3(-0.85, 0.42, -0.30))), 0.0); // soft sky bounce on room-facing facades

    vec3 sunLight = mix(vec3(1.25, 1.12, 0.94), vec3(1.35, 0.70, 0.38), uDuskMix) * uDayMix * (1.0 - stormMix * 0.72);
    vec3 moonLight = vec3(0.20, 0.30, 0.52) * nightAmt * (1.0 - stormMix * 0.65);
    vec3 hemiAmb = mix(horCol * 0.32, topCol * 0.52, N.y * 0.5 + 0.5) * (0.34 + 0.66 * uDayMix);
    // Warm streetlamp uplight on lower floors of foreground buildings at night
    float streetUp = smoothstep(4.0, -6.5, vPos.y) * max(0.0, -N.y * 0.4 + 0.6) * max(nightAmt, uRainMix * 0.35);
    vec3 streetGlow = vec3(0.28, 0.16, 0.06) * streetUp * smoothstep(24.0, 6.0, vPos.x);

    vec3 col = baseCol * (hemiAmb + sunLight * (ndlSun * 0.80 + ndlFace * 0.32) + moonLight * (ndlMoon * 0.68 + ndlFace * 0.48) + streetGlow) + extEmissive;

    // v130 Pass 3: Fix Daytime-Only Fog Bug!
    // Clear Day & Clear Night have ZERO fog (crisp sunlit buildings & skyline).
    // Dedicated Fog phase applies rich layered atmospheric depth haze; Rain/Snow/Storm add only subtle far-horizon mist.
    if (lightning > 0.01) {
      col += baseCol * vec3(0.45, 0.52, 0.72) * lightning * (0.35 + 0.65 * max(N.y, 0.0));
    }
    float dist = length(vPos - uCamPos);
    float fogStart = mix(28.0, 6.5, fogAmt);
    float fogDens = fogAmt * 0.044 + uRainMix * 0.0085 + uSnowMix * 0.011 + uStormMix * 0.014;
    float fog = (fogDens > 0.0005) ? clamp(1.0 - exp(-max(0.0, dist - fogStart) * fogDens), 0.0, mix(0.48, 0.88, fogAmt)) : 0.0;
    vec3 fogCol = mix(horCol, topCol, clamp((vPos.y - 1.0) / 36.0, 0.0, 0.45));
    col = mix(col, fogCol, fog);

    col = acesFilm(col * 1.14);
    col = pow(max(col, vec3(0.0)), vec3(1.0 / 2.2));
    fragColor = vec4(col, 1.0);
    return;
  }

  // Material 10: Emissive Edison Bulb Glass, Soft Volumetric Sunbeams & Nighttime Car Headlight Beams
  if (mat == 10) {
    if (vExtra.w > 1.5) {
      // v130 Cherry-Pick 3: ground-projected headlight cones / taillight pools. extra.w - 2 = peak alpha.
      float baseAlpha = vExtra.w - 2.0;
      float nightBoost = smoothstep(0.72, 0.14, uDayMix);
      // v130cp8: police strobe ground pools (extra.w = 2.80) keep a subtle floor at dusk/day.
      float policeDay = step(2.70, vExtra.w) * 0.30;
      float lowVis = max(max(nightBoost, policeDay), max(uStormMix * 0.45, uFogMix * 0.35));
      float edgeX = smoothstep(0.0, 0.46, vUv.x) * smoothstep(1.0, 0.54, vUv.x);
      float fallY = smoothstep(0.0, 0.12, vUv.y) * pow(1.0 - clamp(vUv.y, 0.0, 1.0), 1.75);
      float a = clamp(baseAlpha * lowVis * edgeX * fallY, 0.0, 0.90);
      fragColor = vec4(vExtra.rgb * 1.35, a);
      return;
    }
    if (vExtra.w > 0.5) {
      float beamAlpha = vExtra.x * smoothstep(0.28, 0.68, uDayMix) * (1.0 - clamp(max(uRainMix, max(uSnowMix, max(uStormMix, max(uFogMix, uOverMix)))), 0.0, 1.0));
      vec3 beamCol = mix(vec3(1.0, 0.93, 0.78), vec3(1.0, 0.74, 0.46), uDuskMix) * 0.30;
      float fade = smoothstep(0.0, 0.34, vUv.x) * smoothstep(1.0, 0.66, vUv.x) * smoothstep(0.0, 0.24, vUv.y) * smoothstep(1.0, 0.24, vUv.y);
      fragColor = vec4(beamCol, clamp(beamAlpha * fade, 0.0, 0.18));
      return;
    }
    float fres = pow(1.0 - max(dot(N, V), 0.0), 2.0);
    vec3 offCol = vec3(0.28, 0.25, 0.22) + vec3(0.18) * fres;
    vec3 onCol = mix(vec3(3.2, 2.5, 1.3), vec3(1.5, 0.92, 0.36), fres);
    vec3 bCol = mix(offCol, onCol, uLightMix);
    fragColor = vec4(acesFilm(bCol), 0.95);
    return;
  }

  // cp14: exterior program only shades MAT 8, 16-20 and MAT 10; nothing else reaches it.
  fragColor = vec4(0.0);
}
`;

// v131cp15: WEATHER program (MAT 20 window-pane raindrops + MAT 18 rain/snow/fog curtains). Same math as cp14 progExt, other materials removed.
const FRAG_WEATHER_SRC = `#version 300 es
precision highp float;

in vec3 vPos;
in vec3 vNorm;
in vec2 vUv;
in float vMat;
in vec4 vExtra;

uniform vec3 uCamPos;
uniform float uTime;
uniform float uLightMix;
uniform float uDayMix;
uniform float uDuskMix;
uniform float uPowerOn;
uniform float uDoorProg;
uniform float uRainMix;
uniform float uSnowMix; // Pass 17: snowfall
uniform float uOverMix; // Pass 17: overcast / cloudy / fog
uniform float uStormMix; // v130 Pass 3: dedicated brooding storm + lightning phase
uniform float uFogMix;   // v130 Pass 3: dedicated layered rolling fog phase
uniform float uWetness;       // v130cp23: gradual rain soaking/drying & scattered puddles (0..1)
uniform float uLightning;     // v130cp23: synced storm lightning intensity (0..1)
uniform float uLightningSeed; // v130cp23: per-strike azimuth/seed for jagged skyline bolt
uniform vec3 uCatPos;
uniform vec3 uBulbPos;
uniform vec3 uSunDir;
uniform vec3 uCarPaint;
uniform vec4 uCarLightPos[6];
uniform vec4 uCarLightDir[6];
uniform sampler2D uTexPainting;
uniform sampler2D uTexProps;
uniform sampler2D uTexCalendar;
uniform sampler2D uTexCorkboard;
uniform sampler2D uTexDoor;
uniform sampler2D uTexPlaque;
uniform highp sampler2DArray uTexStaticAlbedo;
uniform highp sampler2DArray uTexStaticNorm;
uniform float uStaticBakeReady;
uniform highp sampler2DArray uTexWoodBake;
uniform float uWoodBakeReady;
uniform sampler2D uTexNoise;
uniform float uNoiseTexReady;

out vec4 fragColor;

// --- Hash & Noise ---
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float vnoise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash12(i);
  float b = hash12(i + vec2(1.0, 0.0));
  float c = hash12(i + vec2(0.0, 1.0));
  float d = hash12(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

// v131cp11: Hardware-bilinear 256x256 tileable R8 noise LUT (1 tap instead of 4x hash12)
float vnoise2Fast(vec2 p) {
  if (uNoiseTexReady > 0.5) return texture(uTexNoise, (p + 0.5) * (1.0 / 256.0)).r;
  return vnoise2(p);
}

float fbm2(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 3; i++) {
    v += a * vnoise2(p);
    p = rot * p * 2.04 + vec2(17.1, 31.7);
    a *= 0.5;
  }
  return v;
}

// --- Glass Pane Raindrop & Gravity Rivulet Procedural Helpers (MAT 20, v130cp24 elongated & spaced polish) ---
// Returns vec4(dropMask, trailMask, normX, normY)
vec4 glassRivuletLayer(vec2 p, vec2 grid, float t, float seed, float keepProb, float wiggleAmp) {
  vec2 st = p * grid;
  float colId = floor(st.x);
  float colSeed = hash12(vec2(colId + seed * 19.3, seed * 7.1));
  float colSpeed = 0.24 + 0.34 * hash12(vec2(colId + 3.7, seed * 13.1));
  st.y += t * colSpeed + colSeed * 9.0;
  vec2 id = floor(st);
  vec2 gv = fract(st) - 0.5;

  float h = hash12(id + vec2(seed * 31.7, seed * 11.3));
  if (h > keepProb) return vec4(0.0);

  float wig = sin(p.y * 15.0 + colSeed * 40.0 + sin(p.y * 6.5 + h * 17.0) * 1.3) * wiggleAmp;
  float xOff = (hash12(id + vec2(5.2, 8.9)) - 0.5) * 0.44 + wig;
  float slidePhase = fract(t * (0.34 + 0.24 * colSpeed) + h * 6.2831);
  float slip = slidePhase - sin(slidePhase * 6.2831) * 0.08;
  float yHead = mix(0.38, -0.38, slip);

  // Sleek vertically elongated teardrop head
  vec2 dVec = vec2((gv.x - xOff) * 1.50, (gv.y - yHead) * (grid.x / max(grid.y, 0.5)) * 0.50);
  float dropR = mix(0.095, 0.175, hash12(id + vec2(17.1, 2.3)));
  float dDist = length(dVec);
  float dropMask = smoothstep(dropR, dropR * 0.32, dDist);
  vec2 dNorm = (dDist < dropR) ? (dVec / max(dropR, 0.001)) : vec2(0.0);

  // Longer tapering wet rivulet trail ABOVE the descending drop head
  float above = clamp((gv.y - yHead) / max(0.68, 0.5 - yHead), 0.0, 1.0);
  float inTrailY = step(yHead, gv.y) * smoothstep(0.98, 0.06, above);
  float trailW = mix(dropR * 0.46, dropR * 0.11, above);
  float tx = abs(gv.x - xOff) * 1.50;
  float trailLine = smoothstep(trailW, trailW * 0.18, tx) * inTrailY * (1.0 - above * 0.58);

  // Sparse elongated micro-wake streaks along the wet trail
  float wakeCellY = fract(gv.y * 3.5 + h * 13.0) - 0.5;
  vec2 wakeVec = vec2((gv.x - xOff) * 2.4, wakeCellY * 0.92);
  float wakeR = mix(0.14, 0.055, above);
  float wakeMask = smoothstep(wakeR, wakeR * 0.28, length(wakeVec)) * inTrailY * 0.65;
  vec2 wakeNorm = (length(wakeVec) < wakeR) ? (wakeVec / max(wakeR, 0.001)) : vec2(0.0);

  float finalDrop = max(dropMask, wakeMask);
  vec2 finalNorm = (dropMask >= wakeMask) ? dNorm : wakeNorm;
  return vec4(finalDrop, trailLine, finalNorm.x, finalNorm.y);
}

// Clinging glass teardrop beads (spread out & vertically elongated): returns vec3(mask, normX, normY)
vec3 glassStaticBeads(vec2 p, float scale, float seed, float keepProb, float minR, float maxR) {
  vec2 st = p * scale;
  vec2 id = floor(st);
  vec2 gv = fract(st) - 0.5;
  float h = hash12(id + vec2(seed * 41.3, seed * 19.7));
  if (h > keepProb) return vec3(0.0);
  vec2 jit = (vec2(hash12(id + vec2(3.1, 17.4)), hash12(id + vec2(29.2, 6.7))) - 0.5) * 0.62;
  vec2 dv = gv - jit;
  // Pronounced gravity-sagging teardrop elongation (breaks any round-dot look)
  dv.x *= 1.18;
  dv.y *= 0.66;
  float r = mix(minR, maxR, hash12(id + vec2(11.8, 23.5)));
  float d = length(dv);
  float m = smoothstep(r, r * 0.30, d);
  vec2 n = (d < r) ? (dv / max(r, 0.001)) : vec2(0.0);
  return vec3(m, n.x, n.y);
}

// Exterior concrete windowsill concentric raindrop splash ripple grid
// Returns vec2(ringIntensity, crownSplash)
vec2 sillSplashGrid(vec2 xz, float scale, float t, float speed, float seed, float density) {
  vec2 st = xz * scale;
  vec2 id = floor(st);
  vec2 gv = fract(st) - 0.5;
  float h = hash12(id + vec2(seed * 27.1, seed * 13.7));
  if (h > density) return vec2(0.0);
  vec2 jit = (vec2(hash12(id + vec2(7.3, 19.1)), hash12(id + vec2(31.7, 5.9))) - 0.5) * 0.46;
  float phase = fract(t * (speed * (0.75 + 0.5 * h)) + h * 7.13);
  float d = length(gv - jit);
  float r1 = phase * 0.46;
  float ring1 = exp(-pow((d - r1) / 0.036, 2.0));
  float r2 = max(0.0, (phase - 0.14) * 0.42);
  float ring2 = step(0.14, phase) * exp(-pow((d - r2) / 0.030, 2.0)) * 0.55;
  float fade = pow(1.0 - phase, 1.45) * smoothstep(0.0, 0.06, phase);
  float rings = (ring1 + ring2) * fade;
  float crown = smoothstep(0.065, 0.012, d) * smoothstep(0.18, 0.0, phase);
  return vec2(rings, crown);
}

// --- ACES Filmic Tone Mapping ---
vec3 acesFilm(vec3 x) {
  const float a = 2.51;
  const float b = 0.03;
  const float c = 2.43;
  const float d = 0.59;
  const float e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

void main() {
  int mat = int(floor(vMat + 0.5));
  vec3 N = normalize(vNorm);
  vec3 V = normalize(uCamPos - vPos);

  // Pass 21: Shared Outdoor Sky & Atmospheric Haze Palette
  // (Used by MAT 8 Sky Dome, MAT 16 3D City Buildings & Street, MAT 17 Beacons/Lamps, MAT 18 3D Rain/Snow)
  if (mat == 8 || mat == 16 || mat == 17 || mat == 18 || mat == 19 || mat == 20) {
    float fogAmt = max(uFogMix, uOverMix);
    float stormMix = clamp(max(uRainMix, max(uSnowMix * 0.92, max(uStormMix, fogAmt * 0.96))), 0.0, 1.0);
    float nightAmt = 1.0 - uDayMix;
    // v130cp23: Synced storm lightning flash (drives skyline bolt, clouds, exterior street & interior apartment spill!)
    float lightning = clamp(uLightning, 0.0, 1.0);

    // v130 Pass 3: Crisp Clear Day vibrant blue sky (ZERO daytime fog washout!)
    vec3 skyTopDay  = vec3(0.09, 0.37, 0.86);
    vec3 skyHorDay  = vec3(0.52, 0.76, 0.95);
    vec3 skyTopDusk = vec3(0.16, 0.16, 0.42);
    vec3 skyHorDusk = vec3(0.96, 0.46, 0.24);
    vec3 skyTopNite = vec3(0.008, 0.015, 0.044);
    vec3 skyHorNite = vec3(0.036, 0.054, 0.104);

    vec3 topCol = mix(skyTopNite, skyTopDay, uDayMix);
    vec3 horCol = mix(skyHorNite, skyHorDay, uDayMix);
    topCol = mix(topCol, skyTopDusk, uDuskMix * 0.82);
    horCol = mix(horCol, skyHorDusk, uDuskMix * 0.88);

    if (stormMix > 0.01) {
      // Base overcast/rain slate
      vec3 gTop = mix(vec3(0.32, 0.37, 0.44), vec3(0.15, 0.19, 0.26), uRainMix);
      vec3 gHor = mix(vec3(0.52, 0.57, 0.63), vec3(0.27, 0.32, 0.39), uRainMix);
      // Wintry pale silver-blue sky for Snow
      gTop = mix(gTop, vec3(0.46, 0.53, 0.64), uSnowMix * 0.88);
      gHor = mix(gHor, vec3(0.72, 0.77, 0.84), uSnowMix * 0.88);
      // Deep brooding charcoal-indigo sky for Storm
      gTop = mix(gTop, vec3(0.06, 0.075, 0.12), uStormMix * 0.92);
      gHor = mix(gHor, vec3(0.14, 0.17, 0.24), uStormMix * 0.92);
      // Soft cool milky-silver sky for dedicated Fog phase
      gTop = mix(gTop, vec3(0.52, 0.58, 0.64), fogAmt * 0.92);
      gHor = mix(gHor, vec3(0.74, 0.79, 0.84), fogAmt * 0.95);
      float dayScale = 0.15 + 0.85 * uDayMix;
      topCol = mix(topCol, gTop * dayScale, stormMix);
      horCol = mix(horCol, gHor * dayScale, stormMix);
      if (lightning > 0.01) {
        topCol += vec3(0.30, 0.34, 0.46) * lightning; // cp45: bright flash that keeps the street readable
        horCol += vec3(0.36, 0.40, 0.52) * lightning;
      }
    }

    // Pass 23: True world-space high night moon (sits naturally above normal window sightline;
    // clearly visible when leaning up close to the window and looking UP!)
    vec3 moonDir = normalize(vec3(0.74, 0.54, 0.28));
    vec3 extSunDir = normalize(vec3(0.62, 0.56, 0.54));

    // ---- MAT 20: Window Glass Pane Raindrops, Gravity Rivulets & Wet Condensation (strictly pane-clipped) ----
    if (mat == 20) {
      float wet = clamp(uWetness, 0.0, 1.0);
      float stormAmt = clamp(uStormMix, 0.0, 1.0);
      float rainActive = clamp(max(uRainMix, uStormMix), 0.0, 1.0);
      if (wet <= 0.005 && rainActive <= 0.02) discard;

      // Strict per-pane UV border clip (1.4% inner feather) so ZERO drops/rivulets ever bleed onto muntins or wood sash
      float edgeClip = smoothstep(0.0, 0.014, vUv.x) * smoothstep(1.0, 0.986, vUv.x)
                     * smoothstep(0.0, 0.014, vUv.y) * smoothstep(1.0, 0.986, vUv.y);
      if (edgeClip <= 0.001) discard;

      float paneSeed = vExtra.x;
      float paneAspect = max(0.5, vExtra.y);
      vec2 p = vec2(vUv.x * paneAspect, vUv.y);

      // Wind slant: Rain ~3 deg (gentle gravity), Storm ~16 deg (wind-driven diagonal streaks!)
      float slant = mix(0.052, 0.285, stormAmt);
      vec2 pSlant = vec2(p.x + p.y * slant, p.y);

      float rivTime = uTime * mix(0.22, mix(0.95, 1.55, stormAmt), rainActive);
      float effWet = max(wet, rainActive * 0.45);

      // User Polish Fix: wider-spaced, longer rivulets & elongated teardrops (zero dotted-grid look!)
      float prob1 = mix(0.32, 0.54, stormAmt) * smoothstep(0.04, 0.35, effWet);
      vec4 riv1 = glassRivuletLayer(pSlant, vec2(5.4, 1.55), rivTime, paneSeed + 1.0, prob1, mix(0.055, 0.036, stormAmt));

      vec4 riv2 = vec4(0.0);
      if (stormAmt > 0.02) {
        vec2 pSlant2 = vec2(p.x + p.y * (slant * 1.18) + 0.37, p.y + 0.19);
        riv2 = glassRivuletLayer(pSlant2, vec2(7.8, 2.0), rivTime * 1.28, paneSeed + 5.7, 0.48 * stormAmt * effWet, 0.032);
      }

      // Spread-out clinging teardrop beads (medium + fine)
      float beadProb1 = mix(0.26, 0.48, stormAmt) * smoothstep(0.05, 0.40, effWet);
      vec3 bead1 = glassStaticBeads(p + vec2(0.11, 0.07), 10.5, paneSeed + 2.3, beadProb1, 0.095, 0.195);
      float beadProb2 = mix(0.20, 0.42, stormAmt) * smoothstep(0.10, 0.50, effWet);
      vec3 bead2 = glassStaticBeads(p + vec2(0.43, 0.29), 18.5, paneSeed + 8.1, beadProb2, 0.085, 0.165);

      float dropMask = max(max(riv1.x, riv2.x), max(bead1.x * 0.90, bead2.x * 0.68));
      float trailMask = max(riv1.y, riv2.y * 0.95) * mix(0.55, 1.0, rainActive);

      vec2 dn = vec2(0.0);
      float bestM = 0.0;
      if (riv1.x > bestM) { bestM = riv1.x; dn = riv1.zw; }
      if (riv2.x > bestM) { bestM = riv2.x; dn = riv2.zw; }
      if (bead1.x * 0.90 > bestM) { bestM = bead1.x * 0.90; dn = bead1.yz; }
      if (bead2.x * 0.68 > bestM) { bestM = bead2.x * 0.68; dn = bead2.yz; }

      vec3 domeN = normalize(vec3(-1.0, dn.y * 0.85, dn.x * 0.85));
      vec3 skyL = normalize(vec3(-0.35, 0.82, -0.45));
      vec3 streetL = normalize(vec3(0.42, -0.55, 0.35));
      float specTop = pow(max(dot(reflect(-skyL, domeN), V), 0.0), 16.0);
      float specPin = pow(max(dot(domeN, normalize(skyL + V)), 0.0), 42.0);
      float rimDark = smoothstep(-0.15, 0.85, -dn.y) * dropMask;
      float rimBright = smoothstep(0.10, 0.90, dn.y) * dropMask;
      float streetGlint = pow(max(dot(domeN, normalize(streetL + V)), 0.0), 14.0) * nightAmt;

      float condNoise = 0.65 + 0.35 * fbm2(p * 4.5 + paneSeed * 3.1);
      float condHaze = smoothstep(0.55, 0.0, vUv.y) * effWet * 0.13 * condNoise;
      float wetFilm = effWet * (0.040 + 0.032 * stormAmt);

      vec3 skyTint = mix(vec3(0.48, 0.60, 0.78), vec3(0.86, 0.92, 0.99), uDayMix);
      vec3 warmStreet = vec3(1.00, 0.72, 0.36) * nightAmt;
      vec3 dropCol = mix(skyTint * 0.42, skyTint * 1.15, rimBright);
      dropCol = mix(dropCol, vec3(0.05, 0.08, 0.14) * (0.4 + 0.6 * uDayMix), rimDark * 0.58);
      dropCol += (skyTint * 1.35 + vec3(0.55) * uDayMix) * (specTop * 0.55 + specPin * 1.45);
      dropCol += warmStreet * (streetGlint * 1.25 + rimBright * 0.35);
      dropCol += vec3(0.72, 0.82, 1.00) * lightning * (0.55 + specTop * 0.90);

      vec3 trailCol = mix(skyTint * 0.72 + warmStreet * 0.22, vec3(0.95, 0.97, 1.0), 0.35 * uDayMix)
                    + vec3(0.58, 0.68, 0.92) * lightning * 0.40;
      vec3 hazeCol = mix(vec3(0.30, 0.38, 0.50), vec3(0.76, 0.83, 0.90), uDayMix) + warmStreet * 0.10
                   + vec3(0.40, 0.50, 0.72) * lightning * 0.28;

      float aDrop = dropMask * (0.56 + 0.30 * specPin + 0.18 * rimDark);
      float aTrail = trailMask * (0.24 + 0.14 * stormAmt);
      float flashFilm = lightning * 0.02; // cp45: lighter glass flash so buildings stay readable
      float aTotal = clamp((wetFilm + condHaze + flashFilm + aTrail * (1.0 - dropMask * 0.5) + aDrop) * edgeClip, 0.0, 0.92);

      vec3 finalCol = hazeCol * (wetFilm + condHaze) + vec3(0.85, 0.92, 1.10) * flashFilm
                    + trailCol * aTrail * (1.0 - dropMask * 0.5)
                    + dropCol * aDrop;
      finalCol /= max(aTotal / max(edgeClip, 0.001), 0.08);
      finalCol = acesFilm(finalCol * 1.08);
      finalCol = pow(max(finalCol, vec3(0.0)), vec3(1.0 / 2.2));
      fragColor = vec4(finalCol, aTotal);
      return;
    }

    // ---- MAT 18: True 3D Multi-Depth Exterior Rain/Storm/Snow/Fog Curtains ----
    if (mat == 18) {
      float layer = vExtra.x; // 0.0..1.0 = exterior near..far curtains
      float alpha = 0.0;
      vec3 col = vec3(1.0);

      if (uRainMix > 0.05 || uStormMix > 0.05) {
        // v130cp24 Polish: Spread-out, sleekly elongated falling rain streaks (~50% Rain vs 2x Storm volume!)
        float rMix = max(uRainMix, uStormMix);
        float isStorm = uStormMix;
        float dens = mix(4.6, 9.6, layer) * mix(1.0, 1.38, isStorm);
        float speed = mix(5.8, 9.2, layer) * mix(1.0, 1.55, isStorm);
        float slant = (0.58 + layer * 0.18) + isStorm * 1.95;
        vec2 p = vec2(vPos.z * dens + vPos.y * slant, vPos.y * mix(0.24, 0.42, layer) + uTime * speed);
        vec2 cell = floor(p);
        vec2 f = fract(p);
        float h = hash12(cell + layer * 31.7);
        float offX = (hash12(cell + 11.3) - 0.5) * 0.62;
        float dx = abs(f.x - 0.5 - offX);
        float streakW = mix(0.022, 0.040, layer) * mix(1.0, 1.24, isStorm);
        float line = smoothstep(streakW, streakW * 0.12, dx) * smoothstep(0.04, 0.22, f.y) * smoothstep(0.96, 0.45, f.y);
        // Rain activates ~36-42% of cells; Storm activates ~70-76% of cells (~2x volume!)
        float rainThresh = mix(0.64, 0.58, layer) - isStorm * 0.34;
        float rainOn = step(rainThresh, h);
        float a = line * rainOn * rMix * mix(0.46, 0.22, layer) * mix(1.0, 1.35, isStorm);
        vec3 rCol = mix(vec3(0.44, 0.54, 0.70), vec3(0.84, 0.90, 0.98), uDayMix);
        rCol += vec3(0.32, 0.22, 0.10) * smoothstep(1.8, -1.5, vPos.y) * nightAmt;
        rCol += vec3(0.65, 0.74, 0.95) * lightning;
        col = rCol;
        alpha = max(alpha, a);
      }

      if (fogAmt > 0.05) {
        // v130 Pass 3: Layered 3D rolling fog/mist banks drifting smoothly across the street canyon
        float drift = uTime * mix(0.22, 0.09, layer);
        vec2 fUv = vec2(vPos.z * mix(0.14, 0.07, layer) - drift, vPos.y * mix(0.26, 0.15, layer) + layer * 3.1);
        float wisps = vnoise2(fUv * 1.35 + vec2(layer * 4.7, 1.3)) * 0.65 + vnoise2(fUv * 2.85 - vec2(drift * 0.6, layer * 2.1)) * 0.35;
        float lowBand = smoothstep(5.5, -2.5, vPos.y);
        float bank = smoothstep(0.30, 0.76, wisps) * (0.42 + 0.58 * lowBand);
        float a = bank * fogAmt * mix(0.16, 0.34, layer);
        vec3 mCol = mix(vec3(0.14, 0.18, 0.24), vec3(0.80, 0.85, 0.90), uDayMix);
        mCol += vec3(0.34, 0.23, 0.10) * smoothstep(0.8, -3.2, vPos.y) * max(nightAmt, 0.35);
        col = (alpha > 0.01) ? mix(col, mCol, a / max(0.01, alpha + a)) : mCol;
        alpha = clamp(alpha + a, 0.0, 0.78);
      }

      if (uSnowMix > 0.05) {
        // Soft multi-scale gently swaying 3D snowflakes
        float dens = mix(4.6, 9.4, layer);
        float fallSp = mix(0.75, 1.35, layer);
        float sway = sin(uTime * (0.85 + layer * 0.35) + vPos.y * 1.6 + layer * 5.0) * 0.24;
        vec2 p = vec2((vPos.z + sway) * dens, vPos.y * dens + uTime * fallSp);
        vec2 cell = floor(p);
        vec2 f = fract(p) - 0.5;
        float h = hash12(cell + layer * 47.1);
        if (h > mix(0.50, 0.38, layer)) {
          vec2 jitter = (vec2(hash12(cell + 5.7), hash12(cell + 19.3)) - 0.5) * 0.56;
          float d = length(f - jitter);
          float rad = mix(0.085, 0.135, hash12(cell + 29.1)) * mix(0.95, 0.72, layer);
          float flake = smoothstep(rad, rad * 0.22, d);
          float a = flake * uSnowMix * mix(0.86, 0.46, layer);
          vec3 sCol = mix(vec3(0.56, 0.64, 0.78), vec3(0.98, 0.99, 1.0), 0.32 + 0.68 * uDayMix);
          col = sCol;
          alpha = max(alpha, a);
        }
      }

      if (alpha < 0.015) discard;
      fragColor = vec4(col, clamp(alpha, 0.0, 0.92));
      return;
    }

  }


  // v131cp15: weather program only shades MAT 20 (pane raindrops) and MAT 18 (rain/snow/fog curtains).
  fragColor = vec4(0.0);
}
`;


// v131cp14: FRAG_SRC stays exported as the interior source so cat-3d.js V2.4 MAT 9 patch keeps applying unchanged.
const FRAG_SRC = FRAG_INT_SRC;



const BAKE_STATIC_VERT_SRC = `#version 300 es
precision highp float;
out vec2 vBakeUv;
void main() {
  vec2 p = vec2((gl_VertexID == 1) ? 3.0 : -1.0, (gl_VertexID == 2) ? 3.0 : -1.0);
  vBakeUv = p * 0.5 + 0.5;
  gl_Position = vec4(p, 0.0, 1.0);
}
`;

const BAKE_STATIC_FRAG_SRC = `#version 300 es
precision highp float;
in vec2 vBakeUv;
uniform int uBakeLayer;
layout(location = 0) out vec4 outAlbedo;
layout(location = 1) out vec2 outNorm;

// --- Hash & Noise ---
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float vnoise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash12(i);
  float b = hash12(i + vec2(1.0, 0.0));
  float c = hash12(i + vec2(0.0, 1.0));
  float d = hash12(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm2(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 3; i++) {
    v += a * vnoise2(p);
    p = rot * p * 2.04 + vec2(17.1, 31.7);
    a *= 0.5;
  }
  return v;
}


// --- Crisp Multi-Scale Plaster, Hairline Cracks & Jagged Exposed Brick ---
void evalPlasterAndBrick(vec3 pos, vec3 N0, vec2 wallUv, float patchMode, out vec3 albedo, out float rough, out vec3 N) {
  vec3 T = abs(N0.y) > 0.9 ? vec3(1.0, 0.0, 0.0) : normalize(cross(vec3(0.0, 1.0, 0.0), N0));
  vec3 B = normalize(cross(N0, T));

  // Crisp multi-scale plaster grit + trowel texture (NO blurry low-freq brown clouds!)
  vec2 wWarp = vec2(fbm2(wallUv * 1.15 + vec2(1.4, 5.2)), fbm2(wallUv * 1.15 + vec2(6.8, 2.1)));
  float nStain = fbm2(wallUv * 0.95 + wWarp * 0.55);
  float nTrowel = fbm2(wallUv * 6.5 + vec2(2.7, 8.3));
  float nGrit = vnoise2(wallUv * 48.0);
  float nMicro = vnoise2(wallUv * 115.0);

  // Warm gritty sepia/ochre/cream plaster palette matching the demo, but CRISP
  vec3 plasterClean = vec3(0.78, 0.67, 0.49);
  vec3 plasterAged  = vec3(0.60, 0.47, 0.32);
  vec3 plasterDamp  = vec3(0.36, 0.25, 0.16);

  // Sharp, well-defined damp stain islands with crisp mineral tide rings (not blurry clouds!)
  float stainMask = smoothstep(0.54, 0.58, nStain);
  float tideRing = exp(-pow((nStain - 0.56) * 42.0, 2.0));

  vec3 pCol = mix(plasterClean, plasterAged, smoothstep(0.34, 0.55, nStain) * 0.72 + (nTrowel - 0.5) * 0.25);
  pCol = mix(pCol, plasterDamp, stainMask * 0.74);
  pCol *= (1.0 - tideRing * 0.26);
  // Crisp sand/plaster grain micro-contrast
  pCol *= (0.90 + 0.12 * nGrit + 0.08 * nMicro);

  // Sharp hairline structural plaster cracks (sparse, crisp dark fissures!)
  float cField = fbm2(wallUv * 2.6 + vec2(11.2, 4.7));
  float cRegion = smoothstep(0.56, 0.72, fbm2(wallUv * 0.85 + vec2(3.3, 9.1)));
  float crackLine = smoothstep(0.012, 0.002, abs(cField - 0.50)) * cRegion;
  pCol *= (1.0 - crackLine * 0.58);

  // Subtle vertical grime/water streaks on walls; crisp aged ceiling plaster
  if (abs(N0.y) < 0.5) {
    float drip = smoothstep(0.74, 0.94, vnoise2(vec2(wallUv.x * 16.0, pos.y * 1.8)));
    pCol *= (1.0 - drip * 0.12 * smoothstep(0.5, 2.6, pos.y));
  } else {
    // Ceiling: finer aged sepia plaster — tone down oversized blotches, keep grit + subtle damp rings
    vec3 fineCeil = mix(plasterClean, plasterAged, 0.30 + (nTrowel - 0.5) * 0.38 + (nGrit - 0.5) * 0.18);
    float ceilDamp = smoothstep(0.60, 0.70, nStain);
    fineCeil = mix(fineCeil, plasterDamp, ceilDamp * 0.34);
    float ceilRing = exp(-pow((nStain - 0.62) * 36.0, 2.0));
    fineCeil *= (1.0 - ceilRing * 0.16);
    fineCeil *= (0.90 + 0.12 * nGrit + 0.08 * nMicro);
    pCol = fineCeil * vec3(0.93, 0.86, 0.75);
  }

  // Baseboard & crown grime gradient
  float lowGrime = smoothstep(0.36, 0.08, pos.y);
  float highGrime = smoothstep(2.68, 3.0, pos.y);
  pCol *= (1.0 - lowGrime * 0.24 - highGrime * 0.18);

  // Crisp trowel + sand-grit normal perturbation
  float eps = 0.008;
  float h0 = nTrowel * 0.45 + nGrit * 0.35 + nMicro * 0.20 - crackLine * 0.65;
  float hx = fbm2((wallUv + vec2(eps, 0.0)) * 6.5 + vec2(2.7, 8.3)) * 0.45 + vnoise2((wallUv + vec2(eps, 0.0)) * 48.0) * 0.35;
  float hy = fbm2((wallUv + vec2(0.0, eps)) * 6.5 + vec2(2.7, 8.3)) * 0.45 + vnoise2((wallUv + vec2(0.0, eps)) * 48.0) * 0.35;
  vec3 Nplaster = normalize(N0 + T * ((h0 - hx) * 1.65) + B * ((h0 - hy) * 1.65));

  albedo = pCol;
  rough = clamp(0.84 - stainMask * 0.08 + (nGrit - 0.5) * 0.18, 0.60, 0.96);
  N = Nplaster;

  // JAGGED, LAYERED-PEELING-PAINT EXPOSED BRICK PATCHES
  if (patchMode > 0.5 && abs(N0.y) < 0.5) {
    float j1 = fbm2(vec2(wallUv.x * 1.4, pos.y * 2.2) + vec2(4.1, 2.7)) - 0.5;
    float j2 = fbm2(vec2(wallUv.x * 4.8, pos.y * 6.8) + vec2(9.3, 1.4)) - 0.5;
    float j3 = vnoise2(vec2(wallUv.x * 18.0, pos.y * 22.0)) - 0.5;
    float jagged = j1 * 0.52 + j2 * 0.24 + j3 * 0.09;

    float dPatch = 99.0;
    float wrapBlend = 0.0;   // Pass 10: left-of-door brick patch wrapping around the back-left corner
    float sWrap = pos.x;     // continuous horizontal wall coordinate (arc length across the corner)
    if (patchMode < 1.5) {
      vec2 q1 = (pos.xy - vec2(0.56, 2.30)) * vec2(1.15, 2.25);
      float d1 = mix(max(abs(q1.x), abs(q1.y)), length(q1), 0.45) + jagged;
      vec2 q2 = (pos.xy - vec2(-0.68, 1.12)) * vec2(1.35, 1.05);
      float d2 = mix(max(abs(q2.x), abs(q2.y)), length(q2), 0.45) + jagged;
      dPatch = min(d1, d2);
      wrapBlend = 1.0;
    } else if (patchMode < 2.5) {
      vec2 q1 = (vec2(wallUv.x, pos.y) - vec2(0.58, 0.78)) * vec2(0.95, 1.30);
      dPatch = mix(max(abs(q1.x), abs(q1.y)), length(q1), 0.40) + jagged;
      // Pass 10: continue the left-of-door patch (patchMode 1, q2) past the corner seam at x = -0.85
      // onto the back-left chamfer, using arc length from the seam so the torn-plaster edge stays organic.
      float chamLenBL = 1.6970563; // hypot(XW - XB, ZB - ZCH) = hypot(1.2, 1.2)
      sWrap = -0.85 - (chamLenBL - wallUv.x);
      vec2 q2w = (vec2(sWrap, pos.y) - vec2(-0.68, 1.12)) * vec2(1.35, 1.05);
      float d2w = mix(max(abs(q2w.x), abs(q2w.y)), length(q2w), 0.45) + jagged;
      // only continue it a natural bit past the seam; never bleed into the chamfer's own patch
      d2w += smoothstep(0.22, 0.40, chamLenBL - wallUv.x) * 2.0;
      wrapBlend = step(d2w, dPatch);
      dPatch = min(dPatch, d2w);
    } else if (patchMode < 3.5) {
      vec2 q1 = (vec2(wallUv.x, pos.y) - vec2(0.92, 1.32)) * vec2(0.85, 0.92);
      dPatch = mix(max(abs(q1.x), abs(q1.y)), length(q1), 0.40) + jagged;
    } else {
      vec2 q1 = (vec2(pos.z, pos.y) - vec2(3.15, 0.62)) * vec2(0.85, 1.35);
      vec2 q2 = (vec2(pos.z, pos.y) - vec2(1.85, 1.85)) * vec2(0.95, 1.15);
      dPatch = min(
        mix(max(abs(q1.x), abs(q1.y)), length(q1), 0.40),
        mix(max(abs(q2.x), abs(q2.y)), length(q2), 0.40)
      ) + jagged;
    }

    float edgeDist = dPatch - 0.36;

    // Layered flaking paint + raw gray-tan gypsum undercoat rim around the exposed brick!
    if (edgeDist > 0.0 && edgeDist < 0.065) {
      float undercoat = smoothstep(0.065, 0.022, edgeDist);
      float flakeEdge = smoothstep(0.024, 0.002, edgeDist);
      vec3 oldPaintLayer = vec3(0.54, 0.46, 0.36) * (0.85 + 0.3 * nGrit);
      vec3 rawGypsum = vec3(0.74, 0.68, 0.58) * (0.85 + 0.3 * nMicro);
      albedo = mix(albedo, oldPaintLayer, undercoat * 0.65);
      albedo = mix(albedo, rawGypsum, flakeEdge * 0.72);
      // Dark crack line right where top paint peels away from undercoat
      float peelLine = exp(-pow((edgeDist - 0.030) * 90.0, 2.0));
      albedo *= (1.0 - peelLine * 0.38);
      N = normalize(N + T * ((flakeEdge - 0.3) * 0.65));
    }

    if (edgeDist < 0.010) {
      // wrapped continuation uses the back wall's own brick coordinate (wallUv.x = pos.x + 0.85) for aligned courses & joints
      float bU = mix(wallUv.x, sWrap + 0.85, wrapBlend * step(1.5, patchMode) * step(patchMode, 2.5));
      vec2 bCoord = vec2(bU / 0.21, pos.y / 0.072);
      float row = floor(bCoord.y);
      bCoord.x += mod(row, 2.0) * 0.5;
      vec2 bId = floor(bCoord);
      vec2 bF = fract(bCoord);

      float jx = (vnoise2(bCoord * 3.1) - 0.5) * 0.04;
      float jy = (vnoise2(bCoord * 3.7 + 9.2) - 0.5) * 0.06;
      vec2 fJ = bF + vec2(jx, jy);

      vec2 bFw = fwidth(bCoord);
      float mX = smoothstep(0.0, max(0.065, bFw.x * 1.4), fJ.x) * smoothstep(1.0, 1.0 - max(0.065, bFw.x * 1.4), fJ.x);
      float mY = smoothstep(0.0, max(0.13, bFw.y * 1.4), fJ.y) * smoothstep(1.0, 1.0 - max(0.13, bFw.y * 1.4), fJ.y);
      float brickMask = mX * mY;

      float rSeed = hash12(bId + vec2(13.7, 5.3));
      float rSeed2 = hash12(bId * 1.7 + vec2(2.1, 19.4));
      vec3 bCol1 = vec3(0.54, 0.20, 0.11);
      vec3 bCol2 = vec3(0.72, 0.31, 0.16);
      vec3 bCol3 = vec3(0.36, 0.15, 0.09);
      vec3 bCol = mix(bCol1, bCol2, rSeed);
      bCol = mix(bCol, bCol3, smoothstep(0.62, 1.0, rSeed2) * 0.72);

      float pit = fbm2(wallUv * 22.0 + bId * 3.1);
      bCol *= (0.70 + 0.48 * pit);
      float dust = smoothstep(0.62, 0.88, fbm2(wallUv * 7.5 + 4.1));
      bCol = mix(bCol, vec3(0.60, 0.50, 0.39), dust * 0.35);

      vec3 mortarCol = vec3(0.17, 0.13, 0.10) * (0.85 + 0.3 * nGrit);
      vec3 brickAlbedo = mix(mortarCol, bCol, brickMask);

      float gx = (fJ.x < 0.14 ? -1.0 : (fJ.x > 0.86 ? 1.0 : 0.0)) * (1.0 - mX * 0.85);
      float gy = (fJ.y < 0.22 ? -1.0 : (fJ.y > 0.78 ? 1.0 : 0.0)) * (1.0 - mY * 0.85);
      float pitDx = (vnoise2((wallUv + vec2(0.008, 0.0)) * 32.0) - vnoise2(wallUv * 32.0)) * 2.4;
      float pitDy = (vnoise2((wallUv + vec2(0.0, 0.008)) * 32.0) - vnoise2(wallUv * 32.0)) * 2.4;
      vec3 Nbrick = normalize(N0 + T * (gx * 0.72 + pitDx) + B * (gy * 0.72 + pitDy));

      float recessShadow = smoothstep(-0.085, 0.008, edgeDist);
      brickAlbedo *= (1.0 - recessShadow * 0.68);

      float blend = smoothstep(0.010, -0.010, edgeDist);
      albedo = mix(albedo, brickAlbedo, blend);
      rough = mix(rough, mix(0.95, 0.76, brickMask), blend);
      N = normalize(mix(N, Nbrick, blend));
    }
  }
}

// --- Analytically Anti-Aliased Beveled Floor Tiles (ZERO stairstepping, organic chips & scuffs!) ---
void evalFloorTiles(vec3 pos, vec3 N0, out vec3 albedo, out float rough, out vec3 N) {
  float tileSize = 0.36;
  vec2 tc = pos.xz / tileSize;
  vec2 tId = floor(tc);
  vec2 tF = fract(tc);

  // Analytic screen-space anti-aliasing via fwidth() so far grout lines NEVER alias/stairstep!
  vec2 fw = fwidth(tc);
  float gW = 0.038;
  vec2 aa = max(vec2(0.012), fw * 1.35);
  float gx = smoothstep(gW - aa.x, gW + aa.x, tF.x) * smoothstep(1.0 - gW + aa.x, 1.0 - gW - aa.x, tF.x);
  float gy = smoothstep(gW - aa.y, gW + aa.y, tF.y) * smoothstep(1.0 - gW + aa.y, 1.0 - gW - aa.y, tF.y);
  float tileMask = gx * gy;

  // Per-tile warm stone-tan variation + subtle wear
  float hTile = hash12(tId + vec2(4.7, 9.1));
  float hTile2 = hash12(tId * 2.3 + vec2(11.3, 2.7));
  vec3 tClean = vec3(0.66, 0.56, 0.42);
  vec3 tWarm  = vec3(0.54, 0.44, 0.31);
  vec3 tDirty = vec3(0.36, 0.28, 0.19);

  vec3 tileCol = mix(tClean, tWarm, hTile);
  float grime = fbm2(pos.xz * 1.55 + vec2(2.3, 5.1));
  tileCol = mix(tileCol, tDirty, smoothstep(0.36, 0.78, grime) * 0.52);

  // Organic corner tile chips on ~22% of tiles (replaces repetitive squiggle cracks!)
  float chipSeed = hash12(tId + vec2(31.2, 17.8));
  float chipMask = 0.0;
  if (chipSeed > 0.78) {
    vec2 corner = vec2(step(0.5, hash12(tId + 1.3)), step(0.5, hash12(tId + 7.9)));
    float dCorner = length(tF - corner) + (vnoise2(pos.xz * 26.0) - 0.5) * 0.08;
    chipMask = smoothstep(0.16, 0.11, dCorner) * tileMask;
    tileCol = mix(tileCol, vec3(0.26, 0.21, 0.16), chipMask * 0.78);
  }

  // Subtle heel scuffs & dust accumulation near walls/baseboards
  float scuff = smoothstep(0.68, 0.88, vnoise2(pos.xz * vec2(7.5, 19.0) + grime * 2.0));
  tileCol *= (1.0 - scuff * 0.16);
  float stoneFine = vnoise2(pos.xz * 34.0);
  tileCol *= (0.91 + 0.18 * stoneFine);

  // Wall-seam dust & grime along baseboards
  float wallDist = min(2.05 - abs(pos.x), min(5.45 - pos.z, 6.30 - (abs(pos.x) + pos.z)));
  float edgeDust = smoothstep(0.38, 0.0, wallDist);
  tileCol = mix(tileCol, vec3(0.24, 0.19, 0.14), edgeDust * 0.42);

  vec3 groutCol = vec3(0.11, 0.085, 0.062);
  albedo = mix(groutCol, tileCol, tileMask);

  // Realistic roughness: worn satin-glossy center catching bulb/window specular, matte scuffs/chips/dust/grout
  float tileRough = clamp(0.20 + grime * 0.30 + scuff * 0.28 + chipMask * 0.45 + edgeDust * 0.35 + hTile2 * 0.10, 0.16, 0.90);
  rough = mix(0.96, tileRough, tileMask);

  // Distance-attenuated 3D beveled tile edges (clean up close, zero aliasing far away!)
  float bevFade = clamp(1.0 - max(fw.x, fw.y) * 4.5, 0.0, 1.0);
  float bev = 0.09;
  float nx = (tF.x < bev ? -(1.0 - tF.x / bev) : (tF.x > 1.0 - bev ? (tF.x - (1.0 - bev)) / bev : 0.0)) * bevFade;
  float nz = (tF.y < bev ? -(1.0 - tF.y / bev) : (tF.y > 1.0 - bev ? (tF.y - (1.0 - bev)) / bev : 0.0)) * bevFade;
  float mDx = (vnoise2((pos.xz + vec2(0.01, 0.0)) * 28.0) - vnoise2(pos.xz * 28.0)) * 0.45 * bevFade;
  float mDz = (vnoise2((pos.xz + vec2(0.0, 0.01)) * 28.0) - vnoise2(pos.xz * 28.0)) * 0.45 * bevFade;
  N = normalize(vec3(nx * 0.38 + mDx, 1.0, nz * 0.38 + mDz));
}


void main() {
  vec3 albedo = vec3(0.5);
  float rough = 0.8;
  vec3 N = vec3(0.0, 1.0, 0.0);

  if (uBakeLayer == 6) {
    vec3 pos = vec3(vBakeUv.y * 4.10 - 2.05, 0.0, vBakeUv.x * 5.45);
    evalFloorTiles(pos, vec3(0.0, 1.0, 0.0), albedo, rough, N);
    outAlbedo = vec4(albedo, rough);
    outNorm = vec2(N.x, N.z) * 0.5 + 0.5;
    return;
  }

  vec3 pos = vec3(0.0);
  vec3 N0 = vec3(1.0, 0.0, 0.0);
  vec2 wallUv = vec2(0.0);
  float patchMode = 0.0;

  if (uBakeLayer == 0) {
    wallUv = vec2(vBakeUv.y * 4.10, vBakeUv.x * 5.45);
    pos = vec3(wallUv.x - 2.05, 3.00, wallUv.y);
    N0 = vec3(0.0, -1.0, 0.0);
    patchMode = 0.0;
  } else if (uBakeLayer == 1) {
    wallUv = vBakeUv * vec2(1.70, 3.00);
    pos = vec3(wallUv.x - 0.85, wallUv.y, 5.45);
    N0 = vec3(0.0, 0.0, -1.0);
    patchMode = 1.0;
  } else if (uBakeLayer == 2) {
    wallUv = vBakeUv * vec2(1.6970563, 3.00);
    pos = vec3(-2.05, wallUv.y, 4.25);
    N0 = normalize(vec3(1.0, 0.0, -1.0));
    patchMode = 2.0;
  } else if (uBakeLayer == 3) {
    wallUv = vBakeUv * vec2(1.6970563, 3.00);
    pos = vec3(2.05, wallUv.y, 4.25);
    N0 = normalize(vec3(-1.0, 0.0, -1.0));
    patchMode = 3.0;
  } else if (uBakeLayer == 4) {
    wallUv = vBakeUv * vec2(4.25, 3.00);
    pos = vec3(-2.05, wallUv.y, wallUv.x);
    N0 = vec3(1.0, 0.0, 0.0);
    patchMode = 4.0;
  } else {
    wallUv = vBakeUv * vec2(4.10, 3.00);
    pos = vec3(wallUv.x - 2.05, wallUv.y, 0.0);
    N0 = vec3(0.0, 0.0, 1.0);
    patchMode = 4.0;
  }

  evalPlasterAndBrick(pos, N0, wallUv, patchMode, albedo, rough, N);
  vec3 T = abs(N0.y) > 0.9 ? vec3(1.0, 0.0, 0.0) : normalize(cross(vec3(0.0, 1.0, 0.0), N0));
  vec3 B = normalize(cross(N0, T));
  outAlbedo = vec4(albedo, rough);
  outNorm = vec2(dot(N, T), dot(N, B)) * 0.5 + 0.5;
}
`;


// v131cp11: Seamless tileable 512x512x2 wood grain + painted window-trim GPU boot bake
const BAKE_WOOD_FRAG_SRC = `#version 300 es
precision highp float;
in vec2 vBakeUv;
uniform int uBakeLayer;
layout(location = 0) out vec4 outWood;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float vnoise2Tile(vec2 uv, vec2 period) {
  vec2 p = uv * period;
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  vec2 i0 = mod(i, period);
  vec2 i1 = mod(i + 1.0, period);
  float a = hash12(vec2(i0.x, i0.y));
  float b = hash12(vec2(i1.x, i0.y));
  float c = hash12(vec2(i0.x, i1.y));
  float d = hash12(vec2(i1.x, i1.y));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm2Tile(vec2 uv, vec2 period, vec2 seed) {
  float v = 0.0;
  float a = 0.5;
  vec2 per = period;
  for (int k = 0; k < 3; k++) {
    v += a * vnoise2Tile(uv + seed * float(k + 1) * 0.137, per);
    per *= 2.0;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = vBakeUv;
  if (uBakeLayer == 0) {
    // Layer 0: Standard wood (plankMode 0 & 1)
    float grain = fbm2Tile(uv, vec2(28.0, 3.0), vec2(0.11, 0.23));
    float rings = sin(uv.x * 43.982297 + grain * 6.5) * 0.5 + 0.5;
    float fine = vnoise2Tile(uv, vec2(96.0, 16.0));
    float pCoord = uv.x * 6.0;
    float pId = floor(pCoord);
    float pF = fract(pCoord);
    float plankTint = 0.86 + 0.28 * hash12(vec2(pId, 3.7));
    float seam = 1.0 - smoothstep(0.0, 0.055, pF) * smoothstep(1.0, 0.945, pF);
    outWood = vec4(rings, fine, seam, clamp((plankTint - 0.80) / 0.40, 0.0, 1.0));
  } else {
    // Layer 1: Weathered painted-wood window trim (plankMode 2, 1m x 1m tile)
    float hiGrain = fbm2Tile(uv, vec2(38.0, 8.0), vec2(0.17, 0.31));
    float fineFib = vnoise2Tile(uv, vec2(164.0, 28.0));
    float paintRings = sin(uv.x * 56.548668 + hiGrain * 5.2) * 0.5 + 0.5;
    float edgeChipNoise = fbm2Tile(uv, vec2(19.0, 19.0), vec2(0.31, 0.74));
    float grimeNoise = fbm2Tile(uv, vec2(10.0, 10.0), vec2(0.17, 0.42));
    outWood = vec4(paintRings, fineFib, edgeChipNoise, grimeNoise);
  }
}
`;


// Stage B: Gritty hallway shader (stained beige-green plaster, worn linoleum, live sky/cloud/sun/moon/rain high windows, window light patches, DTB brass plaque)
const FRAG_HALL_SRC = `#version 300 es
precision highp float;

in vec3 vPos;
in vec3 vNorm;
in vec2 vUv;
in float vMat;
in vec4 vExtra;

uniform vec3 uCamPos;
uniform float uTime;
uniform float uDayMix;
uniform float uDuskMix;
uniform float uPowerOn;
uniform float uRainMix;
uniform float uSnowMix;
uniform float uStormMix;
uniform float uFogMix;
uniform float uLightning;
uniform float uLightningSeed;
uniform vec3 uSunDir;
uniform vec3 uMoonDir;
uniform sampler2D uTexPlaque;

out vec4 fragColor;

float hHash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float hNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hHash12(i);
  float b = hHash12(i + vec2(1.0, 0.0));
  float c = hHash12(i + vec2(0.0, 1.0));
  float d = hHash12(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float hFbm(vec2 p) {
  return 0.56 * hNoise(p) + 0.28 * hNoise(p * 2.13 + vec2(17.1, 9.4)) + 0.16 * hNoise(p * 4.47 + vec2(3.7, 29.2));
}

// Compute shaped daylight / moonlight patch from an east-facing (+X) high window at x = 6.80
float eastWindowBeam(vec3 p, vec3 N, vec3 lightDir, float z0, float z1) {
  if (lightDir.x < 0.08 || lightDir.y < 0.03) return 0.0;
  float dx = 6.80 - p.x;
  if (dx < 0.02 || dx > 6.5) return 0.0;
  float t = dx / lightDir.x;
  float wy = p.y + lightDir.y * t;
  float wz = p.z + lightDir.z * t;
  float mY = smoothstep(2.00, 2.09, wy) * smoothstep(2.56, 2.47, wy);
  float mZ = smoothstep(z0 - 0.04, z0 + 0.08, wz) * smoothstep(z1 + 0.04, z1 - 0.08, wz);
  float ndl = max(dot(N, lightDir), 0.0);
  return mY * mZ * ndl * exp(-dx * 0.14);
}

void main() {
  vec3 N = normalize(vNorm);
  vec3 V = normalize(uCamPos - vPos);
  int m = int(vMat + 0.5);

  vec3 baseCol = vExtra.rgb;
  float rough = 0.85;
  float specAmt = 0.06;
  vec3 emissive = vec3(0.0);

  if (m == 5) {
    // Stage B High Window Clear Glass: live sky, clouds, weather, lightning, raindrops;
    // sun & moon ONLY in east-facing (+X) windows (vExtra.x > 0.5: win_se, win_ne).
    vec3 dir = normalize(vPos - uCamPos);
    float elev = clamp(dir.y, -0.25, 0.99);
    float eastWin = step(0.5, vExtra.x);
    float stormCloud = clamp(max(max(uRainMix * 0.72, uFogMix * 0.78), max(uSnowMix * 0.75, uStormMix * 0.96)), 0.0, 1.0);

    // Sky gradient matching apartment exterior
    vec3 dayHor = vec3(0.62, 0.77, 0.92), dayZen = vec3(0.24, 0.46, 0.78);
    vec3 duskHor = vec3(0.94, 0.48, 0.24), duskZen = vec3(0.20, 0.16, 0.36);
    vec3 niteHor = vec3(0.055, 0.075, 0.135), niteZen = vec3(0.015, 0.022, 0.045);
    float gT = pow(clamp(elev * 1.45 + 0.12, 0.0, 1.0), 0.72);
    vec3 skyDay = mix(dayHor, dayZen, gT);
    vec3 skyDusk = mix(duskHor, duskZen, gT);
    vec3 skyNite = mix(niteHor, niteZen, gT);
    vec3 col = mix(skyNite, skyDay, clamp(uDayMix, 0.0, 1.0));
    col = mix(col, skyDusk, clamp(uDuskMix, 0.0, 1.0) * 0.80);
    // Stormy overcast darkening
    vec3 ovCol = mix(vec3(0.03, 0.038, 0.052), vec3(0.32, 0.36, 0.42), clamp(uDayMix, 0.0, 1.0));
    col = mix(col, ovCol, stormCloud * 0.85);

    // Sun & Moon discs ONLY on east-facing (+X) windows (same orientation as apartment window)
    if (eastWin > 0.5) {
      vec3 sDir = normalize(uSunDir);
      vec3 mDir = normalize(uMoonDir.x > 0.05 ? uMoonDir : vec3(0.76, 0.56, -0.18));
      // Sun disc + warm halo by day/dusk (blocked by heavy storm clouds)
      float sunVis = clamp(uDayMix + uDuskMix * 0.8, 0.0, 1.0) * (1.0 - stormCloud * 0.92);
      if (sunVis > 0.01) {
        float cosS = dot(dir, sDir);
        float sunGlow = pow(max(cosS, 0.0), 18.0) * 0.75 + pow(max(cosS, 0.0), 180.0) * 2.2;
        float sunDisc = smoothstep(0.9965, 0.9988, cosS);
        vec3 sCol = mix(vec3(1.0, 0.95, 0.82), vec3(1.0, 0.62, 0.28), uDuskMix);
        col += sCol * (sunGlow + sunDisc * 3.0) * sunVis;
      }
      // Moon disc + silver halo at night (blocked by storm clouds)
      float moonVis = (1.0 - smoothstep(0.18, 0.52, uDayMix)) * (1.0 - stormCloud * 0.92);
      if (moonVis > 0.01) {
        float cosM = dot(dir, mDir);
        float moonHalo = pow(max(cosM, 0.0), 28.0) * 0.55 + pow(max(cosM, 0.0), 160.0) * 0.85;
        float moonDisc = smoothstep(0.9972, 0.9989, cosM);
        col += vec3(0.76, 0.84, 0.98) * moonHalo * moonVis;
        col = mix(col, vec3(0.92, 0.95, 1.0), moonDisc * moonVis);
      }
    }

    // Drifting multi-layer clouds matching apartment weather
    vec2 cProj = dir.zy / max(elev + 0.22, 0.14);
    float c1 = hFbm(cProj * vec2(0.9, 1.2) + vec2(uTime * 0.014, 0.0));
    float c2 = hFbm(cProj * vec2(2.0, 2.4) + vec2(uTime * 0.026 + 4.3, 1.7));
    float cNoise = c1 * 0.66 + c2 * 0.34;
    float cMask = mix(smoothstep(0.48, 0.74, cNoise) * mix(0.36, 0.72, uDayMix), smoothstep(0.24, 0.72, cNoise) * 0.92, stormCloud);
    float cTop = smoothstep(0.40, 0.78, c2);
    vec3 clDay = mix(vec3(0.68, 0.74, 0.84), vec3(1.00, 0.98, 0.94), cTop);
    vec3 clDusk = mix(vec3(0.42, 0.28, 0.40), vec3(1.02, 0.60, 0.36), cTop);
    vec3 clNite = mix(vec3(0.035, 0.05, 0.095), vec3(0.14, 0.20, 0.32), cTop);
    vec3 clCol = mix(clNite, clDay, clamp(uDayMix, 0.0, 1.0));
    clCol = mix(clCol, clDusk, clamp(uDuskMix, 0.0, 1.0) * 0.72);
    if (stormCloud > 0.01) {
      vec3 stCol = mix(vec3(0.10, 0.12, 0.16), vec3(0.26, 0.29, 0.35), cTop) * (0.18 + 0.82 * uDayMix);
      clCol = mix(clCol, stCol, stormCloud * 0.88);
    }
    col = mix(col, clCol, clamp(cMask, 0.0, 0.94));

    // Synced storm lightning sky flash
    col += vec3(0.68, 0.80, 1.0) * uLightning * 1.15;

    // Cheap procedural raindrops on clear glass when raining / storming
    if (uRainMix > 0.05) {
      vec2 gv = vUv * vec2(18.0, 9.0);
      vec2 gid = floor(gv);
      vec2 gf = fract(gv);
      float dropPhase = fract(uTime * (0.35 + 0.45 * hHash12(gid)) + hHash12(gid + 7.3));
      float dropY = 1.0 - dropPhase;
      float dropX = 0.2 + 0.6 * hHash12(gid + 3.1);
      float dDrop = length((gf - vec2(dropX, dropY)) * vec2(1.0, 0.55));
      float drop = smoothstep(0.16, 0.04, dDrop) * clamp(uRainMix, 0.0, 1.0);
      col += vec3(0.35, 0.42, 0.52) * drop * (0.35 + 0.65 * uDayMix + uLightning * 0.9);
    }

    // Subtle glass dust/vignette at recessed frame edges
    vec2 edgeV = min(vUv, 1.0 - vUv);
    float edgeDust = 1.0 - smoothstep(0.0, 0.10, min(edgeV.x, edgeV.y));
    col = mix(col, col * 0.58 + vec3(0.03), edgeDust * 0.55);

    col = col / (col + vec3(0.85)) * 1.55;
    col = pow(max(col, vec3(0.0)), vec3(1.0 / 2.1));
    fragColor = vec4(col, 1.0);
    return;
  }

  if (m == 0) {
    // Stage B Grit Pass: visibly aged, stained beige-green plaster with damp rings, drip streaks & lower scuffs
    float isCeil = step(0.5, vExtra.w);
    vec2 wp = isCeil > 0.5 ? vPos.xz : vec2(vPos.x + vPos.z, vPos.y);
    float coarse = hFbm(wp * 0.85);
    float mid = hFbm(wp * 2.8 + vec2(5.1, 11.7));
    float grit = hNoise(wp * 18.0);
    float micro = hNoise(wp * 42.0);
    // Slight warm-olive / faded-sage color variation across wall panels
    vec3 warmTint = vec3(1.06, 0.98, 0.86);
    vec3 dampTint = vec3(0.76, 0.80, 0.66);
    baseCol *= mix(dampTint, warmTint, coarse);
    baseCol *= (0.76 + 0.36 * mid) * (0.90 + 0.18 * grit) * (0.95 + 0.10 * micro);
    if (isCeil < 0.5) {
      // Lower-wall scuff band + shoe/furniture rubs
      float lowScuff = (1.0 - smoothstep(0.10, 0.82, vPos.y)) * (0.55 + 0.45 * hNoise(vec2(wp.x * 5.5, wp.y * 2.0)));
      baseCol *= mix(1.0, 0.58, lowScuff * 0.80);
      // Vertical water-leak drip streaks from ceiling
      float drip = smoothstep(0.56, 0.84, hNoise(vec2(wp.x * 4.8, wp.y * 0.35))) * smoothstep(1.45, 2.75, vPos.y);
      baseCol = mix(baseCol, baseCol * vec3(0.62, 0.58, 0.46), drip * 0.72);
      // Crisp mineral damp-stain islands
      float patchN = hFbm(wp * 1.45 + vec2(9.2, 2.3));
      float stainFill = smoothstep(0.62, 0.74, patchN);
      float stainRing = smoothstep(0.59, 0.63, patchN) * (1.0 - smoothstep(0.64, 0.69, patchN));
      baseCol = mix(baseCol, baseCol * vec3(0.70, 0.66, 0.54), stainFill * 0.65);
      baseCol *= (1.0 - stainRing * 0.28);
    } else {
      float patchC = hFbm(vPos.xz * 0.72 + vec2(4.2, 1.9));
      float ringC = smoothstep(0.58, 0.63, patchC) * (1.0 - smoothstep(0.64, 0.70, patchC));
      baseCol = mix(baseCol, baseCol * vec3(0.64, 0.59, 0.47), smoothstep(0.58, 0.82, patchC) * 0.75);
      baseCol *= (1.0 - ringC * 0.26);
    }
    rough = 0.94;
  } else if (m == 1) {
    // Stage B Grit Pass: worn, scuffed linoleum tiles with grimy grout & clearly readable floor dirt stains
    vec2 tp = vPos.xz / 0.40;
    vec2 tid = floor(tp);
    vec2 tf = fract(tp);
    vec2 fw = max(fwidth(tp), vec2(0.004));
    vec2 edge = smoothstep(vec2(0.0), fw * 1.8, tf) * smoothstep(vec2(0.0), fw * 1.8, 1.0 - tf);
    float grout = edge.x * edge.y;
    float checker = mod(tid.x + tid.y, 2.0);
    float tileVar = 0.80 + 0.32 * hHash12(tid);
    float scuff = hFbm(vPos.xz * 2.4);
    float scratches = hNoise(vPos.xz * vec2(16.0, 3.2)) * hNoise(vPos.xz * vec2(3.5, 19.0));
    if (vExtra.w > 0.5) {
      // Walkable floor dirt / oil stain mark (clearly readable gritty floor spot)
      float speck = hFbm(vPos.xz * 7.5);
      float gritS = hNoise(vPos.xz * 22.0);
      baseCol *= (0.58 + 0.52 * speck) * (0.86 + 0.28 * gritS);
      baseCol *= mix(0.45, 1.0, grout);
      rough = 0.95;
      specAmt = 0.03;
    } else {
      vec3 tileTint = mix(vec3(0.94, 0.91, 0.84), vec3(1.06, 1.03, 0.94), checker);
      baseCol *= tileTint * tileVar * (0.74 + 0.40 * scuff);
      // Darker grimy corners near grout seams + fine foot scuffs
      float edgeGrime = 1.0 - smoothstep(0.0, 0.16, min(min(tf.x, 1.0 - tf.x), min(tf.y, 1.0 - tf.y)));
      baseCol *= (1.0 - edgeGrime * 0.18 - scratches * 0.14);
      baseCol = mix(baseCol * 0.28, baseCol, grout);
      rough = 0.58 + 0.24 * scuff;
      specAmt = 0.15;
    }
  } else if (m == 2) {
    vec2 gp = abs(N.y) > 0.5 ? vPos.xz : vec2(vPos.x + vPos.z, vPos.y);
    float grain = hNoise(vec2(gp.x * 16.0, gp.y * 2.4));
    float wear = hFbm(gp * 3.2);
    baseCol *= (0.74 + 0.36 * grain) * (0.84 + 0.26 * wear);
    rough = 0.68;
    specAmt = 0.12;
  } else if (m == 3) {
    float brush = hNoise(vPos.xy * 24.0 + vPos.z * 18.0);
    baseCol *= (0.86 + 0.26 * brush);
    rough = 0.36;
    specAmt = 0.42;
  } else if (m == 4) {
    float pwr = clamp(uPowerOn, 0.0, 1.0);
    baseCol = mix(vec3(0.14, 0.13, 0.11), vec3(1.00, 0.86, 0.60), pwr);
    emissive = vec3(1.00, 0.78, 0.46) * pwr * 0.92;
  } else if (m == 6) {
    // 3D Brass "DTB" Plaque (uTexPlaque)
    vec3 pq = texture(uTexPlaque, vUv).rgb;
    baseCol = pq;
    rough = 0.32;
    specAmt = 0.45;
  }

  // Always-on dim warm steady ceiling fixtures (off during building power outage uPowerOn == 0)
  vec3 lights[9];
  lights[0] = vec3( 0.00, 2.66,  6.95);
  lights[1] = vec3(-5.90, 2.66,  9.35);
  lights[2] = vec3( 0.00, 2.66,  9.35);
  lights[3] = vec3( 5.90, 2.66,  9.35);
  lights[4] = vec3(-5.90, 2.66, 15.25);
  lights[5] = vec3( 5.90, 2.66, 15.25);
  lights[6] = vec3(-5.90, 2.66, 21.15);
  lights[7] = vec3( 0.00, 2.66, 21.15);
  lights[8] = vec3( 5.90, 2.66, 21.15);

  float pwr = clamp(uPowerOn, 0.0, 1.0);
  vec3 lit = vec3(0.0);
  if (pwr > 0.001) {
    vec3 warmCol = vec3(1.00, 0.78, 0.48);
    for (int i = 0; i < 9; i++) {
      vec3 dL = lights[i] - vPos;
      float d2 = dot(dL, dL);
      if (d2 > 54.0) continue;
      float dist = sqrt(d2);
      vec3 L = dL / max(dist, 0.001);
      float ndl = max(dot(N, L), 0.0);
      float wrap = max(0.12, ndl * 0.88 + 0.12);
      float att = 1.0 / (1.0 + 0.22 * dist + 0.11 * d2);
      lit += warmCol * (wrap * att * 0.74 * pwr);
      if (ndl > 0.0 && specAmt > 0.05) {
        vec3 H = normalize(L + V);
        float sp = pow(max(dot(N, H), 0.0), mix(12.0, 48.0, 1.0 - rough));
        lit += warmCol * (sp * specAmt * att * 0.50 * pwr);
      }
    }
  }

  // Shaped daylight & moonlight patches from the 4 high windows (consistent with apartment lighting)
  float cloudBlock = clamp(max(max(uRainMix * 0.70, uFogMix * 0.72), uStormMix * 0.96), 0.0, 1.0);
  vec3 sDir = normalize(uSunDir);
  vec3 mDir = normalize(uMoonDir.x > 0.05 ? uMoonDir : vec3(0.76, 0.56, -0.18));
  float sunBeam = eastWindowBeam(vPos, N, sDir, 8.80, 9.90) + eastWindowBeam(vPos, N, sDir, 20.60, 21.70);
  float moonBeam = eastWindowBeam(vPos, N, mDir, 8.80, 9.90) + eastWindowBeam(vPos, N, mDir, 20.60, 21.70);
  vec3 sunPatchCol = mix(vec3(1.00, 0.94, 0.82), vec3(1.00, 0.62, 0.30), clamp(uDuskMix, 0.0, 1.0));
  lit += sunPatchCol * (sunBeam * clamp(uDayMix + uDuskMix * 0.75, 0.0, 1.0) * (1.0 - cloudBlock * 0.90) * 1.15);
  lit += vec3(0.56, 0.72, 1.00) * (moonBeam * (1.0 - smoothstep(0.18, 0.55, uDayMix)) * (1.0 - cloudBlock * 0.92) * 0.62);

  // Soft localized sky-fill glow near all 4 high windows (SW, SE, NW, NE) + synced storm lightning spill
  vec3 wPos[4];
  wPos[0] = vec3(-6.70, 2.28,  9.35);
  wPos[1] = vec3( 6.70, 2.28,  9.35);
  wPos[2] = vec3(-6.70, 2.28, 21.15);
  wPos[3] = vec3( 6.70, 2.28, 21.15);
  float winProx = 0.0;
  for (int i = 0; i < 4; i++) {
    float wd2 = dot(wPos[i] - vPos, wPos[i] - vPos);
    winProx += 1.0 / (1.0 + wd2 * 0.24);
  }
  vec3 winSkyCol = mix(vec3(0.12, 0.17, 0.28), vec3(0.52, 0.60, 0.72), clamp(uDayMix, 0.0, 1.0));
  winSkyCol = mix(winSkyCol, vec3(0.68, 0.42, 0.26), clamp(uDuskMix, 0.0, 1.0) * 0.65);
  winSkyCol *= (1.0 - cloudBlock * 0.78);
  lit += winSkyCol * (winProx * 0.24);

  // Ambient + corner/height AO + darker storm night + synced lightning flash
  float ao = mix(0.64, 1.0, smoothstep(0.0, 0.35, vPos.y)) * mix(1.0, 0.76, smoothstep(2.38, 2.75, vPos.y));
  vec3 amb = mix(vec3(0.022, 0.026, 0.036), vec3(0.068, 0.066, 0.058), clamp(uDayMix, 0.0, 1.0));
  amb = mix(amb, amb * 0.22, uStormMix * (1.0 - uDayMix * 0.7));
  amb += vec3(0.028, 0.022, 0.014) * pwr;
  vec3 flash = vec3(0.58, 0.68, 0.90) * uLightning * (0.28 + 0.72 * clamp(winProx, 0.0, 1.2));

  vec3 col = baseCol * (lit + amb + flash) * ao + emissive;
  col = col / (col + vec3(0.76)) * 1.48;
  col = pow(max(col, vec3(0.0)), vec3(1.0 / 2.05));
  fragColor = vec4(col, 1.0);
}
`;

window.REAL_APT_SHADERS = { VERT_SRC, FRAG_SRC, FRAG_INT_SRC, FRAG_EXT_SRC, FRAG_HALL_SRC, FRAG_WEATHER_SRC, BAKE_STATIC_VERT_SRC, BAKE_STATIC_FRAG_SRC, BAKE_WOOD_FRAG_SRC };
})();

