// cp86: dim, unreliable hallway fixtures. Each physical fixture has its own repeatable pattern.
(function () {
  "use strict";
  const POS = [[0,2.66,6.95],[0,2.66,9.35],[-5.9,2.66,15.25],[5.9,2.66,15.25],[0,2.66,21.15]];
  const NEIGHBORS = [[1],[0,2,3],[1,4],[1,4],[2,3]];
  const BAD = 1; // South-middle light straight ahead from the apartment entrance.
  const fixtures = new Float32Array(POS.length);
  let last = null, storm = 0;
  function rand(l) { l.seed = (Math.imul(l.seed, 1664525) + 1013904223) >>> 0; return l.seed / 4294967296; }
  const between = (l, a, b) => a + (b - a) * rand(l);
  const lights = POS.map((pos, i) => {
    const l = { id:i, pos, bad:i === BAD, seed:8603 + i * 7919, state:"steady", time:0, duration:0, level:0, tick:0, pulse:0, base:0 };
    l.base = l.bad ? 0.25 : between(l, 0.29, 0.36);
    l.level = l.base;
    l.duration = l.bad ? 1.5 : between(l, 2.5, 8.0);
    return l;
  });
  function enter(l, state, duration) {
    l.state = state; l.time = 0; l.duration = duration; l.tick = 0;
    // cp92: buzz starts on an off-beat (exactly 0); crackle starts with the light back on.
    if (state === "flicker") { l.pulse = 0; l.level = 0; fixtures[l.id] = 0; l.tick = between(l, 0.045, 0.12); }
    if (state === "return") { l.pulse = l.base; l.level = l.base * 0.55; fixtures[l.id] = l.level; }
    if (state === "outage") { l.level = 0; fixtures[l.id] = 0; }
    const S = window.YDTB_HALL_LIGHT_SOUNDS;
    if (S) S.event(state, l);
  }
  function outage(l, duration) {
    enter(l, "outage", duration);
    if (rand(l) < 0.35) {
      const ns = NEIGHBORS[l.id], n = lights[ns[Math.floor(rand(l) * ns.length)]];
      if (n.state !== "outage") enter(n, "outage", duration);
    }
    for (const x of lights) if (x.state === "outage") { x.level = 0; fixtures[x.id] = 0; }
  }
  function steady(l) { enter(l, "steady", (l.bad ? between(l, 1.8, 4.2) : between(l, 5.0, 12.0)) / (1 + storm)); }
  function update(now) {
    now = now == null ? performance.now() : now;
    if (last !== null && now === last) return;
    const dt = last === null ? 0 : Math.max(0, Math.min(0.25, (now - last) / 1000));
    last = now;
    for (let i = 0; i < lights.length; i++) {
      const l = lights[i];
      l.time += dt;
      if (l.time >= l.duration) {
        if (l.state === "steady") {
          if (rand(l) < (l.bad ? 0.25 : 0.12) * (1 + 0.35 * storm)) outage(l, between(l, 2.2, 4.2));
          else enter(l, "flicker", between(l, 0.65, l.bad ? 1.5 : 1.15));
        } else if (l.state === "outage") enter(l, "return", 0.85);
        else steady(l);
      }
      if (l.state === "steady") l.level = l.base;
      else if (l.state === "outage") l.level = 0;
      else if (l.state === "return") {
        // cp92: restart stays visibly on; no silent drop back to zero during the crackle.
        const p = l.time / l.duration;
        l.level = l.base * (p < 0.35 ? 0.55 : p < 0.7 ? 0.9 : 0.65 + 0.35 * (p - 0.7) / 0.3);
      } else {
        l.tick -= dt;
        if (l.tick <= 0) {
          l.tick = between(l, 0.045, 0.12);
          // cp92: each off-beat is exactly 0, each on-beat is full base or brighter.
          l.pulse = l.pulse === 0 ? l.base * (1.0 + 0.25 * storm * rand(l)) : 0;
        }
        l.level = l.pulse;
      }
      fixtures[i] = l.level;
    }
    if (window.YDTB_HALL_LIGHT_SOUNDS) window.YDTB_HALL_LIGHT_SOUNDS.update();
  }
  window.YDTB_HALL_LIGHT_FLICKER = {
    lights, fixtures, badIndex:BAD, update, enter, outage, steady,
    // cp87: normal = 0, full storm = 1. Higher values make faults more frequent.
    setStormFactor(value) { storm = Math.max(0, Math.min(2, Number(value) || 0)); },
    getStormFactor() { return storm; }
  };
})();
