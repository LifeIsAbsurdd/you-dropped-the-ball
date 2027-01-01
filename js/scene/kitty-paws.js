/* ==== kitty-paws.js — one convex, softly rounded paw with painted details ==== */
(function () {
"use strict";
const root = typeof window !== "undefined" ? window : globalThis;

function buildPaw({ verts, emitGrid }, px, pz, isFront) {
  const start = verts.length;
  const rx = isFront ? 0.0225 : 0.0215;
  const zf = isFront ? 0.03510434144735336 : 0.03800212287902832;
  const zb = 0.0185, ym = 0.0092;
  const NS = 36;
  const angles = [-90, -55, -30, -14, 0, 12, 24, 36, 47, 58, 68, 78, 90];
  const grid = angles.map(deg => {
    const phi = deg * Math.PI / 180;
    const c = Math.abs(deg) === 90 ? 0 : Math.cos(phi);
    const s = deg === -90 ? -1 : deg === 90 ? 1 : Math.sin(phi);
    const e = s < 0 ? 0.82 : 0.94;
    const rho = Math.pow(c, e);
    const y = s < 0 ? ym - ym * Math.pow(-s, e) : ym + (0.028 - ym) * Math.pow(s, e);
    return Array.from({ length: NS }, (_, j) => {
      const a = -j / NS * Math.PI * 2;
      const u = Math.cos(a) * rho, v = Math.sin(a) * rho;
      return { p: [px + rx * u, y, pz + (v >= 0 ? zf : zb) * v], u, v, reg: 3, c: [1, 1, 1] };
    });
  });
  emitGrid(grid, true);
  for (let o = start; o < verts.length; o += 13) verts[o + 12] = verts[o + 1];
}

const PAW_GLSL = `
uniform vec3 uPawPink;
float kittyPawOval(vec2 p, vec2 center, vec2 radius, float angle) {
  vec2 q = p - center;
  q = mat2(cos(angle), -sin(angle), sin(angle), cos(angle)) * q;
  float d = length(q / radius);
  float w = max(fwidth(d) * 0.65, 0.0005);
  return 1.0 - smoothstep(1.0 - w, 1.0 + w, d);
}
vec3 kittyPawSurface(vec3 c, vec3 alb, vec3 n, float reg, vec2 uv, float ex, vec3 nm) {
  if (reg < 2.5 || reg > 3.5) return c;
  vec3 fp = vec3(uv.x * 0.022, 0.132 + ex, uv.y * (uv.y >= 0.0 ? 0.036 : 0.0185) - 0.006);
  vec3 base = c;
  c = kittyBodyClumps(c, fp, uClump, 0.0, nm);
  c = kittyBodyStrands(c, n, fp, uStrand, 0.0);
  c = base + (c - base) * mix(0.55, 1.35, smoothstep(0.003, 0.010, ex));

  // Three short, soft, curved painted lines divide the front into four toes.
  float lines = 0.0;
  for (int i = -1; i <= 1; i++) {
    float k = float(i);
    float y0 = 0.68 - 0.12 * abs(k);
    float y1 = 0.91 - 0.10 * abs(k);
    float t = clamp((uv.y - y0) / (y1 - y0), 0.0, 1.0);
    float curve = 0.34 * t + 0.66 * t * t;
    float cx = i == 0 ? 0.06 * (curve - 0.5) : k * (0.37 + 0.13 * curve);
    float dist = length(vec2(uv.x - cx, uv.y - mix(y0, y1, t)));
    float width = 0.025 + 0.010 * sin(3.14159265 * t);
    float pixel = max(fwidth(uv.x), fwidth(uv.y));
    float aa = max(0.018, pixel * 0.85);
    float stroke = 1.0 - smoothstep(max(0.0, width - aa), width + aa, dist);
    lines = max(lines, stroke);
  }
  lines *= smoothstep(0.006, 0.011, ex);
  c *= 1.0 - 0.25 * lines;

  // Four beans and a rounded heart, painted directly onto the sole.
  float beans = 0.0;
  for (int j = -1; j <= 1; j += 2) {
    float side = float(j);
    beans = max(beans, kittyPawOval(uv, vec2(side * 0.46, 0.34), vec2(0.145, 0.155), side * 0.42));
    beans = max(beans, kittyPawOval(uv, vec2(side * 0.165, 0.49), vec2(0.145, 0.165), side * 0.12));
  }

  vec2 h = (uv - vec2(0.0, -0.16)) / vec2(0.46, 0.40);
  float lobes = length(vec2(abs(h.x) - 0.46, h.y - 0.38)) - 0.50;
  float yy = h.y + 0.18;
  float width = 0.57 + 0.25 * tanh(yy * 1.8 + 0.5);
  float lower = (length(vec2(h.x / width, yy / 0.78)) - 1.0) * 0.6;
  float k = 0.12;
  float blend = clamp(0.5 + 0.5 * (lower - lobes) / k, 0.0, 1.0);
  float heartD = mix(lower, lobes, blend) - k * blend * (1.0 - blend);
  float hw = max(fwidth(heartD) * 0.65, 0.0005);
  float heart = 1.0 - smoothstep(-hw, hw, heartD);
  float mask = max(beans, heart) * (1.0 - smoothstep(0.78, 0.92, length(uv)));
  mask *= 1.0 - smoothstep(0.0035, 0.0065, ex);
  vec3 pink = uPawPink;
  return mix(c, pink, mask);
}
`;
const api = { buildPaw, PAW_GLSL };
root.KITTY_PAWS = api;
globalThis.KITTY_PAWS = api;
if (typeof module !== "undefined" && module.exports) module.exports = api;
})();
