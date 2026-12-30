// Eviction tent: independent launch into DTB and return to the tent.
(function () {
  "use strict";
  const _C = (window._YDTB_CORE = window._YDTB_CORE || {});
  const FADE_OUT_MS = 350;
  const FADE_IN_MS = 350;
  const MAX_BLOCK_MS = 2000;
  const L = { phase: "idle", t0: 0, fade: 0, released: false };
  let launchTimer = null, safetyTimer = null;

  function clearTimers() {
    if (launchTimer != null) window.clearTimeout(launchTimer);
    if (safetyTimer != null) window.clearTimeout(safetyTimer);
    launchTimer = safetyTimer = null;
  }
  function armSafety() {
    if (safetyTimer != null) window.clearTimeout(safetyTimer);
    L.released = false;
    safetyTimer = window.setTimeout(safety, MAX_BLOCK_MS);
  }
  function reset() {
    clearTimers();
    L.phase = "idle";
    L.fade = 0;
    L.released = false;
  }
  function safety() {
    safetyTimer = null;
    if (L.phase === "launch") {
      // Slow frames: free input without forcing the player into DTB.
      L.released = true;
    } else if (L.phase === "return") {
      reset();
    } else if (L.phase === "inGame" && _C.currentScreen === "main") {
      reset();
    }
  }

  function startOrResumeRun() {
    const paused = !!_C.isHomePaused();
    L.phase = "inGame";
    L.fade = 1;
    clearTimers();
    L.released = false;
    if (paused) {
      _C.G5();
    } else {
      _C.currentScreen = null;
      _C.ensureAudioContext();
      _C.vt = 0;
      (_C.R.menu = _C.R.menu || []).push("tent>play");
    }
  }

  function start() {
    if (L.phase !== "idle") return false;
    if (_C.ee) return false;
    L.phase = "launch";
    L.t0 = performance.now();
    L.fade = 0;
    _C.ensureAudioContext();
    _C.playSampledSfx("btnGeneric", 0.55);
    // The handoff is timer-driven, independent of the apartment renderer.
    launchTimer = window.setTimeout(() => {
      launchTimer = null;
      if (L.phase === "launch") startOrResumeRun();
    }, FADE_OUT_MS);
    armSafety();
    return true;
  }

  function draw() {
    const now = performance.now();
    if (L.phase === "launch") {
      const u = Math.min(1, Math.max(0, (now - L.t0) / FADE_OUT_MS));
      L.fade = u;
      if (u >= 1) {
        startOrResumeRun();
        return;
      }
    } else if (L.phase === "inGame") {
      // First tent frame after a completed launch is the return.
      // DTB does not draw the tent, so no earlier frame sees the player leave.
      if (_C.currentScreen !== "main" && _C.currentScreen !== "window") return;
      L.phase = "return";
      L.t0 = now;
      L.fade = 1;
      armSafety();
    } else if (L.phase === "return") {
      L.fade = Math.max(0, 1 - (now - L.t0) / FADE_IN_MS);
      if (L.fade <= 0) {
        reset();
        return;
      }
    }
    if (!(L.fade > 0)) return;
    const g = _C.ctx2d;
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = Math.max(0, Math.min(1, L.fade));
    g.fillStyle = "#050404";
    const cv = g.canvas;
    g.fillRect(0, 0, cv ? cv.width : _C.S, cv ? cv.height : _C.X);
    g.restore();
  }

  function blocking() {
    if (L.phase === "launch" || L.phase === "return") return !L.released;
    return false;
  }

  const swallow = (ev) => {
    if (!blocking()) return;
    ev.stopImmediatePropagation();
    ev.stopPropagation();
    if (ev.cancelable) ev.preventDefault();
  };
  for (const type of ["pointerdown", "pointerup", "pointermove", "mousedown", "mouseup", "click", "dblclick", "touchstart", "touchend", "touchmove", "keydown"]) {
    window.addEventListener(type, swallow, { capture: true, passive: false });
  }

  _C.tentLaunch = { state: L, start, draw, blocking };
})();
