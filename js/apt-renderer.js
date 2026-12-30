/* ==== WebGL2 PBR Renderer for Real Apartment ==== */
(function(){
"use strict";

const LW = 288, LH = 512;
// Pass 14: dynamic DPR-aware internal resolution (was hardcoded 480x854 -> blurry upscale on PC/tablets)
let RW = 480, RH = 854;
const RES_MIN_H = 960, RES_MAX_H = 1920;
let resScale = 1.0;          // performance-guard multiplier (1.0 / 0.85 / 0.72)
let resDirty = true, lastHostKey = "";
let perfLast = 0, perfN = 0, perfSum = 0, perfFrames = 0, perfAvg = 0, perfSteps = 0;
let hostCanvas = null;
function computeTarget() {
  const hc = hostCanvas;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let dispH = 0, dispW = 0;
  try { if (hc) { const r = hc.getBoundingClientRect(); dispH = r.height; dispW = r.width; } } catch (_) {}
  if (!(dispH > 0)) dispH = Math.min(window.innerHeight || 854, (window.innerWidth || 480) * LH / LW);
  let h = dispH * dpr; // device pixels of the displayed apartment
  h = Math.max(RES_MIN_H, Math.min(RES_MAX_H, h));
  h = h * resScale;
  h = Math.max(RES_MIN_H, Math.min(RES_MAX_H, h));
  // even heights that are multiples of 16 keep width = h*288/512 an exact integer (9:16, no aspect drift)
  h = Math.max(RES_MIN_H, Math.min(RES_MAX_H, Math.round(h / 16) * 16));
  const w = h * LW / LH;
  return { w, h };
}
function applySize() {
  const t = computeTarget();
  if (canvas && (canvas.width !== t.w || canvas.height !== t.h)) {
    canvas.width = t.w; canvas.height = t.h;
  }
  RW = t.w; RH = t.h;
  resDirty = false;
}
function perfTick() {
  const now = performance.now();
  perfFrames++;
  if (perfLast) {
    const dt = now - perfLast;
    if (dt <= 120 && perfFrames > 30) { // ignore tab-switch spikes and boot frames
      perfSum += dt; perfN++;
      if (perfN >= 45) {
        perfAvg = perfSum / perfN; perfSum = 0; perfN = 0;
        if (perfAvg > 36 && resScale > 0.72 && RH > RES_MIN_H) {
          resScale = resScale > 0.85 ? 0.85 : 0.72; perfSteps++; resDirty = true;
        }
      }
    }
  }
  perfLast = now;
}
function markDirty() { resDirty = true; }
try { addEventListener("resize", markDirty, { passive: true }); addEventListener("orientationchange", markDirty, { passive: true }); } catch (_) {}
const NEAR = 0.06, FAR = 600.0; // Pass 24: far plane pushed out so oblique close-window look-up rays still reach the sky backdrop (was 140 -> black gaps)
const STRIDE = 13 * 4;

let gl = null, canvas = null, prog = null, locs = {};
// v131cp14: two lean programs split from the old uber-shader. `prog`/`locs` always point at the bound program.
let progInt = null, progExt = null, locsInt = {}, locsExt = {};
// v131cp15: weather program (MAT 18 curtains + MAT 20 pane raindrops). Null only if it fails to compile/link.
let progWeather = null, locsWeather = {};
let progHall = null, locsHall = {};
let vaoHall = null, vboHall = null, hallSections = [];
let vaoHallKnob = null, vboHallKnob = null, countHallKnob = 0;
let vaoDtbLeaf = null, vboDtbLeaf = null, countDtbLeaf = 0, dtbLeafHinge = null; // cp51
let staticShellIntRanges = null, staticCityRanges = null;
let progSwitchesLastFrame = 0;
let glLayered = false, glVisible = false;
let lastCatVer = -1, catVertCount = 0;
const glPerfStats = { catSkipCount: 0, catSkinSkipCount: 0, catUploadCount: 0, catDrawCount: 0, renderCount: 0 };

// Perf Pass 1: exact 6-plane Gribb/Hartmann frustum-sphere test against column-major VP matrix.
// Generous 0.62m bounding sphere around cat center guarantees zero false culls (tail, ears, jumps, stool/CRT).
function isCatInFrustum(vp, cat) {
  if (!cat) return false;
  if (cat.held || (cat.inspectBlend || 0) > 0.001) return true;
  const px = cat.x, py = cat.y + 0.24, pz = cat.z;
  const R = 0.62;
  // Row k of VP is [vp[k], vp[4+k], vp[8+k], vp[12+k]]
  // Left:   row3 + row0 >= 0
  // Right:  row3 - row0 >= 0
  // Bottom: row3 + row1 >= 0
  // Top:    row3 - row1 >= 0
  // Near:   row3 + row2 >= 0
  // Far:    row3 - row2 >= 0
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

function setVisible(v) {
  const want = !!v;
  if (!glLayered || !canvas) return;
  if (want === glVisible) return;
  glVisible = want;
  canvas.style.display = want ? "block" : "none";
}

// cp8: static range culling + per-entity street visibility
const CP8_CLOSED_OUTWARD = new Set([
  "pedGlasses", "pedBackpack", "pedMessenger", "pedBrief", "propTote", "propPhone", "propPizza", "propSuitcase",
  "dogBody", "dogHead", "dogLeg", "smoke", "litterPaper", "litterBag", "hoodPanel", "taxiCabin", "engineBay"
]);
let staticRanges = null;
let staticPropRanges = null;
let staticShellRanges = null;
const cullStats = { staticTrisDrawn: 0, staticTrisTotal: 0, staticDraws: 0, carDrawn: 0, carCulled: 0, pedDrawn: 0, pedCulled: 0, backfaceDraws: 0, hallDrawnSections: [], hallCulledSections: [], hallDraws: 0, hallTris: 0, aptDrawn: true, cityDrawn: false };
function aabbInFrustum(vp, b) {
  for (let i = 0; i < 6; i++) {
    const k = i >> 1;
    const s = (i & 1) ? -1 : 1;
    const a = vp[3] + s * vp[k];
    const bb = vp[7] + s * vp[4 + k];
    const c = vp[11] + s * vp[8 + k];
    const d = vp[15] + s * vp[12 + k];
    const px = a >= 0 ? b[3] : b[0];
    const py = bb >= 0 ? b[4] : b[1];
    const pz = c >= 0 ? b[5] : b[2];
    if (a * px + bb * py + c * pz + d < 0) return false;
  }
  return true;
}
function sphereInFrustum(vp, px, py, pz, R) {
  for (let i = 0; i < 6; i++) {
    const k = i >> 1;
    const s = (i & 1) ? -1 : 1;
    const a = vp[3] + s * vp[k];
    const b = vp[7] + s * vp[4 + k];
    const c = vp[11] + s * vp[8 + k];
    const d = vp[15] + s * vp[12 + k];
    const len = Math.hypot(a, b, c) || 1;
    if (a * px + b * py + c * pz + d < -R * len) return false;
  }
  return true;
}
const WIN_OPEN = { x: 2.05, z1: 2.40, z2: 4.08, y1: 1.02, y2: 2.38 };
function windowOpeningVisible(vp) {
  // Test the opening quad itself (plus the recessed outer lip), not its AABB, so a diagonal
  // frustum plane cannot keep the exterior city alive when the window is off to the side.
  const xs = [WIN_OPEN.x - 0.02, WIN_OPEN.x + 0.30];
  const ys = [WIN_OPEN.y1 - 0.03, WIN_OPEN.y2 + 0.03];
  const zs = [WIN_OPEN.z1 - 0.03, WIN_OPEN.z2 + 0.03];
  const corners = [];
  for (let ix = 0; ix < 2; ix++) for (let iy = 0; iy < 2; iy++) for (let iz = 0; iz < 2; iz++) corners.push([xs[ix], ys[iy], zs[iz]]);
  for (let i = 0; i < 6; i++) {
    const k = i >> 1;
    const s = (i & 1) ? -1 : 1;
    const a = vp[3] + s * vp[k];
    const b = vp[7] + s * vp[4 + k];
    const c = vp[11] + s * vp[8 + k];
    const d = vp[15] + s * vp[12 + k];
    let anyInside = false;
    for (let q = 0; q < corners.length; q++) {
      const pt = corners[q];
      if (a * pt[0] + b * pt[1] + c * pt[2] + d >= 0) { anyInside = true; break; }
    }
    if (!anyInside) return false;
  }
  return true;
}
// Conservative window-aperture test. From inside the room, an outside sphere is skipped only
// when its projection through the window plane misses the opening (expanded by the sphere).
function sphereThroughWindow(cam, px, py, pz, R) {
  if (!cam || cam.x >= WIN_OPEN.x - 0.02) return true;
  if (px - R <= WIN_OPEN.x + 0.02) return true;
  const dx = px - cam.x;
  if (dx <= 1e-4) return true;
  const t = (WIN_OPEN.x - cam.x) / dx;
  if (!(t > 0 && t < 1)) return true;
  const iy = cam.y + t * (py - cam.y);
  const iz = cam.z + t * (pz - cam.z);
  const dist = Math.hypot(px - cam.x, py - cam.y, pz - cam.z);
  const nearest = Math.max(0.08, dist - R);
  const expand = R * ((WIN_OPEN.x - cam.x) / nearest) + 0.18;
  if (iy + expand < WIN_OPEN.y1 || iy - expand > WIN_OPEN.y2) return false;
  if (iz + expand < WIN_OPEN.z1 || iz - expand > WIN_OPEN.z2) return false;
  return true;
}
function streetSphereVisible(vp, cam, px, py, pz, R) {
  if (!sphereInFrustum(vp, px, py, pz, R)) return false;
  if (!sphereThroughWindow(cam, px, py, pz, R)) return false;
  return true;
}
function boundsSphere(data, stride) {
  let b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
  const n = data.length / stride;
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < 3; k++) {
      const v = data[i * stride + k];
      if (v < b[k]) b[k] = v;
      if (v > b[k + 3]) b[k + 3] = v;
    }
  }
  const cx = (b[0] + b[3]) * 0.5, cy = (b[1] + b[4]) * 0.5, cz = (b[2] + b[5]) * 0.5;
  const R = Math.hypot(b[3] - cx, b[4] - cy, b[5] - cz) + 0.15;
  return { cx, cy, cz, R, b };
}
function rangeAABB(data, start, count) {
  let b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
  for (let i = start; i < start + count; i++) {
    for (let k = 0; k < 3; k++) {
      const v = data[i * 13 + k];
      if (v < b[k]) b[k] = v;
      if (v > b[k + 3]) b[k + 3] = v;
    }
  }
  return b;
}
let vaoStatic = null, vboStatic = null, countStatic = 0;
let vaoDoor = null, vboDoor = null, countDoor = 0;
let vaoBeams = null, vboBeams = null, countBeams = 0;
let vaoWeather = null, vboWeather = null, countWeather = 0;
let vaoWindowGlass = null, vboWindowGlass = null, countWindowGlass = 0;
let vaoCars = null, vboCars = null, carsCap = 0;
// v130 Cherry-Pick #3: static per-vehicle VAO/VBOs for the original lightweight fleet
const streetCarStatic = [];
let livingStreetStatic = null;
let windFlagStatic = null;
let busStopOpaqueStatic = null, busStopGlassStatic = null, busStopAdultsStatic = null;
const streetCarLightStatic = [];
// v130cp8: police lightbar flash overlays + alternating ground glow pools
let policeFlashStatic = null;
let streetCarDrawCallsLastFrame = 0;
let streetCarLightDrawCallsLastFrame = 0;
const streetCarZLastFrame = new Float32Array(6);
const carLightPosBuf = new Float32Array(24);
const carLightDirBuf = new Float32Array(24);
let vaoDyn = null, vboDyn = null, dynCap = 0, dynCount = 0;
let vaoPaint = null, vboPaint = null, paintCap = 0, paintCount = 0, lastPaintKey = "";
// v128 WIP: dynamic sealed pack stack on the album end table
let vaoPack = null, vboPack = null, packCap = 0, packCountV = 0, lastPackN = -1;
// v130 WIP Pass 2: dynamic transformable 3D Card Album mesh
let vaoAlbum = null, vboAlbum = null, countAlbum = 0;
let lastDynShow = null, lastDynJig = null;
let vaoCat = null, vboCat = null, catCap = 0;
let texPainting = null, texProps = null, texCalendar = null, texCorkboard = null, pendingCalCanvas = null;
let texDoor = null, texPlaque = null;
let texStaticAlbedo = null, texStaticNorm = null, staticBakeReady = false;
let texWoodBake = null, woodBakeReady = false;
let texNoise = null, noiseTexReady = false;

function bakeStaticSurfaces() {
  staticBakeReady = false;
  if (!gl || !window.REAL_APT_SHADERS || !window.REAL_APT_SHADERS.BAKE_STATIC_VERT_SRC || !window.REAL_APT_SHADERS.BAKE_STATIC_FRAG_SRC) return;
  const W = 1024, H = 768, LAYERS = 7;
  const mipLevels = Math.floor(Math.log2(Math.max(W, H))) + 1;
  const t0 = performance.now();
  let bvs = null, bfs = null, bProg = null, fbo = null, bVao = null;
  let tAlb = null, tNrm = null;
  try {
    bvs = compileShader(gl.VERTEX_SHADER, window.REAL_APT_SHADERS.BAKE_STATIC_VERT_SRC);
    bfs = compileShader(gl.FRAGMENT_SHADER, window.REAL_APT_SHADERS.BAKE_STATIC_FRAG_SRC);
    if (!bvs || !bfs) throw new Error("static bake shader compile failed");
    bProg = gl.createProgram();
    gl.attachShader(bProg, bvs);
    gl.attachShader(bProg, bfs);
    gl.linkProgram(bProg);
    if (!gl.getProgramParameter(bProg, gl.LINK_STATUS)) {
      throw new Error("static bake link error: " + gl.getProgramInfoLog(bProg));
    }

    tAlb = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, tAlb);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, mipLevels, gl.RGBA8, W, H, LAYERS);

    tNrm = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, tNrm);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, mipLevels, gl.RG8, W, H, LAYERS);

    fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    bVao = gl.createVertexArray();
    gl.bindVertexArray(bVao);

    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.disable(gl.BLEND);
    gl.viewport(0, 0, W, H);
    gl.useProgram(bProg);
    const uLayerLoc = gl.getUniformLocation(bProg, "uBakeLayer");

    for (let layer = 0; layer < LAYERS; layer++) {
      gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, tAlb, 0, layer);
      gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, tNrm, 0, layer);
      gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
      if (layer === 0) {
        const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
        if (status !== gl.FRAMEBUFFER_COMPLETE) {
          throw new Error("static bake FBO incomplete: 0x" + status.toString(16));
        }
      }
      gl.uniform1i(uLayerLoc, layer);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindVertexArray(null);

    for (const tex of [tAlb, tNrm]) {
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex);
      gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (anisoExt && anisoMax > 1) {
        gl.texParameterf(gl.TEXTURE_2D_ARRAY, anisoExt.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(16, anisoMax));
      }
    }
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, null);

    texStaticAlbedo = tAlb;
    texStaticNorm = tNrm;
    staticBakeReady = true;
    glPerfStats.staticBakeReady = true;
    glPerfStats.staticBakeMs = Math.round((performance.now() - t0) * 10) / 10;
    glPerfStats.staticBakeDim = W + "x" + H + "x" + LAYERS;
  } catch (err) {
    console.warn("Static wall/floor bake failed, falling back to live shader:", err);
    if (tAlb) gl.deleteTexture(tAlb);
    if (tNrm) gl.deleteTexture(tNrm);
    texStaticAlbedo = null;
    texStaticNorm = null;
    staticBakeReady = false;
    glPerfStats.staticBakeReady = false;
  } finally {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindVertexArray(null);
    if (fbo) gl.deleteFramebuffer(fbo);
    if (bVao) gl.deleteVertexArray(bVao);
    if (bProg) gl.deleteProgram(bProg);
    if (bvs) gl.deleteShader(bvs);
    if (bfs) gl.deleteShader(bfs);
    gl.enable(gl.DEPTH_TEST);
    gl.viewport(0, 0, RW, RH);
  }
}

function bakeWoodTextures() {
  woodBakeReady = false;
  if (!gl || !window.REAL_APT_SHADERS || !window.REAL_APT_SHADERS.BAKE_STATIC_VERT_SRC || !window.REAL_APT_SHADERS.BAKE_WOOD_FRAG_SRC) return;
  const W = 512, H = 512, LAYERS = 2;
  const mipLevels = Math.floor(Math.log2(W)) + 1;
  const t0 = performance.now();
  let bvs = null, bfs = null, bProg = null, fbo = null, bVao = null, tWood = null;
  try {
    bvs = compileShader(gl.VERTEX_SHADER, window.REAL_APT_SHADERS.BAKE_STATIC_VERT_SRC);
    bfs = compileShader(gl.FRAGMENT_SHADER, window.REAL_APT_SHADERS.BAKE_WOOD_FRAG_SRC);
    if (!bvs || !bfs) throw new Error("wood bake shader compile failed");
    bProg = gl.createProgram();
    gl.attachShader(bProg, bvs);
    gl.attachShader(bProg, bfs);
    gl.linkProgram(bProg);
    if (!gl.getProgramParameter(bProg, gl.LINK_STATUS)) throw new Error("wood bake link error: " + gl.getProgramInfoLog(bProg));

    tWood = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, tWood);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, mipLevels, gl.RGBA8, W, H, LAYERS);

    fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    bVao = gl.createVertexArray();
    gl.bindVertexArray(bVao);

    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.disable(gl.BLEND);
    gl.viewport(0, 0, W, H);
    gl.useProgram(bProg);
    const uLayerLoc = gl.getUniformLocation(bProg, "uBakeLayer");

    for (let layer = 0; layer < LAYERS; layer++) {
      gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, tWood, 0, layer);
      gl.drawBuffers([gl.COLOR_ATTACHMENT0]);
      if (layer === 0 && gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
        throw new Error("wood bake FBO incomplete");
      }
      gl.uniform1i(uLayerLoc, layer);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindVertexArray(null);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, tWood);
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.REPEAT);
    if (anisoExt && anisoMax > 1) {
      gl.texParameterf(gl.TEXTURE_2D_ARRAY, anisoExt.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(16, anisoMax));
    }
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, null);

    texWoodBake = tWood;
    woodBakeReady = true;
    glPerfStats.woodBakeReady = true;
    glPerfStats.woodBakeMs = Math.round((performance.now() - t0) * 10) / 10;
  } catch (err) {
    console.warn("Wood bake failed, falling back to live shader:", err);
    if (tWood) gl.deleteTexture(tWood);
    texWoodBake = null;
    woodBakeReady = false;
    glPerfStats.woodBakeReady = false;
  } finally {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindVertexArray(null);
    if (fbo) gl.deleteFramebuffer(fbo);
    if (bVao) gl.deleteVertexArray(bVao);
    if (bProg) gl.deleteProgram(bProg);
    if (bvs) gl.deleteShader(bvs);
    if (bfs) gl.deleteShader(bfs);
    gl.enable(gl.DEPTH_TEST);
    gl.viewport(0, 0, RW, RH);
  }
}

function createNoiseLutTex() {
  noiseTexReady = false;
  if (!gl) return;
  try {
    const N = 256;
    const data = new Uint8Array(N * N);
    let seed = 0x9e3779b9;
    for (let i = 0; i < data.length; i++) {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      data[i] = ((t ^ (t >>> 14)) >>> 24) & 255;
    }
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, N, N, 0, gl.RED, gl.UNSIGNED_BYTE, data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    gl.bindTexture(gl.TEXTURE_2D, null);
    texNoise = tex;
    noiseTexReady = true;
    glPerfStats.noiseTexReady = true;
  } catch (err) {
    console.warn("Noise LUT creation failed, falling back to live vnoise2:", err);
    texNoise = null;
    noiseTexReady = false;
  }
}

let ready = false, initTried = false;

// Reusable scratch matrices (zero per-frame Float32Array GC churn)
const _M_V = new Float32Array(16);
const _M_P = new Float32Array(16);
const _M_VP = new Float32Array(16);
const _M_TR = new Float32Array(16);
const _N_TR = new Float32Array(9);
const _TR_OUT = { M: _M_TR, N: _N_TR };
const ID_M = new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]);
const ID_N = new Float32Array([1,0,0, 0,1,0, 0,0,1]);

// Precompute static projection constants
const PROJ_SX = 1.0 / Math.tan(72 * Math.PI / 180 * 0.5);
const PROJ_SY = PROJ_SX * (LW / LH);
const PROJ_A = (FAR + NEAR) / (FAR - NEAR);
const PROJ_B = (-2 * FAR * NEAR) / (FAR - NEAR);
_M_P[0] = PROJ_SX; _M_P[5] = PROJ_SY; _M_P[10] = PROJ_A; _M_P[11] = 1; _M_P[14] = PROJ_B;

function compileShader(type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.error("WebGL2 shader error:", gl.getShaderInfoLog(s));
    gl.deleteShader(s);
    return null;
  }
  return s;
}

function setupAttribs() {
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, STRIDE, 0);
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, STRIDE, 12);
  gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, STRIDE, 24);
  gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 1, gl.FLOAT, false, STRIDE, 32);
  gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 4, gl.FLOAT, false, STRIDE, 36);
}

function createStaticMesh(data) {
  const vao = gl.createVertexArray();
  const vbo = gl.createBuffer();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  setupAttribs();
  gl.bindVertexArray(null);
  return { vao, vbo, count: data.length / 13 };
}

// v130 WIP: street-car VBOs use 16 floats/vertex (adds aWheelTag vec3 at location 5 for GPU wheel spin).
function createStreetCarMesh(data) {
  const vao = gl.createVertexArray();
  const vbo = gl.createBuffer();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  const ST = 16 * 4;
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, ST, 0);
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, ST, 12);
  gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, ST, 24);
  gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 1, gl.FLOAT, false, ST, 32);
  gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 4, gl.FLOAT, false, ST, 36);
  gl.enableVertexAttribArray(5); gl.vertexAttribPointer(5, 3, gl.FLOAT, false, ST, 52);
  gl.bindVertexArray(null);
  return { vao, vbo, count: data.length / 16 };
}

// Pass 10: anisotropic filtering (up to 16x) for crisp oblique/zoomed text & materials
let anisoExt = null, anisoMax = 0;
function applyAniso() {
  if (anisoExt && anisoMax > 1) gl.texParameterf(gl.TEXTURE_2D, anisoExt.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(16, anisoMax));
}

function createCanvasTex(cv) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  applyAniso();
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return tex;
}

function createPlaceholderTex() {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([242, 234, 216, 255]));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  return tex;
}

function mat4MulInto(out, a, b) {
  for (let c = 0; c < 4; c++) {
    const c4 = c * 4;
    const b0 = b[c4], b1 = b[c4 + 1], b2 = b[c4 + 2], b3 = b[c4 + 3];
    for (let r = 0; r < 4; r++) {
      out[c4 + r] = a[r] * b0 + a[4 + r] * b1 + a[8 + r] * b2 + a[12 + r] * b3;
    }
  }
  return out;
}

function buildViewProj(cam) {
  const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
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

  return mat4MulInto(_M_VP, _M_P, _M_V);
}

function buildTransform(tx, ty, tz, yaw, pitch, roll, scale) {
  const s = scale || 1;
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const cr = Math.cos(roll || 0), sr = Math.sin(roll || 0);
  const m00 = cy * cr * s,  m01 = -cy * sr * s, m02 = sy * s;
  const m10 = sr * s,       m11 = cr * s,       m12 = 0;
  const m20 = -sy * cr * s, m21 = sy * sr * s,  m22 = cy * s;
  _M_TR[0] = m00; _M_TR[1] = m10; _M_TR[2] = m20; _M_TR[3] = 0;
  _M_TR[4] = m01; _M_TR[5] = m11; _M_TR[6] = m21; _M_TR[7] = 0;
  _M_TR[8] = m02; _M_TR[9] = m12; _M_TR[10] = m22; _M_TR[11] = 0;
  _M_TR[12] = tx; _M_TR[13] = ty; _M_TR[14] = tz; _M_TR[15] = 1;
  const invS = 1 / s;
  _N_TR[0] = m00 * invS; _N_TR[1] = m10 * invS; _N_TR[2] = m20 * invS;
  _N_TR[3] = m01 * invS; _N_TR[4] = m11 * invS; _N_TR[5] = m21 * invS;
  _N_TR[6] = m02 * invS; _N_TR[7] = m12 * invS; _N_TR[8] = m22 * invS;
  return _TR_OUT;
}

// Pass 20: inspection transform — rotate the cat around its centre of mass by yaw/pitch/roll
// R = Ry(yaw) * Rx(pitch) * Rz(roll); pivot c = local COM.
const _INS_COM = [0, 0.21, -0.01];
const _ZERO_COM = [0, 0, 0]; // Category 2 (C2-3): reused non-inspect coat-root centre (no per-frame array)
function buildPartMatrix(tx, ty, tz, yaw, pitch, roll, sx, sy, sz) {
  const cy = Math.cos(yaw || 0), syw = Math.sin(yaw || 0);
  const cx = Math.cos(pitch || 0), sp = Math.sin(pitch || 0);
  const cz = Math.cos(roll || 0), sr = Math.sin(roll || 0);
  const r00 = cy * cz + syw * sp * sr,  r10 = cx * sr,  r20 = -syw * cz + cy * sp * sr;
  const r01 = -cy * sr + syw * sp * cz, r11 = cx * cz,  r21 = syw * sr + cy * sp * cz;
  const r02 = syw * cx,                 r12 = -sp,      r22 = cy * cx;
  const xs = sx || 1, ys = sy || 1, zs = sz || 1;
  _M_TR[0] = r00 * xs; _M_TR[1] = r10 * xs; _M_TR[2] = r20 * xs; _M_TR[3] = 0;
  _M_TR[4] = r01 * ys; _M_TR[5] = r11 * ys; _M_TR[6] = r21 * ys; _M_TR[7] = 0;
  _M_TR[8] = r02 * zs; _M_TR[9] = r12 * zs; _M_TR[10] = r22 * zs; _M_TR[11] = 0;
  _M_TR[12] = tx; _M_TR[13] = ty; _M_TR[14] = tz; _M_TR[15] = 1;
  _N_TR[0] = r00; _N_TR[1] = r10; _N_TR[2] = r20;
  _N_TR[3] = r01; _N_TR[4] = r11; _N_TR[5] = r21;
  _N_TR[6] = r02; _N_TR[7] = r12; _N_TR[8] = r22;
  return _TR_OUT;
}

function buildInspectTransform(tx, ty, tz, yaw, pitch, roll, c) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const cx = Math.cos(pitch), sx = Math.sin(pitch);
  const cz = Math.cos(roll), sz = Math.sin(roll);
  // R = Ry(yaw) * Rx(pitch) * Rz(roll) in column-major order (zero heap allocations)
  const r00 = cy * cz + sy * sx * sz,  r10 = cx * sz,  r20 = -sy * cz + cy * sx * sz;
  const r01 = -cy * sz + sy * sx * cz, r11 = cx * cz,  r21 = sy * sz + cy * sx * cz;
  const r02 = sy * cx,                 r12 = -sx,      r22 = cy * cx;
  const c0 = c[0], c1 = c[1], c2 = c[2];
  const rcx = r00 * c0 + r01 * c1 + r02 * c2;
  const rcy = r10 * c0 + r11 * c1 + r12 * c2;
  const rcz = r20 * c0 + r21 * c1 + r22 * c2;
  _M_TR[0] = r00; _M_TR[1] = r10; _M_TR[2] = r20; _M_TR[3] = 0;
  _M_TR[4] = r01; _M_TR[5] = r11; _M_TR[6] = r21; _M_TR[7] = 0;
  _M_TR[8] = r02; _M_TR[9] = r12; _M_TR[10] = r22; _M_TR[11] = 0;
  _M_TR[12] = tx + c0 - rcx; _M_TR[13] = ty + c1 - rcy; _M_TR[14] = tz + c2 - rcz; _M_TR[15] = 1;
  _N_TR[0] = r00; _N_TR[1] = r10; _N_TR[2] = r20;
  _N_TR[3] = r01; _N_TR[4] = r11; _N_TR[5] = r21;
  _N_TR[6] = r02; _N_TR[7] = r12; _N_TR[8] = r22;
  return _TR_OUT;
}

function init() {
  if (initTried) return ready;
  initTried = true;
  if (!window.REAL_APT_SHADERS || !window.REAL_APT_SCENE) return false;
  try {
    canvas = document.createElement("canvas");
    hostCanvas = document.getElementById("c");
    applySize();
    // Perf Pass 1 (Fix 2): layer WebGL canvas directly beneath #c inside #wrap to eliminate per-frame GPU->2D blit
    try {
      const wrap = hostCanvas && hostCanvas.parentElement;
      if (wrap) {
        canvas.id = "glc";
        canvas.style.cssText = "position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;image-rendering:auto;z-index:0;display:none;";
        if (hostCanvas.style.position !== "relative") hostCanvas.style.position = "relative";
        if (hostCanvas.style.zIndex !== "1") hostCanvas.style.zIndex = "1";
        wrap.insertBefore(canvas, hostCanvas);
        glLayered = true;
        glVisible = false;
      }
    } catch (_) { glLayered = false; }
    resDirty = true;
    gl = canvas.getContext("webgl2", { antialias: true, alpha: false, depth: true, preserveDrawingBuffer: false });
    if (!gl) { console.warn("WebGL2 unavailable"); return false; }
    anisoExt = gl.getExtension("EXT_texture_filter_anisotropic");
    anisoMax = anisoExt ? gl.getParameter(anisoExt.MAX_TEXTURE_MAX_ANISOTROPY_EXT) : 0;

    const vs = compileShader(gl.VERTEX_SHADER, window.REAL_APT_SHADERS.VERT_SRC);
    // v128 WIP: Cat V2.4 fur/eye/eyelid shader (velvet fur, per-pixel eyes, blink lids, rainbow coat kept selectable)
    // v131cp14: FRAG_SRC is the interior source, so the V2.4 MAT 9 patch applies exactly as before.
    const SHD = window.REAL_APT_SHADERS;
    let catFragSrc = SHD.FRAG_INT_SRC || SHD.FRAG_SRC;
    if (window.CAT_SHADER_V2_4 && window.CAT_SHADER_V2_4.patchFragmentShader) {
      catFragSrc = window.CAT_SHADER_V2_4.patchFragmentShader(catFragSrc);
    }
    const fs = compileShader(gl.FRAGMENT_SHADER, catFragSrc);
    if (!vs || !fs) return false;
    // v131cp14: exterior program (MAT 8, 16-20 + MAT 10). Falls back to the interior source only if missing.
    // v131cp15: weather program for MAT 18 curtains + MAT 20 pane drops (FRAG_EXT_SRC no longer contains them).
    progWeather = null;
    locsWeather = {};
    let fsWeather = null;
    if (SHD.FRAG_WEATHER_SRC) {
      fsWeather = compileShader(gl.FRAGMENT_SHADER, SHD.FRAG_WEATHER_SRC);
      if (fsWeather) {
        const pw = gl.createProgram();
        gl.attachShader(pw, vs);
        gl.attachShader(pw, fsWeather);
        gl.linkProgram(pw);
        if (gl.getProgramParameter(pw, gl.LINK_STATUS)) progWeather = pw;
        else { console.warn("WebGL2 link error (weather), weather curtains/pane drops will be missing:", gl.getProgramInfoLog(pw)); gl.deleteProgram(pw); }
      }
    }
    const extFragSrc = SHD.FRAG_EXT_SRC || catFragSrc;
    const fsExt = (extFragSrc === catFragSrc) ? fs : compileShader(gl.FRAGMENT_SHADER, extFragSrc);
    if (!fsExt) return false;

    const linkProgram = (frag, label) => {
      const p = gl.createProgram();
      gl.attachShader(p, vs);
      gl.attachShader(p, frag);
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
        console.error("WebGL2 link error (" + label + "):", gl.getProgramInfoLog(p));
        return null;
      }
      return p;
    };
    progInt = linkProgram(fs, "interior");
    if (!progInt) return false;
    progExt = (fsExt === fs) ? progInt : linkProgram(fsExt, "exterior");
    if (!progExt) return false;
    if (SHD.FRAG_HALL_SRC) {
      const fsHall = compileShader(gl.FRAGMENT_SHADER, SHD.FRAG_HALL_SRC);
      if (fsHall) progHall = linkProgram(fsHall, "hallway");
    }
    prog = progInt;

    const uNames = [
      "uViewProj", "uModel", "uNormMat", "uCamPos", "uTime",
      "uLightMix", "uDayMix", "uDuskMix", "uPowerOn", "uDoorProg", "uCrtV", "uCrtH", "uCrtLine", "uCrtFlash", "uMonLed",
      "uRainMix", "uSnowMix", "uOverMix", "uStormMix", "uFogMix", "uWetness", "uWindStrength", "uLightning", "uLightningSeed", "uCatPos", "uBulbPos", "uSunDir", "uMoonDir", "uTexPainting", "uTexProps", "uTexCalendar", "uTexCorkboard", "uTexDoor", "uTexPlaque", "uTexStaticAlbedo", "uTexStaticNorm", "uStaticBakeReady", "uTexWoodBake", "uWoodBakeReady", "uTexNoise", "uNoiseTexReady",
      "uCarPaint", "uCarLightPos", "uCarLightDir", "uWheelDist", "uCoatMode", "uEyeTintOn", "uEyeLColor", "uEyeRColor", "uEyeGlow", "uEyeLPos", "uEyeRPos", "uCatRoot", "uCatYaw", "uPawHueShift", "uPawGradMode"
    ];
    for (const u of uNames) locsInt[u] = gl.getUniformLocation(progInt, u);
    for (const u of uNames) locsExt[u] = gl.getUniformLocation(progExt, u);
    if (progWeather) for (const u of uNames) locsWeather[u] = gl.getUniformLocation(progWeather, u);
    if (progHall) for (const u of uNames) locsHall[u] = gl.getUniformLocation(progHall, u);
    locs = locsInt;

    const S = window.REAL_APT_SCENE;
  glPerfStats.renderCount++;
    const staticData = S.buildStaticScene();
    const st = createStaticMesh(staticData);
    vaoStatic = st.vao; vboStatic = st.vbo; countStatic = st.count;
    if (staticData.ranges && staticData.ranges.length) {
      const PROP_SET = new Set(["calendarAlbum", "corkboard", "desk", "stool", "windowFrameB", "windowFrameA", "trimDoorframe", "canopy"]);
      const CULL_OK_SET = new Set(["calendarAlbum", "windowFrameB", "stool", "canopy"]);
      staticRanges = staticData.ranges.map((rg) => ({
        name: rg.name,
        start: rg.start,
        count: rg.count,
        aabb: rangeAABB(staticData, rg.start, rg.count),
        cullBack: CULL_OK_SET.has(rg.name),
      }));
      staticPropRanges = staticRanges.filter((rg) => PROP_SET.has(rg.name));
      staticShellRanges = staticRanges.filter((rg) => !PROP_SET.has(rg.name));
      // v131cp14: the "city" range is exterior (MAT 8/16/17) and is drawn with progExt.
      staticShellIntRanges = staticShellRanges.filter((rg) => rg.name !== "city");
      staticCityRanges = staticShellRanges.filter((rg) => rg.name === "city");
    } else {
      staticRanges = [{ name: "all", start: 0, count: countStatic, aabb: rangeAABB(staticData, 0, countStatic), cullBack: false }];
      staticPropRanges = [];
      staticShellRanges = staticRanges;
    }

    const dr = createStaticMesh(S.buildDoorMesh());
    vaoDoor = dr.vao; vboDoor = dr.vbo; countDoor = dr.count;
    if (S.buildHallwayScene) {
      const hw = S.buildHallwayScene();
      if (hw && hw.verts && hw.verts.length) {
        const hm = createStaticMesh(hw.verts);
        vaoHall = hm.vao; vboHall = hm.vbo;
        hallSections = hw.sections || [];
      }
    }
    if (S.buildDtbDoorLeafMesh) {
      const dl = S.buildDtbDoorLeafMesh();
      const dm = createStaticMesh(dl.verts);
      vaoDtbLeaf = dm.vao; vboDtbLeaf = dm.vbo; countDtbLeaf = dm.count; dtbLeafHinge = dl.hinge;
    }
    if (S.buildHallKnobMesh) {
      const km = createStaticMesh(S.buildHallKnobMesh());
      vaoHallKnob = km.vao; vboHallKnob = km.vbo; countHallKnob = km.count;
    }
    if (S.buildAlbumMesh) {
      const al = createStaticMesh(S.buildAlbumMesh());
      vaoAlbum = al.vao; vboAlbum = al.vbo; countAlbum = al.count;
    }

    const bm = createStaticMesh(S.buildSunbeamMesh());
    vaoBeams = bm.vao; vboBeams = bm.vbo; countBeams = bm.count;

    if (S.buildWeatherCurtainsMesh) {
      const wc = createStaticMesh(S.buildWeatherCurtainsMesh());
      vaoWeather = wc.vao; vboWeather = wc.vbo; countWeather = wc.count;
    }
    if (S.buildWindowGlassMesh) {
      const wg = createStaticMesh(S.buildWindowGlassMesh());
      vaoWindowGlass = wg.vao; vboWindowGlass = wg.vbo; countWindowGlass = wg.count;
    }

    if (S.buildStreetCarLocalMesh && (S.getFleetModelCount || S.getStreetCarCount)) {
      streetCarStatic.length = 0;
      streetCarLightStatic.length = 0;
      const nModels = S.getFleetModelCount ? S.getFleetModelCount() : S.getStreetCarCount();
      for (let i = 0; i < nModels; i++) {
        const sm = createStreetCarMesh(S.buildStreetCarLocalMesh(i));
        sm.sphere = boundsSphere(S.buildStreetCarLocalMesh(i), 16);
      streetCarStatic.push(sm);
        if (S.buildStreetCarLightLocalMesh) {
          streetCarLightStatic.push(createStaticMesh(S.buildStreetCarLightLocalMesh(i)));
        }
      }
      if (S.buildPoliceFlashMeshes) {
        const pf = S.buildPoliceFlashMeshes();
        policeFlashStatic = {
          red: createStaticMesh(pf.red),
          blue: createStaticMesh(pf.blue),
          redPool: createStaticMesh(pf.redPool),
          bluePool: createStaticMesh(pf.bluePool),
        };
      }
    }

    if (S.buildBusStopOpaqueMesh) busStopOpaqueStatic = createStaticMesh(S.buildBusStopOpaqueMesh());
    if (S.buildBusStopGlassMesh) busStopGlassStatic = createStaticMesh(S.buildBusStopGlassMesh());
    if (S.buildBusStopAdultsMesh) busStopAdultsStatic = createStaticMesh(S.buildBusStopAdultsMesh());

    if (S.buildLivingStreetMeshes) {
      const rawLS = S.buildLivingStreetMeshes();
      livingStreetStatic = {};
      for (const k of Object.keys(rawLS)) {
        livingStreetStatic[k] = createStaticMesh(rawLS[k]);
      livingStreetStatic[k].sphere = boundsSphere(rawLS[k], 13);
      livingStreetStatic[k].cullBack = CP8_CLOSED_OUTWARD.has(k);
      }
    }
    if (S.buildWindFlagMesh) {
      windFlagStatic = createStreetCarMesh(S.buildWindFlagMesh());
    }

    vaoDyn = gl.createVertexArray();
    vboDyn = gl.createBuffer();
    gl.bindVertexArray(vaoDyn);
    gl.bindBuffer(gl.ARRAY_BUFFER, vboDyn);
    setupAttribs();

    vaoPaint = gl.createVertexArray();
    vboPaint = gl.createBuffer();
    gl.bindVertexArray(vaoPaint);
    gl.bindBuffer(gl.ARRAY_BUFFER, vboPaint);
    setupAttribs();

    vaoPack = gl.createVertexArray();
    vboPack = gl.createBuffer();
    gl.bindVertexArray(vaoPack);
    gl.bindBuffer(gl.ARRAY_BUFFER, vboPack);
    setupAttribs();

    vaoCat = gl.createVertexArray();
    vboCat = gl.createBuffer();
    gl.bindVertexArray(vaoCat);
    gl.bindBuffer(gl.ARRAY_BUFFER, vboCat);
    setupAttribs();
    gl.bindVertexArray(null);

    texPainting = createCanvasTex(S.makePaintingCanvas());
    texProps = createCanvasTex(S.makePropsAtlas());
    texCalendar = pendingCalCanvas ? createCanvasTex(pendingCalCanvas) : createPlaceholderTex();
    texCorkboard = S.makeCorkboardCanvas ? createCanvasTex(S.makeCorkboardCanvas()) : createPlaceholderTex();
    texDoor = S.makeDoorCanvas ? createCanvasTex(S.makeDoorCanvas()) : createPlaceholderTex();
    texPlaque = S.makePlayPlaqueCanvas ? createCanvasTex(S.makePlayPlaqueCanvas()) : createPlaceholderTex();
    bakeStaticSurfaces();
    bakeWoodTextures();
    createNoiseLutTex();

    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.disable(gl.CULL_FACE);

    ready = true;
    return true;
  } catch (err) {
    console.error("WebGL2 init failed:", err);
    return false;
  }
}

// v130 Cherry-Pick #3: strict window-only culling for street cars.
// Window views always see the street. Room view draws cars only if the +X window opening could be
// inside the horizontal view frustum (half-FOV 36 deg + 4 deg margin). Every other view
// (pcZoom, corkboard, calendar, packZoom, albumZoom, ...) skips cars entirely.
const _CAR_VIS_HALF = (40 * Math.PI) / 180;
const _CAR_VIS_COS = Math.cos(_CAR_VIS_HALF);
const _CAR_VIS_WIN_Z = [2.40, 3.24, 4.08];
function streetCarsVisible(viewName, cam) {
  if (viewName === "window" || viewName === "windowClose") return true;
  if (viewName !== "room" || !cam) return false;
  const fx = Math.sin(cam.yaw), fz = Math.cos(cam.yaw);
  for (let k = 0; k < 3; k++) {
    const dx = 2.05 - cam.x;
    const dz = _CAR_VIS_WIN_Z[k] - cam.z;
    const len = Math.sqrt(dx * dx + dz * dz);
    if (len < 1e-4) return true;
    if ((fx * dx + fz * dz) / len >= _CAR_VIS_COS) return true;
  }
  return false;
}

function render(params) {
  if (!ready && !init()) return null;
  // Pass 14: resize only when the target actually changes (dirty flag or host backing changed)
  perfTick();
  const hk = hostCanvas ? (hostCanvas.width + "x" + hostCanvas.height) : "";
  if (hk !== lastHostKey) { lastHostKey = hk; resDirty = true; }
  if (resDirty) applySize();
  const { cam, now, lightMix, dayMix, duskMix, powerOn, doorProg, rainMix, cordJig, showBulb, cat, sunDir } = params;
  const snowMix = params.snowMix || 0, overMix = params.overMix || 0, stormMix = params.stormMix || 0, fogMix = params.fogMix || 0;
  const wetness = params.wetness || 0, lightning = params.lightning || 0, lightningSeed = params.lightningSeed || 0;
  const S = window.REAL_APT_SCENE;

  gl.viewport(0, 0, RW, RH);
  gl.clearColor(0.03, 0.025, 0.02, 1.0);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

  const windStrength = Math.max(0.05, Math.min(1.0, (rainMix || 0) * 0.48 + (stormMix || 0) * 1.0));
  // v131cp14: start every frame on the interior program.
  prog = progInt;
  locs = locsInt;
  progSwitchesLastFrame = 0;
  gl.useProgram(progInt);
  // 0. Update street car poses & upload uCarLightPos[6] / uCarLightDir[6] ONCE before static street + cars (0 extra draw calls)
  const streetCarsVisNow = streetCarStatic.length > 0 && S.updateStreetCarPoses && streetCarsVisible(params.view, cam);
  const nStreetCarsNow = streetCarsVisNow ? S.updateStreetCarPoses(now) : 0;
  const streetLightVisNow = Math.max(1.0 - dayMix, Math.max(stormMix * 0.45, fogMix * 0.35));
  carLightPosBuf.fill(0);
  carLightDirBuf.fill(0);
  if (streetCarsVisNow && streetLightVisNow > 0.02 && nStreetCarsNow > 0) {
    const cands = [];
    for (let i = 0; i < nStreetCarsNow; i++) {
      const pz = S.getStreetCarPoseZ(i);
      const distWin = Math.abs(pz - 3.0);
      if (distWin > 32.0) continue;
      const px = S.getStreetCarPoseX(i);
      const yaw = S.getStreetCarPoseYaw(i);
      const mIdx = S.getStreetCarModelIdx ? S.getStreetCarModelIdx(i) : i;
      const b = S.getFleetLightBounds ? S.getFleetLightBounds(mIdx) : null;
      const fLen = b ? b.frontFaceZ : 1.8;
      const rLen = b ? -b.rearFaceZ : 1.8;
      const hw = b ? b.halfW : 0.72;
      cands.push({ dist: distWin, x: px, z: pz, fx: Math.sin(yaw), fz: Math.cos(yaw), fLen, rLen, hw });
    }
    cands.sort((a, b) => a.dist - b.dist);
    const nUpload = Math.min(6, cands.length);
    for (let k = 0; k < nUpload; k++) {
      const c = cands[k];
      const o = k * 4;
      carLightPosBuf[o]     = c.x;
      carLightPosBuf[o + 1] = -2.65;
      carLightPosBuf[o + 2] = c.z;
      carLightPosBuf[o + 3] = c.fLen;
      carLightDirBuf[o]     = c.fx;
      carLightDirBuf[o + 1] = c.rLen;
      carLightDirBuf[o + 2] = c.fz;
      carLightDirBuf[o + 3] = c.hw;
    }
  }

  // v131cp14: upload per-frame uniforms/samplers to whichever program is currently bound (null locations skipped by WebGL).
  const vp = buildViewProj(cam);
  const uploadFrameUniforms = () => {
    gl.uniformMatrix4fv(locs.uViewProj, false, vp);
    gl.uniform3f(locs.uCamPos, cam.x, cam.y, cam.z);
    gl.uniform1f(locs.uTime, now * 0.001);
    gl.uniform1f(locs.uLightMix, lightMix);
    gl.uniform1f(locs.uDayMix, dayMix);
    if (locs.uCarPaint) gl.uniform3f(locs.uCarPaint, 1.0, 1.0, 1.0);
    gl.uniform1f(locs.uDuskMix, duskMix);
    gl.uniform1f(locs.uPowerOn, typeof powerOn === "number" ? powerOn : (powerOn ? 1.0 : 0.0));
    {
      const mf = (window.REAL_APT && REAL_APT.monitorFx) ? REAL_APT.monitorFx() : null;
      if (locs.uCrtV) gl.uniform1f(locs.uCrtV, mf ? mf.v : 1.0);
      if (locs.uCrtH) gl.uniform1f(locs.uCrtH, mf ? mf.h : 1.0);
      if (locs.uCrtLine) gl.uniform1f(locs.uCrtLine, mf ? mf.line : 0.0);
      if (locs.uCrtFlash) gl.uniform1f(locs.uCrtFlash, mf ? mf.flash : 0.0);
      if (locs.uMonLed) gl.uniform1f(locs.uMonLed, mf ? mf.led : (powerOn ? 1.0 : 0.0));
    }
    gl.uniform1f(locs.uDoorProg, doorProg);
    gl.uniform1f(locs.uRainMix, rainMix);
    if (locs.uSnowMix) gl.uniform1f(locs.uSnowMix, snowMix);
    if (locs.uOverMix) gl.uniform1f(locs.uOverMix, overMix);
    if (locs.uStormMix) gl.uniform1f(locs.uStormMix, stormMix);
    if (locs.uFogMix) gl.uniform1f(locs.uFogMix, fogMix);
    if (locs.uWetness) gl.uniform1f(locs.uWetness, wetness);
    if (locs.uWindStrength) gl.uniform1f(locs.uWindStrength, windStrength);
    if (typeof window !== "undefined" && window.__WIND_PREVIEW_SEC != null) {
      gl.uniform1f(locs.uTime, Number(window.__WIND_PREVIEW_SEC));
    }
    if (locs.uLightning) gl.uniform1f(locs.uLightning, lightning);
    if (locs.uLightningSeed) gl.uniform1f(locs.uLightningSeed, lightningSeed);
    gl.uniform3f(locs.uCatPos, cat.x, cat.y, cat.z);
    gl.uniform3f(locs.uBulbPos, S.BULB.x, S.BULB.y, S.BULB.z);
    const sd = sunDir || [0.80, 0.58, -0.14];
    gl.uniform3f(locs.uSunDir, sd[0], sd[1], sd[2]);
    if (locs.uMoonDir) { const md = params.moonDir || [0.76, 0.56, -0.18]; gl.uniform3f(locs.uMoonDir, md[0], md[1], md[2]); }

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texPainting);
    gl.uniform1i(locs.uTexPainting, 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, texProps);
    gl.uniform1i(locs.uTexProps, 1);

    if (texCalendar) {
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, texCalendar);
      gl.uniform1i(locs.uTexCalendar, 2);
    }

    if (texCorkboard) {
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, texCorkboard);
      gl.uniform1i(locs.uTexCorkboard, 3);
    }

    if (texDoor) {
      gl.activeTexture(gl.TEXTURE4);
      gl.bindTexture(gl.TEXTURE_2D, texDoor);
      gl.uniform1i(locs.uTexDoor, 4);
    }
    if (texPlaque) {
      gl.activeTexture(gl.TEXTURE5);
      gl.bindTexture(gl.TEXTURE_2D, texPlaque);
      gl.uniform1i(locs.uTexPlaque, 5);
    }
    if (staticBakeReady && texStaticAlbedo && texStaticNorm) {
      gl.activeTexture(gl.TEXTURE6);
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, texStaticAlbedo);
      if (locs.uTexStaticAlbedo) gl.uniform1i(locs.uTexStaticAlbedo, 6);
      gl.activeTexture(gl.TEXTURE7);
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, texStaticNorm);
      if (locs.uTexStaticNorm) gl.uniform1i(locs.uTexStaticNorm, 7);
      if (locs.uStaticBakeReady) gl.uniform1f(locs.uStaticBakeReady, 1.0);
    } else {
      if (locs.uTexStaticAlbedo) gl.uniform1i(locs.uTexStaticAlbedo, 6);
      if (locs.uTexStaticNorm) gl.uniform1i(locs.uTexStaticNorm, 7);
      if (locs.uStaticBakeReady) gl.uniform1f(locs.uStaticBakeReady, 0.0);
    }
    if (woodBakeReady && texWoodBake) {
      gl.activeTexture(gl.TEXTURE8);
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, texWoodBake);
      if (locs.uTexWoodBake) gl.uniform1i(locs.uTexWoodBake, 8);
      if (locs.uWoodBakeReady) gl.uniform1f(locs.uWoodBakeReady, 1.0);
    } else {
      if (locs.uTexWoodBake) gl.uniform1i(locs.uTexWoodBake, 8);
      if (locs.uWoodBakeReady) gl.uniform1f(locs.uWoodBakeReady, 0.0);
    }
    if (noiseTexReady && texNoise) {
      gl.activeTexture(gl.TEXTURE9);
      gl.bindTexture(gl.TEXTURE_2D, texNoise);
      if (locs.uTexNoise) gl.uniform1i(locs.uTexNoise, 9);
      if (locs.uNoiseTexReady) gl.uniform1f(locs.uNoiseTexReady, 1.0);
    } else {
      if (locs.uTexNoise) gl.uniform1i(locs.uTexNoise, 9);
      if (locs.uNoiseTexReady) gl.uniform1f(locs.uNoiseTexReady, 0.0);
    }

    gl.disable(gl.BLEND);
    gl.depthMask(true);

    if (locs.uCarLightPos) gl.uniform4fv(locs.uCarLightPos, carLightPosBuf);
    if (locs.uCarLightDir) gl.uniform4fv(locs.uCarLightDir, carLightDirBuf);
  };
  uploadFrameUniforms();

  // v131cp11 Hardware Early-Z Opaque Order:
  //   1. Dynamic foreground props (packs [CULL], album [CULL], cat, door, painting, bulb+cord)
  //   2. Static interior props (calendar/shelf/table [CULL], corkboard, desk, stool [CULL], windowFrameB [CULL], trim, canopy [CULL])
  //   3. Static room enclosure shell + hallway + city (Early-Z rejects hidden wall/floor pixels!)
  const inHallway = params.view === "hallway";
  const doorClosed = !(doorProg > 0.001);
  const aptDoorPortalVis = aabbInFrustum(vp, [-0.62, -0.05, 5.35, 0.62, 2.28, 5.60]);
  const wantAptDraw = !inHallway || (!doorClosed && cam.z < 10.4 && aptDoorPortalVis);
  const winOpenVis = wantAptDraw && !inHallway && windowOpeningVisible(vp);
  cullStats.staticTrisDrawn = 0;
  cullStats.staticTrisTotal = countStatic / 3;
  cullStats.staticDraws = 0;
  cullStats.hallDrawnSections = [];
  cullStats.hallCulledSections = [];
  cullStats.hallDraws = 0;
  cullStats.hallTris = 0;
  cullStats.aptDrawn = wantAptDraw;
  cullStats.cityDrawn = winOpenVis;

  const drawHallwaySections = () => {
    if (!vaoHall || !hallSections.length || !progHall) return;
    const pvs = S.getVisibleHallSections ? S.getVisibleHallSections(cam.x, cam.z, inHallway, doorProg) : [];
    if (!pvs.length) {
      for (let i = 0; i < hallSections.length; i++) cullStats.hallCulledSections.push(hallSections[i].name);
      return;
    }
    const pvsSet = new Set(pvs);
    const prevProg = prog, prevLocs = locs;
    prog = progHall; locs = locsHall;
    gl.useProgram(progHall);
    progSwitchesLastFrame++;
    if (locs.uViewProj) gl.uniformMatrix4fv(locs.uViewProj, false, vp);
    if (locs.uModel) gl.uniformMatrix4fv(locs.uModel, false, ID_M);
    if (locs.uNormMat) gl.uniformMatrix3fv(locs.uNormMat, false, ID_N);
    if (locs.uCamPos) gl.uniform3f(locs.uCamPos, cam.x, cam.y, cam.z);
    if (locs.uTime) gl.uniform1f(locs.uTime, now * 0.001);
    if (locs.uDayMix) gl.uniform1f(locs.uDayMix, dayMix);
    if (locs.uDuskMix) gl.uniform1f(locs.uDuskMix, duskMix);
    if (locs.uPowerOn) gl.uniform1f(locs.uPowerOn, params.elecOn != null ? params.elecOn : 1.0);
    if (locs.uRainMix) gl.uniform1f(locs.uRainMix, rainMix);
    if (locs.uSnowMix) gl.uniform1f(locs.uSnowMix, snowMix);
    if (locs.uFogMix) gl.uniform1f(locs.uFogMix, fogMix);
    if (locs.uStormMix) gl.uniform1f(locs.uStormMix, stormMix);
    if (locs.uLightning) gl.uniform1f(locs.uLightning, lightning);
    if (locs.uLightningSeed) gl.uniform1f(locs.uLightningSeed, lightningSeed);
    const hSun = params.sunDir || sunDir;
    const hMoon = params.moonDir || [0.76, 0.56, -0.18];
    if (locs.uSunDir) gl.uniform3f(locs.uSunDir, hSun[0], hSun[1], hSun[2]);
    if (locs.uMoonDir) gl.uniform3f(locs.uMoonDir, hMoon[0], hMoon[1], hMoon[2]);
    if (texPlaque && locs.uTexPlaque) {
      gl.activeTexture(gl.TEXTURE5);
      gl.bindTexture(gl.TEXTURE_2D, texPlaque);
      gl.uniform1i(locs.uTexPlaque, 5);
    }
    gl.bindVertexArray(vaoHall);
    for (let i = 0; i < hallSections.length; i++) {
      const sec = hallSections[i];
      if (!pvsSet.has(sec.name) || !aabbInFrustum(vp, sec.aabb)) {
        cullStats.hallCulledSections.push(sec.name);
        continue;
      }
      gl.drawArrays(gl.TRIANGLES, sec.start, sec.count);
      cullStats.hallDrawnSections.push(sec.name);
      cullStats.hallDraws++;
      cullStats.hallTris += sec.count / 3;
    }
    // cp51: door_dtb leaf swings open into the dark room beyond (driven by js/apt/dtb-door-launch.js)
    if (vaoDtbLeaf && countDtbLeaf > 0 && dtbLeafHinge && cullStats.hallDrawnSections.includes("hall_west")) {
      const dp = Math.max(0, Math.min(1, params.dtbDoorProg || 0));
      const ang = dp * 1.35;
      const hg = dtbLeafHinge, cy = Math.cos(ang), sy = Math.sin(ang);
      const lTr = buildTransform(hg[0] - (cy * hg[0] + sy * hg[2]), 0, hg[2] - (-sy * hg[0] + cy * hg[2]), ang, 0, 0, 1.0);
      if (locs.uModel) gl.uniformMatrix4fv(locs.uModel, false, lTr.M);
      if (locs.uNormMat) gl.uniformMatrix3fv(locs.uNormMat, false, lTr.N);
      gl.bindVertexArray(vaoDtbLeaf);
      gl.drawArrays(gl.TRIANGLES, 0, countDtbLeaf);
      if (locs.uModel) gl.uniformMatrix4fv(locs.uModel, false, ID_M);
      if (locs.uNormMat) gl.uniformMatrix3fv(locs.uNormMat, false, ID_N);
    }
    if (params.hallRattle && vaoHallKnob && countHallKnob > 0) {
      const hr = params.hallRattle;
      const kTr = buildTransform(hr.x, hr.y, hr.z, hr.yaw || 0, hr.pitch || 0, hr.roll || 0, 1.0);
      if (locs.uModel) gl.uniformMatrix4fv(locs.uModel, false, kTr.M);
      if (locs.uNormMat) gl.uniformMatrix3fv(locs.uNormMat, false, kTr.N);
      gl.bindVertexArray(vaoHallKnob);
      gl.drawArrays(gl.TRIANGLES, 0, countHallKnob);
      if (locs.uModel) gl.uniformMatrix4fv(locs.uModel, false, ID_M);
      if (locs.uNormMat) gl.uniformMatrix3fv(locs.uNormMat, false, ID_N);
    }
    prog = prevProg; locs = prevLocs;
    gl.useProgram(prevProg);
  };

  // Standing Rule fast path: when in hallway and apartment is not visible through an open door,
  // skip ALL apartment & street draws completely (0 apartment draws, 0 city/car/ped draws).
  if (inHallway && !wantAptDraw) {
    drawHallwaySections();
    // Draw the apartment door leaf itself only if entry corridor is drawn and door is in view
    if (cullStats.hallDrawnSections.includes("hall_entry") && aabbInFrustum(vp, [-0.85, -0.05, 5.15, 0.85, 2.35, 7.15])) {
      const swingAngle = -doorProg * 1.48;
      const dTr = buildTransform(-0.55, 0, S.ZB + 0.02, swingAngle, 0, 0, 1);
      gl.uniformMatrix4fv(locs.uModel, false, dTr.M);
      gl.uniformMatrix3fv(locs.uNormMat, false, dTr.N);
      gl.bindVertexArray(vaoDoor);
      gl.drawArrays(gl.TRIANGLES, 0, countDoor);
    }
    gl.bindVertexArray(null);
    return canvas;
  }

  const drawStaticRangeList = (list) => {
    if (!list || !list.length) return;
    gl.uniformMatrix4fv(locs.uModel, false, ID_M);
    gl.uniformMatrix3fv(locs.uNormMat, false, ID_N);
    gl.bindVertexArray(vaoStatic);
    let runStart = -1, runCount = 0, runCull = false;
    const flushRun = () => {
      if (runCount > 0) {
        if (runCull) { gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); }
        gl.drawArrays(gl.TRIANGLES, runStart, runCount);
        if (runCull) gl.disable(gl.CULL_FACE);
        cullStats.staticDraws++;
        cullStats.staticTrisDrawn += runCount / 3;
      }
      runStart = -1; runCount = 0; runCull = false;
    };
    for (let ri = 0; ri < list.length; ri++) {
      const rg = list[ri];
      let show = true;
      if (rg.name === "hallway" && doorClosed) show = false;
      else if (rg.name === "city" && !winOpenVis) show = false;
      else if (!aabbInFrustum(vp, rg.aabb)) show = false;
      if (!show) { flushRun(); continue; }
      const cb = !!rg.cullBack;
      if (runStart < 0) { runStart = rg.start; runCount = rg.count; runCull = cb; }
      else if (rg.start === runStart + runCount && cb === runCull) runCount += rg.count;
      else { flushRun(); runStart = rg.start; runCount = rg.count; runCull = cb; }
    }
    flushRun();
  };

  // 1a. Dynamic sealed pack stack (verified 100% outward-CCW -> CULL_FACE)
  if (S.buildPackStackMesh) {
    const pn = Math.max(0, Math.min(9, (params.packCount | 0)));
    if (pn !== lastPackN) {
      const pkData = S.buildPackStackMesh(pn);
      lastPackN = pn;
      packCountV = pkData.length / 13;
      gl.bindVertexArray(vaoPack);
      gl.bindBuffer(gl.ARRAY_BUFFER, vboPack);
      if (pkData.byteLength <= packCap) gl.bufferSubData(gl.ARRAY_BUFFER, 0, pkData);
      else { gl.bufferData(gl.ARRAY_BUFFER, pkData, gl.DYNAMIC_DRAW); packCap = pkData.byteLength; }
    }
    if (packCountV > 0 && aabbInFrustum(vp, [-1.95, 0.45, 4.05, -1.20, 1.05, 4.85])) {
      gl.uniformMatrix4fv(locs.uModel, false, ID_M);
      gl.uniformMatrix3fv(locs.uNormMat, false, ID_N);
      gl.bindVertexArray(vaoPack);
      gl.enable(gl.CULL_FACE);
      gl.cullFace(gl.BACK);
      gl.drawArrays(gl.TRIANGLES, 0, packCountV);
      gl.disable(gl.CULL_FACE);
    }
  }

  // 1b. Dynamic 3D Card Album (verified 100% outward-CCW -> CULL_FACE)
  if (vaoAlbum && countAlbum > 0 && params.albumPose && sphereInFrustum(vp, params.albumPose.x, params.albumPose.y, params.albumPose.z, 0.55)) {
    const ap = params.albumPose;
    const alTr = buildInspectTransform(ap.x, ap.y, ap.z, ap.yaw, ap.pitch, ap.roll, _ZERO_COM);
    gl.uniformMatrix4fv(locs.uModel, false, alTr.M);
    gl.uniformMatrix3fv(locs.uNormMat, false, alTr.N);
    gl.bindVertexArray(vaoAlbum);
    gl.enable(gl.CULL_FACE);
    gl.cullFace(gl.BACK);
    gl.drawArrays(gl.TRIANGLES, 0, countAlbum);
    gl.disable(gl.CULL_FACE);
  }

  // 1c. 3D Procedural-Fur Cat
  if (!isCatInFrustum(vp, cat)) {
    glPerfStats.catSkipCount++;
  } else {
    const catData = S.buildCatMesh(cat, now);
    const catYOff = S.getCatYOffset ? S.getCatYOffset() : 0;
    const catSpin = (cat.y > 0.35 && cat.st === "air") ? (cat.spin || 0) * Math.min(1, (cat.y - 0.35) / 0.35) : 0;
    const inspecting = (cat.inspectBlend || 0) > 0.001;
    const catTr = inspecting
      ? buildInspectTransform(cat.x, cat.y + catYOff, cat.z, (cat.yaw || 0) + (cat.inspectYaw || 0), cat.inspectPitch || 0, cat.inspectRoll || 0, _INS_COM)
      : buildTransform(cat.x, cat.y + catYOff, cat.z, cat.yaw, 0, catSpin, 1);
    gl.uniformMatrix4fv(locs.uModel, false, catTr.M);
    gl.uniformMatrix3fv(locs.uNormMat, false, catTr.N);
    const coat = S.getCatCoat ? S.getCatCoat() : null;
    if (coat && locs.uCoatMode) {
      gl.uniform1f(locs.uCoatMode, coat.mode);
      gl.uniform1f(locs.uEyeTintOn, coat.tintOn);
      gl.uniform3f(locs.uEyeLColor, coat.eyeL[0], coat.eyeL[1], coat.eyeL[2]);
      gl.uniform3f(locs.uEyeRColor, coat.eyeR[0], coat.eyeR[1], coat.eyeR[2]);
      gl.uniform1f(locs.uEyeGlow, coat.glow);
      gl.uniform3f(locs.uEyeLPos, 0.0245, 0.2505, 0.2285);
      gl.uniform3f(locs.uEyeRPos, -0.0245, 0.2505, 0.2285);
      gl.uniform1f(locs.uPawHueShift, coat.pawHueShift);
      gl.uniform1f(locs.uPawGradMode, coat.pawGradMode);
      const M = catTr.M, cc = inspecting ? _INS_COM : _ZERO_COM;
      gl.uniform3f(locs.uCatRoot, M[0]*cc[0] + M[4]*cc[1] + M[8]*cc[2] + M[12], M[1]*cc[0] + M[5]*cc[1] + M[9]*cc[2] + M[13], M[2]*cc[0] + M[6]*cc[1] + M[10]*cc[2] + M[14]);
      gl.uniform1f(locs.uCatYaw, Math.atan2(M[8], M[0]));
    }
    gl.bindVertexArray(vaoCat);
    const curVer = S.getCatMeshVersion ? S.getCatMeshVersion() : -1;
    if (curVer < 0 || curVer !== lastCatVer || catData.byteLength > catCap) {
      gl.bindBuffer(gl.ARRAY_BUFFER, vboCat);
      if (catData.byteLength <= catCap) {
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, catData);
      } else {
        gl.bufferData(gl.ARRAY_BUFFER, catData, gl.DYNAMIC_DRAW);
        catCap = catData.byteLength;
      }
      lastCatVer = curVer;
      catVertCount = catData.length / 13;
      glPerfStats.catUploadCount++;
    } else {
      glPerfStats.catSkinSkipCount++;
    }
    if (catVertCount > 0) {
      gl.drawArrays(gl.TRIANGLES, 0, catVertCount);
      glPerfStats.catDrawCount++;
    }
  }

  // 1d. Swinging 3D PLAY Door
  const swingAngle = -doorProg * 1.48;
  const dTr = buildTransform(-0.55, 0, S.ZB + 0.02, swingAngle, 0, 0, 1);
  gl.uniformMatrix4fv(locs.uModel, false, dTr.M);
  gl.uniformMatrix3fv(locs.uNormMat, false, dTr.N);
  gl.bindVertexArray(vaoDoor);
  if (aabbInFrustum(vp, [-0.85, -0.05, 5.15, 0.85, 2.35, 7.15])) gl.drawArrays(gl.TRIANGLES, 0, countDoor);

  // 1e. Dynamic 3D Crooked Painting + Protruding Nail + Floating/Held 3D Claw Hammer
  if (S.buildPaintingMiniGameMesh && vaoPaint) {
    const ps = params.paintState || null;
    const pKey = ps
      ? [Math.round((ps.tiltDeg||0)*20), Math.round((ps.nudgeZ||0)*1000), Math.round((ps.nailDepth||0)*200), ps.hammerShow?1:0, ps.hammerHeld?1:0, Math.round((ps.hammerSwing||0)*100), Math.round((ps.sparkMix||0)*50), Math.round((ps.glintMix||0)*40), Math.round((ps.bobPhase||0)*12), ps.locked?1:0].join("|")
      : "default";
    if (pKey !== lastPaintKey) {
      const pData = S.buildPaintingMiniGameMesh(ps);
      lastPaintKey = pKey;
      paintCount = pData.length / 13;
      if (pData.length > 0) {
        gl.bindVertexArray(vaoPaint);
        gl.bindBuffer(gl.ARRAY_BUFFER, vboPaint);
        if (pData.byteLength <= paintCap) {
          gl.bufferSubData(gl.ARRAY_BUFFER, 0, pData);
        } else {
          gl.bufferData(gl.ARRAY_BUFFER, pData, gl.DYNAMIC_DRAW);
          paintCap = pData.byteLength;
        }
      }
    }
    if (paintCount > 0 && aabbInFrustum(vp, [-2.25, 1.15, 2.30, -1.70, 2.80, 3.80])) {
      gl.uniformMatrix4fv(locs.uModel, false, ID_M);
      gl.uniformMatrix3fv(locs.uNormMat, false, ID_N);
      gl.bindVertexArray(vaoPaint);
      gl.drawArrays(gl.TRIANGLES, 0, paintCount);
    }
  }

  // 1f. Dynamic Bulb + Pull-Cord
  const effJig = Math.abs(cordJig) < 1e-4 ? 0 : cordJig;
  if (showBulb !== lastDynShow || effJig !== lastDynJig) {
    const dynData = S.buildBulbAndSunbeams(effJig, showBulb);
    lastDynShow = showBulb;
    lastDynJig = effJig;
    dynCount = dynData.length / 13;
    if (dynData.length > 0) {
      gl.bindVertexArray(vaoDyn);
      gl.bindBuffer(gl.ARRAY_BUFFER, vboDyn);
      if (dynData.byteLength <= dynCap) {
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, dynData);
      } else {
        gl.bufferData(gl.ARRAY_BUFFER, dynData, gl.DYNAMIC_DRAW);
        dynCap = dynData.byteLength;
      }
    }
  }
  if (dynCount > 0 && aabbInFrustum(vp, [-0.25, 1.70, 2.50, 0.25, 2.45, 3.00])) {
    gl.uniformMatrix4fv(locs.uModel, false, ID_M);
    gl.uniformMatrix3fv(locs.uNormMat, false, ID_N);
    gl.bindVertexArray(vaoDyn);
    gl.drawArrays(gl.TRIANGLES, 0, dynCount);
  }

  // 2. Static Interior Props (front of walls/floor for Hardware Early-Z)
  if (staticPropRanges && staticPropRanges.length) {
    drawStaticRangeList(staticPropRanges);
  }

  // 3. Static Room Shell (walls, floor, ceiling, hallway, city) — Early-Z rejects pixels behind props
  if (staticShellIntRanges && staticShellIntRanges.length) {
    drawStaticRangeList(staticShellIntRanges);
  } else if (staticShellRanges && staticShellRanges.length) {
    drawStaticRangeList(staticShellRanges.filter((rg) => rg.name !== "city"));
  } else if (staticRanges && staticRanges.length) {
    drawStaticRangeList(staticRanges);
  } else {
    gl.uniformMatrix4fv(locs.uModel, false, ID_M);
    gl.uniformMatrix3fv(locs.uNormMat, false, ID_N);
    gl.bindVertexArray(vaoStatic);
    gl.drawArrays(gl.TRIANGLES, 0, countStatic);
    cullStats.staticDraws = 1;
    cullStats.staticTrisDrawn = countStatic / 3;
  }

  // Hallway sections visible through the open apartment door (or while transitioning through doorway)
  if (inHallway || !doorClosed) {
    drawHallwaySections();
  }

  // v131cp14: switch ONCE to the exterior program for the city range + every street/vehicle/weather/glass pass.
  // Also switch when streetCarsVisible is true but the opening test is false, so no exterior mesh is ever
  // shaded by the interior program. Sunbeams (MAT 10, 0.5 < w <= 1.5) are included in progExt, so no switch back.
  const extPassNow = winOpenVis || streetCarsVisible(params.view, cam);
  if (extPassNow && progExt && progExt !== progInt) {
    prog = progExt;
    locs = locsExt;
    gl.useProgram(progExt);
    progSwitchesLastFrame++;
    uploadFrameUniforms();
    if (locs.uCarLightPos) gl.uniform4fv(locs.uCarLightPos, carLightPosBuf);
    if (locs.uCarLightDir) gl.uniform4fv(locs.uCarLightDir, carLightDirBuf);
  }
  if (staticCityRanges && staticCityRanges.length) {
    drawStaticRangeList(staticCityRanges);
  }

  // 4a-cars. v130 Cherry-Pick #3: original lightweight street cars from static VBOs, moved by uModel,
  // drawn ONLY when the camera can see out the +X window (strict window-only culling).
  streetCarDrawCallsLastFrame = 0;
  if (streetCarsVisNow && nStreetCarsNow > 0) {
    const nCars = nStreetCarsNow;
    cullStats.carDrawn = 0; cullStats.carCulled = 0;
    for (let i = 0; i < nCars; i++) {
      const mIdx = S.getStreetCarModelIdx ? S.getStreetCarModelIdx(i) : i;
      const sm = streetCarStatic[mIdx];
      if (!sm || sm.count <= 0) continue;
      const pz = S.getStreetCarPoseZ(i);
      const sph = sm.sphere;
      if (!streetSphereVisible(vp, cam, S.getStreetCarPoseX(i) + (sph ? sph.cx : 0), sph ? sph.cy : -1.6, pz + (sph ? sph.cz : 0), sph ? sph.R : 3.2)) { cullStats.carCulled++; streetCarZLastFrame[i] = pz; continue; }
      cullStats.carDrawn++;
      const tr = buildTransform(S.getStreetCarPoseX(i), 0, pz, S.getStreetCarPoseYaw(i), 0, 0, 1);
      gl.uniformMatrix4fv(locs.uModel, false, tr.M);
      gl.uniformMatrix3fv(locs.uNormMat, false, tr.N);
      if (locs.uCarPaint && S.getStreetCarPaintR) {
        gl.uniform3f(locs.uCarPaint, S.getStreetCarPaintR(i), S.getStreetCarPaintG(i), S.getStreetCarPaintB(i));
      }
      if (locs.uWheelDist) gl.uniform1f(locs.uWheelDist, S.getStreetCarWheelDist ? S.getStreetCarWheelDist(i) : 0);
      gl.bindVertexArray(sm.vao);
      gl.drawArrays(gl.TRIANGLES, 0, sm.count);
      streetCarDrawCallsLastFrame++;
      streetCarZLastFrame[i] = pz;
    }
    // v130cp8: police lightbar strobe overlays (draw only the active bank; zero CPU mesh work)
    if (policeFlashStatic && S.getStreetCarPoliceFlash) {
      if (locs.uWheelDist) gl.uniform1f(locs.uWheelDist, 0.0);
      for (let i = 0; i < nCars; i++) {
        const ph = S.getStreetCarPoliceFlash(i, now);
        if (!ph) continue;
        const mIdxP = S.getStreetCarModelIdx ? S.getStreetCarModelIdx(i) : i;
        const sphP = streetCarStatic[mIdxP] && streetCarStatic[mIdxP].sphere;
        if (!streetSphereVisible(vp, cam, S.getStreetCarPoseX(i) + (sphP ? sphP.cx : 0), sphP ? sphP.cy : -1.6, S.getStreetCarPoseZ(i) + (sphP ? sphP.cz : 0), sphP ? sphP.R : 3.2)) continue;
        const fm = ph === 1 ? policeFlashStatic.red : policeFlashStatic.blue;
        if (!fm || fm.count <= 0) continue;
        const tr = buildTransform(S.getStreetCarPoseX(i), 0, S.getStreetCarPoseZ(i), S.getStreetCarPoseYaw(i), 0, 0, 1);
        gl.uniformMatrix4fv(locs.uModel, false, tr.M);
        gl.uniformMatrix3fv(locs.uNormMat, false, tr.N);
        gl.bindVertexArray(fm.vao);
        gl.drawArrays(gl.TRIANGLES, 0, fm.count);
        streetCarDrawCallsLastFrame++;
      }
    }
    if (locs.uCarPaint) gl.uniform3f(locs.uCarPaint, 1.0, 1.0, 1.0);
    if (locs.uWheelDist) gl.uniform1f(locs.uWheelDist, 0.0);
    gl.uniformMatrix4fv(locs.uModel, false, ID_M);
    gl.uniformMatrix3fv(locs.uNormMat, false, ID_N);
  }

  // 4a-wind-flag. Wind-Reactive NYC Storefront Flag (1 draw call, GPU vertex-shader wave, window-culled)
  if (windFlagStatic && windFlagStatic.count > 0 && streetCarsVisible(params.view, cam) && aabbInFrustum(vp, [12.2, -1.6, 5.5, 13.9, -0.2, 7.5]) && sphereThroughWindow(cam, 13.04, -0.9, 6.47, 1.3)) {
    gl.uniformMatrix4fv(locs.uModel, false, ID_M);
    gl.uniformMatrix3fv(locs.uNormMat, false, ID_N);
    if (locs.uWheelDist) gl.uniform1f(locs.uWheelDist, 0.0);
    gl.bindVertexArray(windFlagStatic.vao);
    gl.drawArrays(gl.TRIANGLES, 0, windFlagStatic.count);
  }

  // 4a-events. Living Street Event Director + Wind Litter & Umbrellas (shared static VBOs, zero per-frame rebuilds, strict window cull)
  if (livingStreetStatic && S.evaluateLivingStreetFrame && streetCarsVisible(params.view, cam)) {
    const lsFrame = S.evaluateLivingStreetFrame(now, windStrength, params.weather);
    let lsDraws = 0;
    if (lsFrame) {
      const drawPart = (mesh, tx, ty, tz, yaw, pitch, roll, sx, sy, sz, col) => {
        if (!mesh || mesh.count <= 0) return;
        const tr = buildPartMatrix(tx, ty, tz, yaw, pitch, roll, sx, sy, sz);
        gl.uniformMatrix4fv(locs.uModel, false, tr.M);
        gl.uniformMatrix3fv(locs.uNormMat, false, tr.N);
        if (locs.uCarPaint && col) gl.uniform3f(locs.uCarPaint, col[0], col[1], col[2]);
        gl.bindVertexArray(mesh.vao);
        if (mesh.cullBack) {
          gl.enable(gl.CULL_FACE);
          gl.cullFace(gl.BACK);
          gl.frontFace(gl.CCW);
          cullStats.backfaceDraws++;
        }
        gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
        if (mesh.cullBack) gl.disable(gl.CULL_FACE);
        lsDraws++;
      };

      for (let i = 0; i < lsFrame.cars.length; i++) {
        const ec = lsFrame.cars[i];
        const sm = streetCarStatic[ec.modelIdx];
        if (!sm || sm.count <= 0) continue;
        const sphE = sm.sphere;
        if (!streetSphereVisible(vp, cam, ec.x + (sphE ? sphE.cx : 0), sphE ? sphE.cy : -1.6, ec.z + (sphE ? sphE.cz : 0), sphE ? sphE.R : 3.4)) { cullStats.carCulled++; continue; }
        const tr = buildTransform(ec.x, 0, ec.z, ec.yaw, 0, 0, 1); // live fleet scale (1.15) is baked into the mesh
        gl.uniformMatrix4fv(locs.uModel, false, tr.M);
        gl.uniformMatrix3fv(locs.uNormMat, false, tr.N);
        if (locs.uCarPaint && ec.paint) gl.uniform3f(locs.uCarPaint, ec.paint[0], ec.paint[1], ec.paint[2]);
        gl.bindVertexArray(sm.vao);
        gl.drawArrays(gl.TRIANGLES, 0, sm.count);
        lsDraws++;
      }

      // Helper: distal joint end of a -Y limb segment of length L rotated by Ry(yaw)*Rx(pitch)*Rz(roll)
      const limbEnd = (tx, ty, tz, yaw, pitch, roll, L) => {
        const cy = Math.cos(yaw || 0), sy = Math.sin(yaw || 0);
        const cp = Math.cos(pitch || 0), sp = Math.sin(pitch || 0);
        const cr = Math.cos(roll || 0), sr = Math.sin(roll || 0);
        const r01 = -cy * sr + sy * sp * cr;
        const r11 =  cp * cr;
        const r21 =  sy * sr + cy * sp * cr;
        return [tx - L * r01, ty - L * r11, tz - L * r21];
      };

      cullStats.pedDrawn = 0; cullStats.pedCulled = 0;
      for (let i = 0; i < lsFrame.peds.length; i++) {
        const p = lsFrame.peds[i];
        if (!streetSphereVisible(vp, cam, p.x, (p.y || -2.65) + 0.95, p.z, 1.85)) { cullStats.pedCulled++; continue; }
        cullStats.pedDrawn++;
        const PS = 0.8988; // pedH 1.62*PS = 1.456 m = 0.80 * live doorH (1.82 m)
        const bt = p.bodyType || "male_normal";
        const isHeavy = (bt === "male_heavy" || bt === "female_heavy");
        const isFem   = (bt === "female_normal" || bt === "female_heavy" || bt === "female_busty" || bt === "female_curvy_hip");
        const shX = bt === "male_heavy" ? 0.214 : bt === "female_heavy" ? 0.184 : bt === "female_busty" ? 0.154 : bt === "female_curvy_hip" ? 0.152 : isFem ? 0.156 : 0.182;
        const hpX = bt === "male_heavy" ? 0.114 : bt === "female_heavy" ? 0.112 : bt === "female_curvy_hip" ? 0.102 : isFem ? 0.088 : 0.092;
        const limbW = isHeavy ? 1.14 : isFem ? 0.88 : 1.0;
        const thighW = limbW;

        const cy = Math.cos(p.yaw), sy = Math.sin(p.yaw);
        const bob = Math.abs(Math.sin(p.walkPhase)) * 0.03 * (p.walkAmp > 0 ? 1 : 0);
        const hipY = p.y + 0.78 * PS + bob;
        const legSwing = Math.sin(p.walkPhase) * p.walkAmp;
        const armSwing = -legSwing * 0.75;
        const bPitch = p.pitch || 0, bRoll = p.roll || 0;
        const rotBody = (lx0, ly0, lz0) => {
          if (!p.blownAway) {
            return [p.x + lx0 * cy + lz0 * sy, hipY + ly0, p.z - lx0 * sy + lz0 * cy];
          }
          const cr = Math.cos(bRoll), sr = Math.sin(bRoll);
          const x1 = lx0 * cr - ly0 * sr, y1 = lx0 * sr + ly0 * cr, z1 = lz0;
          const cp = Math.cos(bPitch), sp = Math.sin(bPitch);
          const y2 = y1 * cp - z1 * sp, z2 = y1 * sp + z1 * cp;
          return [p.x + x1 * cy + z2 * sy, hipY + y2, p.z - x1 * sy + z2 * cy];
        };

        // 1) Sculpted Body-Type Torso + Optional Scarf & Bag
        const torsoMesh = bt === "female_normal"    ? livingStreetStatic.pedTorsoFemaleNormal
                        : bt === "male_heavy"       ? livingStreetStatic.pedTorsoMaleHeavy
                        : bt === "female_heavy"     ? livingStreetStatic.pedTorsoFemaleHeavy
                        : bt === "female_busty"     ? livingStreetStatic.pedTorsoFemaleBusty
                        : bt === "female_curvy_hip" ? livingStreetStatic.pedTorsoFemaleCurvyHip
                        : livingStreetStatic.pedTorsoMaleNormal;
        drawPart(torsoMesh, p.x, hipY, p.z, p.yaw, bPitch, bRoll, PS, PS, PS, p.shirt);
        const skinV = bt === "female_normal"    ? livingStreetStatic.pedSkinVFemaleNormal
                    : bt === "female_heavy"     ? livingStreetStatic.pedSkinVFemaleHeavy
                    : bt === "female_busty"     ? livingStreetStatic.pedSkinVFemaleBusty
                    : bt === "female_curvy_hip" ? livingStreetStatic.pedSkinVFemaleCurvyHip
                    : null;
        if (skinV) drawPart(skinV, p.x, hipY, p.z, p.yaw, bPitch, bRoll, PS, PS, PS, [0.95, 0.94, 0.92]);
        if (p.scarf) {
          drawPart(livingStreetStatic.pedScarf, p.x, hipY, p.z, p.yaw, bPitch, bRoll, PS, PS, PS, p.scarf);
        }
        if (p.bag === "backpack") {
          drawPart(livingStreetStatic.pedBackpack, p.x, hipY, p.z, p.yaw, bPitch, bRoll, PS * (isHeavy ? 1.12 : 1.0), PS, PS * (isHeavy ? 1.12 : 1.0), p.bagCol || [0.22, 0.28, 0.42]);
        } else if (p.bag === "messenger") {
          drawPart(livingStreetStatic.pedMessenger, p.x, hipY, p.z, p.yaw, bPitch, bRoll, PS * (isHeavy ? 1.12 : 1.0), PS, PS, p.bagCol || [0.46, 0.28, 0.16]);
        }

        // 2) Beveled Head + Hairstyle/Headwear + Optional Glasses
        let hdX = p.x, hdZ = p.z, hdY = hipY + 0.54 * PS;
        if (p.blownAway) {
          [hdX, hdY, hdZ] = rotBody(0, 0.54 * PS, 0);
        } else if (bPitch) {
          const hOff = 0.54 * PS;
          hdY = hipY + hOff * Math.cos(bPitch);
          hdX = p.x + hOff * Math.sin(bPitch) * sy;
          hdZ = p.z + hOff * Math.sin(bPitch) * cy;
        }
        const hPitch = p.blownAway ? bPitch : 0;
        drawPart(bt === "male_heavy" ? livingStreetStatic.pedHeadHeavy : livingStreetStatic.pedHead, hdX, hdY, hdZ, p.yaw, hPitch, bRoll, PS, PS, PS, p.skin);
        const hairMesh = p.hairStyle === "bun"      ? livingStreetStatic.pedHairBun
                       : p.hairStyle === "ponytail" ? livingStreetStatic.pedHairPonytail
                       : p.hairStyle === "beanie"   ? livingStreetStatic.pedHatBeanie
                       : p.hairStyle === "cap"      ? livingStreetStatic.pedHatCap
                       : livingStreetStatic.pedHairCrop;
        const hairScale = bt === "male_heavy" ? 1.16 : 1.0;
        drawPart(hairMesh, hdX, hdY, hdZ, p.yaw, hPitch, bRoll, PS * hairScale, PS * (bt === "male_heavy" ? 1.04 : 1.0), PS * hairScale, p.hair);
        if (p.glasses) {
          drawPart(livingStreetStatic.pedGlasses, hdX, hdY, hdZ, p.yaw, hPitch, bRoll, PS, PS, PS, [1, 1, 1]);
        }
        if (bt === "male_heavy") drawPart(livingStreetStatic.pedFaceEyesHeavy, hdX, hdY, hdZ, p.yaw, hPitch, bRoll, PS, PS, PS, [1, 1, 1]);
        else drawPart(livingStreetStatic.pedFaceEyes, hdX, hdY, hdZ + (p.glasses ? 0.014 * PS : 0), p.yaw, hPitch, bRoll, PS, PS, PS, [1, 1, 1]);
        if (bt === "male_heavy") drawPart(livingStreetStatic.pedFaceMouthHeavy, hdX, hdY, hdZ, p.yaw, hPitch, bRoll, PS, PS, PS, [1, 1, 1]);
        else drawPart(livingStreetStatic.pedFaceMouth, hdX, hdY, hdZ, p.yaw, hPitch, bRoll, PS, PS, PS, [1, 1, 1]);
        if (bt === "male_heavy") drawPart(livingStreetStatic.pedBrowsHeavy, hdX, hdY, hdZ, p.yaw, hPitch, bRoll, PS, PS, PS, [0.18, 0.11, 0.07]);
        else if (!p.glasses) drawPart(livingStreetStatic.pedBrows, hdX, hdY, hdZ, p.yaw, hPitch, bRoll, PS, PS, PS, p.hair);

        // 3) Two-Segment Articulated Legs (Thigh -> Natural Knee Bend -> Calf + Sculpted Shoes)
        const [l1x, l1y, l1z] = rotBody(-hpX * PS, 0, 0);
        const [l2x, l2y, l2z] = rotBody( hpX * PS, 0, 0);
        const baseLegPitch = p.blownAway ? bPitch : 0;
        const l1Pitch = baseLegPitch + legSwing;
        const l2Pitch = baseLegPitch - legSwing;
        const k1Bend = p.walkAmp > 0 ? Math.max(0.06, 0.36 * Math.max(0, Math.cos(p.walkPhase)) + 0.22 * Math.max(0, legSwing)) : 0.04;
        const k2Bend = p.walkAmp > 0 ? Math.max(0.06, 0.36 * Math.max(0, -Math.cos(p.walkPhase)) + 0.22 * Math.max(0, -legSwing)) : 0.04;
        drawPart(livingStreetStatic.pedLegUpper, l1x, l1y, l1z, p.yaw, l1Pitch, bRoll, PS * thighW, PS, PS * thighW, p.pants);
        const [k1x, k1y, k1z] = limbEnd(l1x, l1y, l1z, p.yaw, l1Pitch, bRoll, 0.37 * PS);
        drawPart(livingStreetStatic.pedLegLower, k1x, k1y, k1z, p.yaw, l1Pitch + k1Bend, bRoll, PS * limbW, PS, PS * limbW, p.pants);
        const shoeMesh = bt === "male_normal" ? livingStreetStatic.shoeLoafer
                       : bt === "male_heavy" ? livingStreetStatic.shoeSneaker
                       : bt === "female_normal" ? livingStreetStatic.shoeFlat
                       : bt === "female_busty" ? livingStreetStatic.shoeFemSneaker
                       : livingStreetStatic.shoeBoot;
        drawPart(shoeMesh, k1x, k1y, k1z, p.yaw, l1Pitch + k1Bend, bRoll, PS * limbW, PS, PS * limbW, [1, 1, 1]);

        drawPart(livingStreetStatic.pedLegUpper, l2x, l2y, l2z, p.yaw, l2Pitch, bRoll, PS * thighW, PS, PS * thighW, p.pants);
        const [k2x, k2y, k2z] = limbEnd(l2x, l2y, l2z, p.yaw, l2Pitch, bRoll, 0.37 * PS);
        drawPart(livingStreetStatic.pedLegLower, k2x, k2y, k2z, p.yaw, l2Pitch + k2Bend, bRoll, PS * limbW, PS, PS * limbW, p.pants);
        drawPart(shoeMesh, k2x, k2y, k2z, p.yaw, l2Pitch + k2Bend, bRoll, PS * limbW, PS, PS * limbW, [1, 1, 1]);

        // 4) Two-Segment Articulated Arms (Upper Arm -> Natural Elbow Bend -> Forearm + Skin Hand)
        const [a1x, a1y, a1z] = rotBody(-shX * PS, 0.466 * PS, 0);
        const [a2x, a2y, a2z] = rotBody( shX * PS, 0.466 * PS, 0);
        let rPitch = (p.blownAway ? bPitch * 0.45 : 0) + (p.armRPitch || 0) + (p.armRPitch ? 0 : armSwing);
        let lPitch = (p.blownAway ? bPitch * 0.45 : 0) + (p.armLPitch || 0) + (p.armLPitch ? 0 : -armSwing);
        let rRoll  = (p.armRRoll || 0) + bRoll;
        let lRoll  = (p.armLRoll || 0) + bRoll;
        let rElbow = p.armRElbow != null ? p.armRElbow : (p.walkAmp > 0 ? (-0.28 - 0.16 * Math.max(0, -armSwing)) : -0.18);
        let lElbow = p.armLElbow != null ? p.armLElbow : (p.walkAmp > 0 ? (-0.28 - 0.16 * Math.max(0,  armSwing)) : -0.18);
        const wantsCoffee = p.propL === "coffee" || p.propR === "coffee";
        const wantsPizza = p.propL === "pizza" || p.propR === "pizza";
        const wantsPhone = p.propR === "phone" || p.propL === "phone";
        if (!p.blownAway) {
          if (p.propL === "coffee") { lPitch = -0.38; lElbow = -1.48; lRoll = -0.28; }
          if (p.propR === "coffee") { rPitch = -0.38; rElbow = -1.48; rRoll = 0.28; }
          if (wantsPizza) {
            rPitch = -0.55; lPitch = -0.55;
            rElbow = -0.95; lElbow = -0.95;
            rRoll = 0.04; lRoll = -0.04;
          }
          if (p.briefcase && !p.propR) { rPitch = -0.22; rElbow = -0.28; }
          if (p.propL === "tote") { lPitch = 0.0; lElbow = -0.12; }
          if (p.propR === "tote") { rPitch = 0.0; rElbow = -0.12; }
          if (p.propR === "phone") { rPitch = -0.55; rElbow = -0.95; }
          if (p.propL === "phone") { lPitch = -0.55; lElbow = -0.95; }
        }

        drawPart(livingStreetStatic.pedArmUpper, a1x, a1y, a1z, p.yaw, rPitch, rRoll, PS * limbW, PS, PS * limbW, p.shirt);
        const [e1x, e1y, e1z] = limbEnd(a1x, a1y, a1z, p.yaw, rPitch, rRoll, 0.26 * PS);
        drawPart(livingStreetStatic.pedArmLower, e1x, e1y, e1z, p.yaw, rPitch + rElbow, rRoll, PS * limbW, PS, PS * limbW, p.shirt);
        const [h1x, h1y, h1z] = limbEnd(e1x, e1y, e1z, p.yaw, rPitch + rElbow, rRoll, 0.20 * PS);
        if (p.propR !== "coffee" && !wantsPizza && !(p.briefcase && !p.propR)) drawPart(livingStreetStatic.pedHand, h1x, h1y, h1z, p.yaw, rPitch + rElbow, rRoll, PS, PS, PS, p.skin);
        if (wantsPizza) drawPart(livingStreetStatic.pizzaPalm, h1x, h1y, h1z, p.yaw, 0, 0, PS, PS, PS, p.skin);

        drawPart(livingStreetStatic.pedArmUpper, a2x, a2y, a2z, p.yaw, lPitch, lRoll, PS * limbW, PS, PS * limbW, p.shirt);
        const [e2x, e2y, e2z] = limbEnd(a2x, a2y, a2z, p.yaw, lPitch, lRoll, 0.26 * PS);
        drawPart(livingStreetStatic.pedArmLower, e2x, e2y, e2z, p.yaw, lPitch + lElbow, lRoll, PS * limbW, PS, PS * limbW, p.shirt);
        const [h2x, h2y, h2z] = limbEnd(e2x, e2y, e2z, p.yaw, lPitch + lElbow, lRoll, 0.20 * PS);
        if (p.propL !== "coffee" && !wantsPizza) drawPart(livingStreetStatic.pedHand, h2x, h2y, h2z, p.yaw, lPitch + lElbow, lRoll, PS, PS, PS, p.skin);
        if (wantsPizza) drawPart(livingStreetStatic.pizzaPalm, h2x, h2y, h2z, p.yaw, 0, 0, PS, PS, PS, p.skin);

        // 5) Sculpted Handheld Props attached to exact hand positions
        const drawHeldProp = (kind, hx, hy, hz, col) => {
          if (!kind) return;
          if (kind === "briefcase") {
            const bx = hx - 0.02 * PS * cy, by = hy + 0.01 * PS, bz = hz + 0.03 * PS * cy;
            drawPart(livingStreetStatic.pedBrief, bx, by, bz, p.yaw, 0, 0, PS, PS, PS, col || [0.48, 0.26, 0.12]);
            drawPart(livingStreetStatic.briefGrip, bx, by, bz, p.yaw, 0, 0, PS, PS, PS, p.skin);
          } else if (kind === "coffee") {
            const cxp = hx - 0.046 * PS * cy;
            const czp = hz + 0.046 * PS * sy;
            const cyp = hy - 0.030 * PS;
            drawPart(livingStreetStatic.propCoffee, cxp, cyp, czp, p.yaw, 0, 0, PS * 1.05, PS * 1.05, PS * 1.05, [1, 1, 1]);
            drawPart(livingStreetStatic.coffeeGrip, cxp, cyp, czp, p.yaw, 0, 0, PS * 1.05, PS * 1.05, PS * 1.05, p.skin);
          } else if (kind === "tote") {
            drawPart(livingStreetStatic.propTote, hx, hy - 0.045 * PS, hz - 0.022 * PS * cy, p.yaw, 0, 0, PS, PS, PS, col || [0.84, 0.76, 0.60]);
          } else if (kind === "phone") {
            drawPart(livingStreetStatic.propPhone, hx + 0.01 * PS * sy, hy + 0.01 * PS, hz + 0.045 * PS * cy, p.yaw, -0.35, 0, PS * 1.15, PS * 1.15, PS * 1.15, [1, 1, 1]);
          } else if (kind === "pizza") {
            const mx = (h1x + h2x) * 0.5;
            const my = (h1y + h2y) * 0.5 + 0.052 * PS;
            const mz = (h1z + h2z) * 0.5 + 0.01 * PS * cy;
            drawPart(livingStreetStatic.propPizza, mx, my, mz, p.yaw, 0, 0, PS * 0.92, PS * 0.92, PS * 0.92, [1, 1, 1]);
          } else if (kind === "suitcase") {
            drawPart(livingStreetStatic.propSuitcase, hx, hy - 0.02 * PS, hz, p.yaw, 0.42, 0, PS * 1.02, PS * 1.02, PS * 1.02, col || [0.56, 0.16, 0.18]);
          }
        };
        if (p.briefcase && !p.propR) drawHeldProp("briefcase", h1x, h1y, h1z, [0.48, 0.26, 0.12]);
        if (p.propR) drawHeldProp(p.propR, h1x, h1y, h1z, p.propRCol);
        if (p.propL) drawHeldProp(p.propL, h2x, h2y, h2z, p.propLCol);

        const umbWx = String(params.weather || "").toLowerCase();
        if (p.umbrella && (umbWx === "rain" || umbWx === "rainy" || umbWx === "drizzle" || umbWx === "storm" || umbWx === "thunder" || umbWx === "thunderstorm")) {
          const umbMesh = p.umbrella.inverted ? livingStreetStatic.umbrellaInverted : livingStreetStatic.umbrellaNormal;
          if (p.blownAway) {
            const [ux, uy, uz] = rotBody(-0.18 * PS, 0.78 * PS, 0.22 * PS);
            drawPart(umbMesh, ux, uy, uz, p.yaw, bPitch + 0.22, bRoll * 0.7, PS * 1.05, PS * 1.05, PS * 1.05, p.umbrella.col);
          } else {
            drawPart(umbMesh, h1x, h1y + 0.02 * PS, h1z, p.yaw, (p.pitch || 0) + 0.10 * windStrength, 0.06 * Math.sin(p.walkPhase), PS * 1.08, PS * 1.08, PS * 1.08, p.umbrella.col);
          }
        }
      }

      if (lsFrame.litter && lsFrame.litter.length) {
        for (let i = 0; i < lsFrame.litter.length; i++) {
          const lt = lsFrame.litter[i];
          const mesh = lt.kind === "paper" ? livingStreetStatic.litterPaper
                     : lt.kind === "bag"   ? livingStreetStatic.litterBag
                     : livingStreetStatic.litterCup;
          drawPart(mesh, lt.x, lt.y, lt.z, lt.yaw, lt.pitch, lt.roll, lt.scale, lt.scale, lt.scale, [1, 1, 1]);
        }
      }

      for (let i = 0; i < lsFrame.dogs.length; i++) {
        const d = lsFrame.dogs[i];
        if (!streetSphereVisible(vp, cam, d.x, (d.y || -2.65) + 0.35, d.z, 1.15)) continue;
        const DS = 0.7963; // dogH 0.64*DS = 0.510 m = 0.28 * live doorH (1.82 m)
        const cy = Math.cos(d.yaw), sy = Math.sin(d.yaw);
        const bodyY = d.y + 0.26 * DS;
        drawPart(livingStreetStatic.dogBody, d.x, bodyY, d.z, d.yaw, 0, 0, DS, DS, DS, d.fur);
        drawPart(livingStreetStatic.dogHead, d.x + 0.28 * DS * sy, bodyY + 0.28 * DS, d.z + 0.28 * DS * cy, d.yaw, 0, 0, DS, DS, DS, d.ear);
        const trot = Math.sin(d.trotPhase) * 0.50;
        const legOffs = [[-0.08 * DS, 0.17 * DS, trot], [0.08 * DS, 0.17 * DS, -trot], [-0.08 * DS, -0.17 * DS, -trot], [0.08 * DS, -0.17 * DS, trot]];
        for (const [ox, oz, sw] of legOffs) {
          const wx = d.x + ox * cy + oz * sy;
          const wz = d.z - ox * sy + oz * cy;
          drawPart(livingStreetStatic.dogLeg, wx, bodyY + 0.02, wz, d.yaw, sw, 0, DS, DS, DS, d.fur);
        }
        drawPart(livingStreetStatic.dogTail, d.x - 0.23 * DS * sy, bodyY + 0.16 * DS, d.z - 0.23 * DS * cy, d.yaw + d.tailWag, 0, 0, DS, DS, DS, d.ear);
        if (d.leashFrom && d.leashTo) {
          const fx = d.leashFrom[0], fy = d.leashFrom[1], fz = d.leashFrom[2];
          const tx = d.leashTo[0] - fx, ty = d.leashTo[1] - fy, tz = d.leashTo[2] - fz;
          const len = Math.sqrt(tx * tx + ty * ty + tz * tz);
          if (len > 0.02) {
            const lyaw = Math.atan2(tx, tz);
            const horiz = Math.sqrt(tx * tx + tz * tz);
            const lpitch = -Math.atan2(ty, horiz);
            drawPart(livingStreetStatic.leash, fx, fy, fz, lyaw, lpitch, 0, 1, 1, len, [0.95, 0.18, 0.14]);
          }
        }
      }

      for (let i = 0; i < lsFrame.smokes.length; i++) {
        const sm = lsFrame.smokes[i];
        drawPart(livingStreetStatic.smoke, sm.x, sm.y, sm.z, sm.rot, sm.rot * 0.5, 0, sm.scale, sm.scale * 0.85, sm.scale, sm.col);
      }

      if (lsFrame.hoods) {
        for (let i = 0; i < lsFrame.hoods.length; i++) {
          const hd = lsFrame.hoods[i];
          if (!hd || hd.open < 0.02) continue;
          const ang = hd.open * (42 * Math.PI / 180);
          // Engine bay cover (car-local, yaw matches the breakdown car)
          if (livingStreetStatic.engineBay) drawPart(livingStreetStatic.engineBay, hd.x, 0, hd.z, hd.yaw, 0, 0, 1, 1, 1, [1, 1, 1]);
          // Hinge at the cowl: local z = +0.552, y = -1.868. yaw PI maps local +Z to world -Z.
          const cy = Math.cos(hd.yaw), sy = Math.sin(hd.yaw);
          const hingeZ = hd.z + 0.552 * cy;
          const hingeX = hd.x + 0.552 * sy;
          const hingeY = -1.868 + 0.020;
          if (livingStreetStatic.hoodPanel) drawPart(livingStreetStatic.hoodPanel, hingeX, hingeY, hingeZ, hd.yaw, -ang, 0, 1, 1, 1, hd.paint || [0.24, 0.38, 0.58]);
        }
      }

      // v130cp22: taxi rear curbside door (hinged at the B-pillar) + dark cabin recess
      if (lsFrame.taxiDoors) {
        for (let i = 0; i < lsFrame.taxiDoors.length; i++) {
          const td = lsFrame.taxiDoors[i];
          if (!td) continue;
          const dcy = Math.cos(td.yaw), dsy = Math.sin(td.yaw);
          if (td.open > 0.015 && livingStreetStatic.taxiCabin) {
            drawPart(livingStreetStatic.taxiCabin, td.x, 0, td.z, td.yaw, 0, 0, 1, 1, 1, [1, 1, 1]);
          }
          // Hinge: car-local (-0.631, -0.046) on the curb side (local -X), B-pillar front edge of the rear door.
          const hlx = -0.631, hlz = -0.046;
          const hingeX = td.x + hlx * dcy + hlz * dsy;
          const hingeZ = td.z - hlx * dsy + hlz * dcy;
          const ang = td.open * (68 * Math.PI / 180);
          if (livingStreetStatic.taxiDoor) drawPart(livingStreetStatic.taxiDoor, hingeX, 0, hingeZ, td.yaw + ang, 0, 0, 1, 1, 1, [1, 1, 1]);
        }
      }

      for (let i = 0; i < lsFrame.hazards.length; i++) {
        const hz = lsFrame.hazards[i];
        drawPart(livingStreetStatic.hazard, hz.x, hz.y, hz.z, 0, 0, 0, 1, 1, 1, [1, 1, 1]);
      }

      if (locs.uCarPaint) gl.uniform3f(locs.uCarPaint, 1.0, 1.0, 1.0);
      gl.uniformMatrix4fv(locs.uModel, false, ID_M);
      gl.uniformMatrix3fv(locs.uNormMat, false, ID_N);
    }
    if (S.LivingStreetDirector) S.LivingStreetDirector._setDrawCalls(lsDraws);
  } else if (S.LivingStreetDirector) {
    S.LivingStreetDirector._setDrawCalls(0);
  }

  // Compact 2-Person NYC Bus Stop Shelter (static VBOs, strictly window-culled)
  if (busStopOpaqueStatic && streetCarsVisible(params.view, cam) && aabbInFrustum(vp, [11.4, -2.7, 9.5, 12.9, -0.05, 12.5]) && sphereThroughWindow(cam, 12.13, -1.37, 11.0, 1.8)) {
    gl.uniformMatrix4fv(locs.uModel, false, ID_M);
    gl.uniformMatrix3fv(locs.uNormMat, false, ID_N);
    gl.bindVertexArray(busStopOpaqueStatic.vao);
    gl.drawArrays(gl.TRIANGLES, 0, busStopOpaqueStatic.count);
    if (busStopAdultsStatic && window.__BUSSTOP_SHOW_ADULTS) {
      gl.bindVertexArray(busStopAdultsStatic.vao);
      gl.drawArrays(gl.TRIANGLES, 0, busStopAdultsStatic.count);
    }
    if (busStopGlassStatic) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      gl.bindVertexArray(busStopGlassStatic.vao);
      gl.drawArrays(gl.TRIANGLES, 0, busStopGlassStatic.count);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    }
  }

  // YDTB-304: entity-anchored muffled street drive-by audio (runs every frame; silences itself off-scene).
  if (S.updateStreetTrafficAudio) {
    const streetLiveNow = streetCarStatic.length > 0 && streetCarsVisible(params.view, cam);
    S.updateStreetTrafficAudio(now, params.view, streetLiveNow);
  }

  // 4a-lights. v130 Cherry-Pick 3: night-only headlight cones + red taillight ground glow.
  // Same strict window-only culling as the cars. uNight = 1 - dayMix.
  streetCarLightDrawCallsLastFrame = 0;
  const streetNightAmt = 1.0 - dayMix;
  if (streetCarLightStatic.length > 0 && (streetNightAmt > 0.05 || policeFlashStatic) && S.updateStreetCarPoses && streetCarsVisible(params.view, cam)) {
    const nLights = S.getStreetCarCount ? S.getStreetCarCount() : streetCarLightStatic.length;
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    gl.depthMask(false);
    for (let i = 0; i < nLights; i++) {
      const mIdx = S.getStreetCarModelIdx ? S.getStreetCarModelIdx(i) : i;
      const lm = streetCarLightStatic[mIdx];
      if (!lm || lm.count <= 0 || streetNightAmt <= 0.05) continue;
      const sphL = streetCarStatic[mIdx] && streetCarStatic[mIdx].sphere;
      if (!streetSphereVisible(vp, cam, S.getStreetCarPoseX(i) + (sphL ? sphL.cx : 0), sphL ? sphL.cy : -1.6, S.getStreetCarPoseZ(i) + (sphL ? sphL.cz : 0), (sphL ? sphL.R : 3.2) + 1.4)) continue;
      const tr = buildTransform(S.getStreetCarPoseX(i), 0, S.getStreetCarPoseZ(i), S.getStreetCarPoseYaw(i), 0, 0, 1);
      gl.uniformMatrix4fv(locs.uModel, false, tr.M);
      gl.uniformMatrix3fv(locs.uNormMat, false, tr.N);
      gl.bindVertexArray(lm.vao);
      gl.drawArrays(gl.TRIANGLES, 0, lm.count);
      streetCarLightDrawCallsLastFrame++;
    }
    // v130cp8: alternating red/blue police ground glow pools synced to the active strobe bank
    if (policeFlashStatic && S.getStreetCarPoliceFlash) {
      for (let i = 0; i < nLights; i++) {
        const ph = S.getStreetCarPoliceFlash(i, now);
        if (!ph) continue;
        const pm = ph === 1 ? policeFlashStatic.redPool : policeFlashStatic.bluePool;
        if (!pm || pm.count <= 0) continue;
        const mIdxG = S.getStreetCarModelIdx ? S.getStreetCarModelIdx(i) : i;
        const sphG = streetCarStatic[mIdxG] && streetCarStatic[mIdxG].sphere;
        if (!streetSphereVisible(vp, cam, S.getStreetCarPoseX(i) + (sphG ? sphG.cx : 0), sphG ? sphG.cy : -1.6, S.getStreetCarPoseZ(i) + (sphG ? sphG.cz : 0), (sphG ? sphG.R : 3.2) + 1.6)) continue;
        const tr = buildTransform(S.getStreetCarPoseX(i), 0, S.getStreetCarPoseZ(i), S.getStreetCarPoseYaw(i), 0, 0, 1);
        gl.uniformMatrix4fv(locs.uModel, false, tr.M);
        gl.uniformMatrix3fv(locs.uNormMat, false, tr.N);
        gl.bindVertexArray(pm.vao);
        gl.drawArrays(gl.TRIANGLES, 0, pm.count);
        streetCarLightDrawCallsLastFrame++;
      }
    }
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.uniformMatrix4fv(locs.uModel, false, ID_M);
    gl.uniformMatrix3fv(locs.uNormMat, false, ID_N);
  }

  // v131cp15: MAT 18 curtains + MAT 20 pane drops are shaded by the lean weather program.
  const weatherCurtainsNow = !!(vaoWeather && countWeather > 0 && winOpenVis && (rainMix > 0.05 || snowMix > 0.05 || stormMix > 0.05 || fogMix > 0.05));
  const windowGlassNow = !!(vaoWindowGlass && countWindowGlass > 0 && winOpenVis && (wetness > 0.01 || rainMix > 0.05 || stormMix > 0.05));
  const useWeatherProg = !!(progWeather && prog === progExt && (weatherCurtainsNow || windowGlassNow));
  if (useWeatherProg) {
    prog = progWeather;
    locs = locsWeather;
    gl.useProgram(progWeather);
    progSwitchesLastFrame++;
    uploadFrameUniforms();
  }

  // 4b. Pass 21 + v130 Pass 3: True 3D Multi-Depth Outdoor Rain, Snow, Storm & Rolling Fog Curtains (MAT 18)
  if (weatherCurtainsNow) {
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    gl.uniformMatrix4fv(locs.uModel, false, ID_M);
    gl.uniformMatrix3fv(locs.uNormMat, false, ID_N);
    gl.bindVertexArray(vaoWeather);
    gl.drawArrays(gl.TRIANGLES, 0, countWeather);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
  }

  // 4c. Window Glass Pane Raindrops & Gravity Rivulets (MAT 20, 1 draw call = 8 tris, strictly clipped inside 4 panes)
  if (windowGlassNow) {
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    gl.uniformMatrix4fv(locs.uModel, false, ID_M);
    gl.uniformMatrix3fv(locs.uNormMat, false, ID_N);
    gl.bindVertexArray(vaoWindowGlass);
    gl.drawArrays(gl.TRIANGLES, 0, countWindowGlass);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
  }

  // v131cp15: back to the exterior program for the sunbeam shafts (MAT 10 lives in progExt).
  if (useWeatherProg) {
    prog = progExt;
    locs = locsExt;
    gl.useProgram(progExt);
    progSwitchesLastFrame++;
    uploadFrameUniforms();
  }

  // 5. Volumetric Sunbeam Shafts
  // Pass 17: zero sunbeam shafts during rain / snow / overcast (or night)
  if (dayMix > 0.28 && rainMix < 0.5 && snowMix < 0.5 && stormMix < 0.5 && fogMix < 0.5 && overMix < 0.5 && aabbInFrustum(vp, [-0.30, 0.05, 2.30, 2.15, 2.45, 4.55])) {
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    gl.depthMask(false);
    gl.uniformMatrix4fv(locs.uModel, false, ID_M);
    gl.uniformMatrix3fv(locs.uNormMat, false, ID_N);
    gl.bindVertexArray(vaoBeams);
    gl.drawArrays(gl.TRIANGLES, 0, countBeams);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
  }

  gl.bindVertexArray(null);
  return canvas;
}

function updateCalendarTexture(cv) {
  if (!cv) return;
  pendingCalCanvas = cv;
  if (!ready || !gl) return;
  if (!texCalendar) {
    texCalendar = createCanvasTex(cv);
    return;
  }
  gl.bindTexture(gl.TEXTURE_2D, texCalendar);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  applyAniso();
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
}

function updateCorkboardTexture(cv) {
  if (!cv || !ready || !gl) return;
  if (!texCorkboard) {
    texCorkboard = createCanvasTex(cv);
    return;
  }
  gl.bindTexture(gl.TEXTURE_2D, texCorkboard);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  applyAniso();
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
}

function prepareExternal() {
  if (!ready && !init()) return null;
  if (!hostCanvas) hostCanvas = document.getElementById("c");
  const curKey = hostCanvas ? (hostCanvas.clientWidth + "x" + hostCanvas.clientHeight + "@" + (window.devicePixelRatio || 1)) : "";
  if (resDirty || curKey !== lastHostKey) { lastHostKey = curKey; applySize(); }
  return { gl, canvas, w: RW, h: RH, layered: glLayered };
}

window.REAL_APT_GL = { render, prepareExternal, updateCalendarTexture, updateCorkboardTexture, isReady: () => ready,
  size: () => ({ w: RW, h: RH, scale: resScale, avgMs: +perfAvg.toFixed(2), steps: perfSteps }),
  markDirty, setVisible, isLayered: () => glLayered, getCanvas: () => canvas,
  perfStats: () => ({ ...glPerfStats, ...cullStats, streetCarDrawCalls: streetCarDrawCallsLastFrame, streetCarLightDrawCalls: streetCarLightDrawCallsLastFrame, streetCarStaticCount: streetCarStatic.length, streetCarZ: Array.from(streetCarZLastFrame) }) };
})();

