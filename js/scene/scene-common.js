// Shared apartment dimensions, vector math, and MeshBuilder for js/scene/*
(function () {
  "use strict";
  const S = (window._YDTB_SCENE = window._YDTB_SCENE || {});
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
const CORK = { u0: 0.14, u1: 0.86, yBot: 1.029, yTop: 2.251 };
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
  Object.assign(S, {
    XW, ZF, ZCH, XB, ZB, YC, WIN, STOOL, DESK, BULB, CAL, ALBUM_SPOT, CORK, STANDING_SPOTS,
    v3Sub, v3Cross, v3Norm, MeshBuilder,
  });
})();
