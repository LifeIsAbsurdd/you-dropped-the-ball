// Eviction tent view, 2D fallback, hotspots and banner (v131 WIP cp53)
(function () {
"use strict";
const _C = (window._YDTB_CORE = window._YDTB_CORE || {});
const eM = { play: [560, 560, 140, 800], pack: [120, 920, 240, 220], domicile: [580, 1420, 120, 150] };

function EM(t, e, n) {
    (_C.ctx2d.save(),
      _C.ctx2d.translate(t, e),
      _C.ctx2d.rotate(-0.18),
      (_C.ctx2d.fillStyle = "rgba(0,0,0,0.45)"),
      _C.ctx2d.fillRect(-n * 0.5 + 1.5, -n + 2, n, n * 2),
      (_C.ctx2d.fillStyle = "#1a1d22"),
      _C.ctx2d.fillRect(-n * 0.5, -n, n, n * 2),
      (_C.ctx2d.fillStyle = "#3a4048"),
      _C.ctx2d.fillRect(-n * 0.5, -n, n, 1));
    const l = 0.6 + 0.4 * Math.sin(performance.now() / 500);
    ((_C.ctx2d.fillStyle = `rgba(127,227,255,${(0.55 + 0.35 * l).toFixed(3)})`),
      _C.ctx2d.fillRect(-n * 0.5 + 1.5, -n + 3, n - 3, n * 2 - 7),
      (_C.ctx2d.fillStyle = "#0d2630"),
      _C.ctx2d.fillRect(-n * 0.5 + 3, -n + 6, n - 6, 2),
      _C.ctx2d.fillRect(-n * 0.5 + 3, -n + 10, n - 8, 2),
      _C.ctx2d.fillRect(-n * 0.5 + 3, -n + 14, n - 7, 2),
      (_C.ctx2d.fillStyle = "#5a616b"),
      _C.ctx2d.fillRect(-1.5, n - 3, 3, 1.5),
      _C.ctx2d.restore());
  }

function PM(t) {
    const r3d = !!(window.REAL_TENT && REAL_TENT.draw(_C.ctx2d, t, !_C.isDaytimeHours(), false));
    let o, i, c;
    if (r3d) {
      const hs = REAL_TENT.getHotspots() || {};
      o = hs.play || { x: 150, y: 160, w: 110, h: 170 };
      i = hs.pack || { x: 34, y: 240, w: 78, h: 96 };
      c = hs.domicile || { x: 152, y: 348, w: 66, h: 70 };
    } else {
      const e = _C.j.v119eTent,
        n = _C.Z0(1056, 1888);
      if (e && e.width) {
        (_C.ctx2d.save(), (_C.ctx2d.imageSmoothingEnabled = !0));
        const s = e.width / 1056;
        (_C.ctx2d.drawImage(e, n.sx * s, n.sy * s, n.sw * s, n.sh * s, 0, 0, _C.S, _C.X), _C.ctx2d.restore());
      }
      const l = (s) => _C.bl(n, eM[s]);
      o = l("play");
      i = l("pack");
      c = l("domicile");
    }
    _C.uiHitboxes.aptArt = "tent";
    _C._l("play", o.x, o.y, o.w, o.h, "PLAY", { owned: !0, tent: !0 });
    _C._l("pack", i.x, i.y, i.w, i.h, "ALBUMS", { owned: !0, tent: !0 });
    _C._l("domicile", c.x, c.y, c.w, c.h, "PHONE", { owned: !0, tent: !0 });
    if (!r3d) EM(c.x + c.w / 2, c.y + c.h / 2, 9);
    {
      const s = "EVICTED",
        f = "RENT IS OVERDUE. USE THE PHONE TO PAY.";
      ((_C.ctx2d.fillStyle = "rgba(8,8,12,0.82)"),
        _C.ctx2d.fillRect(10, 10, _C.S - 20, 44),
        (_C.ctx2d.strokeStyle = "#ff8a7a"),
        (_C.ctx2d.lineWidth = 1),
        _C.ctx2d.strokeRect(10.5, 10.5, _C.S - 21, 43),
        _C.drawPixelText(s, _C.S / 2, 17, 1.6, "#ff8a7a", 1, "T"),
        _C.drawPixelText(f, _C.S / 2, 37, _C.Tn(f, _C.S - 36, 1.1, "S"), _C.tt, 1, "S"),
        (_C.uiHitboxes.evictBanner = { t1: s, t2: f }));
    }
    _C.tentLaunch.draw();
    (_C.drawRoomNotice(), (_C.uiHitboxes._home = !0), (_C.uiHitboxes.tent = !0), (_C.uiHitboxes._mainY0 = 0));
  }

_C.drawTentView = PM;

})();
