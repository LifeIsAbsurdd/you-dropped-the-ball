// cp72: keep the latest floor tap made while leaving the apartment, then walk there after leaving.
(function () {
  "use strict";
  const A = (window._YDTB_APT = window._YDTB_APT || {});
  let pending = null;

  function leaving() {
    return A.view === "hallway" && A.hallPhase === "entering";
  }
  function clear() { pending = null; }
  function defer(spotId, onDone) {
    if (!leaving()) return false;
    pending = { spotId, onDone: typeof onDone === "function" ? onDone : null };
    return true;
  }
  function finish() {
    const next = pending;
    pending = null;
    if (next && A.view === "hallway" && A.hallPhase === "in" && A.walkToHallwaySpot) {
      A.walkToHallwaySpot(next.spotId, false, next.onDone);
    }
  }
  function hit(p) {
    const S = window.REAL_APT_SCENE || window._YDTB_SCENE;
    if (!leaving() || !p || !S || !S.HALL_SPOTS || !S.getVisibleHallSections) return null;
    if (A.leaveDoorGate && A.leaveDoorGate.hideHallway(A.doorProg)) return null;
    A.updateProj();
    const vis = new Set(S.getVisibleHallSections(A.cam.x, A.cam.z, true, A.doorProg));
    const cv = document.getElementById("c");
    const rect = cv && cv.getBoundingClientRect();
    const scale = rect && rect.width > 10 ? rect.width / A.LW : 1.3;
    const minHalf = Math.max(0, 44 / scale / 2, 10);
    let best = null, bestD = Infinity;
    for (const sp of S.HALL_SPOTS) {
      if (sp.id === A.hallSpotId || !vis.has(sp.section)) continue;
      const pr = A.proj([sp.x, 0.01, sp.z]);
      if (!pr || pr.d <= 0.15) continue;
      const d = Math.hypot(p.x - pr.x, p.y - pr.y);
      if (d <= Math.max(minHalf, Math.min(34, 48 / Math.max(1, pr.d))) && d < bestD) {
        bestD = d;
        best = { kind: "hallSpot", spotId: sp.id };
      }
    }
    return best;
  }
  A.leaveTapQueue = { leaving, clear, defer, finish, hit, pending: () => pending ? pending.spotId : null };
})();
