/* ==== kitty-talk-gpu.js — seeded bursts of 1–3 mews on the GPU ====
 * ?anim=talk[&seed=N]. Mouth frames are selected by atlas uniforms.
 * The default smile is hidden by a vertex-shader uniform during talk.
 */
(function () {
"use strict";
const q = new URLSearchParams(location.search || "");
let enabled = !q.get("react") && q.get("anim") === "talk";
const auto = q.get("auto") === "1";
let zeroUpload = (enabled || auto) && !!window.KITTY_GPU_PARTS && KITTY_GPU_PARTS.enabled;
const D = Math.PI / 180;
const clamp = x => Math.max(0, Math.min(1, x));
const sm = x => { x = clamp(x); return x * x * (3 - 2 * x); };

const VS_GLSL = [
  "uniform float uTalkHideMouth;",
  "vec4 kittyTalkMouthVS(vec4 clip, float reg) {",
  "  return (uTalkHideMouth > 0.5 && abs(reg - 10.0) < 0.5) ? vec4(2.0, 2.0, 2.0, 1.0) : clip;",
  "}"
].join("\n");

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const seedParam = q.get("seed");
const seed = seedParam != null && Number.isFinite(Number(seedParam)) ? Number(seedParam) : 7;

function makeBurst(random) {
  const count = 1 + Math.floor(random() * 3);
  const duration = count === 1 ? 2.0 : count === 2 ? 2.25 + .25 * random() : 2.65 + .3 * random();
  const lead = .12, pause = .18, tail = .16;
  const mewLength = (duration - lead - tail - pause * (count - 1)) / count;
  const mews = [];
  for (let i = 0; i < count; i++) {
    mews.push({
      start: lead + i * (mewLength + pause),
      length: mewLength,
      half: i % 2 === 0 ? "mew_shocked" : "yawn_half",
      full: i % 2 === 0 ? "o_tongue" : "yawn_tall",
      nod: 5 + random()
    });
  }
  return { count, duration, rest: .8, mews, start: 0 };
}

const random = rng(seed);
const bursts = [makeBurst(random)];
function sample(t) {
  const time = Math.max(0, Number(t) || 0);
  let i = 0;
  while (true) {
    if (!bursts[i]) {
      const prev = bursts[i - 1], b = makeBurst(random);
      b.start = prev.start + prev.duration + prev.rest;
      bursts[i] = b;
    }
    const b = bursts[i];
    if (time < b.start + b.duration + b.rest) break;
    i++;
  }
  const b = bursts[i], u = time - b.start;
  for (let j = 0; j < b.mews.length; j++) {
    const m = b.mews[j], v = (u - m.start) / m.length;
    if (v < 0 || v >= 1) continue;
    let mouth = null, stage = "closed";
    if (v >= .15 && v < .35) { mouth = m.half; stage = "half"; }
    else if (v >= .35 && v < .82) { mouth = m.full; stage = "full"; }
    const nod = Math.sin(Math.PI * sm((v - .08) / .92));
    return { mouth, stage, mew: j + 1, count: b.count, burst: i, pitch: m.nod * D * Math.max(0, nod), lift: .003 * Math.max(0, nod) };
  }
  return { mouth: null, stage: "closed", mew: 0, count: b.count, burst: i, pitch: 0, lift: 0 };
}

function prepare(model, t, pose) {
  if (!enabled || (pose || "stand") !== "stand") return;
  const s = sample(t);
  if (model.mouth) model.mouth.setMouth(s.mouth, 0);
  if (model.eyes) model.eyes.setBlink(0);
  if (model.squint) model.squint.setSquint(0);
}

let frame = null;
function applyGpu(model, t, pose, data) {
  if (!enabled || (pose || "stand") !== "stand") return null;
  const G = KITTY_GPU_PARTS;
  if (!frame) frame = G.makeIdentity();
  G.setIdentity(frame);
  frame.base = data;
  const s = sample(t);
  if (s.pitch) G.setTRS(frame, 2, model.meta.headCenter, 1, 1, 1, s.pitch, 0, 0, 0, s.lift, 0, "ZX");
  return frame;
}

const locations = new WeakMap();
function bind(gl, p) {
  if (!zeroUpload) return;
  let loc = locations.get(p);
  if (loc === undefined) {
    const prog = gl.getParameter(gl.CURRENT_PROGRAM);
    loc = gl.getUniformLocation(prog, "uTalkHideMouth");
    locations.set(p, loc);
  }
  const mouth = p.model && p.model.mouth;
  gl.uniform1f(loc, mouth && mouth.isActive() ? 1 : 0);
}

const talkApi = { sample, prepare, applyGpu, bind, VS_GLSL, bursts, setEnabled(v) { enabled = !!v; } };
Object.defineProperty(talkApi, "enabled", { get() { return enabled; }, set(v) { enabled = !!v; }, enumerable: true });
Object.defineProperty(talkApi, "zeroUpload", { get() { return zeroUpload; }, enumerable: true });
window.KITTY_TALK_GPU = talkApi;
})();
