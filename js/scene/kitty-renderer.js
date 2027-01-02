/* ==== kitty-renderer.js — kitten WebGL2 renderer for any given GL context (kt55) ====
 * setup(gl, model) creates (or reuses) the renderer for that context and model.
 * draw(renderer, uMVP, uN, frame) draws into the current framebuffer and viewport,
 * never clears or changes the viewport, and restores the GL state it changes.
 * Fur, wallpaper and mouth textures remain lazy, as before, and are created on this context.
 */
(function () {
"use strict";
const contexts = new WeakMap();

// Track host state through its setters. Querying GL state every frame is expensive
// because getParameter/isEnabled can synchronize with the browser's GPU process.
const trackers = new WeakMap();
function track(gl) {
  if (trackers.has(gl)) return trackers.get(gl);
  const t = {
    program: gl.getParameter(gl.CURRENT_PROGRAM),
    vao: gl.getParameter(gl.VERTEX_ARRAY_BINDING),
    buffer: gl.getParameter(gl.ARRAY_BUFFER_BINDING),
    blend: gl.isEnabled(gl.BLEND),
    blendSrcRGB: gl.getParameter(gl.BLEND_SRC_RGB),
    blendDstRGB: gl.getParameter(gl.BLEND_DST_RGB),
    blendSrcA: gl.getParameter(gl.BLEND_SRC_ALPHA),
    blendDstA: gl.getParameter(gl.BLEND_DST_ALPHA),
    depth: gl.isEnabled(gl.DEPTH_TEST),
    depthFunc: gl.getParameter(gl.DEPTH_FUNC),
    depthMask: gl.getParameter(gl.DEPTH_WRITEMASK),
    active: gl.getParameter(gl.ACTIVE_TEXTURE),
    flipY: gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL),
    premultiply: gl.getParameter(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL),
    poly: gl.isEnabled(gl.POLYGON_OFFSET_FILL),
    polyFactor: gl.getParameter(gl.POLYGON_OFFSET_FACTOR),
    polyUnits: gl.getParameter(gl.POLYGON_OFFSET_UNITS),
    units: new Map()
  };
  trackers.set(gl, t);

  function hook(name, wrap) { gl[name] = wrap(gl[name]); }
  hook("useProgram", o => function (p) { o.call(this, p); t.program = p || null; });
  hook("bindVertexArray", o => function (v) { o.call(this, v); t.vao = v || null; });
  hook("bindBuffer", o => function (target, b) {
    o.call(this, target, b);
    if (target === gl.ARRAY_BUFFER) t.buffer = b || null;
  });
  hook("activeTexture", o => function (unit) { o.call(this, unit); t.active = unit; });
  hook("bindTexture", o => function (target, tex) {
    o.call(this, target, tex);
    const u = t.units.get(t.active);
    if (u) {
      if (target === gl.TEXTURE_2D) u.tex2d = tex || null;
      else if (target === gl.TEXTURE_2D_ARRAY) u.texArray = tex || null;
    }
  });
  function cap(c, value) {
    if (c === gl.BLEND) t.blend = value;
    else if (c === gl.DEPTH_TEST) t.depth = value;
    else if (c === gl.POLYGON_OFFSET_FILL) t.poly = value;
  }
  hook("enable", o => function (c) { o.call(this, c); cap(c, true); });
  hook("disable", o => function (c) { o.call(this, c); cap(c, false); });
  hook("blendFunc", o => function (s, d) {
    o.call(this, s, d);
    t.blendSrcRGB = t.blendSrcA = s; t.blendDstRGB = t.blendDstA = d;
  });
  hook("blendFuncSeparate", o => function (sr, dr, sa, da) {
    o.call(this, sr, dr, sa, da);
    t.blendSrcRGB = sr; t.blendDstRGB = dr; t.blendSrcA = sa; t.blendDstA = da;
  });
  hook("depthFunc", o => function (f) { o.call(this, f); t.depthFunc = f; });
  hook("depthMask", o => function (m) { o.call(this, m); t.depthMask = !!m; });
  hook("pixelStorei", o => function (p, v) {
    o.call(this, p, v);
    if (p === gl.UNPACK_FLIP_Y_WEBGL) t.flipY = !!v;
    else if (p === gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL) t.premultiply = !!v;
  });
  hook("polygonOffset", o => function (f, u) { o.call(this, f, u); t.polyFactor = Math.fround(f); t.polyUnits = Math.fround(u); });

  // Deleting a bound object unbinds it.
  hook("deleteBuffer", o => function (b) {
    o.call(this, b);
    if (b && t.buffer === b) t.buffer = null;
  });
  hook("deleteVertexArray", o => function (v) {
    o.call(this, v);
    if (v && t.vao === v) t.vao = null;
  });
  hook("deleteTexture", o => function (tex) {
    o.call(this, tex);
    if (!tex) return;
    for (const u of t.units.values()) {
      if (u.tex2d === tex) u.tex2d = null;
      if (u.texArray === tex) u.texArray = null;
    }
  });

  t.unit = function (unit) {
    let u = t.units.get(unit);
    if (!u) {
      const prev = t.active;
      if (prev !== unit) gl.activeTexture(unit);
      u = { tex2d: gl.getParameter(gl.TEXTURE_BINDING_2D), texArray: gl.getParameter(gl.TEXTURE_BINDING_2D_ARRAY) };
      t.units.set(unit, u);
      if (prev !== unit) gl.activeTexture(prev);
    }
    return u;
  };
  return t;
}

function saveSetup(gl) {
  const t = track(gl);
  return { program: t.program, vao: t.vao, buffer: t.buffer };
}
function restoreSetup(gl, s) {
  gl.useProgram(s.program);
  gl.bindVertexArray(s.vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, s.buffer);
}

function addTexture(s, t, gl, unit, target) {
  const list = s.textures, i = list.length;
  for (let j = 0; j < i; j++) {
    if (list[j].unit === unit && list[j].target === target) return;
  }
  let e = s.pool[i];
  if (!e) e = s.pool[i] = { unit: 0, target: 0, texture: null };
  const u = t.unit(unit);
  e.unit = unit; e.target = target;
  e.texture = target === gl.TEXTURE_2D_ARRAY ? u.texArray : u.tex2d;
  list.push(e);
}

function save(r) {
  const gl = r.gl, s = r.saved, t = r.tracked;
  s.program = t.program; s.vao = t.vao; s.buffer = t.buffer;
  s.blend = t.blend;
  s.blendSrcRGB = t.blendSrcRGB; s.blendDstRGB = t.blendDstRGB;
  s.blendSrcA = t.blendSrcA; s.blendDstA = t.blendDstA;
  s.depth = t.depth; s.depthFunc = t.depthFunc; s.depthMask = t.depthMask;
  s.active = t.active;
  s.textures.length = 0;
  addTexture(s, t, gl, s.active, gl.TEXTURE_2D);

  const fur = window.KITTY_FUR_BAKE;
  if (fur && !r.furBaked) {
    const fi = fur.info();
    if (!fi.ready && !fi.error) addTexture(s, t, gl, s.active, gl.TEXTURE_2D_ARRAY);
    else r.furBaked = true;
  }
  if (r.model.mouth) addTexture(s, t, gl, gl.TEXTURE0, gl.TEXTURE_2D);
  if (fur) {
    addTexture(s, t, gl, gl.TEXTURE1, gl.TEXTURE_2D_ARRAY);
    addTexture(s, t, gl, gl.TEXTURE2, gl.TEXTURE_2D);
    addTexture(s, t, gl, gl.TEXTURE3, gl.TEXTURE_2D);
  }
  if (window.KITTY_WALLPAPER && KITTY_WALLPAPER.enabled) {
    for (let i = 0; i < 3; i++) addTexture(s, t, gl, gl.TEXTURE4 + i, gl.TEXTURE_2D);
  }
  s.flipY = t.flipY; s.premultiply = t.premultiply;
  s.poly = t.poly; s.polyFactor = t.polyFactor; s.polyUnits = t.polyUnits;
  return s;
}

function restore(gl, s) {
  const t = trackers.get(gl);
  if (t.program !== s.program) gl.useProgram(s.program);
  if (t.vao !== s.vao) gl.bindVertexArray(s.vao);
  if (t.buffer !== s.buffer) gl.bindBuffer(gl.ARRAY_BUFFER, s.buffer);
  if (t.blend !== s.blend) { if (s.blend) gl.enable(gl.BLEND); else gl.disable(gl.BLEND); }
  if (t.blendSrcRGB !== s.blendSrcRGB || t.blendDstRGB !== s.blendDstRGB || t.blendSrcA !== s.blendSrcA || t.blendDstA !== s.blendDstA)
    gl.blendFuncSeparate(s.blendSrcRGB, s.blendDstRGB, s.blendSrcA, s.blendDstA);
  if (t.depth !== s.depth) { if (s.depth) gl.enable(gl.DEPTH_TEST); else gl.disable(gl.DEPTH_TEST); }
  if (t.depthFunc !== s.depthFunc) gl.depthFunc(s.depthFunc);
  if (t.depthMask !== s.depthMask) gl.depthMask(s.depthMask);
  if (t.flipY !== s.flipY) gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, s.flipY);
  if (t.premultiply !== s.premultiply) gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, s.premultiply);
  if (t.poly !== s.poly) { if (s.poly) gl.enable(gl.POLYGON_OFFSET_FILL); else gl.disable(gl.POLYGON_OFFSET_FILL); }
  if (t.polyFactor !== s.polyFactor || t.polyUnits !== s.polyUnits) gl.polygonOffset(s.polyFactor, s.polyUnits);
  for (let i = 0; i < s.textures.length; i++) {
    const e = s.textures[i], u = t.units.get(e.unit);
    const current = e.target === gl.TEXTURE_2D_ARRAY ? u.texArray : u.tex2d;
    if (current !== e.texture) {
      if (t.active !== e.unit) gl.activeTexture(e.unit);
      gl.bindTexture(e.target, e.texture);
    }
  }
  if (t.active !== s.active) gl.activeTexture(s.active);
}

function setup(gl, model) {
  if (!gl) throw new Error("WebGL2 is not available");
  let byModel = contexts.get(gl);
  if (!byModel) { byModel = new WeakMap(); contexts.set(gl, byModel); }
  if (byModel.has(model)) return byModel.get(model);
  const _M = model;
  const prev = saveSetup(gl);
  try {
  const vs = `#version 300 es
  precision highp float;
  layout(location=0) in vec3 aPos;
  layout(location=1) in vec3 aNorm;
  layout(location=2) in vec2 aUV;
  layout(location=3) in float aRegion;
  layout(location=4) in vec4 aExtra;
  uniform mat4 uMVP; uniform mat3 uN;
  out vec3 vN; out vec3 vC; out float vReg; out vec2 vUv; out float vEx; out vec3 vPos; out vec3 vNm;
  void main(){
    vN = normalize(uN * aNorm);
    vC = aExtra.rgb;
    vReg = aRegion;
    vUv = aUV; vEx = aExtra.a; vPos = aPos; vNm = aNorm;
    gl_Position = uMVP * vec4(aPos, 1.0);
  }`;
  const fs = `#version 300 es
  precision highp float;
  in vec3 vN; in vec3 vC; in float vReg; in vec2 vUv; in float vEx; in vec3 vPos; in vec3 vNm;
  uniform float uGlow; uniform float uTintOn; uniform vec3 uTintL; uniform vec3 uTintR;
  uniform float uBlink; uniform float uSquint; uniform vec2 uLook; uniform vec2 uLookR;
  uniform vec3 uRoomLight; // ak8: apartment room light tint (0 = unset = studio look)
  out vec4 o;
  ${KITTY_EYES.EYE_GLSL}
  ${KITTY_PATTERN.PATTERN_GLSL}
  ${KITTY_EARS.EAR_GLSL}
  ${KITTY_LIDS.LID_GLSL}
  ${KITTY_RIM.RIM_GLSL}
  ${KITTY_SHADOW.FS_GLSL}
  uniform vec3 uBase; uniform vec3 uStripe; uniform vec3 uWhite; uniform float uTabby;
  ${window.KITTY_WALLPAPER ? KITTY_WALLPAPER.FS_GLSL : ""}
  ${window.KITTY_PAWS ? KITTY_PAWS.PAW_GLSL : ""}
  void main(){
    kittyShadowVisibility();
    vec3 n = normalize(vN);
    if (!gl_FrontFacing) n = -n;
    vec3 L = normalize(vec3(0.45, 0.85, 0.55));
    vec3 L2 = normalize(vec3(-0.6, 0.25, -0.3));
    float d = max(dot(n, L), 0.0), d2 = max(dot(n, L2), 0.0);
    float amb = 0.44 + 0.16 * n.y;
    vec3 c = vC * (amb + 0.60 * d + 0.18 * d2);
    ${window.KITTY_WALLPAPER && KITTY_WALLPAPER.enabled ? "if (vReg < 0.5 || (vReg > 2.5 && vReg < 3.5) || (vReg > 7.5 && vReg < 8.5)) c = kittyWallpaper(vC, vReg, vUv) * (amb + 0.60 * d + 0.18 * d2);" : ""}
    // Crisp un-dimmed white eye highlights & glossy specular on eyes/nose
    if (vReg > 8.5 && vReg < 9.5 && !(vUv.x > 0.5)) c = max(c, vC * 0.96);
    if (vReg > 8.5 && vReg < 9.5 && vUv.x > 0.5) c *= vec3(0.97, 0.95, 0.91);
    if (vReg > 10.5 && vReg < 11.5) {
      vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
      c += vec3(0.18) * pow(max(dot(n, H), 0.0), 28.0);
    }
    if (vReg > 0.5 && vReg < 1.5) {
      vec3 h = vec3(vUv.x, vUv.y, vEx + 1.0);
      vec2 masks = kittyHeadMasks(h, uTabby);
      vec3 alb = mix(uBase, uStripe, masks.x);
      ${window.KITTY_WALLPAPER && KITTY_WALLPAPER.enabled ? "alb = kittyWallpaper(alb, vReg, vUv);" : ""}
      alb = mix(alb, uWhite, masks.y);
      float light = amb + 0.60 * d + 0.18 * d2;
      // Lift chin and lower-head shading so the underside does not go dark.
      float low = smoothstep(0.02, -0.055, h.y) * smoothstep(0.15, -0.35, n.y);
      light = mix(light, max(light, 0.78), low * 0.72);
      light = mix(light, max(light, 0.86), masks.y * 0.55);
      c = alb * light;
      c = kittyFur(c, n, h, 1.0);
      c = kittyHeadClumps(c, h, masks.y, uClump, vNm);
      c = kittyHeadStrands(c, n, h, masks.y, uStrand);
    } else if (vReg < 0.5 || (vReg > 2.5 && vReg < 3.5) || (vReg > 4.5 && vReg < 5.5) || (vReg > 7.5 && vReg < 8.5)) {
      // Body keeps a gentle velvet sheen only; no grain, so it cannot look blotchy.
      c = kittySheen(c, n, 0.45);
      if (vReg < 0.5) { c = kittyBodyClumps(c, vPos, uClump, 0.0, vNm); c = kittyBodyStrands(c, n, vPos, uStrand, 0.0); }
      else if (vReg > 7.5 && vReg < 8.5) { c = kittyBodyClumps(c, vPos, uClump, 1.0, vNm); c = kittyBodyStrands(c, n, vPos, uStrand, 1.0); }
    }
    ${window.KITTY_WALLPAPER && KITTY_WALLPAPER.enabled ? "c = kittyWallFur(c, vReg, vUv, vPos, vNm);" : ""}
    if (vReg > 4.5 && vReg < 5.5) c = kittyOuterEarFur(c, n, vUv, uClump, uStrand, vNm);
    if (vReg > 5.5 && vReg < 6.5) c = kittyInnerEar(c, vUv);
    if (vReg > 10.5 && vReg < 11.5 && vEx < -0.75) {
      c = kittyEyeColor(vUv, vec4(vC, vEx), n, vec3(0.0, 0.0, 1.0), uGlow, uTintOn, uTintL, uTintR, uBlink, uSquint, uBase, uLook, uLookR);
    }
    if (vReg > 12.5 && vReg < 13.5) c = vUv.x <= 0.0 ? kittyLidColor(vUv, vC) : kittyCurvedLid(uBase, n, vUv, vEx);
    ${window.KITTY_PAWS ? "c = kittyPawSurface(c, vC, n, vReg, vUv, vEx, vNm);" : ""}
    c = kittyRimLight(c, n, vReg);
    float alpha = 1.0;
    if (vReg > 8.5 && vReg < 9.5 && vUv.x > 0.5) alpha = clamp(vEx, 0.0, 1.0);
    if (uRoomLight.x + uRoomLight.y + uRoomLight.z > 0.0) { float eyeKeep = (vReg > 10.5 && vReg < 11.5 && vEx < -0.75) ? 1.0 : 0.0; c = min(c, vec3(1.0)) * mix(uRoomLight, vec3(1.0), eyeKeep); } // ak8 room light, eye glow kept
    o = vec4(min(c, vec3(1.0)), alpha);
  }`;
  function sh(t, s) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); const lg = gl.getShaderInfoLog(x); if (lg) console.error("shader: " + lg); return x; }
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, window.KITTY_GPU_PARTS ? KITTY_GPU_PARTS.VS_GPU_PARTS : vs));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(prog); gl.useProgram(prog);
  window._kittyProgLog = gl.getProgramInfoLog(prog) || "";   // kt53: checked once at load, not every frame
  if (window._kittyProgLog) console.warn(window._kittyProgLog);
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  const S = 13 * 4;
  for (const [loc, sz, off] of [[0,3,0],[1,3,3],[2,2,6],[3,1,8],[4,4,9]]) {
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, sz, gl.FLOAT, false, S, off * 4);
  }
    gl.bindVertexArray(null);
    const gpu = { prog, buf, vao, parts: window.KITTY_GPU_PARTS ? KITTY_GPU_PARTS.attachGL(gl, prog, vao, _M) : null };

    const r = {
      gl, model, gpu, prog: gpu.prog, buf: gpu.buf, vao: gpu.vao,
      log: window._kittyProgLog,
      saved: { textures: [], pool: [] }, tracked: track(gl), furBaked: false
    };
    byModel.set(model, r);
    return r;
  } finally {
    restoreSetup(gl, prev);
  }
}

function bind(r, data, gpuFrame) {
  const gl = r.gl;
  gl.useProgram(r.prog);
  gl.bindVertexArray(r.vao);
  if (r.gpu.parts) KITTY_GPU_PARTS.bindAndUpload(gl, r.gpu, data, gpuFrame);
  else { gl.bindBuffer(gl.ARRAY_BUFFER, r.buf); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW); }
}

// frame: { data, gpuFrame, pal, view, opts, clump, strand }
function draw(r, M, N, frame) {
  const gl = r.gl, prog = r.prog, _M = r.model;
  const { data, gpuFrame, pal, view, clump, strand } = frame;
  const opts = frame.opts || {};
  const s = save(r);
  try {
    bind(r, data, gpuFrame);
    gl.uniformMatrix4fv(gl.getUniformLocation(prog, "uMVP"), false, M);
    gl.uniformMatrix3fv(gl.getUniformLocation(prog, "uN"), false, N);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    const E = _M.eyes;
  gl.uniform1f(gl.getUniformLocation(prog, "uGlow"), E ? E.getGlow() : 0);
  gl.uniform1f(gl.getUniformLocation(prog, "uBlink"), E ? E.getBlink() : 0);
  gl.uniform1f(gl.getUniformLocation(prog, "uSquint"), _M.squint ? _M.squint.getSquint() : 0);
  if (_M.gaze) _M.gaze.prepare(view, opts);
  const off = _M.gaze ? _M.gaze.offsets() : { left: [0, 0], right: [0, 0] };
  gl.uniform2f(gl.getUniformLocation(prog, "uLook"), off.left[0], off.left[1]);
  gl.uniform2f(gl.getUniformLocation(prog, "uLookR"), off.right[0], off.right[1]);
  gl.uniform3fv(gl.getUniformLocation(prog, "uBase"), pal.base);
  gl.uniform3fv(gl.getUniformLocation(prog, "uStripe"), pal.stripe);
  gl.uniform3fv(gl.getUniformLocation(prog, "uWhite"), pal.white);
  if (window.KITTY_PAWS) gl.uniform3fv(gl.getUniformLocation(prog, "uPawPink"), pal.nose);
  gl.uniform1f(gl.getUniformLocation(prog, "uTabby"), pal.pattern === "tabby" ? 1 : 0);
  if (window.KITTY_FUR_BAKE) KITTY_FUR_BAKE.bind(gl, prog);
  if (window.KITTY_WALLPAPER && KITTY_WALLPAPER.enabled) KITTY_WALLPAPER.bind(gl, prog, pal);
  gl.uniform1f(gl.getUniformLocation(prog, "uClump"), clump);
  gl.uniform1f(gl.getUniformLocation(prog, "uStrand"), strand);
  const tt = E ? E.getTint() : { on: false, left: [0,0,0], right: [0,0,0] };
  gl.uniform1f(gl.getUniformLocation(prog, "uTintOn"), tt.on ? 1 : 0);
  gl.uniform3fv(gl.getUniformLocation(prog, "uTintL"), tt.left);
  gl.uniform3fv(gl.getUniformLocation(prog, "uTintR"), tt.right);
  if (window.KITTY_PERF_HUD) KITTY_PERF_HUD.gpuBegin(gl);
  gl.drawArrays(gl.TRIANGLES, 0, data.length / 13);
  gl.bindVertexArray(null);
  if (_M.mouth) { const mouthM = gpuFrame && window.KITTY_GPU_PARTS ? KITTY_GPU_PARTS.mulMat4(M, gpuFrame.mats.subarray(32, 48)) : M; _M.mouth.draw(gl, data, mouthM); }
  if (window.KITTY_PERF_HUD) KITTY_PERF_HUD.gpuEnd();

    const mouthTriangles = _M.mouth ? _M.mouth.triangleCount : 0;
    const hiddenMouthTriangles = _M.mouth && _M.mouth.isActive() ? _M.hiddenTubeMouthTriangles : 0;
    return { triCount: _M.triCount, log: window._kittyProgLog, mouthTriangles, visibleTriangles: _M.triCount - hiddenMouthTriangles + mouthTriangles };
  } finally {
    restore(gl, s);
  }
}

window.KITTY_RENDERER = { setup, bind, draw };
})();
