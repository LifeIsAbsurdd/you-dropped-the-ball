/* ==== kitty-jump-gpu.js — jump frames as GPU part transforms ====
 * Uses KITTY_JUMP.jumpParams so the jump phase math stays in kitty-jump.js.
 */
(function () {
"use strict";


function blendBase(st, a, b, w) {
  if (w <= 0) return a;
  if (w >= 1) return b;
  if (!st.baseBlend || st.baseBlend.length !== a.length) st.baseBlend = new Float32Array(a.length);
  const out = st.baseBlend;
  const iw = 1 - w;
  for (let i = 0; i < out.length; i++) out[i] = a[i] * iw + b[i] * w;
  return out;
}

function fillGpuFromTr(frame, tr, tailRoot) {
  const G = window.KITTY_GPU_PARTS;
  G.setIdentity(frame);
  const t = tr.torso;
  G.setScaleShift(frame, 0, t.pivot, t.sx, t.sy, t.sz, t.dx, t.dy, t.dz);
  if (window.KITTY_TAIL_FLOAT) KITTY_TAIL_FLOAT.pinTailToTorso(frame, tailRoot, tr.torso, G);
  else G.setShift(frame, 1, tr.tail.dx, tr.tail.dy, tr.tail.dz);
  if (tr.head.rotZ) G.setRotZShift(frame, 2, tr.head.pivot, tr.head.rotZ, tr.head.dx, tr.head.dy, tr.head.dz);
  else G.setShift(frame, 2, tr.head.dx, tr.head.dy, tr.head.dz);
  G.setShift(frame, 3, tr.frontPawL.dx, tr.frontPawL.dy, tr.frontPawL.dz);
  G.setShift(frame, 4, tr.frontPawR.dx, tr.frontPawR.dy, tr.frontPawR.dz);
  G.setShift(frame, 5, tr.hindPawL.dx, tr.hindPawL.dy, tr.hindPawL.dz);
  G.setShift(frame, 6, tr.hindPawR.dx, tr.hindPawR.dy, tr.hindPawR.dz);
  frame.tailRoot[0] = tailRoot[0]; frame.tailRoot[1] = tailRoot[1]; frame.tailRoot[2] = tailRoot[2];
  frame.tailPitch = tr.tail.pitch || 0;
  frame.tailYaw = tr.tail.yaw || 0;
  return frame;
}

function idleGpuFrame(model, st, time, seed) {
  const amp = Math.max(0.04, st.torsoTop - st.torsoBottom) * 0.018;
  const torsoDy = amp * Math.sin(time * Math.PI * 2 / 2.4);
  const headDy = amp * 1.35 * Math.sin((time - 0.25) * Math.PI * 2 / 2.4);
  const sway = Math.sin(time * Math.PI * 2 / 2.4 + 0.6) * (1.6 * Math.PI / 180);
  const tailYaw = Math.sin(time * Math.PI * 2 / 3.5) * (7 * Math.PI / 180);
  const tr = {
    torso: { pivot: st.torsoC, sx: 1, sy: 1, sz: 1, dx: 0, dy: torsoDy, dz: 0 },
    head: { pivot: st.headC, rotZ: sway, dx: 0, dy: headDy, dz: 0 },
    frontPawL: { dx: 0, dy: 0, dz: 0 },
    frontPawR: { dx: 0, dy: 0, dz: 0 },
    hindPawL: { dx: 0, dy: 0, dz: 0 },
    hindPawR: { dx: 0, dy: 0, dz: 0 },
    tail: { root: st.tailRoot, pitch: 0, yaw: tailYaw, dx: 0, dy: torsoDy, dz: 0 },
  };
  st.idleTether.resolveTransforms(tr, { t: time, planted: KITTY_JUMP.PAWS });
  return fillGpuFromTr(st.gpuIdle, tr, st.tailRoot);
}

function applyGpu(model, t, pose, data, opts) {
  const name = pose || "stand";
  if (name !== "stand" || !window.KITTY_GPU_PARTS) return null;
  const time = Number(t) || 0;
  const seed = opts && opts.seed != null ? opts.seed : 7;
  const gpuBlink = !!(window.KITTY_BLINK_GPU && KITTY_BLINK_GPU.enabled);
  const idleBase = (!gpuBlink && data === model.data && KITTY_GPU_PARTS.snapshotBeforeEdit) ? KITTY_GPU_PARTS.snapshotBeforeEdit(data) : data;
  const st = KITTY_JUMP.stateFor(model, data);
  if (!st.gpuReady) {
    const P = KITTY_JUMP.partsOf(model);
    st.headC = KITTY_JUMP.bounds(st.rest, P.head).c;
    st.tailRoot = KITTY_GPU_PARTS.tailRootOf(model, st.rest);
    st.idleTether = KITTY_TETHER.create(model, st.rest, "stand");
    st.gpuJump = KITTY_GPU_PARTS.makeIdentity();
    st.gpuIdle = KITTY_GPU_PARTS.makeIdentity();
    st.gpuOut = KITTY_GPU_PARTS.makeIdentity();
    st.blinkEvents = window.KITTY_IDLE ? KITTY_IDLE.blinkSchedule(seed) : null;
    st.blinkSeed = seed;
    st.gpuReady = true;
  }
  if (st.blinkSeed !== seed && window.KITTY_IDLE) {
    st.blinkEvents = KITTY_IDLE.blinkSchedule(seed);
    st.blinkSeed = seed;
  }
  if (st.blinkEvents && model.eyes && model.eyes.setBlink) {
    model.eyes.setBlink(KITTY_IDLE.blinkAmount(time, st.blinkEvents));
  }
  const u = ((time % KITTY_JUMP.CYCLE) + KITTY_JUMP.CYCLE) % KITTY_JUMP.CYCLE;
  if (u >= KITTY_JUMP.T_END) {
    const idleF = idleGpuFrame(model, st, time, seed);
    idleF.base = idleBase;
    KITTY_JUMP.current = { t: time, u, phase: "idle", jump: false, tether: st.tether.report() };
    return idleF;
  }
  const p = KITTY_JUMP.jumpParams(st, u);
  const sxz = 1 / Math.sqrt(p.sy);
  const tr = {
    torso: { pivot: st.torsoC, sx: sxz, sy: p.sy, sz: sxz, dx: 0, dy: p.torsoDy, dz: 0 },
    head: { pivot: st.headC, rotZ: 0, dx: 0, dy: p.torsoDy + p.proposedRel, dz: 0 },
    frontPawL: { dx: 0, dy: p.pawsPlanted ? 0 : p.pawLift, dz: 0 },
    frontPawR: { dx: 0, dy: p.pawsPlanted ? 0 : p.pawLift, dz: 0 },
    hindPawL: { dx: 0, dy: p.pawsPlanted ? 0 : p.pawLift, dz: 0 },
    hindPawR: { dx: 0, dy: p.pawsPlanted ? 0 : p.pawLift, dz: 0 },
    tail: { root: st.tailRoot, pitch: p.tailAng, yaw: 0, dx: 0, dy: p.torsoDy, dz: 0 },
  };
  if (u >= KITTY_JUMP.T_LAUNCH && u < KITTY_JUMP.T_END) {
    const start = time - (u - KITTY_JUMP.T_LAUNCH);
    for (const nm of ["head", "frontPawL", "frontPawR", "hindPawL", "hindPawR", "tail"]) {
      st.tether.loosen(nm, KITTY_JUMP.PAWS.includes(nm) ? 0.145 : 0.12, (KITTY_JUMP.T_END - KITTY_JUMP.T_LAUNCH) + 0.35, start);
    }
  } else {
    for (const nm of Object.keys(st.tether.pieces)) st.tether.pieces[nm].loose = null;
  }
  st.tether.resolveTransforms(tr, { t: time, planted: p.pawsPlanted ? KITTY_JUMP.PAWS : [] });
  const tMin = st.torsoC[1] + (st.torsoBottom - st.torsoC[1]) * p.sy + tr.torso.dy;
  if (tMin < 0) tr.torso.dy += -tMin;
  if (window.KITTY_TAIL_FLOAT) { const td = KITTY_TAIL_FLOAT.followTorso(st.tailRoot, tr.torso); tr.tail.dx = td[0]; tr.tail.dy = td[1]; tr.tail.dz = td[2]; }
  let outF = fillGpuFromTr(st.gpuJump, tr, st.tailRoot);
  let base = gpuBlink ? idleBase : st.rest;
  if (u < 0.06) {
    const w = KITTY_JUMP.smooth(u / 0.06);
    outF = KITTY_GPU_PARTS.blendFrames(st.gpuOut, idleGpuFrame(model, st, time, seed), outF, w);
    if (!gpuBlink) base = blendBase(st, idleBase, st.rest, w);
  } else if (u > KITTY_JUMP.T_END - 0.12) {
    const w = KITTY_JUMP.smooth((u - (KITTY_JUMP.T_END - 0.12)) / 0.12);
    outF = KITTY_GPU_PARTS.blendFrames(st.gpuOut, outF, idleGpuFrame(model, st, time, seed), w);
    if (!gpuBlink) base = blendBase(st, st.rest, idleBase, w);
  }
  outF.base = base;
  KITTY_JUMP.current = {
    t: time, u, phase: p.phase, jump: true,
    torsoDy: p.torsoDy, headExtra: p.desiredRel, pawLift: p.pawLift, sy: p.sy,
    planted: p.pawsPlanted, bodyH: st.bodyH, tether: st.tether.report(),
  };
  return outF;
}

KITTY_JUMP.applyGpu = applyGpu;
})();
