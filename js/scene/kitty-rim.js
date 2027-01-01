/* ==== kitty-rim.js — soft fresnel rim light on the head, torso and tail ==== */
(function () {
"use strict";
const RIM_GLSL = `
vec3 kittyRimLight(vec3 col, vec3 n, float reg) {
  bool fur = reg < 0.5 || (reg > 0.5 && reg < 1.5) || (reg > 7.5 && reg < 8.5);
  if (!fur) return col;
  vec3 nn = normalize(n);
  float fres = pow(1.0 - clamp(abs(nn.z), 0.0, 1.0), 2.6);
  float edge = smoothstep(0.18, 0.92, fres);
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  // Keep cream and white from blowing out.
  float pale = smoothstep(0.62, 0.90, lum);
  float amount = edge * 0.16 * (1.0 - pale * 0.72);
  vec3 rim = mix(col, vec3(0.86, 0.90, 0.98), 0.55);
  return mix(col, rim, amount);
}
`;
const api = { RIM_GLSL };
if (typeof window !== "undefined") window.KITTY_RIM = api;
if (typeof globalThis !== "undefined") globalThis.KITTY_RIM = api;
})();
