/* ==== kitty-perf-hud.js — per-frame performance readout and live resolution choice ==== */
(function () {
"use strict";
const N = 60;
const cv = document.getElementById("c"), panel = document.getElementById("panel");
const fields = ["js", "build", "up", "bytes", "interval"];
const rings = {};
for (const f of fields) rings[f] = new Float64Array(N);
const gpuRing = new Float64Array(N);
let index = 0, count = 0, intervalCount = 0, intervalIndex = 0, gpuIndex = 0, gpuCount = 0;
let active = false, start = 0, build0 = 0, buildMs = 0, upMs = 0, bytes = 0;
let previous = -1, interval = 0, lastUpdate = -1000, scale = 2;
let gl = null, ext = null, currentQuery = null, pollCount = 0;
const pending = [], free = [];

const params = new URLSearchParams(location.search);
const initial = parseFloat(params.get("res"));
let chosen = initial === 1 || initial === 1.5 || initial === 2 ? initial : 2;

const hud = document.createElement("div");
hud.id = "perf-hud";
hud.style.cssText = "position:fixed;top:calc(27px + env(safe-area-inset-top));left:8px;font:11px/1.4 ui-monospace,monospace;background:rgba(20,25,36,.55);padding:2px 6px;border-radius:5px;pointer-events:none;white-space:pre;";
document.body.appendChild(hud);

function sizeOf(src) {
  if (src == null) return 0;
  if (typeof src === "number") return src;
  return src.byteLength || 0;
}
const proto = window.WebGL2RenderingContext && WebGL2RenderingContext.prototype;
if (proto) {
  const data = proto.bufferData, sub = proto.bufferSubData;
  proto.bufferData = function (target, src, usage, srcOffset, length) {
    if (!active || this !== gl && gl !== null) return data.apply(this, arguments);
    const t = performance.now();
    const r = data.apply(this, arguments);
    upMs += performance.now() - t;
    bytes += length && src && src.BYTES_PER_ELEMENT ? length * src.BYTES_PER_ELEMENT :
      srcOffset && src && src.BYTES_PER_ELEMENT ? src.byteLength - srcOffset * src.BYTES_PER_ELEMENT : sizeOf(src);
    return r;
  };
  proto.bufferSubData = function (target, offset, src, srcOffset, length) {
    if (!active || this !== gl && gl !== null) return sub.apply(this, arguments);
    const t = performance.now();
    const r = sub.apply(this, arguments);
    upMs += performance.now() - t;
    bytes += length && src && src.BYTES_PER_ELEMENT ? length * src.BYTES_PER_ELEMENT :
      srcOffset && src && src.BYTES_PER_ELEMENT ? src.byteLength - srcOffset * src.BYTES_PER_ELEMENT : sizeOf(src);
    return r;
  };
}

function attach(context) {
  if (gl) return;
  gl = context;
  try { ext = gl.getExtension("EXT_disjoint_timer_query_webgl2"); } catch (e) { ext = null; }
}
cv.addEventListener("webglcontextlost", () => {
  pending.length = 0; free.length = 0; currentQuery = null; ext = null; gpuCount = 0; gpuIndex = 0;
});
cv.addEventListener("webglcontextrestored", () => {
  try { ext = gl && gl.getExtension("EXT_disjoint_timer_query_webgl2"); } catch (e) { ext = null; }
});

function poll() {
  if (!ext || !pending.length) return;
  let disjoint = gl.getParameter(ext.GPU_DISJOINT_EXT);
  let consumed = 0;
  for (let i = 0; i < pending.length; i++) {
    const q = pending[i];
    if (!gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) break;
    const ns = gl.getQueryParameter(q, gl.QUERY_RESULT);
    disjoint = gl.getParameter(ext.GPU_DISJOINT_EXT) || disjoint;
    if (disjoint) {
      gpuCount = 0; gpuIndex = 0;
    } else if (ns != null) {
      gpuRing[gpuIndex] = ns / 1e6;
      gpuIndex = (gpuIndex + 1) % N;
      if (gpuCount < N) gpuCount++;
    }
    free.push(q);
    consumed++;
  }
  if (consumed) pending.splice(0, consumed);
  if (disjoint) { gpuCount = 0; gpuIndex = 0; }
}

function begin(now) {
  active = true;
  start = performance.now();
  buildMs = 0; upMs = 0; bytes = 0;
  interval = previous < 0 ? 0 : now - previous;
  previous = now;
}
function buildStart() {
  if (active) build0 = performance.now();
}
function buildEnd(context) {
  if (!active) return;
  buildMs = performance.now() - build0;
  attach(context);
}
function gpuBegin(context) {
  if (!active) return;
  attach(context);
  if (!ext) return;
  if (++pollCount >= 4) { pollCount = 0; poll(); }
  if (pending.length >= 8 || currentQuery) return;
  const q = free.length ? free.pop() : gl.createQuery();
  if (!q) return;
  currentQuery = q;
  gl.beginQuery(ext.TIME_ELAPSED_EXT, q);
}
function gpuEnd() {
  if (!currentQuery) return;
  gl.endQuery(ext.TIME_ELAPSED_EXT);
  pending.push(currentQuery);
  currentQuery = null;
}

function average(a, n) {
  if (!n) return 0;
  let s = 0;
  for (let i = 0; i < n; i++) s += a[i];
  return s / n;
}

let snapshot = null;
function end() {
  if (!active) return;
  const t = performance.now();
  active = false;
  rings.js[index] = t - start;
  rings.build[index] = buildMs;
  rings.up[index] = upMs;
  rings.bytes[index] = bytes;
  index = (index + 1) % N;
  if (count < N) count++;
  if (interval > 0) {
    rings.interval[intervalIndex] = interval;
    intervalIndex = (intervalIndex + 1) % N;
    if (intervalCount < N) intervalCount++;
  }
  if (t - lastUpdate < 500) return;
  lastUpdate = t;
  let worst = 0;
  for (let i = 0; i < intervalCount; i++) if (rings.interval[i] > worst) worst = rings.interval[i];
  snapshot = {
    js: average(rings.js, count),
    build: average(rings.build, count),
    up: average(rings.up, count),
    kb: average(rings.bytes, count) / 1024,
    gpu: ext && gpuCount ? average(gpuRing, gpuCount) : null,
    width: gl ? gl.drawingBufferWidth : cv.width,
    height: gl ? gl.drawingBufferHeight : cv.height,
    scale,
    interval: average(rings.interval, intervalCount),
    worst,
    frames: count
  };
  const s = snapshot;
  hud.textContent =
    "JS " + s.js.toFixed(2) + " ms\n" +
    "build " + s.build.toFixed(2) + " / up " + s.up.toFixed(2) + " ms · " + s.kb.toFixed(1) + " KB/frame\n" +
    (ext ? (s.gpu == null ? "GPU -- ms" : "GPU " + s.gpu.toFixed(2) + " ms") : "GPU n/a") + "\n" +
    "res " + s.width + "x" + s.height + " @ " + s.scale + "\n" +
    "frame " + s.interval.toFixed(2) + " ms · worst " + s.worst.toFixed(2) + " ms";
}

function getScale() {
  scale = Math.min(window.devicePixelRatio || 1, chosen);
  return scale;
}

const row = document.querySelector('#panel .row:last-of-type');
const more = Array.from(panel.querySelectorAll(".row")).find(r => r.firstElementChild && r.firstElementChild.textContent === "More") || row;
const button = document.createElement("button");
button.type = "button";
button.id = "perf-res";
button.title = "Resolution: cycle 1x / 1.5x / 2x";
button.addEventListener("click", () => {
  chosen = chosen === 2 ? 1 : chosen === 1 ? 1.5 : 2;
  const u = new URL(location.href);
  u.searchParams.set("res", String(chosen));
  history.replaceState(history.state, "", u.pathname + u.search + u.hash);
  label();
  const dpr = getScale();
  cv.width = Math.max(1, Math.round((cv.clientWidth || window.innerWidth) * dpr));
  cv.height = Math.max(1, Math.round((cv.clientHeight || window.innerHeight) * dpr));
  if (gl) gl.viewport(0, 0, cv.width, cv.height);
  if (window.KITTY_TEST) KITTY_TEST.renderAtCurrent();
});
function label() {
  button.textContent = "Res " + chosen + "x";
  button.setAttribute("aria-label", "Resolution " + chosen + "x. Cycle 1x, 1.5x, 2x");
}
label();
more.appendChild(button);

function preserve(p) {
  if (new URLSearchParams(location.search).has("res")) p.set("res", String(chosen));
}

window.KITTY_PERF_HUD = {
  begin, end, buildStart, buildEnd, gpuBegin, gpuEnd, getScale, preserve,
  stats() { return snapshot; }
};
})();
