// Eviction tent tap handling (v131 WIP cp53)
(function () {
"use strict";
const _C = (window._YDTB_CORE = window._YDTB_CORE || {});
function handleTentTap(t, e) {
  return (
            _C.tentLaunch.blocking()
              ? !0
              : e(_C.uiHitboxes.domicile, 0)
                ? ((_C.Le = null),
                  _C.startScreenTransition("iris", "domicile", { dir: "in", focus: _C.uiHitboxes.domicile }),
                  (_C.R.menu = _C.R.menu || []).push("tent>phone"),
                  !0)
                : e(_C.uiHitboxes.pack, 0)
                  ? ((_C.Il = null),
                    (_C.Ut = null),
                    (_C.l0 = !0),
                    _C.startScreenTransition("iris", "albums", { focus: _C.uiHitboxes.pack }),
                    (_C.R.menu = _C.R.menu || []).push("tent>albums"),
                    !0)
                  : (e(_C.uiHitboxes.play, 0) && (_C.tentLaunch.start(), (_C.R.menu = _C.R.menu || []).push("tent>zipper")), !0)

  );
}
_C.handleTentTap = handleTentTap;

})();
