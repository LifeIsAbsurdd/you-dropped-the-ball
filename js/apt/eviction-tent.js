// Compatibility hook: eviction tent renderer is initialized from js/apt/tent-render.js.
(function () {
  "use strict";
  if (window.REAL_TENT) return;
  window.REAL_TENT = window._YDTB_TENT.createRenderer();
})();
