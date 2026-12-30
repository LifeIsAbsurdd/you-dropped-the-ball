// cp54: apartment return. Walk in facing into the apartment; once fully inside, slam the door shut
// (off screen, behind the camera), then turn around (eased) to face the closed door.
(function () {
  "use strict";
  const A = (window._YDTB_APT = window._YDTB_APT || {});
  const DOOR_Z = 5.45;
  const TURN_S = 1.0; // cp55: about 1 s, eased, shorter way
  let slammed = false;
  let slamCount = 0;
  let shut = false;
  let turn = null; // { t, from, to }

  const ease = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };

  function playSlam() {
    slamCount++;
    try {
      const C = window._YDTB_CORE;
      if (C && typeof C.playDoorSlam === "function") C.playDoorSlam(0.9);
    } catch (_) {}
  }

  function step(dt) {
    dt = Math.max(0, Math.min(0.14, dt || 0.016));
    const exiting = A.view === "hallway" && A.hallPhase === "exiting";
    if (exiting && !slammed && A.cam && A.cam.z < DOOR_Z - 0.05) {
      slammed = true;
      shut = true;
      A.hallDoorHold = 0;
      A.doorProg = 0;
      A.doorMoving = false;
      playSlam();
    }
    if (shut && A.view === "hallway" && !exiting) shut = false;

    if (turn) {
      turn.t += dt;
      const u = Math.min(1, turn.t / TURN_S);
      const yaw = A.wrapAngle(turn.from + A.wrapAngle(turn.to - turn.from) * ease(u));
      A.cam.yaw = yaw;
      A.roomLook.yaw = A.roomLook.targetYaw = yaw;
      if (u >= 1) {
        turn = null;
        shut = false;
        slammed = false;
      }
    }
  }

  // Called by exitHallway when the walk-in finishes (camera inside, facing into the apartment).
  function beginTurn() {
    if (!slammed) {
      slammed = true;
      shut = true;
      A.hallDoorHold = 0;
      A.doorProg = 0;
      A.doorMoving = false;
      playSlam();
    }
    turn = { t: 0, from: A.cam.yaw, to: 0 };
  }

  function hideHallway() {
    return shut;
  }

  function forceApartment() {
    return shut && A.view === "hallway";
  }

  function state() {
    return {
      slammed, slamCount, shut, turning: !!turn, turnT: turn ? +turn.t.toFixed(3) : null,
      door: +A.doorProg.toFixed(3), yaw: +A.cam.yaw.toFixed(3), view: A.view, phase: A.hallPhase,
      z: +A.cam.z.toFixed(3),
    };
  }

  window.YDTB_HALL_RETURN = { step, beginTurn, hideHallway, forceApartment, state };
  A.stepHallReturn = step;
  A.beginHallReturnTurn = beginTurn;
  A.hallReturnState = state;
})();
