// Hallway shader FRAG_HALL_SRC (moved from js/apt-shaders.js, v131 WIP cp52)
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

if (window.REAL_APT_SHADERS) window.REAL_APT_SHADERS.FRAG_HALL_SRC = FRAG_HALL_SRC;
})();
