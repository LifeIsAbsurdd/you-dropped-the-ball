// cp85: locked hallway doors respond only up close; farther taps walk toward the door.
(function () {
  "use strict";
  const A = (window._YDTB_APT = window._YDTB_APT || {});
  const REACH = 2.5;
  A.walkTowardFarLockedDoor = function (S, dr) {
    if (!A.cam || Math.hypot(A.cam.x - dr.x, A.cam.z - dr.z) <= REACH) return false;
    let target = null, best = Infinity;
    for (const s of S.HALL_SPOTS || []) {
      if (s.section !== dr.section) continue;
      const d = Math.hypot(s.x - dr.x, s.z - dr.z);
      if (d < best) { best = d; target = s; }
    }
    if (target && !A.hallWalk) A.walkToHallwaySpot(target.id);
    return true;
  };
  A.hallDoorReach = REACH;
})();
