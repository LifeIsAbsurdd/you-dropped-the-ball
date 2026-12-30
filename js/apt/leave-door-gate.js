// cp65: on leaving, keep the apartment door closed and the hallway hidden until the
// apartment window has left the camera frustum. Returning is not affected.
(function () {
  "use strict";
  const A = (window._YDTB_APT = window._YDTB_APT || {});
  const MAX_WAIT = 1.2;
  let walk = null, active = false, waited = 0, fallback = false, releasedAt = null;

  function visible() {
    const G = window.REAL_APT_GL;
    if (!G || typeof G.windowVisible !== "function") return false;
    return G.windowVisible(A.cam);
  }
  function waiting() {
    return active && A.view === "hallway" && A.hallPhase === "entering";
  }
  function cancel() {
    active = false;
    walk = null;
    if (A.leaveTapQueue) A.leaveTapQueue.clear();
  }
  function release(force) {
    if (force) {
      fallback = true;
      console.warn("[cp65] leave door gate timed out after " + waited.toFixed(2) + " s; opening the door");
    }
    active = false;
    releasedAt = waited;
    A.hallDoorHold = 1;
  }
  function begin() {
    cancel();
    waited = 0; fallback = false; releasedAt = null;
    walk = A.hallWalk;
    if (!walk || !walk.segs.length) return;
    const first = walk.segs[0];
    const angle = Math.abs(A.wrapAngle(first.to.yaw - first.from.yaw));
    if (angle > 0.01) {
      first.leaveTurnDur = Math.min(first.dur, Math.max(0.40, Math.min(0.75, 0.28 + angle * 0.22)));
    }
    if (visible()) {
      active = true;
      A.hallDoorHold = 0;
      // Keep walking while the door opens instead of stopping at the threshold.
      const openTime = (A.HALL_DOOR_MS || 1520) / 1000;
      const estimate = first.leaveTurnDur ? first.leaveTurnDur * 0.65 : 0;
      first.dur = Math.max(first.dur, openTime + estimate);
    } else {
      releasedAt = 0;
    }
  }
  function update(dt) {
    if (!active) {
      if (walk && A.hallPhase !== "entering") walk = null;
      return;
    }
    if (A.view !== "hallway" || A.hallPhase !== "entering" || A.hallWalk !== walk) {
      cancel();
      return;
    }
    waited += Math.max(0, dt || 0);
  }
  // Called after the camera has moved, so the door decision uses the camera for this frame.
  function afterCamera() {
    if (!waiting()) return;
    if (!visible()) release(false);
    else if (waited >= MAX_WAIT) release(true);
  }
  function turn(w, seg, e) {
    if (w === walk && seg.leaveTurnDur) {
      const u = Math.min(1, Math.max(0, w.t / seg.leaveTurnDur));
      return A.easeIO(u);
    }
    return e;
  }
  function hideHallway(doorProg) {
    if (A.view !== "hallway" || A.hallPhase !== "entering") return false;
    return waiting() || !(doorProg > 0);
  }
  function state() {
    return { waiting: waiting(), waited: +waited.toFixed(3), fallback, releasedAt: releasedAt == null ? null : +releasedAt.toFixed(3) };
  }
  A.leaveDoorGate = { begin, cancel, update, afterCamera, waiting, turn, hideHallway, state };
})();
