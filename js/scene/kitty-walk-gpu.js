/* ==== kitty-walk-gpu.js — walk/trot frames as GPU part transforms ====
 * Same trot math as kitty-walk-trot.js. Part centers, tail pivot and rest
 * offsets are computed once. Tail sway stays a weighted bend (uv.y / 0.3),
 * applied in the vertex shader before the tail translation.
 * Fallback to the CPU trot: ?walkgpu=0
 */
(function () {
"use strict";

const CYCLE = 1.0;
const DUTY = 0.5;
const STRIDE = 0.060;
const LIFT = 0.032;
const HEAD = ["head", "ears", "eyes", "faceDetails"];
const PHASE = { frontPawL: 0, hindPawR: 0, frontPawR: 0.5, hindPawL: 0.5 };
const frac = x => ((x % 1) + 1) % 1;
const deg = Math.PI / 180;

function foot(phase) {
  const u = frac(phase);
  const half = STRIDE / 2;
  if (u < DUTY) {
    return { z: half - STRIDE * (u / DUTY), y: 0, planted: true, u };
  }
  const s = (u - DUTY) / (1 - DUTY);
  const s2 = s * s, s3 = s2 * s;
  const tangent = -STRIDE * (1 - DUTY) / DUTY;
  const z = (2 * s3 - 3 * s2 + 1) * (-half)
    + (s3 - 2 * s2 + s) * tangent
    + (-2 * s3 + 3 * s2) * half
    + (s3 - s2) * tangent;
  const y = LIFT * 0.5 * (1 - Math.cos(2 * Math.PI * s));
  return { z, y, planted: false, u };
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
  if (st) return st;
  const rest = data.slice();
  const P = Object.fromEntries(model.parts.map(p => [p.name, p]));
  const root = KITTY_GPU_PARTS.tailRootOf(model, rest);
  st = {
    rest, P,
    torsoC: center(rest, P.torso),
    headC: center(rest, P.head),
    root,
    tether: KITTY_TETHER.create(model, rest, "stand"),
    frame: KITTY_GPU_PARTS.makeIdentity(),
    seed: 2,
    blinks: window.KITTY_IDLE ? KITTY_IDLE.blinkSchedule(2) : null,
  };
  return st;
}

function placeDelta(td, delta) {
  return [
    td[0] + (delta[0] - td[0]) / 0.82,
    td[1] + (delta[1] - td[1]) / 0.82,
    td[2] + (delta[2] - td[2]) / 0.82,
  ];
}

function applyGpu(model, t, pose, data, opts) {
  if ((pose || "stand") !== "stand" || !window.KITTY_GPU_PARTS) return null;
  const time = Number(t) || 0;
  stateFor(model, data);
  // Keep one base buffer so a fresh slice from earlier modules does not reupload every frame.
  if (!st.base || st.base.length !== data.length) st.base = new Float32Array(data.length);
  st.base.set(data);
  const base = st.base;
  const ph = frac(time / CYCLE);
  const G = KITTY_GPU_PARTS;
  const frame = G.setIdentity(st.frame);

  const torsoY = 0.0200 + 0.0050 * (0.5 - 0.5 * Math.cos(4 * Math.PI * ph));
  const torsoX = 0.0012 * Math.sin(2 * Math.PI * ph);
  const torsoRoll = 2.2 * deg * Math.sin(2 * Math.PI * ph);
  const td = [torsoX, torsoY, 0];
  G.setRotZShift(frame, 0, st.torsoC, torsoRoll, td[0], td[1], td[2]);

  const hp = ph - 0.14;
  const headY = 0.0220
    + 0.0062 * (0.5 - 0.5 * Math.cos(4 * Math.PI * hp))
    + 0.0010 * Math.sin(8 * Math.PI * hp);
  const headZ = -0.005 + 0.0015 * Math.cos(4 * Math.PI * (ph - 0.22));
  const headX = 0.0010 * Math.sin(2 * Math.PI * hp);
  const headRoll = 1.2 * deg * Math.sin(2 * Math.PI * hp);
  const hd = placeDelta(td, [headX, headY, headZ]);

  const planted = [];
  const feet = {};
  const pawD = {};
  for (const n of Object.keys(PHASE)) {
    const f = foot(ph - PHASE[n]);
    feet[n] = f;
    if (f.planted) {
      planted.push(n);
      pawD[n] = [0, 0, f.z];
    } else {
      pawD[n] = placeDelta(td, [0, f.y, f.z]);
    }
  }

  const rx = st.root[0] - st.torsoC[0], ry = st.root[1] - st.torsoC[1];
  const c = Math.cos(torsoRoll), s = Math.sin(torsoRoll);
  const rootDelta = [td[0] + rx * c - ry * s - rx, td[1] + rx * s + ry * c - ry, td[2]];
  const tailD = placeDelta(td, [rootDelta[0], rootDelta[1], rootDelta[2] - 0.0008]);
  const tailYaw = 22 * deg * Math.sin(2 * Math.PI * ph - 0.4);

  const tr = {
    torso: { pivot: st.torsoC, sx: 1, sy: 1, sz: 1, rotZ: torsoRoll, dx: td[0], dy: td[1], dz: td[2] },
    head: { pivot: st.headC, rotZ: headRoll, dx: hd[0], dy: hd[1], dz: hd[2] },
    frontPawL: { dx: pawD.frontPawL[0], dy: pawD.frontPawL[1], dz: pawD.frontPawL[2] },
    frontPawR: { dx: pawD.frontPawR[0], dy: pawD.frontPawR[1], dz: pawD.frontPawR[2] },
    hindPawL: { dx: pawD.hindPawL[0], dy: pawD.hindPawL[1], dz: pawD.hindPawL[2] },
    hindPawR: { dx: pawD.hindPawR[0], dy: pawD.hindPawR[1], dz: pawD.hindPawR[2] },
    tail: { root: st.root, pitch: 0, yaw: tailYaw, yawDiv: 0.3, dx: tailD[0], dy: tailD[1], dz: tailD[2] },
  };
  if (st.tether.resolveTransforms) st.tether.resolveTransforms(tr, { t: time, planted });
  if (window.KITTY_TAIL_FLOAT) { const td = KITTY_TAIL_FLOAT.followTorso(st.root, tr.torso); tr.tail.dx = td[0]; tr.tail.dy = td[1]; tr.tail.dz = td[2]; }

  G.setRotZShift(frame, 0, st.torsoC, torsoRoll, tr.torso.dx, tr.torso.dy, tr.torso.dz);
  G.setRotZShift(frame, 2, st.headC, headRoll, tr.head.dx, tr.head.dy, tr.head.dz);
  G.setShift(frame, 3, tr.frontPawL.dx, tr.frontPawL.dy, tr.frontPawL.dz);
  G.setShift(frame, 4, tr.frontPawR.dx, tr.frontPawR.dy, tr.frontPawR.dz);
  G.setShift(frame, 5, tr.hindPawL.dx, tr.hindPawL.dy, tr.hindPawL.dz);
  G.setShift(frame, 6, tr.hindPawR.dx, tr.hindPawR.dy, tr.hindPawR.dz);
  if (window.KITTY_TAIL_FLOAT) KITTY_TAIL_FLOAT.pinTailToTorso(frame, st.root, tr.torso, G);
  else G.setShift(frame, 1, tr.tail.dx, tr.tail.dy, tr.tail.dz);
  frame.tailRoot[0] = st.root[0];
  frame.tailRoot[1] = st.root[1];
  frame.tailRoot[2] = st.root[2];
  frame.tailPitch = 0;
  frame.tailYaw = tailYaw;
  frame.tailYawDiv = 0.3;
  frame.base = base;

  const seed = opts && opts.seed != null ? opts.seed : 2;
  if (seed !== st.seed && window.KITTY_IDLE) {
    st.seed = seed;
    st.blinks = KITTY_IDLE.blinkSchedule(seed);
  }
  const blink = st.blinks && window.KITTY_IDLE ? KITTY_IDLE.blinkAmount(time, st.blinks) : 0;
  if (model.eyes && model.eyes.setBlink) model.eyes.setBlink(blink);

  if (window.KITTY_TROT) {
    KITTY_TROT.current = {
      t: time, phase: ph, cycle: CYCLE, gpu: true,
      torso: { y: torsoY, roll: torsoRoll / deg },
      head: { y: headY, z: headZ },
      blink, planted,
      tether: st.tether.report(),
    };
  }
  return frame;
}

const api = { applyGpu, foot, CYCLE };
if (typeof window !== "undefined") window.KITTY_WALK_GPU = api;
})();
