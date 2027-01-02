/* ==== kitty-jump.js — one-shot standing jump and land, returning to the idle ====
 * ?anim=jump plays it, looping every 2.5 s with the idle between jumps.
 * Piece motion is resolved by kitty-tether.js. loosen() opens the in-air spread
 * and eases back after landing.
 */
(function () {
"use strict";
const CYCLE = 2.5;
const ANT = 0.22;
const LAUNCH = 0.08;
const AIR = 0.55;
const T_LAUNCH = ANT;
const T_AIR = ANT + LAUNCH;
const T_PAW = T_AIR + AIR;          // 0.85 paws touch
const T_TORSO = T_PAW + 0.05;       // 0.90 torso lands
const T_HEAD = T_TORSO + 0.10;      // 1.00 head lands
const T_END = 1.35;
const HEAD_PARTS = ["head", "ears", "eyes", "faceDetails"];
const PAWS = ["frontPawL", "frontPawR", "hindPawL", "hindPawR"];

function partsOf(model) {
  return Object.fromEntries(model.parts.map(p => [p.name, p]));
}
function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function smooth(x) { x = clamp01(x); return x * x * (3 - 2 * x); }
function lerp(a, b, u) { return a + (b - a) * u; }

function bounds(data, part) {
  let minY = Infinity, maxY = -Infinity, cx = 0, cy = 0, cz = 0, n = 0;
  for (let v = part.start; v < part.start + part.count; v++) {
    const o = v * 13;
    minY = Math.min(minY, data[o + 1]);
    maxY = Math.max(maxY, data[o + 1]);
    cx += data[o]; cy += data[o + 1]; cz += data[o + 2]; n++;
  }
  return { minY, maxY, c: [cx / n, cy / n, cz / n] };
}
function shift(data, part, dx, dy, dz) {
  if (!part) return;
  for (let v = part.start; v < part.start + part.count; v++) {
    const o = v * 13;
    data[o] += dx; data[o + 1] += dy; data[o + 2] += dz;
  }
}
function scalePart(data, part, pivot, sx, sy, sz) {
  if (!part) return;
  for (let v = part.start; v < part.start + part.count; v++) {
    const o = v * 13;
    data[o] = pivot[0] + (data[o] - pivot[0]) * sx;
    data[o + 1] = pivot[1] + (data[o + 1] - pivot[1]) * sy;
    data[o + 2] = pivot[2] + (data[o + 2] - pivot[2]) * sz;
    let nx = data[o + 3] / sx, ny = data[o + 4] / sy, nz = data[o + 5] / sz;
    const l = Math.hypot(nx, ny, nz) || 1;
    data[o + 3] = nx / l; data[o + 4] = ny / l; data[o + 5] = nz / l;
  }
}
function minYOf(data, part) {
  let m = Infinity;
  for (let v = part.start; v < part.start + part.count; v++) m = Math.min(m, data[v * 13 + 1]);
  return m;
}
function rotateTailDown(data, part, angle) {
  // Pitch the tail around its root so the tip streams down and back.
  let rx = 0, ry = 0, rz = 0, n = 0;
  for (let v = part.start; v < part.start + part.count; v++) {
    if (data[v * 13 + 7] < 0.04) {
      rx += data[v * 13]; ry += data[v * 13 + 1]; rz += data[v * 13 + 2]; n++;
    }
  }
  if (!n) return;
  rx /= n; ry /= n; rz /= n;
  for (let v = part.start; v < part.start + part.count; v++) {
    const o = v * 13;
    const w = Math.min(1, Math.max(0, data[o + 7] / 0.28));
    const a = angle * w;
    const c = Math.cos(a), s = Math.sin(a);
    const y = data[o + 1] - ry, z = data[o + 2] - rz;
    data[o + 1] = ry + y * c - z * s;
    data[o + 2] = rz + y * s + z * c;
  }
}

const states = new Map();
function stateFor(model, data) {
  let st = states.get("stand");
  if (st && st.rest.length !== data.length) { states.delete("stand"); st = null; } // ak13: rebuild if vertex count changed
  if (st) return st;
  const rest = data.slice();
  const P = partsOf(model);
  let minY = Infinity, maxY = -Infinity;
  for (const p of model.parts) {
    if (p.name === "shadows") continue;
    const b = bounds(rest, p);
    minY = Math.min(minY, b.minY);
    maxY = Math.max(maxY, b.maxY);
  }
  const torso = bounds(rest, P.torso);
  st = {
    rest,
    tether: KITTY_TETHER.create(model, rest, "stand"),
    bodyH: Math.max(0.08, maxY - minY),
    torsoBottom: torso.minY,
    torsoTop: torso.maxY,
    torsoC: torso.c,
    loosenedCycle: -1,
  };
  states.set("stand", st);
  return st;
}

function squashTorso(data, part, pivot, sy) {
  const sxz = 1 / Math.sqrt(sy);
  scalePart(data, part, pivot, sxz, sy, sxz);
}

function jumpParams(st, u) {
  const H = st.bodyH;
  const pivot = st.torsoC;
  const top = st.torsoTop - pivot[1];
  const bottom = st.torsoBottom - pivot[1];

  let sy = 1;
  let torsoDy = 0;
  let headRel = 0;     // head displacement relative to the top of the torso
  let pawDrop = 0;
  let pawLift = 0;
  let tailAng = 0;
  let phase = "idle";

  // Lower a squashed torso as its bottom would otherwise rise, keeping it near the paws.
  const grounded = (scale, dip) => bottom * (1 - Math.min(scale, 1)) - dip + 0.017 * Math.max(0, 1 - scale);

  if (u < T_LAUNCH) {
    phase = "anticipation";
    const k = smooth(u / 0.15);
    sy = 1 - 0.28 * k;
    torsoDy = grounded(sy, 0.0015 * k);
    const kh = smooth((u - 0.05) / 0.15);
    headRel = -0.0040 * kh;
  } else if (u < T_AIR) {
    phase = "launch";
    const k = smooth((u - T_LAUNCH) / LAUNCH);
    sy = lerp(0.72, 1.18, k);
    torsoDy = lerp(grounded(0.72, 0.0015), 0.012, k);
    headRel = lerp(-0.0040, 0.010, k);
    tailAng = -0.45 * k;
  } else if (u < T_PAW) {
    const a = (u - T_AIR) / (T_TORSO - T_AIR);
    // Parabolic arc: zero slope at the apex.
    const arc = 1 - Math.pow(2 * clamp01(a) - 1, 2);
    torsoDy = a <= 0.5 ? 0.012 + (H - 0.012) * arc : H * arc;
    const stretch = 1 - smooth((u - T_AIR) / 0.18);
    sy = lerp(1, 1.18, stretch);
    // Spread builds during the rise and is fully gathered at the apex.
    const spread = a <= 0.5
      ? (a < 0.16 ? lerp(0.35, 1, smooth(a / 0.16)) : 1 - smooth((a - 0.16) / 0.34))
      : 0;
    headRel = 0.018 * spread;
    pawDrop = 0.034 * spread;
    tailAng = a < 0.16 ? lerp(-0.45, -1.20, smooth(a / 0.16)) : -1.20 * spread;
    pawLift = Math.max(0, torsoDy - pawDrop / 0.82);
    // Let the paws reach slightly ahead just before contact, reducing the landing jump.
    const aPaw = (T_PAW - T_AIR) / (T_TORSO - T_AIR);
    if (a > 0.75) {
      const reach = smooth((a - 0.75) / (aPaw - 0.75));
      const drop = Math.min(torsoDy, 0.060 * reach);
      pawLift = torsoDy - drop / 0.82;
    }
    phase = a < 0.42 ? "rise" : a <= 0.58 ? "apex" : "fall";
  } else if (u < T_TORSO) {
    phase = "pawContact";
    const k = (u - T_PAW) / (T_TORSO - T_PAW);
    const a = (T_PAW - T_AIR) / (T_TORSO - T_AIR);
    const hAtPaw = H * (1 - Math.pow(2 * a - 1, 2));
    torsoDy = lerp(hAtPaw, 0, k);
    headRel = 0.012 * smooth(k);
  } else if (u < T_HEAD) {
    phase = "torsoContact";
    const k = (u - T_TORSO) / (T_HEAD - T_TORSO);
    sy = 1 - 0.22 * smooth(k / 0.35);
    torsoDy = grounded(sy, 0.0015 * smooth(k / 0.35));
    // Head continues downward after the torso has landed.
    headRel = lerp(0.020, 0.0, smooth(k));
  } else {
    const b = (u - T_HEAD) / (T_END - T_HEAD);
    phase = b < 0.55 ? "headBounce" : "settle";
    let q;
    if (b < 0.30) {
      const k = smooth(b / 0.30);
      q = 1;
      headRel = lerp(0, -0.0040, k);
    } else if (b < 0.65) {
      const k = smooth((b - 0.30) / 0.35);
      q = lerp(1, -0.10, k);
      headRel = lerp(-0.0040, 0.006, k);
    } else {
      const k = smooth((b - 0.65) / 0.35);
      q = lerp(-0.10, 0, k);
      headRel = lerp(0.006, 0, k);
    }
    sy = 1 - 0.22 * q;
    torsoDy = grounded(sy, sy < 1 ? 0.0015 * Math.max(0, q) : 0);
    if (sy > 1) torsoDy = 0.001 * q / -0.10;
    tailAng = -0.12 * Math.sin(Math.PI * clamp01(b)) * (1 - clamp01(b));
  }
  const desiredRel = top * (sy - 1) + headRel;
  const pawsPlanted = u < T_AIR || u >= T_PAW;
  return { sy, torsoDy, headRel, pawLift, tailAng, phase, desiredRel, proposedRel: desiredRel / 0.82, pawsPlanted };
}

function jumpPose(model, st, u, time) {
  const P = partsOf(model);
  const out = st.rest.slice();
  const pivot = st.torsoC;
  const q = jumpParams(st, u);
  const sy = q.sy, torsoDy = q.torsoDy, pawLift = q.pawLift, tailAng = q.tailAng, phase = q.phase;
  const desiredRel = q.desiredRel, proposedRel = q.proposedRel, pawsPlanted = q.pawsPlanted;
  const sxz = 1 / Math.sqrt(sy);

  squashTorso(out, P.torso, pivot, sy);
  shift(out, P.torso, 0, torsoDy, 0);

  // Compensate for the tether's 18% pull so the resolved head follows the torso top.
  for (const n of HEAD_PARTS) shift(out, P[n], 0, torsoDy + proposedRel, 0);

  for (const n of PAWS) {
    if (pawsPlanted) continue;
    shift(out, P[n], 0, pawLift, 0);
  }

  if (P.tail) {
    shift(out, P.tail, 0, torsoDy, 0);
    if (tailAng) rotateTailDown(out, P.tail, tailAng);
  }

  // Deterministic per-frame loosening, including landing; eases back after landing.
  if (u >= T_LAUNCH && u < T_END) {
    const start = time - (u - T_LAUNCH);
    for (const name of ["head", "frontPawL", "frontPawR", "hindPawL", "hindPawR", "tail"]) {
      const extra = PAWS.includes(name) ? 0.145 : 0.12;
      st.tether.loosen(name, extra, (T_END - T_LAUNCH) + 0.35, start);
    }
  } else {
    for (const name of Object.keys(st.tether.pieces)) st.tether.pieces[name].loose = null;
  }

  const planted = pawsPlanted ? PAWS.slice() : [];
  st.tether.resolve(out, { t: time, planted });

  const tMin = minYOf(out, P.torso);
  if (tMin < 0) shift(out, P.torso, 0, -tMin, 0);

  const mins = {};
  let allMin = Infinity;
  for (const p of model.parts) {
    if (p.name === "shadows") continue;
    const m = minYOf(out, p);
    mins[p.name] = m;
    allMin = Math.min(allMin, m);
  }
  return { out, phase, torsoDy, headExtra: desiredRel, pawLift, sy, mins, allMin, planted: pawsPlanted };
}

function blend(a, b, w) {
  if (w <= 0) return a;
  if (w >= 1) return b;
  const out = a.slice();
  for (let i = 0; i < out.length; i++) out[i] = a[i] + (b[i] - a[i]) * w;
  return out;
}

function apply(model, t, pose, data, opts) {
  const name = pose || "stand";
  if (name !== "stand") return data;
  const time = Number(t) || 0;
  const seed = opts && opts.seed != null ? opts.seed : 7;
  const idle = window.KITTY_IDLE
    ? KITTY_IDLE.apply(model, time, "stand", data, { seed })
    : data.slice();
  const st = stateFor(model, data);
  const u = ((time % CYCLE) + CYCLE) % CYCLE;
  if (u >= T_END) {
    api.current = { t: time, u, phase: "idle", jump: false, tether: st.tether.report(), idle: KITTY_IDLE && KITTY_IDLE.current };
    return idle;
  }
  const j = jumpPose(model, st, u, time);
  let out = j.out;
  // Blend out of the idle at the start and back into it at the settle.
  if (u < 0.06) out = blend(idle, j.out, smooth(u / 0.06));
  else if (u > T_END - 0.12) out = blend(j.out, idle, smooth((u - (T_END - 0.12)) / 0.12));

  api.current = {
    t: time,
    u,
    phase: j.phase,
    jump: true,
    torsoDy: j.torsoDy,
    headExtra: j.headExtra,
    pawLift: j.pawLift,
    sy: j.sy,
    minY: j.allMin,
    mins: j.mins,
    planted: j.planted,
    bodyH: st.bodyH,
    tether: st.tether.report(),
  };
  return out;
}

const query = typeof location !== "undefined" ? new URLSearchParams(location.search || "") : null;
const enabled = !!query && query.get("anim") === "jump";

function start(render) {
  function frame(now) {
    if (!api.autoplay) return;
    render({
      view: (query && query.get("view")) || "front34",
      coat: (query && query.get("coat")) || "orangeTabby",
      cam: { cx: 0, cy: 0.24, cz: 0, ext: 0.40 },
      width: 640,
      height: 640,
      t: now / 1000,
    });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

const api = { apply, start, squashTorso, enabled, autoplay: true, current: null, CYCLE, T_PAW, T_TORSO, T_HEAD, T_END, jumpParams, stateFor, partsOf, bounds, smooth, PAWS, T_LAUNCH };
if (typeof window !== "undefined") window.KITTY_JUMP = api;
if (typeof globalThis !== "undefined") globalThis.KITTY_JUMP = api;
})();
