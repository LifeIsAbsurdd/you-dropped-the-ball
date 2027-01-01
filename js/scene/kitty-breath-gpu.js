/* ==== kitty-breath-gpu.js — breathing swell in the vertex shader ====
 * Same PERIOD, GAIN, INHALE and loaf/donut weighting as kitty-breath.js,
 * driven by per-frame uniforms with 0 KB/frame upload.
 */
(function () {
"use strict";

const PERIOD = 3.0;
const GAIN = 2.2;
const INHALE = 1.25;
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const ease = x => 0.5 - 0.5 * Math.cos(Math.PI * clamp(x, 0, 1));
const smooth = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };

function amount(t) {
  const p = ((Number(t) || 0) % PERIOD + PERIOD) % PERIOD;
  return p < INHALE ? ease(p / INHALE) : 1 - ease((p - INHALE) / (PERIOD - INHALE));
}

const VS_GLSL = [
  "uniform float uBreath;",
  "uniform float uBreathPose;",
  "uniform vec4 uBreathBox;",
  "uniform float uBreathH;",
  "uniform vec3 uBreathTail;",
  "void kittyBreathGpuVS(int pid, inout vec3 pos, inout vec3 norm, vec2 uv) {",
  "  if (uBreath <= 1e-6 || uBreathPose < 0.5) return;",
  "  if (pid == 0) {",
  "    float cx = uBreathBox.x, cz = uBreathBox.y, ground = uBreathBox.z, rx = uBreathBox.w;",
  "    float H = uBreathH;",
  "    float h = clamp((pos.y - ground) / H, 0.0, 1.0);",
  "    float lx = pos.x - cx;",
  "    float dx, dy;",
  "    if (uBreathPose > 1.5) {",
  "      float side = clamp(lx / rx, -1.0, 1.0);",
  "      float u = clamp((side + 0.45) / 0.90, 0.0, 1.0);",
  "      float sm = u * u * (3.0 - 2.0 * u);",
  "      float k = 0.020 + 0.035 * sm;",
  "      dx = lx * k * uBreath;",
  "      dy = (pos.y - ground) * (0.040 + 0.008 * side) * uBreath;",
  "    } else {",
  "      float k = 0.055 - 0.030 * h;",
  "      dx = lx * k * uBreath;",
  "      dy = (pos.y - ground) * (0.040 + 0.025 * (1.0 - h)) * uBreath;",
  "    }",
  "    float dz = (pos.z - cz) * 0.015 * uBreath;",
  "    vec3 p = vec3(pos.x + dx, max(ground, pos.y + dy), pos.z + dz);",
  "    float sx = abs(pos.x - cx) > 1e-6 ? (p.x - cx) / (pos.x - cx) : 1.0;",
  "    float sy = (pos.y - ground) > 1e-6 ? (p.y - ground) / (pos.y - ground) : 1.0;",
  "    float sz = 1.0 + 0.015 * uBreath;",
  "    norm = normalize(vec3(norm.x / sx, norm.y / sy, norm.z / sz));",
  "    pos = p;",
  "  } else if (pid == 1) {",
  "    vec3 p = pos + uBreathTail * uBreath;",
  "    if (pos.y >= 0.0 && p.y < 0.0) p.y = pos.y;",
  "    pos = p;",
  "  }",
  "}"
].join("\n");

const cache = new Map();
function precompute(model, pose, data) {
  const key = pose + ":" + data.length + ":" + data[0].toFixed(5);
  if (cache.has(key)) return cache.get(key);
  const P = Object.fromEntries(model.parts.map(p => [p.name, p]));
  const T = P.torso;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (let v = T.start; v < T.start + T.count; v++) {
    const o = v * 13;
    if (data[o] < minX) minX = data[o]; if (data[o] > maxX) maxX = data[o];
    if (data[o+1] < minY) minY = data[o+1]; if (data[o+1] > maxY) maxY = data[o+1];
    if (data[o+2] < minZ) minZ = data[o+2]; if (data[o+2] > maxZ) maxZ = data[o+2];
  }
  const cx = (minX + maxX) / 2, cz = (minZ + maxZ) / 2;
  const rx = (maxX - minX) / 2 || 1, H = (maxY - minY) || 1;
  const ground = minY;

  function dispUnit(x, y, z) {
    const h = clamp((y - ground) / H, 0, 1);
    const lx = x - cx;
    let dx, dy;
    if (pose === "donut") {
      const side = clamp(lx / rx, -1, 1);
      const k = 0.020 + 0.035 * smooth((side + 0.45) / 0.90);
      dx = lx * k;
      dy = (y - ground) * (0.040 + 0.008 * side);
    } else {
      const k = 0.055 - 0.030 * h;
      dx = lx * k;
      dy = (y - ground) * (0.040 + 0.025 * (1 - h));
    }
    const dz = (z - cz) * 0.015;
    return [dx, dy, dz];
  }

  let hdUnit;
  if (pose === "loaf") {
    hdUnit = [0, H * 0.040, 0];
  } else {
    const head = P.head;
    let best = Infinity, ti = -1;
    for (let v = head.start; v < head.start + head.count; v += 3) {
      const o = v * 13;
      const x = data[o], y = data[o+1], z = data[o+2];
      const bx = Math.max(minX-x, 0, x-maxX), by = Math.max(minY-y, 0, y-maxY), bz = Math.max(minZ-z, 0, z-maxZ);
      if (ti >= 0 && bx*bx + by*by + bz*bz > best) continue;
      for (let u = T.start; u < T.start + T.count; u += 3) {
        const q = u * 13;
        const dx = data[q]-x, dy = data[q+1]-y, dz = data[q+2]-z;
        const dd = dx*dx + dy*dy + dz*dz;
        if (dd < best) { best = dd; ti = q; }
      }
    }
    const d = ti >= 0 ? dispUnit(data[ti], data[ti+1], data[ti+2]) : [rx * 0.055, 0, 0];
    hdUnit = [d[0], d[1], d[2]]; // The donut head rests above the body and rises with it.
  }

  let tdUnit = [0, 0, 0];
  const tail = P.tail;
  if (tail) {
    let best = Infinity, ti = -1;
    for (let v = tail.start; v < tail.start + tail.count; v++) {
      const o = v * 13;
      if (data[o+7] > 0.06) continue;
      const x = data[o], y = data[o+1], z = data[o+2];
      for (let u = T.start; u < T.start + T.count; u += 3) {
        const q = u * 13;
        const dx = data[q]-x, dy = data[q+1]-y, dz = data[q+2]-z;
        const dd = dx*dx + dy*dy + dz*dz;
        if (dd < best) { best = dd; ti = q; }
      }
    }
    if (ti >= 0) tdUnit = dispUnit(data[ti], data[ti+1], data[ti+2]);
  }

  const info = {
    poseNum: pose === "donut" ? 2 : 1,
    box: [cx, cz, ground, rx],
    H, hdUnit, tdUnit,
    frame: KITTY_GPU_PARTS.makeIdentity(),
  };
  cache.set(key, info);
  return info;
}

function applyGpu(model, t, pose, data) {
  if (pose === "sit" && window.KITTY_SIT_SHAPE && window.KITTY_GPU_PARTS) {
    const withLifeOrIdle = (window.KITTY_IDLE && KITTY_IDLE.enabled) || (window.KITTY_LIFE && KITTY_LIFE.enabled);
    const sitFrame = withLifeOrIdle && window.KITTY_IDLE_GPU
      ? KITTY_IDLE_GPU.applyGpu(model, t, pose, data, { seed: KITTY_IDLE.seed, life: !!(window.KITTY_LIFE && KITTY_LIFE.enabled) })
      : null;
    return KITTY_SIT_SHAPE.addBreath(model, t, data, sitFrame);
  }
  const bellyNap = pose === "lie" && window.KITTY_EXTRAS_GPU && KITTY_EXTRAS_GPU.enabled && KITTY_EXTRAS_GPU.current === "bellynap";
  if ((pose !== "loaf" && pose !== "donut" && !bellyNap) || !window.KITTY_GPU_PARTS) return null;
  const b = amount(t) * GAIN;
  const info = precompute(model, pose, data);
  const frame = KITTY_GPU_PARTS.setIdentity(info.frame);
  const hd = [info.hdUnit[0] * b, info.hdUnit[1] * b, info.hdUnit[2] * b];
  KITTY_GPU_PARTS.setShift(frame, 2, hd[0], hd[1], hd[2]);
  frame.breath = { b, poseNum: info.poseNum, box: info.box, H: info.H, tdUnit: info.tdUnit };
  frame.base = data;
  if (window.KITTY_BREATH) {
    KITTY_BREATH.current = { t: Number(t) || 0, amount: b, pose, headShift: hd, gpu: true };
  }
  return frame;
}

function getLocations(gl, prog) {
  return {
    uBreath: gl.getUniformLocation(prog, "uBreath"),
    uBreathPose: gl.getUniformLocation(prog, "uBreathPose"),
    uBreathBox: gl.getUniformLocation(prog, "uBreathBox"),
    uBreathH: gl.getUniformLocation(prog, "uBreathH"),
    uBreathTail: gl.getUniformLocation(prog, "uBreathTail"),
  };
}

function bind(gl, locs, frame) {
  if (!locs) return;
  const br = frame && frame.breath;
  if (!br) {
    gl.uniform1f(locs.uBreath, 0);
    gl.uniform1f(locs.uBreathPose, 0);
    return;
  }
  gl.uniform1f(locs.uBreath, br.b);
  gl.uniform1f(locs.uBreathPose, br.poseNum);
  gl.uniform4fv(locs.uBreathBox, br.box);
  gl.uniform1f(locs.uBreathH, br.H);
  gl.uniform3fv(locs.uBreathTail, br.tdUnit);
}

const api = { PERIOD, GAIN, INHALE, amount, applyGpu, VS_GLSL, getLocations, bind };
if (typeof window !== "undefined") window.KITTY_BREATH_GPU = api;
if (typeof globalThis !== "undefined") globalThis.KITTY_BREATH_GPU = api;
})();
