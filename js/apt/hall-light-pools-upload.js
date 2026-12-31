// cp89: upload all nine hallway fixture levels once per hallway render.
(function () {
  "use strict";
  let loc = null;
  window.YDTB_HALL_LIGHT_POOLS_UPLOAD = {
    lookup(gl, prog) {
      loc = prog ? gl.getUniformLocation(prog, "uHallFixtureLevel[0]") : null;
    },
    upload(gl) {
      const F = window.YDTB_HALL_LIGHT_FLICKER;
      if (!F || !loc) return;
      gl.uniform1fv(loc, F.fixtures);
    }
  };
})();
