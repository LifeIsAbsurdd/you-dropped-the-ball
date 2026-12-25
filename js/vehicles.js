// Three-tier 3D NYC Yellow Cab geometry builders for You Dropped The Ball (v130)
// Vertex format: 13 floats/vertex -> pos(3), norm(3), uv(2), mat(1), extra(4)
// Local origin: centered at (0, 0, 0), wheels resting on y = 0, facing +Z.
// Footprint: len ~ 2.35 (z in [-1.175, +1.175]), w ~ 1.08 (x in [-0.54, +0.54]).

(function (globalScope) {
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
  // TIER 1: CURRENT BLOCKY CAB (156 tris — exact copy of _STREET_CARS[0])
  // =========================================================================
  function buildCabCurrent() {
    const m = new CabMeshBuilder();
    const len = 2.35, w = 1.08, hBody = 0.56, hCab = 0.46;
    const hw = w * 0.5, hl = len * 0.5;
    const y0 = 0.18, y1 = y0 + hBody;
    const bodyCol = [0.92, 0.72, 0.12, 2];
    const glassCol = [0.12, 0.16, 0.22, 2];
    const wheelCol = [0.08, 0.08, 0.09, 2];
    const bumpCol = [0.22, 0.23, 0.25, 2];

    m.addBox(-hw, y0, -hl, hw, y1, hl, 16, bodyCol);
    m.addBox(-hw - 0.03, y0 - 0.02, -hl - 0.06, hw + 0.03, y0 + 0.16, -hl + 0.04, 16, bumpCol);
    m.addBox(-hw - 0.03, y0 - 0.02, hl - 0.04, hw + 0.03, y0 + 0.16, hl + 0.06, 16, bumpCol);

    const cabZ0 = -hl * 0.52, cabZ1 = hl * 0.54;
    m.addBox(-hw + 0.07, y1, cabZ0, hw - 0.07, y1 + hCab, cabZ1, 16, bodyCol);
    m.addBox(-hw + 0.04, y1 + 0.06, cabZ0 - 0.02, hw - 0.04, y1 + hCab - 0.07, cabZ1 + 0.02, 16, glassCol);

    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const wx = sx * (hw - 0.04), wz = sz * (hl - 0.42);
        m.addBox(wx - 0.10, 0.0, wz - 0.22, wx + 0.10, 0.38, wz + 0.22, 16, wheelCol);
      }
    }
    const frontZ = hl + 0.02, rearZ = -hl - 0.02;
    for (const sx of [-0.34, 0.34]) {
      m.addBox(sx - 0.11, y0 + 0.16, frontZ - 0.05, sx + 0.11, y0 + 0.34, frontZ + 0.05, 17, [1.0, 0.92, 0.72, 7]);
      m.addBox(sx - 0.11, y0 + 0.16, rearZ - 0.05, sx + 0.11, y0 + 0.34, rearZ + 0.05, 17, [1.0, 0.16, 0.12, 8]);
    }
    return m.toResult();
  }

  // =========================================================================
  // TIER 2: SAFE MAX CAB (~850–1,050 tris — zero FPS impact on static VBO)
  // =========================================================================
  function addWheelSafeMax(m, cx, cy, cz, rTire, hw, sideSign) {
    const segs = 10;
    const rRim = rTire * 0.62;
    const rHub = rTire * 0.24;
    const xOut = cx + sideSign * hw;
    const xIn = cx - sideSign * hw;
    const xRimDish = cx + sideSign * (hw - 0.032);
    const xHubOut = cx + sideSign * (hw - 0.012);

    // Outer tire tread + inner cap
    m.addCylinderX(cx, cy, cz, rTire, hw, segs, 16, PAL.tire, true, sideSign > 0, sideSign < 0);

    // Outer tire sidewall ring + recessed rim dish + rim disc + hubcap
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
        m.addTri([xRimDish, cy, cz], d0, d1, 16, PAL.alloy, nOut, nOut, nOut);
        m.addTri([xHubOut, cy, cz], h0, h1, 16, PAL.chrome, nOut, nOut, nOut);
      } else {
        m.addQuad(o1, o0, r0, r1, 16, PAL.tire, nOut);
        m.addQuad(r1, r0, d0, d1, 16, PAL.alloy);
        m.addTri([xRimDish, cy, cz], d1, d0, 16, PAL.alloy, nOut, nOut, nOut);
        m.addTri([xHubOut, cy, cz], h1, h0, 16, PAL.chrome, nOut, nOut, nOut);
      }
    }
  }

  function addFenderArchSafeMax(m, sx, cz, cy, rArch, xInner, xOuter) {
    // 5-segment sculpted wheel arch flare + recessed dark wheel well backing
    const segs = 5;
    const thick = 0.048;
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
        m.addQuad(p0b, p1b, p1o, p0o, 16, PAL.yellowTrim, nSide);
        m.addQuad(p0i, p1i, p1b, p0b, 16, PAL.wheelWell);
      } else {
        m.addQuad(p1b, p0b, p0o, p1o, 16, PAL.yellowTrim, nSide);
        m.addQuad(p1i, p0i, p0b, p1b, 16, PAL.wheelWell);
      }
    }
  }

  function buildCabSafeMax() {
    const m = new CabMeshBuilder();
    const hw = 0.54, hl = 1.175;
    const wzF = 0.72, wzR = -0.72, rWheel = 0.215;

    // 1. Lower tapered chassis/body core (between & around wheel wells)
    // Dark lower rocker skirt & undercarriage pan
    m.addFrustum(-0.46, 0.46, -1.08, 1.08, 0.16, -0.525, 0.525, -1.14, 1.14, 0.30, 16, PAL.rubber, false, true);
    // Main lower painted body (tapered subtly inward toward bottom, beltline at y = 0.71)
    m.addFrustum(-0.525, 0.525, -1.14, 1.14, 0.30, -0.535, 0.535, -1.13, 1.13, 0.56, 16, PAL.yellow, true, true);
    // Upper shoulder tumblehome (beltline y=0.56 -> 0.71, slightly narrower)
    m.addFrustum(-0.535, 0.535, -1.13, 1.13, 0.56, -0.495, 0.495, -0.64, 0.56, 0.72, 16, PAL.yellow, true, false);

    // 2. Sculpted sloped hood (front cowl z=0.54, y=0.72 sloping down to nose z=1.14, y=0.61)
    const hoodB = [[-0.495, 0.56, 0.54], [0.495, 0.56, 0.54], [0.48, 0.56, 1.14], [-0.48, 0.56, 1.14]];
    const hoodT = [[-0.485, 0.72, 0.54], [0.485, 0.72, 0.54], [0.45, 0.615, 1.14], [-0.45, 0.615, 1.14]];
    m.addQuad(hoodT[3], hoodT[2], hoodT[1], hoodT[0], 16, PAL.yellow); // top sloped hood
    m.addQuad(hoodB[3], hoodB[2], hoodT[2], hoodT[3], 16, PAL.yellow); // front nose slope
    m.addQuad(hoodB[2], hoodB[1], hoodT[1], hoodT[2], 16, PAL.yellow); // +X front fender top
    m.addQuad(hoodB[0], hoodB[3], hoodT[3], hoodT[0], 16, PAL.yellow); // -X front fender top

    // 3. Sculpted sloped trunk deck (rear glass z=-0.62, y=0.72 sloping to tail z=-1.14, y=0.65)
    const trB = [[-0.495, 0.56, -0.62], [0.495, 0.56, -0.62], [0.48, 0.56, -1.14], [-0.48, 0.56, -1.14]];
    const trT = [[-0.485, 0.72, -0.62], [0.485, 0.72, -0.62], [0.455, 0.65, -1.14], [-0.455, 0.65, -1.14]];
    m.addQuad(trT[0], trT[1], trT[2], trT[3], 16, PAL.yellow); // top trunk lid
    m.addQuad(trB[2], trB[3], trT[3], trT[2], 16, PAL.yellow); // rear tail fascia
    m.addQuad(trB[1], trB[2], trT[2], trT[1], 16, PAL.yellow); // +X rear quarter
    m.addQuad(trB[3], trB[0], trT[0], trT[3], 16, PAL.yellow); // -X rear quarter

    // 4. Sculpted wheel wells & fender arch flares (all 4 corners)
    for (const sx of [-1, 1]) {
      for (const wz of [wzF, wzR]) {
        // Dark recessed wheel well box behind the wheel
        m.addBox(sx > 0 ? 0.30 : -0.38, 0.16, wz - 0.25, sx > 0 ? 0.38 : -0.30, 0.46, wz + 0.25, 16, PAL.wheelWell);
        addFenderArchSafeMax(m, sx, wz, rWheel + 0.008, 0.238, sx * 0.532, sx * 0.562);
      }
    }

    // 5. Greenhouse / Cabin with raked windshield, raked rear window, crowned roof & distinct A/B/C pillars
    // Dark tinted glass frustum core
    m.addFrustum(-0.465, 0.465, -0.61, 0.52, 0.715, -0.385, 0.385, -0.34, 0.23, 1.115, 16, PAL.glass, true, true);
    // Slightly crowned roof cap (2-tier low-poly crown)
    m.addFrustum(-0.395, 0.395, -0.35, 0.24, 1.11, -0.32, 0.32, -0.29, 0.18, 1.155, 16, PAL.yellow, false, false);

    // Distinct painted yellow A, B, and C pillars standing proud of glass
    for (const sx of [-1, 1]) {
      // A-pillar (sloped along windshield)
      m.addStrut([sx * 0.472, 0.715, 0.515], [sx * 0.392, 1.115, 0.228], 0.045, 0.045, 16, PAL.yellow);
      // B-pillar (center vertical door post)
      m.addStrut([sx * 0.462, 0.715, -0.04], [sx * 0.392, 1.115, -0.04], 0.048, 0.036, 16, PAL.yellow);
      // C-pillar (wider rear quarter pillar)
      m.addStrut([sx * 0.472, 0.715, -0.585], [sx * 0.392, 1.115, -0.335], 0.075, 0.050, 16, PAL.yellow);
    }

    // 6. Sculpted front & rear bumpers with black rubber impact strips
    // Front bumper
    m.addFrustum(-0.545, 0.545, 1.10, 1.21, 0.18, -0.54, 0.54, 1.10, 1.195, 0.33, 16, PAL.bumper, false, false);
    m.addBox(-0.552, 0.22, 1.14, 0.552, 0.29, 1.218, 16, PAL.rubber);
    // Rear bumper
    m.addFrustum(-0.545, 0.545, -1.21, -1.10, 0.18, -0.54, 0.54, -1.195, -1.10, 0.33, 16, PAL.bumper, false, false);
    m.addBox(-0.552, 0.22, -1.218, 0.552, 0.29, -1.14, 16, PAL.rubber);

    // 7. Front recessed radiator grille + 3 horizontal chrome slats + NY license plates
    m.addBox(-0.27, 0.36, 1.135, 0.27, 0.55, 1.168, 16, PAL.grilleDark);
    for (const gy of [0.405, 0.455, 0.505]) {
      m.addBox(-0.255, gy - 0.011, 1.158, 0.255, gy + 0.011, 1.178, 16, PAL.chrome);
    }
    // Front & rear NY license plates
    m.addBox(-0.12, 0.21, 1.212, 0.12, 0.305, 1.226, 16, PAL.plate);
    m.addBox(-0.12, 0.39, -1.155, 0.12, 0.485, -1.138, 16, PAL.plate);

    // 8. Headlights (MAT 17), amber corner blinkers (MAT 16), wrap-around taillights (MAT 17) & reverse lights
    for (const sx of [-1, 1]) {
      const xA = sx * 0.30, xB = sx * 0.45;
      const xMin = Math.min(xA, xB), xMax = Math.max(xA, xB);
      // Warm-white headlight
      m.addBox(xMin, 0.39, 1.12, xMax, 0.52, 1.172, 17, PAL.headlight);
      // Amber corner turn signal
      const cA = sx * 0.455, cB = sx * 0.535;
      m.addBox(Math.min(cA, cB), 0.39, 1.07, Math.max(cA, cB), 0.51, 1.158, 16, PAL.amber);
      // Red wrap-around taillight
      const tA = sx * 0.31, tB = sx * 0.525;
      m.addBox(Math.min(tA, tB), 0.41, -1.168, Math.max(tA, tB), 0.55, -1.08, 17, PAL.taillight);
      // White reverse light inner lens
      const rA = sx * 0.21, rB = sx * 0.305;
      m.addBox(Math.min(rA, rB), 0.42, -1.166, Math.max(rA, rB), 0.53, -1.12, 17, PAL.headlight);
    }

    // 9. Side details: NYC black-and-white checker stripe, door seam lines, door handles, side mirrors
    const nTiles = 10;
    const zStart = -0.56, zEnd = 0.54, dzTile = (zEnd - zStart) / nTiles;
    for (const sx of [-1, 1]) {
      const xStrip = sx * 0.537;
      for (let i = 0; i < nTiles; i++) {
        const z0 = zStart + i * dzTile, z1 = z0 + dzTile;
        // 2-row staggered checker (2 quads per tile = 40 tris total? Keep 1-row alternating crisp tiles = 20 quads = 40 tris!)
        const col = (i % 2 === 0) ? PAL.black : PAL.white;
        if (sx > 0) {
          m.addQuad([xStrip, 0.51, z1], [xStrip, 0.51, z0], [xStrip, 0.57, z0], [xStrip, 0.57, z1], 16, col, [1, 0, 0]);
        } else {
          m.addQuad([xStrip, 0.51, z0], [xStrip, 0.51, z1], [xStrip, 0.57, z1], [xStrip, 0.57, z0], 16, col, [-1, 0, 0]);
        }
      }
      // Door seam vertical lines (3 thin dark lines)
      // v130cp25: thinner door shut-lines; rear seam (-0.585) stops cleanly at the beltline.
      for (const zSeam of [-0.585, -0.04, 0.515]) {
        const xS = sx * 0.538;
        const hwS = 0.005;
        const ySeamTop = (zSeam < -0.5) ? 0.675 : 0.69;
        if (sx > 0) {
          m.addQuad([xS, 0.31, zSeam + hwS], [xS, 0.31, zSeam - hwS], [xS, ySeamTop, zSeam - hwS], [xS, ySeamTop, zSeam + hwS], 16, PAL.black, [1, 0, 0]);
        } else {
          m.addQuad([xS, 0.31, zSeam - hwS], [xS, 0.31, zSeam + hwS], [xS, ySeamTop, zSeam + hwS], [xS, ySeamTop, zSeam - hwS], 16, PAL.black, [-1, 0, 0]);
        }
      }
      // 2 door handles per side
      for (const zH of [0.04, -0.36]) {
        const xH0 = sx > 0 ? 0.51 : -0.558, xH1 = sx > 0 ? 0.558 : -0.51;
        m.addBox(xH0, 0.61, zH - 0.045, xH1, 0.642, zH + 0.045, 16, PAL.chrome);
      }
      // Side mirror on stalk
      const xM0 = sx > 0 ? 0.48 : -0.615, xM1 = sx > 0 ? 0.615 : -0.48;
      m.addBox(sx > 0 ? 0.46 : -0.55, 0.72, 0.34, sx > 0 ? 0.55 : -0.46, 0.755, 0.39, 16, PAL.black);
      m.addBox(xM0, 0.73, 0.31, xM1, 0.81, 0.41, 16, PAL.yellow);
    }

    // 10. Iconic glowing NYC TAXI roof topper light (MAT 17 glow + dark housing frame)
    m.addFrustum(-0.22, 0.22, -0.11, 0.09, 1.145, -0.19, 0.19, -0.08, 0.06, 1.255, 16, PAL.black, true, false);
    // Front & rear glowing yellow-white panels (MAT 17)
    m.addQuad([-0.18, 1.16, 0.092], [0.18, 1.16, 0.092], [0.16, 1.242, 0.065], [-0.16, 1.242, 0.065], 17, PAL.taxiGlow, [0, 0.2, 0.98]);
    m.addQuad([0.18, 1.16, -0.112], [-0.18, 1.16, -0.112], [-0.16, 1.242, -0.085], [0.16, 1.242, -0.085], 17, PAL.taxiGlow, [0, 0.2, -0.98]);

    // 11. Four 10-sided rounded wheels with alloy rims & chrome hubcaps
    for (const sx of [-1, 1]) {
      for (const wz of [wzF, wzR]) {
        addWheelSafeMax(m, sx * 0.478, rWheel * Math.cos(Math.PI / 10), wz, rWheel, 0.076, sx);
      }
    }

    return m.toResult();
  }

  // =========================================================================
  // TIER 3: ALL-OUT ULTRA CAB (~18,000–28,000 tris — no-holds-barred showcase)
  // =========================================================================
  function addWheelUltra(m, cx, cy, cz, rTire, hw, sideSign) {
    // 1. Smooth toroidal tire with curved sidewalls (24 radial x 12 profile rings = 576 tris)
    const rSegs = 32, pSegs = 16;
    const rRim = rTire * 0.61;
    const grid = [];
    for (let i = 0; i <= rSegs; i++) {
      const a = (i / rSegs) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const ring = [];
      for (let j = 0; j < pSegs; j++) {
        const b = (j / pSegs) * Math.PI * 2;
        // Superellipse-ish tire cross-section: flatter tread, rounded shoulders
        const cb = Math.cos(b), sb = Math.sin(b);
        const rMid = (rTire + rRim) * 0.5;
        const rAmp = (rTire - rRim) * 0.5;
        const r = rMid + rAmp * Math.sign(cb) * Math.pow(Math.abs(cb), 0.72);
        const xOff = hw * Math.sign(sb) * Math.pow(Math.abs(sb), 0.65);
        ring.push([cx + xOff, cy + sa * r, cz + ca * r]);
      }
      grid.push(ring);
    }
    m.addSmoothGrid(grid, 16, PAL.tire, true, false);

    // 2. Deep-dish alloy rim barrel + polished outer lip (24 x 6 = 288 tris)
    const rimProf = [
      [cx - sideSign * (hw * 0.72), rRim * 0.88],
      [cx - sideSign * (hw * 0.72), rRim * 1.01],
      [cx + sideSign * (hw * 0.86), rRim * 1.02],
      [cx + sideSign * (hw * 0.92), rRim * 0.97],
      [cx + sideSign * (hw * 0.80), rRim * 0.89],
      [cx + sideSign * (hw * 0.25), rRim * 0.86],
      [cx - sideSign * (hw * 0.50), rRim * 0.86],
    ];
    const rimGrid = [];
    for (let i = 0; i <= rSegs; i++) {
      const a = (i / rSegs) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const ring = [];
      for (const [rx, rr] of rimProf) {
        ring.push([rx, cy + sa * rr, cz + ca * rr]);
      }
      rimGrid.push(ring);
    }
    m.addSmoothGrid(rimGrid, 16, PAL.alloy, false, sideSign < 0);

    // 3. Center alloy hub + 5 sculpted tapered alloy spokes + 5 chrome lug nuts
    const xHubIn = cx + sideSign * (hw * 0.10);
    const xHubOut = cx + sideSign * (hw * 0.70);
    m.addCylinderAxis([xHubIn, cy, cz], [xHubOut, cy, cz], rRim * 0.34, rRim * 0.28, 16, 16, PAL.alloy, true, false, true);
    m.addCylinderAxis([xHubOut, cy, cz], [xHubOut + sideSign * 0.012, cy, cz], rRim * 0.15, rRim * 0.12, 12, 16, PAL.chrome, true, false, true);

    for (let s = 0; s < 5; s++) {
      const a = (s / 5) * Math.PI * 2 + 0.22;
      const ca = Math.cos(a), sa = Math.sin(a);
      const pStart = [cx + sideSign * (hw * 0.52), cy + sa * (rRim * 0.24), cz + ca * (rRim * 0.24)];
      const pMid   = [cx + sideSign * (hw * 0.68), cy + sa * (rRim * 0.62), cz + ca * (rRim * 0.62)];
      const pEnd   = [cx + sideSign * (hw * 0.72), cy + sa * (rRim * 0.90), cz + ca * (rRim * 0.90)];
      // Twin split-spoke ribs per spoke for true alloy look
      m.addStrut(pStart, pMid, 0.022, 0.032, 16, PAL.alloy);
      m.addStrut(pMid, pEnd, 0.018, 0.026, 16, PAL.chrome);
      // Lug nut
      const aLug = a + Math.PI / 5;
      const lx = cx + sideSign * (hw * 0.66);
      const ly = cy + Math.sin(aLug) * (rRim * 0.20);
      const lz = cz + Math.cos(aLug) * (rRim * 0.20);
      m.addCylinderAxis([lx, ly, lz], [lx + sideSign * 0.018, ly, lz], 0.009, 0.008, 6, 16, PAL.chrome, false, false, true);
    }

    // 4. Visible inner ventilated brake rotor disc + red brake caliper!
    const xRotor = cx + sideSign * (hw * 0.32);
    m.addCylinderX(xRotor, cy, cz, rRim * 0.74, 0.014, 32, 16, PAL.rotor, true, true, true);
    // Red caliper hugging the upper-rear quadrant of the rotor
    const calAng = Math.PI * 0.78;
    const calR = rRim * 0.66;
    const calY = cy + Math.sin(calAng) * calR;
    const calZ = cz + Math.cos(calAng) * calR;
    m.addBox(xRotor - 0.028, calY - 0.032, calZ - 0.035, xRotor + 0.028, calY + 0.032, calZ + 0.035, 16, PAL.caliper);
  }

  function addWheelArchUltra(m, sx, cz, cy, rInner, xBody) {
    // Smooth 18-segment beveled fender flare + smooth curved inner wheel-well liner
    const segs = 28;
    const prof = [
      [xBody - sx * 0.14, rInner - 0.005],
      [xBody - sx * 0.01, rInner],
      [xBody + sx * 0.034, rInner + 0.010],
      [xBody + sx * 0.044, rInner + 0.032],
      [xBody + sx * 0.025, rInner + 0.056],
      [xBody - sx * 0.005, rInner + 0.064],
    ];
    const grid = [];
    for (let i = 0; i <= segs; i++) {
      const a = Math.PI * 1.06 - (i / segs) * (Math.PI * 1.12);
      const ca = Math.cos(a), sa = Math.sin(a);
      const ring = [];
      for (const [px, pr] of prof) {
        ring.push([px, Math.max(0.16, cy + sa * pr), cz + ca * pr]);
      }
      grid.push(ring);
    }
    m.addSmoothGrid(grid, 16, PAL.yellowTrim, false, sx < 0);

    // Smooth dark inner wheel-well tub
    const tubGrid = [];
    for (let i = 0; i <= segs; i++) {
      const a = Math.PI * 1.05 - (i / segs) * (Math.PI * 1.10);
      const ca = Math.cos(a), sa = Math.sin(a);
      tubGrid.push([
        [xBody - sx * 0.22, Math.max(0.16, cy + sa * (rInner - 0.01)), cz + ca * (rInner - 0.01)],
        [xBody - sx * 0.01, Math.max(0.16, cy + sa * (rInner - 0.01)), cz + ca * (rInner - 0.01)],
      ]);
    }
    m.addSmoothGrid(tubGrid, 16, PAL.wheelWell, false, sx > 0);
  }

  function addLetterBar(m, x, y, z, w, h, d, mat, ex) {
    m.addBox(x - w * 0.5, y - h * 0.5, z - d * 0.5, x + w * 0.5, y + h * 0.5, z + d * 0.5, mat, ex);
  }

  // Crisp 3D "TAXI" lettering on front (+Z) and rear (-Z) of Ultra roof sign
  function addTaxiLetters3D(m, zFace, dirSign, yMid) {
    const d = 0.008;
    const z = zFace + dirSign * 0.004;
    const s = dirSign; // flip X order on rear face so it reads left-to-right from behind
    // T
    addLetterBar(m, s * -0.105, yMid + 0.022, z, 0.044, 0.010, d, 16, PAL.black);
    addLetterBar(m, s * -0.105, yMid - 0.003, z, 0.011, 0.044, d, 16, PAL.black);
    // A
    addLetterBar(m, s * -0.048, yMid, z, 0.010, 0.052, d, 16, PAL.black);
    addLetterBar(m, s * -0.018, yMid, z, 0.010, 0.052, d, 16, PAL.black);
    addLetterBar(m, s * -0.033, yMid + 0.022, z, 0.038, 0.010, d, 16, PAL.black);
    addLetterBar(m, s * -0.033, yMid - 0.002, z, 0.034, 0.009, d, 16, PAL.black);
    // X
    m.addStrut([s * 0.015, yMid - 0.025, z], [s * 0.055, yMid + 0.025, z], 0.009, d, 16, PAL.black);
    m.addStrut([s * 0.015, yMid + 0.025, z], [s * 0.055, yMid - 0.025, z], 0.009, d, 16, PAL.black);
    // I
    addLetterBar(m, s * 0.095, yMid, z, 0.012, 0.052, d, 16, PAL.black);
    addLetterBar(m, s * 0.095, yMid + 0.022, z, 0.030, 0.009, d, 16, PAL.black);
    addLetterBar(m, s * 0.095, yMid - 0.022, z, 0.030, 0.009, d, 16, PAL.black);
  }

  function buildCabUltra() {
    const m = new CabMeshBuilder();
    const wzF = 0.72, wzR = -0.72, rWheel = 0.215;

    // -----------------------------------------------------------------------
    // 1. SMOOTH LOFTED & BEVELED CURVED LOWER BODYWORK (~3,200 tris)
    // -----------------------------------------------------------------------
    // Parametric longitudinal profile from rear (-1.16) to front (+1.16)
    const zStations = 64;
    const uSegs = 32; // cross-section around left-bottom -> left-side -> top -> right-side -> right-bottom
    const bodyGrid = [];
    for (let i = 0; i <= zStations; i++) {
      const t = i / zStations; // 0 = rear (-1.16), 1 = front (+1.16)
      const z = -1.16 + t * 2.32;

      // Longitudinal width taper (rounded nose & tail)
      let hw = 0.535;
      if (z > 0.85) {
        const k = (z - 0.85) / 0.31;
        hw = 0.535 - 0.085 * k * k;
      } else if (z < -0.85) {
        const k = (-0.85 - z) / 0.31;
        hw = 0.535 - 0.075 * k * k;
      }

      // Top deck height: trunk -> cabin beltline -> sloped hood -> rounded nose
      let yTop = 0.725;
      let crown = 0.022;
      if (z > 0.50) {
        const k = (z - 0.50) / 0.66;
        yTop = 0.725 - 0.115 * Math.pow(k, 1.25);
        crown = 0.030 * (1 - 0.4 * k);
      } else if (z < -0.60) {
        const k = (-0.60 - z) / 0.56;
        yTop = 0.725 - 0.075 * Math.pow(k, 1.2);
        crown = 0.022 * (1 - 0.35 * k);
      }
      // Subtle rounded nose/tail drop right at the ends
      if (z > 1.09) yTop -= 0.055 * Math.pow((z - 1.09) / 0.07, 1.6);
      if (z < -1.09) yTop -= 0.045 * Math.pow((-1.09 - z) / 0.07, 1.6);

      // Cabin opening cutout: in the cabin region (-0.56 < z < 0.48), we want open interior!
      // So we build the exterior side-panels & hood/trunk smoothly, and recess the top inside the cabin!
      const inCabin = (z > -0.56 && z < 0.48);

      const yBot = 0.19;
      const ring = [];
      for (let j = 0; j <= uSegs; j++) {
        const u = j / uSegs; // 0 = bottom-left, 0.5 = top-center, 1 = bottom-right
        // Symmetric cross-section
        const s = (u - 0.5) * 2; // -1..+1
        const absS = Math.abs(s);
        const signS = s < 0 ? -1 : 1;

        let x, y;
        if (absS >= 0.72) {
          // Lower rocker tuck (0.72..1.0 -> y goes from 0.32 down to 0.19, x tucks in)
          const k = (absS - 0.72) / 0.28;
          x = signS * (hw - 0.015 - 0.08 * k * k);
          y = 0.32 - (0.32 - yBot) * k;
        } else if (absS >= 0.36) {
          // Contoured door/fender side wall with subtle mid-body bulge & shoulder bevel
          const k = (absS - 0.36) / 0.36; // 0 = shoulder, 1 = lower door
          const bulge = Math.sin(k * Math.PI) * 0.022;
          x = signS * (hw - 0.042 * (1 - k) + bulge);
          y = yTop - (yTop - 0.32) * k;
        } else {
          // Upper deck (hood / trunk / beltline)
          const k = absS / 0.36; // 0 = center, 1 = shoulder edge
          x = signS * (hw - 0.042) * k;
          if (inCabin) {
            // Dip cleanly into the open interior cabin tub!
            const rimK = Math.max(0, (k - 0.84) / 0.16);
            y = 0.23 + (yTop - 0.23) * rimK;
          } else {
            // Smooth hood power-dome / trunk crown
            y = yTop + crown * Math.cos(k * Math.PI * 0.5);
          }
        }
        // Carve recessed wheel well arches into lower body sides around front & rear axles
        if (absS >= 0.38) {
          const dF = Math.hypot(z - wzF, y - (rWheel + 0.015));
          const dR = Math.hypot(z - wzR, y - (rWheel + 0.015));
          const dMin = Math.min(dF, dR);
          if (dMin < 0.242) {
            const blend = Math.min(1, (0.242 - dMin) / 0.035);
            x = signS * (Math.abs(x) - 0.18 * blend);
          }
        }
        ring.push([x, y, z]);
      }
      bodyGrid.push(ring);
    }
    m.addSmoothGrid(bodyGrid, 16, PAL.yellow, false, false);

    // Front & rear nose/tail caps closing the loft cleanly
    m.addFrustum(-0.43, 0.43, 1.12, 1.16, 0.21, -0.42, 0.42, 1.12, 1.155, 0.56, 16, PAL.yellow, false, false);
    m.addFrustum(-0.44, 0.44, -1.16, -1.12, 0.21, -0.43, 0.43, -1.155, -1.12, 0.60, 16, PAL.yellow, false, false);
    // Undercarriage pan
    m.addBox(-0.44, 0.18, -1.10, 0.44, 0.22, 1.10, 16, PAL.black);

    // -----------------------------------------------------------------------
    // 2. SMOOTH WHEEL ARCH FLARES & WHEEL WELLS (~1,400 tris)
    // -----------------------------------------------------------------------
    for (const sx of [-1, 1]) {
      for (const wz of [wzF, wzR]) {
        addWheelArchUltra(m, sx, wz, rWheel + 0.012, 0.240, sx * 0.532);
      }
    }

    // -----------------------------------------------------------------------
    // 3. CONTOURED BUMPERS + CHROME OVERRIDERS + TWIN EXHAUST TIPS (~1,100 tris)
    // -----------------------------------------------------------------------
    for (const zSign of [1, -1]) {
      const bGrid = [];
      const bSegs = 32;
      const bProf = [
        [0.00, 0.175], [0.06, 0.18], [0.085, 0.21], [0.092, 0.26], [0.082, 0.315], [0.05, 0.335], [0.00, 0.335],
      ];
      for (let i = 0; i <= bSegs; i++) {
        const s = (i / bSegs) * 2 - 1; // -1..+1
        const x = s * 0.545;
        const wrap = 0.115 * s * s; // curved wrap-around ends
        const zBase = zSign * (1.125 - wrap);
        const ring = [];
        for (const [dz, py] of bProf) {
          ring.push([x, py, zBase + zSign * dz]);
        }
        bGrid.push(ring);
      }
      m.addSmoothGrid(bGrid, 16, PAL.bumper, false, zSign < 0);

      // Black rubber impact strip along bumper center
      const rGrid = [];
      for (let i = 0; i <= 16; i++) {
        const s = (i / 16) * 2 - 1;
        const x = s * 0.535;
        const wrap = 0.112 * s * s;
        const zB = zSign * (1.216 - wrap);
        rGrid.push([[x, 0.225, zB], [x, 0.285, zB]]);
      }
      m.addSmoothGrid(rGrid, 16, PAL.rubber, false, zSign < 0);

      // Pair of chrome bumper overriders
      for (const ox of [-0.26, 0.26]) {
        m.addCylinderAxis([ox, 0.185, zSign * 1.21], [ox, 0.345, zSign * 1.21], 0.022, 0.018, 12, 16, PAL.chrome, true, true, true);
      }
    }
    // Twin chrome rear exhaust tips with dark inner bores
    for (const ex of [-0.32, -0.24]) {
      m.addCylinderAxis([ex, 0.165, -1.06], [ex, 0.165, -1.23], 0.026, 0.026, 16, 16, PAL.chrome, true, false, false);
      m.addCylinderAxis([ex, 0.165, -1.225], [ex, 0.165, -1.232], 0.020, 0.020, 12, 16, PAL.black, false, false, true);
    }

    // -----------------------------------------------------------------------
    // 4. FULL 3D INTERIOR CABIN + CROWNED ROOF + BEVELED PILLARS (~4,500 tris)
    // -----------------------------------------------------------------------
    // Interior floorpan & center transmission tunnel
    m.addBox(-0.44, 0.22, -0.56, 0.44, 0.255, 0.48, 16, PAL.carpet);
    m.addFrustum(-0.11, 0.11, -0.45, 0.44, 0.25, -0.08, 0.08, -0.42, 0.40, 0.41, 16, PAL.dashDark, true, false);
    // Gearshift stalk & knob
    m.addCylinderAxis([0.0, 0.40, 0.14], [0.0, 0.56, 0.10], 0.010, 0.008, 8, 16, PAL.chrome, true, false, false);
    m.addCylinderAxis([0.0, 0.555, 0.10], [0.0, 0.59, 0.095], 0.019, 0.016, 10, 16, PAL.black, true, true, true);

    // Sculpted front bucket seats (left driver + right passenger) with bolsters & headrests
    for (const sx of [-0.23, 0.23]) {
      // Seat cushion with side bolsters
      m.addFrustum(sx - 0.16, sx + 0.16, -0.06, 0.24, 0.30, sx - 0.15, sx + 0.15, -0.05, 0.23, 0.41, 16, PAL.seatTan, false, false);
      for (const bs of [-1, 1]) {
        m.addCylinderAxis([sx + bs * 0.145, 0.40, -0.04], [sx + bs * 0.145, 0.40, 0.21], 0.032, 0.028, 10, 16, PAL.seatDark, true, true, true);
      }
      // Sculpted reclined backrest
      const backGrid = [];
      for (let i = 0; i <= 8; i++) {
        const k = i / 8;
        const y = 0.40 + k * 0.42;
        const z = -0.05 - k * 0.10;
        const wSeat = 0.155 - 0.022 * k;
        const row = [];
        for (let j = 0; j <= 8; j++) {
          const s = (j / 8) * 2 - 1;
          const x = sx + s * wSeat;
          const curveZ = -0.025 * (1 - s * s);
          row.push([x, y, z + curveZ]);
        }
        backGrid.push(row);
      }
      m.addSmoothGrid(backGrid, 16, PAL.seatTan, false, false);
      // Backrest thickness box
      m.addFrustum(sx - 0.15, sx + 0.15, -0.10, -0.04, 0.40, sx - 0.13, sx + 0.13, -0.19, -0.14, 0.82, 16, PAL.seatDark, true, false);
      // Twin chrome headrest posts + sculpted headrest pillow
      for (const ps of [-0.045, 0.045]) {
        m.addCylinderAxis([sx + ps, 0.81, -0.155], [sx + ps, 0.885, -0.17], 0.007, 0.007, 8, 16, PAL.chrome, true, false, false);
      }
      m.addCylinderAxis([sx - 0.075, 0.92, -0.17], [sx + 0.075, 0.92, -0.17], 0.046, 0.046, 12, 16, PAL.seatTan, true, true, true);
    }

    // Sculpted rear bench seat + backrest + 2 rear headrests
    m.addFrustum(-0.42, 0.42, -0.50, -0.22, 0.30, -0.41, 0.41, -0.49, -0.21, 0.43, 16, PAL.seatTan, false, false);
    m.addFrustum(-0.41, 0.41, -0.58, -0.49, 0.42, -0.39, 0.39, -0.62, -0.54, 0.83, 16, PAL.seatTan, true, false);
    for (const rx of [-0.22, 0.22]) {
      m.addCylinderAxis([rx - 0.07, 0.87, -0.57], [rx + 0.07, 0.87, -0.57], 0.040, 0.040, 10, 16, PAL.seatDark, true, true, true);
    }

    // Dashboard console + instrument binnacle + center fare meter + steering wheel!
    m.addFrustum(-0.44, 0.44, 0.26, 0.50, 0.48, -0.43, 0.43, 0.30, 0.50, 0.69, 16, PAL.dashDark, false, false);
    // Curved instrument cluster hood on driver side (-X is left when facing +Z!)
    // Wait: facing +Z, +Y up -> cross(+Z, +Y) = -X is RIGHT, +X is LEFT! Let's check:
    // Looking toward +Z (driver looking forward): up is +Y, forward is +Z. Right hand rule: +Y x +Z = +X? No:
    // Standard right-handed: X x Y = Z. So looking toward +Z with +Y up, +X is to the LEFT!
    // Yes! In right-handed coords, camera at -Z looking at +Z has +X to the LEFT!
    // So US driver's left seat is at +X (+0.23)!
    const xDrv = 0.23;
    m.addCylinderAxis([xDrv - 0.13, 0.70, 0.39], [xDrv + 0.13, 0.70, 0.39], 0.048, 0.048, 14, 16, PAL.black, true, true, true);
    // Glowing taxi fare meter display in center of dash
    m.addBox(-0.065, 0.59, 0.285, 0.065, 0.655, 0.32, 16, PAL.black);
    m.addBox(-0.052, 0.605, 0.280, 0.052, 0.642, 0.292, 17, PAL.taillight); // glowing red LED fare digits!

    // Steering column + 3-spoke circular torus steering wheel!
    const swCenter = [xDrv, 0.655, 0.21];
    const swAxis = [0, -0.42, -0.91]; // angled toward driver
    m.addCylinderAxis([xDrv, 0.59, 0.38], swCenter, 0.024, 0.020, 12, 16, PAL.black, true, false, true);
    m.addTorus(swCenter, swAxis, 0.105, 0.015, 28, 14, 16, PAL.black);
    // Center horn pad + 3 spokes
    m.addCylinderAxis(swCenter, [swCenter[0], swCenter[1] - 0.012, swCenter[2] - 0.025], 0.032, 0.028, 12, 16, PAL.dashDark, true, true, true);
    for (const ang of [0, 2.2, 4.08]) {
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const pEnd = [swCenter[0] + ca * 0.098, swCenter[1] + sa * 0.098 * 0.91, swCenter[2] - sa * 0.098 * 0.42];
      m.addStrut(swCenter, pEnd, 0.014, 0.012, 16, PAL.chrome);
    }

    // Interior rearview mirror hanging from upper windshield
    m.addCylinderAxis([0, 1.11, 0.20], [0, 1.03, 0.18], 0.008, 0.007, 8, 16, PAL.black, true, false, false);
    m.addBox(-0.085, 0.995, 0.165, 0.085, 1.045, 0.195, 16, PAL.black);
    m.addBox(-0.076, 1.002, 0.162, 0.076, 1.038, 0.168, 16, PAL.mirrorFace);

    // Smoothly crowned curved roof (14 x 12 smooth grid) + dark interior headliner + rain gutters
    const roofGrid = [];
    const rI = 24, rJ = 20;
    for (let i = 0; i <= rI; i++) {
      const tz = i / rI; // 0 = rear (-0.37), 1 = front (+0.25)
      const z = -0.37 + tz * 0.62;
      const archZ = Math.sin(tz * Math.PI) * 0.024;
      const hwRoof = 0.405 - 0.018 * Math.pow((tz - 0.45) * 2, 2);
      const row = [];
      for (let j = 0; j <= rJ; j++) {
        const s = (j / rJ) * 2 - 1;
        const x = s * hwRoof;
        const archX = (1 - s * s) * 0.042;
        const y = 1.112 + archX + archZ;
        row.push([x, y, z]);
      }
      roofGrid.push(row);
    }
    m.addSmoothGrid(roofGrid, 16, PAL.yellow, false, false);
    // Roof interior headliner underside + roof edge trim / rain gutters
    m.addFrustum(-0.39, 0.39, -0.36, 0.24, 1.095, -0.395, 0.395, -0.365, 0.245, 1.118, 16, PAL.seatDark, false, true);
    for (const sx of [-1, 1]) {
      m.addCylinderAxis([sx * 0.405, 1.112, -0.36], [sx * 0.405, 1.112, 0.24], 0.010, 0.010, 8, 16, PAL.chrome, true, true, true);
    }

    // Sculpted beveled A, B, and C pillars + chrome/black window frames (open sightlines into 3D interior!)
    for (const sx of [-1, 1]) {
      // A-pillar (painted yellow outer + dark inner trim)
      m.addCylinderAxis([sx * 0.478, 0.715, 0.51], [sx * 0.398, 1.115, 0.235], 0.028, 0.024, 10, 16, PAL.yellow, true, true, true);
      m.addCylinderAxis([sx * 0.466, 0.720, 0.498], [sx * 0.388, 1.110, 0.228], 0.014, 0.012, 8, 16, PAL.black, true, false, false);
      // B-pillar
      m.addStrut([sx * 0.468, 0.715, -0.04], [sx * 0.398, 1.115, -0.04], 0.052, 0.036, 16, PAL.yellow);
      m.addStrut([sx * 0.472, 0.72, -0.04], [sx * 0.402, 1.11, -0.04], 0.020, 0.040, 16, PAL.black);
      // C-pillar (sculpted wider rear sail panel)
      m.addFrustum(
        sx > 0 ? 0.445 : -0.490, sx > 0 ? 0.490 : -0.445, -0.63, -0.49, 0.715,
        sx > 0 ? 0.375 : -0.408, sx > 0 ? 0.408 : -0.375, -0.37, -0.26, 1.115,
        16, PAL.yellow, true, true
      );
      // Lower chrome window beltline trim bar along side windows
      m.addCylinderAxis([sx * 0.486, 0.725, -0.56], [sx * 0.486, 0.725, 0.48], 0.009, 0.009, 8, 16, PAL.chrome, true, true, true);
    }
    // Front & rear window header/cowl chrome trim bars
    m.addCylinderAxis([-0.47, 0.722, 0.515], [0.47, 0.722, 0.515], 0.010, 0.010, 8, 16, PAL.black, true, true, true);
    m.addCylinderAxis([-0.395, 1.112, 0.242], [0.395, 1.112, 0.242], 0.010, 0.010, 8, 16, PAL.chrome, true, true, true);
    m.addCylinderAxis([-0.47, 0.722, -0.625], [0.47, 0.722, -0.625], 0.010, 0.010, 8, 16, PAL.chrome, true, true, true);
    m.addCylinderAxis([-0.395, 1.112, -0.368], [0.395, 1.112, -0.368], 0.010, 0.010, 8, 16, PAL.chrome, true, true, true);

    // -----------------------------------------------------------------------
    // 5. HIGH-DETAIL EXTERIOR HARDWARE (~5,200 tris)
    // -----------------------------------------------------------------------
    // A. Multi-slat chrome front grille with beveled surround bezel
    m.addBox(-0.285, 0.355, 1.132, 0.285, 0.555, 1.168, 16, PAL.grilleDark);
    // Chrome surround frame (4 smooth tubes)
    m.addCylinderAxis([-0.288, 0.555, 1.168], [0.288, 0.555, 1.168], 0.012, 0.012, 10, 16, PAL.chrome, true, true, true);
    m.addCylinderAxis([-0.288, 0.355, 1.168], [0.288, 0.355, 1.168], 0.012, 0.012, 10, 16, PAL.chrome, true, true, true);
    m.addCylinderAxis([-0.288, 0.355, 1.168], [-0.288, 0.555, 1.168], 0.012, 0.012, 10, 16, PAL.chrome, true, true, true);
    m.addCylinderAxis([0.288, 0.355, 1.168], [0.288, 0.555, 1.168], 0.012, 0.012, 10, 16, PAL.chrome, true, true, true);
    // Center vertical divider + 7 horizontal chrome slats
    m.addCylinderAxis([0, 0.36, 1.174], [0, 0.55, 1.174], 0.010, 0.010, 8, 16, PAL.chrome, true, false, false);
    for (let g = 0; g < 7; g++) {
      const gy = 0.38 + (g / 6) * 0.15;
      m.addCylinderAxis([-0.278, gy, 1.170], [0.278, gy, 1.170], 0.0065, 0.0065, 8, 16, PAL.chrome, true, false, false);
    }

    // B. Sculpted chrome hood ornament / emblem
    m.addCylinderAxis([0, 0.61, 1.07], [0, 0.655, 1.08], 0.014, 0.008, 10, 16, PAL.chrome, true, true, true);
    m.addTorus([0, 0.678, 1.085], [0, 0, 1], 0.022, 0.006, 14, 8, 16, PAL.chrome);
    m.addBox(-0.045, 0.612, 1.055, 0.045, 0.625, 1.095, 16, PAL.chrome);

    // B2. Cowl vent intake grille slats (12 crisp vents at base of windshield)
    for (let v = 0; v < 12; v++) {
      const vx = -0.34 + (v / 11) * 0.68;
      m.addBox(vx - 0.014, 0.715, 0.515, vx + 0.014, 0.728, 0.575, 16, PAL.grilleDark);
    }
    // B3. Sculpted interior door panels & armrests
    for (const sx of [-1, 1]) {
      const xIn = sx * 0.445;
      m.addBox(sx > 0 ? xIn - 0.025 : xIn, 0.30, -0.48, sx > 0 ? xIn : xIn + 0.025, 0.68, 0.40, 16, PAL.dashDark);
      m.addCylinderAxis([sx * 0.415, 0.50, -0.34], [sx * 0.415, 0.50, 0.24], 0.022, 0.022, 10, 16, PAL.seatDark, true, true, true);
    }

    // C. Articulated twin windshield wipers resting at bottom of windshield
    for (const wx of [-0.04, 0.28]) {
      const base = [wx, 0.728, 0.505];
      const elbow = [wx - 0.14, 0.768, 0.478];
      const tip = [wx - 0.30, 0.752, 0.488];
      m.addCylinderAxis(base, [base[0], base[1] + 0.016, base[2]], 0.010, 0.009, 8, 16, PAL.black, true, true, true);
      m.addCylinderAxis([base[0], base[1] + 0.012, base[2]], elbow, 0.006, 0.005, 8, 16, PAL.black, true, false, false);
      m.addCylinderAxis(elbow, tip, 0.006, 0.005, 8, 16, PAL.rubber, true, true, true);
    }

    // D. Multi-element projector headlights + fog lights + amber corner blinkers
    for (const sx of [-1, 1]) {
      const hx = sx * 0.385;
      // Outer chrome housing bezel
      m.addBox(hx - 0.088, 0.385, 1.115, hx + 0.088, 0.530, 1.160, 16, PAL.chrome);
      m.addBox(hx - 0.078, 0.395, 1.125, hx + 0.078, 0.520, 1.165, 16, PAL.grilleDark);
      // Twin circular projector lenses (glowing MAT 17 + chrome rings)
      for (const ox of [-0.036, 0.036]) {
        m.addCylinderAxis([hx + ox, 0.458, 1.148], [hx + ox, 0.458, 1.174], 0.032, 0.028, 14, 17, PAL.headlight, true, false, true);
        m.addTorus([hx + ox, 0.458, 1.168], [0, 0, 1], 0.033, 0.005, 14, 6, 16, PAL.chrome);
      }
      // Sculpted amber wrap-around corner blinker
      const cxA = sx * 0.470, cxB = sx * 0.532;
      m.addFrustum(Math.min(cxA, cxB), Math.max(cxA, cxB), 1.045, 1.148, 0.395, Math.min(cxA, cxB), Math.max(cxA, cxB), 1.055, 1.140, 0.520, 16, PAL.amber, false, false);
      // Lower bumper fog light (circular MAT 17 + chrome ring)
      m.addCylinderAxis([sx * 0.39, 0.255, 1.175], [sx * 0.39, 0.255, 1.215], 0.028, 0.024, 12, 17, PAL.headlight, true, false, true);
      m.addTorus([sx * 0.39, 0.255, 1.210], [0, 0, 1], 0.028, 0.005, 12, 6, 16, PAL.chrome);
    }

    // E. Detailed multi-lens taillights + chrome trunk trim + framed NY license plates
    for (const sx of [-1, 1]) {
      const txA = sx * 0.27, txB = sx * 0.515;
      const x0 = Math.min(txA, txB), x1 = Math.max(txA, txB);
      m.addBox(x0 - 0.008, 0.405, -1.164, x1 + 0.008, 0.562, -1.100, 16, PAL.chrome);
      // Upper red brake lens (MAT 17)
      m.addBox(x0, 0.478, -1.172, x1, 0.552, -1.115, 17, PAL.taillight);
      // Lower-outer amber turn lens + lower-inner white reverse lens
      const xMid = (x0 + x1) * 0.5;
      if (sx > 0) {
        m.addBox(x0, 0.415, -1.170, xMid - 0.005, 0.470, -1.125, 17, PAL.headlight); // reverse
        m.addBox(xMid + 0.005, 0.415, -1.170, x1, 0.470, -1.115, 16, PAL.amber);     // turn
      } else {
        m.addBox(xMid + 0.005, 0.415, -1.170, x1, 0.470, -1.125, 17, PAL.headlight); // reverse
        m.addBox(x0, 0.415, -1.170, xMid - 0.005, 0.470, -1.115, 16, PAL.amber);     // turn
      }
    }
    // Rear chrome trunk bar & keyhole
    m.addCylinderAxis([-0.24, 0.555, -1.160], [0.24, 0.555, -1.160], 0.009, 0.009, 10, 16, PAL.chrome, true, true, true);
    m.addCylinderAxis([0, 0.525, -1.158], [0, 0.525, -1.168], 0.012, 0.011, 10, 16, PAL.chrome, true, false, true);
    // Framed NY license plates (front & rear)
    m.addBox(-0.128, 0.205, 1.216, 0.128, 0.312, 1.230, 16, PAL.chrome);
    m.addBox(-0.118, 0.214, 1.224, 0.118, 0.303, 1.235, 16, PAL.plate);
    m.addBox(-0.128, 0.395, -1.168, 0.128, 0.502, -1.154, 16, PAL.chrome);
    m.addBox(-0.118, 0.404, -1.173, 0.118, 0.493, -1.162, 16, PAL.plate);

    // F. Side mirrors on stalks, raised pull-style door handles, chrome side molding & high-res checker stripe
    const nCheck = 16;
    const zC0 = -0.58, zC1 = 0.54, dzC = (zC1 - zC0) / nCheck;
    for (const sx of [-1, 1]) {
      // Sculpted aerodynamic side mirror on angled stalk
      m.addCylinderAxis([sx * 0.485, 0.725, 0.37], [sx * 0.555, 0.755, 0.35], 0.014, 0.012, 10, 16, PAL.black, true, true, true);
      m.addCylinderAxis([sx * 0.545, 0.775, 0.35], [sx * 0.635, 0.778, 0.34], 0.046, 0.038, 14, 16, PAL.yellow, true, true, true);
      // Mirror glass face facing rear (-Z)
      const mx0 = sx > 0 ? 0.550 : -0.625, mx1 = sx > 0 ? 0.625 : -0.550;
      m.addBox(mx0, 0.745, 0.302, mx1, 0.808, 0.315, 16, PAL.mirrorFace);

      // Chrome side beltline trim molding (along full side between wheel arches)
      m.addCylinderAxis([sx * 0.538, 0.605, -0.56], [sx * 0.538, 0.605, 0.52], 0.008, 0.008, 8, 16, PAL.chrome, true, true, true);
      m.addCylinderAxis([sx * 0.532, 0.285, -0.44], [sx * 0.532, 0.285, 0.44], 0.009, 0.009, 8, 16, PAL.chrome, true, true, true);

      // 2-row classic NYC black-and-white checker stripe (16 x 2 = 32 crisp beveled tiles per side!)
      const xChk = sx * 0.539;
      for (let i = 0; i < nCheck; i++) {
        const za = zC0 + i * dzC, zb = za + dzC;
        for (let row = 0; row < 2; row++) {
          const ya = 0.515 + row * 0.034, yb = ya + 0.034;
          const col = ((i + row) % 2 === 0) ? PAL.black : PAL.white;
          if (sx > 0) {
            m.addQuad([xChk, ya, zb], [xChk, ya, za], [xChk, yb, za], [xChk, yb, zb], 16, col, [1, 0, 0]);
          } else {
            m.addQuad([xChk, ya, za], [xChk, ya, zb], [xChk, yb, zb], [xChk, yb, za], 16, col, [-1, 0, 0]);
          }
        }
      }

      // 2 raised pull-style chrome door handles per side (handle bar + 2 end-mounts)
      for (const zH of [0.04, -0.36]) {
        const xBase = sx * 0.522, xPull = sx * 0.556;
        m.addCylinderAxis([xBase, 0.638, zH - 0.042], [xPull, 0.638, zH - 0.042], 0.009, 0.008, 8, 16, PAL.chrome, true, false, false);
        m.addCylinderAxis([xBase, 0.638, zH + 0.042], [xPull, 0.638, zH + 0.042], 0.009, 0.008, 8, 16, PAL.chrome, true, false, false);
        m.addCylinderAxis([xPull, 0.638, zH - 0.045], [xPull, 0.638, zH + 0.045], 0.010, 0.010, 10, 16, PAL.chrome, true, true, true);
      }

      // Vertical door panel seams
      for (const zSeam of [-0.46, -0.04, 0.42]) {
        const xS = sx * 0.539;
        if (sx > 0) {
          m.addQuad([xS, 0.29, zSeam + 0.005], [xS, 0.29, zSeam - 0.005], [xS, 0.70, zSeam - 0.005], [xS, 0.70, zSeam + 0.005], 16, PAL.black, [1, 0, 0]);
        } else {
          m.addQuad([xS, 0.29, zSeam - 0.005], [xS, 0.29, zSeam + 0.005], [xS, 0.70, zSeam + 0.005], [xS, 0.70, zSeam - 0.005], 16, PAL.black, [-1, 0, 0]);
        }
      }
    }

    // G. Sculpted glowing NYC TAXI roof light housing with side bevels & 3D "TAXI" lettering
    // Base rubber gasket + beveled pod housing
    m.addFrustum(-0.23, 0.23, -0.115, 0.095, 1.155, -0.215, 0.215, -0.105, 0.085, 1.178, 16, PAL.black, true, false);
    m.addFrustum(-0.21, 0.21, -0.10, 0.08, 1.175, -0.185, 0.185, -0.075, 0.055, 1.275, 16, PAL.black, true, false);
    // Chrome end-cap accents on left/right sides of roof light
    for (const sx of [-1, 1]) {
      m.addCylinderAxis([sx * 0.195, 1.225, -0.085], [sx * 0.195, 1.225, 0.065], 0.016, 0.016, 10, 16, PAL.chrome, true, true, true);
    }
    // Glowing front & rear translucent panels (MAT 17)
    m.addQuad([-0.180, 1.182, 0.082], [0.180, 1.182, 0.082], [0.165, 1.264, 0.058], [-0.165, 1.264, 0.058], 17, PAL.taxiGlow, [0, 0.22, 0.97]);
    m.addQuad([0.180, 1.182, -0.102], [-0.180, 1.182, -0.102], [-0.165, 1.264, -0.078], [0.165, 1.264, -0.078], 17, PAL.taxiGlow, [0, 0.22, -0.97]);
    // 3D "TAXI" letters on front & rear faces!
    addTaxiLetters3D(m, 0.074, 1, 1.223);
    addTaxiLetters3D(m, -0.094, -1, 1.223);

    // H. Roof radio antenna (chrome base + tapered whip tilted slightly back)
    m.addCylinderAxis([0.24, 1.135, -0.26], [0.24, 1.160, -0.26], 0.014, 0.008, 10, 16, PAL.chrome, true, true, true);
    m.addCylinderAxis([0.24, 1.158, -0.26], [0.24, 1.460, -0.35], 0.0045, 0.0020, 8, 16, PAL.chrome, true, false, true);

    // -----------------------------------------------------------------------
    // 6. FOUR 24-SIDED HIGH-POLY 5-SPOKE ALLOY WHEELS + BRAKES (~6,000 tris)
    // -----------------------------------------------------------------------
    for (const sx of [-1, 1]) {
      for (const wz of [wzF, wzR]) {
        addWheelUltra(m, sx * 0.468, rWheel, wz, rWheel, 0.076, sx);
      }
    }

    return m.toResult();
  }

  globalScope.buildCabCurrent = buildCabCurrent;
  globalScope.buildCabSafeMax = buildCabSafeMax;
  globalScope.buildCabUltra = buildCabUltra;
  globalScope.CabModels = { buildCabCurrent, buildCabSafeMax, buildCabUltra };
})(typeof window !== "undefined" ? window : globalThis);

"use strict";
// Safe Max (~900-1,300 tri) NYC street fleet for You Dropped The Ball (v130).
// Vertex format: 13 floats/vertex -> pos(3), norm(3), uv(2), mat(1), extra(4)
// Local origin: centered at (0, 0, 0), wheels resting on y = 0, facing +Z.
// Matches buildCabSafeMax() conventions in cab_models.js.

(function (globalScope) {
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
        m.addTri([xRimDish, cy, cz], d0, d1, 16, PAL.alloy, nOut, nOut, nOut);
        m.addTri([xHubOut, cy, cz], h0, h1, 16, PAL.chrome, nOut, nOut, nOut);
      } else {
        m.addQuad(o1, o0, r0, r1, 16, PAL.tire, nOut);
        m.addQuad(r1, r0, d0, d1, 16, PAL.alloy);
        m.addTri([xRimDish, cy, cz], d1, d0, 16, PAL.alloy, nOut, nOut, nOut);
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
  // 1. PICKUP TRUCK — forest blue, open cargo bed
  // =========================================================================
  function buildPickupSafeMax(paint) {
    const m = new CabMeshBuilder();
    const P = paint ? [paint[0], paint[1], paint[2], 2] : FLEET.forest, T = paint ? [Math.min(1, paint[0]*1.15+0.03), Math.min(1, paint[1]*1.15+0.03), Math.min(1, paint[2]*1.15+0.03), 2] : FLEET.forestTrim;
    const segs = 12;
    const rWheel = 0.245;
    const wzF = 0.82, wzR = -0.78;
    const cy = wheelCenterY(rWheel, segs);

    // Undercarriage + frame rails
    m.addBox(-0.40, 0.12, -1.22, 0.40, 0.30, 1.18, 16, PAL.rubber);
    m.addBox(-0.46, 0.26, -1.26, 0.46, 0.36, 1.22, 16, PAL.black);

    // Lower painted body: front clip through cab
    m.addFrustum(-0.52, 0.52, -0.26, 1.16, 0.32, -0.55, 0.55, -0.26, 1.16, 0.58, 16, P, false, true);
    // Cab lower sides continue a touch rearward under the cab
    m.addBox(-0.545, 0.34, -0.28, 0.545, 0.62, 0.42, 16, P);

    // Sculpted hood, cowl high, nose lower
    const hood = {
      b: [[-0.55, 0.58, 0.40], [0.55, 0.58, 0.40], [0.55, 0.58, 1.16], [-0.55, 0.58, 1.16]],
      t: [[-0.51, 0.78, 0.40], [0.51, 0.78, 0.40], [0.48, 0.66, 1.16], [-0.48, 0.66, 1.16]],
    };
    m.addQuad(hood.t[3], hood.t[2], hood.t[1], hood.t[0], 16, P); // hood top
    m.addQuad(hood.b[3], hood.b[2], hood.t[2], hood.t[3], 16, P); // nose
    m.addQuad(hood.b[2], hood.b[1], hood.t[1], hood.t[2], 16, P);
    m.addQuad(hood.b[0], hood.b[3], hood.t[3], hood.t[0], 16, P);
    // Hood center crease
    m.addQuad([-0.018, 0.785, 0.42], [0.018, 0.785, 0.42], [0.016, 0.668, 1.12], [-0.016, 0.668, 1.12], 16, T, [0, 1, 0]);

    // Cab greenhouse: slightly raked windshield, upright rear glass
    m.addFrustum(-0.48, 0.48, -0.22, 0.40, 0.62, -0.42, 0.42, -0.16, 0.22, 1.16, 16, PAL.glass, true, true);
    // Roof cap
    m.addFrustum(-0.43, 0.43, -0.18, 0.24, 1.15, -0.38, 0.38, -0.14, 0.18, 1.22, 16, P, false, false);
    // Painted pillars
    for (const sx of [-1, 1]) {
      m.addStrut([sx * 0.485, 0.63, 0.395], [sx * 0.425, 1.15, 0.215], 0.050, 0.046, 16, P); // A
      m.addStrut([sx * 0.485, 0.63, -0.21], [sx * 0.425, 1.15, -0.155], 0.055, 0.046, 16, P); // C/rear
      // Cab side window divider isn't needed (single cab)
    }
    // Rear cab panel painted below rear glass already glass; add painted roof rear lip
    m.addBox(-0.42, 1.10, -0.24, 0.42, 1.20, -0.16, 16, P);

    // Cab roof marker lights (3 amber)
    for (const mx of [-0.22, 0.0, 0.22]) {
      m.addBox(mx - 0.045, 1.215, 0.10, mx + 0.045, 1.275, 0.20, 16, PAL.amber);
      m.addBox(mx - 0.032, 1.225, 0.195, mx + 0.032, 1.265, 0.212, 17, FLEET.destGlow);
    }

    // ---- Open cargo bed ----
    const bedZ0 = -1.28, bedZ1 = -0.30;
    const wallTop = 0.86, floorY = 0.46;
    // Outer side walls
    m.addBox(0.48, 0.34, bedZ0, 0.575, wallTop, bedZ1, 16, P);
    m.addBox(-0.575, 0.34, bedZ0, -0.48, wallTop, bedZ1, 16, P);
    // Inner side liners (visible inside the bed)
    m.addBox(0.445, floorY, bedZ0 + 0.06, 0.485, wallTop - 0.03, bedZ1 - 0.02, 16, FLEET.bedInner);
    m.addBox(-0.485, floorY, bedZ0 + 0.06, -0.445, wallTop - 0.03, bedZ1 - 0.02, 16, FLEET.bedInner);
    // Bed floor
    m.addBox(-0.45, floorY - 0.03, bedZ0 + 0.05, 0.45, floorY, bedZ1 - 0.02, 16, FLEET.bedFloor);
    // Front bulkhead behind cab
    m.addBox(-0.50, 0.36, bedZ1 - 0.02, 0.50, wallTop, bedZ1 + 0.06, 16, P);
    m.addBox(-0.445, floorY, bedZ1 - 0.04, 0.445, wallTop - 0.03, bedZ1 - 0.005, 16, FLEET.bedInner);
    // Rear window of cab facing bed (small)
    m.addBox(-0.30, 0.78, -0.235, 0.30, 1.06, -0.215, 16, PAL.glassDark);

    // Tailgate (closed) with inner face
    m.addBox(-0.56, 0.36, bedZ0 - 0.02, 0.56, wallTop - 0.02, bedZ0 + 0.055, 16, P);
    m.addBox(-0.46, floorY, bedZ0 + 0.055, 0.46, wallTop - 0.06, bedZ0 + 0.075, 16, FLEET.bedInner);
    // Tailgate handle + latch
    m.addBox(-0.08, 0.70, bedZ0 - 0.045, 0.08, 0.745, bedZ0 - 0.018, 16, PAL.chrome);
    // Tailgate top rail
    m.addBox(-0.57, wallTop - 0.03, bedZ0 - 0.03, 0.57, wallTop + 0.015, bedZ0 + 0.07, 16, T);
    // Side bed top rails
    m.addBox(0.475, wallTop - 0.015, bedZ0, 0.585, wallTop + 0.02, bedZ1, 16, T);
    m.addBox(-0.585, wallTop - 0.015, bedZ0, -0.475, wallTop + 0.02, bedZ1, 16, T);

    // Wheel well humps inside bed
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.30 : -0.445, x1 = sx > 0 ? 0.445 : -0.30;
      m.addBox(x0, floorY, wzR - 0.22, x1, floorY + 0.16, wzR + 0.22, 16, FLEET.bedInner);
    }

    // Wheel arches
    for (const sx of [-1, 1]) {
      for (const wz of [wzF, wzR]) {
        m.addBox(sx > 0 ? 0.28 : -0.40, 0.16, wz - 0.28, sx > 0 ? 0.40 : -0.28, 0.50, wz + 0.28, 16, PAL.wheelWell);
        addArchSM(m, sx, wz, cy, rWheel + 0.02, sx * 0.545, sx * 0.595, T, 6);
      }
    }

    // Chrome front bumper + lower valance
    m.addBox(-0.57, 0.20, 1.16, 0.57, 0.36, 1.30, 16, PAL.chrome);
    m.addBox(-0.50, 0.16, 1.18, 0.50, 0.22, 1.28, 16, PAL.rubber);
    // Rear bumper
    m.addBox(-0.56, 0.18, -1.40, 0.56, 0.32, -1.28, 16, PAL.chrome);
    // Chrome grille, recessed, with vertical bars
    m.addBox(-0.28, 0.40, 1.155, 0.28, 0.62, 1.195, 16, PAL.grilleDark);
    for (const gx of [-0.20, -0.10, 0.0, 0.10, 0.20]) {
      m.addBox(gx - 0.012, 0.415, 1.190, gx + 0.012, 0.605, 1.212, 16, PAL.chrome);
    }
    m.addBox(-0.30, 0.615, 1.15, 0.30, 0.645, 1.205, 16, PAL.chrome);
    // Plate
    m.addBox(-0.11, 0.225, 1.295, 0.11, 0.315, 1.312, 16, PAL.plate);
    m.addBox(-0.11, 0.40, -1.305, 0.11, 0.50, -1.285, 16, PAL.plate);

    // Headlights, amber corners, taillights
    for (const sx of [-1, 1]) {
      const hx0 = Math.min(sx * 0.32, sx * 0.50), hx1 = Math.max(sx * 0.32, sx * 0.50);
      m.addBox(hx0, 0.42, 1.15, hx1, 0.60, 1.205, 17, PAL.headlight);
      m.addBox(hx0, 0.40, 1.145, hx1, 0.415, 1.21, 16, PAL.chrome);
      const tx0 = Math.min(sx * 0.46, sx * 0.565), tx1 = Math.max(sx * 0.46, sx * 0.565);
      m.addBox(tx0, 0.50, bedZ0 - 0.03, tx1, 0.78, bedZ0 + 0.01, 17, PAL.taillight);
    }

    // Side mirrors + door handles + door seam
    for (const sx of [-1, 1]) {
      m.addBox(sx > 0 ? 0.50 : -0.62, 0.78, 0.22, sx > 0 ? 0.62 : -0.50, 0.90, 0.32, 16, PAL.black);
      m.addBox(sx > 0 ? 0.48 : -0.56, 0.80, 0.26, sx > 0 ? 0.56 : -0.48, 0.84, 0.30, 16, PAL.black);
      const xH0 = sx > 0 ? 0.545 : -0.585, xH1 = sx > 0 ? 0.585 : -0.545;
      m.addBox(xH0, 0.66, -0.02, xH1, 0.695, 0.08, 16, PAL.chrome);
      sideStrip(m, sx, sx * 0.552, 0.36, 0.74, -0.20, -0.185, PAL.black);
      sideStrip(m, sx, sx * 0.552, 0.36, 0.74, 0.3875, 0.4025, PAL.black);
    }

    addFourWheels(m, 0.50, rWheel, 0.085, [wzF, wzR], segs);
    return m.toResult();
  }

  // =========================================================================
  // 2. NYC CITY BUS — white body, MTA blue stripe
  // =========================================================================
  function buildBusSafeMax() {
    const m = new CabMeshBuilder();
    const W = FLEET.busWhite, B = FLEET.mtaBlue;
    const segs = 10;
    const rWheel = 0.30;
    const wzF = 1.35, wzR = -1.25;
    const cy = wheelCenterY(rWheel, segs);
    const zF = 2.15, zR = -2.15;
    const hw = 0.64;

    // Skirt / undercarriage
    m.addBox(-0.56, 0.16, zR + 0.06, 0.56, 0.40, zF - 0.06, 16, PAL.rubber);
    // Main white body (lower half upright, upper front slopes back cleanly for windshield)
    m.addFrustum(-hw, hw, zR, zF, 0.38, -hw, hw, zR, zF, 0.96, 16, W, false, true);
    m.addFrustum(-hw, hw, zR, zF, 0.96, -hw, hw, zR, zF - 0.14, 1.62, 16, W, true, true);
    // Roof crown
    m.addFrustum(-hw + 0.01, hw - 0.01, zR + 0.02, zF - 0.14, 1.61, -hw + 0.08, hw - 0.08, zR + 0.10, zF - 0.22, 1.74, 16, W, false, false);

    // Blue belt stripe along both sides + front + rear
    for (const sx of [-1, 1]) {
      sideStrip(m, sx, sx * (hw + 0.006), 0.70, 0.92, zR + 0.04, zF - 0.04, B);
      sideStrip(m, sx, sx * (hw + 0.006), 0.62, 0.68, zR + 0.04, zF - 0.04, FLEET.mtaBlueDk);
    }
    m.addBox(-hw + 0.02, 0.70, zF - 0.01, hw - 0.02, 0.92, zF + 0.012, 16, B);
    m.addBox(-hw + 0.02, 0.70, zR - 0.012, hw - 0.02, 0.92, zR + 0.01, 16, B);

    // Side windows: dark band with white pillar mullions
    const winY0 = 1.04, winY1 = 1.50;
    const winZ0 = -1.85, winZ1 = 1.55;
    for (const sx of [-1, 1]) {
      sideStrip(m, sx, sx * (hw + 0.008), winY0, winY1, winZ0, winZ1, PAL.glassDark);
    }
    const pillars = [-1.85, -1.42, -0.99, -0.56, -0.13, 0.30, 0.73, 1.16, 1.55];
    for (const sx of [-1, 1]) {
      for (const pz of pillars) {
        const x0 = sx > 0 ? hw - 0.01 : -hw - 0.028;
        const x1 = sx > 0 ? hw + 0.028 : -hw + 0.01;
        m.addBox(x0, winY0 - 0.01, pz - 0.028, x1, winY1 + 0.01, pz + 0.028, 16, W);
      }
      // Window sill + header rails
      const x0 = sx > 0 ? hw - 0.005 : -hw - 0.022;
      const x1 = sx > 0 ? hw + 0.022 : -hw + 0.005;
      m.addBox(x0, winY0 - 0.025, winZ0, x1, winY0 + 0.01, winZ1, 16, W);
      m.addBox(x0, winY1 - 0.01, winZ0, x1, winY1 + 0.03, winZ1, 16, W);
    }

    // Passenger door on right side (+X), front
    m.addBox(hw - 0.01, 0.40, 1.58, hw + 0.02, 1.50, 1.98, 16, PAL.glassDark);
    m.addBox(hw + 0.005, 0.40, 1.76, hw + 0.028, 1.50, 1.80, 16, PAL.chrome);
    m.addBox(hw - 0.005, 1.48, 1.56, hw + 0.03, 1.54, 2.00, 16, W);

    // Sloped front windshield (sits cleanly in front of sloped upper front face)
    m.addQuad([-0.56, 0.98, zF + 0.016], [0.56, 0.98, zF + 0.016], [0.54, 1.48, zF - 0.095], [-0.54, 1.48, zF - 0.095], 16, PAL.glassDark, [0, 0.22, 0.975]);
    // Windshield frame & center divider
    m.addStrut([-0.58, 0.96, zF + 0.016], [-0.56, 1.50, zF - 0.10], 0.045, 0.04, 16, PAL.black);
    m.addStrut([0.58, 0.96, zF + 0.016], [0.56, 1.50, zF - 0.10], 0.045, 0.04, 16, PAL.black);
    m.addStrut([0.0, 0.98, zF + 0.020], [0.0, 1.48, zF - 0.09], 0.032, 0.026, 16, PAL.black);

    // Destination header sign above windshield (black housing + glowing amber LED strip)
    m.addBox(-0.52, 1.50, zF - 0.20, 0.52, 1.68, zF - 0.06, 16, PAL.black);
    m.addBox(-0.46, 1.53, zF - 0.062, 0.46, 1.65, zF - 0.045, 16, PAL.amber);
    m.addQuad([-0.44, 1.545, zF - 0.040], [0.44, 1.545, zF - 0.040], [0.44, 1.635, zF - 0.040], [-0.44, 1.635, zF - 0.040], 17, FLEET.destGlow, [0, 0, 1]);
    // Centered "M14" glyphs proud of amber bar
    const gz = zF - 0.036;
    m.addBox(-0.19, 1.555, gz, -0.172, 1.625, gz + 0.010, 16, PAL.black);
    m.addBox(-0.11, 1.555, gz, -0.092, 1.625, gz + 0.010, 16, PAL.black);
    m.addStrut([-0.175, 1.62, gz + 0.005], [-0.141, 1.568, gz + 0.005], 0.016, 0.010, 16, PAL.black);
    m.addStrut([-0.107, 1.62, gz + 0.005], [-0.141, 1.568, gz + 0.005], 0.016, 0.010, 16, PAL.black);
    m.addBox(-0.02, 1.555, gz, 0.00, 1.625, gz + 0.010, 16, PAL.black);
    m.addBox(0.08, 1.585, gz, 0.096, 1.625, gz + 0.010, 16, PAL.black);
    m.addBox(0.13, 1.555, gz, 0.148, 1.625, gz + 0.010, 16, PAL.black);
    m.addBox(0.08, 1.580, gz, 0.152, 1.596, gz + 0.010, 16, PAL.black);

    // Rear window
    m.addBox(-0.46, 1.10, zR - 0.014, 0.46, 1.48, zR + 0.004, 16, PAL.glassDark);
    // Rear engine door seams
    m.addBox(-0.40, 0.46, zR - 0.012, 0.40, 0.475, zR + 0.002, 16, PAL.black);
    m.addBox(-0.012, 0.42, zR - 0.012, 0.012, 1.02, zR + 0.002, 16, PAL.black);

    // Roof AC pods
    m.addBox(-0.28, 1.73, 0.15, 0.28, 1.86, 0.85, 16, [0.78, 0.80, 0.82, 2]);
    m.addBox(-0.26, 1.73, -1.15, 0.26, 1.84, -0.55, 16, [0.78, 0.80, 0.82, 2]);
    m.addBox(-0.22, 1.84, 0.22, 0.22, 1.875, 0.78, 16, PAL.alloy);

    // Bumpers
    m.addBox(-0.66, 0.22, zF - 0.02, 0.66, 0.42, zF + 0.10, 16, PAL.bumper);
    m.addBox(-0.66, 0.22, zR - 0.10, 0.66, 0.42, zR + 0.02, 16, PAL.bumper);
    m.addBox(-0.62, 0.28, zF + 0.08, 0.62, 0.36, zF + 0.115, 16, PAL.rubber);

    // Headlights + taillights
    for (const sx of [-1, 1]) {
      const hx0 = Math.min(sx * 0.36, sx * 0.56), hx1 = Math.max(sx * 0.36, sx * 0.56);
      m.addBox(hx0, 0.46, zF - 0.01, hx1, 0.62, zF + 0.03, 17, PAL.headlight);
      const tx0 = Math.min(sx * 0.40, sx * 0.58), tx1 = Math.max(sx * 0.40, sx * 0.58);
      m.addBox(tx0, 0.48, zR - 0.03, tx1, 0.66, zR + 0.005, 17, PAL.taillight);
    }
    // Front plate
    m.addBox(-0.12, 0.26, zF + 0.10, 0.12, 0.36, zF + 0.118, 16, PAL.plate);

    // Mirrors
    for (const sx of [-1, 1]) {
      m.addBox(sx > 0 ? hw : -hw - 0.16, 1.18, zF - 0.28, sx > 0 ? hw + 0.16 : -hw, 1.36, zF - 0.18, 16, PAL.black);
      m.addStrut([sx * hw, 1.22, zF - 0.16], [sx * (hw + 0.12), 1.26, zF - 0.22], 0.025, 0.025, 16, PAL.black);
    }

    // Wheel wells + arches
    for (const sx of [-1, 1]) {
      for (const wz of [wzF, wzR]) {
        m.addBox(sx > 0 ? 0.34 : -0.46, 0.16, wz - 0.34, sx > 0 ? 0.46 : -0.34, 0.62, wz + 0.34, 16, PAL.wheelWell);
        addArchSM(m, sx, wz, cy, rWheel + 0.015, sx * (hw - 0.01), sx * (hw + 0.035), W, 6);
      }
    }

    addFourWheels(m, 0.55, rWheel, 0.09, [wzF, wzR], segs);
    return m.toResult();
  }

  // =========================================================================
  // 3. COMMUTER SEDAN — burgundy, sleek 4-door
  // =========================================================================
  function buildSedanSafeMax(paint) {
    const m = new CabMeshBuilder();
    const P = paint ? [paint[0], paint[1], paint[2], 2] : FLEET.burgundy, T = paint ? [Math.min(1, paint[0]*1.18+0.03), Math.min(1, paint[1]*1.18+0.03), Math.min(1, paint[2]*1.18+0.03), 2] : FLEET.burgTrim;
    const segs = 10;
    const rWheel = 0.205;
    const wzF = 0.70, wzR = -0.70;
    const cy = wheelCenterY(rWheel, segs);
    const hw = 0.53, hl = 1.16;

    m.addFrustum(-0.45, 0.45, -1.06, 1.06, 0.15, -0.51, 0.51, -1.12, 1.12, 0.28, 16, PAL.rubber, false, true);
    m.addFrustum(-0.51, 0.51, -1.12, 1.12, 0.28, -0.525, 0.525, -1.11, 1.11, 0.54, 16, P, true, true);
    // Shoulder
    m.addFrustum(-0.525, 0.525, -1.11, 1.11, 0.54, -0.48, 0.48, -0.70, 0.50, 0.68, 16, P, true, false);

    // Hood
    const hoodT = [[-0.47, 0.68, 0.48], [0.47, 0.68, 0.48], [0.43, 0.58, 1.12], [-0.43, 0.58, 1.12]];
    const hoodB = [[-0.48, 0.54, 0.48], [0.48, 0.54, 0.48], [0.46, 0.54, 1.12], [-0.46, 0.54, 1.12]];
    m.addQuad(hoodT[3], hoodT[2], hoodT[1], hoodT[0], 16, P);
    m.addQuad(hoodB[3], hoodB[2], hoodT[2], hoodT[3], 16, P);
    m.addQuad(hoodB[2], hoodB[1], hoodT[1], hoodT[2], 16, P);
    m.addQuad(hoodB[0], hoodB[3], hoodT[3], hoodT[0], 16, P);

    // Trunk deck + lip
    const trT = [[-0.47, 0.68, -0.66], [0.47, 0.68, -0.66], [0.44, 0.62, -1.12], [-0.44, 0.62, -1.12]];
    const trB = [[-0.48, 0.54, -0.66], [0.48, 0.54, -0.66], [0.46, 0.54, -1.12], [-0.46, 0.54, -1.12]];
    m.addQuad(trT[0], trT[1], trT[2], trT[3], 16, P);
    m.addQuad(trB[2], trB[3], trT[3], trT[2], 16, P);
    m.addQuad(trB[1], trB[2], trT[2], trT[1], 16, P);
    m.addQuad(trB[3], trB[0], trT[0], trT[3], 16, P);
    // Trunk lip spoiler
    m.addBox(-0.40, 0.62, -1.14, 0.40, 0.665, -1.06, 16, T);
    m.addBox(-0.38, 0.655, -1.15, 0.38, 0.685, -1.08, 16, P);

    // Greenhouse, sleeker / lower than cab, sloped A & C
    m.addFrustum(-0.45, 0.45, -0.64, 0.46, 0.675, -0.36, 0.36, -0.30, 0.16, 1.04, 16, PAL.glass, true, true);
    m.addFrustum(-0.37, 0.37, -0.32, 0.18, 1.03, -0.30, 0.30, -0.26, 0.12, 1.075, 16, P, false, false);

    for (const sx of [-1, 1]) {
      m.addStrut([sx * 0.455, 0.68, 0.455], [sx * 0.365, 1.035, 0.155], 0.042, 0.040, 16, P); // A sloped
      m.addStrut([sx * 0.448, 0.68, -0.06], [sx * 0.368, 1.035, -0.06], 0.040, 0.032, 16, P); // B
      m.addStrut([sx * 0.455, 0.68, -0.62], [sx * 0.365, 1.035, -0.30], 0.070, 0.046, 16, P); // C sloped
    }

    // Bumpers
    m.addFrustum(-0.535, 0.535, 1.08, 1.20, 0.17, -0.525, 0.525, 1.08, 1.185, 0.32, 16, PAL.bumper, false, false);
    m.addBox(-0.54, 0.21, 1.13, 0.54, 0.275, 1.208, 16, PAL.rubber);
    m.addFrustum(-0.535, 0.535, -1.20, -1.08, 0.17, -0.525, 0.525, -1.185, -1.08, 0.32, 16, PAL.bumper, false, false);
    m.addBox(-0.54, 0.21, -1.208, 0.54, 0.275, -1.13, 16, PAL.rubber);

    // Recessed grille + chrome slats
    m.addBox(-0.24, 0.36, 1.115, 0.24, 0.52, 1.15, 16, PAL.grilleDark);
    for (const gy of [0.40, 0.445, 0.49]) {
      m.addBox(-0.22, gy - 0.009, 1.145, 0.22, gy + 0.009, 1.162, 16, PAL.chrome);
    }
    m.addBox(-0.11, 0.20, 1.202, 0.11, 0.29, 1.216, 16, PAL.plate);
    m.addBox(-0.11, 0.38, -1.145, 0.11, 0.47, -1.128, 16, PAL.plate);

    for (const sx of [-1, 1]) {
      const hx0 = Math.min(sx * 0.28, sx * 0.44), hx1 = Math.max(sx * 0.28, sx * 0.44);
      m.addBox(hx0, 0.38, 1.10, hx1, 0.50, 1.155, 17, PAL.headlight);
      const tx0 = Math.min(sx * 0.30, sx * 0.50), tx1 = Math.max(sx * 0.30, sx * 0.50);
      m.addBox(tx0, 0.42, -1.155, tx1, 0.54, -1.07, 17, PAL.taillight);
    }

    // Door seams, handles, mirrors, chrome belt
    for (const sx of [-1, 1]) {
      sideStrip(m, sx, sx * 0.528, 0.545, 0.575, -0.62, 0.46, PAL.chrome);
      for (const zSeam of [-0.62, -0.06, 0.455]) {
        sideStrip(m, sx, sx * 0.530, 0.30, 0.66, zSeam - 0.007, zSeam + 0.007, PAL.black);
      }
      for (const zH of [0.02, -0.36]) {
        const xH0 = sx > 0 ? 0.50 : -0.548, xH1 = sx > 0 ? 0.548 : -0.50;
        m.addBox(xH0, 0.575, zH - 0.04, xH1, 0.605, zH + 0.04, 16, PAL.chrome);
      }
      m.addBox(sx > 0 ? 0.46 : -0.60, 0.68, 0.30, sx > 0 ? 0.60 : -0.46, 0.76, 0.40, 16, P);
      m.addBox(sx > 0 ? 0.45 : -0.54, 0.69, 0.33, sx > 0 ? 0.54 : -0.45, 0.725, 0.37, 16, PAL.black);
    }

    for (const sx of [-1, 1]) {
      for (const wz of [wzF, wzR]) {
        m.addBox(sx > 0 ? 0.30 : -0.38, 0.15, wz - 0.24, sx > 0 ? 0.38 : -0.30, 0.44, wz + 0.24, 16, PAL.wheelWell);
        addArchSM(m, sx, wz, cy, rWheel + 0.01, sx * 0.522, sx * 0.552, T, 5);
      }
    }

    addFourWheels(m, 0.468, rWheel, 0.072, [wzF, wzR], segs);
    return m.toResult();
  }

  // =========================================================================
  // 4. BOX DELIVERY VAN — white cargo box, blue stripe, roll-up rear door
  // =========================================================================
  function buildDeliveryVanSafeMax(paint) {
    const m = new CabMeshBuilder();
    const W = paint ? [paint[0], paint[1], paint[2], 2] : FLEET.vanWhite, S = FLEET.vanStripe;
    const segs = 10;
    const rWheel = 0.23;
    const wzF = 0.95, wzR = -0.85;
    const cy = wheelCenterY(rWheel, segs);

    // Chassis
    m.addBox(-0.46, 0.14, -1.42, 0.46, 0.32, 1.42, 16, PAL.rubber);

    // Front cab (distinct, lower than box) with proper sloped hood cap
    m.addFrustum(-0.54, 0.54, 0.62, 1.42, 0.30, -0.55, 0.55, 0.66, 1.40, 0.64, 16, W, false, false);
    m.addFrustum(-0.545, 0.545, 0.66, 1.08, 0.64, -0.53, 0.53, 0.66, 1.08, 0.73, 16, W, true, false);
    // Sloped hood from cowl (z=1.08, y=0.73) to nose (z=1.40, y=0.64)
    m.addQuad([-0.53, 0.73, 1.08], [0.53, 0.73, 1.08], [0.53, 0.64, 1.40], [-0.53, 0.64, 1.40], 16, W);
    m.addQuad([0.545, 0.64, 1.08], [0.545, 0.64, 1.40], [0.53, 0.64, 1.40], [0.53, 0.73, 1.08], 16, W);
    m.addQuad([-0.545, 0.64, 1.40], [-0.545, 0.64, 1.08], [-0.53, 0.73, 1.08], [-0.53, 0.64, 1.40], 16, W);
    // Cab greenhouse
    m.addFrustum(-0.50, 0.50, 0.66, 1.08, 0.72, -0.46, 0.46, 0.70, 0.86, 1.18, 16, PAL.glass, true, true);
    m.addBox(-0.48, 1.16, 0.68, 0.48, 1.24, 0.90, 16, W);
    for (const sx of [-1, 1]) {
      m.addStrut([sx * 0.505, 0.73, 1.06], [sx * 0.465, 1.17, 0.86], 0.045, 0.04, 16, W);
      m.addStrut([sx * 0.505, 0.73, 0.68], [sx * 0.465, 1.17, 0.70], 0.05, 0.04, 16, W);
    }
    // Windshield
    m.addQuad([-0.44, 0.78, 1.085], [0.44, 0.78, 1.085], [0.42, 1.14, 0.875], [-0.42, 1.14, 0.875], 16, PAL.glass, [0, 0.3, 0.95]);

    // Cargo box, taller, starts behind cab
    m.addBox(-0.62, 0.34, -1.48, 0.62, 1.58, 0.64, 16, W);
    // Box roof lip
    m.addBox(-0.64, 1.56, -1.50, 0.64, 1.64, 0.66, 16, [0.80, 0.82, 0.84, 2]);
    // Blue stripe around box
    for (const sx of [-1, 1]) {
      sideStrip(m, sx, sx * 0.626, 0.86, 1.02, -1.46, 0.62, S);
    }
    m.addBox(-0.60, 0.86, 0.635, 0.60, 1.02, 0.652, 16, S);

    // Roll-up rear door with horizontal ridges
    m.addBox(-0.52, 0.42, -1.505, 0.52, 1.50, -1.475, 16, FLEET.rollup);
    for (let i = 0; i < 8; i++) {
      const y = 0.50 + i * 0.12;
      m.addBox(-0.50, y, -1.522, 0.50, y + 0.028, -1.502, 16, FLEET.rollupDk);
    }
    // Door frame
    m.addBox(-0.56, 0.40, -1.51, -0.50, 1.54, -1.47, 16, PAL.alloy);
    m.addBox(0.50, 0.40, -1.51, 0.56, 1.54, -1.47, 16, PAL.alloy);
    m.addBox(-0.56, 1.48, -1.515, 0.56, 1.55, -1.47, 16, PAL.alloy);

    // Cab grille + bumper
    m.addBox(-0.22, 0.38, 1.395, 0.22, 0.56, 1.43, 16, PAL.grilleDark);
    for (const gy of [0.42, 0.47, 0.52]) {
      m.addBox(-0.20, gy - 0.008, 1.425, 0.20, gy + 0.008, 1.442, 16, PAL.chrome);
    }
    m.addBox(-0.58, 0.18, 1.38, 0.58, 0.34, 1.50, 16, PAL.bumper);
    m.addBox(-0.60, 0.20, -1.58, 0.60, 0.36, -1.46, 16, PAL.bumper);
    m.addBox(-0.11, 0.21, 1.495, 0.11, 0.30, 1.51, 16, PAL.plate);

    for (const sx of [-1, 1]) {
      const hx0 = Math.min(sx * 0.28, sx * 0.46), hx1 = Math.max(sx * 0.28, sx * 0.46);
      m.addBox(hx0, 0.40, 1.39, hx1, 0.54, 1.44, 17, PAL.headlight);
      const tx0 = Math.min(sx * 0.50, sx * 0.60), tx1 = Math.max(sx * 0.50, sx * 0.60);
      m.addBox(tx0, 0.42, -1.525, tx1, 0.62, -1.475, 17, PAL.taillight);
      // Marker lights on box top corners
      const mx0 = Math.min(sx * 0.50, sx * 0.60), mx1 = Math.max(sx * 0.50, sx * 0.60);
      m.addBox(mx0, 1.50, 0.62, mx1, 1.56, 0.665, 16, PAL.amber);
      m.addBox(mx0, 1.50, -1.50, mx1, 1.56, -1.455, 17, PAL.taillight);
      // Mirrors
      m.addBox(sx > 0 ? 0.52 : -0.70, 0.86, 0.92, sx > 0 ? 0.70 : -0.52, 1.04, 1.02, 16, PAL.black);
      // Cab door seam
      sideStrip(m, sx, sx * 0.555, 0.36, 0.72, 0.6725, 0.6875, PAL.black);
    }

    // Wheel wells
    for (const sx of [-1, 1]) {
      for (const wz of [wzF, wzR]) {
        const outer = wz === wzF ? 0.56 : 0.63;
        m.addBox(sx > 0 ? 0.30 : -0.42, 0.15, wz - 0.26, sx > 0 ? 0.42 : -0.30, 0.50, wz + 0.26, 16, PAL.wheelWell);
        addArchSM(m, sx, wz, cy, rWheel + 0.012, sx * (outer - 0.02), sx * (outer + 0.03), wz === wzF ? W : [0.78, 0.80, 0.82, 2], 5);
      }
    }

    addFourWheels(m, 0.50, rWheel, 0.078, [wzF, wzR], segs);
    return m.toResult();
  }

  globalScope.buildPickupSafeMax = buildPickupSafeMax;
  globalScope.buildBusSafeMax = buildBusSafeMax;
  globalScope.buildSedanSafeMax = buildSedanSafeMax;
  globalScope.buildDeliveryVanSafeMax = buildDeliveryVanSafeMax;
  globalScope.FleetModels = {
    buildPickupSafeMax,
    buildBusSafeMax,
    buildSedanSafeMax,
    buildDeliveryVanSafeMax,
  };
})(typeof window !== "undefined" ? window : globalThis);

"use strict";
// Safe Max (~900-1,300 tri) NYC street fleet for You Dropped The Ball (v130).
// Vertex format: 13 floats/vertex -> pos(3), norm(3), uv(2), mat(1), extra(4)
// Local origin: centered at (0, 0, 0), wheels resting on y = 0, facing +Z.
// Matches buildCabSafeMax() conventions in cab_models.js.

(function (globalScope) {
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
        m.addTri([xRimDish, cy, cz], d0, d1, 16, PAL.grilleDark, nOut, nOut, nOut);
        m.addTri([xHubOut, cy, cz], h0, h1, 16, PAL.chrome, nOut, nOut, nOut);
      } else {
        m.addQuad(o1, o0, r0, r1, 16, PAL.tire, nOut);
        m.addQuad(r1, r0, d0, d1, 16, PAL.alloy);
        m.addTri([xRimDish, cy, cz], d1, d0, 16, PAL.grilleDark, nOut, nOut, nOut);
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

  function buildSportsCarSafeMax(paint) {
    const m = new CabMeshBuilder();
    const P = paint ? [paint[0], paint[1], paint[2], 2] : SPORT.cobalt, T = paint ? [Math.min(1, paint[0]*1.18+0.03), Math.min(1, paint[1]*1.18+0.03), Math.min(1, paint[2]*1.18+0.03), 2] : SPORT.cobaltTrim, D = paint ? [paint[0]*0.68, paint[1]*0.68, paint[2]*0.68, 2] : SPORT.cobaltDeep;
    const segs = 12;
    const rWheel = 0.198;
    const wzF = 0.80, wzR = -0.78;
    const cy = wheelCenterY(rWheel, segs);

    // ---- Undercarriage + black rocker skirts ----
    m.addBox(-0.46, 0.07, -1.16, 0.46, 0.16, 1.12, 16, PAL.rubber);
    loftZ(m, [
      [-1.20, 0.50, 0.54, 0.14, 0.24],
      [-0.90, 0.54, 0.58, 0.13, 0.24],
      [ 0.00, 0.55, 0.59, 0.13, 0.23],
      [ 0.90, 0.54, 0.58, 0.13, 0.24],
      [ 1.18, 0.50, 0.54, 0.14, 0.25],
    ], 16, SPORT.skirt, true, true, true);

    // ---- Main painted body: wide stance, shoulders flare over the wheels ----
    // stations rear -> front: [z, xBottom, xTop, yBottom, yTop]
    loftZ(m, [
      [-1.22, 0.52, 0.50, 0.23, 0.56],
      [-1.05, 0.58, 0.60, 0.23, 0.60],
      [-0.78, 0.60, 0.64, 0.23, 0.62], // rear fender crown
      [-0.46, 0.58, 0.60, 0.23, 0.58],
      [-0.05, 0.57, 0.59, 0.23, 0.57],
      [ 0.42, 0.58, 0.60, 0.23, 0.57],
      [ 0.80, 0.60, 0.65, 0.23, 0.56], // front fender crown
      [ 1.06, 0.57, 0.58, 0.23, 0.445],
      [ 1.24, 0.50, 0.48, 0.22, 0.335], // nose drops into a lower, sleeker wedge
    ], 16, P, true, true, true);

    // ---- Aggressive wedge hood (cowl high, nose low) with a center power bulge ----
    // Hood is the top of the body from cowl z=0.42 forward; overlay a sloped hood skin.
    const hood = (x0, x1, yC, yN, col, lift) => {
      const zC = 0.40, zN = 1.235;
      m.addQuad(
        [x0, yN + lift, zN], [x1, yN + lift, zN],
        [x1, yC + lift, zC], [x0, yC + lift, zC],
        16, col
      );
    };
    // left & right hood panels, slightly crowned
    hood(-0.58, -0.075, 0.568, 0.338, P, 0.006);
    hood( 0.075,  0.58, 0.568, 0.338, P, 0.006);
    // center racing stripe down the hood
    hood(-0.075, 0.075, 0.568, 0.338, SPORT.stripe, 0.010);
    // thin silver pinstripes flanking the racing stripe
    hood(-0.092, -0.075, 0.568, 0.338, SPORT.stripeEdge, 0.009);
    hood( 0.075,  0.092, 0.568, 0.338, SPORT.stripeEdge, 0.009);
    // hood side shut lines
    m.addQuad([-0.50, 0.572, 0.40], [-0.46, 0.346, 1.20], [-0.445, 0.346, 1.20], [-0.485, 0.572, 0.40], 16, D);
    m.addQuad([ 0.485, 0.572, 0.40], [ 0.445, 0.346, 1.20], [ 0.46, 0.346, 1.20], [ 0.50, 0.572, 0.40], 16, D);

    // Hood vents (two dark NACA-style slots)
    for (const sx of [-1, 1]) {
      const a = sx * 0.20, b = sx * 0.34;
      const x0 = Math.min(a, b), x1 = Math.max(a, b);
      m.addQuad([x0, 0.530, 0.62], [x1, 0.530, 0.62], [x1, 0.478, 0.86], [x0, 0.478, 0.86], 16, SPORT.intake, [0, 1, 0]);
    }

    // ---- Front clip: recessed air dam / grille, splitter ----
    // Nose face is the loft front cap at z=1.24, y 0.24..0.40. Build bumper below/around it.
    m.addBox(-0.50, 0.16, 1.18, 0.50, 0.26, 1.28, 16, P);
    // Recessed dark intake
    m.addBox(-0.36, 0.175, 1.255, 0.36, 0.30, 1.275, 16, SPORT.intake);
    // Horizontal grille slats
    for (const gy of [0.205, 0.245]) {
      m.addBox(-0.34, gy - 0.007, 1.272, 0.34, gy + 0.007, 1.286, 16, PAL.alloy);
    }
    // Side intakes in the front bumper corners
    for (const sx of [-1, 1]) {
      const x0 = Math.min(sx * 0.38, sx * 0.50), x1 = Math.max(sx * 0.38, sx * 0.50);
      m.addBox(x0, 0.175, 1.25, x1, 0.30, 1.278, 16, SPORT.intake);
    }
    // Front splitter lip: thin black blade tucked under the air dam
    m.addBox(-0.56, 0.085, 1.18, 0.56, 0.125, 1.34, 16, PAL.black);
    m.addBox(-0.07, 0.124, 1.26, 0.07, 0.132, 1.335, 16, SPORT.stripe);
    // Front plate, NY gold, centered on the lower bumper
    m.addBox(-0.10, 0.128, 1.278, 0.10, 0.168, 1.292, 16, PAL.plate);

    // Sharp swept LED/projector lamps: narrow blades along the hood edge, framed by dark bezels.
    // Heights follow the lowered hood plane so the bezel stays a thin border under the lens.
    const hoodY = (z) => 0.568 + (z - 0.40) * ((0.338 - 0.568) / (1.235 - 0.40)) + 0.006;
    for (const sx of [-1, 1]) {
      const inner = sx * 0.400, outer = sx * 0.528;
      const zF = 1.205, zR = 0.905;
      const bez = 0.016;
      const yLens = (z) => hoodY(z) + 0.020;
      const yBez = (z) => hoodY(z) + 0.008;
      const lens = [
        [inner, yLens(zF), zF],
        [outer, yLens(zF - 0.018), zF - 0.018],
        [outer, yLens(zR), zR],
        [inner, yLens(zR + 0.022), zR + 0.022],
      ];
      const bezel = [
        [inner - sx * bez, yBez(zF + 0.012), zF + 0.012],
        [outer + sx * bez, yBez(zF - 0.030), zF - 0.030],
        [outer + sx * bez, yBez(zR - 0.016), zR - 0.016],
        [inner - sx * bez, yBez(zR + 0.034), zR + 0.034],
      ];
      if (sx > 0) {
        m.addQuad(bezel[0], bezel[1], bezel[2], bezel[3], 16, SPORT.intake, [0, 1, 0]);
        m.addQuad(lens[0], lens[1], lens[2], lens[3], 17, PAL.headlight, [0, 1, 0]);
      } else {
        m.addQuad(bezel[1], bezel[0], bezel[3], bezel[2], 16, SPORT.intake, [0, 1, 0]);
        m.addQuad(lens[1], lens[0], lens[3], lens[2], 17, PAL.headlight, [0, 1, 0]);
      }
    }

    // ---- Greenhouse: steeply raked windshield, low fastback ----
    // Glass cabin loft. Base belt, roof.
    // Windshield base z ≈ 0.40 y ≈ 0.57; windshield header z ≈ -0.06 y ≈ 0.90
    // Roof z -0.06 .. -0.30
    // Fastback rear glass down to deck z ≈ -0.86 y ≈ 0.60
    const glassBase = [
      // rear deck edge, sides, front cowl — build as frustum-like cabin
    ];
    void glassBase;
    // Cabin glass volume
    // bottom ring
    const gb = {
      fl: [-0.52, 0.565, 0.40], fr: [0.52, 0.565, 0.40],
      rl: [-0.50, 0.575, -0.86], rr: [0.50, 0.575, -0.86],
    };
    // roof ring
    const gt = {
      fl: [-0.38, 0.895, -0.04], fr: [0.38, 0.895, -0.04],
      rl: [-0.37, 0.905, -0.30], rr: [0.37, 0.905, -0.30],
    };
    // windshield
    m.addQuad(gb.fl, gb.fr, gt.fr, gt.fl, 16, PAL.glass);
    // rear fastback glass
    m.addQuad(gb.rr, gb.rl, gt.rl, gt.rr, 16, PAL.glassDark);
    // side glass left
    m.addQuad(gb.rl, gb.fl, gt.fl, gt.rl, 16, PAL.glass);
    // side glass right
    m.addQuad(gb.fr, gb.rr, gt.rr, gt.fr, 16, PAL.glass);

    // Painted roof
    m.addQuad(gt.fl, gt.fr, gt.rr, gt.rl, 16, P, [0, 1, 0]);
    // roof racing stripe
    m.addQuad([-0.075, 0.912, -0.03], [0.075, 0.912, -0.03], [0.075, 0.918, -0.31], [-0.075, 0.918, -0.31], 16, SPORT.stripe, [0, 1, 0]);

    // A-pillars, C-pillars (fastback)
    for (const sx of [-1, 1]) {
      m.addStrut([sx * 0.515, 0.57, 0.39], [sx * 0.385, 0.90, -0.03], 0.046, 0.040, 16, P);
      m.addStrut([sx * 0.50, 0.58, -0.84], [sx * 0.375, 0.905, -0.30], 0.070, 0.046, 16, P);
      // roof side rail
      m.addStrut([sx * 0.385, 0.90, -0.03], [sx * 0.375, 0.905, -0.31], 0.040, 0.036, 16, P);
    }

    // Rear glass louvers (horizontal slats across the fastback)
    for (let i = 0; i < 4; i++) {
      const t = 0.18 + i * 0.18;
      const z = -0.30 + (-0.86 - -0.30) * t;
      const y = 0.905 + (0.575 - 0.905) * t;
      const hwL = 0.37 + (0.50 - 0.37) * t;
      m.addQuad([-hwL + 0.05, y + 0.028, z + 0.012], [hwL - 0.05, y + 0.028, z + 0.012], [hwL - 0.05, y + 0.012, z - 0.028], [-hwL + 0.05, y + 0.012, z - 0.028], 16, SPORT.intake, [0, 0.7, -0.7]);
    }

    // ---- Rear deck + racing stripe continuation ----
    // Deck from fastback base z=-0.86 to tail z=-1.22
    m.addQuad([-0.50, 0.585, -0.86], [0.50, 0.585, -0.86], [0.48, 0.555, -1.22], [-0.48, 0.555, -1.22], 16, P, [0, 1, 0]);
    m.addQuad([-0.07, 0.592, -0.86], [0.07, 0.592, -0.86], [0.07, 0.562, -1.20], [-0.07, 0.562, -1.20], 16, SPORT.stripe, [0, 1, 0]);

    // Raised rear wing: taller blade on two short struts, with crisp upright endplates
    m.addBox(-0.285, 0.548, -1.235, -0.245, 0.715, -1.175, 16, SPORT.skirt);
    m.addBox( 0.245, 0.548, -1.235,  0.285, 0.715, -1.175, 16, SPORT.skirt);
    m.addBox(-0.545, 0.705, -1.325, 0.545, 0.752, -1.155, 16, P);
    m.addBox(-0.545, 0.748, -1.318, 0.545, 0.762, -1.162, 16, D);
    // crisp endplates rising above the wing blade
    m.addBox(-0.575, 0.655, -1.345, -0.530, 0.835, -1.135, 16, SPORT.skirt);
    m.addBox( 0.530, 0.655, -1.345,  0.575, 0.835, -1.135, 16, SPORT.skirt);
    // stripe on wing
    m.addBox(-0.07, 0.762, -1.312, 0.07, 0.774, -1.168, 16, SPORT.stripe);

    // Rear bumper + diffuser
    m.addBox(-0.54, 0.16, -1.30, 0.54, 0.34, -1.20, 16, SPORT.skirt);
    m.addBox(-0.50, 0.08, -1.32, 0.50, 0.17, -1.18, 16, SPORT.splitter);
    // diffuser fins
    for (const fx of [-0.36, -0.18, 0.0, 0.18, 0.36]) {
      m.addBox(fx - 0.012, 0.07, -1.34, fx + 0.012, 0.20, -1.20, 16, PAL.black);
    }
    // dual metallic exhaust tips
    for (const sx of [-1, 1]) {
      m.addCylinderAxis([sx * 0.28, 0.20, -1.26], [sx * 0.28, 0.20, -1.36], 0.038, 0.042, 8, 16, PAL.chrome, true, false, true);
      m.addCylinderAxis([sx * 0.28, 0.20, -1.345], [sx * 0.28, 0.20, -1.362], 0.028, 0.028, 8, 16, PAL.grilleDark, true, false, true);
    }
    // rear plate
    m.addBox(-0.10, 0.36, -1.305, 0.10, 0.45, -1.292, 16, PAL.plate);

    // Wrap-around red taillights: full-width bar + side returns
    m.addBox(-0.46, 0.46, -1.245, 0.46, 0.525, -1.215, 17, PAL.taillight);
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.50 : -0.62, x1 = sx > 0 ? 0.62 : -0.50;
      m.addBox(x0, 0.46, -1.22, x1, 0.525, -1.02, 17, PAL.taillight);
    }

    // ---- Side details: intakes, skirts already dark, mirrors, door seams, handles ----
    for (const sx of [-1, 1]) {
      // side air intake behind the door, ahead of rear wheel
      const ix = sx * 0.605;
      if (sx > 0) {
        m.addQuad([ix, 0.32, -0.18], [ix, 0.32, -0.46], [ix, 0.50, -0.42], [ix, 0.50, -0.16], 16, SPORT.intake, [1, 0, 0]);
        m.addQuad([ix + 0.012, 0.34, -0.20], [ix + 0.012, 0.34, -0.44], [ix + 0.012, 0.40, -0.42], [ix + 0.012, 0.40, -0.19], 16, PAL.alloy, [1, 0, 0]);
      } else {
        m.addQuad([ix, 0.32, -0.46], [ix, 0.32, -0.18], [ix, 0.50, -0.16], [ix, 0.50, -0.42], 16, SPORT.intake, [-1, 0, 0]);
        m.addQuad([ix - 0.012, 0.34, -0.44], [ix - 0.012, 0.34, -0.20], [ix - 0.012, 0.40, -0.19], [ix - 0.012, 0.40, -0.42], 16, PAL.alloy, [-1, 0, 0]);
      }
      // door seam
      sideStrip(m, sx, sx * 0.602, 0.26, 0.55, 0.383, 0.397, PAL.black);
      sideStrip(m, sx, sx * 0.602, 0.26, 0.55, -0.10, -0.086, PAL.black);
      // door handle
      const hx0 = sx > 0 ? 0.595 : -0.625, hx1 = sx > 0 ? 0.625 : -0.595;
      m.addBox(hx0, 0.50, 0.02, hx1, 0.528, 0.12, 16, PAL.chrome);
      // sleek side mirror on a short stalk
      const mx0 = sx > 0 ? 0.58 : -0.74, mx1 = sx > 0 ? 0.74 : -0.58;
      m.addBox(sx > 0 ? 0.56 : -0.62, 0.575, 0.26, sx > 0 ? 0.62 : -0.56, 0.60, 0.32, 16, SPORT.skirt);
      m.addBox(mx0, 0.575, 0.22, mx1, 0.655, 0.34, 16, P);
      const gx0 = sx > 0 ? 0.60 : -0.735, gx1 = sx > 0 ? 0.735 : -0.60;
      m.addBox(gx0, 0.59, 0.215, gx1, 0.642, 0.232, 16, PAL.mirrorFace);
      // lower side stripe accent along rocker? skip
    }

    // ---- Wheel arches: sculpted wide fenders ----
    for (const sx of [-1, 1]) {
      for (const wz of [wzF, wzR]) {
        // Front wells sit under the lowered nose; keep their lid below the hood skin.
        const wellTop = (wz > 0) ? 0.30 : 0.46;
        m.addBox(sx > 0 ? 0.32 : -0.44, 0.14, wz - 0.26, sx > 0 ? 0.44 : -0.32, wellTop, wz + 0.26, 16, PAL.wheelWell);
        addArchSM(m, sx, wz, cy, rWheel + 0.018, sx * 0.635, sx * 0.675, T, 5);
      }
    }

    // Low-profile 12-sided tires, wider, larger alloy face
    addFourWheels(m, 0.575, rWheel, 0.092, [wzF, wzR], segs);
    addSportSpokes(m, 0.575, rWheel, 0.092, [wzF, wzR], segs);

    return m.toResult();
  }

  globalScope.buildSportsCarSafeMax = buildSportsCarSafeMax;
  globalScope.SportsCarModel = { buildSportsCarSafeMax };
})(typeof window !== "undefined" ? window : globalThis);


"use strict";
// Safe Max Batch 1 (5 new street vehicles) for You Dropped The Ball (v130): truck towing a boat, fire truck, ice cream truck, muscle car, ambulance.
// Vertex format: 13 floats/vertex -> pos(3), norm(3), uv(2), mat(1), extra(4)
// Local origin: centered at (0, 0, 0), wheels resting on y = 0, facing +Z.
// Matches buildCabSafeMax() conventions in cab_models.js.

(function (globalScope) {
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
        m.addTri([xRimDish, cy, cz], d0, d1, 16, PAL.grilleDark, nOut, nOut, nOut);
        m.addTri([xHubOut, cy, cz], h0, h1, 16, PAL.chrome, nOut, nOut, nOut);
      } else {
        m.addQuad(o1, o0, r0, r1, 16, PAL.tire, nOut);
        m.addQuad(r1, r0, d0, d1, 16, PAL.alloy);
        m.addTri([xRimDish, cy, cz], d1, d0, 16, PAL.grilleDark, nOut, nOut, nOut);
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
  function buildTruckBoatSafeMax(paint) {
    const m = new CabMeshBuilder();
    const P = paintOf(paint, B1.navy);
    const T = tint(P, 1.25, 0.04);
    const D = tint(P, 0.68);
    const segs = 10;
    const rW = 0.25;
    const wzF = 2.22, wzR = 0.98;
    const cy = wheelCenterY(rW, segs);

    // ---------------- PICKUP ----------------
    // Frame rails + undercarriage
    addBoxNoBot(m, -0.36, 0.14, 0.30, 0.36, 0.30, 2.80, 16, PAL.rubber);
    addBoxNoBot(m, -0.30, 0.10, 0.34, -0.22, 0.26, 2.70, 16, PAL.black);
    addBoxNoBot(m,  0.22, 0.10, 0.34,  0.30, 0.26, 2.70, 16, PAL.black);

    // Lower body: front clip + crew cab rocker
    addBoxNoBot(m, -0.56, 0.32, 0.92, 0.56, 0.66, 2.78, 16, P);
    // Hood: cowl high, nose lower, slight crown
    m.addFrustum(-0.56, 0.56, 2.06, 2.80, 0.66, -0.53, 0.53, 2.06, 2.80, 0.66, 16, P, true, true);
    m.addQuad([-0.53, 0.84, 2.06], [0.53, 0.84, 2.06], [0.50, 0.72, 2.80], [-0.50, 0.72, 2.80], 16, P);
    m.addQuad([-0.56, 0.66, 2.80], [0.56, 0.66, 2.80], [0.50, 0.72, 2.80], [-0.50, 0.72, 2.80], 16, P);
    m.addQuad([0.56, 0.66, 2.06], [0.56, 0.66, 2.80], [0.50, 0.72, 2.80], [0.53, 0.84, 2.06], 16, P);
    m.addQuad([-0.56, 0.66, 2.80], [-0.56, 0.66, 2.06], [-0.53, 0.84, 2.06], [-0.50, 0.72, 2.80], 16, P);
    // hood power bulge
    m.addQuad([-0.16, 0.845, 2.08], [0.16, 0.845, 2.08], [0.14, 0.735, 2.74], [-0.14, 0.735, 2.74], 16, T, [0, 1, 0]);

    // Crew cab greenhouse
    m.addFrustum(-0.50, 0.50, 0.98, 2.04, 0.66, -0.45, 0.45, 1.04, 1.84, 1.30, 16, PAL.glass, true, true);
    // roof
    m.addFrustum(-0.46, 0.46, 1.02, 1.86, 1.29, -0.42, 0.42, 1.06, 1.80, 1.36, 16, P, false, false);
    for (const sx of [-1, 1]) {
      m.addStrut([sx * 0.505, 0.67, 2.03], [sx * 0.455, 1.29, 1.835], 0.055, 0.05, 16, P); // A pillar
      m.addStrut([sx * 0.505, 0.67, 0.99], [sx * 0.455, 1.29, 1.045], 0.06, 0.05, 16, P);  // C pillar
      m.addStrut([sx * 0.505, 0.67, 1.50], [sx * 0.455, 1.29, 1.47], 0.045, 0.04, 16, P);  // B pillar
      // painted lower door band already body; door seams + handles (front & rear doors)
      sideStrip(m, sx, sx * 0.565, 0.36, 0.66, 1.47, 1.485, PAL.black);
      sideStrip(m, sx, sx * 0.565, 0.36, 0.66, 1.00, 1.015, PAL.black);
      sideStrip(m, sx, sx * 0.565, 0.36, 0.66, 1.98, 1.995, PAL.black);
      const hx0 = sx > 0 ? 0.56 : -0.60, hx1 = sx > 0 ? 0.60 : -0.56;
      sideStrip(m, sx, sx * 0.59, 0.60, 0.635, 1.56, 1.68, PAL.chrome);
      sideStrip(m, sx, sx * 0.59, 0.60, 0.635, 1.08, 1.20, PAL.chrome);
      // tow mirrors on long arms
      addBoxNoBot(m, sx > 0 ? 0.54 : -0.70, 0.86, 1.86, sx > 0 ? 0.70 : -0.54, 0.90, 1.92, 16, PAL.black);
      addBoxNoBot(m, sx > 0 ? 0.66 : -0.76, 0.78, 1.82, sx > 0 ? 0.76 : -0.66, 1.02, 1.94, 16, PAL.black);
      m.addQuad([sx > 0 ? 0.672 : -0.752, 0.80, 1.810], [sx > 0 ? 0.752 : -0.672, 0.80, 1.810], [sx > 0 ? 0.752 : -0.672, 1.00, 1.810], [sx > 0 ? 0.672 : -0.752, 1.00, 1.810], 16, PAL.mirrorFace, [0, 0, -1]);
      // running board
      addBoxNoBot(m, sx > 0 ? 0.56 : -0.68, 0.26, 1.00, sx > 0 ? 0.68 : -0.56, 0.31, 2.02, 16, PAL.chrome);
    }
    // cab back panel (painted) behind rear glass
    addBoxNoBot(m, -0.50, 0.66, 0.92, 0.50, 1.30, 0.985, 16, P);
    addBoxNoBot(m, -0.34, 0.86, 0.905, 0.34, 1.20, 0.922, 16, PAL.glassDark);

    // Roof marker lights (5 amber, heavy-duty)
    for (const mx of [-0.32, -0.16, 0.0, 0.16, 0.32]) {
      m.addQuad([mx - 0.04, 1.42, 1.74], [mx + 0.04, 1.42, 1.74], [mx + 0.04, 1.42, 1.66], [mx - 0.04, 1.42, 1.66], 16, PAL.amber, [0, 1, 0]);
      m.addQuad([mx - 0.04, 1.36, 1.74], [mx + 0.04, 1.36, 1.74], [mx + 0.04, 1.42, 1.74], [mx - 0.04, 1.42, 1.74], 16, PAL.amber, [0, 0, 1]);
      m.addQuad([mx - 0.03, 1.37, 1.752], [mx + 0.03, 1.37, 1.752], [mx + 0.03, 1.41, 1.752], [mx - 0.03, 1.41, 1.752], 17, B1.lightAmber, [0, 0, 1]);
    }

    // Front clip: chrome bumper, grille, swept headlights
    addBoxNoBot(m, -0.60, 0.22, 2.78, 0.60, 0.40, 2.96, 16, PAL.chrome);
    addBoxNoBot(m, -0.52, 0.17, 2.80, 0.52, 0.23, 2.92, 16, PAL.rubber);
    addBoxNoBot(m, -0.30, 0.42, 2.79, 0.30, 0.68, 2.83, 16, PAL.grilleDark);
    for (const gx of [-0.22, -0.11, 0.0, 0.11, 0.22]) {
      m.addQuad([gx - 0.014, 0.435, 2.852], [gx + 0.014, 0.435, 2.852], [gx + 0.014, 0.665, 2.852], [gx - 0.014, 0.665, 2.852], 16, PAL.chrome, [0, 0, 1]);
    }
    addBoxNoBot(m, -0.32, 0.675, 2.785, 0.32, 0.705, 2.845, 16, PAL.chrome);
    m.addQuad([-0.11, 0.25, 2.972], [0.11, 0.25, 2.972], [0.11, 0.35, 2.972], [-0.11, 0.35, 2.972], 16, PAL.plate, [0, 0, 1]);
    for (const sx of [-1, 1]) {
      const x0 = Math.min(sx * 0.33, sx * 0.53), x1 = Math.max(sx * 0.33, sx * 0.53);
      // swept headlight: bezel + lens, slightly taller at outer edge
      addBoxNoBot(m, x0, 0.44, 2.785, x1, 0.66, 2.835, 16, PAL.black);
      const ix0 = Math.min(sx * 0.345, sx * 0.515), ix1 = Math.max(sx * 0.345, sx * 0.515);
      addBoxNoBot(m, ix0, 0.455, 2.83, ix1, 0.645, 2.85, 17, PAL.headlight);
      // fog lamps in bumper
      const fx0 = Math.min(sx * 0.36, sx * 0.48), fx1 = Math.max(sx * 0.36, sx * 0.48);
      addBoxNoBot(m, fx0, 0.26, 2.955, fx1, 0.35, 2.972, 17, PAL.headlight);
    }

    // Open bed
    const bedZ0 = 0.34, bedZ1 = 0.92;
    const wallTop = 0.92, floorY = 0.48;
    addBoxNoBot(m, -0.56, 0.32, bedZ0, 0.56, 0.40, bedZ1, 16, P);
    addBoxNoBot(m,  0.48, 0.34, bedZ0, 0.575, wallTop, bedZ1, 16, P);
    addBoxNoBot(m, -0.575, 0.34, bedZ0, -0.48, wallTop, bedZ1, 16, P);
    addBoxNoBot(m,  0.445, floorY, bedZ0 + 0.05, 0.485, wallTop - 0.03, bedZ1, 16, D);
    addBoxNoBot(m, -0.485, floorY, bedZ0 + 0.05, -0.445, wallTop - 0.03, bedZ1, 16, D);
    addBoxNoBot(m, -0.45, floorY - 0.03, bedZ0 + 0.05, 0.45, floorY, bedZ1, 16, FLEET.bedFloor);
    // tailgate
    addBoxNoBot(m, -0.56, 0.36, bedZ0 - 0.02, 0.56, wallTop - 0.02, bedZ0 + 0.05, 16, P);
    addBoxNoBot(m, -0.57, wallTop - 0.03, bedZ0 - 0.03, 0.57, wallTop + 0.015, bedZ0 + 0.06, 16, T);
    addBoxNoBot(m,  0.475, wallTop - 0.015, bedZ0, 0.585, wallTop + 0.02, bedZ1, 16, T);
    addBoxNoBot(m, -0.585, wallTop - 0.015, bedZ0, -0.475, wallTop + 0.02, bedZ1, 16, T);
    addBoxNoBot(m, -0.08, 0.74, bedZ0 - 0.045, 0.08, 0.785, bedZ0 - 0.018, 16, PAL.chrome);
    for (const sx of [-1, 1]) {
      const tx0 = Math.min(sx * 0.47, sx * 0.565), tx1 = Math.max(sx * 0.47, sx * 0.565);
      m.addQuad([tx1, 0.52, bedZ0 - 0.032], [tx0, 0.52, bedZ0 - 0.032], [tx0, 0.84, bedZ0 - 0.032], [tx1, 0.84, bedZ0 - 0.032], 17, PAL.taillight, [0, 0, -1]);
    }
    // rear bumper
    addBoxNoBot(m, -0.58, 0.20, 0.20, 0.58, 0.33, 0.33, 16, PAL.chrome);
    m.addQuad([0.11, 0.40, 0.304], [-0.11, 0.40, 0.304], [-0.11, 0.50, 0.304], [0.11, 0.50, 0.304], 16, PAL.plate, [0, 0, -1]);

    // Tow hitch: receiver under bumper, hitch bar, hitch ball
    addBoxNoBot(m, -0.06, 0.16, 0.22, 0.06, 0.26, 0.40, 16, PAL.black);
    addBoxNoBot(m, -0.035, 0.18, 0.06, 0.035, 0.24, 0.24, 16, B1.trailerDk);
    addBoxNoBot(m, -0.05, 0.235, 0.02, 0.05, 0.255, 0.10, 16, B1.trailerDk);
    m.addCylinderAxis([0, 0.25, 0.06], [0, 0.33, 0.06], 0.022, 0.022, 8, 16, PAL.chrome, false, false, false);
    m.addCylinderAxis([0, 0.33, 0.06], [0, 0.385, 0.06], 0.045, 0.040, 8, 16, PAL.chrome, true, false, true);

    // Wheel arches
    for (const sx of [-1, 1]) {
      for (const wz of [wzF, wzR]) {
        addBoxNoBot(m, sx > 0 ? 0.30 : -0.42, 0.16, wz - 0.30, sx > 0 ? 0.42 : -0.30, 0.52, wz + 0.30, 16, PAL.wheelWell);
        addArchSM(m, sx, wz, cy, rW + 0.02, sx * 0.555, sx * 0.60, T, 6);
      }
    }
    addWheelsAt(m, [-0.52, 0.52], [wzF, wzR], rW, 0.09, segs, 6);

    const truckVertCount = m.v.length;

    // ---------------- TRAILER ----------------
    // A-frame tongue: two rails from coupler back to trailer frame
    m.addStrut([0, 0.36, 0.06], [-0.40, 0.40, -0.62], 0.05, 0.05, 16, B1.trailer);
    m.addStrut([0, 0.36, 0.06], [ 0.40, 0.40, -0.62], 0.05, 0.05, 16, B1.trailer);
    // coupler socket sitting over the hitch ball
    addBoxNoBot(m, -0.06, 0.34, 0.00, 0.06, 0.43, 0.13, 16, B1.trailerDk);
    // winch post + winch at the tongue apex area
    addBoxNoBot(m, -0.035, 0.40, -0.50, 0.035, 0.86, -0.42, 16, B1.trailer);
    m.addCylinderX(0, 0.84, -0.46, 0.07, 0.07, 8, 16, PAL.chrome, false, true, true);
    addBoxNoBot(m, -0.05, 0.86, -0.62, 0.05, 0.90, -0.50, 16, B1.trailerDk); // bow stop pad
    // cross member
    addBoxNoBot(m, -0.42, 0.38, -0.66, 0.42, 0.44, -0.58, 16, B1.trailer);

    // Trailer frame rails + cross members
    const trZ0 = -2.78, trZ1 = -0.60;
    addBoxNoBot(m, -0.46, 0.36, trZ0, -0.38, 0.44, trZ1, 16, B1.trailer);
    addBoxNoBot(m,  0.38, 0.36, trZ0,  0.46, 0.44, trZ1, 16, B1.trailer);
    for (const cz of [-0.80, -1.30, -2.20, -2.72]) {
      addBoxNoBot(m, -0.40, 0.37, cz - 0.03, 0.40, 0.43, cz + 0.03, 16, B1.trailer);
    }
    // Bunk rails (carpeted boards) the hull rests on
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.16 : -0.30, x1 = sx > 0 ? 0.30 : -0.16;
      addBoxNoBot(m, x0, 0.44, -2.62, x1, 0.50, -0.70, 16, B1.teak);
      addBoxNoBot(m, x0 + 0.01, 0.50, -2.62, x1 - 0.01, 0.525, -0.70, 16, PAL.carpet);
    }
    // keel roller under the bow
    m.addCylinderX(0, 0.50, -0.66, 0.05, 0.10, 8, 16, PAL.rubber, true, true, true);

    // Tandem axle wheels + fenders
    const trR = 0.19, trSegs = 8;
    const tzA = -1.42, tzB = -1.92;
    const tcy = wheelCenterY(trR, trSegs);
    addWheelsAt(m, [-0.52, 0.52], [tzA, tzB], trR, 0.07, trSegs, 5);
    for (const sx of [-1, 1]) {
      // fender: flat top with sloped ends over both tandem wheels
      const x0 = sx > 0 ? 0.44 : -0.62, x1 = sx > 0 ? 0.62 : -0.44;
      const fTop = tcy + trR + 0.07;
      addBoxNoBot(m, x0, fTop - 0.035, tzB - 0.10, x1, fTop, tzA + 0.10, 16, B1.alum);
      m.addStrut([sx * 0.53, fTop - 0.02, tzA + 0.10], [sx * 0.53, tcy + 0.02, tzA + 0.30], 0.18, 0.035, 16, B1.alum);
      m.addStrut([sx * 0.53, fTop - 0.02, tzB - 0.10], [sx * 0.53, tcy + 0.02, tzB - 0.30], 0.18, 0.035, 16, B1.alum);
      // fender side skirt outer lip
      addBoxNoBot(m, sx > 0 ? 0.605 : -0.625, tcy + 0.02, tzB - 0.10, sx > 0 ? 0.625 : -0.605, fTop, tzA + 0.10, 16, B1.alumDk);
    }

    // Rear trailer crossbar with taillights + plate
    addBoxNoBot(m, -0.50, 0.34, trZ0 - 0.06, 0.50, 0.44, trZ0 + 0.02, 16, B1.trailerDk);
    for (const sx of [-1, 1]) {
      const x0 = Math.min(sx * 0.30, sx * 0.46), x1 = Math.max(sx * 0.30, sx * 0.46);
      m.addQuad([x1, 0.35, trZ0 - 0.077], [x0, 0.35, trZ0 - 0.077], [x0, 0.43, trZ0 - 0.077], [x1, 0.43, trZ0 - 0.077], 17, PAL.taillight, [0, 0, -1]);
      // guide poles at rear corners
      m.addCylinderAxis([sx * 0.50, 0.44, trZ0 - 0.02], [sx * 0.50, 1.05, trZ0 - 0.02], 0.015, 0.015, 6, 16, B1.alum, false, false, false);
      addBoxNoBot(m, sx * 0.50 - 0.03, 1.00, trZ0 - 0.05, sx * 0.50 + 0.03, 1.07, trZ0 + 0.01, 17, B1.lightAmber);
    }
    m.addQuad([0.10, 0.345, trZ0 - 0.08], [-0.10, 0.345, trZ0 - 0.08], [-0.10, 0.425, trZ0 - 0.08], [0.10, 0.425, trZ0 - 0.08], 16, PAL.plate, [0, 0, -1]);

    // ---------------- SPEEDBOAT ----------------
    // V-hull stations stern -> bow: [z, halfBeamDeck, halfBeamChine, yDeck, yChine, yKeel]
    const hs = [
      [-2.50, 0.44, 0.38, 0.98, 0.66, 0.52],
      [-1.90, 0.47, 0.41, 0.99, 0.64, 0.50],
      [-1.10, 0.47, 0.41, 1.00, 0.64, 0.50],
      [-0.40, 0.42, 0.35, 1.03, 0.68, 0.55],
      [ 0.10, 0.28, 0.21, 1.07, 0.76, 0.64],
      [ 0.42, 0.03, 0.02, 1.12, 0.92, 0.84],
    ];
    const hullCol = B1.hullWhite;
    for (let i = 0; i < hs.length - 1; i++) {
      const a = hs[i], b = hs[i + 1];
      for (const sx of [-1, 1]) {
        // topside: deck edge -> chine
        const dA = [sx * a[1], a[3], a[0]], cA = [sx * a[2], a[4], a[0]];
        const dB = [sx * b[1], b[3], b[0]], cB = [sx * b[2], b[4], b[0]];
        // bottom: chine -> keel
        const kA = [0, a[5], a[0]], kB = [0, b[5], b[0]];
        if (sx > 0) {
          m.addQuad(cA, cB, dB, dA, 16, hullCol);
          m.addQuad(kA, kB, cB, cA, 16, hullCol);
        } else {
          m.addQuad(dA, dB, cB, cA, 16, hullCol);
          m.addQuad(cA, cB, kB, kA, 16, hullCol);
        }
        // sheer stripe: navy band just below deck edge, red pinstripe under it
        const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
        const off = (p) => [p[0] + sx * 0.006, p[1], p[2]];
        const band = (t0, t1, col) => {
          const a0 = off(lerp(dA, cA, t0)), a1 = off(lerp(dA, cA, t1));
          const b0 = off(lerp(dB, cB, t0)), b1 = off(lerp(dB, cB, t1));
          if (sx > 0) m.addQuad(a1, b1, b0, a0, 16, col, [sx, 0.3, 0]);
          else m.addQuad(a0, b0, b1, a1, 16, col, [sx, 0.3, 0]);
        };
        band(0.10, 0.42, B1.hullNavy);
        band(0.46, 0.56, B1.hullRed);
        // deck edge rub rail
        const rA0 = off(lerp(dA, cA, 0.0)), rA1 = [rA0[0] + sx * 0.004, rA0[1] - 0.025, rA0[2]];
        const rB0 = off(lerp(dB, cB, 0.0)), rB1 = [rB0[0] + sx * 0.004, rB0[1] - 0.025, rB0[2]];
        if (sx > 0) m.addQuad([rA1[0] + sx * 0.006, rA1[1], rA1[2]], [rB1[0] + sx * 0.006, rB1[1], rB1[2]], [rB0[0] + sx * 0.006, rB0[1], rB0[2]], [rA0[0] + sx * 0.006, rA0[1], rA0[2]], 16, PAL.chrome, [sx, 0, 0]);
        else m.addQuad([rA0[0] + sx * 0.006, rA0[1], rA0[2]], [rB0[0] + sx * 0.006, rB0[1], rB0[2]], [rB1[0] + sx * 0.006, rB1[1], rB1[2]], [rA1[0] + sx * 0.006, rA1[1], rA1[2]], 16, PAL.chrome, [sx, 0, 0]);
      }
    }
    // transom (stern cap)
    {
      const s = hs[0];
      m.addQuad([s[1], s[3], s[0]], [-s[1], s[3], s[0]], [-s[2], s[4], s[0]], [s[2], s[4], s[0]], 16, hullCol, [0, 0, -1]);
      m.addTri([s[2], s[4], s[0]], [-s[2], s[4], s[0]], [0, s[5], s[0]], 16, hullCol, [0, 0, -1], [0, 0, -1], [0, 0, -1]);
      // transom navy panel + name plate
      m.addQuad([s[1] - 0.04, s[3] - 0.06, s[0] - 0.006], [-s[1] + 0.04, s[3] - 0.06, s[0] - 0.006], [-s[1] + 0.04, s[3] - 0.16, s[0] - 0.006], [s[1] - 0.04, s[3] - 0.16, s[0] - 0.006], 16, B1.hullNavy, [0, 0, -1]);
    }
    // deck: foredeck from bow to windshield, side decks, cockpit sole
    for (let i = 0; i < hs.length - 1; i++) {
      const a = hs[i], b = hs[i + 1];
      m.addQuad([-a[1], a[3], a[0]], [-b[1], b[3], b[0]], [b[1], b[3], b[0]], [a[1], a[3], a[0]], 16, B1.deck, [0, 1, 0]);
    }
    // cockpit opening: recessed sole between side decks (overlay darker well)
    addBoxNoBot(m, -0.34, 0.80, -2.40, 0.34, 0.83, -1.02, 16, PAL.carpet);
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.34 : -0.46, x1 = sx > 0 ? 0.46 : -0.34;
      addBoxNoBot(m, x0, 0.83, -2.40, x1, 0.985, -1.02, 16, hullCol); // inner cockpit wall
    }
    addBoxNoBot(m, -0.34, 0.83, -1.06, 0.34, 0.99, -1.02, 16, hullCol);
    // rear bench seat + two bucket seats
    addBoxNoBot(m, -0.32, 0.83, -2.38, 0.32, 0.98, -2.14, 16, B1.seatWhite);
    addBoxNoBot(m, -0.32, 0.98, -2.40, 0.32, 1.16, -2.32, 16, B1.seatWhite);
    m.addQuad([-0.32, 1.00, -2.308], [0.32, 1.00, -2.308], [0.32, 1.06, -2.308], [-0.32, 1.06, -2.308], 16, B1.hullNavy, [0, 0, 1]);
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.05 : -0.29, x1 = sx > 0 ? 0.29 : -0.05;
      addBoxNoBot(m, x0, 0.83, -1.78, x1, 0.96, -1.50, 16, B1.seatWhite);
      addBoxNoBot(m, x0, 0.96, -1.54, x1, 1.20, -1.47, 16, B1.seatWhite);
      m.addQuad([x0 + 0.02, 1.02, -1.460], [x1 - 0.02, 1.02, -1.460], [x1 - 0.02, 1.08, -1.460], [x0 + 0.02, 1.08, -1.460], 16, B1.hullNavy, [0, 0, 1]);
    }
    // helm console (starboard) with wheel
    addBoxNoBot(m, 0.05, 0.83, -1.40, 0.32, 1.12, -1.16, 16, hullCol);
    m.addQuad([0.07, 1.12, -1.17], [0.30, 1.12, -1.17], [0.30, 1.20, -1.30], [0.07, 1.20, -1.30], 16, PAL.dashDark);
    m.addTorus([0.185, 1.10, -1.40], [0, 0.25, -0.97], 0.075, 0.014, 8, 3, 16, PAL.black);

    // Wrap-around tinted windshield
    const wsY0 = 1.00, wsY1 = 1.30;
    m.addQuad([-0.30, wsY0, -0.92], [0.30, wsY0, -0.92], [0.26, wsY1, -1.06], [-0.26, wsY1, -1.06], 16, PAL.glass);
    for (const sx of [-1, 1]) {
      m.addQuad([sx * 0.30, wsY0, -0.92], [sx * 0.40, wsY0, -1.30], [sx * 0.36, wsY1 - 0.02, -1.34], [sx * 0.26, wsY1, -1.06], 16, PAL.glass);
      // windshield frame
      m.addStrut([sx * 0.30, wsY0, -0.915], [sx * 0.26, wsY1 + 0.01, -1.06], 0.025, 0.025, 16, PAL.chrome);
    }
    m.addStrut([-0.265, wsY1, -1.062], [0.265, wsY1, -1.062], 0.025, 0.025, 16, PAL.chrome);
    // bow rail (stainless)
    for (const sx of [-1, 1]) {
      m.addStrut([sx * 0.26, 1.07, 0.08], [sx * 0.40, 1.04, -0.50], 0.018, 0.018, 16, PAL.chrome);
      m.addCylinderAxis([sx * 0.26, 1.06, 0.08], [sx * 0.26, 1.14, 0.08], 0.012, 0.012, 5, 16, PAL.chrome, false, false, false);
      m.addCylinderAxis([sx * 0.40, 1.02, -0.50], [sx * 0.40, 1.12, -0.50], 0.012, 0.012, 5, 16, PAL.chrome, false, false, false);
    }
    m.addStrut([-0.26, 1.14, 0.08], [0.26, 1.14, 0.08], 0.018, 0.018, 16, PAL.chrome);
    // bow cleat
    m.addQuad([-0.05, 1.132, 0.26], [0.05, 1.132, 0.26], [0.05, 1.132, 0.20], [-0.05, 1.132, 0.20], 16, PAL.chrome, [0, 1, 0]);

    // Outboard motor on the transom
    const tz = hs[0][0];
    addBoxNoBot(m, -0.05, 0.86, tz - 0.10, 0.05, 1.00, tz - 0.01, 16, B1.motorBlk); // bracket
    // cowling
    m.addFrustum(-0.15, 0.15, tz - 0.40, tz - 0.10, 0.98, -0.13, 0.13, tz - 0.37, tz - 0.13, 1.30, 16, B1.motorBlk, false, false);
    addBoxNoBot(m, -0.155, 1.08, tz - 0.405, 0.155, 1.14, tz - 0.095, 16, B1.hullNavy); // accent band
    addBoxNoBot(m, -0.10, 1.30, tz - 0.34, 0.10, 1.32, tz - 0.16, 16, PAL.alloy); // top badge
    // midsection + lower unit
    addBoxNoBot(m, -0.08, 0.62, tz - 0.34, 0.08, 0.98, tz - 0.16, 16, B1.motorBlk);
    addBoxNoBot(m, -0.06, 0.30, tz - 0.36, 0.06, 0.62, tz - 0.14, 16, B1.motorBlk);
    addBoxNoBot(m, -0.07, 0.40, tz - 0.46, 0.07, 0.46, tz - 0.30, 16, B1.motorBlk); // anti-cavitation plate
    // propeller
    m.addCylinderAxis([0, 0.40, tz - 0.36], [0, 0.40, tz - 0.44], 0.035, 0.02, 8, 16, PAL.alloy, false, false, true);
    for (let k = 0; k < 3; k++) {
      const a = k * Math.PI * 2 / 3 + 0.4;
      const px = Math.cos(a), py = Math.sin(a);
      m.addStrut([px * 0.03, 0.40 + py * 0.03, tz - 0.41], [px * 0.12, 0.40 + py * 0.12, tz - 0.42], 0.05, 0.012, 16, PAL.alloy);
    }
    // stern tie-down straps to trailer
    for (const sx of [-1, 1]) {
      m.addStrut([sx * 0.40, 0.70, tz + 0.02], [sx * 0.44, 0.42, trZ0 - 0.02], 0.025, 0.01, 16, PAL.amber);
    }

    // Separate the boat/trailer from the truck: shift them rearward, keep the
    // coupler on the hitch ball, and compress the stern so total length stays ~6.1.
    for (let i = truckVertCount; i < m.v.length; i += 13) {
      let z = m.v[i + 2];
      const y = m.v[i + 1];
      const isCoupler = y < 0.47 && z > -0.04;
      if (!isCoupler) z -= 0.72;
      if (z < -1.55) z = -1.55 + (z + 1.55) * 0.74;
      m.v[i + 2] = z;
    }

    return recenterZ(m);
  }

  // =========================================================================
  // 2. NYC FIRE TRUCK — red cab-over pumper with roof ladder rack
  // =========================================================================
  function buildFireTruckSafeMax(paint) {
    const m = new CabMeshBuilder();
    const P = paintOf(paint, B1.fireRed);
    const T = tint(P, 1.18, 0.05);
    const D = tint(P, 0.70);
    const segs = 10;
    const rW = 0.29;
    const wzF = 1.18, wzR = -1.02;
    const cy = wheelCenterY(rW, segs);

    // chassis
    addBoxNoBot(m, -0.42, 0.14, -1.95, 0.42, 0.36, 1.90, 16, PAL.rubber);
    // body tub
    addBoxNoBot(m, -0.60, 0.36, -1.98, 0.60, 1.02, 1.96, 16, P);
    // cab-over upper cab
    addBoxNoBot(m, -0.58, 1.02, 0.62, 0.58, 1.78, 1.94, 16, P);
    // windshield (two panes) + side windows
    addBoxNoBot(m, -0.52, 1.18, 1.935, -0.02, 1.66, 1.955, 16, PAL.glass);
    addBoxNoBot(m,  0.02, 1.18, 1.935,  0.52, 1.66, 1.955, 16, PAL.glass);
    addBoxNoBot(m, -0.025, 1.16, 1.935, 0.025, 1.68, 1.958, 16, P);
    for (const sx of [-1, 1]) {
      sideStrip(m, sx, sx * 0.585, 1.16, 1.66, 0.78, 1.84, PAL.glass);
      sideStrip(m, sx, sx * 0.597, 1.16, 1.66, 1.28, 1.31, P); // window divider, 0.012 m proud of the side glass (0.585)
      // cab door seam + handle
      sideStrip(m, sx, sx * 0.604, 0.44, 1.70, 0.66, 0.675, D);
      sideStrip(m, sx, sx * 0.604, 0.44, 1.70, 1.86, 1.875, D);
      const hx0 = sx > 0 ? 0.60 : -0.63, hx1 = sx > 0 ? 0.63 : -0.60;
      addBoxNoBot(m, hx0, 0.98, 0.76, hx1, 1.02, 0.90, 16, PAL.chrome);
      // big mirrors
      addBoxNoBot(m, sx > 0 ? 0.58 : -0.74, 1.50, 1.80, sx > 0 ? 0.74 : -0.58, 1.54, 1.86, 16, PAL.black);
      addBoxNoBot(m, sx > 0 ? 0.70 : -0.80, 1.26, 1.76, sx > 0 ? 0.80 : -0.70, 1.66, 1.88, 16, PAL.black);
      addBoxNoBot(m, sx > 0 ? 0.712 : -0.792, 1.28, 1.752, sx > 0 ? 0.792 : -0.712, 1.64, 1.766, 16, PAL.mirrorFace);
      // cab steps — moved ahead of the front tire (front edge z ≈ 1.47) so the step no longer passes through the wheel
      addBoxNoBot(m, sx > 0 ? 0.58 : -0.66, 0.30, 1.54, sx > 0 ? 0.66 : -0.58, 0.36, 1.90, 16, PAL.chrome);
      // white reflective stripe along body — kept proud of the compartment shutters / pump panel (0.618) and their slats (0.630)
      sideStrip(m, sx, sx * 0.646, 0.86, 0.94, -1.96, 0.60, PAL.white);
      sideStrip(m, sx, sx * 0.584, 0.86, 0.94, 0.62, 1.92, PAL.white);
    }
    // cab roof
    addBoxNoBot(m, -0.59, 1.78, 0.60, 0.59, 1.84, 1.95, 16, T);

    // Roof emergency lightbar (red / white / red) across cab roof front
    addBoxNoBot(m, -0.46, 1.84, 1.62, 0.46, 1.88, 1.84, 16, PAL.black);
    addBoxNoBot(m, -0.44, 1.88, 1.64, -0.16, 2.00, 1.82, 17, B1.lightRed);
    addBoxNoBot(m, -0.14, 1.88, 1.64,  0.14, 2.00, 1.82, 17, B1.lightWhite);
    addBoxNoBot(m,  0.16, 1.88, 1.64,  0.44, 2.00, 1.82, 17, B1.lightRed);
    // rear warning lights on body corners
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.40 : -0.56, x1 = sx > 0 ? 0.56 : -0.40;
      addBoxNoBot(m, x0, 1.02, -1.96, x1, 1.14, -1.84, 17, B1.lightRed);
    }

    // Front: bold chrome bumper, vertical chrome grille, twin round headlights
    addBoxNoBot(m, -0.64, 0.22, 1.96, 0.64, 0.44, 2.12, 16, PAL.chrome);
    addBoxNoBot(m, -0.56, 0.17, 1.98, 0.56, 0.23, 2.08, 16, PAL.rubber);
    addBoxNoBot(m, -0.30, 0.48, 1.955, 0.30, 1.00, 1.985, 16, PAL.grilleDark);
    for (const gx of [-0.24, -0.16, -0.08, 0.0, 0.08, 0.16, 0.24]) {
      addBoxNoBot(m, gx - 0.014, 0.50, 1.98, gx + 0.014, 0.98, 2.005, 16, PAL.chrome);
    }
    addBoxNoBot(m, -0.32, 1.00, 1.95, 0.32, 1.05, 1.995, 16, PAL.chrome);
    addBoxNoBot(m, -0.11, 0.26, 2.115, 0.11, 0.37, 2.132, 16, PAL.plate);
    for (const sx of [-1, 1]) {
      const cx = sx * 0.44;
      addCylZ(m, cx, 0.80, 1.95, 2.00, 0.115, 12, PAL.chrome, false, false);
      addDiscZ(m, cx, 0.80, 2.002, 0.095, 12, 17, PAL.headlight, true);
      // amber turn signal below
      addBoxNoBot(m, cx - 0.08, 0.52, 1.955, cx + 0.08, 0.62, 1.985, 17, B1.lightAmber);
    }
    // front bumper hose connection caps
    for (const sx of [-1, 1]) {
      addCylZ(m, sx * 0.20, 0.33, 2.12, 2.15, 0.05, 8, PAL.alloy, true, false);
    }

    // Side equipment: roll-up compartment doors + pump panel gauges
    for (const sx of [-1, 1]) {
      // Shutters + pump panel sit 0.018 m proud of the red body skin (x ±0.600) on both sides.
      const xo = sx * 0.618;
      const doors = [[-1.90, -1.36], [-1.30, -0.62], [0.02, 0.54]];
      for (const [z0, z1] of doors) {
        sideStrip(m, sx, xo, 0.46, 0.98, z0, z1, B1.alum);
        // roll-up slats, 0.012 m proud of the shutter face
        for (let y = 0.52; y < 0.96; y += 0.075) {
          sideStrip(m, sx, sx * 0.630, y, y + 0.012, z0 + 0.02, z1 - 0.02, B1.alumDk);
        }
        // door frame, 0.008 m proud of the shutter face and behind the slats
        sideStrip(m, sx, sx * 0.626, 0.44, 0.47, z0 - 0.01, z1 + 0.01, PAL.chrome);
        sideStrip(m, sx, sx * 0.626, 0.97, 1.00, z0 - 0.01, z1 + 0.01, PAL.chrome);
      }
      // pump panel between rear wheels and compartments
      sideStrip(m, sx, xo, 0.46, 0.98, -0.56, -0.04, PAL.black);
      for (const gz of [-0.46, -0.30, -0.14]) {
        // gauge discs face sideways: build small boxes as gauge faces
        const gx0 = sx > 0 ? 0.604 : -0.614, gx1 = sx > 0 ? 0.614 : -0.604;
        sideStrip(m, sx, sx * 0.638, 0.80, 0.90, gz - 0.05, gz + 0.05, B1.gauge);
        sideStrip(m, sx, sx * 0.638, 0.62, 0.68, gz - 0.035, gz + 0.035, PAL.chrome);
      }
      // intake/discharge caps lower
      for (const gz of [-0.48, -0.16]) {
        const gx0 = sx > 0 ? 0.60 : -0.66, gx1 = sx > 0 ? 0.66 : -0.60;
        addBoxNoBot(m, gx0, 0.48, gz - 0.05, gx1, 0.58, gz + 0.05, 16, PAL.chrome);
      }
    }

    // Rear: hose bed with folded hose, rear step, taillights
    addBoxNoBot(m, -0.50, 1.02, -1.96, 0.50, 1.06, -0.10, 16, D); // body top deck behind cab
    addBoxNoBot(m, -0.42, 1.06, -1.92, 0.42, 1.10, -1.20, 16, PAL.black); // hose bed floor
    for (let i = 0; i < 6; i++) {
      const x = -0.36 + i * 0.13;
      m.addQuad([x, 1.20, -1.22], [x + 0.10, 1.20, -1.22], [x + 0.10, 1.20, -1.90], [x, 1.20, -1.90], 16, i % 2 ? B1.hose : tint(B1.hose, 0.85), [0, 1, 0]);
      m.addQuad([x + 0.10, 1.10, -1.90], [x + 0.10, 1.20, -1.90], [x, 1.20, -1.90], [x, 1.10, -1.90], 16, i % 2 ? B1.hose : tint(B1.hose, 0.85), [0, 0, -1]);
    }
    addBoxNoBot(m, -0.56, 0.30, -2.08, 0.56, 0.40, -1.98, 16, PAL.chrome); // rear step bumper
    addBoxNoBot(m, -0.50, 0.42, -1.99, 0.50, 0.98, -1.975, 16, D);
    // rear roll-up door
    addBoxNoBot(m, -0.36, 0.48, -1.995, 0.36, 0.94, -1.985, 16, B1.alum);
    for (let y = 0.54; y < 0.92; y += 0.075) m.addQuad([0.34, y, -2.002], [-0.34, y, -2.002], [-0.34, y + 0.012, -2.002], [0.34, y + 0.012, -2.002], 16, B1.alumDk, [0, 0, -1]);
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.40 : -0.54, x1 = sx > 0 ? 0.54 : -0.40;
      addBoxNoBot(m, x0, 0.56, -1.995, x1, 0.86, -1.98, 17, PAL.taillight);
    }
    addBoxNoBot(m, -0.10, 0.42, -2.0, 0.10, 0.50, -1.99, 16, PAL.plate);

    // Angled extendable ladder rack on top: rises from rear toward cab
    const lad = (zRear, yRear, zFront, yFront) => {};
    void lad;
    const zA = -1.86, yA = 1.22, zB = 0.52, yB = 1.62;
    for (const sx of [-1, 1]) {
      m.addStrut([sx * 0.24, yA, zA], [sx * 0.24, yB, zB], 0.055, 0.09, 16, B1.alumDk);
      // inner fly section rails
      m.addStrut([sx * 0.15, yA + 0.06, zA + 0.05], [sx * 0.15, yB + 0.06, zB - 0.05], 0.035, 0.05, 16, B1.alumDk);
      // support brackets
      addBoxNoBot(m, sx * 0.24 - 0.03, 1.06, zA + 0.10, sx * 0.24 + 0.03, yA, zA + 0.18, 16, PAL.black);
      addBoxNoBot(m, sx * 0.24 - 0.03, 1.06, zB - 0.20, sx * 0.24 + 0.03, yB - 0.02, zB - 0.12, 16, PAL.black);
    }
    const rungs = 11;
    for (let i = 0; i < rungs; i++) {
      const t = (i + 0.5) / rungs;
      const z = zA + (zB - zA) * t, y = yA + (yB - yA) * t + 0.035;
      m.addQuad([-0.22, y + 0.02, z + 0.02], [0.22, y + 0.02, z + 0.02], [0.22, y + 0.02, z - 0.02], [-0.22, y + 0.02, z - 0.02], 16, PAL.black, [0, 1, 0]);
    }
    // smaller roof ladder lying flat beside? skip to keep budget

    // Wheel arches
    for (const sx of [-1, 1]) {
      for (const wz of [wzF, wzR]) {
        // wheel-well liner outer face kept inboard of the tire inner face (0.455)
        addBoxNoBot(m, sx > 0 ? 0.32 : -0.445, 0.16, wz - 0.34, sx > 0 ? 0.445 : -0.32, 0.56, wz + 0.34, 16, PAL.wheelWell);
        addArchSM(m, sx, wz, cy, rW + 0.02, sx * 0.595, sx * 0.64, T, 6);
      }
    }
    addWheelsAt(m, [-0.55, 0.55], [wzF, wzR], rW, 0.095, segs, 6);
    // Open the side skins and rear compartment shutters around each tire on both sides.
    // The body side (x ±0.600) and shutter faces sit inside the tire X span (0.455..0.645),
    // so without this cut they slice through the wheels.
    clipFireTruckWheelOpenings(m, cy, rW + 0.022, [wzF, wzR]);
    return recenterZ(m);
  }

  function clipFireTruckWheelOpenings(m, cy, cutR, wzs) {
    const v = m.v;
    const out = [];
    const MAXE = 0.010;
    const lerp = (a, b, t) => a.map((c, i) => c + (b[i] - c) * t);
    const dist = (p, cz) => Math.hypot(p[1] - cy, p[2] - cz);
    const isArchTrim = (tri) => tri.every(p => Math.abs(p[9] - 0.9704) < 0.01 && Math.abs(p[10] - 0.1326) < 0.01 && Math.abs(p[11] - 0.1208) < 0.01);
    const isTireish = (tri) => tri.every(p => p[8] === 16 && Math.abs(p[9] - 0.07) < 1e-3 && Math.abs(p[10] - 0.075) < 1e-3);
    const sidePanel = (tri) => {
      const xs = tri.map(p => p[0]);
      if (Math.max(...xs) - Math.min(...xs) > 0.002) return 0;
      const x = (xs[0] + xs[1] + xs[2]) / 3;
      if (Math.abs(x) < 0.56 || Math.abs(x) > 0.66) return 0;
      const nx = (tri[0][3] + tri[1][3] + tri[2][3]) / 3;
      if (Math.abs(nx) < 0.7) return 0;
      return x > 0 ? 1 : -1;
    };
    const overlaps = (tri, cz) => {
      const ds = tri.map(p => dist(p, cz));
      if (ds.some(d => d < cutR - 1e-6)) return true;
      const cen = [0, 1, 2].map(k => (tri[0][k] + tri[1][k] + tri[2][k]) / 3);
      if (dist(cen, cz) < cutR) return true;
      for (let e = 0; e < 3; e++) {
        const a = tri[e], b = tri[(e + 1) % 3];
        const dy = b[1] - a[1], dz = b[2] - a[2];
        const len2 = dy * dy + dz * dz;
        let t = len2 > 1e-12 ? ((cy - a[1]) * dy + (cz - a[2]) * dz) / len2 : 0;
        t = Math.max(0, Math.min(1, t));
        if (Math.hypot(a[1] + dy * t - cy, a[2] + dz * t - cz) < cutR - 1e-6) return true;
      }
      return false;
    };
    const sub = (tri, depth, cz) => {
      if (!overlaps(tri, cz)) return [tri];
      const cen = [0, 1, 2].map(k => (tri[0][k] + tri[1][k] + tri[2][k]) / 3);
      const maxE = Math.max(
        Math.hypot(tri[0][1] - tri[1][1], tri[0][2] - tri[1][2]),
        Math.hypot(tri[1][1] - tri[2][1], tri[1][2] - tri[2][2]),
        Math.hypot(tri[2][1] - tri[0][1], tri[2][2] - tri[0][2])
      );
      if (maxE <= MAXE || depth > 14) return dist(cen, cz) < cutR ? [] : [tri];
      const m01 = lerp(tri[0], tri[1], 0.5), m12 = lerp(tri[1], tri[2], 0.5), m20 = lerp(tri[2], tri[0], 0.5);
      return [[tri[0], m01, m20], [m01, tri[1], m12], [m20, m12, tri[2]], [m01, m12, m20]].flatMap(t => sub(t, depth + 1, cz));
    };
    for (let i = 0; i < v.length; i += 39) {
      const tri = [0, 1, 2].map(k => v.slice(i + k * 13, i + k * 13 + 13));
      const side = sidePanel(tri);
      const wheelPart = tri.every(p => {
        const ax = Math.abs(p[0]);
        if (ax < 0.44 || ax > 0.66) return false;
        return wzs.some(wz => Math.hypot(p[1] - cy, p[2] - wz) <= (cutR - 0.022) + 0.012);
      });
      if (!side || isArchTrim(tri) || isTireish(tri) || wheelPart) {
        out.push(...tri[0], ...tri[1], ...tri[2]);
        continue;
      }
      let pieces = [tri];
      for (const wz of wzs) {
        const next = [];
        for (const piece of pieces) next.push(...sub(piece, 0, wz));
        pieces = next;
      }
      for (const piece of pieces) out.push(...piece[0], ...piece[1], ...piece[2]);
    }
    m.v = out;
    m.tris = out.length / 39;
  }

  // =========================================================================
  // 3. ICE CREAM TRUCK — pastel step-van, striped serving awning, roof soft-serve cone
  // =========================================================================
  function buildIceCreamTruckSafeMax(paint) {
    const m = new CabMeshBuilder();
    const P = paintOf(paint, B1.cream);
    const T = tint(P, 0.94);
    const segs = 12;
    const rW = 0.25;
    const wzF = 1.05, wzR = -0.95;
    const cy = wheelCenterY(rW, segs);

    addBoxNoBot(m, -0.42, 0.12, -1.70, 0.42, 0.32, 1.66, 16, PAL.rubber);
    // Step-van body with beveled roof shoulders
    addBoxNoBot(m, -0.60, 0.32, -1.74, 0.60, 1.46, 1.70, 16, P);
    // beveled roof: sloped shoulders up to flat roof
    m.addFrustum(-0.60, 0.60, -1.74, 1.70, 1.46, -0.48, 0.48, -1.66, 1.62, 1.62, 16, P, true, false);
    addBoxNoBot(m, -0.48, 1.60, -1.66, 0.48, 1.64, 1.62, 16, T);

    // Pink stripes wrapping the body
    for (const sx of [-1, 1]) {
      sideStrip(m, sx, sx * 0.604, 0.62, 0.74, -1.73, 1.69, B1.pink);
      sideStrip(m, sx, sx * 0.604, 0.52, 0.57, -1.73, 1.69, B1.pinkDeep);
    }
    addBoxNoBot(m, -0.60, 0.62, 1.70, 0.60, 0.74, 1.706, 16, B1.pink);
    addBoxNoBot(m, -0.60, 0.52, 1.70, 0.60, 0.57, 1.706, 16, B1.pinkDeep);
    addBoxNoBot(m, -0.60, 0.62, -1.746, 0.60, 0.74, -1.74, 16, B1.pink);

    // Windshield + cab side windows (step van: flat front, big glass)
    addBoxNoBot(m, -0.52, 1.02, 1.70, 0.52, 1.42, 1.715, 16, PAL.glass);
    addBoxNoBot(m, -0.015, 1.02, 1.70, 0.015, 1.42, 1.718, 16, P);
    for (const sx of [-1, 1]) {
      sideStrip(m, sx, sx * 0.604, 1.02, 1.40, 1.12, 1.64, PAL.glass);
      // cab door (driver / passenger) with handle
      sideStrip(m, sx, sx * 0.604, 0.40, 1.44, 0.62, 1.08, T);
      sideStrip(m, sx, sx * 0.606, 0.40, 1.44, 0.62, 0.632, B1.pinkDeep);
      sideStrip(m, sx, sx * 0.606, 0.40, 1.44, 1.068, 1.08, B1.pinkDeep);
      sideStrip(m, sx, sx * 0.606, 1.02, 1.38, 0.66, 1.04, PAL.glass);
      const hx0 = sx > 0 ? 0.604 : -0.624, hx1 = sx > 0 ? 0.624 : -0.604;
      addBoxNoBot(m, hx0, 0.90, 0.68, hx1, 0.93, 0.78, 16, PAL.chrome);
      // mirrors
      addBoxNoBot(m, sx > 0 ? 0.60 : -0.74, 1.30, 1.52, sx > 0 ? 0.74 : -0.60, 1.34, 1.58, 16, PAL.black);
      addBoxNoBot(m, sx > 0 ? 0.70 : -0.78, 1.14, 1.48, sx > 0 ? 0.78 : -0.70, 1.44, 1.60, 16, PAL.black);
    }

    // Serving window on +X flank with striped awning
    sideStrip(m, 1, 0.605, 0.92, 1.40, -1.30, -0.10, PAL.chrome); // frame
    sideStrip(m, 1, 0.608, 0.96, 1.36, -1.26, -0.14, PAL.glass);
    // sliding pane divider
    sideStrip(m, 1, 0.611, 0.96, 1.36, -0.72, -0.69, PAL.chrome);
    // serving ledge
    addBoxNoBot(m, 0.60, 0.88, -1.32, 0.76, 0.92, -0.08, 16, PAL.chrome);
    // awning: sloped canopy, alternating pink/white stripes
    const stripes = 8;
    for (let i = 0; i < stripes; i++) {
      const z0 = -1.36 + (1.36 - 0.04) * (i / stripes) * -1 * -1;
      const za = -1.36 + (i / stripes) * 1.32;
      const zb = -1.36 + ((i + 1) / stripes) * 1.32;
      void z0;
      const col = i % 2 ? PAL.white : B1.pink;
      m.addQuad([0.60, 1.50, zb], [0.60, 1.50, za], [0.92, 1.36, za], [0.92, 1.36, zb], 16, col);
      // scalloped valance
      m.addQuad([0.92, 1.36, zb], [0.92, 1.36, za], [0.92, 1.27, za], [0.92, 1.27, zb], 16, col, [1, 0, 0]);
    }
    // awning arms
    m.addStrut([0.61, 1.20, -1.34], [0.91, 1.35, -1.34], 0.02, 0.02, 16, PAL.chrome);
    m.addStrut([0.61, 1.20, -0.06], [0.91, 1.35, -0.06], 0.02, 0.02, 16, PAL.chrome);

    // Menu board decals on -X flank (and behind serving side lower)
    sideStrip(m, -1, -0.605, 0.84, 1.40, -1.40, -0.10, PAL.white);
    sideStrip(m, -1, -0.608, 1.30, 1.37, -1.34, -0.16, B1.pink);
    for (let r = 0; r < 4; r++) {
      const y = 0.92 + r * 0.09;
      sideStrip(m, -1, -0.609, y, y + 0.035, -1.32, -0.62, B1.navy);
      sideStrip(m, -1, -0.609, y, y + 0.035, -0.52, -0.20, B1.hullRed);
    }
    // small menu decal on +X behind the cab
    sideStrip(m, 1, 0.605, 0.84, 1.30, 0.10, 0.56, PAL.white);
    for (let r = 0; r < 3; r++) {
      const y = 0.90 + r * 0.11;
      sideStrip(m, 1, 0.608, y, y + 0.035, 0.14, 0.52, B1.pinkDeep);
    }

    // Front: chrome bumper, grille, round headlights
    addBoxNoBot(m, -0.62, 0.20, 1.70, 0.62, 0.36, 1.84, 16, PAL.chrome);
    addBoxNoBot(m, -0.26, 0.40, 1.70, 0.26, 0.58, 1.725, 16, PAL.grilleDark);
    for (const gy of [0.45, 0.50, 0.55]) addBoxNoBot(m, -0.24, gy - 0.008, 1.722, 0.24, gy + 0.008, 1.736, 16, PAL.chrome);
    addBoxNoBot(m, -0.11, 0.22, 1.835, 0.11, 0.32, 1.85, 16, PAL.plate);
    for (const sx of [-1, 1]) {
      addCylZ(m, sx * 0.44, 0.48, 1.70, 1.745, 0.09, 10, PAL.chrome, false, false);
      addDiscZ(m, sx * 0.44, 0.48, 1.747, 0.072, 10, 17, PAL.headlight, true);
    }
    // Rear doors + taillights
    addBoxNoBot(m, -0.50, 0.40, -1.755, -0.01, 1.40, -1.742, 16, T);
    addBoxNoBot(m,  0.01, 0.40, -1.755,  0.50, 1.40, -1.742, 16, T);
    addBoxNoBot(m, -0.40, 1.02, -1.762, -0.08, 1.32, -1.754, 16, PAL.glassDark);
    addBoxNoBot(m,  0.08, 1.02, -1.762,  0.40, 1.32, -1.754, 16, PAL.glassDark);
    addBoxNoBot(m, -0.58, 0.18, -1.84, 0.58, 0.32, -1.74, 16, PAL.chrome);
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.50 : -0.58, x1 = sx > 0 ? 0.58 : -0.50;
      addBoxNoBot(m, x0, 0.46, -1.756, x1, 0.72, -1.742, 17, PAL.taillight);
    }
    addBoxNoBot(m, -0.10, 0.42, -1.77, 0.10, 0.52, -1.756, 16, PAL.plate);

    // Giant soft-serve cone on the roof
    const coneBase = 1.64;
    m.addCylinderAxis([0, coneBase - 0.01, 0.10], [0, coneBase + 0.045, 0.10], 0.09, 0.08, 6, 16, PAL.chrome, false, true, true);
    m.addCylinderAxis([0, coneBase + 0.62, 0.10], [0, coneBase, 0.10], 0.26, 0.02, 8, 16, B1.cone, false, true, true);
    // waffle bands
    for (const [yy, rr] of [[0.18, 0.095], [0.36, 0.17], [0.52, 0.225]]) {
      m.addCylinderAxis([0, coneBase + yy - 0.012, 0.10], [0, coneBase + yy + 0.012, 0.10], rr + 0.006, rr + 0.006, 8, 16, B1.coneDk, false, false, false);
    }
    // soft serve swirl: stacked tapering tiers, slightly offset
    const tiers = [
      [0.60, 0.70, 0.27, 0.25, 0.00],
      [0.70, 0.82, 0.25, 0.20, 0.02],
      [0.82, 0.94, 0.20, 0.14, -0.015],
      [0.94, 1.06, 0.14, 0.07, 0.01],
      [1.06, 1.18, 0.07, 0.015, 0.0],
    ];
    tiers.forEach((t, i) => {
      const col = i % 2 ? B1.softPink : B1.softServe;
      m.addCylinderAxis([t[4], coneBase + t[0], 0.10], [t[4] * 0.5, coneBase + t[1], 0.10], t[2], t[3], 8, 16, col, false, false, i === tiers.length - 1);
    });
    // cherry on top
    m.addCylinderAxis([0, coneBase + 1.17, 0.10], [0, coneBase + 1.27, 0.10], 0.045, 0.05, 8, 16, B1.cherry, true, true, true);
    m.addCylinderAxis([0.0, coneBase + 1.26, 0.10], [0.03, coneBase + 1.34, 0.10], 0.01, 0.008, 5, 16, B1.teak, false, false, false);

    // Wheel arches
    for (const sx of [-1, 1]) {
      for (const wz of [wzF, wzR]) {
        addBoxNoBot(m, sx > 0 ? 0.32 : -0.46, 0.14, wz - 0.30, sx > 0 ? 0.46 : -0.32, 0.50, wz + 0.30, 16, PAL.wheelWell);
        addArchSM(m, sx, wz, cy, rW + 0.02, sx * 0.595, sx * 0.635, B1.pink, 6);
      }
    }
    addWheelsAt(m, [-0.55, 0.55], [wzF, wzR], rW, 0.085, segs, 5);
    return recenterZ(m);
  }

  // =========================================================================
  // 4. CLASSIC MUSCLE CAR — wide 70s fastback, hood scoop, quad round headlights
  // =========================================================================
  function buildMuscleCarSafeMax(paint) {
    const m = new CabMeshBuilder();
    const P = paintOf(paint, B1.crimson);
    const T = tint(P, 1.22, 0.04);
    const D = tint(P, 0.68);
    const segs = 12;
    const rW = 0.215;
    const wzF = 0.82, wzR = -0.80;
    const cy = wheelCenterY(rW, segs);

    m.addBox(-0.50, 0.07, -1.22, 0.50, 0.16, 1.20, 16, PAL.rubber);
    // wide body
    loftZ(m, [
      [-1.28, 0.56, 0.54, 0.16, 0.60],
      [-1.10, 0.62, 0.62, 0.15, 0.64],
      [-0.80, 0.64, 0.66, 0.15, 0.66],
      [-0.40, 0.62, 0.63, 0.15, 0.62],
      [ 0.10, 0.62, 0.63, 0.15, 0.61],
      [ 0.46, 0.63, 0.65, 0.15, 0.62],
      [ 0.82, 0.64, 0.67, 0.15, 0.62],
      [ 1.12, 0.62, 0.62, 0.15, 0.58],
      [ 1.28, 0.58, 0.56, 0.16, 0.54],
    ], 16, P, true, true, true);

    // twin racing stripes over hood, roof, deck
    const stripeTop = (z0, z1, y0, y1) => {
      for (const sx of [-1, 1]) {
        const a = sx * 0.07, b = sx * 0.17;
        const x0 = Math.min(a, b), x1 = Math.max(a, b);
        m.addQuad([x0, y1 + 0.008, z1], [x1, y1 + 0.008, z1], [x1, y0 + 0.008, z0], [x0, y0 + 0.008, z0], 16, PAL.white, [0, 1, 0]);
      }
    };

    // hood skin slightly proud
    m.addQuad([-0.60, 0.625, 0.46], [0.60, 0.625, 0.46], [0.55, 0.548, 1.27], [-0.55, 0.548, 1.27], 16, P);
    stripeTop(0.46, 1.26, 0.625, 0.55);

    // raised hood scoop / blower
    m.addFrustum(-0.17, 0.17, 0.62, 1.02, 0.60, -0.15, 0.15, 0.66, 1.06, 0.74, 16, D, true, false);
    m.addBox(-0.14, 0.66, 1.02, 0.14, 0.725, 1.075, 16, PAL.black); // scoop mouth
    m.addBox(-0.15, 0.735, 0.66, 0.15, 0.75, 1.04, 16, T);

    // Greenhouse: long hood, short fastback cabin
    const gb = { f: 0.44, r: -0.98, x: 0.56, y: 0.62 };
    const gt = { f: 0.02, r: -0.40, x: 0.44, y: 0.98 };
    m.addQuad([-gb.x, gb.y, gb.f], [gb.x, gb.y, gb.f], [gt.x, gt.y, gt.f], [-gt.x, gt.y, gt.f], 16, PAL.glass); // windshield
    m.addQuad([gb.x, gb.y, gb.r], [-gb.x, gb.y, gb.r], [-gt.x, gt.y, gt.r], [gt.x, gt.y, gt.r], 16, PAL.glassDark); // fastback
    m.addQuad([-gb.x, gb.y, gb.r], [-gb.x, gb.y, gb.f], [-gt.x, gt.y, gt.f], [-gt.x, gt.y, gt.r], 16, PAL.glass);
    m.addQuad([gb.x, gb.y, gb.f], [gb.x, gb.y, gb.r], [gt.x, gt.y, gt.r], [gt.x, gt.y, gt.f], 16, PAL.glass);
    m.addQuad([-gt.x, gt.y, gt.f], [gt.x, gt.y, gt.f], [gt.x, gt.y, gt.r], [-gt.x, gt.y, gt.r], 16, P, [0, 1, 0]);
    stripeTop(gt.f, gt.r, gt.y, gt.y);
    for (const sx of [-1, 1]) {
      m.addStrut([sx * 0.555, 0.625, 0.43], [sx * 0.445, 0.98, 0.02], 0.05, 0.045, 16, P);
      m.addStrut([sx * 0.555, 0.625, -0.96], [sx * 0.445, 0.98, -0.40], 0.09, 0.05, 16, P); // wide fastback sail panel
      m.addStrut([sx * 0.445, 0.98, 0.02], [sx * 0.445, 0.98, -0.40], 0.04, 0.035, 16, P);
      // side window divider
      m.addStrut([sx * 0.55, 0.63, -0.30], [sx * 0.445, 0.975, -0.28], 0.03, 0.025, 16, PAL.chrome);
    }
    // rear deck
    m.addQuad([-0.54, 0.625, -0.98], [0.54, 0.625, -0.98], [0.53, 0.605, -1.28], [-0.53, 0.605, -1.28], 16, P, [0, 1, 0]);
    stripeTop(-0.98, -1.27, 0.625, 0.607);
    // ducktail lip
    m.addBox(-0.54, 0.60, -1.31, 0.54, 0.65, -1.26, 16, D);

    // Front: dark grille, recessed quad round headlights, chrome bumper
    m.addBox(-0.56, 0.30, 1.275, 0.56, 0.52, 1.30, 16, PAL.grilleDark);
    for (const sx of [-1, 1]) {
      for (const off of [0.24, 0.42]) {
        const cx = sx * off;
        addCylZ(m, cx, 0.41, 1.29, 1.315, 0.078, 10, PAL.chrome, false, false);
        addDiscZ(m, cx, 0.41, 1.317, 0.062, 10, 17, PAL.headlight, true);
      }
    }
    m.addBox(-0.10, 0.36, 1.30, 0.10, 0.46, 1.312, 16, PAL.black);
    m.addBox(-0.62, 0.16, 1.26, 0.62, 0.28, 1.38, 16, PAL.chrome);
    m.addBox(-0.60, 0.12, 1.27, 0.60, 0.16, 1.34, 16, PAL.rubber);
    m.addBox(-0.10, 0.175, 1.375, 0.10, 0.255, 1.39, 16, PAL.plate);

    // Rear: chrome bumper, triple taillights each side, dual exhaust
    m.addBox(-0.62, 0.16, -1.40, 0.62, 0.28, -1.27, 16, PAL.chrome);
    m.addBox(-0.50, 0.40, -1.295, 0.50, 0.54, -1.278, 16, PAL.black);
    for (const sx of [-1, 1]) {
      for (const off of [0.18, 0.31, 0.44]) {
        const x0 = Math.min(sx * (off - 0.05), sx * (off + 0.05)), x1 = Math.max(sx * (off - 0.05), sx * (off + 0.05));
        m.addBox(x0, 0.415, -1.302, x1, 0.525, -1.292, 17, PAL.taillight);
      }
    }
    m.addBox(-0.10, 0.30, -1.30, 0.10, 0.39, -1.29, 16, PAL.plate);
    for (const sx of [-1, 1]) {
      m.addCylinderAxis([sx * 0.34, 0.14, -1.30], [sx * 0.34, 0.14, -1.42], 0.036, 0.040, 8, 16, PAL.chrome, true, false, true);
      m.addCylinderAxis([sx * 0.34, 0.14, -1.405], [sx * 0.34, 0.14, -1.422], 0.026, 0.026, 8, 16, PAL.grilleDark, true, false, true);
    }

    // sides: chrome rocker trim, door seams, handles, mirrors, side scoops
    for (const sx of [-1, 1]) {
      sideStrip(m, sx, sx * 0.632, 0.17, 0.21, -1.10, 1.10, PAL.chrome);
      sideStrip(m, sx, sx * 0.642, 0.24, 0.60, 0.424, 0.436, D);
      sideStrip(m, sx, sx * 0.642, 0.24, 0.60, -0.62, -0.608, D);
      const hx0 = sx > 0 ? 0.635 : -0.665, hx1 = sx > 0 ? 0.665 : -0.635;
      m.addBox(hx0, 0.54, -0.50, hx1, 0.568, -0.38, 16, PAL.chrome);
      // side scoop ahead of rear wheel
      sideStrip(m, sx, sx * 0.648, 0.34, 0.48, -0.66, -0.40, PAL.black);
      // mirror
      m.addBox(sx > 0 ? 0.60 : -0.66, 0.63, 0.30, sx > 0 ? 0.66 : -0.60, 0.66, 0.36, 16, PAL.chrome);
      m.addBox(sx > 0 ? 0.64 : -0.78, 0.62, 0.26, sx > 0 ? 0.78 : -0.64, 0.71, 0.38, 16, PAL.chrome);
      m.addBox(sx > 0 ? 0.65 : -0.775, 0.635, 0.255, sx > 0 ? 0.775 : -0.65, 0.695, 0.268, 16, PAL.mirrorFace);
      // fender badges
      sideStrip(m, sx, sx * 0.652, 0.46, 0.52, 0.56, 0.70, PAL.chrome);
    }

    // wheel arches
    for (const sx of [-1, 1]) {
      for (const wz of [wzF, wzR]) {
        m.addBox(sx > 0 ? 0.34 : -0.48, 0.12, wz - 0.28, sx > 0 ? 0.48 : -0.34, 0.46, wz + 0.28, 16, PAL.wheelWell);
        addArchSM(m, sx, wz, cy, rW + 0.02, sx * 0.655, sx * 0.70, T, 6);
      }
    }
    // wider rear tires
    addWheelsAt(m, [-0.60, 0.60], [wzF], rW, 0.085, segs, 5);
    addWheelsAt(m, [-0.60, 0.60], [wzR], rW + 0.01, 0.11, segs, 5);
    return recenterZ(m);
  }

  // =========================================================================
  // 5. NYC AMBULANCE — white van cab + modular rescue box, red/orange stripe
  // =========================================================================
  function buildAmbulanceSafeMax(paint) {
    const m = new CabMeshBuilder();
    const P = paintOf(paint, B1.ambWhite);
    const T = tint(P, 0.92);
    const segs = 12;
    const rW = 0.26;
    const wzF = 1.22, wzR = -1.05;
    const cy = wheelCenterY(rW, segs);

    addBoxNoBot(m, -0.44, 0.12, -2.05, 0.44, 0.32, 1.95, 16, PAL.rubber);

    // Van cab (front)
    addBoxNoBot(m, -0.58, 0.32, 0.70, 0.58, 1.00, 2.00, 16, P);
    // cab upper with raked windshield
    m.addFrustum(-0.57, 0.57, 0.72, 1.98, 1.00, -0.54, 0.54, 0.76, 1.72, 1.62, 16, P, true, true);
    // windshield on the raked front face
    const wz0 = 1.98, wz1 = 1.72;
    const wy = (z) => 1.00 + (1.98 - z) / (1.98 - 1.72) * 0.62;
    void wy;
    m.addQuad([-0.50, 1.08, wz0 + 0.004], [0.50, 1.08, wz0 + 0.004], [0.47, 1.54, wz1 + 0.004], [-0.47, 1.54, wz1 + 0.004], 16, PAL.glass);
    addBoxNoBot(m, -0.55, 1.62, 0.74, 0.55, 1.68, 1.74, 16, T); // cab roof
    for (const sx of [-1, 1]) {
      sideStrip(m, sx, sx * 0.575, 1.06, 1.54, 0.84, 1.80, PAL.glass);
      sideStrip(m, sx, sx * 0.582, 0.40, 1.56, 0.74, 0.755, tint(P, 0.75));
      sideStrip(m, sx, sx * 0.582, 0.40, 1.00, 1.84, 1.855, tint(P, 0.75));
      const hx0 = sx > 0 ? 0.58 : -0.61, hx1 = sx > 0 ? 0.61 : -0.58;
      addBoxNoBot(m, hx0, 0.92, 0.84, hx1, 0.955, 0.96, 16, PAL.chrome);
      // mirrors
      addBoxNoBot(m, sx > 0 ? 0.57 : -0.72, 1.30, 1.70, sx > 0 ? 0.72 : -0.57, 1.34, 1.76, 16, PAL.black);
      addBoxNoBot(m, sx > 0 ? 0.68 : -0.78, 1.10, 1.66, sx > 0 ? 0.78 : -0.68, 1.44, 1.78, 16, PAL.black);
      addBoxNoBot(m, sx > 0 ? 0.692 : -0.772, 1.12, 1.652, sx > 0 ? 0.772 : -0.692, 1.42, 1.666, 16, PAL.mirrorFace);
    }

    // Modular rescue box, wider than the cab
    addBoxNoBot(m, -0.70, 0.40, -2.08, 0.70, 1.86, 0.66, 16, P);
    addBoxNoBot(m, -0.70, 1.86, -2.08, 0.70, 1.90, 0.66, 16, T);
    // box front face above cab roof (visible step)
    // stripe wrap: red band with orange pinstripes, around box and cab
    for (const sx of [-1, 1]) {
      sideStrip(m, sx, sx * 0.704, 0.92, 1.12, -2.07, 0.65, B1.rescueRed);
      sideStrip(m, sx, sx * 0.704, 0.86, 0.90, -2.07, 0.65, B1.rescueOrg);
      sideStrip(m, sx, sx * 0.704, 1.14, 1.18, -2.07, 0.65, B1.rescueOrg);
      sideStrip(m, sx, sx * 0.584, 0.78, 0.94, 0.70, 1.99, B1.rescueRed);
      sideStrip(m, sx, sx * 0.584, 0.73, 0.765, 0.70, 1.99, B1.rescueOrg);
      // red cross / medical emblem on box flank
      const xo = sx * 0.708;
      sideStrip(m, sx, xo, 1.26, 1.74, -0.92, -0.44, PAL.white);
      sideStrip(m, sx, sx * 0.711, 1.44, 1.56, -0.86, -0.50, B1.rescueRed);
      sideStrip(m, sx, sx * 0.711, 1.32, 1.68, -0.74, -0.62, B1.rescueRed);
      // side entry door seam
      sideStrip(m, sx, sx * 0.704, 0.46, 1.78, 0.10, 0.112, tint(P, 0.72));
      sideStrip(m, sx, sx * 0.704, 0.46, 1.78, 0.52, 0.532, tint(P, 0.72));
      const dx0 = sx > 0 ? 0.70 : -0.725, dx1 = sx > 0 ? 0.725 : -0.70;
      addBoxNoBot(m, dx0, 0.80, 0.16, dx1, 0.835, 0.26, 16, PAL.chrome);
      // side window on box
      sideStrip(m, sx, sx * 0.704, 1.30, 1.62, -1.90, -1.30, PAL.glassDark);
    }
    // stripe across front of cab
    addBoxNoBot(m, -0.58, 0.78, 2.00, 0.58, 0.94, 2.006, 16, B1.rescueRed);
    addBoxNoBot(m, -0.58, 0.73, 2.00, 0.58, 0.765, 2.006, 16, B1.rescueOrg);

    // Roof lightbars: front cab + rear box corners
    addBoxNoBot(m, -0.44, 1.68, 1.30, 0.44, 1.72, 1.50, 16, PAL.black);
    addBoxNoBot(m, -0.42, 1.72, 1.32, -0.06, 1.82, 1.48, 17, B1.lightRed);
    addBoxNoBot(m, -0.04, 1.72, 1.32,  0.04, 1.82, 1.48, 17, B1.lightWhite);
    addBoxNoBot(m,  0.06, 1.72, 1.32,  0.42, 1.82, 1.48, 17, B1.lightRed);
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.40 : -0.66, x1 = sx > 0 ? 0.66 : -0.40;
      addBoxNoBot(m, x0, 1.90, -2.04, x1, 2.02, -1.86, 17, B1.lightRed);
      const fx0 = sx > 0 ? 0.42 : -0.66, fx1 = sx > 0 ? 0.66 : -0.42;
      addBoxNoBot(m, fx0, 1.90, 0.44, fx1, 2.00, 0.62, 17, sx > 0 ? B1.lightRed : B1.lightWhite);
    }
    // roof vent
    addBoxNoBot(m, -0.22, 1.90, -0.90, 0.22, 1.98, -0.50, 16, PAL.white);
    addBoxNoBot(m, -0.18, 1.98, -0.86, 0.18, 2.00, -0.54, 16, B1.alumDk);

    // Front clip
    addBoxNoBot(m, -0.60, 0.20, 2.00, 0.60, 0.38, 2.14, 16, PAL.chrome);
    addBoxNoBot(m, -0.28, 0.42, 2.00, 0.28, 0.70, 2.025, 16, PAL.grilleDark);
    for (const gy of [0.48, 0.56, 0.64]) addBoxNoBot(m, -0.26, gy - 0.01, 2.022, 0.26, gy + 0.01, 2.036, 16, PAL.chrome);
    addBoxNoBot(m, -0.11, 0.23, 2.135, 0.11, 0.33, 2.15, 16, PAL.plate);
    for (const sx of [-1, 1]) {
      const x0 = Math.min(sx * 0.32, sx * 0.54), x1 = Math.max(sx * 0.32, sx * 0.54);
      addBoxNoBot(m, x0, 0.44, 2.00, x1, 0.66, 2.03, 16, PAL.black);
      addBoxNoBot(m, x0 + 0.012, 0.455, 2.028, x1 - 0.012, 0.645, 2.042, 17, PAL.headlight);
      // grille guard bars
    }
    addBoxNoBot(m, -0.60, 0.40, 2.12, -0.56, 0.74, 2.16, 16, PAL.chrome);
    addBoxNoBot(m,  0.56, 0.40, 2.12,  0.60, 0.74, 2.16, 16, PAL.chrome);
    addBoxNoBot(m, -0.60, 0.70, 2.12, 0.60, 0.75, 2.16, 16, PAL.chrome);

    // Rear double doors with windows, step bumper, taillights
    addBoxNoBot(m, -0.66, 0.46, -2.095, -0.01, 1.80, -2.082, 16, T);
    addBoxNoBot(m,  0.01, 0.46, -2.095,  0.66, 1.80, -2.082, 16, T);
    addBoxNoBot(m, -0.54, 1.26, -2.102, -0.12, 1.68, -2.094, 16, PAL.glassDark);
    addBoxNoBot(m,  0.12, 1.26, -2.102,  0.54, 1.68, -2.094, 16, PAL.glassDark);
    // door handles
    addBoxNoBot(m, -0.08, 0.92, -2.11, -0.03, 1.10, -2.094, 16, PAL.chrome);
    addBoxNoBot(m,  0.03, 0.92, -2.11,  0.08, 1.10, -2.094, 16, PAL.chrome);
    // rear stripe + cross
    addBoxNoBot(m, -0.70, 0.92, -2.086, 0.70, 1.12, -2.08, 16, B1.rescueRed);
    addBoxNoBot(m, -0.16, 1.40, -2.09, 0.16, 1.50, -2.084, 16, B1.rescueRed);
    addBoxNoBot(m, -0.05, 1.28, -2.09, 0.05, 1.62, -2.084, 16, B1.rescueRed);
    // chrome step bumper
    addBoxNoBot(m, -0.70, 0.18, -2.22, 0.70, 0.34, -2.08, 16, PAL.chrome);
    addBoxNoBot(m, -0.30, 0.34, -2.20, 0.30, 0.38, -2.08, 16, PAL.alloy); // step tread
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.60 : -0.69, x1 = sx > 0 ? 0.69 : -0.60;
      addBoxNoBot(m, x0, 0.50, -2.10, x1, 0.84, -2.085, 17, PAL.taillight);
      addBoxNoBot(m, x0, 1.70, -2.10, x1, 1.82, -2.085, 17, B1.lightRed);
    }
    addBoxNoBot(m, -0.10, 0.40, -2.10, 0.10, 0.48, -2.088, 16, PAL.plate);

    // Wheel arches
    for (const sx of [-1, 1]) {
      const outer = wzF > 0 ? 0.60 : 0.72;
      void outer;
      addBoxNoBot(m, sx > 0 ? 0.32 : -0.46, 0.14, wzF - 0.30, sx > 0 ? 0.46 : -0.32, 0.52, wzF + 0.30, 16, PAL.wheelWell);
      addArchSM(m, sx, wzF, cy, rW + 0.02, sx * 0.575, sx * 0.615, tint(P, 0.85), 6);
      addBoxNoBot(m, sx > 0 ? 0.34 : -0.50, 0.14, wzR - 0.32, sx > 0 ? 0.50 : -0.34, 0.54, wzR + 0.32, 16, PAL.wheelWell);
      addArchSM(m, sx, wzR, cy, rW + 0.02, sx * 0.695, sx * 0.735, tint(P, 0.85), 6);
    }
    addWheelsAt(m, [-0.54, 0.54], [wzF], rW, 0.085, segs, 5);
    addWheelsAt(m, [-0.64, 0.64], [wzR], rW, 0.09, segs, 5);
    return recenterZ(m);
  }

  globalScope.buildTruckBoatSafeMax = buildTruckBoatSafeMax;
  globalScope.buildFireTruckSafeMax = buildFireTruckSafeMax;
  globalScope.buildIceCreamTruckSafeMax = buildIceCreamTruckSafeMax;
  globalScope.buildMuscleCarSafeMax = buildMuscleCarSafeMax;
  globalScope.buildAmbulanceSafeMax = buildAmbulanceSafeMax;
  globalScope.Batch1Models = {
    buildTruckBoatSafeMax, buildFireTruckSafeMax, buildIceCreamTruckSafeMax,
    buildMuscleCarSafeMax, buildAmbulanceSafeMax,
  };
})(typeof window !== "undefined" ? window : globalThis);

"use strict";
// Safe Max Batch 2 (5 new street vehicles) for You Dropped The Ball (v130): truck towing a jet ski, garbage truck, food/taco truck, urban SUV 4x4, stretch limo.
// Vertex format: 13 floats/vertex -> pos(3), norm(3), uv(2), mat(1), extra(4)
// Local origin: centered at (0, 0, 0), wheels resting on y = 0, facing +Z.
// Matches buildCabSafeMax() conventions in cab_models.js.

(function (globalScope) {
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
        m.addTri([xRimDish, cy, cz], d0, d1, 16, PAL.grilleDark, nOut, nOut, nOut);
        m.addTri([xHubOut, cy, cz], h0, h1, 16, PAL.chrome, nOut, nOut, nOut);
      } else {
        m.addQuad(o1, o0, r0, r1, 16, PAL.tire, nOut);
        m.addQuad(r1, r0, d0, d1, 16, PAL.alloy);
        m.addTri([xRimDish, cy, cz], d1, d0, 16, PAL.grilleDark, nOut, nOut, nOut);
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


  const B2 = {
    charcoal:  [0.17, 0.18, 0.20, 2],
    jetTeal:   [0.02, 0.70, 0.72, 2],
    jetTealDk: [0.01, 0.46, 0.50, 2],
    jetYellow: [0.98, 0.84, 0.10, 2],
    jetWhite:  [0.95, 0.96, 0.97, 2],
    jetSeat:   [0.09, 0.09, 0.11, 2],
    jetSeatLt: [0.20, 0.20, 0.23, 2],
    sanWhite:  [0.92, 0.93, 0.94, 2],
    sanGreen:  [0.08, 0.34, 0.20, 2],
    sanGreenDk:[0.05, 0.24, 0.14, 2],
    tacoOrange:[0.96, 0.24, 0.03, 2],
    tacoTeal:  [0.06, 0.56, 0.56, 2],
    tacoYellow:[0.98, 0.80, 0.16, 2],
    tacoShell: [0.94, 0.74, 0.34, 2],
    tacoShellDk:[0.78, 0.56, 0.20, 2],
    lettuce:   [0.30, 0.66, 0.20, 2],
    tomato:    [0.84, 0.12, 0.10, 2],
    meat:      [0.46, 0.26, 0.14, 2],
    suvGreen:  [0.09, 0.27, 0.17, 2],
    cladding:  [0.08, 0.085, 0.095, 2],
    rack:      [0.12, 0.125, 0.135, 2],
    limoBlack: [0.035, 0.037, 0.042, 2],
    limoSheen: [0.07, 0.075, 0.085, 2],
    opera:     [1.00, 0.86, 0.52, 7],
    privacy:   [0.035, 0.045, 0.065, 2],
  };

  // =========================================================================
  // 1. TRUCK TOWING A JET SKI — heavy-duty crew-cab pickup + single-axle PWC trailer + jet ski
  //    Built in absolute Z (truck nose ~ +2.96, trailer rear ~ -2.2) then recentered.
  // =========================================================================
  function buildTruckJetSkiSafeMax(paint) {
    const m = new CabMeshBuilder();
    const P = paintOf(paint, B2.charcoal);
    const T = tint(P, 1.25, 0.04);
    const D = tint(P, 0.68);
    const segs = 10;
    const rW = 0.25;
    const wzF = 2.22, wzR = 0.98;
    const cy = wheelCenterY(rW, segs);

    // ---------------- PICKUP (same crew-cab sculpt as the Batch 1 boat truck) ----------------
    addBoxNoBot(m, -0.36, 0.14, 0.30, 0.36, 0.30, 2.80, 16, PAL.rubber);
    addBoxNoBot(m, -0.30, 0.10, 0.34, -0.22, 0.26, 2.70, 16, PAL.black);
    addBoxNoBot(m,  0.22, 0.10, 0.34,  0.30, 0.26, 2.70, 16, PAL.black);
    addBoxNoBot(m, -0.56, 0.32, 0.92, 0.56, 0.66, 2.78, 16, P);
    m.addFrustum(-0.56, 0.56, 2.06, 2.80, 0.66, -0.53, 0.53, 2.06, 2.80, 0.66, 16, P, true, true);
    m.addQuad([-0.53, 0.84, 2.06], [0.53, 0.84, 2.06], [0.50, 0.72, 2.80], [-0.50, 0.72, 2.80], 16, P);
    m.addQuad([-0.56, 0.66, 2.80], [0.56, 0.66, 2.80], [0.50, 0.72, 2.80], [-0.50, 0.72, 2.80], 16, P);
    m.addQuad([0.56, 0.66, 2.06], [0.56, 0.66, 2.80], [0.50, 0.72, 2.80], [0.53, 0.84, 2.06], 16, P);
    m.addQuad([-0.56, 0.66, 2.80], [-0.56, 0.66, 2.06], [-0.53, 0.84, 2.06], [-0.50, 0.72, 2.80], 16, P);
    m.addQuad([-0.16, 0.845, 2.08], [0.16, 0.845, 2.08], [0.14, 0.735, 2.74], [-0.14, 0.735, 2.74], 16, T, [0, 1, 0]);

    m.addFrustum(-0.50, 0.50, 0.98, 2.04, 0.66, -0.45, 0.45, 1.04, 1.84, 1.30, 16, PAL.glass, true, true);
    m.addFrustum(-0.46, 0.46, 1.02, 1.86, 1.29, -0.42, 0.42, 1.06, 1.80, 1.36, 16, P, false, false);
    for (const sx of [-1, 1]) {
      m.addStrut([sx * 0.505, 0.67, 2.03], [sx * 0.455, 1.29, 1.835], 0.055, 0.05, 16, P);
      m.addStrut([sx * 0.505, 0.67, 0.99], [sx * 0.455, 1.29, 1.045], 0.06, 0.05, 16, P);
      m.addStrut([sx * 0.505, 0.67, 1.50], [sx * 0.455, 1.29, 1.47], 0.045, 0.04, 16, P);
      sideStrip(m, sx, sx * 0.565, 0.36, 0.66, 1.47, 1.485, PAL.black);
      sideStrip(m, sx, sx * 0.565, 0.36, 0.66, 1.00, 1.015, PAL.black);
      sideStrip(m, sx, sx * 0.565, 0.36, 0.66, 1.98, 1.995, PAL.black);
      sideStrip(m, sx, sx * 0.59, 0.60, 0.635, 1.56, 1.68, PAL.chrome);
      sideStrip(m, sx, sx * 0.59, 0.60, 0.635, 1.08, 1.20, PAL.chrome);
      addBoxNoBot(m, sx > 0 ? 0.54 : -0.70, 0.86, 1.86, sx > 0 ? 0.70 : -0.54, 0.90, 1.92, 16, PAL.black);
      addBoxNoBot(m, sx > 0 ? 0.66 : -0.76, 0.78, 1.82, sx > 0 ? 0.76 : -0.66, 1.02, 1.94, 16, PAL.black);
      m.addQuad([sx > 0 ? 0.672 : -0.752, 0.80, 1.810], [sx > 0 ? 0.752 : -0.672, 0.80, 1.810], [sx > 0 ? 0.752 : -0.672, 1.00, 1.810], [sx > 0 ? 0.672 : -0.752, 1.00, 1.810], 16, PAL.mirrorFace, [0, 0, -1]);
      addBoxNoBot(m, sx > 0 ? 0.56 : -0.68, 0.26, 1.00, sx > 0 ? 0.68 : -0.56, 0.31, 2.02, 16, PAL.chrome);
      // red accent rocker stripe (hero charcoal/red colorway)
      sideStrip(m, sx, sx * 0.563, 0.40, 0.45, 0.94, 2.76, B1.hullRed);
    }
    addBoxNoBot(m, -0.50, 0.66, 0.92, 0.50, 1.30, 0.985, 16, P);
    addBoxNoBot(m, -0.34, 0.86, 0.905, 0.34, 1.20, 0.922, 16, PAL.glassDark);

    for (const mx of [-0.32, -0.16, 0.0, 0.16, 0.32]) {
      m.addQuad([mx - 0.04, 1.42, 1.74], [mx + 0.04, 1.42, 1.74], [mx + 0.04, 1.42, 1.66], [mx - 0.04, 1.42, 1.66], 16, PAL.amber, [0, 1, 0]);
      m.addQuad([mx - 0.04, 1.36, 1.74], [mx + 0.04, 1.36, 1.74], [mx + 0.04, 1.42, 1.74], [mx - 0.04, 1.42, 1.74], 16, PAL.amber, [0, 0, 1]);
      m.addQuad([mx - 0.03, 1.37, 1.752], [mx + 0.03, 1.37, 1.752], [mx + 0.03, 1.41, 1.752], [mx - 0.03, 1.41, 1.752], 17, B1.lightAmber, [0, 0, 1]);
    }

    addBoxNoBot(m, -0.60, 0.22, 2.78, 0.60, 0.40, 2.96, 16, PAL.chrome);
    addBoxNoBot(m, -0.52, 0.17, 2.80, 0.52, 0.23, 2.92, 16, PAL.rubber);
    addBoxNoBot(m, -0.30, 0.42, 2.79, 0.30, 0.68, 2.83, 16, PAL.grilleDark);
    for (const gx of [-0.22, -0.11, 0.0, 0.11, 0.22]) {
      m.addQuad([gx - 0.014, 0.435, 2.852], [gx + 0.014, 0.435, 2.852], [gx + 0.014, 0.665, 2.852], [gx - 0.014, 0.665, 2.852], 16, PAL.chrome, [0, 0, 1]);
    }
    addBoxNoBot(m, -0.32, 0.675, 2.785, 0.32, 0.705, 2.845, 16, PAL.chrome);
    m.addQuad([-0.11, 0.25, 2.972], [0.11, 0.25, 2.972], [0.11, 0.35, 2.972], [-0.11, 0.35, 2.972], 16, PAL.plate, [0, 0, 1]);
    for (const sx of [-1, 1]) {
      const x0 = Math.min(sx * 0.33, sx * 0.53), x1 = Math.max(sx * 0.33, sx * 0.53);
      addBoxNoBot(m, x0, 0.44, 2.785, x1, 0.66, 2.835, 16, PAL.black);
      const ix0 = Math.min(sx * 0.345, sx * 0.515), ix1 = Math.max(sx * 0.345, sx * 0.515);
      addBoxNoBot(m, ix0, 0.455, 2.83, ix1, 0.645, 2.85, 17, PAL.headlight);
      const fx0 = Math.min(sx * 0.36, sx * 0.48), fx1 = Math.max(sx * 0.36, sx * 0.48);
      addBoxNoBot(m, fx0, 0.26, 2.955, fx1, 0.35, 2.972, 17, PAL.headlight);
    }

    const bedZ0 = 0.34, bedZ1 = 0.92;
    const wallTop = 0.92, floorY = 0.48;
    addBoxNoBot(m, -0.56, 0.32, bedZ0, 0.56, 0.40, bedZ1, 16, P);
    addBoxNoBot(m,  0.48, 0.34, bedZ0, 0.575, wallTop, bedZ1, 16, P);
    addBoxNoBot(m, -0.575, 0.34, bedZ0, -0.48, wallTop, bedZ1, 16, P);
    addBoxNoBot(m,  0.445, floorY, bedZ0 + 0.05, 0.485, wallTop - 0.03, bedZ1, 16, D);
    addBoxNoBot(m, -0.485, floorY, bedZ0 + 0.05, -0.445, wallTop - 0.03, bedZ1, 16, D);
    addBoxNoBot(m, -0.45, floorY - 0.03, bedZ0 + 0.05, 0.45, floorY, bedZ1, 16, FLEET.bedFloor);
    addBoxNoBot(m, -0.56, 0.36, bedZ0 - 0.02, 0.56, wallTop - 0.02, bedZ0 + 0.05, 16, P);
    addBoxNoBot(m, -0.57, wallTop - 0.03, bedZ0 - 0.03, 0.57, wallTop + 0.015, bedZ0 + 0.06, 16, T);
    addBoxNoBot(m,  0.475, wallTop - 0.015, bedZ0, 0.585, wallTop + 0.02, bedZ1, 16, T);
    addBoxNoBot(m, -0.585, wallTop - 0.015, bedZ0, -0.475, wallTop + 0.02, bedZ1, 16, T);
    addBoxNoBot(m, -0.08, 0.74, bedZ0 - 0.045, 0.08, 0.785, bedZ0 - 0.018, 16, PAL.chrome);
    for (const sx of [-1, 1]) {
      const tx0 = Math.min(sx * 0.47, sx * 0.565), tx1 = Math.max(sx * 0.47, sx * 0.565);
      m.addQuad([tx1, 0.52, bedZ0 - 0.032], [tx0, 0.52, bedZ0 - 0.032], [tx0, 0.84, bedZ0 - 0.032], [tx1, 0.84, bedZ0 - 0.032], 17, PAL.taillight, [0, 0, -1]);
    }
    addBoxNoBot(m, -0.58, 0.20, 0.20, 0.58, 0.33, 0.33, 16, PAL.chrome);
    m.addQuad([0.11, 0.40, 0.304], [-0.11, 0.40, 0.304], [-0.11, 0.50, 0.304], [0.11, 0.50, 0.304], 16, PAL.plate, [0, 0, -1]);

    // Tow hitch: receiver, hitch bar, hitch ball
    addBoxNoBot(m, -0.06, 0.16, 0.22, 0.06, 0.26, 0.40, 16, PAL.black);
    addBoxNoBot(m, -0.035, 0.18, 0.06, 0.035, 0.24, 0.24, 16, B1.trailerDk);
    addBoxNoBot(m, -0.05, 0.235, 0.02, 0.05, 0.255, 0.10, 16, B1.trailerDk);
    m.addCylinderAxis([0, 0.25, 0.06], [0, 0.33, 0.06], 0.022, 0.022, 8, 16, PAL.chrome, false, false, false);
    m.addCylinderAxis([0, 0.33, 0.06], [0, 0.385, 0.06], 0.045, 0.040, 8, 16, PAL.chrome, true, false, true);

    for (const sx of [-1, 1]) {
      for (const wz of [wzF, wzR]) {
        addBoxNoBot(m, sx > 0 ? 0.30 : -0.42, 0.16, wz - 0.30, sx > 0 ? 0.42 : -0.30, 0.52, wz + 0.30, 16, PAL.wheelWell);
        addArchSM(m, sx, wz, cy, rW + 0.02, sx * 0.555, sx * 0.60, T, 6);
      }
    }
    addWheelsAt(m, [-0.52, 0.52], [wzF, wzR], rW, 0.09, segs, 6);

    // ---------------- SINGLE-AXLE JET SKI TRAILER ----------------
    // A-frame tongue from the coupler back to the trailer frame
    m.addStrut([0, 0.36, 0.06], [-0.34, 0.40, -0.56], 0.05, 0.05, 16, B1.trailer);
    m.addStrut([0, 0.36, 0.06], [ 0.34, 0.40, -0.56], 0.05, 0.05, 16, B1.trailer);
    addBoxNoBot(m, -0.06, 0.34, 0.00, 0.06, 0.43, 0.13, 16, B1.trailerDk); // coupler over the ball
    // winch post + winch drum + bow-stop pad
    addBoxNoBot(m, -0.035, 0.40, -0.46, 0.035, 0.80, -0.38, 16, B1.trailer);
    m.addCylinderX(0, 0.78, -0.42, 0.065, 0.065, 8, 16, PAL.chrome, false, true, true);
    addBoxNoBot(m, -0.06, 0.80, -0.56, 0.06, 0.86, -0.46, 16, PAL.rubber);
    addBoxNoBot(m, -0.36, 0.38, -0.60, 0.36, 0.44, -0.52, 16, B1.trailer);

    const trZ0 = -2.16, trZ1 = -0.54;
    addBoxNoBot(m, -0.40, 0.36, trZ0, -0.33, 0.44, trZ1, 16, B1.trailer);
    addBoxNoBot(m,  0.33, 0.36, trZ0,  0.40, 0.44, trZ1, 16, B1.trailer);
    for (const cz of [-0.70, -1.20, -1.70, -2.10]) {
      addBoxNoBot(m, -0.34, 0.37, cz - 0.03, 0.34, 0.43, cz + 0.03, 16, B1.trailer);
    }
    // bunk rails (carpeted) the jet ski hull rests on
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.10 : -0.24, x1 = sx > 0 ? 0.24 : -0.10;
      addBoxNoBot(m, x0, 0.44, -2.06, x1, 0.50, -0.66, 16, B1.teak);
      addBoxNoBot(m, x0 + 0.01, 0.50, -2.06, x1 - 0.01, 0.525, -0.66, 16, PAL.carpet);
    }
    // single axle + wheels + fenders
    const trR = 0.18, trSegs = 8;
    const tzA = -1.36;
    const tcy = wheelCenterY(trR, trSegs);
    m.addCylinderX(0, tcy, tzA, 0.035, 0.46, 6, 16, B1.trailerDk, false, false, false);
    addWheelsAt(m, [-0.47, 0.47], [tzA], trR, 0.065, trSegs, 5);
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.39 : -0.56, x1 = sx > 0 ? 0.56 : -0.39;
      const fTop = tcy + trR + 0.07;
      addBoxNoBot(m, x0, fTop - 0.035, tzA - 0.26, x1, fTop, tzA + 0.26, 16, B1.alum);
      m.addStrut([sx * 0.475, fTop - 0.02, tzA + 0.26], [sx * 0.475, tcy + 0.02, tzA + 0.40], 0.17, 0.035, 16, B1.alum);
      m.addStrut([sx * 0.475, fTop - 0.02, tzA - 0.26], [sx * 0.475, tcy + 0.02, tzA - 0.40], 0.17, 0.035, 16, B1.alum);
      addBoxNoBot(m, sx > 0 ? 0.545 : -0.565, tcy + 0.02, tzA - 0.26, sx > 0 ? 0.565 : -0.545, fTop, tzA + 0.26, 16, B1.alumDk);
    }
    // rear trailer taillight bar + plate
    addBoxNoBot(m, -0.44, 0.34, trZ0 - 0.06, 0.44, 0.44, trZ0 + 0.02, 16, B1.trailerDk);
    for (const sx of [-1, 1]) {
      const x0 = Math.min(sx * 0.24, sx * 0.40), x1 = Math.max(sx * 0.24, sx * 0.40);
      m.addQuad([x1, 0.35, trZ0 - 0.077], [x0, 0.35, trZ0 - 0.077], [x0, 0.43, trZ0 - 0.077], [x1, 0.43, trZ0 - 0.077], 17, PAL.taillight, [0, 0, -1]);
    }
    m.addQuad([0.09, 0.345, trZ0 - 0.08], [-0.09, 0.345, trZ0 - 0.08], [-0.09, 0.425, trZ0 - 0.08], [0.09, 0.425, trZ0 - 0.08], 16, PAL.plate, [0, 0, -1]);

    // ---------------- JET SKI (bow toward the truck, +Z) ----------------
    // stations stern -> bow: [z, halfBeamDeck, halfBeamChine, yDeck, yChine, yKeel]
    const js = [
      [-1.98, 0.30, 0.26, 0.80, 0.60, 0.52],
      [-1.60, 0.33, 0.29, 0.81, 0.59, 0.51],
      [-1.00, 0.34, 0.30, 0.82, 0.59, 0.51],
      [-0.45, 0.32, 0.27, 0.85, 0.62, 0.54],
      [-0.05, 0.24, 0.18, 0.90, 0.68, 0.60],
      [ 0.22, 0.12, 0.08, 0.95, 0.78, 0.70],
      [ 0.40, 0.015, 0.01, 0.98, 0.90, 0.86],
    ];
    const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
    for (let i = 0; i < js.length - 1; i++) {
      const a = js[i], b = js[i + 1];
      for (const sx of [-1, 1]) {
        const dA = [sx * a[1], a[3], a[0]], cA = [sx * a[2], a[4], a[0]];
        const dB = [sx * b[1], b[3], b[0]], cB = [sx * b[2], b[4], b[0]];
        const kA = [0, a[5], a[0]], kB = [0, b[5], b[0]];
        if (sx > 0) { m.addQuad(cA, cB, dB, dA, 16, B2.jetTeal); m.addQuad(kA, kB, cB, cA, 16, B2.jetWhite); }
        else { m.addQuad(dA, dB, cB, cA, 16, B2.jetTeal); m.addQuad(cA, cB, kB, kA, 16, B2.jetWhite); }
        const off = (p) => [p[0] + sx * 0.006, p[1], p[2]];
        const band = (t0, t1, col) => {
          const a0 = off(lerp(dA, cA, t0)), a1 = off(lerp(dA, cA, t1));
          const b0 = off(lerp(dB, cB, t0)), b1 = off(lerp(dB, cB, t1));
          if (sx > 0) m.addQuad(a1, b1, b0, a0, 16, col, [sx, 0.3, 0]);
          else m.addQuad(a0, b0, b1, a1, 16, col, [sx, 0.3, 0]);
        };
        band(0.30, 0.52, B2.jetYellow);
        band(0.56, 0.66, B2.jetWhite);
        // rub rail at deck edge
        const rA = off(dA), rB = off(dB);
        if (sx > 0) m.addQuad([rA[0] + sx * 0.006, rA[1] - 0.025, rA[2]], [rB[0] + sx * 0.006, rB[1] - 0.025, rB[2]], [rB[0] + sx * 0.006, rB[1], rB[2]], [rA[0] + sx * 0.006, rA[1], rA[2]], 16, PAL.black, [sx, 0, 0]);
        else m.addQuad([rA[0] + sx * 0.006, rA[1], rA[2]], [rB[0] + sx * 0.006, rB[1], rB[2]], [rB[0] + sx * 0.006, rB[1] - 0.025, rB[2]], [rA[0] + sx * 0.006, rA[1] - 0.025, rA[2]], 16, PAL.black, [sx, 0, 0]);
      }
      // deck
      m.addQuad([-a[1], a[3], a[0]], [-b[1], b[3], b[0]], [b[1], b[3], b[0]], [a[1], a[3], a[0]], 16, B2.jetWhite, [0, 1, 0]);
    }
    // stern cap
    {
      const s = js[0];
      m.addQuad([s[1], s[3], s[0]], [-s[1], s[3], s[0]], [-s[2], s[4], s[0]], [s[2], s[4], s[0]], 16, B2.jetTeal, [0, 0, -1]);
      m.addTri([s[2], s[4], s[0]], [-s[2], s[4], s[0]], [0, s[5], s[0]], 16, B2.jetWhite, [0, 0, -1], [0, 0, -1], [0, 0, -1]);
      // rear grab handle + boarding step
      m.addStrut([-0.12, 0.84, s[0] - 0.03], [0.12, 0.84, s[0] - 0.03], 0.03, 0.03, 16, PAL.black);
      addBoxNoBot(m, -0.16, 0.66, s[0] - 0.10, 0.16, 0.69, s[0] - 0.01, 16, PAL.rubber);
    }
    // rear jet nozzle
    m.addCylinderAxis([0, 0.60, -1.98], [0, 0.60, -2.10], 0.075, 0.065, 8, 16, PAL.black, false, false, false);
    m.addCylinderAxis([0, 0.60, -2.10], [0, 0.585, -2.17], 0.06, 0.05, 8, 16, B1.trailerDk, false, false, true);
    // side sponsons
    for (const sx of [-1, 1]) {
      m.addStrut([sx * 0.30, 0.66, -1.92], [sx * 0.33, 0.64, -1.50], 0.05, 0.06, 16, B2.jetYellow);
    }
    // footwells: dark traction pads either side of the seat
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.13 : -0.29, x1 = sx > 0 ? 0.29 : -0.13;
      m.addQuad([x0, 0.826, -1.86], [x1, 0.826, -1.86], [x1, 0.846, -0.60], [x0, 0.846, -0.60], 16, PAL.rubber, [0, 1, 0]);
    }
    // sculpted dark seat: long saddle with raised rear hump
    addBoxNoBot(m, -0.125, 0.82, -1.80, 0.125, 0.98, -0.62, 16, B2.jetSeat);
    m.addFrustum(-0.125, 0.125, -1.80, -0.62, 0.98, -0.10, 0.10, -1.78, -0.64, 1.02, 16, B2.jetSeatLt, true, false);
    addBoxNoBot(m, -0.11, 1.00, -1.80, 0.11, 1.10, -1.58, 16, B2.jetSeat); // rear backrest hump
    m.addQuad([-0.10, 1.021, -1.70], [0.10, 1.021, -1.70], [0.10, 1.021, -0.70], [-0.10, 1.021, -0.70], 16, B2.jetTealDk, [0, 1, 0]);
    // front hood cowl rising to the bow
    m.addFrustum(-0.20, 0.20, -0.62, 0.10, 0.86, -0.15, 0.15, -0.56, -0.02, 1.02, 16, B2.jetTeal, true, false);
    m.addQuad([-0.15, 1.02, -0.02], [0.15, 1.02, -0.02], [0.06, 0.99, 0.30], [-0.06, 0.99, 0.30], 16, B2.jetTeal);
    for (const sx of [-1, 1]) {
      m.addQuad([sx * 0.20, 0.86, -0.62], [sx * 0.24, 0.90, 0.22], [sx * 0.06, 0.99, 0.30], [sx * 0.15, 1.02, -0.02], 16, B2.jetTeal);
      // yellow hood accent stripe
      m.addQuad([sx * 0.10, 1.024, -0.50], [sx * 0.14, 1.024, -0.50], [sx * 0.05, 0.994, 0.26], [sx * 0.02, 0.994, 0.26], 16, B2.jetYellow, [0, 1, 0]);
    }
    // steering column + angled handlebars
    m.addStrut([0, 1.00, -0.50], [0, 1.22, -0.62], 0.07, 0.06, 16, B2.jetSeat);
    m.addStrut([-0.26, 1.20, -0.66], [0.26, 1.20, -0.66], 0.035, 0.035, 16, PAL.chrome);
    for (const sx of [-1, 1]) {
      m.addCylinderAxis([sx * 0.20, 1.20, -0.66], [sx * 0.30, 1.19, -0.70], 0.03, 0.03, 6, 16, PAL.black, false, false, true);
      // mirror stalks
      m.addStrut([sx * 0.22, 1.21, -0.64], [sx * 0.30, 1.32, -0.58], 0.015, 0.015, 16, PAL.black);
      addBoxNoBot(m, sx * 0.30 - 0.035, 1.30, -0.60, sx * 0.30 + 0.035, 1.36, -0.56, 16, PAL.black);
    }
    // gauge pod
    addBoxNoBot(m, -0.05, 1.20, -0.58, 0.05, 1.26, -0.52, 16, PAL.dashDark);
    // bow tow eye + strap to the winch
    m.addQuad([-0.03, 0.93, 0.36], [0.03, 0.93, 0.36], [0.03, 0.93, 0.30], [-0.03, 0.93, 0.30], 16, PAL.chrome, [0, 1, 0]);
    m.addStrut([0, 0.92, 0.36], [0, 0.80, -0.40], 0.018, 0.012, 16, PAL.amber);
    // stern tie-down straps
    for (const sx of [-1, 1]) {
      m.addStrut([sx * 0.28, 0.76, -1.94], [sx * 0.38, 0.44, trZ0 + 0.02], 0.022, 0.01, 16, PAL.amber);
    }
    return recenterZ(m);
  }

  // =========================================================================
  // 2. NYC GARBAGE TRUCK — white/forest-green cab-over, ribbed compactor, rear hopper
  // =========================================================================
  function buildGarbageTruckSafeMax(paint) {
    const m = new CabMeshBuilder();
    const P = paintOf(paint, B2.sanGreen);
    const T = tint(P, 1.22, 0.04);
    const D = tint(P, 0.70);
    const W = B2.sanWhite;
    const segs = 10;
    const rW = 0.30;
    const wzF = 1.30, wzR = -1.05;
    const cy = wheelCenterY(rW, segs);

    addBoxNoBot(m, -0.44, 0.14, -2.10, 0.44, 0.38, 2.00, 16, PAL.rubber);
    // lower chassis skirt — narrowed to x ±0.44 inside each wheel zone so the skirt
    // stays inboard of the tire inner faces (|x| 0.47) on both sides, front and rear.
    const skirtSegs = [[-2.12, -1.39, 0.62], [-1.39, -0.71, 0.44], [-0.71, 0.96, 0.62], [0.96, 1.64, 0.44], [1.64, 2.02, 0.62]];
    for (const [sz0, sz1, shw] of skirtSegs) addBoxNoBot(m, -shw, 0.36, sz0, shw, 0.52, sz1, 16, PAL.bumper);

    // Cab-over cab (white) — lower band split so both side skins open above the front
    // wheels (arch crown at y ≈ 0.605); upper cab starts at y 0.62, clear of the tire top (0.585).
    addBoxNoBot(m, -0.62, 0.62, 1.02, 0.62, 1.92, 2.04, 16, W);
    addBoxNoBot(m, -0.62, 0.52, 1.64, 0.62, 0.62, 2.04, 16, W);
    // big flat windshield + side glass
    addBoxNoBot(m, -0.55, 1.22, 2.035, -0.02, 1.80, 2.055, 16, PAL.glass);
    addBoxNoBot(m,  0.02, 1.22, 2.035,  0.55, 1.80, 2.055, 16, PAL.glass);
    addBoxNoBot(m, -0.025, 1.20, 2.035, 0.025, 1.82, 2.058, 16, W);
    // green band under windshield
    addBoxNoBot(m, -0.62, 1.04, 2.035, 0.62, 1.18, 2.05, 16, P);
    addBoxNoBot(m, -0.63, 1.92, 1.00, 0.63, 1.98, 2.05, 16, W);
    for (const sx of [-1, 1]) {
      sideStrip(m, sx, sx * 0.625, 1.22, 1.80, 1.14, 1.96, PAL.glass);
      sideStrip(m, sx, sx * 0.626, 1.22, 1.80, 1.52, 1.55, W);
      sideStrip(m, sx, sx * 0.624, 0.56, 1.86, 1.06, 1.075, B2.sanGreenDk);
      sideStrip(m, sx, sx * 0.624, 1.04, 1.18, 1.02, 2.03, P);
      const hx0 = sx > 0 ? 0.62 : -0.65, hx1 = sx > 0 ? 0.65 : -0.62;
      addBoxNoBot(m, hx0, 1.06, 1.16, hx1, 1.10, 1.30, 16, PAL.chrome);
      // mirrors
      addBoxNoBot(m, sx > 0 ? 0.62 : -0.80, 1.66, 1.88, sx > 0 ? 0.80 : -0.62, 1.70, 1.94, 16, PAL.black);
      addBoxNoBot(m, sx > 0 ? 0.74 : -0.86, 1.34, 1.84, sx > 0 ? 0.86 : -0.74, 1.78, 1.96, 16, PAL.black);
      addBoxNoBot(m, sx > 0 ? 0.752 : -0.852, 1.36, 1.832, sx > 0 ? 0.852 : -0.752, 1.76, 1.846, 16, PAL.mirrorFace);
      // cab step — moved ahead of the front wheel (tire front edge z 1.60) so it no longer passes through the tire
      addBoxNoBot(m, sx > 0 ? 0.62 : -0.70, 0.34, 1.66, sx > 0 ? 0.70 : -0.62, 0.40, 2.02, 16, PAL.chrome);
    }
    // amber roof beacons
    for (const sx of [-1, 1]) {
      m.addCylinderAxis([sx * 0.40, 1.98, 1.86], [sx * 0.40, 2.02, 1.86], 0.075, 0.075, 8, 16, PAL.black, false, true, false);
      m.addCylinderAxis([sx * 0.40, 2.02, 1.86], [sx * 0.40, 2.12, 1.86], 0.065, 0.05, 8, 17, B1.lightAmber, false, false, true);
    }

    // Front: bold chrome grille + heavy bumper
    addBoxNoBot(m, -0.68, 0.20, 2.04, 0.68, 0.44, 2.22, 16, PAL.chrome);
    addBoxNoBot(m, -0.58, 0.15, 2.06, 0.58, 0.21, 2.18, 16, PAL.rubber);
    addBoxNoBot(m, -0.34, 0.50, 2.035, 0.34, 1.00, 2.065, 16, PAL.grilleDark);
    for (const gx of [-0.27, -0.18, -0.09, 0.0, 0.09, 0.18, 0.27]) {
      addBoxNoBot(m, gx - 0.016, 0.52, 2.06, gx + 0.016, 0.98, 2.085, 16, PAL.chrome);
    }
    addBoxNoBot(m, -0.36, 1.00, 2.03, 0.36, 1.04, 2.075, 16, PAL.chrome);
    m.addQuad([-0.11, 0.25, 2.232], [0.11, 0.25, 2.232], [0.11, 0.36, 2.232], [-0.11, 0.36, 2.232], 16, PAL.plate, [0, 0, 1]);
    for (const sx of [-1, 1]) {
      const cx = sx * 0.48;
      addCylZ(m, cx, 0.78, 2.03, 2.08, 0.11, 10, 16, PAL.chrome, false, false);
      addDiscZ(m, cx, 0.78, 2.082, 0.09, 10, 17, PAL.headlight, true);
      addBoxNoBot(m, cx - 0.08, 0.52, 2.035, cx + 0.08, 0.62, 2.065, 17, B1.lightAmber);
    }

    // Compactor box body (forest green) with horizontal ribs
    const bZ0 = -1.62, bZ1 = 0.98;
    addBoxNoBot(m, -0.66, 0.52, bZ0, 0.66, 2.02, bZ1, 16, P);
    addBoxNoBot(m, -0.67, 2.02, bZ0, 0.67, 2.08, bZ1, 16, T);
    for (const sx of [-1, 1]) {
      for (let y = 0.66; y < 1.96; y += 0.16) {
        const x0 = sx > 0 ? 0.66 : -0.69, x1 = sx > 0 ? 0.69 : -0.66;
        addBoxNoBot(m, x0, y, bZ0 + 0.04, x1, y + 0.045, bZ1 - 0.04, 16, D);
      }
      // white sanitation stripe
      sideStrip(m, sx, sx * 0.692, 1.22, 1.34, bZ0 + 0.02, bZ1 - 0.02, W);
      // side access door
      sideStrip(m, sx, sx * 0.693, 0.60, 1.16, 0.30, 0.86, D);
    }
    // roof ribs
    for (let z = bZ0 + 0.12; z < bZ1 - 0.08; z += 0.30) {
      addBoxNoBot(m, -0.62, 2.08, z, 0.62, 2.11, z + 0.05, 16, D);
    }

    // Rear hopper: angled open loading scoop behind the body
    // hopper side walls flare back and down
    const hZ0 = -2.30, hZ1 = bZ0;
    for (const sx of [-1, 1]) {
      const xo = sx * 0.66, xi = sx * 0.60;
      // outer side panel, top edge sloping down toward rear
      if (sx > 0) {
        m.addQuad([xo, 0.62, hZ1], [xo, 0.50, hZ0], [xo, 1.62, hZ0], [xo, 2.02, hZ1], 16, P, [1, 0, 0]);
        m.addQuad([xi, 2.02, hZ1], [xi, 1.62, hZ0], [xi, 0.50, hZ0], [xi, 0.62, hZ1], 16, D, [-1, 0, 0]);
        m.addQuad([xi, 2.02, hZ1], [xo, 2.02, hZ1], [xo, 1.62, hZ0], [xi, 1.62, hZ0], 16, T, [0, 1, 0]);
      } else {
        m.addQuad([xo, 2.02, hZ1], [xo, 1.62, hZ0], [xo, 0.50, hZ0], [xo, 0.62, hZ1], 16, P, [-1, 0, 0]);
        m.addQuad([xi, 0.62, hZ1], [xi, 0.50, hZ0], [xi, 1.62, hZ0], [xi, 2.02, hZ1], 16, D, [1, 0, 0]);
        m.addQuad([xo, 2.02, hZ1], [xi, 2.02, hZ1], [xi, 1.62, hZ0], [xo, 1.62, hZ0], 16, T, [0, 1, 0]);
      }
    }
    // hopper floor sloping down to the rear lip, and rear sill
    m.addQuad([-0.60, 0.62, hZ1], [0.60, 0.62, hZ1], [0.60, 0.50, hZ0], [-0.60, 0.50, hZ0], 16, PAL.bumper, [0, 1, 0]);
    // rear of the hopper is OPEN (loading scoop): only a low tailgate sill closes the bottom
    m.addQuad([-0.66, 0.50, hZ0], [0.66, 0.50, hZ0], [0.66, 0.92, hZ0], [-0.66, 0.92, hZ0], 16, D, [0, 0, -1]);
    m.addQuad([0.60, 0.92, hZ0 + 0.01], [-0.60, 0.92, hZ0 + 0.01], [-0.60, 0.92, hZ0 - 0.10], [0.60, 0.92, hZ0 - 0.10], 16, PAL.bumper, [0, 1, 0]);
    // open hopper interior back wall (packer panel) visible from rear
    m.addQuad([0.60, 0.64, hZ1 - 0.01], [-0.60, 0.64, hZ1 - 0.01], [-0.60, 1.98, hZ1 - 0.01], [0.60, 1.98, hZ1 - 0.01], 16, B1.alumDk, [0, 0, -1]);
    // rear loading lip (yellow/black hazard edge)
    addBoxNoBot(m, -0.68, 0.46, hZ0 - 0.06, 0.68, 0.56, hZ0 + 0.02, 16, PAL.amber);
    // hydraulic arms on each side of the hopper
    for (const sx of [-1, 1]) {
      m.addStrut([sx * 0.70, 1.90, hZ1 + 0.10], [sx * 0.70, 1.30, hZ0 + 0.12], 0.06, 0.06, 16, PAL.chrome);
      m.addStrut([sx * 0.70, 1.62, hZ1 - 0.10], [sx * 0.70, 1.42, hZ0 + 0.20], 0.035, 0.035, 16, PAL.alloy);
      addBoxNoBot(m, sx * 0.70 - 0.04, 1.84, hZ1 + 0.04, sx * 0.70 + 0.04, 1.98, hZ1 + 0.16, 16, PAL.black);
      // rear warning lamps on hopper top corners
      addBoxNoBot(m, sx > 0 ? 0.50 : -0.64, 1.50, hZ0 - 0.005, sx > 0 ? 0.64 : -0.50, 1.62, hZ0 + 0.03, 17, B1.lightAmber);
      const x0 = sx > 0 ? 0.50 : -0.64, x1 = sx > 0 ? 0.64 : -0.50;
      m.addQuad([x1, 0.70, hZ0 - 0.012], [x0, 0.70, hZ0 - 0.012], [x0, 0.92, hZ0 - 0.012], [x1, 0.92, hZ0 - 0.012], 17, PAL.taillight, [0, 0, -1]);
    }
    // rear step
    addBoxNoBot(m, -0.50, 0.30, hZ0 - 0.14, 0.50, 0.36, hZ0 - 0.02, 16, PAL.chrome);

    for (const sx of [-1, 1]) {
      for (const wz of [wzF, wzR]) {
        // wheel-well liner kept inboard of the tire inner face (0.47) and raised to back the opened cab arch
        addBoxNoBot(m, sx > 0 ? 0.34 : -0.45, 0.16, wz - 0.36, sx > 0 ? 0.45 : -0.34, wz == wzF ? 0.63 : 0.58, wz + 0.36, 16, PAL.wheelWell);
        addArchSM(m, sx, wz, cy, rW + 0.02, sx * 0.615, sx * 0.66, PAL.bumper, 6);
      }
    }
    addWheelsAt(m, [-0.57, 0.57], [wzF, wzR], rW, 0.10, segs, 6);
    return recenterZ(m);
  }

  // =========================================================================
  // 3. FOOD / TACO TRUCK — vibrant step-van, open side serving counter, rooftop taco sign
  // =========================================================================
  function buildFoodTruckSafeMax(paint) {
    const m = new CabMeshBuilder();
    const P = paintOf(paint, B2.tacoOrange);
    const T = tint(P, 1.12, 0.03);
    const D = tint(P, 0.72);
    const segs = 12;
    const rW = 0.25;
    const wzF = 1.08, wzR = -0.98;
    const cy = wheelCenterY(rW, segs);

    addBoxNoBot(m, -0.42, 0.12, -1.74, 0.42, 0.32, 1.70, 16, PAL.rubber);
    addBoxNoBot(m, -0.62, 0.32, -1.78, 0.62, 1.50, 1.74, 16, P);
    m.addFrustum(-0.62, 0.62, -1.78, 1.74, 1.50, -0.50, 0.50, -1.70, 1.66, 1.66, 16, P, true, false);
    addBoxNoBot(m, -0.50, 1.64, -1.70, 0.50, 1.68, 1.66, 16, T);
    // teal belt stripe + yellow pinstripe
    for (const sx of [-1, 1]) {
      sideStrip(m, sx, sx * 0.624, 0.56, 0.70, -1.77, 1.73, B2.tacoTeal);
      sideStrip(m, sx, sx * 0.624, 0.48, 0.52, -1.77, 1.73, B2.tacoYellow);
    }
    addBoxNoBot(m, -0.62, 0.56, 1.74, 0.62, 0.70, 1.746, 16, B2.tacoTeal);
    addBoxNoBot(m, -0.62, 0.48, 1.74, 0.62, 0.52, 1.746, 16, B2.tacoYellow);

    // windshield + cab windows
    addBoxNoBot(m, -0.54, 1.04, 1.74, 0.54, 1.46, 1.755, 16, PAL.glass);
    addBoxNoBot(m, -0.015, 1.04, 1.74, 0.015, 1.46, 1.758, 16, P);
    for (const sx of [-1, 1]) {
      sideStrip(m, sx, sx * 0.624, 1.04, 1.44, 1.14, 1.68, PAL.glass);
      sideStrip(m, sx, sx * 0.624, 0.40, 1.46, 0.64, 0.652, D);
      sideStrip(m, sx, sx * 0.624, 0.40, 1.46, 1.08, 1.092, D);
      sideStrip(m, sx, sx * 0.626, 1.04, 1.40, 0.68, 1.04, PAL.glass);
      const hx0 = sx > 0 ? 0.624 : -0.644, hx1 = sx > 0 ? 0.644 : -0.624;
      addBoxNoBot(m, hx0, 0.92, 0.70, hx1, 0.95, 0.80, 16, PAL.chrome);
      addBoxNoBot(m, sx > 0 ? 0.62 : -0.76, 1.32, 1.54, sx > 0 ? 0.76 : -0.62, 1.36, 1.60, 16, PAL.black);
      addBoxNoBot(m, sx > 0 ? 0.72 : -0.80, 1.16, 1.50, sx > 0 ? 0.80 : -0.72, 1.46, 1.62, 16, PAL.black);
    }

    // Open serving window on +X: dark interior, propped-up hatch, counter shelf
    sideStrip(m, 1, 0.625, 0.96, 1.46, -1.40, -0.12, PAL.chrome);
    sideStrip(m, 1, 0.628, 1.00, 1.42, -1.36, -0.16, PAL.dashDark);
    // hatch lid propped open upward/outward
    m.addQuad([0.62, 1.46, -0.12], [0.62, 1.46, -1.40], [0.98, 1.78, -1.40], [0.98, 1.78, -0.12], 16, T);
    m.addQuad([0.98, 1.78, -0.12], [0.98, 1.78, -1.40], [0.98, 1.74, -1.40], [0.98, 1.74, -0.12], 16, B2.tacoTeal, [1, 0, 0]);
    // counter shelf
    addBoxNoBot(m, 0.62, 0.92, -1.44, 0.92, 0.97, -0.08, 16, PAL.chrome);
    addBoxNoBot(m, 0.88, 0.80, -1.42, 0.92, 0.92, -1.36, 16, PAL.chrome);
    addBoxNoBot(m, 0.88, 0.80, -0.16, 0.92, 0.92, -0.10, 16, PAL.chrome);
    // little condiment bottles on the counter
    for (const [cz, col] of [[-1.20, B2.tomato], [-1.08, B2.tacoYellow], [-0.96, B2.lettuce]]) {
      addBoxNoBot(m, 0.74, 0.97, cz - 0.035, 0.81, 1.10, cz + 0.035, 16, col);
    }
    // striped awning above the hatch (teal / white)
    for (let i = 0; i < 8; i++) {
      const za = -1.50 + (i / 8) * 1.48;
      const zb = -1.50 + ((i + 1) / 8) * 1.48;
      const col = i % 2 ? PAL.white : B2.tacoTeal;
      m.addQuad([0.62, 1.62, zb], [0.62, 1.62, za], [1.04, 1.50, za], [1.04, 1.50, zb], 16, col);
      m.addQuad([1.04, 1.50, zb], [1.04, 1.50, za], [1.04, 1.41, za], [1.04, 1.41, zb], 16, col, [1, 0, 0]);
    }
    // menu board on -X flank
    sideStrip(m, -1, -0.625, 0.80, 1.42, -1.46, -0.10, PAL.white);
    sideStrip(m, -1, -0.628, 1.30, 1.38, -1.40, -0.16, B2.tacoTeal);
    for (let r = 0; r < 4; r++) {
      const y = 0.88 + r * 0.10;
      sideStrip(m, -1, -0.629, y, y + 0.035, -1.38, -0.70, B2.meat);
      sideStrip(m, -1, -0.629, y, y + 0.035, -0.58, -0.20, B2.tomato);
    }

    // Front bumper, grille, headlights
    addBoxNoBot(m, -0.64, 0.20, 1.74, 0.64, 0.36, 1.88, 16, PAL.chrome);
    addBoxNoBot(m, -0.26, 0.40, 1.74, 0.26, 0.54, 1.765, 16, PAL.grilleDark);
    for (const gy of [0.44, 0.49]) addBoxNoBot(m, -0.24, gy - 0.008, 1.762, 0.24, gy + 0.008, 1.776, 16, PAL.chrome);
    m.addQuad([-0.11, 0.22, 1.892], [0.11, 0.22, 1.892], [0.11, 0.32, 1.892], [-0.11, 0.32, 1.892], 16, PAL.plate, [0, 0, 1]);
    for (const sx of [-1, 1]) {
      addCylZ(m, sx * 0.45, 0.46, 1.74, 1.785, 0.09, 10, 16, PAL.chrome, false, false);
      addDiscZ(m, sx * 0.45, 0.46, 1.787, 0.072, 10, 17, PAL.headlight, true);
    }
    // rear doors + chrome step bumper
    addBoxNoBot(m, -0.52, 0.40, -1.795, -0.01, 1.44, -1.782, 16, D);
    addBoxNoBot(m,  0.01, 0.40, -1.795,  0.52, 1.44, -1.782, 16, D);
    addBoxNoBot(m, -0.42, 1.04, -1.802, -0.08, 1.34, -1.794, 16, PAL.glassDark);
    addBoxNoBot(m,  0.08, 1.04, -1.802,  0.42, 1.34, -1.794, 16, PAL.glassDark);
    addBoxNoBot(m, -0.62, 0.18, -1.92, 0.62, 0.32, -1.78, 16, PAL.chrome);
    addBoxNoBot(m, -0.26, 0.32, -1.90, 0.26, 0.36, -1.78, 16, PAL.alloy);
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.52 : -0.60, x1 = sx > 0 ? 0.60 : -0.52;
      addBoxNoBot(m, x0, 0.46, -1.796, x1, 0.72, -1.782, 17, PAL.taillight);
    }

    // Rooftop folded golden hard-shell taco sign, lengthwise along Z (front-to-back).
    // Side / 3/4 view sees the crescent half-moon: bottom spine rises toward both ends,
    // top rim stays level, two shell halves open upward into a V/U pocket.
    const rz = -0.30;
    const roofY = 1.68;
    const halfLen = 0.72;
    const yBot = 1.82;
    const rimY = 2.30;
    const endLift = 0.32;
    const shellGold = [0.96, 0.70, 0.14, 2];
    const shellToast = [0.68, 0.42, 0.10, 2];
    const shellRim = [0.84, 0.54, 0.12, 2];
    const shellIn = [0.88, 0.60, 0.18, 2];
    const beef = [0.34, 0.17, 0.08, 2];
    const lettuce = [0.26, 0.72, 0.14, 2];
    const lettuceDk = [0.16, 0.52, 0.10, 2];
    const tomato = [0.90, 0.10, 0.07, 2];
    const cheese = [0.98, 0.42, 0.04, 2];
    const strutDk = [0.10, 0.10, 0.12, 2];

    // Left rim -> bottom spine -> right rim. h = 0 at spine, h = 1 at rim.
    const outerP = [
      [-0.34, 1.00], [-0.29, 0.56], [-0.16, 0.16], [0.00, 0.00],
      [0.16, 0.16], [0.29, 0.56], [0.34, 1.00],
    ];
    const innerP = [
      [-0.285, 1.00], [-0.235, 0.58], [-0.115, 0.24], [0.00, 0.11],
      [0.115, 0.24], [0.235, 0.58], [0.285, 1.00],
    ];
    const NS = 6;
    const stations = [];
    for (let i = 0; i <= NS; i++) {
      const s = -1 + (2 * i) / NS;
      const lift = endLift * s * s;
      const bottomY = yBot + lift;
      const height = rimY - bottomY;
      const xScale = 1 - 0.14 * s * s;
      const z = rz + s * halfLen;
      const map = (prof) => prof.map(([x, h]) => [x * xScale, bottomY + h * height, z]);
      stations.push({ outer: map(outerP), inner: map(innerP) });
    }

    for (let i = 0; i < NS; i++) {
      const A = stations[i], B = stations[i + 1];
      for (let k = 0; k < outerP.length - 1; k++) {
        const spine = (k === 2 || k === 3);
        m.addQuad(A.outer[k], A.outer[k + 1], B.outer[k + 1], B.outer[k], 16, spine ? shellToast : shellGold);
        m.addQuad(A.inner[k], B.inner[k], B.inner[k + 1], A.inner[k + 1], 16, shellIn);
      }
      m.addQuad(A.outer[0], B.outer[0], B.inner[0], A.inner[0], 16, shellRim);
      const last = outerP.length - 1;
      m.addQuad(A.inner[last], B.inner[last], B.outer[last], A.outer[last], 16, shellRim);
    }
    const capRing = (st, front) => {
      for (let k = 0; k < outerP.length - 1; k++) {
        const o0 = st.outer[k], o1 = st.outer[k + 1];
        const n0 = st.inner[k], n1 = st.inner[k + 1];
        if (front) m.addQuad(o0, n0, n1, o1, 16, shellToast);
        else m.addQuad(o1, n1, n0, o0, 16, shellToast);
      }
    };
    capRing(stations[NS], true);
    capRing(stations[0], false);

    // Two short dark struts from the roof up into the curved spine.
    for (const s of [-0.40, 0.40]) {
      const z = rz + s * halfLen;
      const bottomY = yBot + endLift * s * s;
      addBoxNoBot(m, -0.026, roofY, z - 0.026, 0.026, bottomY + 0.015, z + 0.026, 16, strutDk);
    }

    // Beef strip low inside the pocket, kept in the deep middle so it cannot poke through the raised ends.
    addBoxNoBot(m, -0.065, yBot + 0.20, rz - 0.30, 0.065, rimY + 0.025, rz + 0.42, 16, beef);

    // Lettuce chunks along the crest, separated so each reads as a chunk peeking above the rim.
    const lettuceBits = [
      [-0.40, -0.04, 0.075, 0.12, false],
      [-0.16, 0.05, 0.070, 0.15, true],
      [0.08, -0.05, 0.075, 0.13, false],
      [0.32, 0.04, 0.070, 0.11, true],
    ];
    for (const [sz, sx, hw, rise, dark] of lettuceBits) {
      const z = rz + sz;
      addBoxNoBot(m, sx - hw, rimY - 0.08, z - 0.055, sx + hw, rimY + rise, z + 0.055, 16, dark ? lettuceDk : lettuce);
    }

    // Bright-red tomato cubes peeking between the lettuce.
    for (const [sz, sx, rise] of [[-0.28, 0.11, 0.10], [0.00, 0.12, 0.11], [0.22, 0.10, 0.09]]) {
      const z = rz + sz;
      addBoxNoBot(m, sx - 0.040, rimY - 0.03, z - 0.038, sx + 0.040, rimY + rise, z + 0.038, 16, tomato);
    }
    // Warm orange-gold cheese bits.
    for (const [sz, sx, rise] of [[-0.46, 0.06, 0.06], [-0.06, 0.07, 0.07], [0.42, -0.05, 0.055]]) {
      const z = rz + sz;
      addBoxNoBot(m, sx - 0.026, rimY - 0.02, z - 0.048, sx + 0.026, rimY + rise, z + 0.048, 16, cheese);
    }

    for (const sx of [-1, 1]) {
      for (const wz of [wzF, wzR]) {
        addBoxNoBot(m, sx > 0 ? 0.32 : -0.46, 0.14, wz - 0.30, sx > 0 ? 0.46 : -0.32, 0.50, wz + 0.30, 16, PAL.wheelWell);
        addArchSM(m, sx, wz, cy, rW + 0.02, sx * 0.615, sx * 0.655, B2.tacoTeal, 6);
      }
    }
    addWheelsAt(m, [-0.56, 0.56], [wzF, wzR], rW, 0.085, segs, 5);
    return recenterZ(m);
  }

  // Rear-facing spare tire (cylinder along Z) with spoked face.
  function addSpareZ(m, cx, cy, czRear, depth, r, segs, spokes) {
    const z0 = czRear, z1 = czRear + depth;
    m.addCylinderAxis([cx, cy, z0], [cx, cy, z1], r, r, segs, 16, PAL.tire, true, false, false);
    const rRim = r * 0.62, rHub = r * 0.22;
    const zf = z0 - 0.004;
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
      const p = (a, rr, z) => [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, z];
      m.addQuad(p(a1, r, z0), p(a0, r, z0), p(a0, rRim, z0), p(a1, rRim, z0), 16, PAL.tire, [0, 0, -1]);
      m.addQuad(p(a1, rRim, z0), p(a0, rRim, z0), p(a0, rRim * 0.94, zf), p(a1, rRim * 0.94, zf), 16, PAL.alloy);
      m.addTri([cx, cy, zf], p(a1, rRim * 0.94, zf), p(a0, rRim * 0.94, zf), 16, PAL.grilleDark, [0, 0, -1], [0, 0, -1], [0, 0, -1]);
    }
    const xs = zf - 0.006;
    for (let k = 0; k < spokes; k++) {
      const a = -Math.PI / 2 + k * (Math.PI * 2 / spokes);
      const ca = Math.cos(a), sa = Math.sin(a);
      const tx = -sa, ty = ca;
      const wHub = r * 0.07, wTip = r * 0.13;
      const q = (rr, w, s) => [cx + ca * rr + tx * w * s, cy + sa * rr + ty * w * s, xs];
      m.addQuad(q(rHub, wHub, 1), q(r * 0.56, wTip, 1), q(r * 0.56, wTip, -1), q(rHub, wHub, -1), 16, PAL.chrome, [0, 0, -1]);
    }
    m.addCylinderAxis([cx, cy, xs - 0.012], [cx, cy, zf], rHub, rHub, 8, 16, PAL.chrome, false, true, false);
  }

  // =========================================================================
  // 4. URBAN SUV 4x4 — boxy forest-green 4x4, cladding, roof rack, tailgate spare
  // =========================================================================
  function buildSuvSafeMax(paint) {
    const m = new CabMeshBuilder();
    const P = paintOf(paint, B2.suvGreen);
    const T = tint(P, 1.22, 0.04);
    const D = tint(P, 0.70);
    const segs = 10;
    const rW = 0.28;
    const wzF = 1.12, wzR = -1.02;
    const cy = wheelCenterY(rW, segs);

    addBoxNoBot(m, -0.40, 0.16, -1.70, 0.40, 0.36, 1.78, 16, PAL.rubber);
    // skid plate under the nose
    addBoxNoBot(m, -0.34, 0.20, 1.62, 0.34, 0.30, 1.92, 16, PAL.alloy);

    // Lower body
    addBoxNoBot(m, -0.62, 0.40, -1.78, 0.62, 0.92, 1.86, 16, P);
    // hood, slightly crowned, dropping to the nose
    m.addQuad([-0.58, 0.98, 0.92], [0.58, 0.98, 0.92], [0.56, 0.92, 1.86], [-0.56, 0.92, 1.86], 16, P);
    m.addQuad([-0.62, 0.92, 1.86], [0.62, 0.92, 1.86], [0.56, 0.92, 1.86], [-0.56, 0.92, 1.86], 16, P);
    for (const sx of [-1, 1]) {
      m.addQuad([sx * 0.62, 0.92, 0.92], [sx * 0.62, 0.92, 1.86], [sx * 0.56, 0.92, 1.86], [sx * 0.58, 0.98, 0.92], 16, P);
      // hood side filler from body top 0.92
    }
    m.addQuad([-0.62, 0.92, 0.92], [0.62, 0.92, 0.92], [0.58, 0.98, 0.92], [-0.58, 0.98, 0.92], 16, P, [0, 0, -1]);

    // Greenhouse: upright boxy cabin
    m.addFrustum(-0.60, 0.60, -1.74, 0.90, 0.92, -0.56, 0.56, -1.70, 0.62, 1.62, 16, B2.privacy, true, true);
    // roof
    m.addFrustum(-0.57, 0.57, -1.71, 0.64, 1.61, -0.54, 0.54, -1.68, 0.60, 1.68, 16, P, false, false);
    for (const sx of [-1, 1]) {
      m.addStrut([sx * 0.605, 0.93, 0.89], [sx * 0.565, 1.61, 0.625], 0.06, 0.05, 16, P); // A
      m.addStrut([sx * 0.605, 0.93, -0.10], [sx * 0.565, 1.61, -0.10], 0.05, 0.045, 16, P); // B
      m.addStrut([sx * 0.605, 0.93, -0.95], [sx * 0.565, 1.61, -0.95], 0.05, 0.045, 16, P); // C
      m.addStrut([sx * 0.605, 0.93, -1.73], [sx * 0.565, 1.61, -1.695], 0.06, 0.05, 16, P); // D
      // beltline trim
      sideStrip(m, sx, sx * 0.623, 0.90, 0.935, -1.76, 0.90, PAL.black);
      // door seams + handles
      sideStrip(m, sx, sx * 0.623, 0.46, 0.90, -0.12, -0.105, D);
      sideStrip(m, sx, sx * 0.623, 0.46, 0.90, 0.8825, 0.8975, D);
      sideStrip(m, sx, sx * 0.623, 0.46, 0.90, -0.98, -0.965, D);
      sideStrip(m, sx, sx * 0.626, 0.82, 0.855, 0.10, 0.24, PAL.chrome);
      sideStrip(m, sx, sx * 0.626, 0.82, 0.855, -0.80, -0.66, PAL.chrome);
      // mirrors
      addBoxNoBot(m, sx > 0 ? 0.60 : -0.78, 1.00, 0.66, sx > 0 ? 0.78 : -0.60, 1.04, 0.72, 16, PAL.black);
      addBoxNoBot(m, sx > 0 ? 0.72 : -0.84, 0.94, 0.60, sx > 0 ? 0.84 : -0.72, 1.16, 0.74, 16, PAL.black);
      m.addQuad([sx > 0 ? 0.73 : -0.83, 0.96, 0.592], [sx > 0 ? 0.83 : -0.73, 0.96, 0.592], [sx > 0 ? 0.83 : -0.73, 1.14, 0.592], [sx > 0 ? 0.73 : -0.83, 1.14, 0.592], 16, PAL.mirrorFace, [0, 0, -1]);
      // black wheel-arch cladding + rocker cladding
      sideStrip(m, sx, sx * 0.626, 0.40, 0.50, -1.77, 1.85, B2.cladding);
      addBoxNoBot(m, sx > 0 ? 0.62 : -0.68, 0.36, -1.76, sx > 0 ? 0.68 : -0.62, 0.46, 1.84, 16, B2.cladding);
      // side steps
      addBoxNoBot(m, sx > 0 ? 0.62 : -0.74, 0.30, -0.90, sx > 0 ? 0.74 : -0.62, 0.35, 0.80, 16, PAL.black);
    }

    // Roof luggage rack: side rails + crossbars
    for (const sx of [-1, 1]) {
      addBoxNoBot(m, sx * 0.46 - 0.025, 1.68, -1.56, sx * 0.46 + 0.025, 1.76, 0.46, 16, B2.rack);
      for (const z of [-1.52, 0.42]) addBoxNoBot(m, sx * 0.46 - 0.02, 1.66, z - 0.03, sx * 0.46 + 0.02, 1.70, z + 0.03, 16, B2.rack);
    }
    for (const z of [-1.40, -0.90, -0.40, 0.10]) {
      addBoxNoBot(m, -0.48, 1.74, z - 0.025, 0.48, 1.78, z + 0.025, 16, B2.rack);
    }

    // Front: grille, headlights, bumper
    addBoxNoBot(m, -0.64, 0.30, 1.86, 0.64, 0.46, 2.00, 16, B2.cladding);
    addBoxNoBot(m, -0.30, 0.56, 1.855, 0.30, 0.88, 1.885, 16, PAL.grilleDark);
    for (const gy of [0.62, 0.71, 0.80]) addBoxNoBot(m, -0.28, gy - 0.012, 1.88, 0.28, gy + 0.012, 1.90, 16, PAL.chrome);
    m.addQuad([-0.11, 0.33, 2.012], [0.11, 0.33, 2.012], [0.11, 0.43, 2.012], [-0.11, 0.43, 2.012], 16, PAL.plate, [0, 0, 1]);
    for (const sx of [-1, 1]) {
      const x0 = Math.min(sx * 0.33, sx * 0.58), x1 = Math.max(sx * 0.33, sx * 0.58);
      addBoxNoBot(m, x0, 0.62, 1.855, x1, 0.86, 1.895, 16, PAL.black);
      const ix0 = Math.min(sx * 0.35, sx * 0.56), ix1 = Math.max(sx * 0.35, sx * 0.56);
      addBoxNoBot(m, ix0, 0.64, 1.89, ix1, 0.84, 1.905, 17, PAL.headlight);
      // fog lamps
      const fx0 = Math.min(sx * 0.40, sx * 0.54), fx1 = Math.max(sx * 0.40, sx * 0.54);
      addBoxNoBot(m, fx0, 0.33, 1.995, fx1, 0.42, 2.01, 17, PAL.headlight);
    }

    // Rear tailgate, glass, spare tire, bumper, taillights
    addBoxNoBot(m, -0.56, 1.06, -1.79, 0.56, 1.56, -1.745, 16, B2.privacy);
    addBoxNoBot(m, -0.62, 0.40, -1.80, 0.62, 0.50, -1.78, 16, B2.cladding);
    addSpareZ(m, 0.0, 1.00, -1.98, 0.18, 0.27, 10, 6);
    // spare mount bracket
    addBoxNoBot(m, -0.05, 0.92, -1.81, 0.05, 1.08, -1.78, 16, PAL.black);
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.46 : -0.60, x1 = sx > 0 ? 0.60 : -0.46;
      addBoxNoBot(m, x0, 0.62, -1.81, x1, 1.02, -1.785, 17, PAL.taillight);
    }
    addBoxNoBot(m, -0.64, 0.28, -1.92, 0.64, 0.42, -1.78, 16, B2.cladding);
    m.addQuad([0.11, 0.52, -1.812], [-0.11, 0.52, -1.812], [-0.11, 0.62, -1.812], [0.11, 0.62, -1.812], 16, PAL.plate, [0, 0, -1]);

    // Wheel arches with black cladding flares
    for (const sx of [-1, 1]) {
      for (const wz of [wzF, wzR]) {
        addBoxNoBot(m, sx > 0 ? 0.32 : -0.46, 0.16, wz - 0.34, sx > 0 ? 0.46 : -0.32, 0.56, wz + 0.34, 16, PAL.wheelWell);
        addArchSM(m, sx, wz, cy, rW + 0.03, sx * 0.615, sx * 0.69, B2.cladding, 6);
      }
    }
    addWheelsAt(m, [-0.58, 0.58], [wzF, wzR], rW, 0.10, segs, 6);
    return recenterZ(m);
  }

  // =========================================================================
  // 5. STRETCH LIMOUSINE — elongated obsidian sedan, privacy glass, opera lamps
  // =========================================================================
  function buildStretchLimoSafeMax(paint) {
    const m = new CabMeshBuilder();
    const P = paintOf(paint, B2.limoBlack);
    const T = tint(P, 1.0, 0.05);
    const segs = 12;
    const rW = 0.23;
    const wzF = 1.52, wzR = -1.50;
    const cy = wheelCenterY(rW, segs);

    addBoxNoBot(m, -0.36, 0.10, -2.10, 0.36, 0.24, 2.10, 16, PAL.rubber);
    // lower body
    addBoxNoBot(m, -0.58, 0.26, -2.22, 0.58, 0.66, 2.16, 16, P);
    // hood: long, slightly dropping to the nose
    m.addQuad([-0.55, 0.72, 1.30], [0.55, 0.72, 1.30], [0.52, 0.64, 2.16], [-0.52, 0.64, 2.16], 16, T);
    m.addQuad([-0.58, 0.66, 2.16], [0.58, 0.66, 2.16], [0.52, 0.64, 2.16], [-0.52, 0.64, 2.16], 16, P);
    for (const sx of [-1, 1]) {
      m.addQuad([sx * 0.58, 0.66, 1.30], [sx * 0.58, 0.66, 2.16], [sx * 0.52, 0.64, 2.16], [sx * 0.55, 0.72, 1.30], 16, P);
    }
    // trunk deck
    m.addQuad([-0.55, 0.70, -1.62], [-0.52, 0.66, -2.22], [0.52, 0.66, -2.22], [0.55, 0.70, -1.62], 16, T);
    m.addQuad([-0.52, 0.66, -2.22], [-0.58, 0.66, -2.22], [0.58, 0.66, -2.22], [0.52, 0.66, -2.22], 16, P);
    for (const sx of [-1, 1]) {
      m.addQuad([sx * 0.58, 0.66, -2.22], [sx * 0.58, 0.66, -1.62], [sx * 0.55, 0.70, -1.62], [sx * 0.52, 0.66, -2.22], 16, P);
    }

    // Long greenhouse with privacy glass
    m.addFrustum(-0.54, 0.54, -1.64, 1.30, 0.66, -0.48, 0.48, -1.50, 0.98, 1.22, 16, B2.privacy, true, true);
    m.addFrustum(-0.49, 0.49, -1.52, 1.00, 1.21, -0.45, 0.45, -1.46, 0.94, 1.27, 16, P, false, false);
    const pillars = [
      [1.29, 0.975, 0.06],   // A
      [0.62, 0.62, 0.045],
      [-0.10, -0.10, 0.05],
      [-0.80, -0.80, 0.05],
      [-1.63, -1.495, 0.06], // C/rear
    ];
    for (const sx of [-1, 1]) {
      for (const [zb, zt, w] of pillars) {
        m.addStrut([sx * 0.545, 0.67, zb], [sx * 0.485, 1.21, zt], w, 0.045, 16, P);
      }
      // chrome beltline trim
      sideStrip(m, sx, sx * 0.583, 0.64, 0.675, -2.20, 2.14, PAL.chrome);
      // chrome window surround strips (top rail under roof edge)
      sideStrip(m, sx, sx * 0.50, 1.17, 1.20, -1.46, 0.94, PAL.chrome);
      // chrome rocker trim
      sideStrip(m, sx, sx * 0.583, 0.27, 0.30, -2.18, 2.12, PAL.chrome);
      // door seams
      for (const z of [0.60, -0.12, -0.82]) sideStrip(m, sx, sx * 0.583, 0.30, 0.64, z, z + 0.012, B2.limoSheen);
      // handles
      for (const z of [0.30, -0.46]) sideStrip(m, sx, sx * 0.586, 0.57, 0.60, z, z + 0.12, PAL.chrome);
      // opera lamps on the middle pillars (small glowing rectangles)
      for (const z of [-0.10, -0.80]) {
        const x0 = sx > 0 ? 0.545 : -0.565, x1 = sx > 0 ? 0.565 : -0.545;
        addBoxNoBot(m, x0, 0.98, z - 0.035, x1, 1.10, z + 0.035, 17, B2.opera);
      }
      // mirrors
      addBoxNoBot(m, sx > 0 ? 0.56 : -0.70, 0.74, 1.10, sx > 0 ? 0.70 : -0.56, 0.77, 1.16, 16, P);
      addBoxNoBot(m, sx > 0 ? 0.66 : -0.76, 0.70, 1.06, sx > 0 ? 0.76 : -0.66, 0.86, 1.18, 16, P);
      m.addQuad([sx > 0 ? 0.67 : -0.75, 0.72, 1.052], [sx > 0 ? 0.75 : -0.67, 0.72, 1.052], [sx > 0 ? 0.75 : -0.67, 0.84, 1.052], [sx > 0 ? 0.67 : -0.75, 0.84, 1.052], 16, PAL.mirrorFace, [0, 0, -1]);
    }

    // Front: wide luxury chrome grille, headlights, bumper
    addBoxNoBot(m, -0.60, 0.18, 2.16, 0.60, 0.32, 2.28, 16, PAL.chrome);
    addBoxNoBot(m, -0.30, 0.36, 2.155, 0.30, 0.62, 2.19, 16, PAL.grilleDark);
    for (let gx = -0.26; gx <= 0.261; gx += 0.052) {
      m.addQuad([gx - 0.008, 0.37, 2.196], [gx + 0.008, 0.37, 2.196], [gx + 0.008, 0.61, 2.196], [gx - 0.008, 0.61, 2.196], 16, PAL.chrome, [0, 0, 1]);
    }
    addBoxNoBot(m, -0.32, 0.62, 2.15, 0.32, 0.65, 2.20, 16, PAL.chrome);
    // hood ornament
    addBoxNoBot(m, -0.012, 0.70, 1.36, 0.012, 0.80, 1.39, 16, PAL.chrome);
    m.addQuad([-0.11, 0.20, 2.292], [0.11, 0.20, 2.292], [0.11, 0.29, 2.292], [-0.11, 0.29, 2.292], 16, PAL.plate, [0, 0, 1]);
    for (const sx of [-1, 1]) {
      const x0 = Math.min(sx * 0.33, sx * 0.55), x1 = Math.max(sx * 0.33, sx * 0.55);
      addBoxNoBot(m, x0, 0.42, 2.155, x1, 0.60, 2.19, 16, PAL.chrome);
      const ix0 = Math.min(sx * 0.345, sx * 0.535), ix1 = Math.max(sx * 0.345, sx * 0.535);
      addBoxNoBot(m, ix0, 0.435, 2.185, ix1, 0.585, 2.20, 17, PAL.headlight);
    }

    // Rear: taillights, bumper, dual exhausts
    addBoxNoBot(m, -0.60, 0.18, -2.34, 0.60, 0.32, -2.22, 16, PAL.chrome);
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.36 : -0.56, x1 = sx > 0 ? 0.56 : -0.36;
      addBoxNoBot(m, x0, 0.46, -2.235, x1, 0.60, -2.215, 17, PAL.taillight);
      m.addCylinderAxis([sx * 0.36, 0.16, -2.22], [sx * 0.36, 0.16, -2.36], 0.035, 0.038, 8, 16, PAL.chrome, false, false, false);
    }
    m.addQuad([0.11, 0.36, -2.232], [-0.11, 0.36, -2.232], [-0.11, 0.46, -2.232], [0.11, 0.46, -2.232], 16, PAL.plate, [0, 0, -1]);

    for (const sx of [-1, 1]) {
      for (const wz of [wzF, wzR]) {
        addBoxNoBot(m, sx > 0 ? 0.30 : -0.42, 0.12, wz - 0.28, sx > 0 ? 0.42 : -0.30, 0.46, wz + 0.28, 16, PAL.wheelWell);
        addArchSM(m, sx, wz, cy, rW + 0.02, sx * 0.575, sx * 0.61, T, 6);
      }
    }
    addWheelsAt(m, [-0.53, 0.53], [wzF, wzR], rW, 0.08, segs, 8);
    // chrome window divider trim on the privacy glass pillars (both flanks)
    for (const sx of [-1, 1]) {
      for (const z of [0.62, -0.10, -0.80]) {
        sideStrip(m, sx, sx * 0.548, 0.70, 1.18, z - 0.012, z + 0.012, PAL.chrome);
      }
      // chrome door handles already; add small chrome fender-skirt trim behind rear wheels
      sideStrip(m, sx, sx * 0.584, 0.36, 0.40, -2.18, -1.86, PAL.chrome);
      sideStrip(m, sx, sx * 0.584, 0.36, 0.40, 1.86, 2.12, PAL.chrome);
    }
    // chrome roof-rail drip trim along the top edge of the privacy glass
    for (const sx of [-1, 1]) {
      m.addStrut([sx * 0.49, 1.20, -1.48], [sx * 0.49, 1.20, 0.96], 0.018, 0.018, 16, PAL.chrome);
    }
    // small chrome bumper guards (front and rear)
    for (const sx of [-1, 1]) {
      addBoxNoBot(m, sx * 0.40 - 0.025, 0.18, 2.28, sx * 0.40 + 0.025, 0.40, 2.31, 16, PAL.chrome);
      addBoxNoBot(m, sx * 0.40 - 0.025, 0.18, -2.37, sx * 0.40 + 0.025, 0.40, -2.34, 16, PAL.chrome);
    }
    // chrome rocker panel strip low on each flank + front fender chrome spear
    for (const sx of [-1, 1]) {
      sideStrip(m, sx, sx * 0.583, 0.31, 0.345, -2.10, 2.06, PAL.chrome);
    }
    const res = recenterZ(m);
    // keep overall length within the ~4.2-4.6 stretch-limo target
    const k = 4.56 / (res.zMax - res.zMin);
    if (k < 1) {
      for (let i = 0; i < m.v.length; i += 13) m.v[i + 2] *= k;
      res.zMin *= k; res.zMax *= k;
    }
    const out = m.toResult();
    out.zMin = res.zMin; out.zMax = res.zMax;
    return out;
  }
  globalScope.buildTruckJetSkiSafeMax = buildTruckJetSkiSafeMax;
  globalScope.buildGarbageTruckSafeMax = buildGarbageTruckSafeMax;
  globalScope.buildFoodTruckSafeMax = buildFoodTruckSafeMax;
  globalScope.buildSuvSafeMax = buildSuvSafeMax;
  globalScope.buildStretchLimoSafeMax = buildStretchLimoSafeMax;
  globalScope.Batch2Models = { buildTruckJetSkiSafeMax, buildGarbageTruckSafeMax, buildFoodTruckSafeMax, buildSuvSafeMax, buildStretchLimoSafeMax };
})(typeof window !== "undefined" ? window : globalThis);

"use strict";
// Safe Max Batch 3 (5 new street vehicles) for You Dropped The Ball (v130): postal mail truck, concrete mixer, vintage camper van, city hatchback, flatbed tow truck.
// Vertex format: 13 floats/vertex -> pos(3), norm(3), uv(2), mat(1), extra(4)
// Local origin: centered at (0, 0, 0), wheels resting on y = 0, facing +Z.
// Matches buildCabSafeMax() conventions in cab_models.js.

(function (globalScope) {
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
        m.addTri([xRimDish, cy, cz], d0, d1, 16, PAL.grilleDark, nOut, nOut, nOut);
        m.addTri([xHubOut, cy, cz], h0, h1, 16, PAL.chrome, nOut, nOut, nOut);
      } else {
        m.addQuad(o1, o0, r0, r1, 16, PAL.tire, nOut);
        m.addQuad(r1, r0, d0, d1, 16, PAL.alloy);
        m.addTri([xRimDish, cy, cz], d1, d0, 16, PAL.grilleDark, nOut, nOut, nOut);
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
  // Batch 3 shared helpers
  // =========================================================================
  const B3 = {
    postalWhite: [0.93, 0.94, 0.95, 2],
    postalNavy:  [0.07, 0.14, 0.40, 2],
    postalRed:   [0.80, 0.10, 0.12, 2],
    mixerOrange: [0.96, 0.46, 0.06, 2],
    drumGrey:    [0.76, 0.78, 0.80, 2],
    drumGreyDk:  [0.55, 0.57, 0.60, 2],
    steel:       [0.34, 0.36, 0.39, 2],
    steelDk:     [0.20, 0.21, 0.23, 2],
    diamond:     [0.64, 0.67, 0.71, 2],
    diamondLt:   [0.82, 0.85, 0.88, 2],
    camperTeal:  [0.18, 0.62, 0.60, 2],
    camperCream: [0.95, 0.91, 0.80, 2],
    wood:        [0.62, 0.44, 0.25, 2],
    woodDk:      [0.44, 0.30, 0.16, 2],
    surf:        [0.97, 0.80, 0.22, 2],
    surfStripe:  [0.90, 0.22, 0.24, 2],
    hatchLime:   [0.60, 0.82, 0.12, 2],
    towAmber:    [0.98, 0.70, 0.08, 2],
    beacon:      [1.00, 0.62, 0.12, 7],
    beaconBase:  [0.18, 0.18, 0.20, 2],
    curtain:     [0.84, 0.76, 0.60, 2],
  };

  // Front-facing (+Z) plate
  function frontPlate(m, x0, x1, y0, y1, z, col, mat) {
    m.addQuad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], mat || 16, col, [0, 0, 1]);
  }
  // Rear-facing (-Z) plate
  function rearPlate(m, x0, x1, y0, y1, z, col, mat) {
    m.addQuad([x1, y0, z], [x0, y0, z], [x0, y1, z], [x1, y1, z], mat || 16, col, [0, 0, -1]);
  }
  function topPlate(m, x0, x1, z0, z1, y, col) {
    m.addQuad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], 16, col, [0, 1, 0]);
  }
  // Box mirrored onto side sx (+1 / -1); xIn/xOut are positive distances from center
  function sideBox(m, sx, xIn, xOut, y0, y1, z0, z1, mat, col) {
    const a = sx > 0 ? xIn : -xOut, b = sx > 0 ? xOut : -xIn;
    addBoxNoBot(m, a, y0, z0, b, y1, z1, mat, col);
  }
  // Dark wheel well + painted arch lip on one side
  function archSide(m, sx, wz, cy, rW, xBody, trim, halfLen) {
    const hl = halfLen || 0.30;
    sideBox(m, sx, xBody - 0.30, xBody - 0.17, 0.12, cy + rW * 0.85, wz - hl, wz + hl, 16, PAL.wheelWell);
    addArchSM(m, sx, wz, cy, rW + 0.02, sx * (xBody - 0.004), sx * (xBody + 0.034), trim, 6);
  }
  // Chrome hubcaps (vintage vans) laid over the alloy dish
  function addHubcaps(m, xs, wzs, r, hw, segs) {
    const cy = wheelCenterY(r, segs);
    for (const cx of xs) {
      const sx = cx >= 0 ? 1 : -1;
      const xFace = cx + sx * (hw - 0.020);
      const nOut = [sx, 0, 0];
      for (const wz of wzs) {
        const rc = r * 0.50;
        for (let i = 0; i < segs; i++) {
          const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
          const p0 = [xFace, cy + Math.sin(a0) * rc, wz + Math.cos(a0) * rc];
          const p1 = [xFace, cy + Math.sin(a1) * rc, wz + Math.cos(a1) * rc];
          const c = [xFace + sx * 0.016, cy, wz];
          if (sx > 0) m.addTri(c, p0, p1, 16, PAL.chrome, nOut, nOut, nOut);
          else m.addTri(c, p1, p0, 16, PAL.chrome, nOut, nOut, nOut);
        }
        const rd = r * 0.15, xd = xFace + sx * 0.018;
        for (let i = 0; i < 6; i++) {
          const a0 = (i / 6) * Math.PI * 2, a1 = ((i + 1) / 6) * Math.PI * 2;
          const p0 = [xd, cy + Math.sin(a0) * rd, wz + Math.cos(a0) * rd];
          const p1 = [xd, cy + Math.sin(a1) * rd, wz + Math.cos(a1) * rd];
          if (sx > 0) m.addTri([xd, cy, wz], p0, p1, 16, PAL.alloy, nOut, nOut, nOut);
          else m.addTri([xd, cy, wz], p1, p0, 16, PAL.alloy, nOut, nOut, nOut);
        }
      }
    }
  }
  // Side mirror on stalk
  function sideMirror(m, sx, xBody, y, z, col) {
    sideBox(m, sx, xBody - 0.01, xBody + 0.10, y, y + 0.03, z - 0.02, z + 0.02, 16, PAL.black);
    sideBox(m, sx, xBody + 0.08, xBody + 0.14, y - 0.12, y + 0.10, z - 0.05, z + 0.05, 16, col || PAL.black);
  }

  // =========================================================================
  // 1. POSTAL MAIL TRUCK (LLV) — boxy white delivery truck, sloped short hood
  // =========================================================================
  function buildMailTruckSafeMax(paint) {
    const m = new CabMeshBuilder();
    const P = paintOf(paint, B3.postalWhite);
    const T = tint(P, 0.90);
    const segs = 12, rW = 0.27;
    const wzF = 1.00, wzR = -0.96;
    const cy = wheelCenterY(rW, segs);
    const xb = 0.64;

    addBoxNoBot(m, -0.42, 0.14, -1.60, 0.42, 0.34, 1.60, 16, PAL.rubber);

    // Main box body, cab through tail
    addBoxNoBot(m, -xb, 0.34, -1.70, xb, 1.72, 0.60, 16, P);
    // Roof lip
    addBoxNoBot(m, -xb + 0.015, 1.72, -1.68, xb - 0.015, 1.755, 0.58, 16, T);

    // Short sloped hood: rear edge at cab front (z 0.60, top 1.02), nose (z 1.64, top 0.80)
    {
      const x0 = -0.62, x1 = 0.62;
      const zA = 0.60, zB = 1.66, yA = 1.02, yB = 0.80, yBot = 0.34;
      m.addQuad([x0, yB, zB], [x1, yB, zB], [x1, yA, zA], [x0, yA, zA], 16, P);
      m.addQuad([x0, yBot, zB], [x1, yBot, zB], [x1, yB, zB], [x0, yB, zB], 16, P, [0, 0, 1]);
      m.addQuad([x1, yBot, zB], [x1, yBot, zA], [x1, yA, zA], [x1, yB, zB], 16, P, [1, 0, 0]);
      m.addQuad([x0, yBot, zA], [x0, yBot, zB], [x0, yB, zB], [x0, yA, zA], 16, P, [-1, 0, 0]);
      // hood panel seam
      m.addQuad([-0.40, yB + 0.004, zB - 0.02], [0.40, yB + 0.004, zB - 0.02], [0.40, yA - 0.01, zA + 0.06], [-0.40, yA - 0.01, zA + 0.06], 16, tint(P, 0.97));
    }

    // Windshield, slightly raked, split into two panes.
    // Top stays in front of the cab face (z 0.60) so the glass reaches the side-window top (y 1.60).
    {
      const zB = 0.616, zT = 0.608;
      const yB = 1.06, yT = 1.60;
      m.addQuad([-0.57, yB, zB], [-0.016, yB, zB], [-0.016, yT, zT], [-0.55, yT, zT], 16, PAL.glass, [0, 0.04, 1]);
      m.addQuad([0.016, yB, zB], [0.57, yB, zB], [0.55, yT, zT], [0.016, yT, zT], 16, PAL.glass, [0, 0.04, 1]);
      m.addQuad([-0.016, yB, zB + 0.003], [0.016, yB, zB + 0.003], [0.016, yT, zT + 0.003], [-0.016, yT, zT + 0.003], 16, P, [0, 0, 1]);
      // Thin dark windshield wipers parked flush at the bottom of both panes (4 tris total, zero z-fighting)
      const zW = zB + 0.005;
      m.addQuad([-0.50, yB + 0.022, zW], [-0.09, yB + 0.044, zW - 0.0005], [-0.09, yB + 0.062, zW - 0.0008], [-0.50, yB + 0.040, zW - 0.0003], 16, PAL.black, [0, 0.04, 1]);
      m.addQuad([ 0.09, yB + 0.022, zW], [ 0.50, yB + 0.044, zW - 0.0005], [ 0.50, yB + 0.062, zW - 0.0008], [ 0.09, yB + 0.040, zW - 0.0003], 16, PAL.black, [0, 0.04, 1]);
    }

    // Side glass: cab door windows + cargo windows
    for (const sx of [-1, 1]) {
      const x = sx * (xb + 0.004);
      // cab door window (front)
      sideStrip(m, sx, x, 1.08, 1.60, 0.10, 0.56, PAL.glass);
      // door outline
      sideStrip(m, sx, x, 0.42, 1.62, 0.06, 0.072, tint(P, 0.72));
      sideStrip(m, sx, x, 0.42, 0.432, 0.06, 0.58, tint(P, 0.72));
      // handle
      sideStrip(m, sx, sx * (xb + 0.012), 0.92, 0.955, 0.12, 0.22, PAL.black);

      // Recessed sliding side door (curb side is +X here so the 3/4 view shows it): darker inset panel
      if (sx > 0) {
        sideStrip(m, sx, x, 0.40, 1.62, -0.62, 0.02, tint(P, 0.80));
        sideStrip(m, sx, sx * (xb + 0.008), 1.08, 1.56, -0.56, -0.06, PAL.glassDark);
        // slide track above door
        sideStrip(m, sx, sx * (xb + 0.010), 1.63, 1.665, -0.70, 0.10, PAL.alloy);
        sideStrip(m, sx, sx * (xb + 0.012), 0.90, 0.94, -0.56, -0.46, PAL.black);
        // vertical recess edges
        sideStrip(m, sx, sx * (xb + 0.008), 0.40, 1.62, -0.62, -0.606, tint(P, 0.62));
        sideStrip(m, sx, sx * (xb + 0.008), 0.40, 1.62, 0.006, 0.02, tint(P, 0.62));
      } else {
        // left side: small window in cargo area
        sideStrip(m, sx, x, 1.10, 1.56, -0.56, -0.08, PAL.glassDark);
      }
      // rear side window
      sideStrip(m, sx, x, 1.12, 1.56, -1.50, -0.86, PAL.glassDark);

      // USPS-style stripes: bold navy over red, full length including hood side
      sideStrip(m, sx, sx * (xb + 0.006), 0.78, 0.92, -1.69, 0.595, B3.postalNavy);
      sideStrip(m, sx, sx * (xb + 0.006), 0.70, 0.77, -1.69, 0.595, B3.postalRed);
      // hood side stripes follow the hood (hood is narrower: 0.62)
      sideStrip(m, sx, sx * 0.624, 0.66, 0.78, 0.60, 1.64, B3.postalNavy);
      sideStrip(m, sx, sx * 0.624, 0.59, 0.65, 0.60, 1.64, B3.postalRed);
      // eagle roundel hint: navy disc with white bar
      sideStrip(m, sx, sx * (xb + 0.010), 0.98, 1.06, -1.30, -0.86, B3.postalNavy);

      sideMirror(m, sx, xb, 1.36, 0.50, PAL.black);
      archSide(m, sx, wzF, cy, rW, xb, tint(P, 0.75), 0.31);
      archSide(m, sx, wzR, cy, rW, xb, tint(P, 0.75), 0.31);
    }

    // Front: dark grille, rectangular headlights, black rubber bumper
    frontPlate(m, -0.30, 0.30, 0.46, 0.72, 1.666, PAL.grilleDark);
    for (const gy of [0.52, 0.59, 0.66]) frontPlate(m, -0.28, 0.28, gy - 0.008, gy + 0.008, 1.670, PAL.alloy);
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.34 : -0.56, x1 = sx > 0 ? 0.56 : -0.34;
      addBoxNoBot(m, x0, 0.50, 1.66, x1, 0.70, 1.685, 16, PAL.black);
      frontPlate(m, x0 + 0.02, x1 - 0.02, 0.52, 0.68, 1.688, PAL.headlight, 17);
      // amber turn signal below
      frontPlate(m, x0 + 0.02, x1 - 0.02, 0.40, 0.47, 1.666, PAL.amber);
    }
    addBoxNoBot(m, -0.68, 0.18, 1.64, 0.68, 0.36, 1.80, 16, PAL.rubber);
    frontPlate(m, -0.12, 0.12, 0.21, 0.32, 1.804, PAL.plate);

    // Rear roll-up door with horizontal slats
    rearPlate(m, -0.52, 0.52, 0.42, 1.60, -1.704, FLEET.rollup);
    for (let i = 0; i < 8; i++) {
      const y = 0.50 + i * 0.135;
      rearPlate(m, -0.50, 0.50, y, y + 0.018, -1.708, FLEET.rollupDk);
    }
    // door frame
    rearPlate(m, -0.56, -0.52, 0.40, 1.64, -1.706, tint(P, 0.78));
    rearPlate(m, 0.52, 0.56, 0.40, 1.64, -1.706, tint(P, 0.78));
    rearPlate(m, -0.56, 0.56, 1.60, 1.64, -1.706, tint(P, 0.78));
    // rear stripes
    rearPlate(m, -xb, xb, 0.78, 0.92, -1.703, B3.postalNavy);
    rearPlate(m, -xb, xb, 0.70, 0.77, -1.703, B3.postalRed);
    // black rubber rear bumper
    addBoxNoBot(m, -0.68, 0.18, -1.84, 0.68, 0.36, -1.70, 16, PAL.rubber);
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.54 : -0.62, x1 = sx > 0 ? 0.62 : -0.54;
      addBoxNoBot(m, x0, 0.40, -1.725, x1, 0.66, -1.704, 17, PAL.taillight);
    }
    rearPlate(m, -0.11, 0.11, 0.42, 0.53, -1.712, PAL.plate);

    // Small roof vent
    addBoxNoBot(m, -0.16, 1.755, -0.70, 0.16, 1.84, -0.40, 16, PAL.white);
    addBoxNoBot(m, -0.18, 1.84, -0.72, 0.18, 1.865, -0.38, 16, tint(P, 0.85));

    // Rear corner marker lamps
    for (const sx of [-1, 1]) sideBox(m, sx, xb - 0.005, xb + 0.012, 1.60, 1.68, -1.66, -1.56, 16, PAL.amber);
    // Sliding-door window frame, cab mirror stalks already, plus side steps under doors
    for (const sx of [-1, 1]) {
      sideBox(m, sx, xb - 0.01, xb + 0.06, 0.30, 0.36, 0.02, 0.52, 16, PAL.rubber);
      sideStrip(m, sx, sx * (xb + 0.009), 1.06, 1.09, -1.52, -0.84, tint(P, 0.7));
      sideStrip(m, sx, sx * (xb + 0.009), 1.54, 1.58, -1.52, -0.84, tint(P, 0.7));
    }
    sideStrip(m, 1, xb + 0.012, 1.06, 1.09, -0.58, -0.04, PAL.black);
    sideStrip(m, 1, xb + 0.012, 1.54, 1.58, -0.58, -0.04, PAL.black);
    // front bumper corner caps
    for (const sx of [-1, 1]) sideBox(m, sx, 0.62, 0.70, 0.18, 0.36, 1.64, 1.80, 16, PAL.rubber);
    // Postal eagle roundels on both flanks + vertical grille bars + cab visor
    for (const sx of [-1, 1]) {
      sideStrip(m, sx, sx * (xb + 0.012), 1.00, 1.04, -1.26, -0.90, PAL.white);
      sideStrip(m, sx, sx * (xb + 0.008), 0.36, 1.68, -1.69, -1.676, tint(P, 0.78));
      sideStrip(m, sx, sx * 0.626, 0.84, 0.88, 0.70, 1.50, tint(P, 0.80));
    }
    for (const gx of [-0.18, -0.06, 0.06, 0.18]) frontPlate(m, gx - 0.008, gx + 0.008, 0.47, 0.71, 1.672, PAL.alloy);
    addBoxNoBot(m, -0.60, 1.62, 0.58, 0.60, 1.68, 0.70, 16, tint(P, 0.88));
    // rear bumper step pads
    addBoxNoBot(m, -0.22, 0.36, -1.86, 0.22, 0.40, -1.72, 16, PAL.alloy);
    // Extra LLV detail: side marker lamps, rub rails, rear door handle, mud flaps
    for (const sx of [-1, 1]) {
      sideStrip(m, sx, sx * (xb + 0.010), 0.46, 0.52, 1.30, 1.52, PAL.amber);
      sideStrip(m, sx, sx * (xb + 0.010), 0.46, 0.52, -1.62, -1.42, PAL.taillight ? PAL.amber : PAL.amber);
      // black rub rail along the lower body
      sideStrip(m, sx, sx * (xb + 0.008), 0.40, 0.46, -1.68, 0.58, PAL.rubber);
      sideBox(m, sx, xb - 0.02, xb + 0.03, 0.10, 0.36, wzR - 0.46, wzR - 0.40, 16, PAL.rubber);
      // window frames
      sideStrip(m, sx, sx * (xb + 0.007), 1.58, 1.62, 0.08, 0.58, tint(P, 0.75));
    }
    // rear roll-up door pull handle
    rearPlate(m, -0.10, 0.10, 0.46, 0.52, -1.712, PAL.black);
    // hood latch
    frontPlate(m, -0.04, 0.04, 0.74, 0.78, 1.664, PAL.black);
    // roof marker lamps
    for (const sx of [-1, 1]) sideBox(m, sx, 0.46, 0.54, 1.755, 1.80, 0.40, 0.50, 16, PAL.amber);
    addBoxNoBot(m, -0.05, 1.755, 0.46, 0.05, 1.80, 0.54, 16, PAL.amber);
    addWheelsAt(m, [-0.58, 0.58], [wzF, wzR], rW, 0.085, segs, 5);
    return recenterZ(m);
  }

  // =========================================================================
  // 2. CONCRETE MIXER TRUCK — heavy cab + angled faceted drum, chute, A-frame
  // =========================================================================
  function buildConcreteMixerSafeMax(paint) {
    const m = new CabMeshBuilder();
    const P = paintOf(paint, B3.mixerOrange);
    const T = tint(P, 1.12, 0.02);
    const D = tint(P, 0.72);
    const segs = 10, rW = 0.34;
    const wzF = 1.62, wzR1 = -0.55, wzR2 = -1.35;
    const cy = wheelCenterY(rW, segs);

    // chassis frame rails
    addBoxNoBot(m, -0.40, 0.30, -2.25, 0.40, 0.52, 2.30, 16, B3.steelDk);
    sideBox(m, 1, 0.40, 0.46, 0.34, 0.50, -2.20, 2.20, 16, B3.steel);
    sideBox(m, -1, 0.40, 0.46, 0.34, 0.50, -2.20, 2.20, 16, B3.steel);

    // ---- Cab (conventional heavy truck) ----
    // hood
    addBoxNoBot(m, -0.56, 0.52, 1.30, 0.56, 1.22, 2.28, 16, P);
    // hood top slightly crowned via bevel shoulders
    m.addFrustum(-0.56, 0.56, 1.30, 2.28, 1.22, -0.48, 0.48, 1.32, 2.26, 1.30, 16, T, true, false);
    // cab
    addBoxNoBot(m, -0.66, 0.52, 0.62, 0.66, 1.86, 1.32, 16, P);
    m.addFrustum(-0.66, 0.66, 0.62, 1.32, 1.86, -0.58, 0.58, 0.66, 1.28, 1.96, 16, T, true, false);
    // windshield
    frontPlate(m, -0.58, 0.58, 1.34, 1.80, 1.326, PAL.glass);
    frontPlate(m, -0.02, 0.02, 1.34, 1.80, 1.330, P);
    // sun visor
    addBoxNoBot(m, -0.62, 1.80, 1.32, 0.62, 1.86, 1.42, 16, D);
    for (const sx of [-1, 1]) {
      sideStrip(m, sx, sx * 0.664, 1.32, 1.80, 0.72, 1.24, PAL.glass);
      // door seam + handle
      sideStrip(m, sx, sx * 0.664, 0.62, 1.30, 0.70, 1.26, T);
      sideStrip(m, sx, sx * 0.670, 0.62, 1.84, 0.70, 0.712, D);
      sideStrip(m, sx, sx * 0.670, 0.62, 1.84, 1.248, 1.26, D);
      sideStrip(m, sx, sx * 0.672, 1.16, 1.20, 0.76, 0.88, PAL.chrome);
      // hood side vent slats
      for (let k = 0; k < 3; k++) sideStrip(m, sx, sx * 0.564, 0.86 + k * 0.09, 0.90 + k * 0.09, 1.70, 2.10, D);
      // big vertical mirrors
      sideBox(m, sx, 0.66, 0.80, 1.30, 1.34, 1.18, 1.24, 16, PAL.black);
      sideBox(m, sx, 0.76, 0.84, 1.02, 1.70, 1.14, 1.26, 16, PAL.black);
      sideBox(m, sx, 0.835, 0.85, 1.06, 1.66, 1.15, 1.25, 16, PAL.mirrorFace);
      // step
      sideBox(m, sx, 0.46, 0.70, 0.36, 0.42, 0.66, 1.22, 16, PAL.alloy);
      archSide(m, sx, wzF, cy, rW, 0.66, D, 0.38);
    }
    // front grille chrome with dark slots
    addBoxNoBot(m, -0.40, 0.60, 2.28, 0.40, 1.18, 2.32, 16, PAL.chrome);
    for (let k = 0; k < 4; k++) frontPlate(m, -0.34, 0.34, 0.68 + k * 0.12, 0.73 + k * 0.12, 2.324, PAL.grilleDark);
    // headlights in chrome bezels
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.42 : -0.56, x1 = sx > 0 ? 0.56 : -0.42;
      addBoxNoBot(m, x0, 0.78, 2.28, x1, 1.02, 2.33, 16, PAL.chrome);
      frontPlate(m, x0 + 0.015, x1 - 0.015, 0.80, 1.00, 2.334, PAL.headlight, 17);
    }
    // chrome bumper
    addBoxNoBot(m, -0.72, 0.30, 2.28, 0.72, 0.52, 2.46, 16, PAL.chrome);
    frontPlate(m, -0.12, 0.12, 0.34, 0.46, 2.464, PAL.plate);

    // amber roof beacons
    for (const sx of [-1, 1]) {
      sideBox(m, sx, 0.30, 0.44, 1.96, 2.00, 0.86, 1.04, 16, B3.beaconBase);
      sideBox(m, sx, 0.31, 0.43, 2.00, 2.12, 0.87, 1.03, 16, PAL.amber);
    }

    // chrome vertical exhaust stack behind cab (left side)
    m.addCylinderAxis([-0.74, 0.60, 0.46], [-0.74, 2.30, 0.46], 0.055, 0.055, 8, 16, PAL.chrome, false, false, false);
    m.addCylinderAxis([-0.74, 2.30, 0.46], [-0.74, 2.36, 0.40], 0.055, 0.05, 8, 16, PAL.chrome, false, false, true);
    // heat shield
    m.addCylinderAxis([-0.74, 0.80, 0.46], [-0.74, 1.60, 0.46], 0.075, 0.075, 8, 16, PAL.alloy, false, false, false);

    // ---- Mixing drum, axis tilted up toward the rear ----
    const A = [0, 1.22, 0.50];   // front (low) end
    const Bp = [0, 1.78, -1.70]; // rear (high) discharge end
    const axis = v3Norm(v3Sub(Bp, A));
    const uAx = [1, 0, 0];
    const vAx = v3Norm(v3Cross(axis, uAx));
    const drumSegs = 8;
    // stations: t along axis, radius
    const stations = [
      [0.00, 0.30],
      [0.10, 0.52],
      [0.30, 0.70],
      [0.62, 0.72],
      [0.86, 0.58],
      [1.00, 0.40],
    ];
    const ringPt = (t, r, a) => {
      const c = Math.cos(a), s = Math.sin(a);
      const base = [A[0] + (Bp[0] - A[0]) * t, A[1] + (Bp[1] - A[1]) * t, A[2] + (Bp[2] - A[2]) * t];
      return [base[0] + (uAx[0] * c + vAx[0] * s) * r, base[1] + (uAx[1] * c + vAx[1] * s) * r, base[2] + (uAx[2] * c + vAx[2] * s) * r];
    };
    for (let si = 0; si < stations.length - 1; si++) {
      const [t0, r0] = stations[si], [t1, r1] = stations[si + 1];
      for (let i = 0; i < drumSegs; i++) {
        const a0 = (i / drumSegs) * Math.PI * 2, a1 = ((i + 1) / drumSegs) * Math.PI * 2;
        const p00 = ringPt(t0, r0, a0), p01 = ringPt(t0, r0, a1);
        const p10 = ringPt(t1, r1, a0), p11 = ringPt(t1, r1, a1);
        // spiral stripe: band index shifts with station
        const band = Math.floor(i + si * 1.0) % 4;
        let col = B3.drumGrey;
        if (band === 0) col = tint(P, 0.95);
        else if (band === 2) col = B3.drumGreyDk;
        m.addQuad(p00, p01, p11, p10, 16, col);
      }
    }
    // front drum cap
    for (let i = 0; i < drumSegs; i++) {
      const a0 = (i / drumSegs) * Math.PI * 2, a1 = ((i + 1) / drumSegs) * Math.PI * 2;
      m.addTri(A, ringPt(0, 0.30, a1), ringPt(0, 0.30, a0), 16, B3.drumGreyDk);
    }
    // rear opening ring (dark mouth)
    for (let i = 0; i < drumSegs; i++) {
      const a0 = (i / drumSegs) * Math.PI * 2, a1 = ((i + 1) / drumSegs) * Math.PI * 2;
      m.addQuad(ringPt(1.0, 0.40, a0), ringPt(1.0, 0.40, a1), ringPt(1.0, 0.26, a1), ringPt(1.0, 0.26, a0), 16, PAL.chrome);
      m.addTri(Bp, ringPt(1.0, 0.26, a0), ringPt(1.0, 0.26, a1), 16, PAL.grilleDark);
    }
    // drum roller ring near front
    for (let i = 0; i < drumSegs; i++) {
      const a0 = (i / drumSegs) * Math.PI * 2, a1 = ((i + 1) / drumSegs) * Math.PI * 2;
      m.addQuad(ringPt(0.16, 0.60, a0), ringPt(0.16, 0.60, a1), ringPt(0.20, 0.62, a1), ringPt(0.20, 0.62, a0), 16, B3.steel);
    }

    // front drum pedestal behind cab
    addBoxNoBot(m, -0.34, 0.52, 0.30, 0.34, 1.10, 0.62, 16, B3.steel);
    // rear support A-frame
    for (const sx of [-1, 1]) {
      m.addStrut([sx * 0.46, 0.52, -1.95], [sx * 0.16, 1.62, -1.62], 0.07, 0.07, 16, B3.steel);
      m.addStrut([sx * 0.46, 0.52, -1.50], [sx * 0.16, 1.62, -1.62], 0.06, 0.06, 16, B3.steel);
    }
    addBoxNoBot(m, -0.50, 0.50, -2.00, 0.50, 0.60, -1.46, 16, B3.steel);
    addBoxNoBot(m, -0.20, 1.52, -1.72, 0.20, 1.66, -1.52, 16, B3.steelDk);

    // rear pouring chute: trough angled down and back from drum mouth
    {
      const c0 = [0, 1.62, -1.78], c1 = [0, 1.05, -2.40];
      m.addStrut([c0[0], c0[1] - 0.06, c0[2]], [c1[0], c1[1] - 0.06, c1[2]], 0.34, 0.04, 16, B3.steel);
      m.addStrut([c0[0] - 0.16, c0[1] + 0.04, c0[2]], [c1[0] - 0.16, c1[1] + 0.04, c1[2]], 0.035, 0.16, 16, B3.drumGreyDk);
      m.addStrut([c0[0] + 0.16, c0[1] + 0.04, c0[2]], [c1[0] + 0.16, c1[1] + 0.04, c1[2]], 0.035, 0.16, 16, B3.drumGreyDk);
      // swing joint
      m.addCylinderAxis([0, 1.50, -1.70], [0, 1.66, -1.70], 0.05, 0.05, 6, 16, PAL.chrome, false, true, true);
    }
    // fold-down extension chute tucked under
    m.addStrut([0.0, 1.00, -2.36], [0.22, 0.78, -2.05], 0.26, 0.04, 16, B3.steel);

    // side water tank (right side), horizontal cylinder
    m.addCylinderAxis([0.62, 0.78, -0.30], [0.62, 0.78, 0.42], 0.20, 0.20, 10, 16, PAL.alloy, false, true, true);
    for (const zz of [-0.22, 0.34]) m.addCylinderAxis([0.62, 0.78, zz - 0.015], [0.62, 0.78, zz + 0.015], 0.208, 0.208, 10, 16, B3.steel, false, false, false);
    // left side toolbox
    sideBox(m, -1, 0.46, 0.78, 0.52, 0.92, -0.26, 0.40, 16, D);
    sideBox(m, -1, 0.78, 0.79, 0.70, 0.74, -0.10, 0.02, 16, PAL.chrome);

    // rear mud flaps + tail lights + underride bar
    for (const sx of [-1, 1]) {
      sideBox(m, sx, 0.50, 0.74, 0.10, 0.50, -2.22, -2.18, 16, PAL.rubber);
      sideBox(m, sx, 0.50, 0.66, 0.56, 0.70, -2.27, -2.22, 17, PAL.taillight);
    }
    addBoxNoBot(m, -0.70, 0.30, -2.30, 0.70, 0.42, -2.22, 16, B3.steel);
    rearPlate(m, -0.62, 0.62, 0.62, 0.74, -2.26, B3.steel);
    // rear fenders over tandem axles
    for (const sx of [-1, 1]) {
      sideBox(m, sx, 0.50, 0.80, cy + rW + 0.06, cy + rW + 0.12, wzR2 - 0.42, wzR1 + 0.42, 16, B3.steelDk);
    }

    // wheels: front single, rear tandem with duals (outer + inner)
    addWheelsAt(m, [-0.62, 0.62], [wzF], rW, 0.10, segs, 6);
    addWheelsAt(m, [-0.70, 0.70], [wzR1, wzR2], rW, 0.10, segs, 6);
    return recenterZ(m);
  }

  // =========================================================================
  // 3. VINTAGE CAMPER VAN — two-tone rounded van, V-nose, roof rack + surfboard
  // =========================================================================
  function buildCamperVanSafeMax(paint) {
    const m = new CabMeshBuilder();
    const P = paintOf(paint, B3.camperTeal);      // lower body
    const U = B3.camperCream;                      // upper body stays cream (two-tone)
    const D = tint(P, 0.72);
    const segs = 12, rW = 0.26;
    const wzF = 1.12, wzR = -1.08;
    const cy = wheelCenterY(rW, segs);

    // Lower body via loft: rounded tail, broad flat-ish VW front panel. station [z, xBottom, xTop, yBottom, yTop]
    const belt = 1.02;
    const lower = [
      [-1.78, 0.50, 0.56, 0.30, 0.62],
      [-1.70, 0.58, 0.64, 0.28, belt],
      [-1.40, 0.62, 0.68, 0.28, belt],
      [ 1.20, 0.62, 0.68, 0.28, belt],
      [ 1.56, 0.61, 0.67, 0.28, belt],
      [ 1.72, 0.55, 0.61, 0.30, belt],
    ];
    loftZ(m, lower, 16, P, true, true, false);
    const zF = 1.72; // lower front panel plane
    // Upper body, cream, with rounded roof; front left open for the raked split windshield
    const upper = [
      [-1.76, 0.50, 0.44, belt, 1.30],
      [-1.68, 0.62, 0.56, belt, 1.62],
      [-1.40, 0.66, 0.60, belt, 1.70],
      [ 1.10, 0.66, 0.60, belt, 1.70],
      [ 1.36, 0.65, 0.59, belt, 1.70],
    ];
    loftZ(m, upper, 16, U, true, false, false);
    // belt stripe (cream pinstripe over teal)
    for (const sx of [-1, 1]) sideStrip(m, sx, sx * 0.684, belt - 0.03, belt + 0.01, -1.66, 1.56, U);

    // ---- Front: gently raked split windshield + VW bus nose ----
    // Windshield plane: bottom edge on the beltline, top edge tucked under the roof brow.
    const wsB = { y: 1.06, z: 1.705 };
    const wsT = { y: 1.585, z: 1.50 };
    const wsDY = wsT.y - wsB.y, wsDZ = wsT.z - wsB.z;
    const wsL = Math.hypot(wsDY, wsDZ);
    const wsN = [0, -wsDZ / wsL, wsDY / wsL]; // outward: +Z and slightly +Y
    const zOnWs = (y) => wsB.z + (y - wsB.y) * (wsDZ / wsDY);
    const wsOff = 0.008;
    const zp = (y, o) => zOnWs(y) + o;
    const xWsB = 0.585, xWsT = 0.545; // half-width of glass at bottom / top

    // Cream A-pillar cheeks + roof, closing the cabin from the loft end (z 1.36) to the raked front
    for (const sx of [-1, 1]) {
      const nOut = [sx, 0, 0];
      // side cheek: rear edge at loft end, front edge follows windshield rake
      const a = [sx * 0.65, belt, 1.36];          // belt rear
      const b = [sx * 0.61, belt, wsB.z];         // belt front
      const c = [sx * 0.55, wsT.y, wsT.z];        // top front
      const d = [sx * 0.59, 1.70, 1.36];          // top rear
      const e = [sx * 0.555, 1.685, 1.565];       // brow front corner
      if (sx > 0) {
        m.addQuad(a, b, c, d, 16, U, nOut);
        m.addTri(d, c, e, 16, U, nOut, nOut, nOut);
      } else {
        m.addQuad(b, a, d, c, 16, U, nOut);
        m.addTri(d, e, c, 16, U, nOut, nOut, nOut);
      }
    }
    // Roof top from loft end to the brow lip
    m.addQuad([-0.59, 1.70, 1.36], [-0.555, 1.685, 1.565], [0.555, 1.685, 1.565], [0.59, 1.70, 1.36], 16, U, [0, 1, 0]);
    // Brow front lip (overhang above the windshield)
    m.addQuad([-0.555, 1.60, 1.575], [0.555, 1.60, 1.575], [0.555, 1.685, 1.565], [-0.555, 1.685, 1.565], 16, U, [0, 0.15, 1]);
    // Brow underside from lip back down to the windshield top
    m.addQuad([-0.545, 1.60, 1.575], [-0.545, wsT.y, wsT.z - 0.004], [0.545, wsT.y, wsT.z - 0.004], [0.545, 1.60, 1.575], 16, tint(U, 0.86), [0, -1, 0.2]);

    // Windshield surround (cream frame) slightly proud of the raked plane, then glass on top
    {
      const o = 0.004;
      m.addQuad([-0.60, belt, zp(belt, o)], [0.60, belt, zp(belt, o)], [0.565, 1.60, zp(1.60, o)], [-0.565, 1.60, zp(1.60, o)], 16, U, wsN);
    }
    // Two split panes in light/medium blue-tinted glass (same PAL.glass as the side windows)
    const gY0 = 1.085, gY1 = 1.565;
    const gx = (y, xb, xt) => xb + (xt - xb) * (y - wsB.y) / wsDY;
    for (const sx of [-1, 1]) {
      const inB = 0.022, outPad = 0.028;
      const xi0 = sx * inB, xo0 = sx * (gx(gY0, xWsB, xWsT) - outPad + 0.0);
      const xi1 = sx * inB, xo1 = sx * (gx(gY1, xWsB, xWsT) - outPad + 0.0);
      const q = [
        [xi0, gY0, zp(gY0, wsOff)],
        [xo0, gY0, zp(gY0, wsOff)],
        [xo1, gY1, zp(gY1, wsOff)],
        [xi1, gY1, zp(gY1, wsOff)],
      ];
      if (sx > 0) m.addQuad(q[0], q[1], q[2], q[3], 16, PAL.glass, wsN);
      else m.addQuad(q[1], q[0], q[3], q[2], 16, PAL.glass, wsN);
    }
    // Thin vertical center mullion
    {
      const o = wsOff + 0.004;
      m.addQuad([-0.020, gY0 - 0.01, zp(gY0 - 0.01, o)], [0.020, gY0 - 0.01, zp(gY0 - 0.01, o)], [0.020, gY1 + 0.01, zp(gY1 + 0.01, o)], [-0.020, gY1 + 0.01, zp(gY1 + 0.01, o)], 16, tint(U, 0.92), wsN);
    }
    // Subtle wipers: two thin dark blades resting along the bottom of each pane
    for (const sx of [-1, 1]) {
      const o = wsOff + 0.005;
      const y0 = gY0 + 0.012, y1 = gY0 + 0.034;
      const xa = sx * 0.07, xb2 = sx * 0.47;
      const q = [
        [xa, y0, zp(y0, o)], [xb2, y0 + 0.05, zp(y0 + 0.05, o)],
        [xb2, y1 + 0.05, zp(y1 + 0.05, o)], [xa, y1, zp(y1, o)],
      ];
      if (sx > 0) m.addQuad(q[0], q[1], q[2], q[3], 16, PAL.black, wsN);
      else m.addQuad(q[1], q[0], q[3], q[2], 16, PAL.black, wsN);
    }

    // V-shaped two-tone contour: cream panel sweeping down from under the windshield corners to the emblem
    {
      const z = zF + 0.006;
      const n = [0, 0, 1];
      // cream band across the top of the nose, V bottom edge
      m.addQuad([-0.60, 0.93, z], [0.60, 0.93, z], [0.605, belt, z], [-0.605, belt, z], 16, U, n);
      m.addTri([-0.60, 0.93, z], [0, 0.70, z], [0.60, 0.93, z], 16, U, n, n, n);
      // thin darker V crease lines just below the contour for definition
      const z2 = z + 0.003;
      for (const sx of [-1, 1]) {
        const q = [
          [sx * 0.60, 0.915, z2], [sx * 0.0, 0.685, z2],
          [sx * 0.0, 0.715, z2], [sx * 0.60, 0.945, z2],
        ];
      }
      // bold dark knockoff circular car badge: charcoal ring, cream field, dark V-over-W monogram
      const badgeY = 0.735;
      const badgeDark = [0.14, 0.15, 0.17, 2];
      const badgeR = 0.112;
      // proud charcoal rim (side wall catches edge light) + dark face
      addCylZ(m, 0, badgeY, zF + 0.008, zF + 0.020, badgeR, 16, 16, badgeDark, false, false);
      addDiscZ(m, 0, badgeY, zF + 0.020, badgeR, 16, 16, badgeDark, true);
      // clean cream inner backing, inset so the dark ring reads as a bold border
      addDiscZ(m, 0, badgeY, zF + 0.024, 0.086, 16, 16, tint(U, 1.0), true);
      const mz = zF + 0.028;
      const barW = 0.017;
      function badgeBar(x0, y0, x1, y1) {
        const dx = x1 - x0, dy = y1 - y0;
        const len = Math.hypot(dx, dy) || 1;
        const px = (-dy / len) * (barW * 0.5);
        const py = ( dx / len) * (barW * 0.5);
        const a = [x0 + px, badgeY + y0 + py, mz];
        const b = [x1 + px, badgeY + y1 + py, mz];
        const c = [x1 - px, badgeY + y1 - py, mz];
        const d = [x0 - px, badgeY + y0 - py, mz];
        m.addQuad(a, d, c, b, 16, badgeDark, [0, 0, 1]);
      }
      // horizontal divider across the cream field (classic round car-badge split)
      badgeBar(-0.078, 0.0, 0.078, 0.0);
      // upper V, arms meeting just above the divider
      badgeBar(-0.046, 0.066, 0.0, 0.010);
      badgeBar( 0.046, 0.066, 0.0, 0.010);
      // lower W: outer legs down to the valleys, inner legs up to the center peak
      badgeBar(-0.070, -0.008, -0.036, -0.064);
      badgeBar(-0.036, -0.064,  0.0,   -0.014);
      badgeBar( 0.0,   -0.014,  0.036, -0.064);
      badgeBar( 0.036, -0.064,  0.070, -0.008);
    }
    // Round headlights: thin dark bezel, chrome ring, bright warm-white lens
    for (const sx of [-1, 1]) {
      const hx = sx * 0.41, hy = 0.70;
      addCylZ(m, hx, hy, zF - 0.01, zF + 0.030, 0.128, 12, 16, PAL.black, false, false);
      addDiscZ(m, hx, hy, zF + 0.031, 0.128, 12, 16, PAL.black, true);
      addCylZ(m, hx, hy, zF + 0.026, zF + 0.046, 0.108, 12, 16, PAL.chrome, false, false);
      addDiscZ(m, hx, hy, zF + 0.048, 0.092, 12, 17, PAL.headlight, true);
      // small amber turn-signal lens above/beside, toward the outer corner
      const tx = sx * 0.455, ty = 0.885;
      addCylZ(m, tx, ty, zF - 0.005, zF + 0.026, 0.046, 8, 16, PAL.chrome, false, false);
      addDiscZ(m, tx, ty, zF + 0.028, 0.036, 8, 16, PAL.amber, true);
    }
    // chrome front bumper with overriders + small front license plate
    addBoxNoBot(m, -0.68, 0.24, 1.66, 0.68, 0.35, 1.84, 16, PAL.chrome);
    for (const sx of [-1, 1]) sideBox(m, sx, 0.24, 0.30, 0.30, 0.52, 1.78, 1.85, 16, PAL.chrome);
    frontPlate(m, -0.12, 0.12, 0.255, 0.34, 1.844, PAL.plate);

    // Side windows: wrap-around multi-pane
    for (const sx of [-1, 1]) {
      const x = sx * 0.664;
      // front door window
      sideStrip(m, sx, x, 1.10, 1.56, 0.62, 1.30, PAL.glass);
      // middle windows (two panes)
      sideStrip(m, sx, x, 1.10, 1.56, -0.30, 0.56, PAL.glass);
      sideStrip(m, sx, sx * 0.668, 1.10, 1.56, 0.12, 0.15, U);
      // rear side window
      sideStrip(m, sx, x, 1.10, 1.54, -1.36, -0.38, PAL.glass);
      sideStrip(m, sx, sx * 0.668, 1.10, 1.54, -0.90, -0.87, U);
      // curtain hint in rear window
      sideStrip(m, sx, sx * 0.667, 1.12, 1.30, -1.32, -0.94, B3.curtain);
      // door seams
      sideStrip(m, sx, sx * 0.686, 0.36, 1.58, 0.58, 0.592, D);
      sideStrip(m, sx, sx * 0.686, 0.36, 1.58, 1.32, 1.332, D);
      sideStrip(m, sx, sx * 0.688, 0.94, 0.975, 0.66, 0.78, PAL.chrome);
      // sliding side panel line (camper)
      sideStrip(m, sx, sx * 0.686, 0.36, 1.02, -0.34, -0.328, D);
      sideMirror(m, sx, 0.66, 1.30, 1.34, PAL.chrome);
      archSide(m, sx, wzF, cy, rW, 0.68, tint(P, 0.85), 0.30);
      archSide(m, sx, wzR, cy, rW, 0.68, tint(P, 0.85), 0.30);
      // lower rocker chrome trim
      sideStrip(m, sx, sx * 0.684, 0.30, 0.35, -1.62, 1.50, PAL.chrome);
    }

    // Rear: engine lid with vents, window, taillights, bumper
    rearPlate(m, -0.40, 0.40, 1.12, 1.50, -1.766, PAL.glass);
    for (let k = 0; k < 4; k++) rearPlate(m, -0.30, 0.30, 0.62 + k * 0.08, 0.65 + k * 0.08, -1.786, D);
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.44 : -0.56, x1 = sx > 0 ? 0.56 : -0.44;
      addBoxNoBot(m, x0, 0.62, -1.80, x1, 0.80, -1.77, 17, PAL.taillight);
    }
    addBoxNoBot(m, -0.64, 0.24, -1.90, 0.64, 0.34, -1.76, 16, PAL.chrome);
    rearPlate(m, -0.11, 0.11, 0.40, 0.50, -1.79, PAL.plate);

    // Rooftop wood-slat luggage rack
    const ry = 1.72;
    for (const sx of [-1, 1]) {
      sideBox(m, sx, 0.44, 0.48, ry, ry + 0.07, -1.30, 0.90, 16, PAL.chrome);
      for (const zz of [-1.22, -0.20, 0.82]) sideBox(m, sx, 0.44, 0.47, 1.69, ry, zz - 0.02, zz + 0.02, 16, PAL.chrome);
    }
    for (let k = 0; k < 6; k++) {
      const zz = -1.22 + k * 0.40;
      addBoxNoBot(m, -0.44, ry + 0.01, zz - 0.035, 0.44, ry + 0.045, zz + 0.035, 16, k % 2 ? B3.wood : B3.woodDk);
    }
    // cross rails front/back
    addBoxNoBot(m, -0.48, ry, -1.32, 0.48, ry + 0.06, -1.28, 16, PAL.chrome);
    addBoxNoBot(m, -0.48, ry, 0.88, 0.48, ry + 0.06, 0.92, 16, PAL.chrome);

    // Surfboard strapped on the rack (pointed nose +Z), slightly to one side
    {
      const by = ry + 0.05, sx0 = 0.10;
      const outline = [
        [0.86, 0.00], [0.70, 0.13], [0.30, 0.17], [-0.40, 0.17], [-0.95, 0.14], [-1.12, 0.08],
        [-1.12, -0.08], [-0.95, -0.14], [-0.40, -0.17], [0.30, -0.17], [0.70, -0.13],
      ];
      const th = 0.05;
      const n = outline.length;
      for (let i = 0; i < n; i++) {
        const a = outline[i], b = outline[(i + 1) % n];
        m.addQuad([sx0 + a[1], by, a[0]], [sx0 + b[1], by, b[0]], [sx0 + b[1], by + th, b[0]], [sx0 + a[1], by + th, a[0]], 16, B3.surf);
      }
      for (let i = 1; i < n - 1; i++) {
        m.addTri([sx0, by + th, -0.1], [sx0 + outline[i][1], by + th, outline[i][0]], [sx0 + outline[i + 1][1], by + th, outline[i + 1][0]], 16, B3.surf, [0, 1, 0], [0, 1, 0], [0, 1, 0]);
      }
      m.addTri([sx0, by + th, -0.1], [sx0 + outline[n - 1][1], by + th, outline[n - 1][0]], [sx0 + outline[0][1], by + th, outline[0][0]], 16, B3.surf, [0, 1, 0], [0, 1, 0], [0, 1, 0]);
      // center stripe
      topPlate(m, sx0 - 0.025, sx0 + 0.025, -1.05, 0.74, by + th + 0.003, B3.surfStripe);
      // straps
      for (const zz of [-0.70, 0.40]) addBoxNoBot(m, sx0 - 0.19, by - 0.005, zz - 0.02, sx0 + 0.19, by + th + 0.012, zz + 0.02, 16, PAL.black);
    }

    addWheelsAt(m, [-0.62, 0.62], [wzF, wzR], rW, 0.08, segs, false);
    addHubcaps(m, [-0.62, 0.62], [wzF, wzR], rW, 0.08, segs);
    return recenterZ(m);
  }

  // =========================================================================
  // 4. CITY HATCHBACK — zippy 5-door compact, steep rear hatch, roof spoiler
  // =========================================================================
  function buildHatchbackSafeMax(paint) {
    const m = new CabMeshBuilder();
    const P = paintOf(paint, B3.hatchLime);
    const T = tint(P, 1.10, 0.02);
    const D = tint(P, 0.70);
    const segs = 12, rW = 0.25;
    const wzF = 0.98, wzR = -0.92;
    const cy = wheelCenterY(rW, segs);

    // Lower body: station [z, xBottom, xTop, yBottom, yTop]
    const lower = [
      [-1.62, 0.52, 0.58, 0.22, 0.62],
      [-1.54, 0.60, 0.66, 0.20, 0.74],
      [-1.20, 0.62, 0.69, 0.18, 0.78],
      [ 0.90, 0.62, 0.69, 0.18, 0.76],
      [ 1.30, 0.60, 0.66, 0.20, 0.70],
      [ 1.52, 0.54, 0.60, 0.22, 0.62],
      [ 1.62, 0.46, 0.50, 0.26, 0.56],
    ];
    loftZ(m, lower, 16, P, true, true, true);

    // Hood top (short, slightly sloped) from windshield base z 0.62 to nose
    m.addQuad([-0.66, 0.76, 0.62], [0.66, 0.76, 0.62], [0.60, 0.62, 1.52], [-0.60, 0.62, 1.52], 16, T);
    // nose top cap
    m.addQuad([-0.60, 0.62, 1.52], [0.60, 0.62, 1.52], [0.50, 0.56, 1.62], [-0.50, 0.56, 1.62], 16, T);
    // rear deck behind hatch (short)
    m.addQuad([-0.58, 0.74, -1.54], [0.58, 0.74, -1.54], [0.66, 0.78, -1.30], [-0.66, 0.78, -1.30], 16, P);

    // Greenhouse: windshield base z 0.62 -> roof front 0.10; roof to -0.95; steep hatch to -1.42
    // Use side profile quads + glass panels.
    const roofY = 1.30;
    // roof
    m.addQuad([-0.54, roofY, -0.95], [0.54, roofY, -0.95], [0.56, roofY, 0.08], [-0.56, roofY, 0.08], 16, T);
    // windshield (raked)
    m.addQuad([-0.62, 0.78, 0.64], [0.62, 0.78, 0.64], [0.56, roofY, 0.08], [-0.56, roofY, 0.08], 16, PAL.glass);
    // A-pillar edges painted
    for (const sx of [-1, 1]) {
      m.addQuad([sx * 0.62, 0.78, 0.64], [sx * 0.66, 0.76, 0.62], [sx * 0.60, roofY, 0.06], [sx * 0.56, roofY, 0.08], 16, P);
    }
    // rear hatch glass, steep
    m.addQuad([-0.54, roofY, -0.95], [0.54, roofY, -0.95], [0.60, 0.80, -1.44], [-0.60, 0.80, -1.44], 16, PAL.glassDark);
    // hatch panel below glass down to bumper line
    m.addQuad([-0.60, 0.80, -1.44], [0.60, 0.80, -1.44], [0.58, 0.40, -1.56], [-0.58, 0.40, -1.56], 16, P);
    // C-pillars
    for (const sx of [-1, 1]) {
      m.addQuad([sx * 0.54, roofY, -0.95], [sx * 0.60, roofY - 0.02, -0.93], [sx * 0.66, 0.78, -1.40], [sx * 0.60, 0.80, -1.44], 16, P);
    }
    // Side glass: front door window + rear quarter window, with a painted B-pillar between them.
    // Greenhouse sides taper inward toward the roof.
    function sideGlass(sx, zBotF, zBotR, zTopF, zTopR, yBot, yTop, col) {
      const xB = sx * 0.672, xT = sx * 0.575;
      const bF = [xB, yBot, zBotF], bR = [xB, yBot, zBotR];
      const tR = [xT, yTop, zTopR], tF = [xT, yTop, zTopF];
      if (sx > 0) m.addQuad(bF, bR, tR, tF, 16, col, [sx, 0.25, 0]);
      else m.addQuad(bR, bF, tF, tR, 16, col, [sx, 0.25, 0]);
    }
    for (const sx of [-1, 1]) {
      sideGlass(sx, 0.50, -0.02, 0.06, -0.02, 0.80, roofY - 0.03, PAL.glass);
      sideGlass(sx, -0.10, -0.86, -0.10, -0.78, 0.80, roofY - 0.03, PAL.glass);
      // B-pillar
      sideGlass(sx, -0.02, -0.10, -0.02, -0.10, 0.79, roofY - 0.01, P);
      // beltline trim under the glass
      sideStrip(m, sx, sx * 0.676, 0.765, 0.80, -1.30, 0.56, D);
      // rear quarter painted panel behind the quarter glass, filling to the C-pillar
      sideGlass(sx, -0.86, -1.28, -0.78, -0.95, 0.80, roofY - 0.03, P);
    }

    // dark lower rocker trim
    for (const sx of [-1, 1]) sideStrip(m, sx, sx * 0.692, 0.18, 0.30, -1.40, 1.30, PAL.rubber);

    // front: grille, headlights, bumper
    frontPlate(m, -0.30, 0.30, 0.36, 0.50, 1.624, PAL.grilleDark);
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.32 : -0.56, x1 = sx > 0 ? 0.56 : -0.32;
      addBoxNoBot(m, x0, 0.44, 1.56, x1, 0.58, 1.63, 16, PAL.black);
      frontPlate(m, x0 + 0.015, x1 - 0.015, 0.455, 0.565, 1.634, PAL.headlight, 17);
    }
    addBoxNoBot(m, -0.62, 0.18, 1.56, 0.62, 0.32, 1.70, 16, PAL.bumper);
    frontPlate(m, -0.20, 0.20, 0.20, 0.28, 1.704, PAL.grilleDark);
    frontPlate(m, -0.10, 0.10, 0.33, 0.41, 1.626, PAL.plate);

    // rear bumper + taillights wrapping
    addBoxNoBot(m, -0.62, 0.18, -1.70, 0.62, 0.32, -1.56, 16, PAL.bumper);
    for (const sx of [-1, 1]) {
      sideBox(m, sx, 0.46, 0.62, 0.62, 0.86, -1.56, -1.40, 17, PAL.taillight);
      rearPlate(m, sx > 0 ? 0.40 : -0.62, sx > 0 ? 0.62 : -0.40, 0.64, 0.84, -1.566, PAL.taillight, 17);
    }
    rearPlate(m, -0.10, 0.10, 0.42, 0.52, -1.566, PAL.plate);

    // sporty rear roof spoiler
    addBoxNoBot(m, -0.56, roofY - 0.02, -1.10, 0.56, roofY + 0.03, -0.94, 16, D);
    for (const sx of [-1, 1]) sideBox(m, sx, 0.50, 0.56, roofY - 0.06, roofY, -1.08, -0.96, 16, D);

    for (const sx of [-1, 1]) {
      sideMirror(m, sx, 0.66, 0.92, 0.50, P);
      archSide(m, sx, wzF, cy, rW, 0.69, D, 0.29);
      archSide(m, sx, wzR, cy, rW, 0.69, D, 0.29);
      // door seams
      sideStrip(m, sx, sx * 0.694, 0.32, 0.78, -0.04, -0.028, D);
      sideStrip(m, sx, sx * 0.694, 0.32, 0.78, 0.634, 0.646, D);
      sideStrip(m, sx, sx * 0.696, 0.70, 0.73, 0.02, 0.12, PAL.chrome);
    }

    // Fog lamps, rear diffuser fins, roof rails hint
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.40 : -0.52, x1 = sx > 0 ? 0.52 : -0.40;
      frontPlate(m, x0, x1, 0.24, 0.31, 1.708, PAL.headlight, 17);
      sideStrip(m, sx, sx * 0.694, 0.32, 0.78, -0.866, -0.854, D);
    }
    for (const fx of [-0.30, -0.10, 0.10, 0.30]) addBoxNoBot(m, fx - 0.015, 0.16, -1.72, fx + 0.015, 0.28, -1.60, 16, PAL.black);
    // Extra compact detail: window trim, fuel door, rear wiper, antenna, side markers
    for (const sx of [-1, 1]) {
      sideStrip(m, sx, sx * 0.678, 0.80, 0.825, -1.22, 0.52, PAL.black);
      sideBox(m, sx, 0.66, 0.685, 0.50, 0.58, -1.10, -1.00, 16, D); // fuel door
      sideStrip(m, sx, sx * 0.695, 0.62, 0.66, 1.20, 1.34, PAL.amber);
      // door handles already; add rear door handle
      sideStrip(m, sx, sx * 0.696, 0.68, 0.71, -0.22, -0.12, PAL.chrome);
    }
    // rear wiper on hatch glass
    m.addStrut([0.02, 0.86, -1.40], [0.28, 1.02, -1.22], 0.018, 0.012, 16, PAL.black);
    // roof antenna
    m.addCylinderAxis([0.0, roofY, -0.70], [0.0, roofY + 0.16, -0.78], 0.012, 0.006, 5, 16, PAL.black, false, false, true);
    // lower front intake
    frontPlate(m, -0.28, 0.28, 0.22, 0.32, 1.706, PAL.grilleDark);
    addWheelsAt(m, [-0.62, 0.62], [wzF, wzR], rW, 0.08, segs, 5);
    return recenterZ(m);
  }

  // =========================================================================
  // 5. FLATBED TOW TRUCK — work cab, headache rack + lightbar, rollback deck, stinger
  // =========================================================================
  function buildTowTruckSafeMax(paint) {
    const m = new CabMeshBuilder();
    const P = paintOf(paint, B3.towAmber);
    const T = tint(P, 1.08, 0.02);
    const D = tint(P, 0.70);
    const segs = 12, rW = 0.32;
    const wzF = 1.55, wzR = -1.25;
    const cy = wheelCenterY(rW, segs);

    // frame
    addBoxNoBot(m, -0.38, 0.30, -2.55, 0.38, 0.50, 2.25, 16, B3.steelDk);

    // Cab + hood
    addBoxNoBot(m, -0.58, 0.50, 1.22, 0.58, 1.16, 2.22, 16, P);
    m.addFrustum(-0.58, 0.58, 1.22, 2.22, 1.16, -0.50, 0.50, 1.24, 2.20, 1.23, 16, T, true, false);
    addBoxNoBot(m, -0.66, 0.50, 0.52, 0.66, 1.82, 1.24, 16, P);
    m.addFrustum(-0.66, 0.66, 0.52, 1.24, 1.82, -0.58, 0.58, 0.56, 1.20, 1.90, 16, T, true, false);
    frontPlate(m, -0.58, 0.58, 1.28, 1.76, 1.246, PAL.glass);
    frontPlate(m, -0.018, 0.018, 1.28, 1.76, 1.250, P);
    for (const sx of [-1, 1]) {
      sideStrip(m, sx, sx * 0.664, 1.26, 1.76, 0.62, 1.16, PAL.glass);
      sideStrip(m, sx, sx * 0.664, 0.58, 1.24, 0.60, 1.18, T);
      sideStrip(m, sx, sx * 0.670, 0.58, 1.78, 0.60, 0.612, D);
      sideStrip(m, sx, sx * 0.670, 0.58, 1.78, 1.168, 1.18, D);
      sideStrip(m, sx, sx * 0.672, 1.12, 1.155, 0.66, 0.78, PAL.chrome);
      sideMirror(m, sx, 0.66, 1.50, 1.12, PAL.black);
      sideBox(m, sx, 0.72, 0.80, 1.10, 1.62, 1.08, 1.18, 16, PAL.black);
      archSide(m, sx, wzF, cy, rW, 0.66, D, 0.36);
      // hood side stripe
      sideStrip(m, sx, sx * 0.584, 0.84, 0.92, 1.30, 2.18, D);
    }
    // chrome grille
    addBoxNoBot(m, -0.36, 0.62, 2.22, 0.36, 1.12, 2.27, 16, PAL.chrome);
    for (let k = 0; k < 4; k++) frontPlate(m, -0.32, 0.32, 0.68 + k * 0.105, 0.72 + k * 0.105, 2.274, PAL.grilleDark);
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.40 : -0.56, x1 = sx > 0 ? 0.56 : -0.40;
      addBoxNoBot(m, x0, 0.76, 2.22, x1, 1.00, 2.27, 16, PAL.chrome);
      frontPlate(m, x0 + 0.015, x1 - 0.015, 0.78, 0.98, 2.274, PAL.headlight, 17);
    }
    addBoxNoBot(m, -0.72, 0.30, 2.22, 0.72, 0.50, 2.40, 16, PAL.chrome);
    frontPlate(m, -0.12, 0.12, 0.33, 0.45, 2.404, PAL.plate);

    // Headache rack behind cab
    for (const sx of [-1, 1]) {
      sideBox(m, sx, 0.58, 0.64, 0.56, 1.92, 0.36, 0.44, 16, B3.steel);
    }
    addBoxNoBot(m, -0.64, 1.84, 0.36, 0.64, 1.92, 0.44, 16, B3.steel);
    addBoxNoBot(m, -0.64, 1.20, 0.36, 0.64, 1.26, 0.44, 16, B3.steel);
    // mesh bars
    for (let k = 0; k < 5; k++) {
      const x = -0.44 + k * 0.22;
      addBoxNoBot(m, x - 0.012, 1.26, 0.38, x + 0.012, 1.84, 0.42, 16, B3.steelDk);
    }
    // amber lightbar on top of rack
    addBoxNoBot(m, -0.56, 1.92, 0.34, 0.56, 1.97, 0.46, 16, B3.beaconBase);
    for (let k = 0; k < 6; k++) {
      const x0 = -0.54 + k * 0.18;
      addBoxNoBot(m, x0, 1.97, 0.35, x0 + 0.15, 2.06, 0.45, 16, PAL.amber);
    }
    // twin work spotlights
    for (const sx of [-1, 1]) {
      sideBox(m, sx, 0.40, 0.52, 1.70, 1.82, 0.28, 0.36, 16, PAL.black);
      rearPlate(m, sx > 0 ? 0.41 : -0.51, sx > 0 ? 0.51 : -0.41, 1.71, 1.81, 0.276, PAL.headlight, 17);
    }

    // Winch drum behind cab, between rack and bed
    m.addCylinderX(0, 0.70, 0.16, 0.13, 0.22, 10, 16, B3.steelDk, false, true, true);
    m.addCylinderX(-0.22, 0.70, 0.16, 0.16, 0.03, 10, 16, PAL.alloy, false, true, true);
    m.addCylinderX( 0.22, 0.70, 0.16, 0.16, 0.03, 10, 16, PAL.alloy, false, true, true);
    // cable hint
    m.addStrut([0, 0.70, 0.02], [0, 0.62, -0.30], 0.02, 0.02, 16, PAL.chrome);

    // Flatbed rollback deck
    const bedY0 = 0.56, bedY1 = 0.68;
    addBoxNoBot(m, -0.78, bedY0, -2.50, 0.78, bedY1, 0.30, 16, B3.diamond);
    // diamond-plate pattern: small raised diamonds on deck top
    for (let iz = 0; iz < 9; iz++) {
      for (let ix = 0; ix < 5; ix++) {
        const cx = -0.60 + ix * 0.30 + (iz % 2) * 0.15;
        const cz = -2.36 + iz * 0.31;
        if (cx > 0.70 || cx < -0.70) continue;
        const s = 0.045;
        m.addQuad([cx, bedY1 + 0.008, cz + s], [cx + s, bedY1 + 0.008, cz], [cx, bedY1 + 0.008, cz - s], [cx - s, bedY1 + 0.008, cz], 16, (ix + iz) % 2 ? B3.diamondLt : B3.steel, [0, 1, 0]);
      }
    }
    // side rails of bed (painted)
    for (const sx of [-1, 1]) {
      sideBox(m, sx, 0.78, 0.82, bedY0 - 0.02, bedY1 + 0.02, -2.50, 0.30, 16, P);
      // safety rails: posts + top rail
      for (const zz of [-2.40, -1.60, -0.80, 0.10]) sideBox(m, sx, 0.76, 0.80, bedY1, bedY1 + 0.26, zz - 0.02, zz + 0.02, 16, B3.steel);
      sideBox(m, sx, 0.755, 0.805, bedY1 + 0.24, bedY1 + 0.29, -2.46, 0.16, 16, B3.steel);
      // amber marker lights on rail
      sideBox(m, sx, 0.805, 0.815, bedY1 + 0.10, bedY1 + 0.16, -2.30, -2.22, 17, B3.beacon);
    }
    // rear tail-bar
    addBoxNoBot(m, -0.82, 0.40, -2.62, 0.82, 0.56, -2.50, 16, B3.steel);
    for (const sx of [-1, 1]) {
      sideBox(m, sx, 0.62, 0.78, 0.42, 0.54, -2.63, -2.615, 17, PAL.taillight);
      // mud flap
      sideBox(m, sx, 0.52, 0.78, 0.08, 0.40, -2.10, -2.06, 16, PAL.rubber);
    }
    rearPlate(m, -0.12, 0.12, 0.43, 0.53, -2.624, PAL.plate);
    // reflective chevrons on tail bar
    for (let k = 0; k < 4; k++) {
      const x = -0.40 + k * 0.20;
      rearPlate(m, x, x + 0.10, 0.42, 0.54, -2.623, k % 2 ? B3.towAmber : PAL.white);
    }

    // wheel-lift stinger extending rearward and down
    m.addStrut([0, 0.46, -2.50], [0, 0.34, -3.05], 0.14, 0.10, 16, B3.steel);
    addBoxNoBot(m, -0.46, 0.26, -3.16, 0.46, 0.36, -3.02, 16, B3.steel);
    for (const sx of [-1, 1]) sideBox(m, sx, 0.34, 0.48, 0.24, 0.42, -3.20, -3.00, 16, PAL.rubber);

    // rear fenders
    for (const sx of [-1, 1]) {
      sideBox(m, sx, 0.46, 0.80, cy + rW + 0.04, cy + rW + 0.10, wzR - 0.40, wzR + 0.40, 16, B3.steelDk);
    }

    addWheelsAt(m, [-0.62, 0.62], [wzF], rW, 0.10, segs, 6);
    addWheelsAt(m, [-0.68, 0.68], [wzR], rW, 0.10, segs, 6);
    return recenterZ(m);
  }

  globalScope.buildMailTruckSafeMax = buildMailTruckSafeMax;
  globalScope.buildConcreteMixerSafeMax = buildConcreteMixerSafeMax;
  globalScope.buildCamperVanSafeMax = buildCamperVanSafeMax;
  globalScope.buildHatchbackSafeMax = buildHatchbackSafeMax;
  globalScope.buildTowTruckSafeMax = buildTowTruckSafeMax;
  globalScope.Batch3Models = {
    buildMailTruckSafeMax, buildConcreteMixerSafeMax, buildCamperVanSafeMax,
    buildHatchbackSafeMax, buildTowTruckSafeMax,
  };
})(typeof window !== "undefined" ? window : globalThis);

"use strict";
// Safe Max Beat-Up Commuter Sedan variant for You Dropped The Ball (v130). Same body as buildSedanSafeMax.
// Vertex format: 13 floats/vertex -> pos(3), norm(3), uv(2), mat(1), extra(4)
// Local origin: centered at (0, 0, 0), wheels resting on y = 0, facing +Z.
// Matches buildCabSafeMax() conventions in cab_models.js.

(function (globalScope) {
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
        m.addTri([xRimDish, cy, cz], d0, d1, 16, PAL.alloy, nOut, nOut, nOut);
        m.addTri([xHubOut, cy, cz], h0, h1, 16, PAL.chrome, nOut, nOut, nOut);
      } else {
        m.addQuad(o1, o0, r0, r1, 16, PAL.tire, nOut);
        m.addQuad(r1, r0, d0, d1, 16, PAL.alloy);
        m.addTri([xRimDish, cy, cz], d1, d0, 16, PAL.alloy, nOut, nOut, nOut);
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
  // 1. PICKUP TRUCK — forest blue, open cargo bed
  // =========================================================================
  function buildPickupSafeMax() {
    const m = new CabMeshBuilder();
    const P = FLEET.forest, T = FLEET.forestTrim;
    const segs = 12;
    const rWheel = 0.245;
    const wzF = 0.82, wzR = -0.78;
    const cy = wheelCenterY(rWheel, segs);

    // Undercarriage + frame rails
    m.addBox(-0.40, 0.12, -1.22, 0.40, 0.30, 1.18, 16, PAL.rubber);
    m.addBox(-0.46, 0.26, -1.26, 0.46, 0.36, 1.22, 16, PAL.black);

    // Lower painted body: front clip through cab
    m.addFrustum(-0.52, 0.52, -0.26, 1.16, 0.32, -0.55, 0.55, -0.26, 1.16, 0.58, 16, P, false, true);
    // Cab lower sides continue a touch rearward under the cab
    m.addBox(-0.545, 0.34, -0.28, 0.545, 0.62, 0.42, 16, P);

    // Sculpted hood, cowl high, nose lower
    const hood = {
      b: [[-0.55, 0.58, 0.40], [0.55, 0.58, 0.40], [0.55, 0.58, 1.16], [-0.55, 0.58, 1.16]],
      t: [[-0.51, 0.78, 0.40], [0.51, 0.78, 0.40], [0.48, 0.66, 1.16], [-0.48, 0.66, 1.16]],
    };
    m.addQuad(hood.t[3], hood.t[2], hood.t[1], hood.t[0], 16, P); // hood top
    m.addQuad(hood.b[3], hood.b[2], hood.t[2], hood.t[3], 16, P); // nose
    m.addQuad(hood.b[2], hood.b[1], hood.t[1], hood.t[2], 16, P);
    m.addQuad(hood.b[0], hood.b[3], hood.t[3], hood.t[0], 16, P);
    // Hood center crease
    m.addQuad([-0.018, 0.785, 0.42], [0.018, 0.785, 0.42], [0.016, 0.668, 1.12], [-0.016, 0.668, 1.12], 16, T, [0, 1, 0]);

    // Cab greenhouse: slightly raked windshield, upright rear glass
    m.addFrustum(-0.48, 0.48, -0.22, 0.40, 0.62, -0.42, 0.42, -0.16, 0.22, 1.16, 16, PAL.glass, true, true);
    // Roof cap
    m.addFrustum(-0.43, 0.43, -0.18, 0.24, 1.15, -0.38, 0.38, -0.14, 0.18, 1.22, 16, P, false, false);
    // Painted pillars
    for (const sx of [-1, 1]) {
      m.addStrut([sx * 0.485, 0.63, 0.395], [sx * 0.425, 1.15, 0.215], 0.050, 0.046, 16, P); // A
      m.addStrut([sx * 0.485, 0.63, -0.21], [sx * 0.425, 1.15, -0.155], 0.055, 0.046, 16, P); // C/rear
      // Cab side window divider isn't needed (single cab)
    }
    // Rear cab panel painted below rear glass already glass; add painted roof rear lip
    m.addBox(-0.42, 1.10, -0.24, 0.42, 1.20, -0.16, 16, P);

    // Cab roof marker lights (3 amber)
    for (const mx of [-0.22, 0.0, 0.22]) {
      m.addBox(mx - 0.045, 1.215, 0.10, mx + 0.045, 1.275, 0.20, 16, PAL.amber);
      m.addBox(mx - 0.032, 1.225, 0.195, mx + 0.032, 1.265, 0.212, 17, FLEET.destGlow);
    }

    // ---- Open cargo bed ----
    const bedZ0 = -1.28, bedZ1 = -0.30;
    const wallTop = 0.86, floorY = 0.46;
    // Outer side walls
    m.addBox(0.48, 0.34, bedZ0, 0.575, wallTop, bedZ1, 16, P);
    m.addBox(-0.575, 0.34, bedZ0, -0.48, wallTop, bedZ1, 16, P);
    // Inner side liners (visible inside the bed)
    m.addBox(0.445, floorY, bedZ0 + 0.06, 0.485, wallTop - 0.03, bedZ1 - 0.02, 16, FLEET.bedInner);
    m.addBox(-0.485, floorY, bedZ0 + 0.06, -0.445, wallTop - 0.03, bedZ1 - 0.02, 16, FLEET.bedInner);
    // Bed floor
    m.addBox(-0.45, floorY - 0.03, bedZ0 + 0.05, 0.45, floorY, bedZ1 - 0.02, 16, FLEET.bedFloor);
    // Front bulkhead behind cab
    m.addBox(-0.50, 0.36, bedZ1 - 0.02, 0.50, wallTop, bedZ1 + 0.06, 16, P);
    m.addBox(-0.445, floorY, bedZ1 - 0.04, 0.445, wallTop - 0.03, bedZ1 - 0.005, 16, FLEET.bedInner);
    // Rear window of cab facing bed (small)
    m.addBox(-0.30, 0.78, -0.235, 0.30, 1.06, -0.215, 16, PAL.glassDark);

    // Tailgate (closed) with inner face
    m.addBox(-0.56, 0.36, bedZ0 - 0.02, 0.56, wallTop - 0.02, bedZ0 + 0.055, 16, P);
    m.addBox(-0.46, floorY, bedZ0 + 0.055, 0.46, wallTop - 0.06, bedZ0 + 0.075, 16, FLEET.bedInner);
    // Tailgate handle + latch
    m.addBox(-0.08, 0.70, bedZ0 - 0.045, 0.08, 0.745, bedZ0 - 0.018, 16, PAL.chrome);
    // Tailgate top rail
    m.addBox(-0.57, wallTop - 0.03, bedZ0 - 0.03, 0.57, wallTop + 0.015, bedZ0 + 0.07, 16, T);
    // Side bed top rails
    m.addBox(0.475, wallTop - 0.015, bedZ0, 0.585, wallTop + 0.02, bedZ1, 16, T);
    m.addBox(-0.585, wallTop - 0.015, bedZ0, -0.475, wallTop + 0.02, bedZ1, 16, T);

    // Wheel well humps inside bed
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.30 : -0.445, x1 = sx > 0 ? 0.445 : -0.30;
      m.addBox(x0, floorY, wzR - 0.22, x1, floorY + 0.16, wzR + 0.22, 16, FLEET.bedInner);
    }

    // Wheel arches
    for (const sx of [-1, 1]) {
      for (const wz of [wzF, wzR]) {
        m.addBox(sx > 0 ? 0.28 : -0.40, 0.16, wz - 0.28, sx > 0 ? 0.40 : -0.28, 0.50, wz + 0.28, 16, PAL.wheelWell);
        addArchSM(m, sx, wz, cy, rWheel + 0.02, sx * 0.545, sx * 0.595, T, 6);
      }
    }

    // Chrome front bumper + lower valance
    m.addBox(-0.57, 0.20, 1.16, 0.57, 0.36, 1.30, 16, PAL.chrome);
    m.addBox(-0.50, 0.16, 1.18, 0.50, 0.22, 1.28, 16, PAL.rubber);
    // Rear bumper
    m.addBox(-0.56, 0.18, -1.40, 0.56, 0.32, -1.28, 16, PAL.chrome);
    // Chrome grille, recessed, with vertical bars
    m.addBox(-0.28, 0.40, 1.155, 0.28, 0.62, 1.195, 16, PAL.grilleDark);
    for (const gx of [-0.20, -0.10, 0.0, 0.10, 0.20]) {
      m.addBox(gx - 0.012, 0.415, 1.190, gx + 0.012, 0.605, 1.212, 16, PAL.chrome);
    }
    m.addBox(-0.30, 0.615, 1.15, 0.30, 0.645, 1.205, 16, PAL.chrome);
    // Plate
    m.addBox(-0.11, 0.225, 1.295, 0.11, 0.315, 1.312, 16, PAL.plate);
    m.addBox(-0.11, 0.40, -1.305, 0.11, 0.50, -1.285, 16, PAL.plate);

    // Headlights, amber corners, taillights
    for (const sx of [-1, 1]) {
      const hx0 = Math.min(sx * 0.32, sx * 0.50), hx1 = Math.max(sx * 0.32, sx * 0.50);
      m.addBox(hx0, 0.42, 1.15, hx1, 0.60, 1.205, 17, PAL.headlight);
      m.addBox(hx0, 0.40, 1.145, hx1, 0.415, 1.21, 16, PAL.chrome);
      const tx0 = Math.min(sx * 0.46, sx * 0.565), tx1 = Math.max(sx * 0.46, sx * 0.565);
      m.addBox(tx0, 0.50, bedZ0 - 0.03, tx1, 0.78, bedZ0 + 0.01, 17, PAL.taillight);
    }

    // Side mirrors + door handles + door seam
    for (const sx of [-1, 1]) {
      m.addBox(sx > 0 ? 0.50 : -0.62, 0.78, 0.22, sx > 0 ? 0.62 : -0.50, 0.90, 0.32, 16, PAL.black);
      m.addBox(sx > 0 ? 0.48 : -0.56, 0.80, 0.26, sx > 0 ? 0.56 : -0.48, 0.84, 0.30, 16, PAL.black);
      const xH0 = sx > 0 ? 0.545 : -0.585, xH1 = sx > 0 ? 0.585 : -0.545;
      m.addBox(xH0, 0.66, -0.02, xH1, 0.695, 0.08, 16, PAL.chrome);
      sideStrip(m, sx, sx * 0.552, 0.36, 0.74, -0.20, -0.185, PAL.black);
      sideStrip(m, sx, sx * 0.552, 0.36, 0.74, 0.30, 0.315, PAL.black);
    }

    addFourWheels(m, 0.50, rWheel, 0.085, [wzF, wzR], segs);
    return m.toResult();
  }

  // =========================================================================
  // 2. NYC CITY BUS — white body, MTA blue stripe
  // =========================================================================
  function buildBusSafeMax() {
    const m = new CabMeshBuilder();
    const W = FLEET.busWhite, B = FLEET.mtaBlue;
    const segs = 10;
    const rWheel = 0.30;
    const wzF = 1.35, wzR = -1.25;
    const cy = wheelCenterY(rWheel, segs);
    const zF = 2.15, zR = -2.15;
    const hw = 0.64;

    // Skirt / undercarriage
    m.addBox(-0.56, 0.16, zR + 0.06, 0.56, 0.40, zF - 0.06, 16, PAL.rubber);
    // Main white body (lower half upright, upper front slopes back cleanly for windshield)
    m.addFrustum(-hw, hw, zR, zF, 0.38, -hw, hw, zR, zF, 0.96, 16, W, false, true);
    m.addFrustum(-hw, hw, zR, zF, 0.96, -hw, hw, zR, zF - 0.14, 1.62, 16, W, true, true);
    // Roof crown
    m.addFrustum(-hw + 0.01, hw - 0.01, zR + 0.02, zF - 0.14, 1.61, -hw + 0.08, hw - 0.08, zR + 0.10, zF - 0.22, 1.74, 16, W, false, false);

    // Blue belt stripe along both sides + front + rear
    for (const sx of [-1, 1]) {
      sideStrip(m, sx, sx * (hw + 0.006), 0.70, 0.92, zR + 0.04, zF - 0.04, B);
      sideStrip(m, sx, sx * (hw + 0.006), 0.62, 0.68, zR + 0.04, zF - 0.04, FLEET.mtaBlueDk);
    }
    m.addBox(-hw + 0.02, 0.70, zF - 0.01, hw - 0.02, 0.92, zF + 0.012, 16, B);
    m.addBox(-hw + 0.02, 0.70, zR - 0.012, hw - 0.02, 0.92, zR + 0.01, 16, B);

    // Side windows: dark band with white pillar mullions
    const winY0 = 1.04, winY1 = 1.50;
    const winZ0 = -1.85, winZ1 = 1.55;
    for (const sx of [-1, 1]) {
      sideStrip(m, sx, sx * (hw + 0.008), winY0, winY1, winZ0, winZ1, PAL.glassDark);
    }
    const pillars = [-1.85, -1.42, -0.99, -0.56, -0.13, 0.30, 0.73, 1.16, 1.55];
    for (const sx of [-1, 1]) {
      for (const pz of pillars) {
        const x0 = sx > 0 ? hw - 0.01 : -hw - 0.028;
        const x1 = sx > 0 ? hw + 0.028 : -hw + 0.01;
        m.addBox(x0, winY0 - 0.01, pz - 0.028, x1, winY1 + 0.01, pz + 0.028, 16, W);
      }
      // Window sill + header rails
      const x0 = sx > 0 ? hw - 0.005 : -hw - 0.022;
      const x1 = sx > 0 ? hw + 0.022 : -hw + 0.005;
      m.addBox(x0, winY0 - 0.025, winZ0, x1, winY0 + 0.01, winZ1, 16, W);
      m.addBox(x0, winY1 - 0.01, winZ0, x1, winY1 + 0.03, winZ1, 16, W);
    }

    // Passenger door on right side (+X), front
    m.addBox(hw - 0.01, 0.40, 1.58, hw + 0.02, 1.50, 1.98, 16, PAL.glassDark);
    m.addBox(hw + 0.005, 0.40, 1.76, hw + 0.028, 1.50, 1.80, 16, PAL.chrome);
    m.addBox(hw - 0.005, 1.48, 1.56, hw + 0.03, 1.54, 2.00, 16, W);

    // Sloped front windshield (sits cleanly in front of sloped upper front face)
    m.addQuad([-0.56, 0.98, zF + 0.016], [0.56, 0.98, zF + 0.016], [0.54, 1.48, zF - 0.095], [-0.54, 1.48, zF - 0.095], 16, PAL.glassDark, [0, 0.22, 0.975]);
    // Windshield frame & center divider
    m.addStrut([-0.58, 0.96, zF + 0.016], [-0.56, 1.50, zF - 0.10], 0.045, 0.04, 16, PAL.black);
    m.addStrut([0.58, 0.96, zF + 0.016], [0.56, 1.50, zF - 0.10], 0.045, 0.04, 16, PAL.black);
    m.addStrut([0.0, 0.98, zF + 0.020], [0.0, 1.48, zF - 0.09], 0.032, 0.026, 16, PAL.black);

    // Destination header sign above windshield (black housing + glowing amber LED strip)
    m.addBox(-0.52, 1.50, zF - 0.20, 0.52, 1.68, zF - 0.06, 16, PAL.black);
    m.addBox(-0.46, 1.53, zF - 0.062, 0.46, 1.65, zF - 0.045, 16, PAL.amber);
    m.addQuad([-0.44, 1.545, zF - 0.040], [0.44, 1.545, zF - 0.040], [0.44, 1.635, zF - 0.040], [-0.44, 1.635, zF - 0.040], 17, FLEET.destGlow, [0, 0, 1]);
    // Centered "M14" glyphs proud of amber bar
    const gz = zF - 0.036;
    m.addBox(-0.19, 1.555, gz, -0.172, 1.625, gz + 0.010, 16, PAL.black);
    m.addBox(-0.11, 1.555, gz, -0.092, 1.625, gz + 0.010, 16, PAL.black);
    m.addStrut([-0.175, 1.62, gz + 0.005], [-0.141, 1.568, gz + 0.005], 0.016, 0.010, 16, PAL.black);
    m.addStrut([-0.107, 1.62, gz + 0.005], [-0.141, 1.568, gz + 0.005], 0.016, 0.010, 16, PAL.black);
    m.addBox(-0.02, 1.555, gz, 0.00, 1.625, gz + 0.010, 16, PAL.black);
    m.addBox(0.08, 1.585, gz, 0.096, 1.625, gz + 0.010, 16, PAL.black);
    m.addBox(0.13, 1.555, gz, 0.148, 1.625, gz + 0.010, 16, PAL.black);
    m.addBox(0.08, 1.580, gz, 0.152, 1.596, gz + 0.010, 16, PAL.black);

    // Rear window
    m.addBox(-0.46, 1.10, zR - 0.014, 0.46, 1.48, zR + 0.004, 16, PAL.glassDark);
    // Rear engine door seams
    m.addBox(-0.40, 0.46, zR - 0.012, 0.40, 0.475, zR + 0.002, 16, PAL.black);
    m.addBox(-0.012, 0.42, zR - 0.012, 0.012, 1.02, zR + 0.002, 16, PAL.black);

    // Roof AC pods
    m.addBox(-0.28, 1.73, 0.15, 0.28, 1.86, 0.85, 16, [0.78, 0.80, 0.82, 2]);
    m.addBox(-0.26, 1.73, -1.15, 0.26, 1.84, -0.55, 16, [0.78, 0.80, 0.82, 2]);
    m.addBox(-0.22, 1.84, 0.22, 0.22, 1.875, 0.78, 16, PAL.alloy);

    // Bumpers
    m.addBox(-0.66, 0.22, zF - 0.02, 0.66, 0.42, zF + 0.10, 16, PAL.bumper);
    m.addBox(-0.66, 0.22, zR - 0.10, 0.66, 0.42, zR + 0.02, 16, PAL.bumper);
    m.addBox(-0.62, 0.28, zF + 0.08, 0.62, 0.36, zF + 0.115, 16, PAL.rubber);

    // Headlights + taillights
    for (const sx of [-1, 1]) {
      const hx0 = Math.min(sx * 0.36, sx * 0.56), hx1 = Math.max(sx * 0.36, sx * 0.56);
      m.addBox(hx0, 0.46, zF - 0.01, hx1, 0.62, zF + 0.03, 17, PAL.headlight);
      const tx0 = Math.min(sx * 0.40, sx * 0.58), tx1 = Math.max(sx * 0.40, sx * 0.58);
      m.addBox(tx0, 0.48, zR - 0.03, tx1, 0.66, zR + 0.005, 17, PAL.taillight);
    }
    // Front plate
    m.addBox(-0.12, 0.26, zF + 0.10, 0.12, 0.36, zF + 0.118, 16, PAL.plate);

    // Mirrors
    for (const sx of [-1, 1]) {
      m.addBox(sx > 0 ? hw : -hw - 0.16, 1.18, zF - 0.28, sx > 0 ? hw + 0.16 : -hw, 1.36, zF - 0.18, 16, PAL.black);
      m.addStrut([sx * hw, 1.22, zF - 0.16], [sx * (hw + 0.12), 1.26, zF - 0.22], 0.025, 0.025, 16, PAL.black);
    }

    // Wheel wells + arches
    for (const sx of [-1, 1]) {
      for (const wz of [wzF, wzR]) {
        m.addBox(sx > 0 ? 0.34 : -0.46, 0.16, wz - 0.34, sx > 0 ? 0.46 : -0.34, 0.62, wz + 0.34, 16, PAL.wheelWell);
        addArchSM(m, sx, wz, cy, rWheel + 0.015, sx * (hw - 0.01), sx * (hw + 0.035), W, 6);
      }
    }

    addFourWheels(m, 0.55, rWheel, 0.09, [wzF, wzR], segs);
    return m.toResult();
  }

  // =========================================================================
  // 3. COMMUTER SEDAN — burgundy, sleek 4-door
  // =========================================================================
  function buildSedanSafeMax() {
    const m = new CabMeshBuilder();
    const P = FLEET.burgundy, T = FLEET.burgTrim;
    const segs = 10;
    const rWheel = 0.205;
    const wzF = 0.70, wzR = -0.70;
    const cy = wheelCenterY(rWheel, segs);
    const hw = 0.53, hl = 1.16;

    m.addFrustum(-0.45, 0.45, -1.06, 1.06, 0.15, -0.51, 0.51, -1.12, 1.12, 0.28, 16, PAL.rubber, false, true);
    m.addFrustum(-0.51, 0.51, -1.12, 1.12, 0.28, -0.525, 0.525, -1.11, 1.11, 0.54, 16, P, true, true);
    // Shoulder
    m.addFrustum(-0.525, 0.525, -1.11, 1.11, 0.54, -0.48, 0.48, -0.70, 0.50, 0.68, 16, P, true, false);

    // Hood
    const hoodT = [[-0.47, 0.68, 0.48], [0.47, 0.68, 0.48], [0.43, 0.58, 1.12], [-0.43, 0.58, 1.12]];
    const hoodB = [[-0.48, 0.54, 0.48], [0.48, 0.54, 0.48], [0.46, 0.54, 1.12], [-0.46, 0.54, 1.12]];
    m.addQuad(hoodT[3], hoodT[2], hoodT[1], hoodT[0], 16, P);
    m.addQuad(hoodB[3], hoodB[2], hoodT[2], hoodT[3], 16, P);
    m.addQuad(hoodB[2], hoodB[1], hoodT[1], hoodT[2], 16, P);
    m.addQuad(hoodB[0], hoodB[3], hoodT[3], hoodT[0], 16, P);

    // Trunk deck + lip
    const trT = [[-0.47, 0.68, -0.66], [0.47, 0.68, -0.66], [0.44, 0.62, -1.12], [-0.44, 0.62, -1.12]];
    const trB = [[-0.48, 0.54, -0.66], [0.48, 0.54, -0.66], [0.46, 0.54, -1.12], [-0.46, 0.54, -1.12]];
    m.addQuad(trT[0], trT[1], trT[2], trT[3], 16, P);
    m.addQuad(trB[2], trB[3], trT[3], trT[2], 16, P);
    m.addQuad(trB[1], trB[2], trT[2], trT[1], 16, P);
    m.addQuad(trB[3], trB[0], trT[0], trT[3], 16, P);
    // Trunk lip spoiler
    m.addBox(-0.40, 0.62, -1.14, 0.40, 0.665, -1.06, 16, T);
    m.addBox(-0.38, 0.655, -1.15, 0.38, 0.685, -1.08, 16, P);

    // Greenhouse, sleeker / lower than cab, sloped A & C
    m.addFrustum(-0.45, 0.45, -0.64, 0.46, 0.675, -0.36, 0.36, -0.30, 0.16, 1.04, 16, PAL.glass, true, true);
    m.addFrustum(-0.37, 0.37, -0.32, 0.18, 1.03, -0.30, 0.30, -0.26, 0.12, 1.075, 16, P, false, false);

    for (const sx of [-1, 1]) {
      m.addStrut([sx * 0.455, 0.68, 0.455], [sx * 0.365, 1.035, 0.155], 0.042, 0.040, 16, P); // A sloped
      m.addStrut([sx * 0.448, 0.68, -0.06], [sx * 0.368, 1.035, -0.06], 0.040, 0.032, 16, P); // B
      m.addStrut([sx * 0.455, 0.68, -0.62], [sx * 0.365, 1.035, -0.30], 0.070, 0.046, 16, P); // C sloped
    }

    // Bumpers
    m.addFrustum(-0.535, 0.535, 1.08, 1.20, 0.17, -0.525, 0.525, 1.08, 1.185, 0.32, 16, PAL.bumper, false, false);
    m.addBox(-0.54, 0.21, 1.13, 0.54, 0.275, 1.208, 16, PAL.rubber);
    m.addFrustum(-0.535, 0.535, -1.20, -1.08, 0.17, -0.525, 0.525, -1.185, -1.08, 0.32, 16, PAL.bumper, false, false);
    m.addBox(-0.54, 0.21, -1.208, 0.54, 0.275, -1.13, 16, PAL.rubber);

    // Recessed grille + chrome slats
    m.addBox(-0.24, 0.36, 1.115, 0.24, 0.52, 1.15, 16, PAL.grilleDark);
    for (const gy of [0.40, 0.445, 0.49]) {
      m.addBox(-0.22, gy - 0.009, 1.145, 0.22, gy + 0.009, 1.162, 16, PAL.chrome);
    }
    m.addBox(-0.11, 0.20, 1.202, 0.11, 0.29, 1.216, 16, PAL.plate);
    m.addBox(-0.11, 0.38, -1.145, 0.11, 0.47, -1.128, 16, PAL.plate);

    for (const sx of [-1, 1]) {
      const hx0 = Math.min(sx * 0.28, sx * 0.44), hx1 = Math.max(sx * 0.28, sx * 0.44);
      m.addBox(hx0, 0.38, 1.10, hx1, 0.50, 1.155, 17, PAL.headlight);
      const tx0 = Math.min(sx * 0.30, sx * 0.50), tx1 = Math.max(sx * 0.30, sx * 0.50);
      m.addBox(tx0, 0.42, -1.155, tx1, 0.54, -1.07, 17, PAL.taillight);
    }

    // Door seams, handles, mirrors, chrome belt
    for (const sx of [-1, 1]) {
      sideStrip(m, sx, sx * 0.528, 0.545, 0.575, -0.62, 0.46, PAL.chrome);
      for (const zSeam of [-0.48, -0.06, 0.38]) {
        sideStrip(m, sx, sx * 0.530, 0.30, 0.66, zSeam - 0.007, zSeam + 0.007, PAL.black);
      }
      for (const zH of [0.02, -0.36]) {
        const xH0 = sx > 0 ? 0.50 : -0.548, xH1 = sx > 0 ? 0.548 : -0.50;
        m.addBox(xH0, 0.575, zH - 0.04, xH1, 0.605, zH + 0.04, 16, PAL.chrome);
      }
      m.addBox(sx > 0 ? 0.46 : -0.60, 0.68, 0.30, sx > 0 ? 0.60 : -0.46, 0.76, 0.40, 16, P);
      m.addBox(sx > 0 ? 0.45 : -0.54, 0.69, 0.33, sx > 0 ? 0.54 : -0.45, 0.725, 0.37, 16, PAL.black);
    }

    for (const sx of [-1, 1]) {
      for (const wz of [wzF, wzR]) {
        m.addBox(sx > 0 ? 0.30 : -0.38, 0.15, wz - 0.24, sx > 0 ? 0.38 : -0.30, 0.44, wz + 0.24, 16, PAL.wheelWell);
        addArchSM(m, sx, wz, cy, rWheel + 0.01, sx * 0.522, sx * 0.552, T, 5);
      }
    }

    addFourWheels(m, 0.468, rWheel, 0.072, [wzF, wzR], segs);
    return m.toResult();
  }

  // =========================================================================
  // 4. BOX DELIVERY VAN — white cargo box, blue stripe, roll-up rear door
  // =========================================================================
  function buildDeliveryVanSafeMax() {
    const m = new CabMeshBuilder();
    const W = FLEET.vanWhite, S = FLEET.vanStripe;
    const segs = 10;
    const rWheel = 0.23;
    const wzF = 0.95, wzR = -0.85;
    const cy = wheelCenterY(rWheel, segs);

    // Chassis
    m.addBox(-0.46, 0.14, -1.42, 0.46, 0.32, 1.42, 16, PAL.rubber);

    // Front cab (distinct, lower than box) with proper sloped hood cap
    m.addFrustum(-0.54, 0.54, 0.62, 1.42, 0.30, -0.55, 0.55, 0.66, 1.40, 0.64, 16, W, false, false);
    m.addFrustum(-0.545, 0.545, 0.66, 1.08, 0.64, -0.53, 0.53, 0.66, 1.08, 0.73, 16, W, true, false);
    // Sloped hood from cowl (z=1.08, y=0.73) to nose (z=1.40, y=0.64)
    m.addQuad([-0.53, 0.73, 1.08], [0.53, 0.73, 1.08], [0.53, 0.64, 1.40], [-0.53, 0.64, 1.40], 16, W);
    m.addQuad([0.545, 0.64, 1.08], [0.545, 0.64, 1.40], [0.53, 0.64, 1.40], [0.53, 0.73, 1.08], 16, W);
    m.addQuad([-0.545, 0.64, 1.40], [-0.545, 0.64, 1.08], [-0.53, 0.73, 1.08], [-0.53, 0.64, 1.40], 16, W);
    // Cab greenhouse
    m.addFrustum(-0.50, 0.50, 0.66, 1.08, 0.72, -0.46, 0.46, 0.70, 0.86, 1.18, 16, PAL.glass, true, true);
    m.addBox(-0.48, 1.16, 0.68, 0.48, 1.24, 0.90, 16, W);
    for (const sx of [-1, 1]) {
      m.addStrut([sx * 0.505, 0.73, 1.06], [sx * 0.465, 1.17, 0.86], 0.045, 0.04, 16, W);
      m.addStrut([sx * 0.505, 0.73, 0.68], [sx * 0.465, 1.17, 0.70], 0.05, 0.04, 16, W);
    }
    // Windshield
    m.addQuad([-0.44, 0.78, 1.085], [0.44, 0.78, 1.085], [0.42, 1.14, 0.875], [-0.42, 1.14, 0.875], 16, PAL.glass, [0, 0.3, 0.95]);

    // Cargo box, taller, starts behind cab
    m.addBox(-0.62, 0.34, -1.48, 0.62, 1.58, 0.64, 16, W);
    // Box roof lip
    m.addBox(-0.64, 1.56, -1.50, 0.64, 1.64, 0.66, 16, [0.80, 0.82, 0.84, 2]);
    // Blue stripe around box
    for (const sx of [-1, 1]) {
      sideStrip(m, sx, sx * 0.626, 0.86, 1.02, -1.46, 0.62, S);
    }
    m.addBox(-0.60, 0.86, 0.635, 0.60, 1.02, 0.652, 16, S);

    // Roll-up rear door with horizontal ridges
    m.addBox(-0.52, 0.42, -1.505, 0.52, 1.50, -1.475, 16, FLEET.rollup);
    for (let i = 0; i < 8; i++) {
      const y = 0.50 + i * 0.12;
      m.addBox(-0.50, y, -1.522, 0.50, y + 0.028, -1.502, 16, FLEET.rollupDk);
    }
    // Door frame
    m.addBox(-0.56, 0.40, -1.51, -0.50, 1.54, -1.47, 16, PAL.alloy);
    m.addBox(0.50, 0.40, -1.51, 0.56, 1.54, -1.47, 16, PAL.alloy);
    m.addBox(-0.56, 1.48, -1.515, 0.56, 1.55, -1.47, 16, PAL.alloy);

    // Cab grille + bumper
    m.addBox(-0.22, 0.38, 1.395, 0.22, 0.56, 1.43, 16, PAL.grilleDark);
    for (const gy of [0.42, 0.47, 0.52]) {
      m.addBox(-0.20, gy - 0.008, 1.425, 0.20, gy + 0.008, 1.442, 16, PAL.chrome);
    }
    m.addBox(-0.58, 0.18, 1.38, 0.58, 0.34, 1.50, 16, PAL.bumper);
    m.addBox(-0.60, 0.20, -1.58, 0.60, 0.36, -1.46, 16, PAL.bumper);
    m.addBox(-0.11, 0.21, 1.495, 0.11, 0.30, 1.51, 16, PAL.plate);

    for (const sx of [-1, 1]) {
      const hx0 = Math.min(sx * 0.28, sx * 0.46), hx1 = Math.max(sx * 0.28, sx * 0.46);
      m.addBox(hx0, 0.40, 1.39, hx1, 0.54, 1.44, 17, PAL.headlight);
      const tx0 = Math.min(sx * 0.50, sx * 0.60), tx1 = Math.max(sx * 0.50, sx * 0.60);
      m.addBox(tx0, 0.42, -1.525, tx1, 0.62, -1.475, 17, PAL.taillight);
      // Marker lights on box top corners
      const mx0 = Math.min(sx * 0.50, sx * 0.60), mx1 = Math.max(sx * 0.50, sx * 0.60);
      m.addBox(mx0, 1.50, 0.62, mx1, 1.56, 0.665, 16, PAL.amber);
      m.addBox(mx0, 1.50, -1.50, mx1, 1.56, -1.455, 17, PAL.taillight);
      // Mirrors
      m.addBox(sx > 0 ? 0.52 : -0.70, 0.86, 0.92, sx > 0 ? 0.70 : -0.52, 1.04, 1.02, 16, PAL.black);
      // Cab door seam
      sideStrip(m, sx, sx * 0.555, 0.36, 0.72, 0.78, 0.795, PAL.black);
    }

    // Wheel wells
    for (const sx of [-1, 1]) {
      for (const wz of [wzF, wzR]) {
        const outer = wz === wzF ? 0.56 : 0.63;
        m.addBox(sx > 0 ? 0.30 : -0.42, 0.15, wz - 0.26, sx > 0 ? 0.42 : -0.30, 0.50, wz + 0.26, 16, PAL.wheelWell);
        addArchSM(m, sx, wz, cy, rWheel + 0.012, sx * (outer - 0.02), sx * (outer + 0.03), wz === wzF ? W : [0.78, 0.80, 0.82, 2], 5);
      }
    }

    addFourWheels(m, 0.50, rWheel, 0.078, [wzF, wzR], segs);
    return m.toResult();
  }


  function paintOf(paint, fallback) {
    if (!paint) return fallback.slice();
    return [paint[0], paint[1], paint[2], paint.length > 3 ? paint[3] : 2];
  }

  // Bare black steel wheel (missing hubcap): dark dish, small hub, 4 lug nuts.
  function addWheelSteelie(m, cx, cy, cz, rTire, hw, sideSign, segs) {
    const steel = [0.13, 0.135, 0.145, 2];
    const steelDk = [0.07, 0.072, 0.078, 2];
    const lug = [0.34, 0.35, 0.37, 2];
    const rRim = rTire * 0.62;
    const rHub = rTire * 0.20;
    const xOut = cx + sideSign * hw;
    const xRimDish = cx + sideSign * (hw - 0.034);
    const xHubOut = cx + sideSign * (hw - 0.016);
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
      const d0 = [xRimDish, cy + s0 * rRim * 0.92, cz + c0 * rRim * 0.92];
      const d1 = [xRimDish, cy + s1 * rRim * 0.92, cz + c1 * rRim * 0.92];
      const h0 = [xHubOut, cy + s0 * rHub, cz + c0 * rHub];
      const h1 = [xHubOut, cy + s1 * rHub, cz + c1 * rHub];
      if (sideSign > 0) {
        m.addQuad(o0, o1, r1, r0, 16, PAL.tire, nOut);
        m.addQuad(r0, r1, d1, d0, 16, steel);
        m.addTri([xRimDish, cy, cz], d0, d1, 16, steelDk, nOut, nOut, nOut);
        m.addTri([xHubOut, cy, cz], h0, h1, 16, steel, nOut, nOut, nOut);
      } else {
        m.addQuad(o1, o0, r0, r1, 16, PAL.tire, nOut);
        m.addQuad(r1, r0, d0, d1, 16, steel);
        m.addTri([xRimDish, cy, cz], d1, d0, 16, steelDk, nOut, nOut, nOut);
        m.addTri([xHubOut, cy, cz], h1, h0, 16, steel, nOut, nOut, nOut);
      }
    }
    const lugR = rRim * 0.46;
    const xLug0 = cx + sideSign * (hw - 0.020);
    const xLug1 = cx + sideSign * (hw - 0.004);
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
      const ly = cy + Math.sin(a) * lugR;
      const lz = cz + Math.cos(a) * lugR;
      const s = 0.016;
      m.addBox(Math.min(xLug0, xLug1), ly - s, lz - s, Math.max(xLug0, xLug1), ly + s, lz + s, 16, lug);
    }
  }

  // Rotate a point about a center: roll around Z (droop) then yaw around Y.
  function tiltPoint(p, c, roll, yaw) {
    let x = p[0] - c[0], y = p[1] - c[1], z = p[2] - c[2];
    const cr = Math.cos(roll), sr = Math.sin(roll);
    const xr = x * cr - y * sr;
    const yr = x * sr + y * cr;
    x = xr; y = yr;
    const cyw = Math.cos(yaw), syw = Math.sin(yaw);
    const xy = x * cyw + z * syw;
    const zy = -x * syw + z * cyw;
    return [xy + c[0], y + c[1], zy + c[2]];
  }

  function addTiltedBox(m, x0, y0, z0, x1, y1, z1, mat, ex, center, roll, yaw) {
    const T = (x, y, z) => tiltPoint([x, y, z], center, roll, yaw);
    const p = [
      T(x0, y0, z0), T(x1, y0, z0), T(x1, y0, z1), T(x0, y0, z1),
      T(x0, y1, z0), T(x1, y1, z0), T(x1, y1, z1), T(x0, y1, z1),
    ];
    m.addQuad(p[3], p[2], p[6], p[7], mat, ex);
    m.addQuad(p[1], p[0], p[4], p[5], mat, ex);
    m.addQuad(p[2], p[1], p[5], p[6], mat, ex);
    m.addQuad(p[0], p[3], p[7], p[4], mat, ex);
    m.addQuad(p[7], p[6], p[5], p[4], mat, ex);
    m.addQuad(p[0], p[1], p[2], p[3], mat, ex);
  }

  // Left (-X) greenhouse glass plane of the sedan.
  function glassLeft(y, z, out) {
    const t = (y - 0.675) / (1.04 - 0.675);
    const x = -0.45 + t * 0.09 - out;
    return [x, y, z];
  }

  function glassRibbon(m, pts, width, col, out) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const dy = b[0] - a[0], dz = b[1] - a[1];
      const L = Math.hypot(dy, dz) || 1;
      const oy = (-dz / L) * width * 0.5;
      const oz = (dy / L) * width * 0.5;
      const p0 = glassLeft(a[0] + oy, a[1] + oz, out);
      const p1 = glassLeft(b[0] + oy, b[1] + oz, out);
      const p2 = glassLeft(b[0] - oy, b[1] - oz, out);
      const p3 = glassLeft(a[0] - oy, a[1] - oz, out);
      m.addQuad(p0, p1, p2, p3, 16, col, [-1, 0, 0]);
    }
  }

  function glassPoly(m, pts, col, out) {
    // fan
    const c0 = glassLeft(pts[0][0], pts[0][1], out);
    for (let i = 1; i < pts.length - 1; i++) {
      m.addTri(c0, glassLeft(pts[i][0], pts[i][1], out), glassLeft(pts[i + 1][0], pts[i + 1][1], out), 16, col, [-1, 0, 0], [-1, 0, 0], [-1, 0, 0]);
    }
  }

  // Left body side x at height y (lower flank + shoulder).
  function bodyLeftX(y) {
    if (y <= 0.54) {
      const t = (y - 0.28) / (0.54 - 0.28);
      return -0.51 + t * (-0.525 - (-0.51));
    }
    const t = (y - 0.54) / (0.68 - 0.54);
    return -0.525 + t * (-0.48 - (-0.525));
  }

  function bodySideQuad(m, y0, y1, z0, z1, col, out) {
    const x0 = bodyLeftX(y0) - out;
    const x1 = bodyLeftX(y1) - out;
    m.addQuad([x0, y0, z0], [x0, y0, z1], [x1, y1, z1], [x1, y1, z0], 16, col, [-1, 0, 0]);
  }

  // =========================================================================
  // BEAT-UP COMMUTER SEDAN — same body as buildSedanSafeMax, worn NYC beater
  // Driver side is -X (left when facing +Z).
  // =========================================================================
  function buildBeaterSedanSafeMax(paint) {
    const m = new CabMeshBuilder();
    const P = paintOf(paint, FLEET.burgundy);
    const T = paint
      ? [Math.min(1, P[0] * 1.22 + 0.03), Math.min(1, P[1] * 1.22 + 0.03), Math.min(1, P[2] * 1.22 + 0.03), P[3]]
      : FLEET.burgTrim.slice();
    const primer = [0.48, 0.49, 0.50, 2];
    const primerDk = [0.34, 0.35, 0.36, 2];
    const rust = [0.32, 0.16, 0.08, 2];
    const rustDk = [0.20, 0.10, 0.06, 2];
    const scuff = [0.18, 0.16, 0.15, 2];
    const segs = 10;
    const rWheel = 0.205;
    const wzF = 0.70, wzR = -0.70;
    const cy = wheelCenterY(rWheel, segs);

    m.addFrustum(-0.45, 0.45, -1.06, 1.06, 0.15, -0.51, 0.51, -1.12, 1.12, 0.28, 16, PAL.rubber, false, true);
    m.addFrustum(-0.51, 0.51, -1.12, 1.12, 0.28, -0.525, 0.525, -1.11, 1.11, 0.54, 16, P, true, true);
    m.addFrustum(-0.525, 0.525, -1.11, 1.11, 0.54, -0.48, 0.48, -0.70, 0.50, 0.68, 16, P, true, false);

    const hoodT = [[-0.47, 0.68, 0.48], [0.47, 0.68, 0.48], [0.43, 0.58, 1.12], [-0.43, 0.58, 1.12]];
    const hoodB = [[-0.48, 0.54, 0.48], [0.48, 0.54, 0.48], [0.46, 0.54, 1.12], [-0.46, 0.54, 1.12]];
    m.addQuad(hoodT[3], hoodT[2], hoodT[1], hoodT[0], 16, P);
    m.addQuad(hoodB[3], hoodB[2], hoodT[2], hoodT[3], 16, P);
    m.addQuad(hoodB[2], hoodB[1], hoodT[1], hoodT[2], 16, P);
    m.addQuad(hoodB[0], hoodB[3], hoodT[3], hoodT[0], 16, P);

    const trT = [[-0.47, 0.68, -0.66], [0.47, 0.68, -0.66], [0.44, 0.62, -1.12], [-0.44, 0.62, -1.12]];
    const trB = [[-0.48, 0.54, -0.66], [0.48, 0.54, -0.66], [0.46, 0.54, -1.12], [-0.46, 0.54, -1.12]];
    m.addQuad(trT[0], trT[1], trT[2], trT[3], 16, P);
    m.addQuad(trB[2], trB[3], trT[3], trT[2], 16, P);
    m.addQuad(trB[1], trB[2], trT[2], trT[1], 16, P);
    m.addQuad(trB[3], trB[0], trT[0], trT[3], 16, P);
    m.addBox(-0.40, 0.62, -1.14, 0.40, 0.665, -1.06, 16, T);
    m.addBox(-0.38, 0.655, -1.15, 0.38, 0.685, -1.08, 16, P);

    m.addFrustum(-0.45, 0.45, -0.64, 0.46, 0.675, -0.36, 0.36, -0.30, 0.16, 1.04, 16, PAL.glass, true, true);
    m.addFrustum(-0.37, 0.37, -0.32, 0.18, 1.03, -0.30, 0.30, -0.26, 0.12, 1.075, 16, P, false, false);

    for (const sx of [-1, 1]) {
      m.addStrut([sx * 0.455, 0.68, 0.455], [sx * 0.365, 1.035, 0.155], 0.042, 0.040, 16, P);
      m.addStrut([sx * 0.448, 0.68, -0.06], [sx * 0.368, 1.035, -0.06], 0.040, 0.032, 16, P);
      m.addStrut([sx * 0.455, 0.68, -0.62], [sx * 0.365, 1.035, -0.30], 0.070, 0.046, 16, P);
    }

    // Front bumper unchanged
    m.addFrustum(-0.535, 0.535, 1.08, 1.20, 0.17, -0.525, 0.525, 1.08, 1.185, 0.32, 16, PAL.bumper, false, false);
    m.addBox(-0.54, 0.21, 1.13, 0.54, 0.275, 1.208, 16, PAL.rubber);

    // Rear bumper: passenger half stays level; driver (-X) half sags, drops, and kicks outward.
    m.addBox(0.00, 0.17, -1.20, 0.535, 0.32, -1.08, 16, PAL.bumper);
    m.addBox(0.00, 0.21, -1.208, 0.54, 0.275, -1.13, 16, PAL.rubber);
    function droopPt(x, y, z) {
      // x from ~0 at the split to -0.56 at the driver tip
      const t = Math.max(0, Math.min(1, (0.02 - x) / 0.58));
      return [x, y - 0.055 - 0.075 * t, z - 0.055 * t];
    }
    function droopBox(x0, y0, z0, x1, y1, z1, mat, ex) {
      const p = [
        droopPt(x0, y0, z0), droopPt(x1, y0, z0), droopPt(x1, y0, z1), droopPt(x0, y0, z1),
        droopPt(x0, y1, z0), droopPt(x1, y1, z0), droopPt(x1, y1, z1), droopPt(x0, y1, z1),
      ];
      m.addQuad(p[3], p[2], p[6], p[7], mat, ex);
      m.addQuad(p[1], p[0], p[4], p[5], mat, ex);
      m.addQuad(p[2], p[1], p[5], p[6], mat, ex);
      m.addQuad(p[0], p[3], p[7], p[4], mat, ex);
      m.addQuad(p[7], p[6], p[5], p[4], mat, ex);
      m.addQuad(p[0], p[1], p[2], p[3], mat, ex);
    }
    droopBox(-0.555, 0.17, -1.20, 0.02, 0.32, -1.08, 16, [0.16, 0.165, 0.18, 2]);
    droopBox(-0.56, 0.21, -1.208, 0.02, 0.275, -1.13, 16, PAL.rubber);

    m.addBox(-0.24, 0.36, 1.115, 0.24, 0.52, 1.15, 16, PAL.grilleDark);
    for (const gy of [0.40, 0.445, 0.49]) {
      m.addBox(-0.22, gy - 0.009, 1.145, 0.22, gy + 0.009, 1.162, 16, PAL.chrome);
    }
    m.addBox(-0.11, 0.20, 1.202, 0.11, 0.29, 1.216, 16, PAL.plate);
    m.addBox(-0.11, 0.38, -1.145, 0.11, 0.47, -1.128, 16, PAL.plate);

    for (const sx of [-1, 1]) {
      const hx0 = Math.min(sx * 0.28, sx * 0.44), hx1 = Math.max(sx * 0.28, sx * 0.44);
      if (sx < 0) {
        // Driver headlight: yellowed, cracked MAT 16 lens (MAT 17 ignores tint)
        m.addBox(hx0, 0.38, 1.10, hx1, 0.50, 1.155, 16, [0.62, 0.52, 0.22, 2]);
        m.addBox(hx0 + 0.01, 0.392, 1.156, hx1 - 0.01, 0.488, 1.164, 16, [0.74, 0.64, 0.30, 2]);
        // crack lines across the yellowed lens
        const crack = [0.18, 0.14, 0.08, 2];
        m.addQuad([hx0 + 0.02, 0.40, 1.166], [hx0 + 0.035, 0.40, 1.166], [hx1 - 0.03, 0.485, 1.166], [hx1 - 0.045, 0.485, 1.166], 16, crack, [0, 0, 1]);
        m.addQuad([hx0 + 0.03, 0.475, 1.166], [hx0 + 0.045, 0.475, 1.166], [hx1 - 0.02, 0.395, 1.166], [hx1 - 0.035, 0.395, 1.166], 16, crack, [0, 0, 1]);
      } else {
        m.addBox(hx0, 0.38, 1.10, hx1, 0.50, 1.155, 17, PAL.headlight);
      }
      const tx0 = Math.min(sx * 0.30, sx * 0.50), tx1 = Math.max(sx * 0.30, sx * 0.50);
      m.addBox(tx0, 0.42, -1.155, tx1, 0.54, -1.07, 17, PAL.taillight);
    }

    for (const sx of [-1, 1]) {
      sideStrip(m, sx, sx * 0.528, 0.545, 0.575, -0.62, 0.46, PAL.chrome);
      // Door shut-lines centered on the pillar bases: C-pillar / quarter (-0.62), B-pillar (-0.06), A-pillar (0.455).
      // Vertical span stays between the rocker and the underside of the chrome beltline.
      for (const zSeam of [-0.62, -0.06, 0.455]) {
        sideStrip(m, sx, sx * 0.530, 0.305, 0.545, zSeam - 0.007, zSeam + 0.007, PAL.black);
      }
      for (const zH of [0.02, -0.36]) {
        const xH0 = sx > 0 ? 0.50 : -0.548, xH1 = sx > 0 ? 0.548 : -0.50;
        m.addBox(xH0, 0.575, zH - 0.04, xH1, 0.605, zH + 0.04, 16, PAL.chrome);
      }
      m.addBox(sx > 0 ? 0.46 : -0.60, 0.68, 0.30, sx > 0 ? 0.60 : -0.46, 0.76, 0.40, 16, P);
      m.addBox(sx > 0 ? 0.45 : -0.54, 0.69, 0.33, sx > 0 ? 0.54 : -0.45, 0.725, 0.37, 16, PAL.black);
    }

    for (const sx of [-1, 1]) {
      for (const wz of [wzF, wzR]) {
        m.addBox(sx > 0 ? 0.30 : -0.38, 0.15, wz - 0.24, sx > 0 ? 0.38 : -0.30, 0.44, wz + 0.24, 16, PAL.wheelWell);
        addArchSM(m, sx, wz, cy, rWheel + 0.01, sx * 0.522, sx * 0.552, T, 5);
      }
    }

    // Wheels: 3 alloy, rear driver (-X, wzR) bare steelie
    for (const sx of [-1, 1]) {
      for (const wz of [wzF, wzR]) {
        if (sx < 0 && wz === wzR) addWheelSteelie(m, sx * 0.468, cy, wz, rWheel, 0.072, sx, segs);
        else addWheelSM(m, sx * 0.468, cy, wz, rWheel, 0.072, sx, segs);
      }
    }

    // Mismatched matte grey primer front fender on the driver side (-X).
    // Skin stays on the outer body-side plane (bodyLeftX). The top edge follows
    // the shoulder and then the hood slope y(z), so it never stands above the hood.
    const seamA = 0.455;
    const fZ0 = seamA + 0.012;
    const fZ1 = 1.070;
    function hoodTopY(z) {
      const t = (z - 0.48) / (1.12 - 0.48);
      return 0.68 + t * (0.58 - 0.68);
    }
    function fenderTopY(z) {
      if (z <= 0.48) return 0.672;
      return hoodTopY(z) - 0.006;
    }
    function sideSkin(y, z, out) {
      return [bodyLeftX(y) - out, y, z];
    }
    function fenderBand(yLoFn, yHiFn, z0, z1, col, out, steps) {
      const n = steps || 1;
      for (let i = 0; i < n; i++) {
        const za = z0 + (z1 - z0) * (i / n);
        const zb = z0 + (z1 - z0) * ((i + 1) / n);
        const ya0 = yLoFn(za), ya1 = yHiFn(za);
        const yb0 = yLoFn(zb), yb1 = yHiFn(zb);
        if (ya1 - ya0 < 0.002 && yb1 - yb0 < 0.002) continue;
        m.addQuad(
          sideSkin(ya0, za, out),
          sideSkin(yb0, zb, out),
          sideSkin(yb1, zb, out),
          sideSkin(ya1, za, out),
          16, col, [-1, 0, 0]
        );
      }
    }
    fenderBand(() => 0.305, () => 0.54, fZ0, fZ1, primer, 0.008, 1);
    fenderBand(() => 0.54, fenderTopY, fZ0, fZ1, primer, 0.008, 10);
    // thin rear panel gap just ahead of the A-pillar seam, clipped to the sloped top
    fenderBand(() => 0.305, fenderTopY, fZ0, fZ0 + 0.010, primerDk, 0.010, 2);
    // uneven primer blotch, kept below the sloped top
    fenderBand(() => 0.46, (z) => Math.min(0.555, fenderTopY(z) - 0.018), 0.54, 0.78, [0.40, 0.40, 0.39, 2], 0.011, 3);

    // Rust / scuff patches along driver rocker and wheel arches
    bodySideQuad(m, 0.285, 0.345, -0.42, 0.36, rust, 0.007);
    bodySideQuad(m, 0.30, 0.36, -0.30, -0.05, rustDk, 0.009);
    bodySideQuad(m, 0.29, 0.33, 0.05, 0.28, scuff, 0.009);
    // rust creeping at rear arch lip
    bodySideQuad(m, 0.40, 0.50, -0.98, -0.90, rust, 0.012);
    bodySideQuad(m, 0.42, 0.52, -0.50, -0.42, rustDk, 0.012);
    // rust at front arch, over primer edge so it looks neglected
    bodySideQuad(m, 0.40, 0.48, 0.42, 0.50, rust, 0.013);
    bodySideQuad(m, 0.31, 0.38, 0.96, 1.06, rustDk, 0.012);

    // passenger-side rocker scuffs, lighter
    sideStrip(m, 1, 0.536, 0.29, 0.34, -0.36, 0.30, rustDk);

    // ---- Cracked rear driver-side window (no tape, no plastic patch) ----
    const crackDk = [0.015, 0.018, 0.022, 2];
    const crackLt = [0.88, 0.92, 0.96, 2];

    // Rear driver-side glass opening, in (y, z), bounded by the B-pillar,
    // the sloped C-pillar, the beltline and the roofline. Inset ~0.03.
    const winY0 = 0.675 + 0.030;
    const winY1 = 1.030 - 0.030;
    const winZB = -0.080 - 0.030; // rear edge of B-pillar is z=-0.080
    const cSlope = 0.901667;     // C-pillar front edge dz/dy
    function cFrontZ(y) { return -0.5622 + (y - 0.70) * cSlope; }
    function rearLimitZ(y) { return cFrontZ(y) + 0.030; }

    function clipHalf(poly, inside, hit) {
      if (!poly.length) return poly;
      const out = [];
      for (let i = 0; i < poly.length; i++) {
        const a = poly[i], b = poly[(i + 1) % poly.length];
        const ia = inside(a), ib = inside(b);
        if (ia) out.push(a);
        if (ia !== ib) out.push(hit(a, b));
      }
      return out;
    }
    function lerpYZ(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
    function clipWindow(poly) {
      let p = poly;
      p = clipHalf(p, (q) => q[0] >= winY0 - 1e-9, (a, b) => lerpYZ(a, b, (winY0 - a[0]) / ((b[0] - a[0]) || 1e-12)));
      p = clipHalf(p, (q) => q[0] <= winY1 + 1e-9, (a, b) => lerpYZ(a, b, (winY1 - a[0]) / ((b[0] - a[0]) || 1e-12)));
      p = clipHalf(p, (q) => q[1] <= winZB + 1e-9, (a, b) => lerpYZ(a, b, (winZB - a[1]) / ((b[1] - a[1]) || 1e-12)));
      const f = (q) => q[1] - rearLimitZ(q[0]);
      p = clipHalf(p, (q) => f(q) >= -1e-9, (a, b) => {
        const fa = f(a), fb = f(b);
        const t = fa / ((fa - fb) || 1e-12);
        return lerpYZ(a, b, t);
      });
      return p;
    }
    function emitClipped(poly, col, out) {
      const clipped = clipWindow(poly);
      if (clipped.length < 3) return;
      const c0 = glassLeft(clipped[0][0], clipped[0][1], out);
      for (let i = 1; i < clipped.length - 1; i++) {
        const p1 = glassLeft(clipped[i][0], clipped[i][1], out);
        const p2 = glassLeft(clipped[i + 1][0], clipped[i + 1][1], out);
        m.addTri(c0, p1, p2, 16, col, [-1, 0, 0], [-1, 0, 0], [-1, 0, 0]);
      }
    }
    function clippedRibbon(pts, width, col, out) {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const dy = b[0] - a[0], dz = b[1] - a[1];
        const L = Math.hypot(dy, dz) || 1;
        const oy = (-dz / L) * width * 0.5;
        const oz = (dy / L) * width * 0.5;
        emitClipped([
          [a[0] + oy, a[1] + oz],
          [b[0] + oy, b[1] + oz],
          [b[0] - oy, b[1] - oz],
          [a[0] - oy, a[1] - oz],
        ], col, out);
      }
    }

    // spiderweb cracks, flush on the sloped glass (x = xGlass(y) - 0.004)
    const iy = 0.88, iz = -0.30;
    const radials = [
      [[iy, iz], [0.96, -0.26], [1.02, -0.22]],
      [[iy, iz], [0.95, -0.34], [1.01, -0.40]],
      [[iy, iz], [0.90, -0.40], [0.84, -0.52]],
      [[iy, iz], [0.80, -0.36], [0.72, -0.42]],
      [[iy, iz], [0.78, -0.26], [0.72, -0.16]],
      [[iy, iz], [0.86, -0.20], [0.94, -0.10]],
      [[iy, iz], [0.94, -0.22], [1.00, -0.14]],
      [[iy, iz], [0.82, -0.32], [0.74, -0.48]],
    ];
    for (const r of radials) {
      clippedRibbon(r, 0.011, crackDk, 0.0036);
      clippedRibbon(r, 0.0045, crackLt, 0.0046);
    }
    clippedRibbon([[0.93, -0.28], [0.91, -0.34], [0.84, -0.35], [0.83, -0.27], [0.90, -0.24], [0.93, -0.28]], 0.008, crackDk, 0.0036);
    clippedRibbon([[0.93, -0.28], [0.91, -0.34], [0.84, -0.35], [0.83, -0.27], [0.90, -0.24], [0.93, -0.28]], 0.0035, crackLt, 0.0046);
    clippedRibbon([[0.97, -0.25], [0.95, -0.37], [0.80, -0.41], [0.76, -0.28], [0.86, -0.17], [0.95, -0.18], [0.97, -0.25]], 0.007, crackDk, 0.0036);
    clippedRibbon([[0.97, -0.25], [0.95, -0.37], [0.80, -0.41], [0.76, -0.28], [0.86, -0.17], [0.95, -0.18], [0.97, -0.25]], 0.003, crackLt, 0.0046);

    return m.toResult();
  }

  
  
  
  globalScope.buildBeaterSedanSafeMax = buildBeaterSedanSafeMax;
  
  
})(typeof window !== "undefined" ? window : globalThis);


// v130cp8: NYC Police Car (Vehicle #23) Safe Max model + flash overlays
"use strict";
// Safe Max NYC Police Car (Vehicle #23) for You Dropped The Ball (v130).
// Vertex format: 13 floats/vertex -> pos(3), norm(3), uv(2), mat(1), extra(4)
// Local origin: centered at (0, 0, 0), wheels resting on y = 0, facing +Z.
// Matches buildCabSafeMax() conventions in cab_models.js.

(function (globalScope) {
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
        m.addTri([xRimDish, cy, cz], d0, d1, 16, PAL.alloy, nOut, nOut, nOut);
        m.addTri([xHubOut, cy, cz], h0, h1, 16, PAL.chrome, nOut, nOut, nOut);
      } else {
        m.addQuad(o1, o0, r0, r1, 16, PAL.tire, nOut);
        m.addQuad(r1, r0, d0, d1, 16, PAL.alloy);
        m.addTri([xRimDish, cy, cz], d1, d0, 16, PAL.alloy, nOut, nOut, nOut);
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
  // NYC POLICE CAR (Vehicle #23) — gloss-white Crown Vic / Interceptor cruiser
  // Driver side = -X (same convention as the Beat-Up Sedan "Driver-Side" views),
  // passenger side = +X. Front = +Z. Wheels rest on y = 0.
  // =========================================================================
  const POL = {
    white:      [0.93, 0.94, 0.96, 2],
    whiteTrim:  [0.86, 0.88, 0.91, 2],
    nypdBlue:   [0.07, 0.20, 0.62, 2],
    nypdBlueLt: [0.12, 0.30, 0.76, 2],
    shieldW:    [0.95, 0.96, 0.98, 2],
    glassBlue:  [0.11, 0.24, 0.42, 2],
    glassBlueDk:[0.08, 0.18, 0.33, 2],
    steelie:    [0.10, 0.105, 0.115, 2],
    steelieDk:  [0.06, 0.062, 0.068, 2],
    pushBar:    [0.07, 0.072, 0.080, 2],
    pushBarLt:  [0.12, 0.125, 0.135, 2],
    lensRedOff: [0.62, 0.06, 0.06, 2],
    lensBlueOff:[0.06, 0.12, 0.62, 2],
    lensClear:  [0.80, 0.84, 0.90, 2],
    silver:     [0.74, 0.77, 0.81, 2],
    exhaust:    [0.55, 0.57, 0.60, 2],
    flashRed:   [1.00, 0.10, 0.08, 8],  // MAT 17 red (live shader w=8 -> red)
    flashBlue:  [0.12, 0.32, 1.00, 10], // MAT 17 blue (preview w=10 -> blue; live needs blue branch)
  };

  // Black interceptor steel wheel with chrome center hubcap.
  function addWheelPoliceSteelie(m, cx, cy, cz, rTire, hw, sideSign, segs) {
    const rRim = rTire * 0.64;
    const rCap = rTire * 0.38;
    const xOut = cx + sideSign * hw;
    const xDish = cx + sideSign * (hw - 0.028);
    const xCap = cx + sideSign * (hw + 0.002);
    m.addCylinderX(cx, cy, cz, rTire, hw, segs, 16, PAL.tire, true, sideSign > 0, sideSign < 0);
    const nOut = [sideSign, 0, 0];
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      const c0 = Math.cos(a0), s0 = Math.sin(a0);
      const c1 = Math.cos(a1), s1 = Math.sin(a1);
      const P = (x, rr, c, s) => [x, cy + s * rr, cz + c * rr];
      const o0 = P(xOut, rTire, c0, s0), o1 = P(xOut, rTire, c1, s1);
      const r0 = P(xOut, rRim, c0, s0), r1 = P(xOut, rRim, c1, s1);
      const d0 = P(xDish, rCap, c0, s0), d1 = P(xDish, rCap, c1, s1);
      const k0 = P(xCap, rCap, c0, s0), k1 = P(xCap, rCap, c1, s1);
      if (sideSign > 0) {
        m.addQuad(o0, o1, r1, r0, 16, PAL.tire, nOut);
        m.addQuad(r0, r1, d1, d0, 16, POL.steelie);
        m.addQuad(d0, d1, k1, k0, 16, PAL.chrome);
        m.addTri([xCap, cy, cz], k0, k1, 16, PAL.chrome, nOut, nOut, nOut);
      } else {
        m.addQuad(o1, o0, r0, r1, 16, PAL.tire, nOut);
        m.addQuad(r1, r0, d0, d1, 16, POL.steelie);
        m.addQuad(d1, d0, k0, k1, 16, PAL.chrome);
        m.addTri([xCap, cy, cz], k1, k0, 16, PAL.chrome, nOut, nOut, nOut);
      }
    }
  }

  // Body side skin x at height y (matches the sedan frustums).
  function policeSideX(y) {
    if (y <= 0.28) return 0.45 + (y - 0.15) / 0.13 * 0.06;
    if (y <= 0.54) return 0.51 + (y - 0.28) / 0.26 * 0.015;
    return 0.525 + (y - 0.54) / 0.14 * -0.045;
  }

  // Flat decal quad on a flank, offset outward by `out`.
  function flankQuad(m, sx, y0, y1, z0, z1, col, out) {
    const xa = sx * (policeSideX(y0) + out), xb = sx * (policeSideX(y1) + out);
    if (sx > 0) m.addQuad([xa, y0, z1], [xa, y0, z0], [xb, y1, z0], [xb, y1, z1], 16, col, [1, 0, 0]);
    else m.addQuad([xa, y0, z0], [xa, y0, z1], [xb, y1, z1], [xb, y1, z0], 16, col, [-1, 0, 0]);
  }
  // Flat decal polygon on a flank (fan from centroid), pts = [[z, y], ...] CCW seen from +X.
  function flankPoly(m, sx, pts, col, out) {
    let cz = 0, cy = 0;
    for (const p of pts) { cz += p[0]; cy += p[1]; }
    cz /= pts.length; cy /= pts.length;
    const P = (z, y) => [sx * (policeSideX(y) + out), y, z];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      if (sx > 0) m.addTri(P(cz, cy), P(a[0], a[1]), P(b[0], b[1]), 16, col, [1, 0, 0], [1, 0, 0], [1, 0, 0]);
      else m.addTri(P(cz, cy), P(b[0], b[1]), P(a[0], a[1]), 16, col, [-1, 0, 0], [-1, 0, 0], [-1, 0, 0]);
    }
  }

  // Stroked "NYPD" door lettering. Strokes are [u0, v0, u1, v1] in a 5x7 cell, v measured upward.
  const STROKE = {
    N: [[0,0,1,7],[4,0,5,7],[0.6,7,4.4,0,1]],
    Y: [[0.4,7,2.5,3.6,1],[4.6,7,2.5,3.6,1],[2,0,3,3.8]],
    P: [[0,0,1,7],[1,6,5,7],[4,3.6,5,6],[1,3.4,5,4.4]],
    D: [[0,0,1,7],[1,6,4,7],[1,0,4,1],[4,1,5,6]],
  };
  function flankText(m, sx, text, zCenter, yBottom, px, col, out) {
    const cols = text.length * 6 - 1;
    const totalW = cols * px;
    const Z = (u) => {
      // u grows left->right as seen from outside the flank
      if (sx < 0) return zCenter - totalW / 2 + u * px;
      return zCenter + totalW / 2 - u * px;
    };
    const P = (u, v) => [sx * (policeSideX(yBottom + v * px) + out), yBottom + v * px, Z(u)];
    for (let li = 0; li < text.length; li++) {
      const base = li * 6;
      for (const st of STROKE[text[li]]) {
        if (st.length === 5) {
          // diagonal stroke from (u0,v0) to (u1,v1), thickness ~1 cell
          const u0 = base + st[0], v0 = st[1], u1 = base + st[2], v1 = st[3];
          const du = u1 - u0, dv = v1 - v0;
          const L = Math.hypot(du, dv) || 1;
          const ox = -dv / L * 0.55, oy = du / L * 0.55;
          const q = [P(u0 + ox, v0 + oy), P(u1 + ox, v1 + oy), P(u1 - ox, v1 - oy), P(u0 - ox, v0 - oy)];
          const n = [sx, 0, 0];
          if (sx > 0) m.addQuad(q[0], q[1], q[2], q[3], 16, col, n);
          else m.addQuad(q[3], q[2], q[1], q[0], 16, col, n);
        } else {
          const u0 = base + Math.min(st[0], st[2]), u1 = base + Math.max(st[0], st[2]);
          const v0 = Math.min(st[1], st[3]), v1 = Math.max(st[1], st[3]);
          const zA = Z(u0), zB = Z(u1);
          flankQuad(m, sx, yBottom + v0 * px, yBottom + v1 * px, Math.min(zA, zB), Math.max(zA, zB), col, out);
        }
      }
    }
  }

  const LB = {
    x0: -0.405, x1: 0.405,
    y0: 1.112, y1: 1.196,
    zF: 0.030, zR: -0.190,
    redX: [-0.392, -0.112],
    blueX: [0.112, 0.392],
    midX: [-0.100, 0.100],
  };

  function buildPoliceCarSafeMax() {
    const m = new CabMeshBuilder();
    const P = POL.white, T = POL.whiteTrim;
    const segs = 10;
    const rWheel = 0.205;
    const wzF = 0.70, wzR = -0.70;
    const cy = wheelCenterY(rWheel, segs);

    // ---- Body (Crown Vic style 4-door sedan, same shell family as buildSedanSafeMax) ----
    m.addFrustum(-0.45, 0.45, -1.06, 1.06, 0.15, -0.51, 0.51, -1.12, 1.12, 0.28, 16, PAL.rubber, false, true);
    m.addFrustum(-0.51, 0.51, -1.12, 1.12, 0.28, -0.525, 0.525, -1.11, 1.11, 0.54, 16, P, true, true);
    m.addFrustum(-0.525, 0.525, -1.11, 1.11, 0.54, -0.48, 0.48, -0.70, 0.50, 0.68, 16, P, true, false);

    // Hood
    const hoodT = [[-0.47, 0.68, 0.48], [0.47, 0.68, 0.48], [0.43, 0.58, 1.12], [-0.43, 0.58, 1.12]];
    const hoodB = [[-0.48, 0.54, 0.48], [0.48, 0.54, 0.48], [0.46, 0.54, 1.12], [-0.46, 0.54, 1.12]];
    m.addQuad(hoodT[3], hoodT[2], hoodT[1], hoodT[0], 16, P);
    m.addQuad(hoodB[3], hoodB[2], hoodT[2], hoodT[3], 16, P);
    m.addQuad(hoodB[2], hoodB[1], hoodT[1], hoodT[2], 16, P);
    m.addQuad(hoodB[0], hoodB[3], hoodT[3], hoodT[0], 16, P);

    // Trunk deck
    const trT = [[-0.47, 0.68, -0.66], [0.47, 0.68, -0.66], [0.44, 0.62, -1.12], [-0.44, 0.62, -1.12]];
    const trB = [[-0.48, 0.54, -0.66], [0.48, 0.54, -0.66], [0.46, 0.54, -1.12], [-0.46, 0.54, -1.12]];
    m.addQuad(trT[0], trT[1], trT[2], trT[3], 16, P);
    m.addQuad(trB[2], trB[3], trT[3], trT[2], 16, P);
    m.addQuad(trB[1], trB[2], trT[2], trT[1], 16, P);
    m.addQuad(trB[3], trB[0], trT[0], trT[3], 16, P);

    // Greenhouse: blue-tinted glass, black roof panel
    m.addFrustum(-0.45, 0.45, -0.64, 0.46, 0.675, -0.36, 0.36, -0.30, 0.16, 1.04, 16, POL.glassBlue, true, true);
    m.addFrustum(-0.37, 0.37, -0.32, 0.18, 1.03, -0.30, 0.30, -0.26, 0.12, 1.075, 16, P, false, false);

    // Black A / B / C pillars
    for (const sx of [-1, 1]) {
      m.addStrut([sx * 0.455, 0.68, 0.455], [sx * 0.365, 1.035, 0.155], 0.042, 0.040, 16, PAL.black); // A
      m.addStrut([sx * 0.448, 0.68, -0.06], [sx * 0.368, 1.035, -0.06], 0.040, 0.032, 16, PAL.black); // B
      m.addStrut([sx * 0.455, 0.68, -0.62], [sx * 0.365, 1.035, -0.30], 0.070, 0.046, 16, PAL.black); // C
    }
    // Black windshield / rear window header strips
    m.addStrut([-0.37, 1.035, 0.158], [0.37, 1.035, 0.158], 0.026, 0.022, 16, PAL.black);
    m.addStrut([-0.37, 1.035, -0.302], [0.37, 1.035, -0.302], 0.026, 0.022, 16, PAL.black);

    // Windshield wipers (dark), lying at the base of the sloped windshield
    for (const wx of [-0.20, 0.17]) {
      m.addStrut([wx - 0.15, 0.706, 0.440], [wx + 0.15, 0.716, 0.414], 0.016, 0.012, 16, PAL.black);
    }
    // Rear window wiper? no.

    // ---- Bumpers ----
    m.addFrustum(-0.535, 0.535, 1.08, 1.20, 0.17, -0.525, 0.525, 1.08, 1.185, 0.32, 16, PAL.bumper, false, false);
    m.addBox(-0.54, 0.21, 1.13, 0.54, 0.275, 1.208, 16, PAL.rubber);
    m.addFrustum(-0.535, 0.535, -1.20, -1.08, 0.17, -0.525, 0.525, -1.185, -1.08, 0.32, 16, PAL.bumper, false, false);
    m.addBox(-0.54, 0.21, -1.208, 0.54, 0.275, -1.13, 16, PAL.rubber);

    // Grille + chrome slats
    m.addBox(-0.24, 0.36, 1.115, 0.24, 0.52, 1.15, 16, PAL.grilleDark);
    for (const gy of [0.40, 0.445, 0.49]) {
      m.addBox(-0.22, gy - 0.009, 1.145, 0.22, gy + 0.009, 1.162, 16, PAL.chrome);
    }
    // Plates (NY gold)
    m.addBox(-0.11, 0.205, 1.209, 0.11, 0.285, 1.222, 16, PAL.plate);
    m.addBox(-0.11, 0.38, -1.215, 0.11, 0.47, -1.198, 16, PAL.plate);

    // ---- Heavy-duty black front push bumper (ram bar) ----
    const PB = POL.pushBar;
    for (const sx of [-1, 1]) {
      // mounting brackets from bumper face to the guard
      m.addBox(sx * 0.30 - 0.035, 0.22, 1.19, sx * 0.30 + 0.035, 0.30, 1.30, 16, PB);
      // vertical uprights
      m.addBox(sx * 0.30 - 0.030, 0.20, 1.285, sx * 0.30 + 0.030, 0.60, 1.345, 16, PB);
    }
    // crossbars
    m.addBox(-0.40, 0.225, 1.292, 0.40, 0.285, 1.340, 16, PB);          // lower
    m.addBox(-0.40, 0.505, 1.292, 0.40, 0.575, 1.340, 16, POL.pushBarLt); // upper
    // outer wrap-around wings to the bumper corners
    for (const sx of [-1, 1]) {
      const x0 = sx > 0 ? 0.40 : -0.50, x1 = sx > 0 ? 0.50 : -0.40;
      m.addBox(x0, 0.225, 1.20, x1, 0.285, 1.340, 16, PB);
    }

    // ---- Lights ----
    for (const sx of [-1, 1]) {
      const hx0 = Math.min(sx * 0.28, sx * 0.44), hx1 = Math.max(sx * 0.28, sx * 0.44);
      m.addBox(hx0, 0.38, 1.10, hx1, 0.50, 1.155, 17, PAL.headlight);
      // amber corner markers on the front bumper corners
      const ax0 = Math.min(sx * 0.455, sx * 0.525), ax1 = Math.max(sx * 0.455, sx * 0.525);
      m.addBox(ax0, 0.345, 1.186, ax1, 0.405, 1.206, 16, PAL.amber);
      // rear taillights (wrap onto the rear corners)
      const tx0 = Math.min(sx * 0.30, sx * 0.50), tx1 = Math.max(sx * 0.30, sx * 0.50);
      m.addBox(tx0, 0.42, -1.155, tx1, 0.54, -1.07, 17, PAL.taillight);
      const rx0 = Math.min(sx * 0.50, sx * 0.527), rx1 = Math.max(sx * 0.50, sx * 0.527);
      m.addBox(rx0, 0.42, -1.14, rx1, 0.54, -1.02, 17, PAL.taillight);
    }

    // Dual exhaust tips
    for (const ex of [-0.36, 0.36]) {
      m.addCylinderAxis([ex, 0.135, -1.17], [ex, 0.135, -1.245], 0.030, 0.030, 8, 16, POL.exhaust, true, false, false);
      m.addCylinderAxis([ex, 0.135, -1.236], [ex, 0.135, -1.246], 0.021, 0.021, 8, 16, PAL.grilleDark, false, false, true);
    }

    // Rear trunk whip antenna (driver side)
    m.addCylinderAxis([-0.36, 0.64, -1.02], [-0.36, 0.675, -1.02], 0.022, 0.016, 6, 16, PAL.black, false, false, false);
    m.addCylinderAxis([-0.36, 0.675, -1.02], [-0.375, 1.20, -1.10], 0.008, 0.0035, 5, 16, PAL.black, false, false, true);

    // ---- Side details: belt trim, seams, handles, mirrors, livery ----
    for (const sx of [-1, 1]) {
      flankQuad(m, sx, 0.545, 0.575, -0.62, 0.46, PAL.chrome, 0.003);
      // Door seams strictly under the A / B / C pillar bases
      for (const zSeam of [-0.62, -0.06, 0.455]) {
        flankQuad(m, sx, 0.30, 0.66, zSeam - 0.007, zSeam + 0.007, PAL.black, 0.012);
      }
      for (const zH of [0.02, -0.36]) {
        const xH0 = sx > 0 ? 0.50 : -0.548, xH1 = sx > 0 ? 0.548 : -0.50;
        m.addBox(xH0, 0.575, zH - 0.04, xH1, 0.605, zH + 0.04, 16, PAL.black);
      }
      // mirrors (black housings)
      m.addBox(sx > 0 ? 0.46 : -0.60, 0.68, 0.30, sx > 0 ? 0.60 : -0.46, 0.76, 0.40, 16, PAL.black);

      // NYPD livery: bold royal-blue band + thin lower accent
      flankQuad(m, sx, 0.395, 0.525, -1.085, 1.085, POL.nypdBlue, 0.004);
      flankQuad(m, sx, 0.345, 0.368, -1.085, 1.085, POL.nypdBlue, 0.004);
      // white "NYPD" lettering on the rear door
      flankText(m, sx, "NYPD", -0.335, 0.414, 0.0135, POL.shieldW, 0.007);
      // shield badge on the front door: white outline shield + blue inset
      const shield = (s) => {
        const zc = 0.20, top = 0.512, bot = 0.408;
        return [
          [zc - 0.050 * s, top], [zc + 0.050 * s, top],
          [zc + 0.050 * s, 0.452], [zc, bot], [zc - 0.050 * s, 0.452],
        ];
      };
      flankPoly(m, sx, shield(1.0), POL.shieldW, 0.007);
      flankPoly(m, sx, shield(0.70).map(p => [p[0], p[1] - 0.004]), POL.nypdBlueLt, 0.009);
    }

    // ---- Wheel wells + arches ----
    for (const sx of [-1, 1]) {
      for (const wz of [wzF, wzR]) {
        m.addBox(sx > 0 ? 0.30 : -0.38, 0.15, wz - 0.24, sx > 0 ? 0.38 : -0.30, 0.44, wz + 0.24, 16, PAL.wheelWell);
        addArchSM(m, sx, wz, cy, rWheel + 0.01, sx * 0.522, sx * 0.552, T, 6);
      }
    }
    for (const sx of [-1, 1]) {
      for (const wz of [wzF, wzR]) addWheelPoliceSteelie(m, sx * 0.468, cy, wz, rWheel, 0.072, sx, segs);
    }

    // ---- Roof lightbar (housing + OFF-state lenses; flash overlays are separate) ----
    for (const fx of [-0.27, 0.27]) {
      m.addBox(fx - 0.045, 1.070, -0.150, fx + 0.045, LB.y0 + 0.004, -0.010, 16, PAL.black);
    }
    // base tray
    m.addBox(LB.x0 - 0.008, LB.y0 - 0.012, LB.zR - 0.006, LB.x1 + 0.008, LB.y0 + 0.006, LB.zF + 0.006, 16, PAL.black);
    // red driver-side (-X) lenses, blue passenger-side (+X) lenses, silver center module
    m.addBox(LB.redX[0], LB.y0, LB.zR, LB.redX[1], LB.y1, LB.zF, 16, POL.lensRedOff);
    m.addBox(LB.blueX[0], LB.y0, LB.zR, LB.blueX[1], LB.y1, LB.zF, 16, POL.lensBlueOff);
    m.addBox(LB.midX[0], LB.y0, LB.zR - 0.004, LB.midX[1], LB.y1 + 0.008, LB.zF + 0.004, 16, POL.silver);
    // end caps
    m.addBox(LB.x0 - 0.012, LB.y0 - 0.004, LB.zR - 0.006, LB.x0 + 0.004, LB.y1 + 0.004, LB.zF + 0.006, 16, POL.lensRedOff);
    m.addBox(LB.x1 - 0.004, LB.y0 - 0.004, LB.zR - 0.006, LB.x1 + 0.012, LB.y1 + 0.004, LB.zF + 0.006, 16, POL.lensBlueOff);
    // LED cell dividers on the lens tops (dark ribs)
    for (const dx of [-0.30, -0.20, 0.20, 0.30]) {
      m.addBox(dx - 0.006, LB.y1 - 0.002, LB.zR + 0.004, dx + 0.006, LB.y1 + 0.004, LB.zF - 0.004, 16, PAL.black);
    }

    return m.toResult();
  }

  // Emissive flash overlays: slightly inflated shells around each lens bank,
  // drawn only on the phase where that color is ON.
  function flashShell(m, x0, x1, col) {
    const e = 0.005;
    m.addBox(x0 - e, LB.y0 - e, LB.zR - e, x1 + e, LB.y1 + e, LB.zF + e, 17, col);
  }
  function buildPoliceCarFlashData() {
    const red = new CabMeshBuilder();
    flashShell(red, LB.redX[0], LB.redX[1], POL.flashRed);
    const blue = new CabMeshBuilder();
    flashShell(blue, LB.blueX[0], LB.blueX[1], POL.flashBlue);
    const r = red.toResult(), b = blue.toResult();
    return {
      stride: 13,
      redFlashVerts: r.data,
      redFlashTris: r.tris,
      blueFlashVerts: b.data,
      blueFlashTris: b.tris,
      // Where each bank sits (car-local), for glow pools / point lights.
      redCenter: [(LB.redX[0] + LB.redX[1]) / 2, (LB.y0 + LB.y1) / 2, (LB.zR + LB.zF) / 2],
      blueCenter: [(LB.blueX[0] + LB.blueX[1]) / 2, (LB.y0 + LB.y1) / 2, (LB.zR + LB.zF) / 2],
      phases: [
        { name: "RED_ON_BLUE_OFF", red: 1, blue: 0 },
        { name: "BLUE_ON_RED_OFF", red: 0, blue: 1 },
      ],
      pools: {
        red: { color: [1.0, 0.12, 0.08], center: [-0.95, 0.0, -0.08], radius: 1.25 },
        blue: { color: [0.12, 0.30, 1.0], center: [0.95, 0.0, -0.08], radius: 1.25 },
      },
      liveShaderNote: "redFlash uses MAT 17 w=8 (existing red taillight branch). blueFlash uses MAT 17 w=10, which the current live MAT 17 shader would treat as the w=9 transom branch; add a blue branch (vExtra.w > 9.5) when wiring in.",
    };
  }


  // v130 WIP: wheel-arch Z-fighting fix (arch cutouts, >=0.026m clearance) + spoke/lug contrast for solid rims.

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

  const __ydtbPrepCache = new Map();
  function __ydtbPrepResult(res) {
    if (!res || !res.data) return res;
    let fixed = __ydtbPrepCache.get(res.data);
    if (!fixed) { fixed = prepareVehicleMesh(res.data).data; __ydtbPrepCache.set(res.data, fixed); }
    const out = Object.assign({}, res);
    out.data = fixed;
    out.tris = fixed.length / 39;
    return out;
  }
  { const __orig = buildPoliceCarSafeMax; buildPoliceCarSafeMax = function (...args) { return __ydtbPrepResult(__orig.apply(this, args)); }; }

  globalScope.buildPoliceCarSafeMax = buildPoliceCarSafeMax;
  globalScope.buildPoliceCarFlashData = buildPoliceCarFlashData;
  globalScope.PoliceCarModel = { buildPoliceCarSafeMax, buildPoliceCarFlashData };
})(typeof window !== "undefined" ? window : globalThis);
