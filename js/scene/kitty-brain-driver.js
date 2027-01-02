/* ==== kitty-brain-driver.js — ticks the kitten brain and drives poses/reactions ====
 * Active only with ?auto=1. The brain advances about 4 times a second.
 * Pose changes blend on the GPU between two uploaded pose buffers (about 0.5 s).
 */
(function () {
"use strict";
const q = new URLSearchParams(location.search || "");
if (q.get("auto") !== "1") {
  window.KITTY_BRAIN_DRIVER = { enabled: false };
  return;
}

const REACTIONS = { yawn: 1, blep: 1, talk: 1, happy: 1 };
const speedParam = Number(q.get("speed"));
const speed = Number.isFinite(speedParam) && speedParam > 0 ? Math.min(60, speedParam) : 1;
const BLEND = 0.5 / speed;

const brain = YDTB_CREATURE_BRAIN.createBrain("kitty", { seed: Number(q.get("seed")) || 19019, tickHz: 4 });
brain.setTimeScale(speed);
const gate = YDTB_KITTY_SPECIES.gate;
const behaviors = Object.create(null);
for (const b of YDTB_KITTY_SPECIES.behaviors) behaviors[b.id] = b;

const log = [];
const seen = new Set();
let current = "stand";
let shownPose = "stand";
let pendingReaction = null;
let actionStart = 0;
let localT = 0;
let lastWall = null;
let tickMs = 0;
let tickCount = 0;
let frameJsMs = 0;
let started = false;
let blend = null;
let glState = null;
let lastDecisionSim = 0;
let activeAnim = null;
let freshAnim = false;
let extraDuration = 0;
let wakeT = -1;
let actionDelay = 0;
let previousBelly = false;
let noiseRandom = ((Number(q.get("seed")) || 19019) + 4242) >>> 0;
let nextNoise = 0;
let pendingNoise = false;
let lastNoise = -100;
function noiseRnd() { noiseRandom = (Math.imul(noiseRandom,1664525)+1013904223) >>> 0; return noiseRandom/4294967296; }
function scheduleNoise(t) { nextNoise = t + 150 + noiseRnd()*150; }
let lastBlink = 0;
let randomState = (Number(q.get("seed")) || 19019) >>> 0;
const smooth = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const isSleep = p => p === "loaf" || p === "donut";

function poseKey(name) { return name && name !== "stand" ? name : null; }

function cachedPose(name) {
  const coat = (window.KITTY_TEST && KITTY_TEST.state && KITTY_TEST.state.coat) || "orangeTabby";
  const key = coat + ":" + (name || "stand");
  if (!window._poseBaseCache) window._poseBaseCache = new Map();
  if (!window._poseBaseCache.has(key)) {
    let base = _M.data;
    if (coat !== "orangeTabby" && window.KITTY_COAT && KITTY_COAT.COATS[coat]) base = KITTY_COAT.applyCoat(_M.raw, KITTY_COAT.COATS[coat], _M.meta);
    if (name && name !== "stand" && window.KITTY_POSES) base = KITTY_POSES.applyPose(_M, base, name);
    window._poseBaseCache.set(key, base);
  }
  return window._poseBaseCache.get(key);
}

function setAnim(id) {
  if (window.KITTY_YAWN_GPU) KITTY_YAWN_GPU.enabled = id === "yawn";
  if (window.KITTY_BLEP_GPU) KITTY_BLEP_GPU.enabled = id === "blep";
  if (window.KITTY_TALK_GPU) KITTY_TALK_GPU.enabled = id === "talk";
  if (window.KITTY_TROT) KITTY_TROT.enabled = id === "walk" || id === "zoomies";
  if (window.KITTY_LIFE) KITTY_LIFE.enabled = id === "life";
  if (window.KITTY_REACT && KITTY_REACT.setKind) KITTY_REACT.setKind(id === "happy" ? "happy" : id === "startle" ? "shocked" : null);
  if (window.KITTY_EXTRAS_GPU && KITTY_EXTRAS_GPU.enabled) {
    if (id) {
      KITTY_EXTRAS_GPU.begin(id);
      KITTY_EXTRAS_GPU.setDuration(Math.max(.1, (brain.getActionDurationSec() || 4.5) - (id === "bellynap" ? 0 : 0)));
    }
  }
  if (window.KITTY_SG_GPU && KITTY_SG_GPU.enabled && id) KITTY_SG_GPU.begin(id);
  localT = 0;
  activeAnim = id || null;
  freshAnim = !!id;
}

function beginPose(pose) {
  if (pose === shownPose && !blend) {
    if (window.KITTY_POSES) KITTY_POSES.current = poseKey(pose);
    return;
  }
  // A new decision ends the previous transition only if it is interrupted.
  const from = shownPose;
  const fromSleep = isSleep(from) || (from === "lie" && lastBlink > .95);
  const toSleep = isSleep(pose) || (pose === "lie" && current === "bellynap");
  previousBelly = from === "lie" && lastBlink > .95;
  blend = { from, to: pose, t: 0, target: cachedPose(pose), startBlink: lastBlink };
  if (fromSleep && !toSleep) wakeT = 0;
  else if (toSleep) wakeT = -1;
  if (from === pose) finishBlend();
  if (window.KITTY_POSES) KITTY_POSES.current = poseKey(shownPose);
}

function startPendingAnim() {
  const target = pendingReaction && behaviors[pendingReaction] ? behaviors[pendingReaction].pose || "stand" : "stand";
  if (pendingReaction && !blend && shownPose === target) {
    const id = pendingReaction;
    pendingReaction = null;
    setAnim(id);
    if (actionDelay > 0 && window.KITTY_EXTRAS_GPU && KITTY_EXTRAS_GPU.enabled) {
      // The delayed animation still gets its full running time.
      KITTY_EXTRAS_GPU.setDuration(brain.getActionDurationSec() || 4.5);
    }
  }
}

function finishBlend() {
  if (!blend) return;
  shownPose = blend.to;
  blend = null;
  if (window.KITTY_POSES) KITTY_POSES.current = poseKey(shownPose);
  startPendingAnim();
}

function applyVisual(id) {
  const b = behaviors[id] || behaviors.stand;
  const pose = b.pose || "stand";
  const animated = !(id === "stand" || id === "sit" || id === "loaf" || id === "donut" || id === "lie");
  if (window.KITTY_EXTRAS_GPU && KITTY_EXTRAS_GPU.enabled) KITTY_EXTRAS_GPU.begin(null);
  if (window.KITTY_SG_GPU && KITTY_SG_GPU.enabled) KITTY_SG_GPU.begin(null);
  if (animated && (shownPose !== pose || blend)) {
    pendingReaction = id;
    setAnim(null);
    extraDuration = 0.5;
    actionDelay = .5;
    beginPose(pose);
    return;
  }
  actionDelay = 0;
  pendingReaction = null;
  extraDuration = 0;
  beginPose(pose);
  setAnim(animated ? id : null);
}

// Manual buttons reload the page. Reset the previous action's face state so each
// Auto action starts from the same mouth, eye and gaze state as its manual version.
function prepareFace() {
  const eyePose = blend ? (blend.t / BLEND >= 0.5 ? blend.to : blend.from) : shownPose;
  const def = window.KITTY_POSES && KITTY_POSES.POSES[eyePose];
  let blink = def && def.eyes ? def.eyes.blink || 0 : 0;
  if (blend) {
    const a = KITTY_POSES.POSES[blend.from], b = KITTY_POSES.POSES[blend.to];
    const fromBlink = a && a.eyes ? a.eyes.blink || 0 : 0;
    const toBlink = b && b.eyes ? b.eyes.blink || 0 : 0;
    const w = smooth(blend.t / BLEND);
    blink = fromBlink + (toBlink - fromBlink) * w;
  }
  if (_M.eyes) _M.eyes.setBlink(blink);
  if (_M.setMouth) _M.setMouth(def ? def.mouth : null, 0);
  if (_M.gaze) { _M.gaze.setGaze(0, 0); _M.gaze.snap(); }
  if (shownPose === "lie" && current === "bellynap" && !blend) {
    blink = 1;
    if (_M.eyes) _M.eyes.setBlink(1);
  }
  return blink;
}

function noteEnd(prev, simT) {
  gate.prevAction = prev;
  gate.woke = prev === "loaf" || prev === "donut" || prev === "lie" || prev === "bellynap";
  const spec = behaviors[prev];
  if (spec) gate.cool[prev] = simT + (spec.cooldownSec || 4);
  if (REACTIONS[prev]) gate.lastReaction = prev;
  else gate.lastReaction = null;
}

function decide(simT, noise) {
  const prev = current;
  if (started) noteEnd(prev, simT);
  gate.sim = simT;
  if (noise) brain.forceBehavior("startle", 2.8);
  brain.pickDecision({ gate });
  const opts = (brain.getThoughts().options || []).filter(o => o.available);
  if (!noise && opts.length > 1) {
    const top = opts[0].score;
    const pool = opts.filter(o => o.score >= top - 0.28).slice(0, 4);
    if (pool.length > 1) {
      let sum = 0;
      const weights = pool.map(o => { const w = Math.exp((o.score - top) * 4); sum += w; return w; });
      randomState = (Math.imul(randomState, 1664525) + 1013904223) >>> 0;
      let r = (randomState / 4294967296) * sum;
      let pick = pool[0].id;
      for (let i = 0; i < pool.length; i++) { r -= weights[i]; if (r <= 0) { pick = pool[i].id; break; } }
      if (pick !== brain.getCurrentBehavior()) {
        brain.forceBehavior(pick);
        brain.pickDecision({ gate });
      }
    }
  }
  const id = brain.getCurrentBehavior() || "stand";
  gate.counts = gate.counts || {};
  gate.counts[id] = (gate.counts[id] || 0) + 1;
  gate.total = (gate.total || 0) + 1;
  gate.recent = gate.recent || [];
  gate.recent.unshift(id);
  if (gate.recent.length > 18) gate.recent.pop();
  current = id;
  actionStart = simT;
  lastDecisionSim = simT;
  started = true;
  seen.add(id);
  applyVisual(id);
  const n = brain.getNeeds();
  log.push({
    t: Math.round(simT * 100) / 100,
    action: id,
    label: (behaviors[id] && behaviors[id].label) || id,
    energy: Math.round(n.energy * 1000) / 1000,
    boredom: Math.round(n.boredom * 1000) / 1000,
    affection: Math.round(n.affection * 1000) / 1000,
    mood: brain.getMood(),
    from: prev,
    duration: Math.round((brain.getActionDurationSec() || 0) * 100) / 100,
    event: noise ? "noise" : null
  });
  updateReadout();
}

function tick(dtReal) {
  const t0 = performance.now();
  if (window.KITTY_MOOD) KITTY_MOOD.step();
  if (window.KITTY_RHYTHM) KITTY_RHYTHM.driftEnergy();
  if (window.KITTY_STAMINA) KITTY_STAMINA.step(dtReal, current);
  brain.step(dtReal, { gate });
  const th = brain.getThoughts();
  const simT = th.simTimeSec;
  gate.sim = simT;
  if (!nextNoise) scheduleNoise(simT);
  if (simT >= nextNoise) {
    pendingNoise = true;
    scheduleNoise(simT);
  }
  const elapsed = th.chosen.elapsedSec;
  const dur = th.chosen.durationSec * (window.KITTY_RHYTHM ? KITTY_RHYTHM.durationScale(current) : 1) + extraDuration;
  // Noise interrupts only once the current action has finished its main motion.
  if (pendingNoise && started && !blend && current !== "startle" && simT-lastNoise > 90 &&
      ((current !== "pounce" && current !== "zoomies" && elapsed >= 1.5) || elapsed >= dur)) {
    pendingNoise = false;
    lastNoise = simT;
    decide(simT, true);
  } else if (!started || elapsed >= dur) decide(simT);
  tickMs += performance.now() - t0;
  tickCount++;
}

const poseBufs = new Map();
let preloadDone = false;

function poseNameOf(name) { return name && name !== "stand" ? name : "stand"; }

function ensurePoseBuf(gl, name) {
  const key = poseNameOf(name);
  if (poseBufs.has(key)) return poseBufs.get(key);
  const data = cachedPose(key);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  poseBufs.set(key, buf);
  return buf;
}

function bindSourceAttribs(gl, buf) {
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  const S = 52;
  const spec = [[0,3,0],[1,3,3],[2,2,6],[3,1,8],[4,4,9]];
  for (const [loc, sz, off] of spec) {
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, sz, gl.FLOAT, false, S, off * 4);
  }
}

function bindTargetAttribs(gl, buf) {
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.enableVertexAttribArray(7);
  gl.vertexAttribPointer(7, 3, gl.FLOAT, false, 52, 0);
  gl.enableVertexAttribArray(8);
  gl.vertexAttribPointer(8, 3, gl.FLOAT, false, 52, 12);
}

function preloadPoses(gl) {
  if (preloadDone) return;
  for (const name of ["stand", "sit", "loaf", "donut", "lie"]) ensurePoseBuf(gl, name);
  preloadDone = true;
}

function bindBlend(gl) {
  const prog = gl.getParameter(gl.CURRENT_PROGRAM);
  if (!glState || glState.prog !== prog) {
    glState = { prog, loc: gl.getUniformLocation(prog, "uPoseMix") };
  }
  preloadPoses(gl);
  const st = glState;
  if (!blend) {
    bindSourceAttribs(gl, ensurePoseBuf(gl, shownPose));
    if (st.loc) gl.uniform1f(st.loc, 0);
    return;
  }
  bindSourceAttribs(gl, ensurePoseBuf(gl, blend.from));
  bindTargetAttribs(gl, ensurePoseBuf(gl, blend.to));
  const w = Math.min(1, blend.t / BLEND);
  const sMix = w * w * (3 - 2 * w);
  if (st.loc) gl.uniform1f(st.loc, sMix);
}

let readout = null;
function updateReadout() {
  if (!readout) return;
  const n = brain.getNeeds();
  const spec = behaviors[current];
  readout.querySelector("[data-action]").textContent = spec ? spec.label : current;
  for (const k of ["energy", "boredom", "affection"]) {
    const bar = readout.querySelector("[data-" + k + "]");
    if (bar) bar.style.width = Math.round(Math.max(0, Math.min(1, n[k])) * 100) + "%";
  }
}

function makeReadout() {
  const el = document.createElement("div");
  el.id = "kitty-ai-readout";
  el.style.cssText = "position:fixed;top:calc(28px + env(safe-area-inset-top));left:8px;z-index:3;background:rgba(20,25,36,.62);color:#f4f5f7;font:10px/1.3 ui-monospace,monospace;padding:4px 6px;border-radius:5px;pointer-events:none;min-width:112px";
  el.innerHTML = '<div data-action>Stand idle</div>' +
    ["energy", "boredom", "affection"].map(function (k) {
      return '<div style="display:flex;align-items:center;gap:4px;margin-top:2px"><span style="width:54px">' + k + '</span><span style="flex:1;height:5px;background:#2a3142;border-radius:3px;overflow:hidden"><span data-' + k + ' style="display:block;height:100%;width:0;background:#e7b56a"></span></span></div>';
    }).join("");
  document.body.appendChild(el);
  readout = el;
}

function hookUpload() {
  if (!window.KITTY_GPU_PARTS || !KITTY_GPU_PARTS.bindAndUpload || KITTY_GPU_PARTS.bindAndUpload._brain) return;
  const orig = KITTY_GPU_PARTS.bindAndUpload;
  function wrapped(gl, gpu, data, frame) {
    const p = gpu && gpu.parts;
    if (frame && p && p.staticUploaded) {
      const incoming = frame.base || data;
      p.staticRef = incoming;
      if (p.shadow && p.shadow.length === incoming.length) p.shadow.set(incoming);
    }
    const sleeping = (isSleep(shownPose) || (shownPose === "lie" && current === "bellynap")) && !blend;
    if (sleeping && _M.eyes) _M.eyes.setBlink(shownPose === "lie" ? 1 : KITTY_POSES.POSES[shownPose].eyes.blink);
    if (wakeT >= 0 && _M.eyes) {
      // Wake: lift the lids halfway, blink closed once, then open fully.
      const u = wakeT / 0.7;
      let wakeBlink = 0;
      if (u < 0.30) wakeBlink = 1 - 0.65 * smooth(u / 0.30);
      else if (u < 0.55) wakeBlink = 0.35 + 0.65 * smooth((u - 0.30) / 0.25);
      else if (u < 1) wakeBlink = 1 - smooth((u - 0.55) / 0.45);
      _M.eyes.setBlink(Math.max(_M.eyes.getBlink(), wakeBlink));
      gl.uniform1f(gl.getUniformLocation(gpu.prog, "uBlink"), _M.eyes.getBlink());
      if (u >= 1) wakeT = -1;
    }
    if (blend && _M.eyes && (isSleep(blend.to) || blend.to === "lie" && current === "bellynap")) {
      const fromPose = KITTY_POSES.POSES[blend.from];
      const a = previousBelly && blend.from === "lie" ? 1 : fromPose && fromPose.eyes ? fromPose.eyes.blink || 0 : 0;
      const b = blend.to === "lie" && current === "bellynap" ? 1 : KITTY_POSES.POSES[blend.to].eyes.blink;
      _M.eyes.setBlink(a + (b - a) * smooth(blend.t / BLEND));
      gl.uniform1f(gl.getUniformLocation(gpu.prog, "uBlink"), _M.eyes.getBlink());
    }
    if (sleeping) gl.uniform1f(gl.getUniformLocation(gpu.prog, "uBlink"), _M.eyes.getBlink());
    orig(gl, gpu, data, frame);
    bindBlend(gl);
  }
  wrapped._brain = true;
  KITTY_GPU_PARTS.bindAndUpload = wrapped;
}

function wrapRender() {
  const orig = window.renderKitty;
  if (!orig || orig._kittyBrain) return;
  function wrapped(opts) {
    const t0 = performance.now();
    const wall = opts && opts.t != null ? opts.t : performance.now() / 1000;
    const dt = lastWall == null ? 0 : Math.max(0, Math.min(0.25, wall - lastWall));
    lastWall = wall;
    if (blend) {
      blend.t += dt;
      if (blend.t >= BLEND - 1e-9) finishBlend();
    }
    if (wakeT >= 0) wakeT += dt * speed;
    if (window.KITTY_EXTRAS_GPU && KITTY_EXTRAS_GPU.enabled) KITTY_EXTRAS_GPU.advance(dt * speed);
    tick(dt);
    if (freshAnim) { localT = 0; freshAnim = false; }
    else localT += dt * speed;
    if (blend && window.KITTY_POSES) KITTY_POSES.current = poseKey(blend.from);
    prepareFace();
    const next = Object.assign({}, opts || {}, { t: localT });
    const result = orig(next);
    lastBlink = _M.eyes ? _M.eyes.getBlink() : 0;
    updateReadout();
    frameJsMs = performance.now() - t0;
    return result;
  }
  wrapped._kittyBrain = true;
  window.renderKitty = wrapped;
}

function boot() {
  makeReadout();
  hookUpload();
  wrapRender();
  updateReadout();
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
else boot();

window.KITTY_BRAIN_DRIVER = {
  enabled: true,
  brain,
  log,
  seen,
  speed,
  triggerReaction(id) {
    if (behaviors[id]) { current = id; setAnim(id); }
  },
  stats() {
    return {
      tickMs: tickCount ? tickMs / tickCount : 0,
      tickCount,
      frameJsMs,
      action: current,
      pose: shownPose,
      blending: !!blend,
      animTime: localT,
      activeAnim,
      pendingReaction,
      blink: _M.eyes ? _M.eyes.getBlink() : 0,
      mouth: _M.mouth ? _M.mouth.getMouth() : null,
      needs: Object.assign({}, brain.getNeeds()),
      seen: Array.from(seen),
      simTimeSec: brain.getThoughts().simTimeSec,
      log: log
    };
  }
};
})();
