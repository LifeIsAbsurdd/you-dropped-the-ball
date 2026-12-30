// cp76/cp77: only win_se, at the east end of the first right-hand hall, shows the moon.
// Every hallway window has its own fixed pattern of 4 bright and 14 smaller, dimmer stars.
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
    const placed = [];
    for (let i = 0; i < 18; i++) {
      const bright = i < 4;
      const medium = !bright && i < 8;
      const radius = bright ? 0.018 + rnd() * 0.006 : medium ? 0.010 + rnd() * 0.003 : 0.006 + rnd() * 0.004;
      const brightness = bright ? 0.90 + rnd() * 0.10 : medium ? 0.55 + rnd() * 0.15 : 0.30 + rnd() * 0.20;
      let best = null, bestScore = -1;
      for (let attempt = 0; attempt < 80; attempt++) {
        const x = 0.05 + rnd() * 0.90;
        const y = 0.18 + rnd() * 0.74;
        const moonD = Math.hypot((x - 0.23) * 2.08, y - 0.57);
        if (w === 1 && moonD <= 0.19 + radius * 1.65 + 0.035) continue;
        let score = Infinity;
        for (const q of placed) score = Math.min(score, Math.hypot((x - q[0]) * 2.08, y - q[1]));
        if (score > bestScore) { bestScore = score; best = [x, y]; }
        if (score > 0.22) break;
      }
      if (!best) throw new Error("Could not place hallway window star");
      placed.push(best);
      stars.push("vec4(" + best[0].toFixed(4) + ", " + best[1].toFixed(4) + ", " + radius.toFixed(4) + ", " + brightness.toFixed(4) + ")");
    }
  }
  const lines = [
    "const vec4 HW_STARS[72] = vec4[72](",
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
    "    for (int i = 0; i < 18; i++) {",
    "      vec4 s = HW_STARS[w * 18 + i];",
    "      vec2 d = vec2((uv.x - s.x) * 2.08, uv.y - s.y);",
    "      float r = s.z * 1.65;",
    "      float dd = dot(d, d);",
    "      if (dd < r * r) stars = max(stars, (1.0 - smoothstep(s.z * 0.35, r, sqrt(dd))) * s.w);",
    "    }",
    "    col += vec3(0.88, 0.91, 1.0) * stars * nightAmt;",
    "  }",
    "  return col;",
    "}"
  ];
  window.YDTB_HALL_WINDOW_NIGHT = lines.join("\n") + "\n";
})();
