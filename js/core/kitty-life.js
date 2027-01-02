/* ==== kitty-life.js (core) — kt42 life bar, FROZEN by default ====
 * NOTE: window.KITTY_LIFE is already the life-moments animation module
 * (js/scene/kitty-life.js), so this lifespan API is exposed as
 * window.KITTY_LIFESPAN to avoid breaking life moments.
 *
 * Design (later): adult lifespan 30-60 days set at adulthood; missed feed days
 * take permanent losses of 3/9/18/30/60 days for 1-5 missed days in a row;
 * 3 days near 100% happiness add 1 day; the "Death Becomes Her" potion adds a
 * month; Gold is immortal unless starved.
 * For now lifeMax and lifeRemaining start full at 45 days, and it is FROZEN.
 *
 * API (window.KITTY_LIFESPAN):
 *   .start()                 unfreeze; ticks in real time (days are real days).
 *   .freeze()                stop ticking.
 *   .isRunning()             true when not frozen.
 *   .get()                   { remaining, max, frozen, immortal }
 *   .addDays(n, source)      add days, capped at max (unless immortal).
 *   .loseDays(n, source)     subtract days; reaching 0 fires onDeath once.
 *   .setImmortal(bool)       immortal cats do not tick down (starvation later).
 *   .onChange(cb)            cb(state, source) after changes. Returns unsubscribe.
 *   .onDeath(cb)             cb(state) once when remaining reaches 0.
 *   .setRemaining(n)         test setter (&life=N).
 *   .formatReadout()
 * Test: &life=N sets days left; &lifespeed=N multiplies the tick rate.
 * Persistence: localStorage "kittyLife"; fresh=1 clears localStorage.
 * Reload does not replay death; death is a live event.
 */
(function (root) {
"use strict";
const STORAGE_KEY = "kittyLife";
const DAY_MS = 86400000;
const q = typeof location !== "undefined" ? new URLSearchParams(location.search || "") : null;
const speedParam = q && Number(q.get("lifespeed"));
const SPEED = Number.isFinite(speedParam) && speedParam > 0 ? speedParam : 1;

let st = { remaining: 45, max: 45, frozen: true, immortal: false, updatedAt: Date.now(), dead: false };
const changeCbs = [], deathCbs = [];

function snapshot() {
  return { remaining: +st.remaining.toFixed(4), max: st.max, frozen: st.frozen, immortal: st.immortal };
}
function save() {
  st.updatedAt = Date.now();
  try { if (typeof localStorage !== "undefined") localStorage.setItem(STORAGE_KEY, JSON.stringify({ remaining: st.remaining, max: st.max, frozen: st.frozen, immortal: st.immortal, updatedAt: st.updatedAt, dead: st.dead })); } catch (e) {}
}
function emit(source) { const s = snapshot(); for (const cb of changeCbs.slice()) { try { cb(s, source); } catch (e) {} } }
function fireDeath() {
  if (st.dead) return;
  st.dead = true;
  const s = snapshot();
  for (const cb of deathCbs.slice()) { try { cb(s); } catch (e) {} }
}

// Apply real time passed while running.
function tick(nowMs) {
  const now = typeof nowMs === "number" ? nowMs : Date.now();
  const dt = Math.max(0, now - st.updatedAt);
  st.updatedAt = now;
  if (st.frozen || st.immortal || st.remaining <= 0 || dt <= 0) return;
  st.remaining = Math.max(0, st.remaining - (dt / DAY_MS) * SPEED);
  if (st.remaining <= 0) { save(); emit("tick"); fireDeath(); }
  else if (dt > 1000) save();
}

function start() { tick(); st.frozen = false; save(); emit("start"); return snapshot(); }
function freeze() { tick(); st.frozen = true; save(); emit("freeze"); return snapshot(); }
function isRunning() { return !st.frozen; }
function get() { tick(); return snapshot(); }
function addDays(n, source) {
  tick();
  n = Number(n) || 0;
  st.remaining = Math.max(0, Math.min(st.max, st.remaining + n));
  if (st.remaining > 0) st.dead = false;
  save(); emit(source || "addDays");
  return snapshot();
}
function loseDays(n, source) {
  tick();
  n = Math.max(0, Number(n) || 0);
  st.remaining = Math.max(0, st.remaining - n);
  save(); emit(source || "loseDays");
  if (st.remaining <= 0) fireDeath();
  return snapshot();
}
function setRemaining(n, source) {
  tick();
  st.remaining = Math.max(0, Math.min(st.max, Number(n) || 0));
  if (st.remaining > 0) st.dead = false;
  save(); emit(source || "set");
  if (st.remaining <= 0) fireDeath();
  return snapshot();
}
function setImmortal(b) { st.immortal = !!b; save(); emit("immortal"); return snapshot(); }
function onChange(cb) { if (typeof cb !== "function") return () => {}; changeCbs.push(cb); return () => { const i = changeCbs.indexOf(cb); if (i >= 0) changeCbs.splice(i, 1); }; }
function onDeath(cb) { if (typeof cb !== "function") return () => {}; deathCbs.push(cb); return () => { const i = deathCbs.indexOf(cb); if (i >= 0) deathCbs.splice(i, 1); }; }

function load() {
  try {
    if (q && q.get("fresh") === "1") { save(); }
    else if (typeof localStorage !== "undefined") {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && typeof p.remaining === "number") {
          st.remaining = Math.max(0, p.remaining);
          st.max = typeof p.max === "number" ? p.max : 45;
          st.frozen = p.frozen !== false;
          st.immortal = !!p.immortal;
          st.dead = !!p.dead;
          st.updatedAt = typeof p.updatedAt === "number" ? p.updatedAt : Date.now();
          tick();
        }
      }
    }
  } catch (e) {}
  const lv = q && q.get("life");
  if (lv != null && lv !== "" && lv !== "1" && Number.isFinite(Number(lv))) {
    st.remaining = Math.max(0, Math.min(st.max, Number(lv)));
    st.dead = st.remaining <= 0;
  }
  save();
}
load();

// Live ticking while running.
if (typeof setInterval === "function") setInterval(() => { if (!st.frozen) { tick(); emit("tick"); } }, 1000);

function formatReadout() {
  const s = get();
  const tail = s.remaining <= 0 ? "DEAD" : s.frozen ? "FROZEN" : "running";
  return "life " + s.remaining.toFixed(1) + " / " + s.max + " days left, " + tail + (s.immortal ? ", immortal" : "");
}

root.KITTY_LIFESPAN = { STORAGE_KEY, SPEED, start, freeze, isRunning, get, addDays, loseDays, setRemaining, setImmortal, onChange, onDeath, formatReadout, tick };
})(typeof window !== "undefined" ? window : globalThis);
