/* ==== kitty-wallpaper-fur.js — visible fur over wallpapered kitten parts ====
 * Reuses the baked fur tufts and the existing fur strands. Multiplies the already-lit
 * color, so the coat lighting is preserved. Only compiled when wallpaper is enabled.
 */
(function () {
"use strict";
const K = window.KITTY_WALLPAPER;
if (!K || !K.enabled) return;
K.FS_GLSL += ["", "in vec2 vWallRing;",
  "vec3 kittyWallFurSample(vec3 col, float across, float along) {",
  "  float f = 1.0;",
  "  if (uClump > 0.001 && uFurMode < 1.5) {",
  "    vec3 tuft = furTufts(across, along, 0.0090, 0.0200, 3.0);",
  "    f += (tuft.x - 0.08) * 0.42 * uClump;",
  "  }",
  "  if (uStrand > 0.001) {",
  "    vec2 st = furStrand(across, along, 380.0, 0.040);",
  "    f += st.x * 1.10 * uStrand;",
  "  }",
  "  return vec3(f);",
  "}",
  "vec3 kittyWallFur(vec3 col, float reg, vec2 uv, vec3 pos, vec3 nm) {",
  "  int pid = clamp(int(vWallPart + 0.5), 0, 7);",
  "  if (uWallSlot[pid] < 0) return col;",
  "  bool tail = reg > 7.5 && reg < 8.5;",
  "  bool paw = reg > 2.5 && reg < 3.5;",
  "  if (!(reg < 0.5 || tail || paw)) return col;",
  "  float f;",
  "  if (reg < 0.5) {",
  "    // Body fur follows the existing front-to-back flow.",
  "    float side = smoothstep(0.30, 0.72, abs(normalize(nm).x));",
  "    float fa = kittyWallFurSample(col, pos.x, -pos.z).x;",
  "    float fb = kittyWallFurSample(col, pos.y + 0.007, -pos.z).x;",
  "    f = mix(fa, fb, side);",
  "  } else if (tail) {",
  "    // Two shifted angles around the part keep the fur continuous across the UV seam.",
  "    vec2 ring = vWallRing / max(length(vWallRing), 0.0001);",
  "    float a = atan(ring.y, ring.x);",
  "    float b = atan(-ring.y, -ring.x);",
  "    float w = smoothstep(-0.30, 0.30, ring.x);",
  "    float radius = tail ? 0.0162 : 0.050;",
  "    float along = tail ? uv.y * 0.245 : -pos.z;",
  "    float fa = kittyWallFurSample(col, a * radius, along).x;",
  "    float fb = kittyWallFurSample(col, b * radius + 0.013, along).x;",
  "    f = mix(fb, fa, w);",
  "  } else {",
  "    f = kittyWallFurSample(col, uv.x * 0.024, uv.y * 0.032).x;",
  "  }",
  "  float amount = paw ? 0.90 : (tail ? 1.0 : 0.70);",
  "  if (tail) amount *= 1.0 - 0.75 * smoothstep(0.94, 1.0, uv.y);",
  "  return col * mix(1.0, clamp(f, 0.68, 1.16), amount);",
  "}"
].join("\n");
})();
