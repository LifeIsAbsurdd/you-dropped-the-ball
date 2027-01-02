/* ==== kitty-mood.js — kt37 saved kitten mood & Auto pick bias ====
 * Tracks mood (-1 annoyed .. +1 happy) and energy (0..1), decays both toward
 * neutral over ~60 s (live and across reloads via timestamp), persists to
 * localStorage under "kittyMood", and biases Auto behavior picks.
 */
(function (root) {
"use strict";

const STORAGE_KEY = "kittyMood";
const DECAY_SEC = 60;
const NEUTRAL_ENERGY = 0.65;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

let state = {
  mood: 0,
  energy: NEUTRAL_ENERGY,
  updatedAt: Date.now()
};

// Rolling interaction windows for tap combos.
let headTapTimes = [];
let bodyPokeTimes = [];
let tailTapCount = 0;

function labelOf(m) {
  if (m >= 0.15) return "happy";
  if (m <= -0.15) return "annoyed";
  return "neutral";
}

function decay(nowMs) {
  const now = typeof nowMs === "number" ? nowMs : Date.now();
  const dtSec = Math.max(0, (now - state.updatedAt) / 1000);
  if (dtSec > 0) {
    const k = Math.exp(-dtSec / DECAY_SEC);
    state.mood = state.mood * k;
    if (Math.abs(state.mood) < 0.0005) state.mood = 0;
    state.energy = NEUTRAL_ENERGY + (state.energy - NEUTRAL_ENERGY) * k;
    state.updatedAt = now;
  }
  return state;
}

function save() {
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        mood: +state.mood.toFixed(4),
        energy: +state.energy.toFixed(4),
        updatedAt: state.updatedAt
      }));
    }
  } catch (e) {}
}

function load(nowMs) {
  const now = typeof nowMs === "number" ? nowMs : Date.now();
  try {
    const q = typeof location !== "undefined" ? new URLSearchParams(location.search || "") : null;
    if (q && q.get("fresh") === "1") {
      reset(now);
      return getState(now);
    }
    if (typeof localStorage !== "undefined") {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.mood === "number" && typeof parsed.energy === "number") {
          state.mood = clamp(parsed.mood, -1, 1);
          state.energy = clamp(parsed.energy, 0, 1);
          state.updatedAt = typeof parsed.updatedAt === "number" ? parsed.updatedAt : now;
          decay(now);
          save();
          return getState(now);
        }
      }
    }
  } catch (e) {}
  state.updatedAt = now;
  return getState(now);
}

function reset(nowMs) {
  const now = typeof nowMs === "number" ? nowMs : Date.now();
  state = { mood: 0, energy: NEUTRAL_ENERGY, updatedAt: now };
  headTapTimes = [];
  bodyPokeTimes = [];
  tailTapCount = 0;
  try {
    if (typeof localStorage !== "undefined") localStorage.removeItem(STORAGE_KEY);
  } catch (e) {}
}

function getState(nowMs) {
  decay(nowMs);
  return {
    mood: +state.mood.toFixed(4),
    energy: +state.energy.toFixed(4),
    label: labelOf(state.mood),
    updatedAt: state.updatedAt
  };
}

function setState(mood, energy, nowMs) {
  const now = typeof nowMs === "number" ? nowMs : Date.now();
  if (typeof mood === "number") state.mood = clamp(mood, -1, 1);
  if (typeof energy === "number") state.energy = clamp(energy, 0, 1);
  state.updatedAt = now;
  save();
  return getState(now);
}

function onHeadTap(nowMs) {
  const now = typeof nowMs === "number" ? nowMs : Date.now();
  decay(now);
  headTapTimes = headTapTimes.filter(t => now - t <= 8000);
  headTapTimes.push(now);
  bodyPokeTimes = [];
  state.mood = clamp(state.mood + 0.24, -1, 1);
  state.energy = clamp(state.energy - 0.02, 0, 1);
  state.updatedAt = now;
  save();
  const count = headTapTimes.length;
  const reaction = count >= 3 ? "slowblink" : "pet";
  if (count >= 3) headTapTimes = [];
  return Object.assign(getState(now), { part: "head", reaction, count });
}

function onBodyPoke(nowMs) {
  const now = typeof nowMs === "number" ? nowMs : Date.now();
  decay(now);
  bodyPokeTimes = bodyPokeTimes.filter(t => now - t <= 2000);
  bodyPokeTimes.push(now);
  headTapTimes = [];
  const count = bodyPokeTimes.length;
  const annoyed = count >= 3;
  state.mood = clamp(state.mood - (annoyed ? 0.34 : 0.10), -1, 1);
  state.energy = clamp(state.energy + (annoyed ? 0.06 : 0.02), 0, 1);
  state.updatedAt = now;
  save();
  const reaction = annoyed ? (count >= 4 ? "annoyedWalk" : "annoyed") : "poke";
  return Object.assign(getState(now), { part: "body", reaction, count });
}

function onTailTap(nowMs) {
  const now = typeof nowMs === "number" ? nowMs : Date.now();
  decay(now);
  tailTapCount++;
  state.mood = clamp(state.mood + (state.mood < -0.25 ? -0.04 : 0.05), -1, 1);
  state.energy = clamp(state.energy + 0.05, 0, 1);
  state.updatedAt = now;
  save();
  const reaction = (tailTapCount % 2 === 0 || state.mood >= 0.15) ? "tailSwat" : "tailLook";
  return Object.assign(getState(now), { part: "tail", reaction, count: tailTapCount });
}

// Bias Auto behavior picks by current mood.
// Happy: more slow blinks, kneading, grooming.
// Annoyed: more walking away and tail lash (tailchase), fewer approaches.
function biasFor(behaviorId, nowMs) {
  decay(nowMs);
  const m = state.mood;
  if (Math.abs(m) < 0.01) return 0;
  if (m > 0) {
    if (behaviorId === "slowblink") return 0.65 * m;
    if (behaviorId === "knead")     return 0.55 * m;
    if (behaviorId === "groom")     return 0.52 * m;
    if (behaviorId === "groombody") return 0.38 * m;
    if (behaviorId === "happy")     return 0.35 * m;
    if (behaviorId === "sit")       return 0.22 * m;
    if (behaviorId === "walk")      return -0.18 * m;
    return 0;
  } else {
    const a = -m;
    if (behaviorId === "walk")      return 0.72 * a;
    if (behaviorId === "tailchase") return 0.48 * a;
    if (behaviorId === "stand")     return 0.14 * a;
    if (behaviorId === "sit")       return -0.58 * a;
    if (behaviorId === "slowblink") return -0.62 * a;
    if (behaviorId === "knead")     return -0.55 * a;
    if (behaviorId === "groom")     return -0.45 * a;
    if (behaviorId === "happy")     return -0.60 * a;
    if (behaviorId === "talk")      return -0.35 * a;
    if (behaviorId === "bellynap")  return -0.42 * a;
    return 0;
  }
}

function formatReadout(nowMs) {
  const s = getState(nowMs);
  const shown = s.label === "annoyed" ? Math.abs(s.mood) : s.mood;
  return "mood: " + s.label + " " + shown.toFixed(2) + ", energy " + s.energy.toFixed(2);
}

load();

root.KITTY_MOOD = {
  STORAGE_KEY,
  DECAY_SEC,
  getState,
  setState,
  step: decay,
  save,
  load,
  reset,
  onHeadTap,
  onBodyPoke,
  onTailTap,
  biasFor,
  formatReadout
};
})(typeof window !== "undefined" ? window : globalThis);
