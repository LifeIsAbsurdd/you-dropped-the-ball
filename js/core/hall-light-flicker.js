// cp86: dim, unreliable hallway fixtures. Each physical fixture has its own repeatable pattern.
(function () {
  "use strict";
  const POS = [[0,2.66,6.95],[-5.9,2.66,9.35],[0,2.66,9.35],[5.9,2.66,9.35],[-5.9,2.66,15.25],[5.9,2.66,15.25],[-5.9,2.66,21.15],[0,2.66,21.15],[5.9,2.66,21.15]];
  const NEIGHBORS = [[2],[2,4],[0,1,3],[2,5],[1,6],[3,8],[4,7],[6,8],[5,7]];
  const BAD = 2; // First light seen straight ahead from the apartment entrance.
  const fixtures = new Float32Array(POS.length);
  const blackouts = new Float32Array(POS.length);
  let loc = null, fixtureLoc = null, blackoutLoc = null, last = null, storm = 0;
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
    const S = window.YDTB_HALL_LIGHT_SOUNDS;
    if (S) S.event(state, l);
  }
  function outage(l, duration) {
    enter(l, "outage", duration);
    if (rand(l) < 0.35) {
      const ns = NEIGHBORS[l.id], n = lights[ns[Math.floor(rand(l) * ns.length)]];
      if (n.state !== "outage") enter(n, "outage", duration);
    }
    for (const x of lights) if (x.state === "outage") { x.level = 0; fixtures[x.id] = 0; x.blackout = blackouts[x.id] = 1; }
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
      else {
        l.tick -= dt;
        if (l.tick <= 0) {
          l.tick = between(l, 0.045, 0.12);
          const r = rand(l);
          l.pulse = r < 0.35 ? 0 : (r < 0.72 ? l.base * 0.45 : l.base * (1.25 + 0.25 * storm));
        }
        if (l.state === "return") {
          const p = l.time / l.duration;
          l.level = p < 0.7 ? Math.min(l.pulse, l.base) * (p < 0.35 ? 0.55 : 0.9) : l.base * (0.65 + 0.35 * (p - 0.7) / 0.3);
        } else l.level = l.pulse;
      }
      fixtures[i] = l.level;
      l.blackout = l.state === "outage" ? 1 : (l.state === "return" && l.blackout > 0 ? Math.max(0, 1 - l.time / l.duration) : 0);
      blackouts[i] = l.blackout;
    }
    if (window.YDTB_HALL_LIGHT_SOUNDS) window.YDTB_HALL_LIGHT_SOUNDS.update();
  }
  function indexOf(p) {
    for (let i = 0; i < POS.length; i++) if (POS[i][0] === p[0] && POS[i][2] === p[2]) return i;
    return -1;
  }
  window.YDTB_HALL_LIGHT_FLICKER = {
    lights, fixtures, blackouts, badIndex:BAD, update, enter, outage, steady,
    lookup(gl, prog) {
      loc = gl.getUniformLocation(prog, "uHallLightLevel");
      fixtureLoc = gl.getUniformLocation(prog, "uHallFixtureLevel[0]");
      blackoutLoc = gl.getUniformLocation(prog, "uHallBlackout[0]");
    },
    apply(gl, ls) {
      if (last === null) update(performance.now());
      if (loc) gl.uniform3f(loc, fixtures[indexOf(ls[0])] || 0, fixtures[indexOf(ls[1])] || 0, fixtures[indexOf(ls[2])] || 0);
      if (fixtureLoc) gl.uniform1fv(fixtureLoc, fixtures);
      if (blackoutLoc) gl.uniform1fv(blackoutLoc, blackouts);
    },
    // cp87: normal = 0, full storm = 1. Higher values make faults more frequent.
    setStormFactor(value) { storm = Math.max(0, Math.min(2, Number(value) || 0)); },
    getStormFactor() { return storm; }
  };
})();
