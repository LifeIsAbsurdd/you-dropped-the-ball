// cp92: hallway props drawn from their own VAOs (coded doors, levers, DTB leaf, knob)
// have no lightmap UVs, so they used the unoccluded fallback and stayed lit when the
// nearby fixture was off. Map each triangle onto one baked chart so UVs never cross charts.
(function () {
  "use strict";
  const done = new WeakSet();

  function pickChart(charts, px, py, pz, nx, ny, nz) {
    let best = null, bestScore = Infinity;
    for (let i = 0; i < charts.length; i++) {
      const c = charts[i];
      const nd = nx * c.nx + ny * c.ny + nz * c.nz;
      if (nd < 0.75) continue;
      const plane = Math.abs(px * c.nx + py * c.ny + pz * c.nz - c.w);
      if (plane > 0.22) continue;
      const u = px * c.T[0] + py * c.T[1] + pz * c.T[2];
      const v = px * c.B[0] + py * c.B[1] + pz * c.B[2];
      const ou = u < c.uMin ? c.uMin - u : (u > c.uMax ? u - c.uMax : 0);
      const ov = v < c.vMin ? c.vMin - v : (v > c.vMax ? v - c.vMax : 0);
      const outside = ou + ov;
      if (outside > 0.45) continue;
      // Prefer the chart that actually contains the point, then the closest plane.
      // Prefer the containing chart with the largest area (the door slab), not a small inset panel.
      const area = Math.max(0.0001, c.du * c.dv);
      const score = outside * 4 + plane * 0.15 - Math.log(area);
      if (score < bestScore) { bestScore = score; best = c; }
    }
    return best;
  }

  function uvOn(c, px, py, pz) {
    const u = px * c.T[0] + py * c.T[1] + pz * c.T[2];
    const v = px * c.B[0] + py * c.B[1] + pz * c.B[2];
    const fu = c.du > 1e-5 ? Math.max(0, Math.min(1, (u - c.uMin) / c.du)) : 0.5;
    const fv = c.dv > 1e-5 ? Math.max(0, Math.min(1, (v - c.vMin) / c.dv)) : 0.5;
    return [
      (c.ox + 1.5 + fu * (c.iw - 1)) / 256,
      (c.oy + 1.5 + fv * (c.ih - 1)) / 256
    ];
  }

  function attach(gl, mesh, data) {
    const B = window.YDTB_HALL_LIGHTMAP_BIND;
    const charts = B && B.getCharts && B.getCharts();
    if (!gl || !mesh || !mesh.vao || !data || !charts || done.has(mesh)) return false;
    const n = data.length / 13;
    const uv = new Float32Array(n * 2);
    let hit = 0;
    for (let t = 0; t + 2 < n; t += 3) {
      let cx = 0, cy = 0, cz = 0;
      const b0 = t * 13;
      const nx = data[b0 + 3], ny = data[b0 + 4], nz = data[b0 + 5];
      for (let k = 0; k < 3; k++) {
        const b = (t + k) * 13;
        cx += data[b]; cy += data[b + 1]; cz += data[b + 2];
      }
      const c = pickChart(charts, cx / 3, cy / 3, cz / 3, nx, ny, nz);
      if (!c) continue;
      for (let k = 0; k < 3; k++) {
        const b = (t + k) * 13;
        const got = uvOn(c, data[b], data[b + 1], data[b + 2]);
        uv[(t + k) * 2] = got[0];
        uv[(t + k) * 2 + 1] = got[1];
        hit++;
      }
    }
    const prev = gl.getParameter(gl.VERTEX_ARRAY_BINDING);
    const buf = gl.createBuffer();
    gl.bindVertexArray(mesh.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, uv, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(6);
    gl.vertexAttribPointer(6, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(prev);
    mesh.lmHits = hit;
    mesh.lmVerts = n;
    done.add(mesh);
    return hit > 0;
  }

  window.YDTB_HALL_PROPS_LIGHTMAP = { attach };
})();
