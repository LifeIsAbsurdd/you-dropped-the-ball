// Spatial street traffic audio & blocked-speed horn mini-event
(function () {
  "use strict";
  const S = window._YDTB_SCENE;
  const { _STREET_FLEET_SPEC, _STREET_SLOTS, trafficSchedule } = S;
const HORN_CFG = { ratio: 0.75, sustainSec: 0.9, carCooldownMin: 12, carCooldownMax: 18, globalCooldown: 5 };
const _hornGlobal = { lastT: -1e9, count: 0 };
function hornEventStep(s, dt, tSec, g, cfg, rnd) {
  cfg = cfg || HORN_CFG;
  const br = (s.blockedRatio != null && isFinite(s.blockedRatio)) ? s.blockedRatio : 1;
  if (br < cfg.ratio && s.active !== false) s._blockedT = (s._blockedT || 0) + dt;
  else s._blockedT = 0;
  if (s._hornReadyT == null) s._hornReadyT = -1e9;
  if (s._blockedT >= cfg.sustainSec && tSec >= s._hornReadyT && (tSec - g.lastT) >= cfg.globalCooldown) {
    const r = rnd ? rnd() : Math.random();
    s._hornReadyT = tSec + cfg.carCooldownMin + (cfg.carCooldownMax - cfg.carCooldownMin) * r;
    g.lastT = tSec;
    g.count = (g.count || 0) + 1;
    s._blockedT = 0;
    s._hornCount = (s._hornCount || 0) + 1;
    return true;
  }
  return false;
}

// ===== YDTB-304: entity-anchored, window-muffled coded WebAudio street drive-by audio =====
// (User-granted exception to the Real-Sounds rule for coded WebAudio street traffic.)
const STREET_AUDIO_LISTENER = { x: 2.05, y: 1.78, z: 3.24 }; // apartment +X window plane, mid-window
const STREET_AUDIO_CFG = {
  maxCarVoices: 5,
  lpRoom: 270,      // deeper muffling from inside the room
  lpWindow: 400,    // zoomed to the window
  lpClose: 420,     // close-up window view
  lpQ: 0.55,
  roomGain: 0.62,
  windowGain: 1.0,
  masterGain: 0.9,
  panSpan: 16.0,    // metres of Z offset for full left/right pan
  refDist: 7.0,
};
const _STREET_VOICE_CLASS = {
  bus: "heavy", fire_truck: "heavy", garbage: "heavy", mixer: "heavy", boat_truck: "heavy",
  jetski_truck: "heavy", tow_truck: "heavy", ice_cream: "heavy", food_truck: "heavy",
  sport: "sport", muscle: "sport",
};
function streetVoiceClass(id) { return _STREET_VOICE_CLASS[id] || "mid"; }
const _STREET_CLASS_TONE = {
  // base engine fundamental (Hz), harmonic mix, noise level, loudness
  heavy: { f0: 36, h2: 0.55, h3: 0.22, noise: 0.30, noiseHz: 150, level: 1.00 },
  mid:   { f0: 58, h2: 0.42, h3: 0.14, noise: 0.22, noiseHz: 260, level: 0.78 },
  sport: { f0: 74, h2: 0.50, h3: 0.30, noise: 0.18, noiseHz: 320, level: 0.82 },
};
// Pure spatial math: pan, distance attenuation, Doppler pitch factor. Always finite.
function streetAudioSpatial(cx, cy, cz, vx, vy, vz, L) {
  L = L || STREET_AUDIO_LISTENER;
  let dx = cx - L.x, dy = cy - L.y, dz = cz - L.z;
  if (!isFinite(dx)) dx = 0; if (!isFinite(dy)) dy = 0; if (!isFinite(dz)) dz = 0;
  const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
  const safeD = Math.max(dist, 0.5);
  const rvx = isFinite(vx) ? vx : 0, rvy = isFinite(vy) ? vy : 0, rvz = isFinite(vz) ? vz : 0;
  const radial = (dx * rvx + dy * rvy + dz * rvz) / safeD; // + = receding
  const c = 343;
  let doppler = c / (c + radial);
  doppler = Math.max(0.94, Math.min(1.06, doppler));
  const ref = STREET_AUDIO_CFG.refDist;
  const atten = 1 / (1 + Math.pow(dist / ref, 1.6));
  const pan = Math.max(-1, Math.min(1, dz / STREET_AUDIO_CFG.panSpan));
  return { dist, pan, atten, doppler, radial };
}
const _streetAudio = {
  ctx: null, master: null, lp: null, noiseBuf: null,
  voices: [], horn: null, siren: null,
  unlocked: false, lastRenderMs: -1e9, lastSceneActive: false,
  level: 0, hornQueue: [], hornCount: 0, sirenActive: false,
  activeVoices: 0, errors: 0, lastCutoff: 0, lastView: "",
};
function _streetSoundAllowed() {
  try {
    if (typeof document !== "undefined" && document.hidden) return false;
    const C = window._YDTB_CORE;
    if (C && typeof C.Ot !== "undefined") {
      if (!C.Ot.sound) return false;
    }
    return true;
  } catch (_) { return true; }
}
function _streetSoundVol() {
  try {
    const C = window._YDTB_CORE;
    if (C && typeof C.Ot !== "undefined" && typeof C.Ot.vol === "number" && isFinite(C.Ot.vol)) return Math.max(0, Math.min(1, C.Ot.vol));
  } catch (_) {}
  return 0.8;
}
function _streetAudioEnsure() {
  const A = _streetAudio;
  if (A.ctx) return A.ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    const ctx = new AC();
    A.ctx = ctx;
    const master = ctx.createGain();
    master.gain.value = 0;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = STREET_AUDIO_CFG.lpRoom;
    lp.Q.value = STREET_AUDIO_CFG.lpQ;
    master.connect(lp);
    lp.connect(ctx.destination);
    A.master = master; A.lp = lp;
    // 2s looped noise buffer shared by all voices
    const len = Math.floor(ctx.sampleRate * 2);
    const nb = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = nb.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
    A.noiseBuf = nb;
    const mkPanner = () => {
      if (ctx.createStereoPanner) return ctx.createStereoPanner();
      const g = ctx.createGain(); g.pan = { value: 0, setTargetAtTime() {} }; return g;
    };
    const mkVoice = () => {
      const o1 = ctx.createOscillator(); o1.type = "sawtooth"; o1.frequency.value = 58;
      const o2 = ctx.createOscillator(); o2.type = "sine"; o2.frequency.value = 29;
      const o3 = ctx.createOscillator(); o3.type = "triangle"; o3.frequency.value = 174;
      const nz = ctx.createBufferSource(); nz.buffer = nb; nz.loop = true;
      const nf = ctx.createBiquadFilter(); nf.type = "bandpass"; nf.frequency.value = 260; nf.Q.value = 0.7;
      const ef = ctx.createBiquadFilter(); ef.type = "lowpass"; ef.frequency.value = 220; ef.Q.value = 0.6;
      const g1 = ctx.createGain(); g1.gain.value = 0.5;
      const g2 = ctx.createGain(); g2.gain.value = 0.5;
      const g3 = ctx.createGain(); g3.gain.value = 0.15;
      const gn = ctx.createGain(); gn.gain.value = 0.2;
      const vg = ctx.createGain(); vg.gain.value = 0;
      const pn = mkPanner();
      o1.connect(g1); o2.connect(g2); o3.connect(g3); nz.connect(nf); nf.connect(gn);
      g1.connect(ef); g2.connect(ef); g3.connect(ef); gn.connect(ef);
      ef.connect(vg); vg.connect(pn); pn.connect(master);
      o1.start(); o2.start(); o3.start(); nz.start();
      return { o1, o2, o3, g1, g2, g3, gn, nf, vg, pn, slot: -1, cls: "" };
    };
    for (let i = 0; i < STREET_AUDIO_CFG.maxCarVoices; i++) A.voices.push(mkVoice());
    // Horn voice: dual-tone ~400 + 500 Hz NYC horn
    {
      const h1 = ctx.createOscillator(); h1.type = "sawtooth"; h1.frequency.value = 400;
      const h2 = ctx.createOscillator(); h2.type = "sawtooth"; h2.frequency.value = 500;
      const hf = ctx.createBiquadFilter(); hf.type = "lowpass"; hf.frequency.value = 900; hf.Q.value = 0.5;
      const hg = ctx.createGain(); hg.gain.value = 0;
      const hp = mkPanner();
      h1.connect(hf); h2.connect(hf); hf.connect(hg); hg.connect(hp); hp.connect(master);
      h1.start(); h2.start();
      A.horn = { h1, h2, hg, hp, busyUntil: 0 };
    }
    // Police siren voice: subtle muffled yelp/wail
    {
      const s1 = ctx.createOscillator(); s1.type = "triangle"; s1.frequency.value = 700;
      const sg = ctx.createGain(); sg.gain.value = 0;
      const sp = mkPanner();
      s1.connect(sg); sg.connect(sp); sp.connect(master);
      s1.start();
      A.siren = { s1, sg, sp };
    }
  } catch (e) { A.errors++; A.ctx = null; }
  return A.ctx;
}
function _streetAudioUnlock() {
  _streetAudio.unlocked = true;
  const ctx = _streetAudioEnsure();
  if (ctx && ctx.state === "suspended") { try { ctx.resume().catch(() => {}); } catch (_) {} }
}
try {
  const unlockEv = () => { _streetAudioUnlock(); };
  window.addEventListener("pointerdown", unlockEv, { passive: true, capture: true });
  window.addEventListener("touchstart", unlockEv, { passive: true, capture: true });
  window.addEventListener("keydown", unlockEv, { passive: true, capture: true });
} catch (_) {}

function _streetQueueHorn(slotIdx) {
  _streetAudio.hornQueue.push(slotIdx);
  _streetAudio.hornCount++;
}
function _streetTriggerHornAudio(slotIdx, tSec) {
  const A = _streetAudio, H = A.horn;
  if (!H || !A.ctx) return;
  const s = _STREET_SLOTS[slotIdx];
  if (!s) return;
  const ctx = A.ctx, now = ctx.currentTime;
  const sp = streetAudioSpatial(s.laneX, -2.2, s.z, 0, 0, 0);
  try { H.hp.pan.setTargetAtTime(sp.pan, now, 0.02); } catch (_) {}
  const dbl = Math.random() < 0.45;
  const peak = 0.16 * sp.atten * (0.6 + 0.4 * Math.min(1, sp.atten * 3));
  const g = H.hg.gain;
  const honk = (t0, dur) => {
    g.setValueAtTime(0.0001, t0);
    g.linearRampToValueAtTime(Math.max(0.0002, peak), t0 + 0.025);
    g.setValueAtTime(Math.max(0.0002, peak), t0 + dur - 0.05);
    g.linearRampToValueAtTime(0.0001, t0 + dur);
  };
  try {
    g.cancelScheduledValues(now);
    honk(now + 0.01, 0.26);
    let end = 0.30;
    if (dbl) { honk(now + 0.40, 0.34); end = 0.78; }
    H.busyUntil = now + end;
  } catch (_) { A.errors++; }
}
function _streetSetParam(p, v, now, tc) {
  if (!p || !isFinite(v)) return;
  try { p.setTargetAtTime(v, now, tc || 0.06); } catch (_) {}
}
// Called once per rendered frame from the apartment renderer.
function updateStreetTrafficAudio(nowMs, viewName, streetLive) {
  const A = _streetAudio;
  try {
    const wall = (typeof performance !== "undefined") ? performance.now() : nowMs;
    A.lastRenderMs = wall;
    A.lastView = viewName || "";
    const sceneActive = !!streetLive && (viewName === "room" || viewName === "window" || viewName === "windowClose");
    A.lastSceneActive = sceneActive;
    const want = sceneActive && _streetSoundAllowed() && A.unlocked;
    if (!A.ctx) {
      if (!want) return;
      if (!_streetAudioEnsure()) return;
    }
    const ctx = A.ctx, now = ctx.currentTime;
    if (want && ctx.state === "suspended") { try { ctx.resume().catch(() => {}); } catch (_) {} }
    const closeView = viewName === "windowClose";
    const winView = viewName === "window" || closeView;
    const cutoff = closeView ? STREET_AUDIO_CFG.lpClose : (winView ? STREET_AUDIO_CFG.lpWindow : STREET_AUDIO_CFG.lpRoom);
    const sceneGain = winView ? STREET_AUDIO_CFG.windowGain : STREET_AUDIO_CFG.roomGain;
    A.lastCutoff = cutoff;
    _streetSetParam(A.lp.frequency, cutoff, now, 0.15);
    const targetMaster = want ? STREET_AUDIO_CFG.masterGain * sceneGain * _streetSoundVol() : 0;
    _streetSetParam(A.master.gain, targetMaster, now, want ? 0.25 : 0.18);

    // Gather audible cars (active slots), pick nearest N.
    const tSec = (nowMs || 0) * 0.001;
    const cands = [];
    for (let i = 0; i < _STREET_SLOTS.length; i++) {
      const s = _STREET_SLOTS[i];
      if (s.active === false) continue;
      const sp = streetAudioSpatial(s.laneX, -2.2, s.z, 0, 0, s.dir * (s.speed || 0));
      cands.push({ i, s, sp });
    }
    cands.sort((a, b) => a.sp.dist - b.sp.dist);
    const chosen = cands.slice(0, STREET_AUDIO_CFG.maxCarVoices);
    // Keep voices bound to the same slot when possible to avoid clicks.
    const bound = new Map();
    for (const v of A.voices) if (v.slot >= 0) bound.set(v.slot, v);
    const free = A.voices.filter(v => v.slot < 0 || !chosen.some(c => c.i === v.slot));
    let active = 0;
    const used = new Set();
    for (const c of chosen) {
      let v = bound.get(c.i);
      if (!v) { v = free.pop(); if (!v) continue; }
      used.add(v);
      v.slot = c.i;
      const spec = _STREET_FLEET_SPEC[c.s.modelIdx] || _STREET_FLEET_SPEC[0];
      const cls = streetVoiceClass(spec.id);
      const tone = _STREET_CLASS_TONE[cls];
      const spd = Math.max(0, c.s.speed || 0);
      const rpm = 0.85 + 0.06 * spd; // subtle engine pitch rise with live speed
      const f = tone.f0 * rpm * c.sp.doppler;
      _streetSetParam(v.o1.frequency, f, now, 0.08);
      _streetSetParam(v.o2.frequency, f * 0.5, now, 0.08);
      _streetSetParam(v.o3.frequency, f * 3.0, now, 0.08);
      _streetSetParam(v.nf.frequency, tone.noiseHz, now, 0.2);
      if (v.cls !== cls) {
        v.cls = cls;
        _streetSetParam(v.g2.gain, tone.h2, now, 0.1);
        _streetSetParam(v.g3.gain, tone.h3, now, 0.1);
        _streetSetParam(v.gn.gain, tone.noise, now, 0.1);
      }
      _streetSetParam(v.pn.pan, c.sp.pan, now, 0.05);
      const lvl = want ? 0.11 * tone.level * c.sp.atten * (0.55 + 0.45 * Math.min(1, spd / 4.0)) : 0;
      _streetSetParam(v.vg.gain, lvl, now, 0.08);
      if (lvl > 0.0005) active++;
    }
    for (const v of A.voices) {
      if (!used.has(v)) { v.slot = -1; _streetSetParam(v.vg.gain, 0, now, 0.08); }
    }
    A.activeVoices = active;

    // Horn queue
    if (A.hornQueue.length) {
      const idx = A.hornQueue.shift();
      A.hornQueue.length = 0; // global cooldown already prevents overlap; drop extras
      if (want) _streetTriggerHornAudio(idx, tSec);
    }
    if (!want && A.horn) _streetSetParam(A.horn.hg.gain, 0, now, 0.05);

    // Siren: nearest police car with lights on
    let pol = null;
    for (const c of cands) {
      const spec = _STREET_FLEET_SPEC[c.s.modelIdx];
      if (spec && spec.id === "police_car" && c.s.policeLightsOn) { pol = c; break; }
    }
    if (A.siren) {
      if (pol && want) {
        // yelp: fast ~3.2 Hz sweep between ~600 and ~900 Hz (fundamental kept low so glass muffles it)
        const ph = (tSec * 3.2) % 1;
        const tri = ph < 0.5 ? ph * 2 : 2 - ph * 2;
        _streetSetParam(A.siren.s1.frequency, (600 + 300 * tri) * pol.sp.doppler, now, 0.03);
        _streetSetParam(A.siren.sp.pan, pol.sp.pan, now, 0.05);
        _streetSetParam(A.siren.sg.gain, 0.035 * pol.sp.atten, now, 0.12);
        A.sirenActive = true;
      } else {
        _streetSetParam(A.siren.sg.gain, 0, now, 0.15);
        A.sirenActive = false;
      }
    }
  } catch (_) { A.errors++; }
}
// Watchdog: if the apartment renderer stops drawing (computer/shop/level screens), ramp street audio down.
try {
  setInterval(() => {
    const A = _streetAudio;
    if (!A.ctx || !A.master) return;
    const wall = performance.now();
    if (wall - A.lastRenderMs > 300 || !_streetSoundAllowed()) {
      try {
        const now = A.ctx.currentTime;
        A.master.gain.setTargetAtTime(0, now, 0.15);
        if (A.siren) A.siren.sg.gain.setTargetAtTime(0, now, 0.1);
      } catch (_) {}
    }
  }, 200);
} catch (_) {}
function getStreetTrafficAudioState() {
  const A = _streetAudio;
  return {
    ctxState: A.ctx ? A.ctx.state : "none", unlocked: A.unlocked, sceneActive: A.lastSceneActive, view: A.lastView,
    cutoff: A.lastCutoff, master: A.master ? +A.master.gain.value.toFixed(4) : 0,
    activeVoices: A.activeVoices, poolSize: A.voices.length, voiceSlots: A.voices.map(v => v.slot),
    voiceClasses: A.voices.map(v => v.cls), hornCount: A.hornCount, hornEvents: _hornGlobal.count,
    sirenActive: A.sirenActive, errors: A.errors,
    schedule: { cycleSec: trafficSchedule.cycleSec, pauseSec: trafficSchedule.pauseSec, elapsed: +trafficSchedule.elapsed.toFixed(2), paused: trafficSchedule.paused, lullCount: trafficSchedule.lullCount, heldSpawns: trafficSchedule.heldSpawns, inactiveSlots: _STREET_SLOTS.filter(s => s.active === false).length },
  };
}

  Object.assign(S, {
    HORN_CFG, _hornGlobal, hornEventStep, _streetQueueHorn,
    streetAudioSpatial, updateStreetTrafficAudio, getStreetTrafficAudioState,
  });
})();
