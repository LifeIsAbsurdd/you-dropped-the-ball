// Eviction tent WebGL2 renderer (v131 WIP cp53)
(function () {
"use strict";
const T = window._YDTB_TENT;
T.createRenderer = function () {
const { TENT_VERT, TENT_FRAG, LW, LH, STRIDE, mat4Persp, mat4LookAt, mat4Mul, project3D, projectBounds, buildTentAtlas, buildStaticTentMesh, buildLanternMesh } = T;
// ---------- WebGL2 State ----------
let gl = null, prog = null, locs = {};
let vaoStatic = null, vboStatic = null, countStatic = 0;
let vaoLantern = null, vboLantern = null, countLantern = 0;
let texAtlas = null;
let ready = false, initFailed = false;
let nightOverride = null; // null = follow game pr(), true = force night, false = force day

const ID_M = new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]);
const ID_N = new Float32Array([1,0,0, 0,1,0, 0,0,1]);
const _LAN_M = new Float32Array(16);
const _LAN_N = new Float32Array(9);

function compile(g, type, src) {
  const s = g.createShader(type);
  g.shaderSource(s, src);
  g.compileShader(s);
  if (!g.getShaderParameter(s, g.COMPILE_STATUS)) {
    const err = g.getShaderInfoLog(s);
    g.deleteShader(s);
    throw new Error("TENT shader: " + err);
  }
  return s;
}

function setupVao(g, data) {
  const vao = g.createVertexArray();
  const vbo = g.createBuffer();
  g.bindVertexArray(vao);
  g.bindBuffer(g.ARRAY_BUFFER, vbo);
  g.bufferData(g.ARRAY_BUFFER, data, g.STATIC_DRAW);
  g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 3, g.FLOAT, false, STRIDE, 0);
  g.enableVertexAttribArray(1); g.vertexAttribPointer(1, 3, g.FLOAT, false, STRIDE, 12);
  g.enableVertexAttribArray(2); g.vertexAttribPointer(2, 2, g.FLOAT, false, STRIDE, 24);
  g.enableVertexAttribArray(3); g.vertexAttribPointer(3, 3, g.FLOAT, false, STRIDE, 32);
  g.enableVertexAttribArray(4); g.vertexAttribPointer(4, 1, g.FLOAT, false, STRIDE, 44);
  g.bindVertexArray(null);
  return { vao, vbo, count: data.length / 12 };
}

function ensureInit(g) {
  if (ready && gl === g) return true;
  if (initFailed) return false;
  try {
    gl = g;
    const vs = compile(gl, gl.VERTEX_SHADER, TENT_VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, TENT_FRAG);
    prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error("TENT link: " + gl.getProgramInfoLog(prog));
    }
    gl.deleteShader(vs); gl.deleteShader(fs);
    locs = {
      uVP: gl.getUniformLocation(prog, "uVP"),
      uModel: gl.getUniformLocation(prog, "uModel"),
      uNormMat: gl.getUniformLocation(prog, "uNormMat"),
      uCamPos: gl.getUniformLocation(prog, "uCamPos"),
      uLanternPos: gl.getUniformLocation(prog, "uLanternPos"),
      uLanternCol: gl.getUniformLocation(prog, "uLanternCol"),
      uTime: gl.getUniformLocation(prog, "uTime"),
      uDayMix: gl.getUniformLocation(prog, "uDayMix"),
      uAtlas: gl.getUniformLocation(prog, "uAtlas"),
    };
    const st = setupVao(gl, buildStaticTentMesh());
    vaoStatic = st.vao; vboStatic = st.vbo; countStatic = st.count;
    const ln = setupVao(gl, buildLanternMesh());
    vaoLantern = ln.vao; vboLantern = ln.vbo; countLantern = ln.count;

    const atlasCv = buildTentAtlas();
    texAtlas = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texAtlas);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlasCv);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    ready = true;
    return true;
  } catch (e) {
    console.error("REAL_TENT init failed:", e);
    initFailed = true;
    return false;
  }
}

const PERSP = mat4Persp(50 * Math.PI / 180, LW / LH, 0.08, 40.0);
let lastHotspots = null;

function draw(ctx, frameTick, isNightFlag, playTransitionActive) {
  const hostGL = window.REAL_APT_GL && window.REAL_APT_GL.prepareExternal
    ? window.REAL_APT_GL.prepareExternal()
    : null;
  if (!hostGL || !hostGL.gl || !ensureInit(hostGL.gl)) return false;

  const g = hostGL.gl;
  const tSec = performance.now() * 0.001;
  const night = nightOverride !== null ? !!nightOverride : !!isNightFlag;
  const dayMix = night ? 0.0 : 1.0;

  // Subtle organic camera breathing (very gentle so UI stays rock solid)
  const camPos = [
    0.0 + Math.sin(tSec * 0.35) * 0.012,
    1.00 + Math.cos(tSec * 0.48) * 0.008,
    2.24
  ];
  const camTarget = [0.02, 0.88, -0.58];
  const view = mat4LookAt(camPos, camTarget, [0, 1, 0]);
  const vp = mat4Mul(PERSP, view);

  // Hanging lantern sway & warm flame flicker
  const sway = Math.sin(tSec * 1.15) * 0.035;
  const cs = Math.cos(sway), sn = Math.sin(sway);
  const pivX = 0.02, pivY = 2.18, pivZ = -1.04;
  _LAN_M[0] = cs;  _LAN_M[1] = sn;  _LAN_M[2] = 0;  _LAN_M[3] = 0;
  _LAN_M[4] = -sn; _LAN_M[5] = cs;  _LAN_M[6] = 0;  _LAN_M[7] = 0;
  _LAN_M[8] = 0;   _LAN_M[9] = 0;   _LAN_M[10] = 1; _LAN_M[11] = 0;
  _LAN_M[12] = pivX; _LAN_M[13] = pivY; _LAN_M[14] = pivZ; _LAN_M[15] = 1;
  _LAN_N[0] = cs; _LAN_N[1] = sn; _LAN_N[2] = 0;
  _LAN_N[3] = -sn; _LAN_N[4] = cs; _LAN_N[5] = 0;
  _LAN_N[6] = 0; _LAN_N[7] = 0; _LAN_N[8] = 1;

  const lanWorld = [pivX + sn * 0.445, pivY - cs * 0.445, pivZ];
  const flick = 0.94 + 0.06 * Math.sin(tSec * 7.3) + 0.035 * Math.sin(tSec * 13.7 + 1.1);
  const lanCol = [1.0 * flick, 0.67 * flick, 0.28 * flick];

  // Render 3D Tent to shared #glc at full DPR
  g.viewport(0, 0, hostGL.w, hostGL.h);
  g.enable(g.DEPTH_TEST);
  g.depthMask(true);
  g.disable(g.BLEND);
  g.disable(g.CULL_FACE);
  g.clearColor(0.04, 0.04, 0.05, 1.0);
  g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);

  g.useProgram(prog);
  g.uniformMatrix4fv(locs.uVP, false, vp);
  g.uniform3f(locs.uCamPos, camPos[0], camPos[1], camPos[2]);
  g.uniform3f(locs.uLanternPos, lanWorld[0], lanWorld[1], lanWorld[2]);
  g.uniform3f(locs.uLanternCol, lanCol[0], lanCol[1], lanCol[2]);
  g.uniform1f(locs.uTime, tSec);
  g.uniform1f(locs.uDayMix, dayMix);
  g.activeTexture(g.TEXTURE0);
  g.bindTexture(g.TEXTURE_2D, texAtlas);
  g.uniform1i(locs.uAtlas, 0);

  // 1. Static Tent Interior + Forest
  g.uniformMatrix4fv(locs.uModel, false, ID_M);
  g.uniformMatrix3fv(locs.uNormMat, false, ID_N);
  g.bindVertexArray(vaoStatic);
  g.drawArrays(g.TRIANGLES, 0, countStatic);

  // 2. Swaying Oil Lantern
  g.uniformMatrix4fv(locs.uModel, false, _LAN_M);
  g.uniformMatrix3fv(locs.uNormMat, false, _LAN_N);
  g.bindVertexArray(vaoLantern);
  g.drawArrays(g.TRIANGLES, 0, countLantern);

  // Cleanly restore GL state for apartment renderer
  g.bindVertexArray(null);
  g.enable(g.CULL_FACE);

  // Zero-blit DOM layering when idle; blit to 2D canvas during PLAY iris transition
  const useLayered = !!hostGL.layered && !playTransitionActive;
  if (useLayered) {
    if (window.REAL_APT_GL.setVisible) window.REAL_APT_GL.setVisible(true);
    ctx.clearRect(0, 0, LW, LH);
  } else {
    const smPrev = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(hostGL.canvas, 0, 0, LW, LH);
    ctx.imageSmoothingEnabled = smPrev;
  }

  // Soft warm lantern glow halo in 2D overlay
  const pLan = project3D(vp, lanWorld);
  if (pLan) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const rad = 54 + 4 * flick;
    const gr = ctx.createRadialGradient(pLan.x, pLan.y, 2, pLan.x, pLan.y, rad);
    gr.addColorStop(0, "rgba(255,205,96,0.44)");
    gr.addColorStop(0.38, "rgba(255,152,48,0.18)");
    gr.addColorStop(1, "rgba(255,140,40,0)");
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.arc(pLan.x, pLan.y, rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Project exact 3D bounding boxes for the 3 tent hotspots
  lastHotspots = {
    play: projectBounds(vp, [0.02, 0.56, -1.64], [0.96, 1.56, -1.56], 6, 6),
    pack: projectBounds(vp, [-0.64, 0.54, -0.98], [-0.26, 0.96, -0.68], 6, 6),
    domicile: projectBounds(vp, [0.08, 0.08, -0.22], [0.36, 0.30, 0.10], 10, 10)
  };
  return true;
}

return {
  draw,
  getHotspots: () => lastHotspots,
  setNightOverride: (v) => { nightOverride = (v === null || v === undefined) ? null : !!v; return nightOverride; },
  getNightOverride: () => nightOverride,
  isReady: () => ready
};
};

})();
