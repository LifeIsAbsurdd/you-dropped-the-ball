// Shared 3D geometry primitives (CabMeshBuilder, PAL, vector math) and Safe Max vehicle helpers
// for You Dropped The Ball. Deduplicated from the 8 vehicle builder blocks.
(function (globalScope) {
  "use strict";
  function v3Sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function v3Add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function v3Cross(a, b) {
    return [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0],
    ];
  }
  function v3Norm(a) {
    const l = Math.hypot(a[0], a[1], a[2]) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  }

  class CabMeshBuilder {
    constructor() {
      this.v = [];
      this.tris = 0;
    }
    pushVert(p, n, uv, mat, ex) {
      this.v.push(
        p[0], p[1], p[2],
        n[0], n[1], n[2],
        uv[0], uv[1],
        mat,
        ex[0], ex[1], ex[2], ex[3]
      );
    }
    addTri(p0, p1, p2, mat, ex, n0, n1, n2) {
      let fn = n0;
      if (!fn) {
        fn = v3Norm(v3Cross(v3Sub(p1, p0), v3Sub(p2, p0)));
      }
      this.pushVert(p0, n0 || fn, [0, 0], mat, ex);
      this.pushVert(p1, n1 || fn, [1, 0], mat, ex);
      this.pushVert(p2, n2 || fn, [0.5, 1], mat, ex);
      this.tris += 1;
    }
    addQuad(p0, p1, p2, p3, mat, ex, forcedNorm, n0, n1, n2, n3) {
      const fn = forcedNorm || v3Norm(v3Cross(v3Sub(p1, p0), v3Sub(p2, p0)));
      this.pushVert(p0, n0 || fn, [0, 0], mat, ex);
      this.pushVert(p1, n1 || fn, [1, 0], mat, ex);
      this.pushVert(p2, n2 || fn, [1, 1], mat, ex);
      this.pushVert(p0, n0 || fn, [0, 0], mat, ex);
      this.pushVert(p2, n2 || fn, [1, 1], mat, ex);
      this.pushVert(p3, n3 || fn, [0, 1], mat, ex);
      this.tris += 2;
    }
    addQuadUV(p0, p1, p2, p3, uv0, uv1, uv2, uv3, mat, ex, forcedNorm) {
      const n = forcedNorm || v3Norm(v3Cross(v3Sub(p1, p0), v3Sub(p2, p0)));
      this.pushVert(p0, n, uv0, mat, ex);
      this.pushVert(p1, n, uv1, mat, ex);
      this.pushVert(p2, n, uv2, mat, ex);
      this.pushVert(p0, n, uv0, mat, ex);
      this.pushVert(p2, n, uv2, mat, ex);
      this.pushVert(p3, n, uv3, mat, ex);
      this.tris += 2;
    }
    addBox(x0, y0, z0, x1, y1, z1, mat, ex) {
      const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), dz = Math.abs(z1 - z0);
      this.addQuadUV([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0], [dx, 0], [dx, dy], [0, dy], mat, ex, [0, 0, 1]);
      this.addQuadUV([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0], [dx, 0], [dx, dy], [0, dy], mat, ex, [0, 0, -1]);
      this.addQuadUV([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [0, 0], [dz, 0], [dz, dy], [0, dy], mat, ex, [1, 0, 0]);
      this.addQuadUV([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [0, 0], [dz, 0], [dz, dy], [0, dy], mat, ex, [-1, 0, 0]);
      this.addQuadUV([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 0], [dx, 0], [dx, dz], [0, dz], mat, ex, [0, 1, 0]);
      this.addQuadUV([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, 0], [dx, 0], [dx, dz], [0, dz], mat, ex, [0, -1, 0]);
    }
    // Tapered frustum / prism between bottom rect (x0b..x1b, z0b..z1b at y0) and top rect (x0t..x1t, z0t..z1t at y1)
    addFrustum(x0b, x1b, z0b, z1b, y0, x0t, x1t, z0t, z1t, y1, mat, ex, omitBot, omitTop) {
      const b00 = [x0b, y0, z0b], b10 = [x1b, y0, z0b], b11 = [x1b, y0, z1b], b01 = [x0b, y0, z1b];
      const t00 = [x0t, y1, z0t], t10 = [x1t, y1, z0t], t11 = [x1t, y1, z1t], t01 = [x0t, y1, z1t];
      this.addQuad(b01, b11, t11, t01, mat, ex); // +Z front
      this.addQuad(b10, b00, t00, t10, mat, ex); // -Z rear
      this.addQuad(b11, b10, t10, t11, mat, ex); // +X right
      this.addQuad(b00, b01, t01, t00, mat, ex); // -X left
      if (!omitTop) this.addQuad(t01, t11, t10, t00, mat, ex, [0, 1, 0]);
      if (!omitBot) this.addQuad(b00, b10, b11, b01, mat, ex, [0, -1, 0]);
    }
    // Oriented beam / strut between pA and pB with rectangular cross-section (w, h)
    addStrut(pA, pB, w, h, mat, ex) {
      const d = v3Sub(pB, pA);
      const fwd = v3Norm(d);
      const upRef = Math.abs(fwd[1]) > 0.92 ? [1, 0, 0] : [0, 1, 0];
      const right = v3Norm(v3Cross(fwd, upRef));
      const up = v3Norm(v3Cross(right, fwd));
      const hw = w * 0.5, hh = h * 0.5;
      const mk = (base, sx, sy) => [
        base[0] + right[0] * sx * hw + up[0] * sy * hh,
        base[1] + right[1] * sx * hw + up[1] * sy * hh,
        base[2] + right[2] * sx * hw + up[2] * sy * hh,
      ];
      const a0 = mk(pA, -1, -1), a1 = mk(pA, 1, -1), a2 = mk(pA, 1, 1), a3 = mk(pA, -1, 1);
      const b0 = mk(pB, -1, -1), b1 = mk(pB, 1, -1), b2 = mk(pB, 1, 1), b3 = mk(pB, -1, 1);
      this.addQuad(a0, a1, b1, b0, mat, ex);
      this.addQuad(a1, a2, b2, b1, mat, ex);
      this.addQuad(a2, a3, b3, b2, mat, ex);
      this.addQuad(a3, a0, b0, b3, mat, ex);
      this.addQuad(b0, b1, b2, b3, mat, ex);
      this.addQuad(a3, a2, a1, a0, mat, ex);
    }
    // Cylinder along X axis (cx, cy, cz), radius r, half-width hw
    addCylinderX(cx, cy, cz, r, hw, segs, mat, ex, smooth, capNegX, capPosX) {
      const x0 = cx - hw, x1 = cx + hw;
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2;
        const a1 = ((i + 1) / segs) * Math.PI * 2;
        const c0 = Math.cos(a0), s0 = Math.sin(a0);
        const c1 = Math.cos(a1), s1 = Math.sin(a1);
        const p00 = [x0, cy + s0 * r, cz + c0 * r];
        const p10 = [x1, cy + s0 * r, cz + c0 * r];
        const p11 = [x1, cy + s1 * r, cz + c1 * r];
        const p01 = [x0, cy + s1 * r, cz + c1 * r];
        if (smooth) {
          const n0 = [0, s0, c0], n1 = [0, s1, c1];
          this.addQuad(p00, p10, p11, p01, mat, ex, null, n0, n0, n1, n1);
        } else {
          this.addQuad(p00, p10, p11, p01, mat, ex);
        }
        if (capPosX) {
          this.addTri([x1, cy, cz], p10, p11, mat, ex, [1, 0, 0], [1, 0, 0], [1, 0, 0]);
        }
        if (capNegX) {
          this.addTri([x0, cy, cz], p01, p00, mat, ex, [-1, 0, 0], [-1, 0, 0], [-1, 0, 0]);
        }
      }
    }
    // Cylinder along arbitrary axis (for steering column, antenna, exhaust tips, headrest posts, lug nuts)
    addCylinderAxis(pA, pB, rA, rB, segs, mat, ex, smooth, capA, capB) {
      const d = v3Sub(pB, pA);
      const axis = v3Norm(d);
      const upRef = Math.abs(axis[1]) > 0.92 ? [1, 0, 0] : [0, 1, 0];
      const u = v3Norm(v3Cross(axis, upRef));
      const v = v3Norm(v3Cross(axis, u));
      const pt = (base, r, a) => {
        const c = Math.cos(a), s = Math.sin(a);
        return [
          base[0] + (u[0] * c + v[0] * s) * r,
          base[1] + (u[1] * c + v[1] * s) * r,
          base[2] + (u[2] * c + v[2] * s) * r,
        ];
      };
      const nrm = (a) => {
        const c = Math.cos(a), s = Math.sin(a);
        return v3Norm([u[0] * c + v[0] * s, u[1] * c + v[1] * s, u[2] * c + v[2] * s]);
      };
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2;
        const a1 = ((i + 1) / segs) * Math.PI * 2;
        const q0 = pt(pA, rA, a0), q1 = pt(pA, rA, a1);
        const q2 = pt(pB, rB, a1), q3 = pt(pB, rB, a0);
        if (smooth) {
          const n0 = nrm(a0), n1 = nrm(a1);
          this.addQuad(q0, q1, q2, q3, mat, ex, null, n0, n1, n1, n0);
        } else {
          this.addQuad(q0, q1, q2, q3, mat, ex);
        }
        if (capA && rA > 0) {
          const negAx = [-axis[0], -axis[1], -axis[2]];
          this.addTri(pA, q1, q0, mat, ex, negAx, negAx, negAx);
        }
        if (capB && rB > 0) {
          this.addTri(pB, q3, q2, mat, ex, axis, axis, axis);
        }
      }
    }
    // Torus in a plane perpendicular to axis (great for steering wheel rim!)
    addTorus(center, axisIn, majorR, minorR, majSegs, minSegs, mat, ex) {
      const axis = v3Norm(axisIn);
      const upRef = Math.abs(axis[1]) > 0.92 ? [1, 0, 0] : [0, 1, 0];
      const u = v3Norm(v3Cross(axis, upRef));
      const v = v3Norm(v3Cross(axis, u));
      const sample = (i, j) => {
        const phi = (i / majSegs) * Math.PI * 2;
        const th = (j / minSegs) * Math.PI * 2;
        const cp = Math.cos(phi), sp = Math.sin(phi);
        const ct = Math.cos(th), st = Math.sin(th);
        const radDir = [u[0] * cp + v[0] * sp, u[1] * cp + v[1] * sp, u[2] * cp + v[2] * sp];
        const n = v3Norm([
          radDir[0] * ct + axis[0] * st,
          radDir[1] * ct + axis[1] * st,
          radDir[2] * ct + axis[2] * st,
        ]);
        const p = [
          center[0] + radDir[0] * (majorR + minorR * ct) + axis[0] * (minorR * st),
          center[1] + radDir[1] * (majorR + minorR * ct) + axis[1] * (minorR * st),
          center[2] + radDir[2] * (majorR + minorR * ct) + axis[2] * (minorR * st),
        ];
        return { p, n };
      };
      for (let i = 0; i < majSegs; i++) {
        for (let j = 0; j < minSegs; j++) {
          const s00 = sample(i, j);
          const s10 = sample(i + 1, j);
          const s11 = sample(i + 1, j + 1);
          const s01 = sample(i, j + 1);
          this.addQuad(s00.p, s10.p, s11.p, s01.p, mat, ex, null, s00.n, s10.n, s11.n, s01.n);
        }
      }
    }
    // Smooth lofted grid: grid[i][j] = [x,y,z], computes smooth vertex normals across grid
    addSmoothGrid(grid, mat, ex, closedJ, flipNorm) {
      const ni = grid.length;
      const nj = grid[0].length;
      const norms = Array.from({ length: ni }, () => Array.from({ length: nj }, () => [0, 0, 0]));
      const jMax = closedJ ? nj : nj - 1;
      for (let i = 0; i < ni - 1; i++) {
        for (let j = 0; j < jMax; j++) {
          const j1 = (j + 1) % nj;
          const p00 = grid[i][j], p10 = grid[i + 1][j], p11 = grid[i + 1][j1], p01 = grid[i][j1];
          let fn = v3Cross(v3Sub(p10, p00), v3Sub(p11, p00));
          if (flipNorm) fn = [-fn[0], -fn[1], -fn[2]];
          for (const [ii, jj] of [[i, j], [i + 1, j], [i + 1, j1], [i, j1]]) {
            norms[ii][jj][0] += fn[0];
            norms[ii][jj][1] += fn[1];
            norms[ii][jj][2] += fn[2];
          }
        }
      }
      for (let i = 0; i < ni; i++) {
        for (let j = 0; j < nj; j++) {
          norms[i][j] = v3Norm(norms[i][j]);
        }
      }
      for (let i = 0; i < ni - 1; i++) {
        for (let j = 0; j < jMax; j++) {
          const j1 = (j + 1) % nj;
          const p00 = grid[i][j], p10 = grid[i + 1][j], p11 = grid[i + 1][j1], p01 = grid[i][j1];
          const n00 = norms[i][j], n10 = norms[i + 1][j], n11 = norms[i + 1][j1], n01 = norms[i][j1];
          if (flipNorm) {
            this.addQuad(p00, p01, p11, p10, mat, ex, null, n00, n01, n11, n10);
          } else {
            this.addQuad(p00, p10, p11, p01, mat, ex, null, n00, n10, n11, n01);
          }
        }
      }
    }
    // Extrude a 2D closed polygon in (z, y) along X from x0 to x1 (profile wound CCW in Z-Y plane -> +X cap normal)
    addExtrudedZY(pts, x0, x1, mat, ex, capLeft, capRight) {
      const n = pts.length;
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[(i + 1) % n];
        // side quad
        this.addQuad(
          [x0, a[1], a[0]], [x1, a[1], a[0]], [x1, b[1], b[0]], [x0, b[1], b[0]],
          mat, ex
        );
      }
      // Compute centroid for clean star-convex cap triangulation
      let cz = 0, cy = 0;
      for (const p of pts) { cz += p[0]; cy += p[1]; }
      cz /= n; cy /= n;
      if (capRight) {
        for (let i = 0; i < n; i++) {
          const a = pts[i], b = pts[(i + 1) % n];
          this.addTri([x1, cy, cz], [x1, a[1], a[0]], [x1, b[1], b[0]], mat, ex, [1, 0, 0], [1, 0, 0], [1, 0, 0]);
        }
      }
      if (capLeft) {
        for (let i = 0; i < n; i++) {
          const a = pts[i], b = pts[(i + 1) % n];
          this.addTri([x0, cy, cz], [x0, b[1], b[0]], [x0, a[1], a[0]], mat, ex, [-1, 0, 0], [-1, 0, 0], [-1, 0, 0]);
        }
      }
    }
    toResult() {
      return { data: new Float32Array(this.v), tris: this.tris };
    }
  }

  // Shared NYC Yellow Cab palette (MAT 16 style=2 painted/matte, MAT 17 w=7 warm glow, w=8 red glow)
  const PAL = {
    yellow:     [0.93, 0.72, 0.10, 2],
    yellowDeep: [0.82, 0.61, 0.08, 2],
    yellowTrim: [0.96, 0.77, 0.16, 2],
    glass:      [0.10, 0.15, 0.22, 2],
    glassDark:  [0.06, 0.09, 0.14, 2],
    tire:       [0.07, 0.075, 0.085, 2],
    rubber:     [0.11, 0.115, 0.125, 2],
    wheelWell:  [0.04, 0.045, 0.055, 2],
    bumper:     [0.19, 0.20, 0.22, 2],
    chrome:     [0.82, 0.85, 0.89, 2],
    alloy:      [0.72, 0.75, 0.79, 2],
    rotor:      [0.48, 0.50, 0.54, 2],
    caliper:    [0.78, 0.12, 0.10, 2],
    grilleDark: [0.05, 0.055, 0.065, 2],
    black:      [0.06, 0.065, 0.075, 2],
    white:      [0.93, 0.94, 0.95, 2],
    plate:      [0.94, 0.82, 0.34, 2], // classic NY gold plate
    amber:      [0.98, 0.54, 0.06, 2],
    headlight:  [1.00, 0.92, 0.72, 7], // MAT 17 warm glow
    taillight:  [1.00, 0.16, 0.12, 8], // MAT 17 red glow
    taxiGlow:   [1.00, 0.90, 0.45, 7], // MAT 17 warm glow
    seatTan:    [0.24, 0.22, 0.20, 2],
    seatDark:   [0.15, 0.15, 0.16, 2],
    dashDark:   [0.12, 0.125, 0.14, 2],
    carpet:     [0.09, 0.09, 0.10, 2],
    mirrorFace: [0.76, 0.82, 0.88, 2],
  };


  // =========================================================================

  function createHelpers(darkDish) {
    const dishColor = darkDish ? PAL.grilleDark : PAL.alloy;
  // Shared Safe Max helpers (same conventions as buildCabSafeMax)
  // =========================================================================
  const FLEET = {
    forest:     [0.10, 0.30, 0.28, 2],
    forestTrim: [0.16, 0.40, 0.36, 2],
    forestDeep: [0.07, 0.22, 0.21, 2],
    burgundy:   [0.40, 0.08, 0.13, 2],
    burgTrim:   [0.52, 0.12, 0.18, 2],
    navy:       [0.10, 0.16, 0.34, 2],
    mtaBlue:    [0.10, 0.28, 0.62, 2],
    mtaBlueDk:  [0.07, 0.18, 0.42, 2],
    busWhite:   [0.90, 0.91, 0.93, 2],
    vanWhite:   [0.88, 0.89, 0.90, 2],
    vanStripe:  [0.16, 0.34, 0.58, 2],
    bedFloor:   [0.18, 0.18, 0.19, 2],
    bedInner:   [0.09, 0.24, 0.23, 2],
    rollup:     [0.70, 0.73, 0.76, 2],
    rollupDk:   [0.42, 0.45, 0.48, 2],
    destAmber:  [0.98, 0.62, 0.10, 2],
    destGlow:   [1.00, 0.72, 0.22, 7],
  };

  function wheelCenterY(r, segs) {
    // lowest polygon vertex rests on y = 0
    let minS = 0;
    for (let i = 0; i < segs; i++) minS = Math.min(minS, Math.sin((i / segs) * Math.PI * 2));
    return -minS * r;
  }

  function addWheelSM(m, cx, cy, cz, rTire, hw, sideSign, segs) {
    const rRim = rTire * 0.62;
    const rHub = rTire * 0.24;
    const xOut = cx + sideSign * hw;
    const xRimDish = cx + sideSign * (hw - 0.032);
    const xHubOut = cx + sideSign * (hw - 0.012);
    m.addCylinderX(cx, cy, cz, rTire, hw, segs, 16, PAL.tire, true, sideSign > 0, sideSign < 0);
    const nOut = [sideSign, 0, 0];
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      const c0 = Math.cos(a0), s0 = Math.sin(a0);
      const c1 = Math.cos(a1), s1 = Math.sin(a1);
      const o0 = [xOut, cy + s0 * rTire, cz + c0 * rTire];
      const o1 = [xOut, cy + s1 * rTire, cz + c1 * rTire];
      const r0 = [xOut, cy + s0 * rRim, cz + c0 * rRim];
      const r1 = [xOut, cy + s1 * rRim, cz + c1 * rRim];
      const d0 = [xRimDish, cy + s0 * rRim * 0.94, cz + c0 * rRim * 0.94];
      const d1 = [xRimDish, cy + s1 * rRim * 0.94, cz + c1 * rRim * 0.94];
      const h0 = [xHubOut, cy + s0 * rHub, cz + c0 * rHub];
      const h1 = [xHubOut, cy + s1 * rHub, cz + c1 * rHub];
      if (sideSign > 0) {
        m.addQuad(o0, o1, r1, r0, 16, PAL.tire, nOut);
        m.addQuad(r0, r1, d1, d0, 16, PAL.alloy);
        m.addTri([xRimDish, cy, cz], d0, d1, 16, dishColor, nOut, nOut, nOut);
        m.addTri([xHubOut, cy, cz], h0, h1, 16, PAL.chrome, nOut, nOut, nOut);
      } else {
        m.addQuad(o1, o0, r0, r1, 16, PAL.tire, nOut);
        m.addQuad(r1, r0, d0, d1, 16, PAL.alloy);
        m.addTri([xRimDish, cy, cz], d1, d0, 16, dishColor, nOut, nOut, nOut);
        m.addTri([xHubOut, cy, cz], h1, h0, 16, PAL.chrome, nOut, nOut, nOut);
      }
    }
  }

  function addArchSM(m, sx, cz, cy, rArch, xInner, xOuter, trim, segs) {
    const thick = 0.052;
    const nSide = [sx, 0, 0];
    for (let i = 0; i < segs; i++) {
      const a0 = Math.PI - (i / segs) * Math.PI;
      const a1 = Math.PI - ((i + 1) / segs) * Math.PI;
      const c0 = Math.cos(a0), s0 = Math.sin(a0);
      const c1 = Math.cos(a1), s1 = Math.sin(a1);
      const p0i = [xInner, cy + s0 * rArch, cz + c0 * rArch];
      const p1i = [xInner, cy + s1 * rArch, cz + c1 * rArch];
      const p0o = [xOuter, cy + s0 * (rArch + thick), cz + c0 * (rArch + thick)];
      const p1o = [xOuter, cy + s1 * (rArch + thick), cz + c1 * (rArch + thick)];
      const p0b = [xOuter, cy + s0 * rArch, cz + c0 * rArch];
      const p1b = [xOuter, cy + s1 * rArch, cz + c1 * rArch];
      if (sx > 0) {
        m.addQuad(p0b, p1b, p1o, p0o, 16, trim, nSide);
        m.addQuad(p0i, p1i, p1b, p0b, 16, PAL.wheelWell);
      } else {
        m.addQuad(p1b, p0b, p0o, p1o, 16, trim, nSide);
        m.addQuad(p1i, p0i, p0b, p1b, 16, PAL.wheelWell);
      }
    }
  }

  function sideStrip(m, sx, x, y0, y1, z0, z1, col) {
    if (sx > 0) m.addQuad([x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1], 16, col, [1, 0, 0]);
    else m.addQuad([x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0], 16, col, [-1, 0, 0]);
  }

  function addFourWheels(m, x, r, hw, wzs, segs) {
    const cy = wheelCenterY(r, segs);
    for (const sx of [-1, 1]) {
      for (const wz of wzs) addWheelSM(m, sx * x, cy, wz, r, hw, sx, segs);
    }
    return cy;
  }

  // =========================================================================

  // =========================================================================
  // SPORTS CAR — electric cobalt coupe, Safe Max
  // =========================================================================
  const SPORT = {
    cobalt:     [0.04, 0.26, 0.86, 2],
    cobaltTrim: [0.10, 0.38, 0.96, 2],
    cobaltDeep: [0.03, 0.16, 0.58, 2],
    stripe:     [0.94, 0.95, 0.97, 2],
    stripeEdge: [0.78, 0.82, 0.88, 2],
    intake:     [0.035, 0.038, 0.048, 2],
    skirt:      [0.08, 0.085, 0.10, 2],
    splitter:   [0.10, 0.105, 0.12, 2],
    lens:       [0.78, 0.84, 0.90, 2],
  };

  // Loft a symmetric body along Z. Each station: [z, xBottom, xTop, yBottom, yTop]
  function loftZ(m, st, mat, ex, capRear, capFront, skipTop) {
    for (let i = 0; i < st.length - 1; i++) {
      const a = st[i], b = st[i + 1];
      // +X side (rear -> front), outward +X
      m.addQuad([a[2], a[4], a[0]], [b[2], b[4], b[0]], [b[1], b[3], b[0]], [a[1], a[3], a[0]], 16, ex);
      // -X side
      m.addQuad([-b[2], b[4], b[0]], [-a[2], a[4], a[0]], [-a[1], a[3], a[0]], [-b[1], b[3], b[0]], 16, ex);
      if (!skipTop) {
        // top, outward +Y : left-rear, left-front, right-front, right-rear
        m.addQuad([-a[2], a[4], a[0]], [-b[2], b[4], b[0]], [b[2], b[4], b[0]], [a[2], a[4], a[0]], 16, ex);
      }
      // bottom, outward -Y
      m.addQuad([-a[1], a[3], a[0]], [a[1], a[3], a[0]], [b[1], b[3], b[0]], [-b[1], b[3], b[0]], 16, ex);
    }
    const cap = (s, front) => {
      const bl = [-s[1], s[3], s[0]], br = [s[1], s[3], s[0]];
      const tr = [s[2], s[4], s[0]], tl = [-s[2], s[4], s[0]];
      if (front) m.addQuad(bl, br, tr, tl, 16, ex, [0, 0, 1]);
      else m.addQuad(br, bl, tl, tr, 16, ex, [0, 0, -1]);
    };
    if (capRear) cap(st[0], false);
    if (capFront) cap(st[st.length - 1], true);
  }


  // 5-spoke star on each alloy rim. One quad per spoke, sitting just proud of the darkened dish.
  function addSportSpokes(m, x, r, hw, wzs, segs) {
    const cy = wheelCenterY(r, segs);
    const rHub = r * 0.20;
    const rOuter = r * 0.56;
    for (const sx of [-1, 1]) {
      const cx = sx * x;
      const xFace = cx + sx * (hw - 0.024);
      const nOut = [sx, 0, 0];
      for (const wz of wzs) {
        for (let k = 0; k < 5; k++) {
          const a = -Math.PI / 2 + k * (Math.PI * 2 / 5);
          const ca = Math.cos(a), sa = Math.sin(a);
          const tz = -sa, ty = ca;
          const wHub = 0.016, wTip = 0.030;
          const z0 = wz + ca * rHub, y0 = cy + sa * rHub;
          const z1 = wz + ca * rOuter, y1 = cy + sa * rOuter;
          const p0 = [xFace, y0 + ty * wHub, z0 + tz * wHub];
          const p1 = [xFace, y0 - ty * wHub, z0 - tz * wHub];
          const p2 = [xFace, y1 - ty * wTip, z1 - tz * wTip];
          const p3 = [xFace, y1 + ty * wTip, z1 + tz * wTip];
          if (sx > 0) m.addQuad(p0, p3, p2, p1, 16, PAL.chrome, nOut);
          else m.addQuad(p1, p2, p3, p0, 16, PAL.chrome, nOut);
        }
      }
    }
  }

  // =========================================================================
  // Batch 1 shared helpers
  // =========================================================================

  // Box that skips the downward face (undersides are hidden on studio/street views).
  function addBoxNoBot(m, x0, y0, z0, x1, y1, z1, mat, ex) {
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), dz = Math.abs(z1 - z0);
    m.addQuadUV([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0], [dx, 0], [dx, dy], [0, dy], mat, ex, [0, 0, 1]);
    m.addQuadUV([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0], [dx, 0], [dx, dy], [0, dy], mat, ex, [0, 0, -1]);
    m.addQuadUV([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [0, 0], [dz, 0], [dz, dy], [0, dy], mat, ex, [1, 0, 0]);
    m.addQuadUV([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [0, 0], [dz, 0], [dz, dy], [0, dy], mat, ex, [-1, 0, 0]);
    m.addQuadUV([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 0], [dx, 0], [dx, dz], [0, dz], mat, ex, [0, 1, 0]);
  }

  function paintOf(paint, fallback) {
    if (!paint) return fallback.slice();
    return [paint[0], paint[1], paint[2], paint.length > 3 ? paint[3] : 2];
  }
  function tint(p, k, add) {
    const a = add || 0;
    return [Math.max(0, Math.min(1, p[0] * k + a)), Math.max(0, Math.min(1, p[1] * k + a)), Math.max(0, Math.min(1, p[2] * k + a)), p[3]];
  }
  // Shift the finished mesh so its Z bounds are centered on the origin.
  function recenterZ(m) {
    let zmin = Infinity, zmax = -Infinity;
    for (let i = 0; i < m.v.length; i += 13) { zmin = Math.min(zmin, m.v[i + 2]); zmax = Math.max(zmax, m.v[i + 2]); }
    const c = (zmin + zmax) / 2;
    for (let i = 0; i < m.v.length; i += 13) m.v[i + 2] -= c;
    const r = m.toResult();
    r.zShift = c; r.zMin = zmin - c; r.zMax = zmax - c;
    return r;
  }
  // Wheels for an arbitrary list of x positions (signed) and z positions.
  function addWheelsAt(m, xs, wzs, r, hw, segs, spokes) {
    const cy = wheelCenterY(r, segs);
    for (const cx of xs) {
      const sx = cx >= 0 ? 1 : -1;
      for (const wz of wzs) addWheelSM(m, cx, cy, wz, r, hw, sx, segs);
    }
    if (spokes !== false) {
      for (const cx of xs) addSpokesAt(m, cx, r, hw, wzs, segs, spokes || 5);
    }
    return cy;
  }
  function addSpokesAt(m, cx, r, hw, wzs, segs, count) {
    const sx = cx >= 0 ? 1 : -1;
    const cy = wheelCenterY(r, segs);
    const rHub = r * 0.20, rOuter = r * 0.56;
    const xFace = cx + sx * (hw - 0.024);
    const nOut = [sx, 0, 0];
    for (const wz of wzs) {
      for (let k = 0; k < count; k++) {
        const a = -Math.PI / 2 + k * (Math.PI * 2 / count);
        const ca = Math.cos(a), sa = Math.sin(a);
        const tz = -sa, ty = ca;
        const wHub = r * 0.07, wTip = r * 0.13;
        const z0 = wz + ca * rHub, y0 = cy + sa * rHub;
        const z1 = wz + ca * rOuter, y1 = cy + sa * rOuter;
        const p0 = [xFace, y0 + ty * wHub, z0 + tz * wHub];
        const p1 = [xFace, y0 - ty * wHub, z0 - tz * wHub];
        const p2 = [xFace, y1 - ty * wTip, z1 - tz * wTip];
        const p3 = [xFace, y1 + ty * wTip, z1 + tz * wTip];
        if (sx > 0) m.addQuad(p0, p3, p2, p1, 16, PAL.chrome, nOut);
        else m.addQuad(p1, p2, p3, p0, 16, PAL.chrome, nOut);
      }
    }
  }
  // Flat disc facing +Z (front) or -Z, built as a fan. Used for round lamps and gauges.
  function addDiscZ(m, cx, cy, cz, r, segs, mat, ex, front) {
    const n = front ? [0, 0, 1] : [0, 0, -1];
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
      const p0 = [cx + Math.cos(a0) * r, cy + Math.sin(a0) * r, cz];
      const p1 = [cx + Math.cos(a1) * r, cy + Math.sin(a1) * r, cz];
      if (front) m.addTri([cx, cy, cz], p0, p1, mat, ex, n, n, n);
      else m.addTri([cx, cy, cz], p1, p0, mat, ex, n, n, n);
    }
  }
  // Short cylinder along Z (lamp bezels, exhausts seen from behind).
  function addCylZ(m, cx, cy, z0, z1, r, segs, mat, ex, capFront, capRear) {
    m.addCylinderAxis([cx, cy, z0], [cx, cy, z1], r, r, segs, mat, ex, false, capRear, capFront);
  }

  const B1 = {
    navy:      [0.07, 0.14, 0.34, 2],
    navyDeep:  [0.05, 0.09, 0.24, 2],
    fireRed:   [0.78, 0.07, 0.06, 2],
    cream:     [0.97, 0.90, 0.74, 2],
    pink:      [0.93, 0.45, 0.62, 2],
    pinkDeep:  [0.80, 0.30, 0.48, 2],
    crimson:   [0.55, 0.05, 0.08, 2],
    ambWhite:  [0.93, 0.94, 0.95, 2],
    rescueRed: [0.82, 0.10, 0.08, 2],
    rescueOrg: [0.96, 0.42, 0.08, 2],
    hullWhite: [0.94, 0.95, 0.96, 2],
    hullNavy:  [0.06, 0.12, 0.32, 2],
    hullRed:   [0.80, 0.10, 0.10, 2],
    deck:      [0.86, 0.80, 0.66, 2],
    teak:      [0.55, 0.38, 0.22, 2],
    seatWhite: [0.90, 0.90, 0.88, 2],
    motorBlk:  [0.08, 0.085, 0.095, 2],
    trailer:   [0.30, 0.32, 0.35, 2],
    trailerDk: [0.18, 0.19, 0.21, 2],
    alum:      [0.76, 0.79, 0.83, 2],
    alumDk:    [0.55, 0.58, 0.62, 2],
    cone:      [0.80, 0.58, 0.30, 2],
    coneDk:    [0.64, 0.44, 0.20, 2],
    softServe: [0.98, 0.96, 0.90, 2],
    softPink:  [0.97, 0.72, 0.80, 2],
    cherry:    [0.80, 0.06, 0.10, 2],
    gauge:     [0.90, 0.91, 0.88, 2],
    hose:      [0.72, 0.62, 0.30, 2],
    lightRed:  [1.00, 0.14, 0.10, 8],
    lightWhite:[1.00, 0.97, 0.90, 7],
    lightAmber:[1.00, 0.62, 0.12, 7],
  };

  // =========================================================================
  // 1. TRUCK TOWING A BOAT — heavy-duty crew-cab pickup + tandem boat trailer + V-hull speedboat
  //    Built in absolute Z (truck nose ~ +3.0, outboard ~ -3.0) then recentered.
  // =========================================================================
    return {
      wheelCenterY,
      addWheelSM,
      addArchSM,
      sideStrip,
      addFourWheels,
      loftZ,
      addSportSpokes,
      addBoxNoBot,
      paintOf,
      tint,
      recenterZ,
      addWheelsAt,
      addSpokesAt,
      addDiscZ,
      addCylZ,
      FLEET,
      SPORT,
      B1,
    };
  }

  const lightHelpers = createHelpers(false);
  const darkHelpers = createHelpers(true);

  globalScope.YDTB_VEHICLES_COMMON = {
    v3Sub,
    v3Add,
    v3Cross,
    v3Norm,
    CabMeshBuilder,
    PAL,
    lightHelpers,
    darkHelpers,
  };
})(typeof window !== "undefined" ? window : globalThis);
