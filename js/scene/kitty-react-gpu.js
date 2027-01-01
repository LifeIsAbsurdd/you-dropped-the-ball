/* ==== kitty-react-gpu.js — happy & shocked reactions on GPU ====
 * Same motion, ear bends, eye widen/pupil, happy tail swish, and shocked tail
 * puff/straighten as kitty-react.js. Uses static aTailRing attribute for shocked tail.
 */
(function () {
"use strict";

const DURATION = 2.5, CYCLE = 3.5;
const PAWS = ["frontPawL", "frontPawR", "hindPawL", "hindPawR"];
const PIECES = ["head", ...PAWS, "tail"];
const DEG = Math.PI / 180;
const clamp = x => Math.max(0, Math.min(1, x));
const sm = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, x) => a + (b - a) * x;

const VS_GLSL = [
  "uniform float uTailSwishAmp;",
  "uniform float uTailSwishPhase;",
  "uniform float uTailPuff;",
  "uniform float uTailStraight;",
  "uniform vec3 uTailDir;",
  "void kittyReactTailGpuVS(inout vec3 pos, inout vec3 norm, vec2 uv, vec4 tailRing) {",
  "  if (abs(uTailSwishAmp) > 1e-6) {",
  "    float u = clamp((uv.y - 0.035) / 0.65, 0.0, 1.0);",
  "    float w = u * u * (3.0 - 2.0 * u);",
  "    float a = uTailSwishAmp * w * sin(uTailSwishPhase - 0.8 * uv.y);",
  "    float c = cos(a), s = sin(a);",
  "    float x = pos.x - uTailRoot.x, z = pos.z - uTailRoot.z;",
  "    pos.x = uTailRoot.x + x * c + z * s;",
  "    pos.z = uTailRoot.z - x * s + z * c;",
  "    float nx = norm.x, nz = norm.z;",
  "    norm.x = nx * c + nz * s;",
  "    norm.z = -nx * s + nz * c;",
  "  }",
  "  if (uTailPuff > 1e-6 || uTailStraight > 1e-6) {",
  "    float u = clamp((uv.y - 0.035) / 0.35, 0.0, 1.0);",
  "    float w = u * u * (3.0 - 2.0 * u);",
  "    float rad = 1.0 + 0.4 * uTailPuff * w;",
  "    vec3 gc = tailRing.xyz;",
  "    vec3 straight = uTailRoot + uTailDir * tailRing.w;",
  "    vec3 c = mix(gc, straight, uTailStraight * w);",
  "    pos = c + (pos - gc) * rad;",
  "  }",
  "}"
].join("\n");

function buildTailRings(model) {
  const out = new Float32Array(model.nV * 4);
  const tail = model.parts.find(p => p.name === "tail");
  if (!tail) return out;
  const rest = model.raw;
  const groups = new Map();
  for (let v = tail.start; v < tail.start + tail.count; v++) {
    const key = Math.round(rest[v * 13 + 7] * 1000);
    if (!groups.has(key)) groups.set(key, { v: rest[v * 13 + 7], idx: [], c: [0, 0, 0] });
    groups.get(key).idx.push(v);
  }
  const rings = [...groups.values()].sort((a, b) => a.v - b.v);
  let length = 0;
  rings.forEach((g, i) => {
    for (const v of g.idx) for (let k = 0; k < 3; k++) g.c[k] += rest[v * 13 + k] / g.idx.length;
    if (i) length += Math.hypot(g.c[0] - rings[i - 1].c[0], g.c[1] - rings[i - 1].c[1], g.c[2] - rings[i - 1].c[2]);
    g.length = length;
    for (const v of g.idx) {
      out[v * 4] = g.c[0]; out[v * 4 + 1] = g.c[1]; out[v * 4 + 2] = g.c[2]; out[v * 4 + 3] = length;
    }
  });
  return out;
}

function center(d, p) {
  let x = 0, y = 0, z = 0;
  for (let v = p.start; v < p.start + p.count; v++) {
    x += d[v * 13]; y += d[v * 13 + 1]; z += d[v * 13 + 2];
  }
  return [x / p.count, y / p.count, z / p.count];
}

let st = null;
function stateFor(model, data) {
  if (st && st.model === model) return st;
  const P = Object.fromEntries(model.parts.map(p => [p.name, p]));
  let minY = Infinity, maxY = -Infinity, tMin = Infinity, tMax = -Infinity;
  for (const p of model.parts) {
    if (p.name === "shadows") continue;
    for (let v = p.start; v < p.start + p.count; v++) {
      const y = data[v * 13 + 1];
      if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
  }
  for (let v = P.torso.start; v < P.torso.start + P.torso.count; v++) {
    const y = data[v * 13 + 1];
    if (y < tMin) tMin = y; if (y > tMax) tMax = y;
  }
  // Ring 0 center matches kitty-react.js st.rings[0].c
  const groups = new Map();
  for (let v = P.tail.start; v < P.tail.start + P.tail.count; v++) {
    const key = Math.round(data[v * 13 + 7] * 1000);
    if (!groups.has(key)) groups.set(key, { v: data[v * 13 + 7], idx: [], c: [0, 0, 0] });
    groups.get(key).idx.push(v);
  }
  const rings = [...groups.values()].sort((a, b) => a.v - b.v);
  const r0 = rings[0];
  for (const v of r0.idx) for (let k = 0; k < 3; k++) r0.c[k] += data[v * 13 + k] / r0.idx.length;

  const dir = [-0.30, 0.85, -0.43];
  const dl = Math.hypot(...dir);
  for (let k = 0; k < 3; k++) dir[k] /= dl;

  const ears = window.KITTY_IDLE_GPU ? KITTY_IDLE_GPU.earPivots(model, data) : { L: [0,0,0], R: [0,0,0], splitX: 0 };
  st = {
    model, P,
    torsoC: center(data, P.torso),
    headC: center(data, P.head),
    tMin, tMax, bodyH: maxY - minY,
    root: KITTY_GPU_PARTS.tailRootOf(model, data),
    tailDir: dir,
    ears,
    tether: KITTY_TETHER.create(model, data, "stand"),
    frame: KITTY_GPU_PARTS.makeIdentity(),
  };
  return st;
}

function expression(kind, u) {
  if (u >= 2.3) return 0;
  if (kind === "happy") return u < 1.85 ? sm(u / 0.14) : 1 - sm((u - 1.85) / 0.45);
  if (u < 0.15) return sm(u / 0.15);
  if (u < 1.55) return 1;
  return 1 - sm((u - 1.55) / 0.75);
}

function applyGpu(model, t, pose, data) {
  if ((pose || "stand") !== "stand" || !window.KITTY_GPU_PARTS || !window.KITTY_REACT) return null;
  const q = new URLSearchParams(location.search || "");
  const kind = (window.KITTY_REACT && KITTY_REACT.kind) || q.get("react");
  if (kind !== "happy" && kind !== "shocked") return null;
  const time = Math.max(0, Number(t) || 0);
  const u = time % CYCLE;
  stateFor(model, data);
  const G = KITTY_GPU_PARTS;
  const frame = G.setIdentity(st.frame);
  const e = expression(kind, u);

  let sy = 1, td = [0, 0, 0], hd = [0, 0, 0], lift = 0, planted = true;
  let phase = u >= DURATION ? "pause" : "settle";
  let headPitch = 0, headRoll = 0, bodyPitch = 0;
  const H = 0.4 * st.bodyH;
  const bottom = st.tMin - st.torsoC[1], top = st.tMax - st.torsoC[1];
  const grounded = s => bottom * (1 - Math.min(s, 1)) + 0.017 * Math.max(0, 1 - s);

  if (kind === "happy") {
    if (u < 0.20) { phase = "anticipation"; sy = 1 - 0.24 * sm(u / 0.20); td[1] = grounded(sy); }
    else if (u < 0.28) { phase = "launch"; const k = sm((u - 0.20) / 0.08); sy = lerp(0.76, 1.12, k); td[1] = lerp(grounded(0.76), 0.008, k); }
    else if (u < 0.94) {
      phase = "air"; planted = false;
      const a = (u - 0.28) / 0.66, arc = 4 * a * (1 - a);
      lift = H * arc;
      td[1] = u < 0.38 ? lerp(0.008, lift, sm((u - 0.28) / 0.10)) : lift;
      sy = lerp(1.12, 1, sm((u - 0.28) / 0.18));
      hd[1] = 0.006 * Math.sin(Math.PI * a);
    } else if (u < 1.50) {
      phase = "landing";
      const a = u - 0.94;
      const qq = a < 0.12 ? sm(a / 0.12) : a < 0.30 ? 1 - sm((a - 0.12) / 0.18) : 0;
      sy = 1 - 0.20 * qq; td[1] = grounded(sy);
      if (a > 0.30) sy = 1 + 0.045 * Math.sin(Math.PI * (a - 0.30) / 0.26);
    }
    headRoll = 6 * DEG * e * Math.sin(2 * Math.PI * u / 0.9);
  } else if (u < DURATION) {
    phase = u < 0.15 ? "flinch" : u < 1.55 ? "hold" : u < 2.3 ? "recover" : "settle";
    td = [0, 0.010 * e, -0.026 * e];
    hd = [0, 0.010 * e, -0.014 * e];
    bodyPitch = -9 * DEG * e;
    headPitch = -12 * DEG * e;
    sy = 1 + 0.06 * e;
  }

  const sxz = 1 / Math.sqrt(sy);
  const place = d => [td[0] + (d[0] - td[0]) / 0.82, td[1] + (d[1] - td[1]) / 0.82, td[2] + (d[2] - td[2]) / 0.82];
  const headDelta = place([td[0] + hd[0], td[1] + top * (sy - 1) + hd[1], td[2] + hd[2] + top * Math.sin(bodyPitch)]);
  const pawDelta = planted ? [0, 0, 0] : place([0, lift, 0]);

  const ro = st.root.map((x, k) => x - st.torsoC[k]);
  const ry = ro[1] * sy, rz = ro[2] / Math.sqrt(sy);
  const co = Math.cos(bodyPitch), si = Math.sin(bodyPitch);
  const tailD = place([td[0], td[1] + ry * co - rz * si - ro[1], td[2] + ry * si + rz * co - ro[2]]);
  if (kind === "happy" && u < 2.3) {
    const env = sm(u / 0.15) * (1 - sm((u - 1.9) / 0.4));
    tailD[2] += -0.0015 * env / 0.82;
  }

  const tr = {
    torso: { pivot: st.torsoC, sx: sxz, sy, sz: sxz, rotX: bodyPitch, rotZ: 0, dx: td[0], dy: td[1], dz: td[2] },
    head: { pivot: st.headC, rotX: headPitch, rotZ: headRoll, dx: headDelta[0], dy: headDelta[1], dz: headDelta[2] },
    frontPawL: { dx: pawDelta[0], dy: pawDelta[1], dz: pawDelta[2] },
    frontPawR: { dx: pawDelta[0], dy: pawDelta[1], dz: pawDelta[2] },
    hindPawL: { dx: pawDelta[0], dy: pawDelta[1], dz: pawDelta[2] },
    hindPawR: { dx: pawDelta[0], dy: pawDelta[1], dz: pawDelta[2] },
    tail: { root: st.root, pitch: 0, yaw: 0, dx: tailD[0], dy: tailD[1], dz: tailD[2] },
  };
  for (const n of PIECES) if (st.tether.pieces[n]) st.tether.pieces[n].loose = null;
  if (kind === "happy" && u >= 0.20 && u < 1.55) {
    const start = time - (u - 0.20);
    for (const n of PIECES) st.tether.loosen(n, PAWS.includes(n) ? 0.075 : 0.06, 1.6, start);
  }
  if (st.tether.resolveTransforms) st.tether.resolveTransforms(tr, { t: time, planted: planted ? PAWS : [] });

  G.setTRS(frame, 0, st.torsoC, sxz, sy, sxz, bodyPitch, 0, 0, tr.torso.dx, tr.torso.dy, tr.torso.dz, "ZX");
  if (window.KITTY_TAIL_FLOAT) KITTY_TAIL_FLOAT.pinTailToTorso(frame, st.root, tr.torso, G);
  else G.setShift(frame, 1, tr.tail.dx, tr.tail.dy, tr.tail.dz);
  G.setTRS(frame, 2, st.headC, 1, 1, 1, headPitch, 0, headRoll, tr.head.dx, tr.head.dy, tr.head.dz, "ZX");
  G.setShift(frame, 3, tr.frontPawL.dx, tr.frontPawL.dy, tr.frontPawL.dz);
  G.setShift(frame, 4, tr.frontPawR.dx, tr.frontPawR.dy, tr.frontPawR.dz);
  G.setShift(frame, 5, tr.hindPawL.dx, tr.hindPawL.dy, tr.hindPawL.dz);
  G.setShift(frame, 6, tr.hindPawR.dx, tr.hindPawR.dy, tr.hindPawR.dz);

  frame.tailRoot[0] = st.root[0]; frame.tailRoot[1] = st.root[1]; frame.tailRoot[2] = st.root[2];
  frame.ear = e > 0 ? { mode: kind === "happy" ? 2 : 3, L: e, R: e, pvL: st.ears.L, pvR: st.ears.R, splitX: st.ears.splitX } : null;
  frame.eyeScale = (kind === "shocked" && e > 0) ? [1 + 0.22 * e, 1 + 0.22 * e, 0.0015 * e] : [1, 1, 0];

  if (kind === "happy" && u < 2.3) {
    const env = sm(u / 0.15) * (1 - sm((u - 1.65) / 0.65));
    frame.reactTail = { swishAmp: 48 * DEG * env, swishPhase: 2 * Math.PI * 3.2 * u, puff: 0, straight: 0, dir: st.tailDir };
  } else if (kind === "shocked" && e > 0) {
    const brief = u < 0.15 ? sm(u / 0.15) : u < 0.65 ? 1 : u < 1.15 ? 1 - sm((u - 0.65) / 0.5) : 0;
    frame.reactTail = { swishAmp: 0, swishPhase: 0, puff: brief, straight: e * 0.85, dir: st.tailDir };
  } else {
    frame.reactTail = null;
  }
  frame.base = data;

  KITTY_REACT.current = { t: time, u, kind, phase, planted, sy, hopHeight: H, tether: st.tether.report(), gpu: true };
  return frame;
}

function getLocations(gl, prog) {
  return {
    uTailSwishAmp: gl.getUniformLocation(prog, "uTailSwishAmp"),
    uTailSwishPhase: gl.getUniformLocation(prog, "uTailSwishPhase"),
    uTailPuff: gl.getUniformLocation(prog, "uTailPuff"),
    uTailStraight: gl.getUniformLocation(prog, "uTailStraight"),
    uTailDir: gl.getUniformLocation(prog, "uTailDir"),
  };
}
function bind(gl, locs, frame) {
  if (!locs) return;
  const rt = frame && frame.reactTail;
  if (!rt) {
    gl.uniform1f(locs.uTailSwishAmp, 0);
    gl.uniform1f(locs.uTailPuff, 0);
    gl.uniform1f(locs.uTailStraight, 0);
    return;
  }
  gl.uniform1f(locs.uTailSwishAmp, rt.swishAmp);
  gl.uniform1f(locs.uTailSwishPhase, rt.swishPhase);
  gl.uniform1f(locs.uTailPuff, rt.puff);
  gl.uniform1f(locs.uTailStraight, rt.straight);
  gl.uniform3fv(locs.uTailDir, rt.dir);
}

const api = { applyGpu, buildTailRings, VS_GLSL, getLocations, bind, DURATION, CYCLE };
if (typeof window !== "undefined") window.KITTY_REACT_GPU = api;
if (typeof globalThis !== "undefined") globalThis.KITTY_REACT_GPU = api;
})();
