/* ==== kitty-tired-mouth.js — kt37 drowsy droopy/slack mouth decal ====
 * Renders a soft sleepy downturned/slack mouth directly onto the curved frontal
 * muzzle surface during the face-plant nap's drowsy nods and sleep, hiding the
 * perky closed smile tube while active.
 */
(function () {
"use strict";

const S = 13;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const pos = (d, v) => [d[v * S], d[v * S + 1], d[v * S + 2]];

const VS = "#version 300 es\nprecision highp float;\nlayout(location=0) in vec3 aPos;\nlayout(location=1) in vec2 aUV;\nuniform mat4 uMVP;\nout vec2 vUV;\nvoid main(){ vUV = aUV; gl_Position = uMVP * vec4(aPos, 1.0); }";
const FS = "#version 300 es\nprecision highp float;\nin vec2 vUV;\nuniform sampler2D uTex;\nuniform float uAlpha;\nout vec4 o;\nvoid main(){ vec4 c = texture(uTex, vUV); c.a *= uAlpha; if (c.a < 0.01) discard; o = c; }";

let level = 0;
let lastHeadMat = null;
let lastHadFrame = false;
let glRef = null, prog = null, vao = null, vbo = null, tex = null, vertCount = 0;
let builtFor = null, texLevel = -1;
const state = { level: 0, active: false };

function makeMouthCanvas(lv) {
  const cv = document.createElement("canvas");
  cv.width = 128; cv.height = 96;
  const ctx = cv.getContext("2d");
  ctx.clearRect(0, 0, 128, 96);

  // Short vertical philtrum under the nose (top center)
  ctx.strokeStyle = "#3a221b";
  ctx.lineCap = "round";
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.moveTo(64, 12);
  ctx.lineTo(64, 28);
  ctx.stroke();

  // Sleepy downturned droopy mouth line (replaces perky :3 smile)
  const droop = 12 + 12 * lv;
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.moveTo(26, 34 + droop);
  ctx.quadraticCurveTo(64, 22, 102, 34 + droop);
  ctx.stroke();

  // Soft small slack open sleepy oval when deeply drowsy (lv > 0.35)
  const open = clamp((lv - 0.30) / 0.70);
  if (open > 0.01) {
    const rx = 11 + 5 * open;
    const ry = 4 + 9 * open;
    const cy = 36 + 5 * open;
    ctx.fillStyle = "#321818";
    ctx.beginPath();
    ctx.ellipse(64, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    // Hint of soft sleepy pink lower lip / tongue inside
    ctx.fillStyle = "#d97d8a";
    ctx.beginPath();
    ctx.ellipse(64, cy + ry * 0.32, rx * 0.62, ry * 0.44, 0, 0, Math.PI * 2);
    ctx.fill();

    // Soft dark outline around slack mouth
    ctx.strokeStyle = "#3a221b";
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.ellipse(64, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  return cv;
}

function buildGrid(model, data) {
  const head = model.parts.find(p => p.name === "head");
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (let v = head.start; v < head.start + head.count; v++) {
    const p = pos(data, v);
    for (let k = 0; k < 3; k++) { if (p[k] < lo[k]) lo[k] = p[k]; if (p[k] > hi[k]) hi[k] = p[k]; }
  }
  const HC = [(lo[0] + hi[0]) * 0.5, (lo[1] + hi[1]) * 0.5, (lo[2] + hi[2]) * 0.5];
  const tris = [];
  for (let v = head.start; v < head.start + head.count; v += 3) {
    const a = pos(data, v), b = pos(data, v + 1), c = pos(data, v + 2);
    const ar = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (Math.abs(ar) < 1e-12) continue;
    if (Math.max(a[2], b[2], c[2]) < HC[2] + 0.04) continue;
    if (Math.max(a[0], b[0], c[0]) < HC[0] - 0.036 || Math.min(a[0], b[0], c[0]) > HC[0] + 0.036) continue;
    tris.push({
      a, b, c, ar,
      minX: Math.min(a[0], b[0], c[0]), maxX: Math.max(a[0], b[0], c[0]),
      minY: Math.min(a[1], b[1], c[1]), maxY: Math.max(a[1], b[1], c[1])
    });
  }
  function surfZ(x, y) {
    let z = -Infinity;
    for (const t of tris) {
      if (x < t.minX - 1e-6 || x > t.maxX + 1e-6 || y < t.minY - 1e-6 || y > t.maxY + 1e-6) continue;
      const u = ((x - t.a[0]) * (t.c[1] - t.a[1]) - (y - t.a[1]) * (t.c[0] - t.a[0])) / t.ar;
      const v = ((t.b[0] - t.a[0]) * (y - t.a[1]) - (t.b[1] - t.a[1]) * (x - t.a[0])) / t.ar;
      const w = 1 - u - v;
      if (u >= -1e-5 && v >= -1e-5 && w >= -1e-5) z = Math.max(z, w * t.a[2] + u * t.b[2] + v * t.c[2]);
    }
    return Number.isFinite(z) ? z : HC[2] + 0.081;
  }

  // Curved quad sitting cleanly under the nose (mouth region)
  const nx = 10, ny = 8;
  const xMin = HC[0] - 0.022, xMax = HC[0] + 0.022;
  const yTop = HC[1] - 0.015, yBot = HC[1] - 0.043;
  const pts = [];
  for (let j = 0; j <= ny; j++) {
    const v = j / ny;
    const y = yTop + (yBot - yTop) * v;
    for (let i = 0; i <= nx; i++) {
      const u = i / nx;
      const x = xMin + (xMax - xMin) * u;
      pts.push([x, y, surfZ(x, y) + 0.0012, u, v]);
    }
  }
  const out = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const a = pts[j * (nx + 1) + i], b = pts[j * (nx + 1) + i + 1];
    const c = pts[(j + 1) * (nx + 1) + i + 1], d = pts[(j + 1) * (nx + 1) + i];
    out.push(...a, ...b, ...c, ...a, ...c, ...d);
  }
  return new Float32Array(out);
}

function ensureGL(gl, model, data) {
  if (glRef !== gl) {
    glRef = gl;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    vao = gl.createVertexArray();
    vbo = gl.createBuffer();
    tex = gl.createTexture();
    builtFor = null;
    texLevel = -1;
  }
  if (builtFor !== data) {
    builtFor = data;
    const verts = buildGrid(model, data);
    vertCount = verts.length / 5;
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12);
    gl.bindVertexArray(null);
  }
  const qLv = Math.round(level * 20) / 20;
  if (qLv !== texLevel) {
    texLevel = qLv;
    const cv = makeMouthCanvas(qLv);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }
}

function attachTo(model) {
  if (!model || !model.mouth || model.mouth.__ktTiredHook) return;
  model.mouth.__ktTiredHook = true;
  const origDraw = model.mouth.draw;
  model.mouth.draw = function (gl, data, mouthM) {
    const r = origDraw.apply(this, arguments);
    if (level > 0.02 && gl && data && mouthM) {
      ensureGL(gl, model, data);
      const prevProg = gl.getParameter(gl.CURRENT_PROGRAM);
      gl.useProgram(prog);
      const finalM = (!lastHadFrame && lastHeadMat && window.KITTY_GPU_PARTS) ? KITTY_GPU_PARTS.mulMat4(mouthM, lastHeadMat) : mouthM;
      gl.uniformMatrix4fv(gl.getUniformLocation(prog, "uMVP"), false, finalM);
      gl.uniform1f(gl.getUniformLocation(prog, "uAlpha"), clamp(level / 0.25));
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(gl.getUniformLocation(prog, "uTex"), 0);
      gl.bindVertexArray(vao);
      gl.drawArrays(gl.TRIANGLES, 0, vertCount);
      gl.bindVertexArray(null);
      if (prevProg) gl.useProgram(prevProg);
    }
    return r;
  };
}

function setLevel(model, lv) {
  level = clamp(Number(lv) || 0);
  state.level = +level.toFixed(3);
  state.active = level > 0.02;
  if (model) {
    attachTo(model);
    if (model.setTubeMouthHidden) model.setTubeMouthHidden(state.active);
  }
}

// Hide closed :3 tube smile (region 10) on the GPU via uLickHideW whenever tired mouth is active.
// Capture the exact uPart[2] head matrix uploaded to the GPU and hide the :3 tube smile via uLickHideW.
if (window.KITTY_GPU_PARTS && KITTY_GPU_PARTS.bindAndUpload) {
  const origBind = KITTY_GPU_PARTS.bindAndUpload;
  KITTY_GPU_PARTS.bindAndUpload = function (gl, gpu, data, frame) {
    lastHadFrame = !!(frame && frame.mats);
    const r = origBind.apply(this, arguments);
    const finalFrame = window.__ktFaceplantLastFrame || frame;
    lastHeadMat = (finalFrame && finalFrame.mats) ? new Float32Array(finalFrame.mats.subarray(32, 48)) : null;
    if (level > 0.02 && gl && gpu && gpu.prog) {
      const loc = gl.getUniformLocation(gpu.prog, "uLickHideW");
      if (loc) gl.uniform1f(loc, 1);
    }
    return r;
  };
}

window.KITTY_TIRED_MOUTH = { setLevel, getLevel: () => level, state };
})();
