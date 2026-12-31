// cp93: slow, eased flicker patterns. Levels are fractions of the fixture's normal base level.
(function () {
  "use strict";
  const EASE = 0.1;
  function smooth(x) {
    x = Math.max(0, Math.min(1, x));
    return x * x * (3 - 2 * x);
  }
  function create(rand, level) {
    const between = (a, b) => a + (b - a) * rand();
    const style = rand() < 0.5 ? "user" : "dying";
    const segments = [];
    let t = 0, current = level;
    function add(name, to, duration, fade = EASE) {
      segments.push({ name, start:t, end:t + duration, from:current, to, fade });
      t += duration;
      current = to;
    }
    function flick() {
      const fade = between(0.09, 0.11);
      add("flick off", 0, 0.4, fade);
    }
    function turnOn(name, duration) { add(name, 1, duration, 0.1); }
    if (style === "user") {
      flick();
      turnOn("pause", 0.8);
      flick();
      turnOn("between flicks", 0.4);
      flick();
      turnOn("before long dark", 0.4);
      add("long dark", 0, EASE + between(1.5, 2.0));
    } else {
      const count = rand() < 0.5 ? 2 : 3;
      for (let i = 0; i < count; i++) {
        add("sag down", 0.3, 0.6, 0.6);
        add("sag up", 1, 0.6, 0.6);
      }
      add("long dark", 0, EASE + 1.5);
    }
    return { style, segments, duration:t };
  }
  function sample(seg, t) {
    const p = (t - seg.start) / seg.fade;
    if (p >= 1) return seg.to;
    if (p <= 0) return seg.from;
    return seg.from + (seg.to - seg.from) * smooth(p);
  }
  window.YDTB_HALL_LIGHT_PATTERNS = { create, sample, smooth, EASE };
})();
