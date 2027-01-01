/* ==== kitty-walk-trot.js — in-place diagonal trot, ?anim=walk ====
 * Separate from the existing kitty-walk.js, which remains available unchanged.
 * Planted paws move backward at a constant treadmill speed.
 */
(function () {
"use strict";
const CYCLE = 1.0;
const DUTY = 0.5;
const STRIDE = 0.060;
const LIFT = 0.032;
const GROUND_SPEED = STRIDE / (DUTY * CYCLE);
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

let st = null;
function center(d, p) {
  let x = 0, y = 0, z = 0;
  for (let v = p.start; v < p.start + p.count; v++) {
    x += d[v * 13]; y += d[v * 13 + 1]; z += d[v * 13 + 2];
  }
  return [x / p.count, y / p.count, z / p.count];
}
function stateFor(model, data) {
  if (st) return st;
  const rest = data.slice();
  const P = Object.fromEntries(model.parts.map(p => [p.name, p]));
  const root = [0, 0, 0]; let n = 0;
  for (let v = P.tail.start; v < P.tail.start + P.tail.count; v++) {
    const o = v * 13;
    if (rest[o + 7] < 0.04) {
      root[0] += rest[o]; root[1] += rest[o + 1]; root[2] += rest[o + 2]; n++;
    }
  }
  st = {
    rest, P, torsoC: center(rest, P.torso), headC: center(rest, P.head),
    root: root.map(x => x / (n || 1)),
    tether: KITTY_TETHER.create(model, rest, "stand"),
    seed: 2, blinks: KITTY_IDLE.blinkSchedule(2),
  };
  return st;
}
function shift(d, p, v) {
  for (let i = p.start; i < p.start + p.count; i++) {
    const o = i * 13;
    d[o] += v[0]; d[o + 1] += v[1]; d[o + 2] += v[2];
  }
}
function roll(d, p, c, a, tail) {
  for (let i = p.start; i < p.start + p.count; i++) {
    const o = i * 13;
    let w = 1;
    if (tail) w = Math.min(1, Math.max(0, d[o + 7] / 0.3));
    const ca = Math.cos(a * w), sa = Math.sin(a * w);
    const x = d[o] - c[0], y = d[o + 1] - c[1];
    d[o] = c[0] + x * ca - y * sa;
    d[o + 1] = c[1] + x * sa + y * ca;
    const nx = d[o + 3], ny = d[o + 4];
    d[o + 3] = nx * ca - ny * sa;
    d[o + 4] = nx * sa + ny * ca;
  }
}
function sway(d, p, c, a) {
  for (let i = p.start; i < p.start + p.count; i++) {
    const o = i * 13;
    const w = Math.min(1, Math.max(0, d[o + 7] / 0.3));
    const ca = Math.cos(a * w), sa = Math.sin(a * w);
    const x = d[o] - c[0], z = d[o + 2] - c[2];
    d[o] = c[0] + x * ca + z * sa;
    d[o + 2] = c[2] - x * sa + z * ca;
    const nx = d[o + 3], nz = d[o + 5];
    d[o + 3] = nx * ca + nz * sa;
    d[o + 5] = -nx * sa + nz * ca;
  }
}

function apply(model, t, pose, data, opts) {
  if ((pose || "stand") !== "stand") return data;
  const time = Number(t) || 0;
  stateFor(model, data);
  const P = st.P, out = data.slice();
  const ph = frac(time / CYCLE);

  // Lowest at each diagonal plant, highest halfway through each step.
  const torsoY = 0.0200 + 0.0050 * (0.5 - 0.5 * Math.cos(4 * Math.PI * ph));
  const torsoX = 0.0012 * Math.sin(2 * Math.PI * ph);
  const torsoRoll = 2.2 * deg * Math.sin(2 * Math.PI * ph);
  const td = [torsoX, torsoY, 0];
  roll(out, P.torso, st.torsoC, torsoRoll, false);
  shift(out, P.torso, td);

  const anchor = center(out, P.torso).map((v, k) => v - st.torsoC[k]);
  const place = (p, delta) => shift(out, p, delta.map((v, k) => anchor[k] + (v - anchor[k]) / 0.82));

  const hp = ph - 0.14;
  const headY = 0.0220
    + 0.0062 * (0.5 - 0.5 * Math.cos(4 * Math.PI * hp))
    + 0.0010 * Math.sin(8 * Math.PI * hp);
  const headZ = -0.005 + 0.0015 * Math.cos(4 * Math.PI * (ph - 0.22));
  const headX = 0.0010 * Math.sin(2 * Math.PI * hp);
  for (const n of HEAD) {
    roll(out, P[n], st.headC, 1.2 * deg * Math.sin(2 * Math.PI * hp), false);
    place(P[n], [headX, headY, headZ]);
  }

  const planted = [];
  const feet = {};
  for (const n of Object.keys(PHASE)) {
    const f = foot(ph - PHASE[n]);
    feet[n] = f;
    if (f.planted) {
      planted.push(n);
      shift(out, P[n], [0, 0, f.z]);
    } else {
      place(P[n], [0, f.y, f.z]);
    }
  }

  // Rotate the tail around the torso's roll, then sway around its root.
  const rootDelta = (function () {
    const x = st.root[0] - st.torsoC[0], y = st.root[1] - st.torsoC[1];
    const c = Math.cos(torsoRoll), s = Math.sin(torsoRoll);
    return [td[0] + x * c - y * s - x, td[1] + x * s + y * c - y, td[2]];
  })();
  sway(out, P.tail, st.root, 22 * deg * Math.sin(2 * Math.PI * ph - 0.4));
  place(P.tail, [rootDelta[0], rootDelta[1], rootDelta[2] - 0.0008]);

  st.tether.resolve(out, { t: time, planted });

  const seed = opts && opts.seed != null ? opts.seed : 2;
  if (seed !== st.seed) {
    st.seed = seed;
    st.blinks = KITTY_IDLE.blinkSchedule(seed);
  }
  const blink = KITTY_IDLE.blinkAmount(time, st.blinks);
  if (model.eyes) model.eyes.setBlink(blink);

  const mins = {};
  let minY = Infinity;
  for (const p of model.parts) {
    if (p.name === "shadows") continue;
    let m = Infinity;
    for (let v = p.start; v < p.start + p.count; v++) m = Math.min(m, out[v * 13 + 1]);
    mins[p.name] = m;
    minY = Math.min(minY, m);
  }
  const paws = {};
  for (const n of Object.keys(PHASE)) {
    paws[n] = { planted: feet[n].planted, center: center(out, P[n]), minY: mins[n] };
  }
  api.current = {
    t: time, phase: ph, cycle: CYCLE, groundSpeed: GROUND_SPEED,
    torso: { y: torsoY, roll: torsoRoll / deg },
    head: { y: headY, z: headZ },
    blink, paws, minY, mins, tether: st.tether.report(),
  };
  return out;
}

const query = typeof location !== "undefined" ? new URLSearchParams(location.search || "") : null;
let enabled = !!query && query.get("anim") === "walk";
function start(render) {
  function frame(now) {
    if (!api.autoplay) return;
    render({
      view: (query && query.get("view")) || "front34",
      coat: (query && query.get("coat")) || "orangeTabby",
      cam: { cx: 0, cy: 0.17, cz: -0.015, ext: 0.23 },
      width: 640, height: 640, t: now / 1000,
    });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
const api = { apply, start, autoplay: true, current: null, CYCLE, DUTY, STRIDE, GROUND_SPEED, foot, setEnabled(v) { enabled = !!v; } };
Object.defineProperty(api, "enabled", { get() { return enabled; }, set(v) { enabled = !!v; }, enumerable: true });
if (typeof window !== "undefined") window.KITTY_TROT = api;
})();
