// Eviction tent state, derived from saved rent payments (v131 WIP cp53)
(function () {
"use strict";
const _C = (window._YDTB_CORE = window._YDTB_CORE || {});
_C.Pi = null;
let fd = null;

function ud() {
    try {
      return _C.N1().missed.length > 0;
    } catch {
      return !1;
    }
  }

function updateTentState() {
  _C.Pi == null && (_C.Pi = _C.ud());
  _C.Pi && !_C.ud() && ((_C.Pi = false), (fd = { txt: "RENT PAID - WELCOME HOME", t: performance.now() }));
}

function hasWelcome() {
  return !!(fd && performance.now() - fd.t < 2600);
}

function drawWelcome() {
      const t = fd.txt,
        e = _C.Tn(t, _C.S - 40, 1.4, "S");
      ((_C.ctx2d.fillStyle = "rgba(8,10,18,0.92)"),
        _C.ctx2d.fillRect(14, _C.X / 2 - 18, _C.S - 28, 36),
        (_C.ctx2d.strokeStyle = _C.tt),
        _C.ctx2d.strokeRect(14.5, _C.X / 2 - 17.5, _C.S - 29, 35),
        _C.drawPixelText(t, _C.S / 2, _C.X / 2 - 3.5 * e, e, _C.tt, 1, "S"),
        (_C.uiHitboxes.evictNote = { txt: t }));
}

_C.ud = ud;
_C.tentState = { update: updateTentState, hasWelcome, drawWelcome };

})();
