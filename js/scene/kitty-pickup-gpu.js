/* ==== kitty-pickup-gpu.js — pickup grab, lift, ~70° dangle & shadow fade on GPU ====
 * Same timeline and spring math as kitty-pickup.js, with tail droop/roll and
 * kt3 paw shadow fade moved into the vertex shader (0 KB/frame upload).
 */
(function () {
"use strict";

const CYCLE = 4.5;
const FRONT_BEAN_TILT = 35 * Math.PI / 180;
const GRAB = 0.30, UP = 0.70, LOWER = 3.30;
const PAW_DOWN = 3.85, TORSO_DOWN = 3.93, HEAD_DOWN = 4.05, END = 4.25;
const HEAD = ["head", "ears", "eyes", "faceDetails"];
const PAWS = ["frontPawL", "frontPawR", "hindPawL", "hindPawR"];
const clamp = x => Math.max(0, Math.min(1, x));
const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, u) => a + (b - a) * u;

const VS_GLSL = [
  "uniform vec4 uShadowFade;",
  "uniform vec4 uShadowC01;",
  "uniform vec4 uShadowC23;",
  "uniform vec3 uFloorRgb;",
  "void kittyShadowGpuVS(inout vec3 pos, inout vec3 col) {",
  "  if (uShadowFade.x + uShadowFade.y + uShadowFade.z + uShadowFade.w <= 1e-5) return;",
  "  vec2 cs[4];",
  "  cs[0] = uShadowC01.xy; cs[1] = uShadowC01.zw;",
  "  cs[2] = uShadowC23.xy; cs[3] = uShadowC23.zw;",
  "  float fs[4];",
  "  fs[0] = uShadowFade.x; fs[1] = uShadowFade.y;",
  "  fs[2] = uShadowFade.z; fs[3] = uShadowFade.w;",
  "  int best = 0; float bd = 1e9;",
  "  for (int i = 0; i < 4; i++) {",
  "    vec2 d = pos.xz - cs[i]; float dd = dot(d, d);",
  "    if (dd < bd) { bd = dd; best = i; }",
  "  }",
  "  float fade = fs[best];",
  "  if (fade <= 1e-5) return;",
  "  float scale = fade >= 1.0 ? 0.0 : 1.0 - 0.55 * fade;",
  "  vec2 c = cs[best];",
  "  pos.x = c.x + (pos.x - c.x) * scale;",
  "  pos.z = c.y + (pos.z - c.y) * scale;",
  "  col = mix(uFloorRgb, col, 1.0 - fade);",
  "}"
].join("\n");

function pointRotate(p, ax, az) {
  const cx = Math.cos(ax), sx = Math.sin(ax), cz = Math.cos(az), sz = Math.sin(az);
  const y = p[1] * cx - p[2] * sx, z = p[1] * sx + p[2] * cx;
  return [p[0] * cz - y * sz, p[0] * sz + y * cz, z];
}
function center(d, parts) {
  const c = [0, 0, 0]; let n = 0;
  for (const p of parts) for (let v = p.start; v < p.start + p.count; v++) {
    c[0] += d[v * 13]; c[1] += d[v * 13 + 1]; c[2] += d[v * 13 + 2]; n++;
  }
  return c.map(x => x / (n || 1));
}
function boxCorners(d, part) {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (let v = part.start; v < part.start + part.count; v++) {
    const o = v * 13;
    if (d[o] < x0) x0 = d[o]; if (d[o] > x1) x1 = d[o];
    if (d[o+1] < y0) y0 = d[o+1]; if (d[o+1] > y1) y1 = d[o+1];
    if (d[o+2] < z0) z0 = d[o+2]; if (d[o+2] > z1) z1 = d[o+2];
  }
  const pts = [];
  for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) pts.push([x, y, z]);
  return pts;
}
function minYOfMat(corners, mats, partId) {
  const m = partId * 16;
  let lo = Infinity;
  for (let i = 0; i < corners.length; i++) {
    const p = corners[i];
    const y = mats[m + 1] * p[0] + mats[m + 5] * p[1] + mats[m + 9] * p[2] + mats[m + 13];
    if (y < lo) lo = y;
  }
  return lo;
}

let st = null;
function stateFor(model, data) {
  if (st) return st;
  const P = Object.fromEntries(model.parts.map(p => [p.name, p]));
  let lo = Infinity, hi = -Infinity;
  for (const p of model.parts) {
    if (p.name === "shadows") continue;
    for (let v = p.start; v < p.start + p.count; v++) {
      const y = data[v * 13 + 1];
      if (y < lo) lo = y; if (y > hi) hi = y;
    }
  }
  const shadowC = [0, 0, 0, 0, 0, 0, 0, 0];
  if (P.shadows) {
    const per = P.shadows.count / PAWS.length;
    for (let i = 0; i < PAWS.length; i++) {
      const o = (P.shadows.start + i * per) * 13;
      shadowC[i * 2] = data[o];
      shadowC[i * 2 + 1] = data[o + 2];
    }
  }
  const pawCorners = {};
  for (const n of PAWS) pawCorners[n] = boxCorners(data, P[n]);
  st = {
    P,
    bodyH: hi - lo,
    headC: center(data, HEAD.map(n => P[n])),
    torsoC: center(data, [P.torso]),
    tailRoot: KITTY_GPU_PARTS.tailRootOf(model, data),
    pawC: Object.fromEntries(PAWS.map(n => [n, center(data, [P[n]])])),
    pawCorners,
    torsoCorners: boxCorners(data, P.torso),
    headCorners: boxCorners(data, P.head),
    tailCorners: boxCorners(data, P.tail),
    shadowC,
    floorRgb: model.meta.floorRgb,
    tether: KITTY_TETHER.create(model, data, "stand"),
    frame: KITTY_GPU_PARTS.makeIdentity(),
    outFrame: KITTY_GPU_PARTS.makeIdentity(),
  };
  return st;
}

function applyGpu(model, t, pose, data, opts) {
  if ((pose || "stand") !== "stand" || !window.KITTY_GPU_PARTS) return null;
  const time = Number(t) || 0;
  const u = ((time % CYCLE) + CYCLE) % CYCLE;
  stateFor(model, data);
  const seed = opts && opts.seed != null ? opts.seed : 2;
  const G = KITTY_GPU_PARTS;

  let surprise = 0, relaxed = 0;
  if (u >= GRAB && u < END) {
    surprise = smooth((u - GRAB) / 0.10) * (1 - smooth((u - 1.35) / 0.55));
    relaxed = smooth((u - 1.85) / 0.45) * (1 - smooth((u - LOWER) / 0.65));
  }

  if (u < GRAB || u >= END) {
    for (const p of Object.values(st.tether.pieces)) p.loose = null;
    if (model.squint) model.squint.setSquint(0);
    const idleF = window.KITTY_IDLE_GPU ? KITTY_IDLE_GPU.applyGpu(model, time, "stand", data, { seed }) : null;
    if (window.KITTY_PICKUP) KITTY_PICKUP.current = { t: time, u, phase: "idle", active: false, gpu: true };
    return idleF;
  }

  const H = st.bodyH * 1.2;
  const lift = tt => {
    const k = clamp((tt - GRAB) / (UP - GRAB));
    return H * (1.35 * k + 0.30 * k * k - 0.65 * k * k * k);
  };
  let headY = 0, bodyY = 0, phase = "hold", sy = 1;
  let pitchWeight = 0, swing = 0, side = 0, paddle = 0, limp = 0;

  if (u < LOWER) {
    headY = lift(u);
    let separation;
    if (u < UP) {
      phase = "lift";
      separation = lerp(0.030 * smooth((u - GRAB) / 0.16), 0.020, smooth((u - GRAB - 0.16) / 0.24));
    } else {
      phase = u < 1.35 ? "paddle" : u < 2.05 ? "slowing" : "limp";
      const tt = u - UP;
      separation = 0.017 + 0.003 * Math.exp(-4.2 * tt) * Math.cos(2 * Math.PI * 1.7 * tt);
    }
    bodyY = Math.max(0, headY - separation);
    const tt = u - GRAB - 0.04;
    if (tt > 0) {
      const decay = Math.exp(-6.5 * tt);
      pitchWeight = 1 - decay * (Math.cos(10.0 * tt) + (6.5 / 10.0) * Math.sin(10.0 * tt));
    }
    const fade = 1 - smooth((u - 3.0) / 0.30);
    const env = smooth((u - GRAB - 0.12) / 0.30) * Math.exp(-0.85 * Math.max(0, u - GRAB - 0.4));
    swing = 0.13 * env * Math.sin(2 * Math.PI * 1.1 * Math.max(0, u - GRAB)) * fade;
    side = 0.09 * env * Math.sin(2 * Math.PI * 0.95 * Math.max(0, u - GRAB) + 0.8) * fade;
    paddle = smooth((u - GRAB - 0.12) / 0.15) * (1 - smooth((u - 0.65) / 1.40));
    limp = smooth((u - 1.80) / 0.55);
  } else if (u < PAW_DOWN) {
    phase = "lower";
    const k = smooth((u - LOWER) / (PAW_DOWN - LOWER));
    headY = lerp(H, 0.020, k);
    pitchWeight = 1 - smooth((u - LOWER) / (PAW_DOWN - LOWER - 0.06));
    bodyY = headY - lerp(0.017, 0.008, k);
    limp = 1 - smooth((u - LOWER) / 0.25);
  } else if (u < TORSO_DOWN) {
    phase = "paw contact";
    const k = smooth((u - PAW_DOWN) / (TORSO_DOWN - PAW_DOWN));
    bodyY = lerp(0.012, 0, k);
    headY = lerp(0.020, 0.012, k);
  } else if (u < HEAD_DOWN) {
    phase = "torso settle";
    const k = (u - TORSO_DOWN) / (HEAD_DOWN - TORSO_DOWN);
    bodyY = 0.002 * Math.sin(Math.PI * k);
    sy = 1 - 0.06 * Math.sin(Math.PI * k);
    headY = lerp(0.012, 0, smooth(k));
  } else {
    phase = "head settle";
    const k = clamp((u - HEAD_DOWN) / (END - HEAD_DOWN));
    headY = k < 0.7 ? -0.0032 * Math.sin(Math.PI * k / 0.7) : 0;
    bodyY = 0;
  }

  const w = Math.max(0, pitchWeight), wg = clamp(w);
  const pitch = -70 * Math.PI / 180 * w + swing;
  const roll = side;
  const pawsPlanted = u < GRAB + 0.06 || u >= PAW_DOWN;

  const headWorld = [st.headC[0], st.headC[1] + headY, st.headC[2]];
  const levelTorso = [st.torsoC[0], st.torsoC[1] + bodyY, st.torsoC[2]];
  const frontOffset = pointRotate([0, 0, 0.096], pitch, roll);
  const pendulum = pointRotate([-frontOffset[0], -0.125 - frontOffset[1], -0.005 - frontOffset[2]], swing * 0.65, side);
  const hangingTorso = [headWorld[0] + pendulum[0], headWorld[1] + pendulum[1], headWorld[2] + pendulum[2]];
  hangingTorso[1] -= Math.max(0, (headY - bodyY) - 0.017);

  const torso = levelTorso.map((v, i) => lerp(v, hangingTorso[i], wg));
  if (pawsPlanted && u >= PAW_DOWN) { torso[0] = levelTorso[0]; torso[1] = levelTorso[1]; torso[2] = levelTorso[2]; }
  const td = [torso[0] - st.torsoC[0], torso[1] - st.torsoC[1], torso[2] - st.torsoC[2]];
  const place = d => [td[0] + (d[0] - td[0]) / 0.82, td[1] + (d[1] - td[1]) / 0.82, td[2] + (d[2] - td[2]) / 0.82];

  headWorld[1] -= sy < 1 ? 0.0028 * (1 - sy) / 0.06 : 0;
  const hd = place([0, headWorld[1] - st.headC[1], 0]);

  const pt = Math.max(0, u - GRAB);
  const speedTime = Math.min(pt, 1.5);
  const cycles = 4.2 * speedTime - 1.15 * speedTime * speedTime + 0.75 * Math.max(0, pt - 1.5);
  const ang = 2 * Math.PI * cycles;
  const phases = [0, Math.PI, Math.PI, 0];

  const sxz = 1 / Math.sqrt(sy);
  const tr = {
    torso: { pivot: st.torsoC, sx: sxz, sy, sz: sxz, rotX: pitch, rotZ: roll, dx: td[0], dy: td[1], dz: td[2] },
    head: { pivot: st.headC, rotZ: 0, dx: hd[0], dy: hd[1], dz: hd[2] },
  };
  for (let i = 0; i < PAWS.length; i++) {
    const n = PAWS[i];
    if (pawsPlanted) {
      tr[n] = { pivot: st.pawC[n], rotX: 0, rotZ: 0, dx: 0, dy: 0, dz: 0 };
      continue;
    }
    const c = st.pawC[n], front = i < 2, sign = c[0] < 0 ? -1 : 1;
    const hangLocal = front ? [sign * 0.041, 0.033, 0.099] : [sign * 0.044, -0.082, 0.066];
    const pawSwing = pointRotate(hangLocal, swing * 0.5, side);
    const ph = ang + phases[i];
    const stroke = 0.0145 * paddle;
    const sway = limp * 0.0035 * Math.sin(2 * Math.PI * 1.1 * u - 0.8 + i * 0.25);
    const target = [
      torso[0] + pawSwing[0] + sway,
      torso[1] + pawSwing[1] + stroke * Math.cos(ph) - 0.006 * limp,
      torso[2] + pawSwing[2] + stroke * Math.sin(ph) + sway * 0.5,
    ];
    const restPos = [c[0] + td[0], c[1] + td[1], c[2] + td[2]];
    let delta = restPos.map((v, k) => lerp(v, target[k], wg) - c[k]);
    if (u < UP) {
      const release = smooth((u - (GRAB + 0.06)) / 0.07);
      delta = delta.map(v => v * release);
    }
    if (u >= LOWER && u < PAW_DOWN) {
      const k = smooth((u - (PAW_DOWN - 0.18)) / 0.18);
      delta = [delta[0] * (1 - k), lerp(delta[1], 0, k), delta[2] * (1 - k)];
    }
    const bottomExtent = 0.014 + 0.014 * wg;
    delta[1] = Math.max(bottomExtent - c[1], delta[1]);
    if (u < GRAB + 0.08) delta[1] = Math.max(0, delta[1]);
    const pd = place(delta);
    tr[n] = { pivot: c, rotX: pitch * 0.22, rotZ: roll, dx: pd[0], dy: pd[1], dz: pd[2] };
  }

  const rootLocal = st.tailRoot.map((v, i) => v - st.torsoC[i]);
  const rotatedRoot = pointRotate(rootLocal, pitch, roll);
  const rootLen = Math.hypot(rotatedRoot[0], rotatedRoot[1], rotatedRoot[2]) || 1;
  for (let k = 0; k < 3; k++) rotatedRoot[k] += rotatedRoot[k] / rootLen * 0.004 * wg;
  rotatedRoot[2] -= 0.010 * wg;
  const tailD = place(td.map((v, i) => v + rotatedRoot[i] - rootLocal[i]));
  const tailAngle = -65 * Math.PI / 180 * w;
  tr.tail = { root: st.tailRoot, pitchBase: tailAngle, pitch: -1.45 * w, pitchDiv: 1.0, yaw: 0, roll, dx: tailD[0], dy: tailD[1], dz: tailD[2] };

  for (const n of Object.keys(st.tether.pieces)) {
    const extraDist = n === "head" ? 0.012 : n === "tail" ? 0.018 : 0.030;
    if (u < LOWER) st.tether.loosen(n, extraDist, 20, time - (u - GRAB));
    else {
      const held = extraDist * (0.5 + 0.5 * Math.cos(Math.PI * (LOWER - GRAB) / 20));
      st.tether.loosen(n, held, END - LOWER, time - (u - LOWER));
    }
  }
  if (st.tether.resolveTransforms) st.tether.resolveTransforms(tr, { t: time, planted: pawsPlanted ? PAWS : [] });

  // Keep the held head on its vertical path.
  if (!pawsPlanted) {
    const hc = [st.headC[0] + tr.head.dx, st.headC[1] + tr.head.dy, st.headC[2] + tr.head.dz];
    const aw = smooth((u - GRAB - 0.06) / 0.14) * (1 - smooth((u - (PAW_DOWN - 0.18)) / 0.18));
    const anchor = [0, 1, 2].map(k => (headWorld[k] - hc[k]) * aw);
    // Clamp so no part dips below y=0.
    const tmp = G.setIdentity(st.frame);
    G.setTRS(tmp, 0, st.torsoC, sxz, sy, sxz, pitch, 0, roll, tr.torso.dx, tr.torso.dy, tr.torso.dz, "ZX");
    G.setShift(tmp, 2, tr.head.dx, tr.head.dy, tr.head.dz);
    for (let i = 0; i < 4; i++) {
      const p = tr[PAWS[i]];
      G.setTRS(tmp, 3 + i, p.pivot, 1, 1, 1, p.rotX, 0, p.rotZ, p.dx, p.dy, p.dz, "ZX");
    }
    let lowest = Math.min(minYOfMat(st.torsoCorners, tmp.mats, 0), minYOfMat(st.headCorners, tmp.mats, 2));
    for (let i = 0; i < 4; i++) lowest = Math.min(lowest, minYOfMat(st.pawCorners[PAWS[i]], tmp.mats, 3 + i));
    if (lowest + anchor[1] < 0) anchor[1] = -lowest;
    for (const k of ["torso", "head", "tail", ...PAWS]) {
      tr[k].dx += anchor[0]; tr[k].dy += anchor[1]; tr[k].dz += anchor[2];
    }
  }

  const frame = G.setIdentity(st.frame);
  G.setTRS(frame, 0, st.torsoC, sxz, sy, sxz, pitch, 0, roll, tr.torso.dx, tr.torso.dy, tr.torso.dz, "ZX");
  if (window.KITTY_TAIL_FLOAT) KITTY_TAIL_FLOAT.pinTailToTorso(frame, st.tailRoot, tr.torso, G);
  else G.setShift(frame, 1, tr.tail.dx, tr.tail.dy, tr.tail.dz);
  G.setShift(frame, 2, tr.head.dx, tr.head.dy, tr.head.dz);
  // Tilt only the front paws around their own centers so the pink pads face +z (front camera).
  // Applied after the anchor/floor clamp so the positions of every other part stay unchanged.
  const beanEase = pawsPlanted ? 0 : smooth((u - (GRAB + 0.06)) / (UP - (GRAB + 0.06)))
    * (u < LOWER ? 1 : 1 - smooth((u - LOWER) / (PAW_DOWN - 0.06 - LOWER)));
  for (let i = 0; i < 4; i++) {
    const p = tr[PAWS[i]];
    const beanTilt = i < 2 ? -FRONT_BEAN_TILT * beanEase : 0;
    G.setTRS(frame, 3 + i, p.pivot, 1, 1, 1, p.rotX + beanTilt, 0, p.rotZ, p.dx, p.dy, p.dz, "ZX");
  }
  frame.tailRoot[0] = st.tailRoot[0]; frame.tailRoot[1] = st.tailRoot[1]; frame.tailRoot[2] = st.tailRoot[2];
  if (window.KITTY_TAIL_FLOAT) {
    frame.tailPitchBase = 0;
    frame.tailPitch = -0.65 * w;
    frame.tailPitchDiv = 0.85;
    frame.tailYaw = 0;
    frame.tailRoll = 0;
  } else {
    frame.tailPitchBase = tailAngle;
    frame.tailPitch = -1.45 * w;
    frame.tailPitchDiv = 1.0;
    frame.tailYaw = 0;
    frame.tailRoll = roll;
  }

  // Shadow fade per paw height (kt3).
  const fades = [0, 0, 0, 0];
  for (let i = 0; i < 4; i++) {
    const m = Math.max(0, minYOfMat(st.pawCorners[PAWS[i]], frame.mats, 3 + i));
    const ft = clamp(m / 0.16);
    fades[i] = ft * ft * (3 - 2 * ft);
  }
  frame.shadow = { fades, c01: st.shadowC.slice(0, 4), c23: st.shadowC.slice(4, 8), floorRgb: st.floorRgb };

  let outF = frame;
  let wIdle = 0;
  if (u < GRAB + 0.10) wIdle = 1 - smooth((u - GRAB) / 0.10);
  else if (u > END - 0.12) wIdle = smooth((u - (END - 0.12)) / 0.12);
  if (wIdle > 0 && window.KITTY_IDLE_GPU) {
    const idleF = KITTY_IDLE_GPU.applyGpu(model, time, "stand", data, { seed });
    if (idleF) {
      outF = G.blendFrames(st.outFrame, frame, idleF, wIdle);
      outF.tailPitchBase = (frame.tailPitchBase || 0) * (1 - wIdle);
      outF.tailPitchDiv = 1.0;
      outF.tailRoll = (frame.tailRoll || 0) * (1 - wIdle);
      outF.shadow = frame.shadow;
    }
  }

  if (model.eyes) {
    if (surprise > 0 || wIdle === 0) model.eyes.setBlink(0);
  }
  if (model.squint) model.squint.setSquint(0.48 * relaxed);
  outF.eyeScale = surprise > 0 ? [1, 1 + 0.10 * surprise, 0] : [1, 1, 0];
  outF.base = data;

  if (window.KITTY_PICKUP) {
    KITTY_PICKUP.current = { t: time, u, phase, active: true, planted: pawsPlanted, paddle, limp, pitch: -pitch * 180 / Math.PI, tether: st.tether.report(), gpu: true };
  }
  return outF;
}

function getLocations(gl, prog) {
  return {
    uShadowFade: gl.getUniformLocation(prog, "uShadowFade"),
    uShadowC01: gl.getUniformLocation(prog, "uShadowC01"),
    uShadowC23: gl.getUniformLocation(prog, "uShadowC23"),
    uFloorRgb: gl.getUniformLocation(prog, "uFloorRgb"),
  };
}
function bind(gl, locs, frame) {
  if (!locs) return;
  const sh = frame && frame.shadow;
  if (!sh) {
    gl.uniform4f(locs.uShadowFade, 0, 0, 0, 0);
    return;
  }
  gl.uniform4fv(locs.uShadowFade, sh.fades);
  gl.uniform4fv(locs.uShadowC01, sh.c01);
  gl.uniform4fv(locs.uShadowC23, sh.c23);
  gl.uniform3fv(locs.uFloorRgb, sh.floorRgb);
}

const api = { applyGpu, VS_GLSL, getLocations, bind, CYCLE };
if (typeof window !== "undefined") window.KITTY_PICKUP_GPU = api;
if (typeof globalThis !== "undefined") globalThis.KITTY_PICKUP_GPU = api;
})();
