/* ==== WebGL2 Scene Builder & Procedural Textures for Real Apartment ==== */
(function(){
"use strict";

const XW = 2.05, ZF = 0.0, ZCH = 4.25, XB = 0.85, ZB = 5.45, YC = 3.00;
const WIN = { z1: 2.40, z2: 4.08, y1: 1.02, y2: 2.38, depth: 0.28 };
const STOOL = { x: XW - 0.34, z: (WIN.z1 + WIN.z2) / 2, r: 0.21, h: 0.81 }; // Pass 5: centered under window (z = 3.24)
const DESK = { z1: 2.05, z2: 3.55, w: 0.68, h: 0.78 };
const BULB = { x: 0, y: 2.24, z: 2.75 };
const CAL = { u0: 0.56, u1: 0.94, yBot: 1.12, yMid: 1.65, yTop: 2.18 };
// v128 WIP 3D Card Album layout on the back-left 45-deg chamfer wall (u along wall from left wall toward door)
const ALBUM_SPOT = {
  chamLen: Math.hypot(XW - XB, ZB - ZCH),
  shelfU0: 0.05, shelfU1: 0.49, shelfY: 1.38, shelfDepth: 0.25,
  albU0: 0.16, albU1: 0.38, albH: 0.22, albBack: 0.045, albFront: 0.135,
  albMidU: 0.27, albHalfW: 0.110, albHalfH: 0.185, albHalfT: 0.026, albLean: 0.20, albRestOff: 0.088,
  tableU0: 0.07, tableU1: 0.48, tableY: 0.64, tableDepth: 0.38
};
const CORK = { u0: 0.14, u1: 0.86, yBot: 1.10, yTop: 2.18 };
// v128 WIP: 4 diegetic cracked-tile standing spots (aligned to 0.36m floor tile grid)
const STANDING_SPOTS = [
  { id: "front",      x:  0.00, y: 1.48, z: 0.36, yaw: 0,                   pitch: -5 * Math.PI / 180 },
  { id: "center",     x:  0.00, y: 1.48, z: 2.34, yaw: 0,                   pitch: -4 * Math.PI / 180 },
  { id: "album",      x: -0.54, y: 1.48, z: 4.14, yaw: -42 * Math.PI / 180, pitch: -7 * Math.PI / 180 },
  { id: "cork",       x:  0.54, y: 1.48, z: 4.14, yaw:  38 * Math.PI / 180, pitch: -5 * Math.PI / 180 },
];

function v3Sub(a, b) { return [a[0]-b[0], a[1]-b[1], a[2]-b[2]]; }
function v3Cross(a, b) { return [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]]; }
function v3Norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0]/l, a[1]/l, a[2]/l]; }

// 13 floats per vertex: pos(3), norm(3), uv(2), mat(1), extra(4)
class MeshBuilder {
  constructor() { this.v = []; }
  pushVert(p, n, uv, mat, ex) {
    this.v.push(
      p[0], p[1], p[2],
      n[0], n[1], n[2],
      uv[0], uv[1],
      mat,
      ex[0], ex[1], ex[2], ex[3]
    );
  }
  addQuad(p0, p1, p2, p3, uv0, uv1, uv2, uv3, mat, ex, forcedNorm) {
    const n = forcedNorm || v3Norm(v3Cross(v3Sub(p1, p0), v3Sub(p3, p0)));
    this.pushVert(p0, n, uv0, mat, ex);
    this.pushVert(p1, n, uv1, mat, ex);
    this.pushVert(p2, n, uv2, mat, ex);
    this.pushVert(p0, n, uv0, mat, ex);
    this.pushVert(p2, n, uv2, mat, ex);
    this.pushVert(p3, n, uv3, mat, ex);
  }
  addBox(x0, y0, z0, x1, y1, z1, mat, ex) {
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), dz = Math.abs(z1 - z0);
    // Pass 24: city building side walls (+/-Z faces) carry their horizontal span (dx) encoded in the
    // fractional part of vExtra.w (style stays the integer part) so the shader can keep edge margins.
    let exSide = ex;
    if (mat === 16 && ex && (Math.round(ex[3]) === 0 || Math.round(ex[3]) === 1 || Math.round(ex[3]) === 3) && Math.abs(ex[3] - Math.round(ex[3])) < 1e-6) {
      exSide = [ex[0], ex[1], ex[2], Math.round(ex[3]) + Math.min(dx, 9.9) * 0.045];
    }
    // +Z
    this.addQuad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0],[dx,0],[dx,dy],[0,dy], mat, exSide, [0,0,1]);
    // -Z
    this.addQuad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0],[dx,0],[dx,dy],[0,dy], mat, exSide, [0,0,-1]);
    // +X
    this.addQuad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[0,0],[dz,0],[dz,dy],[0,dy], mat, ex, [1,0,0]);
    // -X
    this.addQuad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[0,0],[dz,0],[dz,dy],[0,dy], mat, ex, [-1,0,0]);
    // +Y
    this.addQuad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,0],[dx,0],[dx,dz],[0,dz], mat, ex, [0,1,0]);
    // -Y
    this.addQuad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[0,0],[dx,0],[dx,dz],[0,dz], mat, ex, [0,-1,0]);
  }
  addCyl(p0, p1, r0, r1, segs, mat, ex) {
    const axis = v3Sub(p1, p0);
    const len = Math.hypot(axis[0], axis[1], axis[2]) || 1;
    const dir = [axis[0]/len, axis[1]/len, axis[2]/len];
    const up = Math.abs(dir[1]) < 0.9 ? [0,1,0] : [1,0,0];
    const t1 = v3Norm(v3Cross(up, dir));
    const t2 = v3Cross(dir, t1);
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
      const n0 = [t1[0]*c0 + t2[0]*s0, t1[1]*c0 + t2[1]*s0, t1[2]*c0 + t2[2]*s0];
      const n1 = [t1[0]*c1 + t2[0]*s1, t1[1]*c1 + t2[1]*s1, t1[2]*c1 + t2[2]*s1];
      const q0 = [p0[0]+n0[0]*r0, p0[1]+n0[1]*r0, p0[2]+n0[2]*r0];
      const q1 = [p0[0]+n1[0]*r0, p0[1]+n1[1]*r0, p0[2]+n1[2]*r0];
      const q2 = [p1[0]+n1[0]*r1, p1[1]+n1[1]*r1, p1[2]+n1[2]*r1];
      const q3 = [p1[0]+n0[0]*r1, p1[1]+n0[1]*r1, p1[2]+n0[2]*r1];
      const u0 = i / segs, u1 = (i + 1) / segs;
      this.pushVert(q0, n0, [u0, 0], mat, ex);
      this.pushVert(q1, n1, [u1, 0], mat, ex);
      this.pushVert(q2, n1, [u1, len], mat, ex);
      this.pushVert(q0, n0, [u0, 0], mat, ex);
      this.pushVert(q2, n1, [u1, len], mat, ex);
      this.pushVert(q3, n0, [u0, len], mat, ex);
    }
    // Top & bottom caps
    const nd = [-dir[0], -dir[1], -dir[2]];
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
      const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
      const n0 = [t1[0]*c0 + t2[0]*s0, t1[1]*c0 + t2[1]*s0, t1[2]*c0 + t2[2]*s0];
      const n1 = [t1[0]*c1 + t2[0]*s1, t1[1]*c1 + t2[1]*s1, t1[2]*c1 + t2[2]*s1];
      if (r1 > 0.001) {
        this.pushVert(p1, dir, [0.5, 0.5], mat, ex);
        this.pushVert([p1[0]+n0[0]*r1, p1[1]+n0[1]*r1, p1[2]+n0[2]*r1], dir, [0.5+c0*0.5, 0.5+s0*0.5], mat, ex);
        this.pushVert([p1[0]+n1[0]*r1, p1[1]+n1[1]*r1, p1[2]+n1[2]*r1], dir, [0.5+c1*0.5, 0.5+s1*0.5], mat, ex);
      }
      if (r0 > 0.001) {
        this.pushVert(p0, nd, [0.5, 0.5], mat, ex);
        this.pushVert([p0[0]+n1[0]*r0, p0[1]+n1[1]*r0, p0[2]+n1[2]*r0], nd, [0.5+c1*0.5, 0.5+s1*0.5], mat, ex);
        this.pushVert([p0[0]+n0[0]*r0, p0[1]+n0[1]*r0, p0[2]+n0[2]*r0], nd, [0.5+c0*0.5, 0.5+s0*0.5], mat, ex);
      }
    }
  }
  addEllipsoid(cx, cy, cz, rx, ry, rz, segsU, segsV, mat, ex) {
    for (let iv = 0; iv < segsV; iv++) {
      const v0 = (iv / segsV) * Math.PI, v1 = ((iv + 1) / segsV) * Math.PI;
      const sv0 = Math.sin(v0), cv0 = Math.cos(v0), sv1 = Math.sin(v1), cv1 = Math.cos(v1);
      for (let iu = 0; iu < segsU; iu++) {
        const u0 = (iu / segsU) * Math.PI * 2, u1 = ((iu + 1) / segsU) * Math.PI * 2;
        const pt = (sv, cv, u) => {
          const nx = sv * Math.cos(u), ny = cv, nz = sv * Math.sin(u);
          return { p: [cx + nx*rx, cy + ny*ry, cz + nz*rz], n: v3Norm([nx/rx, ny/ry, nz/rz]) };
        };
        const a = pt(sv0, cv0, u0), b = pt(sv0, cv0, u1), c = pt(sv1, cv1, u1), d = pt(sv1, cv1, u0);
        const uu0 = iu / segsU, uu1 = (iu + 1) / segsU, vv0 = iv / segsV, vv1 = (iv + 1) / segsV;
        this.pushVert(a.p, a.n, [uu0, vv0], mat, ex);
        this.pushVert(d.p, d.n, [uu0, vv1], mat, ex);
        this.pushVert(c.p, c.n, [uu1, vv1], mat, ex);
        this.pushVert(a.p, a.n, [uu0, vv0], mat, ex);
        this.pushVert(c.p, c.n, [uu1, vv1], mat, ex);
        this.pushVert(b.p, b.n, [uu1, vv0], mat, ex);
      }
    }
  }
  toFloat32() { return new Float32Array(this.v); }
  // cp8: vertex cursor so static geometry can be split into cullable draw ranges
  mark() { return this.v.length / 13; }
}

// =========================================================================
// Procedural High-Res Canvas Textures
// =========================================================================

// 1. Hero Crooked Messed-Up Wall Painting (512x640)
function makePaintingCanvas() {
  const cv = document.createElement("canvas");
  cv.width = 512; cv.height = 640;
  const g = cv.getContext("2d");

  // Aged gloomy oil painting sky (muted teal-ochre storm clouds)
  const sky = g.createLinearGradient(0, 0, 0, 390);
  sky.addColorStop(0, "#243033");
  sky.addColorStop(0.45, "#4d5952");
  sky.addColorStop(0.82, "#8f7a53");
  sky.addColorStop(1, "#b48b55");
  g.fillStyle = sky;
  g.fillRect(0, 0, 512, 640);

  // Expressive oil-paint cloud swirls
  for (let i = 0; i < 42; i++) {
    const x = ((i * 97) % 512);
    const y = 30 + ((i * 53) % 270);
    const r = 35 + (i % 5) * 18;
    const gr = g.createRadialGradient(x, y, 4, x, y, r);
    gr.addColorStop(0, i % 2 === 0 ? "rgba(218,195,148,0.22)" : "rgba(32,38,36,0.28)");
    gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }

  // Distant dark moody mountain ridge
  g.fillStyle = "#2b3230";
  g.beginPath();
  g.moveTo(0, 390); g.lineTo(70, 315); g.lineTo(155, 345); g.lineTo(255, 278);
  g.lineTo(350, 330); g.lineTo(435, 290); g.lineTo(512, 340); g.lineTo(512, 420); g.lineTo(0, 420);
  g.closePath(); g.fill();

  // Foreground dark stormy sea / rolling field
  const fg = g.createLinearGradient(0, 370, 0, 640);
  fg.addColorStop(0, "#3b3a2e");
  fg.addColorStop(0.5, "#28241b");
  fg.addColorStop(1, "#18140f");
  g.fillStyle = fg;
  g.fillRect(0, 375, 512, 265);

  // Lonely crooked cypress/dead tree silhouette + moody glowing moon/orb
  g.fillStyle = "rgba(235,212,158,0.72)";
  g.beginPath(); g.arc(368, 148, 32, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#17130e"; g.lineWidth = 11; g.lineCap = "round";
  g.beginPath(); g.moveTo(138, 520); g.quadraticCurveTo(148, 400, 126, 265); g.stroke();
  g.lineWidth = 5;
  g.beginPath(); g.moveTo(133, 355); g.lineTo(82, 305); g.moveTo(131, 315); g.lineTo(186, 274); g.stroke();

  // Water-damage brown stain bloom creeping up bottom-right & top-left
  const st1 = g.createRadialGradient(415, 540, 20, 415, 540, 210);
  st1.addColorStop(0, "rgba(44,24,10,0.82)");
  st1.addColorStop(0.55, "rgba(68,42,18,0.48)");
  st1.addColorStop(0.88, "rgba(38,20,8,0.38)");
  st1.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = st1; g.fillRect(0, 0, 512, 640);

  const st2 = g.createRadialGradient(70, 95, 10, 70, 95, 135);
  st2.addColorStop(0, "rgba(52,32,14,0.58)");
  st2.addColorStop(0.8, "rgba(76,50,24,0.25)");
  st2.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = st2; g.fillRect(0, 0, 512, 640);

  // Diagonal jagged TEAR / GASH across the canvas revealing dark raw backing!
  g.save();
  g.beginPath();
  g.moveTo(168, 125); g.lineTo(208, 195); g.lineTo(222, 268); g.lineTo(278, 360);
  g.lineTo(318, 468); g.lineTo(298, 474); g.lineTo(255, 366); g.lineTo(204, 275);
  g.lineTo(189, 200); g.closePath();
  g.fillStyle = "#0e0a07";
  g.fill();
  // Frayed pale canvas fibers along the tear lip
  g.strokeStyle = "#cdb892"; g.lineWidth = 3.2;
  g.stroke();
  g.restore();

  // Craquelure (fine spiderweb oil-paint aging cracks)
  g.strokeStyle = "rgba(18,12,8,0.42)";
  g.lineWidth = 1.2;
  for (let i = 0; i < 36; i++) {
    let x = (i * 73) % 512, y = (i * 119) % 640;
    g.beginPath(); g.moveTo(x, y);
    for (let s = 0; s < 6; s++) {
      x += Math.cos(i * 1.7 + s * 1.3) * 26;
      y += Math.sin(i * 2.1 + s * 0.9) * 26;
      g.lineTo(x, y);
    }
    g.stroke();
  }

  // Flaking missing paint patches exposing pale gesso
  const chips = [[92, 430, 26, 14], [385, 290, 22, 16], [240, 140, 18, 11], [150, 560, 30, 16]];
  for (const [cx, cy, rw, rh] of chips) {
    g.fillStyle = "#bfa985";
    g.beginPath(); g.ellipse(cx, cy, rw, rh, 0.3, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "rgba(25,16,9,0.7)"; g.lineWidth = 1.5; g.stroke();
  }

  // Aged sepia varnish & inner frame shadow vignette
  const vig = g.createRadialGradient(256, 320, 140, 256, 320, 380);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(16,10,5,0.62)");
  g.fillStyle = vig; g.fillRect(0, 0, 512, 640);
  return cv;
}

// 1b. Pass 22 Showcase High-Res Interactive Corkboard Canvas (1024x896 @ 2x = 2048x1792, live state -> mat 12)
const CORK_W = 1024, CORK_H = 896;
const CORK_LAYOUT = {
  W: CORK_W,
  H: CORK_H,
  handStack: { x: 156, y: 156, w: 248, h: 244, rot: -0.024 },
  hands: [
    { id: "light",  name: "LIGHT",  x: 156, y: 156, w: 248, h: 244, rot: -0.024 }
  ],
  notes: {
    card:   { id: "card",   label: "REPORT CARD", x: 548, y: 100, w: 438, h: 296, rot:  0.016 },
    tasks:  { id: "tasks",  label: "TASKS",       x: 40,  y: 424, w: 446, h: 274, rot: -0.014 },
    goals:  { id: "goals",  label: "GOALS",       x: 512, y: 426, w: 230, h: 266, rot:  0.026 },
    quests: { id: "quests", label: "QUESTS",      x: 764, y: 428, w: 222, h: 264, rot: -0.020 }
  },
  // v130 WIP Pass 1: perk pins tightened into a cohesive cluster (edge gap 34 -> 10), centered in the
  // pinned area right of the PERKS nameplate (x 270..968 -> centre 619) and vertically in the bar (y 796).
  perks: [
    { i: 0, cx: 374, cy: 796, r: 44 },
    { i: 1, cx: 472, cy: 796, r: 44 },
    { i: 2, cx: 570, cy: 796, r: 44 },
    { i: 3, cx: 668, cy: 796, r: 44 },
    { i: 4, cx: 766, cy: 796, r: 44 },
    { i: 5, cx: 864, cy: 796, r: 44 }
  ]
};

let corkBaseCache = null;
function getCorkBaseCanvas() {
  if (corkBaseCache) return corkBaseCache;
  const W = CORK_W, H = CORK_H, RES = 2;
  const cv = document.createElement("canvas");
  cv.width = W * RES; cv.height = H * RES;
  const g = cv.getContext("2d");
  g.scale(RES, RES);

  let seed = 90421;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

  // Warm multi-tone natural cork base gradient
  const bg = g.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#b88652");
  bg.addColorStop(0.45, "#a67543");
  bg.addColorStop(1, "#8f6033");
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);

  // Broad organic cork mottling patches
  for (let i = 0; i < 160; i++) {
    const x = rnd() * W, y = rnd() * H, r = 24 + rnd() * 72;
    const warm = rnd() > 0.45;
    const rg = g.createRadialGradient(x, y, 2, x, y, r);
    rg.addColorStop(0, warm ? "rgba(218,174,116,0.16)" : "rgba(62,36,15,0.15)");
    rg.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = rg;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Multi-scale natural cork granules & flakes
  const corkTones = [
    "rgba(58,34,15,0.40)", "rgba(84,52,24,0.36)", "rgba(128,88,46,0.34)",
    "rgba(202,158,104,0.32)", "rgba(226,186,130,0.26)", "rgba(44,26,11,0.44)"
  ];
  for (let i = 0; i < 5600; i++) {
    const x = rnd() * W, y = rnd() * H;
    const rw = 1.8 + rnd() * 8.5, rh = 1.4 + rnd() * 5.2;
    g.fillStyle = corkTones[(rnd() * corkTones.length) | 0];
    g.save();
    g.translate(x, y);
    g.rotate(rnd() * Math.PI);
    g.beginPath();
    g.roundRect(-rw * 0.5, -rh * 0.5, rw, rh, 1.4);
    g.fill();
    g.restore();
  }

  // Fine fibrous cork strands
  for (let i = 0; i < 1100; i++) {
    const x = rnd() * W, y = rnd() * H, a = rnd() * Math.PI, l = 4 + rnd() * 13;
    g.strokeStyle = rnd() > 0.5 ? "rgba(232,194,142,0.18)" : "rgba(48,28,12,0.22)";
    g.lineWidth = 0.7 + rnd() * 0.8;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }

  // Micro-pores & subtle worn pinhole clusters
  g.fillStyle = "rgba(34,19,8,0.52)";
  for (let i = 0; i < 1500; i++) {
    const x = rnd() * W, y = rnd() * H, r = 0.55 + rnd() * 1.3;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 36; i++) {
    const x = 40 + rnd() * (W - 80), y = 40 + rnd() * (H - 80);
    g.fillStyle = "rgba(26,14,6,0.72)";
    g.beginPath(); g.arc(x, y, 2.0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "rgba(234,196,144,0.24)";
    g.beginPath(); g.arc(x + 1.1, y + 1.1, 1.6, 0, Math.PI * 2); g.fill();
  }

  // Recessed wooden-frame inner ambient occlusion shadow (stronger top & left)
  const shT = g.createLinearGradient(0, 0, 0, 44);
  shT.addColorStop(0, "rgba(24,13,5,0.68)"); shT.addColorStop(1, "rgba(24,13,5,0)");
  g.fillStyle = shT; g.fillRect(0, 0, W, 44);
  const shB = g.createLinearGradient(0, H, 0, H - 34);
  shB.addColorStop(0, "rgba(24,13,5,0.52)"); shB.addColorStop(1, "rgba(24,13,5,0)");
  g.fillStyle = shB; g.fillRect(0, H - 34, W, 34);
  const shL = g.createLinearGradient(0, 0, 44, 0);
  shL.addColorStop(0, "rgba(24,13,5,0.62)"); shL.addColorStop(1, "rgba(24,13,5,0)");
  g.fillStyle = shL; g.fillRect(0, 0, 44, H);
  const shR = g.createLinearGradient(W, 0, W - 34, 0);
  shR.addColorStop(0, "rgba(24,13,5,0.48)"); shR.addColorStop(1, "rgba(24,13,5,0)");
  g.fillStyle = shR; g.fillRect(W - 34, 0, 34, H);

  corkBaseCache = cv;
  return cv;
}

function makeCorkboardCanvas(state) {
  const W = CORK_W, H = CORK_H, RES = 2;
  const cv = document.createElement("canvas");
  cv.width = W * RES; cv.height = H * RES;
  const g = cv.getContext("2d");

  // 1. Blit pre-rendered 2048x1792 natural cork base
  g.drawImage(getCorkBaseCanvas(), 0, 0);
  g.scale(RES, RES);

  // Pull live game state safely (or fallback defaults at early boot)
  const st = state || {};
  const hands = Array.isArray(st.hands) && st.hands.length ? st.hands : [
    { id: "light", name: "LIGHT" },
    { id: "brown", name: "BROWN" },
    { id: "yellow", name: "YELLOW" }
  ];
  const activeHandId = st.activeHandId || "light";
  const rank = st.rank != null ? st.rank : 0;
  const title = st.title || "ROOKIE";
  const bosses = st.bosses != null ? st.bosses : rank;
  const checkpoint = st.checkpoint != null ? st.checkpoint : 1;
  const worthText = st.worthText || "W0";
  const goals = Array.isArray(st.goals) && st.goals.length ? st.goals : ["BEAT LEVEL 1", "BOSS AT LEVEL 10", "RANK 1 NEXT"];
  const tasks = Array.isArray(st.tasks) && st.tasks.length ? st.tasks : [
    ["BEAT LEVEL 1", false],
    ["COLLECT A CARD", false],
    ["BEAT A BOSS", false],
    ["SAVE 100 WORTH", false]
  ];
  const getHandImg = typeof st.getHandImg === "function" ? st.getHandImg : (() => null);

  const fElite = '"Cork Elite", "Courier New", monospace';
  const fKalam = '"Cork Kalam", "Comic Sans MS", cursive';
  const fPat   = '"Cork Patrick", "Trebuchet MS", sans-serif';

  // Helper: 3D-shaded pushpin with cast shadow & specular highlight
  const drawPin = (x, y, col, rim, size) => {
    const r = size || 11.5;
    g.save();
    // Cast shadow on paper/cork
    g.fillStyle = "rgba(18,10,4,0.44)";
    g.beginPath(); g.ellipse(x + r * 0.48, y + r * 0.72, r * 1.05, r * 0.72, 0.25, 0, Math.PI * 2); g.fill();
    // Metallic pin shaft glint
    g.strokeStyle = "rgba(65,68,74,0.75)";
    g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(x + 1, y + r * 0.35); g.lineTo(x + r * 0.32, y + r * 0.68); g.stroke();
    // Pin head body
    const pg = g.createRadialGradient(x - r * 0.32, y - r * 0.34, r * 0.14, x, y, r);
    pg.addColorStop(0, rim || "#ff9b8f");
    pg.addColorStop(0.55, col || "#c82d24");
    pg.addColorStop(1, "rgba(28,12,8,0.92)");
    g.fillStyle = pg;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    // Crisp specular dot
    g.fillStyle = "rgba(255,255,255,0.68)";
    g.beginPath(); g.arc(x - r * 0.30, y - r * 0.32, r * 0.26, 0, Math.PI * 2); g.fill();
    g.restore();
  };

  // Helper: translucent masking tape strip with torn ends
  const drawTape = (cx, cy, w, h, rot) => {
    g.save();
    g.translate(cx, cy);
    g.rotate(rot || 0);
    g.fillStyle = "rgba(28,18,8,0.14)";
    g.fillRect(-w * 0.5 + 2, -h * 0.5 + 3, w, h);
    g.fillStyle = "rgba(244,231,196,0.72)";
    g.beginPath();
    g.moveTo(-w * 0.5, -h * 0.5);
    g.lineTo(w * 0.5, -h * 0.5);
    g.lineTo(w * 0.48, -h * 0.16);
    g.lineTo(w * 0.51, h * 0.18);
    g.lineTo(w * 0.49, h * 0.5);
    g.lineTo(-w * 0.5, h * 0.5);
    g.lineTo(-w * 0.48, h * 0.16);
    g.lineTo(-w * 0.51, -h * 0.18);
    g.closePath();
    g.fill();
    g.strokeStyle = "rgba(182,160,118,0.38)";
    g.lineWidth = 1;
    g.stroke();
    g.restore();
  };

  // Helper: fit text cleanly inside maxW
  const fitText = (txt, maxW, px, fontSpec) => {
    let sz = px;
    g.font = fontSpec(sz);
    const mw = g.measureText(txt).width;
    if (mw > maxW && mw > 0) {
      sz = Math.max(10, sz * (maxW / mw));
      g.font = fontSpec(sz);
    }
    return sz;
  };

  // === 0. TOP HEADER BANNER: APT 67D • PLAYER BOARD ===
  g.save();
  const bx = 262, by = 22, bw = 500, bh = 54;
  g.shadowColor = "rgba(20,11,4,0.44)"; g.shadowBlur = 12; g.shadowOffsetX = 3; g.shadowOffsetY = 5;
  const banG = g.createLinearGradient(bx, by, bx, by + bh);
  banG.addColorStop(0, "#3a2515");
  banG.addColorStop(1, "#26170c");
  g.fillStyle = banG;
  g.beginPath(); g.roundRect(bx, by, bw, bh, 6); g.fill();
  g.shadowColor = "transparent"; g.shadowBlur = 0; g.shadowOffsetX = 0; g.shadowOffsetY = 0;
  g.strokeStyle = "#c89d54";
  g.lineWidth = 2.6;
  g.beginPath(); g.roundRect(bx + 3, by + 3, bw - 6, bh - 6, 4); g.stroke();
  g.fillStyle = "#f6e7c6";
  g.textAlign = "center"; g.textBaseline = "middle";
  fitText("APT 67D  •  PLAYER BOARD", bw - 48, 28, (s) => "700 " + s.toFixed(1) + "px " + fElite);
  g.fillText("APT 67D  •  PLAYER BOARD", bx + bw * 0.5, by + bh * 0.5 + 1);
  g.restore();
  drawPin(bx + 18, by + bh * 0.5, "#c99638", "#ffe7a3", 8.5);
  drawPin(bx + bw - 18, by + bh * 0.5, "#c99638", "#ffe7a3", 8.5);

  // === 1. TOP-LEFT SECTION: CHOOSE YOUR HAND (Pass 23: Scalable Featured Polaroid Stack -> Full-Screen Picker!) ===
  const activeIdx = Math.max(0, hands.findIndex((x) => x.id === activeHandId));
  const activeHand = hands[activeIdx] || hands[0] || { id: "light", name: "LIGHT" };
  const totalHands = Math.max(1, hands.length);

  // Kraft header strip above the Polaroid stack
  g.save();
  const hx = 44, hy = 98, hw = 472, hh = 50;
  g.shadowColor = "rgba(22,12,5,0.38)"; g.shadowBlur = 10; g.shadowOffsetX = 3; g.shadowOffsetY = 5;
  g.fillStyle = "#f1e3c4";
  g.beginPath(); g.roundRect(hx, hy, hw, hh, 4); g.fill();
  g.shadowColor = "transparent"; g.shadowBlur = 0; g.shadowOffsetX = 0; g.shadowOffsetY = 0;
  g.strokeStyle = "rgba(120,86,48,0.45)"; g.lineWidth = 1.6;
  g.strokeRect(hx + 4, hy + 4, hw - 8, hh - 8);
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = "#2b160b";
  g.font = "700 22px " + fElite;
  g.fillText("CHOOSE YOUR HAND", hx + hw * 0.5, hy + 20);
  g.fillStyle = "#5c2512";
  g.font = "700 15.5px " + fPat;
  g.fillText("TAP PHOTO TO BROWSE ALL (" + totalHands + ")", hx + hw * 0.5, hy + 39);
  g.restore();
  drawTape(hx + 34, hy + 2, 54, 18, -0.22);
  drawTape(hx + hw - 34, hy + 2, 54, 18, 0.20);

  // Scalable Polaroid Stack: 2 fanned backing Polaroids behind the featured active Polaroid
  const stk = CORK_LAYOUT.handStack;
  const scx = stk.x + stk.w * 0.5, scy = stk.y + stk.h * 0.5;
  const pw = 196, ph = 228;
  const backCards = [
    { dx: -44, dy: 6, rot: -0.155, col: "#e4d8c2" },
    { dx:  46, dy: 8, rot:  0.145, col: "#ebe0cc" }
  ];
  for (const bc of backCards) {
    g.save();
    g.translate(scx + bc.dx, scy + bc.dy);
    g.rotate(bc.rot);
    g.shadowColor = "rgba(18,10,4,0.42)"; g.shadowBlur = 12; g.shadowOffsetX = 3; g.shadowOffsetY = 6;
    g.fillStyle = bc.col;
    g.beginPath(); g.roundRect(-pw * 0.46, -ph * 0.46, pw * 0.92, ph * 0.92, 3); g.fill();
    g.shadowColor = "transparent"; g.shadowBlur = 0; g.shadowOffsetX = 0; g.shadowOffsetY = 0;
    g.strokeStyle = "rgba(105,82,56,0.38)"; g.lineWidth = 1.4;
    g.strokeRect(-pw * 0.46 + 1, -ph * 0.46 + 1, pw * 0.92 - 2, ph * 0.92 - 2);
    g.fillStyle = "#3f4650";
    g.fillRect(-pw * 0.46 + 11, -ph * 0.46 + 12, pw * 0.92 - 22, ph * 0.54);
    g.restore();
  }

  // Top Featured Active Hand Polaroid
  g.save();
  g.translate(scx, scy);
  g.rotate(stk.rot);

  // v130 WIP Pass 1: crisp glowing border around the active Hand Selection Polaroid.
  // Soft outer halo + a crisp bright rim line so the selected hand reads unmistakably.
  // v130 WIP Pass 1 (glow crisp-up): resting glow raised 0.82 -> 0.96, wider warm halo + thicker gold rim
  // so the Hand Selection border reads unmistakably on the overview even before hover/click.
  const handGlow = st.handHover ? 1.0 : 0.96;
  g.save();
  g.shadowColor = "rgba(255,200,80," + (1.0 * handGlow).toFixed(3) + ")";
  g.shadowBlur = 46; g.shadowOffsetX = 0; g.shadowOffsetY = 0;
  g.strokeStyle = "rgba(255,196,60," + (1.0 * handGlow).toFixed(3) + ")";
  g.lineWidth = 9;
  g.beginPath(); g.roundRect(-pw * 0.5 - 4, -ph * 0.5 - 4, pw + 8, ph + 8, 8); g.stroke();
  g.shadowBlur = 22;
  g.beginPath(); g.roundRect(-pw * 0.5 - 4, -ph * 0.5 - 4, pw + 8, ph + 8, 8); g.stroke();
  g.restore();
  g.save();
  g.strokeStyle = "rgba(255,214,96," + (0.95 * handGlow).toFixed(3) + ")";
  g.lineWidth = 5;
  g.beginPath(); g.roundRect(-pw * 0.5 - 4, -ph * 0.5 - 4, pw + 8, ph + 8, 8); g.stroke();
  g.restore();
  g.save();
  g.strokeStyle = "rgba(255,240,186,1.0)";
  g.lineWidth = 2.8;
  g.beginPath(); g.roundRect(-pw * 0.5 - 3, -ph * 0.5 - 3, pw + 6, ph + 6, 7); g.stroke();
  g.restore();

  // Cream Polaroid stock + natural drop shadow
  g.shadowColor = "rgba(18,10,4,0.48)"; g.shadowBlur = 16; g.shadowOffsetX = 4; g.shadowOffsetY = 8;
  g.fillStyle = "#fffaf0";
  g.beginPath(); g.roundRect(-pw * 0.5, -ph * 0.5, pw, ph, 4); g.fill();
  g.shadowColor = "transparent"; g.shadowBlur = 0; g.shadowOffsetX = 0; g.shadowOffsetY = 0;

  // Delicate warm paper edge (replaces hard crimson border)
  g.strokeStyle = "rgba(148,122,86,0.42)";
  g.lineWidth = 1.4;
  g.strokeRect(-pw * 0.5 + 1, -ph * 0.5 + 1, pw - 2, ph - 2);

  // Photo window
  const pad = 13, winW = pw - pad * 2, winH = 138;
  const wx = -pw * 0.5 + pad, wy = -ph * 0.5 + pad + 2;
  const bgP = g.createLinearGradient(wx, wy, wx, wy + winH);
  bgP.addColorStop(0, "#4f667c");
  bgP.addColorStop(1, "#2a3848");
  g.fillStyle = bgP;
  g.fillRect(wx, wy, winW, winH);

  const img = getHandImg(activeHand);
  if (img && img.width && img.height) {
    g.save();
    g.beginPath(); g.rect(wx, wy, winW, winH); g.clip();
    const sc = Math.min(winW / (img.width * 0.52), winH / (img.height * 0.52)) * 0.94;
    const dw = img.width * 0.52 * sc, dh = img.height * 0.52 * sc;
    g.imageSmoothingEnabled = false;
    g.drawImage(img, wx + (winW - dw) * 0.5, wy + winH - dh - winH * 0.06, dw, dh);
    g.restore();
  } else {
    const skinFill = activeHand.id === "brown" ? "#8c5638" : activeHand.id === "yellow" ? "#e8bd46" : "#e5b89a";
    g.fillStyle = skinFill;
    g.beginPath(); g.roundRect(wx + winW * 0.30, wy + winH * 0.30, winW * 0.40, winH * 0.52, 12); g.fill();
  }
  g.strokeStyle = "rgba(0,0,0,0.28)"; g.lineWidth = 1.6;
  g.strokeRect(wx, wy, winW, winH);

  // Corner count tag inside photo window ("1 / N")
  const tagTxt = (activeIdx + 1) + " / " + totalHands;
  g.fillStyle = "rgba(18,14,10,0.78)";
  g.beginPath(); g.roundRect(wx + winW - 56, wy + 6, 50, 22, 4); g.fill();
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = "#ffe8b4";
  g.font = "700 13px " + fElite;
  g.fillText(tagTxt, wx + winW - 31, wy + 17.5);

  // Chin caption + ACTIVE pill
  const chinY0 = wy + winH;
  const chinH = (ph * 0.5) - chinY0;
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = "#1c1008";
  const capTxt = String(activeHand.name || "LIGHT").toUpperCase() + " HAND";
  fitText(capTxt, pw - 18, 22, (s) => "700 " + s.toFixed(1) + "px " + fPat);
  g.fillText(capTxt, 0, chinY0 + chinH * 0.30);

  const bw2 = 138, bh2 = 26;
  g.fillStyle = "rgba(52,36,20,0.90)";
  g.beginPath(); g.roundRect(-bw2 * 0.5, chinY0 + chinH * 0.68 - bh2 * 0.5, bw2, bh2, 13); g.fill();
  g.strokeStyle = "rgba(232,194,114,0.68)"; g.lineWidth = 1.3; g.stroke();
  g.fillStyle = "#ffecc0";
  g.font = "700 14px " + fElite;
  g.fillText("★ ACTIVE • SWITCH", 0, chinY0 + chinH * 0.68 + 1);

  g.restore();

  // Crimson pushpin at top center of featured Polaroid
  const pinX = scx + Math.sin(stk.rot) * (ph * 0.46);
  const pinY = scy - Math.cos(stk.rot) * (ph * 0.46) + 2;
  drawPin(pinX, pinY, "#d42b22", "#ff9e92", 12.5);

  // === 2. TOP-RIGHT SECTION: REPORT CARD (Live Typewriter Index Card) ===
  if (st.hideItem !== "card") { // v130: lifted-off item hidden on the board while pulled close
  const rc = CORK_LAYOUT.notes.card;
  const rcCx = rc.x + rc.w * 0.5, rcCy = rc.y + rc.h * 0.5;
  g.save();
  g.translate(rcCx, rcCy);
  g.rotate(rc.rot);
  g.shadowColor = "rgba(18,10,4,0.46)"; g.shadowBlur = 16; g.shadowOffsetX = 5; g.shadowOffsetY = 8;
  const rcBg = g.createLinearGradient(-rc.w * 0.5, -rc.h * 0.5, rc.w * 0.5, rc.h * 0.5);
  rcBg.addColorStop(0, "#fbf5e6");
  rcBg.addColorStop(1, "#ede1c6");
  g.fillStyle = rcBg;
  g.beginPath(); g.roundRect(-rc.w * 0.5, -rc.h * 0.5, rc.w, rc.h, 4); g.fill();
  g.shadowColor = "transparent"; g.shadowBlur = 0; g.shadowOffsetX = 0; g.shadowOffsetY = 0;

  // Classic index card top crimson double-rule + pale blue horizontal lines
  g.strokeStyle = "rgba(196,64,54,0.68)"; g.lineWidth = 2.2;
  g.beginPath(); g.moveTo(-rc.w * 0.5 + 18, -rc.h * 0.5 + 62); g.lineTo(rc.w * 0.5 - 18, -rc.h * 0.5 + 62); g.stroke();
  g.lineWidth = 1;
  g.beginPath(); g.moveTo(-rc.w * 0.5 + 18, -rc.h * 0.5 + 67); g.lineTo(rc.w * 0.5 - 18, -rc.h * 0.5 + 67); g.stroke();
  g.strokeStyle = "rgba(74,118,166,0.25)"; g.lineWidth = 1.2;
  for (let ly = -rc.h * 0.5 + 106; ly < rc.h * 0.5 - 14; ly += 42) {
    g.beginPath(); g.moveTo(-rc.w * 0.5 + 18, ly); g.lineTo(rc.w * 0.5 - 18, ly); g.stroke();
  }
  g.strokeStyle = "rgba(130,104,70,0.34)"; g.lineWidth = 1.5;
  g.strokeRect(-rc.w * 0.5 + 1, -rc.h * 0.5 + 1, rc.w - 2, rc.h - 2);

  // Header + Rank Title Stamp
  g.textAlign = "left"; g.textBaseline = "middle";
  g.fillStyle = "#26140a";
  g.font = "700 28px " + fElite;
  g.fillText("REPORT CARD", -rc.w * 0.5 + 24, -rc.h * 0.5 + 36);

  // Crimson stamped title pill on top-right
  const pillW = 136, pillH = 32, pillX = rc.w * 0.5 - pillW - 18, pillY = -rc.h * 0.5 + 19;
  g.strokeStyle = "#9c1e15"; g.lineWidth = 2.8;
  g.fillStyle = "rgba(184,46,36,0.14)";
  g.beginPath(); g.roundRect(pillX, pillY, pillW, pillH, 5); g.fill(); g.stroke();
  g.textAlign = "center"; g.fillStyle = "#8e1911";
  fitText(String(title).toUpperCase(), pillW - 14, 18.5, (s) => "700 " + s.toFixed(1) + "px " + fElite);
  g.fillText(String(title).toUpperCase(), pillX + pillW * 0.5, pillY + pillH * 0.5 + 1);

  // Live stats rows
  const rows = [
    ["RANK", "RANK " + rank],
    ["BOSS LEVELS BEATEN", String(bosses)],
    ["CHECKPOINT", "LV " + checkpoint],
    ["TOTAL WORTH", String(worthText).replace(/₩/g, "W")]
  ];
  let ry = -rc.h * 0.5 + 92;
  for (const [k, v] of rows) {
    g.textAlign = "left"; g.fillStyle = "#523826";
    g.font = "700 20px " + fElite;
    g.fillText(k, -rc.w * 0.5 + 24, ry);
    g.textAlign = "right";
    g.font = "700 24px " + fElite;
    if (k === "TOTAL WORTH") {
      g.lineWidth = 3.2; g.strokeStyle = "rgba(42,26,12,0.88)"; g.lineJoin = "round";
      g.strokeText(v, rc.w * 0.5 - 24, ry);
      g.fillStyle = "#F6D678";
    } else {
      g.fillStyle = "#1b0e06";
    }
    g.fillText(v, rc.w * 0.5 - 24, ry);
    ry += 42;
  }

  // Crisp bottom tap hint
  g.textAlign = "center"; g.fillStyle = "#5c3f28";
  g.font = "700 15.5px " + fPat;
  g.fillText("TAP ANY CARD TO ZOOM IN", 0, rc.h * 0.5 - 16);
  g.restore();

  const rcPinX = rcCx, rcPinY = rc.y + 8;
  drawPin(rcPinX, rcPinY, "#c82c24", "#ff9e90", 11.5);
  drawTape(rc.x + rc.w - 30, rc.y + 12, 56, 18, 0.58);

  }

  // === 3. MIDDLE-LEFT SECTION: TASKS (Live Checklist Notepad) ===
  if (st.hideItem !== "tasks") { // v130: lifted-off item hidden on the board while pulled close
  const tk = CORK_LAYOUT.notes.tasks;
  const tkCx = tk.x + tk.w * 0.5, tkCy = tk.y + tk.h * 0.5;
  g.save();
  g.translate(tkCx, tkCy);
  g.rotate(tk.rot);
  g.shadowColor = "rgba(18,10,4,0.44)"; g.shadowBlur = 15; g.shadowOffsetX = 4; g.shadowOffsetY = 7;
  const tkBg = g.createLinearGradient(-tk.w * 0.5, -tk.h * 0.5, -tk.w * 0.5, tk.h * 0.5);
  tkBg.addColorStop(0, "#fdf6dc");
  tkBg.addColorStop(1, "#f2e5ba");
  g.fillStyle = tkBg;
  g.beginPath(); g.roundRect(-tk.w * 0.5, -tk.h * 0.5, tk.w, tk.h, 4); g.fill();
  g.shadowColor = "transparent"; g.shadowBlur = 0; g.shadowOffsetX = 0; g.shadowOffsetY = 0;

  // Notepad header bar
  g.fillStyle = "#325278";
  g.beginPath(); g.roundRect(-tk.w * 0.5, -tk.h * 0.5, tk.w, 48, [4, 4, 0, 0]); g.fill();
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = "#faf5e6";
  g.font = "700 26px " + fKalam;
  g.fillText("TASKS CHECKLIST", 0, -tk.h * 0.5 + 25);

  // Ruled lines & 4 live tasks
  g.strokeStyle = "rgba(80,114,154,0.22)"; g.lineWidth = 1.2;
  for (let i = 0; i < 4; i++) {
    const ly = -tk.h * 0.5 + 100 + i * 44;
    g.beginPath(); g.moveTo(-tk.w * 0.5 + 22, ly); g.lineTo(tk.w * 0.5 - 22, ly); g.stroke();
  }
  tasks.slice(0, 4).forEach(([txt, done], idx) => {
    const iy = -tk.h * 0.5 + 80 + idx * 44;
    const bx0 = -tk.w * 0.5 + 28;
    // Checkbox
    g.strokeStyle = done ? "#26703d" : "#4a3828";
    g.lineWidth = 2.4;
    g.fillStyle = done ? "rgba(44,148,76,0.16)" : "rgba(255,255,255,0.55)";
    g.beginPath(); g.roundRect(bx0, iy - 12, 24, 24, 4); g.fill(); g.stroke();
    if (done) {
      g.strokeStyle = "#1f6e38"; g.lineWidth = 3.6; g.lineCap = "round"; g.lineJoin = "round";
      g.beginPath(); g.moveTo(bx0 + 4, iy + 1); g.lineTo(bx0 + 10, iy + 8); g.lineTo(bx0 + 21, iy - 8); g.stroke();
    }
    g.textAlign = "left"; g.textBaseline = "middle";
    g.fillStyle = done ? "#4e5d4f" : "#1c120a";
    fitText(String(txt), tk.w - 86, 23, (s) => "700 " + s.toFixed(1) + "px " + fKalam);
    g.fillText(String(txt), bx0 + 38, iy + 1);
  });
  g.strokeStyle = "rgba(120,96,60,0.34)"; g.lineWidth = 1.5;
  g.strokeRect(-tk.w * 0.5 + 1, -tk.h * 0.5 + 1, tk.w - 2, tk.h - 2);
  g.restore();
  drawPin(tk.x + 26, tk.y + 22, "#2f64a8", "#9bc4f8", 9.5);
  drawPin(tk.x + tk.w - 26, tk.y + 22, "#2f64a8", "#9bc4f8", 9.5);

  }

  // === 4. MIDDLE-CENTER: GOALS (Warm Canary Sticky Note) ===
  if (st.hideItem !== "goals") { // v130: lifted-off item hidden on the board while pulled close
  const gl = CORK_LAYOUT.notes.goals;
  const glCx = gl.x + gl.w * 0.5, glCy = gl.y + gl.h * 0.5;
  g.save();
  g.translate(glCx, glCy);
  g.rotate(gl.rot);
  g.shadowColor = "rgba(18,10,4,0.44)"; g.shadowBlur = 14; g.shadowOffsetX = 4; g.shadowOffsetY = 8;
  const glBg = g.createLinearGradient(-gl.w * 0.5, -gl.h * 0.5, gl.w * 0.5, gl.h * 0.5);
  glBg.addColorStop(0, "#ffe885");
  glBg.addColorStop(1, "#f2ce58");
  g.fillStyle = glBg;
  g.beginPath(); g.roundRect(-gl.w * 0.5, -gl.h * 0.5, gl.w, gl.h, 3); g.fill();
  g.shadowColor = "transparent"; g.shadowBlur = 0; g.shadowOffsetX = 0; g.shadowOffsetY = 0;
  // Sticky top glue strip tint
  g.fillStyle = "rgba(196,154,32,0.22)";
  g.fillRect(-gl.w * 0.5, -gl.h * 0.5, gl.w, 34);
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = "#3a1e08";
  g.font = "700 28px " + fKalam;
  g.fillText("GOALS", 0, -gl.h * 0.5 + 48);
  g.strokeStyle = "rgba(128,74,18,0.45)"; g.lineWidth = 2;
  g.beginPath(); g.moveTo(-gl.w * 0.36, -gl.h * 0.5 + 66); g.lineTo(gl.w * 0.36, -gl.h * 0.5 + 66); g.stroke();

  goals.slice(0, 3).forEach((line, idx) => {
    const gy = -gl.h * 0.5 + 106 + idx * 50;
    g.fillStyle = "#261204";
    fitText("• " + String(line), gl.w - 26, 21.5, (s) => "700 " + s.toFixed(1) + "px " + fKalam);
    g.fillText("• " + String(line), 0, gy);
  });
  g.restore();
  const glPinX = glCx, glPinY = gl.y + 12;
  drawPin(glPinX, glPinY, "#cf3428", "#ff9e92", 10.5);

  }

  // === 5. MIDDLE-RIGHT: QUESTS (Mint Memo Card) ===
  if (st.hideItem !== "quests") { // v130: lifted-off item hidden on the board while pulled close
  const qs = CORK_LAYOUT.notes.quests;
  const qsCx = qs.x + qs.w * 0.5, qsCy = qs.y + qs.h * 0.5;
  g.save();
  g.translate(qsCx, qsCy);
  g.rotate(qs.rot);
  g.shadowColor = "rgba(18,10,4,0.44)"; g.shadowBlur = 14; g.shadowOffsetX = 4; g.shadowOffsetY = 8;
  const qsBg = g.createLinearGradient(-qs.w * 0.5, -qs.h * 0.5, qs.w * 0.5, qs.h * 0.5);
  qsBg.addColorStop(0, "#e3f0e8");
  qsBg.addColorStop(1, "#cde0d5");
  g.fillStyle = qsBg;
  g.beginPath(); g.roundRect(-qs.w * 0.5, -qs.h * 0.5, qs.w, qs.h, 3); g.fill();
  g.shadowColor = "transparent"; g.shadowBlur = 0; g.shadowOffsetX = 0; g.shadowOffsetY = 0;
  g.strokeStyle = "rgba(48,96,74,0.34)"; g.lineWidth = 1.6;
  g.strokeRect(-qs.w * 0.5 + 8, -qs.h * 0.5 + 8, qs.w - 16, qs.h - 16);

  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = "#173428";
  g.font = "700 28px " + fKalam;
  g.fillText("QUESTS", 0, -qs.h * 0.5 + 48);
  g.strokeStyle = "rgba(42,96,72,0.42)"; g.lineWidth = 2;
  g.beginPath(); g.moveTo(-qs.w * 0.34, -qs.h * 0.5 + 66); g.lineTo(qs.w * 0.34, -qs.h * 0.5 + 66); g.stroke();

  g.fillStyle = "#1d382c";
  g.font = "700 21px " + fKalam;
  g.fillText("COMING SOON", 0, -6);
  g.fillStyle = "#3b564a";
  g.font = "700 18px " + fKalam;
  g.fillText("NO QUESTS YET", 0, 28);

  // Subtle STANDBY rubber stamp
  g.save();
  g.translate(0, 74);
  g.rotate(-0.08);
  g.strokeStyle = "rgba(42,98,74,0.72)"; g.lineWidth = 2.2;
  g.strokeRect(-58, -15, 116, 30);
  g.fillStyle = "rgba(42,98,74,0.82)";
  g.font = "700 15px " + fElite;
  g.fillText("STANDBY", 0, 1);
  g.restore();
  g.restore();
  drawPin(qsCx, qs.y + 12, "#2f8a5b", "#9ef0c2", 10.5);

  }

  // === 6. SUBTLE DRAPED RED TWINE (Top Banner Tacks -> Side Framing, Zero Text Overlap!) ===
  g.save();
  g.lineCap = "round";
  const twL = [bx + 18, by + bh * 0.5], twR = [bx + bw - 18, by + bh * 0.5];
  g.strokeStyle = "rgba(24,11,5,0.32)"; g.lineWidth = 4.0;
  g.beginPath(); g.moveTo(46, 54); g.quadraticCurveTo(150, 80, twL[0], twL[1] + 4); g.stroke();
  g.beginPath(); g.moveTo(twR[0], twR[1] + 4); g.quadraticCurveTo(874, 80, 978, 54); g.stroke();
  g.strokeStyle = "#b82a22"; g.lineWidth = 2.6;
  g.beginPath(); g.moveTo(44, 50); g.quadraticCurveTo(150, 76, twL[0], twL[1]); g.stroke();
  g.beginPath(); g.moveTo(twR[0], twR[1]); g.quadraticCurveTo(874, 76, 976, 50); g.stroke();
  g.restore();
  drawPin(44, 50, "#c82c24", "#ff9e90", 8.5);
  drawPin(976, 50, "#c82c24", "#ff9e90", 8.5);

  // === 7. BOTTOM STRIP: PERKS ENAMEL PIN BAR (6 Interactive Slots!) ===
  g.save();
  const px0 = 40, py0 = 728, pw0 = 944, ph0 = 136;
  g.shadowColor = "rgba(18,10,4,0.48)"; g.shadowBlur = 14; g.shadowOffsetX = 3; g.shadowOffsetY = 6;
  const barBg = g.createLinearGradient(px0, py0, px0, py0 + ph0);
  barBg.addColorStop(0, "#332216");
  barBg.addColorStop(1, "#22150d");
  g.fillStyle = barBg;
  g.beginPath(); g.roundRect(px0, py0, pw0, ph0, 10); g.fill();
  g.shadowColor = "transparent"; g.shadowBlur = 0; g.shadowOffsetX = 0; g.shadowOffsetY = 0;

  // Stitched warm tan border
  g.strokeStyle = "rgba(210,168,106,0.45)";
  g.lineWidth = 2;
  g.setLineDash([7, 5]);
  g.beginPath(); g.roundRect(px0 + 8, py0 + 8, pw0 - 16, ph0 - 16, 6); g.stroke();
  g.setLineDash([]);

  // Left brass PERKS nameplate
  const npX = px0 + 26, npY = py0 + 30, npW = 186, npH = 76;
  const npG = g.createLinearGradient(npX, npY, npX, npY + npH);
  npG.addColorStop(0, "#d7ad5c");
  npG.addColorStop(0.5, "#b68838");
  npG.addColorStop(1, "#8e6624");
  g.fillStyle = npG;
  g.beginPath(); g.roundRect(npX, npY, npW, npH, 6); g.fill();
  g.strokeStyle = "#f7dc9b"; g.lineWidth = 1.8;
  g.strokeRect(npX + 3, npY + 3, npW - 6, npH - 6);
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = "#221409";
  g.font = "700 29px " + fElite;
  g.fillText("PERKS", npX + npW * 0.5, npY + 30);
  g.font = "700 15.5px " + fPat;
  g.fillText("TAP SLOT FOR INFO", npX + npW * 0.5, npY + 57);

  // 6 circular enamel/brass Perk Badges
  for (const pk of CORK_LAYOUT.perks) {
    const { cx, cy, r, i } = pk;
    g.save();
    // Drop shadow
    g.fillStyle = "rgba(0,0,0,0.42)";
    g.beginPath(); g.arc(cx + 2, cy + 4, r, 0, Math.PI * 2); g.fill();
    // Outer brass bezel
    const bzg = g.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    bzg.addColorStop(0, "#e6c37a");
    bzg.addColorStop(0.5, "#a77b34");
    bzg.addColorStop(1, "#6b4a1a");
    g.fillStyle = bzg;
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
    // Recessed dark enamel center
    const eng = g.createRadialGradient(cx - 8, cy - 10, 4, cx, cy, r - 6);
    eng.addColorStop(0, "#3d4654");
    eng.addColorStop(1, "#1e242e");
    g.fillStyle = eng;
    g.beginPath(); g.arc(cx, cy, r - 6, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "rgba(255,228,162,0.45)"; g.lineWidth = 1.5;
    g.beginPath(); g.arc(cx, cy, r - 9, 0, Math.PI * 2); g.stroke();
    // Centered Perk slot number
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = "#f4e6c6";
    g.font = "700 30px " + fElite;
    g.fillText(String(i + 1), cx, cy - 4);
    // Crisp LOCKED label
    g.fillStyle = "#e8cb8e";
    g.font = "700 12.5px " + fPat;
    g.fillText("LOCKED", cx, cy + 21);
    g.restore();
  }
  g.restore();
  drawPin(px0 + 18, py0 + 16, "#c99638", "#ffe7a3", 8);
  drawPin(px0 + pw0 - 18, py0 + 16, "#c99638", "#ffe7a3", 8);

  return cv;
}

// v128 sandbox: DTB sealed-pack art for the 3D pack stack (embedded copy of the current PACK_ORIG pack art)
const DTB_PACK_ART_SRC = "./assets/img_214_PACK_ORIG.webp";
// Pass 2: pack geometry now matches the art aspect, so the art fills the whole quadrant.
let dtbPackImg = null;
let dtbPackAtlas = null;
let dtbPackUploadedCanvas = null;
let dtbPackPropsTex = null; // { gl, tex } captured when the renderer uploads the props atlas
function paintDtbPackFallback(g) {
  const grd = g.createLinearGradient(0, 0, 512, 512);
  grd.addColorStop(0, "#0b1416"); grd.addColorStop(0.5, "#070d0f"); grd.addColorStop(1, "#04080a");
  g.fillStyle = grd; g.fillRect(0, 0, 512, 512);
  for (const y0 of [0, 470]) {
    g.fillStyle = "#0a1113"; g.fillRect(0, y0, 512, 42);
    g.fillStyle = "rgba(120,160,165,0.16)";
    for (let y = y0 + 3; y < y0 + 42; y += 6) g.fillRect(0, y, 512, 2);
  }
}
function paintDtbPackArt(g, img) {
  // Pass 2: edge-to-edge. The source has a ~5 px transparent border; crop it so the foil reaches the edges.
  paintDtbPackFallback(g);
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = "high";
  const sx = img.naturalWidth * (5 / 548), sy = img.naturalHeight * (6 / 1080);
  const sw = img.naturalWidth - 2 * sx, sh = img.naturalHeight - 2 * sy;
  g.drawImage(img, sx, sy, sw, sh, 0, 0, 512, 512);
  // 3 px solid dark gutter on the quadrant's right/bottom borders (shared with neighbouring quadrants)
  g.fillStyle = "#05090b";
  g.fillRect(509, 0, 3, 512); g.fillRect(0, 509, 512, 3);
}
function dtbPackInstallTexHook() {
  if (typeof WebGL2RenderingContext === "undefined") return;
  const proto = WebGL2RenderingContext.prototype;
  if (proto.__dtbPackHooked) return;
  const orig = proto.texImage2D;
  proto.texImage2D = function (...args) {
    const src = args[args.length - 1];
    if (src && src.__ydtbPropsAtlas && src === dtbPackUploadedCanvas) {
      try { dtbPackPropsTex = { gl: this, tex: this.getParameter(this.TEXTURE_BINDING_2D) }; } catch (_) {}
    }
    return orig.apply(this, args);
  };
  proto.__dtbPackHooked = true;
}
function dtbPackReupload() {
  if (!dtbPackPropsTex || !dtbPackPropsTex.tex || !dtbPackUploadedCanvas) return;
  const gl = dtbPackPropsTex.gl;
  try {
    const prev = gl.getParameter(gl.TEXTURE_BINDING_2D);
    gl.bindTexture(gl.TEXTURE_2D, dtbPackPropsTex.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, dtbPackUploadedCanvas);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.bindTexture(gl.TEXTURE_2D, prev);
  } catch (e) { console.warn("DTB pack texture refresh", e); }
}
dtbPackInstallTexHook();
(function loadDtbPackArt() {
  if (typeof Image === "undefined") return;
  const im = new Image();
  im.onload = () => {
    dtbPackImg = im;
    if (dtbPackAtlas) {
      const { cv, g } = dtbPackAtlas;
      g.save();
      g.beginPath(); g.rect(0, 0, 512, 512); g.clip();
      paintDtbPackArt(g, im);
      g.restore();
      dtbPackReupload();
      dtbPackAtlas = null;
    }
  };
  im.src = DTB_PACK_ART_SRC;
})();

// 2. Props Atlas (1024x1024): PLAY plaque, Calendar, Corkboard, 3B plaque
function makePropsAtlas() {
  const cv = document.createElement("canvas");
  cv.width = 1024; cv.height = 1024;
  const g = cv.getContext("2d");
  g.fillStyle = "#5a422b"; g.fillRect(0, 0, 1024, 1024);

  // --- Quadrant 1 (0..512, 0..512): Nailed wooden PLAY sign ---
  g.save();
  g.fillStyle = "#a37b4b";
  g.fillRect(0, 0, 512, 512);
  // Horizontal wood grain streaks
  for (let y = 0; y < 512; y += 6) {
    g.fillStyle = (y % 12 === 0) ? "rgba(62,38,18,0.16)" : "rgba(225,190,130,0.08)";
    g.fillRect(0, y, 512, 3);
  }
  g.strokeStyle = "#3a2514"; g.lineWidth = 14;
  g.strokeRect(10, 10, 492, 492);
  // 4 rusted nails
  for (const [nx, ny] of [[42, 62], [470, 62], [42, 450], [470, 450]]) {
    g.fillStyle = "#2b1d12"; g.beginPath(); g.arc(nx, ny, 14, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#6e4e34"; g.beginPath(); g.arc(nx - 3, ny - 3, 6, 0, Math.PI * 2); g.fill();
  }
  // Bold distressed stenciled PLAY text
  g.save();
  g.translate(256, 262);
  g.scale(1.05, 1.85);
  g.fillStyle = "#1c1008";
  g.font = "900 165px monospace";
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("PLAY", 0, 0);
  g.restore();
  g.restore();

  // --- Quadrant 2 (512..1024, 0..512): Wall Calendar ---
  g.save();
  g.translate(512, 0);
  g.fillStyle = "#e6dcc8";
  g.fillRect(0, 0, 512, 512);
  // Top illustration / red header band
  g.fillStyle = "#9b3328";
  g.fillRect(0, 0, 512, 118);
  const months = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];
  const mName = months[new Date().getMonth()];
  g.fillStyle = "#f4ead5";
  g.font = "bold 72px monospace";
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(mName, 256, 62);
  // Small sepia scenic band
  g.fillStyle = "#c8bba0"; g.fillRect(28, 134, 456, 92);
  g.fillStyle = "#5c574e";
  g.beginPath(); g.moveTo(28, 226); g.lineTo(140, 168); g.lineTo(255, 204); g.lineTo(368, 156); g.lineTo(484, 226); g.closePath(); g.fill();
  // Calendar grid (5 rows x 7 cols)
  g.strokeStyle = "#6c5d49"; g.lineWidth = 4;
  const gx0 = 28, gy0 = 244, gw = 456, gh = 242;
  g.strokeRect(gx0, gy0, gw, gh);
  for (let c = 1; c < 7; c++) { g.beginPath(); g.moveTo(gx0 + c*gw/7, gy0); g.lineTo(gx0 + c*gw/7, gy0+gh); g.stroke(); }
  for (let r = 1; r < 5; r++) { g.beginPath(); g.moveTo(gx0, gy0 + r*gh/5); g.lineTo(gx0+gw, gy0 + r*gh/5); g.stroke(); }
  // X'd out past days
  const today = Math.min(28, new Date().getDate());
  g.strokeStyle = "#3f3327"; g.lineWidth = 4.5;
  for (let d = 1; d < today && d <= 30; d++) {
    const c = (d - 1) % 7, r = Math.floor((d - 1) / 7);
    if (r >= 5) break;
    const x = gx0 + c*gw/7 + 8, y = gy0 + r*gh/5 + 8, cw = gw/7 - 16, ch = gh/5 - 16;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x+cw, y+ch); g.moveTo(x+cw, y); g.lineTo(x, y+ch); g.stroke();
  }
  // Red circled today
  const tc = (today - 1) % 7, tr = Math.min(4, Math.floor((today - 1) / 7));
  g.strokeStyle = "#c92b24"; g.lineWidth = 7;
  g.beginPath(); g.arc(gx0 + (tc + 0.5)*gw/7, gy0 + (tr + 0.5)*gh/5, 22, 0, Math.PI * 2); g.stroke();
  g.restore();

  // --- Quadrant 3 (0..512, 512..1024): Corkboard with Pinned Notes ---
  g.save();
  g.translate(0, 512);
  g.fillStyle = "#9c7042";
  g.fillRect(0, 0, 512, 512);
  // Cork grain dots
  for (let i = 0; i < 1600; i++) {
    g.fillStyle = (i % 2 === 0) ? "rgba(58,36,16,0.28)" : "rgba(210,165,112,0.22)";
    g.fillRect((i * 197) % 512, (i * 313) % 512, 5, 4);
  }
  // Pinned yellowed papers
  const notes = [
    { x: 38, y: 42, w: 145, h: 195, rot: -0.05, col: "#ece2c8", pin: "#c83228", title: "RENT DUE" },
    { x: 205, y: 58, w: 122, h: 155, rot: 0.04, col: "#cde0b8", pin: "#3278b8", title: "NOTES" },
    { x: 348, y: 48, w: 126, h: 175, rot: -0.03, col: "#f0e6cc", pin: "#d8a828", title: "3B" },
    { x: 64, y: 268, w: 160, h: 185, rot: 0.06, col: "#e7d8b4", pin: "#c83228", title: "BILLS" },
    { x: 265, y: 260, w: 185, h: 190, rot: -0.04, col: "#efe7d2", pin: "#2e8a4c", title: "TODO" }
  ];
  for (const n of notes) {
    g.save();
    g.translate(n.x + n.w/2, n.y + n.h/2);
    g.rotate(n.rot);
    g.fillStyle = "rgba(24,14,6,0.34)";
    g.fillRect(-n.w/2 + 7, -n.h/2 + 8, n.w, n.h);
    g.fillStyle = n.col;
    g.fillRect(-n.w/2, -n.h/2, n.w, n.h);
    g.fillStyle = "#3a2e22";
    g.font = "bold 20px monospace"; g.textAlign = "left";
    g.fillText(n.title, -n.w/2 + 12, -n.h/2 + 30);
    g.fillStyle = "rgba(62,50,38,0.45)";
    for (let l = 0; l < 6; l++) g.fillRect(-n.w/2 + 12, -n.h/2 + 48 + l*20, n.w - 28 - (l%3)*18, 5);
    // Pushpin
    g.fillStyle = n.pin;
    g.beginPath(); g.arc(0, -n.h/2 + 12, 9, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  g.restore();

  // --- Quadrant 4 (512..1024, 512..1024): Hallway 3B Brass Plaque ---
  g.save();
  g.translate(512, 512);
  g.fillStyle = "#b89040";
  g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "#4c3614"; g.lineWidth = 18;
  g.strokeRect(18, 18, 476, 476);
  g.fillStyle = "#221608";
  g.font = "bold 230px serif";
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("3B", 256, 265);
  g.restore();


  // --- v128 WIP 3D Card Album: repaint legacy (unused) atlas quadrants 1 & 2 ---
  // --- Quadrant 1 (0..512, 0..512): sealed DTB pack foil wrapper (mat 7) ---
  // Matches the current 2D pack art (PACK_ORIG / DTB PACK): black-teal foil, crimped seals,
  // skeletal hand + iridescent orb, three glass shelves, silver "DTB PACK" lettering.
  // The quadrant is square but the pack top face is 0.196 x 0.256 m (w/d = 0.7656), so the
  // Pass 2: the pack geometry matches the art aspect (548x1080 = 0.5074), so the art is drawn
  // edge-to-edge across the quadrant.
  cv.__ydtbPropsAtlas = true;
  g.save();
  g.beginPath(); g.rect(0, 0, 512, 512); g.clip();
  paintDtbPackFallback(g);
  if (dtbPackImg && dtbPackImg.complete && dtbPackImg.naturalWidth) paintDtbPackArt(g, dtbPackImg);
  else dtbPackAtlas = { cv, g };
  dtbPackUploadedCanvas = cv;
  g.restore();

  // --- Quadrant 2 (512..1024, 0..512): v130 closed rectangular Flip Album cover with gold CARD ALBUM lettering (mat 7) ---
  // Drawn upright in portrait cover space; the 3D shelf replica rotates 90 deg sideways so the cover & lettering tilt naturally.
  g.save();
  g.translate(512, 0);
  {
    // Warm stitched saddle-brown leather matching the OG Flip Album (album_flip)
    const grd = g.createLinearGradient(0, 0, 512, 512);
    grd.addColorStop(0, "#875030"); grd.addColorStop(0.45, "#6e3c20"); grd.addColorStop(1, "#4e2713");
    g.fillStyle = grd; g.fillRect(0, 0, 512, 512);
    // Fine leather pebble grain
    for (let k = 0; k < 3200; k++) {
      const x = (k * 197 + ((k * 13) % 7)) % 512, y = (k * 313 + ((k * 17) % 11)) % 512;
      g.fillStyle = (k % 2) ? "rgba(255,214,172,0.06)" : "rgba(24,8,4,0.11)";
      g.fillRect(x, y, 4, 3);
    }
    // Top-bound flip-pad leather spine band (matching the OG top-throw Flip Album!)
    const spGrd = g.createLinearGradient(0, 0, 0, 58);
    spGrd.addColorStop(0, "#432010"); spGrd.addColorStop(0.6, "#5a2d17"); spGrd.addColorStop(1, "#3b1b0d");
    g.fillStyle = spGrd; g.fillRect(0, 0, 512, 58);
    g.fillStyle = "rgba(242,207,98,0.65)"; g.fillRect(0, 54, 512, 4);
    g.fillStyle = "rgba(20,6,2,0.45)"; g.fillRect(0, 58, 512, 6);
    // Stitched leather perimeter border (dashed warm tan stitching like OG Flip Album)
    g.save();
    g.strokeStyle = "rgba(218,170,122,0.78)";
    g.lineWidth = 4;
    g.setLineDash([12, 8]);
    g.strokeRect(20, 74, 472, 418);
    g.restore();
    // Embossed gold double-frame border inside the stitching
    g.strokeStyle = "#e8bf55"; g.lineWidth = 8; g.strokeRect(42, 92, 428, 382);
    g.strokeStyle = "rgba(255,236,174,0.78)"; g.lineWidth = 3; g.strokeRect(58, 108, 396, 350);
    // Subtle embossed gold corner accents
    for (const [cx, cy, sx, sy] of [[42,92,1,1],[470,92,-1,1],[42,474,1,-1],[470,474,-1,-1]]) {
      g.fillStyle = "#f2c95a";
      g.fillRect(cx - (sx < 0 ? 22 : 0), cy - (sy < 0 ? 8 : 0), 22, 8);
      g.fillRect(cx - (sx < 0 ? 8 : 0), cy - (sy < 0 ? 22 : 0), 8, 22);
    }
    // Central gold card-diamond emblem
    g.save(); g.translate(256, 190);
    g.fillStyle = "#3a2206";
    g.beginPath(); g.moveTo(3, -52); g.lineTo(43, 3); g.lineTo(3, 58); g.lineTo(-37, 3); g.closePath(); g.fill();
    g.fillStyle = "#e8bf55";
    g.beginPath(); g.moveTo(0, -55); g.lineTo(40, 0); g.lineTo(0, 55); g.lineTo(-40, 0); g.closePath(); g.fill();
    g.fillStyle = "#69381e";
    g.beginPath(); g.moveTo(0, -35); g.lineTo(25, 0); g.lineTo(0, 35); g.lineTo(-25, 0); g.closePath(); g.fill();
    g.fillStyle = "#f8db82";
    g.beginPath(); g.arc(0, 0, 11, 0, Math.PI * 2); g.fill();
    g.restore();
    // Embossed gold "CARD ALBUM" lettering (stacked cleanly for portrait rectangular cover)
    g.textAlign = "center"; g.textBaseline = "middle";
    const drawGoldWord = (txt, y, size) => {
      g.font = "900 " + size + "px serif";
      g.fillStyle = "#361e05";
      g.fillText(txt, 260, y + 5);
      const tg = g.createLinearGradient(0, y - size * 0.45, 0, y + size * 0.45);
      tg.addColorStop(0, "#fff4be"); tg.addColorStop(0.48, "#f2c95a"); tg.addColorStop(1, "#b48124");
      g.fillStyle = tg;
      g.fillText(txt, 256, y);
    };
    drawGoldWord("CARD", 296, 86);
    drawGoldWord("ALBUM", 378, 86);
    // Decorative gold rule below title
    g.fillStyle = "rgba(242,207,98,0.85)";
    g.fillRect(118, 428, 276, 4);
  }
  g.restore();

  return cv;
}

// =========================================================================
// Static Room & Props Geometry
// =========================================================================

// v129 WIP Pass 3: desk computer power cord -> bright ivory duplex outlet on the lit left wall
// just past the desk's far (right) end, between the desk and the end table, plus plug-state hook.
let pcPluggedIn = true;
// v130 WIP Pass 1: outlet moved left to the exact middle of the left-wall section between the desk's far
// end (z = DESK.z2 = 3.55) and the left-wall / back-left chamfer corner (z = ZCH = 4.25): centre z = 3.90.
// Raised to y 0.60..0.96 so the desk top no longer hides it from the center standing view.
const PC_OUTLET = { z0: 3.79, z1: 4.01, y0: 0.60, y1: 0.96 };
function addCordTube(m, pts, radius, mat, col) {
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    if (Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) < 1e-5) continue;
    m.addCyl(a, b, radius, radius, 10, mat, col);
  }
  // rounded joints so the tube reads as one smooth rubber cord
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i];
    m.addCyl([p[0], p[1] - radius * 0.6, p[2]], [p[0], p[1] + radius * 0.6, p[2]], radius, radius, 10, mat, col);
  }
}
function addPcPowerCord(m) {
  const rubber = [0.105, 0.100, 0.098, 0];   // dark charcoal rubber, light enough to read in under-desk shade
  const plugCol = [0.06, 0.058, 0.055, 0];
  const strain = [0.13, 0.125, 0.12, 0];
  const wall = -XW;
  const rearX = -XW + 0.05;
  const rearY = DESK.h + 0.052;
  const rearZ = 3.04;                        // rear / right-rear of the computer chassis (chassis z 2.46..3.10)
  m.addCyl([rearX + 0.004, rearY, rearZ], [rearX - 0.014, rearY, rearZ], 0.010, 0.008, 10, 5, strain);
  const gapX = wall + 0.040;                 // in front of the left-wall baseboard (proud 0.032)
  const R = 0.0125;                          // v130: ~12.5 mm radius cord, reads from standing views without looking cartoonish
  const zc = (PC_OUTLET.z0 + PC_OUTLET.z1) * 0.5;
  const pts = [
    [rearX - 0.012, rearY, rearZ],
    [gapX, rearY - 0.03, rearZ + 0.03],
    [gapX, 0.66, 3.12],
    [gapX, 0.46, 3.24],
    [gapX, 0.30, 3.38],
    [gapX + 0.004, 0.20, 3.52],
    [gapX + 0.006, 0.150, 3.66],
    [gapX + 0.008, 0.135, 3.74]
  ];
  if (pcPluggedIn) {
    // smooth hanging loop rising into the molded plug seated in the lower socket of the centered outlet
    const dy = PC_OUTLET.y0 - 0.27;           // follow the raised outlet
    pts.push([gapX + 0.010, 0.20, 3.80]);
    pts.push([gapX + 0.030, 0.40, 3.86]);
    pts.push([wall + 0.070, 0.27 + dy, zc]);
    pts.push([wall + 0.086, 0.335 + dy, zc]);
    addCordTube(m, pts, R, 5, rubber);
    const face = wall + 0.056;
    m.addBox(face - 0.002, 0.335 + dy, zc - 0.040, face + 0.062, 0.425 + dy, zc + 0.040, 5, plugCol);   // plug head
    m.addBox(face + 0.060, 0.348 + dy, zc - 0.026, face + 0.080, 0.412 + dy, zc + 0.026, 5, strain);    // plug shoulder
    m.addCyl([wall + 0.078, 0.372 + dy, zc], [wall + 0.090, 0.345 + dy, zc], 0.012, 0.010, 10, 5, strain); // cord boot
  } else {
    pts.push([gapX + 0.05, 0.012, 4.02]);
    addCordTube(m, pts, R, 5, rubber);
    m.addBox(gapX + 0.04, 0.004, 3.64, gapX + 0.10, 0.030, 3.70, 5, plugCol);
  }
}

function buildStaticScene() {
  const m = new MeshBuilder();
  const _cp8Marks = [];
  const _cp8Mark = (name) => { _cp8Marks.push({ name, at: m.mark() }); };
  _cp8Mark("floor");

  // --- 1. Floor (Octagonal V4 footprint, MAT 1 = Beveled Cracked Floor Tiles) ---
  // Main rectangle x in [-XW, XW], z in [ZF, ZCH]
  m.addQuad([-XW, 0, ZF], [XW, 0, ZF], [XW, 0, ZCH], [-XW, 0, ZCH],
    [0,0],[1,0],[1,1],[0,1], 1, [1,1,1,0], [0,1,0]);
  // Back trapezoid (from z=ZCH to z=ZB)
  m.addQuad([-XW, 0, ZCH], [XW, 0, ZCH], [XB, 0, ZB], [-XB, 0, ZB],
    [0,0],[1,0],[1,1],[0,1], 1, [1,1,1,0], [0,1,0]);

  // --- 1b. 4 Diegetic Cracked-Tile Standing Spots (y = 0.0024..0.0038, zero HUD rings!) ---
  {
    const addCrackSeg = (x0, z0, x1, z1, w0, w1, y, mat, col) => {
      const dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz) || 1;
      const px = -dz / l, pz = dx / l;
      m.addQuad(
        [x0 + px * w0, y, z0 + pz * w0],
        [x0 - px * w0, y, z0 - pz * w0],
        [x1 - px * w1, y, z1 - pz * w1],
        [x1 + px * w1, y, z1 + pz * w1],
        [0, 0], [1, 0], [1, 1], [0, 1], mat, col, [0, 1, 0]
      );
    };
    const addTileChipPoly = (cx, cz, r, a0, sides, y, mat, col) => {
      for (let i = 1; i < sides - 1; i++) {
        const t0 = a0, t1 = a0 + (i / sides) * Math.PI * 2, t2 = a0 + ((i + 1) / sides) * Math.PI * 2;
        const r0 = r * (0.85 + 0.25 * Math.sin(t0 * 3 + cx * 7));
        const r1 = r * (0.85 + 0.25 * Math.sin(t1 * 3 + cz * 7));
        const r2 = r * (0.85 + 0.25 * Math.sin(t2 * 3 + (cx + cz) * 5));
        m.pushVert([cx + Math.cos(t0) * r0, y, cz + Math.sin(t0) * r0], [0, 1, 0], [0, 0], mat, col);
        m.pushVert([cx + Math.cos(t1) * r1, y, cz + Math.sin(t1) * r1], [0, 1, 0], [1, 0], mat, col);
        m.pushVert([cx + Math.cos(t2) * r2, y, cz + Math.sin(t2) * r2], [0, 1, 0], [1, 1], mat, col);
      }
    };
    // YDTB-4: 4 distinct, diegetic floor fractures (front / center / album / cork).
    // Each spot has its own hand-authored fracture: different paths, branch angles, chips and mortar wear.
    // All geometry is baked once into the static floor VBO (mat 3 = lit, tinted by vExtra.rgb; zero per-frame cost).
    const C_CREVICE = [0.040, 0.030, 0.021, 0]; // deep dark crack interior
    const C_HAIR    = [0.085, 0.064, 0.044, 0]; // thinner hairline cracks
    const C_LIP     = [0.64, 0.56, 0.43, 0];    // freshly chipped, lighter ceramic edge
    const C_DUST    = [0.42, 0.36, 0.27, 0];    // dusty worn stone beside the break
    const C_SPALL   = [0.25, 0.20, 0.145, 0];   // spalled / exposed tile body
    const C_MORTAR  = [0.105, 0.080, 0.058, 0]; // crumbled grout / mortar pit
    const C_FLAKE   = [0.36, 0.30, 0.22, 0];    // loose broken flake
    const Y_PATCH = 0.0016, Y_CHIP = 0.0021, Y_LIP = 0.0027, Y_CRACK = 0.0035;
    const WS = 2.3; // crack width scale for eye-level readability

    const addPoly = (pts, y, col) => {
      let cx = 0, cz = 0;
      for (const p of pts) { cx += p[0]; cz += p[1]; }
      cx /= pts.length; cz /= pts.length;
      for (let i = 0; i < pts.length; i++) {
        const p0 = pts[i], p1 = pts[(i + 1) % pts.length];
        m.pushVert([cx, y, cz], [0, 1, 0], [0, 0], 3, col);
        m.pushVert([p0[0], y, p0[1]], [0, 1, 0], [1, 0], 3, col);
        m.pushVert([p1[0], y, p1[1]], [0, 1, 0], [0, 1], 3, col);
      }
    };
    const addPath = (pts, hwIn, col, lip) => {
      const hw = hwIn.map((w) => w * WS);
      const n = pts.length;
      const nrm = [];
      for (let i = 0; i < n; i++) {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
        const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
        nrm.push([-dz / l, dx / l]);
      }
      if (lip) {
        const off = lip.off || 0.0045, sc = lip.scale || 1.35;
        for (let i = 0; i < n - 1; i++) {
          const w0 = hw[i] * sc, w1 = hw[i + 1] * sc;
          const o0x = nrm[i][0] * off * lip.side, o0z = nrm[i][1] * off * lip.side;
          const o1x = nrm[i + 1][0] * off * lip.side, o1z = nrm[i + 1][1] * off * lip.side;
          m.addQuad(
            [pts[i][0] + o0x + nrm[i][0] * w0, Y_LIP, pts[i][1] + o0z + nrm[i][1] * w0],
            [pts[i][0] + o0x - nrm[i][0] * w0, Y_LIP, pts[i][1] + o0z - nrm[i][1] * w0],
            [pts[i + 1][0] + o1x - nrm[i + 1][0] * w1, Y_LIP, pts[i + 1][1] + o1z - nrm[i + 1][1] * w1],
            [pts[i + 1][0] + o1x + nrm[i + 1][0] * w1, Y_LIP, pts[i + 1][1] + o1z + nrm[i + 1][1] * w1],
            [0, 0], [1, 0], [1, 1], [0, 1], 3, lip.col || C_LIP, [0, 1, 0]
          );
        }
      }
      for (let i = 0; i < n - 1; i++) {
        addCrackSeg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], hw[i], hw[i + 1], Y_CRACK, 3, col);
      }
    };
    const P = (ox, oz, pts) => pts.map((p) => [ox + p[0], oz + p[1]]);

    for (const sp of STANDING_SPOTS) {
      const X = sp.x, Z = sp.z;
      if (sp.id === "front") {
        // FRONT: grout-crossroads break at (0, 0.36). Four tile corners chipped away around a crumbled
        // mortar joint; one bold diagonal fracture SW->NE kinks through the joint, a shorter crack runs
        // south down the grout, and one branch leaves the diagonal toward the west.
        // Pass 5: all filled chip / spall / mortar patches removed; only the crack lines remain.
        addPath(P(X, Z, [[-0.293, -0.208], [-0.224, -0.159], [-0.185, -0.094], [-0.12, -0.07], [-0.065, -0.016],
                         [-0.016, 0.008], [0.039, 0.055], [0.07, 0.125], [0.138, 0.151], [0.185, 0.213], [0.267, 0.252]]),
                [0.0014, 0.0032, 0.0044, 0.0052, 0.0064, 0.0072, 0.0062, 0.0050, 0.0042, 0.0030, 0.0012],
                C_CREVICE, { side: 1 });
        addPath(P(X, Z, [[-0.12, -0.07], [-0.172, -0.039], [-0.2, 0.018], [-0.268, 0.052]]),
                [0.0038, 0.0030, 0.0022, 0.0009], C_CREVICE, { side: -1, col: C_DUST });
        addPath(P(X, Z, [[0.005, -0.031], [-0.01, -0.096], [0.013, -0.153], [-0.008, -0.216], [0.01, -0.28]]),
                [0.0052, 0.0044, 0.0034, 0.0024, 0.0009], C_CREVICE, { side: 1, col: C_DUST });
      } else if (sp.id === "center") {
        // CENTER: one long, nearly straight transverse fracture splitting the tile and crossing the grout
        // line at x = 0 into the next tile; a shallow fork rises near the east end, a loose triangular
        // flake lies beside the west half. (Pass 2: the wide worn-grout patch along the vertical
        // grout line was removed so the grout keeps its normal width.)
        // Pass 5: loose triangular flake and its lip beside the west half removed.
        addPath(P(X, Z, [[-0.260, 0.064], [-0.210, 0.040], [-0.162, 0.052], [-0.112, 0.020], [-0.064, 0.030],
                         [-0.020, 0.004], [0.026, 0.014], [0.070, -0.012], [0.118, -0.004], [0.166, -0.032], [0.216, -0.020], [0.262, -0.046]]),
                [0.0012, 0.0036, 0.0048, 0.0060, 0.0068, 0.0074, 0.0070, 0.0062, 0.0052, 0.0040, 0.0028, 0.0010],
                C_CREVICE, { side: -1 });
        addPath(P(X, Z, [[0.070, -0.012], [0.106, 0.032], [0.130, 0.082], [0.176, 0.118]]),
                [0.0040, 0.0030, 0.0020, 0.0008], C_CREVICE, { side: 1, col: C_DUST });
        addPath(P(X, Z, [[-0.162, 0.052], [-0.180, 0.006], [-0.212, -0.032]]),
                [0.0032, 0.0022, 0.0008], C_HAIR, null);
      } else if (sp.id === "album") {
        // ALBUM: north-west tile corner where two grout lines meet; three cracks fan out from the corner
        // into the tile at uneven angles (steep south, diagonal south-east, shallow east), with crumbled
        // mortar along the two adjacent grout edges. (Pass 3: filled corner chip triangle removed; the
        // three radiating cracks now start at the corner itself. Pass 4: moved onto the tile face,
        // grout-edge mortar strips removed, convergence point thinned.)
        // Pass 4: shifted 0.035 m south-east so the whole fracture sits on the tile face, clear of both grout lines.
        const cx = -0.18 + 0.035, cz = 0.18 - 0.035;
        addPath(P(X, Z, [[cx + 0.000, cz - 0.000], [cx + 0.048, cz - 0.100], [cx + 0.062, cz - 0.146], [cx + 0.040, cz - 0.192], [cx + 0.066, cz - 0.238], [cx + 0.052, cz - 0.296]]),
                [0.0034, 0.0052, 0.0050, 0.0040, 0.0026, 0.0009], C_CREVICE, { side: -1 });
        addPath(P(X, Z, [[cx + 0.000, cz - 0.000], [cx + 0.078, cz - 0.066], [cx + 0.116, cz - 0.102], [cx + 0.140, cz - 0.150], [cx + 0.186, cz - 0.182], [cx + 0.210, cz - 0.232], [cx + 0.256, cz - 0.262]]),
                [0.0036, 0.0056, 0.0054, 0.0044, 0.0032, 0.0022, 0.0008], C_CREVICE, { side: 1 });
        addPath(P(X, Z, [[cx + 0.000, cz - 0.000], [cx + 0.118, cz - 0.030], [cx + 0.164, cz - 0.046], [cx + 0.208, cz - 0.032], [cx + 0.254, cz - 0.056], [cx + 0.306, cz - 0.044]]),
                [0.0030, 0.0044, 0.0040, 0.0028, 0.0018, 0.0007], C_CREVICE, { side: -1, col: C_DUST });
        addPath(P(X, Z, [[cx + 0.140, cz - 0.150], [cx + 0.122, cz - 0.196], [cx + 0.136, cz - 0.236]]),
                [0.0028, 0.0020, 0.0007], C_HAIR, null);
      } else if (sp.id === "cork") {
        // CORK (Pass 2): natural broken-tile fracture. A jagged zig-zag stress crack runs from the
        // tile's east grout edge toward the south-west, forking once into a thinner branch that dies
        // out mid-tile, with a fine hairline split. (Pass 3: the small chip beside the trunk at the grout edge was removed.)
        addPath(P(X, Z, [[0.180, 0.094], [0.146, 0.080], [0.124, 0.046], [0.086, 0.034], [0.062, -0.004],
                         [0.022, -0.012], [-0.004, -0.050], [-0.044, -0.058], [-0.070, -0.098], [-0.112, -0.112], [-0.140, -0.150]]),
                [0.0056, 0.0052, 0.0048, 0.0044, 0.0040, 0.0036, 0.0030, 0.0024, 0.0018, 0.0012, 0.0006],
                C_CREVICE, { side: 1 });
        addPath(P(X, Z, [[0.062, -0.004], [0.050, 0.040], [0.014, 0.066], [0.006, 0.110], [-0.032, 0.136], [-0.044, 0.176]]),
                [0.0034, 0.0028, 0.0022, 0.0016, 0.0011, 0.0005], C_CREVICE, { side: -1, col: C_DUST });
        addPath(P(X, Z, [[-0.004, -0.050], [0.012, -0.088], [-0.002, -0.124], [0.014, -0.158]]),
                [0.0022, 0.0016, 0.0011, 0.0005], C_HAIR, null);
      }
    }
  }

  _cp8Mark("ceiling");
  // --- 2. Ceiling (MAT 0 = Plaster, patchMode 0) ---
  m.addQuad([-XW, YC, ZCH], [XW, YC, ZCH], [XW, YC, ZF], [-XW, YC, ZF],
    [0,ZCH],[2*XW,ZCH],[2*XW,ZF],[0,ZF], 0, [1,1,1,0], [0,-1,0]);
  m.addQuad([-XB, YC, ZB], [XB, YC, ZB], [XW, YC, ZCH], [-XW, YC, ZCH],
    [0,ZB],[2*XB,ZB],[2*XW,ZCH],[0,ZCH], 0, [1,1,1,0], [0,-1,0]);

  _cp8Mark("backWall");
  // --- 3. Back Wall with HOLLOW 3-piece Doorway (x in [-0.55, 0.55], y in [0, 2.20]) ---
  // patchMode = 1 -> Hero exposed brick patches above & beside PLAY door!
  const DX = 0.55, DY = 2.20;
  // Left of door
  m.addQuad([-XB, 0, ZB], [-DX, 0, ZB], [-DX, YC, ZB], [-XB, YC, ZB],
    [0,0],[XB-DX,0],[XB-DX,YC],[0,YC], 0, [1,1,1,1], [0,0,-1]);
  // Right of door
  m.addQuad([DX, 0, ZB], [XB, 0, ZB], [XB, YC, ZB], [DX, YC, ZB],
    [XB+DX,0],[2*XB,0],[2*XB,YC],[XB+DX,YC], 0, [1,1,1,1], [0,0,-1]);
  // Header above door
  m.addQuad([-DX, DY, ZB], [DX, DY, ZB], [DX, YC, ZB], [-DX, YC, ZB],
    [XB-DX,DY],[XB+DX,DY],[XB+DX,YC],[XB-DX,YC], 0, [1,1,1,1], [0,0,-1]);

  _cp8Mark("chamferBL");
  // --- 4. Back-Left 45-deg Chamfer Wall (patchMode = 2) ---
  const chamLen = Math.hypot(XW - XB, ZB - ZCH);
  const nBL = v3Norm([1, 0, -1]);
  m.addQuad([-XW, 0, ZCH], [-XB, 0, ZB], [-XB, YC, ZB], [-XW, YC, ZCH],
    [0,0],[chamLen,0],[chamLen,YC],[0,YC], 0, [1,1,1,2], nBL);

  _cp8Mark("chamferBR");
  // --- 5. Back-Right 45-deg Chamfer Wall (patchMode = 3, behind crooked painting!) ---
  const nBR = v3Norm([-1, 0, -1]);
  m.addQuad([XB, 0, ZB], [XW, 0, ZCH], [XW, YC, ZCH], [XB, YC, ZB],
    [0,0],[chamLen,0],[chamLen,YC],[0,YC], 0, [1,1,1,3], nBR);

  _cp8Mark("leftWall");
  // --- 6. Left Wall (x = -XW, patchMode = 4) ---
  m.addQuad([-XW, 0, ZF], [-XW, 0, ZCH], [-XW, YC, ZCH], [-XW, YC, ZF],
    [ZF,0],[ZCH,0],[ZCH,YC],[ZF,YC], 0, [1,1,1,4], [1,0,0]);

  _cp8Mark("rightWall");
  // --- 7. Right Wall around Recessed Window Opening (x = XW, patchMode = 4) ---
  // Front strip (ZF .. WIN.z1)
  m.addQuad([XW, 0, WIN.z1], [XW, 0, ZF], [XW, YC, ZF], [XW, YC, WIN.z1],
    [WIN.z1,0],[ZF,0],[ZF,YC],[WIN.z1,YC], 0, [1,1,1,4], [-1,0,0]);
  // Back strip (WIN.z2 .. ZCH)
  m.addQuad([XW, 0, ZCH], [XW, 0, WIN.z2], [XW, YC, WIN.z2], [XW, YC, ZCH],
    [ZCH,0],[WIN.z2,0],[WIN.z2,YC],[ZCH,YC], 0, [1,1,1,4], [-1,0,0]);
  // Below window
  m.addQuad([XW, 0, WIN.z2], [XW, 0, WIN.z1], [XW, WIN.y1, WIN.z1], [XW, WIN.y1, WIN.z2],
    [WIN.z2,0],[WIN.z1,0],[WIN.z1,WIN.y1],[WIN.z2,WIN.y1], 0, [1,1,1,4], [-1,0,0]);
  // Above window
  m.addQuad([XW, WIN.y2, WIN.z2], [XW, WIN.y2, WIN.z1], [XW, YC, WIN.z1], [XW, YC, WIN.z2],
    [WIN.z2,WIN.y2],[WIN.z1,WIN.y2],[WIN.z1,YC],[WIN.z2,YC], 0, [1,1,1,4], [-1,0,0]);

  _cp8Mark("frontWall");
  // --- 7b. Front Wall (z = ZF, patchMode = 4, closes in the room for 360-degree look-around) ---
  m.addQuad([-XW, 0, ZF], [XW, 0, ZF], [XW, YC, ZF], [-XW, YC, ZF],
    [0,0],[2*XW,0],[2*XW,YC],[0,YC], 0, [1,1,1,4], [0,0,1]);

  _cp8Mark("trimDoorframe");
  // --- 8. Scuffed Wooden Baseboards along ALL floor-wall junctions (including 45-deg chamfers!) ---
  const bbCol = [0.22, 0.15, 0.09, 0];
  const bbTop = [0.28, 0.19, 0.12, 0];
  m.addBox(-XW, 0, ZF, -XW + 0.032, 0.115, ZCH, 2, bbCol);
  m.addBox(XW - 0.032, 0, ZF, XW, 0.115, ZCH, 2, bbCol);
  m.addBox(-XW, 0, ZF, XW, 0.115, ZF + 0.032, 2, bbCol);
  // Pass 13: baseboards run right up to (and 0.006 into) the door casing plinth blocks.
  // Before, they stopped at +/-(DX + 0.04) = +/-0.59 while the plinth outer face is at +/-(DX + jW + csW + 0.008)
  // = +/-0.675 and the plinth is only 0.030 proud, so a ~0.085 gap showed the dark AO-shadowed wall/jamb side
  // as a dark notch beside each plinth.
  // Pass 16: plinth blocks removed -> baseboards now run flush to the outer face of the casing (+/-(csIn + csW) = +/-(DX + 0.117)),
  // overlapping 0.004 into the casing side so no dark notch shows.
  m.addBox(-XB, 0, ZB - 0.032, -DX - 0.113, 0.115, ZB, 2, bbCol);
  m.addBox(DX + 0.113, 0, ZB - 0.032, XB, 0.115, ZB, 2, bbCol);
  // Back-left 45-deg chamfer baseboard (front face + top ledge)
  const blB0 = [-XW + nBL[0]*0.032, 0, ZCH + nBL[2]*0.032];
  const blB1 = [-XB + nBL[0]*0.032, 0, ZB + nBL[2]*0.032];
  m.addQuad(blB0, blB1, [blB1[0], 0.115, blB1[2]], [blB0[0], 0.115, blB0[2]], [0,0],[chamLen,0],[chamLen,0.12],[0,0.12], 2, bbCol, nBL);
  m.addQuad([blB0[0], 0.115, blB0[2]], [blB1[0], 0.115, blB1[2]], [-XB, 0.115, ZB], [-XW, 0.115, ZCH], [0,0],[chamLen,0],[chamLen,0.04],[0,0.04], 2, bbTop, [0,1,0]);
  // Back-right 45-deg chamfer baseboard (front face + top ledge)
  const brB0 = [XB + nBR[0]*0.032, 0, ZB + nBR[2]*0.032];
  const brB1 = [XW + nBR[0]*0.032, 0, ZCH + nBR[2]*0.032];
  m.addQuad(brB0, brB1, [brB1[0], 0.115, brB1[2]], [brB0[0], 0.115, brB0[2]], [0,0],[chamLen,0],[chamLen,0.12],[0,0.12], 2, bbCol, nBR);
  m.addQuad([brB0[0], 0.115, brB0[2]], [brB1[0], 0.115, brB1[2]], [XW, 0.115, ZCH], [XB, 0.115, ZB], [0,0],[chamLen,0],[chamLen,0.04],[0,0.04], 2, bbTop, [0,1,0]);

  // Weathered wall light-switch plate beside PLAY door & duplex power outlet near desk baseboard
  m.addBox(DX + 0.11, 1.16, ZB - 0.018, DX + 0.185, 1.28, ZB, 3, [0.70, 0.65, 0.56, 0]);
  m.addBox(DX + 0.14, 1.205, ZB - 0.032, DX + 0.155, 1.235, ZB - 0.016, 3, [0.56, 0.52, 0.44, 0]);
  // v129 WIP Pass 3: high-contrast ivory duplex outlet on the lit left wall just past the desk's far end
  {
    const O = PC_OUTLET, zc = (O.z0 + O.z1) * 0.5, yc = (O.y0 + O.y1) * 0.5;
    m.addBox(-XW, O.y0 - 0.012, O.z0 - 0.012, -XW + 0.036, O.y1 + 0.012, O.z1 + 0.012, 3, [0.16, 0.13, 0.10, 0]); // dark rim for contrast
    m.addBox(-XW + 0.030, O.y0, O.z0, -XW + 0.050, O.y1, O.z1, 3, [0.97, 0.94, 0.84, 0]);                          // ivory faceplate
    m.addBox(-XW + 0.050, O.y0 + 0.012, O.z0 + 0.012, -XW + 0.056, O.y1 - 0.012, O.z1 - 0.012, 3, [0.90, 0.86, 0.74, 0]); // raised face
    m.addCyl([-XW + 0.056, yc, zc], [-XW + 0.060, yc, zc], 0.007, 0.007, 10, 5, [0.55, 0.50, 0.38, 0]);           // center screw
    for (const sy of [yc - 0.085, yc + 0.085]) {
      m.addBox(-XW + 0.056, sy - 0.034, zc - 0.030, -XW + 0.058, sy + 0.034, zc + 0.030, 3, [0.84, 0.80, 0.68, 0]); // socket outline
      m.addBox(-XW + 0.057, sy - 0.020, zc - 0.020, -XW + 0.060, sy - 0.006, zc - 0.010, 5, [0.05, 0.045, 0.04, 0]);
      m.addBox(-XW + 0.057, sy - 0.020, zc + 0.010, -XW + 0.060, sy - 0.006, zc + 0.020, 5, [0.05, 0.045, 0.04, 0]);
      m.addBox(-XW + 0.057, sy + 0.010, zc - 0.006, -XW + 0.060, sy + 0.024, zc + 0.006, 5, [0.05, 0.045, 0.04, 0]);
    }
  }
  addPcPowerCord(m);

  // --- 9. Hollow 3-Piece Wooden Doorframe ---
  const dfCol = [0.36, 0.24, 0.14, 0];
  const jW = 0.065, jD = 0.12;
  m.addBox(-DX - jW, 0, ZB - 0.04, -DX, DY + jW, ZB + jD, 2, dfCol); // Left jamb
  m.addBox(DX, 0, ZB - 0.04, DX + jW, DY + jW, ZB + jD, 2, dfCol);   // Right jamb
  m.addBox(-DX - jW, DY, ZB - 0.04, DX + jW, DY + jW, ZB + jD, 2, dfCol); // Top lintel

  // --- 9b. Pass 10: protruding wooden casing / architrave molding around the PLAY door frame ---
  const csCol = [0.40, 0.27, 0.15, 0];
  const csHi = [0.48, 0.33, 0.19, 0];
  const csIn = DX + jW, csW = 0.052;
  // flat casing boards (proud of the wall by 0.022)
  m.addBox(-csIn - csW, 0, ZB - 0.022, -csIn, DY + jW + csW, ZB, 2, csCol);
  m.addBox(csIn, 0, ZB - 0.022, csIn + csW, DY + jW + csW, ZB, 2, csCol);
  m.addBox(-csIn - csW, DY + jW, ZB - 0.022, csIn + csW, DY + jW + csW, ZB, 2, csCol);
  // raised outer bead + inner fillet strips for a molded profile
  m.addBox(-csIn - csW, 0, ZB - 0.032, -csIn - csW + 0.014, DY + jW + csW, ZB - 0.022, 2, csHi);
  m.addBox(csIn + csW - 0.014, 0, ZB - 0.032, csIn + csW, DY + jW + csW, ZB - 0.022, 2, csHi);
  m.addBox(-csIn - csW, DY + jW + csW - 0.014, ZB - 0.032, csIn + csW, DY + jW + csW, ZB - 0.022, 2, csHi);
  m.addBox(-csIn - 0.012, 0, ZB - 0.030, -csIn, DY + jW + 0.012, ZB - 0.022, 2, csHi);
  m.addBox(csIn, 0, ZB - 0.030, csIn + 0.012, DY + jW + 0.012, ZB - 0.022, 2, csHi);
  m.addBox(-csIn - 0.012, DY + jW, ZB - 0.030, csIn + 0.012, DY + jW + 0.012, ZB - 0.022, 2, csHi);
  // header cap (cornice) projecting further, with a shadow lip underneath
  m.addBox(-csIn - csW - 0.018, DY + jW + csW, ZB - 0.040, csIn + csW + 0.018, DY + jW + csW + 0.030, ZB, 2, csHi);
  m.addBox(-csIn - csW - 0.010, DY + jW + csW - 0.010, ZB - 0.030, csIn + csW + 0.010, DY + jW + csW, ZB - 0.022, 2, [0.30, 0.20, 0.11, 0]);
  // Pass 16: the skinny protruding plinth blocks at the base of each casing leg are removed so the
  // door casing runs straight down and meets the floor / baseboard cleanly (no wider/prouder foot blocks).

  // Pass 13: recessed door threshold / weatherstrip along y = 0 under the closed PLAY door.
  // Sits in the doorway opening between the jambs, from just in front of the door slab's room-side face back
  // into the jamb reveal, slightly raised (8 mm) with a darker rubber seal line where the door meets it.
  {
    const thZ0 = ZB - 0.050, thZ1 = ZB + 0.075;
    m.addBox(-DX + 0.002, 0, thZ0, DX - 0.002, 0.009, thZ1, 2, [0.33, 0.23, 0.13, 0]);          // oak threshold body
    m.addBox(-DX + 0.002, 0.009, thZ0, DX - 0.002, 0.0105, thZ0 + 0.009, 2, [0.44, 0.32, 0.19, 0]); // worn front lip highlight
    m.addBox(-DX + 0.002, 0.008, ZB - 0.006, DX - 0.002, 0.0105, ZB + 0.004, 5, [0.07, 0.055, 0.045, 0]); // rubber seal under door
  }

  _cp8Mark("hallway");
  // --- 10. Gritty 3B Indoor Hallway Behind Doorway ---
  const HZ1 = ZB + 0.10, HZ2 = ZB + 2.30, HX = 1.65;
  // Hallway tiled floor (MAT 3, w=1)
  m.addQuad([-HX, 0, HZ1], [HX, 0, HZ1], [HX, 0, HZ2], [-HX, 0, HZ2],
    [0,0],[3,0],[3,2],[0,2], 3, [0.44, 0.39, 0.31, 1], [0,1,0]);
  // Hallway ceiling
  m.addQuad([-HX, 2.75, HZ2], [HX, 2.75, HZ2], [HX, 2.75, HZ1], [-HX, 2.75, HZ1],
    [0,0],[3,0],[3,2],[0,2], 3, [0.36, 0.32, 0.26, 0], [0,-1,0]);
  // Hallway opposite wall
  m.addQuad([-HX, 0, HZ2], [HX, 0, HZ2], [HX, 2.75, HZ2], [-HX, 2.75, HZ2],
    [0,0],[3,0],[3,2.75],[0,2.75], 3, [0.48, 0.43, 0.34, 0], [0,0,-1]);
  // Opposite apartment door + brass 3B plaque
  m.addBox(-0.46, 0, HZ2 - 0.04, 0.46, 2.15, HZ2 - 0.005, 2, [0.34, 0.22, 0.13, 1]);
  m.addQuad([-0.11, 1.56, HZ2 - 0.045], [0.11, 1.56, HZ2 - 0.045], [0.11, 1.72, HZ2 - 0.045], [-0.11, 1.72, HZ2 - 0.045],
    [0.52, 0.98], [0.98, 0.98], [0.98, 0.52], [0.52, 0.52], 7, [1,1,1,0], [0,0,-1]);
  // Hallway side walls
  m.addQuad([-HX, 0, HZ1], [-HX, 0, HZ2], [-HX, 2.75, HZ2], [-HX, 2.75, HZ1],
    [0,0],[2,0],[2,2.75],[0,2.75], 3, [0.42, 0.38, 0.30, 0], [1,0,0]);
  m.addQuad([HX, 0, HZ2], [HX, 0, HZ1], [HX, 2.75, HZ1], [HX, 2.75, HZ2],
    [0,0],[2,0],[2,2.75],[0,2.75], 3, [0.42, 0.38, 0.30, 0], [-1,0,0]);

  _cp8Mark("windowFrameA");
  // --- 11. Pass 18: High-Detail PBR Recessed Double-Hung Window (Sill, Apron, Casing, Sashes, Beveled Mullions & Brass Hardware) ---
  const wxOut = XW + WIN.depth;
  const wmZ = (WIN.z1 + WIN.z2) / 2, wmY = (WIN.y1 + WIN.y2) / 2;
  // vExtra.w = 2.0 enables Pass 18 weathered painted-wood trim shader (grain + micro-chipped edges + sill grime + satin roughness)
  const sillWood   = [0.54, 0.40, 0.27, 2]; // warm worn oak/painted sill
  const casingWood = [0.47, 0.34, 0.22, 2]; // stepped jamb & header architrave
  const jambWood   = [0.42, 0.30, 0.20, 2]; // deeper recessed jamb liner
  const sashWood   = [0.44, 0.32, 0.21, 2]; // upper & lower double-hung sash rails/stiles
  const barWood    = [0.39, 0.28, 0.19, 2]; // crisp beveled mullion bars
  const brassHw    = [0.74, 0.58, 0.28, 0]; // aged brushed brass hardware (MAT 5)
  const darkBrass  = [0.48, 0.36, 0.18, 0]; // darker hardware base/shadow

  _cp8Mark("city");
  // Pass 21: True 3D Multi-Layered Outdoor Cityscape, Street Canyon & 3D Sky Dome (strictly x >= wxOut)
  {
    const extSillCol = [0.30, 0.28, 0.26, 2]; // dark weathered stone exterior window sill (sits below sash, catches snow cap!)
    m.addBox(wxOut, WIN.y1 - 0.088, WIN.z1 - 0.12, wxOut + 0.26, WIN.y1 - 0.012, WIN.z2 + 0.12, 16, extSillCol);
    // Exterior brick wall reveal lip just outside the jambs so lean-in sees real wall thickness
    m.addBox(wxOut, WIN.y1 - 0.065, WIN.z1 - 0.22, wxOut + 0.18, WIN.y2 + 0.18, WIN.z1 - 0.02, 16, [0.46, 0.24, 0.18, 2]);
    m.addBox(wxOut, WIN.y1 - 0.065, WIN.z2 + 0.02, wxOut + 0.18, WIN.y2 + 0.18, WIN.z2 + 0.22, 16, [0.46, 0.24, 0.18, 2]);
    m.addBox(wxOut, WIN.y2 + 0.02, WIN.z1 - 0.22, wxOut + 0.18, WIN.y2 + 0.22, WIN.z2 + 0.22, 16, extSillCol);

    // 1. Massive 3D Sky Dome Backdrop (MAT 8) — spans full ROOM_CAM & WIN_CAM sightlines with zero gaps
    // Pass 24: sky backdrop moved to x = 64 (still behind the farthest skyline at x <= 58) and extended far past every extreme close lean-in look-up / side angle so no
    // clear-colour (black) gaps can ever show through the window opening corners.
    m.addQuad([64, -120, 420], [64, -120, -390], [64, 260, -390], [64, 260, 420],
              [0, 0], [1, 0], [1, 1], [0, 1], 8, [1, 1, 1, 0], [-1, 0, 0]);

    // 2. Lower City Street Canyon, Raised Sidewalks, Curbs & Streetlamps (v130 Pass 3: y = -2.65, road x = 6.5..11.5 so full street, crosswalk, doors & cars are visible right in Window View!)
    const STREET_Y = -2.65;
    m.addQuad([2.6, STREET_Y, -30], [18.5, STREET_Y, -30], [18.5, STREET_Y, 76], [2.6, STREET_Y, 76],
              [0, 0], [16, 0], [16, 106], [0, 106], 16, [0.22, 0.23, 0.25, 4], [0, 1, 0]);
    const curbCol = [0.44, 0.43, 0.41, 2];
    const walkCol = [0.38, 0.37, 0.35, 2];
    m.addBox(2.6, STREET_Y, -30, 6.45, STREET_Y + 0.14, 76, 16, walkCol);
    m.addBox(6.36, STREET_Y, -30, 6.52, STREET_Y + 0.15, 76, 16, curbCol);
    m.addBox(11.55, STREET_Y, -30, 18.5, STREET_Y + 0.14, 76, 16, walkCol);
    m.addBox(11.48, STREET_Y, -30, 11.64, STREET_Y + 0.15, 76, 16, curbCol);
    for (let lz = -16; lz <= 56; lz += 9.5) {
      for (const lx of [6.22, 11.82]) {
        const arm = lx < 9 ? 0.80 : -0.80;
        const postH = 2.95;
        const lampZ = (lx > 9 && Math.abs(lz - 12.5) < 0.05) ? 12.62 : lz;
        m.addBox(lx - 0.12, STREET_Y + 0.14, lampZ - 0.12, lx + 0.12, STREET_Y + 0.52, lampZ + 0.12, 16, [0.16, 0.17, 0.19, 2]);
        m.addBox(lx - 0.06, STREET_Y + 0.52, lampZ - 0.06, lx + 0.06, STREET_Y + postH, lampZ + 0.06, 16, [0.13, 0.14, 0.16, 2]);
        m.addBox(Math.min(lx, lx + arm), STREET_Y + postH - 0.11, lampZ - 0.05, Math.max(lx, lx + arm), STREET_Y + postH, lampZ + 0.05, 16, [0.13, 0.14, 0.16, 2]);
        m.addBox(lx + arm - 0.17, STREET_Y + postH - 0.42, lampZ - 0.17, lx + arm + 0.17, STREET_Y + postH - 0.10, lampZ + 0.17, 17, [1.0, 0.74, 0.36, 6]);
      }
    }

    // Helper: High-detail rooftop wooden water tower with timber/steel X-bracing, banded barrel & finial
    const addWaterTower = (cx, yBase, cz, sc) => {
      const s = sc || 1.0;
      const legH = 1.24 * s, r = 0.70 * s, tankH = 1.48 * s;
      const steel = [0.15, 0.16, 0.19, 2], braceCol = [0.19, 0.20, 0.23, 2];
      const wood = [0.38, 0.26, 0.17, 2], deckWood = [0.30, 0.21, 0.14, 2];
      const hoop = [0.11, 0.12, 0.14, 2], roof = [0.22, 0.23, 0.27, 2];
      const off = 0.48 * s;
      const corners = [[-off, -off], [off, -off], [off, off], [-off, off]];
      // 4 sturdy steel/timber trestle legs + concrete footing pads
      for (const [dx, dz] of corners) {
        m.addBox(cx + dx - 0.09*s, yBase, cz + dz - 0.09*s, cx + dx + 0.09*s, yBase + 0.10*s, cz + dz + 0.09*s, 16, [0.34, 0.33, 0.31, 2]);
        m.addBox(cx + dx - 0.055*s, yBase + 0.08*s, cz + dz - 0.055*s, cx + dx + 0.055*s, yBase + legH, cz + dz + 0.055*s, 16, steel);
      }
      // Diagonal X-bracing struts on all 4 sides + mid horizontal tie-beams
      const yB0 = yBase + 0.14*s, yB1 = yBase + legH - 0.10*s, yMid = (yB0 + yB1) * 0.5;
      for (let i = 0; i < 4; i++) {
        const [xA, zA] = corners[i];
        const [xB, zB] = corners[(i + 1) % 4];
        m.addCyl([cx + xA, yB0, cz + zA], [cx + xB, yB1, cz + zB], 0.028*s, 0.028*s, 5, 16, braceCol);
        m.addCyl([cx + xB, yB0, cz + zB], [cx + xA, yB1, cz + zA], 0.028*s, 0.028*s, 5, 16, braceCol);
        m.addCyl([cx + xA, yMid, cz + zA], [cx + xB, yMid, cz + zB], 0.030*s, 0.030*s, 5, 16, steel);
      }
      // Platform dunnage beams & plank deck
      m.addBox(cx - 0.62*s, yBase + legH - 0.10*s, cz - 0.62*s, cx + 0.62*s, yBase + legH + 0.02*s, cz + 0.62*s, 16, steel);
      m.addBox(cx - 0.72*s, yBase + legH + 0.02*s, cz - 0.72*s, cx + 0.72*s, yBase + legH + 0.10*s, cz + 0.72*s, 16, deckWood);
      // Banded wooden barrel tank (staves + 4 dark-iron tension hoops)
      const yTank0 = yBase + legH + 0.09*s;
      m.addCyl([cx, yTank0, cz], [cx, yTank0 + tankH, cz], r, r * 0.96, 12, 16, wood);
      for (const frac of [0.14, 0.36, 0.62, 0.86]) {
        const yh = yTank0 + tankH * frac;
        const rh = r * (1.0 - 0.04 * frac) + 0.022*s;
        m.addCyl([cx, yh - 0.032*s, cz], [cx, yh + 0.032*s, cz], rh, rh, 12, 16, hoop);
      }
      // Side maintenance ladder running up -X face of trestle & tank
      const lx = cx - r - 0.08*s;
      m.addBox(lx - 0.02*s, yBase + 0.10*s, cz - 0.14*s, lx + 0.02*s, yTank0 + tankH, cz - 0.10*s, 16, hoop);
      m.addBox(lx - 0.02*s, yBase + 0.10*s, cz + 0.10*s, lx + 0.02*s, yTank0 + tankH, cz + 0.14*s, 16, hoop);
      // Conical shingled roof cap + overhanging eaves + spire finial
      m.addCyl([cx, yTank0 + tankH - 0.03*s, cz], [cx, yTank0 + tankH + 0.62*s, cz], r * 1.12, 0.05*s, 12, 16, roof);
      m.addCyl([cx, yTank0 + tankH + 0.58*s, cz], [cx, yTank0 + tankH + 0.94*s, cz], 0.035*s, 0.012*s, 6, 16, hoop);
    };

    // Helper: 3D iron fire escape balconies + diagonal ladder on -X facing facade
    const addFireEscape = (xFront, zCenter, yStart, floors) => {
      const iron = [0.10, 0.11, 0.13, 2];
      for (let f = 0; f < floors; f++) {
        const yb = yStart + f * 2.55;
        // Balcony floor grating & front/side rails
        m.addBox(xFront - 0.62, yb, zCenter - 1.15, xFront + 0.02, yb + 0.09, zCenter + 1.15, 16, iron);
        m.addBox(xFront - 0.62, yb + 0.72, zCenter - 1.15, xFront - 0.55, yb + 0.80, zCenter + 1.15, 16, iron);
        m.addBox(xFront - 0.62, yb + 0.36, zCenter - 1.15, xFront - 0.55, yb + 0.42, zCenter + 1.15, 16, iron);
        for (const rz of [-1.12, -0.56, 0, 0.56, 1.12]) {
          m.addBox(xFront - 0.62, yb, zCenter + rz - 0.03, xFront - 0.55, yb + 0.80, zCenter + rz + 0.03, 16, iron);
        }
        // Pass 24 finish: vertical dark-iron ladder on the front rail of the fire escape
        // (two side rails + evenly spaced rungs), running from this balcony down to the one below / toward the street.
        {
          const ladX = xFront - 0.70;
          const ladZ0 = zCenter + 0.42, ladZ1 = zCenter + 0.92;
          const ladTop = yb + 0.80;
          const ladBot = (f == 0) ? Math.max(STREET_Y + 1.1, yb - 2.55) : yb - 2.55 + 0.09;
          const rail = [0.075, 0.08, 0.095, 2];
          m.addBox(ladX - 0.035, ladBot, ladZ0 - 0.035, ladX + 0.035, ladTop, ladZ0 + 0.035, 16, rail);
          m.addBox(ladX - 0.035, ladBot, ladZ1 - 0.035, ladX + 0.035, ladTop, ladZ1 + 0.035, 16, rail);
          const nR = Math.max(2, Math.floor((ladTop - ladBot - 0.25) / 0.32));
          for (let k = 0; k <= nR; k++) {
            const ry = ladBot + 0.18 + k * ((ladTop - ladBot - 0.30) / nR);
            m.addBox(ladX - 0.028, ry - 0.022, ladZ0, ladX + 0.028, ry + 0.022, ladZ1, 16, rail);
          }
        }
        // Angled connecting stair to next floor
        if (f < floors - 1) {
          m.addCyl([xFront - 0.42, yb + 0.08, zCenter - 0.65], [xFront - 0.42, yb + 2.58, zCenter + 0.65], 0.04, 0.04, 5, 16, iron);
          m.addCyl([xFront - 0.22, yb + 0.08, zCenter - 0.65], [xFront - 0.22, yb + 2.58, zCenter + 0.65], 0.04, 0.04, 5, 16, iron);
        }
      }
    };

    // 3. LAYER 1 — Foreground Across-the-Street Brick & Limestone Apartment Row (x ≈ 9.6..15.8, z = -18..+52)
    // Heights carefully composed with rhythm & gaps so midground towers, distant skyline & moon shine through!
    const fgBuildings = [
      // [x0, x1, z0, z1, yTop, rgb, style, extras] — v130 Pass 3: wide sunlit avenue with visible roadway, cars & storefronts
      [12.9, 18.2, -18.0, -9.2,  4.8, [0.40, 0.18, 0.13], 0, { cornice: true, wt: true, fe: false }],
      [12.6, 17.8,  -9.0, -2.2,  3.6, [0.46, 0.38, 0.30], 1, { cornice: true, ac: 2, fe: false }],
      [13.0, 18.0,  -2.0,  2.5,  2.8, [0.42, 0.17, 0.12], 0, { cornice: true, fe: true, ac: 1 }],
      [13.5, 18.5,   2.7,  7.4,  2.1, [0.36, 0.26, 0.19], 0, { cornice: true, wt: true, ac: 2 }], // dramatic open valley right across window!
      [12.7, 17.9,   7.6, 13.0,  3.1, [0.44, 0.19, 0.13], 0, { cornice: true, fe: true, ac: 1 }],
      [13.4, 18.6,  13.2, 18.8,  2.3, [0.42, 0.38, 0.33], 1, { cornice: true, ac: 2 }],          // open valley for ROOM_CAM sky & moon!
      [12.9, 18.1,  19.0, 25.2,  3.7, [0.39, 0.17, 0.12], 0, { cornice: true, wt: true, fe: true }],
      [13.2, 18.4,  25.4, 32.0,  2.9, [0.40, 0.31, 0.22], 0, { cornice: true, ac: 2 }],
      [12.7, 17.9,  32.2, 39.6,  4.2, [0.38, 0.18, 0.14], 0, { cornice: true, fe: true }],
      [13.0, 18.4,  39.8, 48.0,  3.3, [0.44, 0.40, 0.35], 1, { cornice: true, wt: true }],
      [12.9, 18.2,  48.2, 56.0,  4.8, [0.40, 0.20, 0.15], 0, { cornice: true }]
    ];
    _cp8Mark("cityStreet"); // v131cp12: sky dome + exterior sill + street/sidewalks/lamps
    for (let bIdx = 0; bIdx < fgBuildings.length; bIdx++) {
      _cp8Mark("cityFg" + bIdx); // v131cp12: one frustum-culled range per foreground building
      const [x0, x1, z0, z1, yTop, rgb, style, ex] = fgBuildings[bIdx];
      m.addBox(x0, STREET_Y, z0, x1, yTop, z1, 16, [rgb[0], rgb[1], rgb[2], style]);
      const isDeli = Math.abs(z0 - (-9.0)) < 0.05 && Math.abs(z1 - (-2.2)) < 0.05;
      const trimPal = [
        [rgb[0]*0.65 + 0.20, rgb[1]*0.65 + 0.18, rgb[2]*0.65 + 0.15, 2], // warm sandstone
        [0.54, 0.51, 0.46, 2], // pale Indiana limestone
        [0.34, 0.26, 0.21, 2], // carved brownstone
        [0.44, 0.41, 0.37, 2], // weathered cast-stone
      ];
      const trim = isDeli ? [0.50, 0.47, 0.42, 2] : trimPal[bIdx % trimPal.length];
      const trimDark = [trim[0]*0.74, trim[1]*0.74, trim[2]*0.74, 2];
      const copingCol = [Math.min(0.68, trim[0] + 0.10), Math.min(0.66, trim[1] + 0.10), Math.min(0.62, trim[2] + 0.09), 2];
      const ironCol = [0.11, 0.12, 0.14, 2];
      const pipeCol = [0.18, 0.19, 0.21, 2];
      const roofCol = [0.20, 0.21, 0.23, 2];
      const yWalk = STREET_Y + 0.14;
      const zMid = (z0 + z1) * 0.5;
      const spanZ = z1 - z0;

      // --- A. Roof Tar Cap, Stepped Brick Parapets & Pale Stone Coping ---
      m.addBox(x0 + 0.15, yTop, z0 + 0.15, x1 - 0.15, yTop + 0.08, z1 - 0.15, 16, roofCol);
      const paraH = (bIdx % 3 === 0) ? 0.44 : 0.36;
      // Front & side parapet walls
      m.addBox(x0 - 0.04, yTop, z0 - 0.04, x0 + 0.22, yTop + paraH, z1 + 0.04, 16, [rgb[0]*0.92, rgb[1]*0.92, rgb[2]*0.92, 2]);
      m.addBox(x0, yTop, z0 - 0.04, x1, yTop + paraH - 0.04, z0 + 0.22, 16, trimDark);
      m.addBox(x0, yTop, z1 - 0.22, x1, yTop + paraH - 0.04, z1 + 0.04, 16, trimDark);
      // Overhanging pale stone coping cap along top of parapet
      m.addBox(x0 - 0.09, yTop + paraH, z0 - 0.08, x0 + 0.26, yTop + paraH + 0.08, z1 + 0.08, 16, copingCol);
      m.addBox(x0 - 0.02, yTop + paraH - 0.04, z0 - 0.07, x1 + 0.02, yTop + paraH + 0.03, z0 + 0.25, 16, copingCol);
      m.addBox(x0 - 0.02, yTop + paraH - 0.04, z1 - 0.25, x1 + 0.02, yTop + paraH + 0.03, z1 + 0.07, 16, copingCol);
      // Raised corner parapet piers + central stepped tenement pediment crest on alternating brick buildings
      for (const pz of [z0 + 0.16, z1 - 0.16]) {
        m.addBox(x0 - 0.08, yTop + paraH, pz - 0.20, x0 + 0.26, yTop + paraH + 0.24, pz + 0.20, 16, trim);
        m.addBox(x0 - 0.11, yTop + paraH + 0.24, pz - 0.23, x0 + 0.29, yTop + paraH + 0.30, pz + 0.23, 16, copingCol);
      }
      if (style === 0 && (bIdx % 2 === 0)) {
        const crestW = Math.min(1.35, spanZ * 0.24);
        m.addBox(x0 - 0.07, yTop + paraH + 0.06, zMid - crestW, x0 + 0.24, yTop + paraH + 0.32, zMid + crestW, 16, trim);
        m.addBox(x0 - 0.10, yTop + paraH + 0.32, zMid - crestW * 0.65, x0 + 0.26, yTop + paraH + 0.48, zMid + crestW * 0.65, 16, copingCol);
      }

      // --- B. Ornate Stepped Roof Cornice with Carved 3D Dentil Trim ---
      if (ex.cornice) {
        // Upper crown overhang
        m.addBox(x0 - 0.34, yTop - 0.14, z0 - 0.14, x0 + 0.04, yTop + 0.05, z1 + 0.14, 16, copingCol);
        // Middle frieze band
        m.addBox(x0 - 0.23, yTop - 0.32, z0 - 0.09, x0 + 0.02, yTop - 0.14, z1 + 0.09, 16, trim);
        // Lower bed mould
        m.addBox(x0 - 0.13, yTop - 0.42, z0 - 0.05, x0 + 0.02, yTop - 0.32, z1 + 0.05, 16, trimDark);
        // Row of carved 3D dentil blocks tucked under crown overhang
        const dentStep = 0.36;
        for (let dz = z0 + 0.18; dz <= z1 - 0.18; dz += dentStep) {
          m.addBox(x0 - 0.30, yTop - 0.28, dz - 0.065, x0 - 0.18, yTop - 0.14, dz + 0.065, 16, trimDark);
        }
        // Decorative end corbel brackets flanking the cornice
        for (const cz of [z0 + 0.12, z1 - 0.12]) {
          m.addBox(x0 - 0.31, yTop - 0.50, cz - 0.10, x0 + 0.01, yTop - 0.14, cz + 0.10, 16, trim);
        }
      }

      // --- C. Vertical Corner Brick Pilasters / Stone Quoins & Horizontal Floor Belt Courses ---
      if (style === 0) {
        // Alternating staggered stone quoins at left & right facade corners
        const qH = 0.38;
        let qi = 0;
        for (let qy = yWalk + 2.35; qy < yTop - 0.55; qy += qH) {
          const qW = (qi % 2 === 0) ? 0.30 : 0.19;
          m.addBox(x0 - 0.048, qy, z0 - 0.01, x0 + 0.01, Math.min(qy + qH - 0.04, yTop - 0.45), z0 + qW, 16, trim);
          m.addBox(x0 - 0.048, qy, z1 - qW, x0 + 0.01, Math.min(qy + qH - 0.04, yTop - 0.45), z1 + 0.01, 16, trim);
          qi++;
        }
      } else {
        // Fluted continuous limestone pilasters with base & capital blocks
        for (const pz0 of [z0 - 0.01, z1 - 0.25]) {
          m.addBox(x0 - 0.052, yWalk + 2.25, pz0, x0 + 0.01, yTop - 0.42, pz0 + 0.26, 16, trim);
          m.addBox(x0 - 0.085, yTop - 0.62, pz0 - 0.03, x0 + 0.01, yTop - 0.42, pz0 + 0.29, 16, copingCol);
        }
      }
      // Horizontal floor belt courses separating stories
      const cellW = (style === 0) ? (1.0 / 0.56) : (1.0 / 0.46);
      const cellH = (style === 0) ? (1.0 / 0.36) : (1.0 / 0.38);
      const xPad = (style === 0) ? 0.21 : 0.14;
      const yBotF = (style === 0) ? 0.20 : 0.22;
      const yTopF = (style === 0) ? 0.82 : 0.84;
      for (let row = 1; row <= 4; row++) {
        const yBelt = STREET_Y + row * cellH - 0.06;
        if (yBelt > yWalk + 2.25 && yBelt < yTop - 0.65) {
          m.addBox(x0 - 0.075, yBelt, z0 - 0.03, x0 + 0.01, yBelt + 0.11, z1 + 0.03, 16, trim);
          m.addBox(x0 - 0.045, yBelt - 0.04, z0 - 0.02, x0 + 0.01, yBelt, z1 + 0.02, 16, trimDark);
        }
      }

      // --- D. Exact-Aligned 3D Upper-Story Window Architecture (Lintels, Keystones, Sills, Mullions, Blinds/Curtains, AC Units & Flower Boxes) ---
      const sashCol = (style === 0) ? [0.13, 0.11, 0.10, 2] : [0.16, 0.17, 0.19, 2];
      const blindPal = [[0.84, 0.81, 0.74, 2], [0.78, 0.75, 0.68, 2], [0.88, 0.85, 0.78, 2]];
      const curtPal = [[0.56, 0.22, 0.20, 2], [0.24, 0.38, 0.32, 2], [0.68, 0.58, 0.44, 2], [0.26, 0.32, 0.46, 2]];
      const flwPal = [[0.82, 0.24, 0.20, 2], [0.90, 0.68, 0.18, 2], [0.86, 0.42, 0.54, 2], [0.92, 0.88, 0.76, 2]];
      const maxCols = Math.ceil(spanZ / cellW);
      const maxRows = Math.ceil((yTop - STREET_Y) / cellH);
      for (let row = 0; row < maxRows; row++) {
        const wy0 = STREET_Y + (row + yBotF) * cellH;
        const wy1 = STREET_Y + (row + yTopF) * cellH;
        if (wy0 < yWalk + 2.38 || wy1 > yTop - 0.48) continue;
        const wyMid = (wy0 + wy1) * 0.5;
        const wH = wy1 - wy0;
        for (let col = 0; col < maxCols; col++) {
          const wz0 = z0 + (col + xPad) * cellW;
          const wz1 = z0 + (col + 1.0 - xPad) * cellW;
          if (wz0 < z0 + 0.22 || wz1 > z1 - 0.22) continue;
          const wzMid = (wz0 + wz1) * 0.5;
          const wW = wz1 - wz0;
          const wHash = Math.abs(Math.sin((bIdx + 1) * 17.3 + col * 31.7 + row * 53.1) * 43758.5453) % 1;
          const wHash2 = Math.abs(Math.sin((bIdx + 3) * 29.1 + col * 19.3 + row * 71.9) * 23421.631) % 1;

          // 1. Carved stone header lintel + keystone/corbels
          m.addBox(x0 - 0.095, wy1 - 0.01, wz0 - 0.08, x0 + 0.01, wy1 + 0.14, wz1 + 0.08, 16, trim);
          m.addBox(x0 - 0.125, wy1 + 0.11, wz0 - 0.10, x0 + 0.01, wy1 + 0.17, wz1 + 0.10, 16, copingCol);
          if (style === 0) {
            // Central raised keystone
            m.addBox(x0 - 0.135, wy1 - 0.03, wzMid - 0.085, x0 + 0.01, wy1 + 0.19, wzMid + 0.085, 16, copingCol);
          } else {
            // Side bracket corbels under limestone lintel
            m.addBox(x0 - 0.115, wy1 - 0.10, wz0 - 0.08, x0 + 0.01, wy1 + 0.02, wz0 + 0.02, 16, trimDark);
            m.addBox(x0 - 0.115, wy1 - 0.10, wz1 - 0.02, x0 + 0.01, wy1 + 0.02, wz1 + 0.08, 16, trimDark);
          }

          // 2. Projecting carved stone sill + 2 tiny sill corbels underneath
          m.addBox(x0 - 0.125, wy0 - 0.10, wz0 - 0.09, x0 + 0.01, wy0 + 0.015, wz1 + 0.09, 16, copingCol);
          m.addBox(x0 - 0.095, wy0 - 0.19, wz0 - 0.05, x0 + 0.01, wy0 - 0.10, wz0 + 0.07, 16, trimDark);
          m.addBox(x0 - 0.095, wy0 - 0.19, wz1 - 0.07, x0 + 0.01, wy0 - 0.10, wz1 + 0.05, 16, trimDark);

          // 3. Dark recessed sash frame & crisp multi-pane mullions (x0 - 0.036 .. x0 - 0.008)
          const sOut = x0 - 0.036, sIn = x0 - 0.008;
          m.addBox(sOut, wy0, wz0, sIn, wy1, wz0 + 0.045, 16, sashCol);
          m.addBox(sOut, wy0, wz1 - 0.045, sIn, wy1, wz1, 16, sashCol);
          m.addBox(sOut, wy1 - 0.045, wz0, sIn, wy1, wz1, 16, sashCol);
          m.addBox(sOut, wy0, wz0, sIn, wy0 + 0.04, wz1, 16, sashCol);
          // Thicker horizontal double-hung meeting rail + fine vertical & upper-sash horizontal muntin bars
          m.addBox(x0 - 0.040, wyMid - 0.028, wz0 + 0.03, sIn, wyMid + 0.028, wz1 - 0.03, 16, sashCol);
          m.addBox(x0 - 0.030, wy0 + 0.03, wzMid - 0.016, sIn, wy1 - 0.03, wzMid + 0.016, 16, sashCol);
          m.addBox(x0 - 0.028, wyMid + wH * 0.25 - 0.013, wz0 + 0.03, sIn, wyMid + wH * 0.25 + 0.013, wz1 - 0.03, 16, sashCol);

          // 4. Subtle interior blind / curtain depth (sitting behind front mullion plane: x0 - 0.016 .. x0 - 0.006)
          if (wHash < 0.48) {
            // Half-drawn slatted venetian blinds covering upper 24%..38% of sash
            const bCol = blindPal[Math.floor(wHash2 * blindPal.length)];
            const bDrop = wH * (0.24 + wHash * 0.28);
            m.addBox(x0 - 0.018, wy1 - 0.09, wz0 + 0.045, x0 - 0.006, wy1 - 0.04, wz1 - 0.045, 16, bCol);
            for (let s = 1; s <= 3; s++) {
              const sy = wy1 - 0.06 - (bDrop / 3.2) * s;
              if (sy > wyMid + 0.05) {
                m.addBox(x0 - 0.015, sy - 0.026, wz0 + 0.05, x0 - 0.006, sy + 0.012, wz1 - 0.05, 16, bCol);
              }
            }
          } else if (wHash < 0.80) {
            // Warm draped side curtains framing the edges (keeps glowing center glass unobstructed at night!)
            const cCol = curtPal[Math.floor(wHash2 * curtPal.length)];
            const cW = wW * 0.16;
            m.addBox(x0 - 0.016, wy0 + 0.05, wz0 + 0.045, x0 - 0.006, wy1 - 0.045, wz0 + 0.045 + cW, 16, cCol);
            m.addBox(x0 - 0.016, wy0 + 0.05, wz1 - 0.045 - cW, x0 - 0.006, wy1 - 0.045, wz1 - 0.045, 16, cCol);
          }

          // 5. Lived-in NYC window-mounted AC units & tiny flower boxes (skip fire-escape center zone)
          const nearFE = ex.fe && Math.abs(wzMid - zMid) < 1.25;
          if (!nearFE && wHash > 0.72 && wW > 0.78) {
            // Window-mounted AC unit: metal box + dark front louver grille + angled steel support bracket
            const acW = Math.min(0.54, wW * 0.56);
            const acH = 0.36;
            const acZ0 = wzMid - acW * 0.5, acZ1 = wzMid + acW * 0.5;
            m.addBox(x0 - 0.34, wy0 + 0.015, acZ0, x0 + 0.01, wy0 + 0.015 + acH, acZ1, 16, [0.74, 0.73, 0.69, 2]);
            m.addBox(x0 - 0.355, wy0 + 0.05, acZ0 + 0.04, x0 - 0.33, wy0 + acH - 0.04, acZ1 - 0.04, 16, [0.22, 0.24, 0.26, 2]);
            // Louver slats across front face
            for (let sl = 0; sl < 3; sl++) {
              const ly = wy0 + 0.09 + sl * 0.08;
              m.addBox(x0 - 0.362, ly, acZ0 + 0.05, x0 - 0.345, ly + 0.022, acZ1 - 0.05, 16, [0.58, 0.58, 0.55, 2]);
            }
            // Diagonal support brackets resting against wall below sill
            m.addCyl([x0 - 0.30, wy0 + 0.01, acZ0 + 0.07], [x0 - 0.01, wy0 - 0.24, acZ0 + 0.07], 0.016, 0.016, 4, 16, ironCol);
            m.addCyl([x0 - 0.30, wy0 + 0.01, acZ1 - 0.07], [x0 - 0.01, wy0 - 0.24, acZ1 - 0.07], 0.016, 0.016, 4, 16, ironCol);
          } else if (!nearFE && wHash < 0.26 && wW > 0.72) {
            // Tiny window flower box: dark cedar/iron planter + green foliage + warm flower pops
            const fbW = Math.min(wW * 0.84, 0.92);
            const fbZ0 = wzMid - fbW * 0.5, fbZ1 = wzMid + fbW * 0.5;
            m.addBox(x0 - 0.23, wy0 + 0.01, fbZ0, x0 - 0.02, wy0 + 0.16, fbZ1, 16, [0.24, 0.16, 0.11, 2]);
            m.addBox(x0 - 0.245, wy0 + 0.135, fbZ0 - 0.015, x0 - 0.015, wy0 + 0.175, fbZ1 + 0.015, 16, ironCol);
            // Small lush foliage clusters
            const leafA = [0.16, 0.34, 0.16, 2], leafB = [0.22, 0.42, 0.19, 2];
            for (let fi = 0; fi < 4; fi++) {
              const fz = fbZ0 + 0.10 + (fbW - 0.20) * (fi / 3);
              const fh = 0.09 + ((fi + col) % 2) * 0.05;
              m.addBox(x0 - 0.22, wy0 + 0.16, fz - 0.09, x0 - 0.04, wy0 + 0.16 + fh, fz + 0.09, 16, (fi % 2 === 0) ? leafA : leafB);
              if (fi % 2 === (row % 2)) {
                const fCol = flwPal[(bIdx + col + fi) % flwPal.length];
                m.addBox(x0 - 0.21, wy0 + 0.16 + fh - 0.01, fz - 0.045, x0 - 0.11, wy0 + 0.16 + fh + 0.06, fz + 0.045, 16, fCol);
              }
            }
          }
        }
      }

      // --- E. Exterior Vertical Drain / Conduit Pipe Running Down Building Seam ---
      {
        const pz = (bIdx % 2 === 0) ? (z1 - 0.11) : (z0 + 0.11);
        const px = x0 - 0.065;
        m.addCyl([px, yWalk + 0.08, pz], [px, yTop - 0.34, pz], 0.042, 0.042, 6, 16, pipeCol);
        // Elbow into cornice + kickout shoe at sidewalk
        m.addCyl([px, yTop - 0.34, pz], [x0 + 0.02, yTop - 0.26, pz], 0.042, 0.042, 6, 16, pipeCol);
        m.addCyl([px, yWalk + 0.14, pz], [px - 0.12, yWalk + 0.04, pz], 0.042, 0.038, 6, 16, pipeCol);
        for (let sy = yWalk + 1.4; sy < yTop - 0.8; sy += 1.9) {
          m.addBox(px - 0.055, sy - 0.03, pz - 0.065, x0 + 0.01, sy + 0.03, pz + 0.065, 16, ironCol);
        }
      }

      // --- F. Richer Rooftop Silhouettes: Water Towers, Chimneys, Bulkheads, Hatches & Turbine Vents ---
      if (ex.wt) {
        addWaterTower((x0 + x1) * 0.5 + 0.4, yTop + 0.06, zMid + 0.45, 0.94);
      }
      if (ex.ac) {
        // Rooftop HVAC box + upgraded brick/metal stair bulkhead with roof lip & door
        const zm = zMid - 0.85;
        m.addBox(x0 + 0.75, yTop + 0.06, zm - 0.55, x0 + 1.95, yTop + 0.74, zm + 0.55, 16, [0.42, 0.44, 0.48, 2]);
        m.addBox(x0 + 0.70, yTop + 0.72, zm - 0.58, x0 + 2.00, yTop + 0.78, zm + 0.58, 16, [0.32, 0.34, 0.38, 2]);
        if (ex.ac >= 2) {
          const bx0 = x0 + 2.25, bx1 = x0 + 3.65, bz0 = zm + 0.85, bz1 = zm + 2.05;
          m.addBox(bx0, yTop + 0.06, bz0, bx1, yTop + 1.42, bz1, 16, [0.36, 0.34, 0.33, 2]);
          m.addBox(bx0 - 0.08, yTop + 1.40, bz0 - 0.08, bx1 + 0.08, yTop + 1.50, bz1 + 0.08, 16, copingCol);
          m.addBox(bx0 - 0.03, yTop + 0.10, bz0 + 0.28, bx0 + 0.02, yTop + 1.24, bz0 + 0.86, 16, ironCol);
        }
      }
      // Brick chimneys with stepped stone cap & terracotta flue pots (1..2 per building)
      {
        const chZ = (bIdx % 2 === 0) ? (z0 + 0.85) : (z1 - 0.85);
        const chX = x0 + 0.75;
        const chH = 1.05 + (bIdx % 3) * 0.22;
        const chBrick = [rgb[0]*0.86 + 0.04, rgb[1]*0.84 + 0.02, rgb[2]*0.82 + 0.02, 2];
        m.addBox(chX - 0.34, yTop + 0.06, chZ - 0.42, chX + 0.34, yTop + chH, chZ + 0.42, 16, chBrick);
        m.addBox(chX - 0.40, yTop + chH, chZ - 0.48, chX + 0.40, yTop + chH + 0.12, chZ + 0.48, 16, copingCol);
        // Pair of terracotta flue pots
        const terra = [0.58, 0.30, 0.20, 2];
        m.addCyl([chX, yTop + chH + 0.12, chZ - 0.18], [chX, yTop + chH + 0.42, chZ - 0.18], 0.11, 0.095, 7, 16, terra);
        m.addCyl([chX, yTop + chH + 0.12, chZ + 0.18], [chX, yTop + chH + 0.38, chZ + 0.18], 0.11, 0.095, 7, 16, terra);
        // Metal turbine/pipe roof vent on opposite side of roof
        const vZ = (bIdx % 2 === 0) ? (z1 - 1.15) : (z0 + 1.15);
        const vX = x0 + 1.45;
        m.addCyl([vX, yTop + 0.06, vZ], [vX, yTop + 0.66, vZ], 0.09, 0.09, 7, 16, [0.46, 0.48, 0.52, 2]);
        m.addCyl([vX, yTop + 0.62, vZ], [vX, yTop + 0.88, vZ], 0.19, 0.15, 8, 16, [0.54, 0.56, 0.60, 2]);
      }

      // Pass 3 bus-stop pocket: skip the low fire escape on the far-left bay (z 7.6..13.0)
      // so its balcony cannot clip the shelter canopy.
      const busStopBay = Math.abs(z0 - 7.6) < 0.05 && Math.abs(z1 - 13.0) < 0.05;
      if (ex.fe && !busStopBay) {
        addFireEscape(x0, zMid, Math.max(STREET_Y + 2.4, yTop - 4.2), 2);
      }

      // Helper: warm wrought-iron & amber-glass entry sconce (subtle lantern by day, warm glow at night via MAT 17 w=6)
      const addEntrySconce = (sx, sy, sz) => {
        m.addBox(sx - 0.04, sy - 0.11, sz - 0.055, sx + 0.01, sy + 0.11, sz + 0.055, 16, ironCol);
        m.addBox(sx - 0.15, sy + 0.06, sz - 0.075, sx - 0.03, sy + 0.11, sz + 0.075, 16, ironCol);
        m.addBox(sx - 0.13, sy - 0.08, sz - 0.055, sx - 0.05, sy + 0.06, sz + 0.055, 17, [1.0, 0.74, 0.36, 6]);
        m.addBox(sx - 0.14, sy - 0.11, sz - 0.065, sx - 0.04, sy - 0.075, sz + 0.065, 16, ironCol);
      };

      // --- G. Street-Level Storefronts, Intact Green-Striped Deli, Wrought-Iron Stoop Railings, Cellar Hatches & Entry Sconces ---
      if (isDeli) {
        // v130cp11: cohesive NYC neighborhood green-striped deli storefront on the right-side grey limestone building (KEPT INTACT + refined cornice cap & entry sconces).
        const xf = x0;                 // facade plane
        const xBack = xf - 0.03;       // interior back wall, just in front of facade
        const xFront = xf - 0.26;      // front trim / mullion plane
        const zL = z0 + 0.10, zR = z1 - 0.10;
        const frame = [0.13, 0.12, 0.11, 2];
        const bronze = [0.34, 0.26, 0.16, 2];
        const tile = [0.20, 0.24, 0.23, 2];
        const tileLip = [0.30, 0.32, 0.30, 2];
        const pier = [0.36, 0.34, 0.31, 2];
        const shelf = [0.16, 0.11, 0.08, 2];
        const counter = [0.22, 0.15, 0.10, 2];
        const awnG = [0.11, 0.30, 0.20, 2];
        const awnC = [0.84, 0.78, 0.64, 2];
        const fascia = [0.09, 0.18, 0.14, 2];
        const brass = [0.78, 0.64, 0.30, 2];
        const glass = [1.0, 0.86, 0.58, 11];

        const zPierL0 = zR - 0.22, zPierL1 = zR;
        const zDoor1 = zPierL0, zDoor0 = zDoor1 - 1.15;
        const zPierM1 = zDoor0, zPierM0 = zPierM1 - 0.18;
        const zWin1 = zPierM0, zWin0 = zL + 0.22;
        const zPierR0 = zL, zPierR1 = zWin0;

        const yBulk = yWalk + 0.46;
        const yGlassTop = yWalk + 1.90;
        const yDoorTop = yWalk + 1.82;
        const yTrans0 = yWalk + 1.86;
        const yTrans1 = yWalk + 2.04;
        const yHead = yWalk + 2.16;

        // Stone side piers grounding the shop on the sidewalk
        m.addBox(xFront - 0.02, yWalk, zPierL0, xf + 0.01, yHead, zPierL1, 16, pier);
        m.addBox(xFront - 0.02, yWalk, zPierM0, xf + 0.01, yHead, zPierM1, 16, pier);
        m.addBox(xFront - 0.02, yWalk, zPierR0, xf + 0.01, yHead, zPierR1, 16, pier);

        // Low tile bulkhead under the display glass and door
        // cp21: zDoor0 and zWin1 are the two side planes of the middle pier. Inset both
        // end caps by 0.02 m so they sit inside the pier instead of z-fighting its side faces.
        m.addBox(xFront, yWalk, zDoor0 - 0.02, xf - 0.01, yBulk, zWin1 + 0.02, 16, tile);
        m.addBox(xFront - 0.015, yBulk - 0.035, zDoor0 - 0.02, xFront + 0.01, yBulk, zWin1 + 0.02, 16, tileLip);

        // Recessed interior back wall (shop glass tint / night glow)
        m.addBox(xBack, yBulk, zWin0 - 0.02, xBack + 0.025, yGlassTop, zWin1 + 0.02, 17, glass);
        // Interior side reveals showing real depth
        m.addBox(xBack, yBulk, zWin0 - 0.02, xFront, yGlassTop, zWin0 + 0.03, 16, frame);
        m.addBox(xBack, yBulk, zWin1 - 0.03, xFront, yGlassTop, zWin1 + 0.02, 16, frame);
        m.addBox(xBack, yGlassTop - 0.03, zWin0 - 0.02, xFront, yGlassTop, zWin1 + 0.02, 16, frame);

        // Understated counter + shelf silhouettes inside the recess
        m.addBox(xBack + 0.03, yBulk, zWin0 + 0.18, xBack + 0.16, yBulk + 0.42, zWin1 - 0.22, 16, counter);
        m.addBox(xBack + 0.03, yBulk + 0.78, zWin0 + 0.22, xBack + 0.12, yBulk + 0.84, zWin0 + 1.15, 16, shelf);
        m.addBox(xBack + 0.03, yBulk + 1.12, zWin0 + 0.28, xBack + 0.12, yBulk + 1.18, zWin0 + 1.05, 16, shelf);

        // Front charcoal/bronze display frame
        m.addBox(xFront - 0.03, yBulk, zWin0 - 0.02, xFront + 0.02, yGlassTop, zWin0 + 0.055, 16, frame);
        m.addBox(xFront - 0.03, yBulk, zWin1 - 0.055, xFront + 0.02, yGlassTop, zWin1 + 0.02, 16, frame);
        m.addBox(xFront - 0.03, yGlassTop - 0.055, zWin0 - 0.02, xFront + 0.02, yGlassTop + 0.02, zWin1 + 0.02, 16, frame);
        m.addBox(xFront - 0.03, yBulk - 0.02, zWin0 - 0.02, xFront + 0.02, yBulk + 0.045, zWin1 + 0.02, 16, bronze);

        // Vertical and horizontal mullions across the display window
        const winSpan = zWin1 - zWin0;
        for (let k = 1; k <= 2; k++) {
          const mz = zWin0 + winSpan * (k / 3);
          m.addBox(xFront - 0.025, yBulk, mz - 0.028, xFront + 0.01, yGlassTop, mz + 0.028, 16, frame);
        }
        const my = yBulk + (yGlassTop - yBulk) * 0.62;
        m.addBox(xFront - 0.025, my - 0.026, zWin0 - 0.02, xFront + 0.01, my + 0.026, zWin1 + 0.02, 16, frame);

        // Recessed glass shop door + transom
        m.addBox(xBack, yBulk, zDoor0 + 0.06, xBack + 0.025, yDoorTop, zDoor1 - 0.06, 17, glass);
        m.addBox(xBack, yTrans0, zDoor0 + 0.06, xBack + 0.025, yTrans1, zDoor1 - 0.06, 17, glass);
        m.addBox(xBack, yBulk, zDoor0 - 0.02, xFront, yTrans1, zDoor0 + 0.05, 16, frame);
        m.addBox(xBack, yBulk, zDoor1 - 0.05, xFront, yTrans1, zDoor1 + 0.02, 16, frame);
        // Door frame at front plane
        m.addBox(xFront - 0.03, yBulk, zDoor0 - 0.02, xFront + 0.02, yTrans1 + 0.04, zDoor0 + 0.06, 16, frame);
        m.addBox(xFront - 0.03, yBulk, zDoor1 - 0.06, xFront + 0.02, yTrans1 + 0.04, zDoor1 + 0.02, 16, frame);
        m.addBox(xFront - 0.03, yDoorTop, zDoor0 - 0.02, xFront + 0.02, yTrans0, zDoor1 + 0.02, 16, frame);
        m.addBox(xFront - 0.03, yTrans1, zDoor0 - 0.02, xFront + 0.02, yTrans1 + 0.05, zDoor1 + 0.02, 16, bronze);
        // Door glass mullion + brass handle
        const dzc = (zDoor0 + zDoor1) * 0.5;
        m.addBox(xFront - 0.02, yBulk + 0.04, dzc - 0.022, xFront + 0.005, yDoorTop - 0.02, dzc + 0.022, 16, frame);
        m.addBox(xFront - 0.02, yBulk + (yDoorTop - yBulk) * 0.55, zDoor0 + 0.08, xFront + 0.005, yBulk + (yDoorTop - yBulk) * 0.55 + 0.04, zDoor1 - 0.08, 16, frame);
        m.addBox(xFront - 0.055, yWalk + 0.92, zDoor1 - 0.22, xFront - 0.02, yWalk + 1.16, zDoor1 - 0.17, 16, brass);

        // Header band under the awning
        // cp21: header front/back/top matched the pier faces exactly; inset the front 0.02 m
        // and drop the top 0.02 m so those planes are no longer coplanar with the piers.
        m.addBox(xFront, yHead - 0.06, zL, xf + 0.01, yHead - 0.02, zR, 16, frame);

        // Sloped fabric awning: back high at the wall, front lower, with side cheeks and a hanging valance
        const zA0 = zL - 0.02, zA1 = zR + 0.02;
        const xAwBack = xf - 0.02;
        const xAwFront = xf - 0.92;
        const yAwBack = yWalk + 2.34;
        const yAwFront = yWalk + 1.98;
        const stripes = 8;
        for (let i = 0; i < stripes; i++) {
          const za = zA0 + (zA1 - zA0) * (i / stripes);
          const zb = zA0 + (zA1 - zA0) * ((i + 1) / stripes);
          const col = (i % 2 === 0) ? awnG : awnC;
          m.addQuad(
            [xAwBack, yAwBack, za], [xAwFront, yAwFront, za], [xAwFront, yAwFront, zb], [xAwBack, yAwBack, zb],
            [0, 0], [1, 0], [1, 1], [0, 1], 16, col, [-0.35, 0.94, 0]
          );
          m.addQuad(
            [xAwBack, yAwBack - 0.025, zb], [xAwFront, yAwFront - 0.025, zb], [xAwFront, yAwFront - 0.025, za], [xAwBack, yAwBack - 0.025, za],
            [0, 0], [1, 0], [1, 1], [0, 1], 16, [col[0] * 0.72, col[1] * 0.72, col[2] * 0.72, 2], [0.2, -0.98, 0]
          );
        }
        // Front valance
        m.addBox(xAwFront - 0.02, yAwFront - 0.22, zA0, xAwFront + 0.03, yAwFront, zA1, 16, awnG);
        m.addBox(xAwFront - 0.025, yAwFront - 0.24, zA0, xAwFront - 0.005, yAwFront - 0.20, zA1, 16, awnC);
        // Side cheeks
        const cheek = (z, n) => {
          m.addQuad(
            [xAwBack, yAwBack, z], [xAwFront, yAwFront, z], [xAwFront, yAwFront - 0.22, z], [xAwBack, yAwBack - 0.34, z],
            [0, 0], [1, 0], [1, 1], [0, 1], 16, awnG, n
          );
        };
        cheek(zA0, [0, 0, -1]);
        cheek(zA1, [0, 0, 1]);

        // Clean sign fascia directly above the awning + refined upper cornice moulding cap
        m.addBox(xf - 0.10, yWalk + 2.38, zL, xf - 0.01, yWalk + 2.74, zR, 16, fascia);
        m.addBox(xf - 0.115, yWalk + 2.38, zL, xf - 0.09, yWalk + 2.42, zR, 16, bronze);
        m.addBox(xf - 0.115, yWalk + 2.70, zL, xf - 0.09, yWalk + 2.74, zR, 16, bronze);
        m.addBox(xf - 0.115, yWalk + 2.38, zL, xf - 0.09, yWalk + 2.74, zL + 0.04, 16, bronze);
        m.addBox(xf - 0.115, yWalk + 2.38, zR - 0.04, xf - 0.09, yWalk + 2.74, zR, 16, bronze);
        m.addBox(xf - 0.18, yWalk + 2.74, zL - 0.05, xf + 0.01, yWalk + 2.84, zR + 0.05, 16, copingCol);
        // Warm brass entry sconces flanking the deli piers
        addEntrySconce(xFront - 0.02, yWalk + 1.56, (zPierL0 + zPierL1) * 0.5);
        addEntrySconce(xFront - 0.02, yWalk + 1.56, (zPierM0 + zPierM1) * 0.5);
      } else if (!busStopBay) {
        const awningPal = [
          [0.54, 0.15, 0.14, 2], // burgundy
          [0.14, 0.34, 0.22, 2], // forest green
          [0.16, 0.24, 0.42, 2], // navy
          [0.60, 0.42, 0.14, 2], // warm ochre
          [0.48, 0.22, 0.15, 2], // terracotta
        ];
        const awIdx = Math.abs(Math.round(zMid * 1.7)) % awningPal.length;
        const awCol = awningPal[awIdx];
        const awTrim = [Math.min(0.90, awCol[0] + 0.28), Math.min(0.86, awCol[1] + 0.26), Math.min(0.76, awCol[2] + 0.22), 2];
        const doorFrame = [0.24, 0.22, 0.20, 2];
        const doorWood = [0.30, 0.17, 0.10, 2];
        const stoopCol = [0.44, 0.42, 0.39, 2];
        const bronze = [0.36, 0.28, 0.17, 2];
        // Main recessed entryway door + stone surround + stoop steps
        const dz = spanZ > 5.5 ? zMid - 1.15 : zMid;
        // Stone stoop steps
        m.addBox(x0 - 0.58, yWalk, dz - 0.74, x0 + 0.02, yWalk + 0.16, dz + 0.74, 16, stoopCol);
        m.addBox(x0 - 0.34, yWalk + 0.16, dz - 0.66, x0 + 0.02, yWalk + 0.30, dz + 0.66, 16, stoopCol);
        // Wrought-iron stoop railings & handrails flanking both sides of steps
        for (const rSign of [-1, 1]) {
          const rz = dz + rSign * 0.68;
          // Bottom & top newel posts with ball finial
          m.addBox(x0 - 0.58, yWalk, rz - 0.028, x0 - 0.52, yWalk + 0.86, rz + 0.028, 16, ironCol);
          m.addBox(x0 - 0.59, yWalk + 0.86, rz - 0.04, x0 - 0.51, yWalk + 0.93, rz + 0.04, 16, ironCol);
          m.addBox(x0 - 0.16, yWalk + 0.28, rz - 0.026, x0 - 0.10, yWalk + 1.12, rz + 0.026, 16, ironCol);
          // Sloped iron handrail + lower parallel rail + 3 vertical balusters
          m.addCyl([x0 - 0.55, yWalk + 0.85, rz], [x0 - 0.13, yWalk + 1.10, rz], 0.024, 0.024, 5, 16, ironCol);
          m.addCyl([x0 - 0.55, yWalk + 0.20, rz], [x0 - 0.13, yWalk + 0.44, rz], 0.016, 0.016, 4, 16, ironCol);
          for (let bk = 1; bk <= 3; bk++) {
            const bt = bk / 4;
            const bx = (x0 - 0.55) + bt * 0.42;
            const by0 = yWalk + 0.14 + bt * 0.20;
            const by1 = yWalk + 0.85 + bt * 0.25;
            m.addBox(bx - 0.012, by0, rz - 0.012, bx + 0.012, by1, rz + 0.012, 16, ironCol);
          }
        }
        // Doorway frame pilasters + carved lintel
        m.addBox(x0 - 0.16, yWalk + 0.30, dz - 0.62, x0 + 0.02, yWalk + 2.08, dz - 0.48, 16, doorFrame);
        m.addBox(x0 - 0.16, yWalk + 0.30, dz + 0.48, x0 + 0.02, yWalk + 2.08, dz + 0.62, 16, doorFrame);
        m.addBox(x0 - 0.22, yWalk + 2.04, dz - 0.70, x0 + 0.02, yWalk + 2.24, dz + 0.70, 16, doorFrame);
        m.addBox(x0 - 0.25, yWalk + 2.22, dz - 0.74, x0 + 0.02, yWalk + 2.30, dz + 0.74, 16, copingCol);
        // Recessed wooden door panel + brass handle
        m.addBox(x0 - 0.08, yWalk + 0.30, dz - 0.48, x0 + 0.01, yWalk + 1.82, dz + 0.48, 16, doorWood);
        m.addBox(x0 - 0.12, yWalk + 0.96, dz + 0.26, x0 - 0.06, yWalk + 1.12, dz + 0.34, 16, [0.76, 0.62, 0.28, 2]);
        // Warm glowing transom light above doorway (MAT 17, w=9)
        m.addBox(x0 - 0.10, yWalk + 1.84, dz - 0.42, x0 - 0.02, yWalk + 2.02, dz + 0.42, 17, [1.0, 0.78, 0.44, 9]);
        // Warm entry sconces flanking doorway pilasters
        addEntrySconce(x0 - 0.16, yWalk + 1.66, dz - 0.56);
        addEntrySconce(x0 - 0.16, yWalk + 1.66, dz + 0.56);

        // Basement cellar sidewalk hatch doors / iron grates beside stoop
        const hatchZ = (spanZ > 5.5) ? (z0 + 0.68) : (dz + 1.25);
        if (hatchZ > z0 + 0.35 && hatchZ < z1 - 0.35 && Math.abs(hatchZ - dz) > 0.95) {
          m.addBox(x0 - 0.92, yWalk, hatchZ - 0.54, x0 - 0.04, yWalk + 0.065, hatchZ + 0.54, 16, [0.20, 0.21, 0.23, 2]);
          m.addBox(x0 - 0.88, yWalk + 0.065, hatchZ - 0.50, x0 - 0.08, yWalk + 0.085, hatchZ - 0.02, 16, [0.26, 0.28, 0.30, 2]);
          m.addBox(x0 - 0.88, yWalk + 0.065, hatchZ + 0.02, x0 - 0.08, yWalk + 0.085, hatchZ + 0.50, 16, [0.26, 0.28, 0.30, 2]);
          m.addBox(x0 - 0.90, yWalk + 0.065, hatchZ - 0.015, x0 - 0.06, yWalk + 0.092, hatchZ + 0.015, 16, ironCol);
        }

        // Storefront awning + refined signboard fascia + display mullions next to the door on wider buildings
        if (spanZ > 4.4) {
          const sz = spanZ > 5.5 ? zMid + 1.25 : dz;
          const sw = spanZ > 5.5 ? 1.35 : 0.95;
          if (spanZ > 5.5) {
            // Shopfront sill + warm display glass + vertical/horizontal mullions
            m.addBox(x0 - 0.14, yWalk, sz - sw, x0 + 0.02, yWalk + 0.52, sz + sw, 16, doorFrame);
            m.addBox(x0 - 0.16, yWalk + 0.48, sz - sw - 0.02, x0 + 0.02, yWalk + 0.54, sz + sw + 0.02, 16, bronze);
            m.addBox(x0 - 0.08, yWalk + 0.52, sz - sw + 0.10, x0 + 0.01, yWalk + 1.92, sz + sw - 0.10, 17, [0.95, 0.76, 0.46, 9]);
            m.addBox(x0 - 0.14, yWalk + 0.52, sz - sw, x0 + 0.02, yWalk + 1.98, sz - sw + 0.10, 16, doorFrame);
            m.addBox(x0 - 0.14, yWalk + 0.52, sz + sw - 0.10, x0 + 0.02, yWalk + 1.98, sz + sw, 16, doorFrame);
            // Crisp vertical display mullions + transom bar
            m.addBox(x0 - 0.12, yWalk + 0.52, sz - sw * 0.34, x0 - 0.06, yWalk + 1.94, sz - sw * 0.34 + 0.05, 16, doorFrame);
            m.addBox(x0 - 0.12, yWalk + 0.52, sz + sw * 0.34 - 0.05, x0 - 0.06, yWalk + 1.94, sz + sw * 0.34, 16, doorFrame);
            m.addBox(x0 - 0.12, yWalk + 1.48, sz - sw + 0.08, x0 - 0.06, yWalk + 1.53, sz + sw - 0.08, 16, doorFrame);
          }
          // Stepped storefront awning + crisp cream valance trim
          m.addBox(x0 - 0.78, yWalk + 1.96, sz - sw - 0.06, x0 + 0.02, yWalk + 2.24, sz + sw + 0.06, 16, awCol);
          m.addBox(x0 - 0.92, yWalk + 1.84, sz - sw - 0.06, x0 - 0.68, yWalk + 2.02, sz + sw + 0.06, 16, awCol);
          m.addBox(x0 - 0.935, yWalk + 1.82, sz - sw - 0.06, x0 - 0.90, yWalk + 1.87, sz + sw + 0.06, 16, awTrim);
          // Framed signboard fascia + subtle cornice moulding cap above awning
          const signCol = [awCol[0]*0.32 + 0.06, awCol[1]*0.32 + 0.06, awCol[2]*0.32 + 0.06, 2];
          m.addBox(x0 - 0.10, yWalk + 2.28, sz - sw, x0 + 0.01, yWalk + 2.62, sz + sw, 16, signCol);
          m.addBox(x0 - 0.12, yWalk + 2.28, sz - sw, x0 - 0.08, yWalk + 2.32, sz + sw, 16, bronze);
          m.addBox(x0 - 0.12, yWalk + 2.58, sz - sw, x0 - 0.08, yWalk + 2.62, sz + sw, 16, bronze);
          m.addBox(x0 - 0.16, yWalk + 2.62, sz - sw - 0.06, x0 + 0.01, yWalk + 2.71, sz + sw + 0.06, 16, trim);
        }
      }
    }

    // 4. LAYER 2 — Midground Layered Mid-Rise & Loft Towers (x ≈ 19..32, z = -28..+66)
    const mgBuildings = [
      [22.0, 28.5, -28, -17,  8.0, [0.32, 0.35, 0.40], 1, true],
      [23.5, 31.0, -16,  -7,  9.4, [0.38, 0.30, 0.24], 0, false],
      [21.5, 28.0,  -6,   1,  6.2, [0.40, 0.38, 0.34], 1, true],
      [25.5, 32.5,   2,   9,  5.6, [0.34, 0.37, 0.42], 1, false],
      [22.5, 29.0,  10,  18,  7.0, [0.40, 0.27, 0.21], 0, true],
      [25.5, 32.5,  19,  27,  8.8, [0.36, 0.38, 0.43], 1, false],
      [22.5, 29.5,  28,  36,  6.4, [0.42, 0.39, 0.34], 1, true],
      [24.5, 31.5,  37,  46,  9.8, [0.32, 0.35, 0.41], 1, false],
      [22.0, 29.0,  47,  57,  8.4, [0.39, 0.28, 0.22], 0, false],
      [24.0, 31.0,  58,  68,  9.6, [0.34, 0.37, 0.42], 1, false]
    ];
    let mgIdx = 0;
    for (const [x0, x1, z0, z1, yTop, rgb, style, hasWt] of mgBuildings) {
      _cp8Mark("cityMg" + (mgIdx++)); // v131cp12
      m.addBox(x0, STREET_Y, z0, x1, yTop, z1, 16, [rgb[0], rgb[1], rgb[2], style]);
      const cap = [rgb[0]*0.82, rgb[1]*0.82, rgb[2]*0.84, 2];
      // Stepped penthouse crown
      const inset = 1.1;
      m.addBox(x0 + inset, yTop, z0 + inset, x1 - inset, yTop + 1.45, z1 - inset, 16, cap);
      if (hasWt) addWaterTower(x0 + 2.2, yTop + 0.05, z0 + 2.4, 1.05);
    }

    // 5. LAYER 3 — Distant Iconic Skyline Towers & Blinking Aviation Beacons (x ≈ 39..62, z = -44..+92)
    const skyline = [
      // [x0, x1, z0, z1, yTop, rgb, spireH, phase] — sculpted skyline framing a dramatic open sky valley for the moon!
      [43, 51, -44, -33, 14.5, [0.28, 0.32, 0.40], 3.5, 0.12],
      [47, 56, -31, -21, 17.0, [0.31, 0.35, 0.43], 4.6, 0.47],
      [42, 50, -19, -10, 12.0, [0.30, 0.33, 0.40], 0.0, 0.00],
      [48, 57,  -8,   0, 16.2, [0.30, 0.34, 0.43], 4.8, 0.81],
      [46, 53,   2,   9,  9.2, [0.32, 0.35, 0.41], 0.0, 0.00],
      [50, 58,  11,  19, 10.0, [0.29, 0.34, 0.42], 0.0, 0.00],
      [47, 56,  21,  30, 16.8, [0.31, 0.34, 0.42], 5.0, 0.29],
      [43, 51,  32,  41, 11.4, [0.32, 0.34, 0.40], 2.8, 0.64],
      [49, 58,  43,  54, 17.4, [0.28, 0.33, 0.42], 4.8, 0.93],
      [45, 53,  56,  67, 11.8, [0.31, 0.34, 0.40], 0.0, 0.00],
      [48, 57,  69,  82, 18.0, [0.29, 0.33, 0.42], 5.2, 0.38],
      [45, 54,  84,  96, 14.5, [0.30, 0.34, 0.40], 3.5, 0.72]
    ];
    let skyIdx = 0;
    for (const [x0, x1, z0, z1, yTop, rgb, spireH, phase] of skyline) {
      _cp8Mark("citySky" + (skyIdx++)); // v131cp12
      m.addBox(x0, STREET_Y, z0, x1, yTop, z1, 16, [rgb[0], rgb[1], rgb[2], 3]);
      // Art-Deco stepped upper tier
      m.addBox(x0 + 1.4, yTop, z0 + 1.4, x1 - 1.4, yTop + 2.4, z1 - 1.4, 16, [rgb[0]*0.9, rgb[1]*0.9, rgb[2]*0.95, 3]);
      if (spireH > 0.5) {
        const cx = (x0 + x1) * 0.5, cz = (z0 + z1) * 0.5;
        // Pass 24: clearly visible slim dark-steel antenna mast anchored into the rooftop crown,
        // with a small steel collar at its base, so the red beacon never floats detached.
        const mastBase = yTop + 2.4;
        m.addCyl([cx, mastBase - 0.05, cz], [cx, mastBase + spireH, cz], 0.62, 0.40, 8, 16, [0.50, 0.54, 0.60, 2]); // Pass 24 finish: sturdier moonlit steel mast
        m.addBox(cx - 0.85, mastBase - 0.02, cz - 0.85, cx + 0.85, mastBase + 0.34, cz + 0.85, 16, [0.42, 0.45, 0.50, 2]); // Pass 24 finish: visible roof base collar
        // Blinking red aviation beacon seated squarely on the mast tip (MAT 17, w = phase)
        const by = mastBase + spireH;
        m.addBox(cx - 0.30, by - 0.10, cz - 0.30, cx + 0.30, by + 0.40, cz + 0.30, 17, [1.0, 0.1, 0.08, phase]);
      }
    }
  }

  _cp8Mark("windowFrameB");
  // 11a. Beveled Overhanging Window Sill + Nose + Side Horns + Sill Apron Molding
  // Deep sill bed (recessed to exterior)
  m.addBox(XW - 0.068, WIN.y1 - 0.044, WIN.z1 - 0.092, wxOut, WIN.y1, WIN.z2 + 0.092, 2, sillWood);
  // Protruding beveled bullnose lip along room-facing front edge
  m.addBox(XW - 0.084, WIN.y1 - 0.036, WIN.z1 - 0.098, XW - 0.066, WIN.y1 - 0.006, WIN.z2 + 0.098, 2, sillWood);
  // Angled top bevel chamfer along sill front nose (catches bulb + moonlight specular!)
  m.addQuad(
    [XW - 0.084, WIN.y1 - 0.006, WIN.z1 - 0.098], [XW - 0.084, WIN.y1 - 0.006, WIN.z2 + 0.098],
    [XW - 0.068, WIN.y1, WIN.z2 + 0.092],         [XW - 0.068, WIN.y1, WIN.z1 - 0.092],
    [0, 0], [1.8, 0], [1.8, 0.06], [0, 0.06], 2, sillWood, v3Norm([-0.55, 0.84, 0])
  );
  // Under-sill shadow cove & sculpted Apron Molding
  m.addBox(XW - 0.052, WIN.y1 - 0.056, WIN.z1 - 0.082, XW + 0.004, WIN.y1 - 0.044, WIN.z2 + 0.082, 2, jambWood);
  m.addBox(XW - 0.036, WIN.y1 - 0.112, WIN.z1 - 0.074, XW + 0.004, WIN.y1 - 0.056, WIN.z2 + 0.074, 2, casingWood);
  m.addBox(XW - 0.024, WIN.y1 - 0.124, WIN.z1 - 0.068, XW + 0.004, WIN.y1 - 0.112, WIN.z2 + 0.068, 2, jambWood);

  // 11b. Deep Recessed Jambs & Header Liners + Parting Beads (window tracks)
  // Pass 24 finish: header liner ends flush at the side jamb inner faces (was +/-0.032 past them -> red triangular step at the upper corners)
  m.addBox(XW, WIN.y2, WIN.z1, wxOut, WIN.y2 + 0.046, WIN.z2, 2, jambWood);
  m.addBox(XW, WIN.y1, WIN.z1 - 0.036, wxOut, WIN.y2, WIN.z1, 2, jambWood);
  m.addBox(XW, WIN.y1, WIN.z2, wxOut, WIN.y2, WIN.z2 + 0.036, 2, jambWood);
  // Parting beads & inner sash stops along left/right jambs
  m.addBox(XW + 0.086, WIN.y1, WIN.z1, XW + 0.104, WIN.y2, WIN.z1 + 0.014, 2, casingWood);
  m.addBox(XW + 0.086, WIN.y1, WIN.z2 - 0.014, XW + 0.104, WIN.y2, WIN.z2, 2, casingWood);
  m.addBox(XW + 0.144, WIN.y1, WIN.z1, XW + 0.156, WIN.y2, WIN.z1 + 0.010, 2, jambWood);
  m.addBox(XW + 0.144, WIN.y1, WIN.z2 - 0.010, XW + 0.156, WIN.y2, WIN.z2, 2, jambWood);

  // 11c. Stepped Interior Jamb & Header Casing (Architrave Molding + Crown Header Cap)
  // Left & right flat casing boards
  m.addBox(XW - 0.028, WIN.y1, WIN.z1 - 0.088, XW + 0.004, WIN.y2 + 0.088, WIN.z1 - 0.008, 2, casingWood);
  m.addBox(XW - 0.028, WIN.y1, WIN.z2 + 0.008, XW + 0.004, WIN.y2 + 0.088, WIN.z2 + 0.088, 2, casingWood);
  // Raised inner bead trim along jambs
  m.addBox(XW - 0.038, WIN.y1, WIN.z1 - 0.028, XW - 0.026, WIN.y2 + 0.028, WIN.z1 - 0.004, 2, sillWood);
  m.addBox(XW - 0.038, WIN.y1, WIN.z2 + 0.004, XW - 0.026, WIN.y2 + 0.028, WIN.z2 + 0.028, 2, sillWood);
  // Top header casing board + raised inner bead + overhanging crown cap
  m.addBox(XW - 0.028, WIN.y2 + 0.008, WIN.z1 - 0.088, XW + 0.004, WIN.y2 + 0.092, WIN.z2 + 0.088, 2, casingWood);
  m.addBox(XW - 0.038, WIN.y2 + 0.004, WIN.z1 - 0.028, XW - 0.026, WIN.y2 + 0.028, WIN.z2 + 0.028, 2, sillWood);
  m.addBox(XW - 0.052, WIN.y2 + 0.090, WIN.z1 - 0.104, XW + 0.004, WIN.y2 + 0.118, WIN.z2 + 0.104, 2, sillWood);

  // 11d. Double-Hung Upper & Lower Sashes (offset in depth for realistic shadow step!)
  // Upper sash (further out: x = XW + 0.156 .. XW + 0.194)
  const ux0 = XW + 0.156, ux1 = XW + 0.194;
  m.addBox(ux0, WIN.y2 - 0.052, WIN.z1 + 0.006, ux1, WIN.y2 - 0.002, WIN.z2 - 0.006, 2, sashWood); // top rail
  m.addBox(ux0, wmY - 0.016,    WIN.z1 + 0.006, ux1, wmY + 0.024,    WIN.z2 - 0.006, 2, sashWood); // upper meeting rail
  m.addBox(ux0, wmY - 0.016,    WIN.z1 + 0.006, ux1, WIN.y2 - 0.002, WIN.z1 + 0.052, 2, sashWood); // left stile
  m.addBox(ux0, wmY - 0.016,    WIN.z2 - 0.052, ux1, WIN.y2 - 0.002, WIN.z2 - 0.006, 2, sashWood); // right stile
  // Upper sash beveled vertical center mullion
  m.addBox(ux0 + 0.006, wmY + 0.020, wmZ - 0.016, ux1 - 0.006, WIN.y2 - 0.050, wmZ + 0.016, 2, barWood);
  m.addBox(ux0,         wmY + 0.020, wmZ - 0.010, ux0 + 0.008, WIN.y2 - 0.050, wmZ + 0.010, 2, sillWood); // front bevel ridge

  // Lower sash (closer in: x = XW + 0.106 .. XW + 0.146)
  const lx0 = XW + 0.106, lx1 = XW + 0.146;
  m.addBox(lx0, WIN.y1 + 0.002, WIN.z1 + 0.006, lx1, WIN.y1 + 0.062, WIN.z2 - 0.006, 2, sashWood); // deep bottom rail
  m.addBox(lx0, wmY - 0.026,    WIN.z1 + 0.006, lx1, wmY + 0.018,    WIN.z2 - 0.006, 2, sashWood); // lower meeting rail
  m.addBox(lx0 - 0.006, wmY - 0.020, WIN.z1 + 0.006, lx0 + 0.002, wmY + 0.012, WIN.z2 - 0.006, 2, sillWood); // front meeting rail bevel
  m.addBox(lx0, WIN.y1 + 0.002, WIN.z1 + 0.006, lx1, wmY + 0.018,    WIN.z1 + 0.052, 2, sashWood); // left stile
  m.addBox(lx0, WIN.y1 + 0.002, WIN.z2 - 0.052, lx1, wmY + 0.018,    WIN.z2 - 0.006, 2, sashWood); // right stile
  // Lower sash beveled vertical center mullion
  m.addBox(lx0 + 0.006, WIN.y1 + 0.060, wmZ - 0.017, lx1 - 0.006, wmY - 0.024, wmZ + 0.017, 2, barWood);
  m.addBox(lx0 - 0.004, WIN.y1 + 0.060, wmZ - 0.010, lx0 + 0.008, wmY - 0.024, wmZ + 0.010, 2, sillWood); // front bevel ridge

  // 11e. Aged Brushed-Brass Window Hardware (MAT 5: Center Sash Lock + Dual Bottom Sash Lifts)
  // Center sash lock on meeting rail — Pass 24: sits flat & flush on the rail top (no lever sticking up into the skyline)
  m.addBox(lx0 + 0.004, wmY + 0.018, wmZ - 0.040, lx1 - 0.002, wmY + 0.026, wmZ + 0.040, 5, darkBrass); // base plate
  m.addBox(ux0 + 0.002, wmY + 0.024, wmZ - 0.030, ux0 + 0.024, wmY + 0.033, wmZ + 0.030, 5, brassHw);   // upper keeper strike
  m.addCyl([lx0 + 0.022, wmY + 0.026, wmZ - 0.004], [lx0 + 0.022, wmY + 0.034, wmZ - 0.004], 0.011, 0.009, 10, 5, brassHw); // low pivot barrel
  m.addBox(lx0 + 0.012, wmY + 0.030, wmZ - 0.010, lx0 + 0.032, wmY + 0.037, wmZ + 0.052, 5, brassHw);   // flat cam lever lying along the rail
  m.addBox(lx0 + 0.010, wmY + 0.030, wmZ + 0.046, lx0 + 0.034, wmY + 0.039, wmZ + 0.060, 5, brassHw);   // flat thumb tab
  // Dual brass sash lift handles near bottom rail
  for (const lz of [wmZ - 0.44, wmZ + 0.44]) {
    m.addBox(lx0 - 0.004, WIN.y1 + 0.020, lz - 0.056, lx0 + 0.003, WIN.y1 + 0.044, lz + 0.056, 5, darkBrass); // backplate
    m.addBox(lx0 - 0.024, WIN.y1 + 0.026, lz - 0.042, lx0 - 0.003, WIN.y1 + 0.038, lz - 0.030, 5, brassHw);   // left post
    m.addBox(lx0 - 0.024, WIN.y1 + 0.026, lz + 0.030, lx0 - 0.003, WIN.y1 + 0.038, lz + 0.042, 5, brassHw);   // right post
    m.addBox(lx0 - 0.028, WIN.y1 + 0.025, lz - 0.044, lx0 - 0.018, WIN.y1 + 0.039, lz + 0.044, 5, brassHw);   // grip bar
  }

  // --- 12. Hero CROOKED WALL PAINTING moved to dynamic buildPaintingMiniGameMesh() ---

  _cp8Mark("calendarAlbum");
  // --- 13. Tactile 3D Wall Calendar (Back-Left 45-deg Chamfer Wall -> CALENDAR) ---
  const blPt = (u, y, off) => [
    -XW + (XW - XB) * u + nBL[0] * off,
    y,
    ZCH + (ZB - ZCH) * u + nBL[2] * off
  ];
  const tBL = [Math.SQRT1_2, 0, Math.SQRT1_2];
  const addWallSlab = (u0, u1, y0, y1, o0, o1, mat, col) => {
    // 4 perimeter edges (left, right, top, bottom) for 3D page-stack thickness
    m.addQuad(blPt(u0, y0, o0), blPt(u0, y0, o1), blPt(u0, y1, o1), blPt(u0, y1, o0), [0,0],[1,0],[1,1],[0,1], mat, col, [-tBL[0], 0, -tBL[2]]);
    m.addQuad(blPt(u1, y0, o1), blPt(u1, y0, o0), blPt(u1, y1, o0), blPt(u1, y1, o1), [0,0],[1,0],[1,1],[0,1], mat, col, tBL);
    m.addQuad(blPt(u0, y1, o1), blPt(u1, y1, o1), blPt(u1, y1, o0), blPt(u0, y1, o0), [0,0],[1,0],[1,1],[0,1], mat, col, [0, 1, 0]);
    m.addQuad(blPt(u0, y0, o0), blPt(u1, y0, o0), blPt(u1, y0, o1), blPt(u0, y0, o1), [0,0],[1,0],[1,1],[0,1], mat, col, [0, -1, 0]);
  };
  {
    const { u0, u1, yBot, yMid, yTop } = CAL;
    const uMid = (u0 + u1) * 0.5;
    const paperEdge = [0.80, 0.75, 0.66, 0];
    const paperEdgeDark = [0.68, 0.63, 0.54, 0];
    const shadowCol = [0.16, 0.13, 0.10, 0];
    const brassCol = [0.76, 0.59, 0.28, 0];
    const steelCol = [0.58, 0.60, 0.63, 0];
    const creaseCol = [0.20, 0.18, 0.16, 0];

    // 1. Soft cast shadow on plaster wall (shifted slightly down-right)
    m.addQuad(
      blPt(u0 + 0.012, yBot - 0.018, 0.003), blPt(u1 + 0.016, yBot - 0.018, 0.003),
      blPt(u1 + 0.016, yTop - 0.012, 0.003), blPt(u0 + 0.012, yTop - 0.012, 0.003),
      [0,0],[1,0],[1,1],[0,1], 3, shadowCol, nBL
    );

    // 2. Subtle back-sheet offset peeking under lower page (tactile multi-month stack)
    addWallSlab(u0 + 0.003, u1 + 0.005, yBot - 0.006, yMid - 0.004, 0.004, 0.011, 3, paperEdgeDark);
    m.addQuad(
      blPt(u0 + 0.003, yBot - 0.006, 0.011), blPt(u1 + 0.005, yBot - 0.006, 0.011),
      blPt(u1 + 0.005, yMid - 0.004, 0.011), blPt(u0 + 0.003, yMid - 0.004, 0.011),
      [0,0],[1,0],[1,1],[0,1], 3, paperEdge, nBL
    );

    // 3. Upper & lower heavy matte paper page-stack thickness
    const offTop = 0.016, offBot = 0.020;
    addWallSlab(u0, u1, yMid + 0.005, yTop, 0.005, offTop, 3, paperEdge);
    addWallSlab(u0, u1, yBot, yMid - 0.005, 0.008, offBot, 3, paperEdge);

    // 4. Center fold dark crease behind spiral binding
    m.addQuad(
      blPt(u0, yMid - 0.008, 0.014), blPt(u1, yMid - 0.008, 0.014),
      blPt(u1, yMid + 0.008, 0.014), blPt(u0, yMid + 0.008, 0.014),
      [0,0],[1,0],[1,1],[0,1], 3, creaseCol, nBL
    );

    // 5. Front printed calendar faces (mat = 10 -> dynamic high-res uTexCalendar)
    // Upper picture page (canvas y = 0..600 -> v = 0..0.5)
    m.addQuad(
      blPt(u0, yMid + 0.005, offTop), blPt(u1, yMid + 0.005, offTop),
      blPt(u1, yTop, offTop), blPt(u0, yTop, offTop),
      [0, 0.5], [1, 0.5], [1, 0], [0, 0], 11, [1,1,1,0], nBL
    );
    // Lower month/grid page (canvas y = 600..1200 -> v = 0.5..1.0)
    m.addQuad(
      blPt(u0, yBot, offBot), blPt(u1, yBot, offBot),
      blPt(u1, yMid - 0.005, offBot), blPt(u0, yMid - 0.005, offBot),
      [0, 1], [1, 1], [1, 0.5], [0, 0.5], 11, [1,1,1,0], nBL
    );

    // 6. Wire-O metal spiral coil binding across center fold (14 twin-loop steel rings)
    const nCoils = 14;
    for (let ci = 0; ci < nCoils; ci++) {
      const cu = u0 + 0.022 + (u1 - u0 - 0.044) * (ci / (nCoils - 1));
      const pTop = blPt(cu, yMid + 0.012, offTop + 0.001);
      const pMid = blPt(cu, yMid, offBot + 0.011);
      const pBot = blPt(cu, yMid - 0.012, offBot + 0.001);
      m.addCyl(pTop, pMid, 0.0032, 0.0036, 6, 5, steelCol);
      m.addCyl(pMid, pBot, 0.0036, 0.0032, 6, 5, steelCol);
    }

    // 7. Top brass hanging grommet + protruding wall pin
    const pinBase = blPt(uMid, yTop - 0.032, 0.002);
    const pinTip = blPt(uMid, yTop - 0.032, offTop + 0.014);
    const gromA = blPt(uMid, yTop - 0.032, offTop - 0.001);
    const gromB = blPt(uMid, yTop - 0.032, offTop + 0.0035);
    m.addCyl(gromA, gromB, 0.013, 0.013, 10, 5, brassCol);
    m.addCyl(pinBase, pinTip, 0.0055, 0.0072, 8, 5, [0.42, 0.36, 0.28, 0]);
  }


  // --- 13b. v128 WIP 3D Card Album: weathered-wood wall shelf + 3D album, end table (back-left chamfer, left half) ---
  const ALB = ALBUM_SPOT;
  {
    const wood = [0.34, 0.22, 0.12, 0];
    const woodDark = [0.25, 0.16, 0.09, 0];
    const iron = [0.13, 0.12, 0.11, 0];
    const leatherEdge = [0.30, 0.14, 0.10, 0];
    const pageCol = [0.90, 0.87, 0.78, 0];
    const brass = [0.80, 0.62, 0.28, 0];
    const addBLBox = (u0, u1, y0, y1, o0, o1, mat, col) => {
      const P = blPt;
      m.addQuad(P(u0, y0, o1), P(u1, y0, o1), P(u1, y1, o1), P(u0, y1, o1), [0,0],[1,0],[1,1],[0,1], mat, col, nBL);
      m.addQuad(P(u1, y0, o0), P(u0, y0, o0), P(u0, y1, o0), P(u1, y1, o0), [0,0],[1,0],[1,1],[0,1], mat, col, [-nBL[0], 0, -nBL[2]]);
      m.addQuad(P(u1, y0, o1), P(u1, y0, o0), P(u1, y1, o0), P(u1, y1, o1), [0,0],[1,0],[1,1],[0,1], mat, col, tBL);
      m.addQuad(P(u0, y0, o0), P(u0, y0, o1), P(u0, y1, o1), P(u0, y1, o0), [0,0],[1,0],[1,1],[0,1], mat, col, [-tBL[0], 0, -tBL[2]]);
      m.addQuad(P(u0, y1, o1), P(u1, y1, o1), P(u1, y1, o0), P(u0, y1, o0), [0,0],[1,0],[1,1],[0,1], mat, col, [0, 1, 0]);
      m.addQuad(P(u0, y0, o0), P(u1, y0, o0), P(u1, y0, o1), P(u0, y0, o1), [0,0],[1,0],[1,1],[0,1], mat, col, [0, -1, 0]);
    };
    // Wall shelf plank (top surface y = 1.38) + front lip
    addBLBox(ALB.shelfU0, ALB.shelfU1, ALB.shelfY - 0.032, ALB.shelfY, 0.0, ALB.shelfDepth, 2, wood);
    addBLBox(ALB.shelfU0, ALB.shelfU1, ALB.shelfY - 0.044, ALB.shelfY - 0.032, ALB.shelfDepth - 0.018, ALB.shelfDepth + 0.004, 2, woodDark);
    // Two dark-iron L brackets under the plank (vertical wall plate + diagonal strut)
    for (const bu of [ALB.shelfU0 + 0.07, ALB.shelfU1 - 0.07]) {
      addBLBox(bu - 0.012, bu + 0.012, ALB.shelfY - 0.20, ALB.shelfY - 0.032, 0.0, 0.018, 5, iron);
      addBLBox(bu - 0.010, bu + 0.010, ALB.shelfY - 0.050, ALB.shelfY - 0.032, 0.018, ALB.shelfDepth - 0.03, 5, iron);
      const s0 = blPt(bu, ALB.shelfY - 0.19, 0.016), s1 = blPt(bu, ALB.shelfY - 0.05, ALB.shelfDepth - 0.05);
      m.addCyl(s0, s1, 0.008, 0.008, 6, 5, iron);
    }
    // v130 WIP Pass 2: 3D Card Album is now built as a dynamic transformable mesh via buildAlbumMesh()

    // Weathered-wood end table under the shelf (top y = 0.64)
    const tU0 = ALB.tableU0, tU1 = ALB.tableU1, tD = ALB.tableDepth, tY = ALB.tableY;
    addBLBox(tU0, tU1, tY - 0.036, tY, 0.0, tD, 2, wood);
    // apron
    addBLBox(tU0 + 0.012, tU1 - 0.012, tY - 0.11, tY - 0.036, tD - 0.05, tD - 0.022, 2, woodDark);
    addBLBox(tU0 + 0.012, tU1 - 0.012, tY - 0.11, tY - 0.036, 0.012, 0.040, 2, woodDark);
    addBLBox(tU0 + 0.012, tU0 + 0.030, tY - 0.11, tY - 0.036, 0.03, tD - 0.03, 2, woodDark);
    addBLBox(tU1 - 0.030, tU1 - 0.012, tY - 0.11, tY - 0.036, 0.03, tD - 0.03, 2, woodDark);
    // 4 legs
    const lg = 0.026, inU = 0.018 / ALB.chamLen;
    const legU = [[tU0 + inU, tU0 + inU + lg / ALB.chamLen], [tU1 - inU - lg / ALB.chamLen, tU1 - inU]];
    const legO = [[0.018, 0.018 + lg], [tD - 0.018 - lg, tD - 0.018]];
    for (const [lu0, lu1] of legU) for (const [lo0, lo1] of legO) addBLBox(lu0, lu1, 0.0, tY - 0.036, lo0, lo1, 2, woodDark);
    // lower stretcher shelf
    addBLBox(tU0 + inU, tU1 - inU, 0.15, 0.168, 0.02, tD - 0.02, 2, wood);
  }
  _cp8Mark("corkboard");
  // --- 14. Redesigned 3D Corkboard (Pass 9: Back-Right 45-deg Chamfer Wall, opposite Calendar!) ---
  {
    const brPt = (u, y, off) => [
      XB + (XW - XB) * u + nBR[0] * off,
      y,
      ZB + (ZCH - ZB) * u + nBR[2] * off
    ];
    const wallLen = Math.hypot(XW - XB, ZCH - ZB);
    const { u0, u1, yBot, yTop } = CORK;
    const fw = 0.044;          // wooden frame bar width (m)
    const du = fw / wallLen;   // frame width in wall-u units
    const fOff = 0.036;        // outer front of beveled wooden frame
    const bOff = 0.028;        // inner bevel lip offset
    const cOff = 0.014;        // recessed cork surface offset
    const frameWood = [0.42, 0.27, 0.15, 0];
    const frameBevel = [0.31, 0.19, 0.10, 0];
    const shadowCol = [0.15, 0.12, 0.09, 0];

    // 1. Cast wall shadow behind frame (shifted slightly down-right)
    m.addQuad(
      brPt(u0 + 0.010, yBot - 0.020, 0.003), brPt(u1 + 0.014, yBot - 0.020, 0.003),
      brPt(u1 + 0.014, yTop - 0.014, 0.003), brPt(u0 + 0.010, yTop - 0.014, 0.003),
      [0,0],[1,0],[1,1],[0,1], 3, shadowCol, nBR
    );

    // 2. Recessed high-res corkboard surface (MAT 12 -> uTexCorkboard, uploaded once at boot)
    m.addQuad(
      brPt(u0 + du, yBot + fw, cOff), brPt(u1 - du, yBot + fw, cOff),
      brPt(u1 - du, yTop - fw, cOff), brPt(u0 + du, yTop - fw, cOff),
      [0, 1], [1, 1], [1, 0], [0, 0], 12, [1,1,1,0], nBR
    );

    // 3. 3D beveled warm-oak/walnut mitered wooden frame (outer sides + front face + inner bevel lip)
    const addMiterBar = (a0, a1, i1, i0) => {
      // Front face
      const fA0 = brPt(a0[0], a0[1], fOff), fA1 = brPt(a1[0], a1[1], fOff);
      const fI1 = brPt(i1[0], i1[1], bOff), fI0 = brPt(i0[0], i0[1], bOff);
      m.addQuad(fA0, fA1, fI1, fI0, [0,0],[1,0],[1,0.18],[0,0.18], 2, frameWood, nBR);
      // Outer side wall to plaster
      const wA0 = brPt(a0[0], a0[1], 0.002), wA1 = brPt(a1[0], a1[1], 0.002);
      m.addQuad(wA0, wA1, fA1, fA0, [0,0],[1,0],[1,0.1],[0,0.1], 2, frameBevel);
      // Inner recessed lip down to cork
      const cI0 = brPt(i0[0], i0[1], cOff), cI1 = brPt(i1[0], i1[1], cOff);
      m.addQuad(fI0, fI1, cI1, cI0, [0,0],[1,0],[1,0.08],[0,0.08], 2, frameBevel);
    };
    const oBL = [u0, yBot], oBR = [u1, yBot], oTR = [u1, yTop], oTL = [u0, yTop];
    const iBL = [u0 + du, yBot + fw], iBR = [u1 - du, yBot + fw], iTR = [u1 - du, yTop - fw], iTL = [u0 + du, yTop - fw];
    addMiterBar(oBL, oBR, iBR, iBL); // Bottom miter bar
    addMiterBar(oTR, oTL, iTL, iTR); // Top miter bar
    addMiterBar(oTL, oBL, iBL, iTL); // Left miter bar
    addMiterBar(oBR, oTR, iTR, iBR); // Right miter bar

    // 4. Brushed-brass L-shaped corner brackets & rivets at all 4 miter corners
    const brassCol = [0.78, 0.62, 0.30, 0];
    const brkOff = fOff + 0.004;
    const armU = 0.078 / wallLen, armY = 0.078, thU = 0.022 / wallLen, thY = 0.022;
    const addCornerBracket = (cu, cy, su, sy) => {
      // Horizontal arm
      const uA = cu, uB = cu + su * armU, yA = cy, yB = cy + sy * thY;
      const p0 = brPt(Math.min(uA, uB), Math.min(yA, yB), brkOff);
      const p1 = brPt(Math.max(uA, uB), Math.min(yA, yB), brkOff);
      const p2 = brPt(Math.max(uA, uB), Math.max(yA, yB), brkOff);
      const p3 = brPt(Math.min(uA, uB), Math.max(yA, yB), brkOff);
      m.addQuad(p0, p1, p2, p3, [0,0],[1,0],[1,1],[0,1], 5, brassCol, nBR);
      // Vertical arm
      const vuA = cu, vuB = cu + su * thU, vyA = cy, vyB = cy + sy * armY;
      const q0 = brPt(Math.min(vuA, vuB), Math.min(vyA, vyB), brkOff);
      const q1 = brPt(Math.max(vuA, vuB), Math.min(vyA, vyB), brkOff);
      const q2 = brPt(Math.max(vuA, vuB), Math.max(vyA, vyB), brkOff);
      const q3 = brPt(Math.min(vuA, vuB), Math.max(vyA, vyB), brkOff);
      m.addQuad(q0, q1, q2, q3, [0,0],[1,0],[1,1],[0,1], 5, brassCol, nBR);
    };
    addCornerBracket(u0, yBot,  1,  1);
    addCornerBracket(u1, yBot, -1,  1);
    addCornerBracket(u0, yTop,  1, -1);
    addCornerBracket(u1, yTop, -1, -1);

    // 5. Corkboard Phase 1: Real 3D physical pushpins protruding from the recessed cork surface
    const innerU0 = u0 + du, innerU1 = u1 - du, innerYBot = yBot + fw, innerYTop = yTop - fw;
    const pinSteel = [0.72, 0.74, 0.78, 0];
    const addCorkPin = (px, py, col, rScale) => {
      const wu = innerU0 + (px / CORK_W) * (innerU1 - innerU0);
      const wy = innerYTop - (py / CORK_H) * (innerYTop - innerYBot);
      const rs = rScale || 1.0;
      const p0 = brPt(wu, wy, cOff - 0.0005);
      const p1 = brPt(wu, wy, cOff + 0.0055);
      const p2 = brPt(wu, wy, cOff + 0.0115);
      const p3 = brPt(wu, wy, cOff + 0.0145);
      m.addCyl(p0, p1, 0.0018 * rs, 0.0022 * rs, 8, 5, pinSteel);
      m.addCyl(p1, p2, 0.0068 * rs, 0.0080 * rs, 10, 5, col);
      m.addCyl(p2, p3, 0.0080 * rs, 0.0046 * rs, 10, 5, col);
    };
    const pBrass = [0.80, 0.62, 0.28, 0];
    const pRed   = [0.80, 0.19, 0.15, 0];
    const pBlue  = [0.20, 0.42, 0.68, 0];
    const pGreen = [0.20, 0.56, 0.37, 0];
    // Top banner brass pins
    addCorkPin(280, 49, pBrass, 0.85);
    addCorkPin(744, 49, pBrass, 0.85);
    // Corner twine red pins
    addCorkPin(44, 50, pRed, 0.85);
    addCorkPin(976, 50, pRed, 0.85);
    // Featured Polaroid top center red pin
    const stkL = CORK_LAYOUT.handStack;
    addCorkPin(stkL.x + stkL.w * 0.5 + Math.sin(stkL.rot) * (228 * 0.46), stkL.y + stkL.h * 0.5 - Math.cos(stkL.rot) * (228 * 0.46) + 2, pRed, 1.15);
    // Report Card, Tasks (2), Goals, Quests pins
    const nC = CORK_LAYOUT.notes;
    addCorkPin(nC.card.x + nC.card.w * 0.5, nC.card.y + 8, pRed, 1.05);
    addCorkPin(nC.tasks.x + 26, nC.tasks.y + 22, pBlue, 0.92);
    addCorkPin(nC.tasks.x + nC.tasks.w - 26, nC.tasks.y + 22, pBlue, 0.92);
    addCorkPin(nC.goals.x + nC.goals.w * 0.5, nC.goals.y + 12, pRed, 1.0);
    addCorkPin(nC.quests.x + nC.quests.w * 0.5, nC.quests.y + 12, pGreen, 1.0);
    // Bottom perks bar brass pins
    addCorkPin(58, 744, pBrass, 0.82);
    addCorkPin(966, 744, pBrass, 0.82);
  }

  _cp8Mark("desk");
  // --- 15. Wooden Desk + Glowing Retro CRT Monitor + Keyboard + PC Tower ---
  const dCol = [0.30, 0.19, 0.10, 0];
  const dX1 = -XW + DESK.w;
  // Tabletop + apron
  m.addBox(-XW, DESK.h - 0.045, DESK.z1, dX1, DESK.h, DESK.z2, 2, dCol);
  m.addBox(-XW + 0.03, DESK.h - 0.12, DESK.z1 + 0.04, dX1 - 0.04, DESK.h - 0.045, DESK.z2 - 0.04, 2, [0.30, 0.20, 0.12, 0]);
  // 4 Desk legs
  const lg = 0.055;
  m.addBox(-XW + 0.03, 0, DESK.z1 + 0.03, -XW + 0.03 + lg, DESK.h - 0.045, DESK.z1 + 0.03 + lg, 2, dCol);
  m.addBox(dX1 - 0.03 - lg, 0, DESK.z1 + 0.03, dX1 - 0.03, DESK.h - 0.045, DESK.z1 + 0.03 + lg, 2, dCol);
  m.addBox(-XW + 0.03, 0, DESK.z2 - 0.03 - lg, -XW + 0.03 + lg, DESK.h - 0.045, DESK.z2 - 0.03, 2, dCol);
  m.addBox(dX1 - 0.03 - lg, 0, DESK.z2 - 0.03 - lg, dX1 - 0.03, DESK.h - 0.045, DESK.z2 - 0.03, 2, dCol);
  // Under-desk space left clear (old grey placeholder crate removed)

  // === MUSEUM-GRADE ULTRA-DETAILED RETRO 80s PC (Desktop Chassis + Beveled CRT + Individual 3D Keycaps + Mouse) ===
  const beige      = [0.69, 0.65, 0.56, 0];
  const warmBeige  = [0.62, 0.58, 0.49, 0];
  const darkBeige  = [0.42, 0.39, 0.33, 0];
  const keyCream   = [0.78, 0.74, 0.65, 0];
  const keyGrey    = [0.52, 0.49, 0.43, 0];
  const charcoal   = [0.15, 0.15, 0.14, 0];
  const darkSlot   = [0.07, 0.07, 0.07, 0];
  const redBtn     = [0.68, 0.18, 0.14, 0];
  const amberLed   = [0.95, 0.62, 0.12, 0];

  // 1. Detailed Desktop Chassis (under monitor)
  const bx0 = -XW + 0.05, bx1 = -XW + 0.515, by0 = DESK.h, by1 = DESK.h + 0.118;
  m.addBox(bx0, by0, 2.46, bx1, by1, 3.10, 3, beige); // Main chassis body
  m.addBox(bx1 - 0.012, by0 + 0.008, 2.47, bx1 + 0.006, by1 - 0.008, 3.09, 3, warmBeige); // Recessed front faceplate
  // 5.25" Floppy drive bay (right side) + slot + black latch lever
  m.addBox(bx1 + 0.004, by0 + 0.056, 2.83, bx1 + 0.012, by0 + 0.098, 3.05, 5, charcoal);
  m.addBox(bx1 + 0.010, by0 + 0.073, 2.85, bx1 + 0.015, by0 + 0.080, 3.03, 5, darkSlot); // Disk slot
  m.addBox(bx1 + 0.011, by0 + 0.064, 2.92, bx1 + 0.019, by0 + 0.088, 2.95, 5, [0.22, 0.21, 0.20, 0]); // Latch lever
  // 3.5" Floppy drive bay (below 5.25") + slot + eject button
  m.addBox(bx1 + 0.004, by0 + 0.018, 2.86, bx1 + 0.012, by0 + 0.048, 3.03, 3, darkBeige);
  m.addBox(bx1 + 0.010, by0 + 0.032, 2.88, bx1 + 0.015, by0 + 0.037, 3.01, 5, darkSlot);
  m.addBox(bx1 + 0.010, by0 + 0.022, 2.98, bx1 + 0.016, by0 + 0.029, 3.005, 3, keyCream); // Eject button
  // Vertical air-intake louvers/vents (left side of faceplate)
  for (let vi = 0; vi < 8; vi++) {
    const vz = 2.50 + vi * 0.020;
    m.addBox(bx1 + 0.004, by0 + 0.022, vz, bx1 + 0.011, by0 + 0.096, vz + 0.009, 5, darkSlot);
  }
  // Power toggle switch, Turbo button, and Power (green) + HDD (amber) LEDs
  m.addBox(bx1 + 0.004, by0 + 0.062, 2.70, bx1 + 0.015, by0 + 0.088, 2.735, 3, redBtn); // Red power switch
  m.addBox(bx1 + 0.004, by0 + 0.028, 2.70, bx1 + 0.014, by0 + 0.048, 2.735, 3, keyGrey); // Turbo button
  m.addBox(bx1 + 0.005, by0 + 0.072, 2.76, bx1 + 0.014, by0 + 0.083, 2.775, 6, [1,1,1,0]); // Glowing green Power LED
  m.addBox(bx1 + 0.005, by0 + 0.048, 2.76, bx1 + 0.014, by0 + 0.059, 2.775, 5, amberLed); // Amber HDD activity LED

  // 2. Swivel-Tilt Pedestal Stand + Stepped Beveled CRT Monitor Housing
  m.addBox(-XW + 0.17, by1, 2.66, -XW + 0.39, by1 + 0.016, 2.90, 3, darkBeige); // Swivel base plate
  m.addBox(-XW + 0.21, by1 + 0.016, 2.70, -XW + 0.35, by1 + 0.042, 2.86, 3, charcoal); // Tilt neck
  // Tapered CRT rear shell + main front housing
  m.addBox(-XW + 0.06, by1 + 0.075, 2.58, -XW + 0.22, by1 + 0.400, 2.98, 3, warmBeige); // Rear CRT tube housing
  m.addBox(-XW + 0.20, by1 + 0.030, 2.53, -XW + 0.475, by1 + 0.432, 3.03, 3, beige); // Main front monitor box
  // Top cooling vents
  for (let vi = 0; vi < 6; vi++) {
    const vz = 2.62 + vi * 0.055;
    m.addBox(-XW + 0.25, by1 + 0.430, vz, -XW + 0.42, by1 + 0.436, vz + 0.022, 5, darkSlot);
  }
  // 4-piece deep stepped front bezel framing recessed CRT glass
  const fX0 = -XW + 0.472, fX1 = -XW + 0.514;
  m.addBox(fX0, by1 + 0.030, 2.53, fX1, by1 + 0.076, 3.03, 3, beige); // Lower chin bar (houses controls!)
  m.addBox(fX0, by1 + 0.378, 2.53, fX1, by1 + 0.432, 3.03, 3, beige); // Top bezel
  m.addBox(fX0, by1 + 0.076, 2.53, fX1, by1 + 0.378, 2.585, 3, beige); // Left bezel
  m.addBox(fX0, by1 + 0.076, 2.975, fX1, by1 + 0.378, 3.03, 3, beige); // Right bezel
  // Dark inner chamfer recess framing the glass
  m.addBox(-XW + 0.486, by1 + 0.076, 2.585, -XW + 0.506, by1 + 0.086, 2.975, 5, charcoal);
  m.addBox(-XW + 0.486, by1 + 0.366, 2.585, -XW + 0.506, by1 + 0.378, 2.975, 5, charcoal);
  m.addBox(-XW + 0.486, by1 + 0.086, 2.585, -XW + 0.506, by1 + 0.366, 2.596, 5, charcoal);
  m.addBox(-XW + 0.486, by1 + 0.086, 2.964, -XW + 0.506, by1 + 0.366, 2.975, 5, charcoal);
  // Front chin details: vintage metallic badge, brightness/contrast rotary dials, power switch & green LED
  m.addBox(fX1 - 0.002, by1 + 0.044, 2.565, fX1 + 0.005, by1 + 0.064, 2.635, 5, [0.24, 0.23, 0.22, 0]); // Brand badge
  m.addCyl([fX1, by1 + 0.053, 2.86], [fX1 + 0.012, by1 + 0.053, 2.86], 0.010, 0.009, 8, 5, charcoal); // Brightness dial
  m.addCyl([fX1, by1 + 0.053, 2.895], [fX1 + 0.012, by1 + 0.053, 2.895], 0.010, 0.009, 8, 5, charcoal); // Contrast dial
  m.addBox(fX1 - 0.002, by1 + 0.047, 2.935, fX1 + 0.006, by1 + 0.058, 2.948, 6, [1,1,1,0]); // Monitor power LED
  m.addBox(fX1 - 0.002, by1 + 0.040, 2.965, fX1 + 0.011, by1 + 0.065, 3.005, 3, keyGrey); // Monitor power button
  // Glowing green CRT screen recessed inside dark bezel, facing +X into room (exact natural 3D angle!)
  m.addQuad(
    [-XW + 0.492, by1 + 0.085, 2.595], [-XW + 0.492, by1 + 0.085, 2.965],
    [-XW + 0.492, by1 + 0.367, 2.965], [-XW + 0.492, by1 + 0.367, 2.595],
    [0, 0], [1, 0], [1, 1], [0, 1], 6, [1,1,1,0], [1,0,0]
  );

  // 3. Sculpted Vintage Mechanical Keyboard with ACTUAL Individual 3D Keycaps!
  const kbX0 = -XW + 0.522, kbX1 = -XW + 0.665, kbZ0 = 2.52, kbZ1 = 3.00;
  // Wedge base chassis (slightly higher at rear kbX0, lower at front kbX1) + dark recessed key-well
  m.addBox(kbX0, DESK.h, kbZ0, kbX1, DESK.h + 0.020, kbZ1, 3, beige);
  m.addBox(kbX0, DESK.h + 0.020, kbZ0, kbX0 + 0.055, DESK.h + 0.032, kbZ1, 3, warmBeige); // Rear stepped deck
  m.addBox(kbX0 + 0.014, DESK.h + 0.019, kbZ0 + 0.014, kbX1 - 0.012, DESK.h + 0.023, kbZ1 - 0.014, 5, darkSlot); // Dark key-well
  // Top-right keyboard LED badge (NUM / CAPS / SCRL)
  m.addBox(kbX0 + 0.010, DESK.h + 0.031, kbZ1 - 0.075, kbX0 + 0.028, DESK.h + 0.035, kbZ1 - 0.016, 5, charcoal);
  m.addBox(kbX0 + 0.016, DESK.h + 0.034, kbZ1 - 0.064, kbX0 + 0.022, DESK.h + 0.037, kbZ1 - 0.055, 6, [1,1,1,0]);
  // Individual sculpted 3D keycaps arranged in 6 realistic vintage rows!
  const addKeyRow = (rowIdx, rowX, rowH, zStart, specs) => {
    let cz = zStart;
    for (const [w, isMod] of specs) {
      const kW = w * 0.0245;
      const gap = 0.0032;
      const kCol = isMod ? keyGrey : keyCream;
      // Sculpted keycap (slightly recessed top lip via tiered box)
      m.addBox(rowX, DESK.h + 0.021, cz + gap*0.5, rowX + 0.0165, DESK.h + rowH, cz + kW - gap*0.5, 3, kCol);
      cz += kW;
    }
  };
  // Row 0: Function row (ESC + F1-F12)
  addKeyRow(0, kbX0 + 0.018, 0.039, kbZ0 + 0.018, [
    [1,1],[0.5,0],[1,0],[1,0],[1,0],[1,0],[0.4,0],[1,0],[1,0],[1,0],[1,0],[0.4,0],[1,0],[1,0],[1,0]
  ]);
  // Row 1: Number row + wide Backspace
  addKeyRow(1, kbX0 + 0.044, 0.036, kbZ0 + 0.018, [
    [1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1.8,1],[0.5,0],[1,1],[1,1]
  ]);
  // Row 2: TAB + QWERTY
  addKeyRow(2, kbX0 + 0.065, 0.034, kbZ0 + 0.018, [
    [1.4,1],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1.4,1],[0.5,0],[1,1],[1,1]
  ]);
  // Row 3: CAPS + Home row + wide ENTER
  addKeyRow(3, kbX0 + 0.086, 0.032, kbZ0 + 0.018, [
    [1.7,1],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[2.1,1],[0.5,0],[1,1],[1,1]
  ]);
  // Row 4: SHIFT + ZXCV + wide R-SHIFT + Up arrow
  addKeyRow(4, kbX0 + 0.107, 0.030, kbZ0 + 0.018, [
    [2.1,1],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[1,0],[2.7,1],[0.5,0],[1,1],[1,1]
  ]);
  // Row 5: CTRL + ALT + Wide Spacebar + ALT + CTRL + Arrow keys
  addKeyRow(5, kbX0 + 0.128, 0.029, kbZ0 + 0.018, [
    [1.5,1],[1.3,1],[6.8,0],[1.3,1],[1.5,1],[0.5,0],[1,1],[1,1],[1,1]
  ]);
  // Coiled keyboard cable connecting rear of keyboard to desktop chassis
  m.addCyl([kbX0, DESK.h + 0.018, 2.74], [bx1, DESK.h + 0.022, 2.72], 0.005, 0.005, 6, 5, charcoal);

  // 4. Retro Beige 2-Button Mouse on Worn Dark Mousepad beside keyboard
  m.addBox(-XW + 0.51, DESK.h, 3.06, -XW + 0.65, DESK.h + 0.004, 3.24, 5, [0.16, 0.18, 0.20, 0]); // Mousepad
  m.addBox(-XW + 0.545, DESK.h + 0.004, 3.115, -XW + 0.625, DESK.h + 0.024, 3.175, 3, beige); // Mouse body
  m.addBox(-XW + 0.546, DESK.h + 0.023, 3.118, -XW + 0.578, DESK.h + 0.027, 3.143, 3, keyCream); // Left click button
  m.addBox(-XW + 0.546, DESK.h + 0.023, 3.147, -XW + 0.578, DESK.h + 0.027, 3.172, 3, keyCream); // Right click button
  m.addCyl([-XW + 0.545, DESK.h + 0.012, 3.145], [bx1, DESK.h + 0.020, 3.08], 0.0035, 0.0035, 5, 5, charcoal); // Mouse cable

  _cp8Mark("stool");
  // --- 16. Taller Vintage Wooden Counter/Bar Stool (seat top STOOL.h; cat standing on it sees over the sill) ---
  const stCol = [0.46, 0.30, 0.17, 0];
  const legCol = [0.38, 0.24, 0.14, 0];
  const rungCol = [0.35, 0.22, 0.13, 0];
  const seatT = 0.048;
  // Seat: slightly dished round top with a turned lower rim
  m.addCyl([STOOL.x, STOOL.h - seatT, STOOL.z], [STOOL.x, STOOL.h - 0.012, STOOL.z], STOOL.r * 1.0, STOOL.r * 1.0, 20, 2, [0.40, 0.25, 0.14, 0]);
  m.addCyl([STOOL.x, STOOL.h - 0.014, STOOL.z], [STOOL.x, STOOL.h, STOOL.z], STOOL.r * 0.99, STOOL.r * 0.94, 20, 2, stCol);
  // Turned center post (vintage counter-stool column) with rings
  m.addCyl([STOOL.x, 0.02, STOOL.z], [STOOL.x, STOOL.h - seatT, STOOL.z], 0.034, 0.030, 12, 2, legCol);
  for (const ry of [0.10, 0.30, STOOL.h * 0.62]) {
    m.addCyl([STOOL.x, ry, STOOL.z], [STOOL.x, ry + 0.035, STOOL.z], 0.046, 0.046, 12, 2, [0.42, 0.27, 0.15, 0]);
  }
  // 4 splayed legs joined to the column by stretchers (bar-stool stance)
  const legTopY = 0.30, rTop = STOOL.r * 0.50, rBot = STOOL.r * 1.02;
  const legAt = (a, y) => {
    const t = 1 - y / legTopY;
    const rr = rTop + (rBot - rTop) * t;
    return [STOOL.x + Math.cos(a) * rr, y, STOOL.z + Math.sin(a) * rr];
  };
  const legAng = [0, 1, 2, 3].map(i => (i / 4) * Math.PI * 2 + Math.PI / 4);
  for (const a of legAng) {
    m.addCyl(legAt(a, 0), legAt(a, legTopY), 0.018, 0.023, 8, 2, legCol);
    // stretcher from column to leg
    const lp = legAt(a, 0.27);
    m.addCyl([STOOL.x, 0.27, STOOL.z], lp, 0.012, 0.012, 6, 2, rungCol);
  }
  // Footrest ring segments between adjacent legs
  for (let i = 0; i < 4; i++) {
    const p0 = legAt(legAng[i], 0.24), p1 = legAt(legAng[(i + 1) % 4], 0.24);
    m.addCyl(p0, p1, 0.013, 0.013, 6, 2, rungCol);
  }

  _cp8Mark("canopy");
  // --- 17. Edison Hanging Ceiling Canopy + Braided Cord + Brass Socket ---
  m.addCyl([BULB.x, YC - 0.03, BULB.z], [BULB.x, YC, BULB.z], 0.075, 0.08, 14, 5, [0.16, 0.14, 0.12, 0]);
  m.addCyl([BULB.x, BULB.y + 0.11, BULB.z], [BULB.x, YC - 0.02, BULB.z], 0.011, 0.011, 8, 5, [0.12, 0.10, 0.09, 0]);
  m.addCyl([BULB.x, BULB.y + 0.04, BULB.z], [BULB.x, BULB.y + 0.12, BULB.z], 0.028, 0.032, 12, 5, [0.76, 0.58, 0.28, 0]);

  _cp8Mark("end");
  const out = m.toFloat32();
  const ranges = [];
  for (let i = 0; i < _cp8Marks.length; i++) {
    const start = _cp8Marks[i].at;
    const end = i + 1 < _cp8Marks.length ? _cp8Marks[i + 1].at : out.length / 13;
    if (end > start) ranges.push({ name: _cp8Marks[i].name, start, count: end - start });
  }
  for (let i = 0; i < ranges.length; i++) {
    if (ranges[i].name === "calendarAlbum" || ranges[i].name === "windowFrameB" || ranges[i].name === "stool" || ranges[i].name === "canopy") ensureOutwardCCW(out, ranges[i].start, ranges[i].count);
    // v131cp12: midground + distant skyline chunks are closed addBox/addCyl solids only -> orient outward for CULL_FACE.
    // Foreground row chunks keep original winding (they contain one-sided awning/cheek quads) and are never culled.
    if (/^city(Mg|Sky)\d+$/.test(ranges[i].name)) ensureOutwardCCW(out, ranges[i].start, ranges[i].count);
  }
  out.ranges = ranges;
  return out;
}

// v131cp11: Enforce outward-CCW triangle winding against each triangle's explicit outward vertex normals
function ensureOutwardCCW(arr, startVert, vertCount) {
  const s = startVert || 0;
  const n = vertCount != null ? vertCount : (arr.length / 13);
  for (let i = s; i < s + n; i += 3) {
    const i0 = i * 13, i1 = (i + 1) * 13, i2 = (i + 2) * 13;
    const ex1 = arr[i1] - arr[i0], ey1 = arr[i1 + 1] - arr[i0 + 1], ez1 = arr[i1 + 2] - arr[i0 + 2];
    const ex2 = arr[i2] - arr[i0], ey2 = arr[i2 + 1] - arr[i0 + 1], ez2 = arr[i2 + 2] - arr[i0 + 2];
    const cx = ey1 * ez2 - ez1 * ey2;
    const cy = ez1 * ex2 - ex1 * ez2;
    const cz = ex1 * ey2 - ey1 * ex2;
    const nx = arr[i0 + 3] + arr[i1 + 3] + arr[i2 + 3];
    const ny = arr[i0 + 4] + arr[i1 + 4] + arr[i2 + 4];
    const nz = arr[i0 + 5] + arr[i1 + 5] + arr[i2 + 5];
    if (cx * nx + cy * ny + cz * nz > 0) {
      for (let k = 0; k < 13; k++) {
        const tmp = arr[i1 + k];
        arr[i1 + k] = arr[i2 + k];
        arr[i2 + k] = tmp;
      }
    }
  }
  return arr;
}



// =========================================================================
// Pass 10: Dedicated high-resolution procedural front door texture (1024x2048)
//   R,G,B = albedo, A = height (for shader-derived crisp normal map)
//   Door slab local: x 0..1.10, y 0..2.20  ->  u = x/1.10, v = 1 - y/2.20
// =========================================================================
function makeDoorCanvas() {
  const W = 1024, H = 2048;
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const g = cv.getContext("2d", { willReadFrequently: true });
  let seed = 1337;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const X = (x) => x / 1.10 * W;
  const Y = (y) => (1 - y / 2.20) * H;

  // Base stain
  g.fillStyle = "#6b4526";
  g.fillRect(0, 0, W, H);

  // Vertical planks (6) with per-plank tone variation
  const nPlanks = 6;
  for (let p = 0; p < nPlanks; p++) {
    const x0 = (p / nPlanks) * W, x1 = ((p + 1) / nPlanks) * W;
    const tone = 0.86 + rnd() * 0.26;
    g.fillStyle = "rgb(" + Math.round(112 * tone) + "," + Math.round(72 * tone) + "," + Math.round(40 * tone) + ")";
    g.fillRect(x0, 0, x1 - x0 + 1, H);
    // long flowing grain lines
    for (let i = 0; i < 70; i++) {
      const gx = x0 + rnd() * (x1 - x0);
      const dark = rnd() > 0.35;
      g.strokeStyle = dark ? "rgba(48,28,14," + (0.10 + rnd() * 0.22).toFixed(3) + ")" : "rgba(196,146,92," + (0.06 + rnd() * 0.12).toFixed(3) + ")";
      g.lineWidth = 0.8 + rnd() * 2.2;
      g.beginPath();
      const ph = rnd() * 6.28, amp = 1.5 + rnd() * 5, freq = 0.002 + rnd() * 0.004;
      g.moveTo(gx, 0);
      for (let y = 0; y <= H; y += 24) g.lineTo(gx + Math.sin(y * freq + ph) * amp + Math.sin(y * 0.021 + ph * 2) * 0.8, y);
      g.stroke();
    }
    // fine hairline grain
    for (let i = 0; i < 160; i++) {
      const gx = x0 + rnd() * (x1 - x0);
      g.strokeStyle = "rgba(36,20,10," + (0.05 + rnd() * 0.10).toFixed(3) + ")";
      g.lineWidth = 0.6;
      g.beginPath(); g.moveTo(gx, 0); g.lineTo(gx + (rnd() - 0.5) * 6, H); g.stroke();
    }
    // occasional knots
    if (p % 2 === 1) {
      const kx = x0 + (x1 - x0) * (0.3 + rnd() * 0.4), ky = H * (0.15 + rnd() * 0.7);
      for (let r = 26; r > 2; r -= 3) {
        g.strokeStyle = "rgba(40,22,10," + (0.10 + (26 - r) * 0.012).toFixed(3) + ")";
        g.lineWidth = 1.6;
        g.beginPath(); g.ellipse(kx, ky, r * 0.55, r, 0.1, 0, Math.PI * 2); g.stroke();
      }
    }
  }
  // Plank seams: dark groove + lit edge on the right
  for (let p = 1; p < nPlanks; p++) {
    const sx = (p / nPlanks) * W;
    g.fillStyle = "rgba(18,10,5,0.85)"; g.fillRect(sx - 2.5, 0, 5, H);
    g.fillStyle = "rgba(210,160,104,0.30)"; g.fillRect(sx + 2.5, 0, 2.5, H);
    g.fillStyle = "rgba(20,11,5,0.30)"; g.fillRect(sx - 6, 0, 3.5, H);
  }

  // Recessed panels: crisp bevel grooves (shadow top/left, highlight bottom/right) + inner field slightly darker
  const panel = (x0, y0, x1, y1) => {
    const px0 = X(x0), px1 = X(x1), py0 = Y(y1), py1 = Y(y0);
    const bw = 22; // bevel width px
    // recessed field
    g.fillStyle = "rgba(30,16,8,0.16)";
    g.fillRect(px0 + bw, py0 + bw, px1 - px0 - 2 * bw, py1 - py0 - 2 * bw);
    // outer groove line
    g.strokeStyle = "rgba(16,8,4,0.75)"; g.lineWidth = 3;
    g.strokeRect(px0, py0, px1 - px0, py1 - py0);
    // bevel bands
    const band = (pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fill(); };
    band([[px0, py0], [px1, py0], [px1 - bw, py0 + bw], [px0 + bw, py0 + bw]], "rgba(14,7,3,0.55)");        // top bevel in shadow
    band([[px0, py0], [px0, py1], [px0 + bw, py1 - bw], [px0 + bw, py0 + bw]], "rgba(20,10,5,0.42)");       // left bevel
    band([[px0, py1], [px1, py1], [px1 - bw, py1 - bw], [px0 + bw, py1 - bw]], "rgba(214,164,108,0.34)");   // bottom bevel lit
    band([[px1, py0], [px1, py1], [px1 - bw, py1 - bw], [px1 - bw, py0 + bw]], "rgba(204,154,100,0.26)");   // right bevel lit
    // inner crisp lip lines
    g.strokeStyle = "rgba(12,6,3,0.65)"; g.lineWidth = 2.5;
    g.strokeRect(px0 + bw, py0 + bw, px1 - px0 - 2 * bw, py1 - py0 - 2 * bw);
    g.strokeStyle = "rgba(222,172,116,0.22)"; g.lineWidth = 2;
    g.beginPath(); g.moveTo(px0 + bw + 3, py1 - bw - 3); g.lineTo(px1 - bw - 3, py1 - bw - 3); g.stroke();
    // raised molding bead just outside the panel
    g.strokeStyle = "rgba(226,176,120,0.20)"; g.lineWidth = 3;
    g.strokeRect(px0 - 12, py0 - 12, px1 - px0 + 24, py1 - py0 + 24);
    g.strokeStyle = "rgba(18,9,4,0.40)"; g.lineWidth = 2.5;
    g.strokeRect(px0 - 16, py0 - 16, px1 - px0 + 32, py1 - py0 + 32);
  };
  panel(0.1835, 1.50, 0.9165, 2.04);  // upper panel (Pass 11: stiles widened to ~15%) (PLAY plaque sits centered on it)
  panel(0.1835, 0.30, 0.9165, 1.36);  // lower panel (Pass 11: stiles widened to ~15%)

  // Kick area wear & scuffs at the bottom
  const kickTop = Y(0.26);
  const kg = g.createLinearGradient(0, H, 0, kickTop);
  kg.addColorStop(0, "rgba(24,16,10,0.55)");
  kg.addColorStop(1, "rgba(24,16,10,0)");
  g.fillStyle = kg; g.fillRect(0, kickTop, W, H - kickTop);
  for (let i = 0; i < 90; i++) {
    const sx = rnd() * W, sy = kickTop + rnd() * (H - kickTop);
    const len = 20 + rnd() * 120, ang = (rnd() - 0.5) * 0.5;
    g.strokeStyle = rnd() > 0.5 ? "rgba(196,160,118," + (0.08 + rnd() * 0.16).toFixed(3) + ")" : "rgba(20,12,6," + (0.10 + rnd() * 0.2).toFixed(3) + ")";
    g.lineWidth = 1 + rnd() * 2.5;
    g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + Math.cos(ang) * len, sy + Math.sin(ang) * len); g.stroke();
  }
  // Pass 13: the bottom rail (below the lower panel, y < 0.30) becomes continuous solid wood.
  // Root cause of the "floor grout bleeding onto the door": the 6 door planks are 1.10/6 = 0.1833 m wide, so the
  // seams at door-local 1/6, 3/6, 5/6 land at world x = -0.367, 0, +0.367, i.e. exactly on the floor grout lines at
  // x = -0.36, 0, +0.36 (tileSize 0.36). Darkened by the kick gradient, those 3 seams read as the grout continuing
  // up the door. Here the seams (and their grooves in the height map) are erased on the bottom rail only, with the
  // plank tone/grain of each seam's neighbourhood copied across and a short feathered transition at the rail top.
  {
    const railTopY = Y(0.315), railFullY = Y(0.285);
    const src = g.getImageData(0, 0, W, H);
    const sd = src.data;
    const out = g.createImageData(W, H);
    out.data.set(sd);
    const od = out.data;
    const seamHalf = 9; // px covered on each side of a seam
    for (let y = Math.floor(railTopY); y < H; y++) {
      const t = Math.min(1, Math.max(0, (y - railTopY) / Math.max(1, railFullY - railTopY)));
      const k = t * t * (3 - 2 * t);
      if (k <= 0) continue;
      for (let p = 1; p < nPlanks; p++) {
        const sx = (p / nPlanks) * W;
        const xa = Math.round(sx - seamHalf - 3), xb = Math.round(sx + seamHalf + 3);
        for (let x = xa; x <= xb; x++) {
          const u = (x - xa) / (xb - xa);
          const iL = (y * W + xa) * 4, iR = (y * W + xb) * 4, i = (y * W + x) * 4;
          for (let c = 0; c < 3; c++) {
            const fill = sd[iL + c] * (1 - u) + sd[iR + c] * u;
            od[i + c] = Math.round(sd[i + c] * (1 - k) + fill * k);
          }
        }
      }
    }
    g.putImageData(out, 0, 0);
  }

  // scuffs around the latch side at hand height
  for (let i = 0; i < 26; i++) {
    const sx = X(0.80) + rnd() * X(0.26), sy = Y(1.25) + rnd() * (Y(0.75) - Y(1.25));
    g.strokeStyle = "rgba(30,18,9," + (0.08 + rnd() * 0.14).toFixed(3) + ")";
    g.lineWidth = 1 + rnd() * 2;
    g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + (rnd() - 0.5) * 40, sy + (rnd() - 0.5) * 30); g.stroke();
  }

  // Height in alpha: planks flat, seams & panel grooves lowered, bevels sloped
  const img = g.getImageData(0, 0, W, H);
  const d = img.data;
  const hgt = new Float32Array(W * H).fill(0.8);
  const setRect = (x0, y0, x1, y1, fn) => {
    for (let y = Math.max(0, Math.floor(y0)); y < Math.min(H, Math.ceil(y1)); y++)
      for (let x = Math.max(0, Math.floor(x0)); x < Math.min(W, Math.ceil(x1)); x++) hgt[y * W + x] = fn(x, y, hgt[y * W + x]);
  };
  // Pass 13: seam grooves stop at the bottom rail (rail is one continuous solid board at the bottom)
  for (let p = 1; p < nPlanks; p++) { const sx = (p / nPlanks) * W; setRect(sx - 3, 0, sx + 3, Y(0.30), () => 0.45); }
  const hPanel = (x0, y0, x1, y1) => {
    const px0 = X(x0), px1 = X(x1), py0 = Y(y1), py1 = Y(y0), bw = 22;
    setRect(px0 - 16, py0 - 16, px1 + 16, py1 + 16, (x, y, h) => {
      const dl = x - px0, dr = px1 - x, dt = y - py0, db = py1 - y;
      const dm = Math.min(dl, dr, dt, db);
      if (dm < -16) return h;
      if (dm < -11) return 0.86;                // raised molding bead
      if (dm < 0) return h;
      if (dm < bw) return 0.8 - 0.42 * (dm / bw); // sloping bevel down into recess
      return 0.36;                               // recessed field
    });
  };
  hPanel(0.1835, 1.50, 0.9165, 2.04);
  hPanel(0.1835, 0.30, 0.9165, 1.36);
  for (let i = 0; i < W * H; i++) {
    const grain = (d[i * 4] / 255 - 0.4) * 0.06;
    d[i * 4 + 3] = Math.round(Math.max(0, Math.min(1, hgt[i] + grain)) * 255);
  }
  g.putImageData(img, 0, 0);
  return cv;
}

// Pass 10: crisp PLAY nameplate texture (1024x384) — aged brass plate, beveled rim, centered engraved PLAY, corner screws
function makePlayPlaqueCanvas() {
  const W = 1024, H = 384;
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const g = cv.getContext("2d");
  // plate body
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#c9a256");
  bg.addColorStop(0.45, "#b48a3e");
  bg.addColorStop(1, "#8e6a2c");
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  // brushed metal streaks
  let seed = 77;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  for (let i = 0; i < 420; i++) {
    const y = rnd() * H;
    g.strokeStyle = rnd() > 0.5 ? "rgba(255,236,180,0.07)" : "rgba(60,40,12,0.07)";
    g.lineWidth = 1;
    g.beginPath(); g.moveTo(0, y); g.lineTo(W, y + (rnd() - 0.5) * 3); g.stroke();
  }
  // beveled rim
  g.fillStyle = "rgba(255,232,170,0.55)"; g.fillRect(0, 0, W, 14); g.fillRect(0, 0, 14, H);
  g.fillStyle = "rgba(50,32,8,0.55)"; g.fillRect(0, H - 14, W, 14); g.fillRect(W - 14, 0, 14, H);
  g.strokeStyle = "rgba(40,26,8,0.9)"; g.lineWidth = 6; g.strokeRect(3, 3, W - 6, H - 6);
  g.strokeStyle = "rgba(70,46,14,0.75)"; g.lineWidth = 4; g.strokeRect(34, 34, W - 68, H - 68);
  // corner screws
  for (const [sx, sy] of [[58, 58], [W - 58, 58], [58, H - 58], [W - 58, H - 58]]) {
    const rg = g.createRadialGradient(sx - 5, sy - 5, 2, sx, sy, 18);
    rg.addColorStop(0, "#f2dc9c"); rg.addColorStop(0.6, "#a9843c"); rg.addColorStop(1, "#5a3e14");
    g.fillStyle = rg; g.beginPath(); g.arc(sx, sy, 18, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "rgba(40,26,8,0.9)"; g.lineWidth = 4;
    g.beginPath(); g.moveTo(sx - 12, sy + 4); g.lineTo(sx + 12, sy - 4); g.stroke();
  }
  // Pass 12: centered engraved PLAY — heavy blocky sans strokes + wide tracking so it stays crisp
  // when the plaque shrinks to ~50-60 px wide at full-room distance (thin serifs vanished under mipmaps)
  const word = "PLAY";
  const spacing = 34;
  const fontPx = 236;
  g.font = fontPx + "px 'Archivo Black', 'Arial Black', 'Liberation Sans', sans-serif";
  g.textAlign = "left";
  g.textBaseline = "alphabetic";
  const widths = [...word].map(ch => g.measureText(ch).width);
  const totalW = widths.reduce((x, y) => x + y, 0) + spacing * (word.length - 1);
  let asc = 0, desc = 0;
  for (const ch of word) { const m = g.measureText(ch); asc = Math.max(asc, m.actualBoundingBoxAscent); desc = Math.max(desc, m.actualBoundingBoxDescent); }
  const baseY = H / 2 + (asc - desc) / 2;
  const drawWord = (dx, dy, col, stroke) => {
    let x = W / 2 - totalW / 2 + dx;
    g.fillStyle = col;
    if (stroke) { g.strokeStyle = col; g.lineWidth = stroke; g.lineJoin = "round"; }
    for (let i = 0; i < word.length; i++) {
      if (stroke) g.strokeText(word[i], x, baseY + dy);
      g.fillText(word[i], x, baseY + dy);
      x += widths[i] + spacing;
    }
  };
  // engraved look: light lower-right lip, deep dark cut, slight inner shade
  drawWord(4, 5, "rgba(255,236,184,0.75)", 6);
  drawWord(0, 0, "#1c1206", 7);
  drawWord(-1.5, -2, "rgba(70,46,14,0.45)", 0);
  drawWord(0, 0, "#1c1206", 0);
  return cv;
}

// =========================================================================
// Dynamic Swinging 3D PLAY Door Mesh (in Door Local Space, Hinge at (0,0,0))
// =========================================================================
function buildDoorMesh() {
  const m = new MeshBuilder();
  const W = 1.10, H = 2.20, T = 0.055;
  const F = -T / 2; // front face z (toward room)
  // Main door slab: edges/back stay procedural plank wood (MAT 2)
  m.addBox(0, 0, -T/2, W, H, T/2, 2, [0.40, 0.26, 0.15, 1]);
  // Pass 10: dedicated high-res door face texture (MAT 13 -> uTexDoor, alpha = height)
  m.addQuad([0, 0, F - 0.0012], [W, 0, F - 0.0012], [W, H, F - 0.0012], [0, H, F - 0.0012],
    [0, 1], [1, 1], [1, 0], [0, 0], 13, [1, 1, 1, 0], [0, 0, -1]);

  // --- Crisp 3D PLAY nameplate: brass plate mounted proud of the door, razor-sharp centered lettering (MAT 14) ---
  const px0 = 0.2018, px1 = 0.8982, py0 = 1.655, py1 = 1.935; // Pass 11: scaled with narrowed panel
  const plateBack = F - 0.003, plateFront = F - 0.014;
  m.addBox(px0 - 0.008, py0 - 0.008, plateFront + 0.006, px1 + 0.008, py1 + 0.008, plateBack, 3, [0.20, 0.13, 0.06, 0]);
  m.addBox(px0, py0, plateFront, px1, py1, plateBack, 5, [0.62, 0.45, 0.20, 0]);
  m.addQuad([px0, py0, plateFront - 0.0008], [px1, py0, plateFront - 0.0008], [px1, py1, plateFront - 0.0008], [px0, py1, plateFront - 0.0008],
    [0, 1], [1, 1], [1, 0], [0, 0], 14, [1, 1, 1, 0], [0, 0, -1]);

  // --- Brass hardware (Pass 11: centered on the solid right lock stile, crisp beveled metal) ---
  const brass = [0.80, 0.62, 0.28, 0], brassDk = [0.58, 0.43, 0.18, 0], brassHi = [0.95, 0.80, 0.42, 0];
  const brassMid = [0.72, 0.55, 0.24, 0];
  const outline = [0.13, 0.08, 0.035, 0];   // dark recessed shadow ring / silhouette
  const HB = 15;
  // Right lock stile: outer molding edge of panels at x=0.9350, slab edge x=1.10 -> stile center
  const KX = 1.0175;
  // helper: beveled rectangular plate (dark shadow ring, dark rim, sloped bevel band, raised face, top lip highlight)
  const plate = (x0, y0, x1, y1, bv) => {
    m.addBox(x0 - 0.005, y0 - 0.005, F - 0.0030, x1 + 0.005, y1 + 0.005, F - 0.0014, HB, outline); // recessed shadow ring on wood
    m.addBox(x0, y0, F - 0.0075, x1, y1, F - 0.0015, HB, brassDk);                               // plate side / rim
    m.addBox(x0 + bv * 0.45, y0 + bv * 0.45, F - 0.0105, x1 - bv * 0.45, y1 - bv * 0.45, F - 0.0070, HB, brassMid); // bevel band
    m.addBox(x0 + bv, y0 + bv, F - 0.0135, x1 - bv, y1 - bv, F - 0.0100, HB, brass);            // raised face
    m.addBox(x0 + bv, y1 - bv - 0.004, F - 0.0140, x1 - bv, y1 - bv, F - 0.0134, HB, brassHi);  // lit top lip
    m.addBox(x0 + bv, y0 + bv, F - 0.0140, x1 - bv, y0 + bv + 0.003, F - 0.0134, HB, brassDk);  // shaded bottom lip
  };
  // small screw head (slotted)
  const screw = (sx, sy, z) => {
    m.addCyl([sx, sy, z], [sx, sy, z - 0.0018], 0.0046, 0.0042, 14, HB, brassHi);
    m.addBox(sx - 0.0036, sy - 0.0007, z - 0.0024, sx + 0.0036, sy + 0.0007, z - 0.0017, HB, outline);
  };
  // Doorknob backplate (rectangular rose) + knob
  plate(KX - 0.060, 0.875, KX + 0.060, 1.125, 0.011);
  screw(KX, 0.893, F - 0.0135); screw(KX, 1.107, F - 0.0135);
  m.addCyl([KX, 1.00, F - 0.0125], [KX, 1.00, F - 0.0165], 0.030, 0.030, 28, HB, outline);      // dark shadow ring at neck base
  m.addCyl([KX, 1.00, F - 0.0135], [KX, 1.00, F - 0.0205], 0.0255, 0.0245, 28, HB, brassMid);   // rose collar
  m.addCyl([KX, 1.00, F - 0.0205], [KX, 1.00, F - 0.0470], 0.0200, 0.0165, 28, HB, brassDk);    // neck
  m.addCyl([KX, 1.00, F - 0.0440], [KX, 1.00, F - 0.0480], 0.0195, 0.0195, 28, HB, brassHi);    // bright collar ring under knob
  m.addEllipsoid(KX, 1.00, F - 0.059, 0.0375, 0.0375, 0.0285, 32, 20, HB, brass);
  m.addEllipsoid(KX - 0.010, 1.011, F - 0.0805, 0.011, 0.009, 0.0045, 16, 10, HB, [1.0, 0.92, 0.66, 0]); // specular highlight
  // Deadbolt lock above the knob: rectangular escutcheon + round cylinder + thumb-turn (interior side)
  plate(KX - 0.056, 1.200, KX + 0.056, 1.320, 0.010);
  screw(KX, 1.213, F - 0.0135); screw(KX, 1.307, F - 0.0135);
  m.addCyl([KX, 1.26, F - 0.0125], [KX, 1.26, F - 0.0150], 0.0425, 0.0425, 32, HB, [0.22, 0.15, 0.06, 0]);    // dark recessed shadow ring
  m.addCyl([KX, 1.26, F - 0.0135], [KX, 1.26, F - 0.0250], 0.0395, 0.0365, 32, HB, brassMid);   // cylinder body (beveled edge)
  m.addCyl([KX, 1.26, F - 0.0250], [KX, 1.26, F - 0.0268], 0.0365, 0.0365, 32, HB, brassDk);    // rim
  m.addCyl([KX, 1.26, F - 0.0268], [KX, 1.26, F - 0.0282], 0.0325, 0.0325, 32, HB, brassHi);    // bright inner ring
  m.addCyl([KX, 1.26, F - 0.0282], [KX, 1.26, F - 0.0292], 0.0295, 0.0295, 32, HB, brass);      // cylinder face
  m.addBox(KX - 0.0072, 1.2305, F - 0.0375, KX + 0.0072, 1.2895, F - 0.0290, HB, [0.46, 0.33, 0.13, 0]);      // thumb-turn base
  m.addBox(KX - 0.0044, 1.2335, F - 0.0385, KX + 0.0044, 1.2865, F - 0.0372, HB, brassHi);      // thumb-turn lit face
  // Small brass peephole near upper center (above the PLAY plaque)
  m.addCyl([0.55, 1.995, F - 0.0015], [0.55, 1.995, F - 0.0040], 0.0225, 0.0225, 24, HB, outline);
  m.addCyl([0.55, 1.995, F - 0.0025], [0.55, 1.995, F - 0.011], 0.019, 0.015, 24, HB, brass);
  m.addCyl([0.55, 1.995, F - 0.011], [0.55, 1.995, F - 0.013], 0.008, 0.008, 16, HB, [0.08, 0.09, 0.12, 0]);
  // Pass 11: aged/brushed antique brass hinges on the hinge edge (left), lit by the normal room PBR path
  const hingeBrass = [0.62, 0.47, 0.21, 1], hingeHi = [0.72, 0.56, 0.27, 1], hingeDk = [0.40, 0.29, 0.12, 1];
  const hingeRim = [0.16, 0.11, 0.05, 1];
  // Hinge fix: shadow rim starts flush at the door edge x = 0 (was -0.002, buried 2 mm inside the left jamb
  // solid whose inner face is x = 0). Plate backs keep their 0.2-0.3 mm seat in front of the door face F - 0.0012.
  for (const hy of [0.34, 1.08, 1.84]) {
    m.addBox(0.000, hy - 0.066, F - 0.0028, 0.060, hy + 0.066, F - 0.0014, HB, hingeRim);
    m.addBox(0.000, hy - 0.064, F - 0.0042, 0.058, hy + 0.064, F - 0.0015, HB, hingeDk);
    m.addBox(0.003, hy - 0.058, F - 0.0055, 0.052, hy + 0.058, F - 0.0040, HB, hingeBrass);
    m.addCyl([0.006, hy - 0.066, F - 0.009], [0.006, hy + 0.066, F - 0.009], 0.0095, 0.0095, 16, HB, hingeHi);
    m.addCyl([0.006, hy - 0.069, F - 0.009], [0.006, hy - 0.066, F - 0.009], 0.0100, 0.0100, 16, HB, hingeDk);
    m.addCyl([0.006, hy + 0.066, F - 0.009], [0.006, hy + 0.069, F - 0.009], 0.0100, 0.0100, 16, HB, hingeDk);
    for (const sy of [hy - 0.034, hy + 0.034]) {
      m.addEllipsoid(0.032, sy, F - 0.0058, 0.0058, 0.0058, 0.0020, 12, 6, HB, hingeDk);
      m.addBox(0.0275, sy - 0.0007, F - 0.0080, 0.0365, sy + 0.0007, F - 0.0072, HB, hingeRim);
    }
  }
  return m.toFloat32();
}

// =========================================================================
// Volumetric Sunbeam Shafts + Edison Bulb Glass + Dynamic Pull-Cord + 3D Cat
// =========================================================================
function buildBulbAndSunbeams(cordJig, showBulb) {
  const m = new MeshBuilder();
  if (showBulb) {
    // Edison glass bulb (MAT 10, w=0)
    m.addEllipsoid(BULB.x, BULB.y - 0.01, BULB.z, 0.042, 0.058, 0.042, 12, 10, 10, [1,1,1,0]);
    // Dangling pull-cord string + brass bead (swings with cordJig!)
    const swingX = Math.sin(cordJig) * 0.07;
    const pTop = [BULB.x + 0.032, BULB.y + 0.05, BULB.z];
    const pBot = [BULB.x + 0.038 + swingX, BULB.y - 0.24, BULB.z];
    m.addCyl(pTop, pBot, 0.004, 0.004, 5, 5, [0.70, 0.60, 0.42, 0]);
    m.addEllipsoid(pBot[0], pBot[1] - 0.015, pBot[2], 0.016, 0.022, 0.016, 8, 6, 5, [0.86, 0.68, 0.30, 0]);
  }
  return m.toFloat32();
}

function buildSunbeamMesh() {
  const m = new MeshBuilder();
  // 2 diagonal translucent sunbeam curtains entering from the right window into the room
  const sunDir = v3Norm([-0.82, -0.56, 0.14]);
  const len = 2.65;
  const addBeam = (zA, zB, yTop, yBot, alpha) => {
    const p0 = [XW - 0.02, yTop, zA];
    const p1 = [XW - 0.02, yTop, zB];
    const p2 = [p1[0] + sunDir[0]*len, Math.max(0.01, p1[1] + sunDir[1]*len), p1[2] + sunDir[2]*len];
    const p3 = [p0[0] + sunDir[0]*len, Math.max(0.01, p0[1] + sunDir[1]*len), p0[2] + sunDir[2]*len];
    m.addQuad(p0, p1, p2, p3, [0,0],[1,0],[1,1],[0,1], 10, [alpha, 0, 0, 1]);
    // Lower face
    const q0 = [XW - 0.02, yBot, zA];
    const q1 = [XW - 0.02, yBot, zB];
    const q2 = [q1[0] + sunDir[0]*len*0.85, Math.max(0.01, q1[1] + sunDir[1]*len*0.85), q1[2] + sunDir[2]*len*0.85];
    const q3 = [q0[0] + sunDir[0]*len*0.85, Math.max(0.01, q0[1] + sunDir[1]*len*0.85), q0[2] + sunDir[2]*len*0.85];
    m.addQuad(q0, q1, q2, q3, [0,0],[1,0],[1,1],[0,1], 10, [alpha * 0.75, 0, 0, 1]);
  };
  addBeam(WIN.z1 + 0.08, WIN.z2 - 0.08, WIN.y2 - 0.05, WIN.y1 + 0.45, 0.13);
  return m.toFloat32();
}

// Pass 21 + v130cp23: True 3D Depth-Tested Glass Pane + Full-Width Multi-Depth Exterior Rain/Storm/Snow/Fog Curtains (MAT 18)
function buildWeatherCurtainsMesh() {
  const m = new MeshBuilder();
  const wxOut = XW + WIN.depth;
  const wmY = (WIN.y1 + WIN.y2) / 2;
  // Exterior 4-depth curtains spanning the ENTIRE leaned-left (past bus stop) to leaned-right (past far-right storefront) frustum
  const layers = [
    { x: wxOut + 10.50, z0: -42.0, z1: 56.0, y0: -6.5, y1: 16.0, idx: 1.0  },
    { x: wxOut +  5.80, z0: -32.0, z1: 44.0, y0: -5.0, y1: 12.0, idx: 0.66 },
    { x: wxOut +  2.40, z0: -24.0, z1: 34.0, y0: -4.0, y1:  9.5, idx: 0.33 },
    { x: wxOut +  0.55, z0: -16.0, z1: 26.0, y0: -3.2, y1:  7.5, idx: 0.0  }
  ];
  for (const L of layers) {
    m.addQuad([L.x, L.y0, L.z1], [L.x, L.y0, L.z0], [L.x, L.y1, L.z0], [L.x, L.y1, L.z1],
              [0, 0], [1, 0], [1, 1], [0, 1], 18, [L.idx, 0, 0, 1], [-1, 0, 0]);
  }
  return m.toFloat32();
}

// 4 tight glass pane quads (8 triangles total, 1 draw call) sitting strictly inside the wooden sash & muntin openings (MAT 20)
function buildWindowGlassMesh() {
  const m = new MeshBuilder();
  const wmZ = (WIN.z1 + WIN.z2) / 2;
  const wmY = (WIN.y1 + WIN.y2) / 2;
  const uGlassX = XW + 0.175;
  const lGlassX = XW + 0.126;
  const panes = [
    { x: uGlassX, z0: WIN.z1 + 0.053, z1: wmZ - 0.017, y0: wmY + 0.025, y1: WIN.y2 - 0.053, idx: 0.0, upper: 1.0 },
    { x: uGlassX, z0: wmZ + 0.017,    z1: WIN.z2 - 0.053, y0: wmY + 0.025, y1: WIN.y2 - 0.053, idx: 1.0, upper: 1.0 },
    { x: lGlassX, z0: WIN.z1 + 0.053, z1: wmZ - 0.018, y0: WIN.y1 + 0.063, y1: wmY - 0.027, idx: 2.0, upper: 0.0 },
    { x: lGlassX, z0: wmZ + 0.018,    z1: WIN.z2 - 0.053, y0: WIN.y1 + 0.063, y1: wmY - 0.027, idx: 3.0, upper: 0.0 }
  ];
  for (const P of panes) {
    const aspect = (P.z1 - P.z0) / Math.max(0.01, P.y1 - P.y0);
    m.addQuad([P.x, P.y0, P.z1], [P.x, P.y0, P.z0], [P.x, P.y1, P.z0], [P.x, P.y1, P.z1],
              [0, 0], [1, 0], [1, 1], [0, 1], 20, [P.idx, aspect, P.upper, 1.0], [-1, 0, 0]);
  }
  return m.toFloat32();
}

// v130 Pass 3: Lightweight 3D Blocky Passing Cars on the Street Below
// 4 stylized vehicles cruising smoothly along +Z (x=6.15) and -Z (x=8.45) lanes at STREET_Y = -3.35
const _STREET_CARS = [
  { laneX: 7.85,  dir:  1, speed: 4.2, offset: 25.8, body: [0.92, 0.72, 0.12], len: 2.35, w: 1.08, hBody: 0.56, hCab: 0.46, van: false }, // NYC Yellow Cab
  { laneX: 10.15, dir: -1, speed: 4.7, offset: 31.0, body: [0.74, 0.16, 0.14], len: 2.25, w: 1.06, hBody: 0.52, hCab: 0.44, van: false }, // Brick-Red Sedan
  { laneX: 7.85,  dir:  1, speed: 4.2, offset: 51.0, body: [0.20, 0.44, 0.68], len: 2.20, w: 1.04, hBody: 0.54, hCab: 0.45, van: false }, // Slate-Blue Hatchback
  { laneX: 10.15, dir: -1, speed: 4.7, offset: 56.0, body: [0.86, 0.84, 0.74], len: 2.65, w: 1.14, hBody: 0.64, hCab: 0.54, van: true  }, // Cream Delivery Van
  { laneX: 10.15, dir: -1, speed: 4.7, offset:  8.0, body: [0.18, 0.54, 0.36], len: 2.25, w: 1.05, hBody: 0.52, hCab: 0.44, van: false }, // Emerald Coupe
  { laneX: 7.85,  dir:  1, speed: 4.2, offset: 57.0, body: [0.04, 0.26, 0.86], len: 2.50, w: 1.16, hBody: 0.42, hCab: 0.34, van: false }, // Safe Max Sports Car
];
// v130CP5: All 22 Audited Safe Max Vehicle Builders (from /workspace/v130_cars/)
"use strict";


// =========================================================================
// v130CP5: ALL 22 AUDITED SAFE MAX VEHICLES + SHUFFLED-BAG SPAWNER + RANDOM PAINT + ANTI-CLIPPING
// =========================================================================
const _CAR_PALETTES = {
  civilian: [
    [0.54, 0.14, 0.16], // Burgundy
    [0.16, 0.30, 0.48], // Steel Blue
    [0.16, 0.34, 0.24], // Forest Green
    [0.72, 0.74, 0.77], // Silver
    [0.86, 0.85, 0.82], // Pearl White
    [0.20, 0.21, 0.24], // Charcoal
    [0.62, 0.48, 0.28], // Champagne Tan
    [0.24, 0.38, 0.42], // Slate Teal
    [0.74, 0.22, 0.16], // Cardinal Red
  ],
  vanFleet: [
    [0.90, 0.90, 0.88], // Classic White
    [0.82, 0.84, 0.87], // Light Silver
    [0.78, 0.85, 0.92], // Pale Fleet Blue
    [0.90, 0.87, 0.78], // Warm Cream
    [0.70, 0.73, 0.77], // Cool Slate
  ],
  sport: [
    [0.08, 0.32, 0.88], // Cobalt Blue
    [0.84, 0.12, 0.12], // Racing Red
    [0.94, 0.76, 0.08], // Canary Yellow
    [0.76, 0.78, 0.82], // Metallic Silver
    [0.10, 0.56, 0.26], // Emerald Green
    [0.92, 0.38, 0.08], // Burnt Orange
    [0.14, 0.15, 0.18], // Obsidian Black
    [0.92, 0.93, 0.95], // Pearl White
  ],
  muscle: [
    [0.76, 0.10, 0.14], // Crimson
    [0.10, 0.20, 0.46], // Midnight Blue
    [0.44, 0.14, 0.48], // Plum Crazy Purple
    [0.12, 0.34, 0.20], // Highland Green
    [0.88, 0.34, 0.08], // Hemi Orange
    [0.22, 0.23, 0.26], // Gunmetal
    [0.78, 0.62, 0.16], // Classic Gold
    [0.12, 0.12, 0.14], // Jet Black
  ],
  limo: [
    [0.11, 0.12, 0.14], // Executive Black
    [0.90, 0.90, 0.92], // Pearl White
    [0.64, 0.66, 0.70], // Metallic Silver
  ],
  camper: [
    [0.18, 0.64, 0.62], // Retro Turquoise
    [0.42, 0.58, 0.44], // Sage Green
    [0.84, 0.34, 0.28], // Coral Red
    [0.84, 0.66, 0.18], // Mustard Yellow
    [0.36, 0.62, 0.84], // Sky Blue
  ],
  tow: [
    [0.88, 0.56, 0.08], // Tow Amber
    [0.90, 0.74, 0.12], // Safety Yellow
    [0.76, 0.16, 0.14], // Tow Red
    [0.16, 0.38, 0.68], // Tow Blue
  ],
  beater: [
    [0.46, 0.16, 0.18], // Faded Burgundy
    [0.24, 0.40, 0.40], // Faded Teal
    [0.58, 0.52, 0.40], // Dull Tan
    [0.34, 0.38, 0.26], // Weathered Olive
    [0.26, 0.34, 0.46], // Muted Blue
  ],
};

// v130 WIP: wheel-arch Z-fighting fix (arch cutouts, >=0.026m clearance) + spoke/lug contrast, applied to all 22 live Safe Max builders.
const YDTB_WHEEL_FIX = (function () {

  // Wheel-arch clearance + spoke contrast post-processor for Safe Max street vehicles.
  const CLEAR = 0.026;      // minimum X clearance between body panels and tire outer face
  const ARCH_GAP = 0.014;   // radial gap of the cut around the tire

  const TIRE = [0.07, 0.075, 0.085];
  const isTireTri = (v, i) => [0, 13, 26].every(k => v[i + k + 8] === 16 && Math.abs(v[i + k + 9] - TIRE[0]) < 1e-4 && Math.abs(v[i + k + 10] - TIRE[1]) < 1e-4 && Math.abs(v[i + k + 11] - TIRE[2]) < 1e-4);

  function triList(v) { const T = []; for (let i = 0; i < v.length; i += 39) T.push(i); return T; }
  const P = (v, i, k) => [v[i + k * 13], v[i + k * 13 + 1], v[i + k * 13 + 2]];

  function findWheels(v) {
    const tris = triList(v).filter(i => isTireTri(v, i));
    const cent = tris.map(i => [0, 1, 2].map(k => (v[i + k] + v[i + 13 + k] + v[i + 26 + k]) / 3));
    const parent = tris.map((_, i) => i);
    const find = i => { while (parent[i] !== i) { parent[i] = parent[parent[i]]; i = parent[i]; } return i; };
    for (let a = 0; a < tris.length; a++) for (let b = a + 1; b < tris.length; b++) {
      const A = cent[a], B = cent[b];
      if (Math.sign(A[0]) !== Math.sign(B[0])) continue;
      if (Math.abs(A[0] - B[0]) < 0.3 && Math.abs(A[2] - B[2]) < 0.25 && Math.abs(A[1] - B[1]) < 0.45) parent[find(a)] = find(b);
    }
    const groups = new Map();
    tris.forEach((t, i) => { const r = find(i); if (!groups.has(r)) groups.set(r, []); groups.get(r).push(t); });
    const wheels = [];
    const bounds = (list) => {
      let xmin = 1e9, xmax = -1e9, ymin = 1e9, ymax = -1e9, zmin = 1e9, zmax = -1e9;
      for (const i of list) for (let k = 0; k < 3; k++) { const p = P(v, i, k); xmin = Math.min(xmin, p[0]); xmax = Math.max(xmax, p[0]); ymin = Math.min(ymin, p[1]); ymax = Math.max(ymax, p[1]); zmin = Math.min(zmin, p[2]); zmax = Math.max(zmax, p[2]); }
      return { xmin, xmax, ymin, ymax, zmin, zmax };
    };
    for (const g of groups.values()) {
      if (g.length < 12) continue; // tire-colored decals (limo door handles etc.)
      const b = bounds(g);
      if (b.ymin > 0.05) continue; // rear-mounted spare (axis along Z) — not a rolling road wheel
      // split dual/tandem wheels merged along Z
      const rEst = (b.ymax - b.ymin) / 2;
      let parts = [g];
      if (b.zmax - b.zmin > 2 * rEst * 1.25) {
        const zc = (b.zmin + b.zmax) / 2;
        parts = [g.filter((i, j) => { const c = [0,1,2].map(k => (v[i+k]+v[i+13+k]+v[i+26+k])/3); return c[2] >= zc; }), g.filter((i) => { const c = [0,1,2].map(k => (v[i+k]+v[i+13+k]+v[i+26+k])/3); return c[2] < zc; })];
      }
      for (const part of parts) {
        if (!part.length) continue;
        const bb = bounds(part);
        const cz = (bb.zmin + bb.zmax) / 2;
        let r = 0, cySum = 0, n = 0;
        for (const i of part) for (let k = 0; k < 3; k++) { const p = P(v, i, k); cySum += p[1]; n++; }
        // axle height: tire rests on y=0 -> cy = max radial... use (ymin+ymax)/2
        const cy = (bb.ymin + bb.ymax) / 2;
        for (const i of part) for (let k = 0; k < 3; k++) { const p = P(v, i, k); r = Math.max(r, Math.hypot(p[1] - cy, p[2] - cz)); }
        const side = (bb.xmin + bb.xmax) >= 0 ? 1 : -1;
        wheels.push({ side, cy, cz, r, xmin: bb.xmin, xmax: bb.xmax, xOut: side > 0 ? bb.xmax : bb.xmin, xIn: side > 0 ? bb.xmin : bb.xmax, tireTris: new Set(part) });
      }
    }
    return wheels;
  }

  function wheelOfVertexSet(v, i, wheels) {
    // returns wheel if triangle i belongs to that wheel assembly (tire/rim/hub/spokes/lugs)
    for (const w of wheels) {
      let ok = true;
      for (let k = 0; k < 3 && ok; k++) {
        const p = P(v, i, k);
        const xo = w.side > 0 ? p[0] : -p[0];
        const outMax = (w.side > 0 ? w.xmax : -w.xmin) + 0.03;
        const inMin = (w.side > 0 ? w.xmin : -w.xmax) - 0.012;
        if (xo > outMax || xo < inMin) ok = false;
        if (Math.hypot(p[1] - w.cy, p[2] - w.cz) > w.r + 0.006) ok = false;
      }
      if (ok) return w;
    }
    return null;
  }

  // ---- polygon clipping helpers (operate on vertices = arrays of 13 floats) ----
  function lerpV(a, b, t) { const o = new Array(a.length); for (let k = 0; k < a.length; k++) o[k] = a[k] + (b[k] - a[k]) * t; return o; }
  function distYZ(p, w) { return Math.hypot(p[1] - w.cy, p[2] - w.cz); }
  function segCircle(a, b, w, R) {
    // returns t values in (0,1) where segment crosses circle
    const ay = a[1] - w.cy, az = a[2] - w.cz, dy = b[1] - a[1], dz = b[2] - a[2];
    const A = dy * dy + dz * dz; if (A < 1e-14) return [];
    const B = 2 * (ay * dy + az * dz), C = ay * ay + az * az - R * R;
    const disc = B * B - 4 * A * C; if (disc <= 0) return [];
    const s = Math.sqrt(disc); const out = [];
    for (const t of [(-B - s) / (2 * A), (-B + s) / (2 * A)]) if (t > 1e-7 && t < 1 - 1e-7) out.push(t);
    return out.sort((x, y) => x - y);
  }
  function containsYZ(tri, w) {
    const s = (p1, p2, p3) => (p1[1] - p3[1]) * (p2[2] - p3[2]) - (p2[1] - p3[1]) * (p1[2] - p3[2]);
    const c = [0, w.cy, w.cz];
    const d1 = s(c, tri[0], tri[1]), d2 = s(c, tri[1], tri[2]), d3 = s(c, tri[2], tri[0]);
    const neg = d1 < 0 || d2 < 0 || d3 < 0, pos = d1 > 0 || d2 > 0 || d3 > 0;
    return !(neg && pos);
  }
  function triAreaYZ(t) { return Math.abs((t[1][1] - t[0][1]) * (t[2][2] - t[0][2]) - (t[2][1] - t[0][1]) * (t[1][2] - t[0][2])) / 2; }

  // Clip triangle to OUTSIDE circle. Returns list of polygons (arrays of verts).
  function clipOutside(tri, w, R, depth = 0) {
    const d = tri.map(p => distYZ(p, w));
    const inside = d.map(x => x < R - 1e-7);
    const cross = [0, 1, 2].some(e => segCircle(tri[e], tri[(e + 1) % 3], w, R).length > 0);
    if (!cross) {
      if (inside.every(Boolean)) return [];
      if (containsYZ(tri, w) && d.every(x => x >= R)) {
        // circle fully inside triangle -> split into 4 and recurse
        if (depth > 6) return [tri];
        const m01 = lerpV(tri[0], tri[1], 0.5), m12 = lerpV(tri[1], tri[2], 0.5), m20 = lerpV(tri[2], tri[0], 0.5);
        const subs = [[tri[0], m01, m20], [m01, tri[1], m12], [m20, m12, tri[2]], [m01, m12, m20]];
        return subs.flatMap(s => clipOutside(s, w, R, depth + 1));
      }
      return [tri];
    }
    // Build boundary path of outside portions, inserting arc points
    const path = [];
    const n = 3;
    for (let e = 0; e < n; e++) {
      const a = tri[e], b = tri[(e + 1) % n];
      const aIn = distYZ(a, w) < R - 1e-7;
      if (!aIn) path.push({ p: a, arc: false });
      const ts = segCircle(a, b, w, R);
      for (const t of ts) path.push({ p: lerpV(a, b, t), arc: true });
    }
    if (path.length < 3) return [];
    // Insert arc points between consecutive arc nodes that are connected through outside
    const out = [];
    for (let i = 0; i < path.length; i++) {
      const cur = path[i], nxt = path[(i + 1) % path.length];
      out.push(cur.p);
      if (cur.arc && nxt.arc) {
        // arc from cur to nxt is part of boundary only if the midpoint of the arc (short way) is outside the triangle? 
        // Boundary arc is the one outside the triangle interior. Determine by testing midpoint of chord vs triangle: if chord midpoint is inside triangle, the arc bulging... 
        const a0 = Math.atan2(cur.p[2] - w.cz, cur.p[1] - w.cy);
        const a1 = Math.atan2(nxt.p[2] - w.cz, nxt.p[1] - w.cy);
        let da = a1 - a0; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
        const midA = a0 + da / 2;
        const my = w.cy + Math.cos(midA) * R, mz = w.cz + Math.sin(midA) * R;
        // chord midpoint
        const chy = (cur.p[1] + nxt.p[1]) / 2, chz = (cur.p[2] + nxt.p[2]) / 2;
        const chordInsideTri = pointInTriYZ(chy, chz, tri);
        // If chord midpoint is inside the triangle, the region between chord and arc (toward center) is inside triangle -> the outside boundary follows the arc.
        // If chord midpoint is outside triangle, arc between them lies outside triangle -> not boundary.
        if (chordInsideTri && Math.abs(da) > 1e-4) {
          const steps = Math.max(1, Math.ceil(Math.abs(da) / (Math.PI / 7)));
          for (let s = 1; s < steps; s++) {
            const a = a0 + da * s / steps;
            const q = lerpV(cur.p, nxt.p, s / steps); // interpolate attributes
            q[1] = w.cy + Math.cos(a) * R; q[2] = w.cz + Math.sin(a) * R;
            out.push(q);
          }
        }
      }
    }
    return [out];
  }
  function pointInTriYZ(y, z, tri) {
    const s = (p1y, p1z, p2, p3) => (p1y - p3[1]) * (p2[2] - p3[2]) - (p2[1] - p3[1]) * (p1z - p3[2]);
    const d1 = s(y, z, tri[0], tri[1]), d2 = s(y, z, tri[1], tri[2]), d3 = s(y, z, tri[2], tri[0]);
    const neg = d1 < -1e-12 || d2 < -1e-12 || d3 < -1e-12, pos = d1 > 1e-12 || d2 > 1e-12 || d3 > 1e-12;
    return !(neg && pos);
  }

  function fixWheelArches(src, opts = {}) {
    const v = Array.from(src);
    const wheels = findWheels(v);
    const tris = triList(v);
    const owner = tris.map(i => wheelOfVertexSet(v, i, wheels));
    const out = [];
    const stats = { clipped: 0, wheels: wheels.length };
    const MAXE = 0.024;
    const yzLen = (a, b) => Math.hypot(a[1]-b[1], a[2]-b[2]);
    const conflicts = (tri, w) => {
      const cx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3;
      if (Math.sign(cx) !== w.side && Math.abs(cx) > 0.05) return false;
      if (triAreaYZ(tri) < 1e-10) return false;
      const R = w.r + ARCH_GAP;
      const ds = tri.map(p => distYZ(p, w));
      const overlap = ds.some(d => d < R) || containsYZ(tri, w) || [0,1,2].some(e => segCircle(tri[e], tri[(e+1)%3], w, R).length);
      if (!overlap) return false;
      const inSpan = tri.some(p => (w.side > 0 ? p[0] > w.xIn + 0.01 : p[0] < w.xIn - 0.01));
      if (!inSpan) return false;
      const outD = tri.map(p => w.side > 0 ? p[0] - w.xOut : w.xOut - p[0]);
      if (Math.max(...outD) <= -CLEAR) return false;
      return true;
    };
    const sub = (tri, depth, active) => {
      const ws = active.filter(w => conflicts(tri, w));
      if (!ws.length) return [tri];
      // Entirely outside every conflicting arch circle -> keep whole (no subdivision needed)
      const outsideAll = ws.every(w => {
        const R = w.r + ARCH_GAP;
        if (!tri.every(p => distYZ(p, w) >= R - 1e-9)) return false;
        if (containsYZ(tri, w)) return false;
        return ![0,1,2].some(e => segCircle(tri[e], tri[(e+1)%3], w, R).length);
      });
      if (outsideAll) return [tri];
      const cen = [0,1,2].map(k => (tri[0][k] + tri[1][k] + tri[2][k]) / 3);
      const insideAny = ws.some(w => distYZ(cen, w) < w.r + ARCH_GAP);
      const maxE = Math.max(yzLen(tri[0], tri[1]), yzLen(tri[1], tri[2]), yzLen(tri[2], tri[0]));
      if (maxE <= MAXE || depth > 12) return insideAny ? [] : [tri];
      const m01 = lerpV(tri[0], tri[1], 0.5), m12 = lerpV(tri[1], tri[2], 0.5), m20 = lerpV(tri[2], tri[0], 0.5);
      return [[tri[0], m01, m20], [m01, tri[1], m12], [m20, m12, tri[2]], [m01, m12, m20]].flatMap(t => sub(t, depth + 1, ws));
    };
    tris.forEach((i, ti) => {
      const tri0 = [0, 1, 2].map(k => Array.from(v.slice(i + k * 13, i + k * 13 + 13)));
      if (owner[ti]) { out.push(...tri0[0], ...tri0[1], ...tri0[2]); return; }
      const res = sub(tri0, 0, wheels);
      if (!(res.length === 1 && res[0] === tri0)) stats.clipped++;
      for (const t of res) out.push(...t[0], ...t[1], ...t[2]);
    });
    return { data: new Float32Array(out), wheels, stats };
  }
  function area3(t) {
    const u = [t[1][0]-t[0][0], t[1][1]-t[0][1], t[1][2]-t[0][2]], w = [t[2][0]-t[0][0], t[2][1]-t[0][1], t[2][2]-t[0][2]];
    return Math.hypot(u[1]*w[2]-u[2]*w[1], u[2]*w[0]-u[0]*w[2], u[0]*w[1]-u[1]*w[0]) / 2;
  }

  // Ear clipping in the YZ plane (handles concave arc bites).
  function earClip(poly) {
    let pts = poly.slice();
    // drop consecutive duplicates
    pts = pts.filter((p, i) => { const q = pts[(i + 1) % pts.length]; return Math.hypot(p[1]-q[1], p[2]-q[2]) > 1e-7 || Math.abs(p[0]-q[0]) > 1e-7; });
    if (pts.length < 3) return [];
    const area = pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[1] * q[2] - q[1] * p[2]; }, 0);
    if (area < 0) pts.reverse();
    const res = [];
    let guard = 0;
    const cross = (a, b, c) => (b[1]-a[1])*(c[2]-a[2]) - (b[2]-a[2])*(c[1]-a[1]);
    const inTri = (p, a, b, c) => {
      const d1 = cross(a, b, p), d2 = cross(b, c, p), d3 = cross(c, a, p);
      const neg = d1 < -1e-12 || d2 < -1e-12 || d3 < -1e-12, pos = d1 > 1e-12 || d2 > 1e-12 || d3 > 1e-12;
      return !(neg && pos);
    };
    while (pts.length > 3 && guard++ < 500) {
      let clipped = false;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[(i + pts.length - 1) % pts.length], b = pts[i], c = pts[(i + 1) % pts.length];
        if (cross(a, b, c) <= 1e-12) continue;
        let any = false;
        for (let j = 0; j < pts.length; j++) {
          if (j === i || j === (i + pts.length - 1) % pts.length || j === (i + 1) % pts.length) continue;
          if (inTri(pts[j], a, b, c)) { any = true; break; }
        }
        if (any) continue;
        res.push([a, b, c]); pts.splice(i, 1); clipped = true; break;
      }
      if (!clipped) break;
    }
    if (pts.length === 3) res.push([pts[0], pts[1], pts[2]]);
    else if (pts.length > 3) { for (let k = 1; k + 1 < pts.length; k++) res.push([pts[0], pts[k], pts[k+1]]); }
    return res;
  }

  // ---- spoke / lug contrast for solid single-color rims ----
  function addSpokeContrast(data, wheels) {
    const v = Array.from(data);
    const T = triList(v);
    const out = v.slice();
    let added = 0; const touched = [];
    for (const w of wheels) {
      const own = [];
      for (const i of T) {
        const ok = [0,1,2].every(k => { const p = P(v, i, k); const xo = w.side > 0 ? p[0] : -p[0]; return xo <= (w.side > 0 ? w.xmax : -w.xmin) + 0.03 && xo >= (w.side > 0 ? w.xmin : -w.xmax) - 0.012 && Math.hypot(p[1]-w.cy, p[2]-w.cz) <= w.r + 0.006; });
        if (ok) own.push(i);
      }
      const hasDarkDish = own.some(i => Math.abs(v[i+9]-0.05)<0.01 && Math.abs(v[i+10]-0.05)<0.01 && Math.abs(v[i+11]-0.06)<0.01);
      const hasLugs = own.some(i => Math.abs(v[i+9]-0.34)<0.01 && Math.abs(v[i+10]-0.35)<0.01);
      // outer face plane of rim dish: outermost non-tire side-facing wheel triangle
      let dishX = null, dishR = 0, capX = null, capR = 0;
      const sx = w.side;
      for (const i of own) {
        if (Math.abs(v[i+3]) < 0.5) continue;
        const tire = isTireTri(v, i);
        if (tire) continue;
        const xs = [0,1,2].map(k => v[i+k*13]);
        if (!xs.every(x => Math.abs(x - xs[0]) < 1e-5)) continue;
        const x = xs[0];
        let rmax = 0; for (let k=0;k<3;k++){ const p=P(v,i,k); rmax=Math.max(rmax, Math.hypot(p[1]-w.cy, p[2]-w.cz)); }
        const xo = sx*x;
        if (dishX === null || xo > sx*dishX + 1e-6) { dishX = x; dishR = rmax; }
        else if (Math.abs(x - dishX) < 1e-6) dishR = Math.max(dishR, rmax);
      }
      if (hasDarkDish || hasLugs || dishX === null) continue;
      // chrome hub cap?
      for (const i of own) {
        if (Math.abs(v[i+3]) < 0.5) continue;
        const xs = [0,1,2].map(k => v[i+k*13]);
        if (!xs.every(x => Math.abs(x - xs[0]) < 1e-5)) continue;
        if (sx*xs[0] > sx*dishX + 1e-6) { capX = xs[0]; let rmax=0; for (let k=0;k<3;k++){ const p=P(v,i,k); rmax=Math.max(rmax, Math.hypot(p[1]-w.cy,p[2]-w.cz)); } capR = Math.max(capR, rmax); }
      }
      const template = own[0];
      const base = Array.from(v.slice(template, template + 13));
      const nOut = [sx, 0, 0];
      const pushTri = (a, b, c, col) => {
        const tri = sx > 0 ? [a, b, c] : [a, c, b];
        for (const p of tri) {
          const q = base.slice();
          q[0]=p[0]; q[1]=p[1]; q[2]=p[2]; q[3]=nOut[0]; q[4]=0; q[5]=0; q[8]=16; q[9]=col[0]; q[10]=col[1]; q[11]=col[2]; q[12]=2;
          out.push(...q);
        }
        added++;
      };
      const xOutAbs = sx * w.xOut;
      if (capX !== null && sx*capX > xOutAbs - 0.004) {
        // solid chrome cap (police steelie): 5 dark lug dots just proud of the cap
        const xF = capX + sx*0.0025;
        const lugR = capR * 0.62, dot = capR * 0.17;
        for (let k=0;k<5;k++) {
          const a = -Math.PI/2 + k*Math.PI*2/5;
          const cyk = w.cy + Math.sin(a)*lugR, czk = w.cz + Math.cos(a)*lugR;
          for (let s=0;s<6;s++) {
            const b0 = s/6*Math.PI*2, b1 = (s+1)/6*Math.PI*2;
            pushTri([xF, cyk, czk], [xF, cyk + Math.sin(b0)*dot, czk + Math.cos(b0)*dot], [xF, cyk + Math.sin(b1)*dot, czk + Math.cos(b1)*dot], [0.08,0.085,0.095]);
          }
        }
        touched.push(`${w.side}@${w.cz.toFixed(2)} lugs`);
      } else {
        // solid alloy dish: 5 dark spoke slots between hub and rim edge
        const xF = dishX + sx*0.003;
        const rHub = Math.max(capR, dishR*0.30) + dishR*0.06;
        const rOuter = dishR * 0.90;
        const dark = [0.10, 0.105, 0.115];
        for (let k=0;k<5;k++) {
          const a = -Math.PI/2 + k*Math.PI*2/5 + Math.PI/5;
          const ca = Math.cos(a), sa = Math.sin(a);
          const tz = -sa, ty = ca;
          const wHub = dishR*0.11, wTip = dishR*0.20;
          const z0 = w.cz + ca*rHub, y0 = w.cy + sa*rHub;
          const z1 = w.cz + ca*rOuter, y1 = w.cy + sa*rOuter;
          const p0 = [xF, y0 + ty*wHub, z0 + tz*wHub];
          const p1 = [xF, y0 - ty*wHub, z0 - tz*wHub];
          const p2 = [xF, y1 - ty*wTip, z1 - tz*wTip];
          const p3 = [xF, y1 + ty*wTip, z1 + tz*wTip];
          pushTri(p0, p3, p2, dark); pushTri(p0, p2, p1, dark);
        }
        touched.push(`${w.side}@${w.cz.toFixed(2)} spokes`);
      }
    }
    return { data: new Float32Array(out), added, touched };
  }
  function prepareVehicleMesh(src) {
    const fixed = fixWheelArches(src);
    const sp = addSpokeContrast(fixed.data, findWheels(fixed.data));
    return { data: sp.data, wheels: fixed.wheels, spokesAdded: sp.added, touched: sp.touched };
  }

  // Tag wheel vertices with (axleY, axleZ, radius) and expand stride 13 -> 16 (adds aWheelTag vec3: axleY, axleZ, radius).
  function tagWheelVertices(data, yShift) {
    const wheels = findWheels(data);
    const n = data.length / 13;
    const out = new Float32Array(n * 16);
    const triOwner = [];
    for (let i = 0; i < data.length; i += 39) {
      let owner = null;
      for (const w of wheels) {
        let ok = true;
        for (let k = 0; k < 3 && ok; k++) {
          const o = i + k * 13;
          const x = data[o], y = data[o+1], z = data[o+2];
          const xo = w.side > 0 ? x : -x;
          if (xo > (w.side > 0 ? w.xmax : -w.xmin) + 0.03 || xo < (w.side > 0 ? w.xmin : -w.xmax) - 0.012) ok = false;
          if (Math.hypot(y - w.cy, z - w.cz) > w.r + 0.006) ok = false;
        }
        if (ok) { owner = w; break; }
      }
      for (let k = 0; k < 3; k++) {
        const si = i + k * 13, di = (i / 13 + k) * 16;
        for (let c = 0; c < 13; c++) out[di + c] = data[si + c];
        out[di + 1] += yShift;
        if (owner) { out[di + 13] = owner.cy + yShift; out[di + 14] = owner.cz; out[di + 15] = owner.r; }
        else { out[di + 13] = 0; out[di + 14] = 0; out[di + 15] = 0; }
      }

      triOwner.push(owner);
    }
    return { out, wheels };
  }

  return { prepareVehicleMesh, tagWheelVertices, findWheels };
})();
{
  const cache = new Map();
  const wrap = (fn) => function (...args) { const res = fn.apply(this, args); if (!res || !res.data) return res; let fixed = cache.get(res.data); if (!fixed) { fixed = YDTB_WHEEL_FIX.prepareVehicleMesh(res.data).data; cache.set(res.data, fixed); } const out = Object.assign({}, res); out.data = fixed; out.tris = fixed.length / 39; return out; };
  if (typeof buildCabSafeMax === 'function') { const w = wrap(buildCabSafeMax); buildCabSafeMax = w; if (typeof globalThis !== 'undefined') globalThis.buildCabSafeMax = w; }
  if (typeof buildPickupSafeMax === 'function') { const w = wrap(buildPickupSafeMax); buildPickupSafeMax = w; if (typeof globalThis !== 'undefined') globalThis.buildPickupSafeMax = w; }
  if (typeof buildBusSafeMax === 'function') { const w = wrap(buildBusSafeMax); buildBusSafeMax = w; if (typeof globalThis !== 'undefined') globalThis.buildBusSafeMax = w; }
  if (typeof buildSedanSafeMax === 'function') { const w = wrap(buildSedanSafeMax); buildSedanSafeMax = w; if (typeof globalThis !== 'undefined') globalThis.buildSedanSafeMax = w; }
  if (typeof buildDeliveryVanSafeMax === 'function') { const w = wrap(buildDeliveryVanSafeMax); buildDeliveryVanSafeMax = w; if (typeof globalThis !== 'undefined') globalThis.buildDeliveryVanSafeMax = w; }
  if (typeof buildSportsCarSafeMax === 'function') { const w = wrap(buildSportsCarSafeMax); buildSportsCarSafeMax = w; if (typeof globalThis !== 'undefined') globalThis.buildSportsCarSafeMax = w; }
  if (typeof buildTruckBoatSafeMax === 'function') { const w = wrap(buildTruckBoatSafeMax); buildTruckBoatSafeMax = w; if (typeof globalThis !== 'undefined') globalThis.buildTruckBoatSafeMax = w; }
  if (typeof buildFireTruckSafeMax === 'function') { const w = wrap(buildFireTruckSafeMax); buildFireTruckSafeMax = w; if (typeof globalThis !== 'undefined') globalThis.buildFireTruckSafeMax = w; }
  if (typeof buildIceCreamTruckSafeMax === 'function') { const w = wrap(buildIceCreamTruckSafeMax); buildIceCreamTruckSafeMax = w; if (typeof globalThis !== 'undefined') globalThis.buildIceCreamTruckSafeMax = w; }
  if (typeof buildMuscleCarSafeMax === 'function') { const w = wrap(buildMuscleCarSafeMax); buildMuscleCarSafeMax = w; if (typeof globalThis !== 'undefined') globalThis.buildMuscleCarSafeMax = w; }
  if (typeof buildAmbulanceSafeMax === 'function') { const w = wrap(buildAmbulanceSafeMax); buildAmbulanceSafeMax = w; if (typeof globalThis !== 'undefined') globalThis.buildAmbulanceSafeMax = w; }
  if (typeof buildTruckJetSkiSafeMax === 'function') { const w = wrap(buildTruckJetSkiSafeMax); buildTruckJetSkiSafeMax = w; if (typeof globalThis !== 'undefined') globalThis.buildTruckJetSkiSafeMax = w; }
  if (typeof buildGarbageTruckSafeMax === 'function') { const w = wrap(buildGarbageTruckSafeMax); buildGarbageTruckSafeMax = w; if (typeof globalThis !== 'undefined') globalThis.buildGarbageTruckSafeMax = w; }
  if (typeof buildFoodTruckSafeMax === 'function') { const w = wrap(buildFoodTruckSafeMax); buildFoodTruckSafeMax = w; if (typeof globalThis !== 'undefined') globalThis.buildFoodTruckSafeMax = w; }
  if (typeof buildSuvSafeMax === 'function') { const w = wrap(buildSuvSafeMax); buildSuvSafeMax = w; if (typeof globalThis !== 'undefined') globalThis.buildSuvSafeMax = w; }
  if (typeof buildStretchLimoSafeMax === 'function') { const w = wrap(buildStretchLimoSafeMax); buildStretchLimoSafeMax = w; if (typeof globalThis !== 'undefined') globalThis.buildStretchLimoSafeMax = w; }
  if (typeof buildMailTruckSafeMax === 'function') { const w = wrap(buildMailTruckSafeMax); buildMailTruckSafeMax = w; if (typeof globalThis !== 'undefined') globalThis.buildMailTruckSafeMax = w; }
  if (typeof buildConcreteMixerSafeMax === 'function') { const w = wrap(buildConcreteMixerSafeMax); buildConcreteMixerSafeMax = w; if (typeof globalThis !== 'undefined') globalThis.buildConcreteMixerSafeMax = w; }
  if (typeof buildCamperVanSafeMax === 'function') { const w = wrap(buildCamperVanSafeMax); buildCamperVanSafeMax = w; if (typeof globalThis !== 'undefined') globalThis.buildCamperVanSafeMax = w; }
  if (typeof buildHatchbackSafeMax === 'function') { const w = wrap(buildHatchbackSafeMax); buildHatchbackSafeMax = w; if (typeof globalThis !== 'undefined') globalThis.buildHatchbackSafeMax = w; }
  if (typeof buildTowTruckSafeMax === 'function') { const w = wrap(buildTowTruckSafeMax); buildTowTruckSafeMax = w; if (typeof globalThis !== 'undefined') globalThis.buildTowTruckSafeMax = w; }
  if (typeof buildBeaterSedanSafeMax === 'function') { const w = wrap(buildBeaterSedanSafeMax); buildBeaterSedanSafeMax = w; if (typeof globalThis !== 'undefined') globalThis.buildBeaterSedanSafeMax = w; }
}

const _STREET_FLEET_SPEC = [
  // Live 6 (audited)
  { id: "cab",          name: "Yellow Cab",             fn: () => buildCabSafeMax(),            paintable: false, halfLen: 1.23, front: 1.23, rear: -1.22, hx: 0.36, tx: 0.36, beamLen: 3.80, tailLen: 1.70, nearHW: 0.24, farHW: 1.02, tailNear: 0.28, tailFar: 0.62 },
  { id: "sedan",        name: "Commuter Sedan",         fn: (p) => buildSedanSafeMax(p),        paintable: true,  palette: "civilian", halfLen: 1.22, front: 1.22, rear: -1.21, hx: 0.34, tx: 0.36, beamLen: 3.70, tailLen: 1.65, nearHW: 0.23, farHW: 0.98, tailNear: 0.27, tailFar: 0.58 },
  { id: "pickup",       name: "Pickup Truck",           fn: (p) => buildPickupSafeMax(p),       paintable: true,  palette: "civilian", halfLen: 1.40, front: 1.31, rear: -1.40, hx: 0.38, tx: 0.40, beamLen: 3.90, tailLen: 1.75, nearHW: 0.25, farHW: 1.05, tailNear: 0.30, tailFar: 0.64 },
  { id: "van",          name: "Box Delivery Van",       fn: (p) => buildDeliveryVanSafeMax(p),  paintable: true,  palette: "vanFleet", halfLen: 1.58, front: 1.51, rear: -1.58, hx: 0.38, tx: 0.42, beamLen: 3.85, tailLen: 1.75, nearHW: 0.25, farHW: 1.05, tailNear: 0.30, tailFar: 0.66 },
  { id: "bus",          name: "NYC City Bus",           fn: () => buildBusSafeMax(),            paintable: false, halfLen: 2.27, front: 2.27, rear: -2.25, hx: 0.46, tx: 0.49, beamLen: 4.20, tailLen: 1.90, nearHW: 0.28, farHW: 1.15, tailNear: 0.34, tailFar: 0.74 },
  { id: "sport",        name: "Sports Car",             fn: (p) => buildSportsCarSafeMax(p),    paintable: true,  palette: "sport",    halfLen: 1.36, front: 1.34, rear: -1.36, hx: 0.40, tx: 0.40, beamLen: 3.55, tailLen: 1.60, nearHW: 0.22, farHW: 0.94, tailNear: 0.26, tailFar: 0.56 },
  // Batch 1
  { id: "boat_truck",   name: "Truck Towing a Boat",    fn: (p) => buildTruckBoatSafeMax(p),    paintable: true,  palette: "civilian", halfLen: 3.05, front: 3.05, rear: -3.05, hx: 0.44, tx: 0.42, beamLen: 4.00, tailLen: 1.75, nearHW: 0.26, farHW: 1.08, tailNear: 0.28, tailFar: 0.64 },
  { id: "fire_truck",   name: "NYC Fire Truck",         fn: () => buildFireTruckSafeMax(),      paintable: false, halfLen: 2.12, front: 2.12, rear: -2.12, hx: 0.48, tx: 0.48, beamLen: 4.25, tailLen: 1.90, nearHW: 0.28, farHW: 1.16, tailNear: 0.34, tailFar: 0.74 },
  { id: "ice_cream",    name: "Ice Cream Truck",        fn: () => buildIceCreamTruckSafeMax(),  paintable: false, halfLen: 1.85, front: 1.85, rear: -1.85, hx: 0.44, tx: 0.46, beamLen: 3.90, tailLen: 1.75, nearHW: 0.26, farHW: 1.08, tailNear: 0.30, tailFar: 0.68 },
  { id: "muscle",       name: "Classic Muscle Car",     fn: (p) => buildMuscleCarSafeMax(p),    paintable: true,  palette: "muscle",   halfLen: 1.41, front: 1.41, rear: -1.41, hx: 0.42, tx: 0.42, beamLen: 3.70, tailLen: 1.65, nearHW: 0.24, farHW: 1.00, tailNear: 0.28, tailFar: 0.60 },
  { id: "ambulance",    name: "NYC Ambulance",          fn: () => buildAmbulanceSafeMax(),      paintable: false, halfLen: 2.19, front: 2.19, rear: -2.19, hx: 0.45, tx: 0.48, beamLen: 4.10, tailLen: 1.85, nearHW: 0.27, farHW: 1.12, tailNear: 0.32, tailFar: 0.72 },
  // Batch 2
  { id: "jetski_truck", name: "Truck Towing a Jet Ski", fn: (p) => buildTruckJetSkiSafeMax(p),  paintable: true,  palette: "civilian", halfLen: 2.61, front: 2.61, rear: -2.61, hx: 0.44, tx: 0.40, beamLen: 4.00, tailLen: 1.70, nearHW: 0.26, farHW: 1.08, tailNear: 0.28, tailFar: 0.62 },
  { id: "garbage",      name: "NYC Garbage Truck",      fn: () => buildGarbageTruckSafeMax(),   paintable: false, halfLen: 2.34, front: 2.34, rear: -2.34, hx: 0.50, tx: 0.52, beamLen: 4.20, tailLen: 1.90, nearHW: 0.28, farHW: 1.16, tailNear: 0.34, tailFar: 0.74 },
  { id: "food_truck",   name: "Food/Taco Truck",        fn: () => buildFoodTruckSafeMax(),      paintable: false, halfLen: 1.91, front: 1.91, rear: -1.91, hx: 0.45, tx: 0.46, beamLen: 3.90, tailLen: 1.75, nearHW: 0.26, farHW: 1.08, tailNear: 0.30, tailFar: 0.68 },
  { id: "suv",          name: "Urban SUV 4x4",          fn: (p) => buildSuvSafeMax(p),          paintable: true,  palette: "civilian", halfLen: 2.01, front: 2.01, rear: -2.01, hx: 0.46, tx: 0.46, beamLen: 4.00, tailLen: 1.80, nearHW: 0.26, farHW: 1.10, tailNear: 0.31, tailFar: 0.68 },
  { id: "limo",         name: "Stretch Limousine",      fn: (p) => buildStretchLimoSafeMax(p),  paintable: true,  palette: "limo",     halfLen: 2.28, front: 2.28, rear: -2.28, hx: 0.42, tx: 0.44, beamLen: 3.90, tailLen: 1.75, nearHW: 0.25, farHW: 1.06, tailNear: 0.30, tailFar: 0.64 },
  // Batch 3
  { id: "mail_truck",   name: "Postal Mail Truck",      fn: () => buildMailTruckSafeMax(),      paintable: false, halfLen: 1.83, front: 1.83, rear: -1.83, hx: 0.42, tx: 0.44, beamLen: 3.85, tailLen: 1.75, nearHW: 0.25, farHW: 1.05, tailNear: 0.30, tailFar: 0.66 },
  { id: "mixer",        name: "Concrete Mixer",         fn: () => buildConcreteMixerSafeMax(),  paintable: false, halfLen: 2.46, front: 2.46, rear: -2.46, hx: 0.48, tx: 0.50, beamLen: 4.20, tailLen: 1.90, nearHW: 0.28, farHW: 1.16, tailNear: 0.34, tailFar: 0.74 },
  { id: "camper",       name: "Vintage Camper Van",     fn: (p) => buildCamperVanSafeMax(p),    paintable: true,  palette: "camper",   halfLen: 1.88, front: 1.88, rear: -1.88, hx: 0.44, tx: 0.44, beamLen: 3.85, tailLen: 1.75, nearHW: 0.25, farHW: 1.05, tailNear: 0.30, tailFar: 0.66 },
  { id: "hatchback",    name: "City Hatchback",         fn: (p) => buildHatchbackSafeMax(p),    paintable: true,  palette: "civilian", halfLen: 1.71, front: 1.71, rear: -1.71, hx: 0.42, tx: 0.42, beamLen: 3.70, tailLen: 1.65, nearHW: 0.24, farHW: 1.00, tailNear: 0.28, tailFar: 0.60 },
  { id: "tow_truck",    name: "Flatbed Tow Truck",      fn: (p) => buildTowTruckSafeMax(p),     paintable: true,  palette: "tow",      halfLen: 2.80, front: 2.80, rear: -2.80, hx: 0.46, tx: 0.48, beamLen: 4.10, tailLen: 1.85, nearHW: 0.27, farHW: 1.12, tailNear: 0.32, tailFar: 0.72 },
  // Variant
  { id: "beater",       name: "Beat-Up Commuter Sedan", fn: (p) => buildBeaterSedanSafeMax(p),  paintable: true,  palette: "beater",   halfLen: 1.26, front: 1.22, rear: -1.26, hx: 0.34, tx: 0.36, beamLen: 3.60, tailLen: 1.60, nearHW: 0.23, farHW: 0.96, tailNear: 0.27, tailFar: 0.58 },
  // Vehicle #23
  { id: "police_car",   name: "NYC Police Car",         fn: () => buildPoliceCarSafeMax(),      paintable: false, halfLen: 1.35, front: 1.35, rear: -1.25, hx: 0.38, tx: 0.40, beamLen: 3.75, tailLen: 1.65, nearHW: 0.24, farHW: 1.00, tailNear: 0.28, tailFar: 0.60 },
];

// v130cp8: street-vehicle scale vs across-the-street storefront door.
// Door reference doorH = 1.82 (sidewalk yWalk up to the top of the wooden door panel at yWalk + 1.82).
// Sedan roof = 1.075 -> target 0.68 * 1.82 = 1.2376 -> scale 1.151.
const _STREET_CAR_SCALE = 1.15;
const _STREET_SPEED_MULT = {
  cab: 1.02, sedan: 1.00, pickup: 0.96, van: 0.714, bus: 0.714, sport: 1.25,
  boat_truck: 0.714, fire_truck: 0.95, ice_cream: 0.714, muscle: 1.15, ambulance: 1.08,
  jetski_truck: 0.714, garbage: 0.714, food_truck: 0.714, suv: 1.00, limo: 0.86,
  mail_truck: 0.86, mixer: 0.714, camper: 0.86, hatchback: 1.00, tow_truck: 0.714,
  beater: 0.92, police_car: 1.05,
};
for (const sp of _STREET_FLEET_SPEC) {
  sp.speedMult = _STREET_SPEED_MULT[sp.id] != null ? _STREET_SPEED_MULT[sp.id] : 1.0;
  // Scale spacing extents with the render scale so anti-clipping & following stay correct.
  sp.halfLen *= _STREET_CAR_SCALE;
  sp.front *= _STREET_CAR_SCALE;
  sp.rear *= _STREET_CAR_SCALE;
}

const _STREET_FLEET_LOCAL = new Array(_STREET_FLEET_SPEC.length);
function buildFleetModelMesh(modelIdx) {
  if (_STREET_FLEET_LOCAL[modelIdx]) return _STREET_FLEET_LOCAL[modelIdx];
  const spec = _STREET_FLEET_SPEC[modelIdx] || _STREET_FLEET_SPEC[0];
  const STREET_Y = -2.65;
  let data;
  if (spec.paintable) {
    // Exact paint-diff tagging: compare two probe paints so ONLY painted body vertices get style=5!
    const a = spec.fn([0.60, 0.60, 0.60]).data;
    const b = spec.fn([0.30, 0.30, 0.30]).data;
    data = new Float32Array(a.length);
    for (let i = 0; i < a.length; i += 13) {
      for (let k = 0; k < 13; k++) data[i + k] = a[i + k];
      if (a[i + 8] === 16) {
        const dr = a[i + 9] - b[i + 9];
        const dg = a[i + 10] - b[i + 10];
        const db = a[i + 11] - b[i + 11];
        if (Math.abs(dr) + Math.abs(dg) + Math.abs(db) > 0.04) {
          const slope = Math.max(0.55, Math.min(1.25, ((dr + dg + db) / 3) / 0.30));
          data[i + 9] = slope;
          data[i + 10] = slope;
          data[i + 11] = slope;
          data[i + 12] = 5; // MAT 16 style=5 -> multiplied by uCarPaint in fragment shader
        }
      }
    }
  } else {
    const src = spec.fn().data;
    data = new Float32Array(src.length);
    for (let i = 0; i < src.length; i += 13) {
      for (let k = 0; k < 13; k++) data[i + k] = src[i + k];
    }
  }
  // v130cp8: uniform street-vehicle scale-up (door-relative). Applied before wheel tagging so axle + radius scale too.
  if (_STREET_CAR_SCALE !== 1) {
    for (let i = 0; i < data.length; i += 13) { data[i] *= _STREET_CAR_SCALE; data[i + 1] *= _STREET_CAR_SCALE; data[i + 2] *= _STREET_CAR_SCALE; }
  }
  // GPU wheel spin: expand to 16 floats/vertex, append aWheelTag (axleY, axleZ, radius); applies STREET_Y.
  data = YDTB_WHEEL_FIX.tagWheelVertices(data, STREET_Y).out;
  _STREET_FLEET_LOCAL[modelIdx] = data;
  // Exact empirical geometry bounds in final scaled space (for flush lens anchoring & uCarLights)
  let minZ = Infinity, maxZ = -Infinity, maxAbsX = 0;
  const lySpec = _FLEET_LIGHT_Y[spec.id] || [0.50, 0.54];
  const hyScaled = lySpec[0] * _STREET_CAR_SCALE;
  const tyScaled = lySpec[1] * _STREET_CAR_SCALE;
  for (let i = 0; i < data.length; i += 16) {
    const vx = Math.abs(data[i]);
    const vz = data[i + 2];
    if (vz < minZ) minZ = vz;
    if (vz > maxZ) maxZ = vz;
    if (vx > maxAbsX) maxAbsX = vx;
  }
  let frontFaceZ = -Infinity, rearFaceZ = Infinity;
  let frontMaxX = 0, rearMaxX = 0;
  for (let i = 0; i < data.length; i += 16) {
    const vx = Math.abs(data[i]);
    const vy = data[i + 1] - STREET_Y;
    const vz = data[i + 2];
    if (vy >= Math.max(0.18, hyScaled - 0.32) && vy <= hyScaled + 0.32 && vz >= maxZ - 0.28) {
      if (vz > frontFaceZ) frontFaceZ = vz;
      if (vx > frontMaxX) frontMaxX = vx;
    }
    if (vy >= Math.max(0.18, tyScaled - 0.32) && vy <= tyScaled + 0.32 && vz <= minZ + 0.28) {
      if (vz < rearFaceZ) rearFaceZ = vz;
      if (vx > rearMaxX) rearMaxX = vx;
    }
  }
  if (!isFinite(frontFaceZ)) frontFaceZ = maxZ;
  if (!isFinite(rearFaceZ)) rearFaceZ = minZ;
  const hxScaled = Math.min(spec.hx * _STREET_CAR_SCALE, Math.max(0.28, (frontMaxX || maxAbsX) - 0.14));
  const txScaled = Math.min(spec.tx * _STREET_CAR_SCALE, Math.max(0.28, (rearMaxX || maxAbsX) - 0.14));
  _STREET_FLEET_BOUNDS[modelIdx] = {
    id: spec.id,
    minZ, maxZ,
    frontFaceZ, rearFaceZ,
    halfW: Math.max(0.55, maxAbsX),
    hx: hxScaled, tx: txScaled,
    hy: hyScaled, ty: tyScaled,
  };
  return data;
}
const _STREET_FLEET_BOUNDS = new Array(_STREET_FLEET_SPEC.length);
function getFleetLightBounds(modelIdx) {
  if (!_STREET_FLEET_BOUNDS[modelIdx]) buildFleetModelMesh(modelIdx);
  return _STREET_FLEET_BOUNDS[modelIdx];
}

const _FLEET_LIGHT_Y = {
  cab: [0.46, 0.49], sedan: [0.45, 0.48], beater: [0.45, 0.48], police_car: [0.46, 0.49],
  sport: [0.43, 0.48], muscle: [0.43, 0.47], hatchback: [0.46, 0.50], limo: [0.50, 0.52],
  pickup: [0.51, 0.62], van: [0.54, 0.57], suv: [0.66, 0.72], camper: [0.52, 0.56],
  ice_cream: [0.50, 0.58], food_truck: [0.50, 0.58], mail_truck: [0.56, 0.54], ambulance: [0.55, 0.66],
  boat_truck: [0.54, 0.40], jetski_truck: [0.54, 0.40], tow_truck: [0.56, 0.54],
  bus: [0.60, 0.64], fire_truck: [0.76, 0.70], garbage: [0.74, 0.76], mixer: [0.76, 0.62],
};

function buildFleetLightMesh(modelIdx) {
  const b = getFleetLightBounds(modelIdx);
  const m = new MeshBuilder();
  const STREET_Y = -2.65;

  // Coordinates are already in FINAL scaled model space (zero second _STREET_CAR_SCALE pass!).
  // Headlight/taillight halos sit 0.018 m proud of the exact empirical front/rear mesh face.
  const zFront = b.frontFaceZ;
  const zRear = b.rearFaceZ;
  const hy = b.hy + STREET_Y;
  const ty = b.ty + STREET_Y;
  const yFloor = STREET_Y + 0.06;

  // Soft additive colors (MAT 10: vExtra.w - 2.0 = peak alpha; < 2.70 stays night/low-vis only)
  const beamHorizCol = [1.00, 0.93, 0.75, 2.14];
  const beamVertCol  = [1.00, 0.93, 0.75, 2.12];
  const lensHaloCol  = [1.00, 0.95, 0.80, 2.58];
  const tailHaloCol  = [1.00, 0.12, 0.07, 2.62];

  // Short, subtle, ultra-soft volumetric air beam right at the headlight lens (ZERO floor-cone polygons!)
  const airLen = Math.max(1.85, Math.min(2.65, (b.hy - 0.05) / 0.24));

  for (const sx of [-1, 1]) {
    const cx = sx * b.hx;
    const zLens = zFront + 0.014;
    const zTip = zLens + airLen;
    // cp20: level the air-beam pitch so it projects forward ahead of the lens instead of diving into the asphalt at the bumper
    const yTip = Math.max(yFloor, hy - airLen * 0.045);
    const spread = sx * 0.14;

    // A1. Subtle angled 3D volumetric headlight air beam — horizontal feathered ribbon (2 tris)
    m.addQuad(
      [cx - 0.14, hy, zLens],
      [cx + 0.14, hy, zLens],
      [cx + spread + 0.54, yTip, zTip],
      [cx + spread - 0.54, yTip, zTip],
      [0, 0], [1, 0], [1, 1], [0, 1],
      10, beamHorizCol, [0, 1, 0]
    );

    // A2. Subtle angled 3D volumetric headlight air beam — vertical side-profile feathered ribbon (2 tris)
    m.addQuad(
      [cx, hy - 0.10, zLens],
      [cx, hy + 0.10, zLens],
      [cx + spread * 0.80, yTip + 0.44, zTip],
      [cx + spread * 0.80, yTip - 0.04, zTip],
      [0, 0], [1, 0], [1, 1], [0, 1],
      10, beamVertCol, [sx, 0, 0]
    );

    // A3. Warm-white headlight lens emissive halo flush on the actual front housing (2 tris)
    const zHalo = zFront + 0.018;
    m.addQuad(
      [cx - 0.23, hy - 0.13, zHalo],
      [cx + 0.23, hy - 0.13, zHalo],
      [cx + 0.23, hy + 0.27, zHalo],
      [cx - 0.23, hy + 0.27, zHalo],
      [0, 0], [1, 0], [1, 1], [0, 1],
      10, lensHaloCol, [0, 0, 1]
    );

    // C1. Crimson taillight lens emissive halo flush on the actual rear housing (2 tris)
    const tx = sx * b.tx;
    const zTailHalo = zRear - 0.018;
    m.addQuad(
      [tx - 0.23, ty - 0.13, zTailHalo],
      [tx + 0.23, ty - 0.13, zTailHalo],
      [tx + 0.23, ty + 0.27, zTailHalo],
      [tx - 0.23, ty + 0.27, zTailHalo],
      [0, 0], [1, 0], [1, 1], [0, 1],
      10, tailHaloCol, [0, 0, -1]
    );
  }
  return m.toFloat32();
}

// Fisher-Yates shuffled-bag spawner (all 23 models, no back-to-back repeats across bag boundaries)
let _fleetBag = [];
let _fleetLastDrawn = -1;
function drawNextFleetModel() {
  if (_fleetBag.length === 0) {
    _fleetBag = [];
    for (let i = 0; i < _STREET_FLEET_SPEC.length; i++) _fleetBag.push(i);
    for (let i = _fleetBag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = _fleetBag[i]; _fleetBag[i] = _fleetBag[j]; _fleetBag[j] = tmp;
    }
    // Avoid back-to-back repeat across bag boundary (pop takes from end)
    if (_fleetBag.length > 1 && _fleetBag[_fleetBag.length - 1] === _fleetLastDrawn) {
      const swapIdx = Math.floor(Math.random() * (_fleetBag.length - 1));
      const tmp = _fleetBag[_fleetBag.length - 1];
      _fleetBag[_fleetBag.length - 1] = _fleetBag[swapIdx];
      _fleetBag[swapIdx] = tmp;
    }
  }
  const idx = _fleetBag.pop();
  _fleetLastDrawn = idx;
  return idx;
}

function pickFleetPaint(modelIdx) {
  const spec = _STREET_FLEET_SPEC[modelIdx];
  if (!spec || !spec.paintable) return [1.0, 1.0, 1.0];
  const pal = _CAR_PALETTES[spec.palette] || _CAR_PALETTES.civilian;
  const base = pal[Math.floor(Math.random() * pal.length)];
  // Subtle +/-4% organic variation so two same-palette cars feel distinct
  const jitter = () => (Math.random() - 0.5) * 0.04;
  return [
    Math.max(0.06, Math.min(0.98, base[0] + jitter())),
    Math.max(0.06, Math.min(0.98, base[1] + jitter())),
    Math.max(0.06, Math.min(0.98, base[2] + jitter())),
  ];
}

// 6 lean active street slots (3 on +Z lane x=7.85, 3 on -Z lane x=10.15) — identical draw-call budget
const _STREET_SLOTS = [
  { laneX: 7.85,  dir:  1, speed: 4.2, z: -18.0, modelIdx: 0, paint: [1, 1, 1] },
  { laneX: 7.85,  dir:  1, speed: 4.2, z:   8.0, modelIdx: 1, paint: [1, 1, 1] },
  { laneX: 7.85,  dir:  1, speed: 4.2, z:  34.0, modelIdx: 2, paint: [1, 1, 1] },
  { laneX: 10.15, dir: -1, speed: 4.7, z: -12.0, modelIdx: 3, paint: [1, 1, 1] },
  { laneX: 10.15, dir: -1, speed: 4.7, z:  14.0, modelIdx: 4, paint: [1, 1, 1] },
  { laneX: 10.15, dir: -1, speed: 4.7, z:  40.0, modelIdx: 5, paint: [1, 1, 1] },
];
// v130cp8: per-vehicle speed profiles. slot.baseSpeed = lane cruising speed of a 1.00x car.
const _STREET_SPEED_SCALE = 5.63 / 4.45; // v130cp11: regular-car lane average ~5.63 m/s (~12.6 mph); lanes 4.2 and 4.7
function _streetSpeedMultFor(s) {
  const spec = _STREET_FLEET_SPEC[s.modelIdx] || _STREET_FLEET_SPEC[0];
  if (spec.id === "police_car" && s.policeLightsOn) return 1.44; // v130cp11: lights on, +15% over sports car
  return spec.speedMult != null ? spec.speedMult : 1.0;
}
function _streetAssignModel(s, mIdx, policeOverride) {
  s._bdPass = 0; s._nudgeX = 0; s._yawOff = 0;
  s.modelIdx = mIdx;
  s.paint = pickFleetPaint(mIdx);
  const spec = _STREET_FLEET_SPEC[mIdx];
  if (spec && spec.id === "police_car") {
    // 25% of normal-traffic police cars run lights; events may force via override.
    s.policeLightsOn = (typeof policeOverride === "boolean") ? policeOverride : (Math.random() < 0.25);
  } else {
    s.policeLightsOn = false;
  }
  s.speedMult = _streetSpeedMultFor(s);
  s.targetSpeed = s.baseSpeed * s.speedMult;
  s.speed = s.targetSpeed;
  s.blockedRatio = 1;
}
for (let i = 0; i < _STREET_SLOTS.length; i++) {
  const sl = _STREET_SLOTS[i];
  sl.baseSpeed = sl.speed * _STREET_SPEED_SCALE; // v130cp9: +25% overall street speed (user t2451u)
  sl.wheelDist = 0;
  _streetAssignModel(sl, drawNextFleetModel());
}

const _STREET_CAR_POSE_X = new Float32Array(_STREET_SLOTS.length);
const _STREET_CAR_POSE_Z = new Float32Array(_STREET_SLOTS.length);
const _STREET_CAR_POSE_YAW = new Float32Array(_STREET_SLOTS.length);
const _STREET_CAR_MODEL_IDX = new Int32Array(_STREET_SLOTS.length);
const _STREET_CAR_PAINT = new Float32Array(_STREET_SLOTS.length * 3);

let _streetLastNow = null;
let _streetTestFreeze = false;

function _enforceLaneClearance(slotIdx) {
  const s = _STREET_SLOTS[slotIdx];
  const hlS = _STREET_FLEET_SPEC[s.modelIdx].halfLen;
  const minGap = 5.5; // bumper-to-bumper safety margin even for 6.1m Boat Truck
  for (let j = 0; j < _STREET_SLOTS.length; j++) {
    if (j === slotIdx) continue;
    const o = _STREET_SLOTS[j];
    if (o.dir !== s.dir || o.active === false) continue;
    const hlO = _STREET_FLEET_SPEC[o.modelIdx].halfLen;
    const req = hlS + hlO + minGap;
    if (s.dir > 0) {
      // Spawning at low Z moving +Z: stay behind any car near spawn edge
      if (o.z - s.z < req && o.z >= s.z - req) {
        s.z = Math.min(s.z, o.z - req);
      }
    } else {
      // Spawning at high Z moving -Z: stay behind any car near spawn edge
      if (s.z - o.z < req && s.z >= o.z - req) {
        s.z = Math.max(s.z, o.z + req);
      }
    }
  }
}

function _syncSlotPoseBuffers() {
  for (let i = 0; i < _STREET_SLOTS.length; i++) {
    const s = _STREET_SLOTS[i];
    _STREET_CAR_POSE_X[i] = s.laneX + (s._nudgeX || 0);
    _STREET_CAR_POSE_Z[i] = s.z;
    _STREET_CAR_POSE_YAW[i] = (s.dir < 0 ? Math.PI : 0) + (s._yawOff || 0);
    _STREET_CAR_MODEL_IDX[i] = s.modelIdx;
    _STREET_CAR_PAINT[i * 3] = s.paint[0];
    _STREET_CAR_PAINT[i * 3 + 1] = s.paint[1];
    _STREET_CAR_PAINT[i * 3 + 2] = s.paint[2];
  }
}
_syncSlotPoseBuffers();

function getStreetCarCount() { return _STREET_SLOTS.length; }
function getFleetModelCount() { return _STREET_FLEET_SPEC.length; }
function getFleetNames() { return _STREET_FLEET_SPEC.map(s => s.name); }
function buildStreetCarLocalMesh(modelIdx) { return buildFleetModelMesh(modelIdx); }
function buildStreetCarLightLocalMesh(modelIdx) { return buildFleetLightMesh(modelIdx); }


// ===== v130cp17: Event 4 breakdown — lane block, queue, oncoming-gap S-curve go-around =====
// Measured mesh half-extents (world metres, 1.15 scale baked) per fleet model.
const _BD_MESH_HL = [1.410, 1.398, 1.610, 1.817, 2.608, 1.566, 3.506, 2.432, 2.122, 1.617, 2.519, 2.997, 2.686, 2.192, 2.308, 2.622, 2.107, 2.828, 2.156, 1.971, 3.222, 1.452, 1.547];
const _BD_MESH_HW = [0.707, 0.690, 0.713, 0.805, 0.920, 0.851, 0.874, 0.920, 1.058, 0.897, 0.897, 0.874, 0.989, 1.196, 0.966, 0.874, 0.897, 0.978, 0.920, 0.920, 0.943, 0.690, 0.690];
const _BD_PASS_LANE_X = 7.85;     // opposite (+Z) lane centre
const _BD_BLOCK_LANE_X = 10.15;   // blocked (-Z) lane centre
let _bdHoldZone = null;           // keeps the corridor alive until every passing car has merged back
function _bdHL(s) { return _BD_MESH_HL[s.modelIdx] || 1.6; }
function _bdHW(s) { return _BD_MESH_HW[s.modelIdx] || 0.9; }
function _bdSmooth(t) { t = t < 0 ? 0 : (t > 1 ? 1 : t); return t * t * (3 - 2 * t); }

// Lateral offset (relative to blocked lane centre) and heading for a -Z car whose centre is at z.
function _bdPathAt(z, P) {
  const span = P.shiftLen;
  let lat = 0, dlat = 0; // dlat = d(offset)/dz
  const full = _BD_PASS_LANE_X - _BD_BLOCK_LANE_X;
  if (z >= P.zOutStart) { lat = 0; dlat = 0; }
  else if (z > P.zOutEnd) {
    const u = (P.zOutStart - z) / span;
    lat = full * _bdSmooth(u);
    dlat = full * (6 * u * (1 - u)) * (-1 / span);
  } else if (z >= P.zBackStart) { lat = full; dlat = 0; }
  else if (z > P.zBackEnd) {
    const u = (P.zBackStart - z) / span;
    lat = full * (1 - _bdSmooth(u));
    dlat = -full * (6 * u * (1 - u)) * (-1 / span);
  } else { lat = 0; dlat = 0; }
  // Travel direction is -Z: velocity ~ (dlat * dz, dz) with dz < 0. Heading yaw = atan2(vx, vz).
  const yaw = Math.atan2(-dlat, -1);
  return { lat, yaw };
}

function _bdPlan(zone) {
  const rear = zone.z + zone.halfLen;    // +Z end (traffic approaches from here)
  const front = zone.z - zone.halfLen;   // -Z end
  const shiftLen = 10.5;
  const zOutEnd = rear + 3.9;
  const zOutStart = zOutEnd + shiftLen;
  const zBackStart = front - 3.9;
  const zBackEnd = zBackStart - shiftLen;
  return { rear, front, shiftLen, zOutEnd, zOutStart, zBackStart, zBackEnd };
}

function _bdTrafficStep(slots, dt, zoneNow) {
  if (zoneNow) _bdHoldZone = zoneNow;
  let anyPassing = false;
  for (let i = 0; i < slots.length; i++) if (slots[i]._bdPass === 1) anyPassing = true;
  const zone = zoneNow || (anyPassing ? _bdHoldZone : null);
  if (!zoneNow && !anyPassing) _bdHoldZone = null;

  // Relax lateral offsets when nothing is going on.
  if (!zone) {
    for (let i = 0; i < slots.length; i++) {
      const s = slots[i];
      if (s._bdPass === 1) s._bdPass = 2;
      if (s._nudgeX) { s._nudgeX *= Math.max(0, 1 - 4 * dt); if (Math.abs(s._nudgeX) < 0.005) s._nudgeX = 0; }
      if (s._yawOff) { s._yawOff *= Math.max(0, 1 - 4 * dt); if (Math.abs(s._yawOff) < 0.002) s._yawOff = 0; }
    }
    return;
  }
  const P = _bdPlan(zone);
  const blocking = zone.mode !== "depart";

  // Classify blocked-lane (-Z) cars.
  const behind = [];
  for (let i = 0; i < slots.length; i++) {
    const s = slots[i];
    if (s.active === false || s.dir >= 0) continue;
    if (s._bdPass == null) s._bdPass = 0;
    const hl = _bdHL(s);
    const frontBumper = s.z - hl;
    if (s._bdPass === 1) {
      if (s.z <= P.zBackEnd - 0.5) s._bdPass = 2; // merged back
      continue;
    }
    if (s._bdPass === 2) {
      // Passed already; reset once it respawns far up the street.
      if (s.z > P.zOutStart + 20) s._bdPass = 0;
      continue;
    }
    // Already alongside the breakdown (centre between its bumpers): steer out and continue forward.
    if (s.z < P.rear && s.z > P.front) {
      s._bdPass = 1;
      continue;
    }
    // Behind the breakdown (including cars already past the stop line): queue, and pass only on a clear gap.
    if (s.z >= P.rear) behind.push(s);
  }

  // Order queue: closest to the breakdown (smallest z) first.
  behind.sort((a, b) => a.z - b.z);
  let passingNow = null;
  for (let i = 0; i < slots.length; i++) if (slots[i]._bdPass === 1 && slots[i].dir < 0) passingNow = slots[i];

  // Lead queued car decides whether to pull out.
  if (blocking && behind.length && !passingNow) {
    const lead = behind[0];
    const hl = _bdHL(lead);
    const atLine = (lead.z - hl) <= P.zOutStart + 0.6;
    if (atLine && _bdOncomingGapClear(slots, P, lead)) {
      lead._bdPass = 1;
      passingNow = lead;
      behind.shift();
    }
  }

  // Speed caps for queued cars.
  if (blocking) {
    let prevStopFront = null; // z of the rear bumper of the car ahead in the queue
    for (let q = 0; q < behind.length; q++) {
      const s = behind[q];
      const hl = _bdHL(s);
      let stopCenter;
      if (q === 0) stopCenter = P.zOutStart + hl;
      else {
        const a = behind[q - 1];
        stopCenter = a.z + _bdHL(a) + 1.6 + hl;
        // never creep past the stop line
        stopCenter = Math.max(stopCenter, P.zOutStart + hl);
      }
      const dist = s.z - stopCenter; // >0 means still approaching the stop point
      const cap = dist <= 0.08 ? 0 : Math.sqrt(2 * 2.8 * Math.max(0, dist));
      s._nextSpeed = Math.min(s._nextSpeed, cap);
      if (dist <= 0.08) s._nextSpeed = Math.min(s._nextSpeed, 0);
    }
  } else {
    // Breakdown is driving away: follow it at a safe gap, no passing.
    for (let q = 0; q < behind.length; q++) {
      const s = behind[q];
      const hl = _bdHL(s);
      let gapToLead, leadSpeed;
      if (q === 0) {
        gapToLead = (s.z - hl) - (zone.z + zone.halfLen);
        leadSpeed = zone.speed || 0;
      } else {
        const a = behind[q - 1];
        gapToLead = (s.z - hl) - (a.z + _bdHL(a));
        leadSpeed = a._nextSpeed || 0;
      }
      const cap = gapToLead <= 1.2 ? Math.max(0, leadSpeed * 0.6) : leadSpeed + Math.sqrt(2 * 2.4 * Math.max(0, gapToLead - 1.2));
      s._nextSpeed = Math.min(s._nextSpeed, cap);
    }
  }

  // Passing cars: keep moving (don't crawl), follow only if something is ahead in the pass path.
  for (let i = 0; i < slots.length; i++) {
    const s = slots[i];
    if (s._bdPass !== 1 || s.dir >= 0 || s.active === false) continue;
    const cruise = Math.max(2.6, Math.min(s.targetSpeed || 4.5, 4.6));
    if (s._nextSpeed < cruise) s._nextSpeed = Math.min(cruise, s._nextSpeed + 3.0 * dt + 0.4);
    // don't rear-end a previous passer that is still ahead in the corridor
    for (let j = 0; j < slots.length; j++) {
      const o = slots[j];
      if (o === s || o.dir >= 0 || o.active === false || o._bdPass !== 1) continue;
      if (o.z < s.z) {
        const gap = (s.z - _bdHL(s)) - (o.z + _bdHL(o));
        if (gap < 2.0) s._nextSpeed = Math.min(s._nextSpeed, Math.max(0, (o.speed || 0) * 0.8));
      }
    }
  }

  // Lateral pose from path, smoothed toward target so escapes never snap.
  for (let i = 0; i < slots.length; i++) {
    const s = slots[i];
    if (s.dir >= 0 || s.active === false) continue;
    let wantLat = 0, wantYaw = 0;
    if (s._bdPass === 1) {
      const pp = _bdPathAt(s.z, P);
      wantLat = pp.lat; wantYaw = pp.yaw - Math.PI;
      while (wantYaw > Math.PI) wantYaw -= Math.PI * 2;
      while (wantYaw < -Math.PI) wantYaw += Math.PI * 2;
    }
    const k = Math.min(1, 6 * dt);
    s._nudgeX = (s._nudgeX || 0) + (wantLat - (s._nudgeX || 0)) * k;
    s._yawOff = (s._yawOff || 0) + (wantYaw - (s._yawOff || 0)) * k;
    if (s._bdPass !== 1 && Math.abs(s._nudgeX) < 0.004) s._nudgeX = 0;
  }

  // Oncoming (+Z) lane yields to a car that is out in the opposite lane.
  let occ = null;
  let anyPassState = false;
  for (let i = 0; i < slots.length; i++) if (slots[i]._bdPass === 1 && slots[i].dir < 0 && slots[i].active !== false) anyPassState = true;
  if (anyPassState) occ = { lo: P.zBackEnd - 1.0, hi: P.zOutStart + 1.0 };
  for (let i = 0; i < slots.length && false; i++) {
    const s = slots[i];
    if (s._bdPass === 1 && s.dir < 0 && s.active !== false && Math.abs(s._nudgeX || 0) > 0.35) {
      const lo = s.z - _bdHL(s), hi = s.z + _bdHL(s);
      if (!occ) occ = { lo, hi };
      else { occ.lo = Math.min(occ.lo, lo); occ.hi = Math.max(occ.hi, hi); }
    }
  }
  if (occ) {
    for (let i = 0; i < slots.length; i++) {
      const o = slots[i];
      if (o.dir <= 0 || o.active === false) continue;
      const hl = _bdHL(o);
      const front = o.z + hl;
      const stopFront = occ.lo - 2.2;
      if (front <= stopFront + 0.05 || o.z - hl > occ.hi) {
        if (front > stopFront + 0.05 && o.z - hl > occ.hi) continue; // already past
        const dist = stopFront - front;
        if (o.z - hl > occ.hi) continue;
        const cap = dist <= 0.08 ? 0 : Math.sqrt(2 * 2.8 * Math.max(0, dist));
        o._nextSpeed = Math.min(o._nextSpeed, cap);
      } else if (o.z + hl > occ.lo && o.z - hl < occ.hi) {
        // already overlapping the corridor longitudinally: keep going to clear it
      }
    }
  }
}

function _bdOncomingGapClear(slots, P, lead) {
  const corridorLo = P.zBackEnd - 3.0;
  const corridorHi = P.zOutStart + 2.0;
  // Estimate time for the lead car to finish the pass.
  const hl = _bdHL(lead);
  const dist = Math.max(0, (lead.z) - P.zBackEnd) + hl;
  const passTime = dist / 4.2 + 0.8;
  for (let i = 0; i < slots.length; i++) {
    const o = slots[i];
    if (o.dir <= 0 || o.active === false) continue;
    const oh = _bdHL(o);
    const oFront = o.z + oh;
    const oRear = o.z - oh;
    if (oRear > lead.z - _bdHL(lead) + 0.5) continue; // already ahead of the lead car and moving away (+Z)
    if (oFront > corridorLo && oRear < corridorHi) return false; // inside corridor, approaching or alongside
    // Oncoming cars yield once a passer is out, so the gap only needs room for them to brake.
    const spd = Math.max(o.speed || 0, o.targetSpeed || 0, 3.0);
    const brakeDist = (spd * spd) / (2 * 2.6) + 6.0;
    const distToCorridor = corridorLo - oFront;
    if (distToCorridor < brakeDist) return false;
  }
  return true;
}

function updateStreetCarPoses(now) {
  if (!_streetTestFreeze) {
    if (_streetLastNow === null || now < _streetLastNow) _streetLastNow = now || 0;
    const dt = Math.max(0, Math.min(0.12, ((now || 0) - _streetLastNow) * 0.001));
    _streetLastNow = now || 0;
    const zMin = -26.0, zMax = 54.0;
    const FOLLOW_GAP = 4.5 * _STREET_CAR_SCALE; // bumper-to-bumper gap where following starts (scales with vehicles)
    const HARD_GAP = 0.8 * _STREET_CAR_SCALE;
    const slots = _STREET_SLOTS;
    const lullPaused = _trafficScheduleTick(now);
    if (!lullPaused) _streetReleaseHeldSlots();
    const _bdZone = (typeof getStreetBreakdownZone === 'function') ? getStreetBreakdownZone() : null;
    // 1) Smooth same-lane following: find closest vehicle ahead in the same lane.
    for (let i = 0; i < slots.length; i++) {
      const s = slots[i];
      if (s.active === false) continue;
      if (s.baseSpeed == null) s.baseSpeed = s.speed * _STREET_SPEED_SCALE;
      s.speedMult = _streetSpeedMultFor(s);
      s.targetSpeed = s.baseSpeed * s.speedMult;
      s._nudgeX = s._nudgeX || 0;
      let lead = null, leadGap = Infinity;
      for (let j = 0; j < slots.length; j++) {
        if (j === i) continue;
        const o = slots[j];
        if (o.dir !== s.dir || o.active === false) continue;
        const ahead = (o.z - s.z) * s.dir;
        if (ahead <= 0) continue;
        const gap = ahead - _STREET_FLEET_SPEC[s.modelIdx].halfLen - _STREET_FLEET_SPEC[o.modelIdx].halfLen;
        if (gap < leadGap) { leadGap = gap; lead = o; }
      }
      let desired = s.targetSpeed;
      if (lead && leadGap < FOLLOW_GAP) {
        const leadSpd = (lead.speed != null ? lead.speed : lead.targetSpeed) || 0;
        if (leadSpd < desired) {
          const t = Math.max(0, Math.min(1, (leadGap - HARD_GAP) / (FOLLOW_GAP - HARD_GAP)));
          desired = leadSpd + (desired - leadSpd) * t * t * (3 - 2 * t); // smoothstep blend toward lead speed
        }
        if (leadGap < HARD_GAP) desired = Math.min(desired, leadSpd * 0.92);
      }
      const cur = (s.speed != null && s._speedInit) ? s.speed : s.targetSpeed;
      s._speedInit = true;
      const rate = desired < cur ? 2.6 : 0.9; // brake quicker than re-accelerating
      let ns = cur + (desired - cur) * Math.min(1, rate * dt);
      if (lead && leadGap < HARD_GAP * 0.5) ns = Math.min(ns, Math.max(0, (lead.speed || 0) * 0.85));
      s._nextSpeed = Math.max(0, ns);
      s._leadGap = lead ? leadGap : Infinity;
    }
    _bdTrafficStep(slots, dt, _bdZone);
    // 2) Integrate
    const hornT = (now || 0) * 0.001;
    for (let i = 0; i < slots.length; i++) {
      const s = slots[i];
      if (s.active === false) continue;
      s.speed = s._nextSpeed;
      s.blockedRatio = s.targetSpeed > 0 ? s.speed / s.targetSpeed : 1;
      if (hornEventStep(s, dt, hornT, _hornGlobal, HORN_CFG)) _streetQueueHorn(i);
      s.z += s.dir * s.speed * dt;
      // Wheel roll distance along local +Z (both lanes face their travel direction via yaw); freezes when speed is 0.
      s.wheelDist = (s.wheelDist || 0) + s.speed * dt;
      const hl = _STREET_FLEET_SPEC[s.modelIdx].halfLen;
      if (s.dir > 0 && s.z > zMax + hl + 2.0) {
        if (lullPaused) { _streetSlotOffscreen(s, i); continue; }
        const nextIdx = drawNextFleetModel();
        _streetAssignModel(s, nextIdx);
        s.z = zMin - _STREET_FLEET_SPEC[nextIdx].halfLen - 2.0;
        _enforceLaneClearance(i);
      } else if (s.dir < 0 && s.z < zMin - hl - 2.0) {
        if (lullPaused) { _streetSlotOffscreen(s, i); continue; }
        const nextIdx = drawNextFleetModel();
        _streetAssignModel(s, nextIdx);
        s.z = zMax + _STREET_FLEET_SPEC[nextIdx].halfLen + 2.0;
        _enforceLaneClearance(i);
      }
    }
  }
  _syncSlotPoseBuffers();
  return _STREET_SLOTS.length;
}


// ===== YDTB-304: reusable traffic-lull spawner schedule =====
// Every cycleSec (90s), new-vehicle spawning pauses for the LAST pauseSec (15s): 75s active + 15s lull.
// Parameterized for future schedules: trafficSchedule.cycleSec / trafficSchedule.pauseSec / trafficSchedule.enabled.
const trafficSchedule = {
  cycleSec: 90,
  pauseSec: 15,
  enabled: true,
  t0: null,
  elapsed: 0,
  paused: false,
  lullCount: 0,
  heldSpawns: 0,
};
function trafficSchedulePausedAt(tSec, cycleSec, pauseSec) {
  const c = (typeof cycleSec === "number" && cycleSec > 0) ? cycleSec : 90;
  const p = Math.max(0, Math.min(c, (typeof pauseSec === "number") ? pauseSec : 15));
  if (p <= 0 || !isFinite(tSec)) return false;
  let t = tSec % c;
  if (t < 0) t += c;
  return t >= c - p - 1e-9;
}
function _trafficScheduleTick(now) {
  const n = now || 0;
  if (trafficSchedule.t0 === null || n < trafficSchedule.t0) trafficSchedule.t0 = n;
  trafficSchedule.elapsed = Math.max(0, (n - trafficSchedule.t0) * 0.001);
  const was = trafficSchedule.paused;
  trafficSchedule.paused = trafficSchedule.enabled && trafficSchedulePausedAt(trafficSchedule.elapsed, trafficSchedule.cycleSec, trafficSchedule.pauseSec);
  if (trafficSchedule.paused && !was) trafficSchedule.lullCount++;
  return trafficSchedule.paused;
}
function _streetSlotOffscreen(s, i) {
  s.active = false;
  s.speed = 0;
  s.blockedRatio = 1;
  s._blockedT = 0;
  s.z = s.dir > 0 ? -60.0 - i * 12 : 90.0 + i * 12;
}
function _streetSpawnHeldSlot(i) {
  const s = _STREET_SLOTS[i];
  const nextIdx = drawNextFleetModel();
  _streetAssignModel(s, nextIdx);
  s.active = true;
  s._speedInit = false;
  s.z = s.dir > 0
    ? -26.0 - _STREET_FLEET_SPEC[nextIdx].halfLen - 2.0
    : 54.0 + _STREET_FLEET_SPEC[nextIdx].halfLen + 2.0;
  _enforceLaneClearance(i);
  trafficSchedule.heldSpawns++;
}
function _streetReleaseHeldSlots() {
  for (let i = 0; i < _STREET_SLOTS.length; i++) {
    if (_STREET_SLOTS[i].active === false) _streetSpawnHeldSlot(i);
  }
}
for (let i = 0; i < _STREET_SLOTS.length; i++) _STREET_SLOTS[i].active = true;

// ===== YDTB-304: emergent blocked-speed horn mini-event (pure state step, unit-testable) =====
const HORN_CFG = { ratio: 0.75, sustainSec: 0.9, carCooldownMin: 12, carCooldownMax: 18, globalCooldown: 5 };
const _hornGlobal = { lastT: -1e9, count: 0 };
function hornEventStep(s, dt, tSec, g, cfg, rnd) {
  cfg = cfg || HORN_CFG;
  const br = (s.blockedRatio != null && isFinite(s.blockedRatio)) ? s.blockedRatio : 1;
  if (br < cfg.ratio && s.active !== false) s._blockedT = (s._blockedT || 0) + dt;
  else s._blockedT = 0;
  if (s._hornReadyT == null) s._hornReadyT = -1e9;
  if (s._blockedT >= cfg.sustainSec && tSec >= s._hornReadyT && (tSec - g.lastT) >= cfg.globalCooldown) {
    const r = rnd ? rnd() : Math.random();
    s._hornReadyT = tSec + cfg.carCooldownMin + (cfg.carCooldownMax - cfg.carCooldownMin) * r;
    g.lastT = tSec;
    g.count = (g.count || 0) + 1;
    s._blockedT = 0;
    s._hornCount = (s._hornCount || 0) + 1;
    return true;
  }
  return false;
}

// ===== YDTB-304: entity-anchored, window-muffled coded WebAudio street drive-by audio =====
// (User-granted exception to the Real-Sounds rule for coded WebAudio street traffic.)
const STREET_AUDIO_LISTENER = { x: 2.05, y: 1.78, z: 3.24 }; // apartment +X window plane, mid-window
const STREET_AUDIO_CFG = {
  maxCarVoices: 5,
  lpRoom: 270,      // deeper muffling from inside the room
  lpWindow: 400,    // zoomed to the window
  lpClose: 420,     // close-up window view
  lpQ: 0.55,
  roomGain: 0.62,
  windowGain: 1.0,
  masterGain: 0.9,
  panSpan: 16.0,    // metres of Z offset for full left/right pan
  refDist: 7.0,
};
const _STREET_VOICE_CLASS = {
  bus: "heavy", fire_truck: "heavy", garbage: "heavy", mixer: "heavy", boat_truck: "heavy",
  jetski_truck: "heavy", tow_truck: "heavy", ice_cream: "heavy", food_truck: "heavy",
  sport: "sport", muscle: "sport",
};
function streetVoiceClass(id) { return _STREET_VOICE_CLASS[id] || "mid"; }
const _STREET_CLASS_TONE = {
  // base engine fundamental (Hz), harmonic mix, noise level, loudness
  heavy: { f0: 36, h2: 0.55, h3: 0.22, noise: 0.30, noiseHz: 150, level: 1.00 },
  mid:   { f0: 58, h2: 0.42, h3: 0.14, noise: 0.22, noiseHz: 260, level: 0.78 },
  sport: { f0: 74, h2: 0.50, h3: 0.30, noise: 0.18, noiseHz: 320, level: 0.82 },
};
// Pure spatial math: pan, distance attenuation, Doppler pitch factor. Always finite.
function streetAudioSpatial(cx, cy, cz, vx, vy, vz, L) {
  L = L || STREET_AUDIO_LISTENER;
  let dx = cx - L.x, dy = cy - L.y, dz = cz - L.z;
  if (!isFinite(dx)) dx = 0; if (!isFinite(dy)) dy = 0; if (!isFinite(dz)) dz = 0;
  const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
  const safeD = Math.max(dist, 0.5);
  const rvx = isFinite(vx) ? vx : 0, rvy = isFinite(vy) ? vy : 0, rvz = isFinite(vz) ? vz : 0;
  const radial = (dx * rvx + dy * rvy + dz * rvz) / safeD; // + = receding
  const c = 343;
  let doppler = c / (c + radial);
  doppler = Math.max(0.94, Math.min(1.06, doppler));
  const ref = STREET_AUDIO_CFG.refDist;
  const atten = 1 / (1 + Math.pow(dist / ref, 1.6));
  const pan = Math.max(-1, Math.min(1, dz / STREET_AUDIO_CFG.panSpan));
  return { dist, pan, atten, doppler, radial };
}
const _streetAudio = {
  ctx: null, master: null, lp: null, noiseBuf: null,
  voices: [], horn: null, siren: null,
  unlocked: false, lastRenderMs: -1e9, lastSceneActive: false,
  level: 0, hornQueue: [], hornCount: 0, sirenActive: false,
  activeVoices: 0, errors: 0, lastCutoff: 0, lastView: "",
};
function _streetSoundAllowed() {
  try {
    if (typeof document !== "undefined" && document.hidden) return false;
    if (typeof Ot !== "undefined") {
      if (!Ot.sound) return false;
    }
    return true;
  } catch (_) { return true; }
}
function _streetSoundVol() {
  try {
    if (typeof Ot !== "undefined" && typeof Ot.vol === "number" && isFinite(Ot.vol)) return Math.max(0, Math.min(1, Ot.vol));
  } catch (_) {}
  return 0.8;
}
function _streetAudioEnsure() {
  const A = _streetAudio;
  if (A.ctx) return A.ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    const ctx = new AC();
    A.ctx = ctx;
    const master = ctx.createGain();
    master.gain.value = 0;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = STREET_AUDIO_CFG.lpRoom;
    lp.Q.value = STREET_AUDIO_CFG.lpQ;
    master.connect(lp);
    lp.connect(ctx.destination);
    A.master = master; A.lp = lp;
    // 2s looped noise buffer shared by all voices
    const len = Math.floor(ctx.sampleRate * 2);
    const nb = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = nb.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
    A.noiseBuf = nb;
    const mkPanner = () => {
      if (ctx.createStereoPanner) return ctx.createStereoPanner();
      const g = ctx.createGain(); g.pan = { value: 0, setTargetAtTime() {} }; return g;
    };
    const mkVoice = () => {
      const o1 = ctx.createOscillator(); o1.type = "sawtooth"; o1.frequency.value = 58;
      const o2 = ctx.createOscillator(); o2.type = "sine"; o2.frequency.value = 29;
      const o3 = ctx.createOscillator(); o3.type = "triangle"; o3.frequency.value = 174;
      const nz = ctx.createBufferSource(); nz.buffer = nb; nz.loop = true;
      const nf = ctx.createBiquadFilter(); nf.type = "bandpass"; nf.frequency.value = 260; nf.Q.value = 0.7;
      const ef = ctx.createBiquadFilter(); ef.type = "lowpass"; ef.frequency.value = 220; ef.Q.value = 0.6;
      const g1 = ctx.createGain(); g1.gain.value = 0.5;
      const g2 = ctx.createGain(); g2.gain.value = 0.5;
      const g3 = ctx.createGain(); g3.gain.value = 0.15;
      const gn = ctx.createGain(); gn.gain.value = 0.2;
      const vg = ctx.createGain(); vg.gain.value = 0;
      const pn = mkPanner();
      o1.connect(g1); o2.connect(g2); o3.connect(g3); nz.connect(nf); nf.connect(gn);
      g1.connect(ef); g2.connect(ef); g3.connect(ef); gn.connect(ef);
      ef.connect(vg); vg.connect(pn); pn.connect(master);
      o1.start(); o2.start(); o3.start(); nz.start();
      return { o1, o2, o3, g1, g2, g3, gn, nf, vg, pn, slot: -1, cls: "" };
    };
    for (let i = 0; i < STREET_AUDIO_CFG.maxCarVoices; i++) A.voices.push(mkVoice());
    // Horn voice: dual-tone ~400 + 500 Hz NYC horn
    {
      const h1 = ctx.createOscillator(); h1.type = "sawtooth"; h1.frequency.value = 400;
      const h2 = ctx.createOscillator(); h2.type = "sawtooth"; h2.frequency.value = 500;
      const hf = ctx.createBiquadFilter(); hf.type = "lowpass"; hf.frequency.value = 900; hf.Q.value = 0.5;
      const hg = ctx.createGain(); hg.gain.value = 0;
      const hp = mkPanner();
      h1.connect(hf); h2.connect(hf); hf.connect(hg); hg.connect(hp); hp.connect(master);
      h1.start(); h2.start();
      A.horn = { h1, h2, hg, hp, busyUntil: 0 };
    }
    // Police siren voice: subtle muffled yelp/wail
    {
      const s1 = ctx.createOscillator(); s1.type = "triangle"; s1.frequency.value = 700;
      const sg = ctx.createGain(); sg.gain.value = 0;
      const sp = mkPanner();
      s1.connect(sg); sg.connect(sp); sp.connect(master);
      s1.start();
      A.siren = { s1, sg, sp };
    }
  } catch (e) { A.errors++; A.ctx = null; }
  return A.ctx;
}
function _streetAudioUnlock() {
  _streetAudio.unlocked = true;
  const ctx = _streetAudioEnsure();
  if (ctx && ctx.state === "suspended") { try { ctx.resume().catch(() => {}); } catch (_) {} }
}
try {
  const unlockEv = () => { _streetAudioUnlock(); };
  window.addEventListener("pointerdown", unlockEv, { passive: true, capture: true });
  window.addEventListener("touchstart", unlockEv, { passive: true, capture: true });
  window.addEventListener("keydown", unlockEv, { passive: true, capture: true });
} catch (_) {}

function _streetQueueHorn(slotIdx) {
  _streetAudio.hornQueue.push(slotIdx);
  _streetAudio.hornCount++;
}
function _streetTriggerHornAudio(slotIdx, tSec) {
  const A = _streetAudio, H = A.horn;
  if (!H || !A.ctx) return;
  const s = _STREET_SLOTS[slotIdx];
  if (!s) return;
  const ctx = A.ctx, now = ctx.currentTime;
  const sp = streetAudioSpatial(s.laneX, -2.2, s.z, 0, 0, 0);
  try { H.hp.pan.setTargetAtTime(sp.pan, now, 0.02); } catch (_) {}
  const dbl = Math.random() < 0.45;
  const peak = 0.16 * sp.atten * (0.6 + 0.4 * Math.min(1, sp.atten * 3));
  const g = H.hg.gain;
  const honk = (t0, dur) => {
    g.setValueAtTime(0.0001, t0);
    g.linearRampToValueAtTime(Math.max(0.0002, peak), t0 + 0.025);
    g.setValueAtTime(Math.max(0.0002, peak), t0 + dur - 0.05);
    g.linearRampToValueAtTime(0.0001, t0 + dur);
  };
  try {
    g.cancelScheduledValues(now);
    honk(now + 0.01, 0.26);
    let end = 0.30;
    if (dbl) { honk(now + 0.40, 0.34); end = 0.78; }
    H.busyUntil = now + end;
  } catch (_) { A.errors++; }
}
function _streetSetParam(p, v, now, tc) {
  if (!p || !isFinite(v)) return;
  try { p.setTargetAtTime(v, now, tc || 0.06); } catch (_) {}
}
// Called once per rendered frame from the apartment renderer.
function updateStreetTrafficAudio(nowMs, viewName, streetLive) {
  const A = _streetAudio;
  try {
    const wall = (typeof performance !== "undefined") ? performance.now() : nowMs;
    A.lastRenderMs = wall;
    A.lastView = viewName || "";
    const sceneActive = !!streetLive && (viewName === "room" || viewName === "window" || viewName === "windowClose");
    A.lastSceneActive = sceneActive;
    const want = sceneActive && _streetSoundAllowed() && A.unlocked;
    if (!A.ctx) {
      if (!want) return;
      if (!_streetAudioEnsure()) return;
    }
    const ctx = A.ctx, now = ctx.currentTime;
    if (want && ctx.state === "suspended") { try { ctx.resume().catch(() => {}); } catch (_) {} }
    const closeView = viewName === "windowClose";
    const winView = viewName === "window" || closeView;
    const cutoff = closeView ? STREET_AUDIO_CFG.lpClose : (winView ? STREET_AUDIO_CFG.lpWindow : STREET_AUDIO_CFG.lpRoom);
    const sceneGain = winView ? STREET_AUDIO_CFG.windowGain : STREET_AUDIO_CFG.roomGain;
    A.lastCutoff = cutoff;
    _streetSetParam(A.lp.frequency, cutoff, now, 0.15);
    const targetMaster = want ? STREET_AUDIO_CFG.masterGain * sceneGain * _streetSoundVol() : 0;
    _streetSetParam(A.master.gain, targetMaster, now, want ? 0.25 : 0.18);

    // Gather audible cars (active slots), pick nearest N.
    const tSec = (nowMs || 0) * 0.001;
    const cands = [];
    for (let i = 0; i < _STREET_SLOTS.length; i++) {
      const s = _STREET_SLOTS[i];
      if (s.active === false) continue;
      const sp = streetAudioSpatial(s.laneX, -2.2, s.z, 0, 0, s.dir * (s.speed || 0));
      cands.push({ i, s, sp });
    }
    cands.sort((a, b) => a.sp.dist - b.sp.dist);
    const chosen = cands.slice(0, STREET_AUDIO_CFG.maxCarVoices);
    // Keep voices bound to the same slot when possible to avoid clicks.
    const bound = new Map();
    for (const v of A.voices) if (v.slot >= 0) bound.set(v.slot, v);
    const free = A.voices.filter(v => v.slot < 0 || !chosen.some(c => c.i === v.slot));
    let active = 0;
    const used = new Set();
    for (const c of chosen) {
      let v = bound.get(c.i);
      if (!v) { v = free.pop(); if (!v) continue; }
      used.add(v);
      v.slot = c.i;
      const spec = _STREET_FLEET_SPEC[c.s.modelIdx] || _STREET_FLEET_SPEC[0];
      const cls = streetVoiceClass(spec.id);
      const tone = _STREET_CLASS_TONE[cls];
      const spd = Math.max(0, c.s.speed || 0);
      const rpm = 0.85 + 0.06 * spd; // subtle engine pitch rise with live speed
      const f = tone.f0 * rpm * c.sp.doppler;
      _streetSetParam(v.o1.frequency, f, now, 0.08);
      _streetSetParam(v.o2.frequency, f * 0.5, now, 0.08);
      _streetSetParam(v.o3.frequency, f * 3.0, now, 0.08);
      _streetSetParam(v.nf.frequency, tone.noiseHz, now, 0.2);
      if (v.cls !== cls) {
        v.cls = cls;
        _streetSetParam(v.g2.gain, tone.h2, now, 0.1);
        _streetSetParam(v.g3.gain, tone.h3, now, 0.1);
        _streetSetParam(v.gn.gain, tone.noise, now, 0.1);
      }
      _streetSetParam(v.pn.pan, c.sp.pan, now, 0.05);
      const lvl = want ? 0.11 * tone.level * c.sp.atten * (0.55 + 0.45 * Math.min(1, spd / 4.0)) : 0;
      _streetSetParam(v.vg.gain, lvl, now, 0.08);
      if (lvl > 0.0005) active++;
    }
    for (const v of A.voices) {
      if (!used.has(v)) { v.slot = -1; _streetSetParam(v.vg.gain, 0, now, 0.08); }
    }
    A.activeVoices = active;

    // Horn queue
    if (A.hornQueue.length) {
      const idx = A.hornQueue.shift();
      A.hornQueue.length = 0; // global cooldown already prevents overlap; drop extras
      if (want) _streetTriggerHornAudio(idx, tSec);
    }
    if (!want && A.horn) _streetSetParam(A.horn.hg.gain, 0, now, 0.05);

    // Siren: nearest police car with lights on
    let pol = null;
    for (const c of cands) {
      const spec = _STREET_FLEET_SPEC[c.s.modelIdx];
      if (spec && spec.id === "police_car" && c.s.policeLightsOn) { pol = c; break; }
    }
    if (A.siren) {
      if (pol && want) {
        // yelp: fast ~3.2 Hz sweep between ~600 and ~900 Hz (fundamental kept low so glass muffles it)
        const ph = (tSec * 3.2) % 1;
        const tri = ph < 0.5 ? ph * 2 : 2 - ph * 2;
        _streetSetParam(A.siren.s1.frequency, (600 + 300 * tri) * pol.sp.doppler, now, 0.03);
        _streetSetParam(A.siren.sp.pan, pol.sp.pan, now, 0.05);
        _streetSetParam(A.siren.sg.gain, 0.035 * pol.sp.atten, now, 0.12);
        A.sirenActive = true;
      } else {
        _streetSetParam(A.siren.sg.gain, 0, now, 0.15);
        A.sirenActive = false;
      }
    }
  } catch (_) { A.errors++; }
}
// Watchdog: if the apartment renderer stops drawing (computer/shop/level screens), ramp street audio down.
try {
  setInterval(() => {
    const A = _streetAudio;
    if (!A.ctx || !A.master) return;
    const wall = performance.now();
    if (wall - A.lastRenderMs > 300 || !_streetSoundAllowed()) {
      try {
        const now = A.ctx.currentTime;
        A.master.gain.setTargetAtTime(0, now, 0.15);
        if (A.siren) A.siren.sg.gain.setTargetAtTime(0, now, 0.1);
      } catch (_) {}
    }
  }, 200);
} catch (_) {}
function getStreetTrafficAudioState() {
  const A = _streetAudio;
  return {
    ctxState: A.ctx ? A.ctx.state : "none", unlocked: A.unlocked, sceneActive: A.lastSceneActive, view: A.lastView,
    cutoff: A.lastCutoff, master: A.master ? +A.master.gain.value.toFixed(4) : 0,
    activeVoices: A.activeVoices, poolSize: A.voices.length, voiceSlots: A.voices.map(v => v.slot),
    voiceClasses: A.voices.map(v => v.cls), hornCount: A.hornCount, hornEvents: _hornGlobal.count,
    sirenActive: A.sirenActive, errors: A.errors,
    schedule: { cycleSec: trafficSchedule.cycleSec, pauseSec: trafficSchedule.pauseSec, elapsed: +trafficSchedule.elapsed.toFixed(2), paused: trafficSchedule.paused, lullCount: trafficSchedule.lullCount, heldSpawns: trafficSchedule.heldSpawns, inactiveSlots: _STREET_SLOTS.filter(s => s.active === false).length },
  };
}

function getStreetCarPoseZ(i) { return _STREET_CAR_POSE_Z[i]; }
function getStreetCarPoseX(i) { return _STREET_CAR_POSE_X[i]; }
function getStreetCarPoseYaw(i) { return _STREET_CAR_POSE_YAW[i]; }
function getStreetCarModelIdx(i) { return _STREET_CAR_MODEL_IDX[i]; }
function getStreetCarPaintR(i) { return _STREET_CAR_PAINT[i * 3]; }
function getStreetCarPaintG(i) { return _STREET_CAR_PAINT[i * 3 + 1]; }
function getStreetCarPaintB(i) { return _STREET_CAR_PAINT[i * 3 + 2]; }
function getStreetCarWheelDist(i) { const s = _STREET_SLOTS[i]; return s ? (s.wheelDist || 0) : 0; }
function getStreetCarState(i) {
  const s = _STREET_SLOTS[i];
  if (!s) return null;
  const spec = _STREET_FLEET_SPEC[s.modelIdx];
  return { id: spec.id, z: s.z, laneX: s.laneX, dir: s.dir, speed: s.speed, targetSpeed: s.targetSpeed, speedMult: s.speedMult, blockedRatio: s.blockedRatio != null ? s.blockedRatio : 1, policeLightsOn: !!s.policeLightsOn, leadGap: s._leadGap, active: s.active !== false, hornCount: s._hornCount || 0 };
}
// Police strobe clock (seconds). Advances with street updates; test hook can pin it.
let _policeClock = 0;
let _policeClockPinned = null;
function setTestPoliceClock(t) { _policeClockPinned = (typeof t === "number") ? t : null; }
// Alternating double-strobe: cycle ~7 Hz. Returns 1 = red bank lit, 2 = blue bank lit, 0 = dark gap.
function getPoliceStrobePhase(now) {
  const t = _policeClockPinned != null ? _policeClockPinned : ((now || 0) * 0.001);
  const period = 1 / 7;
  let p = (t % period) / period;
  if (p < 0) p += 1;
  if (p < 0.13) return 1;
  if (p < 0.21) return 0;
  if (p < 0.34) return 1;
  if (p < 0.50) return 0;
  if (p < 0.63) return 2;
  if (p < 0.71) return 0;
  if (p < 0.84) return 2;
  return 0;
}
function getStreetCarPoliceFlash(i, now) {
  const s = _STREET_SLOTS[i];
  if (!s || !s.policeLightsOn) return 0;
  const spec = _STREET_FLEET_SPEC[s.modelIdx];
  if (!spec || spec.id !== "police_car") return 0;
  return getPoliceStrobePhase(now);
}
function setStreetCarPoliceLights(i, on) {
  const s = _STREET_SLOTS[i];
  if (!s) return false;
  s.policeLightsOn = !!on;
  return true;
}

// Police flash overlays + alternating ground glow pools (built once, 13 floats/vertex).
let _policeFlashCache = null;
function _policeLocalToStreet(src, scaleY) {
  const STREET_Y = -2.65;
  const out = new Float32Array(src.length);
  out.set(src);
  for (let i = 0; i < out.length; i += 13) {
    out[i] *= _STREET_CAR_SCALE;
    out[i + 1] = out[i + 1] * _STREET_CAR_SCALE + STREET_Y;
    out[i + 2] *= _STREET_CAR_SCALE;
  }
  return out;
}
function _policePoolMesh(cx, cz, radius, col, wTag) {
  const m = new MeshBuilder();
  const y = 0.020;
  const r = radius;
  m.addQuad(
    [cx - r, y, cz - r], [cx + r, y, cz - r], [cx + r, y, cz + r], [cx - r, y, cz + r],
    [0, 0], [1, 0], [1, 1], [0, 1],
    10, [col[0], col[1], col[2], wTag], [0, 1, 0]
  );
  // second slightly smaller core for a brighter center
  const r2 = radius * 0.55;
  m.addQuad(
    [cx - r2, y + 0.003, cz - r2], [cx + r2, y + 0.003, cz - r2], [cx + r2, y + 0.003, cz + r2], [cx - r2, y + 0.003, cz + r2],
    [0, 0], [1, 0], [1, 1], [0, 1],
    10, [col[0], col[1], col[2], wTag], [0, 1, 0]
  );
  return _policeLocalToStreet(m.toFloat32());
}
function buildPoliceFlashMeshes() {
  if (_policeFlashCache) return _policeFlashCache;
  const f = buildPoliceCarFlashData();
  _policeFlashCache = {
    red: _policeLocalToStreet(f.redFlashVerts),
    blue: _policeLocalToStreet(f.blueFlashVerts),
    // wTag 2.80 marks police pools: shader keeps a subtle daytime floor.
    redPool: _policePoolMesh(f.pools.red.center[0], f.pools.red.center[2], f.pools.red.radius, f.pools.red.color, 2.80),
    bluePool: _policePoolMesh(f.pools.blue.center[0], f.pools.blue.center[2], f.pools.blue.radius, f.pools.blue.color, 2.80),
  };
  return _policeFlashCache;
}

function setTestStreetModels(specList) {
  if (!specList) {
    _streetTestFreeze = false;
    _streetLastNow = null;
    return true;
  }
  _streetTestFreeze = true;
  for (let i = 0; i < _STREET_SLOTS.length; i++) {
    const item = specList[i];
    if (item != null) {
      _STREET_SLOTS[i].active = true;
      const idx = typeof item === "number" ? item : (item.idx || 0);
      const clamped = ((idx % _STREET_FLEET_SPEC.length) + _STREET_FLEET_SPEC.length) % _STREET_FLEET_SPEC.length;
      _STREET_SLOTS[i].modelIdx = clamped;
      _STREET_SLOTS[i].paint = (typeof item === "object" && item.paint) ? item.paint : pickFleetPaint(clamped);
      if (typeof item === "object" && typeof item.z === "number") _STREET_SLOTS[i].z = item.z;
      if (typeof item === "object" && typeof item.laneX === "number") _STREET_SLOTS[i].laneX = item.laneX;
      if (typeof item === "object" && typeof item.dir === "number") _STREET_SLOTS[i].dir = item.dir;
      {
        const sl = _STREET_SLOTS[i];
        if (sl.baseSpeed == null) sl.baseSpeed = sl.speed * _STREET_SPEED_SCALE;
        const spec = _STREET_FLEET_SPEC[clamped];
        sl.policeLightsOn = spec && spec.id === "police_car"
          ? ((typeof item === "object" && typeof item.policeLightsOn === "boolean") ? item.policeLightsOn : true)
          : false;
        sl.speedMult = _streetSpeedMultFor(sl);
        sl.targetSpeed = sl.baseSpeed * sl.speedMult;
        sl.speed = sl.targetSpeed;
        sl.blockedRatio = 1;
      }
    } else {
      // Park unused test slots far offscreen
      _STREET_SLOTS[i].z = _STREET_SLOTS[i].dir > 0 ? -45.0 - i * 10 : 75.0 + i * 10;
    }
  }
  _syncSlotPoseBuffers();
  return true;
}

// Legacy Pass 3-5 world-space builder (kept for reference; no longer called per frame)
function buildStreetCarsMesh(now) {
  const m = new MeshBuilder();
  const STREET_Y = -2.65;
  const t = (now || 0) * 0.001;
  const zMin = -24.0, zSpan = 76.0; // -24..+52 seamless loop well outside window sightlines
  const glassCol = [0.12, 0.16, 0.22, 2];
  const wheelCol = [0.08, 0.08, 0.09, 2];
  const bumpCol  = [0.22, 0.23, 0.25, 2];
  for (const c of _STREET_CARS) {
    let raw = (c.offset + c.dir * t * c.speed) % zSpan;
    if (raw < 0) raw += zSpan;
    const cz = zMin + raw;
    const cx = c.laneX;
    const hw = c.w * 0.5;
    const hl = c.len * 0.5;
    const y0 = STREET_Y + 0.18;
    const y1 = y0 + c.hBody;
    const bodyCol = [c.body[0], c.body[1], c.body[2], 2];
    // Lower chassis body
    m.addBox(cx - hw, y0, cz - hl, cx + hw, y1, cz + hl, 16, bodyCol);
    // Front & rear bumpers
    m.addBox(cx - hw - 0.03, y0 - 0.02, cz - hl - 0.06, cx + hw + 0.03, y0 + 0.16, cz - hl + 0.04, 16, bumpCol);
    m.addBox(cx - hw - 0.03, y0 - 0.02, cz + hl - 0.04, cx + hw + 0.03, y0 + 0.16, cz + hl + 0.06, 16, bumpCol);
    // Upper cabin (centered for sedans, extended for delivery van)
    const cabZ0 = c.van ? (cz - hl + 0.16) : (cz - hl * 0.52);
    const cabZ1 = c.van ? (cz + hl - 0.34) : (cz + hl * 0.54);
    m.addBox(cx - hw + 0.07, y1, cabZ0, cx + hw - 0.07, y1 + c.hCab, cabZ1, 16, bodyCol);
    // Tinted windshield + side windows band
    m.addBox(cx - hw + 0.04, y1 + 0.06, cabZ0 - 0.02, cx + hw - 0.04, y1 + c.hCab - 0.07, cabZ1 + 0.02, 16, glassCol);
    // 4 blocky wheels
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const wx = cx + sx * (hw - 0.04);
        const wz = cz + sz * (hl - 0.42);
        m.addBox(wx - 0.10, STREET_Y, wz - 0.22, wx + 0.10, STREET_Y + 0.38, wz + 0.22, 16, wheelCol);
      }
    }
    // Glowing 3D Headlights (MAT 17, w=7) on front face & Red Taillights (MAT 17, w=8) on rear face
    const frontZ = c.dir > 0 ? (cz + hl + 0.02) : (cz - hl - 0.02);
    const rearZ  = c.dir > 0 ? (cz - hl - 0.02) : (cz + hl + 0.02);
    for (const sx of [-0.34, 0.34]) {
      m.addBox(cx + sx - 0.11, y0 + 0.16, frontZ - 0.05, cx + sx + 0.11, y0 + 0.34, frontZ + 0.05, 17, [1.0, 0.92, 0.72, 7]);
      m.addBox(cx + sx - 0.11, y0 + 0.16, rearZ  - 0.05, cx + sx + 0.11, y0 + 0.34, rearZ  + 0.05, 17, [1.0, 0.16, 0.12, 8]);
    }
  }
  return m.toFloat32();
}

// 3D Procedural-Fur Cat driven directly by REAL_APT's cat physics state
// Pass 12: integrated tail phase (continuous across frequency changes, immune to absolute-time re-phasing)
let tailPhase = 0, tailPrevNow = null, tailPrevFreq = 0;
function tailWagPhase(now, freq) {
  if (tailPrevNow === null) { tailPrevNow = now; tailPhase = 0; tailPrevFreq = freq; return tailPhase; }
  const dtMs = Math.max(0, Math.min(100, now - tailPrevNow));
  tailPhase += dtMs * freq;
  tailPrevNow = now;
  tailPrevFreq = freq;
  if (tailPhase > 1e6) tailPhase -= 1e6;
  return tailPhase;
}
window.REAL_APT_TAIL_DEBUG = () => ({ phase: tailPhase, freq: tailPrevFreq });

// v128 WIP: Cat V2.4 Blue-and-White Tuxedo (CAT_RIG_V2 v2.4 + CAT_MOTION_V2 v2.4 + CAT_SHADER_V2_4) wired into live apartment PBR pipeline
let catV2Rig = null;
let catV2Motion = null;
let catV2LastLanded = 0;
let catV2LandUntil = 0;
let catV2YOffset = 0;
let catV2Debug = { yOff: 0, minY: 0, maxY: 0, worldMinY: 0, triCount: 0, vertexCount: 0, motionState: "idle" };

let catV2CoatName = "blueTux"; // default approved coat: Blue-and-White Tuxedo ("rainbow" stays available)
let catV2Coat = null;
let catV2PrevPos = null;
function rebuildCatCoat() {
  const pal = (catV2Rig && catV2Rig.palette) || {};
  const rainbow = pal.coatMode === "rainbow";
  catV2Coat = {
    name: catV2CoatName,
    mode: rainbow ? 1 : 0,
    tintOn: rainbow ? 1 : 0,
    eyeL: pal.eyeLColor || [0.20, 0.46, 0.18],
    eyeR: pal.eyeRColor || [0.20, 0.46, 0.18],
    glow: pal.eyeGlow || 0,
    pawHueShift: pal.pawHueShift != null ? pal.pawHueShift : 0.5,
    pawGradMode: pal.pawGradMode === "reverse" ? 1 : 0,
  };
}
function getCatCoat() { return catV2Coat; }
function setCatCoat(name) {
  if (!window.CAT_RIG_V2 || !window.CAT_RIG_V2.PALETTES || !window.CAT_RIG_V2.PALETTES[name]) return false;
  catV2CoatName = name;
  catV2Rig = null; catV2Motion = null; catV2PrevPos = null;
  return true;
}

function ensureCatV2() {
  if (!catV2Rig && window.CAT_RIG_V2 && window.CAT_MOTION_V2) {
    catV2Rig = window.CAT_RIG_V2.createRig({ palette: catV2CoatName });
    catV2Motion = window.CAT_MOTION_V2.create(catV2Rig);
    rebuildCatCoat();
  }
  return !!(catV2Rig && catV2Motion);
}

function getCatYOffset() { return catV2YOffset; }
function getCatDebug() { return { ...catV2Debug }; }

const _catLook = { yaw: 0, pitch: 0 };
// Category 2 (C2-1): last-evaluated cat pose snapshot (exact float compare, zero visual change)
let catV2SnapRig = null;
let catV2SnapPose = null;
let catV2SnapBlink = 0;
let catV2SnapMinY = 0;
let catV2SnapMaxY = 0;
let catV2SkinReuseCount = 0;
function catV2PoseUnchanged() {
  if (!catV2SnapRig || catV2SnapRig !== catV2Rig || !catV2SnapPose || !catV2Rig.poseArr) return false;
  const arr = catV2Rig.poseArr;
  if (catV2SnapPose.length !== arr.length * 9) return false;
  if (catV2SnapBlink !== catV2Rig.getBlink()) return false;
  let k = 0;
  for (let i = 0; i < arr.length; i++) {
    const p = arr[i];
    if (catV2SnapPose[k] !== p.tx || catV2SnapPose[k + 1] !== p.ty || catV2SnapPose[k + 2] !== p.tz ||
        catV2SnapPose[k + 3] !== p.rx || catV2SnapPose[k + 4] !== p.ry || catV2SnapPose[k + 5] !== p.rz ||
        catV2SnapPose[k + 6] !== p.sx || catV2SnapPose[k + 7] !== p.sy || catV2SnapPose[k + 8] !== p.sz) return false;
    k += 9;
  }
  return true;
}
function catV2SavePoseSnap(minY, maxY) {
  const arr = catV2Rig.poseArr;
  if (!arr) { catV2SnapRig = null; return; }
  if (!catV2SnapPose || catV2SnapPose.length !== arr.length * 9) catV2SnapPose = new Float64Array(arr.length * 9);
  let k = 0;
  for (let i = 0; i < arr.length; i++) {
    const p = arr[i];
    catV2SnapPose[k] = p.tx; catV2SnapPose[k + 1] = p.ty; catV2SnapPose[k + 2] = p.tz;
    catV2SnapPose[k + 3] = p.rx; catV2SnapPose[k + 4] = p.ry; catV2SnapPose[k + 5] = p.rz;
    catV2SnapPose[k + 6] = p.sx; catV2SnapPose[k + 7] = p.sy; catV2SnapPose[k + 8] = p.sz;
    k += 9;
  }
  catV2SnapBlink = catV2Rig.getBlink();
  catV2SnapMinY = minY;
  catV2SnapMaxY = maxY;
  catV2SnapRig = catV2Rig;
}
const _catMotOpts = { manual: true, state: "idle", groundY: 0, dDist: 0, look: _catLook };
function buildCatMesh(cat, now) {
  if (ensureCatV2()) {
    const tSec = now * 0.001;
    // Detect fresh landing to play V2.3 paw-first landing squash
    if ((cat.landed || 0) !== catV2LastLanded) {
      catV2LastLanded = cat.landed || 0;
      catV2LandUntil = now + 420;
    }
    const pet = Math.max(0, Math.min(1, cat.petAmt || 0));
    let mState = "idle";
    if (cat.st === "held") mState = "held";
    else if (cat.st === "air") mState = "thrown";
    else if (cat.st === "jump") mState = "air";
    else if (cat.st === "crouch") mState = "crouch";
    else if (cat.st === "walk" || cat.st === "stool") mState = "walk";
    else if (cat.st === "sleep") mState = "sleep";
    else if (now < catV2LandUntil && (cat.st === "sit" || cat.st === "idle")) mState = "land";
    else if (cat.st === "sit") mState = "sit";
    else mState = "idle";

    // Subtle look target when idle/sitting or being petted
    const tiltYaw = Math.sin(cat.headTilt || 0) * 0.25 + pet * Math.sin(now * 0.0045) * 0.22;
    const tiltPitch = pet * 0.14;
    // V2.4 distance-coupled stride: feed the cat's real ground speed so planted paws don't skate
    let dDist = 0;
    if (catV2PrevPos) dDist = Math.min(0.08, Math.hypot(cat.x - catV2PrevPos[0], cat.z - catV2PrevPos[1]));
    if (!catV2PrevPos) catV2PrevPos = [cat.x, cat.z]; else { catV2PrevPos[0] = cat.x; catV2PrevPos[1] = cat.z; }
    _catLook.yaw = tiltYaw; _catLook.pitch = tiltPitch;
    _catMotOpts.state = mState; _catMotOpts.dDist = mState === "walk" ? dDist : 0;
    catV2Motion.update(tSec, _catMotOpts);

    // Pull-to-Face close-up: lift head & neck gently so V2.3 looks straight into your eyes!
    const fc = Math.max(0, Math.min(1, cat.faceClose || 0));
    if (mState === "held" && fc > 0.02) {
      if (catV2Rig.pose.root) catV2Rig.pose.root.rx += fc * 0.42;
      if (catV2Rig.pose.neck) catV2Rig.pose.neck.rx += fc * 0.65;
      if (catV2Rig.pose.head) catV2Rig.pose.head.rx += fc * 0.68;
      catV2Rig.markDirty();
    }

    // Cozy petting overrides: blissful squinted eyes & relaxed ears
    if (pet > 0.02) {
      catV2Rig.setBlink(Math.min(0.92, pet * 1.15));
      if (catV2Rig.pose.earL) { catV2Rig.pose.earL.rz += pet * 0.22; catV2Rig.pose.earL.rx -= pet * 0.14; }
      if (catV2Rig.pose.earR) { catV2Rig.pose.earR.rz -= pet * 0.22; catV2Rig.pose.earR.rx -= pet * 0.14; }
      if (catV2Rig.pose.spine) { catV2Rig.pose.spine.rx -= pet * 0.10; }
      catV2Rig.markDirty();
    }

    // Category 2 (C2-1): CAT_MOTION_V2 calls rig.resetPose() every update, which marks the rig dirty,
    // so evaluate() re-skinned every vertex every frame even when the final pose was identical.
    // Compare the final pose (all joint channels + blink) against the last evaluated pose; if every
    // value is exactly equal, reuse the cached skinned buffer and min/max Y (evalCount, and therefore
    // the renderer's VBO upload version, stays unchanged). Any difference re-skins exactly as before.
    let data, minY, maxY;
    if (catV2PoseUnchanged()) {
      data = catV2Rig.data;
      minY = catV2SnapMinY;
      maxY = catV2SnapMaxY;
      catV2SkinReuseCount++;
    } else {
      data = catV2Rig.evaluate();
      minY = catV2Rig.lastMinY();
      maxY = catV2Rig.lastMaxY();
      catV2SavePoseSnap(minY, maxY);
    }

    // Supporting surface height under cat (stool seat top, desk tabletop, or floor)
    const nearStool = Math.hypot(cat.x - STOOL.x, cat.z - STOOL.z) <= STOOL.r + 0.14;
    const nearDesk = cat.x <= -XW + DESK.w + 0.06 && cat.z >= DESK.z1 - 0.06 && cat.z <= DESK.z2 + 0.06;
    const CRT_TOP_Y = DESK.h + 0.118 + 0.434;
    const nearCrtTop = cat.x >= -XW + 0.12 && cat.x <= -XW + 0.56 && cat.z >= 2.45 && cat.z <= 3.11;
    const groundY = (cat.onCrt || (nearCrtTop && cat.y >= CRT_TOP_Y - 0.08))
      ? CRT_TOP_Y
      : (cat.onStool || (nearStool && cat.y >= STOOL.h - 0.08))
      ? STOOL.h
      : ((cat.onDesk || (nearDesk && cat.y >= DESK.h - 0.08)) ? DESK.h : 0);

    // Exact per-frame posed minY clamping:
    // - Grounded poses (walk/sit/idle/sleep/crouch/land): rest lowest posed vertex flush on groundY (0 clip, 0 float)
    // - Airborne/held poses: clamp only upward so zero vertices ever penetrate groundY on throws/landings
    const grounded = (mState === "walk" || mState === "sit" || mState === "idle" || mState === "sleep" || mState === "crouch" || mState === "land") && !cat.air && !cat.jump;
    if (grounded) {
      catV2YOffset = (groundY - cat.y) - minY;
    } else {
      catV2YOffset = Math.max(0, (groundY - cat.y) - minY);
    }
    catV2Debug.yOff = +catV2YOffset.toFixed(5);
    catV2Debug.minY = +minY.toFixed(5);
    catV2Debug.maxY = +maxY.toFixed(5);
    catV2Debug.worldMinY = +(cat.y + catV2YOffset + minY).toFixed(5);
    catV2Debug.groundY = groundY;
    catV2Debug.triCount = catV2Rig.triCount;
    catV2Debug.vertexCount = catV2Rig.vertexCount;
    catV2Debug.motionState = mState;
    return data;
  }
  // Fallback (should never trigger when CAT_RIG_V2 is loaded)
  catV2YOffset = 0;
  return new Float32Array(0);
}
// v128 WIP: dynamic sealed booster pack stack on the end table (rebuilt only when the held-pack count changes)
// Pass 3: sawtooth (VVVVVV) crimped foil flange on one short end of a sealed pack.
const CRIMP_TEETH = 12;
function addCrimpFlangeMesh(m, cx, cz, ang, endSign, yb, yt) {
  const nBL = v3Norm([1, 0, -1]);
  const tBL = [Math.SQRT1_2, 0, Math.SQRT1_2];
  const c = Math.cos(ang), s = Math.sin(ang);
  const axU = [tBL[0] * c + nBL[0] * s, 0, tBL[2] * c + nBL[2] * s];
  const axO = [nBL[0] * c - tBL[0] * s, 0, nBL[2] * c - tBL[2] * s];
  const HU = 0.128 * (548 / 1080), HO = 0.128;
  const P = (u, o, y) => [cx + axU[0] * u + axO[0] * o, y, cz + axU[2] * u + axO[2] * o];
  const tri = (a, b, d, n, col) => {
    m.pushVert(a, n, [0, 0], 3, col);
    m.pushVert(b, n, [0, 0], 3, col);
    m.pushVert(d, n, [0, 0], 3, col);
  };
  const quad = (a, b, d, e, n, col) => { tri(a, b, d, n, col); tri(a, d, e, n, col); };
  const yc = (yb + yt) * 0.5;
  const fh = (yt - yb) * 0.22; // flange half-thickness
  const y0 = yc - fh, y1 = yc + fh;
  const oIn = endSign * (HO - 0.003);        // starts just inside the pack end (no gap)
  const base = 0.0045, amp = 0.0090;          // valley / peak protrusion beyond the pack end
  const N = CRIMP_TEETH * 2;                 // 2 segments per tooth
  const outN = [Math.sign(endSign) * axO[0], 0, Math.sign(endSign) * axO[2]];
  const inner = [], outer = [];
  for (let k = 0; k <= N; k++) {
    const u = -HU + (2 * HU) * (k / N);
    const peak = (k % 2) === 1;
    const o = endSign * (HO + base + (peak ? amp : 0));
    inner.push(u); outer.push(o);
  }
  for (let k = 0; k < N; k++) {
    const shade = ((k >> 1) % 2) ? 1.0 : 1.6; // subtle alternating tooth shading
    const col = [PACK_SIDE_COL[0] * shade, PACK_SIDE_COL[1] * shade, PACK_SIDE_COL[2] * shade, 0];
    const u0 = inner[k], u1 = inner[k + 1], o0 = outer[k], o1 = outer[k + 1];
    // top
    quad(P(u0, oIn, y1), P(u1, oIn, y1), P(u1, o1, y1), P(u0, o0, y1), [0, 1, 0], col);
    // bottom
    quad(P(u0, oIn, y0), P(u1, oIn, y0), P(u1, o1, y0), P(u0, o0, y0), [0, -1, 0], col);
    // outer zig-zag edge wall
    const du = u1 - u0, dof = o1 - o0;
    let nx = axU[2] * 0, nz = 0;
    // outward normal in plane: perpendicular to edge direction, pointing away from pack
    const ex = axU[0] * du + axO[0] * dof, ez = axU[2] * du + axO[2] * dof;
    let px = -ez, pz = ex;
    const pl = Math.hypot(px, pz) || 1; px /= pl; pz /= pl;
    if (px * outN[0] + pz * outN[2] < 0) { px = -px; pz = -pz; }
    quad(P(u0, o0, y0), P(u1, o1, y0), P(u1, o1, y1), P(u0, o0, y1), [px, 0, pz], col);
  }
  // end caps at both width extremes
  const capCol = PACK_SIDE_COL;
  for (const [u, sgn] of [[-HU, -1], [HU, 1]]) {
    const n = [sgn * axU[0], 0, sgn * axU[2]];
    const o = outer[u < 0 ? 0 : N];
    quad(P(u, oIn, y0), P(u, o, y0), P(u, o, y1), P(u, oIn, y1), n, capCol);
  }
}
const PACK_SIDE_COL = [0.045, 0.072, 0.078, 0]; // dark matte foil for pack sides / seal rim
function buildPackStackMesh(count) {
  const m = new MeshBuilder();
  const nBL = v3Norm([1, 0, -1]);
  const tBL = [Math.SQRT1_2, 0, Math.SQRT1_2];
  const blPt = (u, y, off) => [
    -XW + (XW - XB) * u + nBL[0] * off,
    y,
    ZCH + (ZB - ZCH) * u + nBL[2] * off
  ];
  const A = ALBUM_SPOT, CL = A.chamLen;
  const cu = (A.tableU0 + A.tableU1) * 0.5, co = A.tableDepth * 0.52;
  const y0 = A.tableY;
  const n = Math.max(0, Math.min(9, count | 0));
  const addOriented = (cx, cz, ang, hu, ho, yb, yt, mat, col, topUV) => {
    const c = Math.cos(ang), s = Math.sin(ang);
    // local axes in world: along-wall tBL and into-room nBL, rotated by ang around Y
    const axU = [tBL[0] * c + nBL[0] * s, 0, tBL[2] * c + nBL[2] * s];
    const axO = [nBL[0] * c - tBL[0] * s, 0, nBL[2] * c - tBL[2] * s];
    const P = (su, so, y) => [cx + axU[0] * su * hu + axO[0] * so * ho, y, cz + axU[2] * su * hu + axO[2] * so * ho];
    const b00 = P(-1, -1, yb), b10 = P(1, -1, yb), b11 = P(1, 1, yb), b01 = P(-1, 1, yb);
    const t00 = P(-1, -1, yt), t10 = P(1, -1, yt), t11 = P(1, 1, yt), t01 = P(-1, 1, yt);
    const uv = topUV || [[0, 1], [1, 1], [1, 0], [0, 0]];
    m.addQuad(t01, t11, t10, t00, uv[3], uv[2], uv[1], uv[0], mat, col, [0, 1, 0]);
    m.addQuad(b00, b10, b11, b01, [0,0],[1,0],[1,1],[0,1], mat, col, [0, -1, 0]);
    const sideMat = topUV ? 7 : mat;
    const sideUV = topUV ? [[0.010, 0.46], [0.070, 0.46], [0.070, 0.06], [0.010, 0.06]] : null;
    if (sideUV) {
      // Pass 2: short ends (crimped seals) solid dark matte foil
      m.addQuad(b01, b11, t11, t01, sideUV[0], sideUV[1], sideUV[2], sideUV[3], 3, PACK_SIDE_COL, axO);
      m.addQuad(b10, b00, t00, t10, sideUV[0], sideUV[1], sideUV[2], sideUV[3], 3, PACK_SIDE_COL, [-axO[0], 0, -axO[2]]);
    } else {
      m.addQuad(b01, b11, t11, t01, [0,0],[1,0],[1,1],[0,1], mat, col, axO);
      m.addQuad(b10, b00, t00, t10, [0,0],[1,0],[1,1],[0,1], mat, col, [-axO[0], 0, -axO[2]]);
    }
    if (topUV) {
      // Pass 2: the long side faces (+/-axU) used to map the ENTIRE props atlas (uv 0..1),
      // showing tan/gold/white strips from the album, plaque and calendar quadrants.
      // Draw them as solid dark matte foil instead (material 3, vertex colour, no texture).
      m.addQuad(b11, b10, t10, t11, [0,0],[1,0],[1,1],[0,1], 3, PACK_SIDE_COL, axU);
      m.addQuad(b00, b01, t01, t00, [0,0],[1,0],[1,1],[0,1], 3, PACK_SIDE_COL, [-axU[0], 0, -axU[2]]);
    } else {
      m.addQuad(b11, b10, t10, t11, [0,0],[1,0],[1,1],[0,1], mat, col, axU);
      m.addQuad(b00, b01, t01, t00, [0,0],[1,0],[1,1],[0,1], mat, col, [-axU[0], 0, -axU[2]]);
    }
  };
  const C0 = blPt(cu, 0, co);
  if (n === 0) {
    // empty wooden tray / coaster
    addOriented(C0[0], C0[2], 0, 0.15, 0.11, y0, y0 + 0.012, 2, [0.27, 0.17, 0.09, 0]);
    addOriented(C0[0], C0[2], 0, 0.125, 0.088, y0 + 0.012, y0 + 0.016, 2, [0.20, 0.12, 0.07, 0]);
    return ensureOutwardCCW(new Float32Array(m.v));
  }
  const jit = [0.00, 0.07, -0.05, 0.04, -0.08, 0.03, -0.02, 0.06, -0.06];
  const ju = [0, 0.004, -0.005, 0.003, -0.002, 0.005, -0.004, 0.002, -0.003];
  const jo = [0, -0.003, 0.004, 0.002, -0.004, 0.003, -0.002, 0.004, -0.003];
  const th = 0.024 * 0.75; // Pass 3: stack step 0.024 -> 0.018 m (25% thinner)
  const PACK_HO = 0.128;
  const PACK_HU = PACK_HO * (548 / 1080); // portrait booster aspect 0.5074
  // Top-face UVs flipped vertically vs the old mapping (which showed the art upside-down and, after a 180 test, mirrored).
  // Inset ~3 texels (3/1024) from the quadrant border: no bleeding from neighbouring quadrants.
  const foilUV = [[0.003, 0.003], [0.497, 0.003], [0.497, 0.497], [0.003, 0.497]];
  for (let i = 0; i < n; i++) {
    const c = blPt(cu + ju[i], 0, co + jo[i]);
    const yb = y0 + i * th, yt = yb + th - 0.0015 * 0.75; // pack thickness 0.0225 -> 0.016875 m
    const top = true;
    // Pass 2: width shrunk so footprint aspect = art aspect 548/1080 (depth 2*0.128 kept)
    addOriented(c[0], c[2], jit[i], PACK_HU, PACK_HO, yb, yt, top ? 7 : 3, top ? [1, 1, 1, 0] : [0.42, 0.20, 0.52, 0], top ? foilUV : null);
    // Pass 3: VVVVVV sawtooth crimped foil seal flanges on both short ends (so = +/-1),
    // replacing the old plain rectangular rim. Centered vertically in the slimmer pack.
    addCrimpFlangeMesh(m, c[0], c[2], jit[i], 1, yb, yt);
    addCrimpFlangeMesh(m, c[0], c[2], jit[i], -1, yb, yt);
  }
  return ensureOutwardCCW(new Float32Array(m.v));
}


// ---------- v130 WIP Pass 2: Dynamic Closed Rectangular 3D Flip Album Mesh ----------
// Built in local coordinates centered at (0, 0, 0):
//   X: [-hw, +hw] (portrait width), Y: [-hh, +hh] (portrait height), Z: [-ht, +ht] (thickness).
// Front cover is at -Z facing -Z so yaw=cam.yaw, pitch=-cam.pitch, roll=0 faces the camera upright,
// and on the shelf roll=+PI/2 lays it sideways with gold "CARD ALBUM" tilted naturally.
function buildAlbumMesh() {
  const m = new MeshBuilder();
  const hw = ALBUM_SPOT.albHalfW || 0.110;
  const hh = ALBUM_SPOT.albHalfH || 0.185;
  const ht = ALBUM_SPOT.albHalfT || 0.026;
  const coverT = 0.0055; // front/back leather board thickness
  const leatherDark = [0.30, 0.15, 0.08, 0];
  const leatherSpine = [0.25, 0.12, 0.06, 0];
  const leatherBack = [0.36, 0.19, 0.10, 0];
  const pageCol = [0.92, 0.89, 0.80, 0];
  const pageLine = [0.68, 0.63, 0.54, 0];

  // Front cover (-Z face, textured with Quadrant 2: stitched leather + gold "CARD ALBUM")
  // Note: looking from -Z toward origin, +X is to the right, +Y is up.
  // UV [0.506..0.994] left->right, [0.006..0.494] top->bottom.
  m.addQuad(
    [-hw, -hh, -ht], [ hw, -hh, -ht], [ hw,  hh, -ht], [-hw,  hh, -ht],
    [0.506, 0.494], [0.994, 0.494], [0.994, 0.006], [0.506, 0.006],
    7, [1, 1, 1, 0], [0, 0, -1]
  );
  // Back cover (+Z face, stitched leather brown)
  m.addQuad(
    [ hw, -hh,  ht], [-hw, -hh,  ht], [-hw,  hh,  ht], [ hw,  hh,  ht],
    [0,0], [1,0], [1,1], [0,1], 3, leatherBack, [0, 0, 1]
  );
  // Top-bound flip-pad leather spine (+Y face, full thickness)
  m.addQuad(
    [-hw,  hh, -ht], [ hw,  hh, -ht], [ hw,  hh,  ht], [-hw,  hh,  ht],
    [0,0], [1,0], [1,1], [0,1], 3, leatherSpine, [0, 1, 0]
  );
  // Front & back cover board rims on the 3 open edges (-X, +X, -Y)
  // Left edge (-X): front board + back board
  m.addQuad([-hw, -hh, -ht + coverT], [-hw, -hh, -ht], [-hw,  hh, -ht], [-hw,  hh, -ht + coverT], [0,0],[1,0],[1,1],[0,1], 3, leatherDark, [-1, 0, 0]);
  m.addQuad([-hw, -hh,  ht], [-hw, -hh,  ht - coverT], [-hw,  hh,  ht - coverT], [-hw,  hh,  ht], [0,0],[1,0],[1,1],[0,1], 3, leatherDark, [-1, 0, 0]);
  // Right edge (+X): front board + back board
  m.addQuad([ hw, -hh, -ht], [ hw, -hh, -ht + coverT], [ hw,  hh, -ht + coverT], [ hw,  hh, -ht], [0,0],[1,0],[1,1],[0,1], 3, leatherDark, [1, 0, 0]);
  m.addQuad([ hw, -hh,  ht - coverT], [ hw, -hh,  ht], [ hw,  hh,  ht], [ hw,  hh,  ht - coverT], [0,0],[1,0],[1,1],[0,1], 3, leatherDark, [1, 0, 0]);
  // Bottom edge (-Y): front board + back board
  m.addQuad([-hw, -hh, -ht], [ hw, -hh, -ht], [ hw, -hh, -ht + coverT], [-hw, -hh, -ht + coverT], [0,0],[1,0],[1,1],[0,1], 3, leatherDark, [0, -1, 0]);
  m.addQuad([-hw, -hh,  ht - coverT], [ hw, -hh,  ht - coverT], [ hw, -hh,  ht], [-hw, -hh,  ht], [0,0],[1,0],[1,1],[0,1], 3, leatherDark, [0, -1, 0]);

  // Inset cream page block on the 3 open sides (-X, +X, -Y)
  const phw = hw - 0.005, phh = hh - 0.005, pht = ht - coverT;
  // Left page edge (-X)
  m.addQuad([-phw, -phh,  pht], [-phw, -phh, -pht], [-phw,  phh, -pht], [-phw,  phh,  pht], [0,0],[1,0],[1,1],[0,1], 3, pageCol, [-1, 0, 0]);
  // Right page edge (+X)
  m.addQuad([ phw, -phh, -pht], [ phw, -phh,  pht], [ phw,  phh,  pht], [ phw,  phh, -pht], [0,0],[1,0],[1,1],[0,1], 3, pageCol, [1, 0, 0]);
  // Bottom page edge (-Y)
  m.addQuad([-phw, -phh, -pht], [ phw, -phh, -pht], [ phw, -phh,  pht], [-phw, -phh,  pht], [0,0],[1,0],[1,1],[0,1], 3, pageCol, [0, -1, 0]);
  // Subtle page-leaf lines along the open edges
  for (let k = 1; k <= 5; k++) {
    const zz = -pht + (2 * pht) * (k / 6);
    const dz = 0.0007;
    m.addQuad([ phw + 0.0005, -phh + 0.004, zz - dz], [ phw + 0.0005, -phh + 0.004, zz + dz], [ phw + 0.0005, phh - 0.004, zz + dz], [ phw + 0.0005, phh - 0.004, zz - dz], [0,0],[1,0],[1,1],[0,1], 3, pageLine, [1, 0, 0]);
    m.addQuad([-phw - 0.0005, -phh + 0.004, zz + dz], [-phw - 0.0005, -phh + 0.004, zz - dz], [-phw - 0.0005, phh - 0.004, zz - dz], [-phw - 0.0005, phh - 0.004, zz + dz], [0,0],[1,0],[1,1],[0,1], 3, pageLine, [-1, 0, 0]);
    m.addQuad([-phw + 0.004, -phh - 0.0005, zz - dz], [ phw - 0.004, -phh - 0.0005, zz - dz], [ phw - 0.004, -phh - 0.0005, zz + dz], [-phw + 0.004, -phh - 0.0005, zz + dz], [0,0],[1,0],[1,1],[0,1], 3, pageLine, [0, -1, 0]);
  }
  return ensureOutwardCCW(new Float32Array(m.v));
}

// Living Street Event Director + Shared Low-Poly 3D Actor VBOs (Twice Pass 6, merged live v130cp14)
// ============================================================================
const PED_SKIN_TONES = [
  [0.95, 0.80, 0.68], // 0: Fair Peach
  [0.89, 0.72, 0.56], // 1: Light Warm Ivory
  [0.83, 0.61, 0.40], // 2: Warm Golden Tan
  [0.69, 0.46, 0.29], // 3: Warm Medium Brown
  [0.49, 0.32, 0.21], // 4: Rich Chestnut Brown
  [0.32, 0.20, 0.13], // 5: Deep Espresso Brown
];

function buildLivingStreetMeshes() {
  const T = [1, 1, 1, 5]; // MAT 16 style=5 -> tinted by uCarPaint!

  const T_SH = [0.80, 0.80, 0.83, 5];  // shaded tintable accent (lapels, cuffs, hood)
  const T_LT = [1.08, 1.08, 1.10, 5];  // lighter tintable highlight
  const C_SHIRT = [0.94, 0.93, 0.91, 2];
  const C_BELT  = [0.14, 0.12, 0.11, 2];
  const C_BRASS = [0.84, 0.68, 0.28, 2];
  const C_DARK  = [0.12, 0.13, 0.16, 2];
  const C_SHOE  = [0.16, 0.14, 0.13, 2];
  const C_SOLE  = [0.88, 0.87, 0.83, 2];
  const C_TIE   = [0.74, 0.16, 0.18, 2];

  // ---- Milestone 1 Smooth Sculpted Loft Helpers (drop-in compatible with apt-scene.js MeshBuilder) ----
  const C_SKIN_SH = [0.95, 0.92, 0.90, 5]; // gentle skin shade for nose/ears across all 6 skin tones

  function loftPoint(ring, a) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const rx = ring.rx;
    const rz = sa >= 0 ? (ring.rzF !== undefined ? ring.rzF : ring.rz) : (ring.rzB !== undefined ? ring.rzB : ring.rz);
    let x = ca * rx;
    let z = (ring.zOff || 0) + sa * rz;
    if (ring.bust && sa > 0) {
      const fMask = Math.pow(sa, 1.35);
      const twin = 0.80 + 0.20 * Math.exp(-Math.pow((Math.abs(ca) - 0.42) / 0.34, 2));
      z += ring.bust * fMask * twin;
    }
    if (ring.glute && sa < 0) {
      const bMask = Math.pow(-sa, 1.25);
      const twin = 0.86 + 0.14 * Math.exp(-Math.pow((Math.abs(ca) - 0.36) / 0.38, 2));
      z -= ring.glute * bMask * twin;
    }
    return [x, ring.y, z];
  }

  function addLoftedTorso(mb, rings, segs, mat, ex, capBot = true, capTop = true) {
    const nr = rings.length;
    const pts = Array.from({ length: nr }, (_, r) =>
      Array.from({ length: segs }, (_, i) => loftPoint(rings[r], (i / segs) * Math.PI * 2))
    );
    const norms = Array.from({ length: nr }, (_, r) =>
      Array.from({ length: segs }, (_, i) => {
        const pU0 = pts[r][(i - 1 + segs) % segs], pU1 = pts[r][(i + 1) % segs];
        const pV0 = pts[Math.max(0, r - 1)][i],    pV1 = pts[Math.min(nr - 1, r + 1)][i];
        const tU = v3Sub(pU1, pU0), tV = v3Sub(pV1, pV0);
        return v3Norm(v3Cross(tV, tU));
      })
    );
    for (let r = 0; r < nr - 1; r++) {
      const v0 = r / (nr - 1), v1 = (r + 1) / (nr - 1);
      for (let i = 0; i < segs; i++) {
        const i1 = (i + 1) % segs;
        const u0 = i / segs, u1 = (i + 1) / segs;
        const shade = (rr, ii) => {
          const ring = rings[rr];
          if (!ring.bust) return ex;
          const a = (ii / segs) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          if (sa < 0.35) return ex;
          const valley = Math.exp(-Math.pow(ca / 0.22, 2)) * Math.min(1, ring.bust / 0.03);
          if (valley < 0.08) return ex;
          const k = 1 - 0.28 * valley;
          return [ex[0] * k, ex[1] * k, ex[2] * k, ex[3]];
        };
        mb.pushVert(pts[r][i],     norms[r][i],     [u0, v0], mat, shade(r, i));
        mb.pushVert(pts[r+1][i],   norms[r+1][i],   [u0, v1], mat, shade(r + 1, i));
        mb.pushVert(pts[r+1][i1],  norms[r+1][i1],  [u1, v1], mat, shade(r + 1, i1));
        mb.pushVert(pts[r][i],     norms[r][i],     [u0, v0], mat, shade(r, i));
        mb.pushVert(pts[r+1][i1],  norms[r+1][i1],  [u1, v1], mat, shade(r + 1, i1));
        mb.pushVert(pts[r][i1],    norms[r][i1],    [u1, v0], mat, shade(r, i1));
      }
    }
    if (capBot) {
      const rb = rings[0];
      const cb = [0, rb.y, rb.zOff || 0];
      for (let i = 0; i < segs; i++) {
        const i1 = (i + 1) % segs;
        mb.pushVert(cb, [0, -1, 0], [0.5, 0.5], mat, ex);
        mb.pushVert(pts[0][i], [0, -1, 0], [0, 0], mat, ex);
        mb.pushVert(pts[0][i1], [0, -1, 0], [1, 0], mat, ex);
      }
    }
    if (capTop) {
      const rt = rings[nr - 1];
      const ct = [0, rt.y, rt.zOff || 0];
      for (let i = 0; i < segs; i++) {
        const i1 = (i + 1) % segs;
        mb.pushVert(ct, [0, 1, 0], [0.5, 0.5], mat, ex);
        mb.pushVert(pts[nr - 1][i1], [0, 1, 0], [1, 0], mat, ex);
        mb.pushVert(pts[nr - 1][i], [0, 1, 0], [0, 0], mat, ex);
      }
    }
  }

  function sampleLoftRing(rings, y) {
    if (y <= rings[0].y) return Object.assign({}, rings[0], { y });
    const last = rings[rings.length - 1];
    if (y >= last.y) return Object.assign({}, last, { y });
    for (let r = 0; r < rings.length - 1; r++) {
      const a = rings[r], b = rings[r + 1];
      if (y >= a.y && y <= b.y) {
        const t = (y - a.y) / ((b.y - a.y) || 1);
        const lerp = (u, v) => u + (v - u) * t;
        const aF = a.rzF !== undefined ? a.rzF : a.rz, bF = b.rzF !== undefined ? b.rzF : b.rz;
        const aB = a.rzB !== undefined ? a.rzB : a.rz, bB = b.rzB !== undefined ? b.rzB : b.rz;
        return {
          y,
          rx: lerp(a.rx, b.rx),
          rzF: lerp(aF, bF),
          rzB: lerp(aB, bB),
          zOff: lerp(a.zOff || 0, b.zOff || 0),
          bust: lerp(a.bust || 0, b.bust || 0),
          glute: lerp(a.glute || 0, b.glute || 0),
        };
      }
    }
    return Object.assign({}, last, { y });
  }

  function expandRing(r, off) {
    return {
      y: r.y, rx: r.rx + off,
      rzF: (r.rzF !== undefined ? r.rzF : r.rz) + off,
      rzB: (r.rzB !== undefined ? r.rzB : r.rz) + off,
      zOff: r.zOff || 0, bust: r.bust || 0, glute: r.glute || 0
    };
  }

  function addFlushBelt(mb, rings, y0, y1, off, segs, mat, ex, withBuckle) {
    const r0 = sampleLoftRing(rings, y0), r1 = sampleLoftRing(rings, y1);
    const bandRings = [
      expandRing({ ...r0, y: y0 - 0.002 }, -0.002),
      expandRing(r0, off),
      expandRing(r1, off),
      expandRing({ ...r1, y: y1 + 0.002 }, -0.002),
    ];
    addLoftedTorso(mb, bandRings, segs, mat, ex, false, false);
    if (withBuckle) {
      const ym = (y0 + y1) * 0.5;
      const rm = sampleLoftRing(rings, ym);
      const fp = loftPoint(expandRing(rm, off), Math.PI * 0.5);
      mb.addBox(-0.020, y0 - 0.002, fp[2] - 0.003, 0.020, y1 + 0.002, fp[2] + 0.008, 16, C_BRASS);
    }
  }

  function addFrontPatch(mb, rings, yLevels, aHalfs, off, segsU, mat, ex) {
    const nr = yLevels.length;
    const pts = [];
    for (let r = 0; r < nr; r++) {
      const rg = expandRing(sampleLoftRing(rings, yLevels[r]), off);
      const ah = aHalfs[r];
      const row = [];
      for (let i = 0; i <= segsU; i++) {
        const a = Math.PI * 0.5 - ah + (i / segsU) * (ah * 2);
        row.push(loftPoint(rg, a));
      }
      pts.push(row);
    }
    for (let r = 0; r < nr - 1; r++) {
      for (let i = 0; i < segsU; i++) {
        const p00 = pts[r][i], p01 = pts[r][i + 1], p10 = pts[r + 1][i], p11 = pts[r + 1][i + 1];
        const n = v3Norm(v3Cross(v3Sub(p10, p00), v3Sub(p01, p00)));
        mb.pushVert(p00, n, [0, 0], mat, ex);
        mb.pushVert(p10, n, [0, 1], mat, ex);
        mb.pushVert(p11, n, [1, 1], mat, ex);
        mb.pushVert(p00, n, [0, 0], mat, ex);
        mb.pushVert(p11, n, [1, 1], mat, ex);
        mb.pushVert(p01, n, [1, 0], mat, ex);
      }
    }
  }

  function addLapels(mb, rings, yBot, yTop, off, mat, ex) {
    for (const side of [-1, 1]) {
      const yL = [yBot, (yBot + yTop) * 0.52, yTop];
      const aInner = [0.06, 0.25, 0.37];
      const aOuter = [0.22, 0.54, 0.64];
      const pts = yL.map((y, r) => {
        const rg = expandRing(sampleLoftRing(rings, y), off);
        const a0 = Math.PI * 0.5 + side * aInner[r];
        const a1 = Math.PI * 0.5 + side * aOuter[r];
        return side > 0 ? [loftPoint(rg, a0), loftPoint(rg, a1)] : [loftPoint(rg, a1), loftPoint(rg, a0)];
      });
      for (let r = 0; r < 2; r++) {
        const p00 = pts[r][0], p01 = pts[r][1], p10 = pts[r + 1][0], p11 = pts[r + 1][1];
        const n = v3Norm(v3Cross(v3Sub(p10, p00), v3Sub(p01, p00)));
        mb.pushVert(p00, n, [0, 0], mat, ex);
        mb.pushVert(p10, n, [0, 1], mat, ex);
        mb.pushVert(p11, n, [1, 1], mat, ex);
        mb.pushVert(p00, n, [0, 0], mat, ex);
        mb.pushVert(p11, n, [1, 1], mat, ex);
        mb.pushVert(p01, n, [1, 0], mat, ex);
      }
    }
  }


  // ---- Milestone 2: sculpted collar rims + coat buttons ----
  function addCollarRim(mb, rings, y0, y1, off) {
    const r0 = sampleLoftRing(rings, y0);
    const r1 = sampleLoftRing(rings, y1);
    const band = [
      expandRing({ ...r0, y: y0 }, off),
      expandRing({ ...r0, y: y0 + 0.010 }, off + 0.012),
      expandRing({ ...r1, y: y1 }, off + 0.006),
      expandRing({ ...r1, y: y1 + 0.006 }, off - 0.004),
    ];
    addLoftedTorso(mb, band, 10, 16, T_SH, false, false);
  }
  function addCoatButtons(mb, rings, ys, ex) {
    for (const y of ys) {
      const rg = expandRing(sampleLoftRing(rings, y), 0.012);
      const fp = loftPoint(rg, Math.PI * 0.5);
      mb.addEllipsoid(0.0, y, fp[2] + 0.003, 0.010, 0.010, 0.006, 6, 3, 16, ex || C_BRASS);
    }
  }


  // Milestone 2: centered skin V-neck. Built in X directly so the opening stays symmetric.
  function addSkinVNeck(mb, rings, yBot, yTop, halfTop, zLift = 0.0016) {
    const ys = [yBot, yBot + (yTop - yBot) * 0.38, yBot + (yTop - yBot) * 0.72, yTop];
    const halves = [0.004, halfTop * 0.34, halfTop * 0.72, halfTop];
    const left = [], right = [];
    for (let i = 0; i < ys.length; i++) {
      const rg = expandRing(sampleLoftRing(rings, ys[i]), 0.003);
      const c = loftPoint(rg, Math.PI * 0.5);
      const zEdge = (x) => {
        let best = loftPoint(rg, Math.PI * 0.5);
        for (let k = 0; k <= 40; k++) {
          const a = Math.PI * 0.15 + (Math.PI * 0.70) * (k / 40);
          const pt = loftPoint(rg, a);
          if (Math.abs(pt[0] - x) < Math.abs(best[0] - x)) best = pt;
        }
        const front = loftPoint(rg, Math.PI * 0.5);
        return Math.max(best[2], front[2]) + zLift;
      };
      left.push([-halves[i], ys[i], zEdge(halves[i])]);
      right.push([ halves[i], ys[i], zEdge(halves[i])]);
    }
    for (let i = 0; i < ys.length - 1; i++) {
      const p00 = left[i], p01 = right[i], p10 = left[i + 1], p11 = right[i + 1];
      const n = [0, 0, 1];
      mb.pushVert(p00, n, [0, 0], 16, T);
      mb.pushVert(p01, n, [1, 0], 16, T);
      mb.pushVert(p11, n, [1, 1], 16, T);
      mb.pushVert(p00, n, [0, 0], 16, T);
      mb.pushVert(p11, n, [1, 1], 16, T);
      mb.pushVert(p10, n, [0, 1], 16, T);
    }
  }


  // ---- Milestone 3: collars that hug the neck instead of a flat shoulder shelf ----
  function addSuitCollar(mb, rings) {
    // Stand-up collar band hugging the back and sides of the neck, open at the front V.
    const segs = 18;
    const a0 = Math.PI * 0.5 + 0.62, a1 = Math.PI * 0.5 + Math.PI * 2 - 0.62;
    const rows = [
      { y: 0.500, off: 0.003 },
      { y: 0.546, off: 0.005 },
      { y: 0.562, off: 0.001 },
    ];
    const grid = rows.map(rw => {
      const rg = expandRing(sampleLoftRing(rings, Math.min(rw.y, 0.548)), rw.off);
      const row = [];
      for (let i = 0; i <= segs; i++) {
        const a = a0 + (a1 - a0) * (i / segs);
        const pt = loftPoint(rg, a);
        row.push([pt[0], rw.y, pt[2]]);
      }
      return row;
    });
    for (let r = 0; r < rows.length - 1; r++) {
      for (let i = 0; i < segs; i++) {
        const p00 = grid[r][i], p01 = grid[r][i + 1], p10 = grid[r + 1][i], p11 = grid[r + 1][i + 1];
        const n = v3Norm(v3Cross(v3Sub(p01, p00), v3Sub(p10, p00)));
        mb.pushVert(p00, n, [0, 0], 16, T_SH); mb.pushVert(p01, n, [1, 0], 16, T_SH); mb.pushVert(p11, n, [1, 1], 16, T_SH);
        mb.pushVert(p00, n, [0, 0], 16, T_SH); mb.pushVert(p11, n, [1, 1], 16, T_SH); mb.pushVert(p10, n, [0, 1], 16, T_SH);
      }
    }
    // Turned-down collar wings sloping from the neck sides down onto the lapels.
    for (const side of [-1, 1]) {
      const spec = [
        { y: 0.540, ai: 0.34, ao: 0.50 },
        { y: 0.500, ai: 0.26, ao: 0.42 },
        { y: 0.455, ai: 0.16, ao: 0.32 },
      ];
      const pts = spec.map(sp => {
        const rg = expandRing(sampleLoftRing(rings, sp.y), 0.014);
        const i0 = Math.PI * 0.5 + side * sp.ai, i1 = Math.PI * 0.5 + side * sp.ao;
        const A = loftPoint(rg, i0), B = loftPoint(rg, i1);
        return side > 0 ? [A, B] : [B, A];
      });
      for (let r = 0; r < 2; r++) {
        const p00 = pts[r][0], p01 = pts[r][1], p10 = pts[r + 1][0], p11 = pts[r + 1][1];
        const n = [0, 0.3, 1];
        mb.pushVert(p00, n, [0, 0], 16, T_SH); mb.pushVert(p10, n, [0, 1], 16, T_SH); mb.pushVert(p11, n, [1, 1], 16, T_SH);
        mb.pushVert(p00, n, [0, 0], 16, T_SH); mb.pushVert(p11, n, [1, 1], 16, T_SH); mb.pushVert(p01, n, [1, 0], 16, T_SH);
      }
    }
  }
  function addHoodieCollar(mb) {
    // Soft rounded roll around the neck opening, sized to the thick neck.
    const band = [
      { y: 0.492, rx: 0.104, rzF: 0.100, rzB: 0.102 },
      { y: 0.512, rx: 0.124, rzF: 0.120, rzB: 0.122 },
      { y: 0.540, rx: 0.126, rzF: 0.120, rzB: 0.124 },
      { y: 0.562, rx: 0.108, rzF: 0.102, rzB: 0.106 },
    ];
    addLoftedTorso(mb, band, 16, 16, T_SH, false, false);
  }

  // 1a) male_normal: sculpted athletic suit jacket, sloped rounded shoulders, flush shirt V, tie, lapels & belt
  const ringsMaleNormal = [
    { y: -0.08, rx: 0.172, rzF: 0.110, rzB: 0.114 },
    { y:  0.00, rx: 0.164, rzF: 0.106, rzB: 0.110 },
    { y:  0.12, rx: 0.156, rzF: 0.108, rzB: 0.106 },
    { y:  0.27, rx: 0.178, rzF: 0.124, rzB: 0.112 },
    { y:  0.41, rx: 0.224, rzF: 0.128, rzB: 0.116 },
    { y:  0.482, rx: 0.210, rzF: 0.108, rzB: 0.104 },
    { y:  0.528, rx: 0.124, rzF: 0.078, rzB: 0.078 },
    { y:  0.550, rx: 0.068, rzF: 0.064, rzB: 0.064 },
  ];
  const mTorsoMaleNormal = new MeshBuilder();
  addLoftedTorso(mTorsoMaleNormal, ringsMaleNormal, 12, 16, T);
  mTorsoMaleNormal.addEllipsoid(-0.166, 0.452, 0.0, 0.044, 0.042, 0.050, 8, 5, 16, T);
  mTorsoMaleNormal.addEllipsoid( 0.166, 0.452, 0.0, 0.044, 0.042, 0.050, 8, 5, 16, T);
  addFrontPatch(mTorsoMaleNormal, ringsMaleNormal, [0.30, 0.42, 0.525], [0.08, 0.28, 0.44], 0.006, 4, 16, C_SHIRT);
  addFrontPatch(mTorsoMaleNormal, ringsMaleNormal, [0.24, 0.39, 0.510], [0.07, 0.08, 0.09], 0.015, 2, 16, C_TIE);
  addLapels(mTorsoMaleNormal, ringsMaleNormal, 0.29, 0.528, 0.011, 16, T_SH);
  addFlushBelt(mTorsoMaleNormal, ringsMaleNormal, -0.025, 0.018, 0.007, 12, 16, C_BELT, true);
  addCoatButtons(mTorsoMaleNormal, ringsMaleNormal, [0.08, 0.16, 0.24]);
  addSuitCollar(mTorsoMaleNormal, ringsMaleNormal);

  // 1b) female_normal: graceful sloped shoulders, subtle bust, cinched waist, flared A-line coat (zero leg clipping!)
  const ringsFemaleNormal = [
    { y: -0.17, rx: 0.208, rzF: 0.138, rzB: 0.148 },
    { y: -0.08, rx: 0.186, rzF: 0.126, rzB: 0.136 },
    { y:  0.01, rx: 0.162, rzF: 0.112, rzB: 0.122 },
    { y:  0.11, rx: 0.126, rzF: 0.094, rzB: 0.098 },
    { y:  0.21, rx: 0.136, rzF: 0.100, rzB: 0.100 },
    { y:  0.30, rx: 0.148, rzF: 0.110, rzB: 0.104, bust: 0.006 },
    { y:  0.345, rx: 0.158, rzF: 0.118, rzB: 0.104, bust: 0.020 },
    { y:  0.372, rx: 0.166, rzF: 0.124, rzB: 0.104, bust: 0.030 },
    { y:  0.390, rx: 0.174, rzF: 0.123, rzB: 0.104, bust: 0.028 },
    { y:  0.408, rx: 0.182, rzF: 0.118, rzB: 0.104, bust: 0.020 },
    { y:  0.430, rx: 0.188, rzF: 0.110, rzB: 0.104, bust: 0.008 },
    { y:  0.480, rx: 0.180, rzF: 0.092, rzB: 0.092 },
    { y:  0.522, rx: 0.104, rzF: 0.068, rzB: 0.068 },
    { y:  0.545, rx: 0.058, rzF: 0.056, rzB: 0.056 },
  ];
  const mSkinVFemaleNormal = new MeshBuilder();
  const mTorsoFemaleNormal = new MeshBuilder();
  addLoftedTorso(mTorsoFemaleNormal, ringsFemaleNormal, 12, 16, T);
  mTorsoFemaleNormal.addEllipsoid(-0.136, 0.450, 0.0, 0.038, 0.038, 0.046, 8, 5, 16, T);
  mTorsoFemaleNormal.addEllipsoid( 0.136, 0.450, 0.0, 0.038, 0.038, 0.046, 8, 5, 16, T);
  addSkinVNeck(mSkinVFemaleNormal, ringsFemaleNormal, 0.355, 0.548, 0.070, 0.012);
  addLapels(mTorsoFemaleNormal, ringsFemaleNormal, 0.34, 0.546, 0.008, 16, T_SH);
  addFlushBelt(mTorsoFemaleNormal, ringsFemaleNormal, 0.085, 0.130, 0.007, 12, 16, C_BELT, true);
  addCoatButtons(mTorsoFemaleNormal, ringsFemaleNormal, [0.18, 0.26]);

  // 1c) male_heavy: broad rounded shoulders, natural rounded belly loft, flush kangaroo pocket & sculpted folded hood
  const ringsMaleHeavy = [
    { y: -0.08, rx: 0.228, rzF: 0.165, rzB: 0.140, zOff: 0.012 },
    { y:  0.04, rx: 0.244, rzF: 0.198, rzB: 0.142, zOff: 0.024 },
    { y:  0.17, rx: 0.248, rzF: 0.208, rzB: 0.140, zOff: 0.026 },
    { y:  0.31, rx: 0.238, rzF: 0.184, rzB: 0.136, zOff: 0.016 },
    { y:  0.42, rx: 0.256, rzF: 0.154, rzB: 0.134, zOff: 0.005 },
    { y:  0.490, rx: 0.240, rzF: 0.126, rzB: 0.122 },
    { y:  0.532, rx: 0.144, rzF: 0.090, rzB: 0.090 },
    { y:  0.552, rx: 0.078, rzF: 0.074, rzB: 0.074 },
  ];
  const mTorsoMaleHeavy = new MeshBuilder();
  addLoftedTorso(mTorsoMaleHeavy, ringsMaleHeavy, 12, 16, T);
  mTorsoMaleHeavy.addEllipsoid(-0.194, 0.454, 0.0, 0.048, 0.046, 0.056, 8, 5, 16, T);
  mTorsoMaleHeavy.addEllipsoid( 0.194, 0.454, 0.0, 0.048, 0.046, 0.056, 8, 5, 16, T);
  addFrontPatch(mTorsoMaleHeavy, ringsMaleHeavy, [0.03, 0.11, 0.19], [0.56, 0.50, 0.36], 0.010, 6, 16, T_SH);
  addFlushBelt(mTorsoMaleHeavy, ringsMaleHeavy, -0.078, -0.038, 0.005, 12, 16, T_SH, false);
  // Sculpted folded hood resting flush against the back of the collar
  addHoodieCollar(mTorsoMaleHeavy);
  mTorsoMaleHeavy.addEllipsoid( 0.00, 0.500, -0.112, 0.118, 0.056, 0.060, 10, 6, 16, T_SH);
  mTorsoMaleHeavy.addEllipsoid(-0.072, 0.520, -0.052, 0.052, 0.034, 0.052, 6, 4, 16, T_SH);
  mTorsoMaleHeavy.addEllipsoid( 0.072, 0.520, -0.052, 0.052, 0.034, 0.052, 6, 4, 16, T_SH);
  for (const sx of [-1, 1]) {
    const pTop = loftPoint(expandRing(sampleLoftRing(ringsMaleHeavy, 0.515), 0.008), Math.PI * 0.5 + sx * 0.22);
    const pBot = loftPoint(expandRing(sampleLoftRing(ringsMaleHeavy, 0.350), 0.008), Math.PI * 0.5 + sx * 0.16);
    mTorsoMaleHeavy.addCyl(pBot, pTop, 0.007, 0.007, 5, 16, C_SHIRT);
    // drawstring aglets
    mTorsoMaleHeavy.addCyl([pBot[0], pBot[1] + 0.004, pBot[2]], [pBot[0], pBot[1] - 0.022, pBot[2] + 0.002], 0.009, 0.007, 5, 16, C_SHIRT);
  }
  // kangaroo pocket: flush darker border strips that follow the pocket patch
  {
    const edge = (x, y) => {
      const rg = expandRing(sampleLoftRing(ringsMaleHeavy, y), 0.014);
      let best = loftPoint(rg, Math.PI * 0.5);
      for (let k = 0; k <= 24; k++) {
        const a = Math.PI * 0.15 + Math.PI * 0.70 * (k / 24);
        const pt = loftPoint(rg, a);
        if (Math.abs(pt[0] - x) < Math.abs(best[0] - x)) best = pt;
      }
      return [x, y, best[2] + 0.003];
    };
    const tl = edge(-0.108, 0.186), tr = edge(0.108, 0.186);
    const bl = edge(-0.124, 0.038), br = edge(0.124, 0.038);
    const strip = (a, b, w) => {
      mTorsoMaleHeavy.addCyl(a, b, w, w, 4, 16, T_SH);
    };
    strip(tl, tr, 0.0036);
    strip(bl, br, 0.0036);
    strip(tl, bl, 0.0036);
    strip(tr, br, 0.0036);
  }
  // ribbed hem band, flush with the hoodie bottom
  addFlushBelt(mTorsoMaleHeavy, ringsMaleHeavy, -0.076, -0.036, 0.007, 12, 16, T_SH, false);

  // 1d) female_heavy: fuller plus-size draped coat, soft sloped shoulders, smooth full bust/mid/hips, flush belt
  const ringsFemaleHeavy = [
    { y: -0.17, rx: 0.248, rzF: 0.174, rzB: 0.188, zOff: -0.005 },
    { y: -0.06, rx: 0.236, rzF: 0.166, rzB: 0.180, glute: 0.016 },
    { y:  0.04, rx: 0.218, rzF: 0.154, rzB: 0.156 },
    { y:  0.14, rx: 0.198, rzF: 0.148, rzB: 0.140 },
    { y:  0.25, rx: 0.206, rzF: 0.150, rzB: 0.136, bust: 0.004 },
    { y:  0.325, rx: 0.214, rzF: 0.168, rzB: 0.132, bust: 0.026 },
    { y:  0.355, rx: 0.217, rzF: 0.170, rzB: 0.130, bust: 0.032 },
    { y:  0.382, rx: 0.220, rzF: 0.168, rzB: 0.128, bust: 0.032 },
    { y:  0.408, rx: 0.222, rzF: 0.156, rzB: 0.126, bust: 0.022 },
    { y:  0.432, rx: 0.224, rzF: 0.138, rzB: 0.124, bust: 0.009 },
    { y:  0.475, rx: 0.208, rzF: 0.110, rzB: 0.110 },
    { y:  0.525, rx: 0.118, rzF: 0.076, rzB: 0.076 },
    { y:  0.550, rx: 0.064, rzF: 0.062, rzB: 0.062 },
  ];
  const mSkinVFemaleHeavy = new MeshBuilder();
  const mTorsoFemaleHeavy = new MeshBuilder();
  addLoftedTorso(mTorsoFemaleHeavy, ringsFemaleHeavy, 12, 16, T);
  mTorsoFemaleHeavy.addEllipsoid(-0.166, 0.448, 0.0, 0.044, 0.042, 0.050, 8, 5, 16, T);
  mTorsoFemaleHeavy.addEllipsoid( 0.166, 0.448, 0.0, 0.044, 0.042, 0.050, 8, 5, 16, T);
  addSkinVNeck(mSkinVFemaleHeavy, ringsFemaleHeavy, 0.355, 0.550, 0.072, 0.012);
  addLapels(mTorsoFemaleHeavy, ringsFemaleHeavy, 0.34, 0.548, 0.008, 16, T_SH);
  addFlushBelt(mTorsoFemaleHeavy, ringsFemaleHeavy, 0.110, 0.155, 0.007, 12, 16, C_BELT, true);
  addCoatButtons(mTorsoFemaleHeavy, ringsFemaleHeavy, [0.20, 0.29, 0.37]);

  // 1e) female_busty (sprinkled variant): smooth rounded multi-ring bust arc integrated into loft, slim waist, flared hem
  const ringsFemaleBusty = [
    { y: -0.15, rx: 0.198, rzF: 0.134, rzB: 0.146 },
    { y: -0.06, rx: 0.184, rzF: 0.124, rzB: 0.138, glute: 0.012 },
    { y:  0.02, rx: 0.160, rzF: 0.106, rzB: 0.116 },
    { y:  0.11, rx: 0.116, rzF: 0.088, rzB: 0.092 },
    { y:  0.19, rx: 0.130, rzF: 0.100, rzB: 0.096, bust: 0.004 },
    { y:  0.255, rx: 0.148, rzF: 0.114, rzB: 0.100, bust: 0.012 },
    { y:  0.300, rx: 0.158, rzF: 0.128, rzB: 0.102, bust: 0.030 },
    { y:  0.328, rx: 0.164, rzF: 0.140, rzB: 0.102, bust: 0.046 },
    { y:  0.350, rx: 0.170, rzF: 0.150, rzB: 0.102, bust: 0.058 },
    { y:  0.368, rx: 0.174, rzF: 0.152, rzB: 0.102, bust: 0.060 },
    { y:  0.386, rx: 0.177, rzF: 0.150, rzB: 0.101, bust: 0.056 },
    { y:  0.402, rx: 0.181, rzF: 0.142, rzB: 0.101, bust: 0.044 },
    { y:  0.418, rx: 0.184, rzF: 0.136, rzB: 0.100, bust: 0.038 },
    { y:  0.440, rx: 0.186, rzF: 0.120, rzB: 0.099, bust: 0.020 },
    { y:  0.458, rx: 0.186, rzF: 0.106, rzB: 0.098, bust: 0.008 },
    { y:  0.482, rx: 0.178, rzF: 0.090, rzB: 0.090 },
    { y:  0.525, rx: 0.104, rzF: 0.066, rzB: 0.066 },
    { y:  0.545, rx: 0.056, rzF: 0.054, rzB: 0.054 },
  ];
  const mSkinVFemaleBusty = new MeshBuilder();
  const mTorsoFemaleBusty = new MeshBuilder();
  addLoftedTorso(mTorsoFemaleBusty, ringsFemaleBusty, 14, 16, T);
  mTorsoFemaleBusty.addEllipsoid(-0.134, 0.450, 0.0, 0.038, 0.038, 0.046, 8, 5, 16, T);
  mTorsoFemaleBusty.addEllipsoid( 0.134, 0.450, 0.0, 0.038, 0.038, 0.046, 8, 5, 16, T);
  addSkinVNeck(mSkinVFemaleBusty, ringsFemaleBusty, 0.355, 0.552, 0.074, 0.014);
  addLapels(mTorsoFemaleBusty, ringsFemaleBusty, 0.35, 0.546, 0.008, 16, T_SH);
  addFlushBelt(mTorsoFemaleBusty, ringsFemaleBusty, 0.085, 0.128, 0.007, 14, 16, C_BELT, true);
  addCoatButtons(mTorsoFemaleBusty, ringsFemaleBusty, [0.18, 0.27]);

  // 1f) female_curvy_hip (sprinkled variant): smooth rounded hourglass hips & curved rear glute arc (ZERO sharp wedge!)
  const ringsFemaleCurvyHip = [
    { y: -0.16, rx: 0.214, rzF: 0.130, rzB: 0.158, zOff: -0.010, glute: 0.014 },
    { y: -0.115, rx: 0.230, rzF: 0.132, rzB: 0.174, zOff: -0.014, glute: 0.032 },
    { y: -0.060, rx: 0.232, rzF: 0.130, rzB: 0.178, zOff: -0.015, glute: 0.038 },
    { y: -0.005, rx: 0.220, rzF: 0.122, rzB: 0.168, zOff: -0.014, glute: 0.032 },
    { y:  0.055, rx: 0.180, rzF: 0.106, rzB: 0.138, zOff: -0.008, glute: 0.016 },
    { y:  0.130, rx: 0.114, rzF: 0.088, rzB: 0.094, zOff:  0.000 },
    { y:  0.230, rx: 0.128, rzF: 0.096, rzB: 0.096 },
    { y:  0.320, rx: 0.144, rzF: 0.106, rzB: 0.102, bust: 0.006 },
    { y:  0.355, rx: 0.154, rzF: 0.116, rzB: 0.102, bust: 0.020 },
    { y:  0.380, rx: 0.164, rzF: 0.122, rzB: 0.102, bust: 0.028 },
    { y:  0.396, rx: 0.172, rzF: 0.121, rzB: 0.101, bust: 0.026 },
    { y:  0.412, rx: 0.178, rzF: 0.116, rzB: 0.101, bust: 0.018 },
    { y:  0.432, rx: 0.184, rzF: 0.107, rzB: 0.100, bust: 0.007 },
    { y:  0.482, rx: 0.176, rzF: 0.090, rzB: 0.090 },
    { y:  0.522, rx: 0.102, rzF: 0.066, rzB: 0.066 },
    { y:  0.545, rx: 0.056, rzF: 0.054, rzB: 0.054 },
  ];
  const mSkinVFemaleCurvyHip = new MeshBuilder();
  const mTorsoFemaleCurvyHip = new MeshBuilder();
  addLoftedTorso(mTorsoFemaleCurvyHip, ringsFemaleCurvyHip, 14, 16, T);
  mTorsoFemaleCurvyHip.addEllipsoid(-0.132, 0.450, 0.0, 0.038, 0.038, 0.046, 8, 5, 16, T);
  mTorsoFemaleCurvyHip.addEllipsoid( 0.132, 0.450, 0.0, 0.038, 0.038, 0.046, 8, 5, 16, T);
  addSkinVNeck(mSkinVFemaleCurvyHip, ringsFemaleCurvyHip, 0.355, 0.548, 0.070, 0.012);
  addLapels(mTorsoFemaleCurvyHip, ringsFemaleCurvyHip, 0.34, 0.546, 0.008, 16, T_SH);
  addFlushBelt(mTorsoFemaleCurvyHip, ringsFemaleCurvyHip, 0.105, 0.148, 0.007, 14, 16, C_BELT, true);
  addCoatButtons(mTorsoFemaleCurvyHip, ringsFemaleCurvyHip, [0.20, 0.28]);

  // 2) Sculpted Smooth Head: tapered neck -> jawline -> cheeks -> brow -> rounded dome + sculpted nose & ears
  const mHead = new MeshBuilder();
  const ringsHead = [
    { y: -0.025, rx: 0.052, rzF: 0.050, rzB: 0.052 },
    { y:  0.048, rx: 0.048, rzF: 0.048, rzB: 0.050 },
    { y:  0.068, rx: 0.066, rzF: 0.076, rzB: 0.066, zOff: 0.006 },
    { y:  0.115, rx: 0.088, rzF: 0.094, rzB: 0.088, zOff: 0.004 },
    { y:  0.175, rx: 0.094, rzF: 0.096, rzB: 0.096 },
    { y:  0.225, rx: 0.088, rzF: 0.090, rzB: 0.094, zOff: -0.004 },
    { y:  0.258, rx: 0.062, rzF: 0.064, rzB: 0.068, zOff: -0.006 },
    { y:  0.274, rx: 0.026, rzF: 0.028, rzB: 0.028, zOff: -0.006 },
  ];
  addLoftedTorso(mHead, ringsHead, 10, 16, T);
  mHead.addEllipsoid( 0.000, 0.140,  0.098, 0.017, 0.018, 0.020, 12, 8, 16, C_SKIN_SH);
  mHead.addEllipsoid(-0.093, 0.155, -0.002, 0.013, 0.024, 0.016, 6, 4, 16, C_SKIN_SH);
  mHead.addEllipsoid( 0.093, 0.155, -0.002, 0.013, 0.024, 0.016, 6, 4, 16, C_SKIN_SH);

  // Milestone 2: male_heavy fuller neck, wider rounder face, fuller cheeks/jaw, subtle double chin
  const mHeadHeavy = new MeshBuilder();
  const ringsHeadHeavy = [
    { y: -0.045, rx: 0.096, rzF: 0.092, rzB: 0.090 },
    { y:  0.018, rx: 0.094, rzF: 0.092, rzB: 0.088 },
    { y:  0.052, rx: 0.108, rzF: 0.104, rzB: 0.094, zOff: 0.006 },
    { y:  0.078, rx: 0.122, rzF: 0.118, rzB: 0.100, zOff: 0.008 },
    { y:  0.112, rx: 0.132, rzF: 0.124, rzB: 0.108, zOff: 0.006 },
    { y:  0.172, rx: 0.128, rzF: 0.118, rzB: 0.112 },
    { y:  0.224, rx: 0.112, rzF: 0.106, rzB: 0.108, zOff: -0.004 },
    { y:  0.258, rx: 0.076, rzF: 0.074, rzB: 0.078, zOff: -0.006 },
    { y:  0.276, rx: 0.030, rzF: 0.032, rzB: 0.032, zOff: -0.006 },
  ];
  addLoftedTorso(mHeadHeavy, ringsHeadHeavy, 12, 16, T);
  // slightly fuller sculpted nose
  mHeadHeavy.addEllipsoid( 0.000, 0.142,  0.120, 0.024, 0.022, 0.026, 8, 6, 16, C_SKIN_SH);
  // fuller ears
  mHeadHeavy.addEllipsoid(-0.124, 0.155, -0.002, 0.018, 0.032, 0.022, 6, 4, 16, C_SKIN_SH);
  mHeadHeavy.addEllipsoid( 0.124, 0.155, -0.002, 0.018, 0.032, 0.022, 6, 4, 16, C_SKIN_SH);
  // jaw shelf, then a separate lower double-chin roll so the mouth sits above the fold
  mHeadHeavy.addEllipsoid( 0.000, 0.062,  0.086, 0.086, 0.028, 0.046, 8, 4, 16, T);
  mHeadHeavy.addEllipsoid( 0.000, 0.018,  0.058, 0.074, 0.032, 0.054, 8, 4, 16, T);
  // subtle jaw crease separating the face from the double chin
  const C_CREASE = [0.72, 0.62, 0.54, 5];
  mHeadHeavy.addEllipsoid( 0.000, 0.040,  0.108, 0.052, 0.006, 0.010, 8, 3, 16, C_CREASE);
  // ---- Milestone 2: clean stylized face (dark eye beads, mouth) + hair-matched brows ----
  const C_EYE = [0.07, 0.06, 0.06, 2];
  const C_LIP = [0.62, 0.40, 0.38, 5];
  const C_SCLERA = [0.97, 0.97, 0.95, 2];
  const C_PUPIL = [0.04, 0.035, 0.035, 2];
  const C_SMILE = [0.16, 0.09, 0.08, 2];
  const mFaceEyes = new MeshBuilder();
  for (const sx of [-1, 1]) {
    mFaceEyes.addEllipsoid(sx * 0.035, 0.168, 0.090, 0.023, 0.027, 0.010, 10, 6, 16, C_SCLERA);
    mFaceEyes.addEllipsoid(sx * 0.031, 0.167, 0.099, 0.0095, 0.0115, 0.0055, 10, 6, 16, C_PUPIL);
  }
  const mFaceMouth = new MeshBuilder();
  for (let i = -5; i <= 5; i++) {
    const t = i / 5;
    const x = t * 0.028;
    const y = 0.096 + 0.010 * t * t;
    const z = 0.091 - 0.006 * t * t;
    mFaceMouth.addEllipsoid(x, y, z, 0.0052, 0.0034, 0.0042, 6, 4, 16, C_SMILE);
  }
  mFaceMouth.addEllipsoid(-0.031, 0.110, 0.084, 0.0026, 0.0055, 0.0036, 5, 3, 16, C_SMILE);
  mFaceMouth.addEllipsoid( 0.031, 0.110, 0.084, 0.0026, 0.0055, 0.0036, 5, 3, 16, C_SMILE);
  const mFaceEyesHeavy = new MeshBuilder();
  for (const sx of [-1, 1]) {
    mFaceEyesHeavy.addEllipsoid(sx * 0.040, 0.168, 0.116, 0.026, 0.030, 0.012, 10, 6, 16, C_SCLERA);
    mFaceEyesHeavy.addEllipsoid(sx * 0.038, 0.167, 0.128, 0.011, 0.013, 0.006, 10, 6, 16, C_PUPIL);
  }
  const mFaceMouthHeavy = new MeshBuilder();
  // Moral Orel smile lifted and pushed forward, centered just under the nose and well above the double-chin fold.
  for (let i = -6; i <= 6; i++) {
    const t = i / 6;
    const x = t * 0.036;
    const y = 0.112 + 0.012 * t * t;
    const z = 0.140 - 0.008 * t * t;
    mFaceMouthHeavy.addEllipsoid(x, y, z, 0.0064, 0.0042, 0.0050, 5, 3, 16, C_SMILE);
  }
  mFaceMouthHeavy.addEllipsoid(-0.040, 0.128, 0.132, 0.0032, 0.0064, 0.0042, 5, 3, 16, C_SMILE);
  mFaceMouthHeavy.addEllipsoid( 0.040, 0.128, 0.132, 0.0032, 0.0064, 0.0042, 5, 3, 16, C_SMILE);
  const mBrowsHeavy = new MeshBuilder();
  // clearer brows sitting in the visible gap between the cap brim and the eyes, pushed forward
  mBrowsHeavy.addEllipsoid(-0.040, 0.188, 0.140, 0.030, 0.0055, 0.007, 6, 3, 16, T);
  mBrowsHeavy.addEllipsoid( 0.040, 0.188, 0.140, 0.030, 0.0055, 0.007, 6, 3, 16, T);

  const mBrows = new MeshBuilder();
  mBrows.addEllipsoid(-0.036, 0.204, 0.084, 0.022, 0.0046, 0.006, 8, 4, 16, T);
  mBrows.addEllipsoid( 0.036, 0.204, 0.084, 0.022, 0.0046, 0.006, 8, 4, 16, T);

  // 3a) Short Cropped Styled Hair
  const mHairCrop = new MeshBuilder();
  mHairCrop.addEllipsoid(0, 0.212, -0.010, 0.101, 0.072, 0.105, 14, 8, 16, T);
  mHairCrop.addEllipsoid(0, 0.168, -0.048, 0.095, 0.064, 0.066, 8, 5, 16, T);
  mHairCrop.addEllipsoid(0, 0.238,  0.040, 0.076, 0.030, 0.062, 8, 4, 16, T_SH);

  // 3b) High Hair Bun
  const mHairBun = new MeshBuilder();
  mHairBun.addEllipsoid(0, 0.205, -0.012, 0.101, 0.074, 0.105, 14, 8, 16, T);
  mHairBun.addEllipsoid(0, 0.160, -0.046, 0.095, 0.062, 0.066, 8, 5, 16, T);
  mHairBun.addEllipsoid(0, 0.244, -0.116, 0.050, 0.048, 0.050, 8, 5, 16, T);
  mHairBun.addCyl([0, 0.232, -0.076], [0, 0.242, -0.100], 0.045, 0.045, 8, 16, C_DARK);

  // 3c) Flowing Ponytail
  const mHairPonytail = new MeshBuilder();
  mHairPonytail.addEllipsoid(0, 0.205, -0.012, 0.101, 0.074, 0.105, 14, 8, 16, T);
  mHairPonytail.addEllipsoid(0, 0.162, -0.046, 0.095, 0.062, 0.066, 10, 5, 16, T);
  mHairPonytail.addEllipsoid(0, 0.196, -0.112, 0.034, 0.034, 0.036, 8, 4, 16, C_DARK);
  mHairPonytail.addEllipsoid(0, 0.160, -0.146, 0.040, 0.052, 0.036, 8, 5, 16, T);
  mHairPonytail.addEllipsoid(0, 0.112, -0.170, 0.036, 0.056, 0.032, 8, 5, 16, T);
  mHairPonytail.addEllipsoid(0, 0.062, -0.182, 0.028, 0.052, 0.026, 8, 5, 16, T_SH);
  mHairPonytail.addEllipsoid(0, 0.018, -0.186, 0.016, 0.034, 0.016, 8, 4, 16, T_SH);

  // 3d) NYC Knit Beanie (clean headroom!)
  const mHatBeanie = new MeshBuilder();
  const ringsBeanie = [
    { y: 0.190, rx: 0.107, rzF: 0.109, rzB: 0.111, zOff: -0.006 },
    { y: 0.228, rx: 0.106, rzF: 0.108, rzB: 0.110, zOff: -0.006 },
    { y: 0.232, rx: 0.101, rzF: 0.102, rzB: 0.105, zOff: -0.008 },
    { y: 0.270, rx: 0.082, rzF: 0.082, rzB: 0.086, zOff: -0.012 },
    { y: 0.296, rx: 0.044, rzF: 0.044, rzB: 0.046, zOff: -0.014 },
  ];
  addLoftedTorso(mHatBeanie, ringsBeanie, 10, 16, T);
  addFlushBelt(mHatBeanie, ringsBeanie, 0.192, 0.228, 0.004, 10, 16, T_SH, false);
  mHatBeanie.addEllipsoid(0, 0.300, -0.014, 0.024, 0.020, 0.024, 6, 4, 16, T_LT);
  mHatBeanie.addEllipsoid(0, 0.158, -0.046, 0.094, 0.056, 0.064, 8, 4, 16, [0.16, 0.12, 0.09, 2]);

  // 3e) Baseball Cap
  const mHatCap = new MeshBuilder();
  mHatCap.addEllipsoid(0, 0.214, -0.006, 0.103, 0.070, 0.105, 10, 5, 16, T);
  mHatCap.addEllipsoid(0, 0.200,  0.112, 0.092, 0.008, 0.078, 8, 3, 16, T_SH);
  mHatCap.addEllipsoid(0, 0.286, -0.006, 0.016, 0.010, 0.016, 6, 3, 16, T_LT);
  mHatCap.addEllipsoid(0, 0.158, -0.046, 0.094, 0.056, 0.064, 8, 4, 16, [0.18, 0.13, 0.09, 2]);

  // 3f) Face Accents: Sleek Sunglasses
  const mGlasses = new MeshBuilder();
  const C_LENS = [0.14, 0.22, 0.30, 2];
  mGlasses.addBox(-0.076, 0.152, 0.090, -0.014, 0.186, 0.106, 16, C_LENS);
  mGlasses.addBox( 0.014, 0.152, 0.090,  0.076, 0.186, 0.106, 16, C_LENS);
  mGlasses.addBox(-0.082, 0.178, 0.094,  0.082, 0.190, 0.108, 16, C_DARK);
  mGlasses.addBox(-0.096, 0.168, -0.012, -0.078, 0.178, 0.098, 16, C_DARK);
  mGlasses.addBox( 0.078, 0.168, -0.012,  0.096, 0.178, 0.098, 16, C_DARK);

  // 3g) Cozy NYC Scarf
  const mScarf = new MeshBuilder();
  mScarf.addCyl([0, 0.495, 0], [0, 0.575, 0], 0.108, 0.102, 10, 16, T);
  mScarf.addBox(-0.068, 0.240, 0.092, 0.008, 0.520, 0.134, 16, T_SH);

  // 3h) Commuter Backpack
  const mBackpack = new MeshBuilder();
  mBackpack.addBox(-0.135, 0.11, -0.255, 0.135, 0.46, -0.115, 16, T);
  mBackpack.addBox(-0.110, 0.13, -0.288, 0.110, 0.30, -0.248, 16, T_SH);
  mBackpack.addBox(-0.138, 0.18, -0.120, -0.102, 0.52,  0.112, 16, C_DARK);
  mBackpack.addBox( 0.102, 0.18, -0.120,  0.138, 0.52,  0.112, 16, C_DARK);

  // 3i) Crossbody Messenger Bag
  const mMessenger = new MeshBuilder();
  mMessenger.addBox( 0.165, -0.10, -0.125, 0.250, 0.14, 0.125, 16, T);
  mMessenger.addBox( 0.238,  0.00, -0.115, 0.262, 0.13, 0.115, 16, T_SH);
  mMessenger.addBox( 0.254,  0.00, -0.025, 0.268, 0.04, 0.025, 16, C_BRASS);
  mMessenger.addCyl([-0.145, 0.52, 0.108], [0.200, 0.12, 0.075], 0.018, 0.018, 4, 16, C_BELT);
  mMessenger.addCyl([-0.145, 0.52,-0.108], [0.200, 0.12,-0.075], 0.018, 0.018, 4, 16, C_BELT);

  // 4) Smooth Two-Segment Articulated Arms
  const mArmUpper = new MeshBuilder();
  mArmUpper.addEllipsoid(0, 0.00, 0, 0.054, 0.052, 0.054, 6, 4, 16, T);
  mArmUpper.addCyl([0, 0.00, 0], [0, -0.262, 0], 0.052, 0.042, 8, 16, T);
  mArmUpper.addEllipsoid(0, -0.260, 0, 0.042, 0.040, 0.042, 6, 4, 16, T);

  const mArmLower = new MeshBuilder();
  mArmLower.addCyl([0, 0.005, 0], [0, -0.195, 0], 0.042, 0.035, 8, 16, T);
  mArmLower.addCyl([0, -0.166, 0], [0, -0.210, 0], 0.046, 0.044, 8, 16, T_SH);
  mArmLower.addCyl([0, -0.176, 0], [0, -0.184, 0], 0.047, 0.047, 8, 16, T_LT);

  const mHand = new MeshBuilder();
  mHand.addEllipsoid(0, -0.042, 0.002, 0.027, 0.044, 0.023, 6, 4, 16, T);
  mHand.addEllipsoid(0, -0.028, 0.022, 0.013, 0.020, 0.013, 5, 3, 16, C_SKIN_SH);

  // 5) Smooth Two-Segment Articulated Legs + Sleek Sculpted Shoes (zero oversized sole boards!)
  const mLegUpper = new MeshBuilder();
  mLegUpper.addCyl([0,  0.015, 0], [0, -0.085, 0], 0.062, 0.070, 8, 16, T);
  mLegUpper.addCyl([0, -0.085, 0], [0, -0.360, 0], 0.068, 0.052, 8, 16, T);

  const mLegLower = new MeshBuilder();
  mLegLower.addCyl([0, 0.030, 0], [0, -0.318, 0], 0.053, 0.044, 8, 16, T);
  // Footwear is a separate per-body mesh drawn at the lower-leg transform.


  // ---- Final polish footwear (lower-leg local space) ----
  const C_LOAFER = [0.12, 0.09, 0.07, 2];
  const C_HEEL = [0.06, 0.05, 0.045, 2];
  const C_SNK = [0.20, 0.24, 0.32, 2];
  const C_SNK_W = [0.95, 0.95, 0.93, 2];
  const C_TOE = [0.82, 0.24, 0.18, 2];
  const C_BOOT = [0.28, 0.17, 0.11, 2];
  const C_FLAT = [0.18, 0.13, 0.16, 2];
  const C_LACE = [0.94, 0.92, 0.88, 2];

  // Rounded shoe last lofted along Z: elliptical cross-sections, rounded heel and toe, no rear spikes.
  function addShoeLoft(mb, rings, segs, mat, ex) {
    const nr = rings.length;
    const pts = rings.map(rg => {
      const arr = [];
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        arr.push([Math.cos(a) * rg.rx, rg.cy + Math.sin(a) * rg.ry, rg.z]);
      }
      return arr;
    });
    const outward = (p, rg) => {
      const n = [p[0] / Math.max(rg.rx, 1e-4), (p[1] - rg.cy) / Math.max(rg.ry, 1e-4), 0];
      return v3Norm(n);
    };
    for (let r = 0; r < nr - 1; r++) {
      for (let i = 0; i < segs; i++) {
        const i1 = (i + 1) % segs;
        const quad = [pts[r][i], pts[r+1][i], pts[r+1][i1], pts[r][i1]];
        let n = v3Norm(v3Cross(v3Sub(quad[1], quad[0]), v3Sub(quad[3], quad[0])));
        const mid = [(quad[0][0]+quad[2][0])/2, (quad[0][1]+quad[2][1])/2];
        const cx = 0, cy = (rings[r].cy + rings[r+1].cy) / 2;
        if ((mid[0]-cx)*n[0] + (mid[1]-cy)*n[1] < 0) n = [-n[0], -n[1], -n[2]];
        mb.pushVert(quad[0], n, [0, 0], mat, ex);
        mb.pushVert(quad[1], n, [0, 1], mat, ex);
        mb.pushVert(quad[2], n, [1, 1], mat, ex);
        mb.pushVert(quad[0], n, [0, 0], mat, ex);
        mb.pushVert(quad[2], n, [1, 1], mat, ex);
        mb.pushVert(quad[3], n, [1, 0], mat, ex);
      }
    }
    const cap = (ri, dirZ) => {
      const rg = rings[ri];
      const c = [0, rg.cy, rg.z];
      const nn = [0, 0, dirZ];
      for (let i = 0; i < segs; i++) {
        const i1 = (i + 1) % segs;
        const a = pts[ri][i], b = pts[ri][i1];
        const cr = v3Cross(v3Sub(a, c), v3Sub(b, c));
        if (cr[2] * dirZ >= 0) {
          mb.pushVert(c, nn, [0.5, 0.5], mat, ex);
          mb.pushVert(a, nn, [0, 0], mat, ex);
          mb.pushVert(b, nn, [1, 0], mat, ex);
        } else {
          mb.pushVert(c, nn, [0.5, 0.5], mat, ex);
          mb.pushVert(b, nn, [1, 0], mat, ex);
          mb.pushVert(a, nn, [0, 0], mat, ex);
        }
      }
    };
    cap(0, -1);
    cap(nr - 1, 1);
  }

  const mShoeLoafer = new MeshBuilder();
  addShoeLoft(mShoeLoafer, [
    { z: -0.056, cy: -0.404, rx: 0.016, ry: 0.005 },
    { z: -0.040, cy: -0.404, rx: 0.038, ry: 0.009 },
    { z:  0.020, cy: -0.403, rx: 0.044, ry: 0.010 },
    { z:  0.078, cy: -0.403, rx: 0.040, ry: 0.009 },
    { z:  0.108, cy: -0.404, rx: 0.014, ry: 0.005 }
  ], 10, 16, C_HEEL);
  addShoeLoft(mShoeLoafer, [
    { z: -0.050, cy: -0.372, rx: 0.014, ry: 0.010 },
    { z: -0.032, cy: -0.370, rx: 0.038, ry: 0.024 },
    { z:  0.016, cy: -0.368, rx: 0.042, ry: 0.026 },
    { z:  0.062, cy: -0.372, rx: 0.038, ry: 0.020 },
    { z:  0.096, cy: -0.376, rx: 0.026, ry: 0.014 },
    { z:  0.116, cy: -0.378, rx: 0.010, ry: 0.006 }
  ], 10, 16, C_LOAFER);
  mShoeLoafer.addBox(-0.026, -0.416, -0.046, 0.026, -0.394, -0.010, 16, C_HEEL);
  mShoeLoafer.addCyl([0, -0.352, -0.004], [0, -0.310, -0.004], 0.044, 0.042, 8, 16, C_LOAFER);
  mShoeLoafer.addBox(-0.016, -0.350, 0.006, 0.016, -0.344, 0.040, 16, C_HEEL);

  const mShoeSneaker = new MeshBuilder();
  addShoeLoft(mShoeSneaker, [
    { z: -0.062, cy: -0.406, rx: 0.020, ry: 0.008 },
    { z: -0.042, cy: -0.405, rx: 0.050, ry: 0.014 },
    { z:  0.024, cy: -0.404, rx: 0.054, ry: 0.015 },
    { z:  0.090, cy: -0.404, rx: 0.048, ry: 0.013 },
    { z:  0.124, cy: -0.406, rx: 0.016, ry: 0.006 }
  ], 10, 16, C_SNK_W);
  addShoeLoft(mShoeSneaker, [
    { z: -0.054, cy: -0.368, rx: 0.018, ry: 0.014 },
    { z: -0.034, cy: -0.364, rx: 0.046, ry: 0.030 },
    { z:  0.020, cy: -0.362, rx: 0.050, ry: 0.032 },
    { z:  0.066, cy: -0.368, rx: 0.044, ry: 0.024 },
    { z:  0.104, cy: -0.374, rx: 0.016, ry: 0.010 }
  ], 10, 16, C_SNK);
  addShoeLoft(mShoeSneaker, [
    { z:  0.062, cy: -0.372, rx: 0.042, ry: 0.022 },
    { z:  0.096, cy: -0.376, rx: 0.032, ry: 0.016 },
    { z:  0.122, cy: -0.378, rx: 0.012, ry: 0.007 }
  ], 10, 16, C_TOE);
  addShoeLoft(mShoeSneaker, [
    { z: -0.060, cy: -0.366, rx: 0.016, ry: 0.012 },
    { z: -0.040, cy: -0.362, rx: 0.040, ry: 0.026 },
    { z: -0.022, cy: -0.362, rx: 0.038, ry: 0.024 }
  ], 8, 16, C_SNK_W);
  mShoeSneaker.addBox(-0.016, -0.338, 0.012, 0.016, -0.328, 0.058, 16, C_SNK_W);
  mShoeSneaker.addBox(-0.018, -0.330, 0.018, 0.018, -0.324, 0.026, 16, C_LACE);
  mShoeSneaker.addBox(-0.018, -0.330, 0.032, 0.018, -0.324, 0.040, 16, C_LACE);
  mShoeSneaker.addBox(-0.016, -0.330, 0.046, 0.016, -0.324, 0.054, 16, C_LACE);
  mShoeSneaker.addCyl([0, -0.342, -0.002], [0, -0.292, -0.002], 0.050, 0.047, 8, 16, C_SNK);

  const mShoeFlat = new MeshBuilder();
  addShoeLoft(mShoeFlat, [
    { z: -0.050, cy: -0.404, rx: 0.014, ry: 0.004 },
    { z: -0.034, cy: -0.404, rx: 0.036, ry: 0.007 },
    { z:  0.020, cy: -0.403, rx: 0.040, ry: 0.008 },
    { z:  0.074, cy: -0.403, rx: 0.036, ry: 0.007 },
    { z:  0.102, cy: -0.404, rx: 0.012, ry: 0.004 }
  ], 10, 16, C_HEEL);
  addShoeLoft(mShoeFlat, [
    { z: -0.044, cy: -0.376, rx: 0.012, ry: 0.008 },
    { z: -0.026, cy: -0.374, rx: 0.034, ry: 0.020 },
    { z:  0.018, cy: -0.372, rx: 0.038, ry: 0.022 },
    { z:  0.060, cy: -0.376, rx: 0.034, ry: 0.016 },
    { z:  0.090, cy: -0.380, rx: 0.022, ry: 0.010 },
    { z:  0.108, cy: -0.382, rx: 0.008, ry: 0.005 }
  ], 10, 16, C_FLAT);
  mShoeFlat.addCyl([0, -0.358, -0.002], [0, -0.314, -0.002], 0.042, 0.040, 8, 16, C_FLAT);

  const mShoeBoot = new MeshBuilder();
  addShoeLoft(mShoeBoot, [
    { z: -0.054, cy: -0.404, rx: 0.016, ry: 0.005 },
    { z: -0.036, cy: -0.404, rx: 0.040, ry: 0.009 },
    { z:  0.020, cy: -0.403, rx: 0.044, ry: 0.010 },
    { z:  0.076, cy: -0.403, rx: 0.040, ry: 0.009 },
    { z:  0.106, cy: -0.404, rx: 0.014, ry: 0.005 }
  ], 10, 16, C_HEEL);
  addShoeLoft(mShoeBoot, [
    { z: -0.048, cy: -0.370, rx: 0.014, ry: 0.012 },
    { z: -0.028, cy: -0.368, rx: 0.040, ry: 0.026 },
    { z:  0.018, cy: -0.366, rx: 0.042, ry: 0.028 },
    { z:  0.062, cy: -0.370, rx: 0.038, ry: 0.022 },
    { z:  0.094, cy: -0.376, rx: 0.026, ry: 0.014 },
    { z:  0.114, cy: -0.378, rx: 0.010, ry: 0.006 }
  ], 10, 16, C_BOOT);
  mShoeBoot.addBox(-0.024, -0.416, -0.044, 0.024, -0.394, -0.008, 16, C_HEEL);
  mShoeBoot.addCyl([0, -0.350, -0.002], [0, -0.266, -0.002], 0.048, 0.046, 8, 16, C_BOOT);

  const mShoeFemSneaker = new MeshBuilder();
  addShoeLoft(mShoeFemSneaker, [
    { z: -0.054, cy: -0.404, rx: 0.016, ry: 0.006 },
    { z: -0.036, cy: -0.403, rx: 0.040, ry: 0.011 },
    { z:  0.020, cy: -0.402, rx: 0.044, ry: 0.012 },
    { z:  0.078, cy: -0.403, rx: 0.040, ry: 0.011 },
    { z:  0.108, cy: -0.404, rx: 0.014, ry: 0.005 }
  ], 10, 16, C_SNK_W);
  addShoeLoft(mShoeFemSneaker, [
    { z: -0.046, cy: -0.372, rx: 0.014, ry: 0.010 },
    { z: -0.028, cy: -0.368, rx: 0.038, ry: 0.024 },
    { z:  0.016, cy: -0.366, rx: 0.040, ry: 0.026 },
    { z:  0.058, cy: -0.370, rx: 0.036, ry: 0.020 },
    { z:  0.090, cy: -0.376, rx: 0.024, ry: 0.012 },
    { z:  0.110, cy: -0.378, rx: 0.009, ry: 0.005 }
  ], 10, 16, [0.88, 0.86, 0.82, 2]);
  addShoeLoft(mShoeFemSneaker, [
    { z:  0.056, cy: -0.374, rx: 0.034, ry: 0.018 },
    { z:  0.088, cy: -0.378, rx: 0.026, ry: 0.013 },
    { z:  0.112, cy: -0.380, rx: 0.010, ry: 0.006 }
  ], 10, 16, C_SNK_W);
  mShoeFemSneaker.addBox(-0.014, -0.348, 0.014, 0.014, -0.342, 0.022, 16, [0.55, 0.62, 0.72, 2]);
  mShoeFemSneaker.addBox(-0.014, -0.348, 0.028, 0.014, -0.342, 0.036, 16, [0.55, 0.62, 0.72, 2]);
  mShoeFemSneaker.addCyl([0, -0.350, -0.002], [0, -0.304, -0.002], 0.044, 0.042, 8, 16, [0.88, 0.86, 0.82, 2]);

  // Milestone 3: flat open palm for supporting the underside of the pizza box
  const mPizzaPalm = new MeshBuilder();
  mPizzaPalm.addEllipsoid(0, -0.006, 0.046, 0.030, 0.010, 0.046, 10, 5, 16, T);
  mPizzaPalm.addEllipsoid(0, -0.004, 0.086, 0.024, 0.008, 0.016, 8, 4, 16, C_SKIN_SH);

  // Milestone 3: hand curled snugly around the briefcase handle bar (briefcase-local)
  const mBriefGrip = new MeshBuilder();
  // Palm rests on the handle bar; fingers wrap over the outer side and curl under the bar.
  mBriefGrip.addEllipsoid(0.000, 0.050, 0.000, 0.024, 0.014, 0.042, 10, 6, 16, T);
  for (const fz of [-0.030, -0.010, 0.010, 0.030]) {
    mBriefGrip.addCyl([0.018, 0.046, fz], [0.026, 0.028, fz], 0.008, 0.0075, 6, 16, T);
    mBriefGrip.addCyl([0.026, 0.028, fz], [0.016, 0.012, fz], 0.0075, 0.007, 6, 16, T);
    mBriefGrip.addCyl([0.016, 0.012, fz], [-0.004, 0.008, fz], 0.007, 0.0065, 6, 16, C_SKIN_SH);
    mBriefGrip.addCyl([-0.004, 0.008, fz], [-0.020, 0.020, fz], 0.0065, 0.006, 6, 16, T);
  }
  mBriefGrip.addEllipsoid(-0.006, 0.040, 0.046, 0.012, 0.010, 0.012, 6, 4, 16, T);

  // 6) Sculpted Handheld Props Pack (static VBOs, ~24-78 tris each, 0 CPU rebuilds)
  // 6a) Structured Leather Briefcase (~44 tris)
  const mBrief = new MeshBuilder();
  mBrief.addBox(-0.050, -0.275, -0.185, 0.050, -0.020, 0.185, 16, T);
  mBrief.addBox(-0.055, -0.115, -0.180, 0.055, -0.025, 0.180, 16, T_SH);
  mBrief.addBox(-0.014, -0.020, -0.065, 0.014,  0.032, -0.045, 16, C_DARK);
  mBrief.addBox(-0.014, -0.020,  0.045, 0.014,  0.032,  0.065, 16, C_DARK);
  mBrief.addBox(-0.016,  0.018, -0.065, 0.016,  0.042,  0.065, 16, C_DARK);
  mBrief.addBox(-0.058, -0.128, -0.105, 0.058, -0.095, -0.075, 16, C_BRASS);
  mBrief.addBox(-0.058, -0.128,  0.075, 0.058, -0.095,  0.105, 16, C_BRASS);

  // 6b) NYC Paper Coffee Cup (~44 tris): tapered cup + kraft sleeve + domed white lid
  const mPropCoffee = new MeshBuilder();
  mPropCoffee.addCyl([0, -0.045, 0], [0, 0.115, 0], 0.032, 0.044, 8, 16, [0.95, 0.95, 0.93, 2]);
  mPropCoffee.addCyl([0,  0.002, 0], [0, 0.066, 0], 0.039, 0.044, 8, 16, [0.70, 0.50, 0.30, 2]);
  mPropCoffee.addCyl([0,  0.112, 0], [0, 0.130, 0], 0.048, 0.048, 8, 16, [0.98, 0.98, 0.99, 2]);
  mPropCoffee.addCyl([0,  0.128, 0], [0, 0.148, 0], 0.044, 0.034, 8, 16, [0.96, 0.96, 0.98, 2]);


  // Milestone 2 coffee grip: palm on the outer side of the sleeve + fingers wrapping the sleeve + thumb.
  const mCoffeeGrip = new MeshBuilder();
  mCoffeeGrip.addEllipsoid(0.052, 0.032, -0.002, 0.020, 0.040, 0.030, 7, 4, 16, T);
  for (const fy of [0.012, 0.032, 0.052]) {
    mCoffeeGrip.addCyl([0.044, fy, 0.016], [0.016, fy, 0.046], 0.011, 0.010, 5, 16, T);
    mCoffeeGrip.addCyl([0.016, fy, 0.046], [-0.018, fy, 0.040], 0.010, 0.009, 5, 16, T);
    mCoffeeGrip.addEllipsoid(-0.028, fy, 0.022, 0.010, 0.009, 0.010, 5, 3, 16, C_SKIN_SH);
  }
  mCoffeeGrip.addCyl([0.038, 0.062, -0.010], [0.006, 0.056, -0.042], 0.010, 0.008, 5, 16, T);
  mCoffeeGrip.addEllipsoid(-0.002, 0.054, -0.046, 0.011, 0.009, 0.009, 5, 3, 16, C_SKIN_SH);

  // 6c) Grocery Tote Bag with Baguette & Greens (~58 tris)
  const mPropTote = new MeshBuilder();
  mPropTote.addBox(-0.075, -0.34, -0.155, 0.075, -0.04, 0.155, 16, T);
  mPropTote.addBox(-0.078, -0.14, -0.158, 0.078, -0.06, 0.158, 16, T_SH);
  mPropTote.addCyl([-0.042, -0.04, -0.08], [-0.025, 0.05, 0.0], 0.012, 0.012, 4, 16, C_DARK);
  mPropTote.addCyl([-0.042, -0.04,  0.08], [-0.025, 0.05, 0.0], 0.012, 0.012, 4, 16, C_DARK);
  mPropTote.addCyl([ 0.042, -0.04, -0.08], [ 0.025, 0.05, 0.0], 0.012, 0.012, 4, 16, C_DARK);
  mPropTote.addCyl([ 0.042, -0.04,  0.08], [ 0.025, 0.05, 0.0], 0.012, 0.012, 4, 16, C_DARK);
  mPropTote.addCyl([-0.015, -0.06, -0.05], [-0.035, 0.15, -0.11], 0.036, 0.028, 6, 16, [0.84, 0.60, 0.28, 2]);
  mPropTote.addBox( 0.005, -0.05,  0.02,  0.065, 0.11, 0.11, 16, [0.22, 0.60, 0.26, 2]);
  mPropTote.addBox(-0.040, -0.05,  0.04,  0.025, 0.09, 0.13, 16, [0.30, 0.70, 0.30, 2]);

  // 6d) Smartphone (~24 tris)
  const mPropPhone = new MeshBuilder();
  mPropPhone.addBox(-0.044, -0.012, -0.075, 0.044, 0.008, 0.075, 16, C_DARK);
  mPropPhone.addBox(-0.038,  0.006, -0.066, 0.038, 0.014, 0.066, 16, [0.76, 0.90, 1.00, 2]);

  // 6e) NYC Pizza Box (~36 tris)
  const mPropPizza = new MeshBuilder();
  mPropPizza.addBox(-0.225, -0.030, -0.225, 0.225, 0.025, 0.225, 16, [0.93, 0.89, 0.81, 2]);
  mPropPizza.addBox(-0.232,  0.012, -0.232, 0.232, 0.032, 0.232, 16, [0.96, 0.92, 0.85, 2]);
  mPropPizza.addBox(-0.115,  0.030, -0.095, 0.115, 0.036, 0.095, 16, [0.82, 0.18, 0.15, 2]);
  mPropPizza.addBox(-0.075,  0.034, -0.055, 0.075, 0.039, 0.055, 16, [0.18, 0.56, 0.24, 2]);

  // 6f) Rolling Carry-On Suitcase (~68 tris)
  const mPropSuitcase = new MeshBuilder();
  mPropSuitcase.addBox(-0.165, -0.78, -0.105, 0.165, -0.32, 0.105, 16, T);
  mPropSuitcase.addBox(-0.172, -0.66, -0.110, 0.172, -0.62, 0.110, 16, T_SH);
  mPropSuitcase.addBox(-0.172, -0.52, -0.110, 0.172, -0.48, 0.110, 16, T_SH);
  mPropSuitcase.addCyl([-0.068, -0.32, 0], [-0.068, 0.00, 0], 0.012, 0.012, 4, 16, C_DARK);
  mPropSuitcase.addCyl([ 0.068, -0.32, 0], [ 0.068, 0.00, 0], 0.012, 0.012, 4, 16, C_DARK);
  mPropSuitcase.addBox(-0.082, -0.015, -0.018, 0.082, 0.018, 0.018, 16, C_DARK);
  mPropSuitcase.addCyl([-0.12, -0.82, -0.06], [-0.12, -0.77, -0.06], 0.038, 0.038, 6, 16, C_DARK);
  mPropSuitcase.addCyl([ 0.12, -0.82, -0.06], [ 0.12, -0.77, -0.06], 0.038, 0.038, 6, 16, C_DARK);

  // 7) Dog Body (~56 tris): torso + chest + neck
  const mDogBody = new MeshBuilder();
  mDogBody.addBox(-0.115, 0.00, -0.24, 0.115, 0.21, 0.24, 16, T);
  mDogBody.addBox(-0.095, 0.04, 0.20, 0.095, 0.24, 0.30, 16, T);
  mDogBody.addBox(-0.065, 0.16, 0.21, 0.065, 0.29, 0.31, 16, T);

  // 8) Dog Head (~64 tris): head + snout + floppy ears
  const mDogHead = new MeshBuilder();
  mDogHead.addBox(-0.082, -0.06, -0.06, 0.082, 0.10, 0.11, 16, T);
  mDogHead.addBox(-0.055, -0.05, 0.09, 0.055, 0.04, 0.20, 16, T);
  mDogHead.addBox(-0.112, -0.07, -0.03, -0.078, 0.08, 0.05, 16, T);
  mDogHead.addBox(0.078, -0.07, -0.03, 0.112, 0.08, 0.05, 16, T);

  // 9) Dog Leg (~16 tris): hip-pivoted at (0,0,0)
  const mDogLeg = new MeshBuilder();
  mDogLeg.addBox(-0.036, -0.26, -0.036, 0.036, 0.02, 0.036, 16, T);

  // 10) Dog Tail (~16 tris): base-pivoted at (0,0,0), points -Z / +Y
  const mDogTail = new MeshBuilder();
  mDogTail.addCyl([0, 0, 0], [0, 0.24, -0.30], 0.045, 0.022, 5, 16, T);

  // 11) Leash with realistic catenary sag (~48 tris): 6 segments along +Z (0..1) dipping naturally in -Y
  const mLeash = new MeshBuilder();
  const L_SEG = 6;
  for (let i = 0; i < L_SEG; i++) {
    const u0 = i / L_SEG, u1 = (i + 1) / L_SEG;
    const sag0 = -0.22 * 4 * u0 * (1 - u0);
    const sag1 = -0.22 * 4 * u1 * (1 - u1);
    mLeash.addCyl([0, sag0, u0], [0, sag1, u1], 0.012, 0.012, 4, 16, T);
  }

  // 12) Hood Smoke Puff (~32 tris): faceted puffball
  const mSmoke = new MeshBuilder();
  mSmoke.addBox(-0.16, -0.13, -0.16, 0.16, 0.13, 0.16, 16, T);
  mSmoke.addBox(-0.12, -0.18, -0.12, 0.12, 0.18, 0.12, 16, T);

  // 13) Blinking Amber Hazard Light Marker: slim rounded lens facing +/-Z.
  // MAT 17 w=-1 -> dedicated warm-amber hazard branch (live w=10 is the police BLUE strobe, w=11 shop glass).
  const mHazard = new MeshBuilder();
  const HZ = [1.0, 0.62, 0.10, -1];
  mHazard.addCyl([0, 0, -0.022], [0, 0, 0.022], 0.062, 0.062, 10, 17, HZ);
  mHazard.addCyl([0, 0, -0.034], [0, 0, -0.022], 0.074, 0.066, 10, 17, HZ);
  mHazard.addCyl([0, 0, 0.022], [0, 0, 0.034], 0.066, 0.074, 10, 17, HZ);

  // 14) Wind-Blown NYC Street Litter: Crumpled Newspaper Sheet
  const mLitterPaper = new MeshBuilder();
  const NP = [0.94, 0.92, 0.86, 2];
  const NK = [0.16, 0.18, 0.22, 2];
  mLitterPaper.addBox(-0.22, -0.012, -0.15, 0.01, 0.012, 0.15, 16, NP);
  mLitterPaper.addBox(-0.01, -0.004, -0.15, 0.22, 0.042, 0.15, 16, NP);
  mLitterPaper.addBox(-0.18, -0.016, -0.11, -0.03, 0.016, -0.05, 16, NK);
  mLitterPaper.addBox(-0.18, -0.016,  0.01, -0.04, 0.016,  0.10, 16, NK);
  mLitterPaper.addBox( 0.04,  0.002, -0.10,  0.18, 0.046, -0.03, 16, NK);

  // 15) Wind-Blown NYC Street Litter: Drifting White Plastic Grocery Bag (Twice Polish Fix 2: crisp contrast & readable silhouette)
  const mLitterBag = new MeshBuilder();
  const BG1 = [0.98, 0.99, 1.00, 2];
  const BG2 = [0.62, 0.74, 0.90, 2];
  mLitterBag.addBox(-0.18, -0.16, -0.09, 0.18, 0.14, 0.09, 16, BG1);
  mLitterBag.addBox(-0.13, -0.08, -0.125, 0.13, 0.06, 0.125, 16, BG2);
  // Two iconic plastic shopping bag loop handles
  mLitterBag.addBox(-0.16, 0.13, -0.035, -0.075, 0.28, 0.035, 16, BG1);
  mLitterBag.addBox( 0.075, 0.13, -0.035,  0.16, 0.28, 0.035, 16, BG1);

  // 16) Wind-Blown NYC Street Litter: Rolling NYC Anthora Coffee Cup (Twice Polish Fix 2: vivid royal blue band & bright lid)
  const mLitterCup = new MeshBuilder();
  const CW = [0.98, 0.98, 0.96, 2];
  const CB = [0.08, 0.42, 0.92, 2]; // vivid NYC Anthora blue band
  mLitterCup.addCyl([0, -0.11, 0], [0,  0.10, 0], 0.062, 0.084, 8, 16, CW);
  mLitterCup.addCyl([0, -0.055, 0], [0,  0.048, 0], 0.070, 0.080, 8, 16, CB);
  mLitterCup.addCyl([0,  0.10, 0], [0,  0.132, 0], 0.090, 0.084, 8, 16, CW);

  // 17) Upgraded 12-Panel Canopy Umbrella with Curved J-Handle, Visible Ribs & Ferrule Tip (~78 tris)
  const mUmbrellaNormal = new MeshBuilder();
  const USHAFT = [0.14, 0.15, 0.18, 2];
  const UWOOD  = [0.42, 0.24, 0.12, 2];
  mUmbrellaNormal.addCyl([0, 0.0, 0], [0, 0.88, 0], 0.014, 0.012, 6, 16, USHAFT);
  mUmbrellaNormal.addCyl([0, 0.00, 0.000], [0, -0.055, 0.022], 0.016, 0.015, 5, 16, UWOOD);
  mUmbrellaNormal.addCyl([0,-0.055, 0.022], [0, -0.042, 0.082], 0.015, 0.014, 5, 16, UWOOD);
  mUmbrellaNormal.addCyl([0,-0.042, 0.082], [0,  0.016, 0.092], 0.014, 0.013, 5, 16, UWOOD);
  const U_SEG = 12;
  const uTopY = 0.91, uRimY = 0.65, uR = 0.52;
  for (let i = 0; i < U_SEG; i++) {
    const a0 = (i / U_SEG) * Math.PI * 2;
    const a1 = ((i + 1) / U_SEG) * Math.PI * 2;
    const x0 = Math.cos(a0) * uR, z0 = Math.sin(a0) * uR;
    const x1 = Math.cos(a1) * uR, z1 = Math.sin(a1) * uR;
    const xm0 = x0 * 0.56, zm0 = z0 * 0.56, xm1 = x1 * 0.56, zm1 = z1 * 0.56;
    const ym = 0.82;
    const xt0 = x0 * 0.05, zt0 = z0 * 0.05, xt1 = x1 * 0.05, zt1 = z1 * 0.05;
    const panelCol = (i % 2 === 0) ? T : T_SH;
    mUmbrellaNormal.addQuad([xt0, uTopY, zt0], [xt1, uTopY, zt1], [xm1, ym, zm1], [xm0, ym, zm0], [0,0],[1,0],[1,1],[0,1], 16, panelCol);
    mUmbrellaNormal.addQuad([xm0, ym, zm0], [xm1, ym, zm1], [x1, uRimY, z1], [x0, uRimY, z0], [0,0],[1,0],[1,1],[0,1], 16, panelCol);
    if (i % 2 === 0) {
      mUmbrellaNormal.addCyl([0, 0.72, 0], [x0 * 0.94, uRimY + 0.01, z0 * 0.94], 0.005, 0.004, 3, 16, USHAFT);
    }
  }
  mUmbrellaNormal.addCyl([0, uTopY, 0], [0, uTopY + 0.085, 0], 0.015, 0.006, 5, 16, USHAFT);

  // 18) Inverted Inside-Out Umbrella (Twice Polish Fix 3: smooth flared upward cone + clean curved J-handle + neat tucked ribs — zero starburst spikes!)
  const mUmbrellaInverted = new MeshBuilder();
  // Clean central shaft + curved J-handle
  mUmbrellaInverted.addCyl([0, 0.0, 0], [0, 0.90, 0], 0.016, 0.013, 6, 16, USHAFT);
  mUmbrellaInverted.addCyl([0, 0.0, 0], [0, -0.055, 0.025], 0.016, 0.015, 6, 16, USHAFT);
  mUmbrellaInverted.addCyl([0, -0.055, 0.025], [0, -0.035, 0.085], 0.015, 0.014, 6, 16, USHAFT);
  mUmbrellaInverted.addCyl([0, -0.035, 0.085], [0, 0.025, 0.095], 0.014, 0.013, 6, 16, USHAFT);
  // Smooth 10-panel two-band upward-flaring tulip cone (hub -> curved mid -> clean scalloped rim)
  const INV_SEG = 10;
  const invHubY = 0.56, invMidY = 0.77, invRimY = 0.95;
  const invMidR = 0.29, invRimR = 0.46;
  for (let i = 0; i < INV_SEG; i++) {
    const a0 = (i / INV_SEG) * Math.PI * 2;
    const a1 = ((i + 1) / INV_SEG) * Math.PI * 2;
    const sc0 = 1.0 + 0.025 * Math.cos(i * 2.0);
    const sc1 = 1.0 + 0.025 * Math.cos((i + 1) * 2.0);
    const hx0 = Math.cos(a0) * 0.028, hz0 = Math.sin(a0) * 0.028;
    const hx1 = Math.cos(a1) * 0.028, hz1 = Math.sin(a1) * 0.028;
    const mx0 = Math.cos(a0) * invMidR * sc0, mz0 = Math.sin(a0) * invMidR * sc0;
    const mx1 = Math.cos(a1) * invMidR * sc1, mz1 = Math.sin(a1) * invMidR * sc1;
    const rx0 = Math.cos(a0) * invRimR * sc0, rz0 = Math.sin(a0) * invRimR * sc0;
    const rx1 = Math.cos(a1) * invRimR * sc1, rz1 = Math.sin(a1) * invRimR * sc1;
    // Lower cone band (hub -> mid), both faces
    mUmbrellaInverted.addQuad([hx0, invHubY, hz0], [hx1, invHubY, hz1], [mx1, invMidY, mz1], [mx0, invMidY, mz0], [0,0],[1,0],[1,1],[0,1], 16, T);
    mUmbrellaInverted.addQuad([mx0, invMidY, mz0], [mx1, invMidY, mz1], [hx1, invHubY - 0.014, hz1], [hx0, invHubY - 0.014, hz0], [0,0],[1,0],[1,1],[0,1], 16, T);
    // Upper flared band (mid -> rim), both faces
    mUmbrellaInverted.addQuad([mx0, invMidY, mz0], [mx1, invMidY, mz1], [rx1, invRimY, rz1], [rx0, invRimY, rz0], [0,0],[1,0],[1,1],[0,1], 16, T);
    mUmbrellaInverted.addQuad([rx0, invRimY, rz0], [rx1, invRimY, rz1], [mx1, invMidY - 0.014, mz1], [mx0, invMidY - 0.014, mz0], [0,0],[1,0],[1,1],[0,1], 16, T);
    // Neat thin dark rib tucked cleanly inside the cone (stops slightly before rim so no jagged spikes!)
    mUmbrellaInverted.addCyl([0, invHubY + 0.005, 0], [rx0 * 0.96, invRimY - 0.01, rz0 * 0.96], 0.005, 0.004, 4, 16, USHAFT);
  }

  return {
    pedTorso: mTorsoMaleNormal.toFloat32(),
    pedTorsoMaleNormal: mTorsoMaleNormal.toFloat32(),
    pedTorsoFemaleNormal: mTorsoFemaleNormal.toFloat32(),
    pedTorsoMaleHeavy: mTorsoMaleHeavy.toFloat32(),
    pedTorsoFemaleHeavy: mTorsoFemaleHeavy.toFloat32(),
    pedTorsoFemaleBusty: mTorsoFemaleBusty.toFloat32(),
    pedTorsoFemaleCurvyHip: mTorsoFemaleCurvyHip.toFloat32(),
    pedHead: mHead.toFloat32(),
    pedHeadHeavy: mHeadHeavy.toFloat32(),
    pedSkinVFemaleNormal: mSkinVFemaleNormal.toFloat32(),
    pedSkinVFemaleHeavy: mSkinVFemaleHeavy.toFloat32(),
    pedSkinVFemaleBusty: mSkinVFemaleBusty.toFloat32(),
    pedSkinVFemaleCurvyHip: mSkinVFemaleCurvyHip.toFloat32(),
    pedFaceEyes: mFaceEyes.toFloat32(),
    pedFaceEyesHeavy: mFaceEyesHeavy.toFloat32(),
    pedFaceMouth: mFaceMouth.toFloat32(),
    pedFaceMouthHeavy: mFaceMouthHeavy.toFloat32(),
    pedBrowsHeavy: mBrowsHeavy.toFloat32(),
    pedBrows: mBrows.toFloat32(),
    pedHair: mHairCrop.toFloat32(),
    pedHairCrop: mHairCrop.toFloat32(),
    pedHairBun: mHairBun.toFloat32(),
    pedHairPonytail: mHairPonytail.toFloat32(),
    pedHatBeanie: mHatBeanie.toFloat32(),
    pedHatCap: mHatCap.toFloat32(),
    pedGlasses: mGlasses.toFloat32(),
    pedScarf: mScarf.toFloat32(),
    pedBackpack: mBackpack.toFloat32(),
    pedMessenger: mMessenger.toFloat32(),
    pedArmUpper: mArmUpper.toFloat32(),
    pedArmLower: mArmLower.toFloat32(),
    pedHand: mHand.toFloat32(),
    pedLegUpper: mLegUpper.toFloat32(),
    pedLegLower: mLegLower.toFloat32(),
    shoeLoafer: mShoeLoafer.toFloat32(),
    shoeSneaker: mShoeSneaker.toFloat32(),
    shoeFlat: mShoeFlat.toFloat32(),
    shoeBoot: mShoeBoot.toFloat32(),
    shoeFemSneaker: mShoeFemSneaker.toFloat32(),
    pedBrief: mBrief.toFloat32(),
    propCoffee: mPropCoffee.toFloat32(),
    coffeeGrip: mCoffeeGrip.toFloat32(),
    pizzaPalm: mPizzaPalm.toFloat32(),
    briefGrip: mBriefGrip.toFloat32(),
    propTote: mPropTote.toFloat32(),
    propPhone: mPropPhone.toFloat32(),
    propPizza: mPropPizza.toFloat32(),
    propSuitcase: mPropSuitcase.toFloat32(),
    dogBody: mDogBody.toFloat32(),
    dogHead: mDogHead.toFloat32(),
    dogLeg: mDogLeg.toFloat32(),
    dogTail: mDogTail.toFloat32(),
    leash: mLeash.toFloat32(),
    smoke: mSmoke.toFloat32(),
    hazard: mHazard.toFloat32(),
    litterPaper: mLitterPaper.toFloat32(),
    litterBag: mLitterBag.toFloat32(),
    litterCup: mLitterCup.toFloat32(),
    umbrellaNormal: mUmbrellaNormal.toFloat32(),
    umbrellaInverted: mUmbrellaInverted.toFloat32(),
    hoodPanel: (() => {
      // Hinged hood panel, origin at the cowl hinge, extends toward local +Z (nose). MAT 16 style 5 tinted by paint.
      const mh = new MeshBuilder();
      const L = 0.736, W = 0.525, TH = 0.032;
      mh.addBox(-W, 0.0, 0.0, W, TH, L, 16, [1, 1, 1, 5]);
      mh.addBox(-W * 0.92, -0.012, 0.02, W * 0.92, 0.0, L - 0.02, 16, [0.10, 0.10, 0.11, 5]);
      return mh.toFloat32();
    })(),
    // v130cp22 taxi rear curbside door (hinge-local: origin at B-pillar hinge, door extends toward local -Z = rear,
    // outer face toward local -X = curb side). Yellow lower panel + checker band + chrome handle + yellow window frame + dark glass.
    taxiDoor: (() => {
      const md = new MeshBuilder();
      const S = 1.15, L = 0.545 * S, TH = 0.034;
      const yB = -2.65 + 0.30 * S, yBelt = -2.65 + 0.715 * S, yT = -2.65 + 1.085 * S;
      const YEL = [0.93, 0.72, 0.10, 2], GLASS = [0.07, 0.10, 0.15, 2], BLK = [0.06, 0.065, 0.075, 2];
      const WHT = [0.93, 0.94, 0.95, 2], CHR = [0.72, 0.75, 0.79, 2], INNER = [0.20, 0.17, 0.13, 2];
      // v130cp25: rear door profile follows the sloped C-pillar / rear roofline.
      // Door-local z = carZ*S - hingeZ(car). C-pillar centreline: base (-0.585, 0.715) -> top (-0.335, 1.115).
      // Flat roof rail up to the C-pillar top, then the rear edge slopes down to the beltline at the rear shut-line,
      // so nothing of the closed door stands above the roof (the old flat top yT poked up as a yellow fin).
      const yRoof = -2.65 + 1.108 * S;
      const zSlopeTop = -0.335 * S + 0.046;
      const prof = [[0.0, yB], [-L, yB], [-L, yBelt], [zSlopeTop, yRoof], [0.0, yRoof]];
      const xo = -TH, xi = 0.0;
      const nP = prof.length;
      for (let i = 1; i < nP - 1; i++) {
        const a = prof[0], b = prof[i], c = prof[i + 1];
        md.addQuad([xo, a[1], a[0]], [xo, b[1], b[0]], [xo, c[1], c[0]], [xo, a[1], a[0]], [0,0],[1,0],[1,1],[0,1], 16, YEL, [-1, 0, 0]);
        md.addQuad([xi, a[1], a[0]], [xi, c[1], c[0]], [xi, b[1], b[0]], [xi, a[1], a[0]], [0,0],[1,0],[1,1],[0,1], 16, YEL, [1, 0, 0]);
      }
      for (let i = 0; i < nP; i++) {
        const a = prof[i], b = prof[(i + 1) % nP];
        const ez = b[0] - a[0], ey = b[1] - a[1];
        const el = Math.hypot(ez, ey) || 1;
        // outward normal in (z, y) for this CCW profile
        const nn = [0, ez / el, -ey / el];
        md.addQuad([xo, a[1], a[0]], [xi, a[1], a[0]], [xi, b[1], b[0]], [xo, b[1], b[0]], [0,0],[1,0],[1,1],[0,1], 16, YEL, nn);
      }
      // inner door card (seen from the sidewalk once the door swings open)
      md.addBox(-0.004, yB + 0.03, -L + 0.02, 0.003, yBelt - 0.02, -0.02, 16, INNER);
      // dark rear-window glass, inset inside a yellow frame
      // dark rear-window glass clipped to the sloped rear frame (inset ~0.05)
      {
        const gy0 = yBelt + 0.045, gy1 = yRoof - 0.045, gzF = -0.05;
        const inset = 0.055;
        const slopeZ = (y) => -L + (y - yBelt) / (yRoof - yBelt) * (zSlopeTop - (-L));
        const gzR0 = slopeZ(gy0) + inset, gzR1 = slopeZ(gy1) + inset;
        const gx = -TH - 0.004;
        md.addQuad([gx, gy0, gzR0], [gx, gy0, gzF], [gx, gy1, gzF], [gx, gy1, gzR1], [0,0],[1,0],[1,1],[0,1], 16, GLASS, [-1, 0, 0]);
      }
      // NYC checker band (alternating black / white tiles) across the lower panel
      const yC0 = -2.65 + 0.50 * S, yC1 = -2.65 + 0.575 * S;
      const zA = -L + 0.012, zBw = L - 0.024, nT = 5, dz = zBw / nT;
      for (let i = 0; i < nT; i++) {
        const z0 = zA + i * dz, z1 = z0 + dz;
        md.addBox(-TH - 0.004, yC0, z0, -TH, yC1, z1, 16, (i % 2 === 0) ? BLK : WHT);
      }
      // chrome pull handle near the rear (free) edge
      md.addBox(-TH - 0.014, -2.65 + 0.605 * S, -L + 0.075, -TH, -2.65 + 0.638 * S, -L + 0.175, 16, CHR);
      return md.toFloat32();
    })(),
    // Recessed dark rear cabin behind the open doorway (car-local, drawn at the cab pose).
    taxiCabin: (() => {
      const mc = new MeshBuilder();
      const S = 1.15;
      const xO = -(0.535 * S + 0.007);
      const zR = -0.575 * S, zF = -0.052 * S;
      const yB = -2.65 + 0.31 * S, yT = -2.65 + 1.07 * S, yBelt = -2.65 + 0.715 * S;
      mc.addBox(xO - 0.004, yB, zR, xO, yT, zF, 16, [0.035, 0.035, 0.042, 0]);
      // rear bench seat back + cushion hint
      mc.addBox(xO - 0.0055, yB + 0.10, zR + 0.05, xO - 0.004, yBelt - 0.10, zF - 0.05, 16, [0.17, 0.15, 0.12, 0]);
      mc.addBox(xO - 0.0065, yB + 0.06, zR + 0.04, xO - 0.0055, yB + 0.16, zF - 0.04, 16, [0.11, 0.10, 0.09, 0]);
      return mc.toFloat32();
    })(),
    engineBay: (() => {
      const mb = new MeshBuilder();
      // Dark engine bay sitting just proud of the closed hood so the open hood reveals an engine, not paint.
      mb.addBox(-0.46, -1.852, 0.58, 0.46, -1.828, 1.25, 16, [0.07, 0.07, 0.08, 0]);
      mb.addBox(-0.22, -1.828, 0.74, 0.20, -1.790, 1.10, 16, [0.16, 0.16, 0.18, 0]);
      return mb.toFloat32();
    })(),
  };
}

// Deterministic seeded PRNG for 10% "15 min late" office worker schedule
function _lsHash(n) {
  let x = (n | 0) ^ 0x9e3779b9;
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

// Wind-Reactive NYC Storefront Flag (mounted on across-the-street brown brick building in lower-left open window pane)
// 16 floats/vertex (13 standard + 3 aWheelTag): bracket/pole have tag=(0,0,0), flag fabric has tag=(u, v, -1.0)
function buildWindFlagMesh() {
  const out = [];
  const pushV = (p, n, uv, mat, ex, tag) => {
    out.push(p[0], p[1], p[2], n[0], n[1], n[2], uv[0], uv[1], mat, ex[0], ex[1], ex[2], ex[3], tag[0], tag[1], tag[2]);
  };
  const fx = 13.48, fy = -1.12, fz = 5.95; // Lowered into open lower-left window pane, clear of horizontal sash & center mullion
  const mb = new MeshBuilder();
  const darkSteel = [0.14, 0.15, 0.18, 2];
  const brass = [0.86, 0.68, 0.22, 2];
  mb.addBox(fx - 0.04, fy - 0.16, fz - 0.08, fx + 0.04, fy + 0.16, fz + 0.08, 16, darkSteel);
  mb.addCyl([fx - 0.02, fy - 0.12, fz], [fx - 0.56, fy + 0.24, fz], 0.018, 0.016, 6, 16, darkSteel);
  const poleEnd = [fx - 0.88, fy + 0.56, fz];
  mb.addCyl([fx - 0.02, fy + 0.06, fz], poleEnd, 0.026, 0.020, 8, 16, darkSteel);
  mb.addBox(poleEnd[0] - 0.042, poleEnd[1] - 0.042, poleEnd[2] - 0.042, poleEnd[0] + 0.042, poleEnd[1] + 0.042, poleEnd[2] + 0.042, 16, brass);
  const flagX = poleEnd[0] + 0.04;
  const flagYTop = poleEnd[1] - 0.04;
  const flagYBot = flagYTop - 0.64;
  mb.addCyl([flagX, flagYTop + 0.02, fz], [flagX, flagYBot - 0.02, fz], 0.014, 0.014, 6, 16, darkSteel);

  const rigid = mb.toFloat32();
  for (let i = 0; i < rigid.length; i += 13) {
    for (let j = 0; j < 13; j++) out.push(rigid[i + j]);
    out.push(0, 0, 0);
  }

  const COLS = 6, ROWS = 3;
  const flagLen = 1.12;
  const flagH = flagYTop - flagYBot;
  const colFor = (c, r) => {
    if (c < 2) return [0.08, 0.19, 0.50, 2];
    if (c < 4) return (r === 1 && c === 2) ? [0.92, 0.56, 0.12, 2] : [0.95, 0.94, 0.90, 2];
    return [0.93, 0.40, 0.08, 2];
  };
  const emitQuad = (p0, p1, p2, p3, n, ex, t0, t1, t2, t3) => {
    pushV(p0, n, [t0[0], t0[1]], 16, ex, t0);
    pushV(p1, n, [t1[0], t1[1]], 16, ex, t1);
    pushV(p2, n, [t2[0], t2[1]], 16, ex, t2);
    pushV(p0, n, [t0[0], t0[1]], 16, ex, t0);
    pushV(p2, n, [t2[0], t2[1]], 16, ex, t2);
    pushV(p3, n, [t3[0], t3[1]], 16, ex, t3);
  };
  for (let c = 0; c < COLS; c++) {
    const u0 = c / COLS, u1 = (c + 1) / COLS;
    const z0 = fz + u0 * flagLen, z1 = fz + u1 * flagLen;
    for (let r = 0; r < ROWS; r++) {
      const v0 = r / ROWS, v1 = (r + 1) / ROWS;
      const y0 = flagYBot + v0 * flagH, y1 = flagYBot + v1 * flagH;
      const ex = colFor(c, r);
      const t00 = [u0, v0, -1.0], t10 = [u1, v0, -1.0], t11 = [u1, v1, -1.0], t01 = [u0, v1, -1.0];
      emitQuad([flagX, y0, z0], [flagX, y0, z1], [flagX, y1, z1], [flagX, y1, z0], [-1, 0, 0], ex, t00, t10, t11, t01);
      emitQuad([flagX + 0.004, y0, z1], [flagX + 0.004, y0, z0], [flagX + 0.004, y1, z0], [flagX + 0.004, y1, z1], [1, 0, 0], ex, t10, t00, t01, t11);
    }
  }
  return new Float32Array(out);
}

function getOfficeWorkerSchedule(dateInput, seedOverride) {
  const d = (dateInput instanceof Date) ? dateInput : new Date();
  const dow = d.getDay(); // 0=Sun..6=Sat
  const isWeekday = dow >= 1 && dow <= 5;
  const daySeed = (seedOverride != null) ? (seedOverride | 0) : (d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate());
  const roll = _lsHash(daySeed * 37 + 13);
  const isLate15Min = roll < 0.10; // exact 10% seeded chance of being 15 min late!
  const arriveMinute = 9 * 60 + (isLate15Min ? 15 : 0);
  const departMinute = 17 * 60 + (isLate15Min ? 15 : 0);
  const curMin = d.getHours() * 60 + d.getMinutes();
  const commuteWindow = !isWeekday ? "weekend_off"
    : (Math.abs(curMin - arriveMinute) <= 20 ? "morning_arrival"
      : (Math.abs(curMin - departMinute) <= 20 ? "evening_departure" : "between_shifts"));
  return {
    isWeekday,
    dow,
    seed: daySeed,
    roll: +roll.toFixed(4),
    isLate15Min,
    arriveTime: isLate15Min ? "09:15" : "09:00",
    departTime: isLate15Min ? "17:15" : "17:00",
    commuteWindow,
  };
}

// Live fleet meshes bake _STREET_CAR_SCALE = 1.15 (door-relative 0.68); sandbox drew cars at 1.201.
const _LS_CAR_K = 1.15 / 1.201;
const _LS_WALK_Y = -2.51; // STREET_Y (-2.65) + 0.14 sidewalk height
const _LS_STREET_Y = -2.65;
const _LS_CURB_X = 11.78;
const _LS_WALK_X = 12.22;
const _LS_FAR_LANE_X = 10.15;
const _LS_PULLOVER_X = 10.7946; // breakdown parks asphalt-curb flush like the cab (never on the curb)
// Cab hail: yaw=PI flips local X, so curb-side (world +X) tire outer = cx + 0.554*1.201.
// Target outer = curb road face 11.48 - 0.02 gutter = 11.46 => cx = 11.46 - 0.665354 = 10.7946
const _LS_CAB_PULLOVER_X = 10.7946;
const _LS_CAB_STOP_Z = 3.875; // rear passenger door mid (local z -0.3125) lands on pedestrian z 4.25
const _LS_DOOR_B = { x: 13.42, z: 5.05, stoop1X: 12.95, stoop2X: 13.18 };

const _LS_ID_MAP = {
  1: "cab_hail", "1": "cab_hail", cab_hail: "cab_hail",
  2: "dog_walker", "2": "dog_walker", dog_walker: "dog_walker",
  3: "sidewalk_chat", "3": "sidewalk_chat", sidewalk_chat: "sidewalk_chat",
  4: "car_breakdown", "4": "car_breakdown", car_breakdown: "car_breakdown",
  5: "office_worker", "5": "office_worker", office_worker: "office_worker",
  6: "blown_away", "6": "blown_away", blown_away: "blown_away",
  0: null, "0": null, clear: null, none: null,
};

const _LS_DURATIONS = {
  cab_hail: 15.6,
  dog_walker: 38.0,
  sidewalk_chat: 31.0,
  car_breakdown: 38.0,
  office_worker: 17.5,
  blown_away: 11.0,
};

const _lsState = {
  activeId: null,
  startNow: 0,
  elapsed: 0,
  frozenSeek: null,
  simlishFired: false,
  schedule: getOfficeWorkerSchedule(new Date(), 20261225),
  drawCallsLastFrame: 0,
};

const LivingStreetDirector = {
  onSimlishChat: null, // Clean callback hook for future muffled Simlish audio
  getOfficeWorkerSchedule,
  trigger(id, seekSec) {
    const mapped = _LS_ID_MAP[id];
    if (!mapped) {
      this.clear();
      return null;
    }
    _lsState.activeId = mapped;
    _lsState.startNow = performance.now();
    if (mapped === "car_breakdown") _bdSeparateStartTraffic();
    _lsState.simlishFired = false;
    _lsState.schedule = getOfficeWorkerSchedule(new Date());
    if (seekSec != null && Number.isFinite(Number(seekSec))) {
      _lsState.frozenSeek = Number(seekSec);
      _lsState.elapsed = _lsState.frozenSeek;
      for (let i = 0; i < _STREET_SLOTS.length; i++) {
        const s = _STREET_SLOTS[i];
        if (s.z > -4.0 && s.z < 11.0) {
          s.z = (s.dir > 0) ? -14.0 - i * 4.5 : 22.0 + i * 4.5;
        }
      }
      _syncSlotPoseBuffers();
    } else {
      _lsState.frozenSeek = null;
      _lsState.elapsed = 0;
    }
    return this.getState();
  },
  clear() {
    _lsState.activeId = null;
    _lsState.frozenSeek = null;
    _lsState.elapsed = 0;
    _lsState.simlishFired = false;
    return this.getState();
  },
  getState() {
    return {
      activeId: _lsState.activeId,
      elapsed: +_lsState.elapsed.toFixed(3),
      frozenSeek: _lsState.frozenSeek,
      schedule: _lsState.schedule,
      drawCallsLastFrame: _lsState.drawCallsLastFrame,
    };
  },
  _setDrawCalls(n) { _lsState.drawCallsLastFrame = n; },
};
window.LivingStreetDirector = LivingStreetDirector;

// v130cp17 roadside-fix timeline (seconds from event start)

// If a -Z car is sitting on the off-screen breakdown start, move it behind the breakdown (still off-screen) so nothing overlaps.
function _bdSeparateStartTraffic() {
  const startZ = 40.0;
  const bdHalf = 1.40;
  for (let i = 0; i < _STREET_SLOTS.length; i++) {
    const s = _STREET_SLOTS[i];
    if (s.dir >= 0 || s.active === false) continue;
    const hl = (typeof _bdHL === "function") ? _bdHL(s) : 2.0;
    const overlap = (s.z - hl) < (startZ + bdHalf + 1.0) && (s.z + hl) > (startZ - bdHalf - 1.0);
    if (overlap) {
      s.z = startZ + bdHalf + hl + 2.4;
      s._bdPass = 0;
      s._nudgeX = 0;
      s._yawOff = 0;
    }
  }
  if (typeof _syncSlotPoseBuffers === "function") _syncSlotPoseBuffers();
}

const _BD_T = {
  park: 6.5,
  exit: 7.0,
  walkFront: 9.2,
  hoodOpen: 10.2,
  workEnd: 20.2,
  hoodClosed: 21.2,
  backDoor: 23.2,
  inside: 24.1,
  depart: 24.4,
  end: 38.0,
};
function _bdPoseAt(t) {
  // Returns live breakdown car pose + phase info.
  const approach = _lsSmooth(t / _BD_T.park);
  // Start far up the -Z lane (off-screen) so the breakdown never pops in on top of traffic.
  const pull = _lsSmooth((t - 3.6) / (_BD_T.park - 3.6));
  let cx = _lsLerp(_LS_FAR_LANE_X, _LS_PULLOVER_X, pull);
  let cz = _lsLerp(40.0, 5.85, approach);
  let cyaw = Math.PI - 0.14 * Math.sin(pull * Math.PI);
  let speed = 0;
  let mode = "block";
  if (t >= _BD_T.depart) {
    mode = "depart";
    const td = t - _BD_T.depart;
    const acc = 1.5;
    const vMax = 5.4;
    const tAcc = vMax / acc;
    let dist;
    if (td < tAcc) { speed = acc * td; dist = 0.5 * acc * td * td; }
    else { speed = vMax; dist = 0.5 * acc * tAcc * tAcc + vMax * (td - tAcc); }
    cz = 5.85 - dist;
    const merge = _lsSmooth(td / 2.6);
    cx = _lsLerp(_LS_PULLOVER_X, _LS_FAR_LANE_X, merge);
    cyaw = Math.PI + 0.12 * Math.sin(merge * Math.PI);
  }
  return { x: cx, z: cz, yaw: cyaw, speed, mode };
}
function getStreetBreakdownZone() {
  if (_lsState.activeId !== "car_breakdown") return null;
  const t = _lsState.elapsed;
  if (t < 0.35) return null;
  const pose = _bdPoseAt(t);
  if (pose.z < -46.0) return null; // driven fully off-screen, past following traffic
  return {
    x: pose.x, z: pose.z,
    halfLen: 1.40, halfWid: 0.69,
    speed: pose.speed,
    mode: pose.mode,
    dir: -1,
  };
}

function _lsClamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
function _lsSmooth(v) { const t = _lsClamp01(v); return t * t * (3 - 2 * t); }
function _lsLerp(a, b, t) { return a + (b - a) * t; }

// Natural ambient scheduling (live): one event at a time, quiet gaps between events.
// Office worker only appears on weekday commute windows (around 9:00 / 17:00, or 9:15 / 17:15 when 15 min late).
const _lsAmbient = { nextAt: null, lastId: null, officeDone: {}, clock: 0 };
function _lsAmbientTick(now, weatherKind) {
  if (_lsState.frozenSeek != null) return;
  if (_lsAmbient.nextAt == null) { _lsAmbient.nextAt = now + 9000; return; }
  if (_lsState.activeId || now < _lsAmbient.nextAt) return;
  const sched = getOfficeWorkerSchedule(new Date());
  _lsState.schedule = sched;
  let pick = null;
  const d = new Date();
  const key = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate() + ":" + sched.commuteWindow;
  if (sched.isWeekday && (sched.commuteWindow === "morning_arrival" || sched.commuteWindow === "evening_departure") && !_lsAmbient.officeDone[key]) {
    pick = "office_worker";
    _lsAmbient.officeDone[key] = true;
  } else {
    const basePool = weatherKind === "storm"
      ? ["blown_away", "blown_away", "cab_hail", "dog_walker", "sidewalk_chat", "car_breakdown"]
      : ["cab_hail", "dog_walker", "sidewalk_chat", "car_breakdown", "dog_walker", "cab_hail"];
    const pool = basePool.filter(x => x !== _lsAmbient.lastId);
    pick = pool[Math.floor(Math.random() * pool.length)];
  }
  _lsAmbient.lastId = pick;
  LivingStreetDirector.trigger(pick);
  const durMs = (_LS_DURATIONS[pick] || 15) * 1000;
  _lsAmbient.nextAt = now + durMs + 24000 + Math.random() * 22000;
}

function evaluateLivingStreetFrame(now, windStrength, weatherKind) {
  _lsAmbientTick(now, weatherKind);
  const wStr = Number.isFinite(windStrength) ? windStrength : 0.05;
  const hasWind = wStr > 0.25;
  let id = _lsState.activeId;
  let t = 0;
  if (id) {
    const dur = _LS_DURATIONS[id] || 15.0;
    if (_lsState.frozenSeek != null) {
      t = _lsState.frozenSeek;
    } else {
      t = Math.max(0, (now - _lsState.startNow) * 0.001);
      if (t >= dur) {
        _lsState.activeId = null;
        _lsState.elapsed = 0;
        id = null;
      }
    }
    _lsState.elapsed = id ? t : 0;
  }
  // Weighted pedestrian body-type spawner (68% normal, 22% heavy/plus-size, 10% rarer curvy variants)
  const _pickPedBodyType = (seed, vary) => {
    const salt = (vary && _lsState && _lsState.startNow) ? (_lsState.startNow * 0.001) : 0;
    const r = ((Math.sin(((seed || 1) + salt * 0.173) * 127.1 + 311.7) * 43758.5453) % 1 + 1) % 1;
    if (r < 0.34) return "male_normal";
    if (r < 0.68) return "female_normal";
    if (r < 0.80) return "male_heavy";
    if (r < 0.90) return "female_heavy";
    if (r < 0.95) return "female_busty";
    return "female_curvy_hip";
  };

  if (!id && !hasWind) return null;
  const peds = [], dogs = [], cars = [], smokes = [], hazards = [], hoods = [], taxiDoors = [], litter = [];

  if (id === "cab_hail") {
    // v130cp22 rear-door boarding: cab stops -> rear curbside door swings open (passenger steps back out of its swing)
    // -> passenger walks to the doorway -> steps in and ducks inside -> door closes -> 0.4 s beat -> cab accelerates away.
    const CAB = { open0: 6.0, open1: 6.9, walk0: 7.0, walk1: 8.1, in0: 8.1, in1: 9.05, close0: 9.2, close1: 10.1, depart: 10.5, depDur: 4.9 };
    let doorOpen = 0;
    if (t >= CAB.open0 && t < CAB.open1) doorOpen = _lsSmooth((t - CAB.open0) / (CAB.open1 - CAB.open0));
    else if (t >= CAB.open1 && t < CAB.close0) doorOpen = 1;
    else if (t >= CAB.close0 && t < CAB.close1) doorOpen = 1 - _lsSmooth((t - CAB.close0) / (CAB.close1 - CAB.close0));

    const walkIn = _lsSmooth(t / 2.2);
    if (t < CAB.in1) {
      let px, py = _LS_WALK_Y, pz = 4.25, yaw = -Math.PI * 0.5, walking = false, crouch = 0;
      if (t < 5.9) {
        px = _lsLerp(12.35, _LS_CURB_X, walkIn);
        walking = t < 2.15;
      } else if (t < CAB.walk0) {
        // step back and toward the rear so the outward-swinging door never sweeps through the passenger
        const u = _lsSmooth((t - 5.9) / 0.9);
        px = _lsLerp(_LS_CURB_X, 12.34, u);
        pz = _lsLerp(4.25, 4.62, u);
        yaw = Math.PI * 0.5; // facing the cab while backing away
        walking = u < 0.98;
      } else if (t < CAB.walk1) {
        // walk up to the open doorway (rear side of the opening, clear of the swung door)
        const u = _lsSmooth((t - CAB.walk0) / (CAB.walk1 - CAB.walk0));
        px = _lsLerp(12.34, 11.66, u);
        pz = _lsLerp(4.62, 4.40, u);
        yaw = -Math.PI * 0.5 - 0.25;
        walking = u < 0.97;
      } else {
        // step inward through the doorway, ducking under the roof, sliding behind the dark cabin recess
        const u = _lsSmooth((t - CAB.in0) / (CAB.in1 - CAB.in0));
        px = _lsLerp(11.66, 10.98, u);
        pz = _lsLerp(4.40, 4.25, u);
        py = _lsLerp(_LS_WALK_Y, _LS_STREET_Y - 0.22, u);
        yaw = -Math.PI * 0.5;
        crouch = 0.55 * u;
        walking = u < 0.6;
      }
      const waving = (t >= 2.0 && t < 5.9);
      peds.push({
        x: px, y: py, z: pz,
        yaw,
        pitch: crouch,
        walkPhase: walking ? t * 7.5 : 0,
        walkAmp: walking ? 0.55 : 0.0,
        armRPitch: waving ? (-2.45 + 0.18 * Math.sin(t * 7.0)) : (crouch > 0 ? -0.9 : 0),
        armRRoll: waving ? (-0.38 - 0.24 * Math.sin(t * 8.5)) : 0,
        armLPitch: waving ? -0.15 : (crouch > 0 ? -0.8 : 0),
        bodyType: _pickPedBodyType(11, true), hairStyle: "cap", bag: "messenger", bagCol: [0.46, 0.28, 0.14], shirt: [0.16, 0.34, 0.64], pants: [0.58, 0.50, 0.36], skin: PED_SKIN_TONES[0], hair: [0.16, 0.12, 0.09],
      });
    }
    let cx = _LS_FAR_LANE_X, cz = 16.0, cyaw = Math.PI;
    if (t < 5.8) {
      const p = _lsSmooth(t / 5.8);
      cz = _lsLerp(26.0, 3.875, p);
      const pull = _lsSmooth((t - 3.2) / 2.4);
      cx = _lsLerp(_LS_FAR_LANE_X, _LS_CAB_PULLOVER_X, pull);
      cyaw = Math.PI - 0.16 * Math.sin(pull * Math.PI);
    } else if (t < CAB.depart) {
      cx = _LS_CAB_PULLOVER_X;
      cz = 3.875;
      cyaw = Math.PI;
    } else {
      // smooth acceleration away (ease-in), then merge back into the travel lane
      const td = t - CAB.depart;
      const dep = _lsSmooth(td / CAB.depDur);
      const merge = _lsSmooth(td / 2.2);
      cx = _lsLerp(_LS_CAB_PULLOVER_X, _LS_FAR_LANE_X, merge);
      cz = _lsLerp(3.875, -24.0, dep);
      cyaw = Math.PI + 0.16 * Math.sin(merge * Math.PI);
    }
    cars.push({ modelIdx: 0, x: cx, z: cz, yaw: cyaw, paint: [1, 1, 1] });
    taxiDoors.push({ x: cx, z: cz, yaw: cyaw, open: doorOpen });
  } else if (id === "dog_walker") {
    // v130cp23: Full left-to-right frustum span (well past far-right storefront & far-left bus stop!)
    const p = t / 38.0;
    const pz = _lsLerp(-18.0, 24.0, p);
    const px = 12.22;
    const walkPhase = t * 6.2;
    const handX = px - 0.22;
    const handY = _LS_WALK_Y + 0.94 + 0.02 * Math.sin(walkPhase);
    const handZ = pz + 0.14;
    peds.push({
      x: px, y: _LS_WALK_Y, z: pz,
      yaw: 0,
      walkPhase,
      walkAmp: 0.55,
      armRPitch: -0.45,
      armRRoll: -0.18,
      armLPitch: 0,
      bodyType: _pickPedBodyType(23, true), hairStyle: "beanie", scarf: [0.84, 0.30, 0.22], shirt: [0.18, 0.44, 0.28], pants: [0.20, 0.28, 0.42], skin: PED_SKIN_TONES[1], hair: [0.34, 0.21, 0.11],
    });
    const dx = 11.78;
    const dz = pz + 0.84;
    const bob = Math.abs(Math.sin(t * 10.5)) * 0.045;
    dogs.push({
      x: dx, y: _LS_WALK_Y + bob, z: dz,
      yaw: 0.08 * Math.sin(t * 3.0),
      trotPhase: t * 10.5,
      tailWag: Math.sin(t * 16.0) * 0.55,
      fur: [0.76, 0.52, 0.26],
      ear: [0.54, 0.34, 0.16],
      leashFrom: [handX, handY, handZ],
      leashTo: [dx, _LS_WALK_Y + 0.50 + bob, dz + 0.26],
    });
  } else if (id === "sidewalk_chat") {
    // v130cp23: Full left-to-right frustum span so both pedestrians walk cleanly in & out past bus stop and far-right storefront
    const meetIn = _lsSmooth(t / 11.5);
    const walkOut = _lsSmooth((t - 18.5) / 12.5);
    const chatting = (t >= 11.4 && t <= 18.6);
    if (chatting && !_lsState.simlishFired) {
      _lsState.simlishFired = true;
      if (typeof LivingStreetDirector.onSimlishChat === "function") {
        try { LivingStreetDirector.onSimlishChat({ event: "sidewalk_chat", z: 3.24, time: t }); } catch (_) {}
      }
    }
    const zA = (t < 11.5) ? _lsLerp(-18.0, 5.05, meetIn) : (t <= 18.5 ? 5.05 : _lsLerp(5.05, 24.0, walkOut));
    const zB = (t < 11.5) ? _lsLerp(24.0, 6.05, meetIn) : (t <= 18.5 ? 6.05 : _lsLerp(6.05, -18.0, walkOut));
    const talkA = chatting ? Math.max(0, Math.sin(t * 3.2)) : 0;
    const talkB = chatting ? Math.max(0, -Math.sin(t * 3.2)) : 0;
    peds.push({
      x: 12.18, y: _LS_WALK_Y, z: zA,
      yaw: chatting ? 0.12 : 0,
      walkPhase: chatting ? 0 : t * 6.5,
      walkAmp: chatting ? 0 : 0.55,
      armRPitch: chatting ? (-0.55 - 0.55 * talkA * Math.sin(t * 9.0)) : 0,
      armLPitch: chatting ? (-0.35 - 0.35 * talkA) : 0,
      armRRoll: chatting ? -0.18 : 0,
      bodyType: _pickPedBodyType(37, true), hairStyle: "bun", propL: "coffee", shirt: [0.86, 0.20, 0.14], pants: [0.16, 0.18, 0.24], skin: PED_SKIN_TONES[2], hair: [0.12, 0.10, 0.09],
    });
    peds.push({
      x: 12.26, y: _LS_WALK_Y, z: zB,
      yaw: chatting ? (Math.PI - 0.12) : Math.PI,
      walkPhase: chatting ? 0 : t * 6.5,
      walkAmp: chatting ? 0 : 0.55,
      armRPitch: chatting ? (-0.50 - 0.55 * talkB * Math.sin(t * 8.5 + 1.0)) : 0,
      armLPitch: chatting ? (-0.30 - 0.35 * talkB) : 0,
      armRRoll: chatting ? -0.16 : 0,
      bodyType: _pickPedBodyType(53, true), hairStyle: "ponytail", bag: "backpack", bagCol: [0.24, 0.28, 0.38], propL: "tote", propLCol: [0.84, 0.76, 0.60], shirt: [0.10, 0.62, 0.66], pants: [0.62, 0.56, 0.44], skin: PED_SKIN_TONES[4], hair: [0.10, 0.09, 0.08],
    });
  } else if (id === "car_breakdown") {
    // v130cp17: roadside fix exit sequence (driver exits, opens hood, works ~10s, closes hood, gets back in, drives away).
    const pose = _bdPoseAt(t);
    const cx = pose.x, cz = pose.z, cyaw = pose.yaw;
    cars.push({ modelIdx: 1, x: cx, z: cz, yaw: cyaw, paint: [0.24, 0.38, 0.58] });

    const hazardOn = (t >= 1.8) && (t < _BD_T.depart) && (Math.floor(t * 2.0) % 2 === 0);
    if (hazardOn) {
      const hy = _LS_STREET_Y + 0.66 * _LS_CAR_K;
      const hxOff = 0.60 * _LS_CAR_K, hzOff = 1.36 * _LS_CAR_K;
      hazards.push(
        { x: cx - hxOff, y: hy, z: cz - hzOff },
        { x: cx + hxOff, y: hy, z: cz - hzOff },
        { x: cx - hxOff, y: hy, z: cz + hzOff },
        { x: cx + hxOff, y: hy, z: cz + hzOff }
      );
    }

    // Hood: 0 closed .. 1 open (~42 deg). Opens after driver reaches the front, closes after the repair.
    let hoodOpen = 0;
    if (t >= _BD_T.walkFront && t < _BD_T.hoodOpen) hoodOpen = _lsSmooth((t - _BD_T.walkFront) / (_BD_T.hoodOpen - _BD_T.walkFront));
    else if (t >= _BD_T.hoodOpen && t < _BD_T.workEnd) hoodOpen = 1;
    else if (t >= _BD_T.workEnd && t < _BD_T.hoodClosed) hoodOpen = 1 - _lsSmooth((t - _BD_T.workEnd) / (_BD_T.hoodClosed - _BD_T.workEnd));

    // Steam/smoke from the engine: starts after the stop, tapers off while the driver works, gone once the hood is shut.
    let smokeAmt = 0;
    if (t >= 2.2 && t < _BD_T.hoodOpen) smokeAmt = 1;
    else if (t >= _BD_T.hoodOpen && t < _BD_T.workEnd) smokeAmt = 1 - 0.92 * _lsSmooth((t - _BD_T.hoodOpen) / (_BD_T.workEnd - _BD_T.hoodOpen));
    else if (t >= _BD_T.workEnd && t < _BD_T.hoodClosed + 0.6) smokeAmt = 0.08 * (1 - _lsClamp01((t - _BD_T.workEnd) / 1.4));
    if (smokeAmt > 0.03) {
      const hoodZ = cz - 0.95;
      const nPuff = smokeAmt > 0.5 ? 7 : (smokeAmt > 0.18 ? 4 : 2);
      for (let k = 0; k < nPuff; k++) {
        const age = ((t * 0.65 + k / 7.0) % 1.0);
        const sy = _LS_STREET_Y + 0.82 + age * 1.65;
        const sx = cx + Math.sin(age * 4.5 + k * 1.7) * 0.18 + age * 0.15;
        const sz = hoodZ + Math.cos(age * 3.8 + k * 2.1) * 0.16 - age * 0.12;
        const sc = (0.45 + age * 1.15) * (0.45 + 0.55 * smokeAmt);
        const lum = _lsLerp(0.86, 0.66, age);
        smokes.push({ x: sx, y: sy, z: sz, scale: sc, rot: age * 2.5 + k, col: [lum, lum + 0.01, lum + 0.03] });
      }
    }

    // Driver-side door is the curb side (yaw PI flips local -X to world +X). Sidewalk is just past the curb.
    const doorZ = cz - 0.10;
    const sideX = 11.98;          // sidewalk, clear of the curb-flush body (body outer edge ~11.48)
    const frontZ = cz - 1.40 - 0.62; // in front of the nose, on the asphalt
    const frontX = cx + 0.10;
    let driver = null;
    if (t >= _BD_T.exit && t < _BD_T.inside) {
      let px = sideX, pz = doorZ, py = _LS_WALK_Y, yaw = -Math.PI * 0.5, walking = false, lean = 0, work = 0;
      if (t < _BD_T.exit + 0.7) {
        // step out of the door onto the sidewalk
        const u = _lsSmooth((t - _BD_T.exit) / 0.7);
        px = _lsLerp(cx + 0.55, sideX, u);
        py = _lsLerp(_LS_STREET_Y, _LS_WALK_Y, u);
        yaw = Math.PI * 0.5;
        walking = true;
      } else if (t < _BD_T.walkFront) {
        // walk along the sidewalk to the front, then step down in front of the nose
        const u = _lsClamp01((t - (_BD_T.exit + 0.7)) / (_BD_T.walkFront - _BD_T.exit - 0.7));
        walking = true;
        if (u < 0.62) {
          const v = u / 0.62;
          px = sideX;
          pz = _lsLerp(doorZ, frontZ, v);
          yaw = Math.PI; // walking toward -Z
        } else {
          const v = _lsSmooth((u - 0.62) / 0.38);
          px = _lsLerp(sideX, frontX, v);
          pz = frontZ;
          py = _lsLerp(_LS_WALK_Y, _LS_STREET_Y, v);
          yaw = -Math.PI * 0.5; // facing the car (+X?)
        }
      } else if (t < _BD_T.hoodClosed) {
        px = frontX; pz = frontZ; py = _LS_STREET_Y;
        yaw = 0; // face +Z, toward the hood/engine
        if (t >= _BD_T.hoodOpen && t < _BD_T.workEnd) {
          work = 1;
          lean = 0.42 + 0.08 * Math.sin(t * 5.2);
        } else if (t < _BD_T.hoodOpen) {
          lean = 0.25 * hoodOpen; // lifting the hood
        } else {
          lean = 0.22 * hoodOpen; // lowering the hood
        }
      } else if (t < _BD_T.backDoor) {
        const u = _lsClamp01((t - _BD_T.hoodClosed) / (_BD_T.backDoor - _BD_T.hoodClosed));
        walking = true;
        if (u < 0.38) {
          const v = _lsSmooth(u / 0.38);
          px = _lsLerp(frontX, sideX, v);
          pz = frontZ;
          py = _lsLerp(_LS_STREET_Y, _LS_WALK_Y, v);
          yaw = Math.PI * 0.5;
        } else {
          const v = (u - 0.38) / 0.62;
          px = sideX;
          pz = _lsLerp(frontZ, doorZ, v);
          py = _LS_WALK_Y;
          yaw = 0; // walking toward +Z back to the door
        }
      } else {
        // get back in through the driver door
        const u = _lsSmooth((t - _BD_T.backDoor) / (_BD_T.inside - _BD_T.backDoor));
        px = _lsLerp(sideX, cx + 0.45, u);
        pz = doorZ;
        py = _lsLerp(_LS_WALK_Y, _LS_STREET_Y, u);
        yaw = -Math.PI * 0.5;
        walking = u < 0.85;
      }
      driver = {
        x: px, y: py, z: pz, yaw,
        walkPhase: walking ? t * 7.0 : 0,
        walkAmp: walking ? 0.55 : 0,
        pitch: lean,
        armRPitch: work ? (-1.15 + 0.35 * Math.sin(t * 6.0)) : (lean > 0 ? -0.9 : 0),
        armLPitch: work ? (-1.05 + 0.35 * Math.sin(t * 6.0 + 1.7)) : (lean > 0 ? -0.8 : 0),
        shirt: [0.78, 0.74, 0.66], pants: [0.18, 0.20, 0.28], skin: PED_SKIN_TONES[3], hair: [0.14, 0.10, 0.08],
      };
      peds.push(driver);
    }

    hoods.push({ x: cx, z: cz, yaw: cyaw, open: hoodOpen, paint: [0.24, 0.38, 0.58] });
  } else if (id === "office_worker") {
    if (t < 16.8) {
      let px = 12.16, py = _LS_WALK_Y, pz = -18.0, yaw = 0;
      if (t < 14.0) {
        const p = t / 14.0;
        pz = _lsLerp(-18.0, _LS_DOOR_B.z, p);
        px = 12.16;
        yaw = 0;
      } else {
        const p = _lsSmooth((t - 14.0) / 2.8);
        pz = _LS_DOOR_B.z;
        px = _lsLerp(12.16, _LS_DOOR_B.x, p);
        yaw = Math.PI * 0.5;
        if (px > _LS_DOOR_B.stoop2X) py = _LS_WALK_Y + 0.30;
        else if (px > _LS_DOOR_B.stoop1X) py = _LS_WALK_Y + 0.16;
      }
      peds.push({
        x: px, y: py, z: pz,
        yaw,
        walkPhase: t * 7.2,
        walkAmp: 0.55,
        armRPitch: -0.10,
        armLPitch: 0,
        armRRoll: 0.06,
        bodyType: "male_normal", hairStyle: "crop", glasses: true, briefcase: true, propL: "coffee",
        shirt: [0.08, 0.09, 0.14], pants: [0.07, 0.07, 0.10], skin: PED_SKIN_TONES[5], hair: [0.22, 0.16, 0.11],
      });
    }
  } else if (id === "blown_away") {
    // Silly Storm-Only Event: "Blown Away Pedestrian" with umbrella flipping inside-out!
    if (t < 9.2) {
      let px = 12.16, py = _LS_WALK_Y, pz = -1.2;
      let yaw = 0, pitch = 0, roll = 0;
      let walkPhase = t * 6.8, walkAmp = 0.55;
      let armRPitch = -1.25, armLPitch = 0, armRRoll = 0.08;
      let inverted = false;
      let blownAway = false;
      if (t < 2.0) {
        const u = t / 2.0;
        pz = _lsLerp(-1.2, 1.8, u);
        px = 12.16;
        yaw = 0;
      } else if (t < 2.7) {
        const u = _lsSmooth((t - 2.0) / 0.7);
        pz = _lsLerp(1.8, 2.5, u);
        px = _lsLerp(12.16, 11.85, u);
        py = _LS_WALK_Y + u * 0.12;
        yaw = 0;
        pitch = u * 0.55;
        roll = Math.sin(t * 14.0) * 0.18 * u;
        armRPitch = -1.55 - 0.55 * u;
        armLPitch = -0.8 * u;
        inverted = (t >= 2.35);
      } else {
        blownAway = true;
        inverted = true;
        const u = _lsClamp01((t - 2.7) / 6.0);
        const sweep = Math.pow(u, 1.28);
        pz = _lsLerp(2.5, 24.0, sweep);
        px = 11.85 - Math.sin(Math.min(1, u * 1.4) * Math.PI) * 2.15;
        const arc = Math.sin(Math.min(1, u * 1.15) * Math.PI);
        py = _LS_WALK_Y + 0.25 + arc * 1.38 + Math.sin(t * 8.5) * 0.14;
        yaw = 0.12 * Math.sin(t * 5.0);
        pitch = 1.22 + 0.18 * Math.sin(t * 6.5);
        roll = Math.sin(t * 5.8) * 0.34;
        walkPhase = t * 18.0;
        walkAmp = 0.85;
        armRPitch = -2.35 + Math.sin(t * 11.0) * 0.18;
        armLPitch = -1.45 + Math.cos(t * 13.0) * 0.45;
        armRRoll = 0.15;
      }
      peds.push({
        x: px, y: py, z: pz,
        yaw, pitch, roll, blownAway,
        walkPhase, walkAmp,
        armRPitch, armLPitch, armRRoll,
        umbrella: { col: [0.95, 0.22, 0.16], inverted },
        shirt: [0.94, 0.72, 0.14],
        pants: [0.14, 0.18, 0.28],
        skin: PED_SKIN_TONES[3],
        hair: [0.16, 0.11, 0.08],
      });
    }
  }

  // Ambient Rain/Storm Umbrella-Carrying Pedestrians + Wind-Blown NYC Street Litter
  if (hasWind) {
    const wt = (typeof window !== "undefined" && window.__WIND_PREVIEW_SEC != null)
      ? Number(window.__WIND_PREVIEW_SEC)
      : (now * 0.001);
    const Z_MIN = -18.0, Z_MAX = 24.0, Z_SPAN = Z_MAX - Z_MIN;
    const wrapZ = (z) => Z_MIN + ((((z - Z_MIN) % Z_SPAN) + Z_SPAN) % Z_SPAN);

    // 3 colorful umbrella-carrying pedestrians walking steadily across full-width sidewalk bounds (Rain & Storm only)
    const umbWeather = String(weatherKind || "").toLowerCase();
    const umbrellasAllowed = umbWeather === "rain" || umbWeather === "rainy" || umbWeather === "drizzle" || umbWeather === "storm" || umbWeather === "thunder" || umbWeather === "thunderstorm";
    const ambPeds = umbrellasAllowed ? [
      { x: 12.10, z0: -1.8, v:  0.82, dir:  1, umb: [0.90, 0.16, 0.18], shirt: [0.22, 0.28, 0.38], pants: [0.14, 0.15, 0.20], skin: PED_SKIN_TONES[0], hair: [0.14, 0.10, 0.08] },
      { x: 12.42, z0:  9.2, v: -0.76, dir: -1, umb: [0.96, 0.78, 0.12], shirt: [0.14, 0.22, 0.42], pants: [0.18, 0.18, 0.22], skin: PED_SKIN_TONES[4], hair: [0.09, 0.08, 0.07] },
      { x: 12.24, z0:  7.8, v:  0.74, dir:  1, umb: [0.10, 0.72, 0.70], shirt: [0.54, 0.44, 0.32], pants: [0.16, 0.17, 0.22], skin: PED_SKIN_TONES[2], hair: [0.24, 0.16, 0.10] },
    ] : [];
    for (let i = 0; i < ambPeds.length; i++) {
      const ap = ambPeds[i];
      const pz = wrapZ(ap.z0 + wt * ap.v);
      if (id === "blown_away" && i === 0) continue;
      peds.push({
        x: ap.x, y: _LS_WALK_Y, z: pz,
        yaw: ap.dir > 0 ? 0 : Math.PI,
        pitch: 0.08 * wStr,
        walkPhase: wt * 6.4 + i * 2.1,
        walkAmp: 0.50,
        armRPitch: -1.35,
        armLPitch: 0,
        armRRoll: 0.05,
        umbrella: { col: ap.umb, inverted: false },
        bodyType: _pickPedBodyType(70 + i * 17),
        shirt: ap.shirt, pants: ap.pants, skin: ap.skin, hair: ap.hair,
      });
    }

    // Wind-blown NYC Street Litter (Twice Polish Fix 2: bumped scale on bags & Anthora cups so all 3 types pop!)
    const speedK = 0.65 + wStr * 1.15;
    const litterDefs = [
      { kind: "paper", x: 10.15, z0: -3.2, v: 2.35, yBase: -2.42, hop: 0.58, f: 3.1, ph: 0.4, sc: 1.35 },
      { kind: "paper", x:  8.40, z0: 12.5, v: 2.65, yBase: -2.45, hop: 0.72, f: 3.6, ph: 2.1, sc: 1.25 },
      { kind: "bag",   x:  9.35, z0: -6.8, v: 2.85, yBase: -1.65, hop: 0.85, f: 2.1, ph: 1.1, sc: 1.65 },
      { kind: "bag",   x: 11.20, z0:  6.4, v: 2.55, yBase: -1.50, hop: 0.78, f: 2.4, ph: 3.7, sc: 1.55 },
      { kind: "cup",   x: 10.85, z0: -1.1, v: 1.75, yBase: -2.54, hop: 0.06, f: 6.5, ph: 0.8, sc: 1.85 },
      { kind: "cup",   x: 11.92, z0: 14.0, v: 1.60, yBase: -2.40, hop: 0.04, f: 5.8, ph: 2.9, sc: 1.75 },
    ];
    for (let i = 0; i < litterDefs.length; i++) {
      const ld = litterDefs[i];
      const lz = wrapZ(ld.z0 + wt * ld.v * speedK);
      const wave = Math.sin(wt * ld.f + ld.ph);
      const lx = ld.x + Math.sin(wt * (ld.f * 0.45) + ld.ph) * (ld.kind === "cup" ? 0.14 : 0.48 * wStr);
      const ly = ld.kind === "cup"
        ? ld.yBase + Math.abs(wave) * ld.hop * wStr
        : ld.yBase + (0.5 + 0.5 * wave) * ld.hop * (0.65 + 0.65 * wStr);
      const yaw = ld.kind === "cup" ? (Math.PI * 0.5 + Math.sin(wt * 1.4 + ld.ph) * 0.35) : (wt * (2.6 + i * 0.5) + ld.ph);
      const pitch = ld.kind === "cup" ? (Math.PI * 0.5) : (wt * (3.4 + i * 0.6) * (0.6 + 0.6 * wStr));
      const roll = ld.kind === "cup" ? (wt * 6.8 * speedK + ld.ph) : (Math.sin(wt * 4.1 + ld.ph) * 1.2);
      litter.push({ kind: ld.kind, x: lx, y: ly, z: lz, yaw, pitch, roll, scale: ld.sc });
    }
  }

  return { id, t, peds, dogs, cars, smokes, hazards, hoods, taxiDoors, litter };
}

function buildPaintingMiniGameMesh(ps) {
  const m = new MeshBuilder();
  const s = ps || {};
  const tiltDeg = Number.isFinite(s.tiltDeg) ? s.tiltDeg : -13.5;
  const nudgeZ = Number.isFinite(s.nudgeZ) ? s.nudgeZ : -0.042;
  const nailDepth = Math.max(0, Math.min(1, Number.isFinite(s.nailDepth) ? s.nailDepth : 0.0));
  const hammerShow = !!s.hammerShow;
  const hammerHeld = !!s.hammerHeld;
  const hammerSwing = Math.max(0, Math.min(1, Number.isFinite(s.hammerSwing) ? s.hammerSwing : 0.0));
  const sparkMix = Math.max(0, Math.min(1, Number.isFinite(s.sparkMix) ? s.sparkMix : 0.0));
  const glintMix = Math.max(0, Math.min(1, Number.isFinite(s.glintMix) ? s.glintMix : 0.0));
  const bobPhase = Number.isFinite(s.bobPhase) ? s.bobPhase : 0.0;
  const locked = !!s.locked;

  const pN = [1, 0, 0];
  const nailWall = [-XW + 0.003, 2.54, 3.08];
  const sagY = -0.014 * (1 - nailDepth);
  const pC = [-XW, 1.98 + sagY, 3.08 + nudgeZ];

  const tilt = tiltDeg * Math.PI / 180;
  const ct = Math.cos(tilt), st = Math.sin(tilt);
  const rT = [0, st, ct];
  const rU = [0, ct, -st];
  const ptOnPaint = (u, v, off) => [
    pC[0] + pN[0] * off,
    pC[1] + rT[1] * u + rU[1] * v,
    pC[2] + rT[2] * u + rU[2] * v
  ];

  const pw = 0.34, ph = 0.42, fw = 0.048, fOff = 0.036;

  // Plaster pinhole shadow behind nail
  const holeR = 0.020 + 0.006 * (1 - nailDepth);
  m.addQuad(
    [-XW + 0.0025, nailWall[1] - holeR, nailWall[2] - holeR],
    [-XW + 0.0025, nailWall[1] - holeR, nailWall[2] + holeR],
    [-XW + 0.0025, nailWall[1] + holeR, nailWall[2] + holeR],
    [-XW + 0.0025, nailWall[1] + holeR, nailWall[2] - holeR],
    [0,0],[1,0],[1,1],[0,1], 3, [0.16, 0.13, 0.10, 0], pN
  );

  // Soft cast shadow on left plaster wall behind frame
  const shOff = 0.018 + 0.010 * (1 - nailDepth);
  m.addQuad(
    ptOnPaint(-pw - fw + 0.014, -ph - fw - shOff, 0.003),
    ptOnPaint( pw + fw + 0.020, -ph - fw - shOff, 0.003),
    ptOnPaint( pw + fw + 0.020,  ph + fw - 0.012, 0.003),
    ptOnPaint(-pw - fw + 0.014,  ph + fw - 0.012, 0.003),
    [0,0],[1,0],[1,1],[0,1], 3, [0.14, 0.11, 0.08, 0], pN
  );

  // Distressed oil painting canvas (MAT 4 -> uTexPainting)
  m.addQuad(
    ptOnPaint(-pw, -ph, 0.015), ptOnPaint(pw, -ph, 0.015),
    ptOnPaint( pw,  ph, 0.015), ptOnPaint(-pw,  ph, 0.015),
    [0, 1], [1, 1], [1, 0], [0, 0], 4, [1, 1, 1, 0], pN
  );

  // 4-sided 3D scuffed wooden picture frame + subtle gilded inner lip
  const frCol = [0.32, 0.21, 0.13, 0];
  const lipCol = [0.54, 0.42, 0.24, 0];
  const addFrameBar = (u0, v0, u1, v1, col, frontOff) => {
    const f0 = ptOnPaint(u0, v0, frontOff), f1 = ptOnPaint(u1, v0, frontOff), f2 = ptOnPaint(u1, v1, frontOff), f3 = ptOnPaint(u0, v1, frontOff);
    const b0 = ptOnPaint(u0, v0, 0.003),    b1 = ptOnPaint(u1, v0, 0.003),    b2 = ptOnPaint(u1, v1, 0.003),    b3 = ptOnPaint(u0, v1, 0.003);
    m.addQuad(f0, f1, f2, f3, [0,0],[1,0],[1,0.2],[0,0.2], 2, col, pN);
    m.addQuad(b0, b1, f1, f0, [0,0],[1,0],[1,0.1],[0,0.1], 2, col);
    m.addQuad(b2, b3, f3, f2, [0,0],[1,0],[1,0.1],[0,0.1], 2, col);
    m.addQuad(b1, b2, f2, f1, [0,0],[1,0],[1,0.1],[0,0.1], 2, col);
    m.addQuad(b3, b0, f0, f3, [0,0],[1,0],[1,0.1],[0,0.1], 2, col);
  };
  addFrameBar(-pw - fw, ph, pw + fw, ph + fw, frCol, fOff);
  addFrameBar(-pw - fw, -ph - fw, pw + fw, -ph, frCol, fOff);
  addFrameBar(-pw - fw, -ph, -pw, ph, frCol, fOff);
  addFrameBar(pw, -ph, pw + fw, ph, frCol, fOff);
  const lw = 0.011;
  addFrameBar(-pw, ph - lw, pw, ph, lipCol, 0.023);
  addFrameBar(-pw, -ph, pw, -ph + lw, lipCol, 0.023);
  addFrameBar(-pw, -ph + lw, -pw + lw, ph - lw, lipCol, 0.023);
  addFrameBar(pw - lw, -ph + lw, pw, ph - lw, lipCol, 0.023);

  // --- 3D PROTRUDING IRON NAIL (starts almost all the way out -> sinks flush!) ---
  const nailLen = 0.008 + (1 - nailDepth) * 0.098;
  const droopY = -0.014 * (1 - nailDepth);
  const nailTip = [nailWall[0] + nailLen, nailWall[1] + droopY, nailWall[2]];
  const nailHeadEnd = [nailTip[0] + 0.010, nailTip[1] + droopY * 0.08, nailTip[2]];
  const wireAnchor = [nailWall[0] + Math.min(nailLen * 0.42, 0.026), nailWall[1] + droopY * 0.35, nailWall[2]];

  if (nailLen > 0.013) {
    const shLen = nailLen * 0.72;
    m.addQuad(
      [-XW + 0.003, nailWall[1] - 0.006, nailWall[2] - 0.006],
      [-XW + 0.003, nailWall[1] - shLen - 0.010, nailWall[2] + shLen * 0.35 - 0.006],
      [-XW + 0.003, nailWall[1] - shLen - 0.010, nailWall[2] + shLen * 0.35 + 0.010],
      [-XW + 0.003, nailWall[1] + 0.006, nailWall[2] + 0.008],
      [0,0],[1,0],[1,1],[0,1], 3, [0.16, 0.13, 0.10, 0], pN
    );
  }

  // Dynamic hanging wire from nail shaft to frame top eyelets
  const wireCol = [0.34, 0.32, 0.29, 0];
  m.addCyl(wireAnchor, ptOnPaint(-pw * 0.62, ph + fw * 0.45, 0.012), 0.0032, 0.0032, 5, 5, wireCol);
  m.addCyl(wireAnchor, ptOnPaint( pw * 0.62, ph + fw * 0.45, 0.012), 0.0032, 0.0032, 5, 5, wireCol);

  const shaftCol = [0.52, 0.54, 0.58, 0];
  const headCol = locked ? [0.92, 0.85, 0.56, 0] : [0.76, 0.79, 0.84, 0];
  m.addCyl(nailWall, nailTip, 0.0085, 0.0105, 10, 5, shaftCol);
  m.addCyl(nailTip, nailHeadEnd, 0.023, 0.025, 12, 5, headCol);

  // Subtle diegetic golden metallic star-glint on flush locked nail
  if (locked && glintMix > 0.02) {
    const gCol = [1.0, 0.94, 0.62, 0];
    const gr = 0.042 * glintMix;
    const gx = nailHeadEnd[0] + 0.008, gy = nailHeadEnd[1], gz = nailHeadEnd[2];
    m.addCyl([gx, gy - gr, gz], [gx, gy + gr, gz], 0.003, 0.003, 4, 5, gCol);
    m.addCyl([gx, gy, gz - gr], [gx, gy, gz + gr], 0.003, 0.003, 4, 5, gCol);
    const dg = gr * 0.62;
    m.addCyl([gx, gy - dg, gz - dg], [gx, gy + dg, gz + dg], 0.0022, 0.0022, 4, 5, gCol);
    m.addCyl([gx, gy - dg, gz + dg], [gx, gy + dg, gz - dg], 0.0022, 0.0022, 4, 5, gCol);
  }

  // --- LOW-POLY 3D CLAW HAMMER ---
  // Rests naturally on the right side (hand/arm zone, clear of painting) when !hammerHeld.
  // When hammerHeld, rises cleanly above-right of the nail (handle angled up-right, NEVER covering canvas!)
  // and swings down into nailHeadEnd on downward swipe!
  if (hammerShow) {
    const bob = Math.sin(bobPhase) * 0.012;
    const steelCol = hammerHeld ? [0.88, 0.90, 0.95, 0] : [0.74, 0.77, 0.82, 0];
    const darkSteel = hammerHeld ? [0.56, 0.60, 0.68, 0] : [0.46, 0.49, 0.54, 0];
    const woodCol = hammerHeld ? [0.76, 0.53, 0.28, 0] : [0.64, 0.44, 0.23, 0];
    const gripCol = [0.16, 0.17, 0.20, 0];

    const buildHammer = (toWorld) => {
      const addLocalBox = (x0, y0, z0, x1, y1, z1, mat, col) => {
        const p000 = toWorld(x0, y0, z0), p100 = toWorld(x1, y0, z0);
        const p110 = toWorld(x1, y1, z0), p010 = toWorld(x0, y1, z0);
        const p001 = toWorld(x0, y0, z1), p101 = toWorld(x1, y0, z1);
        const p111 = toWorld(x1, y1, z1), p011 = toWorld(x0, y1, z1);
        m.addQuad(p001, p101, p111, p011, [0,0],[1,0],[1,1],[0,1], mat, col);
        m.addQuad(p100, p000, p010, p110, [0,0],[1,0],[1,1],[0,1], mat, col);
        m.addQuad(p101, p100, p110, p111, [0,0],[1,0],[1,1],[0,1], mat, col);
        m.addQuad(p000, p001, p011, p010, [0,0],[1,0],[1,1],[0,1], mat, col);
        m.addQuad(p011, p111, p110, p010, [0,0],[1,0],[1,1],[0,1], mat, col);
        m.addQuad(p000, p100, p101, p001, [0,0],[1,0],[1,1],[0,1], mat, col);
      };
      // Striking poll facing -lx
      m.addCyl(toWorld(0.0, 0, 0), toWorld(0.036, 0, 0), 0.027, 0.022, 10, 5, steelCol);
      // Main forged cheek block
      addLocalBox(0.032, -0.022, -0.022, 0.106, 0.024, 0.022, 5, darkSteel);
      // Split claw prongs (+lx)
      addLocalBox(0.102, -0.014, -0.020, 0.152, 0.018, -0.005, 5, steelCol);
      addLocalBox(0.102, -0.014,  0.005, 0.152, 0.018,  0.020, 5, steelCol);
      addLocalBox(0.144, -0.034, -0.018, 0.172, -0.002, -0.005, 5, steelCol);
      addLocalBox(0.144, -0.034,  0.005, 0.172, -0.002,  0.018, 5, steelCol);
      // Hickory wooden handle along -ly (in rest mode) or +lz (in held mode via transform)
      m.addCyl(toWorld(0.068, 0.024, 0), toWorld(0.072, -0.22, 0), 0.015, 0.018, 8, 2, woodCol);
      // Rubberized lower grip
      m.addCyl(toWorld(0.072, -0.21, 0), toWorld(0.076, -0.34, 0), 0.019, 0.021, 8, 5, gripCol);
    };

    if (!hammerHeld) {
      // Resting upright/angled cleanly on the right side of the view (right hand/arm zone, clear of painting!)
      const rx = -XW + 0.34;
      const ry = 2.04 + bob;
      const rz = 3.55;
      // Rotate slightly toward the viewer so the claw, steel poll, and wooden handle read clearly in 3D
      const yawR = -0.38, rollR = 0.14;
      const cy = Math.cos(yawR), sy = Math.sin(yawR);
      const cr = Math.cos(rollR), sr = Math.sin(rollR);
      buildHammer((lx, ly, lz) => {
        const x1 = lx * cy - lz * sy;
        const z1 = lx * sy + lz * cy;
        const y2 = ly * cr - z1 * sr;
        const z2 = ly * sr + z1 * cr;
        return [rx + x1, ry + y2, rz + z2];
      });
    } else {
      // Held in hand above-right of the nail, handle angled to the right (+Z) so it NEVER covers the painting!
      // Swings down onto nailHeadEnd as hammerSwing goes 0 -> 1.
      const sw = hammerSwing;
      const hitX = nailHeadEnd[0] + 0.010;
      const hitY = nailHeadEnd[1];
      const hitZ = nailHeadEnd[2];
      // Ready pose sits slightly up & back (+X, +Y, +Z), swinging down into hit point
      const liftY = (1 - sw) * 0.14 + bob * (1 - sw);
      const backX = (1 - sw) * 0.12;
      const backZ = (1 - sw) * 0.08;
      // Swing pitch angle around Z-like wrist axis (cocked upward at sw=0, level impact at sw=1)
      const tiltA = (1 - sw) * 0.62;
      const ca = Math.cos(tiltA), sa = Math.sin(tiltA);
      // Map local hammer (-ly handle) to point toward +Z/+Y (right hand holding handle clear of canvas!)
      buildHammer((lx, ly, lz) => {
        // Re-orient handle (-ly) to extend toward +Z (right) and slightly +X (toward player hand) & +Y (above frame)
        // At sw=1: striking face (0,0,0) contacts nailHeadEnd along -X; handle goes to (+0.08, +0.05, +0.34)
        const hx = lx * 0.96 - ly * 0.24;
        const hy = lz * 0.90 - ly * 0.16;
        const hz = -ly * 0.96 - lx * 0.18;
        // Apply upward cock rotation around Z/X
        const rx = hx * ca - hy * sa;
        const ry = hx * sa + hy * ca;
        return [hitX + backX + rx, hitY + liftY + ry, hitZ + backZ + hz];
      });
    }
  }

  // --- IMPACT SPARKS & PLASTER DUST ON STRIKE ---
  if (sparkMix > 0.02) {
    const spCol = [1.0, 0.90, 0.48, 0];
    const dustCol = [0.85, 0.80, 0.72, 0];
    const rad = 0.072 + (1 - sparkMix) * 0.088;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.35;
      const r0 = rad * 0.42, r1 = rad * (0.95 + (i % 2) * 0.38);
      const p0 = [nailHeadEnd[0] + 0.008, nailHeadEnd[1] + Math.sin(a) * r0, nailHeadEnd[2] + Math.cos(a) * r0];
      const p1 = [nailHeadEnd[0] + 0.024, nailHeadEnd[1] + Math.sin(a) * r1, nailHeadEnd[2] + Math.cos(a) * r1];
      m.addCyl(p0, p1, 0.0075 * sparkMix, 0.0014, 4, 5, i % 3 === 0 ? dustCol : spCol);
    }
  }

  return new Float32Array(m.v);
}

// =========================================================================
// Compact 2-Person NYC Bus Stop Shelter (Static VBOs, Window-Culled)
// Grounded on WALK_Y = -2.51, Door = 2.04m, Shelter 1.60m W x 0.80m D x 2.16m H
// Positioned at z = [11.36, 12.96], x = [11.78, 12.58] right beside far-left light pole (z = 13.24)
// =========================================================================
const BUSSTOP_WALK_Y = -2.51;
const BUSSTOP_DOOR_H = 2.04;
const BUSSTOP_SPEC = {
  x0: 11.78, x1: 12.58, // 0.80m depth (curb inner 11.64, facade 12.70)
  z0: 10.56, z1: 12.16, // 1.60m width; shifted -0.80m so the right edge barely peeks in standard window view
  walkY: BUSSTOP_WALK_Y,
  headroom: 2.06,       // matches doorway lintel (2.04m)
  roofTop: 2.16,
  poleX: 11.70, poleZ: 9.92,
  lampZ: 12.62,
  pedH: BUSSTOP_DOOR_H * 0.80 // 1.632m
};

function buildBusStopOpaqueMesh() {
  const m = new MeshBuilder();
  const S = BUSSTOP_SPEC;
  const y0 = S.walkY;
  const yHead = y0 + S.headroom;
  const yTop = y0 + S.roofTop;
  const charcoal = [0.11, 0.12, 0.14, 2];
  const darkSteel = [0.16, 0.17, 0.20, 2];
  const trimSteel = [0.28, 0.30, 0.34, 2];
  const benchMetal = [0.13, 0.14, 0.16, 2];
  const galvPole = [0.46, 0.49, 0.53, 2];

  // 1. Canopy Roof + Crisp Metallic Fascia Rim (slight sleek NYC overhang)
  const rx0 = S.x0 - 0.08, rx1 = S.x1 + 0.04;
  const rz0 = S.z0 - 0.05, rz1 = S.z1 + 0.05;
  m.addBox(rx0, yHead, rz0, rx1, yTop - 0.015, rz1, 16, charcoal);
  // Crisp outer fascia lip around front, left, right edges
  m.addBox(rx0 - 0.015, yHead + 0.015, rz0 - 0.01, rx0 + 0.02, yTop, rz1 + 0.01, 16, trimSteel);
  m.addBox(rx0, yHead + 0.015, rz0 - 0.015, rx1, yTop, rz0 + 0.02, 16, trimSteel);
  m.addBox(rx0, yHead + 0.015, rz1 - 0.02, rx1, yTop, rz1 + 0.015, 16, trimSteel);
  // Subtle roof top cap
  m.addBox(rx0 + 0.04, yTop - 0.015, rz0 + 0.04, rx1 - 0.04, yTop + 0.02, rz1 - 0.04, 16, darkSteel);
  // Soft warm recessed underside canopy light strip (MAT 17, w=12)
  m.addBox(S.x0 + 0.30, yHead - 0.018, S.z0 + 0.24, S.x0 + 0.44, yHead + 0.004, S.z1 - 0.24, 17, [0.98, 0.88, 0.68, 12]);

  // 2. Slim Dark Charcoal Support Posts + Base Plates grounded on WALK_Y
  const pw = 0.028; // 5.6cm square slim steel posts
  const posts = [
    [S.x1 - 0.03, S.z0 + 0.03], // back-right
    [S.x1 - 0.03, S.z1 - 0.03], // back-left
    [S.x1 - 0.03, (S.z0 + S.z1) * 0.5], // back-center mullion
    [S.x0 + 0.03, S.z0 + 0.03], // front-right (kiosk frame)
    [S.x0 + 0.03, S.z1 - 0.03], // front-left (windbreak frame)
  ];
  for (const [px, pz] of posts) {
    m.addBox(px - pw, y0, pz - pw, px + pw, yHead, pz + pw, 16, charcoal);
    m.addBox(px - 0.055, y0, pz - 0.055, px + 0.055, y0 + 0.035, pz + 0.055, 16, darkSteel);
  }
  // Horizontal top & bottom mullion rails for back glass & left windbreak
  m.addBox(S.x1 - 0.05, y0 + 0.13, S.z0 + 0.03, S.x1 - 0.01, y0 + 0.17, S.z1 - 0.03, 16, darkSteel);
  m.addBox(S.x1 - 0.05, yHead - 0.05, S.z0 + 0.03, S.x1 - 0.01, yHead, S.z1 - 0.03, 16, darkSteel);
  m.addBox(S.x0 + 0.03, y0 + 0.13, S.z1 - 0.05, S.x1 - 0.03, y0 + 0.17, S.z1 - 0.01, 16, darkSteel);
  m.addBox(S.x0 + 0.03, yHead - 0.05, S.z1 - 0.05, S.x1 - 0.03, yHead, S.z1 - 0.01, 16, darkSteel);
  // Side roof support beams connecting front & back posts
  m.addBox(S.x0 + 0.01, yHead - 0.06, S.z0 + 0.01, S.x1 - 0.01, yHead, S.z0 + 0.055, 16, charcoal);
  m.addBox(S.x0 + 0.01, yHead - 0.06, S.z1 - 0.055, S.x1 - 0.01, yHead, S.z1 - 0.01, 16, charcoal);

  // 3. Compact Dark-Metal NYC Slatted Bench (fits 2 seated adults, x = 12.26..12.50, z = 11.56..12.76)
  const bz0 = S.z0 + 0.20, bz1 = S.z1 - 0.20;
  const seatY = y0 + 0.44;
  // 3 longitudinal dark-steel seat slats
  for (let i = 0; i < 3; i++) {
    const sx = 12.27 + i * 0.082;
    m.addBox(sx, seatY, bz0, sx + 0.062, seatY + 0.026, bz1, 16, benchMetal);
  }
  // Low backrest rail
  m.addBox(12.485, seatY + 0.18, bz0 + 0.02, 12.515, seatY + 0.30, bz1 - 0.02, 16, benchMetal);
  // 3 bench support legs grounded cleanly on WALK_Y + center divider armrest
  const legZs = [bz0 + 0.10, (bz0 + bz1) * 0.5, bz1 - 0.10];
  for (const lz of legZs) {
    m.addBox(12.29, y0, lz - 0.02, 12.33, seatY, lz + 0.02, 16, charcoal);
    m.addBox(12.46, y0, lz - 0.02, 12.50, seatY + 0.30, lz + 0.02, 16, charcoal);
    m.addBox(12.28, seatY - 0.03, lz - 0.022, 12.50, seatY, lz + 0.022, 16, charcoal);
  }
  // Center divider armrest (iconic NYC bus bench detail)
  const midZ = (bz0 + bz1) * 0.5;
  m.addBox(12.30, seatY + 0.026, midZ - 0.015, 12.49, seatY + 0.16, midZ + 0.015, 16, trimSteel);

  // 4. Vertical NYC Bus-Stop Ad / Route Kiosk Panel on the right end (z = 11.34..11.45)
  // Glows softly warm at night via MAT 17, w=12!
  const kx0 = S.x0 + 0.02, kx1 = S.x1 - 0.04;
  const ky0 = y0 + 0.24, ky1 = yHead - 0.08;
  const kz0 = S.z0 - 0.02, kz1 = S.z0 + 0.085;
  // Charcoal lightbox housing bezel
  m.addBox(kx0, ky0, kz0, kx1, ky1, kz1, 16, charcoal);
  // Pedestal support feet under lightbox grounded on WALK_Y
  m.addBox(kx0 + 0.08, y0, kz0 + 0.02, kx0 + 0.16, ky0, kz1 - 0.02, 16, darkSteel);
  m.addBox(kx1 - 0.16, y0, kz0 + 0.02, kx1 - 0.08, ky0, kz1 - 0.02, 16, darkSteel);
  // Backlit poster faces on BOTH -Z (facing window/street approach) and +Z (facing shelter interior)
  const addKioskFace = (zf, dir) => {
    const zA = dir < 0 ? zf - 0.008 : zf;
    const zB = dir < 0 ? zf : zf + 0.008;
    const px0 = kx0 + 0.055, px1 = kx1 - 0.055;
    const py0 = ky0 + 0.06, py1 = ky1 - 0.06;
    // Main warm-cream illuminated poster backing
    m.addBox(px0, py0, zA, px1, py1, zB, 17, [0.96, 0.90, 0.78, 12]);
    // MTA Blue header strip across top of kiosk
    const zG0 = dir < 0 ? zA - 0.004 : zB;
    const zG1 = dir < 0 ? zA : zB + 0.004;
    m.addBox(px0 + 0.02, py1 - 0.20, zG0, px1 - 0.02, py1 - 0.03, zG1, 17, [0.16, 0.42, 0.86, 12]);
    // Stylized warm NYC ad / route graphic accents on poster
    m.addBox(px0 + 0.05, py0 + 0.64, zG0, px1 - 0.05, py1 - 0.30, zG1, 17, [0.94, 0.56, 0.24, 12]);
    m.addBox(px0 + 0.08, py0 + 0.72, zG0, px1 - 0.18, py0 + 1.06, zG1, 17, [0.18, 0.22, 0.30, 12]);
    m.addBox(px0 + 0.05, py0 + 0.36, zG0, px1 - 0.05, py0 + 0.54, zG1, 17, [0.22, 0.58, 0.54, 12]);
    // Bottom route schedule lines
    m.addBox(px0 + 0.06, py0 + 0.20, zG0, px1 - 0.10, py0 + 0.26, zG1, 17, [0.24, 0.26, 0.32, 12]);
    m.addBox(px0 + 0.06, py0 + 0.10, zG0, px1 - 0.16, py0 + 0.15, zG1, 17, [0.24, 0.26, 0.32, 12]);
  };
  addKioskFace(kz0, -1);
  addKioskFace(kz1, +1);
  // Subtle illuminated vertical route strip on the street-facing -X edge of the kiosk
  m.addBox(kx0 - 0.008, ky0 + 0.18, kz0 + 0.025, kx0 + 0.004, ky1 - 0.18, kz1 - 0.025, 17, [0.96, 0.86, 0.66, 12]);

  // 5. Slim Curb-Side Blue/White MTA-Style Bus Stop Pole (x=11.70, z=11.06)
  const px = S.poleX, pz = S.poleZ;
  // Base collar + slim steel post grounded on WALK_Y
  m.addBox(px - 0.045, y0, pz - 0.045, px + 0.045, y0 + 0.05, pz + 0.045, 16, darkSteel);
  m.addBox(px - 0.024, y0 + 0.05, pz - 0.024, px + 0.024, y0 + 2.28, pz + 0.024, 16, galvPole);
  // Blue/White MTA Sign Plaque near top (y = +1.72..+2.22, facing street -X and readable from window)
  const mtaBlue = [0.08, 0.32, 0.72, 2];
  const mtaWhite = [0.92, 0.94, 0.96, 2];
  const sy0 = y0 + 1.72, syMid = y0 + 2.02, sy1 = y0 + 2.22;
  // Thin dark backing frame
  m.addBox(px - 0.018, sy0 - 0.01, pz - 0.14, px + 0.018, sy1 + 0.01, pz + 0.14, 16, charcoal);
  // Top blue MTA bus header
  m.addBox(px - 0.024, syMid, pz - 0.13, px + 0.024, sy1, pz + 0.13, 16, mtaBlue);
  // Crisp white bus-icon stripe on the blue header
  m.addBox(px - 0.028, syMid + 0.055, pz - 0.075, px + 0.028, sy1 - 0.055, pz + 0.075, 16, mtaWhite);
  // Lower white route/schedule plaque
  m.addBox(px - 0.024, sy0, pz - 0.13, px + 0.024, syMid - 0.008, pz + 0.13, 16, mtaWhite);
  // Two crisp blue route-number bars on the white section
  m.addBox(px - 0.028, sy0 + 0.17, pz - 0.095, px + 0.028, sy0 + 0.23, pz + 0.06, 16, mtaBlue);
  m.addBox(px - 0.028, sy0 + 0.07, pz - 0.095, px + 0.028, sy0 + 0.12, pz + 0.095, 16, mtaBlue);

  return new Float32Array(m.v);
}

function buildBusStopGlassMesh() {
  const m = new MeshBuilder();
  const S = BUSSTOP_SPEC;
  const y0 = S.walkY + 0.17;
  const y1 = S.walkY + S.headroom - 0.05;
  const glassCol = [0.42, 0.56, 0.64, 0.34];
  const midZ = (S.z0 + S.z1) * 0.5;
  // Back glass panel — 2 bays separated by central mullion
  m.addBox(S.x1 - 0.036, y0, S.z0 + 0.06, S.x1 - 0.022, y1, midZ - 0.03, 19, glassCol);
  m.addBox(S.x1 - 0.036, y0, midZ + 0.03, S.x1 - 0.022, y1, S.z1 - 0.06, 19, glassCol);
  // Left side windbreak glass panel
  m.addBox(S.x0 + 0.06, y0, S.z1 - 0.036, S.x1 - 0.06, y1, S.z1 - 0.022, 19, glassCol);
  return new Float32Array(m.v);
}

function buildBusStopAdultsMesh() {
  const m = new MeshBuilder();
  const S = BUSSTOP_SPEC;
  const H = S.pedH; // exact 0.80 * doorH = 1.632m
  const sc = H / 1.72; // normalized human proportions scaled cleanly to 1.632m

  function addRotBox(cx, cy, cz, yaw, lx0, ly0, lz0, lx1, ly1, lz1, col) {
    const cyw = Math.cos(yaw), syw = Math.sin(yaw);
    const xf = (x, y, z) => [cx + x * cyw + z * syw, cy + y, cz - x * syw + z * cyw];
    const nf = (nx, ny, nz) => [nx * cyw + nz * syw, ny, -nx * syw + nz * cyw];
    const p000 = xf(lx0, ly0, lz0), p100 = xf(lx1, ly0, lz0), p110 = xf(lx1, ly1, lz0), p010 = xf(lx0, ly1, lz0);
    const p001 = xf(lx0, ly0, lz1), p101 = xf(lx1, ly0, lz1), p111 = xf(lx1, ly1, lz1), p011 = xf(lx0, ly1, lz1);
    const u = [0, 0];
    m.addQuad(p001, p101, p111, p011, u, u, u, u, 16, col, nf(0, 0, 1));
    m.addQuad(p100, p000, p010, p110, u, u, u, u, 16, col, nf(0, 0, -1));
    m.addQuad(p101, p100, p110, p111, u, u, u, u, 16, col, nf(1, 0, 0));
    m.addQuad(p000, p001, p011, p010, u, u, u, u, 16, col, nf(-1, 0, 0));
    m.addQuad(p011, p111, p110, p010, u, u, u, u, 16, col, nf(0, 1, 0));
    m.addQuad(p000, p100, p101, p001, u, u, u, u, 16, col, nf(0, -1, 0));
  }

  function addAdult(wx, wy, wz, yaw, pal, hasBag) {
    const k = sc;
    // Shoes grounded at y = 0
    addRotBox(wx, wy, wz, yaw, -0.11*k, 0.00*k, -0.05*k, -0.02*k, 0.08*k, 0.14*k, pal.shoe);
    addRotBox(wx, wy, wz, yaw,  0.02*k, 0.00*k, -0.05*k,  0.11*k, 0.08*k, 0.14*k, pal.shoe);
    // Legs (trousers)
    addRotBox(wx, wy, wz, yaw, -0.11*k, 0.08*k, -0.055*k, -0.015*k, 0.80*k, 0.065*k, pal.pants);
    addRotBox(wx, wy, wz, yaw,  0.015*k, 0.08*k, -0.055*k,  0.11*k, 0.80*k, 0.065*k, pal.pants);
    // Pelvis / belt
    addRotBox(wx, wy, wz, yaw, -0.135*k, 0.78*k, -0.075*k, 0.135*k, 0.90*k, 0.075*k, pal.pants);
    // Torso / commuter coat
    addRotBox(wx, wy, wz, yaw, -0.165*k, 0.88*k, -0.09*k, 0.165*k, 1.40*k, 0.095*k, pal.coat);
    // Collar / scarf accent
    addRotBox(wx, wy, wz, yaw, -0.10*k, 1.37*k, -0.075*k, 0.10*k, 1.44*k, 0.085*k, pal.accent);
    // Neck + Head + Hair (top of hair = 1.72 * k = 1.632m exact!)
    addRotBox(wx, wy, wz, yaw, -0.042*k, 1.42*k, -0.042*k, 0.042*k, 1.49*k, 0.042*k, pal.skin);
    addRotBox(wx, wy, wz, yaw, -0.085*k, 1.48*k, -0.085*k, 0.085*k, 1.68*k, 0.095*k, pal.skin);
    addRotBox(wx, wy, wz, yaw, -0.092*k, 1.61*k, -0.095*k, 0.092*k, 1.72*k, 0.085*k, pal.hair);
    addRotBox(wx, wy, wz, yaw, -0.092*k, 1.53*k, -0.098*k, 0.092*k, 1.64*k, -0.03*k, pal.hair);
    // Left & Right Arms + Hands
    addRotBox(wx, wy, wz, yaw, -0.235*k, 0.92*k, -0.05*k, -0.165*k, 1.38*k, 0.055*k, pal.coat);
    addRotBox(wx, wy, wz, yaw, -0.225*k, 0.84*k, -0.035*k, -0.17*k, 0.92*k, 0.045*k, pal.skin);
    addRotBox(wx, wy, wz, yaw,  0.165*k, 0.92*k, -0.05*k,  0.235*k, 1.38*k, 0.055*k, pal.coat);
    addRotBox(wx, wy, wz, yaw,  0.17*k, 0.84*k, -0.035*k,  0.225*k, 0.92*k, 0.045*k, pal.skin);
    if (hasBag) {
      addRotBox(wx, wy, wz, yaw, -0.28*k, 0.62*k, -0.12*k, -0.20*k, 0.88*k, 0.14*k, [0.24, 0.16, 0.10, 2]);
    }
  }

  // 2 full-size 0.80 x doorH (1.632m) adults standing comfortably side-by-side under the 1.60m canopy
  addAdult(12.08, S.walkY, S.z0 + 0.48, -Math.PI / 2 + 0.10, {
    coat: [0.16, 0.24, 0.38, 2],   // navy commuter jacket
    accent: [0.64, 0.22, 0.20, 2], // burgundy scarf
    pants: [0.18, 0.19, 0.22, 2],  // charcoal slacks
    shoe: [0.22, 0.14, 0.10, 2],
    skin: [0.80, 0.62, 0.48, 2],
    hair: [0.18, 0.12, 0.08, 2],
  }, true);

  addAdult(12.08, S.walkY, S.z0 + 1.12, -Math.PI / 2 - 0.10, {
    coat: [0.62, 0.50, 0.34, 2],   // warm camel trench coat
    accent: [0.22, 0.30, 0.24, 2], // forest knit collar
    pants: [0.16, 0.20, 0.28, 2],  // dark denim
    shoe: [0.12, 0.12, 0.14, 2],
    skin: [0.66, 0.48, 0.36, 2],
    hair: [0.10, 0.09, 0.09, 2],
  }, false);

  return new Float32Array(m.v);
}

window.REAL_APT_SCENE = {
  makePaintingCanvas,
  buildPaintingMiniGameMesh,
  makeCorkboardCanvas,
  CORK_LAYOUT,
  makePropsAtlas,
  makeDoorCanvas,
  makePlayPlaqueCanvas,
  buildStaticScene,
  buildPackStackMesh,
  buildAlbumMesh,
  // v131 WIP cp9: the live props atlas canvas (quadrant 2 = 3D album front cover art) for the 2D closed cover
  propsAtlasCanvas: () => dtbPackUploadedCanvas,
  ALBUM_SPOT,
  STANDING_SPOTS,
  buildDoorMesh,
  buildBulbAndSunbeams,
  buildSunbeamMesh,
  buildWeatherCurtainsMesh,
  buildWindowGlassMesh,
  buildStreetCarsMesh,
  buildStreetCarLocalMesh,
  buildStreetCarLightLocalMesh,
  BUSSTOP_SPEC,
  buildBusStopOpaqueMesh,
  buildBusStopGlassMesh,
  buildBusStopAdultsMesh,
  getFleetLightBounds,
  getStreetCarCount,
  updateStreetCarPoses,
  getStreetCarPoseZ,
  getStreetCarPoseX,
  getStreetCarPoseYaw,
  getFleetModelCount,
  getFleetNames,
  getStreetCarModelIdx,
  getStreetCarPaintR,
  getStreetCarPaintG,
  getStreetCarPaintB,
  getStreetCarWheelDist,
  setTestStreetModels,
  getStreetCarState,
  getStreetCarPoliceFlash,
  setStreetCarPoliceLights,
  setTestPoliceClock,
  getStreetTrafficAudioState,
  trafficSchedule,
  trafficSchedulePausedAt,
  hornEventStep,
  streetAudioSpatial,
  updateStreetTrafficAudio,
  buildLivingStreetMeshes,
  buildWindFlagMesh,
  evaluateLivingStreetFrame,
  LivingStreetDirector,
  buildPoliceFlashMeshes,
  buildCatMesh,
  getCatMeshVersion: () => (catV2Rig && catV2Rig.evalCount ? catV2Rig.evalCount() : -1),
  getCatYOffset,
  getCatDebug,
  getCatCoat,
  setCatCoat,
  XW, ZF, ZCH, XB, ZB, YC, WIN, STOOL, DESK, BULB, CAL, CORK,
  getPcPluggedIn: () => pcPluggedIn,
  setPcPluggedIn: (v) => { pcPluggedIn = !!v; window.pcPluggedIn = pcPluggedIn; return pcPluggedIn; }
};
Object.defineProperty(window, "pcPluggedIn", { configurable: true, enumerable: true, get: () => pcPluggedIn, set: (v) => { pcPluggedIn = !!v; } });
})();







