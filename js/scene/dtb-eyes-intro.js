// cp71: each opening of the DTB door plays a real-time turn-in of the two pupils.
(function () {
  "use strict";
  const HOLD_MS = 400, MOVE_MS = 900, LAG_MS = 100;
  let open = false, started = 0, forced = null, watching = false;

  function blend(t) {
    const u = Math.max(0, Math.min(1, (t - HOLD_MS) / MOVE_MS));
    return u * u * (3 - 2 * u);
  }

  function watchDoor() {
    const A = window._YDTB_APT;
    if (watching || !A || !Object.prototype.hasOwnProperty.call(A, "dtbDoorProg")) return;
    const d = Object.getOwnPropertyDescriptor(A, "dtbDoorProg");
    if (!d || !d.configurable || !("value" in d)) return;
    let progress = d.value;
    Object.defineProperty(A, "dtbDoorProg", {
      configurable: true, enumerable: d.enumerable,
      get: () => progress,
      set: (v) => { progress = v; update(v); }
    });
    watching = true;
  }

  function update(progress) {
    watchDoor();
    const nowOpen = (progress || 0) > 0;
    const now = performance.now();
    if (!nowOpen) {
      open = false;
      started = 0;
    } else if (!open) {
      open = true;
      started = now;
    }
    if (forced) return forced.slice();
    if (!open) return [0, 0];
    const t = now - started;
    return [blend(t), blend(t - LAG_MS)];
  }

  document.addEventListener("DOMContentLoaded", watchDoor);
  window.YDTB_DTB_EYES_INTRO = {
    update,
    force(values) { forced = values ? values.slice(0, 2) : null; },
    active() { return open && performance.now() - started < HOLD_MS + MOVE_MS + LAG_MS; },
    shader(src) { return src.replace("uniform vec3 uCamPos;", "uniform vec3 uCamPos;\nuniform vec2 uEyeIntro;"); }
  };
})();
