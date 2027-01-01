/* ==== kitty-idle.js — idle float and blink for standing, sit and lie ====
 * ?idle=1 enables it. All piece motion is resolved by kitty-tether.js.
 * opts.seed makes the blink schedule deterministic.
 */
(function () {
"use strict";
const BOB_PERIOD = 2.4;
const TAIL_PERIOD = 3.5;
const HEAD_LAG = 0.25;
const HEAD_PARTS = ["head", "ears", "eyes", "faceDetails"];

function hash(seed) {
  let s = (seed >>> 0) || 1;
  return function () {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function blinkSchedule(seed) {
  const rnd = hash(seed == null ? 7 : seed);
  const events = [];
  let t = 0.7 + rnd() * 0.8;
  while (t < 30) {
    const dbl = rnd() < 0.28;
    events.push({ t, double: dbl });
    t += 2 + rnd() * 4;
  }
  return events;
}

function blinkAmount(t, events) {
  const close = 0.12, hold = 0.05, open = 0.15;
  const one = close + hold + open;
  function pulse(u) {
    if (u < 0 || u > one) return 0;
    if (u < close) return u / close;
    if (u < close + hold) return 1;
    return 1 - (u - close - hold) / open;
  }
  let b = 0;
  for (const e of events) {
    b = Math.max(b, pulse(t - e.t));
    if (e.double) b = Math.max(b, pulse(t - e.t - one - 0.08));
  }
  return Math.max(0, Math.min(1, b));
}

function boundsY(data, part) {
  let minY = Infinity, maxY = -Infinity;
  for (let v = part.start; v < part.start + part.count; v++) {
    minY = Math.min(minY, data[v * 13 + 1]);
    maxY = Math.max(maxY, data[v * 13 + 1]);
  }
  return { minY, maxY };
}

function shift(data, part, dx, dy, dz) {
  if (!part) return;
  for (let v = part.start; v < part.start + part.count; v++) {
    const o = v * 13;
    data[o] += dx; data[o + 1] += dy; data[o + 2] += dz;
  }
}

function rotateTail(data, part, angle) {
  // Gentle sway around the tail root, mostly sideways.
  let rx = 0, ry = 0, rz = 0, n = 0;
  for (let v = part.start; v < part.start + part.count; v++) {
    if (data[v * 13 + 7] < 0.04) {
      rx += data[v * 13]; ry += data[v * 13 + 1]; rz += data[v * 13 + 2]; n++;
    }
  }
  if (!n) return;
  rx /= n; ry /= n; rz /= n;
  const c = Math.cos(angle), s = Math.sin(angle);
  for (let v = part.start; v < part.start + part.count; v++) {
    const o = v * 13;
    const w = Math.min(1, Math.max(0, data[o + 7] / 0.35));
    const a = angle * w;
    const cc = Math.cos(a), ss = Math.sin(a);
    const x = data[o] - rx, z = data[o + 2] - rz;
    data[o] = rx + x * cc + z * ss;
    data[o + 2] = rz - x * ss + z * cc;
    const nx = data[o + 3], nz = data[o + 5];
    data[o + 3] = nx * cc + nz * ss;
    data[o + 5] = -nx * ss + nz * cc;
  }
  void c; void s;
}

function rotateHead(data, P, angle) {
  const head = P.head;
  let cx = 0, cy = 0, cz = 0, n = 0;
  for (let v = head.start; v < head.start + head.count; v++) {
    cx += data[v * 13]; cy += data[v * 13 + 1]; cz += data[v * 13 + 2]; n++;
  }
  cx /= n; cy /= n; cz /= n;
  const c = Math.cos(angle), s = Math.sin(angle);
  for (const name of HEAD_PARTS) {
    const part = P[name];
    if (!part) continue;
    for (let v = part.start; v < part.start + part.count; v++) {
      const o = v * 13;
      const x = data[o] - cx, y = data[o + 1] - cy;
      data[o] = cx + x * c - y * s;
      data[o + 1] = cy + x * s + y * c;
      const nx = data[o + 3], ny = data[o + 4];
      data[o + 3] = nx * c - ny * s;
      data[o + 4] = nx * s + ny * c;
    }
  }
}

const states = new Map();

function stateFor(model, pose, data, seed) {
  const key = (pose || "stand") + ":" + seed;
  let st = states.get(key);
  if (st) return st;
  const rest = data.slice();
  const tether = KITTY_TETHER.create(model, rest, pose || "stand");
  st = { rest, tether, events: blinkSchedule(seed), seed };
  states.set(key, st);
  return st;
}

function apply(model, t, pose, data, opts) {
  const name = pose || "stand";
  if (name !== "stand" && name !== "sit" && name !== "lie") return data;
  const seed = opts && opts.seed != null ? opts.seed : (api.seed != null ? api.seed : 7);
  const st = stateFor(model, name, data, seed);
  const out = data.slice();
  const P = Object.fromEntries(model.parts.map(p => [p.name, p]));
  const time = Number(t) || 0;

  const tb = boundsY(st.rest, P.torso);
  const bodyH = Math.max(0.04, tb.maxY - tb.minY);
  const amp = bodyH * 0.018;
  const bob = Math.sin(time * Math.PI * 2 / BOB_PERIOD);
  const headBob = Math.sin((time - HEAD_LAG) * Math.PI * 2 / BOB_PERIOD);
  const torsoDy = amp * bob;
  const headDy = amp * 1.35 * headBob;

  shift(out, P.torso, 0, torsoDy, 0);
  for (const n of HEAD_PARTS) shift(out, P[n], 0, headDy, 0);
  const sway = Math.sin(time * Math.PI * 2 / BOB_PERIOD + 0.6) * (1.6 * Math.PI / 180);
  rotateHead(out, P, sway);

  const tailAng = Math.sin(time * Math.PI * 2 / TAIL_PERIOD) * (7 * Math.PI / 180);
  rotateTail(out, P.tail, tailAng);
  // Tail floats with the torso, but only a little, then sways.
  shift(out, P.tail, 0, torsoDy * 0.55, 0);

  const planted = ["frontPawL", "frontPawR", "hindPawL", "hindPawR"];
  st.tether.resolve(out, { t: time, planted });

  const blink = blinkAmount(time, st.events);
  api.current = {
    t: time,
    pose: name,
    blink,
    torsoDy,
    headDy,
    tether: st.tether.report(),
    seed,
  };
  if (model.eyes && model.eyes.setBlink) model.eyes.setBlink(blink);
  return out;
}

const query = typeof location !== "undefined" ? new URLSearchParams(location.search || "") : null;
const enabled = !!query && query.get("idle") === "1";
const seedParam = query && query.get("seed");

function start(render) {
  const pose = window.KITTY_POSES && KITTY_POSES.current;
  const sit = pose === "sit";
  const lie = pose === "lie";
  const cam = sit ? { cx: 0, cy: 0.175, cz: -0.005, ext: 0.255 }
    : lie ? { cx: 0, cy: 0.13, cz: 0.015, ext: 0.255 }
    : { cx: 0, cy: 0.168, cz: 0, ext: 0.245 };
  function frame(now) {
    if (!api.autoplay) return;
    render({
      view: "front34",
      coat: (query && query.get("coat")) || "orangeTabby",
      cam,
      width: 640,
      height: 640,
      t: now / 1000,
    });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

const api = {
  apply,
  start,
  enabled,
  autoplay: true,
  seed: seedParam != null && seedParam !== "" ? Number(seedParam) : 7,
  current: null,
  blinkSchedule,
  blinkAmount,
};
if (typeof window !== "undefined") window.KITTY_IDLE = api;
if (typeof globalThis !== "undefined") globalThis.KITTY_IDLE = api;
})();
