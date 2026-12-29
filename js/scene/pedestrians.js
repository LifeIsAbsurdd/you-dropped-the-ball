// Living street pedestrians, wind flag, breakdown event, director, and crooked painting mini-game mesh
(function () {
  "use strict";
  const S = window._YDTB_SCENE;
  const { XW, v3Sub, v3Cross, v3Norm, MeshBuilder, _STREET_CAR_SCALE, _STREET_SLOTS, _syncSlotPoseBuffers, _bdHL } = S;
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
  Object.assign(S, {
    getStreetBreakdownZone,
    buildLivingStreetMeshes, buildWindFlagMesh, evaluateLivingStreetFrame, LivingStreetDirector,
    buildPaintingMiniGameMesh,
  });
})();
