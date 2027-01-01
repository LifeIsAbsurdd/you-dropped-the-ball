/* ==== kitty-wallpaper.js — kitten hook for the generic js/wallpaper modules ====
 * Maps kitten parts to wallpaper slots and supplies the small shader hook.
 * Active only when ?wall= assigns at least one part; otherwise nothing changes.
 */
(function () {
"use strict";
const ALIASES = {
  body: ["torso"], torso: ["torso"],
  tail: ["tail"],
  paws: ["frontPawL", "frontPawR", "hindPawL", "hindPawR"],
  head: ["head", "ears"]
};
const PART_ID = { torso: 0, tail: 1, head: 2, ears: 2, frontPawL: 3, frontPawR: 4, hindPawL: 5, hindPawR: 6 };
const assign = typeof WALLPAPER_ASSIGN !== "undefined" ? WALLPAPER_ASSIGN.fromURL(null, ALIASES) : {};
const enabled = Object.keys(assign).length > 0 && typeof WALLPAPER_BAKER !== "undefined" && typeof WALLPAPER_LIBRARY !== "undefined";

// Slot per part id (0..7); -1 means no wallpaper. Filled when baked.
const slotOfPart = new Int32Array(8).fill(-1);
const baked = []; // { name, texture, size, bytes, ms }
let bakeMs = 0, bytes = 0, ready = false;

const VS_GLSL = enabled ? "flat out float vWallPart;\nout vec2 vWallRing;\n" : "";
const VS_BODY = enabled ? "  vWallPart = aPartId;\n  vWallRing = vec2(cos(aUV.x * 6.2831853), sin(aUV.x * 6.2831853));\n" : "";

const FS_GLSL = !enabled ? "" : [
  "flat in float vWallPart;",
  "uniform sampler2D uWallTex0;",
  "uniform sampler2D uWallTex1;",
  "uniform sampler2D uWallTex2;",
  "uniform int uWallSlot[8];",
  "uniform vec3 uWallBase;",
  "vec3 kittyWallSample(int slot, vec2 uv) {",
  "  if (slot == 0) return texture(uWallTex0, uv).rgb;",
  "  if (slot == 1) return texture(uWallTex1, uv).rgb;",
  "  return texture(uWallTex2, uv).rgb;",
  "}",
  // Cumulative length in the standard 3/4 view, from the base cap to the tip, sampled every 0.05.
  "float kittyWallTailLength(float v) {",
  "  float lengths[21] = float[21](0.000,0.047,0.073,0.104,0.134,0.165,0.201,0.253,0.313,0.379,0.453,0.531,0.610,0.687,0.761,0.822,0.873,0.915,0.945,0.962,1.000);",
  "  float t = clamp(v, 0.0, 1.0) * 20.0;",
  "  int i = min(int(floor(t)), 19);",
  "  return mix(lengths[i], lengths[i + 1], t - float(i));",
  "}",
  "vec3 kittyWallpaper(vec3 coat, float reg, vec2 uv) {",
  "  int pid = clamp(int(vWallPart + 0.5), 0, 7);",
  "  int slot = uWallSlot[pid];",
  "  if (slot < 0) return coat;",
  "  bool fur = reg < 0.5 || (reg > 0.5 && reg < 1.5) || (reg > 2.5 && reg < 3.5) || (reg > 4.5 && reg < 5.5) || (reg > 7.5 && reg < 8.5);",
  "  if (!fur) return coat;",
  "  // Tail: texture u runs along its length (uv.y). Body: along its length (front-back via uv.x).",
  "  vec2 wuv = (reg > 7.5 && reg < 8.5) ? vec2(kittyWallTailLength(uv.y), uv.x) : (reg < 0.5 ? vec2(uv.x, uv.y) : vec2(uv.y, uv.x));",
  "  vec3 wp = kittyWallSample(slot, wuv);",
  "  // Keep the coat's own markings (tabby stripes, cream patches) as a subtle shade.",
  "  vec3 lum = vec3(0.299, 0.587, 0.114);",
  "  float mark = clamp(dot(coat, lum) / max(dot(uWallBase, lum), 0.05), 0.65, 1.05);",
  "  return wp * mix(1.0, mark, 0.30);",
  "}"
].join("\n");

function prepare(gl) {
  if (!enabled || ready) return;
  ready = true;
  const t0 = performance.now();
  const index = new Map();
  for (const [part, name] of Object.entries(assign)) {
    const id = PART_ID[part];
    if (id == null) continue;
    const pat = WALLPAPER_LIBRARY.get(name);
    if (!pat) { console.warn("Unknown wallpaper: " + name); continue; }
    if (!index.has(name)) {
      if (baked.length >= 3) { console.warn("At most 3 wallpapers at once"); continue; }
      const b = WALLPAPER_BAKER.bake(gl, pat, { size: 128, repeatU: pat.repeatU, repeatV: pat.repeatV });
      index.set(name, baked.length);
      baked.push({ name, ...b });
      bytes += b.bytes;
    }
    slotOfPart[id] = index.get(name);
  }
  bakeMs = performance.now() - t0;
  window.KITTY_WALLPAPER_STATS = { bakeMs, bytes, textures: baked.map(b => ({ name: b.name, size: b.size, bytes: b.bytes, ms: b.ms })), assign };
}

let locs = null, locProg = null;
function bind(gl, prog, pal) {
  if (!enabled) return;
  prepare(gl);
  if (locs === null || locProg !== prog) {
    locProg = prog;
    locs = {
      slots: gl.getUniformLocation(prog, "uWallSlot[0]"),
      base: gl.getUniformLocation(prog, "uWallBase"),
      tex: [0, 1, 2].map(i => gl.getUniformLocation(prog, "uWallTex" + i))
    };
  }
  gl.uniform1iv(locs.slots, slotOfPart);
  gl.uniform3fv(locs.base, pal.base);
  for (let i = 0; i < 3; i++) {
    gl.activeTexture(gl.TEXTURE4 + i);
    gl.bindTexture(gl.TEXTURE_2D, (baked[i] || baked[0] || { texture: null }).texture);
    gl.uniform1i(locs.tex[i], 4 + i);
  }
  gl.activeTexture(gl.TEXTURE0);
}

window.KITTY_WALLPAPER = { enabled, assign, VS_GLSL, VS_BODY, FS_GLSL, bind, stats: () => window.KITTY_WALLPAPER_STATS || null };
})();
