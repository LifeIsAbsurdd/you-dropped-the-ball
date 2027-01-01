// kitty-blink-gpu.js — GPU blink, squint eye-flatten, pupil dilation, and surprise eye-widen.
// Replaces CPU per-frame vertex edits in kitty-eyes.js (writeLids/writePupil),
// kitty-squint.js (front eye flatten copy), and kitty-pickup.js / kitty-react.js (eye widen).
(function () {
"use strict";

const gpuOff = typeof location !== "undefined" && new URLSearchParams(location.search || "").get("gpu") === "0";
const enabled = !gpuOff;

const VS_GLSL = [
  "uniform float uEyeBL;",
  "uniform float uEyeSQ;",
  "uniform float uEyePupil;",
  "uniform vec3 uEyeScale;",
  "uniform vec3 uEyeCenterL;",
  "uniform vec3 uEyeCenterR;",
  "uniform vec3 uEyeOriginL;",
  "uniform vec3 uEyeOriginR;",
  "uniform float uEyeAvgYL;",
  "uniform float uEyeAvgYR;",
  "float kittyBlinkSmooth(float t) { t = clamp(t, 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }",
  "void kittyBlinkGpuVS(int pid, inout vec3 pos, inout vec3 norm, inout vec3 col, vec2 uv, float reg, vec4 extra) {",
  "  if (pid != 2) return;",
  "  bool isIris = abs(reg - 11.0) < 0.25;",
  "  if (isIris && uEyePupil >= 0.0) {",
  "    col.r = uEyePupil;",
  "  }",
  "  if (isIris && extra.a <= -0.75 && (uEyeBL > 0.001 || uEyeSQ > 0.001)) {",
  "    float bl = uEyeBL, sq = uEyeSQ;",
  "    float up = 1.0 - (1.0 - bl) * (1.0 - sq * 0.78);",
  "    float lo = 1.0 - (1.0 - bl) * (1.0 - sq * 0.55);",
  "    float close = clamp(max(bl, sq * 0.78), 0.0, 1.0);",
  "    vec3 c = extra.g < 0.0 ? uEyeOriginL : uEyeOriginR;",
  "    float px = 2.0 * 0.245 / 640.0;",
  "    float fc = 0.99875026, fs = 0.04997917;",
  "    float rx = (pos.x - c.x) / (27.0 * px);",
  "    float ry = (fc * (pos.y - c.y) - fs * (pos.z - c.z)) / (28.0 * px);",
  "    float r = length(vec2(rx, ry));",
  "    float x = uv.x, y = uv.y;",
  "    float seam = 0.16 * (1.0 - x * x);",
  "    float upper = 1.06 + (seam - 1.06) * up + (0.02 + 0.08 * (1.0 - sq * (1.0 - bl))) * (1.0 - x * x) * (1.0 - up);",
  "    float lower = -1.06 + (seam + 1.06) * lo;",
  "    float covered = max(kittyBlinkSmooth((y - upper + 0.16) / 0.16), kittyBlinkSmooth((lower - y + 0.16) / 0.16));",
  "    float overlap = 0.035 * kittyBlinkSmooth((r - 0.5) / 0.5) * covered;",
  "    float sink = 0.00022 * close * (0.35 + 0.65 * (1.0 - min(1.0, r * r)));",
  "    float nl = max(length(norm), 1e-6);",
  "    pos += (pos - c) * overlap - (norm / nl) * sink;",
  "  }",
  "  bool isEyeVert = isIris || abs(reg - 12.0) < 0.25 || abs(reg - 13.0) < 0.25;",
  "  if (abs(uEyeScale.x - 1.0) > 1e-5 || abs(uEyeScale.z) > 1e-5) {",
  "    if (isEyeVert) {",
  "      vec3 c = pos.x < 0.0 ? uEyeCenterL : uEyeCenterR;",
  "      pos.x = c.x + (pos.x - c.x) * uEyeScale.x;",
  "      pos.y = c.y + (pos.y - c.y) * uEyeScale.y;",
  "      pos.z += uEyeScale.z;",
  "    }",
  "  } else if (abs(uEyeScale.y - 1.0) > 1e-5 && isIris) {",
  "    float cy = extra.g < 0.0 ? uEyeAvgYL : uEyeAvgYR;",
  "    pos.y = cy + (pos.y - cy) * uEyeScale.y;",
  "  }",
  "}"
].join("\n");

const metaCache = new WeakMap();

function computeEyeMeta(model, data) {
  const eyes = model.parts.find(p => p.name === "eyes");
  if (!eyes) return { cL: [0, 0, 0], cR: [0, 0, 0], oL: [0, 0, 0], oR: [0, 0, 0], avgYL: 0, avgYR: 0 };
  const half = eyes.count / 2;
  const oL0 = eyes.start * 13;
  const oR0 = (eyes.start + half) * 13;
  const oL = [data[oL0], data[oL0 + 1], data[oL0 + 2]];
  const oR = [data[oR0], data[oR0 + 1], data[oR0 + 2]];
  // Match side sign (extra.g < 0 vs >= 0) so oL corresponds to extra.g < 0
  const side0 = data[oL0 + 10];
  const origL = side0 < 0 ? oL : oR;
  const origR = side0 < 0 ? oR : oL;
  const cL = [0, 0, 0], cR = [0, 0, 0];
  let nL = 0, nR = 0, sumYL = 0, cntYL = 0, sumYR = 0, cntYR = 0;
  for (let i = 0; i < eyes.count; i++) {
    const k = eyes.start + i;
    const o = k * 13;
    const x = data[o], y = data[o + 1], z = data[o + 2];
    if (i < half) { cL[0] += x; cL[1] += y; cL[2] += z; nL++; }
    else          { cR[0] += x; cR[1] += y; cR[2] += z; nR++; }
    if (Math.abs(data[o + 8] - 11) < 0.25) {
      if (data[o + 10] < 0) { sumYL += y; cntYL++; }
      else                  { sumYR += y; cntYR++; }
    }
  }
  if (nL) { cL[0] /= nL; cL[1] /= nL; cL[2] /= nL; }
  if (nR) { cR[0] /= nR; cR[1] /= nR; cR[2] /= nR; }
  return {
    cL, cR, oL: origL, oR: origR,
    avgYL: cntYL ? sumYL / cntYL : cL[1],
    avgYR: cntYR ? sumYR / cntYR : cR[1],
  };
}

function getEyeMeta(model, data) {
  let m = metaCache.get(data);
  if (!m) {
    m = computeEyeMeta(model, data);
    metaCache.set(data, m);
  }
  return m;
}

function getLocations(gl, prog) {
  return {
    uEyeBL: gl.getUniformLocation(prog, "uEyeBL"),
    uEyeSQ: gl.getUniformLocation(prog, "uEyeSQ"),
    uEyePupil: gl.getUniformLocation(prog, "uEyePupil"),
    uEyeScale: gl.getUniformLocation(prog, "uEyeScale"),
    uEyeCenterL: gl.getUniformLocation(prog, "uEyeCenterL"),
    uEyeCenterR: gl.getUniformLocation(prog, "uEyeCenterR"),
    uEyeOriginL: gl.getUniformLocation(prog, "uEyeOriginL"),
    uEyeOriginR: gl.getUniformLocation(prog, "uEyeOriginR"),
    uEyeAvgYL: gl.getUniformLocation(prog, "uEyeAvgYL"),
    uEyeAvgYR: gl.getUniformLocation(prog, "uEyeAvgYR"),
  };
}

function bind(gl, locs, model, data, frame) {
  if (!locs) return;
  const meta = getEyeMeta(model, data);
  const bl = model && model.eyes ? model.eyes.getBlink() : 0;
  const sq = model && model.squint ? model.squint.getSquint() : 0;
  const pupil = model && model.eyes && model.eyes.getPupil ? model.eyes.getPupil() : -1;
  const sc = frame && frame.eyeScale;
  gl.uniform1f(locs.uEyeBL, bl);
  gl.uniform1f(locs.uEyeSQ, sq);
  gl.uniform1f(locs.uEyePupil, pupil);
  gl.uniform3f(locs.uEyeScale, sc ? sc[0] : 1, sc ? sc[1] : 1, sc ? sc[2] : 0);
  gl.uniform3fv(locs.uEyeCenterL, meta.cL);
  gl.uniform3fv(locs.uEyeCenterR, meta.cR);
  gl.uniform3fv(locs.uEyeOriginL, meta.oL);
  gl.uniform3fv(locs.uEyeOriginR, meta.oR);
  gl.uniform1f(locs.uEyeAvgYL, meta.avgYL);
  gl.uniform1f(locs.uEyeAvgYR, meta.avgYR);
}

window.KITTY_BLINK_GPU = { enabled, VS_GLSL, getLocations, bind, getEyeMeta };
})();
