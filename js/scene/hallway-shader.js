// Hallway shader FRAG_HALL_SRC (moved from js/scene/apt-shaders.js, v131 WIP cp52)
(function () {
"use strict";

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
uniform vec3 uHallLight0;
uniform vec3 uHallLight1;
uniform vec3 uHallLight2;
uniform vec3 uHallLightLevel;
uniform float uHallFixtureLevel[9];
uniform float uHallBlackout[9];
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

` + (window.YDTB_HALL_WINDOW_SKY || "vec3 hallWindowSky(){ return vec3(0.3,0.5,0.8); }") + `
` + window.YDTB_HALL_TEXTURES.GLSL + `
` + (window.YDTB_HALL_DOOR_CODED ? window.YDTB_HALL_DOOR_CODED.GLSL : "") + `
` + (window.YDTB_HALL_STORM_LIGHT ? window.YDTB_HALL_STORM_LIGHT.GLSL : "vec3 hallStormLight(vec3 n){ return vec3(0.0); }") + `
float hallBlackout(vec3 p) {
  const vec3 pos[9] = vec3[9](vec3(0.0,2.66,6.95),vec3(-5.9,2.66,9.35),vec3(0.0,2.66,9.35),vec3(5.9,2.66,9.35),vec3(-5.9,2.66,15.25),vec3(5.9,2.66,15.25),vec3(-5.9,2.66,21.15),vec3(0.0,2.66,21.15),vec3(5.9,2.66,21.15));
  float sum = 0.0, total = 0.0;
  for (int i = 0; i < 9; i++) {
    vec2 d = p.xz - pos[i].xz;
    float d2 = dot(d,d);
    float w = 1.0 / (0.25 + d2 * d2);
    sum += w * uHallBlackout[i];
    total += w;
  }
  return smoothstep(0.15, 0.65, sum / total);
}
void main() {
  vec3 N = normalize(vNorm);
  vec3 V = normalize(uCamPos - vPos);
  int m = int(vMat + 0.5);

  vec3 baseCol = vExtra.rgb;
  float rough = 0.85;
  float specAmt = 0.06;
  vec3 emissive = vec3(0.0);

` + (window.YDTB_DTB_ROOM_SHADER || "") + `
  if (m == 5) {
    // cp60: clear glass sky, clouds, stars, sun/moon, weather - see js/scene/hallway-window-sky.js
    vec3 col = hallWindowSky();
    col = col / (col + vec3(0.85)) * 1.55;
    col = pow(max(col, vec3(0.0)), vec3(1.0 / 2.1));
    fragColor = vec4(col, 1.0);
    return;
  }

  if (m == 0 && vExtra.w < 0.5 && uHallPhotoReady.x > 0.5) {
    // cp61: photo plaster; ceiling and the unloaded fallback use the original branch below
    baseCol = hallPhotoWall(vPos, N, baseCol);
    rough = 0.94;
  } else if (m == 1 && vExtra.w < 0.5 && uHallPhotoReady.y > 0.5) {
    // cp61: photo floor; cp64 walk spots are drawn by hallway-walk-tiles.js
    baseCol = hallPhotoFloor(vPos, baseCol);
    rough = 0.70;
    specAmt = 0.12;
  } else if (m == 0) {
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
    int fixture = vPos.z < 8.0 ? 0 : (vPos.z < 12.0 ? 1 + (vPos.x < -3.0 ? 0 : (vPos.x > 3.0 ? 2 : 1)) : (vPos.z < 18.0 ? (vPos.x < 0.0 ? 4 : 5) : 6 + (vPos.x < -3.0 ? 0 : (vPos.x > 3.0 ? 2 : 1))));
    float pwr = clamp(uPowerOn, 0.0, 1.0) * uHallFixtureLevel[fixture];
    baseCol = mix(vec3(0.14, 0.13, 0.11), vec3(1.00, 0.86, 0.60), pwr);
    emissive = vec3(1.00, 0.78, 0.46) * pwr * 0.92;
  } else if (m == 21) {
    hallDoorCodedMaterial(baseCol, N, rough, specAmt);
  } else if (m == 6) {
    // 3D Brass "DTB" Plaque (uTexPlaque)
    vec3 pq = texture(uTexPlaque, vUv).rgb;
    baseCol = pq;
    rough = 0.32;
    specAmt = 0.45;
  }

  // Dim, unreliable warm ceiling fixtures (off during building power outage uPowerOn == 0)
  // cp54: 3 nearest ceiling lights, chosen per draw on the CPU (js/apt/hallway-render.js)
  vec3 lights[3];
  lights[0] = uHallLight0;
  lights[1] = uHallLight1;
  lights[2] = uHallLight2;

  // cp86: per-fixture brightness comes from js/core/hall-light-flicker.js
  float pwr = clamp(uPowerOn, 0.0, 1.0);
  vec3 lit = vec3(0.0);
  if (pwr > 0.001) {
    vec3 warmCol = vec3(1.00, 0.78, 0.48);
    for (int i = 0; i < 3; i++) {
      vec3 dL = lights[i] - vPos;
      float d2 = dot(dL, dL);
      if (d2 > 54.0) continue;
      float dist = sqrt(d2);
      vec3 L = dL / max(dist, 0.001);
      float ndl = max(dot(N, L), 0.0);
      float wrap = max(0.12, ndl * 0.88 + 0.12);
      float att = 1.0 / (1.0 + 0.22 * dist + 0.11 * d2);
      lit += warmCol * (wrap * att * 0.74 * pwr * uHallLightLevel[i]);
      if (ndl > 0.0 && specAmt > 0.05) {
        vec3 H = normalize(L + V);
        float sp = pow(max(dot(N, H), 0.0), mix(12.0, 48.0, 1.0 - rough));
        lit += warmCol * (sp * specAmt * att * 0.50 * pwr * uHallLightLevel[i]);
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
  amb += vec3(0.028, 0.022, 0.014) * pwr * dot(uHallLightLevel, vec3(0.333333));
  vec3 flash = hallStormLight(N);
  // cp87: outages remove local ceiling light and ambient fill; preserve faint windows and lightning.
  float blackout = hallBlackout(vPos);
  vec3 windowLight = vec3(0.56, 0.72, 1.00) * (moonBeam * (1.0 - smoothstep(0.18, 0.55, uDayMix)) * (1.0 - cloudBlock * 0.92) * 0.62)
    + sunPatchCol * (sunBeam * clamp(uDayMix + uDuskMix * 0.75, 0.0, 1.0) * (1.0 - cloudBlock * 0.90) * 1.15)
    + winSkyCol * (winProx * 0.24);
  lit = mix(lit, windowLight * 0.65, blackout);
  amb *= mix(1.0, 0.01, blackout);
  if (m == 4) emissive *= 1.0 - blackout;

  vec3 col = baseCol * (lit + amb + flash) * ao + emissive;
  col = col / (col + vec3(0.76)) * 1.48;
  col = pow(max(col, vec3(0.0)), vec3(1.0 / 2.05));
  fragColor = vec4(col, 1.0);
}
`;

if (window.REAL_APT_SHADERS) window.REAL_APT_SHADERS.FRAG_HALL_SRC = FRAG_HALL_SRC;
})();
