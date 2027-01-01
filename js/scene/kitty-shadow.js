/* ==== kitty-shadow.js — floor contact-shadow visibility and pickup fade ==== */
(function () {
"use strict";
const PAWS = ["frontPawL", "frontPawR", "hindPawL", "hindPawR"];

// The camera is orthographic: uN's third row is the direction toward the viewer.
const FS_GLSL = [
"void kittyShadowVisibility() {",
"  if (vReg > 11.5 && vReg < 12.5 && uN[1][2] < -0.00001) discard;",
"}"
].join("\n");

function pickup(model, out, mins) {
  const shadows = model.parts.find(p => p.name === "shadows");
  if (!shadows || !mins) return out;
  const floor = model.meta.floorRgb;
  const per = shadows.count / PAWS.length;
  let result = out;
  for (let i = 0; i < PAWS.length; i++) {
    const t = Math.max(0, Math.min(1, Math.max(0, mins[PAWS[i]] || 0) / 0.16));
    const fade = t * t * (3 - 2 * t);
    if (fade <= 0) continue;
    if (result === model.data || result === model.raw) result = out.slice();
    const scale = fade >= 1 ? 0 : 1 - 0.55 * fade;
    const strength = 1 - fade;
    const start = shadows.start + i * per;
    const c = start * 13, cx = result[c], cz = result[c + 2];
    for (let v = start; v < start + per; v++) {
      const o = v * 13;
      result[o] = cx + (result[o] - cx) * scale;
      result[o + 2] = cz + (result[o + 2] - cz) * scale;
      for (let k = 0; k < 3; k++)
        result[o + 9 + k] = floor[k] + (result[o + 9 + k] - floor[k]) * strength;
    }
  }
  return result;
}

// Include changed contact shadows when a GPU frame uploads a static base buffer.
function syncGpu(gl, gpu, data, model) {
  const p = gpu.parts;
  const s = model && model.parts.find(q => q.name === "shadows");
  if (!s || !p || !p.shadow || p.shadow.length !== data.length) return;
  const a = s.start * 13, b = (s.start + s.count) * 13;
  for (let i = a; i < b; i++) {
    if (p.shadow[i] !== data[i]) {
      gl.bindBuffer(gl.ARRAY_BUFFER, gpu.buf);
      gl.bufferSubData(gl.ARRAY_BUFFER, a * 4, data.subarray(a, b));
      p.shadow.set(data.subarray(a, b), a);
      p.syncBytes += (b - a) * 4;
      return;
    }
  }
}

const api = { FS_GLSL, pickup, syncGpu };
if (typeof window !== "undefined") window.KITTY_SHADOW = api;
if (typeof globalThis !== "undefined") globalThis.KITTY_SHADOW = api;
})();
