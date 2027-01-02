/* ==== apt-kitty-shadow.js (ak8) — soft contact shadow under the apartment kitten ====
 * One draw call: a single quad with a soft radial falloff, laid flat on the surface under the
 * kitten (floor, desk, stool, sill, end table, CRT top; heights from apt-kitty-world solids).
 * Shrinks and fades as the kitten rises (jump, held, thrown), hidden when she is hidden,
 * fainter when the room is dark (uses APT_KITTY_LIGHT). No shadow maps, no per-frame allocations.
 */
(function () {
  "use strict";
  const LW = 288, LH = 512, NEAR = 0.06, FAR = 600.0;
  const PROJ_SX = 1.0 / Math.tan(72 * Math.PI / 180 * 0.5);
  const PROJ_SY = PROJ_SX * (LW / LH);
  const PROJ_A = (FAR + NEAR) / (FAR - NEAR);
  const PROJ_B = (-2 * FAR * NEAR) / (FAR - NEAR);
  const _P = new Float32Array(16);
  _P[0] = PROJ_SX; _P[5] = PROJ_SY; _P[10] = PROJ_A; _P[11] = 1; _P[14] = PROJ_B;
  const _V = new Float32Array(16), _VP = new Float32Array(16);
  const _verts = new Float32Array(18);

  function buildVP(cam) {
    const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw);
    const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
    const fx = sy * cp, fy = sp, fz = cy * cp;
    const rx = cy, rz = -sy;
    const ux = -sy * sp, uy = cp, uz = -cy * sp;
    _V[0] = rx; _V[1] = ux; _V[2] = fx; _V[3] = 0;
    _V[4] = 0;  _V[5] = uy; _V[6] = fy; _V[7] = 0;
    _V[8] = rz; _V[9] = uz; _V[10] = fz; _V[11] = 0;
    _V[12] = -(cam.x * rx + cam.z * rz);
    _V[13] = -(cam.x * ux + cam.y * uy + cam.z * uz);
    _V[14] = -(cam.x * fx + cam.y * fy + cam.z * fz);
    _V[15] = 1;
    for (let c = 0; c < 4; c++) {
      const c4 = c * 4, b0 = _V[c4], b1 = _V[c4 + 1], b2 = _V[c4 + 2], b3 = _V[c4 + 3];
      for (let r = 0; r < 4; r++) _VP[c4 + r] = _P[r] * b0 + _P[4 + r] * b1 + _P[8 + r] * b2 + _P[12 + r] * b3;
    }
    return _VP;
  }

  const VS = "#version 300 es\nprecision highp float;\nlayout(location=0) in vec3 aPos;\nuniform mat4 uVP;\nuniform vec3 uC;\nuniform vec2 uR;\nout vec2 vQ;\nvoid main(){ vQ = aPos.xz; gl_Position = uVP * vec4(uC.x + aPos.x * uR.x, uC.y, uC.z + aPos.z * uR.y, 1.0); }";
  const FS = "#version 300 es\nprecision highp float;\nin vec2 vQ;\nuniform float uAlpha;\nout vec4 o;\nvoid main(){ float d = length(vQ); float a = 1.0 - smoothstep(0.25, 1.0, d); a *= a; if (a < 0.004) discard; o = vec4(0.02, 0.015, 0.01, a * uAlpha); }";

  let G = null; // { gl, prog, vao, buf, uVP, uC, uR, uAlpha }
  function initGL(gl) {
    if (G && G.gl === gl) return G;
    function sh(t, s) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); const lg = gl.getShaderInfoLog(x); if (lg) console.error("ak8 shadow shader: " + lg); return x; }
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    _verts.set([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, -1, 1, 0, 1, -1, 0, 1]);
    gl.bufferData(gl.ARRAY_BUFFER, _verts, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);
    G = { gl, prog, vao, buf,
      uVP: gl.getUniformLocation(prog, "uVP"), uC: gl.getUniformLocation(prog, "uC"),
      uR: gl.getUniformLocation(prog, "uR"), uAlpha: gl.getUniformLocation(prog, "uAlpha") };
    return G;
  }

  // Highest standable surface under (x,z) that is not above the kitten's feet.
  const SUPPORT_IDS = ["desk", "stool", "crt_monitor", "pc_chassis", "end_table", "window_sill"];
  function insideSolid(s, x, z, m) {
    if (s.kind === "aabb") return x >= s.xMin - m && x <= s.xMax + m && z >= s.zMin - m && z <= s.zMax + m;
    if (s.kind === "cyl") return Math.hypot(x - s.cx, z - s.cz) <= s.r + m;
    if (s.kind === "obb") {
      const dx = x - s.cx, dz = z - s.cz;
      const t = dx * s.tx + dz * s.tz, n = dx * s.nx + dz * s.nz;
      return Math.abs(t) <= s.hT + m && Math.abs(n) <= s.hN + m;
    }
    return false;
  }
  function supportY(x, y, z) {
    let best = 0.0;
    const W = window.APT_KITTY_WORLD;
    if (!W || !W.getSolidById) return best;
    for (let i = 0; i < SUPPORT_IDS.length; i++) {
      const s = W.getSolidById(SUPPORT_IDS[i]);
      if (!s || s.standableTop == null) continue;
      if (s.standableTop <= y + 0.04 && s.standableTop > best && insideSolid(s, x, z, 0.03)) best = s.standableTop;
    }
    return best;
  }

  const stats = { draws: 0, lastY: 0, lastSupport: 0, lastAlpha: 0, lastR: 0 };

  function drawShadow(gl, cam) {
    const st = window.APT_KITTY_DRAW && APT_KITTY_DRAW.state;
    if (!st || !st.visible) return;
    const g = initGL(gl);
    const sup = supportY(st.x, st.y, st.z);
    const h = Math.max(0, st.y - sup);
    const k = 1 / (1 + h * 2.2);            // 1 on the surface, smaller as she rises
    const sc = st.scale || 1;
    const rx = 0.21 * sc * (0.45 + 0.55 * k);
    const rz = 0.27 * sc * (0.45 + 0.55 * k);
    let bright = window.APT_KITTY_LIGHT ? APT_KITTY_LIGHT.brightness() : 1;
    let alpha = 0.50 * (0.36 + 0.64 * k * k) * (0.22 + 0.78 * Math.min(1, bright));
    if (alpha < 0.01) return;

    const vp = buildVP(cam);
    const prevProg = gl.getParameter(gl.CURRENT_PROGRAM);
    const prevVao = gl.getParameter(gl.VERTEX_ARRAY_BINDING);
    const prevBlend = gl.isEnabled(gl.BLEND);
    const prevDepth = gl.isEnabled(gl.DEPTH_TEST);
    const prevMask = gl.getParameter(gl.DEPTH_WRITEMASK);
    const prevSrc = gl.getParameter(gl.BLEND_SRC_RGB), prevDst = gl.getParameter(gl.BLEND_DST_RGB);
    const prevCull = gl.isEnabled(gl.CULL_FACE);

    gl.useProgram(g.prog);
    gl.bindVertexArray(g.vao);
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(false);
    gl.disable(gl.CULL_FACE);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniformMatrix4fv(g.uVP, false, vp);
    gl.uniform3f(g.uC, st.x, sup + 0.004, st.z);
    gl.uniform2f(g.uR, rx, rz);
    gl.uniform1f(g.uAlpha, alpha);
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    gl.depthMask(prevMask);
    if (!prevBlend) gl.disable(gl.BLEND);
    if (!prevDepth) gl.disable(gl.DEPTH_TEST);
    if (prevCull) gl.enable(gl.CULL_FACE);
    gl.blendFunc(prevSrc, prevDst);
    gl.bindVertexArray(prevVao);
    gl.useProgram(prevProg);
    stats.draws++; stats.lastY = st.y; stats.lastSupport = sup; stats.lastAlpha = alpha; stats.lastR = rx;
  }

  let _cv = null, _gl = null;
  function hookRender() {
    const rag = window.REAL_APT_GL;
    if (!rag || !rag.render || rag.render._akShadow) return;
    const orig = rag.render;
    function shadowRender(params) {
      const cv = orig.call(this, params);
      if (cv && params && params.cam && params.view !== "hallway") {
        if (cv !== _cv) { _cv = cv; _gl = cv.getContext("webgl2"); }
        if (_gl) drawShadow(_gl, params.cam);
      }
      return cv;
    }
    shadowRender._akShadow = true;
    rag.render = shadowRender;
  }
  hookRender();
  window.APT_KITTY_SHADOW = { stats: stats, supportY: supportY };
})();
