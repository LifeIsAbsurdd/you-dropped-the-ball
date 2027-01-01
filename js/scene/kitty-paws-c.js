/* ==== kitty-paws-c.js — version C: cute chunky high-top sneaker paws ==== */
(function () {
"use strict";
const root = typeof window !== "undefined" ? window : globalThis;
const PI = Math.PI;

// Material ids stored in the extra channel.
const OUT = 1, MID = 2, WHITE = 3, RED = 4, BLACK = 5, LACE = 6, TONGUE = 7, PINK = 8, DARK = 9;

function buildPaw({ verts }, px, pz, isFront) {
  const rx = isFront ? 0.0225 : 0.0215;
  const zf = isFront ? 0.03510434144735336 : 0.03800212287902832;
  const zb = -0.0185;
  const zc = (zf - zb) / 2;
  const zm = (zf + zb) / 2;

  function put(p, n, mat) {
    verts.push(px + p[0], p[1], pz + zm + p[2], n[0], n[1], n[2], p[0] / rx, p[2] / zc, 3, 1, 1, 1, mat);
  }
  function tri(a, b, c, mat, n) {
    if (!n) {
      const u = [b[0]-a[0], b[1]-a[1], b[2]-a[2]];
      const v = [c[0]-a[0], c[1]-a[1], c[2]-a[2]];
      n = [u[1]*v[2]-u[2]*v[1], u[2]*v[0]-u[0]*v[2], u[0]*v[1]-u[1]*v[0]];
      const l = Math.hypot(n[0], n[1], n[2]) || 1;
      n = n.map(x => x / l);
    }
    put(a, n, mat); put(b, n, mat); put(c, n, mat);
  }
  function quad(a, b, c, d, mat) {
    tri(a, b, c, mat); tri(a, c, d, mat);
  }

  // Rounded footprint, slightly boxy at the toe.
  function outline(n, scale, power) {
    const pts = [];
    for (let j = 0; j < n; j++) {
      const a = j / n * 2 * PI;
      const c = Math.cos(a), s = Math.sin(a);
      const p = power || 2.6;
      const x = Math.sign(c) * Math.pow(Math.abs(c), 2 / p) * rx * scale;
      const z = Math.sign(s) * Math.pow(Math.abs(s), 2 / p) * zc * scale;
      pts.push([x, z]);
    }
    return pts;
  }

  // Loft a closed solid from horizontal rings. Rings are [outline, y].
  function solid(rings, matOf, capBottom, capTop) {
    for (let i = 0; i < rings.length - 1; i++) {
      const [A, ya] = rings[i], [B, yb] = rings[i + 1];
      for (let j = 0; j < A.length; j++) {
        const k = (j + 1) % A.length;
        const mat = matOf((ya + yb) / 2, j);
        quad([A[j][0], ya, A[j][1]], [A[k][0], ya, A[k][1]], [B[k][0], yb, B[k][1]], [B[j][0], yb, B[j][1]], mat);
      }
    }
    if (capBottom) {
      const [A, y] = rings[0];
      for (let j = 0; j < A.length; j++) { const k = (j + 1) % A.length; tri([0, y, 0], [A[j][0], y, A[j][1]], [A[k][0], y, A[k][1]], capBottom, [0, -1, 0]); }
    }
    if (capTop) {
      const [A, y] = rings[rings.length - 1];
      for (let j = 0; j < A.length; j++) { const k = (j + 1) % A.length; tri([0, y, 0], [A[k][0], y, A[k][1]], [A[j][0], y, A[j][1]], capTop, [0, 1, 0]); }
    }
  }

  const N = 32;
  // Chunky sole: red outsole below, white midsole above.
  solid([
    [outline(N, 0.96, 3.0), 0.0000],
    [outline(N, 1.00, 3.0), 0.0012],
    [outline(N, 1.00, 3.0), 0.0034],
    [outline(N, 0.985, 3.0), 0.0042],
    [outline(N, 0.97, 3.0), 0.0076],
    [outline(N, 0.90, 3.0), 0.0086]
  ], y => y < 0.0038 ? OUT : MID, OUT, MID);

  // Upper. Toe is low and rounded; the ankle rises toward the back.
  // Each ring is scaled and shifted back as it rises.
  function upperRing(scale, back) {
    return outline(N, scale, 2.5).map(([x, z]) => [x, z - back]);
  }
  solid([
    [upperRing(0.88, 0.000), 0.0082],
    [upperRing(0.90, 0.000), 0.0110],
    [upperRing(0.84, 0.001), 0.0155],
    [upperRing(0.70, 0.003), 0.0195],
    [upperRing(0.52, 0.006), 0.0230],
    [upperRing(0.34, 0.008), 0.0255]
  ], (y, j) => {
    const a = (j + 0.5) / N * 2 * PI;
    const s = Math.sin(a);
    if (s > 0.45 && y < 0.016) return WHITE;      // toe box
    if (y > 0.020) return BLACK;                  // ankle
    if (Math.abs(Math.cos(a)) > 0.55 && y < 0.019) return RED; // side overlays
    if (s < -0.35) return RED;                    // heel
    return WHITE;
  }, null, BLACK);

  // Padded collar: a thick rounded ring at the ankle opening.
  const collar = [];
  const CS = 24, CT = 8;
  for (let i = 0; i <= CT; i++) {
    const t = i / CT * 2 * PI;
    const ring = [];
    const rr = 0.0032;
    const cy = 0.02505 + Math.sin(t) * rr * 0.84;
    const cr = 1 + Math.cos(t) * 0.0;
    for (let j = 0; j < CS; j++) {
      const a = j / CS * 2 * PI;
      const rad = 0.30 + Math.cos(t) * 0.055;
      ring.push([
        Math.cos(a) * rx * rad * cr,
        cy,
        Math.sin(a) * zc * rad * 0.85 - 0.0075
      ]);
    }
    collar.push(ring);
  }
  for (let i = 0; i < CT; i++) {
    for (let j = 0; j < CS; j++) {
      const k = (j + 1) % CS;
      quad(collar[i][j], collar[i][k], collar[i+1][k], collar[i+1][j], BLACK);
    }
  }

  // Small tongue rising in front of the collar.
  const tongue = [
    [[-0.0055, 0.0235, 0.010], [0.0055, 0.0235, 0.010], [0.0050, 0.0272, 0.002], [-0.0050, 0.0272, 0.002]],
  ];
  quad(tongue[0][0], tongue[0][1], tongue[0][2], tongue[0][3], TONGUE);
  // give the tongue a little thickness
  const backT = tongue[0].map(p => [p[0], p[1], p[2] - 0.0016]);
  quad(backT[3], backT[2], backT[1], backT[0], TONGUE);
  quad(tongue[0][2], backT[2], backT[3], tongue[0][3], TONGUE);

  // Original paw-print ankle patch, raised slightly off the outer black ankle.
  function patchBlob(cx, cy, cz, rad, side) {
    const seg = 8;
    const ox = side * (rx * 0.58);
    const c0 = [ox, cy, cz];
    for (let j = 0; j < seg; j++) {
      const a0 = j / seg * 2 * PI, a1 = (j + 1) / seg * 2 * PI;
      const p0 = [ox + side * 0.0007, cy + Math.sin(a0) * rad, cz + Math.cos(a0) * rad * 1.05];
      const p1 = [ox + side * 0.0007, cy + Math.sin(a1) * rad, cz + Math.cos(a1) * rad * 1.05];
      if (side > 0) tri(c0, p0, p1, LACE, [1, 0, 0]);
      else tri(c0, p1, p0, LACE, [-1, 0, 0]);
    }
  }
  for (const side of [-1, 1]) {
    patchBlob(0, 0.0204, -0.0065, 0.0023, side);
    patchBlob(0, 0.0226, -0.0094, 0.00105, side);
    patchBlob(0, 0.0232, -0.0074, 0.00105, side);
    patchBlob(0, 0.0232, -0.0054, 0.00105, side);
    patchBlob(0, 0.0226, -0.0034, 0.00105, side);
  }

  // Three raised white lace bars across the instep.
  for (let i = 0; i < 3; i++) {
    const z = 0.014 - i * 0.0036;
    const y = 0.0248 + i * 0.0004;
    const w = 0.0095 - i * 0.0006;
    const h = 0.0013, d = 0.0015;
    const y0 = y, y1 = y + h;
    quad([-w, y1, z-d], [w, y1, z-d], [w, y1, z+d], [-w, y1, z+d], LACE);
    quad([-w, y0, z+d], [w, y0, z+d], [w, y1, z+d], [-w, y1, z+d], LACE);
    quad([w, y0, z-d], [-w, y0, z-d], [-w, y1, z-d], [w, y1, z-d], LACE);
  }
}

const PAW_GLSL = `
uniform vec3 uPawPink;
float kittyCDisk(vec2 p, vec2 c, float r) {
  float d = length(p - c) - r;
  float w = max(fwidth(d), 0.0004);
  return 1.0 - smoothstep(-w, w, d);
}
vec3 kittyPawSurface(vec3 c, vec3 alb, vec3 n, float reg, vec2 uv, float ex, vec3 nm) {
  if (reg < 2.5 || reg > 3.5) return c;
  float mat = ex;
  vec3 white = vec3(0.95, 0.94, 0.91);
  vec3 red = vec3(0.72, 0.08, 0.10);
  vec3 black = vec3(0.07, 0.065, 0.075);
  vec3 col = white;
  if (mat > 0.5 && mat < 1.5) col = red * 0.82;
  else if (mat > 1.5 && mat < 2.5) col = white;
  else if (mat > 3.5 && mat < 4.5) col = red;
  else if (mat > 4.5 && mat < 5.5) col = black;
  else if (mat > 6.5 && mat < 7.5) col = vec3(0.90, 0.89, 0.86);

  vec3 nn = normalize(n);
  float light = 0.62 + 0.30 * max(nn.y, 0.0) + 0.16 * max(dot(nn, normalize(vec3(0.45, 0.6, 0.55))), 0.0);
  if (nn.y < -0.4) light = 0.78;
  c = col * light;

  // Toe-box perforations.
  if (mat > 2.5 && mat < 3.5 && uv.y > 0.35) {
    float dots = 0.0;
    for (int i = -1; i <= 1; i++) {
      dots = max(dots, kittyCDisk(uv, vec2(float(i) * 0.16, 0.62), 0.035));
      dots = max(dots, kittyCDisk(uv, vec2(float(i) * 0.16, 0.78), 0.035));
    }
    c *= 1.0 - 0.28 * dots;
  }
  // Simple tread on the outsole sides and bottom edge.
  if (mat > 0.5 && mat < 1.5) {
    float tread = step(0.55, fract(uv.y * 7.0));
    c *= 1.0 - 0.16 * tread;
  }
  // Sole paw print, visible from underneath.
  if (mat > 0.5 && mat < 1.5 && nm.y < -0.45) {
    float beans = 0.0;
    beans = max(beans, kittyCDisk(uv, vec2(-0.42, 0.28), 0.13));
    beans = max(beans, kittyCDisk(uv, vec2(-0.15, 0.46), 0.14));
    beans = max(beans, kittyCDisk(uv, vec2( 0.15, 0.46), 0.14));
    beans = max(beans, kittyCDisk(uv, vec2( 0.42, 0.28), 0.13));
    vec2 h = uv - vec2(0.0, -0.02);
    float heart = kittyCDisk(h, vec2(-0.11, 0.05), 0.145);
    heart = max(heart, kittyCDisk(h, vec2(0.11, 0.05), 0.145));
    float point = step(abs(h.x), max(0.0, 0.02 - h.y) * 1.35) * step(h.y, 0.04) * step(-0.14, h.y);
    heart = max(heart, point);
    c = mix(c, uPawPink * 0.95, max(beans, heart));
  }
  return c;
}
`;

const api = { buildPaw, PAW_GLSL };
root.KITTY_PAWS_C = api;
let choice = root.KITTY_PAW_VERSION || "B";
if (root.location) {
  const param = new URLSearchParams(root.location.search || "").get("paws");
  if (param !== null) choice = param;
}
if (String(choice).toUpperCase() === "C") {
  root.KITTY_PAWS = api;
  globalThis.KITTY_PAWS = api;
}
if (typeof module !== "undefined" && module.exports) module.exports = api;
})();
