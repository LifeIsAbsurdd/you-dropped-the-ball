/* ==== kitty-rhythm.js — kt39 daily rhythm (crepuscular) for the kitten test page ====
 * Time of day from the real clock, or ?hour=H (0..23, decimals OK) / the panel hour slider.
 * Activity curve: dawn (5..8) and dusk (17..21) are active; midday (11..15) and late
 * night (23..4) are sleepy; the hours between are neutral. Applied as a multiplier on
 * the existing Auto weights (as an additive log-multiplier bonus, on top of the kt38
 * mood bias), with longer holds for rest behaviors while sleepy. The kt38 mood energy
 * drifts toward the time-of-day energy target.
 */
(function (root) {
"use strict";
const q = new URLSearchParams(location.search || "");
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const wrap24 = h => ((h % 24) + 24) % 24;

function parseHour(v) {
  if (v == null || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? wrap24(n) : null;
}
let override = parseHour(q.get("hour"));

function clockHour(d) {
  const dt = d || new Date();
  return dt.getHours() + dt.getMinutes() / 60 + dt.getSeconds() / 3600;
}
function getHour() { return override != null ? override : clockHour(); }
function setHour(h) { override = parseHour(h); return getHour(); }
function clearOverride() { override = null; }

// Smooth activity level in -1 (sleepy) .. +1 (active), crepuscular peaks near 6:30 and 19:00.
function bump(h, c, w) {
  let d = Math.abs(wrap24(h) - c);
  d = Math.min(d, 24 - d);
  return Math.exp(-(d * d) / (2 * w * w));
}
function activityAt(h) {
  h = wrap24(h);
  const active = Math.max(bump(h, 6.5, 1.7), bump(h, 19.0, 2.1));
  const sleepy = Math.max(bump(h, 13.0, 2.2), bump(h, 1.5, 2.6));
  return clamp(active - sleepy, -1, 1);
}
function phaseAt(h) {
  const a = activityAt(h);
  return a >= 0.25 ? "active" : a <= -0.25 ? "sleepy" : "neutral";
}
function energyTargetAt(h) { return clamp(0.55 + 0.32 * activityAt(h), 0.15, 0.95); }

const ACTIVE = { zoomies: 1, pounce: 1, tailchase: 1, walk: 1 };
const REST = { bellynap: 1, sprawl: 1, faceplant: 1, loaf: 1, lie: 1, donut: 1 };
const SLEEPY_FACE = { slowblink: 1, yawn: 1 };

function groupOf(id) { return ACTIVE[id] ? "active" : REST[id] ? "resting" : "neutral"; }

// Multiplier on the behavior's Auto weight.
function multiplierFor(id, h) {
  const a = activityAt(h == null ? getHour() : h);
  if (ACTIVE[id]) return Math.exp(1.15 * a);
  if (REST[id]) return Math.exp(-1.15 * a);
  if (SLEEPY_FACE[id]) return Math.exp(-0.75 * a);
  if (id === "life" || id === "stand") return Math.exp(-0.15 * a);
  // kt40 quirks: stares weigh more at dusk (17..21) and night (23..4).
  if (id === "stare") {
    const hh = wrap24(h == null ? getHour() : h);
    const dusk = hh >= 17 && hh < 21 ? 1 : 0;
    const night = (hh >= 23 || hh < 4) ? 1 : 0;
    return Math.exp(1.1 * Math.max(dusk, night * 0.85));
  }
  return 1;
}
// Additive score bonus equal to log(multiplier), so scores scale like multiplied weights.
function biasFor(id) {
  const m = multiplierFor(id);
  return Math.abs(m - 1) < 1e-6 ? 0 : Math.log(m);
}
// Rest behaviors hold longer while sleepy (up to +45%), a bit shorter while active.
function durationScale(id) {
  if (!REST[id]) return 1;
  const a = activityAt(getHour());
  return a < 0 ? 1 + 0.45 * (-a) : 1 - 0.12 * a;
}

// Drift kt38 mood energy toward the time-of-day target (about 25 s time constant).
let lastDrift = null;
function driftEnergy(nowMs) {
  if (!root.KITTY_MOOD) return null;
  const now = typeof nowMs === "number" ? nowMs : Date.now();
  const s = root.KITTY_MOOD.getState(now);
  if (lastDrift == null) { lastDrift = now; return s; }
  const dt = Math.max(0, (now - lastDrift) / 1000);
  lastDrift = now;
  if (dt <= 0) return s;
  const target = energyTargetAt(getHour());
  const k = 1 - Math.exp(-dt / 25);
  const next = s.energy + (target - s.energy) * k;
  if (Math.abs(next - s.energy) > 1e-4) return root.KITTY_MOOD.setState(s.mood, next, now);
  return s;
}

function formatHour(h) {
  h = wrap24(h);
  let hh = Math.floor(h), mm = Math.round((h - hh) * 60);
  if (mm === 60) { mm = 0; hh = (hh + 1) % 24; }
  return String(hh).padStart(2, "0") + ":" + String(mm).padStart(2, "0");
}
function formatReadout() {
  const h = getHour();
  return "time " + formatHour(h) + " " + phaseAt(h) + (override != null ? " (set)" : "");
}

root.KITTY_RHYTHM = {
  getHour, setHour, clearOverride, clockHour,
  isOverride: () => override != null,
  activityAt, phaseAt, energyTargetAt,
  multiplierFor, biasFor, durationScale, groupOf,
  driftEnergy, formatHour, formatReadout
};
})(typeof window !== "undefined" ? window : globalThis);
