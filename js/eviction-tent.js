/* ==== v130 WIP Pass 5: Coded 3D Eviction Tent (WebGL2, full DPR, shared #glc) ==== */
(function(){
"use strict";
if (window.REAL_TENT) return;

const LW = 288, LH = 512;
const STRIDE = 12 * 4; // pos3, norm3, uv2, col3, mat1

const TENT_VERT = `#version 300 es
precision highp float;
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNorm;
layout(location=2) in vec2 aUv;
layout(location=3) in vec3 aCol;
layout(location=4) in float aMat;

uniform mat4 uVP;
uniform mat4 uModel;
uniform mat3 uNormMat;

out vec3 vWorld;
out vec3 vNorm;
out vec2 vUv;
out vec3 vCol;
out float vMat;

void main() {
  vec4 wp = uModel * vec4(aPos, 1.0);
  vWorld = wp.xyz;
  vNorm = normalize(uNormMat * aNorm);
  vUv = aUv;
  vCol = aCol;
  vMat = aMat;
  gl_Position = uVP * wp;
}
`;

const TENT_FRAG = `#version 300 es
precision highp float;

in vec3 vWorld;
in vec3 vNorm;
in vec2 vUv;
in vec3 vCol;
in float vMat;

uniform vec3 uCamPos;
uniform vec3 uLanternPos;
uniform vec3 uLanternCol;
uniform float uTime;
uniform float uDayMix;
uniform sampler2D uAtlas;

out vec4 outColor;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) {
    v += a * noise2(p);
    p *= 2.07;
    a *= 0.5;
  }
  return v;
}

void main() {
  int mat = int(floor(vMat + 0.5));
  vec3 N = normalize(vNorm);
  vec3 V = normalize(uCamPos - vWorld);

  // Mat 6: Outdoor Sky & Forest backdrop (unlit / custom atmospheric shading)
  if (mat == 6) {
    vec3 col = vCol;
    if (vUv.y > 0.45) {
      // Sky gradient + twinkling stars at night
      float t = clamp((vUv.y - 0.45) / 0.55, 0.0, 1.0);
      vec3 nightBot = vec3(0.08, 0.14, 0.25);
      vec3 nightTop = vec3(0.03, 0.05, 0.12);
      vec3 dayBot   = vec3(0.66, 0.82, 0.90);
      vec3 dayTop   = vec3(0.32, 0.56, 0.80);
      col = mix(mix(nightBot, nightTop, t), mix(dayBot, dayTop, t), uDayMix);
      if (uDayMix < 0.75) {
        vec2 sc = floor(vUv * vec2(44.0, 56.0));
        float r = hash21(sc);
        if (r > 0.968) {
          vec2 f = fract(vUv * vec2(44.0, 56.0)) - 0.5;
          float d = length(f);
          float tw = 0.55 + 0.45 * sin(uTime * 2.3 + r * 91.0);
          float star = smoothstep(0.24, 0.02, d) * tw * (1.0 - uDayMix);
          col += vec3(0.85, 0.92, 1.0) * star * 1.15;
        }
        // Soft pale moon in upper-right window view
        float md = length((vUv - vec2(0.56, 0.80)) * vec2(1.0, 1.35));
        float moonCore = smoothstep(0.062, 0.042, md) * (1.0 - uDayMix);
        float moonHalo = smoothstep(0.20, 0.04, md) * 0.28 * (1.0 - uDayMix);
        col += vec3(0.86, 0.92, 1.0) * (moonCore + moonHalo);
      }
    } else {
      // Blocky forest pines & trail: moonlight rim at night, sunlit green in day
      float n = noise2(vWorld.xz * 2.4 + vWorld.xy * 1.7);
      vec3 nightMul = vec3(0.38, 0.52, 0.78);
      vec3 dayMul   = vec3(1.15, 1.22, 1.05);
      float rim = pow(1.0 - max(dot(N, V), 0.0), 2.0) * 0.35;
      float sun = max(dot(N, normalize(vec3(0.45, 0.82, 0.35))), 0.18);
      col = vCol * mix(nightMul, dayMul, uDayMix) * (0.65 + 0.45 * sun) * (0.88 + 0.22 * n);
      col += mix(vec3(0.18, 0.28, 0.48), vec3(0.42, 0.55, 0.62), uDayMix) * rim;
      // Subtle forest distance mist
      float fog = clamp((-vWorld.z - 2.2) / 11.0, 0.0, 0.65);
      vec3 fogCol = mix(vec3(0.07, 0.12, 0.22), vec3(0.56, 0.74, 0.84), uDayMix);
      col = mix(col, fogCol, fog);
    }
    outColor = vec4(col, 1.0);
    return;
  }

  // Mat 4: Emissive (lantern glass flame core, phone glow trim)
  if (mat == 4) {
    float flick = 0.94 + 0.06 * sin(uTime * 7.3) + 0.04 * sin(uTime * 13.7 + 1.1);
    vec3 col = vCol * flick;
    // Brighter core at center of UV
    float cd = length(vUv - 0.5) * 1.7;
    col *= (1.18 - 0.28 * clamp(cd, 0.0, 1.0));
    outColor = vec4(col, 1.0);
    return;
  }

  // Base albedo & roughness by material
  vec3 albedo = vCol;
  float rough = 0.82;
  float specStr = 0.08;
  float emissiveBoost = 0.0;

  if (mat == 0) {
    // Weathered Canvas Tent Fabric: crosshatch weave + vertical fabric folds + subtle grime near floor
    vec2 wuv = vUv * vec2(26.0, 26.0);
    float weave = (sin(wuv.x * 6.2831) * 0.5 + 0.5) * 0.045 + (sin(wuv.y * 6.2831) * 0.5 + 0.5) * 0.045;
    float fold = sin(vWorld.x * 9.5 + vWorld.z * 6.2 + fbm(vWorld.xy * 1.9) * 3.0) * 0.07;
    float mott = (fbm(vWorld.xy * 2.8 + vWorld.z * 1.7) - 0.5) * 0.16;
    float floorGrime = smoothstep(0.45, 0.0, vWorld.y) * 0.20;
    albedo = vCol * (0.94 + weave + fold + mott - floorGrime);
    rough = 0.92; specStr = 0.04;
  } else if (mat == 1) {
    // Rough Camp Wood: directional grain + knots
    float grain = sin(vUv.x * 42.0 + fbm(vUv * vec2(5.0, 16.0)) * 5.0) * 0.09;
    float fine = (noise2(vUv * vec2(18.0, 64.0)) - 0.5) * 0.08;
    albedo = vCol * (0.96 + grain + fine);
    rough = 0.78; specStr = 0.10;
  } else if (mat == 2) {
    // Quilted Sleeping Bag & Woven Groundsheet
    float qx = abs(sin(vUv.x * 18.85));
    float qy = abs(sin(vUv.y * 25.13));
    float quilt = 0.88 + 0.14 * pow(qx * qy, 0.25);
    float fabric = (noise2(vUv * 48.0) - 0.5) * 0.09;
    albedo = vCol * (quilt + fabric);
    rough = 0.88; specStr = 0.06;
  } else if (mat == 3) {
    // Aged Brass / Iron Metal
    float brushed = (noise2(vUv * vec2(40.0, 12.0)) - 0.5) * 0.10;
    albedo = vCol * (0.95 + brushed);
    rough = 0.34; specStr = 0.45;
  } else if (mat == 5) {
    // Crisp Canvas Atlas (WORK sign, Card Album cover, Phone screen)
    vec4 tex = texture(uAtlas, vUv);
    albedo = tex.rgb * vCol;
    // Detect phone screen region (bottom-right quadrant of atlas: u>0.5, v>0.5) -> emissive!
    if (vUv.x > 0.51 && vUv.y > 0.51) {
      float pulse = 0.88 + 0.12 * sin(uTime * 2.8);
      emissiveBoost = 0.82 * pulse;
      rough = 0.18; specStr = 0.35;
    } else {
      rough = 0.72; specStr = 0.12;
    }
  }

  // ---- Lighting ----
  // 1. Warm hanging lantern point light (primary hero light!)
  vec3 toL = uLanternPos - vWorld;
  float dist = length(toL);
  vec3 L = toL / max(dist, 0.001);
  float ndl = max(dot(N, L), 0.0);
  // Soft wrapped diffuse so canvas tent walls glow warmly
  float wrap = max((dot(N, L) + 0.28) / 1.28, 0.0);
  float atten = 1.0 / (0.35 + 0.38 * dist + 0.26 * dist * dist);
  vec3 lanternLight = uLanternCol * (0.72 * ndl + 0.36 * wrap) * atten * 2.35;

  // Specular highlight from lantern
  vec3 H = normalize(L + V);
  float shininess = mix(42.0, 6.0, rough);
  float spec = pow(max(dot(N, H), 0.0), shininess) * specStr * atten * 1.4;

  // 2. Window spill light (cool moonlight at night, soft daylight during day)
  vec3 winPos = vec3(0.58, 1.08, -1.60);
  vec3 toW = winPos - vWorld;
  float wDist = length(toW);
  vec3 Lw = toW / max(wDist, 0.001);
  float wNdl = max((dot(N, Lw) + 0.25) / 1.25, 0.0);
  float wAtten = 1.0 / (0.55 + 0.45 * wDist + 0.22 * wDist * wDist);
  vec3 winCol = mix(vec3(0.24, 0.40, 0.72) * 0.65, vec3(0.76, 0.88, 1.0) * 1.35, uDayMix);
  vec3 winLight = winCol * wNdl * wAtten;

  // 3. Soft ambient + corner/floor AO
  vec3 ambNight = vec3(0.11, 0.095, 0.085);
  vec3 ambDay   = vec3(0.28, 0.29, 0.27);
  float ao = 0.68 + 0.32 * smoothstep(0.0, 0.75, vWorld.y) * (1.0 - 0.18 * abs(vWorld.x));
  vec3 amb = mix(ambNight, ambDay, uDayMix) * ao;

  // 4. Phone local cyan bounce on nearby sleeping bag
  vec3 phonePos = vec3(0.22, 0.21, -0.06);
  float pDist = length(phonePos - vWorld);
  float pAtten = 1.0 / (0.04 + 2.8 * pDist + 9.0 * pDist * pDist);
  float pPulse = 0.82 + 0.18 * sin(uTime * 2.8);
  vec3 phoneBounce = vec3(0.22, 0.72, 0.92) * pAtten * 0.26 * pPulse;

  vec3 lit = albedo * (amb + lanternLight + winLight + phoneBounce) + uLanternCol * spec + albedo * emissiveBoost;

  // Gentle warm filmic tone mapping (keeps highlights rich, shadows readable)
  lit = lit / (lit + vec3(0.72));
  lit = pow(max(lit, 0.0), vec3(0.92));

  // Subtle cozy edge vignette
  outColor = vec4(lit, 1.0);
}
`;

// ---------- Math Helpers ----------
function mat4Persp(fovy, aspect, near, far) {
  const f = 1 / Math.tan(fovy * 0.5);
  const nf = 1 / (near - far);
  const m = new Float32Array(16);
  m[0] = f / aspect; m[5] = f;
  m[10] = (far + near) * nf; m[11] = -1;
  m[14] = (2 * far * near) * nf;
  return m;
}

function mat4LookAt(eye, target, up) {
  let zx = eye[0] - target[0], zy = eye[1] - target[1], zz = eye[2] - target[2];
  let zl = Math.hypot(zx, zy, zz) || 1; zx /= zl; zy /= zl; zz /= zl;
  let xx = up[1] * zz - up[2] * zy, xy = up[2] * zx - up[0] * zz, xz = up[0] * zy - up[1] * zx;
  let xl = Math.hypot(xx, xy, xz) || 1; xx /= xl; xy /= xl; xz /= xl;
  const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
  const m = new Float32Array(16);
  m[0] = xx; m[1] = yx; m[2] = zx; m[3] = 0;
  m[4] = xy; m[5] = yy; m[6] = zy; m[7] = 0;
  m[8] = xz; m[9] = yz; m[10] = zz; m[11] = 0;
  m[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
  m[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
  m[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
  m[15] = 1;
  return m;
}

function mat4Mul(a, b) {
  const out = new Float32Array(16);
  for (let c = 0; c < 4; c++) {
    const c4 = c * 4;
    const b0 = b[c4], b1 = b[c4 + 1], b2 = b[c4 + 2], b3 = b[c4 + 3];
    for (let r = 0; r < 4; r++) {
      out[c4 + r] = a[r] * b0 + a[4 + r] * b1 + a[8 + r] * b2 + a[12 + r] * b3;
    }
  }
  return out;
}

function project3D(vp, p) {
  const x = vp[0] * p[0] + vp[4] * p[1] + vp[8] * p[2] + vp[12];
  const y = vp[1] * p[0] + vp[5] * p[1] + vp[9] * p[2] + vp[13];
  const w = vp[3] * p[0] + vp[7] * p[1] + vp[11] * p[2] + vp[15];
  if (w <= 0.01) return null;
  return {
    x: (x / w * 0.5 + 0.5) * LW,
    y: (0.5 - y / w * 0.5) * LH,
    w
  };
}

function projectBounds(vp, minP, maxP, padX, padY) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, ok = false;
  for (let ix = 0; ix < 2; ix++) {
    for (let iy = 0; iy < 2; iy++) {
      for (let iz = 0; iz < 2; iz++) {
        const pt = project3D(vp, [ix ? maxP[0] : minP[0], iy ? maxP[1] : minP[1], iz ? maxP[2] : minP[2]]);
        if (!pt) continue;
        ok = true;
        if (pt.x < x0) x0 = pt.x;
        if (pt.y < y0) y0 = pt.y;
        if (pt.x > x1) x1 = pt.x;
        if (pt.y > y1) y1 = pt.y;
      }
    }
  }
  if (!ok) return { x: 0, y: 0, w: 0, h: 0 };
  x0 = Math.max(2, Math.round(x0 - (padX || 0)));
  y0 = Math.max(2, Math.round(y0 - (padY || 0)));
  x1 = Math.min(LW - 2, Math.round(x1 + (padX || 0)));
  y1 = Math.min(LH - 2, Math.round(y1 + (padY || 0)));
  return { x: x0, y: y0, w: Math.max(12, x1 - x0), h: Math.max(12, y1 - y0) };
}

// ---------- Mesh Builder ----------
function makeBuilder() {
  const v = [];
  function pushVert(p, n, uv, col, mat) {
    v.push(p[0], p[1], p[2], n[0], n[1], n[2], uv[0], uv[1], col[0], col[1], col[2], mat);
  }
  function tri(a, b, c, uva, uvb, uvc, col, mat, nOverride) {
    let n = nOverride;
    if (!n) {
      const e1x = b[0] - a[0], e1y = b[1] - a[1], e1z = b[2] - a[2];
      const e2x = c[0] - a[0], e2y = c[1] - a[1], e2z = c[2] - a[2];
      let nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x;
      const l = Math.hypot(nx, ny, nz) || 1;
      n = [nx / l, ny / l, nz / l];
    }
    pushVert(a, n, uva, col, mat);
    pushVert(b, n, uvb, col, mat);
    pushVert(c, n, uvc, col, mat);
  }
  function quad(a, b, c, d, uva, uvb, uvc, uvd, col, mat, nOverride) {
    tri(a, b, c, uva, uvb, uvc, col, mat, nOverride);
    tri(a, c, d, uva, uvc, uvd, col, mat, nOverride);
  }
  function box(cx, cy, cz, sx, sy, sz, col, mat, rotY, rotX, rotZ) {
    const hx = sx * 0.5, hy = sy * 0.5, hz = sz * 0.5;
    const cyr = Math.cos(rotY || 0), syr = Math.sin(rotY || 0);
    const cxr = Math.cos(rotX || 0), sxr = Math.sin(rotX || 0);
    const czr = Math.cos(rotZ || 0), szr = Math.sin(rotZ || 0);
    function xf(px, py, pz) {
      // Rz -> Rx -> Ry
      let x1 = px * czr - py * szr, y1 = px * szr + py * czr, z1 = pz;
      let y2 = y1 * cxr - z1 * sxr, z2 = y1 * sxr + z1 * cxr, x2 = x1;
      let x3 = x2 * cyr + z2 * syr, z3 = -x2 * syr + z2 * cyr, y3 = y2;
      return [cx + x3, cy + y3, cz + z3];
    }
    const p000 = xf(-hx, -hy, -hz), p100 = xf(hx, -hy, -hz);
    const p110 = xf(hx, hy, -hz),  p010 = xf(-hx, hy, -hz);
    const p001 = xf(-hx, -hy, hz), p101 = xf(hx, -hy, hz);
    const p111 = xf(hx, hy, hz),   p011 = xf(-hx, hy, hz);
    const u0 = [0, 0], u1 = [1, 0], u2 = [1, 1], u3 = [0, 1];
    // Front (+Z), Back (-Z), Right (+X), Left (-X), Top (+Y), Bottom (-Y)
    quad(p001, p101, p111, p011, u0, u1, u2, u3, col, mat);
    quad(p100, p000, p010, p110, u0, u1, u2, u3, col, mat);
    quad(p101, p100, p110, p111, u0, u1, u2, u3, col, mat);
    quad(p000, p001, p011, p010, u0, u1, u2, u3, col, mat);
    quad(p011, p111, p110, p010, u0, u1, u2, u3, col, mat);
    quad(p000, p100, p101, p001, u0, u1, u2, u3, col, mat);
  }
  function cyl(cx, cy, cz, rTop, rBot, h, segs, col, mat, rotX, rotZ) {
    const hy = h * 0.5;
    const cxr = Math.cos(rotX || 0), sxr = Math.sin(rotX || 0);
    const czr = Math.cos(rotZ || 0), szr = Math.sin(rotZ || 0);
    function xf(px, py, pz) {
      let x1 = px * czr - py * szr, y1 = px * szr + py * czr, z1 = pz;
      let y2 = y1 * cxr - z1 * sxr, z2 = y1 * sxr + z1 * cxr, x2 = x1;
      return [cx + x2, cy + y2, cz + z2];
    }
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      const c0 = Math.cos(a0), s0 = Math.sin(a0);
      const c1 = Math.cos(a1), s1 = Math.sin(a1);
      const b0 = xf(c0 * rBot, -hy, s0 * rBot);
      const b1 = xf(c1 * rBot, -hy, s1 * rBot);
      const t1 = xf(c1 * rTop, hy, s1 * rTop);
      const t0 = xf(c0 * rTop, hy, s0 * rTop);
      quad(b0, b1, t1, t0, [i / segs, 0], [(i + 1) / segs, 0], [(i + 1) / segs, 1], [i / segs, 1], col, mat);
      const topC = xf(0, hy, 0), botC = xf(0, -hy, 0);
      tri(topC, t0, t1, [0.5, 0.5], [0, 1], [1, 1], col, mat);
      tri(botC, b1, b0, [0.5, 0.5], [1, 0], [0, 0], col, mat);
    }
  }
  return { v, tri, quad, box, cyl };
}

// ---------- High-Res Procedural Atlas (512x512) ----------
// Top-Left  (0..0.5, 0..0.5):  Wooden "WORK ->" Sign
// Top-Right (0.5..1, 0..0.5):  Card Album Cover (dark leather + gold border + CARD ALBUM + 4 card slots)
// Bot-Left  (0..0.5, 0.5..1):  Extra camp crate stencil ("CAMP / EVICT")
// Bot-Right (0.5..1, 0.5..1):  Glowing Smartphone Screen ("PAY RENT")
function buildTentAtlas() {
  const cv = document.createElement("canvas");
  cv.width = 512; cv.height = 512;
  const g = cv.getContext("2d");

  // 1. Top-Left: Wooden "WORK ->" Sign (256x256)
  {
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, "#6c4b2d");
    gr.addColorStop(0.5, "#5a3d23");
    gr.addColorStop(1, "#48301b");
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 256);
    // Horizontal wood plank grain
    g.strokeStyle = "rgba(28,16,8,0.28)";
    g.lineWidth = 2;
    for (let y = 10; y < 256; y += 14) {
      g.beginPath(); g.moveTo(0, y); g.lineTo(256, y + Math.sin(y) * 3); g.stroke();
    }
    // Weathered plank border
    g.strokeStyle = "#2b1a0e";
    g.lineWidth = 10;
    g.strokeRect(5, 5, 246, 246);
    g.strokeStyle = "rgba(180,138,90,0.35)";
    g.lineWidth = 3;
    g.strokeRect(13, 13, 230, 230);
    // Subtle highlight bevel behind text, then deep dark charred "WORK" on top
    g.font = "900 68px Georgia, serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = "rgba(235,195,135,0.32)";
    g.fillText("WORK", 130, 98);
    g.fillStyle = "#160b04";
    g.fillText("WORK", 128, 96);
    // Thick right-pointing arrow "->"
    g.fillStyle = "#1c1008";
    g.fillRect(42, 168, 128, 22);
    g.beginPath();
    g.moveTo(164, 146);
    g.lineTo(218, 179);
    g.lineTo(164, 212);
    g.closePath();
    g.fill();
  }

  // 2. Top-Right: Card Album Cover (x: 256..512, y: 0..256)
  {
    const gr = g.createLinearGradient(256, 0, 512, 256);
    gr.addColorStop(0, "#4b2c1a");
    gr.addColorStop(0.5, "#3a2113");
    gr.addColorStop(1, "#2a170c");
    g.fillStyle = gr;
    g.fillRect(256, 0, 256, 256);
    // Embossed gold border
    g.strokeStyle = "#e0b455";
    g.lineWidth = 7;
    g.strokeRect(270, 14, 228, 228);
    g.strokeStyle = "#8a6625";
    g.lineWidth = 2;
    g.strokeRect(280, 24, 208, 208);
    // Header "CARD ALBUM"
    g.fillStyle = "#f2ca6b";
    g.font = "900 28px Georgia, serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("CARD ALBUM", 384, 54);
    // 4 mini embossed card slots (2x2)
    const slots = [[304, 80], [392, 80], [304, 158], [392, 158]];
    const acc = ["#d8a84a", "#78c8e8", "#d87a58", "#8cd488"];
    slots.forEach(([sx, sy], idx) => {
      g.fillStyle = "#22140c";
      g.fillRect(sx, sy, 72, 64);
      g.strokeStyle = "#cfa146";
      g.lineWidth = 3;
      g.strokeRect(sx, sy, 72, 64);
      g.fillStyle = acc[idx];
      g.globalAlpha = 0.78;
      g.beginPath();
      g.arc(sx + 36, sy + 32, 14, 0, Math.PI * 2);
      g.fill();
      g.globalAlpha = 1;
    });
  }

  // 3. Bottom-Left: Crate stencil (x: 0..256, y: 256..512)
  {
    g.fillStyle = "#5c4329";
    g.fillRect(0, 256, 256, 256);
    g.strokeStyle = "#332214";
    g.lineWidth = 8;
    g.strokeRect(6, 262, 244, 244);
    g.fillStyle = "rgba(25,15,8,0.65)";
    g.font = "bold 36px monospace";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("SUPPLIES", 128, 384);
  }

  // 4. Bottom-Right: Glowing Smartphone Screen (x: 256..512, y: 256..512)
  {
    const gr = g.createLinearGradient(256, 256, 512, 512);
    gr.addColorStop(0, "#195a78");
    gr.addColorStop(0.45, "#2ea8d4");
    gr.addColorStop(1, "#164862");
    g.fillStyle = gr;
    g.fillRect(256, 256, 256, 256);
    // Top status bar
    g.fillStyle = "rgba(8,22,32,0.55)";
    g.fillRect(264, 264, 240, 28);
    g.fillStyle = "#b8f4ff";
    g.fillRect(458, 273, 32, 11);
    // Rent alert card on phone screen
    g.fillStyle = "rgba(10,24,36,0.82)";
    g.fillRect(274, 308, 220, 128);
    g.strokeStyle = "#ff8a7a";
    g.lineWidth = 4;
    g.strokeRect(274, 308, 220, 128);
    g.fillStyle = "#ff8a7a";
    g.font = "900 32px sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("RENT DUE", 384, 348);
    // Gold PAY button
    g.fillStyle = "#e8bc58";
    g.fillRect(306, 378, 156, 42);
    g.fillStyle = "#1a1208";
    g.font = "900 26px sans-serif";
    g.fillText("PAY NOW", 384, 400);
    // Home bar
    g.fillStyle = "#a8ecff";
    g.fillRect(344, 480, 80, 10);
  }

  return cv;
}

// ---------- Build Static 3D Tent Interior + Outdoor Forest ----------
function buildStaticTentMesh() {
  const m = makeBuilder();
  const canvasDark = [0.30, 0.27, 0.20];
  const canvasMid  = [0.37, 0.34, 0.25];
  const canvasRoof = [0.33, 0.29, 0.21];
  const woodDark   = [0.32, 0.21, 0.12];
  const woodMid    = [0.46, 0.31, 0.18];
  const woodLight  = [0.56, 0.39, 0.23];
  const metalDark  = [0.22, 0.20, 0.18];
  const brassCol   = [0.76, 0.60, 0.26];
  const dirtCol    = [0.22, 0.18, 0.13];
  const rugCol     = [0.34, 0.30, 0.22];
  const bagCol     = [0.34, 0.37, 0.31];
  const bagPatch   = [0.52, 0.42, 0.28];

  const W = 1.24;     // half-width
  const ZB = -1.62;   // back wall
  const ZF = 2.60;    // behind camera
  const YE = 1.22;    // eave height
  const YR = 2.24;    // ridge height

  // 1. Dirt Floor
  m.quad([-W, 0, ZB], [W, 0, ZB], [W, 0, ZF], [-W, 0, ZF], [0, 0], [4, 0], [4, 6], [0, 6], dirtCol, 0, [0, 1, 0]);

  // 2. Left & Right Lower Side Canvas Walls (inward normals)
  m.quad([-W, 0, ZF], [-W, 0, ZB], [-W, YE, ZB], [-W, YE, ZF], [0, 0], [2, 0], [2, 1], [0, 1], canvasDark, 0, [1, 0, 0]);
  m.quad([W, 0, ZB], [W, 0, ZF], [W, YE, ZF], [W, YE, ZB], [0, 0], [2, 0], [2, 1], [0, 1], canvasDark, 0, [-1, 0, 0]);

  // 3. Pitched Left & Right Roof Canvas Panels (inward-downward normals)
  {
    const lLen = Math.hypot(W, YR - YE);
    const nL = [(YR - YE) / lLen, -W / lLen, 0];
    const nR = [-(YR - YE) / lLen, -W / lLen, 0];
    m.quad([-W, YE, ZF], [-W, YE, ZB], [0, YR, ZB], [0, YR, ZF], [0, 0], [2, 0], [2, 1.4], [0, 1.4], canvasRoof, 0, nL);
    m.quad([0, YR, ZF], [0, YR, ZB], [W, YE, ZB], [W, YE, ZF], [0, 0], [2, 0], [2, 1.4], [0, 1.4], canvasRoof, 0, nR);
  }

  // 4. Back Canvas Wall with Open Tent Window Cutout on the Right (x: 0.24..0.94, y: 0.62..1.48)
  const wx0 = 0.24, wx1 = 0.94, wy0 = 0.62, wy1 = 1.48;
  // Left of window (x: -W .. wx0, y: 0 .. YE)
  m.quad([-W, 0, ZB], [wx0, 0, ZB], [wx0, YE, ZB], [-W, YE, ZB], [0, 0], [1.2, 0], [1.2, 1], [0, 1], canvasMid, 0, [0, 0, 1]);
  // Below window (x: wx0 .. wx1, y: 0 .. wy0)
  m.quad([wx0, 0, ZB], [wx1, 0, ZB], [wx1, wy0, ZB], [wx0, wy0, ZB], [1.2, 0], [1.8, 0], [1.8, 0.5], [1.2, 0.5], canvasMid, 0, [0, 0, 1]);
  // Right of window (x: wx1 .. W, y: 0 .. YE)
  m.quad([wx1, 0, ZB], [W, 0, ZB], [W, YE, ZB], [wx1, YE, ZB], [1.8, 0], [2.1, 0], [2.1, 1], [1.8, 1], canvasMid, 0, [0, 0, 1]);
  // Upper gable left triangle (-W,YE -> 0,YE -> 0,YR)
  m.tri([-W, YE, ZB], [0, YE, ZB], [0, YR, ZB], [0, 1], [1, 1], [1, 2], canvasMid, 0, [0, 0, 1]);
  // Upper gable right (between 0..W, YE..YR, with window top notch wy1=1.48 at wx0..wx1)
  // Left sliver of right gable (x: 0..wx0, y: YE..gableY(x))
  const gY = (x) => YR - (YR - YE) * (Math.abs(x) / W);
  m.quad([0, YE, ZB], [wx0, YE, ZB], [wx0, gY(wx0), ZB], [0, YR, ZB], [1, 1], [1.2, 1], [1.2, 1.85], [1, 2], canvasMid, 0, [0, 0, 1]);
  // Above window (x: wx0..wx1, y: wy1..gableY(x))
  m.quad([wx0, wy1, ZB], [wx1, wy1, ZB], [wx1, gY(wx1), ZB], [wx0, gY(wx0), ZB], [1.2, 1.2], [1.8, 1.2], [1.8, 1.45], [1.2, 1.85], canvasMid, 0, [0, 0, 1]);
  // Right sliver above eave (x: wx1..W, y: YE..gY(wx1))
  m.tri([wx1, YE, ZB], [W, YE, ZB], [wx1, gY(wx1), ZB], [1.8, 1], [2.1, 1], [1.8, 1.45], canvasMid, 0, [0, 0, 1]);

  // 5. Tent Window Rolled-Up Top Flap + Tied-Back Curtains + Stitched Trim
  // Rolled canvas cylinder across top of window
  m.cyl((wx0 + wx1) * 0.5, wy1 + 0.04, ZB + 0.05, 0.050, 0.050, (wx1 - wx0) + 0.08, 10, [0.54, 0.49, 0.37], 0, 0, Math.PI * 0.5);
  // Two twine straps holding rolled flap
  m.box(wx0 + 0.16, wy1 + 0.04, ZB + 0.05, 0.022, 0.115, 0.115, woodDark, 1);
  m.box(wx1 - 0.16, wy1 + 0.04, ZB + 0.05, 0.022, 0.115, 0.115, woodDark, 1);
  // Tied-back angled left & right canvas curtains framing the window
  m.box(wx0 + 0.04, (wy0 + wy1) * 0.5 + 0.04, ZB + 0.04, 0.11, (wy1 - wy0) * 0.92, 0.05, [0.34, 0.30, 0.22], 0, 0.28, 0, 0.09);
  m.box(wx1 - 0.04, (wy0 + wy1) * 0.5 + 0.04, ZB + 0.04, 0.11, (wy1 - wy0) * 0.92, 0.05, [0.34, 0.30, 0.22], 0, -0.28, 0, -0.09);
  // Window sill stitched flap edge
  m.box((wx0 + wx1) * 0.5, wy0 - 0.015, ZB + 0.02, (wx1 - wx0) + 0.06, 0.045, 0.035, [0.27, 0.24, 0.18], 0);

  // 6. Center Heavy-Duty Zipper Seam (x = 0.08, floor to ridge)
  const zipX = 0.08;
  m.box(zipX, YR * 0.49, ZB + 0.012, 0.055, YR * 0.96, 0.014, [0.16, 0.14, 0.11], 0);
  // Brass zipper teeth segments
  for (let y = 0.10; y < YR - 0.14; y += 0.055) {
    m.box(zipX, y, ZB + 0.022, 0.020, 0.022, 0.012, brassCol, 3);
  }
  // Chunky brass zipper pull tab near bottom
  m.box(zipX, 0.14, ZB + 0.034, 0.038, 0.075, 0.020, brassCol, 3);

  // 7. Wooden Tent Poles (Ridge Beam, Back Upright Pole, Eave Rails, Corner Posts)
  m.box(0, YR - 0.035, (ZB + ZF) * 0.5, 0.075, 0.075, ZF - ZB, woodMid, 1);
  m.box(0, YR * 0.5, ZB + 0.045, 0.07, YR, 0.07, woodDark, 1);
  // Side eave rails
  m.box(-W + 0.035, YE - 0.03, (ZB + ZF) * 0.5, 0.06, 0.06, ZF - ZB, woodDark, 1);
  m.box( W - 0.035, YE - 0.03, (ZB + ZF) * 0.5, 0.06, 0.06, ZF - ZB, woodDark, 1);
  // Back corner vertical poles
  m.box(-W + 0.04, YE * 0.5, ZB + 0.04, 0.06, YE, 0.06, woodDark, 1);
  m.box( W - 0.04, YE * 0.5, ZB + 0.04, 0.06, YE, 0.06, woodDark, 1);

  // 8. Hanging Wooden "WORK ->" Sign (Left-Center Back Wall)
  const signX = -0.38, signY = 1.18, signZ = ZB + 0.055;
  // Wooden sign board body
  m.box(signX, signY, signZ - 0.015, 0.56, 0.36, 0.03, woodDark, 1);
  // Textured front face (Top-Left quadrant of atlas: u 0..0.5, v 0..0.5)
  const sw = 0.275, sh = 0.175;
  m.quad(
    [signX - sw, signY - sh, signZ + 0.002],
    [signX + sw, signY - sh, signZ + 0.002],
    [signX + sw, signY + sh, signZ + 0.002],
    [signX - sw, signY + sh, signZ + 0.002],
    [0.01, 0.49], [0.49, 0.49], [0.49, 0.01], [0.01, 0.01],
    [1.0, 0.98, 0.92], 5, [0, 0, 1]
  );
  // V-shaped hanging twine ropes + brass peg
  m.box(signX - 0.10, signY + 0.25, signZ - 0.01, 0.014, 0.22, 0.014, woodLight, 1, 0, 0, -0.58);
  m.box(signX + 0.10, signY + 0.25, signZ - 0.01, 0.014, 0.22, 0.014, woodLight, 1, 0, 0,  0.58);
  m.cyl(signX, signY + 0.35, signZ - 0.01, 0.022, 0.022, 0.04, 8, brassCol, 3, Math.PI * 0.5, 0);

  // 9. Wooden Folding Camp Table + 3D Card Album on Left Midground
  const tx = -0.46, tz = -0.84, th = 0.56;
  // Planked tabletop (3 wooden slats)
  for (let i = -1; i <= 1; i++) {
    m.box(tx, th, tz + i * 0.145, 0.52, 0.036, 0.132, i === 0 ? woodLight : woodMid, 1, 0.14, 0, 0);
  }
  // Crossed X-frame folding legs (left & right pairs)
  for (const side of [-0.20, 0.20]) {
    const lx = tx + side * Math.cos(0.14), lz = tz - side * Math.sin(0.14);
    m.box(lx, th * 0.48, lz, 0.042, 0.64, 0.042, woodDark, 1, 0.14,  0.46, 0);
    m.box(lx, th * 0.48, lz, 0.042, 0.64, 0.042, woodDark, 1, 0.14, -0.46, 0);
  }
  // Lower stretcher bar
  m.box(tx, 0.22, tz, 0.44, 0.034, 0.034, woodDark, 1, 0.14, 0, 0);

  // Wooden bookstand easel on top of table + 3D Card Album
  const ax = tx + 0.02, ay = th + 0.19, az = tz + 0.02;
  const aYaw = 0.34, aPitch = -0.26;
  // Easel lip & back prop
  m.box(ax, th + 0.032, az + 0.05, 0.32, 0.028, 0.05, woodDark, 1, aYaw, 0, 0);
  m.box(ax - 0.04, th + 0.14, az - 0.08, 0.18, 0.24, 0.028, woodDark, 1, aYaw, 0.38, 0);
  // Card Album leather body
  m.box(ax, ay, az, 0.28, 0.33, 0.062, [0.28, 0.17, 0.10], 1, aYaw, aPitch, 0);
  // Cream page block along right/top edges
  m.box(ax + 0.006, ay, az + 0.002, 0.27, 0.31, 0.044, [0.82, 0.77, 0.66], 0, aYaw, aPitch, 0);
  // Crisp textured Card Album front cover (Top-Right quadrant of atlas: u 0.5..1, v 0..0.5)
  {
    const cyr = Math.cos(aYaw), syr = Math.sin(aYaw);
    const cxr = Math.cos(aPitch), sxr = Math.sin(aPitch);
    const xfA = (px, py, pz) => {
      const y1 = py * cxr - pz * sxr, z1 = py * sxr + pz * cxr, x1 = px;
      return [ax + x1 * cyr + z1 * syr, ay + y1, az - x1 * syr + z1 * cyr];
    };
    const hw = 0.138, hh = 0.162, fz = 0.033;
    m.quad(
      xfA(-hw, -hh, fz), xfA(hw, -hh, fz), xfA(hw, hh, fz), xfA(-hw, hh, fz),
      [0.51, 0.49], [0.99, 0.49], [0.99, 0.01], [0.51, 0.01],
      [1.0, 0.98, 0.94], 5
    );
  }

  // 10. Groundsheet Rug + Patched Quilted Sleeping Bag (Right Floor)
  m.box(0.06, 0.012, -0.35, 1.72, 0.018, 1.85, rugCol, 2);
  // Sleeping bag body (angled slightly toward camera)
  const bx = 0.34, bz = -0.18, bYaw = -0.22;
  m.box(bx, 0.072, bz, 0.66, 0.12, 1.24, bagCol, 2, bYaw, 0, 0);
  // Raised quilted baffle ridges
  for (let k = -2; k <= 2; k++) {
    const offZ = k * 0.21;
    const rx = bx + offZ * Math.sin(bYaw), rz = bz + offZ * Math.cos(bYaw);
    m.box(rx, 0.125, rz, 0.62, 0.032, 0.14, [0.38, 0.41, 0.34], 2, bYaw, 0, 0);
  }
  // Rolled pillow / hood at far end of sleeping bag
  {
    const hz = -0.54;
    const px = bx + hz * Math.sin(bYaw), pz = bz + hz * Math.cos(bYaw);
    m.box(px, 0.125, pz, 0.64, 0.12, 0.24, [0.30, 0.33, 0.27], 2, bYaw, 0, 0);
  }
  // Worn tan fabric patches on sleeping bag
  m.box(bx - 0.10, 0.142, bz + 0.14, 0.16, 0.012, 0.13, bagPatch, 2, bYaw + 0.12, 0, 0);
  m.box(bx + 0.14, 0.142, bz - 0.16, 0.14, 0.012, 0.12, [0.46, 0.37, 0.25], 2, bYaw - 0.15, 0, 0);

  // 11. Glowing 3D Smartphone resting on the sleeping bag (PHONE / PAY RENT hotspot!)
  const phX = 0.24, phY = 0.168, phZ = -0.02;
  const phYaw = -0.18, phPitch = -0.92;
  // Dark slate phone chassis
  m.box(phX, phY, phZ, 0.145, 0.24, 0.024, [0.12, 0.14, 0.17], 3, phYaw, phPitch, 0);
  // Subtle metallic rim
  m.box(phX, phY, phZ - 0.002, 0.152, 0.246, 0.016, [0.36, 0.40, 0.46], 3, phYaw, phPitch, 0);
  // Crisp glowing screen face (Bottom-Right quadrant of atlas: u 0.5..1, v 0.5..1)
  {
    const cyr = Math.cos(phYaw), syr = Math.sin(phYaw);
    const cxr = Math.cos(phPitch), sxr = Math.sin(phPitch);
    const xfP = (px, py, pz) => {
      const y1 = py * cxr - pz * sxr, z1 = py * sxr + pz * cxr, x1 = px;
      return [phX + x1 * cyr + z1 * syr, phY + y1, phZ - x1 * syr + z1 * cyr];
    };
    const hw = 0.064, hh = 0.106, fz = 0.014;
    m.quad(
      xfP(-hw, -hh, fz), xfP(hw, -hh, fz), xfP(hw, hh, fz), xfP(-hw, hh, fz),
      [0.51, 0.99], [0.99, 0.99], [0.99, 0.51], [0.51, 0.51],
      [1.0, 1.0, 1.0], 5
    );
  }

  // 12. Cozy Camp Props: Small Wooden Supply Crate + Tin Camp Mug on Front-Left Floor
  const crX = -0.58, crZ = -0.04;
  m.box(crX, 0.14, crZ, 0.34, 0.28, 0.30, woodMid, 1, 0.24, 0, 0);
  m.box(crX, 0.275, crZ, 0.36, 0.025, 0.32, woodDark, 1, 0.24, 0, 0);
  // Tin camp mug on crate
  m.cyl(crX + 0.05, 0.335, crZ - 0.02, 0.044, 0.040, 0.095, 10, [0.58, 0.62, 0.64], 3);
  m.box(crX + 0.10, 0.335, crZ - 0.02, 0.035, 0.055, 0.014, [0.46, 0.50, 0.52], 3);

  // 13. Outdoor Forest Diorama beyond the open tent window (Mat 6)
  // Sky backdrop quad
  m.quad(
    [-5.5, -1.0, -13.5], [7.5, -1.0, -13.5], [7.5, 8.5, -13.5], [-5.5, 8.5, -13.5],
    [0, 0.46], [1, 0.46], [1, 1.0], [0, 1.0],
    [0.10, 0.16, 0.30], 6, [0, 0, 1]
  );
  // Forest ground & winding trail
  m.quad(
    [-4.5, -0.08, -13.2], [6.5, -0.08, -13.2], [6.5, -0.08, ZB - 0.05], [-4.5, -0.08, ZB - 0.05],
    [0, 0], [1, 0], [1, 0.4], [0, 0.4],
    [0.11, 0.16, 0.12], 6, [0, 1, 0]
  );
  // Subtle moonlit dirt path leading into the pines
  m.quad(
    [0.42, -0.06, -10.5], [0.92, -0.06, -10.5], [0.85, -0.06, ZB - 0.08], [0.38, -0.06, ZB - 0.08],
    [0, 0], [1, 0], [1, 0.4], [0, 0.4],
    [0.24, 0.22, 0.18], 6, [0, 1, 0]
  );
  // Blocky 3D Pine Trees at multiple depths
  const trees = [
    [-0.25, -3.4, 2.5, 0.58],
    [ 1.38, -3.2, 2.7, 0.62],
    [ 0.12, -5.2, 3.2, 0.72],
    [ 1.15, -5.6, 3.4, 0.74],
    [-0.65, -6.8, 3.8, 0.82],
    [ 1.85, -6.5, 3.6, 0.78],
    [ 0.62, -8.8, 4.2, 0.90],
    [-0.15, -9.6, 4.5, 0.95],
    [ 1.48, -9.4, 4.3, 0.92],
  ];
  for (const [px, pz, ph, pr] of trees) {
    // Trunk
    m.box(px, ph * 0.24, pz, pr * 0.24, ph * 0.48, pr * 0.24, [0.16, 0.11, 0.08], 6);
    // 3 tiered tapered evergreen pine cones
    for (let t = 0; t < 3; t++) {
      const f = t / 3;
      const br = pr * (0.72 - f * 0.20);
      const bh = ph * (0.34 - f * 0.04);
      const by = ph * (0.42 + f * 0.22);
      const col = [0.08 + t * 0.02, 0.21 + t * 0.03, 0.14 + t * 0.02];
      m.cyl(px, by, pz, br * 0.14, br, bh, 6, col, 6);
    }
    // Top pine spire cone
    m.cyl(px, ph * 0.96, pz, 0.02, pr * 0.28, ph * 0.26, 6, [0.12, 0.26, 0.17], 6);
  }

  return new Float32Array(m.v);
}

// ---------- Build Dynamic Hanging Oil Lantern (Origin at Ridge Hook Pivot) ----------
function buildLanternMesh() {
  const m = makeBuilder();
  const metal = [0.16, 0.14, 0.13];
  const brass = [0.68, 0.52, 0.22];
  const flame = [1.0, 0.72, 0.24];
  const core  = [1.0, 0.92, 0.56];

  // Pivot is at (0, 0, 0) on the ridge pole; lantern hangs down to y = -0.54
  // Hanging chain/rod
  m.box(0, -0.14, 0, 0.014, 0.28, 0.014, metal, 3);
  // Top bail loop & chimney cap
  m.box(0, -0.29, 0, 0.08, 0.018, 0.018, metal, 3);
  m.cyl(0, -0.33, 0, 0.032, 0.068, 0.055, 8, metal, 3);
  m.cyl(0, -0.37, 0, 0.075, 0.075, 0.022, 8, brass, 3);
  // Glowing glass globe + bright inner flame core (Mat 4 Emissive)
  m.cyl(0, -0.445, 0, 0.056, 0.052, 0.13, 10, flame, 4);
  m.box(0, -0.445, 0.012, 0.038, 0.068, 0.038, core, 4);
  // 4 thin vertical protective wire guards
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    m.box(Math.cos(a) * 0.068, -0.445, Math.sin(a) * 0.068, 0.010, 0.14, 0.010, metal, 3);
  }
  // Bottom oil reservoir base
  m.cyl(0, -0.525, 0, 0.072, 0.082, 0.048, 10, metal, 3);
  m.cyl(0, -0.555, 0, 0.086, 0.086, 0.016, 10, brass, 3);

  return new Float32Array(m.v);
}

// ---------- WebGL2 State ----------
let gl = null, prog = null, locs = {};
let vaoStatic = null, vboStatic = null, countStatic = 0;
let vaoLantern = null, vboLantern = null, countLantern = 0;
let texAtlas = null;
let ready = false, initFailed = false;
let nightOverride = null; // null = follow game pr(), true = force night, false = force day

const ID_M = new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]);
const ID_N = new Float32Array([1,0,0, 0,1,0, 0,0,1]);
const _LAN_M = new Float32Array(16);
const _LAN_N = new Float32Array(9);

function compile(g, type, src) {
  const s = g.createShader(type);
  g.shaderSource(s, src);
  g.compileShader(s);
  if (!g.getShaderParameter(s, g.COMPILE_STATUS)) {
    const err = g.getShaderInfoLog(s);
    g.deleteShader(s);
    throw new Error("TENT shader: " + err);
  }
  return s;
}

function setupVao(g, data) {
  const vao = g.createVertexArray();
  const vbo = g.createBuffer();
  g.bindVertexArray(vao);
  g.bindBuffer(g.ARRAY_BUFFER, vbo);
  g.bufferData(g.ARRAY_BUFFER, data, g.STATIC_DRAW);
  g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 3, g.FLOAT, false, STRIDE, 0);
  g.enableVertexAttribArray(1); g.vertexAttribPointer(1, 3, g.FLOAT, false, STRIDE, 12);
  g.enableVertexAttribArray(2); g.vertexAttribPointer(2, 2, g.FLOAT, false, STRIDE, 24);
  g.enableVertexAttribArray(3); g.vertexAttribPointer(3, 3, g.FLOAT, false, STRIDE, 32);
  g.enableVertexAttribArray(4); g.vertexAttribPointer(4, 1, g.FLOAT, false, STRIDE, 44);
  g.bindVertexArray(null);
  return { vao, vbo, count: data.length / 12 };
}

function ensureInit(g) {
  if (ready && gl === g) return true;
  if (initFailed) return false;
  try {
    gl = g;
    const vs = compile(gl, gl.VERTEX_SHADER, TENT_VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, TENT_FRAG);
    prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error("TENT link: " + gl.getProgramInfoLog(prog));
    }
    gl.deleteShader(vs); gl.deleteShader(fs);
    locs = {
      uVP: gl.getUniformLocation(prog, "uVP"),
      uModel: gl.getUniformLocation(prog, "uModel"),
      uNormMat: gl.getUniformLocation(prog, "uNormMat"),
      uCamPos: gl.getUniformLocation(prog, "uCamPos"),
      uLanternPos: gl.getUniformLocation(prog, "uLanternPos"),
      uLanternCol: gl.getUniformLocation(prog, "uLanternCol"),
      uTime: gl.getUniformLocation(prog, "uTime"),
      uDayMix: gl.getUniformLocation(prog, "uDayMix"),
      uAtlas: gl.getUniformLocation(prog, "uAtlas"),
    };
    const st = setupVao(gl, buildStaticTentMesh());
    vaoStatic = st.vao; vboStatic = st.vbo; countStatic = st.count;
    const ln = setupVao(gl, buildLanternMesh());
    vaoLantern = ln.vao; vboLantern = ln.vbo; countLantern = ln.count;

    const atlasCv = buildTentAtlas();
    texAtlas = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texAtlas);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlasCv);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    ready = true;
    return true;
  } catch (e) {
    console.error("REAL_TENT init failed:", e);
    initFailed = true;
    return false;
  }
}

const PERSP = mat4Persp(50 * Math.PI / 180, LW / LH, 0.08, 40.0);
let lastHotspots = null;

function draw(ctx, frameTick, isNightFlag, playTransitionActive) {
  const hostGL = window.REAL_APT_GL && window.REAL_APT_GL.prepareExternal
    ? window.REAL_APT_GL.prepareExternal()
    : null;
  if (!hostGL || !hostGL.gl || !ensureInit(hostGL.gl)) return false;

  const g = hostGL.gl;
  const tSec = performance.now() * 0.001;
  const night = nightOverride !== null ? !!nightOverride : !!isNightFlag;
  const dayMix = night ? 0.0 : 1.0;

  // Subtle organic camera breathing (very gentle so UI stays rock solid)
  const camPos = [
    0.0 + Math.sin(tSec * 0.35) * 0.012,
    1.00 + Math.cos(tSec * 0.48) * 0.008,
    2.24
  ];
  const camTarget = [0.02, 0.88, -0.58];
  const view = mat4LookAt(camPos, camTarget, [0, 1, 0]);
  const vp = mat4Mul(PERSP, view);

  // Hanging lantern sway & warm flame flicker
  const sway = Math.sin(tSec * 1.15) * 0.035;
  const cs = Math.cos(sway), sn = Math.sin(sway);
  const pivX = 0.02, pivY = 2.18, pivZ = -1.04;
  _LAN_M[0] = cs;  _LAN_M[1] = sn;  _LAN_M[2] = 0;  _LAN_M[3] = 0;
  _LAN_M[4] = -sn; _LAN_M[5] = cs;  _LAN_M[6] = 0;  _LAN_M[7] = 0;
  _LAN_M[8] = 0;   _LAN_M[9] = 0;   _LAN_M[10] = 1; _LAN_M[11] = 0;
  _LAN_M[12] = pivX; _LAN_M[13] = pivY; _LAN_M[14] = pivZ; _LAN_M[15] = 1;
  _LAN_N[0] = cs; _LAN_N[1] = sn; _LAN_N[2] = 0;
  _LAN_N[3] = -sn; _LAN_N[4] = cs; _LAN_N[5] = 0;
  _LAN_N[6] = 0; _LAN_N[7] = 0; _LAN_N[8] = 1;

  const lanWorld = [pivX + sn * 0.445, pivY - cs * 0.445, pivZ];
  const flick = 0.94 + 0.06 * Math.sin(tSec * 7.3) + 0.035 * Math.sin(tSec * 13.7 + 1.1);
  const lanCol = [1.0 * flick, 0.67 * flick, 0.28 * flick];

  // Render 3D Tent to shared #glc at full DPR
  g.viewport(0, 0, hostGL.w, hostGL.h);
  g.enable(g.DEPTH_TEST);
  g.depthMask(true);
  g.disable(g.BLEND);
  g.disable(g.CULL_FACE);
  g.clearColor(0.04, 0.04, 0.05, 1.0);
  g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);

  g.useProgram(prog);
  g.uniformMatrix4fv(locs.uVP, false, vp);
  g.uniform3f(locs.uCamPos, camPos[0], camPos[1], camPos[2]);
  g.uniform3f(locs.uLanternPos, lanWorld[0], lanWorld[1], lanWorld[2]);
  g.uniform3f(locs.uLanternCol, lanCol[0], lanCol[1], lanCol[2]);
  g.uniform1f(locs.uTime, tSec);
  g.uniform1f(locs.uDayMix, dayMix);
  g.activeTexture(g.TEXTURE0);
  g.bindTexture(g.TEXTURE_2D, texAtlas);
  g.uniform1i(locs.uAtlas, 0);

  // 1. Static Tent Interior + Forest
  g.uniformMatrix4fv(locs.uModel, false, ID_M);
  g.uniformMatrix3fv(locs.uNormMat, false, ID_N);
  g.bindVertexArray(vaoStatic);
  g.drawArrays(g.TRIANGLES, 0, countStatic);

  // 2. Swaying Oil Lantern
  g.uniformMatrix4fv(locs.uModel, false, _LAN_M);
  g.uniformMatrix3fv(locs.uNormMat, false, _LAN_N);
  g.bindVertexArray(vaoLantern);
  g.drawArrays(g.TRIANGLES, 0, countLantern);

  // Cleanly restore GL state for apartment renderer
  g.bindVertexArray(null);
  g.enable(g.CULL_FACE);

  // Zero-blit DOM layering when idle; blit to 2D canvas during PLAY iris transition
  const useLayered = !!hostGL.layered && !playTransitionActive;
  if (useLayered) {
    if (window.REAL_APT_GL.setVisible) window.REAL_APT_GL.setVisible(true);
    ctx.clearRect(0, 0, LW, LH);
  } else {
    const smPrev = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(hostGL.canvas, 0, 0, LW, LH);
    ctx.imageSmoothingEnabled = smPrev;
  }

  // Soft warm lantern glow halo in 2D overlay
  const pLan = project3D(vp, lanWorld);
  if (pLan) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const rad = 54 + 4 * flick;
    const gr = ctx.createRadialGradient(pLan.x, pLan.y, 2, pLan.x, pLan.y, rad);
    gr.addColorStop(0, "rgba(255,205,96,0.44)");
    gr.addColorStop(0.38, "rgba(255,152,48,0.18)");
    gr.addColorStop(1, "rgba(255,140,40,0)");
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.arc(pLan.x, pLan.y, rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Project exact 3D bounding boxes for the 3 tent hotspots
  lastHotspots = {
    play: projectBounds(vp, [0.02, 0.56, -1.64], [0.96, 1.56, -1.56], 6, 6),
    pack: projectBounds(vp, [-0.64, 0.54, -0.98], [-0.26, 0.96, -0.68], 6, 6),
    domicile: projectBounds(vp, [0.08, 0.08, -0.22], [0.36, 0.30, 0.10], 10, 10)
  };
  return true;
}

window.REAL_TENT = {
  draw,
  getHotspots: () => lastHotspots,
  setNightOverride: (v) => { nightOverride = (v === null || v === undefined) ? null : !!v; return nightOverride; },
  getNightOverride: () => nightOverride,
  isReady: () => ready
};
})();
