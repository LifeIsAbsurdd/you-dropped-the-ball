/* ==== apt-kitty-host.js — runs the kitten's new AI & animation pipeline in the apartment ====
 * Drives YDTB_CREATURE_BRAIN("kitty") + YDTB_KITTY_SPECIES + KITTY_MOOD + KITTY_RHYTHM +
 * KITTY_STAMINA + GPU pose blending + all kitty-*-gpu.js behaviors, without any studio HUD.
 * Exposes window.AK for deterministic test/capture control.
 */
(function () {
  "use strict";

  const _M = window._M;
  if (!_M || !window.YDTB_CREATURE_BRAIN || !window.YDTB_KITTY_SPECIES) return;

  const q = new URLSearchParams(location.search || "");
  const seed = Number(q.get("seed")) || 19019;
  const speedParam = Number(q.get("speed"));
  const speed = Number.isFinite(speedParam) && speedParam > 0 ? Math.min(60, speedParam) : 1;
  const BLEND = 0.5 / speed;
  const REACTIONS = { yawn: 1, blep: 1, talk: 1, happy: 1 };

  const brain = YDTB_CREATURE_BRAIN.createBrain("kitty", { seed, tickHz: 4 });
  brain.setTimeScale(speed);
  const gate = YDTB_KITTY_SPECIES.gate;
  const behaviors = Object.create(null);
  for (const b of YDTB_KITTY_SPECIES.behaviors) behaviors[b.id] = b;

  const log = [];
  const seen = new Set();
  let current = "stand";
  let shownPose = "stand";
  let pendingReaction = null;
  let localT = 0;
  let lastWall = null;
  let started = false;
  let blend = null;
  let glState = null;
  let activeAnim = null;
  let freshAnim = false;
  let extraDuration = 0;
  let wakeT = -1;
  let actionDelay = 0;
  let previousBelly = false;
  let manualLockUntil = 0;
  let manualFixedT = null;
  let lastBlink = 0;
  let randomState = seed >>> 0;
  let noiseRandom = (seed + 4242) >>> 0;
  let nextNoise = 0;
  let pendingNoise = false;
  let lastNoise = -100;
  let tickMs = 0, tickCount = 0;

  function noiseRnd() { noiseRandom = (Math.imul(noiseRandom, 1664525) + 1013904223) >>> 0; return noiseRandom / 4294967296; }
  function scheduleNoise(t) { nextNoise = t + 150 + noiseRnd() * 150; }
  const smooth = function (x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  const isSleep = function (p) { return p === "loaf" || p === "donut"; };
  const poseKey = function (name) { return name && name !== "stand" ? name : null; };

  function cachedPose(name, otherCoat) {
    const coat = otherCoat || (window.APT_KITTY_DRAW && APT_KITTY_DRAW.state.coat) || "orangeTabby";
    const key = coat + ":" + (name || "stand");
    if (!window._poseBaseCache) window._poseBaseCache = new Map();
    const hit = window._poseBaseCache.get(key);
    if (hit && hit.length / 13 !== _M.data.length / 13) window._poseBaseCache.delete(key);
    if (!window._poseBaseCache.has(key)) {
      let base = _M.data;
      if (coat !== "orangeTabby" && window.KITTY_COAT && KITTY_COAT.COATS[coat]) {
        base = KITTY_COAT.applyCoat(_M.raw, KITTY_COAT.COATS[coat], _M.meta);
      }
      if (name && name !== "stand" && window.KITTY_POSES) base = KITTY_POSES.applyPose(_M, base, name);
      window._poseBaseCache.set(key, base);
    }
    return window._poseBaseCache.get(key);
  }
  // apt-kitty-draw reads the shared cache directly, so refresh every stale pose before it renders.
  function refreshPoseCache(base, key) {
    if (base.length / 13 === _M.data.length / 13) return;
    const cut = key.indexOf(":");
    cachedPose(key.slice(cut + 1), key.slice(0, cut));
  }

  function setAnim(id) {
    if (window.KITTY_YAWN_GPU) KITTY_YAWN_GPU.enabled = id === "yawn";
    if (window.KITTY_BLEP_GPU) KITTY_BLEP_GPU.enabled = id === "blep";
    if (window.KITTY_TALK_GPU) KITTY_TALK_GPU.enabled = id === "talk";
    if (window.KITTY_TROT) KITTY_TROT.enabled = id === "walk" || id === "zoomies";
    if (window.KITTY_LIFE) KITTY_LIFE.enabled = id === "life";
    if (window.KITTY_REACT && KITTY_REACT.setKind) {
      KITTY_REACT.setKind(id === "happy" ? "happy" : id === "startle" ? "shocked" : null);
    }
    if (window.KITTY_EXTRAS_GPU && KITTY_EXTRAS_GPU.enabled) {
      if (id) {
        KITTY_EXTRAS_GPU.begin(id);
        KITTY_EXTRAS_GPU.setDuration(Math.max(0.1, brain.getActionDurationSec() || 4.5));
      } else {
        KITTY_EXTRAS_GPU.begin(null);
      }
    }
    if (window.KITTY_SG_GPU && KITTY_SG_GPU.enabled) {
      KITTY_SG_GPU.begin(id || null);
    }
    localT = 0;
    activeAnim = id || null;
    freshAnim = !!id;
  }

  function beginPose(pose, instant) {
    if (instant) {
      shownPose = pose || "stand";
      blend = null;
      if (window.KITTY_POSES) KITTY_POSES.current = poseKey(shownPose);
      return;
    }
    if (pose === shownPose && !blend) {
      if (window.KITTY_POSES) KITTY_POSES.current = poseKey(pose);
      return;
    }
    const from = shownPose;
    const fromSleep = isSleep(from) || (from === "lie" && lastBlink > 0.95);
    const toSleep = isSleep(pose) || (pose === "lie" && current === "bellynap");
    previousBelly = from === "lie" && lastBlink > 0.95;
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

  function applyVisual(id, instant) {
    const b = behaviors[id] || behaviors.stand;
    const pose = b.pose || "stand";
    const animated = !(id === "stand" || id === "sit" || id === "loaf" || id === "donut" || id === "lie");
    if (window.KITTY_EXTRAS_GPU && KITTY_EXTRAS_GPU.enabled) KITTY_EXTRAS_GPU.begin(null);
    if (window.KITTY_SG_GPU && KITTY_SG_GPU.enabled) KITTY_SG_GPU.begin(null);
    if (!instant && animated && (shownPose !== pose || blend)) {
      pendingReaction = id;
      setAnim(null);
      extraDuration = 0.5;
      actionDelay = 0.5;
      beginPose(pose, false);
      return;
    }
    actionDelay = 0;
    pendingReaction = null;
    extraDuration = 0;
    beginPose(pose, !!instant);
    setAnim(animated ? id : null);
  }

  function prepareFace() {
    const eyePose = blend ? (blend.t / BLEND >= 0.5 ? blend.to : blend.from) : shownPose;
    const def = window.KITTY_POSES && KITTY_POSES.POSES[eyePose];
    let blink = def && def.eyes ? def.eyes.blink || 0 : 0;
    if (blend) {
      const a = KITTY_POSES.POSES[blend.from], b = KITTY_POSES.POSES[blend.to];
      const fromBlink = a && a.eyes ? a.eyes.blink || 0 : 0;
      const toBlink = b && b.eyes ? b.eyes.blink || 0 : 0;
      blink = fromBlink + (toBlink - fromBlink) * smooth(blend.t / BLEND);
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
    gate.lastReaction = REACTIONS[prev] ? prev : null;
  }

  function decide(simT, noise) {
    const prev = current;
    if (started) noteEnd(prev, simT);
    gate.sim = simT;
    if (noise) brain.forceBehavior("startle", 2.8);
    brain.pickDecision({ gate });
    const opts = (brain.getThoughts().options || []).filter(function (o) { return o.available; });
    if (!noise && opts.length > 1) {
      const top = opts[0].score;
      const pool = opts.filter(function (o) { return o.score >= top - 0.28; }).slice(0, 4);
      if (pool.length > 1) {
        let sum = 0;
        const weights = pool.map(function (o) { const w = Math.exp((o.score - top) * 4); sum += w; return w; });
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
    let id = brain.getCurrentBehavior() || "stand";
    if (window.APT_KITTY_FOOTPRINT && !APT_KITTY_FOOTPRINT.busy()) id = APT_KITTY_FOOTPRINT.beforeAction(id);
    gate.counts = gate.counts || {};
    gate.counts[id] = (gate.counts[id] || 0) + 1;
    gate.total = (gate.total || 0) + 1;
    gate.recent = gate.recent || [];
    gate.recent.unshift(id);
    if (gate.recent.length > 18) gate.recent.pop();
    current = id;
    started = true;
    seen.add(id);
    if (window.APT_KITTY_WINDOW && APT_KITTY_WINDOW.isActive()) APT_KITTY_WINDOW.stop();
    const surf = window.APT_KITTY_JUMP ? APT_KITTY_JUMP.getSurface() : "floor";
    if (window.APT_KITTY_JUMP && (id === "walk" || id === "zoomies")) {
      const nextTarget = APT_KITTY_JUMP.chooseAITarget(brain);
      if (nextTarget && nextTarget !== surf) {
        APT_KITTY_JUMP.jumpTo(nextTarget);
      } else if (surf !== "floor") {
        APT_KITTY_JUMP.jumpTo("floor");
      } else if (window.APT_KITTY_MOVE) {
        APT_KITTY_MOVE.startAIWalk(brain, id === "zoomies");
      }
    } else if (surf === "window_sill" && window.APT_KITTY_WINDOW && (id === "stare" || id === "headwhip" || id === "stand") && brain.getNeeds().boredom > 0.35) {
      APT_KITTY_WINDOW.start({ pane: APT_KITTY_JUMP.getPane(), duration: 5.0, reason: "ai_curious" });
    } else if (window.APT_KITTY_MOVE && !(window.APT_KITTY_FOOTPRINT && APT_KITTY_FOOTPRINT.busy())) {
      APT_KITTY_MOVE.stop();
    }
    applyVisual(id, false);
    const n = brain.getNeeds();
    log.push({
      t: Math.round(simT * 100) / 100,
      action: id,
      label: (behaviors[id] && behaviors[id].label) || id,
      mood: brain.getMood(),
      energy: Math.round(n.energy * 1000) / 1000,
      boredom: Math.round(n.boredom * 1000) / 1000,
      affection: Math.round(n.affection * 1000) / 1000
    });
    if (log.length > 80) log.shift();
  }

  function tick(dtReal, wallNow) {
    const t0 = performance.now();
    if (window.KITTY_MOOD) KITTY_MOOD.step();
    if (window.KITTY_RHYTHM) KITTY_RHYTHM.driftEnergy();
    if (window.KITTY_STAMINA) KITTY_STAMINA.step(dtReal, current);
    const wasJumping = !!(window.APT_KITTY_JUMP && APT_KITTY_JUMP.isActive());
    if (wasJumping) APT_KITTY_JUMP.step(dtReal * speed);
    const nowJumping = !!(window.APT_KITTY_JUMP && APT_KITTY_JUMP.isActive());
    const wasWinPaws = !!(window.APT_KITTY_WINDOW && APT_KITTY_WINDOW.isActive());
    if (wasWinPaws) APT_KITTY_WINDOW.step(dtReal * speed);
    const nowWinPaws = !!(window.APT_KITTY_WINDOW && APT_KITTY_WINDOW.isActive());
    if (window.APT_KITTY_FOOTPRINT) {
      const fpDone = APT_KITTY_FOOTPRINT.step(dtReal * speed);
      if (fpDone && behaviors[fpDone]) { current = fpDone; applyVisual(fpDone, false); }
      if (!APT_KITTY_FOOTPRINT.busy() && wallNow >= manualLockUntil && APT_KITTY_FOOTPRINT.perchCheck(dtReal * speed, nowJumping || wasJumping)) {
        current = "stand";
        applyVisual("stand", false);
      }
    }
    let wasMoving = false, nowMoving = false;
    if (!nowJumping && !nowWinPaws) {
      wasMoving = !!(window.APT_KITTY_MOVE && APT_KITTY_MOVE.isMoving());
      if (wasMoving) APT_KITTY_MOVE.step(dtReal * speed);
      nowMoving = !!(window.APT_KITTY_MOVE && APT_KITTY_MOVE.isMoving());
      if (wasMoving && !nowMoving && wallNow < manualLockUntil && (current === "walk" || current === "zoomies")) {
        manualLockUntil = 0;
      }
    }
    if ((wasJumping && !nowJumping && !nowWinPaws) || (wasWinPaws && !nowWinPaws)) {
      if (wallNow < manualLockUntil && (current === "walk" || current === "stand" || current === "sit")) {
        manualLockUntil = 0;
      }
    }
    brain.step(dtReal, { gate });
    if (window.APT_KITTY_FOOTPRINT && APT_KITTY_FOOTPRINT.busy()) { tickMs += performance.now() - t0; tickCount++; return; }
    if (wallNow < manualLockUntil || nowJumping || nowWinPaws) {
      tickMs += performance.now() - t0;
      tickCount++;
      return;
    }
    const th = brain.getThoughts();
    const simT = th.simTimeSec;
    gate.sim = simT;
    if (!nextNoise) scheduleNoise(simT);
    if (simT >= nextNoise) { pendingNoise = true; scheduleNoise(simT); }
    const elapsed = th.chosen.elapsedSec;
    const dur = th.chosen.durationSec * (window.KITTY_RHYTHM ? KITTY_RHYTHM.durationScale(current) : 1) + extraDuration;
    if (pendingNoise && started && !blend && current !== "startle" && simT - lastNoise > 90 &&
        ((current !== "pounce" && current !== "zoomies" && elapsed >= 1.5) || elapsed >= dur)) {
      pendingNoise = false;
      lastNoise = simT;
      decide(simT, true);
    } else if (!started || (wasMoving && !nowMoving && (current === "walk" || current === "zoomies")) || (!nowMoving && elapsed >= dur)) {
      decide(simT, false);
    }
    tickMs += performance.now() - t0;
    tickCount++;
  }

  // GPU pose-blend buffers (per GL context)
  const poseBufs = new Map();
  const poseBufCounts = new Map();
  let preloadDone = false;
  function poseNameOf(name) { return name && name !== "stand" ? name : "stand"; }
  function ensurePoseBuf(gl, name) {
    const key = poseNameOf(name);
    if (poseBufs.has(key)) {
      if (poseBufCounts.get(key) === _M.data.length / 13) return poseBufs.get(key);
      gl.deleteBuffer(poseBufs.get(key));
      poseBufs.delete(key);
    }
    const data = cachedPose(key);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    poseBufs.set(key, buf);
    poseBufCounts.set(key, data.length / 13);
    return buf;
  }
  function bindSourceAttribs(gl, buf) {
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    const spec = [[0, 3, 0], [1, 3, 3], [2, 2, 6], [3, 1, 8], [4, 4, 9]];
    for (let i = 0; i < spec.length; i++) {
      gl.enableVertexAttribArray(spec[i][0]);
      gl.vertexAttribPointer(spec[i][0], spec[i][1], gl.FLOAT, false, 52, spec[i][2] * 4);
    }
  }
  function bindTargetAttribs(gl, buf) {
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.enableVertexAttribArray(7);
    gl.vertexAttribPointer(7, 3, gl.FLOAT, false, 52, 0);
    gl.enableVertexAttribArray(8);
    gl.vertexAttribPointer(8, 3, gl.FLOAT, false, 52, 12);
  }
  function bindBlend(gl) {
    const prog = gl.getParameter(gl.CURRENT_PROGRAM);
    if (!glState || glState.prog !== prog) glState = { prog, loc: gl.getUniformLocation(prog, "uPoseMix") };
    if (!preloadDone) {
      const poses = ["stand", "sit", "loaf", "donut", "lie"];
      for (let i = 0; i < poses.length; i++) ensurePoseBuf(gl, poses[i]);
      preloadDone = true;
    }
    if (!blend) {
      bindSourceAttribs(gl, ensurePoseBuf(gl, shownPose));
      if (glState.loc) gl.uniform1f(glState.loc, 0);
      return;
    }
    bindSourceAttribs(gl, ensurePoseBuf(gl, blend.from));
    bindTargetAttribs(gl, ensurePoseBuf(gl, blend.to));
    const w = Math.min(1, blend.t / BLEND);
    if (glState.loc) gl.uniform1f(glState.loc, w * w * (3 - 2 * w));
  }

  // ak4b: the part-id (loc 5) and tail-ring (loc 6) buffers were sized for 29646 verts while the
  // kitten draws 30006; phones that validate buffer ranges (Mali) reject the draw -> kitten vanishes.
  const padded = new WeakMap();
  function padOne(gl, buf, comps, n) {
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    const have = gl.getBufferParameter(gl.ARRAY_BUFFER, gl.BUFFER_SIZE) / 4;
    if (have >= n * comps) return;
    const old = new Float32Array(have);
    gl.getBufferSubData(gl.ARRAY_BUFFER, 0, old);
    const out = new Float32Array(n * comps);
    out.set(old);
    gl.bufferData(gl.ARRAY_BUFFER, out, gl.STATIC_DRAW);
  }
  function padPartBufs(gl, gpu, n) {
    const p = gpu && gpu.parts;
    if (!p || !p.partBuf || (padded.get(p) || 0) >= n) return;
    padOne(gl, p.partBuf, 1, n);
    if (p.ringBuf) padOne(gl, p.ringBuf, 4, n);
    padded.set(p, n);
  }

  function hookUpload() {
    if (!window.KITTY_GPU_PARTS || !KITTY_GPU_PARTS.bindAndUpload || KITTY_GPU_PARTS.bindAndUpload._aptHost) return;
    const orig = KITTY_GPU_PARTS.bindAndUpload;
    function wrapped(gl, gpu, data, frame) {
      const sleeping = !blend && (isSleep(shownPose) || (shownPose === "lie" && current === "bellynap"));
      if (sleeping && _M.eyes) _M.eyes.setBlink(shownPose === "lie" ? 1 : KITTY_POSES.POSES[shownPose].eyes.blink);
      if (wakeT >= 0 && _M.eyes) {
        const u = Math.min(1, wakeT / 0.9);
        let wakeBlink = 0;
        if (u < 0.30) wakeBlink = 1 - 0.65 * smooth(u / 0.30);
        else if (u < 0.55) wakeBlink = 0.35 + 0.65 * smooth((u - 0.30) / 0.25);
        else if (u < 1) wakeBlink = 1 - smooth((u - 0.55) / 0.45);
        _M.eyes.setBlink(Math.max(_M.eyes.getBlink(), wakeBlink));
        gl.uniform1f(gl.getUniformLocation(gpu.prog, "uBlink"), _M.eyes.getBlink());
        if (u >= 1) wakeT = -1;
      }
      if (blend && _M.eyes && (isSleep(blend.to) || (blend.to === "lie" && current === "bellynap"))) {
        const fromPose = KITTY_POSES.POSES[blend.from];
        const a = previousBelly && blend.from === "lie" ? 1 : fromPose && fromPose.eyes ? fromPose.eyes.blink || 0 : 0;
        const b = blend.to === "lie" && current === "bellynap" ? 1 : KITTY_POSES.POSES[blend.to].eyes.blink;
        _M.eyes.setBlink(a + (b - a) * smooth(blend.t / BLEND));
        gl.uniform1f(gl.getUniformLocation(gpu.prog, "uBlink"), _M.eyes.getBlink());
      }
      if (sleeping) gl.uniform1f(gl.getUniformLocation(gpu.prog, "uBlink"), _M.eyes.getBlink());
      orig(gl, gpu, data, frame);
      padPartBufs(gl, gpu, (frame && frame.base ? frame.base : data).length / 13);
      bindBlend(gl);
    }
    wrapped._aptHost = true;
    KITTY_GPU_PARTS.bindAndUpload = wrapped;
  }

  function wrapRender() {
    const orig = window.renderKitty;
    if (!orig || orig._aptHostWrapped) return;
    function wrapped(opts) {
      const wall = opts && opts.t != null ? opts.t : performance.now() / 1000;
      const dt = lastWall == null ? 0 : Math.max(0, Math.min(0.25, wall - lastWall));
      lastWall = wall;
      if (blend) {
        blend.t += dt;
        if (blend.t >= BLEND - 1e-9) finishBlend();
      }
      if (wakeT >= 0) wakeT += dt * speed;
      if (window.KITTY_EXTRAS_GPU && KITTY_EXTRAS_GPU.enabled) KITTY_EXTRAS_GPU.advance(dt * speed);
      tick(dt, wall);
      if (manualFixedT != null) localT = manualFixedT;
      else if (freshAnim) { localT = 0; freshAnim = false; }
      else localT += dt * speed * (window.APT_KITTY_MOVE && APT_KITTY_MOVE.isMoving() ? APT_KITTY_MOVE.getAnimRate() : 1);
      if (blend && window.KITTY_POSES) KITTY_POSES.current = poseKey(blend.from);
      prepareFace();
      opts.t = localT;
      if (window._poseBaseCache) window._poseBaseCache.forEach(refreshPoseCache);
      const result = orig(opts);
      lastBlink = _M.eyes ? _M.eyes.getBlink() : 0;
      return result;
    }
    wrapped._aptHostWrapped = true;
    window.renderKitty = wrapped;
  }

  hookUpload();
  wrapRender();

  // Public test/control hook: window.AK
  window.AK = {
    play: function (id, opts) {
      opts = opts || {};
      const holdSec = opts.holdSec != null ? opts.holdSec : 60;
      const nowSec = performance.now() / 1000;
      manualLockUntil = nowSec + holdSec;
      manualFixedT = opts.t != null ? opts.t : null;
      if (behaviors[id]) {
        if (window.APT_KITTY_FOOTPRINT) id = APT_KITTY_FOOTPRINT.beforeAction(id);
        if (window.APT_KITTY_MOVE && id !== "walk" && id !== "zoomies" && !(window.APT_KITTY_FOOTPRINT && APT_KITTY_FOOTPRINT.busy())) APT_KITTY_MOVE.stop();
        current = id;
        started = true;
        seen.add(id);
        brain.forceBehavior(id, holdSec);
        applyVisual(id, true);
        if (opts.t != null) {
          localT = opts.t;
          freshAnim = false;
          if (window.KITTY_EXTRAS_GPU && KITTY_EXTRAS_GPU.enabled) {
            KITTY_EXTRAS_GPU.begin(id);
            KITTY_EXTRAS_GPU.advance(opts.t);
          }
        }
        return true;
      }
      return false;
    },
    resumeAI: function () {
      manualLockUntil = 0;
      manualFixedT = null;
    },
    goTo: function (x, z, opts) {
      if (!window.APT_KITTY_MOVE) return false;
      opts = opts || {};
      const ok = APT_KITTY_MOVE.goTo(x, z, opts);
      if (!ok) return false;
      const id = opts.zoomies ? "zoomies" : "walk";
      current = id;
      started = true;
      seen.add(id);
      manualFixedT = null;
      manualLockUntil = (performance.now() / 1000) + (opts.maxDuration || 25);
      brain.forceBehavior(id, opts.maxDuration || 25);
      applyVisual(id, !!opts.instant);
      return true;
    },
    wander: function (opts) {
      if (!window.APT_KITTY_MOVE) return false;
      opts = opts || {};
      const ok = APT_KITTY_MOVE.startAIWalk(brain, !!opts.zoomies);
      if (!ok) return false;
      const id = opts.zoomies ? "zoomies" : "walk";
      current = id;
      started = true;
      seen.add(id);
      manualFixedT = null;
      manualLockUntil = (performance.now() / 1000) + 25;
      brain.forceBehavior(id, 25);
      applyVisual(id, !!opts.instant);
      return true;
    },
    stopMove: function () {
      if (window.APT_KITTY_MOVE) APT_KITTY_MOVE.stop();
      manualLockUntil = 0;
    },
    moveState: function () {
      return window.APT_KITTY_MOVE ? APT_KITTY_MOVE.getState() : null;
    },
    jumpTo: function (spotName, opts) {
      if (!window.APT_KITTY_JUMP) return false;
      opts = opts || {};
      const ok = APT_KITTY_JUMP.jumpTo(spotName, opts);
      if (!ok) return false;
      current = "stand";
      started = true;
      manualFixedT = null;
      manualLockUntil = (performance.now() / 1000) + (opts.maxDuration || 30);
      applyVisual("stand", true);
      return true;
    },
    windowPaws: function (opts) {
      if (!window.APT_KITTY_WINDOW) return false;
      opts = opts || {};
      const pane = opts.pane === "front" ? "front" : "back";
      manualFixedT = null;
      manualLockUntil = (performance.now() / 1000) + (opts.duration || 8) + 20;
      current = "stand";
      started = true;
      applyVisual("stand", true);
      if (window.APT_KITTY_JUMP && APT_KITTY_JUMP.getSurface() !== "window_sill") {
        return APT_KITTY_JUMP.jumpTo("window_sill", {
          pane,
          thenWindowPaws: true,
          windowPawsOpts: Object.assign({ pane }, opts)
        });
      }
      return APT_KITTY_WINDOW.start(Object.assign({ pane }, opts));
    },
    triggerWindowEvent: function (eventInfo) {
      if (!window.APT_KITTY_WINDOW) return false;
      manualFixedT = null;
      manualLockUntil = (performance.now() / 1000) + ((eventInfo && eventInfo.duration) || 8) + 20;
      current = "stand";
      started = true;
      applyVisual("stand", true);
      return APT_KITTY_WINDOW.notifyOutsideEvent(eventInfo);
    },
    jumpState: function () {
      return window.APT_KITTY_JUMP ? APT_KITTY_JUMP.getState() : null;
    },
    windowState: function () {
      return window.APT_KITTY_WINDOW ? APT_KITTY_WINDOW.getState() : null;
    },
    world: window.APT_KITTY_WORLD || null,
    setVisible: function (v) {
      if (window.APT_KITTY_DRAW) APT_KITTY_DRAW.state.visible = !!v;
    },
    setPos: function (x, y, z, yaw) {
      if (!window.APT_KITTY_DRAW) return;
      const st = APT_KITTY_DRAW.state;
      if (x != null) st.x = x;
      if (y != null) st.y = y;
      if (z != null) st.z = z;
      if (yaw != null) st.yaw = yaw;
    },
    setScale: function (s) {
      if (window.APT_KITTY_DRAW && s > 0) APT_KITTY_DRAW.state.scale = s;
    },
    getPos: function () {
      const st = window.APT_KITTY_DRAW ? APT_KITTY_DRAW.state : {};
      return { x: st.x, y: st.y, z: st.z, yaw: st.yaw, scale: st.scale, visible: st.visible };
    },
    behaviors: Object.keys(behaviors),
    brain: brain,
    stats: function () {
      const st = window.APT_KITTY_DRAW ? APT_KITTY_DRAW.state : {};
      return {
        action: current,
        pose: shownPose,
        blending: !!blend,
        animTime: localT,
        activeAnim: activeAnim,
        mood: brain.getMood(),
        needs: Object.assign({}, brain.getNeeds()),
        stamina: window.KITTY_STAMINA && KITTY_STAMINA.get ? KITTY_STAMINA.get() : null,
        seen: Array.from(seen),
        simTimeSec: brain.getThoughts().simTimeSec,
        tickMs: tickCount ? tickMs / tickCount : 0,
        drawnCount: st.drawnCount || 0,
        culledCount: st.culledCount || 0,
        log: log.slice(-12)
      };
    }
  };
})();
