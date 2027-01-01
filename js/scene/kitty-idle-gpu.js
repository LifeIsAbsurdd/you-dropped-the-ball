/* ==== kitty-idle-gpu.js — idle float + Life (ear flicks, glances, slow blinks) on GPU ====
 * Uses the exact same schedules, seeds and math as kitty-idle.js and kitty-life.js.
 * Outputs GPU part transforms + ear-bend uniforms with 0 KB/frame upload.
 */
(function () {
"use strict";

const BOB_PERIOD = 2.4;
const TAIL_PERIOD = 3.5;
const HEAD_LAG = 0.25;
const DEG = Math.PI / 180;
const PAWS = ["frontPawL", "frontPawR", "hindPawL", "hindPawR"];
const ALL = ["head", ...PAWS, "tail"];

// Shared ear-bend vertex shader for Life (mode 1), Happy (mode 2) and Shocked (mode 3).
const VS_GLSL = [
  "uniform float uEarMode;",
  "uniform float uEarL;",
  "uniform float uEarR;",
  "uniform vec3 uEarPivotL;",
  "uniform vec3 uEarPivotR;",
  "uniform float uEarSplitX;",
  "void kittyEarGpuVS(int pid, inout vec3 pos, inout vec3 norm, vec2 uv, float reg) {",
  "  if (pid != 2 || uEarMode < 0.5) return;",
  "  float rInt = floor(reg + 0.5);",
  "  if (rInt < 4.5 || rInt > 6.5) return;",
  "  bool left = pos.x < uEarSplitX;",
  "  float amt = left ? uEarL : uEarR;",
  "  if (amt <= 1e-6) return;",
  "  vec3 pv = left ? uEarPivotL : uEarPivotR;",
  "  float h = (rInt > 5.5) ? (0.012 + uv.y * 0.041) / 0.064 : uv.y;",
  "  float u = clamp((h - 0.25) / 0.25, 0.0, 1.0);",
  "  float w = u * u * (3.0 - 2.0 * u);",
  "  if (w <= 1e-6) return;",
  "  if (uEarMode < 1.5) {",
  "    // Life ear flick: bend around local X axis + slight upward lift",
  "    float a = -25.0 * 0.017453292519943295 * amt;",
  "    float c = cos(a), s = sin(a);",
  "    vec3 d = pos - pv;",
  "    vec3 q = pv + vec3(d.x, d.y * c - d.z * s, d.y * s + d.z * c);",
  "    vec3 delta = (q - pos) + vec3(0.0, 0.0025 * amt, 0.0);",
  "    pos += delta * w;",
  "    float aw = a * w;",
  "    float cw = cos(aw), sw = sin(aw);",
  "    norm = normalize(vec3(norm.x, norm.y * cw - norm.z * sw, norm.y * sw + norm.z * cw));",
  "  } else if (uEarMode < 2.5) {",
  "    // Happy ear perk: rotZ(sx * 10 deg * e * w) + y lift",
  "    float sx = left ? -1.0 : 1.0;",
  "    float a = sx * 10.0 * 0.017453292519943295 * amt * w;",
  "    float c = cos(a), s = sin(a);",
  "    vec3 d = pos - pv;",
  "    pos.x = pv.x + d.x * c - d.y * s;",
  "    pos.y = pv.y + d.x * s + d.y * c;",
  "    float nx = norm.x, ny = norm.y;",
  "    norm.x = nx * c - ny * s;",
  "    norm.y = nx * s + ny * c;",
  "    float u2 = clamp((h - 0.25) / 0.75, 0.0, 1.0);",
  "    float sm2 = u2 * u2 * (3.0 - 2.0 * u2);",
  "    pos.y += 0.006 * amt * w * sm2;",
  "  } else {",
  "    // Shocked ear flatten: rotX(-48 deg * e * w) + y lift",
  "    float a = -48.0 * 0.017453292519943295 * amt * w;",
  "    float c = cos(a), s = sin(a);",
  "    vec3 d = pos - pv;",
  "    pos.y = pv.y + d.y * c - d.z * s;",
  "    pos.z = pv.z + d.y * s + d.z * c;",
  "    float ny = norm.y, nz = norm.z;",
  "    norm.y = ny * c - nz * s;",
  "    norm.z = ny * s + nz * c;",
  "    pos.y += 0.004 * amt * w;",
  "  }",
  "}"
].join("\n");

function center(d, p) {
  let x = 0, y = 0, z = 0;
  for (let v = p.start; v < p.start + p.count; v++) {
    x += d[v * 13]; y += d[v * 13 + 1]; z += d[v * 13 + 2];
  }
  return [x / p.count, y / p.count, z / p.count];
}
function boundsY(d, p) {
  let lo = Infinity, hi = -Infinity;
  for (let v = p.start; v < p.start + p.count; v++) {
    const y = d[v * 13 + 1];
    if (y < lo) lo = y;
    if (y > hi) hi = y;
  }
  return { minY: lo, maxY: hi };
}
function earPivots(model, data) {
  const P = Object.fromEntries(model.parts.map(p => [p.name, p]));
  const ears = P.ears;
  const hcX = center(data, P.head)[0];
  const out = { L: [0, 0, 0], R: [0, 0, 0], splitX: hcX };
  for (const side of ["L", "R"]) {
    let x = 0, y = 0, z = 0, n = 0;
    for (let v = ears.start; v < ears.start + ears.count; v++) {
      const o = v * 13;
      const reg = Math.round(data[o + 8]);
      if ((data[o] < hcX ? "L" : "R") !== side) continue;
      if (reg === 5 && Math.abs(data[o + 7] - 2 / 9) < 0.002) {
        x += data[o]; y += data[o + 1]; z += data[o + 2]; n++;
      }
    }
    out[side] = n ? [x / n, y / n, z / n] : [0, 0, 0];
  }
  return out;
}

const states = new Map();
function stateFor(model, pose, data, seed) {
  const key = pose + ":" + seed + ":" + data.length + ":" + data[0].toFixed(5);
  let st = states.get(key);
  if (st) return st;
  const P = Object.fromEntries(model.parts.map(p => [p.name, p]));
  const tb = boundsY(data, P.torso);
  st = {
    pose,
    torsoC: center(data, P.torso),
    headC: center(data, P.head),
    tailRoot: KITTY_GPU_PARTS.tailRootOf(model, data),
    bodyH: Math.max(0.04, tb.maxY - tb.minY),
    ears: earPivots(model, data),
    tether: KITTY_TETHER.create(model, data, pose),
    lifeTether: KITTY_TETHER.create(model, data, pose),
    events: window.KITTY_IDLE ? KITTY_IDLE.blinkSchedule(seed) : [],
    frame: KITTY_GPU_PARTS.makeIdentity(),
  };
  states.set(key, st);
  return st;
}

function applyGpu(model, t, pose, data, opts) {
  const name = pose || "stand";
  if ((name !== "stand" && name !== "sit" && name !== "lie") || !window.KITTY_GPU_PARTS) return null;
  const time = Math.max(0, Number(t) || 0);
  const seed = opts && opts.seed != null ? opts.seed : (window.KITTY_IDLE && KITTY_IDLE.seed != null ? KITTY_IDLE.seed : 7);
  const lifeOn = !!(opts && opts.life) && (name === "stand" || name === "sit") && window.KITTY_LIFE;
  const st = stateFor(model, name, data, seed);
  const G = KITTY_GPU_PARTS;
  const frame = G.setIdentity(st.frame);

  const idleOn = !!(window.KITTY_IDLE && KITTY_IDLE.enabled);
  const amp = idleOn ? st.bodyH * 0.018 : 0;
  const torsoDy = idleOn ? amp * Math.sin(time * Math.PI * 2 / BOB_PERIOD) : 0;
  const headDy = idleOn ? amp * 1.35 * Math.sin((time - HEAD_LAG) * Math.PI * 2 / BOB_PERIOD) : 0;
  const sway = idleOn ? Math.sin(time * Math.PI * 2 / BOB_PERIOD + 0.6) * (1.6 * DEG) : 0;
  const tailYaw = idleOn ? Math.sin(time * Math.PI * 2 / TAIL_PERIOD) * (7 * DEG) : 0;

  const tr = {
    torso: { pivot: st.torsoC, sx: 1, sy: 1, sz: 1, dx: 0, dy: torsoDy, dz: 0 },
    head: { pivot: st.headC, rotZ: sway, dx: 0, dy: headDy, dz: 0 },
    frontPawL: { dx: 0, dy: 0, dz: 0 },
    frontPawR: { dx: 0, dy: 0, dz: 0 },
    hindPawL: { dx: 0, dy: 0, dz: 0 },
    hindPawR: { dx: 0, dy: 0, dz: 0 },
    tail: { root: st.tailRoot, pitch: 0, yaw: tailYaw, yawDiv: 0.35, dx: 0, dy: torsoDy, dz: 0 },
  };
  if (st.tether.resolveTransforms) st.tether.resolveTransforms(tr, { t: time, planted: PAWS });

  let blink = (idleOn && window.KITTY_IDLE) ? KITTY_IDLE.blinkAmount(time, st.events) : 0;
  let yawDeg = 0, earL = 0, earR = 0, gaze = 0, slowBlink = 0;

  if (lifeOn) {
    const lifeSeed = opts.lifeSeed != null ? opts.lifeSeed : KITTY_LIFE.DEFAULT_SEED;
    const s = KITTY_LIFE.sample(time, lifeSeed);
    earL = s.earL; earR = s.earR; gaze = s.gaze; slowBlink = s.slowBlink;
    yawDeg = s.yaw;
    if (model.gaze) model.gaze.setGaze(gaze, 0).snap();
    if (slowBlink > 0) blink = Math.max(blink, slowBlink);
    // Check head tether violation if yawing (rarely triggered, matches kitty-life.js).
    if (Math.abs(yawDeg) > 1e-4 && st.lifeTether.resolveTransforms) {
      const checkTr = {
        torso: tr.torso,
        head: { pivot: st.headC, rotZ: sway, rotY: yawDeg * DEG, dx: tr.head.dx, dy: tr.head.dy, dz: tr.head.dz },
        frontPawL: tr.frontPawL, frontPawR: tr.frontPawR, hindPawL: tr.hindPawL, hindPawR: tr.hindPawR,
        tail: tr.tail,
      };
      st.lifeTether.resolveTransforms(checkTr, { t: time, planted: ALL });
      for (let i = 0; i < 4 && st.lifeTether.report().violations.some(v => v.startsWith("head:")); i++) {
        yawDeg = i === 3 ? 0 : yawDeg * 0.5;
        checkTr.head.rotY = yawDeg * DEG;
        st.lifeTether.resolveTransforms(checkTr, { t: time, planted: ALL });
      }
    }
  }
  if (model.eyes && model.eyes.setBlink) model.eyes.setBlink(blink);

  G.setShift(frame, 0, tr.torso.dx, tr.torso.dy, tr.torso.dz);
  if (window.KITTY_TAIL_FLOAT && st.pose === "stand") KITTY_TAIL_FLOAT.pinTailToTorso(frame, st.tailRoot, tr.torso, G);
  else G.setShift(frame, 1, tr.tail.dx, tr.tail.dy, tr.tail.dz);
  if (Math.abs(yawDeg) > 1e-6) {
    // RotZ(sway) * RotY(yaw) around headC, then translate by tr.head
    G.setTRS(frame, 2, st.headC, 1, 1, 1, 0, yawDeg * DEG, sway, tr.head.dx, tr.head.dy, tr.head.dz, "ZY");
  } else {
    G.setRotZShift(frame, 2, st.headC, sway, tr.head.dx, tr.head.dy, tr.head.dz);
  }
  G.setShift(frame, 3, tr.frontPawL.dx, tr.frontPawL.dy, tr.frontPawL.dz);
  G.setShift(frame, 4, tr.frontPawR.dx, tr.frontPawR.dy, tr.frontPawR.dz);
  G.setShift(frame, 5, tr.hindPawL.dx, tr.hindPawL.dy, tr.hindPawL.dz);
  G.setShift(frame, 6, tr.hindPawR.dx, tr.hindPawR.dy, tr.hindPawR.dz);
  frame.tailRoot[0] = st.tailRoot[0]; frame.tailRoot[1] = st.tailRoot[1]; frame.tailRoot[2] = st.tailRoot[2];
  frame.tailPitch = 0; frame.tailYaw = tailYaw; frame.tailYawDiv = 0.35;
  frame.ear = (earL > 0 || earR > 0)
    ? { mode: 1, L: earL, R: earR, pvL: st.ears.L, pvR: st.ears.R, splitX: st.ears.splitX }
    : null;
  frame.base = data;

  if (window.KITTY_IDLE) {
    KITTY_IDLE.current = { t: time, pose: name, blink, torsoDy, headDy, tether: st.tether.report(), seed, gpu: true };
  }
  if (name === "sit" && window.KITTY_SIT_SHAPE) KITTY_SIT_SHAPE.idle(frame, st, time, tr);
  if (lifeOn && window.KITTY_LIFE) {
    KITTY_LIFE.current = { t: time, pose: name, earL: earL * 25, earR: earR * 25, gaze, yaw: yawDeg, slowBlink, blink, tether: st.tether.report(), gpu: true };
  }
  return frame;
}

function getLocations(gl, prog) {
  return {
    uEarMode: gl.getUniformLocation(prog, "uEarMode"),
    uEarL: gl.getUniformLocation(prog, "uEarL"),
    uEarR: gl.getUniformLocation(prog, "uEarR"),
    uEarPivotL: gl.getUniformLocation(prog, "uEarPivotL"),
    uEarPivotR: gl.getUniformLocation(prog, "uEarPivotR"),
    uEarSplitX: gl.getUniformLocation(prog, "uEarSplitX"),
  };
}

function bind(gl, locs, frame) {
  if (!locs) return;
  const ear = frame && frame.ear;
  if (!ear) {
    gl.uniform1f(locs.uEarMode, 0);
    return;
  }
  gl.uniform1f(locs.uEarMode, ear.mode);
  gl.uniform1f(locs.uEarL, ear.L);
  gl.uniform1f(locs.uEarR, ear.R);
  gl.uniform3fv(locs.uEarPivotL, ear.pvL);
  gl.uniform3fv(locs.uEarPivotR, ear.pvR);
  gl.uniform1f(locs.uEarSplitX, ear.splitX);
}

const api = { applyGpu, VS_GLSL, getLocations, bind, earPivots };
if (typeof window !== "undefined") window.KITTY_IDLE_GPU = api;
if (typeof globalThis !== "undefined") globalThis.KITTY_IDLE_GPU = api;
})();
