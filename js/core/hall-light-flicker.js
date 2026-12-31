// cp86: dim, unreliable hallway fixtures. Each physical fixture has its own repeatable pattern.
// cp93: seeded slow flicker styles with eased transitions.
(function () {
  "use strict";
  const POS = [[0,2.66,6.95],[0,2.66,9.35],[-5.9,2.66,15.25],[5.9,2.66,15.25],[0,2.66,21.15]];
  const NEIGHBORS = [[1],[0,2,3],[1,4],[1,4],[2,3]];
  const BAD = 1; // South-middle light straight ahead from the apartment entrance.
  const MIN_GAP = 0.36;
  const fixtures = new Float32Array(POS.length);
  let last = null, storm = 0, clock = 0;
  function rand(l) { l.seed = (Math.imul(l.seed, 1664525) + 1013904223) >>> 0; return l.seed / 4294967296; }
  const between = (l, a, b) => a + (b - a) * rand(l);
  const lights = POS.map((pos, i) => {
    const l = { id:i, pos, bad:i === BAD, seed:8603 + i * 7919, state:"steady", time:0, duration:0, level:0, tick:0, pulse:0, base:0, changed:-10, queued:null };
    l.base = l.bad ? 0.25 : between(l, 0.29, 0.36);
    l.level = l.base;
    l.from = l.base; l.target = l.base; l.fadeTime = 1; l.fadeDur = 0.1;
    l.duration = l.bad ? 1.5 : between(l, 2.5, 8.0);
    if (i === 0) l.duration *= 3;
    return l;
  });
  function setLevel(l, value) { l.level = value; fixtures[l.id] = value; }
  function fadeTo(l, value, duration = 0.1) {
    l.from = l.level; l.target = value; l.fadeTime = 0; l.fadeDur = duration;
  }
  function click(l) {
    const S = window.YDTB_HALL_LIGHT_SOUNDS;
    if (S && S.click) S.click(l);
  }
  function enter(l, state, duration) {
    const P = window.YDTB_HALL_LIGHT_PATTERNS;
    const visual = !(state === "steady" && l.level === l.base && l.target === l.base) &&
      !(state === "outage" && l.level === 0 && l.target === 0);
    if (visual && clock - l.changed < MIN_GAP - 1e-6) {
      l.queued = { state, duration };
      return;
    }
    const wasOn = l.level > 0 || l.target > 0;
    l.state = state; l.time = 0; l.duration = duration; l.tick = 0;
    if (visual) l.changed = clock;
    if (state === "flicker") {
      l.pattern = P.create(() => rand(l), l.level / l.base);
      l.seg = 0;
      l.duration = l.pattern.duration; // Always finish the whole slow pattern, including lightning-triggered ones.
      l.target = l.base * l.pattern.segments[0].to;
    } else {
      l.pattern = null;
      if (state === "outage") fadeTo(l, 0, 0.1);
      else if (state === "return") fadeTo(l, l.base, 0.12);
      else fadeTo(l, l.base, 0.1);
    }
    const S = window.YDTB_HALL_LIGHT_SOUNDS;
    if (S) {
      if (state === "outage") S.event(wasOn ? "outage" : "quiet", l);
      else S.event(state, l);
    }
    if (state === "flicker" && l.pattern.segments[0].to === 0 && wasOn) click(l);
  }
  function outage(l, duration) {
    enter(l, "outage", duration);
    if (rand(l) < 0.35) {
      const ns = NEIGHBORS[l.id], n = lights[ns[Math.floor(rand(l) * ns.length)]];
      if (n.state !== "outage" && !(n.queued && n.queued.state === "outage")) {
        if (n.id === 0 && rand(l) >= 1 / 3) return;
        enter(n, "outage", duration);
      }
    }
  }
  function steady(l) {
    const d = (l.bad ? between(l, 1.8, 4.2) : between(l, 5.0, 12.0)) / (1 + storm);
    // Fixture 0 faults about one third as often; the added time accounts for the length of each event.
    enter(l, "steady", l.id === 0 ? d * 3 + between(l, 9.0, 11.5) : d);
  }
  function update(now) {
    now = now == null ? performance.now() : now;
    if (last !== null && now === last) return;
    const dt = last === null ? 0 : Math.max(0, Math.min(0.25, (now - last) / 1000));
    last = now;
    clock += dt;
    const P = window.YDTB_HALL_LIGHT_PATTERNS;
    for (let i = 0; i < lights.length; i++) {
      const l = lights[i];
      l.time += dt;

      if (l.queued && clock - l.changed >= MIN_GAP - 1e-6) {
        const q = l.queued;
        l.queued = null;
        enter(l, q.state, q.duration);
        continue;
      }

      if (l.time >= l.duration) {
        if (l.state === "steady") {
          if (rand(l) < (l.bad ? 0.25 : 0.12) * (1 + 0.35 * storm)) outage(l, between(l, 2.2, 4.2));
          else enter(l, "flicker", 0);
        } else if (l.state === "outage" || l.state === "flicker") {
          setLevel(l, 0);
          l.target = 0;
          enter(l, "return", 0.85);
        } else steady(l);
        if (l.time === 0) continue;
      }

      if (l.state === "flicker") {
        const segs = l.pattern.segments;
        let next = l.seg;
        while (next + 1 < segs.length && l.time >= segs[next + 1].start) next++;
        if (next !== l.seg) {
          if (clock - l.changed < MIN_GAP - 1e-6) {
            // Hold the timeline briefly if an external transition happened too recently.
            l.time = Math.max(segs[l.seg].start, segs[next].start - 1e-5);
          } else {
            const prev = segs[l.seg], seg = segs[next];
            // Begin each new change on this frame so its sound and visible change stay together.
            const shift = l.time - seg.start;
            l.time -= shift;
            l.seg = next;
            l.changed = clock;
            seg.from = prev.to; // Finish the previous change at its exact target.
            l.target = l.base * seg.to;
            if (seg.to === 0 && prev.to !== 0) click(l);
          }
        }
        const seg = segs[l.seg], v = P.sample(seg, l.time);
        setLevel(l, v === 0 ? 0 : v === 1 ? l.base : l.base * v);
      } else {
        l.fadeTime += dt;
        const p = l.fadeTime / l.fadeDur;
        if (p >= 1 - 1e-6) setLevel(l, l.target);
        else setLevel(l, l.from + (l.target - l.from) * P.smooth(p));
      }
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
