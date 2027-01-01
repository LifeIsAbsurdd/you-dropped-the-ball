/* ==== wallpaper-baker.js — bake a pattern into a small RGBA8 texture once, with mipmaps ====
 * Generic: knows nothing about any particular model. A pattern is a function
 * (u, v) => [r, g, b] with u, v in 0..1, or an object { color(u, v) }.
 */
(function () {
"use strict";
const root = typeof window !== "undefined" ? window : globalThis;
const now = () => (typeof performance !== "undefined" ? performance.now() : Date.now());
const clamp255 = x => Math.max(0, Math.min(255, Math.round(x * 255)));

function bakePixels(pattern, size) {
  const fn = typeof pattern === "function" ? pattern : pattern && pattern.color;
  if (typeof fn !== "function") throw new Error("Wallpaper pattern must be a function or { color }");
  const px = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    const v = (y + 0.5) / size;
    for (let x = 0; x < size; x++) {
      const u = (x + 0.5) / size;
      const c = fn(u, v) || [1, 0, 1];
      const o = (y * size + x) * 4;
      px[o] = clamp255(c[0]); px[o + 1] = clamp255(c[1]); px[o + 2] = clamp255(c[2]);
      px[o + 3] = c.length > 3 ? clamp255(c[3]) : 255;
    }
  }
  return px;
}

// Returns { texture, size, bytes, ms }. bytes includes the mipmap chain (about 4/3 of the base level).
function bake(gl, pattern, opts) {
  const o = opts || {};
  let size = o.size || 128;
  size = Math.max(16, Math.min(256, 1 << Math.round(Math.log2(size))));
  const t0 = now();
  const px = bakePixels(pattern, size);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, px);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  const wrapS = o.repeatU === false ? gl.CLAMP_TO_EDGE : gl.REPEAT;
  const wrapT = o.repeatV === false ? gl.CLAMP_TO_EDGE : gl.REPEAT;
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrapS);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrapT);
  let bytes = 0, s = size;
  while (true) { bytes += s * s * 4; if (s === 1) break; s = Math.max(1, s >> 1); }
  return { texture, size, bytes, ms: now() - t0 };
}

const api = { bake, bakePixels };
root.WALLPAPER_BAKER = api;
if (typeof globalThis !== "undefined") globalThis.WALLPAPER_BAKER = api;
})();
