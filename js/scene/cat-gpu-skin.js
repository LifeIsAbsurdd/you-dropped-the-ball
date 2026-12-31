// cp101: WebGL2 GPU skinning for the cat. Static bind mesh + bone indices/weights uploaded once.
// Each frame only bone matrices (and the blink uniform) are uploaded.
(function () {
  "use strict";
  let ready = false, failed = false;
  let prog = null, locs = null;
  let vao = null, vbo = null, vboSkin = null;
  let uploadedRig = null;
  let boneBuf = null;
  let jointCount = 0;
  let vertCount = 0;

  function compile(gl, type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.warn("cp101 GPU skin shader:", gl.getShaderInfoLog(s));
      gl.deleteShader(s);
      return null;
    }
    return s;
  }

  function init(gl, fragSrc) {
    if (ready || failed) return ready;
    if (!gl || !window.REAL_APT_SHADERS || !window.YDTB_CAT_GPU_SKIN_SHADER) { failed = true; return false; }
    const maxU = gl.getParameter(gl.MAX_VERTEX_UNIFORM_VECTORS);
    if (!(maxU >= 160)) { failed = true; return false; }
    const vsSrc = window.YDTB_CAT_GPU_SKIN_SHADER.patch(window.REAL_APT_SHADERS.VERT_SRC);
    if (!vsSrc || vsSrc.indexOf("uGpuSkin") < 0) { failed = true; return false; }
    const vs = compile(gl, gl.VERTEX_SHADER, vsSrc);
    const fs = compile(gl, gl.FRAGMENT_SHADER, fragSrc);
    if (!vs || !fs) { failed = true; return false; }
    const p = gl.createProgram();
    gl.attachShader(p, vs);
    gl.attachShader(p, fs);
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      console.warn("cp101 GPU skin link:", gl.getProgramInfoLog(p));
      failed = true;
      return false;
    }
    prog = p;
    locs = {};
    const names = [
      "uViewProj", "uModel", "uNormMat", "uCamPos", "uTime",
      "uLightMix", "uDayMix", "uDuskMix", "uPowerOn", "uDoorProg", "uCrtV", "uCrtH", "uCrtLine", "uCrtFlash", "uMonLed",
      "uRainMix", "uSnowMix", "uOverMix", "uStormMix", "uFogMix", "uWetness", "uWindStrength", "uLightning", "uLightningSeed", "uCatPos", "uBulbPos", "uSunDir", "uMoonDir", "uTexPainting", "uTexProps", "uTexCalendar", "uTexCorkboard", "uTexDoor", "uTexPlaque", "uTexStaticAlbedo", "uTexStaticNorm", "uStaticBakeReady", "uTexWoodBake", "uWoodBakeReady", "uTexNoise", "uNoiseTexReady",
      "uCatBreath", "uCarPaint", "uCarLightPos", "uCarLightDir", "uWheelDist", "uCoatMode", "uEyeTintOn", "uEyeLColor", "uEyeRColor", "uEyeGlow", "uEyeLPos", "uEyeRPos", "uCatRoot", "uCatYaw", "uPawHueShift", "uPawGradMode",
      "uBones", "uGpuSkin", "uBlink"
    ];
    for (const n of names) locs[n] = gl.getUniformLocation(p, n);
    ready = true;
    return true;
  }

  function uploadStatic(gl, rig) {
    const g = rig.gpuBind();
    const nV = g.nV;
    jointCount = g.NJ;
    vertCount = nV;
    const base = new Float32Array(nV * 13);
    const skin = new Float32Array(nV * 12);
    const lidClosed = new Float32Array(nV * 3);
    const lidFlag = new Uint8Array(nV);
    for (const l of g.lids) {
      lidFlag[l.vi] = 1;
      lidClosed[l.vi * 3] = l.closed[0];
      lidClosed[l.vi * 3 + 1] = l.closed[1];
      lidClosed[l.vi * 3 + 2] = l.closed[2];
    }
    let maxW = 0;
    for (let v = 0; v < nV; v++) {
      const o = v * 13;
      const srcP = lidFlag[v] ? g.lids : null;
      base[o] = g.p[v * 3]; base[o + 1] = g.p[v * 3 + 1]; base[o + 2] = g.p[v * 3 + 2];
      base[o + 3] = g.n[v * 3]; base[o + 4] = g.n[v * 3 + 1]; base[o + 5] = g.n[v * 3 + 2];
      base[o + 6] = g.uv[v * 2]; base[o + 7] = g.uv[v * 2 + 1];
      base[o + 8] = 9;
      base[o + 9] = g.ex[v * 4]; base[o + 10] = g.ex[v * 4 + 1]; base[o + 11] = g.ex[v * 4 + 2]; base[o + 12] = g.ex[v * 4 + 3];
      const ws = g.w[v] || [];
      if (ws.length > maxW) maxW = ws.length;
      for (let k = 0; k < 4; k++) {
        if (k < ws.length) { skin[v * 12 + k] = ws[k][0]; skin[v * 12 + 4 + k] = ws[k][1]; }
      }
      skin[v * 12 + 8] = lidClosed[v * 3];
      skin[v * 12 + 9] = lidClosed[v * 3 + 1];
      skin[v * 12 + 10] = lidClosed[v * 3 + 2];
      skin[v * 12 + 11] = lidFlag[v];
    }
    if (maxW > 4) { failed = true; ready = false; return false; }
    // Lid open positions are the bind positions stored before any blink. B.p is the bind mesh.
    for (const l of g.lids) {
      const o = l.vi * 13;
      base[o] = l.open[0]; base[o + 1] = l.open[1]; base[o + 2] = l.open[2];
    }
    if (!vao) vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    if (!vbo) vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, base, gl.STATIC_DRAW);
    const stride = 13 * 4;
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, stride, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, stride, 12);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, stride, 24);
    gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 1, gl.FLOAT, false, stride, 32);
    gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 4, gl.FLOAT, false, stride, 36);
    if (!vboSkin) vboSkin = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vboSkin);
    gl.bufferData(gl.ARRAY_BUFFER, skin, gl.STATIC_DRAW);
    const ss = 12 * 4;
    gl.enableVertexAttribArray(6); gl.vertexAttribPointer(6, 4, gl.FLOAT, false, ss, 0);
    gl.enableVertexAttribArray(7); gl.vertexAttribPointer(7, 4, gl.FLOAT, false, ss, 16);
    gl.enableVertexAttribArray(8); gl.vertexAttribPointer(8, 3, gl.FLOAT, false, ss, 32);
    gl.enableVertexAttribArray(9); gl.vertexAttribPointer(9, 1, gl.FLOAT, false, ss, 44);
    gl.bindVertexArray(null);
    uploadedRig = rig;
    boneBuf = new Float32Array(32 * 16);
    return true;
  }

  function prepare(gl, rig, fragSrc) {
    if (failed || !rig || !rig.computeSkinMatrices || !rig.gpuBind) return null;
    if (!init(gl, fragSrc)) return null;
    if (uploadedRig !== rig) {
      if (!uploadStatic(gl, rig)) return null;
    }
    const bones = rig.computeSkinMatrices();
    const bounds = rig.posedBoundsY();
    boneBuf.set(bones.subarray(0, Math.min(bones.length, boneBuf.length)));
    return { prog, locs, vao, vertCount, bones: boneBuf, jointCount, bounds, blink: rig.getBlink() };
  }

  function wanted() {
    try { if (new URLSearchParams(location.search).get("gpuSkin") === "0") return false; } catch (_) {}
    return !failed;
  }
  window.YDTB_CAT_GPU_SKIN = {
    wanted,
    prepare,
    active: () => ready && !failed,
    failed: () => failed
  };
})();
