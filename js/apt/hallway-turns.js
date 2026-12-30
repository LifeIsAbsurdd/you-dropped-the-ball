// cp56: eased hallway turns at corners and spot walks. Does not touch return turns or door walk-ins.
(function () {
  "use strict";
  const A = (window._YDTB_APT = window._YDTB_APT || {});
  let turn = null;
  const ease = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };

  function begin(fromYaw, toYaw) {
    const delta = A.wrapAngle(toYaw - fromYaw);
    const mag = Math.abs(delta);
    if (mag < 0.02) { turn = null; return; }
    const dur = Math.max(0.45, Math.min(0.60, 0.50 * (mag / (Math.PI * 0.5))));
    turn = { t: 0, dur, from: fromYaw, delta };
  }

  function step(dt) {
    if (!turn || A.view !== "hallway") return false;
    if (A.hallPhase === "entering" || A.hallPhase === "exiting") { turn = null; return false; }
    turn.t += Math.max(0, dt || 0.016);
    const u = Math.min(1, turn.t / turn.dur);
    const yaw = A.wrapAngle(turn.from + turn.delta * ease(u));
    A.cam.yaw = yaw;
    A.roomLook.yaw = A.roomLook.targetYaw = yaw;
    if (u >= 1) turn = null;
    return true;
  }

  window.YDTB_HALL_TURNS = { begin, step, active: () => !!turn };
  A.stepHallTurns = step;
  A.beginHallTurn = begin;
})();
