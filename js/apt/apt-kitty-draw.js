/* ==== apt-kitty-draw.js — draws the floating kitten inside the apartment's WebGL2 scene ====
 * Wraps REAL_APT_GL.render so the old cat is never drawn (cat: null), then renders the
 * kitten into the same WebGL2 context and depth buffer using the apartment's perspective
 * camera (72 deg HFOV, NEAR 0.06, FAR 600).
 *
 * Lighting & normal matrix note:
 *   kitty-renderer.js uses fixed directional lights L = normalize(0.45, 0.85, 0.55) and
 *   L2 = normalize(-0.6, 0.25, -0.3) and ambient 0.44 + 0.16 * n.y. Passing the WORLD-space
 *   rotation matrix Ry(yaw) as uN keeps vN in world space so lighting stays fixed in the
 *   apartment room and never swings when the camera pans or rotates, while keeping uN[1][2] = 0
 *   so floor contact shadows are not falsely discarded.
 */
(function () {
  "use strict";

  // Match apt-renderer.js projection constants exactly
  const LW = 288, LH = 512;
  const NEAR = 0.06, FAR = 600.0;
  const PROJ_SX = 1.0 / Math.tan(72 * Math.PI / 180 * 0.5);
  const PROJ_SY = PROJ_SX * (LW / LH);
  const PROJ_A = (FAR + NEAR) / (FAR - NEAR);
  const PROJ_B = (-2 * FAR * NEAR) / (FAR - NEAR);

  // Reusable scratch matrices (zero per-frame allocations)
  const _M_P = new Float32Array(16);
  _M_P[0] = PROJ_SX; _M_P[5] = PROJ_SY; _M_P[10] = PROJ_A; _M_P[11] = 1; _M_P[14] = PROJ_B;
  const _M_V = new Float32Array(16);
  const _M_VP = new Float32Array(16);
  const _M_MOD = new Float32Array(16);
  const _M_MVP = new Float32Array(16);
  const _M_N = new Float32Array(9);

  function mat4Mul(out, a, b) {
    for (let c = 0; c < 4; c++) {
      const c4 = c * 4;
      const b0 = b[c4], b1 = b[c4 + 1], b2 = b[c4 + 2], b3 = b[c4 + 3];
      for (let r = 0; r < 4; r++) {
        out[c4 + r] = a[r] * b0 + a[4 + r] * b1 + a[8 + r] * b2 + a[12 + r] * b3;
      }
    }
    return out;
  }

  function buildVP(cam) {
    const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw);
    const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
    const fx = sy * cp, fy = sp, fz = cy * cp;
    const rx = cy, rz = -sy;
    const ux = -sy * sp, uy = cp, uz = -cy * sp;
    const tx = -(cam.x * rx + cam.z * rz);
    const ty = -(cam.x * ux + cam.y * uy + cam.z * uz);
    const tz = -(cam.x * fx + cam.y * fy + cam.z * fz);
    _M_V[0] = rx; _M_V[1] = ux; _M_V[2] = fx; _M_V[3] = 0;
    _M_V[4] = 0;  _M_V[5] = uy; _M_V[6] = fy; _M_V[7] = 0;
    _M_V[8] = rz; _M_V[9] = uz; _M_V[10] = fz; _M_V[11] = 0;
    _M_V[12] = tx; _M_V[13] = ty; _M_V[14] = tz; _M_V[15] = 1;
    return mat4Mul(_M_VP, _M_P, _M_V);
  }

  function isInFrustum(vp, px, py, pz, R) {
    for (let i = 0; i < 6; i++) {
      const k = i >> 1;
      const s = (i & 1) ? -1 : 1;
      const a = vp[3]  + s * vp[k];
      const b = vp[7]  + s * vp[4 + k];
      const c = vp[11] + s * vp[8 + k];
      const d = vp[15] + s * vp[12 + k];
      const len = Math.hypot(a, b, c) || 1;
      if (a * px + b * py + c * pz + d < -R * len) return false;
    }
    return true;
  }

  // Build kitten model once; warm dark floorRgb blends contact shadows onto the wood floor
  const _M = KITTY_MODEL.build({ floorRgb: [0.24, 0.17, 0.11] });
  // Collapse the opaque studio shadow discs so they don't paint flat solid coasters on wood planks
  const shPart = _M.parts && _M.parts.find(function (p) { return p.name === "shadows"; });
  if (shPart) {
    for (let v = shPart.start; v < shPart.start + shPart.count; v++) {
      const o = v * 13;
      _M.data[o] = 0; _M.data[o + 1] = -9; _M.data[o + 2] = 0;
      _M.raw[o] = 0;  _M.raw[o + 1] = -9;  _M.raw[o + 2] = 0;
    }
  }
  window._M = _M;
  const _KW = KITTY_WALK.create(_M);
  if (window.KITTY_MOUTH && KITTY_MOUTH.attach) {
    KITTY_MOUTH.attach(_M, {
      metaURL: new URL("./assets/kitty/mouth_atlas.json?v=ak3", location.href).href,
      imageURL: new URL("./assets/kitty/mouth_atlas.png?v=ak3", location.href).href
    });
  }

  // Apartment kitten placement state: default at old cat's floor spot facing the room camera
  const state = {
    x: 0.12,
    y: 0.002,
    z: 3.35,
    yaw: Math.PI, // kitten local +Z is face; room camera sits at z~0.36..2.34 looking +Z, so yaw PI faces camera
    scale: 1.08,  // ~0.37m tall (matching old cat ~0.38m)
    coat: "orangeTabby",
    visible: true,
    drawnCount: 0,
    culledCount: 0,
    lastGlError: 0
  };

  let _gpu = null;
  let _cachedGl = null;
  let _cachedCanvas = null;
  const _renderOpts = { view: "front34", coat: "orangeTabby", t: 0, gl: null, cam: null };
  const _patchedParams = {};
  const _OFFSCREEN_CAT = { x: 0, y: -999, z: 0, yaw: 0, st: "idle", held: false, inspectBlend: 0 };

  window.renderKitty = function (opts) {
    if (!opts || !opts.gl || !opts.cam) return null;
    const gl = opts.gl;
    const cam = opts.cam;
    const vp = buildVP(cam);
    if (!isInFrustum(vp, state.x, state.y + 0.18 * state.scale, state.z, 0.55 * state.scale)) {
      state.culledCount++;
      return null;
    }

    const view = opts.view || "front34";
    const coat = opts.coat || state.coat;
    const coatName = coat && KITTY_COAT.COATS[coat] ? coat : "orangeTabby";
    const pal = KITTY_COAT.COATS[coatName];
    const clump = opts.clump == null ? 0.68 : opts.clump;
    const strand = opts.strand == null ? 0.5 : opts.strand;
    const gpuOn = !!(window.KITTY_GPU_PARTS && KITTY_GPU_PARTS.enabled);
    const nowT = opts.t != null ? opts.t : performance.now() / 1000;
    let poseName = (window.KITTY_POSES && KITTY_POSES.current) || "stand";
    if (window.APT_KITTY_GRAB && APT_KITTY_GRAB.poseTime() != null && window.KITTY_POSES) { KITTY_POSES.current = null; poseName = "stand"; } // ak5: dangle uses the stand base
    const mode = opts.mode || null;

    let data = _M.data;
    let gpuFrame = null;
    if (gpuOn && !mode) {
      const cacheKey = coatName + ":" + poseName;
      if (!window._poseBaseCache) window._poseBaseCache = new Map();
      if (!window._poseBaseCache.has(cacheKey)) {
        let base = _M.data;
        if (coatName !== "orangeTabby") base = KITTY_COAT.applyCoat(_M.raw, pal, _M.meta);
        if (window.KITTY_POSES && KITTY_POSES.current) base = KITTY_POSES.applyPose(_M, base, KITTY_POSES.current);
        window._poseBaseCache.set(cacheKey, base);
      }
      data = window._poseBaseCache.get(cacheKey);
    } else if (coatName !== "orangeTabby") {
      data = KITTY_COAT.applyCoat(_M.raw, pal, _M.meta);
    }

    if (mode === "walk") data = _KW.applyWalk(nowT, data);
    else if (mode === "idle") data = _KW.applyIdle(nowT, data);

    if (_M.squint) {
      _M.squint.setSquint(opts.squint != null ? opts.squint : 0);
      _M.squint.lookAtCamera(opts.look != null && opts.look > 0, opts.look != null ? opts.look : 0);
      if (window.KITTY_LIFE && KITTY_LIFE.enabled) KITTY_LIFE.prepare(_M, nowT, poseName);
      if (window.KITTY_REACT && KITTY_REACT.enabled) KITTY_REACT.prepare(_M, nowT, poseName);
      const faceAnim = window.KITTY_YAWN_GPU && KITTY_YAWN_GPU.active(poseName);
      if (faceAnim) faceAnim.prepare(_M, nowT, poseName);
      data = _M.squint.applyLook(data, view);
    }
    if (window.KITTY_POSES && KITTY_POSES.current) {
      if (!gpuOn || mode) data = KITTY_POSES.applyPose(_M, data, KITTY_POSES.current);
      if (_M.eyes) _M.eyes.setBlink(KITTY_POSES.POSES[KITTY_POSES.current].eyes.blink);
      if (_M.setMouth) _M.setMouth(KITTY_POSES.POSES[KITTY_POSES.current].mouth, 0);
      const awakeEyes = KITTY_POSES.POSES[KITTY_POSES.current].eyes;
      if (awakeEyes.gaze && _M.gaze) _M.gaze.setGaze(awakeEyes.gaze[0], awakeEyes.gaze[1]);
    }
    if (window.KITTY_LIFE && KITTY_LIFE.enabled) KITTY_LIFE.prepare(_M, nowT, poseName);
    if (window.KITTY_BREATH && KITTY_BREATH.enabled && window.KITTY_POSES && KITTY_POSES.current) {
      if (gpuOn && window.KITTY_BREATH_GPU) gpuFrame = KITTY_BREATH_GPU.applyGpu(_M, nowT, KITTY_POSES.current, data);
      if (!gpuFrame) data = KITTY_BREATH.breathe(_M, nowT, KITTY_POSES.current, data);
    }
    const faceAnim = window.KITTY_YAWN_GPU && KITTY_YAWN_GPU.active(poseName);
    const idleOrLife = !faceAnim && !gpuFrame && ((window.KITTY_IDLE && KITTY_IDLE.enabled) || (window.KITTY_LIFE && KITTY_LIFE.enabled))
      && !(window.KITTY_TROT && KITTY_TROT.enabled) && !(window.KITTY_REACT && KITTY_REACT.enabled)
      && !(window.KITTY_JUMP && KITTY_JUMP.enabled) && !(window.KITTY_PICKUP && KITTY_PICKUP.enabled);
    if (idleOrLife) {
      if (gpuOn && window.KITTY_IDLE_GPU) gpuFrame = KITTY_IDLE_GPU.applyGpu(_M, nowT, poseName, data);
      if (!gpuFrame && window.KITTY_IDLE && KITTY_IDLE.enabled) data = KITTY_IDLE.apply(_M, nowT, poseName, data);
    }
    if (window.KITTY_JUMP && KITTY_JUMP.enabled) {
      if (gpuOn && KITTY_JUMP.applyGpu) {
        const beforeBlink = data === _M.data ? KITTY_GPU_PARTS.snapshotBeforeEdit(data) : data;
        gpuFrame = KITTY_JUMP.applyGpu(_M, nowT, poseName, data, { seed: 2 });
        if (gpuFrame) data = beforeBlink;
      } else data = KITTY_JUMP.apply(_M, nowT, poseName, data, { seed: 2 });
    }
    if (window.KITTY_PICKUP && KITTY_PICKUP.enabled) {
      if (gpuOn && window.KITTY_PICKUP_GPU) gpuFrame = KITTY_PICKUP_GPU.applyGpu(_M, nowT, poseName, data, { seed: 2, view });
      if (!gpuFrame) data = KITTY_PICKUP.apply(_M, nowT, poseName, data, { seed: 2, view });
    }
    if (window.KITTY_TROT && KITTY_TROT.enabled) {
      const trotOpts = { seed: 2 };
      if (gpuOn && window.KITTY_WALK_GPU) {
        const beforeWalk = data === _M.data ? KITTY_GPU_PARTS.snapshotBeforeEdit(data) : data;
        gpuFrame = KITTY_WALK_GPU.applyGpu(_M, nowT, poseName, data, trotOpts);
        if (gpuFrame) data = beforeWalk;
        else data = KITTY_TROT.apply(_M, nowT, poseName, data, trotOpts);
      } else data = KITTY_TROT.apply(_M, nowT, poseName, data, trotOpts);
    }
    if (!gpuOn && window.KITTY_LIFE && KITTY_LIFE.enabled) data = KITTY_LIFE.apply(_M, nowT, poseName, data, {});
    if (window.KITTY_REACT && KITTY_REACT.enabled) {
      if (gpuOn && window.KITTY_REACT_GPU) gpuFrame = KITTY_REACT_GPU.applyGpu(_M, nowT, poseName, data);
      if (!gpuFrame) data = KITTY_REACT.apply(_M, nowT, poseName, data);
    }
    if (faceAnim && window.KITTY_GPU_PARTS) gpuFrame = faceAnim.applyGpu(_M, nowT, poseName, data);
    if (gpuOn && !gpuFrame && !mode) {
      if (!window._staticGpuFrame) window._staticGpuFrame = KITTY_GPU_PARTS.makeIdentity();
      gpuFrame = KITTY_GPU_PARTS.setIdentity(window._staticGpuFrame);
      gpuFrame.base = data;
    }
    if (window.KITTY_EXTRAS_GPU && KITTY_EXTRAS_GPU.enabled && gpuOn && !mode) {
      gpuFrame = KITTY_EXTRAS_GPU.apply(_M, nowT, poseName, data, gpuFrame, opts);
    }
    if (window.KITTY_SG_GPU && KITTY_SG_GPU.enabled && gpuOn && !mode) {
      gpuFrame = KITTY_SG_GPU.apply(_M, nowT, poseName, data, gpuFrame, opts);
      KITTY_SG_GPU.mouth(_M);
    }
    if (gpuOn && !mode && window.APT_KITTY_JUMP && APT_KITTY_JUMP.isActive()) {
      gpuFrame = APT_KITTY_JUMP.applyGpu(_M, nowT, poseName, data, gpuFrame);
    }
    if (gpuOn && !mode && window.APT_KITTY_WINDOW && APT_KITTY_WINDOW.isActive()) {
      gpuFrame = APT_KITTY_WINDOW.applyGpu(_M, nowT, poseName, data, gpuFrame);
    }

    if (window.APT_KITTY_GRAB) { gpuFrame = APT_KITTY_GRAB.applyPose(_M, gpuFrame, data, gpuOn, view) || gpuFrame; } // ak5 grab dangle

    if (!_gpu || _gpu.gl !== gl) _gpu = KITTY_RENDERER.setup(gl, _M);

    // Model matrix: Translate(x,y,z) * RotateY(yaw) * Scale(s)
    const s = state.scale;
    const cy = Math.cos(state.yaw), sy = Math.sin(state.yaw);
    _M_MOD[0] = cy * s;  _M_MOD[1] = 0; _M_MOD[2] = -sy * s; _M_MOD[3] = 0;
    _M_MOD[4] = 0;       _M_MOD[5] = s; _M_MOD[6] = 0;       _M_MOD[7] = 0;
    _M_MOD[8] = sy * s;  _M_MOD[9] = 0; _M_MOD[10] = cy * s; _M_MOD[11] = 0;
    _M_MOD[12] = state.x; _M_MOD[13] = state.y; _M_MOD[14] = state.z; _M_MOD[15] = 1;

    mat4Mul(_M_MVP, vp, _M_MOD);

    // World-space normal matrix Ry(yaw) so lighting stays fixed in the apartment room
    _M_N[0] = cy;  _M_N[1] = 0; _M_N[2] = -sy;
    _M_N[3] = 0;   _M_N[4] = 1; _M_N[5] = 0;
    _M_N[6] = sy;  _M_N[7] = 0; _M_N[8] = cy;

    const prevCull = gl.isEnabled(gl.CULL_FACE);
    if (prevCull) gl.disable(gl.CULL_FACE);
    gl.depthMask(true);
    const result = KITTY_RENDERER.draw(_gpu, _M_MVP, _M_N, { data, gpuFrame, pal, view, opts, clump, strand });
    if (prevCull) gl.enable(gl.CULL_FACE);
    state.drawnCount++;
    return result;
  };

  // Hook REAL_APT_GL.render without modifying apt-renderer.js
  function hookAptRenderer() {
    const rag = window.REAL_APT_GL;
    if (!rag || !rag.render || rag.render._aptKittyWrapped) return;
    const origRender = rag.render;
    function wrappedRender(params) {
      if (params) {
        for (const k in params) _patchedParams[k] = params[k];
        _patchedParams.cat = _OFFSCREEN_CAT; // offscreen dummy: satisfies uploadFrameUniforms, always frustum-culled
      }
      const cv = origRender.call(this, params ? _patchedParams : params);
      if (cv && state.visible && params && params.cam && params.view !== "hallway") {
        if (cv !== _cachedCanvas) {
          _cachedCanvas = cv;
          _cachedGl = cv.getContext("webgl2");
        }
        if (_cachedGl) {
          _renderOpts.gl = _cachedGl;
          _renderOpts.cam = params.cam;
          _renderOpts.coat = state.coat;
          _renderOpts.t = (params.now != null ? params.now : performance.now()) / 1000;
          window.renderKitty(_renderOpts);
          if (window.APT_KITTY_WORLD && APT_KITTY_WORLD.debug) {
            APT_KITTY_WORLD.drawDebug(_cachedGl, buildVP(params.cam));
          }
        }
      } else if (cv && params && params.cam && params.view !== "hallway" && window.APT_KITTY_WORLD && APT_KITTY_WORLD.debug) {
        if (cv !== _cachedCanvas) { _cachedCanvas = cv; _cachedGl = cv.getContext("webgl2"); }
        if (_cachedGl) APT_KITTY_WORLD.drawDebug(_cachedGl, buildVP(params.cam));
      }
      return cv;
    }
    wrappedRender._aptKittyWrapped = true;
    rag.render = wrappedRender;
  }

  hookAptRenderer();
  window.APT_KITTY_DRAW = {
    state,
    model: _M,
    getGL: function () { return _cachedGl; },
    getRenderer: function () { return _gpu; }
  };
})();
