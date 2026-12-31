// cp60: clear hallway window glass - crisp blue sky, defined drifting clouds, dark starry night.
// Exposes window.YDTB_HALL_WINDOW_SKY (GLSL function hallWindowSky), inserted by js/scene/hallway-shader.js.
(function () {
  "use strict";
  window.YDTB_HALL_WINDOW_SKY = (window.YDTB_HALL_WINDOW_NIGHT || "") + `
// Undo the window branch tonemap (x/(x+0.85)*1.55, gamma 1/2.1) so authored display colors come out as written.
vec3 hwSkyLinear(vec3 d) {
  vec3 g = pow(clamp(d, 0.0, 0.985), vec3(2.1));
  vec3 k = min(g / 1.55, vec3(0.985));
  return 0.85 * k / (1.0 - k);
}
float hwRainStreaks(vec2 wm, vec2 cell, vec2 seed, float rain, float storm) {
  vec2 px = max(fwidth(wm), vec2(0.0005));
  float slant = 0.12 + 0.16 * storm;
  vec2 q = vec2(wm.x + wm.y * slant, wm.y + uTime * (0.85 + 0.35 * storm));
  float column = floor(q.x / cell.x);
  q.y += hHash12(vec2(column, seed.y)) * cell.y;
  vec2 id = vec2(column, floor(q.y / cell.y));
  vec2 f = vec2(fract(q.x / cell.x), fract(q.y / cell.y));
  float rnd = hHash12(id + seed);
  float present = step(rnd, rain * mix(0.52, 0.88, storm));
  float cx = (0.28 + 0.44 * fract(rnd * 17.31)) * cell.x;
  float dx = abs(f.x * cell.x - cx);
  float width = 0.0018;
  float aa = max(px.x * 0.65, 0.0007);
  float line = 1.0 - smoothstep(width, width + aa, dx);
  line *= max(0.65, min(1.0, (width * 2.0) / (width + aa)));
  float y = f.y;
  float len = 0.40 + 0.32 * fract(rnd * 31.73);
  float body = smoothstep(0.08, 0.18, y) * (1.0 - smoothstep(0.08 + len * 0.65, 0.08 + len, y));
  return line * body * present;
}
vec3 hallWindowRain(vec3 col, float day) {
  float rain = clamp(uRainMix, 0.0, 1.0);
  float storm = clamp(uStormMix, 0.0, 1.0);
  // All four hallway windows are 1.10 x 0.52 m; the frames remove 0.042 m per edge.
  vec2 size = vec2(1.10 - 0.084, 0.52 - 0.084);
  vec2 wm = vUv * size;
  vec2 px = max(fwidth(wm), vec2(0.0005));
  vec3 rainCol = mix(vec3(0.48, 0.55, 0.67), vec3(0.88, 0.91, 0.95), day);
  rainCol = mix(rainCol, vec3(0.92, 0.95, 1.0), clamp(uLightning, 0.0, 1.0));

  float farRain = hwRainStreaks(wm, vec2(0.032, 0.13), vec2(1.0, 3.0), rain, storm);
  float nearRain = hwRainStreaks(wm + vec2(0.013, 0.041), vec2(0.047, 0.18), vec2(4.0, 9.0), rain, storm);
  float outsideRain = clamp(farRain * (0.58 + 0.16 * storm) + nearRain * (0.30 + 0.40 * storm), 0.0, 1.0);
  col = mix(col, rainCol, outsideRain * rain);

  // A sparse set of small droplets on the glass.
  vec2 dc = vec2(0.11, 0.086);
  vec2 dg = wm / dc;
  vec2 di = floor(dg);
  vec2 df = (fract(dg) - 0.5) * dc;
  float dh = hHash12(di + 19.7);
  vec2 offset = (fract(vec2(dh * 13.17, dh * 41.73)) - 0.5) * dc * 0.42;
  vec2 d = df - offset;
  float radius = 0.0032 + 0.0028 * fract(dh * 23.11);
  float shape = length(vec2(d.x, d.y * 0.78));
  float aa = max(max(px.x, px.y) * 0.65, 0.0006);
  float drop = (1.0 - smoothstep(radius - aa, radius + aa, shape)) * step(dh, rain * mix(0.38, 0.60, storm));

  // Occasional droplets trickle down, leaving a short wet trail.
  float laneW = size.x / 4.0;
  float lane = floor(wm.x / laneW);
  float lh = hHash12(vec2(lane, 31.0));
  float phase = fract(uTime * (0.13 + 0.06 * lh + 0.08 * storm) + lh);
  float moving = clamp((phase - 0.35) / 0.57, 0.0, 1.0);
  float trickling = step(0.35, phase) * (1.0 - step(0.97, phase));
  float tx = (lane + 0.25 + 0.50 * lh) * laneW + 0.003 * sin(moving * 12.0 + lh * 6.0);
  float ty = size.y * (0.94 - 0.86 * moving);
  vec2 td = vec2(wm.x - tx, wm.y - ty);
  float tr = 0.0048 + 0.0012 * storm;
  float trickle = (1.0 - smoothstep(tr - aa, tr + aa, length(vec2(td.x, td.y * 0.65)))) * trickling;
  float trail = (1.0 - smoothstep(0.0008, 0.0014 + px.x, abs(td.x)))
    * smoothstep(0.0, 0.006, td.y) * (1.0 - smoothstep(0.015, 0.065, td.y)) * trickling;
  float beads = clamp(max(drop, trickle), 0.0, 1.0);
  vec2 bd = trickle > drop ? td : d;
  float glint = 1.0 - smoothstep(0.001, 0.0018 + aa, length(bd - vec2(-0.0012, 0.0018)));
  vec3 glassDrop = col * 0.62 + rainCol * (0.16 + 0.48 * glint + 0.12 * (1.0 - smoothstep(-0.004, 0.0, bd.y)));
  col = mix(col, glassDrop, beads * rain);
  col = mix(col, rainCol, trail * 0.28 * rain);
  return col;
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

  float nightAmt = (1.0 - smoothstep(0.10, 0.40, day)) * (1.0 - dusk) * (1.0 - stormCloud);
  float moonVis = (1.0 - smoothstep(0.18, 0.52, day)) * (1.0 - stormCloud * 0.92);
  col = hallWindowNight(col, nightAmt, moonVis);

  // Sun ONLY on east-facing (+X) windows (same orientation as apartment window)
  if (eastWin > 0.5) {
    vec3 sDir = normalize(uSunDir);
    float sunVis = clamp(day + dusk * 0.8, 0.0, 1.0) * (1.0 - stormCloud * 0.92);
    if (sunVis > 0.01) {
      float cosS = dot(dir, sDir);
      float sunGlow = pow(max(cosS, 0.0), 60.0) * 0.35 + pow(max(cosS, 0.0), 400.0) * 0.8;
      float sunDisc = smoothstep(0.9965, 0.9988, cosS);
      vec3 sCol = mix(vec3(1.0, 0.96, 0.84), vec3(1.0, 0.64, 0.30), dusk);
      col += sCol * (sunGlow + sunDisc * 1.5) * sunVis;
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

  // Rain outside and small droplets on the glass; scale with rain and storm intensity.
  if (uRainMix > 0.05) col = hallWindowRain(col, day);

  // Clear glass: one very faint diagonal reflection streak, nothing else
  float streak = 1.0 - smoothstep(0.0, 0.06, abs(vUv.x * 0.8 + vUv.y * 0.6 - 0.62));
  col = mix(col, vec3(1.0), streak * 0.05);

  return hwSkyLinear(clamp(col, 0.0, 1.0));
}
`;
})();
