// cp90: Upload baked hallway lightmaps once, attach aLmUv to vaoHall, and bind/upload 5 fixture levels.
(function () {
  "use strict";

  let tex0 = null, tex1 = null, uvBuf = null, ready = false, stats = null, chartList = null;
  let locLevels = null, locLm0 = null, locLm1 = null, locReady = null;

  function makeTex(gl, size, data) {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    return t;
  }

  function lookup(gl, prog) {
    locLevels = prog ? gl.getUniformLocation(prog, "uHallFixtureLevel[0]") : null;
    locLm0 = prog ? gl.getUniformLocation(prog, "uHallLm0") : null;
    locLm1 = prog ? gl.getUniformLocation(prog, "uHallLm1") : null;
    locReady = prog ? gl.getUniformLocation(prog, "uHallLmReady") : null;
  }

  function attach(gl, vao, verts) {
    const B = window.YDTB_HALL_LIGHT_BAKE;
    if (!B || !vao || !verts || !verts.length) return null;
    const res = B.bake(verts);
    uvBuf = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
    gl.bufferData(gl.ARRAY_BUFFER, res.lmUv, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(6);
    gl.vertexAttribPointer(6, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);
    tex0 = makeTex(gl, res.size, res.lm0);
    tex1 = makeTex(gl, res.size, res.lm1);
    ready = true;
    stats = { ms: res.ms, bytes: res.bytes, size: res.size, charts: res.charts, tpm: res.tpm };
    chartList = res.chartList || null;
    return stats;
  }

  function bind(gl) {
    const F = window.YDTB_HALL_LIGHT_FLICKER;
    if (locLevels && F && F.fixtures) gl.uniform1fv(locLevels, F.fixtures);
    if (locReady) gl.uniform1f(locReady, ready ? 1.0 : 0.0);
    if (!ready) return;
    if (locLm0 && tex0) {
      gl.activeTexture(gl.TEXTURE6);
      gl.bindTexture(gl.TEXTURE_2D, tex0);
      gl.uniform1i(locLm0, 6);
    }
    if (locLm1 && tex1) {
      gl.activeTexture(gl.TEXTURE7);
      gl.bindTexture(gl.TEXTURE_2D, tex1);
      gl.uniform1i(locLm1, 7);
    }
  }

  window.YDTB_HALL_LIGHTMAP_BIND = { lookup, attach, bind, getStats: () => stats, getCharts: () => chartList };
})();
