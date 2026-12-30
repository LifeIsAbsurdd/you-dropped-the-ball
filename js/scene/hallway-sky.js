// cp56: brighter hallway window sky, clearer slow clouds, soft frame glow.
(function () {
  "use strict";
  window.YDTB_HALL_SKY_SHADER = [
    "    col = mix(col, col * 1.35 + vec3(0.06, 0.08, 0.10), 0.62);",
    "    float cloudBoost = smoothstep(0.30, 0.58, cNoise);",
    "    col = mix(col, clCol * 1.15, cloudBoost * 0.62);",
    "    vec2 edgeG = min(vUv, 1.0 - vUv);",
    "    float rim = 1.0 - smoothstep(0.0, 0.22, min(edgeG.x, edgeG.y));",
    "    col += vec3(0.62, 0.70, 0.82) * rim * (0.16 + 0.22 * clamp(uDayMix, 0.0, 1.0));",
    ""
  ].join("\n");
})();
