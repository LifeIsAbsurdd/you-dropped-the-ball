/* ==== kitty-model.js — Rayman-style floating big-head kitten mesh (< 10k tris) ====
 * 13-float vertex format [x,y,z, nx,ny,nz, u,v, reg, r,g,b, extra]:
 *   - Detached big round head with soft puffy lower cheeks (no protruding cheek cones)
 *   - Large, low-set glossy blue eyes (dark lash rim, cyan-blue iris, big pupil, dual shine)
 *   - Pink oval nose, crisp 3D 'w' smile, clear cream muzzle/chin, short whiskers, big pointy ears
 *   - Smooth oval bean torso (fuller at back) + seamless attached S-curve tail
 *   - 4 oversized (~1.5x) floating mitten paws on y = 0 with 4 soft toe bumps + contact shadow discs
 */
(function () {
"use strict";
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const sm = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const v3add = (a, b) => [a[0]+b[0], a[1]+b[1], a[2]+b[2]];
const v3sub = (a, b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]];
const v3scale = (a, s) => [a[0]*s, a[1]*s, a[2]*s];
const v3cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
const v3norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0]/l, a[1]/l, a[2]/l]; };
const rotY = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [c*p[0]+s*p[2], p[1], -s*p[0]+c*p[2]]; };
const rotX = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [p[0], c*p[1]-s*p[2], s*p[1]+c*p[2]]; };
const rotZ = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [c*p[0]-s*p[1], s*p[0]+c*p[1], p[2]]; };

function build(opts) {
  opts = opts || {};
  const floorRgb = opts.floorRgb || [0.224, 0.259, 0.329];
  const verts = [], parts = [];
  function pushV(p, n, u, v, reg, col) {
    verts.push(p[0], p[1], p[2], n[0], n[1], n[2], u, v, reg, col[0], col[1], col[2], 0);
  }
  function pushTri(a, b, c) {
    const fn = v3norm(v3cross(v3sub(b.p, a.p), v3sub(c.p, a.p)));
    pushV(a.p, a.n || fn, a.u || 0, a.v || 0, a.reg, a.c || [1, 1, 1]);
    pushV(b.p, b.n || fn, b.u || 0, b.v || 0, b.reg, b.c || [1, 1, 1]);
    pushV(c.p, c.n || fn, c.u || 0, c.v || 0, c.reg, c.c || [1, 1, 1]);
  }
  function emitGrid(grid, wrapJ) {
    const nr = grid.length - 1, ns = grid[0].length;
    for (let i = 0; i < nr; i++) {
      for (let j = 0; j < (wrapJ ? ns : ns - 1); j++) {
        const j1 = (j + 1) % ns;
        const a = grid[i][j], b = grid[i][j1], c = grid[i+1][j1], d = grid[i+1][j];
        if (Math.hypot(b.p[0]-a.p[0], b.p[1]-a.p[1], b.p[2]-a.p[2]) > 1e-6) pushTri(a, b, c);
        if (Math.hypot(d.p[0]-c.p[0], d.p[1]-c.p[1], d.p[2]-c.p[2]) > 1e-6) pushTri(a, c, d);
      }
    }
  }
  function smoothRange(startV, endV) {
    const acc = new Map();
    const keyOf = (o) => Math.round(verts[o]*15000) + "," + Math.round(verts[o+1]*15000) + "," + Math.round(verts[o+2]*15000);
    for (let v = startV; v < endV; v += 3) {
      const o0 = v*13, o1 = (v+1)*13, o2 = (v+2)*13;
      const ax = verts[o1]-verts[o0], ay = verts[o1+1]-verts[o0+1], az = verts[o1+2]-verts[o0+2];
      const bx = verts[o2]-verts[o0], by = verts[o2+1]-verts[o0+1], bz = verts[o2+2]-verts[o0+2];
      const nx = ay*bz-az*by, ny = az*bx-ax*bz, nz = ax*by-ay*bx;
      for (let k = 0; k < 3; k++) {
        const key = keyOf((v+k)*13);
        let a = acc.get(key); if (!a) { a = [0,0,0]; acc.set(key, a); }
        a[0] += nx; a[1] += ny; a[2] += nz;
      }
    }
    for (let v = startV; v < endV; v++) {
      const o = v*13, a = acc.get(keyOf(o)); if (!a) continue;
      const l = Math.hypot(a[0], a[1], a[2]) || 1;
      verts[o+3] = a[0]/l; verts[o+4] = a[1]/l; verts[o+5] = a[2]/l;
    }
  }
  function part(name, fn) {
    const s = verts.length / 13; fn(); const e = verts.length / 13;
    parts.push({ name, start: s, count: e - s }); return { start: s, end: e };
  }
  function buildSphere(cx, cy, cz, rx, ry, rz, ns, nr, reg, deformFn) {
    const g = [];
    for (let i = 0; i <= nr; i++) {
      const v = i / nr, phi = -Math.PI * 0.5 + v * Math.PI, cp = Math.cos(phi), sp = Math.sin(phi), ring = [];
      for (let j = 0; j < ns; j++) {
        const u = j / ns, a = u * Math.PI * 2;
        let p = [Math.cos(a)*cp*rx, sp*ry, Math.sin(a)*cp*rz], col = [1, 1, 1];
        if (deformFn) { const r = deformFn(p, a, phi, u, v); if (r.p) p = r.p; if (r.c) col = r.c; }
        ring.push({ p: [cx+p[0], cy+p[1], cz+p[2]], u, v, reg, c: col });
      }
      g.push(ring);
    }
    emitGrid(g, true);
  }
  function buildTube(pts, radii, ns, reg, uVal, capEnd) {
    const g = []; let prevUp = [0, 1, 0];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], r = radii[i], vv = i / (pts.length - 1);
      const tang = i === 0 ? v3norm(v3sub(pts[1], pts[0]))
        : i === pts.length - 1 ? v3norm(v3sub(pts[i], pts[i-1]))
        : v3norm(v3sub(pts[i+1], pts[i-1]));
      let side = v3cross(prevUp, tang);
      if (Math.hypot(side[0], side[1], side[2]) < 1e-4) side = v3cross([1, 0, 0], tang);
      side = v3norm(side); const up = v3norm(v3cross(tang, side)); prevUp = up;
      const ring = [];
      for (let j = 0; j < ns; j++) {
        const a = (j / ns) * Math.PI * 2;
        ring.push({ p: v3add(p, v3add(v3scale(side, Math.cos(a)*r), v3scale(up, Math.sin(a)*r))), u: uVal != null ? uVal : j/ns, v: vv, reg });
      }
      g.push(ring);
    }
    if (capEnd) {
      const pL = pts[pts.length-1], rL = radii[radii.length-1], tang = v3norm(v3sub(pL, pts[pts.length-2]));
      for (const [kR, kZ] of [[0.65, 0.55], [0.0, 0.92]]) {
        const ring = [];
        for (let j = 0; j < ns; j++) {
          const a = (j / ns) * Math.PI * 2;
          let side = v3cross(prevUp, tang); if (Math.hypot(side[0], side[1], side[2]) < 1e-4) side = v3cross([1,0,0], tang);
          side = v3norm(side); const up = v3norm(v3cross(tang, side));
          const cP = v3add(pL, v3scale(tang, rL * kZ));
          ring.push({ p: v3add(cP, v3add(v3scale(side, Math.cos(a)*rL*kR), v3scale(up, Math.sin(a)*rL*kR))), u: uVal != null ? uVal : j/ns, v: 1, reg });
        }
        g.push(ring);
      }
    }
    emitGrid(g, true);
  }

  // 1. Bean torso (smooth oval, slightly fuller at back)
  const TC = [0, 0.102, -0.002];
  const torsoR = part("torso", () => {
    buildSphere(TC[0], TC[1], TC[2], 0.054, 0.047, 0.098, 28, 18, 0, (p) => {
      const zn = p[2] / 0.098;
      const rearFull = 1 + 0.11 * sm((-zn + 0.15) / 0.9) - 0.08 * sm((zn - 0.25) / 0.75);
      const ySoft = p[1] < 0 ? p[1] * (0.94 + 0.06 * Math.abs(zn)) : p[1] * (1 + 0.04 * (1 - zn * zn));
      return { p: [p[0] * rearFull, ySoft, p[2]] };
    });
  });
  smoothRange(torsoR.start, torsoR.end);

  // 2. Detached floating S-curve tail with smooth rounded base cap (via KITTY_TAIL_FLOAT)
  let TAIL_ROOT = [0.000, 0.102, -0.080];
  const tailR = part("tail", () => {
    const TF = typeof KITTY_TAIL_FLOAT !== "undefined" ? KITTY_TAIL_FLOAT : (typeof globalThis !== "undefined" ? globalThis.KITTY_TAIL_FLOAT : null);
    if (TF) { const res = TF.buildTail({ emitGrid }); TAIL_ROOT = res.root; return; }
    const ctrl = [
      TAIL_ROOT,
      [0.010, 0.100, -0.114],
      [0.026, 0.108, -0.146],
      [0.044, 0.130, -0.170],
      [0.056, 0.162, -0.180],
      [0.060, 0.196, -0.176],
      [0.054, 0.222, -0.162],
      [0.046, 0.234, -0.146],
    ];
    const pts = [], rads = [];
    for (let i = 0; i < ctrl.length - 1; i++) {
      const p0 = ctrl[Math.max(0, i-1)], p1 = ctrl[i], p2 = ctrl[i+1], p3 = ctrl[Math.min(ctrl.length-1, i+2)];
      for (const s of (i === ctrl.length - 2 ? [0, 0.5, 1] : [0, 0.5])) {
        const s2 = s*s, s3 = s2*s;
        const pt = [0,1,2].map(k => 0.5*((2*p1[k]) + (-p0[k]+p2[k])*s + (2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*s2 + (-p0[k]+3*p1[k]-3*p2[k]+p3[k])*s3));
        const u = (i + s) / (ctrl.length - 1);
        pts.push(pt);
        rads.push(u < 0.12 ? 0.024 - u * 0.065 : 0.0162 - 0.0022 * sm((u - 0.72) / 0.28));
      }
    }
    buildTube(pts, rads, 14, 8, null, true);
  });
  smoothRange(tailR.start, tailR.end);

  // 3. Detached floating big round head with soft wider puffy lower cheeks (no cheek cones!)
  const HC = [0, 0.236, 0.072];
  const headR = part("head", () => {
    buildSphere(HC[0], HC[1], HC[2], 0.088, 0.072, 0.074, 36, 24, 1, (p) => {
      const nx = p[0]/0.088, ny = p[1]/0.072, nz = p[2]/0.074;
      // Soft wide puffy lower cheeks replacing the old protruding cheek tufts
      const cheek = Math.exp(-Math.pow((Math.abs(nx)-0.66)/0.44, 2) - Math.pow((ny+0.26)/0.40, 2)) * sm((nz+0.45)/0.9);
      const snout = Math.exp(-Math.pow(nx/0.48, 2) - Math.pow((ny+0.32)/0.38, 2)) * sm((nz-0.30)/0.65);
      const crown = ny > 0.6 ? -0.003 * Math.pow((ny-0.6)/0.4, 2) : 0;
      return { p: [p[0] + Math.sign(p[0])*0.013*cheek, p[1] - 0.004*cheek + crown, p[2] + 0.009*snout + 0.004*cheek] };
    });
  });
  smoothRange(headR.start, headR.end);

  // 4. Big pointy ears with soft pink inner ears (seated seamlessly into skull)
  const earR = part("ears", () => {
    for (const sx of [-1, 1]) {
      const ePos = [HC[0] + sx * 0.047, HC[1] + 0.042, HC[2] - 0.004];
      const toW = (q) => v3add(ePos, rotY(rotX(rotZ(q, -sx*0.26), 0.08), sx*0.15));
      const nr = 9, ns = 14, h = 0.064, gOut = [];
      for (let i = 0; i <= nr; i++) {
        const t = i / nr, rx = 0.030 * Math.pow(1 - t*0.87, 0.90), rz = 0.017 * Math.pow(1 - t*0.86, 0.90), yy = t * h, ring = [];
        for (let j = 0; j < ns; j++) {
          const a = (j/ns)*Math.PI*2, ca = Math.cos(a), sa = Math.sin(a);
          ring.push({ p: toW([ca*rx, yy, sa > 0 ? sa*rz*0.52 : sa*rz*1.12]), u: j/ns, v: t, reg: 5 });
        }
        gOut.push(ring);
      }
      gOut.push(Array.from({ length: ns }, (_, j) => ({ p: toW([0, h + 0.003, 0]), u: j/ns, v: 1, reg: 5 })));
      emitGrid(gOut, true);
      const gIn = [];
      for (let i = 0; i <= 5; i++) {
        const t = i / 5, rx = 0.0185 * (1 - t*0.86), yy = 0.012 + t * 0.041, ring = [];
        for (let j = 0; j < 10; j++) {
          const a = (j/10)*Math.PI*2;
          ring.push({ p: toW([Math.cos(a)*rx, yy, 0.0066*(1 - t*0.72) + Math.max(0, Math.sin(a))*0.0032]), u: j/10, v: t, reg: 6 });
        }
        gIn.push(ring);
      }
      emitGrid(gIn, true);
    }
  });
  smoothRange(earR.start, earR.end);

  // 5. Big, close-set, low-set sky-blue kitten eyes (~30% bigger, right at/below midline like original sprite!)
  const EYE_Y = HC[1] - 0.004;
  const eyeR = part("eyes", () => {
    for (const sx of [-1, 1]) {
      const ec = [HC[0] + sx * 0.030, EYE_Y, HC[2] + 0.065];
      const toW = (q) => v3add(ec, rotY(rotX(q, -0.02), sx * 0.21));
      function eyeLayer(rx, ry, rz, zOff, reg, ns, nr) {
        const g = [];
        for (let i = 0; i <= nr; i++) {
          const v = i / nr, th = v * Math.PI * 0.56, st = Math.sin(th), ct = Math.cos(th), ring = [];
          for (let j = 0; j < ns; j++) {
            const a = (j/ns)*Math.PI*2;
            const q = [Math.cos(a)*st*rx, Math.sin(a)*st*ry, zOff + ct*rz];
            ring.push({ p: toW(q), u: 0, v: 0.5 + 0.5*(q[1]/(ry||1)), reg });
          }
          g.push(ring);
        }
        emitGrid(g, true);
      }
      eyeLayer(0.0260, 0.0270, 0.0110, 0.0014, 10, 22, 5); // thin crisp dark outer lash rim
      eyeLayer(0.0244, 0.0254, 0.0108, 0.0026, 11, 22, 5); // bright sky-blue iris
      eyeLayer(0.0176, 0.0186, 0.0090, 0.0052, 10, 18, 4); // big glossy black pupil
      for (const [dx, dy, dz, hr] of [[-0.0078, 0.0090, 0.0132, 0.0060], [0.0070, -0.0076, 0.0130, 0.0028]]) {
        const pC = toW([dx, dy, dz]);
        buildSphere(pC[0], pC[1], pC[2], hr, hr, hr * 0.28, 10, 5, 9, null);
      }
    }
  });
  smoothRange(eyeR.start, eyeR.end);

  // 6. Rosy pink oval nose, crisp dark-brown 'w' smile & short white whiskers
  const faceR = part("faceDetails", () => {
    buildSphere(HC[0], HC[1] - 0.018, HC[2] + 0.081, 0.0090, 0.0060, 0.0052, 14, 8, 7, null);
    const sY = HC[1] - 0.0265, sZ = HC[2] + 0.080;
    buildTube([[0, HC[1]-0.021, sZ+0.001], [0, sY-0.002, sZ]], [0.0018, 0.0018], 6, 10, 1, false);
    for (const sx of [-1, 1]) {
      const arc = [];
      for (let i = 0; i <= 7; i++) {
        const a = Math.PI * (i/7), lx = sx*(0.0096 - 0.0096*Math.cos(a));
        arc.push([lx, sY - 0.001 - 0.0080*Math.sin(a), sZ - 0.0045*Math.pow(lx/0.018, 2) - 0.0015*Math.sin(a)]);
      }
      buildTube(arc, arc.map(() => 0.0017), 6, 10, 1, true);
    }
    for (const sx of [-1, 1]) {
      for (const [y0, y1, z0, z1] of [[-0.017, -0.011, 0.044, 0.048], [-0.027, -0.032, 0.042, 0.046]]) {
        buildTube([[HC[0]+sx*0.072, HC[1]+y0, HC[2]+z0], [HC[0]+sx*0.114, HC[1]+y1, HC[2]+z1]], [0.0015, 0.0006], 5, 9, 1, true);
      }
    }
  });
  smoothRange(faceR.start, faceR.end);

  // 7. Four oversized (~1.5x) floating rounded mitten paws on y = 0
  const PAW_SPOTS = [
    ["frontPawL", -0.038, 0.066, true], ["frontPawR", 0.038, 0.066, true],
    ["hindPawL", -0.042, -0.064, false], ["hindPawR", 0.042, -0.064, false],
  ];
  const wrapA = (a) => { while (a > Math.PI) a -= Math.PI*2; while (a < -Math.PI) a += Math.PI*2; return a; };
  for (const [pname, px, pz, isFront] of PAW_SPOTS) {
    const pr = part(pname, () => {
      const PAWS = typeof KITTY_PAWS !== "undefined" ? KITTY_PAWS : globalThis.KITTY_PAWS;
      if (PAWS) { PAWS.buildPaw({ verts, emitGrid }, px, pz, isFront); return; }
      const rX = isFront ? 0.0225 : 0.0215, zB = 0.0185, zF = isFront ? 0.0325 : 0.0355, yMid = 0.0105, hDome = 0.0175;
      const NS = 24, NR = 8, g = [];
      for (let i = 0; i <= NR; i++) {
        const phi = -Math.PI*0.5 + (i/NR)*Math.PI, s = Math.sin(phi), c = Math.cos(phi), pF = c*c, ring = [];
        for (let j = 0; j < NS; j++) {
          const a = (j/NS)*Math.PI*2, ca = Math.cos(a), sa = Math.sin(a);
          const rZ = zB + (zF-zB)*sm((sa+0.35)/0.70), ang = wrapA(a - Math.PI*0.5), toeM = sm((sa-0.05)/0.38);
          let toeB = 0, gr = 0;
          for (const [tc, tr] of [[-0.82, 0.82], [-0.27, 1.02], [0.27, 1.02], [0.82, 0.82]]) { const d = (ang-tc)/0.21; toeB += tr*Math.exp(-d*d); }
          for (const gc of [-0.545, 0.0, 0.545]) { const d = (ang-gc)/0.13; gr += Math.exp(-d*d); }
          const rToe = toeM * (0.0038*toeB - 0.0014*gr);
          const rScale = s <= 0 ? Math.pow(Math.max(0, 1 - Math.pow(-s, 2.6)), 1/2.6) : Math.pow(c, 0.94);
          const yBase = s <= 0 ? yMid*Math.pow(Math.max(0, 1+s), 1.8) : yMid + hDome*(1 - 0.18*sm((sa-0.1)/0.9)*pF)*Math.pow(s, 0.86);
          const dx = (rX*ca + rToe*ca*0.88*Math.pow(c, 0.8))*rScale;
          const dz = (rZ*sa + rToe*Math.max(0, sa)*Math.pow(c, 0.8))*rScale;
          const yTop = s > 0 ? sm(s/0.25)*toeM*pF*(0.0026*toeB - 0.0016*gr) : 0;
          const sh = 1 - 0.42*clamp(gr, 0, 1)*toeM*sm((s+0.15)/0.35)*pF;
          ring.push({ p: [px+dx, Math.max(0, yBase+yTop), pz+dz], u: j/NS, v: i/NR, reg: 3, c: [sh, sh, sh] });
        }
        g.push(ring);
      }
      emitGrid(g, true);
    });
    smoothRange(pr.start, pr.end);
  }

  // 8. Soft contact shadow discs under each paw
  part("shadows", () => {
    const N = 12, y = 0.0004;
    const mixBg = (k) => [floorRgb[0]*(1-k) + 0.04*k, floorRgb[1]*(1-k) + 0.05*k, floorRgb[2]*(1-k) + 0.07*k];
    const c0 = mixBg(0.84), c1 = mixBg(0.46), c2 = floorRgb;
    for (const [, px, pz, isFront] of PAW_SPOTS) {
      const cx = px, cz = pz + (isFront ? 0.006 : 0.008), rx = 0.032, rz = 0.038, rIn = 0.52;
      for (let i = 0; i < N; i++) {
        const a0 = (i/N)*Math.PI*2, a1 = ((i+1)/N)*Math.PI*2;
        const p0 = { p: [cx, y, cz], n: [0,1,0], reg: 12, c: c0 };
        const i0 = { p: [cx+Math.cos(a0)*rx*rIn, y, cz+Math.sin(a0)*rz*rIn], n: [0,1,0], reg: 12, c: c1 };
        const i1 = { p: [cx+Math.cos(a1)*rx*rIn, y, cz+Math.sin(a1)*rz*rIn], n: [0,1,0], reg: 12, c: c1 };
        const o0 = { p: [cx+Math.cos(a0)*rx, y, cz+Math.sin(a0)*rz], n: [0,1,0], reg: 12, c: c2 };
        const o1 = { p: [cx+Math.cos(a1)*rx, y, cz+Math.sin(a1)*rz], n: [0,1,0], reg: 12, c: c2 };
        pushTri(p0, i1, i0); pushTri(i0, i1, o1); pushTri(i0, o1, o0);
      }
    }
  });

  const EARS = typeof KITTY_EARS !== "undefined" ? KITTY_EARS : (typeof window !== "undefined" ? window.KITTY_EARS : null);
  if (EARS) EARS.refine(verts, parts, { headCenter: HC });
  const data = new Float32Array(verts), nV = data.length / 13;
  const meta = { headCenter: HC, torsoCenter: TC, eyeCenterY: EYE_Y, tailRoot: TAIL_ROOT, pawSpots: PAW_SPOTS, floorRgb };
  const COAT = typeof KITTY_COAT !== "undefined" ? KITTY_COAT : (typeof globalThis !== "undefined" ? globalThis.KITTY_COAT : null);
  const model = { data: COAT ? COAT.applyCoat(data, COAT.COATS.orangeTabby, meta) : data, raw: data, nV, triCount: nV/3, parts, meta };
  const EYES = typeof KITTY_EYES !== "undefined" ? KITTY_EYES : (typeof globalThis !== "undefined" ? globalThis.KITTY_EYES : null);
  if (EYES) EYES.attach(model); // shader UVs + fur lids (js/scene/kitty-eyes.js)
  // Fur hook: locked fur lives in js/scene/kitty-fur.js and is shaded by the studio.
  model.fur = typeof window !== "undefined" ? window.FUR_BLEND || null : null;
  model.rim = typeof window !== "undefined" ? window.KITTY_RIM || null : null;
  const SQUINT = typeof window !== "undefined" ? window.KITTY_SQUINT : null;
  if (SQUINT) SQUINT.attach(model);
  const GAZE = typeof window !== "undefined" ? window.KITTY_GAZE : null;
  if (GAZE) GAZE.attach(model);
  // Section 6: collapse only the tube smile and stem while a studio mouth sprite is active.
  let savedTube = null;
  model.setTubeMouthHidden = hide => {
    if (!!hide === !!savedTube) return;
    const fp = model.parts.find(p => p.name === "faceDetails");
    if (hide) {
      savedTube = [];
      for (const buf of new Set([model.raw, model.data])) for (let v=fp.start;v<fp.start+fp.count;v++) {
        const o=v*13;
        if (Math.round(buf[o+8])===10) { savedTube.push([buf,o,buf[o],buf[o+1],buf[o+2]]); buf.set(HC,o); }
      }
      model.hiddenTubeMouthTriangles = new Set(savedTube.map(a=>a[1])).size/3;
    } else { model.hiddenTubeMouthTriangles=0; for (const [buf,o,x,y,z] of savedTube) { buf[o]=x; buf[o+1]=y; buf[o+2]=z; } savedTube=null; }
  };
  return model;
}

const api = { build };
if (typeof window !== "undefined") window.KITTY_MODEL = api;
if (typeof globalThis !== "undefined") globalThis.KITTY_MODEL = api;
if (typeof module !== "undefined" && module.exports) module.exports = api;
})();
