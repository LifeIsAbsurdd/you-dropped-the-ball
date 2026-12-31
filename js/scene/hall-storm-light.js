// cp87: shared seeded lightning for rain and storms, with cold window light in the hallway.
(function () {
  "use strict";
  let seed = 87087, lastStrike = -1e9, thunderVoice = null, watch = null;
  const state = { count:0, pulses:0, start:0, delay:0 };
  function rand() { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const core = () => window._YDTB_CORE;
  function hallway() {
    const A = window._YDTB_APT, C = core();
    return !!(A && A.view === "hallway" && A.cam && A.cam.z >= 5.5 && A.cam.x > -6.85 &&
      !document.hidden && (!C || !C.currentScreen || C.currentScreen === "main"));
  }
  function stopThunder() {
    if (!thunderVoice) return;
    const v = thunderVoice; thunderVoice = null;
    try { v.source.stop(); } catch (_) {}
    try { v.source.disconnect(); v.filter.disconnect(); v.gain.disconnect(); } catch (_) {}
  }
  function queue() { return window.__ydtbPendingThunders || (window.__ydtbPendingThunders = []); }
  function guard() {
    const C = core();
    if (!hallway() || !C || !C.Ot || !C.Ot.sound || !(C.Ot.vol > 0)) {
      stopThunder();
      const q = queue();
      // A hallway thunder roll must not follow the player into another area.
      for (let i = q.length - 1; i >= 0; i--) if (q[i].hallway && (!hallway() || !C || !C.Ot || !C.Ot.sound || !(C.Ot.vol > 0))) q.splice(i, 1);
    }
    if (!thunderVoice && !queue().some(t => t.hallway) && watch !== null) { clearInterval(watch); watch = null; }
  }
  function ensureWatch() { if (watch === null) watch = setInterval(guard, 100); }
  function strike(now, pulses) {
    const roll = rand();
    const count = pulses || (roll < 0.34 ? 1 : roll < 0.76 ? 2 : 3);
    const prev = typeof window.__ydtbStrikeSeed === "number" ? window.__ydtbStrikeSeed : 0.14;
    let next = (rand() - 0.5) * 0.92;
    if (Math.abs(next - prev) < 0.12) next = next > 0 ? next - 0.35 : next + 0.35;
    window.__ydtbStrikeStart = now;
    window.__ydtbStrikeSeed = next;
    window.__ydtbHallPulses = count;
    window.__ydtbStrikePattern = count === 1 ? 4 : 2;
    window.__ydtbStrikePulses = count;
    window.__ydtbStrikeDur = count === 1 ? 0.34 : 0.12 + (count - 1) * (0.27 + rand() * 0.09) + 0.25;
    window.__ydtbHallSpacing = (window.__ydtbStrikeDur - 0.37) / Math.max(1, count - 1);
    const A = window._YDTB_APT;
    const mix = A && A._wxMix;
    const storm = mix ? clamp(mix.storm, 0, 1) : 1;
    const gap = (8.0 + rand() * 10.0) * (1 - storm) + (4.0 + rand() * 6.0) * storm;
    window.__ydtbNextStrike = now + (window.__ydtbStrikeDur + gap) * 1000;
    window.__ydtbFollowNext = false;
    lastStrike = now;
    state.count++; state.pulses = count; state.start = now; state.delay = 350 + rand() * 1250;
    const hall = hallway();
    queue().push({
      at:now + state.delay, gain:0.52 + rand() * 0.22, rate:0.86 + rand() * 0.16,
      lp:780 + rand() * 620, hallway:hall, shared:true
    });
    const F = window.YDTB_HALL_LIGHT_FLICKER;
    if (F) {
      const amount = mix ? Math.max(clamp(mix.storm, 0, 1), clamp(mix.rain, 0, 1) * 0.4) : storm;
      for (const l of F.lights) {
        const r = rand();
        const chance = (l.bad ? 0.65 : 0.22) * amount * (l.id === 0 ? 1 / 3 : 1);
        if (l.state === "steady" && r < chance) {
          if (rand() < 0.22) F.outage(l, 2.2 + rand() * 1.8);
          else F.enter(l, "flicker", 0.55 + rand() * 0.65);
        }
      }
    }
    if (hall) ensureWatch();
  }
  function update(now, rainMix, stormMix) {
    const A = window._YDTB_APT;
    const storm = clamp(stormMix || 0, 0, 1), rain = clamp(rainMix || 0, 0, 1);
    const factor = Math.max(storm, rain * 0.4);
    if (window.YDTB_HALL_LIGHT_FLICKER) window.YDTB_HALL_LIGHT_FLICKER.setStormFactor(factor);
    if (A.testOverride && typeof A.testOverride.lightning === "number") {
      return clamp(A.testOverride.lightning, 0, 1);
    }
    if (factor <= 0.04) return 0;
    if (!Number.isFinite(window.__ydtbNextStrike)) window.__ydtbNextStrike = now + 1800;
    if (now >= window.__ydtbNextStrike && !state.hold) strike(now);
    if (state.hold) return 0;
    const age = (now - window.__ydtbStrikeStart) / 1000;
    if (!(age >= 0 && age < window.__ydtbStrikeDur)) return 0;
    const count = window.__ydtbHallPulses || 1;
    const spacing = window.__ydtbHallSpacing || 0.31;
    let value = 0;
    for (let i = 0; i < count; i++) {
      const t = age - i * spacing - 0.025;
      if (t >= -0.025 && t < 0.25) {
        const pulse = t < 0 ? 1 + t / 0.025 : Math.exp(-t / 0.065);
        value = Math.max(value, pulse * (i === 0 ? 1 : i === 1 ? 0.86 : 0.70));
      }
    }
    return clamp(value * (storm > 0.1 ? 0.65 + 0.35 * storm : 0.55 + 0.35 * rain), 0, 1);
  }
  function playHallThunder(th) {
    const C = core();
    if (!C || !C.ut || !C.$l || !C.Ot || !C.Ot.sound || !(C.Ot.vol > 0)) return false;
    if (!C.ai.thunder) {
      // Reuse the existing loader without starting an unmuffled sound.
      if (C.Ac.thunder !== "load" && typeof C.loadSampledSfx === "function") C.loadSampledSfx();
      return false;
    }
    try {
      stopThunder();
      if (C.ut.state === "suspended") C.ut.resume().catch(() => {});
      const source = C.ut.createBufferSource(), filter = C.ut.createBiquadFilter(), gain = C.ut.createGain();
      source.buffer = C.ai.thunder;
      source.playbackRate.value = th.rate || 0.92;
      filter.type = "lowpass"; filter.frequency.value = Math.min(th.lp || 1000, 1400); filter.Q.value = 0.5;
      gain.gain.value = Math.min(0.85, (th.gain || 0.6) * 1.1);
      source.connect(filter); filter.connect(gain); gain.connect(C.$l);
      const v = { source, filter, gain };
      thunderVoice = v;
      source.onended = () => { if (thunderVoice === v) stopThunder(); };
      source.start();
      if (C.R) {
        (C.R.v120snd = C.R.v120snd || []).push("hallThunder");
        if (C.R.v120snd.length > 100) C.R.v120snd.shift();
      }
      ensureWatch();
      return true;
    } catch (_) { stopThunder(); return false; }
  }
  function thunderTick(now, rainMix, stormMix) {
    guard();
    const q = queue();
    if (Math.max(rainMix || 0, stormMix || 0) <= 0.04) { q.length = 0; return; }
    const C = core();
    for (let i = 0; i < q.length;) {
      const th = q[i];
      if (now >= th.at) {
        q.splice(i, 1);
        if (hallway()) playHallThunder(th);
        else if (!th.hallway && C && typeof C.playThunder === "function") C.playThunder(th.gain, th.rate, th.lp);
      } else i++;
    }
  }
  document.addEventListener("visibilitychange", guard);
  window.addEventListener("pagehide", () => { stopThunder(); queue().length = 0; });
  window.YDTB_HALL_STORM_LIGHT = {
    GLSL: `
float hallStormPatch(vec3 p, vec3 n, float wx, float z0, float inward, float down, float slant) {
  float dist = (p.x - wx) * inward;
  if (dist < 0.035 || dist > 5.2) return 0.0;
  vec3 back = vec3(wx, p.y + dist * down, p.z - dist * slant);
  if (back.y < 1.96 || back.y > 2.60 || back.z < z0 - 0.06 || back.z > z0 + 1.16) return 0.0;
  float edge = 0.018 + dist * 0.012;
  float mask = smoothstep(z0 + 0.035, z0 + 0.035 + edge, back.z)
    * (1.0 - smoothstep(z0 + 1.065 - edge, z0 + 1.065, back.z))
    * smoothstep(2.055, 2.055 + edge, back.y)
    * (1.0 - smoothstep(2.505 - edge, 2.505, back.y));
  vec3 lightDir = normalize(vec3(-inward, down, -slant));
  float facing = max(dot(n, lightDir), 0.0);
  return mask * (0.30 + 0.70 * facing) * (1.0 - smoothstep(3.8, 5.2, dist));
}
vec3 hallStormLight(vec3 n) {
  if (uLightning <= 0.001) return vec3(0.0);
  float seed = hHash12(vec2(uLightningSeed * 17.13 + 3.7, uLightningSeed * 9.71 + 1.3));
  float down = mix(0.60, 1.05, seed);
  float angle = fract(seed * 7.31 + 0.21);
  // Vary each strike between the two side walls, with some light reaching the floor.
  float slant = angle < 0.45 ? -mix(0.20, 0.38, angle / 0.45) : mix(0.48, 0.90, (angle - 0.45) / 0.55);
  float patchLight = 0.0;
  if (vPos.x > -6.81 && vPos.x < -1.6) {
    if (vPos.z < 11.4 && vPos.z > 8.44) patchLight += hallStormPatch(vPos, n, -6.80, 8.80, 1.0, down, slant);
    else if (vPos.z > 19.1) patchLight += hallStormPatch(vPos, n, -6.80, 20.60, 1.0, down, -slant);
  } else if (vPos.x < 6.81 && vPos.x > 1.6) {
    if (vPos.z < 11.4 && vPos.z > 8.44) patchLight += hallStormPatch(vPos, n, 6.80, 8.80, -1.0, down, slant);
    else if (vPos.z > 19.1) patchLight += hallStormPatch(vPos, n, 6.80, 20.60, -1.0, down, -slant);
  }
  vec3 cold = vec3(0.30, 0.49, 1.00);
  return cold * uLightning * (0.075 + 0.10 * (1.0 - clamp(uDayMix, 0.0, 1.0)) + patchLight * 4.2);
}
`,
    update, thunderTick, strike, stopThunder, guard, state,
    thunderState: () => ({
      playing:!!thunderVoice,
      lowpass:thunderVoice ? thunderVoice.filter.frequency.value : null,
      pending:queue().map(t => ({ at:t.at, hallway:!!t.hallway }))
    })
  };
})();
