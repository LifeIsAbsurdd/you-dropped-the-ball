// cp76: only win_se, at the east end of the first right-hand hall, shows the moon.
// Every hallway window has its own fixed star pattern.
(function () {
  "use strict";
  let seed = 0;
  const rnd = () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const stars = [];
  for (let w = 0; w < 4; w++) {
    seed = 761 + w * 977;
    for (let i = 0; i < 6; i++) {
      let x = ((i % 3) + 0.18 + rnd() * 0.64) / 3;
      let y = (Math.floor(i / 3) + 0.18 + rnd() * 0.64) / 2;
      if (w === 1) {
        // Keep the moon's area on the left of win_se clear.
        x = 0.43 + ((i % 3) + 0.15 + rnd() * 0.65) * 0.18;
        y = (Math.floor(i / 3) + 0.15 + rnd() * 0.70) / 2;
      }
      const radius = 0.010 + rnd() * 0.010;
      stars.push("vec3(" + x.toFixed(4) + ", " + y.toFixed(4) + ", " + radius.toFixed(4) + ")");
    }
  }
  const lines = [
    "const vec3 HW_STARS[24] = vec3[24](",
    stars.join(",\n"),
    ");",
    "vec3 hallWindowNight(vec3 col, float nightAmt, float moonVis) {",
    "  int w = (vPos.x > 0.0 ? 1 : 0) + (vPos.z > 15.25 ? 2 : 0);",
    "  vec2 uv = vUv;",
    "  if (moonVis > 0.01 && w == 1) {",
    "    vec2 m = vec2((uv.x - 0.23) * 2.08, uv.y - 0.57);",
    "    float d = length(m);",
    "    float halo = 1.0 - smoothstep(0.15, 0.40, d);",
    "    col += vec3(0.10, 0.13, 0.21) * halo * halo * moonVis;",
    "    float disc = 1.0 - smoothstep(0.175, 0.190, d);",
    "    float shade = 0.91 + 0.07 * sin(uv.x * 63.0 + uv.y * 21.0) * sin(uv.y * 37.0 - uv.x * 18.0);",
    "    col = mix(col, vec3(0.96, 0.96, 0.90) * shade, disc * moonVis);",
    "  }",
    "  if (nightAmt > 0.01) {",
    "    float stars = 0.0;",
    "    for (int i = 0; i < 6; i++) {",
    "      vec3 s = HW_STARS[w * 6 + i];",
    "      vec2 d = vec2((uv.x - s.x) * 2.08, uv.y - s.y);",
    "      stars = max(stars, 1.0 - smoothstep(s.z * 0.35, s.z * 1.65, length(d)));",
    "    }",
    "    col += vec3(0.88, 0.91, 1.0) * stars * nightAmt;",
    "  }",
    "  return col;",
    "}"
  ];
  window.YDTB_HALL_WINDOW_NIGHT = lines.join("\n") + "\n";
})();
