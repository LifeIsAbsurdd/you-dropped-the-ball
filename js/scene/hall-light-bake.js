// cp90: CPU-baked per-fixture hallway lightmaps (5 fixtures, 2x 256x256 RGBA8 atlases).
(function () {
  "use strict";

  const SIZE = 256;
  const SCALE_INV = 2.5;
  const LIGHTS = [
    [0.00, 2.60, 6.95],  // 0: entry corridor
    [0.00, 2.60, 9.35],  // 1: south middle (bad fixture)
    [-5.90, 2.60, 15.25], // 2: west middle
    [5.90, 2.60, 15.25],  // 3: east middle
    [0.00, 2.60, 21.15],  // 4: north middle
  ];
  const WINDOWS = [
    [-6.70, 2.28, 9.35, 1, 0],
    [6.70, 2.28, 9.35, -1, 0],
    [-6.70, 2.28, 21.15, 1, 0],
    [6.70, 2.28, 21.15, -1, 0],
  ];
  // cp92: wider fixture penumbra so wall/central-block shadow edges fade instead of cutting diagonally.
  const OFFSETS = [
    [0, 0],
    [-0.22, 0], [0.22, 0], [0, -0.22], [0, 0.22],
    [-0.16, -0.16], [0.16, -0.16], [-0.16, 0.16], [0.16, 0.16],
    [-0.34, 0], [0.34, 0], [0, -0.34], [0, 0.34],
  ];

  function smoothstep(e0, e1, x) {
    const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
    return t * t * (3 - 2 * t);
  }

  function segHitsBlock(ax, az, bx, bz) {
    const dx = bx - ax, dz = bz - az;
    let t0 = 0, t1 = 1;
    const checks = [
      [-dx, ax - (-5.0)], [dx, 5.0 - ax],
      [-dz, az - 10.25],  [dz, 20.25 - az],
    ];
    for (let i = 0; i < 4; i++) {
      const p = checks[i][0], q = checks[i][1];
      if (Math.abs(p) < 1e-8) {
        if (q < 0) return false;
      } else {
        const t = q / p;
        if (p < 0) { if (t > t1) return false; if (t > t0) t0 = t; }
        else       { if (t < t0) return false; if (t < t1) t1 = t; }
      }
    }
    return t0 < t1 && t1 > 0.004 && t0 < 0.996;
  }

  function vis2d(ax, az, bx, bz) {
    if (ax < -6.82 || ax > 6.82 || az < 5.43 || az > 22.07) return false;
    if (bx < -6.82 || bx > 6.82 || bz < 5.43 || bz > 22.07) return false;
    const aEntry = az < 8.45, bEntry = bz < 8.45;
    if (aEntry && Math.abs(ax) > 0.82) return false;
    if (bEntry && Math.abs(bx) > 0.82) return false;
    if (aEntry !== bEntry) {
      const t = (8.45 - az) / (bz - az);
      const xc = ax + t * (bx - ax);
      if (Math.abs(xc) > 0.805) return false;
    }
    return !segHitsBlock(ax, az, bx, bz);
  }

  function evalLight(px, py, pz, nx, ny, nz, lx, ly, lz) {
    const qx = px + nx * 0.04, qz = pz + nz * 0.04;
    let vis = 0;
    for (let k = 0; k < OFFSETS.length; k++) {
      if (vis2d(qx, qz, lx + OFFSETS[k][0], lz + OFFSETS[k][1])) vis += 1 / OFFSETS.length;
    }
    if (vis <= 0) return 0;
    const dx = lx - px, dy = ly - py, dz = lz - pz;
    const dist = Math.hypot(dx, dy, dz);
    const inv = 1 / Math.max(dist, 0.001);
    const dirX = dx * inv, dirY = dy * inv, dirZ = dz * inv;
    const ndl = Math.max(0, nx * dirX + ny * dirY + nz * dirZ);
    const above = smoothstep(0.0, 0.72, -dirY);
    const shaped = dist + above * 0.55;
    let att = 1 / (1 + 0.36 * shaped + 0.36 * shaped * shaped);
    att *= 1.22 / (1 + 0.20 * dist * dist);
    // cp92: tighter pool under each fixture; reaches ~0 by about 3.4 m.
    const horiz = Math.hypot(dx, dz);
    const tight = 1 - smoothstep(1.15, 3.40, horiz);
    att *= tight * tight;
    if (ny < -0.5) att *= 0.52;
    return vis * att * (ndl + 0.07);
  }

  function evalWindows(px, py, pz, nx, ny, nz) {
    const qx = px + nx * 0.04, qz = pz + nz * 0.04;
    let sum = 0;
    for (let i = 0; i < WINDOWS.length; i++) {
      const w = WINDOWS[i];
      if ((px - w[0]) * w[3] < -0.02) continue;
      if (!vis2d(qx, qz, w[0], w[2])) continue;
      const dx = w[0] - px, dy = w[1] - py, dz = w[2] - pz;
      const dist = Math.hypot(dx, dy, dz);
      const inv = 1 / Math.max(dist, 0.001);
      const ndl = Math.max(0, (nx * dx + ny * dy + nz * dz) * inv);
      const att = 1 / (1 + 0.35 * dist + 0.22 * dist * dist);
      sum += att * (ndl * 0.85 + 0.15);
    }
    return sum;
  }

  function evalCornerAO(px, py, pz, nx, ny, nz) {
    const dy = Math.min(Math.max(0, py), Math.max(0, 2.75 - py));
    let dX = 2.0, dZ = 2.0;
    if (pz < 8.45) {
      dX = Math.max(0, 0.80 - Math.abs(px));
      dZ = Math.max(0, pz - 5.45);
    } else if (pz <= 10.25) {
      dX = Math.max(0, 6.80 - Math.abs(px));
      const dSouth = Math.abs(px) < 0.80 ? 2.0 : Math.max(0, pz - 8.45);
      const dNorth = Math.abs(px) <= 5.0 ? Math.max(0, 10.25 - pz) : 2.0;
      dZ = Math.min(dSouth, dNorth);
    } else if (pz >= 20.25) {
      dX = Math.max(0, 6.80 - Math.abs(px));
      const dSouth = Math.abs(px) <= 5.0 ? Math.max(0, pz - 20.25) : 2.0;
      dZ = Math.min(dSouth, Math.max(0, 22.05 - pz));
    } else if (px < 0) {
      dX = Math.min(Math.max(0, px + 6.80), Math.max(0, -5.0 - px));
      dZ = 2.0;
    } else {
      dX = Math.min(Math.max(0, 6.80 - px), Math.max(0, px - 5.0));
      dZ = 2.0;
    }
    let wallCorner = 1.0;
    if (Math.abs(ny) > 0.5) {
      const c = Math.max(dX, dZ);
      wallCorner = 0.52 + 0.48 * smoothstep(0.0, 0.90, c);
    } else if (Math.abs(nx) > 0.5) {
      wallCorner = 0.48 + 0.52 * smoothstep(0.0, 0.85, dZ);
    } else {
      wallCorner = 0.48 + 0.52 * smoothstep(0.0, 0.85, dX);
    }
    const vertCrevice = 0.72 + 0.28 * smoothstep(0.0, 0.50, dy);
    return Math.max(0.35, Math.min(1.0, wallCorner * vertCrevice));
  }

  function basisForNormal(nx, ny, nz) {
    if (Math.abs(ny) > 0.9) return [[1, 0, 0], [0, 0, 1]];
    if (Math.abs(nx) > 0.9) return [[0, 0, 1], [0, 1, 0]];
    return [[1, 0, 0], [0, 1, 0]];
  }

  function buildCharts(verts) {
    const nVerts = verts.length / 13;
    const nTris = nVerts / 3;
    const charts = [];
    for (let t = 0; t < nTris; ) {
      const b0 = t * 39;
      const nx = verts[b0 + 3], ny = verts[b0 + 4], nz = verts[b0 + 5];
      const mat = verts[b0 + 8];
      const w0 = verts[b0] * nx + verts[b0 + 1] * ny + verts[b0 + 2] * nz;
      let count = 3;
      if (t + 1 < nTris) {
        const b1 = (t + 1) * 39;
        const dot = nx * verts[b1 + 3] + ny * verts[b1 + 4] + nz * verts[b1 + 5];
        const w1 = verts[b1] * nx + verts[b1 + 1] * ny + verts[b1 + 2] * nz;
        if (dot > 0.999 && Math.abs(w1 - w0) < 1e-3 && verts[b1 + 8] === mat) {
          count = 6;
        }
      }
      const [T, B] = basisForNormal(nx, ny, nz);
      let uMin = Infinity, uMax = -Infinity, vMin = Infinity, vMax = -Infinity;
      const vStart = t * 3;
      for (let i = 0; i < count; i++) {
        const bi = (vStart + i) * 13;
        const px = verts[bi], py = verts[bi + 1], pz = verts[bi + 2];
        const u = px * T[0] + py * T[1] + pz * T[2];
        const v = px * B[0] + py * B[1] + pz * B[2];
        if (u < uMin) uMin = u; if (u > uMax) uMax = u;
        if (v < vMin) vMin = v; if (v > vMax) vMax = v;
      }
      charts.push({
        vStart, count, nx, ny, nz, w: w0, T, B,
        uMin, uMax, vMin, vMax,
        du: uMax - uMin, dv: vMax - vMin,
        iw: 2, ih: 2, ox: 0, oy: 0
      });
      t += count === 6 ? 2 : 1;
    }
    return charts;
  }

  function packCharts(charts) {
    const rates = [6.5, 5.5, 4.5, 3.5, 2.5];
    for (let r = 0; r < rates.length; r++) {
      const tpm = rates[r];
      for (let i = 0; i < charts.length; i++) {
        const c = charts[i];
        c.iw = Math.max(2, Math.min(SIZE - 2, Math.ceil(c.du * tpm) + 1));
        c.ih = Math.max(2, Math.min(SIZE - 2, Math.ceil(c.dv * tpm) + 1));
      }
      const order = charts.slice().sort((a, b) => (b.ih - a.ih) || (b.iw - a.iw));
      let x = 0, y = 0, rowH = 0, ok = true;
      for (let i = 0; i < order.length; i++) {
        const c = order[i];
        const pw = c.iw + 2, ph = c.ih + 2;
        if (x + pw > SIZE) { x = 0; y += rowH; rowH = 0; }
        if (y + ph > SIZE) { ok = false; break; }
        c.ox = x; c.oy = y;
        x += pw;
        if (ph > rowH) rowH = ph;
      }
      if (ok) return tpm;
    }
    return 0;
  }


  // cp92: one blur pass inside each chart, including its 1 px padding, to soften remaining hard edges.
  // mask lists the channels to blur. AO (lm1.b) and alpha are left alone.
  function blurCharts(charts, buf, mask) {
    const src = new Uint8Array(buf);
    for (let ci = 0; ci < charts.length; ci++) {
      const c = charts[ci];
      const x0 = c.ox, y0 = c.oy, x1 = c.ox + c.iw + 1, y1 = c.oy + c.ih + 1;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          for (let mi = 0; mi < mask.length; mi++) {
            const ch = mask[mi];
            let sum = 0, n = 0;
            for (let oy = -1; oy <= 1; oy++) {
              const yy = y + oy;
              if (yy < y0 || yy > y1) continue;
              for (let ox = -1; ox <= 1; ox++) {
                const xx = x + ox;
                if (xx < x0 || xx > x1) continue;
                sum += src[(yy * SIZE + xx) * 4 + ch];
                n++;
              }
            }
            buf[(y * SIZE + x) * 4 + ch] = Math.round(sum / n);
          }
        }
      }
    }
  }

  function enc(v) {
    const c = Math.max(0, Math.min(1, v * SCALE_INV));
    return Math.min(255, Math.round(Math.sqrt(c) * 255));
  }

  function bake(verts) {
    const t0 = performance.now();
    const nVerts = verts.length / 13;
    const charts = buildCharts(verts);
    const tpm = packCharts(charts);
    const lmUv = new Float32Array(nVerts * 2);
    const lm0 = new Uint8Array(SIZE * SIZE * 4);
    const lm1 = new Uint8Array(SIZE * SIZE * 4);

    for (let ci = 0; ci < charts.length; ci++) {
      const c = charts[ci];
      const invDu = c.du > 1e-5 ? 1 / c.du : 0;
      const invDv = c.dv > 1e-5 ? 1 / c.dv : 0;
      for (let i = 0; i < c.count; i++) {
        const vi = c.vStart + i, bi = vi * 13;
        const px = verts[bi], py = verts[bi + 1], pz = verts[bi + 2];
        const fu = invDu ? (px * c.T[0] + py * c.T[1] + pz * c.T[2] - c.uMin) * invDu : 0.5;
        const fv = invDv ? (px * c.B[0] + py * c.B[1] + pz * c.B[2] - c.vMin) * invDv : 0.5;
        lmUv[vi * 2]     = (c.ox + 1.5 + fu * (c.iw - 1)) / SIZE;
        lmUv[vi * 2 + 1] = (c.oy + 1.5 + fv * (c.ih - 1)) / SIZE;
      }
      const pw = c.iw + 2, ph = c.ih + 2;
      for (let pyi = 0; pyi < ph; pyi++) {
        const iy = Math.max(0, Math.min(c.ih - 1, pyi - 1));
        const fv = c.ih > 1 ? iy / (c.ih - 1) : 0.5;
        const bv = c.vMin + fv * c.dv;
        for (let pxi = 0; pxi < pw; pxi++) {
          const ix = Math.max(0, Math.min(c.iw - 1, pxi - 1));
          const fu = c.iw > 1 ? ix / (c.iw - 1) : 0.5;
          const tu = c.uMin + fu * c.du;
          const wx = c.T[0] * tu + c.B[0] * bv + c.nx * c.w;
          const wy = c.T[1] * tu + c.B[1] * bv + c.ny * c.w;
          const wz = c.T[2] * tu + c.B[2] * bv + c.nz * c.w;
          const idx = ((c.oy + pyi) * SIZE + (c.ox + pxi)) * 4;
          lm0[idx]     = enc(evalLight(wx, wy, wz, c.nx, c.ny, c.nz, LIGHTS[0][0], LIGHTS[0][1], LIGHTS[0][2]));
          lm0[idx + 1] = enc(evalLight(wx, wy, wz, c.nx, c.ny, c.nz, LIGHTS[1][0], LIGHTS[1][1], LIGHTS[1][2]));
          lm0[idx + 2] = enc(evalLight(wx, wy, wz, c.nx, c.ny, c.nz, LIGHTS[2][0], LIGHTS[2][1], LIGHTS[2][2]));
          lm0[idx + 3] = enc(evalLight(wx, wy, wz, c.nx, c.ny, c.nz, LIGHTS[3][0], LIGHTS[3][1], LIGHTS[3][2]));
          lm1[idx]     = enc(evalLight(wx, wy, wz, c.nx, c.ny, c.nz, LIGHTS[4][0], LIGHTS[4][1], LIGHTS[4][2]));
          lm1[idx + 1] = enc(evalWindows(wx, wy, wz, c.nx, c.ny, c.nz));
          lm1[idx + 2] = Math.round(evalCornerAO(wx, wy, wz, c.nx, c.ny, c.nz) * 255);
          lm1[idx + 3] = 255;
        }
      }
    }
    blurCharts(charts, lm0, [0, 1, 2, 3]);
    blurCharts(charts, lm1, [0, 1]);
    const ms = performance.now() - t0;
    return {
      lmUv, lm0, lm1, size: SIZE, ms, tpm, charts: charts.length, chartList: charts,
      bytes: lm0.byteLength + lm1.byteLength + lmUv.byteLength
    };
  }

  window.YDTB_HALL_LIGHT_BAKE = {
    SIZE, LIGHTS, WINDOWS, vis2d, evalLight, evalWindows, evalCornerAO, bake
  };
})();
