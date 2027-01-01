/* ==== kitty-paws-b.js — version B: gently scalloped rounded paw with flush pads ==== */
(function () {
"use strict";
const root = typeof window !== "undefined" ? window : globalThis;

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const sm = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const PI = Math.PI;
const ym = 0.0092;

function scallop(u, v) {
  const r = Math.hypot(u, v);
  if (r < 1e-8 || v <= 0) return 1;
  const theta = Math.atan2(u, v);
  let wave = 0;
  for (const c of [-0.90, -0.30, 0.30, 0.90]) wave += Math.exp(-Math.pow((theta - c) / 0.20, 2));
  return 1 + 0.025 * wave * sm((v / r) / 0.30);
}
function sole(r) {
  const c = Math.pow(clamp(r, 0, 1), 1 / 0.82);
  const s = Math.sqrt(Math.max(0, 1 - c * c));
  return ym - ym * Math.pow(s, 0.82);
}
function heartField(u, v) {
  const x = u / 0.46, y = (v + 0.16) / 0.40;
  const lobes = Math.hypot(Math.abs(x) - 0.46, y - 0.38) - 0.50;
  const yy = y + 0.18;
  const width = 0.57 + 0.25 * Math.tanh(yy * 1.8 + 0.5);
  const lower = (Math.hypot(x / width, yy / 0.78) - 1) * 0.6;
  const k = 0.12;
  const b = clamp(0.5 + 0.5 * (lower - lobes) / k, 0, 1);
  return lower + (lobes - lower) * b - k * b * (1 - b);
}

function buildPaw({ verts, emitGrid }, px, pz, isFront) {
  const start = verts.length;
  const rx = isFront ? 0.0225 : 0.0215;
  const zf = isFront ? 0.03510434144735336 : 0.03800212287902832;
  const zb = 0.0185;
  const NS = 40;
  const angles = [-90, -55, -30, -14, 0, 12, 24, 36, 47, 58, 68, 78, 90];

  function point(u, v, dy) {
    const f = scallop(u, v);
    return {
      p: [rx * u * f, sole(Math.hypot(u, v)) + dy, (v >= 0 ? zf : zb) * v * f],
      u, v, reg: 3, c: [1, 1, 1]
    };
  }
  const grid = angles.map(deg => {
    const phi = deg * PI / 180;
    const c = Math.abs(deg) === 90 ? 0 : Math.cos(phi);
    const s = deg === -90 ? -1 : deg === 90 ? 1 : Math.sin(phi);
    const e = s < 0 ? 0.82 : 0.94;
    const rho = Math.pow(c, e);
    const y = s < 0 ? ym - ym * Math.pow(-s, e) : ym + (0.028 - ym) * Math.pow(s, e);
    return Array.from({ length: NS }, (_, j) => {
      const a = -j / NS * PI * 2;
      const u = Math.cos(a) * rho, v = Math.sin(a) * rho;
      const q = point(u, v, 0);
      q.p[1] = y;
      return q;
    });
  });
  emitGrid(grid, true);
  const baseEnd = verts.length;

  // Separate low, smooth domes rise from the sole; their edges tuck into it.
  function pad(seg, outline, height) {
    const levels = [[1.04, 0.00095], [0.70, -height * 0.72], [0, -height]];
    const rows = levels.map(([level, dy]) =>
      Array.from({ length: seg }, (_, j) => {
        const a = j / seg * 2 * PI;
        const [u, v] = outline(a, level);
        const q = point(u, v, dy);
        q.reg = 14;
        return q;
      })
    );
    emitGrid(rows, true);
  }
  for (const side of [-1, 1]) {
    for (const outer of [true, false]) {
      const cx = side * (outer ? 0.46 : 0.165);
      const cy = outer ? 0.34 : 0.49;
      const wu = outer ? 0.145 : 0.145;
      const wv = outer ? 0.155 : 0.165;
      const angle = side * (outer ? 0.42 : 0.12);
      const co = Math.cos(angle), si = Math.sin(angle);
      pad(14, (a, level) => {
        const x = Math.cos(a) * wu * level, z = Math.sin(a) * wv * level;
        return [cx + co * x - si * z, cy + si * x + co * z];
      }, 0.00080);
    }
  }
  const heartRadii = Array.from({ length: 24 }, (_, j) => {
    const a = j / 24 * 2 * PI;
    let lo = 0, hi = 1.5;
    for (let i = 0; i < 20; i++) {
      const mid = (lo + hi) / 2;
      if (heartField(Math.cos(a) * mid, -0.16 + Math.sin(a) * mid) < 0) lo = mid;
      else hi = mid;
    }
    return (lo + hi) / 2;
  });
  pad(24, (a, level) => {
    const j = Math.round(a / (2 * PI) * 24) % 24;
    const r = heartRadii[j] * level;
    return [Math.cos(a) * r, -0.16 + Math.sin(a) * r];
  }, 0.00090);

  let minY = 0, maxX = 0, maxZ = 0, minZ = 0;
  for (let o = start; o < verts.length; o += 13) {
    minY = Math.min(minY, verts[o + 1]);
    maxX = Math.max(maxX, Math.abs(verts[o]));
    maxZ = Math.max(maxZ, verts[o + 2]);
    minZ = Math.min(minZ, verts[o + 2]);
  }
  // The original pads only determine the original normalization, preserving the base shape.
  // Remove their geometry and paint the pads flush on the sole instead.
  verts.length = baseEnd;
  for (let o = start; o < verts.length; o += 13) {
    const x = verts[o], y = verts[o + 1], z = verts[o + 2];
    verts[o] = px + x * rx / maxX;
    verts[o + 1] = (y - minY) / (0.028 - minY) * 0.028;
    verts[o + 2] = pz + (z >= 0 ? z * zf / maxZ : z * zb / -minZ);
    // Preserve A's surface coordinate for fur and underside masking.
    verts[o + 12] = y;
    // Bring only the underside down to the ground; keep the upper paw unchanged.
    const lift = -minY / (0.028 - minY) * 0.028;
    const join = ym;
    verts[o + 1] -= lift * (1 - sm((verts[o + 1] - lift) / (join - lift)));
  }
}
const PAW_GLSL = `
uniform vec3 uPawPink;
float kittyPawOvalD(vec2 p, vec2 center, vec2 radius, float angle) {
  vec2 q = p - center;
  q = mat2(cos(angle), -sin(angle), sin(angle), cos(angle)) * q;
  return length(q / radius);
}
float kittyPawEdge(float d) {
  float w = max(fwidth(d) * 0.65, 0.0005);
  return 1.0 - smoothstep(1.0 - w, 1.0 + w, d);
}
vec3 kittyPawSurface(vec3 c, vec3 alb, vec3 n, float reg, vec2 uv, float ex, vec3 nm) {
  if ((reg < 2.5 || reg > 3.5) && (reg < 13.5 || reg > 14.5)) return c;
  vec3 fp = vec3(uv.x * 0.022, 0.132 + ex, uv.y * (uv.y >= 0.0 ? 0.036 : 0.0185) - 0.006);
  vec3 base = c;
  c = kittyBodyClumps(c, fp, uClump, 0.0, nm);
  c = kittyBodyStrands(c, n, fp, uStrand, 0.0);
  c = base + (c - base) * mix(0.55, 1.35, smoothstep(0.003, 0.010, ex));

  // Soft toe lines end at the shallow valleys between the four front scallops.
  float r = length(uv);
  float theta = atan(uv.x, max(uv.y, 0.00001));
  float upper = smoothstep(0.004, 0.010, ex);
  float lines = 0.0;
  float between = 0.0;
  for (int i = -1; i <= 1; i++) {
    float k = float(i);
    float center = k * (0.51 + 0.09 * smoothstep(0.55, 1.0, r));
    float dist = abs(theta - center) * r;
    float pixel = max(fwidth(uv.x), fwidth(uv.y));
    float aa = max(0.018, pixel * 0.85);
    lines = max(lines, 1.0 - smoothstep(max(0.0, 0.030 - aa), 0.030 + aa, dist));
    between = max(between, exp(-pow(dist / 0.105, 2.0)));
  }
  float toeLines = lines * smoothstep(0.64, 0.76, r) * step(0.0, uv.y) * smoothstep(0.008, 0.014, ex);
  c *= 1.0 - 0.24 * toeLines - upper * step(0.0, uv.y) * 0.055 * between * smoothstep(0.65, 0.88, r);
  float wave = 0.0;
  for (int i = 0; i < 4; i++) {
    float center = -0.90 + 0.60 * float(i);
    float d = (theta - center) / 0.22;
    wave = max(wave, exp(-d * d));
  }
  float tips = smoothstep(0.80, 0.96, r) * step(0.0, uv.y) * wave * smoothstep(0.005, 0.010, ex);
  vec3 lightTip = min(vec3(1.0), c + (vec3(1.0) - c) * 0.55 + c * 0.05);
  c = mix(c, lightTip, tips * 0.80);

    // Four flush beans, centered on the same rays as the four scallops above.
  float beans = 0.0;
  float ring = 0.0;
  vec2 puff = vec2(0.0);
  float soleAngle = atan(uv.x, max(uv.y, 0.00001));
  for (int j = 0; j < 4; j++) {
    float center = -0.90 + 0.60 * float(j);
    vec2 radial = vec2(sin(center), cos(center));
    vec2 delta = vec2((soleAngle - center) * 0.630, length(uv) - 0.630);
    vec2 q = delta / vec2(0.179, 0.160);
    float d0 = uv.y > 0.0 ? length(q) : 10.0;
    float b0 = kittyPawEdge(d0);
    beans = max(beans, b0);
    ring = max(ring, 1.0 - smoothstep(1.18, 1.65, d0));
    vec2 tangent = vec2(cos(center), -sin(center));
    puff += b0 * (tangent * q.x + radial * q.y);
  }

  vec2 h = (uv - vec2(0.0, -0.137)) / vec2(0.69, 0.41);
  float lobes = length(vec2(abs(h.x) - 0.46, h.y - 0.38)) - 0.50;
  float yy = h.y + 0.18;
  float width = 0.57 + 0.25 * tanh(yy * 1.8 + 0.5);
  float lower = (length(vec2(h.x / width, yy / 0.78)) - 1.0) * 0.6;
  float k = 0.12;
  float blend = clamp(0.5 + 0.5 * (lower - lobes) / k, 0.0, 1.0);
  float heartD = mix(lower, lobes, blend) - k * blend * (1.0 - blend);
  float hw = max(fwidth(heartD) * 0.65, 0.0005);
  float heart = 1.0 - smoothstep(-hw, hw, heartD);
  ring = max(ring, 1.0 - smoothstep(0.08, 0.28, heartD));
  puff += heart * h;
  float mask = max(beans, heart * (1.0 - smoothstep(0.78, 0.92, length(uv))));
  mask *= 1.0 - smoothstep(0.0050, 0.0065, ex);
  // Hide the flush pads when the underside is seen edge-on from the front or side.
  float soleFacing = smoothstep(0.28, 0.48, abs(n.z));
  mask *= soleFacing;

  float soleMask = (1.0 - smoothstep(0.93, 0.98, length(uv)))
                 * (1.0 - smoothstep(0.0050, 0.0065, ex));
  c = mix(c, min(vec3(1.0), c + (vec3(1.0) - c) * 0.32), ring * (1.0 - mask) * soleMask * soleFacing * 0.25);
  float light = 0.96 + 0.04 * clamp(dot(puff, vec2(-0.35, -0.45)) + 0.5, 0.0, 1.0);
  vec3 pink = uPawPink * light;
  if (reg > 13.5 && reg < 14.5) return pink;
  return mix(c, pink, mask);
}
`;
const api = { buildPaw, PAW_GLSL };
root.KITTY_PAWS_B = api;
let choice = root.KITTY_PAW_VERSION || root.KITTY_PAWS_CHOICE || "B";
if (root.location) {
  const param = new URLSearchParams(root.location.search || "").get("paws");
  if (param !== null) choice = param;
}
if (String(choice).toUpperCase() === "B") {
  root.KITTY_PAWS = api;
  globalThis.KITTY_PAWS = api;
}
if (typeof module !== "undefined" && module.exports) module.exports = api;
})();
