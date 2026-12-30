// Eviction tent shaders (v131 WIP cp53)
(function () {
"use strict";
const TENT_VERT = `#version 300 es
precision highp float;
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNorm;
layout(location=2) in vec2 aUv;
layout(location=3) in vec3 aCol;
layout(location=4) in float aMat;

uniform mat4 uVP;
uniform mat4 uModel;
uniform mat3 uNormMat;

out vec3 vWorld;
out vec3 vNorm;
out vec2 vUv;
out vec3 vCol;
out float vMat;

void main() {
  vec4 wp = uModel * vec4(aPos, 1.0);
  vWorld = wp.xyz;
  vNorm = normalize(uNormMat * aNorm);
  vUv = aUv;
  vCol = aCol;
  vMat = aMat;
  gl_Position = uVP * wp;
}
`;

const TENT_FRAG = `#version 300 es
precision highp float;

in vec3 vWorld;
in vec3 vNorm;
in vec2 vUv;
in vec3 vCol;
in float vMat;

uniform vec3 uCamPos;
uniform vec3 uLanternPos;
uniform vec3 uLanternCol;
uniform float uTime;
uniform float uDayMix;
uniform sampler2D uAtlas;

out vec4 outColor;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) {
    v += a * noise2(p);
    p *= 2.07;
    a *= 0.5;
  }
  return v;
}

void main() {
  int mat = int(floor(vMat + 0.5));
  vec3 N = normalize(vNorm);
  vec3 V = normalize(uCamPos - vWorld);

  // Mat 6: Outdoor Sky & Forest backdrop (unlit / custom atmospheric shading)
  if (mat == 6) {
    vec3 col = vCol;
    if (vUv.y > 0.45) {
      // Sky gradient + twinkling stars at night
      float t = clamp((vUv.y - 0.45) / 0.55, 0.0, 1.0);
      vec3 nightBot = vec3(0.08, 0.14, 0.25);
      vec3 nightTop = vec3(0.03, 0.05, 0.12);
      vec3 dayBot   = vec3(0.66, 0.82, 0.90);
      vec3 dayTop   = vec3(0.32, 0.56, 0.80);
      col = mix(mix(nightBot, nightTop, t), mix(dayBot, dayTop, t), uDayMix);
      if (uDayMix < 0.75) {
        vec2 sc = floor(vUv * vec2(44.0, 56.0));
        float r = hash21(sc);
        if (r > 0.968) {
          vec2 f = fract(vUv * vec2(44.0, 56.0)) - 0.5;
          float d = length(f);
          float tw = 0.55 + 0.45 * sin(uTime * 2.3 + r * 91.0);
          float star = smoothstep(0.24, 0.02, d) * tw * (1.0 - uDayMix);
          col += vec3(0.85, 0.92, 1.0) * star * 1.15;
        }
        // Soft pale moon in upper-right window view
        float md = length((vUv - vec2(0.56, 0.80)) * vec2(1.0, 1.35));
        float moonCore = smoothstep(0.062, 0.042, md) * (1.0 - uDayMix);
        float moonHalo = smoothstep(0.20, 0.04, md) * 0.28 * (1.0 - uDayMix);
        col += vec3(0.86, 0.92, 1.0) * (moonCore + moonHalo);
      }
    } else {
      // Blocky forest pines & trail: moonlight rim at night, sunlit green in day
      float n = noise2(vWorld.xz * 2.4 + vWorld.xy * 1.7);
      vec3 nightMul = vec3(0.38, 0.52, 0.78);
      vec3 dayMul   = vec3(1.15, 1.22, 1.05);
      float rim = pow(1.0 - max(dot(N, V), 0.0), 2.0) * 0.35;
      float sun = max(dot(N, normalize(vec3(0.45, 0.82, 0.35))), 0.18);
      col = vCol * mix(nightMul, dayMul, uDayMix) * (0.65 + 0.45 * sun) * (0.88 + 0.22 * n);
      col += mix(vec3(0.18, 0.28, 0.48), vec3(0.42, 0.55, 0.62), uDayMix) * rim;
      // Subtle forest distance mist
      float fog = clamp((-vWorld.z - 2.2) / 11.0, 0.0, 0.65);
      vec3 fogCol = mix(vec3(0.07, 0.12, 0.22), vec3(0.56, 0.74, 0.84), uDayMix);
      col = mix(col, fogCol, fog);
    }
    outColor = vec4(col, 1.0);
    return;
  }

  // Mat 4: Emissive (lantern glass flame core, phone glow trim)
  if (mat == 4) {
    float flick = 0.94 + 0.06 * sin(uTime * 7.3) + 0.04 * sin(uTime * 13.7 + 1.1);
    vec3 col = vCol * flick;
    // Brighter core at center of UV
    float cd = length(vUv - 0.5) * 1.7;
    col *= (1.18 - 0.28 * clamp(cd, 0.0, 1.0));
    outColor = vec4(col, 1.0);
    return;
  }

  // Base albedo & roughness by material
  vec3 albedo = vCol;
  float rough = 0.82;
  float specStr = 0.08;
  float emissiveBoost = 0.0;

  if (mat == 0) {
    // Weathered Canvas Tent Fabric: crosshatch weave + vertical fabric folds + subtle grime near floor
    vec2 wuv = vUv * vec2(26.0, 26.0);
    float weave = (sin(wuv.x * 6.2831) * 0.5 + 0.5) * 0.045 + (sin(wuv.y * 6.2831) * 0.5 + 0.5) * 0.045;
    float fold = sin(vWorld.x * 9.5 + vWorld.z * 6.2 + fbm(vWorld.xy * 1.9) * 3.0) * 0.07;
    float mott = (fbm(vWorld.xy * 2.8 + vWorld.z * 1.7) - 0.5) * 0.16;
    float floorGrime = smoothstep(0.45, 0.0, vWorld.y) * 0.20;
    albedo = vCol * (0.94 + weave + fold + mott - floorGrime);
    rough = 0.92; specStr = 0.04;
  } else if (mat == 1) {
    // Rough Camp Wood: directional grain + knots
    float grain = sin(vUv.x * 42.0 + fbm(vUv * vec2(5.0, 16.0)) * 5.0) * 0.09;
    float fine = (noise2(vUv * vec2(18.0, 64.0)) - 0.5) * 0.08;
    albedo = vCol * (0.96 + grain + fine);
    rough = 0.78; specStr = 0.10;
  } else if (mat == 2) {
    // Quilted Sleeping Bag & Woven Groundsheet
    float qx = abs(sin(vUv.x * 18.85));
    float qy = abs(sin(vUv.y * 25.13));
    float quilt = 0.88 + 0.14 * pow(qx * qy, 0.25);
    float fabric = (noise2(vUv * 48.0) - 0.5) * 0.09;
    albedo = vCol * (quilt + fabric);
    rough = 0.88; specStr = 0.06;
  } else if (mat == 3) {
    // Aged Brass / Iron Metal
    float brushed = (noise2(vUv * vec2(40.0, 12.0)) - 0.5) * 0.10;
    albedo = vCol * (0.95 + brushed);
    rough = 0.34; specStr = 0.45;
  } else if (mat == 5) {
    // Crisp Canvas Atlas (WORK sign, Card Album cover, Phone screen)
    vec4 tex = texture(uAtlas, vUv);
    albedo = tex.rgb * vCol;
    // Detect phone screen region (bottom-right quadrant of atlas: u>0.5, v>0.5) -> emissive!
    if (vUv.x > 0.51 && vUv.y > 0.51) {
      float pulse = 0.88 + 0.12 * sin(uTime * 2.8);
      emissiveBoost = 0.82 * pulse;
      rough = 0.18; specStr = 0.35;
    } else {
      rough = 0.72; specStr = 0.12;
    }
  }

  // ---- Lighting ----
  // 1. Warm hanging lantern point light (primary hero light!)
  vec3 toL = uLanternPos - vWorld;
  float dist = length(toL);
  vec3 L = toL / max(dist, 0.001);
  float ndl = max(dot(N, L), 0.0);
  // Soft wrapped diffuse so canvas tent walls glow warmly
  float wrap = max((dot(N, L) + 0.28) / 1.28, 0.0);
  float atten = 1.0 / (0.35 + 0.38 * dist + 0.26 * dist * dist);
  vec3 lanternLight = uLanternCol * (0.72 * ndl + 0.36 * wrap) * atten * 2.35;

  // Specular highlight from lantern
  vec3 H = normalize(L + V);
  float shininess = mix(42.0, 6.0, rough);
  float spec = pow(max(dot(N, H), 0.0), shininess) * specStr * atten * 1.4;

  // 2. Window spill light (cool moonlight at night, soft daylight during day)
  vec3 winPos = vec3(0.58, 1.08, -1.60);
  vec3 toW = winPos - vWorld;
  float wDist = length(toW);
  vec3 Lw = toW / max(wDist, 0.001);
  float wNdl = max((dot(N, Lw) + 0.25) / 1.25, 0.0);
  float wAtten = 1.0 / (0.55 + 0.45 * wDist + 0.22 * wDist * wDist);
  vec3 winCol = mix(vec3(0.24, 0.40, 0.72) * 0.65, vec3(0.76, 0.88, 1.0) * 1.35, uDayMix);
  vec3 winLight = winCol * wNdl * wAtten;

  // 3. Soft ambient + corner/floor AO
  vec3 ambNight = vec3(0.11, 0.095, 0.085);
  vec3 ambDay   = vec3(0.28, 0.29, 0.27);
  float ao = 0.68 + 0.32 * smoothstep(0.0, 0.75, vWorld.y) * (1.0 - 0.18 * abs(vWorld.x));
  vec3 amb = mix(ambNight, ambDay, uDayMix) * ao;

  // 4. Phone local cyan bounce on nearby sleeping bag
  vec3 phonePos = vec3(0.22, 0.21, -0.06);
  float pDist = length(phonePos - vWorld);
  float pAtten = 1.0 / (0.04 + 2.8 * pDist + 9.0 * pDist * pDist);
  float pPulse = 0.82 + 0.18 * sin(uTime * 2.8);
  vec3 phoneBounce = vec3(0.22, 0.72, 0.92) * pAtten * 0.26 * pPulse;

  vec3 lit = albedo * (amb + lanternLight + winLight + phoneBounce) + uLanternCol * spec + albedo * emissiveBoost;

  // Gentle warm filmic tone mapping (keeps highlights rich, shadows readable)
  lit = lit / (lit + vec3(0.72));
  lit = pow(max(lit, 0.0), vec3(0.92));

  // Subtle cozy edge vignette
  outColor = vec4(lit, 1.0);
}
`;


const T = (window._YDTB_TENT = window._YDTB_TENT || {});
Object.assign(T, { TENT_VERT, TENT_FRAG });

})();
