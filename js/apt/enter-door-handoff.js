// cp76: returning from the hallway, keep the hallway walls and door appearance during the swing.
// The apartment is still visible through the doorway; the full apartment scene takes over after crossing.
(function () {
  "use strict";
  function begin(e) {
    const A = window._YDTB_APT;
    const p = e.params;
    if (!A || !e.wantAptDraw || p.view !== "hallway" || A.hallPhase !== "exiting" || p.cam.z < e.doorZ) return false;
    if (window.YDTB_HALL_RETURN && window.YDTB_HALL_RETURN.forceApartment()) return false;

    const gl = e.gl;
    // Put the hallway and its door in the nearer half of the depth buffer.
    // The apartment then fills only the pixels visible through the doorway.
    gl.depthRange(0.0, 0.5);
    e.drawHallway();

    if (e.cullStats.hallDrawnSections.includes("hall_entry") &&
        e.aabbInFrustum(e.vp, [-0.85, -0.05, 5.15, 0.85, 2.35, 7.15])) {
      const tr = e.buildTransform(-0.55, 0, e.doorZ + 0.02, -p.doorProg * 1.48, 0, 0, 1);
      gl.uniformMatrix4fv(e.locs.uModel, false, tr.M);
      gl.uniformMatrix3fv(e.locs.uNormMat, false, tr.N);
      // Same lighting as the closed hallway-side door; the leaf still follows the swing.
      if (e.locs.uDoorProg) gl.uniform1f(e.locs.uDoorProg, 0.0);
      gl.bindVertexArray(e.vaoDoor);
      gl.drawArrays(gl.TRIANGLES, 0, e.countDoor);
      if (e.locs.uDoorProg) gl.uniform1f(e.locs.uDoorProg, p.doorProg);
      e.cullStats.aptDoorDrawn = true;
    }
    gl.depthRange(0.5, 1.0);
    return true;
  }
  function end(gl, active) {
    if (active) gl.depthRange(0.0, 1.0);
  }
  window.YDTB_ENTER_DOOR_HANDOFF = { begin, end };
})();
