// cp86: recorded electrical sounds, audible only while the player is in the hallway.
(function () {
  "use strict";
  const paths = {
    buzz: "./assets/audio/hall_light_flicker_buzz.mp3",
    off: "./assets/audio/hall_light_off_click.mp3",
    back: "./assets/audio/hall_light_restart_crackle.mp3"
  };
  const buffers = {}, voices = new Map(), pending = new Map();
  let loading = null, watch = null;
  const core = () => window._YDTB_CORE;
  function inHallway() {
    const A = window._YDTB_APT, C = core();
    if (!A || A.view !== "hallway" || !A.cam || document.hidden) return false;
    if (A.cam.z < 5.5 || (A.cam.x < -6.85 && A.dtbDoorLaunchBlocking && A.dtbDoorLaunchBlocking())) return false;
    if (A.hallPhase === "exiting" && A.cam.z < 5.7) return false;
    if (C && C.currentScreen && C.currentScreen !== "main") return false;
    return true;
  }
  function enabled() {
    const C = core();
    return !!(C && C.ut && C.$l && C.ut.state !== "closed" && C.Ot && C.Ot.sound && C.Ot.vol > 0);
  }
  function load() {
    const C = core();
    if (loading) return loading;
    if (!C || !C.ut) return Promise.resolve(false);
    const ac = C.ut;
    loading = Promise.all(Object.keys(paths).map(async key => {
      try {
        const r = await fetch(paths[key]);
        if (!r.ok) throw new Error("HTTP " + r.status);
        buffers[key] = await ac.decodeAudioData(await r.arrayBuffer());
      } catch (e) {
        console.warn("Hallway light sound could not load:", key, e);
      }
    })).then(() => Object.keys(paths).every(k => !!buffers[k]));
    return loading;
  }
  function volume(key, light) {
    const A = window._YDTB_APT;
    if (!A || !A.cam) return 0;
    const c = A.cam, p = light.pos;
    const d = Math.hypot(c.x - p[0], c.y - p[1], c.z - p[2]);
    const falloff = Math.max(0, 1 - Math.max(0, d - 1.2) / 5.5);
    return falloff * falloff * (key === "buzz" ? 0.40 : key === "off" ? 0.62 : 0.75);
  }
  function pan(light) {
    const c = window._YDTB_APT.cam, p = light.pos;
    const dx = p[0] - c.x, dz = p[2] - c.z;
    const d = Math.hypot(dx, dz);
    if (d < 0.05) return 0;
    return Math.max(-0.8, Math.min(0.8, (dx * Math.cos(c.yaw) - dz * Math.sin(c.yaw)) / d * 0.8));
  }
  function stopVoice(id) {
    const v = voices.get(id);
    if (!v) return;
    voices.delete(id);
    try { v.source.stop(); } catch (_) {}
    try { v.source.disconnect(); v.gain.disconnect(); if (v.panner) v.panner.disconnect(); } catch (_) {}
    if (!voices.size && watch !== null) { clearInterval(watch); watch = null; }
  }
  function stopAll() { for (const id of Array.from(voices.keys())) stopVoice(id); }
  function event(state, light) {
    // cp93: clicks play alongside the buzz instead of cutting it off.
    const id = state === "click" ? light.id + ":click" : light.id;
    const active = voices.get(id);
    if (active && active.key === "buzz") stopVoice(id);
    pending.delete(id);
    if (state !== "click") pending.delete(light.id + ":click");
    if (state === "steady" || !inHallway() || !enabled()) return false;
    const C = core();
    load();
    const key = state === "flicker" ? "buzz" : (state === "outage" || state === "click") ? "off" : state === "return" ? "back" : null;
    if (!key) return false;
    const vol = volume(key, light);
    if (vol < 0.008) return false;
    // cp92: in earshot but the clip is not decoded yet, or all voices are busy.
    // Retry for a short window so the sound still lands with this fixture's light change.
    if (!buffers[key] || voices.size >= (state === "flicker" ? 4 : 5)) {
      pending.set(id, { state, light, lightState:light.state, until: performance.now() + 450 });
      return false;
    }
    stopVoice(id);
    try {
      const source = C.ut.createBufferSource(), gain = C.ut.createGain();
      source.buffer = buffers[key];
      gain.gain.value = vol;
      source.connect(gain);
      const panner = C.ut.createStereoPanner ? C.ut.createStereoPanner() : null;
      if (panner) { panner.pan.value = pan(light); gain.connect(panner); panner.connect(C.$l); }
      else gain.connect(C.$l);
      const v = { source, gain, panner, key, light };
      voices.set(id, v);
      source.onended = () => {
        if (voices.get(id) === v) stopVoice(id);
        else { try { source.disconnect(); gain.disconnect(); if (panner) panner.disconnect(); } catch (_) {} }
      };
      if (key === "buzz") source.loop = true;
      source.start();
      if (key !== "buzz" && C.R) {
        (C.R.v120snd = C.R.v120snd || []).push("hallLight:" + key);
        if (C.R.v120snd.length > 100) C.R.v120snd.shift();
      }
      if (watch === null) watch = setInterval(update, 100);
      return true;
    } catch (_) { stopVoice(id); return false; }
  }
  function update() {
    const hall = inHallway();
    if (!hall || !enabled()) { if (voices.size) stopAll(); return; }
    if (!loading) load();
    const nowMs = performance.now();
    for (const [id, q] of Array.from(pending)) {
      if (nowMs > q.until || q.light.state !== q.lightState) { pending.delete(id); continue; }
      const key = q.state === "flicker" ? "buzz" : (q.state === "outage" || q.state === "click") ? "off" : q.state === "return" ? "back" : null;
      if (!key || !buffers[key] || voices.size >= (q.state === "flicker" ? 4 : 5)) continue;
      pending.delete(id);
      // Retrying the main sound must not discard a click waiting for the same fixture.
      const waitingClick = q.state === "flicker" ? pending.get(q.light.id + ":click") : null;
      event(q.state, q.light);
      if (waitingClick) pending.set(q.light.id + ":click", waitingClick);
    }
    for (const [id, v] of voices) {
      if (v.key === "buzz" && v.light.state !== "flicker") { stopVoice(id); continue; }
      const t = core().ut.currentTime;
      v.gain.gain.setTargetAtTime(volume(v.key, v.light), t, 0.04);
      if (v.panner) v.panner.pan.setTargetAtTime(pan(v.light), t, 0.04);
    }
  }
  document.addEventListener("visibilitychange", () => { if (document.hidden) stopAll(); });
  window.addEventListener("pagehide", stopAll);
  window.YDTB_HALL_LIGHT_SOUNDS = {
    load, event, click:light => event("click", light), update, stopAll,
    state: () => ({
      loaded:Object.keys(buffers),
      voices:Array.from(voices.values()).map(v => ({ key:v.key, light:v.light.id, volume:v.gain.gain.value }))
    })
  };
})();
