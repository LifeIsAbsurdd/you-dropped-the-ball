/* ==== kitty-stamina.js — kt41 stamina reserve (separate from kt38/kt39 mood energy) ====
 * A depletable reserve from 0 (exhausted) to 1 (fresh). Unlike the mood energy,
 * it only drops when the kitten plays or does active things, and it refills
 * mostly while napping.
 *
 * API for future toys and play sessions (play pen):
 *   KITTY_STAMINA.spend(amount, source)    subtract amount (0..1) from the reserve.
 *                                         source is a free label, e.g. "toy:ball",
 *                                         "pet", "chase". Returns the new value.
 *   KITTY_STAMINA.recover(amount, source)  add amount, capped by the time-of-day
 *                                         ceiling. Returns the new value.
 *   KITTY_STAMINA.get()                   current reserve, 0..1.
 *   KITTY_STAMINA.onChange(cb)             cb({ value, delta, source }) after every
 *                                         change. Returns an unsubscribe function.
 *   KITTY_STAMINA.ceiling()               current time-of-day ceiling.
 *   KITTY_STAMINA.laziness()              0 fresh .. 1 exhausted, for reactions.
 *   KITTY_STAMINA.shouldIgnoreTap()       true sometimes when nearly empty.
 *   KITTY_STAMINA.set(v) / .drain() / .step(dtSec, behaviorId)
 *   KITTY_STAMINA.formatReadout()
 *
 * Drains: play taps, pets and chases call spend(); active behaviors (zoomies,
 * pounce, tail chase, walk, knead, head whip) burn per second.
 * Recovery: naps and sprawls refill fastest, sitting slowly, standing a little.
 * kitty-rhythm scales the recovery rate and the ceiling (faster at dawn/dusk).
 * Persisted in localStorage "kittyStamina" with real-time recovery for time away.
 * fresh=1 clears localStorage; ?stamina=0.2 overrides the starting value;
 * ?stspeed=12 runs drain and recovery 12x faster for testing.
 */
(function (root) {
"use strict";
const STORAGE_KEY = "kittyStamina";
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const q = typeof location !== "undefined" ? new URLSearchParams(location.search || "") : null;

const TAP_COST = { pet: 0.035, slowblink: 0.03, poke: 0.03, annoyed: 0.03, annoyedWalk: 0.035, tailLook: 0.03, tailSwat: 0.045, chase: 0.05 };
const BURN = { zoomies: 0.030, pounce: 0.022, tailchase: 0.026, walk: 0.012, knead: 0.010, headwhip: 0.012 };
const RECOVER = { bellynap: 0.060, sprawl: 0.060, faceplant: 0.055, donut: 0.050, loaf: 0.045, lie: 0.040, sit: 0.012, stand: 0.006 };

// kt41 tuning: real-play pace. A full reserve lasts about 7 min of nonstop zoomies
// or about 140 play taps; a nap refills it in about 3-4 min. ?stspeed=N speeds it up
// for testing (stspeed=12 = the fast test pace used for the kt41 proof).
const SPEED = (1 / 12) * (q && Number(q.get("stspeed")) > 0 ? Number(q.get("stspeed")) : 1);

let value = 1;
let updatedAt = Date.now();
let override = false;
const listeners = [];
let ignoreCounter = 0;

function hour() { return root.KITTY_RHYTHM ? root.KITTY_RHYTHM.getHour() : 12; }
// 0 sleepy .. 1 active, from the rhythm activity curve.
function activeness() {
  if (!root.KITTY_RHYTHM) return 0.5;
  return clamp((root.KITTY_RHYTHM.activityAt(hour()) + 1) / 2);
}
function rateScale() { return 0.65 + 0.55 * activeness(); }      // faster at dawn/dusk
function ceiling() { return 0.80 + 0.20 * activeness(); }

function emit(delta, source) {
  for (const cb of listeners.slice()) { try { cb({ value, delta, source }); } catch (e) {} }
}
function save() {
  try { if (typeof localStorage !== "undefined") localStorage.setItem(STORAGE_KEY, JSON.stringify({ value: +value.toFixed(4), updatedAt })); } catch (e) {}
}
function setValue(v, source) {
  const before = value;
  value = clamp(v, 0, 1);
  updatedAt = Date.now();
  if (Math.abs(value - before) > 1e-6) { save(); emit(value - before, source); }
  return value;
}
function spend(amount, source) {
  amount = Math.max(0, Number(amount) || 0);
  return setValue(value - amount, source || "spend");
}
function recover(amount, source) {
  amount = Math.max(0, Number(amount) || 0);
  const cap = ceiling();
  if (value >= cap) return value;
  return setValue(Math.min(cap, value + amount), source || "recover");
}
function get() { return value; }
function onChange(cb) {
  if (typeof cb !== "function") return () => {};
  listeners.push(cb);
  return () => { const i = listeners.indexOf(cb); if (i >= 0) listeners.splice(i, 1); };
}
function set(v) { override = false; return setValue(clamp(Number(v) || 0), "set"); }
function drain() { return setValue(0.05, "drain-button"); }

// Offline recovery: assume the kitten rested while away, scaled by the time away.
function offlineRecover(dtSec) {
  if (dtSec <= 0) return;
  const cap = ceiling();
  if (value >= cap) return;
  const gain = (1 - Math.exp(-dtSec / 900)) * (cap - value) * rateScale();
  if (gain > 1e-5) setValue(Math.min(cap, value + gain), "offline");
}

function load() {
  const now = Date.now();
  try {
    if (q && q.get("fresh") === "1") { value = 1; updatedAt = now; return; }
    if (typeof localStorage !== "undefined") {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && typeof p.value === "number") {
          value = clamp(p.value);
          updatedAt = typeof p.updatedAt === "number" ? p.updatedAt : now;
          offlineRecover(Math.max(0, (now - updatedAt) / 1000));
        }
      }
    }
  } catch (e) {}
  const ov = q && q.get("stamina");
  if (ov != null && ov !== "" && Number.isFinite(Number(ov))) { value = clamp(Number(ov)); override = true; updatedAt = now; }
  save();
}

// Live step. behaviorId is the current Auto behavior (or null when manual).
function step(dtSec, behaviorId) {
  dtSec = Math.max(0, Math.min(1, Number(dtSec) || 0));
  if (dtSec <= 0) return value;
  const id = behaviorId || "stand";
  if (BURN[id]) spend(BURN[id] * SPEED * dtSec, "active:" + id);
  const rec = RECOVER[id] || 0;
  if (rec) recover(rec * SPEED * dtSec * rateScale(), "rest:" + id);
  updatedAt = Date.now();
  return value;
}

// Auto weight bias. Tired: active behaviors down, yawns and slow blinks up,
// near empty naps and sprawls strongly preferred.
function biasFor(id) {
  const tired = clamp((0.65 - value) / 0.65);       // 0 at >=0.65, 1 at empty
  const empty = clamp((0.22 - value) / 0.22);       // 0 at >=0.22, 1 at empty
  let b = 0;
  if (BURN[id] || id === "stare") b -= 2.2 * tired;
  if (id === "slowblink") b += 1.1 * tired;
  if (id === "yawn") b += 2.4 * tired;
  if (RECOVER[id] >= 0.04) b += 0.8 * tired + 3.0 * empty;
  if (id === "sit" || id === "loaf") b += 0.3 * tired;
  return b;
}

function laziness() { return clamp((0.7 - value) / 0.7); }
// Near empty, ignore about every other play tap.
function shouldIgnoreTap() {
  if (value > 0.15) return false;
  ignoreCounter++;
  return ignoreCounter % 2 === 1;
}
function tapCost(reaction) { return (TAP_COST[reaction] || 0.03) * 3 * SPEED; }

function formatReadout() {
  const pct = Math.round(value * 100);
  const label = value >= 0.65 ? "fresh" : value >= 0.3 ? "tired" : value >= 0.15 ? "very tired" : "exhausted";
  return "stamina " + value.toFixed(2) + " (" + pct + "%, " + label + ", ceiling " + ceiling().toFixed(2) + ")" + (override ? " (set)" : "");
}

load();

root.KITTY_STAMINA = {
  STORAGE_KEY, spend, recover, get, onChange, set, drain, step, load,
  ceiling, rateScale, biasFor, laziness, shouldIgnoreTap, tapCost, formatReadout,
  BURN, RECOVER, TAP_COST
};
})(typeof window !== "undefined" ? window : globalThis);
