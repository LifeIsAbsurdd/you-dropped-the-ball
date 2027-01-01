/* ==== kitty-gpu-parts.js — static vertex upload + GPU per-part transforms & tail bend ====
 * Tags each vertex with a part id derived from model.parts (P.*), uploads the static
 * vertex buffer once (STATIC_DRAW), and applies per-part mat4 + inverse-transpose mat3
 * normal transforms plus procedural tail pitch/yaw bend in the vertex shader.
 */
(function () {
"use strict";

const NUM_PARTS = 8;
const PART_ID = {
  torso: 0,
  tail: 1,
  head: 2,
  ears: 2,
  eyes: 2,
  faceDetails: 2,
  frontPawL: 3,
  frontPawR: 4,
  hindPawL: 5,
  hindPawR: 6,
  shadows: 7,
};

const gpuOff = typeof location !== "undefined" && new URLSearchParams(location.search || "").get("gpu") === "0";
const enabled = !gpuOff;

function buildVS() {
  const blinkGL = window.KITTY_BLINK_GPU ? KITTY_BLINK_GPU.VS_GLSL : "void kittyBlinkGpuVS(int pid, inout vec3 pos, inout vec3 norm, inout vec3 col, vec2 uv, float reg, vec4 extra) {}";
  const breathGL = window.KITTY_BREATH_GPU ? KITTY_BREATH_GPU.VS_GLSL : "void kittyBreathGpuVS(int pid, inout vec3 pos, inout vec3 norm, vec2 uv) {}";
  const earGL = window.KITTY_IDLE_GPU ? KITTY_IDLE_GPU.VS_GLSL : "void kittyEarGpuVS(int pid, inout vec3 pos, inout vec3 norm, vec2 uv, float reg) {}";
  const shadowGL = window.KITTY_PICKUP_GPU ? KITTY_PICKUP_GPU.VS_GLSL : "void kittyShadowGpuVS(inout vec3 pos, inout vec3 col) {}";
  const reactTailGL = window.KITTY_REACT_GPU ? KITTY_REACT_GPU.VS_GLSL : "void kittyReactTailGpuVS(inout vec3 pos, inout vec3 norm, vec2 uv, vec4 tailRing) {}";
  const talkOn = !!(window.KITTY_TALK_GPU && KITTY_TALK_GPU.zeroUpload);
  const wallOn = !!(window.KITTY_WALLPAPER && KITTY_WALLPAPER.enabled);
  const poseBlendOn = typeof location !== "undefined" && new URLSearchParams(location.search || "").get("auto") === "1";
  return [
    "#version 300 es",
    "precision highp float;",
    "layout(location=0) in vec3 aPos;",
    "layout(location=1) in vec3 aNorm;",
    "layout(location=2) in vec2 aUV;",
    "layout(location=3) in float aRegion;",
    "layout(location=4) in vec4 aExtra;",
    "layout(location=5) in float aPartId;",
    "layout(location=6) in vec4 aTailRing;",
    poseBlendOn ? "layout(location=7) in vec3 aPosB;" : "",
    poseBlendOn ? "layout(location=8) in vec3 aNormB;" : "",
    poseBlendOn ? "uniform float uPoseMix;" : "",
    "uniform mat4 uMVP;",
    "uniform mat3 uN;",
    "uniform float uGpuParts;",
    "uniform mat4 uPart[8];",
    "uniform mat3 uPartN[8];",
    "uniform vec3 uTailRoot;",
    "uniform float uTailPitch;",
    "uniform float uTailPitchBase;",
    "uniform float uTailPitchDiv;",
    "uniform float uTailYaw;",
    "uniform float uTailYawDiv;",
    "uniform float uTailRoll;",
    blinkGL,
    breathGL,
    earGL,
    shadowGL,
    reactTailGL,
    talkOn ? KITTY_TALK_GPU.VS_GLSL : "",
    wallOn ? KITTY_WALLPAPER.VS_GLSL : "",
    "out vec3 vN; out vec3 vC; out float vReg; out vec2 vUv; out float vEx; out vec3 vPos; out vec3 vNm;",
    "void main(){",
    poseBlendOn ? "  vec3 pos = mix(aPos, aPosB, uPoseMix);" : "  vec3 pos = aPos;",
    poseBlendOn ? "  vec3 norm = normalize(mix(aNorm, aNormB, uPoseMix));" : "  vec3 norm = aNorm;",
    "  vec3 col = aExtra.rgb;",
    "  if (uGpuParts > 0.5) {",
    "    int pid = clamp(int(aPartId + 0.5), 0, 7);",
    "    kittyBlinkGpuVS(pid, pos, norm, col, aUV, aRegion, aExtra);",
    "    kittyBreathGpuVS(pid, pos, norm, aUV);",
    "    kittyEarGpuVS(pid, pos, norm, aUV, aRegion);",
    "    if (pid == 1) {",
    "      if (abs(uTailPitch) > 1e-6 || abs(uTailPitchBase) > 1e-6) {",
    "        float pDiv = uTailPitchDiv > 0.0 ? uTailPitchDiv : 0.28;",
    "        float w = clamp((aUV.y - 0.035) / pDiv, 0.0, 1.0);",
    "        float a = uTailPitchBase + uTailPitch * w;",
    "        float c = cos(a), s = sin(a);",
    "        float y = pos.y - uTailRoot.y, z = pos.z - uTailRoot.z;",
    "        pos.y = uTailRoot.y + y * c - z * s;",
    "        pos.z = uTailRoot.z + y * s + z * c;",
    "        float ny = norm.y, nz = norm.z;",
    "        norm.y = ny * c - nz * s;",
    "        norm.z = ny * s + nz * c;",
    "      }",
    "      if (abs(uTailRoll) > 1e-6) {",
    "        float c = cos(uTailRoll), s = sin(uTailRoll);",
    "        float x = pos.x - uTailRoot.x, y = pos.y - uTailRoot.y;",
    "        pos.x = uTailRoot.x + x * c - y * s;",
    "        pos.y = uTailRoot.y + x * s + y * c;",
    "        float nx = norm.x, ny = norm.y;",
    "        norm.x = nx * c - ny * s;",
    "        norm.y = nx * s + ny * c;",
    "      }",
    "      if (abs(uTailYaw) > 1e-6) {",
    "        float yawDiv = uTailYawDiv > 0.0 ? uTailYawDiv : 0.35;",
    "        float w = clamp((aUV.y - 0.035) / yawDiv, 0.0, 1.0);",
    "        float a = uTailYaw * w;",
    "        float c = cos(a), s = sin(a);",
    "        float x = pos.x - uTailRoot.x, z = pos.z - uTailRoot.z;",
    "        pos.x = uTailRoot.x + x * c + z * s;",
    "        pos.z = uTailRoot.z - x * s + z * c;",
    "        float nx = norm.x, nz = norm.z;",
    "        norm.x = nx * c + nz * s;",
    "        norm.z = -nx * s + nz * c;",
    "      }",
    "      kittyReactTailGpuVS(pos, norm, aUV, aTailRing);",
    "    }",
    "    if (pid == 7) kittyShadowGpuVS(pos, col);",
    "    pos = (uPart[pid] * vec4(pos, 1.0)).xyz;",
    "    norm = normalize(uPartN[pid] * norm);",
    "  }",
    wallOn ? KITTY_WALLPAPER.VS_BODY : "",
    "  vN = normalize(uN * norm);",
    "  vC = col;",
    "  vReg = aRegion;",
    "  vUv = aUV; vEx = aExtra.a; vPos = pos; vNm = norm;",
    talkOn ? "  gl_Position = kittyTalkMouthVS(uMVP * vec4(pos, 1.0), aRegion);" : "  gl_Position = uMVP * vec4(pos, 1.0);",
    "}"
  ].join("\n");
}

function buildPartIds(model) {
  const ids = new Float32Array(model.nV);
  ids.fill(7);
  for (const p of model.parts) {
    const id = PART_ID[p.name] != null ? PART_ID[p.name] : 7;
    ids.fill(id, p.start, p.start + p.count);
  }
  return ids;
}

function tailRootOf(model, data) {
  if (typeof window !== "undefined" && window.KITTY_TAIL_FLOAT) return KITTY_TAIL_FLOAT.basePivot(model, data);
  const tail = model.parts.find(p => p.name === "tail");
  if (!tail) return [0, 0, 0];
  let rx = 0, ry = 0, rz = 0, n = 0;
  for (let v = tail.start; v < tail.start + tail.count; v++) {
    const o = v * 13;
    if (data[o + 7] < 0.04) {
      rx += data[o]; ry += data[o + 1]; rz += data[o + 2]; n++;
    }
  }
  return n ? [rx / n, ry / n, rz / n] : [0, 0, 0];
}

function makeIdentity() {
  const mats = new Float32Array(NUM_PARTS * 16);
  const norms = new Float32Array(NUM_PARTS * 9);
  for (let i = 0; i < NUM_PARTS; i++) {
    const m = i * 16, n = i * 9;
    mats[m] = 1; mats[m + 5] = 1; mats[m + 10] = 1; mats[m + 15] = 1;
    norms[n] = 1; norms[n + 4] = 1; norms[n + 8] = 1;
  }
  return { mats, norms, tailRoot: [0, 0, 0], tailPitch: 0, tailYaw: 0 };
}

function setIdentity(frame) {
  frame.mats.fill(0);
  frame.norms.fill(0);
  for (let i = 0; i < NUM_PARTS; i++) {
    const m = i * 16, n = i * 9;
    frame.mats[m] = 1; frame.mats[m + 5] = 1; frame.mats[m + 10] = 1; frame.mats[m + 15] = 1;
    frame.norms[n] = 1; frame.norms[n + 4] = 1; frame.norms[n + 8] = 1;
  }
  frame.tailPitch = 0; frame.tailPitchBase = 0; frame.tailPitchDiv = 0.28;
  frame.tailYaw = 0; frame.tailYawDiv = 0.35; frame.tailRoll = 0;
  frame.breath = null; frame.ear = null; frame.shadow = null; frame.reactTail = null; frame.eyeScale = null;
  return frame;
}

function setScaleShift(frame, partId, pivot, sx, sy, sz, tx, ty, tz) {
  const m = partId * 16, n = partId * 9;
  const px = pivot[0], py = pivot[1], pz = pivot[2];
  const M = frame.mats;
  M[m + 0] = sx; M[m + 1] = 0;  M[m + 2] = 0;  M[m + 3] = 0;
  M[m + 4] = 0;  M[m + 5] = sy; M[m + 6] = 0;  M[m + 7] = 0;
  M[m + 8] = 0;  M[m + 9] = 0;  M[m + 10] = sz; M[m + 11] = 0;
  M[m + 12] = px * (1 - sx) + tx;
  M[m + 13] = py * (1 - sy) + ty;
  M[m + 14] = pz * (1 - sz) + tz;
  M[m + 15] = 1;
  const N = frame.norms;
  N[n + 0] = 1 / sx; N[n + 1] = 0;      N[n + 2] = 0;
  N[n + 3] = 0;      N[n + 4] = 1 / sy; N[n + 5] = 0;
  N[n + 6] = 0;      N[n + 7] = 0;      N[n + 8] = 1 / sz;
}

function setShift(frame, partId, tx, ty, tz) {
  const m = partId * 16, n = partId * 9;
  const M = frame.mats;
  M[m + 0] = 1; M[m + 1] = 0; M[m + 2] = 0; M[m + 3] = 0;
  M[m + 4] = 0; M[m + 5] = 1; M[m + 6] = 0; M[m + 7] = 0;
  M[m + 8] = 0; M[m + 9] = 0; M[m + 10] = 1; M[m + 11] = 0;
  M[m + 12] = tx; M[m + 13] = ty; M[m + 14] = tz; M[m + 15] = 1;
  const N = frame.norms;
  N[n + 0] = 1; N[n + 1] = 0; N[n + 2] = 0;
  N[n + 3] = 0; N[n + 4] = 1; N[n + 5] = 0;
  N[n + 6] = 0; N[n + 7] = 0; N[n + 8] = 1;
}

function setRotZShift(frame, partId, pivot, angle, tx, ty, tz) {
  const m = partId * 16, n = partId * 9;
  const c = Math.cos(angle), s = Math.sin(angle);
  const px = pivot[0], py = pivot[1];
  const M = frame.mats;
  M[m + 0] = c;  M[m + 1] = s; M[m + 2] = 0; M[m + 3] = 0;
  M[m + 4] = -s; M[m + 5] = c; M[m + 6] = 0; M[m + 7] = 0;
  M[m + 8] = 0;  M[m + 9] = 0; M[m + 10] = 1; M[m + 11] = 0;
  M[m + 12] = px - (px * c - py * s) + tx;
  M[m + 13] = py - (px * s + py * c) + ty;
  M[m + 14] = tz;
  M[m + 15] = 1;
  const N = frame.norms;
  N[n + 0] = c;  N[n + 1] = s; N[n + 2] = 0;
  N[n + 3] = -s; N[n + 4] = c; N[n + 5] = 0;
  N[n + 6] = 0;  N[n + 7] = 0; N[n + 8] = 1;
}

function setTRS(frame, partId, pivot, sx, sy, sz, rx, ry, rz, tx, ty, tz, order) {
  const cx = Math.cos(rx || 0), sxn = Math.sin(rx || 0);
  const cy = Math.cos(ry || 0), syn = Math.sin(ry || 0);
  const cz = Math.cos(rz || 0), szn = Math.sin(rz || 0);
  let r00, r01, r02, r10, r11, r12, r20, r21, r22;
  if (order === "ZY") {
    r00 = cz * cy;  r01 = -szn; r02 = cz * syn;
    r10 = szn * cy; r11 = cz;   r12 = szn * syn;
    r20 = -syn;     r21 = 0;    r22 = cy;
  } else {
    r00 = cz;  r01 = -szn * cx; r02 = szn * sxn;
    r10 = szn; r11 = cz * cx;   r12 = -cz * sxn;
    r20 = 0;   r21 = sxn;       r22 = cx;
  }
  const a00 = r00 * sx, a01 = r01 * sy, a02 = r02 * sz;
  const a10 = r10 * sx, a11 = r11 * sy, a12 = r12 * sz;
  const a20 = r20 * sx, a21 = r21 * sy, a22 = r22 * sz;
  const px = pivot[0], py = pivot[1], pz = pivot[2];
  const m = partId * 16, n = partId * 9, M = frame.mats, N = frame.norms;
  M[m+0] = a00; M[m+1] = a10; M[m+2] = a20; M[m+3] = 0;
  M[m+4] = a01; M[m+5] = a11; M[m+6] = a21; M[m+7] = 0;
  M[m+8] = a02; M[m+9] = a12; M[m+10] = a22; M[m+11] = 0;
  M[m+12] = px - (a00*px + a01*py + a02*pz) + tx;
  M[m+13] = py - (a10*px + a11*py + a12*pz) + ty;
  M[m+14] = pz - (a20*px + a21*py + a22*pz) + tz;
  M[m+15] = 1;
  const isx = 1 / sx, isy = 1 / sy, isz = 1 / sz;
  N[n+0] = r00 * isx; N[n+1] = r10 * isx; N[n+2] = r20 * isx;
  N[n+3] = r01 * isy; N[n+4] = r11 * isy; N[n+5] = r21 * isy;
  N[n+6] = r02 * isz; N[n+7] = r12 * isz; N[n+8] = r22 * isz;
}

function mulMat4(a, b) {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      o[c*4+r] = a[0*4+r]*b[c*4+0] + a[1*4+r]*b[c*4+1] + a[2*4+r]*b[c*4+2] + a[3*4+r]*b[c*4+3];
    }
  }
  return o;
}

function blendFrames(out, a, b, w) {
  const iw = 1 - w;
  for (let i = 0; i < out.mats.length; i++) out.mats[i] = a.mats[i] * iw + b.mats[i] * w;
  for (let i = 0; i < out.norms.length; i++) out.norms[i] = a.norms[i] * iw + b.norms[i] * w;
  out.tailRoot[0] = a.tailRoot[0];
  out.tailRoot[1] = a.tailRoot[1];
  out.tailRoot[2] = a.tailRoot[2];
  out.tailPitch = a.tailPitch * iw + b.tailPitch * w;
  out.tailYaw = a.tailYaw * iw + b.tailYaw * w;
  return out;
}

function attachGL(gl, prog, vao, model) {
  gl.bindVertexArray(vao);
  const partBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, partBuf);
  gl.bufferData(gl.ARRAY_BUFFER, buildPartIds(model), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(5);
  gl.vertexAttribPointer(5, 1, gl.FLOAT, false, 0, 0);
  const ringBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, ringBuf);
  const ringData = window.KITTY_REACT_GPU ? KITTY_REACT_GPU.buildTailRings(model) : new Float32Array(model.nV * 4);
  gl.bufferData(gl.ARRAY_BUFFER, ringData, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(6);
  gl.vertexAttribPointer(6, 4, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
  return {
    partBuf,
    ringBuf,
    blinkLocs: window.KITTY_BLINK_GPU ? KITTY_BLINK_GPU.getLocations(gl, prog) : null,
    breathLocs: window.KITTY_BREATH_GPU ? KITTY_BREATH_GPU.getLocations(gl, prog) : null,
    earLocs: window.KITTY_IDLE_GPU ? KITTY_IDLE_GPU.getLocations(gl, prog) : null,
    shadowLocs: window.KITTY_PICKUP_GPU ? KITTY_PICKUP_GPU.getLocations(gl, prog) : null,
    reactLocs: window.KITTY_REACT_GPU ? KITTY_REACT_GPU.getLocations(gl, prog) : null,
    uTailPitchBase: gl.getUniformLocation(prog, "uTailPitchBase"),
    uTailPitchDiv: gl.getUniformLocation(prog, "uTailPitchDiv"),
    uTailRoll: gl.getUniformLocation(prog, "uTailRoll"),
    model,
    staticUploaded: false,
    ranges: mutableRanges(model),
    shadow: null,
    syncBytes: 0,
    staticRef: null,
    uGpuParts: gl.getUniformLocation(prog, "uGpuParts"),
    uPart: gl.getUniformLocation(prog, "uPart[0]"),
    uPartN: gl.getUniformLocation(prog, "uPartN[0]"),
    uTailRoot: gl.getUniformLocation(prog, "uTailRoot"),
    uTailPitch: gl.getUniformLocation(prog, "uTailPitch"),
    uTailYaw: gl.getUniformLocation(prog, "uTailYaw"),
    uTailYawDiv: gl.getUniformLocation(prog, "uTailYawDiv"),
  };
}


// Ranges that other modules edit in place (hidden tube mouth, pupils).
function mutableRanges(model) {
  const names = new Set(["eyes", "faceDetails", "eyelids"]);
  const ranges = [];
  for (const part of model.parts) {
    if (names.has(part.name)) ranges.push([part.start, part.count]);
  }
  return ranges;
}

function syncMutable(gl, gpu, data) {
  const p = gpu.parts;
  if (!p.shadow || p.shadow.length !== data.length) {
    gl.bindBuffer(gl.ARRAY_BUFFER, gpu.buf);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    p.shadow = new Float32Array(data);
    p.syncBytes = data.byteLength;
    return;
  }
  let bytes = 0;
  gl.bindBuffer(gl.ARRAY_BUFFER, gpu.buf);
  for (const [start, count] of p.ranges) {
    const a = start * 13, b = (start + count) * 13;
    let changed = false;
    for (let i = a; i < b; i++) {
      if (p.shadow[i] !== data[i]) { changed = true; break; }
    }
    if (!changed) continue;
    const slice = data.subarray(a, b);
    gl.bufferSubData(gl.ARRAY_BUFFER, a * 4, slice);
    p.shadow.set(slice, a);
    bytes += slice.byteLength;
  }
  p.syncBytes = bytes;
}

let preEdit = null;
function snapshotBeforeEdit(data) {
  if (!preEdit || preEdit.length !== data.length) preEdit = new Float32Array(data.length);
  preEdit.set(data);
  return preEdit;
}

function bindAndUpload(gl, gpu, data, frame) {
  if (frame && frame.base) data = frame.base;
  const p = gpu.parts;
  if (frame) {
    if (!p.staticUploaded || p.staticRef !== data) {
      gl.bindBuffer(gl.ARRAY_BUFFER, gpu.buf);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      p.staticUploaded = true;
      p.staticRef = data;
      p.shadow = new Float32Array(data);
    } else {
      syncMutable(gl, gpu, data);
    }
    if (window.KITTY_SHADOW) KITTY_SHADOW.syncGpu(gl, gpu, data, p.model);
    gl.uniform1f(p.uGpuParts, 1);
    gl.uniformMatrix4fv(p.uPart, false, frame.mats);
    gl.uniformMatrix3fv(p.uPartN, false, frame.norms);
    gl.uniform3fv(p.uTailRoot, frame.tailRoot);
    gl.uniform1f(p.uTailPitch, frame.tailPitch);
    gl.uniform1f(p.uTailPitchBase, frame.tailPitchBase || 0);
    gl.uniform1f(p.uTailPitchDiv, frame.tailPitchDiv || 0.28);
    gl.uniform1f(p.uTailYaw, frame.tailYaw || 0);
    gl.uniform1f(p.uTailYawDiv, frame.tailYawDiv || 0.35);
    gl.uniform1f(p.uTailRoll, frame.tailRoll || 0);
    if (window.KITTY_BLINK_GPU) KITTY_BLINK_GPU.bind(gl, p.blinkLocs, p.model, data, frame);
    if (window.KITTY_BREATH_GPU) KITTY_BREATH_GPU.bind(gl, p.breathLocs, frame);
    if (window.KITTY_IDLE_GPU) KITTY_IDLE_GPU.bind(gl, p.earLocs, frame);
    if (window.KITTY_PICKUP_GPU) KITTY_PICKUP_GPU.bind(gl, p.shadowLocs, frame);
    if (window.KITTY_REACT_GPU) KITTY_REACT_GPU.bind(gl, p.reactLocs, frame);
    if (window.KITTY_TALK_GPU) KITTY_TALK_GPU.bind(gl, p);
  } else {
    p.staticUploaded = false;
    p.staticRef = null;
    gl.bindBuffer(gl.ARRAY_BUFFER, gpu.buf);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
    gl.uniform1f(p.uGpuParts, 0);
  }
}

const api = {
  enabled,
  NUM_PARTS,
  PART_ID,
  get VS_GPU_PARTS() { return buildVS(); },
  setTRS,
  mulMat4,
  buildPartIds,
  tailRootOf,
  makeIdentity,
  setIdentity,
  setScaleShift,
  setShift,
  setRotZShift,
  blendFrames,
  attachGL,
  bindAndUpload,
  snapshotBeforeEdit,
};
if (typeof window !== "undefined") window.KITTY_GPU_PARTS = api;
if (typeof globalThis !== "undefined") globalThis.KITTY_GPU_PARTS = api;
})();
