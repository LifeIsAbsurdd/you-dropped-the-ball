// cp60: clear hallway window glass - crisp blue sky, defined drifting clouds, dark starry night.
// Exposes window.YDTB_HALL_WINDOW_SKY (GLSL function hallWindowSky), inserted by js/scene/hallway-shader.js.
(function () {
  "use strict";
  window.YDTB_HALL_WINDOW_SKY = `
// Undo the window branch tonemap (x/(x+0.85)*1.55, gamma 1/2.1) so authored display colors come out as written.
vec3 hwSkyLinear(vec3 d) {
  vec3 g = pow(clamp(d, 0.0, 0.985), vec3(2.1));
  vec3 k = min(g / 1.55, vec3(0.985));
  return 0.85 * k / (1.0 - k);
}
vec3 hallWindowSky() {
  vec3 dir = normalize(vPos - uCamPos);
  float elev = clamp(dir.y, -0.25, 0.99);
  float eastWin = step(0.5, vExtra.x);
  float stormCloud = clamp(max(max(uRainMix * 0.72, uFogMix * 0.78), max(uSnowMix * 0.75, uStormMix * 0.96)), 0.0, 1.0);
  float day = clamp(uDayMix, 0.0, 1.0);
  float dusk = clamp(uDuskMix, 0.0, 1.0);
  float gT = pow(clamp(elev * 1.45 + 0.12, 0.0, 1.0), 0.72);

  // Display-space sky colors: saturated blue by day, deep dark blue at night
  vec3 skyDay = mix(vec3(0.40, 0.66, 0.93), vec3(0.08, 0.30, 0.80), gT);
  vec3 skyDusk = mix(vec3(0.95, 0.50, 0.26), vec3(0.20, 0.17, 0.40), gT);
  vec3 skyNite = mix(vec3(0.030, 0.045, 0.100), vec3(0.006, 0.010, 0.030), gT);
  vec3 col = mix(skyNite, skyDay, day);
  col = mix(col, skyDusk, dusk * 0.80);
  vec3 ovCol = mix(vec3(0.05, 0.06, 0.09), vec3(0.46, 0.49, 0.54), day);
  col = mix(col, ovCol, stormCloud * 0.85);

  // Stars at night (clear weather), small sharp points
  float nightAmt = (1.0 - smoothstep(0.10, 0.40, day)) * (1.0 - dusk) * (1.0 - stormCloud);
  if (nightAmt > 0.01) {
    vec2 sp = vec2(atan(dir.z, dir.x), asin(clamp(dir.y, -1.0, 1.0))) * 38.0;
    vec2 sid = floor(sp);
    vec2 sf = fract(sp) - 0.5;
    vec2 off = (vec2(hHash12(sid), hHash12(sid + 5.7)) - 0.5) * 0.6;
    float star = step(0.93, hHash12(sid + 11.3)) * smoothstep(0.16, 0.03, length(sf - off));
    col += vec3(0.85, 0.90, 1.0) * star * nightAmt * 0.9;
  }

  // Sun & moon ONLY on east-facing (+X) windows (same orientation as apartment window)
  if (eastWin > 0.5) {
    vec3 sDir = normalize(uSunDir);
    vec3 mDir = normalize(uMoonDir.x > 0.05 ? uMoonDir : vec3(0.76, 0.56, -0.18));
    float sunVis = clamp(day + dusk * 0.8, 0.0, 1.0) * (1.0 - stormCloud * 0.92);
    if (sunVis > 0.01) {
      float cosS = dot(dir, sDir);
      float sunGlow = pow(max(cosS, 0.0), 60.0) * 0.35 + pow(max(cosS, 0.0), 400.0) * 0.8;
      float sunDisc = smoothstep(0.9965, 0.9988, cosS);
      vec3 sCol = mix(vec3(1.0, 0.96, 0.84), vec3(1.0, 0.64, 0.30), dusk);
      col += sCol * (sunGlow + sunDisc * 1.5) * sunVis;
    }
    float moonVis = (1.0 - smoothstep(0.18, 0.52, day)) * (1.0 - stormCloud * 0.92);
    if (moonVis > 0.01) {
      float cosM = dot(dir, mDir);
      float moonHalo = pow(max(cosM, 0.0), 120.0) * 0.30;
      float moonDisc = smoothstep(0.9972, 0.9989, cosM);
      col += vec3(0.70, 0.78, 0.95) * moonHalo * moonVis;
      col = mix(col, vec3(0.94, 0.96, 1.0), moonDisc * moonVis);
    }
  }

  // A few clearly defined, slowly drifting clouds (sharp edges, no haze)
  vec2 cProj = dir.zy / max(elev + 0.22, 0.14);
  float c1 = hFbm(cProj * vec2(0.9, 1.2) + vec2(uTime * 0.010, 0.0));
  float c2 = hFbm(cProj * vec2(2.0, 2.4) + vec2(uTime * 0.018 + 4.3, 1.7));
  float cNoise = c1 * 0.66 + c2 * 0.34;
  float cMask = mix(smoothstep(0.665, 0.695, cNoise), smoothstep(0.42, 0.66, cNoise) * 0.95, stormCloud);
  float cTop = smoothstep(0.665, 0.78, cNoise);
  vec3 clDay = mix(vec3(0.80, 0.85, 0.93), vec3(1.0, 1.0, 1.0), cTop);
  vec3 clDusk = mix(vec3(0.46, 0.30, 0.42), vec3(1.0, 0.62, 0.38), cTop);
  vec3 clNite = mix(vec3(0.05, 0.07, 0.13), vec3(0.16, 0.20, 0.30), cTop);
  vec3 clCol = mix(clNite, clDay, day);
  clCol = mix(clCol, clDusk, dusk * 0.72);
  if (stormCloud > 0.01) {
    vec3 stCol = mix(vec3(0.16, 0.18, 0.22), vec3(0.40, 0.43, 0.48), cTop) * (0.20 + 0.80 * day);
    clCol = mix(clCol, stCol, stormCloud * 0.88);
  }
  col = mix(col, clCol, cMask);

  // Synced storm lightning sky flash
  col += vec3(0.68, 0.80, 1.0) * uLightning * 1.15;

  // Raindrops on the glass only when raining / storming
  if (uRainMix > 0.05) {
    vec2 gv = vUv * vec2(18.0, 9.0);
    vec2 gid = floor(gv);
    vec2 gf = fract(gv);
    float dropPhase = fract(uTime * (0.35 + 0.45 * hHash12(gid)) + hHash12(gid + 7.3));
    float dropY = 1.0 - dropPhase;
    float dropX = 0.2 + 0.6 * hHash12(gid + 3.1);
    float dDrop = length((gf - vec2(dropX, dropY)) * vec2(1.0, 0.55));
    float drop = smoothstep(0.16, 0.04, dDrop) * clamp(uRainMix, 0.0, 1.0);
    col += vec3(0.35, 0.42, 0.52) * drop * (0.35 + 0.65 * day + uLightning * 0.9);
  }

  // Clear glass: one very faint diagonal reflection streak, nothing else
  float streak = 1.0 - smoothstep(0.0, 0.06, abs(vUv.x * 0.8 + vUv.y * 0.6 - 0.62));
  col = mix(col, vec3(1.0), streak * 0.05);

  return hwSkyLinear(clamp(col, 0.0, 1.0));
}
`;
})();
