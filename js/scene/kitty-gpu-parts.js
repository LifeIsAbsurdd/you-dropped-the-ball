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

const VS_GPU_PARTS = [
  "#version 300 es",
  "precision highp float;",
  "layout(location=0) in vec3 aPos;",
  "layout(location=1) in vec3 aNorm;",
  "layout(location=2) in vec2 aUV;",
  "layout(location=3) in float aRegion;",
  "layout(location=4) in vec4 aExtra;",
  "layout(location=5) in float aPartId;",
  "uniform mat4 uMVP;",
  "uniform mat3 uN;",
  "uniform float uGpuParts;",
  "uniform mat4 uPart[8];",
  "uniform mat3 uPartN[8];",
  "uniform vec3 uTailRoot;",
  "uniform float uTailPitch;",
  "uniform float uTailYaw;",
  "uniform float uTailYawDiv;",
  "out vec3 vN; out vec3 vC; out float vReg; out vec2 vUv; out float vEx; out vec3 vPos; out vec3 vNm;",
  "void main(){",
  "  vec3 pos = aPos;",
  "  vec3 norm = aNorm;",
  "  if (uGpuParts > 0.5) {",
  "    int pid = clamp(int(aPartId + 0.5), 0, 7);",
  "    if (pid == 1) {",
  "      if (abs(uTailPitch) > 1e-6) {",
  "        float w = clamp(aUV.y / 0.28, 0.0, 1.0);",
  "        float a = uTailPitch * w;",
  "        float c = cos(a), s = sin(a);",
  "        float y = pos.y - uTailRoot.y;",
  "        float z = pos.z - uTailRoot.z;",
  "        pos.y = uTailRoot.y + y * c - z * s;",
  "        pos.z = uTailRoot.z + y * s + z * c;",
  "      }",
  "      if (abs(uTailYaw) > 1e-6) {",
  "        float yawDiv = uTailYawDiv > 0.0 ? uTailYawDiv : 0.35;",
  "        float w = clamp(aUV.y / yawDiv, 0.0, 1.0);",
  "        float a = uTailYaw * w;",
  "        float c = cos(a), s = sin(a);",
  "        float x = pos.x - uTailRoot.x;",
  "        float z = pos.z - uTailRoot.z;",
  "        pos.x = uTailRoot.x + x * c + z * s;",
  "        pos.z = uTailRoot.z - x * s + z * c;",
  "        float nx = norm.x, nz = norm.z;",
  "        norm.x = nx * c + nz * s;",
  "        norm.z = -nx * s + nz * c;",
  "      }",
  "    }",
  "    pos = (uPart[pid] * vec4(pos, 1.0)).xyz;",
  "    norm = normalize(uPartN[pid] * norm);",
  "  }",
  "  vN = normalize(uN * norm);",
  "  vC = aExtra.rgb;",
  "  vReg = aRegion;",
  "  vUv = aUV; vEx = aExtra.a; vPos = pos; vNm = norm;",
  "  gl_Position = uMVP * vec4(pos, 1.0);",
  "}"
].join("\n");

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
  frame.tailPitch = 0;
  frame.tailYaw = 0;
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
  gl.bindVertexArray(null);
  return {
    partBuf,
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
    gl.uniform1f(p.uTailYaw, frame.tailYaw);
    gl.uniform1f(p.uTailYawDiv, frame.tailYawDiv || 0.35);
  } else {
    p.staticUploaded = false;
    p.staticRef = null;
    gl.bindBuffer(gl.ARRAY_BUFFER, gpu.buf);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
    gl.uniform1f(p.uGpuParts, 0);
  }
}

const api = {
  NUM_PARTS,
  PART_ID,
  VS_GPU_PARTS,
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
