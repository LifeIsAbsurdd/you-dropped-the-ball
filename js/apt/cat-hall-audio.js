// cp88: cat sounds are normal inside, muffled near the apartment door, and silent elsewhere outside.
(function () {
  "use strict";
  const A = (window._YDTB_APT = window._YDTB_APT || {});
  const voices = new Set();
  const INSIDE = Object.freeze({ gain: 1, cutoff: 18000, inside: true });
  const SILENT = Object.freeze({ gain: 0, cutoff: 700, inside: false });
  let watch = null;
  const clamp = v => Math.max(0, Math.min(1, Number(v) || 0));

  function params() {
    const C = window._YDTB_CORE;
    if (C && C.Ot && !C.Ot.sound) return SILENT;
    if (C && C.currentScreen !== undefined && C.currentScreen !== "main") return SILENT;
    const dtb = A.dtbDoorLaunch;
    if (dtb && (dtb.phase === "launch" || dtb.phase === "inGame")) return SILENT;
    if (A.view !== "hallway") return INSIDE;

    const S = window.REAL_APT_SCENE || window._YDTB_SCENE || {};
    const door = (S.HALL_DOORS || []).find(d => d.id === "apt_home");
    const dx0 = door ? door.x : 0, dz0 = door ? door.z : 5.51;
    const c = A.cam;
    if (!c) return SILENT;
    if (c.x >= -6.82 && c.z < (S.ZB || 5.45)) return INSIDE;

    const spec = S.HALL_SPEC || {};
    const halfWidth = spec.ENTRY_HW || 0.80;
    const end = spec.ENTRY_Z1 || 8.45;
    // Only the short entry corridor carries sound from the apartment door.
    if (c.x < -6.82 || Math.abs(c.x - dx0) > halfWidth + 0.05 || c.z >= end) return SILENT;

    const d = Math.hypot(c.x - dx0, c.z - dz0);
    const falloff = 1 - clamp((d - 1) / 2.5);
    if (falloff <= 0) return SILENT;
    const open = clamp(A.doorProg);
    const gain = (0.22 + (0.60 - 0.22) * open) * falloff;
    // Become slightly duller while approaching the far end of the corridor.
    const closedCutoff = 700 - 100 * clamp((d - 1) / 2.5);
    const cutoff = closedCutoff * Math.pow(6000 / closedCutoff, open);
    return { gain, cutoff, inside: false };
  }

  function clean(v) {
    if (!voices.delete(v)) return;
    clearTimeout(v.cleanup);
    clearTimeout(v.stopTimer);
    try { v.input.disconnect(v.filter); } catch (_) {}
    try { v.filter.disconnect(); v.gain.disconnect(); } catch (_) {}
    if (!voices.size && watch !== null) { clearInterval(watch); watch = null; }
  }

  function stop(v) {
    if (v.stopping) return;
    v.stopping = true;
    const t = v.ac.currentTime;
    v.gain.gain.cancelScheduledValues(t);
    v.gain.gain.setValueAtTime(v.gain.gain.value, t);
    v.gain.gain.linearRampToValueAtTime(0, t + 0.05);
    try { if (v.source) v.source.stop(t + 0.06); } catch (_) {}
    v.target = SILENT;
    v.stopTimer = setTimeout(() => clean(v), 100);
  }

  function allowed() {
    const p = params();
    return p.gain > 0;
  }

  function attach(input, source, fallbackEnd) {
    const C = window._YDTB_CORE;
    const p = params();
    try {
      const ac = C.ut;
      const filter = ac.createBiquadFilter();
      const gain = ac.createGain();
      filter.type = "lowpass";
      filter.Q.value = 0.7;
      filter.frequency.value = p.cutoff;
      gain.gain.value = p.gain;
      input.disconnect(C.$l);
      input.connect(filter);
      filter.connect(gain);
      gain.connect(C.$l);
      const v = { ac, input, source, filter, gain, target: p, stopping: false, cleanup: null, stopTimer: null };
      voices.add(v);
      // Web Audio sounds have a finite duration; don't replace the existing throw handler.
      const remaining = source && source.buffer
        ? source.buffer.duration / Math.max(0.01, Math.abs(source.playbackRate.value || 1))
        : Math.max(0.1, (fallbackEnd || ac.currentTime + 2) - ac.currentTime);
      v.cleanup = setTimeout(() => clean(v), (remaining + 0.2) * 1000);
      if (source && typeof source.addEventListener === "function") source.addEventListener("ended", () => clean(v), { once: true });
      // Also covers screen changes when the apartment renderer stops drawing.
      if (watch === null) watch = setInterval(update, 50);
    } catch (_) {
      // Never let a failed routing attempt leak an unfiltered sound into the hallway.
      try { input.disconnect(); } catch (_) {}
      try { if (source) source.stop(); } catch (_) {}
    }
  }

  function stopPurr() {
    const p = params();
    if (p.inside) return false;
    const h = window.YDTB_CAT_PURR_AUDIO;
    if (h && typeof h === "object" && !(h instanceof HTMLAudioElement) && typeof h.stop === "function" && A.purrTargetVol > 0) {
      try { h.stop(); } catch (_) {}
    }
    A.purrTargetVol = 0;
    A.purrVol = 0;
    const elements = [A.purrAudioEl];
    if (h instanceof HTMLAudioElement && h !== A.purrAudioEl) elements.push(h);
    for (const el of elements) {
      if (el) {
        try { el.volume = 0; el.pause(); } catch (_) {}
      }
    }
    return true;
  }

  function update() {
    stopPurr();
    if (!voices.size) return;
    const p = params();
    for (const v of Array.from(voices)) {
      if (v.stopping) continue;
      if (p.gain <= 0) { stop(v); continue; }
      if (v.target.gain === p.gain && v.target.cutoff === p.cutoff) continue;
      const t = v.ac.currentTime;
      v.gain.gain.setTargetAtTime(p.gain, t, 0.04);
      v.filter.frequency.setTargetAtTime(p.cutoff, t, 0.04);
      v.target = p;
    }
  }

  window.YDTB_CAT_HALL_AUDIO = {
    allowed, attach, update, params, stopPurr,
    state: () => Array.from(voices).map(v => ({
      fallback: !v.source,
      baseGain: v.input.gain.value,
      multiplier: v.gain.gain.value,
      targetMultiplier: v.target.gain,
      cutoff: v.filter.frequency.value,
      targetCutoff: v.target.cutoff,
      stopping: v.stopping
    }))
  };
})();
