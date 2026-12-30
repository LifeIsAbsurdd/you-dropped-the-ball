// Legacy pack-open test, Plinko, Slot Machine & Gamble Lab
(function () {
  "use strict";
  const _C = (window._YDTB_CORE = window._YDTB_CORE || {});

  _C.T1 = T1;
  _C.Hk = Hk;
  _C.Bk = Bk;
  _C.Wk = Wk;
  _C.am = am;
  _C.Xr = Xr;
  _C.ba = ba;
  _C.E2 = E2;
  _C.im = im;
  _C.Hl = Hl;
  _C.mi = mi;
  _C.P2 = P2;
  _C.rm = rm;
  _C.E1 = E1;
  _C.O2 = O2;
  _C.C2 = C2;
  _C.fm = fm;
  _C.Gk = Gk;
  _C.Sp = Sp;
  _C.P1 = P1;
  _C.Mp = Mp;
  _C.nf = nf;
  _C.of = of;
  _C.dm = dm;
  _C.$k = $k;
  _C.js = js;
  _C.lf = lf;
  _C.F2 = F2;
  _C.zr = zr;
  _C.Rp = Rp;
  _C.Ep = Ep;
  _C.hm = hm;
  _C.jr = jr;
  _C.Pp = Pp;
  _C.pm = pm;
  _C.I2 = I2;
  _C.ym = ym;
  _C.Op = Op;
  _C.af = af;
  _C.xm = xm;
  _C.gm = gm;
  _C.mm = mm;
  _C.V0 = V0;
  _C.Cp = Cp;
  _C.Fp = Fp;
  _C.Ip = Ip;
  _C.bm = bm;
  _C.Jk = Jk;
  _C.Qk = Qk;
  _C.wm = wm;
  _C.ar = ar;
  _C.Lp = Lp;
  _C.vm = vm;
  _C.tS = tS;
  _C.C1 = C1;
  _C.eS = eS;
  _C.L2 = L2;
  _C.rf = rf;
  _C.D2 = D2;
  _C.Dp = Dp;
  _C.Am = Am;
  _C.oS = oS;
  _C.Tm = Tm;
  _C.lS = lS;
  _C.Hp = Hp;
  _C.aS = aS;
  _C.Bp = Bp;
  _C.Rm = Rm;
  _C.Em = Em;
  _C.Pm = Pm;
  _C.Om = Om;
  _C.iS = iS;
  _C.Cm = Cm;
  _C.Np = Np;
  _C.rS = rS;
  _C.sS = sS;
  _C.$s = $s;
  _C.B2 = B2;
  _C.Yp = Yp;
  _C.Gp = Gp;
  _C.Nm = Nm;
  _C.dS = dS;
  _C.hS = hS;
  _C.pS = pS;
  _C.ja = ja;
  _C.rr = rr;
  _C.U0 = U0;
  _C.sr = sr;
  _C.cr = cr;
  _C.gS = gS;
  _C.N2 = N2;
  _C.fr = fr;
  _C.Kp = Kp;
  _C.bi = bi;
  _C.mS = mS;
  _C.W2 = W2;

function T1() {
    {
      const q = performance.now();
      (_C.AV.lt && q - _C.AV.lt > 300 && (_C.Ur = null), (_C.AV.lt = q));
    }
    if (_C.Ur) {
      let n;
      if (_C.Ur.drag) n = _C.Ur.p;
      else {
        const l = Math.max(0, Math.min(1, (performance.now() - _C.Ur.t0) / (_C.Ur.dur || _C.AVD))),
          o = (_C.Ur.p0 || 0) > 0 ? 1 - Math.pow(1 - l, 2) : 0.5 - 0.5 * Math.cos(Math.PI * l);
        ((n = (_C.Ur.p0 || 0) + ((_C.Ur.tg == null ? 1 : _C.Ur.tg) - (_C.Ur.p0 || 0)) * o),
          l >= 1 &&
            (_C.Ur.cover ? _C.avC9Commit(_C.Ur) : (_C.Nn = (_C.Ur.tg == null ? 1 : _C.Ur.tg) >= 1 ? _C.Ur.to : _C.Ur.from), (_C.Ur = null)));
      }
      if (_C.Ur) {
        _C.Ur.cover ? _C.avC9FlipDraw(n) : _C.v122FlipDraw(n);
        return;
      }
    }
    if (_C.avCoverShut) {
      _C.avC9CoverScreen();
      return;
    }
    const t = _C.R2();
    ((_C.Nn == null || _C.Nn < 0) && (_C.Nn = 0), _C.Nn >= t.length && (_C.Nn = t.length - 1));
    const e = _C.AVpage(_C.Nn);
    ((_C.Il = e.sec.id), (_C.uiHitboxes.cards = e.cards), _C.AVhump(_C.Nn, _C.j.album_flip), _C.AVbtns());
    if (window.__ydtbAlbumFadeInT0) {
      window.__ydtbAlbumFadeInT0 = 0;
    }
  }

const Dk = 4;

function Hk(t) {
    const e = _C.ye,
      n = _C.Ua(),
      l = 210;
    if (
      ((e && (e.phase === "clip" || e.phase === "wait")) ||
        _C.drawPixelText(
          e && e.lab
            ? "TEST PACK"
            : e && (e.phase === "sealed" || e.phase === "crack")
              ? "TAP THE PACK"
              : "PACK OPENING",
          _C.S / 2,
          20,
          2,
          _C.We,
          1,
        ),
      !e)
    ) {
      _C.drawUiButton(_C.S / 2 - 70, 430, 140, 36, "BACK", "back", !0);
      return;
    }
    ((e.phase === "burst" || e.phase === "deal") &&
      e.burstAt != null &&
      n - e.burstAt > (e.burstMs || 900) &&
      e.phase !== "deal" &&
      e.phase !== "pick" &&
      e.phase !== "done" &&
      ((e.phase = "deal"), (e.dealAt = n), _C._0(), _C._g(), _C.playSfxCue("coin")),
      e.phase === "deal" && e.dealAt != null && n - e.dealAt > 650 && (e.phase = "pick"));
    const o = Math.max(0, Math.min(4, (performance.now() - (e.fxT || performance.now())) / 16.667));
    e.fxT = performance.now();
    for (const i of e.fx || [])
      ((i.x += i.vx * o),
        (i.y += i.vy * o),
        (i.vy += 0.07 * o),
        (i.life -= o),
        (_C.ctx2d.fillStyle = i.c),
        (_C.ctx2d.globalAlpha = Math.max(0, i.life / i.max)),
        _C.ctx2d.fillRect(i.x - 1, i.y - 1, 3, 3),
        (_C.ctx2d.globalAlpha = 1));
    if ((e.fx && (e.fx = e.fx.filter((i) => i.life > 0)), e.phase === "wait")) {
      const i = _C.yo;
      if (i && _C.Ll !== "failed" && !i.error && i.readyState >= 2) {
        try {
          (i.paused || i.pause(), i.currentTime > 0.01 && (i.currentTime = 0));
        } catch {}
        _C.cp(1);
      } else if (((_C.ctx2d.fillStyle = "rgb(23,23,18)"), _C.ctx2d.fillRect(0, 0, _C.S, _C.X), _C.j.packArt && _C.j.packArt.width)) {
        const f = _C.X,
          u = (f * 576) / 864,
          d = (_C.S - u) / 2;
        _C.M2(_C.j.packArt, d + (67 / 576) * u, (29 / 864) * f, (442 / 576) * u, (787 / 864) * f);
      }
      const s = 0.55 + 0.45 * Math.sin(performance.now() / 260);
      (_C.drawPixelText("TAP TO OPEN", _C.S / 2, 474, 2, _C.tt, s, "T"), (_C.uiHitboxes.packBox = { x: 0, y: 0, w: _C.S, h: _C.X }));
    } else if (e.phase === "clip") {
      const i = _C.yo,
        c = i ? i.currentTime : 0,
        s = performance.now() - e.clipWall;
      if (_C.Ll === "failed" || !i || i.error || (s > 1800 && c < 0.05)) _C.Ig();
      else if (
        (_C.cp(1),
        !e.snd3 && c >= 3 && ((e.snd3 = !0), (_C.dt += 1), _C.playSfxCue("thunk", 0.5)),
        !e.snd35 && c >= 3.5 && ((e.snd35 = !0), (_C.dt += 1), _C.playSfxCue("crack", 0.6)),
        c >= _C.sk || i.ended)
      )
        _C.Lg(!1);
      else {
        const f = 0.55 + 0.45 * Math.sin(performance.now() / 260);
        (_C.drawPixelText("TAP TO SKIP", _C.S / 2, 474, 2, _C.tt, f, "T"), (_C.uiHitboxes.skipClip = { x: 0, y: 0, w: _C.S, h: _C.X }));
      }
    } else if (e.phase === "sealed" || e.phase === "crack") {
      const i = (n / 45) * (0.5 + e.taps * 0.55),
        c = 0.55 + 0.35 * Math.sin(n / 160) + e.taps * 0.22;
      (_C.$g(_C.S / 2, l, i, e.taps, c),
        (_C.uiHitboxes.packBox = { x: _C.S / 2 - _C.Y0.w / 2 - 6, y: l - _C.Y0.h / 2 - 6, w: _C.Y0.w + 12, h: _C.Y0.h + 12 }),
        _C.drawPixelText(e.need - e.taps + " TAPS TO OPEN", _C.S / 2, l + _C.Y0.h / 2 + 16, 1.5, _C.tt, 1),
        _C.drawUiButton(_C.S / 2 - 70, 430, 140, 36, "BACK", "back", !0));
    } else if (e.phase === "burst" && e.clip && !e.skipped) {
      const i = performance.now() - 0,
        c = Math.min(1, (n - e.burstAt) / (e.burstMs || 600));
      _C.cp(c < 0.5 ? 1 : Math.max(0, 1 - (c - 0.5) * 2));
    } else if (e.phase === "burst") {
      const i = Math.min(1, (n - e.burstAt) / 700);
      (_C.ctx2d.save(),
        _C.ctx2d.translate(_C.S / 2, l),
        (_C.ctx2d.globalAlpha = 0.85 * (1 - i)),
        (_C.ctx2d.fillStyle = "rgb(255,245,210)"),
        _C.ctx2d.fillRect(-70, -90, 140, 180),
        _C.ctx2d.restore(),
        _C.ctx2d.save(),
        (_C.ctx2d.globalAlpha = 1 - i),
        _C.ctx2d.translate(_C.S / 2, l),
        _C.ctx2d.rotate((i - 0.5) * 0.4),
        _C.$g(0, 0, 0, e.need, 1 - i),
        _C.ctx2d.restore());
    } else {
      const i = _C.Jg();
      ((_C.uiHitboxes.slots = []),
        e.cards.forEach((c, s) => {
          let f = -1;
          if (
            (c.face &&
              ((f = (c.flipAt != null ? Math.min(1, (n - c.flipAt) / 280) : 1) * 2 - 1), f < 0 && (f = f || -0.06)),
            e.phase === "deal")
          ) {
            const d = Math.min(1, (n - e.dealAt) / 620),
              h = 1 - Math.pow(1 - d, 3),
              y = Math.sin(d * Math.PI) * -30;
            ((f = -1), _C.T2(_C.S / 2 + (i[s].x - _C.S / 2) * h, l + (i[s].y - l) * h + y, i[s].w, i[s].h, c, f, !1));
            return;
          }
          const u = s === 1 && c.face && (c.r >= 2 || c.holo);
          (_C.T2(i[s].x, i[s].y, i[s].w, i[s].h, c, f, u),
            _C.uiHitboxes.slots.push({ x: i[s].x - i[s].w / 2, y: i[s].y - i[s].h / 2, w: i[s].w, h: i[s].h, i: s }));
        }),
        e.phase === "done"
          ? _C.drawPixelText("TAP A CARD TO ZOOM", _C.S / 2, 400, 1.5, _C.tt, 1)
          : e.phase === "pick" && _C.drawPixelText("TAP A CARD TO FLIP IT", _C.S / 2, 400, 1.5, _C.tt, 1),
        e.msg && n - e.msg.f < 900 && _C.drawPixelText(e.msg.txt, _C.S / 2, 418, 1.5, "rgb(230,130,110)", 1),
        (e.phase === "pick" || e.phase === "done") && _C.drawUiButton(_C.S / 2 - 70, 430, 140, 36, "BACK", "back", !0));
    }
  }

function Bk(t) {
    if (_C.ee || _C.Ae) return;
    const e = (n, l) => n && t.x >= n.x - l && t.x <= n.x + n.w + l && t.y >= n.y - l && t.y <= n.y + n.h + l;
    if (_C.currentScreen === "hvView") {
      _C.hvTap(t, e);
      return;
    }
    if (_C.currentScreen === "ciView") {
      _C.ciTap(t, e);
      return;
    }
    if (_C.currentScreen === "devPO") {
      _C.v122DPOTap(t, e);
      return;
    }
    if (_C.currentScreen === "devL20") {
      _C.v123L20Tap(t, e);
      return;
    }
    if (_C.currentScreen === "packLab") {
      if (e(_C.uiHitboxes.back, 0)) return (_C.Ug(), (_C.en = "btn"), _C.playSfxCue("tink", 0.5), (_C.en = null), !0);
      if (e(_C.uiHitboxes.labOpen, 0)) return (_C.Kg(), !0);
      if (e(_C.uiHitboxes.labClear, 0)) return ((_C.Ie.picks = []), _C.playSfxCue("tink", 0.4), !0);
      if (e(_C.uiHitboxes.labPrev, 0)) {
        const n = Math.max(1, Math.ceil(_C.qc().length / (_C.Ie.per || 15)));
        return ((_C.Ie.page = (_C.Ie.page + n - 1) % n), _C.playSfxCue("tink", 0.35), !0);
      }
      if (e(_C.uiHitboxes.labNext, 0)) {
        const n = Math.max(1, Math.ceil(_C.qc().length / (_C.Ie.per || 15)));
        return ((_C.Ie.page = (_C.Ie.page + 1) % n), _C.playSfxCue("tink", 0.35), !0);
      }
      for (const n of _C.uiHitboxes.labTray || []) if (e(n, 0)) return (_C.Ie.picks.splice(n.i, 1), _C.playSfxCue("tink", 0.4), !0);
      for (const n of _C.uiHitboxes.cards || [])
        if (e(n, 0)) {
          const cardObj = { ...(n.src || _C.Kr(n.id) || {}), id: n.id, holo: !!n.holo, face: 1, r: n.r };
          const actions =
            typeof _C.v1 === "function"
              ? [
                  {
                    id: "labPick",
                    label: () => (_C.v1(_C.Ut ? _C.Ut.card : cardObj) >= 0 ? "REMOVE FROM PACK" : "ADD TO PACK"),
                    style: () => (_C.v1(_C.Ut ? _C.Ut.card : cardObj) >= 0 ? "gold" : "dark"),
                    onPress: () => {
                      const cur = _C.Ut && _C.Ut.card;
                      if (cur) _C.Gg(cur);
                      _C.closeCardZoom("action", !0);
                      _C.playSfxCue("tink", 0.45);
                    },
                  },
                ]
              : [];
          return (_C.openCardZoom(cardObj, { source: "packLab", actions }), !0);
        }
      return !0;
    }
    if (_C.currentScreen === "pack") {
      if (e(_C.uiHitboxes.buy, 0)) return (_C.Ng(), !0);
      if (e(_C.uiHitboxes.open, 0)) return (_C.Hy("pack"), !0);
      if (e(_C.uiHitboxes.albums, 0))
        return (
          (_C.l0 = !1),
          (_C.currentScreen = "albums"),
          (_C.Il = null),
          (_C.Nn = 0),
          (_C.Ut = null),
          (_C.avCoverShut = !0),
          (_C.Ur = null),
          _C.playSfxCue("clink", 0.6),
          !0
        );
      if (e(_C.uiHitboxes.back, 0)) {
        const n = _C.Le || "main";
        return (
          (_C.Le = null),
          (_C.ga = null),
          _C.transitionToScreen(n),
          n === "cardshop" && _C.V2 && ((_C.Le = _C.V2), (_C.V2 = null)),
          _C.o6.has(n) ? _C.Xn() : ((_C.en = "btn"), _C.playSfxCue("tink", 0.5), (_C.en = null)),
          !0
        );
      }
      return !0;
    }
    if (_C.currentScreen === "albums" || _C.currentScreen === "albumView") {
      if (e(_C.uiHitboxes.albumPacks, 0)) return (_C.Hy("albums"), !0);
      if (e(_C.uiHitboxes.back, 0)) {
        const c1aPc = _C.Le === "pc";
        return (
          (_C.Nn = 0),
          c1aPc
            ? ((_C.Le = null), (_C.l0 = !1), _C.transitionToScreen("pc"))
            : _C.l0
              ? window.__ydtbAlbumFadeOut
                ? 0
                : (window.__ydtbAlbumFadeOut = {
                    t0: performance.now(),
                    done: () => {
                      ((_C.l0 = !1), (window.__ydtbAlbumRoomMatch = false), _C.transitionToScreen("main"));
                    },
                  })
              : _C.transitionToScreen("pack"),
          c1aPc ? _C.Xn() : ((_C.en = "btn"), _C.playSfxCue("tink", 0.5), (_C.en = null)),
          !0
        );
      }
      for (const n of _C.uiHitboxes.cards || [])
        if (e(n, 0) && n.has) return (_C.ciOpenCard(n.id, !!n.holo, { from: "albums", page: _C.Nn }), !0);
      if (_C.avCoverShut) return (_C.tf(1), !0);
      return e(_C.uiHitboxes.prev, 0) ? (_C.tf(-1), !0) : (e(_C.uiHitboxes.next, 0) && _C.tf(1), !0);
    }
    if (_C.currentScreen === "packOpen") {
      const n = _C.ye;
      if (n && n.phase === "clip") return (_C.Lg(!0), !0);
      if (n && n.phase === "wait") return (_C.dk(), !0);
      if (n && (n.phase === "sealed" || n.phase === "crack") && e(_C.uiHitboxes.packBox, 6))
        return (
          n.taps++,
          (n.phase = "crack"),
          (_C.dt += 1),
          _C.playSfxCue(n.taps >= n.need ? "crack" : "thunk", 0.4 + 0.15 * n.taps),
          n.taps >= n.need && _C.hp(),
          !0
        );
      if (n && (n.phase === "pick" || n.phase === "done")) {
        for (const l of _C.uiHitboxes.slots || [])
          if (e(l, 2)) {
            const o = n.cards[l.i];
            return (o.face ? _C.openCardZoom(o, { source: "packOpen" }) : _C.Qg(l.i), !0);
          }
      }
      return (e(_C.uiHitboxes.back, 0) && (_C.Yg(), (_C.en = "btn"), _C.playSfxCue("tink", 0.5), (_C.en = null)), !0);
    }
    return !1;
  }

_C.Us = [5, 10, 25];
const gp = ["cup", "ball", "santa", "bag", "hand"];
const Nk = { cup: 7, ball: 5, santa: 4, bag: 3, hand: 1 };
_C.Xs = { cup: 3, ball: 10, santa: 20, bag: 50, hand: 500 };
_C.gi = [];

(function () {
    for (const t of gp) for (let e = 0; e < Nk[t]; e++) _C.gi.push(t);
  })();

_C.Wn = [
      0,
      28,
      9,
      26,
      30,
      11,
      7,
      20,
      32,
      17,
      5,
      22,
      34,
      15,
      3,
      24,
      36,
      13,
      1,
      "00",
      27,
      10,
      25,
      29,
      12,
      8,
      19,
      31,
      18,
      6,
      21,
      33,
      16,
      4,
      23,
      35,
      14,
      2,
    ];
_C.lm = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);

let An = null;
_C.Bt = null;
_C.P = null;
_C.Xa = 0;
_C.Co = null;
let mp = Math.random;

function zs() {
    return mp();
  }

function Wk(t) {
    mp = _C.createSeededRng(t >>> 0 || 1);
  }

function XT() {
    mp = Math.random;
  }

function am() {
    return _C.currentScreen === "row" || _C.currentScreen === "slot" || _C.currentScreen === "plinko" || _C.currentScreen === "roulette" || _C.currentScreen === "gambleLab";
  }

const bp = 1e4;

_C.mn = !1;
_C.Dl = bp;
_C.Vt = { slot: [null, null, null], pocket: null, plinko: null };
_C.zo = null;

function Xr() {
    return _C.mn ? _C.Dl : _C.ht;
  }

function G0(t) {
    return "NEED " + _C.formatWorth(t - Xr());
  }

function ba() {
    return _C.currentScreen === "slot" || _C.currentScreen === "plinko" || _C.currentScreen === "roulette";
  }

function E2() {
    return (_C.currentScreen === "slot" || _C.currentScreen === "plinko") && _C.P && _C.P.phase === "aim";
  }

function R1(t) {
    return Xr() >= t;
  }

function im(t) {
    return !_C.P || (_C.P.phase !== "aim" && _C.P.phase !== "bet")
      ? !1
      : R1(t)
        ? ((_C.P.bet = t), _C.playSfxCue("tink", 0.5), !0)
        : (_C.Hl(G0(t)), _C.playSfxCue("thunk", 0.5), !1);
  }

function Hl(t, e) {
    _C.Co = { txt: t, t: performance.now(), ms: e || 2e3 };
  }

function wp(t) {
    return t <= 0 ? !0 : Xr() < t ? !1 : _C.mn ? ((_C.Dl -= t), !0) : ((_C.ht -= t), _C.scheduleEconomySave(), !0);
  }

function vp(t) {
    return (t > 0 && (_C.mn ? (_C.Dl += t) : ((_C.ht += t), _C.scheduleEconomySave())), Xr());
  }

function mi() {
    if (An) {
      try {
        (_C.uc.off(An, "collisionStart"), _C.uc.off(An, "beforeUpdate"));
      } catch {}
      try {
        _C.jt.clear(An.world, !1, !0);
      } catch {}
      An = null;
    }
    _C.Bt = null;
  }

function P2() {
    (_C.P && _C.P.escrow > 0 && !_C.P.paid && (_C.mn ? (_C.Dl += _C.P.escrow) : ((_C.ht += _C.P.escrow), _C.scheduleEconomySave()), (_C.P.escrow = 0)),
      _C.currentScreen === "roulette" && typeof _C.sr == "function" && _C.sr(),
      (_C.Jt = null),
      (_C.ir = null),
      typeof _C.$s == "function" && _C.$s(),
      _C.mi(),
      (_C.P = null),
      (_C.currentScreen = _C.mn ? "gambleLab" : _C.D1 === "rowsite" ? "rowsite" : _C.D1 ? "casino" : "row"),
      (_C.D1 = !1),
      (_C.Co = null),
      (_C.R.menu = _C.R.menu || []).push(_C.mn ? "lab game>lab" : "row game>row"));
  }

function rm() {
    if ((_C.mi(), (_C.P = null), _C.mn || _C.currentScreen === "gambleLab")) {
      _C.Dp();
      return;
    }
    ((_C.currentScreen = _C.Le || "main"), (_C.Le = null), (_C.Co = null), (_C.R.menu = _C.R.menu || []).push("row>main"));
  }

function sm() {
    _C.mi();
    const t = _C.cu.create();
    return (
      (t.gravity.y = 0),
      (t.gravity.scale = 0.001),
      (t.positionIterations = 8),
      (t.velocityIterations = 6),
      _C.uc.on(t, "beforeUpdate", () => {
        const e = _C.jt.allBodies(t.world);
        for (const n of e) n.isStatic || (n.force.y += n.mass * _C.fo);
      }),
      _C.uc.on(t, "collisionStart", (e) => _k(e)),
      (An = t),
      t
    );
  }

function Bl(t, e, n, l, o, i) {
    const c = _C.on.rectangle(t, e, n, l, {
      isStatic: !0,
      angle: o || 0,
      friction: 0.08,
      frictionStatic: 0.2,
      restitution: 0.35,
      label: i || "wall",
    });
    return (_C.jt.add(An.world, c), c);
  }

function cm(t, e, n) {
    n = n || _C.Et;
    const l = _C.on.circle(t, e, n, {
      density: _C.Vi,
      friction: 0.15,
      frictionStatic: 0.2,
      restitution: 0.45,
      frictionAir: 0.002,
      label: "rowBall",
    });
    return (_C.jt.add(An.world, l), (_C.Bt = l), l);
  }

function _k(t) {
    if (!(!_C.P || !_C.Bt))
      for (const e of t.pairs) {
        const n = e.bodyA,
          l = e.bodyB,
          o = n.label + "," + l.label;
        if (_C.currentScreen === "slot" && _C.P.phase === "falling" && o.indexOf("lever") >= 0) {
          um();
          return;
        }
      }
  }

function E1() {
    if ((_C.Xa++, _C.et)) {
      ((_C.et.tx == null || !isFinite(_C.et.tx)) && (_C.et.tx = isFinite(_C.et.x) ? _C.et.x : _C.Ms), isFinite(_C.et.x) || (_C.et.x = _C.et.tx));
      const t = (_C.al.left ? -1 : 0) + (_C.al.right ? 1 : 0);
      if (t && _C.E2()) {
        const n = (_C.P && _C.P.xmin) || 14,
          l = (_C.P && _C.P.xmax) || _C.S - 14;
        _C.et.tx = _C.at(_C.et.tx + t * 2.4, n, l);
      }
      const e = _C.et.x + (_C.et.tx - _C.et.x) * 0.25;
      ((_C.et.vx = e - _C.et.x), (_C.et.x = e));
    }
    (An && _C.P && (_C.P.phase === "falling" || _C.P.phase === "lever") && _C.cu.update(An, 1e3 / 60),
      _C.currentScreen === "slot" ? Uk() : _C.currentScreen === "plinko" ? jk() : _C.currentScreen === "roulette" && qk());
  }

function kp() {
    return _C.gi[(zs() * _C.gi.length) | 0];
  }

function O2() {
    return _C.mn && _C.Vt && _C.Vt.slot && _C.Vt.slot.every((t) => t) ? _C.Vt.slot.slice() : [kp(), kp(), kp()];
  }

function C2(t, e) {
    e = e || 1;
    const [n, l, o] = t;
    return n === l && l === o && _C.Xs[n]
      ? { mult: _C.Xs[n], pay: _C.Xs[n] * e, kind: n, txt: Yk(n, _C.Xs[n] * e) }
      : (n === "cup" ? 1 : 0) + (l === "cup" ? 1 : 0) + (o === "cup" ? 1 : 0) === 2
        ? { mult: 1, pay: e, kind: "twocup", txt: "TWO CUPS $" + e }
        : { mult: 0, pay: 0, kind: "none", txt: "NO WIN" };
  }

function Yk(t, e) {
    return (
      ({ cup: "3 CUPS", ball: "3 BALLS", santa: "3 SANTAS", bag: "3 BAGS", hand: "JACKPOT" }[t] || "WIN") + " $" + e
    );
  }

function fm() {
    const t = { cup: 0.35, ball: 0.25, santa: 0.2, bag: 0.15, hand: 0.05 };
    let e = 0;
    for (const n in _C.Xs) e += t[n] * t[n] * t[n] * _C.Xs[n];
    return ((e += 3 * t.cup * t.cup * (1 - t.cup)), e);
  }

function Gk(t) {
    let e = 0,
      n = 0,
      l = {};
    t = t || 1e6;
    for (let o = 0; o < t; o++) {
      e += 1;
      const i = _C.C2(_C.O2(), 1);
      ((n += i.pay), (l[i.kind] = (l[i.kind] || 0) + 1));
    }
    return { n: t, spent: e, paid: n, rtp: n / e, hits: l, exact: _C.fm() };
  }

function Sp() {
    ((_C.currentScreen = "slot"),
      _C.ensureAudioContext(),
      _C.mi(),
      (_C.P = {
        game: "slot",
        phase: "aim",
        bet: null,
        escrow: 0,
        paid: !0,
        reels: ["cup", "ball", "santa"],
        spin: null,
        leverA: 0,
        xmin: 96,
        xmax: 192,
        leverHit: !1,
        lab: !!_C.mn,
      }),
      (_C.et = { x: 144, tx: 144, vx: 0 }),
      (_C.Xa = 0),
      (_C.Co = null));
    const t = sm();
    (Bl(96, 248, 12, 200, 0, "chute"),
      Bl(192, 248, 12, 200, 0, "chute"),
      Bl(144, 362, 96, 12, -0.12, "lever"),
      Bl(144, 500, 280, 20, 0, "floor"),
      Bl(-10, 256, 20, 512, 0, "wall"),
      Bl(_C.S + 10, 256, 20, 512, 0, "wall"),
      (_C.R.menu = _C.R.menu || []).push("row>slot"));
  }

function P1() {
    return _C.currentScreen === "slot" ? Vk() : _C.currentScreen === "plinko" ? Ap() : !1;
  }

function Vk() {
    if (!_C.P || _C.P.game !== "slot" || _C.P.phase !== "aim") return !1;
    if (!_C.P.bet) return (_C.Hl("PICK A BET"), _C.playSfxCue("thunk", 0.5), !1);
    if (!R1(_C.P.bet)) return (_C.Hl(G0(_C.P.bet)), _C.playSfxCue("thunk", 0.5), !1);
    _C.Bt && (_C.jt.remove(An.world, _C.Bt), (_C.Bt = null));
    const t = _C.at(_C.et.x, _C.P.xmin, _C.P.xmax);
    return (
      cm(t, _C.Re + 2, _C.Et),
      _C.ot.setVelocity(_C.Bt, { x: 0, y: 0.2 }),
      (_C.P.phase = "falling"),
      (_C.P.leverHit = !1),
      (_C.P.paid = !0),
      (_C.P.escrow = 0),
      _C.playSfxCue("tink", 0.6),
      !0
    );
  }

function um() {
    if (!_C.P || _C.P.phase !== "falling" || _C.P.leverHit) return;
    if (
      ((_C.P.leverHit = !0), (_C.P.phase = "lever"), (_C.P.leverA = 0), _C.Bt && _C.ot.setVelocity(_C.Bt, { x: 0.4, y: 0.2 }), !wp(_C.P.bet))
    ) {
      ((_C.P.phase = "aim"), _C.Hl(G0(_C.P.bet)));
      return;
    }
    ((_C.P.escrow = _C.P.bet), (_C.P.paid = !1));
    const t = _C.O2();
    ((_C.P.pending = t),
      (_C.P.spin = { t: 0, from: [0, 1, 2].map(() => zs() * 20), to: t.map((e) => Kk(e)), done: !1 }),
      _C.playSfxCue("clink", 0.8));
  }

function Kk(t) {
    const e = [];
    for (let n = 0; n < _C.gi.length; n++) _C.gi[n] === t && e.push(n);
    return e[(zs() * e.length) | 0];
  }

function Uk() {
    !_C.P ||
      _C.P.game !== "slot" ||
      (_C.P.phase === "falling" &&
        (_C.Bt &&
          _C.Bt.position.y > 340 &&
          _C.Bt.position.x > 90 &&
          _C.Bt.position.x < 200 &&
          _C.Bt.position.y < 400 &&
          !_C.P.leverHit &&
          um(),
        _C.P.phase === "falling" &&
          _C.Bt &&
          _C.Bt.position.y > 490 &&
          (_C.jt.remove(An.world, _C.Bt), (_C.Bt = null), (_C.P.phase = "aim"), _C.Hl("MISS THE LEVER"))),
      _C.P.phase === "lever" && ((_C.P.leverA = Math.min(1, _C.P.leverA + 0.08)), _C.P.leverA >= 1 && (_C.P.phase = "spin")),
      _C.P.phase === "spin" && _C.P.spin && (_C.P.spin.t++, _C.P.spin.t >= 150 && _C.Mp()));
  }

function Mp() {
    if (!_C.P || _C.P.paid || !_C.P.pending) return;
    const t = _C.C2(_C.P.pending, _C.P.bet);
    ((_C.P.reels = _C.P.pending),
      (_C.P.spin.done = !0),
      t.pay > 0 ? (vp(t.pay), _C.playSfxCue("coin")) : _C.playSfxCue("thunk", 0.6),
      (_C.P.paid = !0),
      (_C.P.escrow = 0),
      (_C.P.result = t),
      (_C.P.phase = "result"),
      (_C.P.resultF = _C.Xa),
      _C.Hl(t.txt, 2200),
      (_C.R.slot = _C.R.slot || []).push({ bet: _C.P.bet, sym: _C.P.pending.slice(), pay: t.pay, worth: _C.ht, bank: _C.runBank }));
  }

function Xk(t) {
    if (!_C.P) return 0;
    const e = _C.gi.length;
    if (_C.P.spin && !_C.P.spin.done) {
      const n = _C.P.spin.t,
        l = t * 22,
        o = Math.max(0, n - l),
        i = o * 0.9 + _C.P.spin.from[t];
      if (n >= 120 + t * 10) {
        const c = Math.min(1, (n - (120 + t * 10)) / 30),
          s = c * c * (3 - 2 * c);
        return _C.P.spin.from[t] + (_C.P.spin.to[t] + e * 4 - _C.P.spin.from[t]) * s;
      }
      return i;
    }
    return _C.P.pending ? zk(_C.P.pending[t]) : t * 3;
  }

function zk(t) {
    for (let e = 0; e < _C.gi.length; e++) if (_C.gi[e] === t) return e;
    return 0;
  }

_C.St = {
    n: 9,
    pegR: 3.6,
    ballR: 6.6,
    gap: 24,
    rows: 14,
    topY: 128,
    slotY: 428,
    slotH: 30,
    muls: [1.1, 0.95, 0.6, 0.5, 0.35, 0.5, 0.6, 0.95, 1.1],
  };

function ef() {
    return (_C.S - (_C.St.n - 1) * _C.St.gap) / 2;
  }

function zT(t) {
    return ef() + t * _C.St.gap;
  }

function jT(t, e) {
    const n = _C.St.n - (t % 2 === 0 ? 0 : 1);
    return ef() + (t % 2 === 0 ? 0 : _C.St.gap / 2) + e * _C.St.gap;
  }

function $T(t) {
    return _C.St.n - (t % 2 === 0 ? 0 : 1);
  }

function nf() {
    ((_C.currentScreen = "plinko"), _C.ensureAudioContext(), _C.mi());
    const t = ef(),
      e = t - _C.St.gap / 2,
      n = t + (_C.St.n - 1) * _C.St.gap + _C.St.gap / 2,
      l = _C.S / 2,
      o = 15,
      i = 168,
      c = 100;
    ((_C.P = {
      game: "plinko",
      phase: "aim",
      bet: null,
      escrow: 0,
      paid: !0,
      xmin: t + _C.St.gap,
      xmax: t + (_C.St.n - 2) * _C.St.gap,
      land: null,
      pegs: [],
      mid: l,
      mouth: o,
      capY: i,
      pipeH: c,
      lab: !!_C.mn,
    }),
      (_C.et = { x: _C.S / 2, tx: _C.S / 2, vx: 0 }),
      (_C.Xa = 0),
      (_C.Co = null));
    const s = sm();
    function f(h, y, x, g) {
      const b = (h + x) / 2,
        m = (y + g) / 2,
        k = Math.hypot(x - h, g - y),
        v = Math.atan2(g - y, x - h);
      Bl(b, m, k, 12, v, "pfunnel");
    }
    (f(e - 8, _C.Re + 18, l - o, i - 4),
      f(n + 8, _C.Re + 18, l + o, i - 4),
      Bl((e + l - o) / 2, i, l - o - e, 12, 0, "pcap"),
      Bl((n + l + o) / 2, i, n - (l + o), 12, 0, "pcap"),
      Bl(l - o - 4, i + c / 2, 8, c, 0, "pshaft"),
      Bl(l + o + 4, i + c / 2, 8, c, 0, "pshaft"),
      Bl(e - 6, (i + c + _C.St.slotY) / 2, 12, _C.St.slotY - (i + c) + 80, 0, "pwall"),
      Bl(n + 6, (i + c + _C.St.slotY) / 2, 12, _C.St.slotY - (i + c) + 80, 0, "pwall"),
      Bl(_C.S / 2, _C.St.slotY + _C.St.slotH + 8, n - e + 40, 16, 0, "pfloor"));
    const u = { isStatic: !0, restitution: 0.34, friction: 0.08, frictionStatic: 0.1, label: "peg" },
      d = i + c + 8;
    for (let h = 0; h < 8; h++) {
      const y = d + h * 18,
        x = h % 2 === 0 ? _C.St.n : _C.St.n - 1,
        g = t + (h % 2 === 0 ? 0 : _C.St.gap / 2);
      for (let b = 0; b < x; b++) {
        const m = g + b * _C.St.gap;
        if (y >= _C.St.slotY - 12) continue;
        const k = _C.on.circle(m, y, _C.St.pegR, u);
        (_C.jt.add(s.world, k), _C.P.pegs.push({ x: m, y }));
      }
    }
    for (let h = 0; h <= _C.St.n; h++) Bl(e + h * _C.St.gap, _C.St.slotY + _C.St.slotH / 2, 4, _C.St.slotH, 0, "pdiv");
    (_C.R.menu = _C.R.menu || []).push("row>plinko");
  }

function Ap() {
    if (!_C.P || _C.P.game !== "plinko" || _C.P.phase !== "aim") return !1;
    if (!_C.P.bet) return (_C.Hl("PICK A BET"), _C.playSfxCue("thunk", 0.5), !1);
    if (!R1(_C.P.bet)) return (_C.Hl(G0(_C.P.bet)), _C.playSfxCue("thunk", 0.5), !1);
    if (!wp(_C.P.bet)) return (_C.Hl(G0(_C.P.bet)), !1);
    ((_C.P.escrow = _C.P.bet), (_C.P.paid = !1), _C.Bt && (_C.jt.remove(An.world, _C.Bt), (_C.Bt = null)));
    const t = _C.at(_C.et.x, _C.P.xmin, _C.P.xmax);
    return (
      cm(t, _C.Re + 4, _C.St.ballR),
      (_C.Bt.restitution = 0.45),
      (_C.Bt.friction = 0.1),
      (_C.Bt.frictionAir = 0.02),
      _C.ot.setVelocity(_C.Bt, { x: 0, y: 0.3 }),
      (_C.P.phase = "falling"),
      (_C.P.land = null),
      (_C.P.dropX = +t.toFixed(2)),
      _C.playSfxCue("tink", 0.6),
      !0
    );
  }

function O1(t) {
    const e = ef() - _C.St.gap / 2;
    let n = Math.floor((t - e) / _C.St.gap);
    return (n < 0 && (n = 0), n > _C.St.n - 1 && (n = _C.St.n - 1), n);
  }

function jk() {
    if (!(!_C.P || _C.P.game !== "plinko")) {
      if (_C.P.phase === "falling" && _C.Bt) {
        const t = _C.Bt,
          e = t.position.y,
          n = t.position.x;
        _C.P.capY != null &&
          e > _C.P.capY - 2 &&
          e < _C.P.capY + _C.P.pipeH &&
          Math.abs(n - _C.P.mid) < _C.P.mouth + 10 &&
          _C.ot.setVelocity(t, { x: t.velocity.x * 0.55, y: Math.min(t.velocity.y, 3) });
        const l = t.velocity.x,
          o = t.velocity.y,
          i = Math.abs(l) > 1.5 ? 1.5 / Math.abs(l) : 1,
          c = o > 3.4 ? 3.4 / o : 1;
        ((i !== 1 || c !== 1) && _C.ot.setVelocity(t, { x: l * i, y: o * c }),
          e >= _C.St.slotY - 2 &&
            ((Math.abs(t.velocity.y) < 0.35 && Math.abs(t.velocity.x) < 0.35) || e >= _C.St.slotY + _C.St.slotH - 2) &&
            Tp(O1(n)),
          e > 500 && Tp(O1(n)));
      }
      _C.P.phase === "result" &&
        _C.Xa - (_C.P.resultF || 0) > 90 &&
        (_C.Bt && An && (_C.jt.remove(An.world, _C.Bt), (_C.Bt = null)), (_C.P.phase = "aim"));
    }
  }

function Tp(t) {
    if (!_C.P || _C.P.paid) return;
    (_C.mn && _C.Vt && _C.Vt.plinko != null && (t = _C.Vt.plinko), (t = Math.max(0, Math.min(_C.St.n - 1, t | 0))));
    const e = _C.St.muls[t],
      l = Math.round(_C.P.bet * e * 100) / 100;
    (l > 0 && vp(l), (_C.P.paid = !0), (_C.P.escrow = 0), (_C.P.land = t), (_C.P.phase = "result"), (_C.P.resultF = _C.Xa));
    const o = (e >= 1, e + "X " + _C.De + of(l));
    (_C.Hl((e >= 1, "SLOT " + (t + 1) + " " + e + "X " + _C.De + of(l)), 2200),
      l > _C.P.bet ? _C.playSfxCue("coin") : l > 0 ? _C.playSfxCue("clink", 0.7) : _C.playSfxCue("thunk", 0.6),
      (_C.R.plinko = _C.R.plinko || []).push({ bet: _C.P.bet, x: _C.P.dropX, slot: t, mul: e, pay: l, worth: _C.ht, bank: _C.runBank }));
  }

function of(t) {
    return Number.isInteger(t) ? String(t) : t.toFixed(2).replace(/\.00$/, "");
  }

function dm(t, e) {
    const n = Array(_C.St.n).fill(0);
    e = e || 200;
    const l = _C.currentScreen,
      o = _C.P,
      i = _C.et && { x: _C.et.x, tx: _C.et.tx };
    (_C.currentScreen !== "plinko" || !An) && _C.nf();
    const c = _C.P.bet;
    _C.P.bet = 5;
    const s = _C.ht;
    ((_C.ht = 1e6), _C.scheduleEconomySave());
    for (let d = 0; d < e; d++) {
      if (
        (_C.Bt && An && (_C.jt.remove(An.world, _C.Bt), (_C.Bt = null)),
        (_C.P.phase = "aim"),
        (_C.P.paid = !0),
        (_C.P.escrow = 0),
        (_C.ht = 1e6),
        (_C.et.x = _C.et.tx = t),
        !Ap())
      )
        continue;
      let h = 0;
      for (; _C.P.phase === "falling" && h++ < 700;) _C.E1();
      (_C.P.land != null ? n[_C.P.land]++ : n[O1(_C.Bt ? _C.Bt.position.x : t)]++,
        _C.Bt && An && (_C.jt.remove(An.world, _C.Bt), (_C.Bt = null)),
        (_C.P.phase = "aim"),
        (_C.P.paid = !0),
        (_C.P.escrow = 0));
    }
    ((_C.ht = s), _C.scheduleEconomySave(), (_C.P.bet = c));
    const f = n.reduce((d, h) => d + h, 0) || 1,
      u = n.reduce((d, h, y) => d + h * _C.St.muls[y], 0) / f;
    return { x: t, n: f, counts: n, p: n.map((d) => d / f), ev: u };
  }

function $k(t) {
    (_C.currentScreen !== "plinko" || !An) && _C.nf();
    const e = _C.P.xmin,
      n = _C.P.xmax,
      l = [];
    for (let i = 0; i < 9; i++) l.push(e + (i * (n - e)) / 8);
    const o = l.map((i) => _C.dm(i, t || 80));
    return {
      muls: _C.St.muls.slice(),
      runs: o,
      min: Math.min(...o.map((i) => i.ev)),
      max: Math.max(...o.map((i) => i.ev)),
      avg: o.reduce((i, c) => i + c.ev, 0) / o.length,
    };
  }

function js(t) {
    return t === 0 || t === "00" || t === "0" ? "green" : _C.lm.has(+t) ? "red" : "black";
  }

function JT(t) {
    return t === "00" || t === "0" || t === 0 ? (t === "00" ? "00" : 0) : +t;
  }

function lf() {
    ((_C.currentScreen = "roulette"),
      _C.ensureAudioContext(),
      _C.mi(),
      (_C.P = {
        game: "roulette",
        phase: "bet",
        bet: 0,
        escrow: 0,
        paid: !0,
        chips: {},
        spin: null,
        result: null,
        ang: 0,
        lab: !!_C.mn,
      }),
      (_C.Xa = 0),
      (_C.Co = null),
      (Bm = !0),
      typeof Wm == "function" && Wm(),
      typeof _C.U0 == "function" && _C.U0(),
      (_C.R.menu = _C.R.menu || []).push("row>roulette"));
  }

function QT(t) {
    return t;
  }

function F2() {
    let t = 0;
    for (const e in (_C.P && _C.P.chips) || {}) t += _C.P.chips[e];
    return t;
  }

function zr(t) {
    if (!t) return null;
    t = typeof _C.Yp == "function" ? _C.Yp(t) : t;
    const e = typeof _C.Kp == "function" ? _C.Kp(t.x, t.y) : t.x,
      n = t.y;
    let l = null,
      o = 1e15;
    for (const i of _C.uiHitboxes.spots || []) {
      let c;
      if (
        (i.poly && i.poly.length
          ? (c = _C.Up(e, n, i.poly))
          : (c = e >= i.x && e <= i.x + i.w && n >= i.y && n <= i.y + i.h),
        c)
      ) {
        const s = i.w * i.h;
        s < o && ((o = s), (l = i));
      }
    }
    return l;
  }

function Rp(t, e) {
    const n = _C.Dt.z || 1,
      l = _C.Dt.cx || 0,
      o = _C.Dt.cy || 0;
    return { x: l + n * (t - l + (_C.Dt.x || 0)), y: o + n * (e - o + (_C.Dt.y || 0)) };
  }

function Ep(t) {
    const e = t.cy != null ? t.cy : t.y + t.h / 2,
      n = t.cx != null ? t.cx : t.x + t.w / 2;
    return { x: typeof _C.fr == "function" ? _C.fr(n, e) : n, y: e + (t.inside ? 0 : 3) };
  }

function hm(t) {
    if (!_C.P || !_C.P.chips || !t) return null;
    let e = null,
      n = _C.Hm;
    for (const l of _C.uiHitboxes.spots || []) {
      if (!_C.P.chips[l.key]) continue;
      const i = _C.Ep(l),
        c = _C.Rp(i.x, i.y),
        s = Math.hypot(t.x - c.x, t.y - c.y);
      s < n && ((n = s), (e = l));
    }
    return e;
  }

function jr() {
    (_C.wo && _C.wo.timer && clearTimeout(_C.wo.timer), (_C.wo = null));
  }

function Pp(t, e, n, l) {
    if (_C.Jt || !_C.P || !_C.P.chips || !_C.P.chips[t]) return !1;
    const o = _C.P.chips[t];
    return (
      delete _C.P.chips[t],
      (_C.Jt = { key: t, amt: o, x: e, y: n, id: l || null, hover: null, origin: t }),
      _C.nt && (_C.nt.skipTap = !0),
      _C.playSfxCue("tink", 0.4),
      !0
    );
  }

function pm(t, e) {
    if (!_C.P || _C.P.game !== "roulette" || _C.P.phase !== "bet" || _C.Jt) return null;
    _C.jr();
    const n = _C.hm(t);
    if (!n) return null;
    const l = { id: e || null, key: n.key, x0: t.x, y0: t.y, x: t.x, y: t.y, t: performance.now() };
    return (
      (l.timer = setTimeout(() => {
        _C.wo === l && !_C.Jt && _C.Pp(l.key, l.x, l.y, l.id);
      }, _C.Wp)),
      (_C.wo = l),
      { chipKey: n.key, id: l.id }
    );
  }

function I2() {
    if (!_C.nt || !_C.nt.rou || _C.Jt || !_C.P || _C.P.phase !== "bet" || !_C.nt.chipKey) return;
    if (Math.max(_C.nt.movedWorld || 0, 0) > _C._p) {
      _C.jr();
      return;
    }
    if (performance.now() - _C.nt.t < _C.Wp) return;
    const e = _C.nt.gLast || _C.nt.g;
    _C.Pp(_C.nt.chipKey, e.x, e.y, _C.nt.id);
  }

function ym(t, e) {
    if (
      (_C.wo &&
        (e == null || _C.wo.id == null || _C.wo.id === e) &&
        (Math.hypot(t.x - _C.wo.x0, t.y - _C.wo.y0) > _C._p ? _C.jr() : ((_C.wo.x = t.x), (_C.wo.y = t.y))),
      _C.Jt && (e == null || _C.Jt.id == null || _C.Jt.id === e))
    ) {
      ((_C.Jt.x = t.x), (_C.Jt.y = t.y));
      const n = _C.zr(t);
      _C.Jt.hover = n ? n.key : null;
    }
  }

function Op(t) {
    if ((_C.jr(), !_C.Jt)) return !1;
    const e = _C.zr(t);
    return (e ? ((_C.P.chips[e.key] = (_C.P.chips[e.key] || 0) + _C.Jt.amt), _C.playSfxCue("tink", 0.45)) : _C.playSfxCue("tink", 0.3), (_C.Jt = null), !0);
  }

function af() {
    if ((_C.jr(), !_C.Jt)) return;
    const t = _C.Jt.origin || _C.Jt.key;
    ((_C.P.chips[t] = (_C.P.chips[t] || 0) + _C.Jt.amt), (_C.Jt = null));
  }

function xm(t) {
    return !_C.P || _C.P.game !== "roulette" || _C.P.phase !== "bet"
      ? !1
      : R1(F2() + 5)
        ? ((_C.P.chips[t] = (_C.P.chips[t] || 0) + 5), _C.playSfxCue("tink", 0.45), !0)
        : (_C.Hl(G0(F2() + 5)), _C.playSfxCue("thunk", 0.5), !1);
  }

function gm() {
    !_C.P ||
      _C.P.phase !== "bet" ||
      (_C.Jt && ((_C.P.chips[_C.Jt.key] = (_C.P.chips[_C.Jt.key] || 0) + _C.Jt.amt), (_C.Jt = null)), (_C.P.chips = {}), _C.playSfxCue("tink", 0.4));
  }

function mm() {
    if (!_C.P || _C.P.phase !== "bet") return !1;
    const t = F2();
    if (t <= 0) return (_C.Hl("PLACE A BET"), _C.playSfxCue("thunk", 0.5), !1);
    if (!wp(t)) return (_C.Hl(G0(t)), !1);
    ((_C.P.escrow = t), (_C.P.paid = !1), (_C.P.phase = "spin"));
    const e = _C.Fp();
    return ((_C.P.spin = _C.Ip(e)), _C.playSfxCue("clink", 0.8), !0);
  }

function V0(t) {
    return ((t = Math.max(0, Math.min(1, t))), 1 - Math.pow(1 - t, 4));
  }

function Cp(t, e) {
    const n = _C.Wn.length,
      l = 6.283185307179586 / n;
    return -Math.PI / 2 + (t + 0.5) * l + (e || 0) - Math.PI / 2;
  }

function Fp() {
    if (_C.mn && _C.Vt && _C.Vt.pocket != null) {
      const t = _C.Vt.pocket,
        e = _C.Wn.findIndex((n) => n === t || String(n) === String(t));
      if (e >= 0) return e;
    }
    return (zs() * _C.Wn.length) | 0;
  }

function Ip(t) {
    const e = _C.Wn.length,
      n = 6.283185307179586,
      l = n / e;
    t = ((t % e) + e) % e;
    const o = _C.Wn[t],
      i = Math.PI / 2;
    let s = i - (-Math.PI / 2 + (t + 0.5) * l);
    const f = _C.P && isFinite(_C.P.ang) ? _C.P.ang : 0;
    for (; s > f - n * 6;) s -= n;
    const u = 0.82,
      d = (m) => f + (s - f) * _C.V0(m),
      y = ((m) => -Math.PI / 2 + (t + 0.5) * l + d(m))(u),
      x = -Math.PI / 2 + 0.5;
    let g = y - x;
    const b = n * 3.4;
    for (; g < b;) g += n;
    return {
      t: 0,
      idx: t,
      land: o,
      from: f,
      to: s,
      dropT: u,
      ballFrom: x,
      extra: g,
      pocket0: -Math.PI / 2 + (t + 0.5) * l,
      mark: i,
    };
  }

function bm(t, e) {
    e = e || 100;
    const n = !_C.P;
    n && (_C.P = { game: "roulette", phase: "spin", ang: 0, chips: {}, paid: !0 });
    const l = { spin: _C.P.spin, ang: _C.P.ang, phase: _C.P.phase };
    ((_C.P.spin = _C.Ip(t)), (_C.P.phase = "spin"), (_C.P.ang = _C.P.spin.from));
    const o = [];
    for (let pt = 0; pt <= _C.K0; pt++) {
      _C.P.spin.t = pt;
      const st = pt / _C.K0;
      _C.P.ang = _C.P.spin.from + (_C.P.spin.to - _C.P.spin.from) * _C.V0(st);
      const Mt = _C.Ym(0, 0, e);
      o.push({ x: Mt.x, y: Mt.y, ang: Mt.ang, rad: Mt.rad, t: st });
    }
    const i = [];
    for (let pt = 1; pt < o.length; pt++) i.push(Math.hypot(o[pt].x - o[pt - 1].x, o[pt].y - o[pt - 1].y));
    const c = i.reduce((pt, st) => pt + st, 0),
      s = c / i.length,
      f = Math.max.apply(null, i),
      u = i.indexOf(f) + 1,
      d = Math.round((_C.P.spin.dropT || 0.82) * _C.K0),
      h = i.slice(0, Math.max(1, d)),
      y = i.slice(d),
      x = Math.max.apply(null, h),
      g = y.length ? Math.max.apply(null, y) : 0,
      b = o[o.length - 1],
      m = 6.283185307179586 / _C.Wn.length,
      k = _C.P.spin.from + (_C.P.spin.to - _C.P.spin.from) * _C.V0(1);
    let v = 0,
      A = 1e9;
    for (let pt = 0; pt < _C.Wn.length; pt++) {
      let st = b.ang - (-Math.PI / 2 + (pt + 0.5) * m + k);
      for (; st > Math.PI;) st -= 6.283185307179586;
      for (; st < -Math.PI;) st += 6.283185307179586;
      Math.abs(st) < A && ((A = Math.abs(st)), (v = pt));
    }
    const T = _C.P.spin.land,
      C = T === "00" ? "n:00" : "n:" + T,
      H = _C.ar(T, { [C]: 1 });
    let I = 0;
    for (let pt = 1; pt < y.length; pt++) y[pt] > s * 5 && y[pt] > x * 0.8 && I++;
    let D = Math.atan2(b.y, b.x) - Math.PI / 2;
    for (; D > Math.PI;) D -= 6.283185307179586;
    for (; D < -Math.PI;) D += 6.283185307179586;
    const W = b.y > 0 && Math.abs(D) < m * 0.6;
    let q = _C.Cp(v, k);
    for (; q > Math.PI;) q -= 6.283185307179586;
    for (; q < -Math.PI;) q += 6.283185307179586;
    const it = Math.abs(q) < 0.25,
      rt = {
        idx: _C.P.spin.idx,
        land: T,
        seated: _C.Wn[v],
        seatedIdx: v,
        angErr: +A.toFixed(5),
        match: _C.Wn[v] === T || String(_C.Wn[v]) === String(T),
        pay: H.pay,
        avg: +s.toFixed(4),
        max: +f.toFixed(4),
        maxI: u,
        ratio: +(s ? f / s : 0).toFixed(3),
        earlyMax: +x.toFixed(4),
        lateMax: +g.toFixed(4),
        lateJump: I,
        dropF: d,
        endRad: +b.rad.toFixed(3),
        atBottom: W,
        bottomErr: +D.toFixed(4),
        numRot: +q.toFixed(4),
        upright: it,
        smooth: g <= x * 1.15 && I === 0 && (s ? f / s : 0) < 8 && W && it,
      };
    return ((_C.P.spin = l.spin), (_C.P.ang = l.ang), (_C.P.phase = l.phase), n && (_C.P = null), rt);
  }

function Jk(t) {
    t = t || 200;
    const e = [0, 19, 37, 9, 28],
      n = [];
    for (const u of e) u >= 0 && u < 38 && n.push(u);
    for (; n.length < t;) n.push((zs() * 38) | 0);
    const l = n.map((u) => _C.bm(u, 100)),
      o = l.filter((u) => !u.smooth || !u.match || u.pay !== 36 || !u.atBottom || !u.upright),
      i = Math.max.apply(
        null,
        l.map((u) => u.max),
      ),
      c = l.reduce((u, d) => u + d.avg, 0) / l.length,
      s = Math.max.apply(
        null,
        l.map((u) => u.ratio),
      ),
      f = e.map((u) => {
        const d = l.find((h) => h.idx === u);
        return (
          d && {
            idx: u,
            land: d.land,
            seated: d.seated,
            match: d.match,
            smooth: d.smooth,
            atBottom: d.atBottom,
            upright: d.upright,
          }
        );
      });
    return {
      n: l.length,
      fail: o.length,
      max: +i.toFixed(4),
      avg: +c.toFixed(4),
      ratio: +s.toFixed(3),
      ok: o.length === 0,
      forced: f,
      sample: o.slice(0, 5),
    };
  }

function Qk(t) {
    t = t || 1e5;
    const e = _C.Vt && _C.Vt.pocket,
      n = _C.mn;
    ((_C.mn = !1), _C.Vt && (_C.Vt.pocket = null));
    const l = Array(_C.Wn.length).fill(0);
    let o = 0,
      i = 0,
      c = 0,
      s = 0,
      f = 0,
      u = 0;
    for (let I = 0; I < t; I++) {
      const D = _C.Fp();
      l[D]++;
      const W = _C.Wn[D];
      ((o += 1),
        (i += _C.ar(W, { red: 1 }).pay),
        (c += _C.ar(W, { black: 1 }).pay),
        (s += _C.ar(W, { even: 1 }).pay),
        (f += _C.ar(W, { d1: 1 }).pay),
        (u += _C.ar(W, { "n:17": 1 }).pay));
    }
    ((_C.mn = n), _C.Vt && (_C.Vt.pocket = e));
    const d = t / _C.Wn.length;
    let h = 0,
      y = 0,
      x = t,
      g = 0;
    for (const I of l) {
      const D = I - d;
      ((h += (D * D) / d), (y = Math.max(y, Math.abs(D))), (x = Math.min(x, I)), (g = Math.max(g, I)));
    }
    const b = (I) => 1 - I / o,
      m = 2 / 38,
      k = b(i),
      v = b(c),
      A = b(s),
      T = b(f),
      C = b(u),
      H = (I, D) => Math.abs(I - m) < (D || 0.01);
    return {
      n: t,
      expected: d,
      chi2: +h.toFixed(2),
      df: 37,
      maxDev: +y.toFixed(1),
      relDev: +(y / d).toFixed(4),
      minC: x,
      maxC: g,
      edgeRed: +k.toFixed(5),
      edgeBlack: +v.toFixed(5),
      edgeEven: +A.toFixed(5),
      edgeD1: +T.toFixed(5),
      edge17: +C.toFixed(5),
      expectEdge: +m.toFixed(5),
      uniform: h < 70 && y / d < 0.08,
      edgeOk: H(k) && H(v) && H(A) && H(T, 0.015),
    };
  }

function qk() {
    if ((typeof I2 == "function" && I2(), !_C.P || _C.P.game !== "roulette" || _C.P.phase !== "spin" || !_C.P.spin)) return;
    _C.P.spin.t++;
    const t = Math.min(1, _C.P.spin.t / _C.K0),
      e = _C.V0(t);
    ((_C.P.ang = _C.P.spin.from + (_C.P.spin.to - _C.P.spin.from) * e), t >= 1 && _C.Lp());
  }

function wm(t) {
    if (!t) return null;
    if (t === "bsk") return [0, "00", 1, 2, 3];
    const e = t.indexOf(":");
    if (e < 0) return null;
    const n = t.slice(0, e),
      l = t.slice(e + 1);
    return n === "n" || n === "s" || n === "st" || n === "c" || n === "sx"
      ? l.split("-").map((o) => (o === "00" ? "00" : +o))
      : null;
  }

function Zk(t, e) {
    const n = t === "00" ? "00" : +t == 0 ? 0 : +t;
    if (e === "n:" + n || e === "n:" + t) return { odds: 35 };
    const l = _C.wm(e);
    if (l && (e.startsWith("s:") || e.startsWith("st:") || e.startsWith("c:") || e.startsWith("sx:") || e === "bsk")) {
      if (!l.some((c) => (c === "00" ? n === "00" : c === n))) return null;
      if (e.startsWith("s:")) return { odds: 17 };
      if (e.startsWith("st:")) return { odds: 11 };
      if (e.startsWith("c:")) return { odds: 8 };
      if (e.startsWith("sx:")) return { odds: 5 };
      if (e === "bsk") return { odds: 6 };
    }
    if (n === 0 || n === "00") return null;
    const o = +n;
    return e === "red" && _C.js(o) === "red"
      ? { odds: 1 }
      : e === "black" && _C.js(o) === "black"
        ? { odds: 1 }
        : e === "odd" && o % 2 === 1
          ? { odds: 1 }
          : e === "even" && o % 2 === 0
            ? { odds: 1 }
            : e === "lo" && o >= 1 && o <= 18
              ? { odds: 1 }
              : e === "hi" && o >= 19 && o <= 36
                ? { odds: 1 }
                : e === "d1" && o >= 1 && o <= 12
                  ? { odds: 2 }
                  : e === "d2" && o >= 13 && o <= 24
                    ? { odds: 2 }
                    : e === "d3" && o >= 25 && o <= 36
                      ? { odds: 2 }
                      : e === "c1" && o % 3 === 1
                        ? { odds: 2 }
                        : e === "c2" && o % 3 === 2
                          ? { odds: 2 }
                          : e === "c3" && o % 3 === 0
                            ? { odds: 2 }
                            : null;
  }

function ar(t, e) {
    let n = 0,
      l = 0;
    const o = [];
    for (const i in e) {
      const c = e[i];
      l += c;
      const s = Zk(t, i);
      s && ((n += c * (s.odds + 1)), o.push(i));
    }
    return { pay: n, stake: l, won: o, land: t };
  }

function Lp() {
    if (!_C.P || _C.P.paid || !_C.P.spin) return;
    const t = _C.ar(_C.P.spin.land, _C.P.chips);
    (t.pay > 0 ? (vp(t.pay), _C.playSfxCue("coin")) : _C.playSfxCue("thunk", 0.6),
      (_C.P.paid = !0),
      (_C.P.escrow = 0),
      (_C.P.result = t),
      (_C.P.phase = "result"),
      (_C.P.resultF = _C.Xa));
    const e = t.pay > 0 ? "WIN " + _C.De + of(t.pay) : "NO WIN",
      n = _C.P.spin.land === "00" ? "00" : String(_C.P.spin.land);
    (_C.Hl(n + " " + _C.js(_C.P.spin.land).toUpperCase() + " " + e, 2400),
      (_C.R.roulette = _C.R.roulette || []).push({
        land: _C.P.spin.land,
        stake: t.stake,
        pay: t.pay,
        worth: _C.ht,
        bank: _C.runBank,
        chips: { ..._C.P.chips },
      }));
  }

function vm(t) {
    !_C.P ||
      _C.P.game !== "roulette" ||
      (_C.P.phase === "result" &&
        (t || _C.Xa - (_C.P.resultF || 0) > 150) &&
        ((_C.P.phase = "bet"), (_C.P.chips = {}), (_C.P.spin = null), (_C.P.result = null)));
  }

function tS(t) {
    t = t || 1e5;
    const e = [
        "n:17",
        "red",
        "black",
        "odd",
        "even",
        "lo",
        "hi",
        "d1",
        "d2",
        "d3",
        "c1",
        "c2",
        "c3",
        "n:0",
        "n:00",
        "s:17-18",
        "s:17-20",
        "st:16-17-18",
        "c:16-17-19-20",
        "sx:13-14-15-16-17-18",
        "s:0-00",
        "s:0-1",
        "s:00-3",
        "bsk",
      ],
      n = {};
    for (const l of e) {
      let o = 0,
        i = 0;
      for (let c = 0; c < t; c++) {
        const s = _C.Wn[(zs() * _C.Wn.length) | 0];
        o += 1;
        const f = _C.ar(s, { [l]: 1 });
        i += f.pay;
      }
      n[l] = { n: t, spent: o, paid: i, rtp: i / o, edge: 1 - i / o };
    }
    return n;
  }

function C1(t) {
    for (const n in _C.uiHitboxes) {
      const l = _C.uiHitboxes[n];
      if (!(!l || l.x == null) && t.x >= l.x - 1 && t.x <= l.x + l.w + 1 && t.y >= l.y - 1 && t.y <= l.y + l.h + 1)
        return l;
    }
    return null;
  }

function eS(t) {
    const e = (n, l) => n && t.x >= n.x - l && t.x <= n.x + n.w + l && t.y >= n.y - l && t.y <= n.y + n.h + l;
    if (_C.currentScreen === "gambleLab") {
      if (e(_C.uiHitboxes.back, 0)) {
        (_C.Dp(), (_C.en = "btn"), _C.playSfxCue("tink", 0.5), (_C.en = null));
        return;
      }
      if (e(_C.uiHitboxes.labReset, 0)) {
        (_C.Am(), _C.playSfxCue("tink", 0.5));
        return;
      }
      if (e(_C.uiHitboxes.slot, 0)) {
        (_C.Sp(), _C.playSfxCue("clink", 0.8));
        return;
      }
      if (e(_C.uiHitboxes.plinko, 0)) {
        (_C.nf(), _C.playSfxCue("clink", 0.8));
        return;
      }
      if (e(_C.uiHitboxes.roulette, 0)) {
        (_C.lf(), _C.playSfxCue("clink", 0.8));
        return;
      }
      for (let n = 0; n < 3; n++)
        if (e(_C.uiHitboxes["labSlot" + n], 0)) {
          (_C.Tm(n), _C.playSfxCue("tink", 0.35));
          return;
        }
      if (e(_C.uiHitboxes.labPkL, 0)) {
        (_C.Hp(-1), _C.playSfxCue("tink", 0.35));
        return;
      }
      if (e(_C.uiHitboxes.labPkR, 0) || e(_C.uiHitboxes.labPkC, 0)) {
        (_C.Hp(1), _C.playSfxCue("tink", 0.35));
        return;
      }
      if (e(_C.uiHitboxes.labPnL, 0)) {
        (_C.Bp(-1), _C.playSfxCue("tink", 0.35));
        return;
      }
      if (e(_C.uiHitboxes.labPnR, 0) || e(_C.uiHitboxes.labPnC, 0)) {
        (_C.Bp(1), _C.playSfxCue("tink", 0.35));
        return;
      }
      if (e(_C.uiHitboxes.labForceClear, 0)) {
        (_C.Rm(), _C.playSfxCue("tink", 0.4));
        return;
      }
      if (e(_C.uiHitboxes.labAutoS, 0)) {
        (_C.Em(100), _C.playSfxCue("clink", 0.6));
        return;
      }
      if (e(_C.uiHitboxes.labAutoP, 0)) {
        (_C.Om(100), _C.playSfxCue("clink", 0.6));
        return;
      }
      if (e(_C.uiHitboxes.labAutoR, 0)) {
        (_C.Pm(100), _C.playSfxCue("clink", 0.6));
        return;
      }
      return;
    }
    if (e(_C.uiHitboxes.zoomReset, 0)) {
      (_C.$s(), _C.playSfxCue("tink", 0.4));
      return;
    }
    if (_C.currentScreen === "row") {
      if (e(_C.uiHitboxes.back, 0)) {
        (_C.rm(), (_C.en = "btn"), _C.playSfxCue("tink", 0.5), (_C.en = null));
        return;
      }
      if (e(_C.uiHitboxes.slot, 0) || e(_C.uiHitboxes.plinko, 0)) {
        _C.pk();
        return;
      }
      if (e(_C.uiHitboxes.roulette, 0)) {
        (_C.lf(), _C.playSfxCue("clink", 0.8));
        return;
      }
      return;
    }
    if (e(_C.uiHitboxes.back, 0)) {
      (_C.P &&
        (_C.P.phase === "spin" || _C.P.phase === "falling" || _C.P.phase === "lever") &&
        _C.P.escrow > 0 &&
        !_C.P.paid &&
        (_C.currentScreen === "slot" && _C.P.pending
          ? _C.Mp()
          : _C.currentScreen === "plinko" && _C.Bt
            ? Tp(O1(_C.Bt.position.x))
            : _C.currentScreen === "roulette" && _C.P.spin && _C.Lp()),
        _C.P2(),
        _C.playSfxCue("tink", 0.5));
      return;
    }
    if (_C.currentScreen === "roulette" && _C.P) {
      if (_C.P.phase === "result") {
        vm(_C.Xa - (_C.P.resultF || 0) > 150);
        return;
      }
      if (_C.P.phase === "bet") {
        if (e(_C.uiHitboxes.spin, 0)) {
          _C.mm();
          return;
        }
        if (e(_C.uiHitboxes.clear, 0)) {
          _C.gm();
          return;
        }
        const n = typeof _C.zr == "function" ? _C.zr(t) : null;
        if (n) {
          _C.xm(n.key);
          return;
        }
      }
      return;
    }
    if ((_C.currentScreen === "slot" || _C.currentScreen === "plinko") && _C.P) {
      _C.P.phase === "result" &&
        _C.Xa - (_C.P.resultF || 0) > 40 &&
        (_C.Bt && An && (_C.jt.remove(An.world, _C.Bt), (_C.Bt = null)), (_C.P.phase = "aim"));
      for (const n of _C.Us) {
        const l = _C.uiHitboxes["b" + n];
        if (e(l, 0)) {
          _C.im(n);
          return;
        }
      }
      if (_C.E2() && !_C.C1(t)) {
        _C.P1();
        return;
      }
    }
  }

function km(t, e, n, l, o, i) {
    for (let c = 0; c < o.length; c++) {
      const s = o[c];
      if (s === "." || s === " ") continue;
      const f = t[s];
      f && ((_C.ctx2d.fillStyle = f), _C.ctx2d.fillRect(e + (c % i) * l, n + ((c / i) | 0) * l, l, l));
    }
  }

function nS(t, e, n, l) {
    (_C.ctx2d.save(),
      _C.ctx2d.translate(Math.round(e * 2) / 2, Math.round(n * 2) / 2),
      t === "cup"
        ? ((_C.ctx2d.fillStyle = "rgb(196,120,48)"),
          _C.ctx2d.fillRect(-5 * l, -3 * l, 10 * l, 9 * l),
          (_C.ctx2d.fillStyle = "rgb(232,170,80)"),
          _C.ctx2d.fillRect(-4 * l, -2 * l, 8 * l, 7 * l),
          (_C.ctx2d.fillStyle = "rgb(40,24,10)"),
          _C.ctx2d.fillRect(-3 * l, -1 * l, 6 * l, 3 * l),
          (_C.ctx2d.fillStyle = "rgb(196,120,48)"),
          _C.ctx2d.fillRect(5 * l, -1 * l, 3 * l, 5 * l),
          _C.ctx2d.fillRect(6 * l, 0, 2 * l, 3 * l))
        : t === "ball"
          ? _C.j.ball
            ? ((_C.ctx2d.imageSmoothingEnabled = !1), _C.ctx2d.drawImage(_C.j.ball, -6 * l, -6 * l, 12 * l, 12 * l))
            : ((_C.ctx2d.fillStyle = "rgb(180,190,200)"), _C.ctx2d.beginPath(), _C.ctx2d.arc(0, 0, 6 * l, 0, 6.28), _C.ctx2d.fill())
          : t === "santa"
            ? km(
                {
                  R: "rgb(200,32,36)",
                  W: "rgb(245,245,245)",
                  P: "rgb(232,180,140)",
                  Y: "rgb(246,214,120)",
                  K: "rgb(40,24,20)",
                  B: "rgb(20,20,24)",
                },
                -7 * l,
                -8 * l,
                l,
                "....WWW.........WWWWW........RRRRWW......RRRRRRW......RRRRRRW......WPPPPPW......WWPPPWW.....WWWWWWWWW....W.WWWWW.W.......KKK.........RBBBR........RRRRR.....",
                13,
              )
            : t === "bag"
              ? ((_C.ctx2d.fillStyle = "rgb(196,150,48)"),
                _C.ctx2d.fillRect(-5 * l, -2 * l, 10 * l, 9 * l),
                (_C.ctx2d.fillStyle = "rgb(246,214,120)"),
                _C.ctx2d.fillRect(-3 * l, -5 * l, 6 * l, 4 * l),
                _C.ctx2d.fillRect(-2 * l, -6 * l, 4 * l, 2 * l),
                (_C.ctx2d.fillStyle = "rgb(80,48,12)"),
                _C.drawPixelText("$", 0, -1, Math.max(1.5, l * 1.2), "rgb(80,48,12)", 1))
              : t === "hand" &&
                km(
                  { W: "rgb(230,230,224)", G: "rgb(160,160,150)", K: "rgb(40,40,36)" },
                  -6 * l,
                  -8 * l,
                  l,
                  "..W.W.W.W....W.W.W.W...WWWWWWWWW..WGGGGGGGW..WGGGGGGGW..WGGGGGGGW...WWWWWWW....WWWWWWW.....WWWWW......WWWWW.......WWW....",
                  11,
                ),
      _C.ctx2d.restore());
  }

function L2(t) {
    const e = _C.mn ? "TEST BANK" : "YOUR WORTH",
      n = " " + _C.formatWorth(Xr()),
      l = _C.wt(e, 1.5, "S") + _C.wt(n, 2, "T"),
      o = _C.S / 2 - l / 2;
    (_C.an(e, o, t + 3, 1.5, _C.tt, 1, "S"), _C.an(n, o + _C.wt(e, 1.5, "S"), t, 2, _C.Bn, 1, "T"));
  }

function rf() {
    if (!_C.Co) return;
    const t = performance.now() - _C.Co.t;
    if (t > _C.Co.ms + 400) {
      _C.Co = null;
      return;
    }
    const e = t < _C.Co.ms ? 1 : Math.max(0, 1 - (t - _C.Co.ms) / 400);
    _C.drawPixelText(_C.Co.txt, _C.S / 2, _C.X - 36, 2, _C.jn, e);
  }

function Sm(t) {
    if (!_C.et) return;
    const e = Math.round((_C.et.x - _C.Ms) * 2) / 2,
      n = t ? _C.j.hand_open : _C.j.hand_held;
    n && _C.ctx2d.drawImage(n, 168 / 2 + e, 0, n.width / 2, n.height / 2);
  }

function Mm(t) {
    const i = _C.S / 2 - 113;
    _C.Us.forEach((c, s) => {
      const f = i + s * 78,
        u = R1(c) && _C.P && (_C.P.phase === "aim" || _C.P.phase === "bet" || _C.P.phase === "result"),
        d = _C.P && _C.P.bet === c;
      ((_C.ctx2d.fillStyle = "rgba(0,0,0,0.55)"),
        _C.ctx2d.fillRect(f + 2, t + 3, 70, 26),
        (_C.ctx2d.fillStyle = u ? (d ? "rgba(60,42,10,0.96)" : "rgba(28,22,10,0.95)") : "rgba(16,18,24,0.92)"),
        _C.ctx2d.fillRect(f, t, 70, 26),
        (_C.ctx2d.fillStyle = u ? "rgb(236,190,90)" : "rgba(160,170,180,0.45)"),
        _C.ctx2d.fillRect(f, t, 70, 1),
        _C.ctx2d.fillRect(f, t + 26 - 1, 70, 1),
        _C.ctx2d.fillRect(f, t, 1, 26),
        _C.ctx2d.fillRect(f + 70 - 1, t, 1, 26),
        _C.drawPixelText(
          _C.formatWorth(c),
          f + 70 / 2,
          t + 26 / 2 - 6,
          2,
          u ? (d ? "rgb(255,230,140)" : "rgb(246,214,120)") : "rgb(140,148,156)",
          1,
        ),
        (_C.uiHitboxes["b" + c] = { x: f, y: t, w: 70, h: 26 }));
    });
  }

function D2() {
    ((_C.K = null),
      typeof _C.sr == "function" && _C.sr(),
      _C.mi(),
      (_C.P = null),
      (_C.Co = null),
      (_C.mn = !0),
      isFinite(_C.Dl) || (_C.Dl = bp),
      (_C.currentScreen = "gambleLab"),
      (_C.zo = _C.zo || null),
      (_C.R.menu = _C.R.menu || []).push("dev gamble lab"));
  }

function Dp() {
    if (_C.currentScreen === "slot" || _C.currentScreen === "plinko" || _C.currentScreen === "roulette") {
      const t = _C.mn;
      ((_C.mn = !0), _C.P2(), (_C.mn = t));
    }
    (_C.mi(), (_C.P = null), (_C.Co = null), (_C.mn = !1), typeof _C.sr == "function" && _C.sr(), (_C.currentScreen = "main"));
  }

function Am() {
    return ((_C.Dl = bp), _C.Dl);
  }

function oS(t, e, n) {
    return ((_C.Vt.slot = [t || null, e || null, n || null]), _C.Vt.slot.slice());
  }

function Tm(t) {
    const e = [null].concat(gp),
      n = _C.Vt.slot[t],
      l = Math.max(0, e.indexOf(n));
    return ((_C.Vt.slot[t] = e[(l + 1) % e.length]), _C.Vt.slot.slice());
  }

function lS(t) {
    return ((_C.Vt.pocket = t ?? null), _C.Vt.pocket);
  }

function Hp(t) {
    const e = _C.Wn;
    if (_C.Vt.pocket == null) return ((_C.Vt.pocket = e[t > 0 ? 0 : e.length - 1]), _C.Vt.pocket);
    const n = e.findIndex((l) => l === _C.Vt.pocket || String(l) === String(_C.Vt.pocket));
    return ((_C.Vt.pocket = e[(n + (t || 1) + e.length * 8) % e.length]), _C.Vt.pocket);
  }

function aS(t) {
    return ((_C.Vt.plinko = t == null || t < 0 ? null : Math.max(0, Math.min(_C.St.n - 1, t | 0))), _C.Vt.plinko);
  }

function Bp(t) {
    if (_C.Vt.plinko == null) return ((_C.Vt.plinko = t > 0 ? 0 : _C.St.n - 1), _C.Vt.plinko);
    const e = _C.Vt.plinko + (t || 1);
    return ((_C.Vt.plinko = e < 0 || e >= _C.St.n ? null : e), _C.Vt.plinko);
  }

function Rm() {
    return ((_C.Vt = { slot: [null, null, null], pocket: null, plinko: null }), _C.Vt);
  }

function Em(t) {
    t = t || 100;
    let e = 0,
      n = 0,
      l = {};
    const o = 5;
    for (let i = 0; i < t; i++) {
      e += o;
      const c = _C.C2(_C.O2(), o);
      ((n += c.pay), (l[c.kind] = (l[c.kind] || 0) + 1));
    }
    return ((_C.zo = { game: "slot", n: t, spent: e, paid: n, rtp: n / e, hits: l }), _C.zo);
  }

function Pm(t) {
    t = t || 100;
    let e = 0,
      n = 0;
    const l = _C.Vt.pocket != null ? "n:" + (_C.Vt.pocket === "00" ? "00" : _C.Vt.pocket) : "red";
    for (let o = 0; o < t; o++) {
      let i;
      _C.mn && _C.Vt.pocket != null
        ? ((i = _C.Wn.findIndex((f) => f === _C.Vt.pocket || String(f) === String(_C.Vt.pocket))),
          i < 0 && (i = (zs() * _C.Wn.length) | 0))
        : (i = (zs() * _C.Wn.length) | 0);
      const c = _C.Wn[i];
      e += 5;
      const s = _C.ar(c, { [l]: 5 });
      n += s.pay;
    }
    return ((_C.zo = { game: "roulette", n: t, spent: e, paid: n, rtp: n / e, key: l }), _C.zo);
  }

function Om(t) {
    if (((t = t || 100), _C.Vt.plinko != null)) {
      const u = _C.St.muls[_C.Vt.plinko],
        d = 5 * t,
        h = Math.round(5 * u * t * 100) / 100;
      return ((_C.zo = { game: "plinko", n: t, spent: d, paid: h, rtp: h / d, forced: !0, slot: _C.Vt.plinko }), _C.zo);
    }
    const e = _C.currentScreen === "plinko",
      n = _C.Dl,
      l = _C.mn,
      o = _C.currentScreen;
    ((_C.mn = !0), (_C.Dl = 1e9), e || _C.nf(), (_C.P.bet = 5));
    let i = 0,
      c = 0,
      s = Array(_C.St.n).fill(0);
    const f = (_C.et && _C.et.x) || _C.S / 2;
    for (let u = 0; u < t; u++) {
      if (
        (_C.Bt && An && (_C.jt.remove(An.world, _C.Bt), (_C.Bt = null)),
        (_C.P.phase = "aim"),
        (_C.P.paid = !0),
        (_C.P.escrow = 0),
        (_C.Dl = 1e9),
        (_C.et.x = _C.et.tx = f),
        !Ap())
      )
        continue;
      let d = 0;
      for (; _C.P.phase === "falling" && d++ < 700;) _C.E1();
      const h = _C.P.land != null ? _C.P.land : O1(_C.Bt ? _C.Bt.position.x : f);
      ((s[h] = (s[h] || 0) + 1),
        (i += 5),
        (c += Math.round(5 * _C.St.muls[h] * 100) / 100),
        _C.Bt && An && (_C.jt.remove(An.world, _C.Bt), (_C.Bt = null)),
        (_C.P.phase = "aim"),
        (_C.P.paid = !0),
        (_C.P.escrow = 0));
    }
    return (
      (_C.Dl = n),
      (_C.mn = l),
      e || (_C.mi(), (_C.P = null), (_C.currentScreen = o || "gambleLab")),
      (_C.zo = { game: "plinko", n: t, spent: i, paid: c, rtp: i ? c / i : 0, counts: s }),
      _C.zo
    );
  }

function iS() {
    let t = {};
    try {
      t = {
        bank: localStorage.getItem(_C._s),
        held: localStorage.getItem(_C.x2),
        col: localStorage.getItem(_C.y1),
        open: localStorage.getItem(_C.g2),
      };
    } catch {
      t = {};
    }
    return { worth: _C.ht, labBank: _C.Dl, ls: t };
  }

function Cm() {
    (_C.drawPixelText("GAMBLE LAB", _C.S / 2, 8, 2.5, _C.We, 1), _C.drawPixelText("TEST ONLY - DOES NOT SAVE", _C.S / 2, 26, 1.5, _C.jn, 1));
    const t = "TEST BANK " + _C.formatWorth(_C.Dl);
    (_C.drawPixelText(t, _C.S / 2 - 36, 46, 1.5, _C.Bn, 1),
      _C.drawUiButton(198, 42, 74, 20, "RESET", "labReset", !0),
      _C.drawUiButton(_C.S / 2 - 100, 70, 200, 30, "SLOT MACHINE", "slot", !0),
      _C.drawUiButton(_C.S / 2 - 100, 104, 200, 30, "PLINKO", "plinko", !0),
      _C.drawUiButton(_C.S / 2 - 100, 138, 200, 30, "ROULETTE", "roulette", !0),
      _C.drawPixelText("FORCE SLOTS", _C.S / 2, 176, 1.5, _C.he, 1));
    const e = ["ANY"].concat(gp.map((i) => i.toUpperCase())),
      n = 84;
    for (let i = 0; i < 3; i++) {
      const c = 18 + i * (n + 8),
        s = _C.Vt.slot[i],
        f = s ? s.toUpperCase() : "ANY";
      _C.drawUiButton(c, 190, n, 24, f, "labSlot" + i, !0);
    }
    const l = _C.Vt.pocket == null ? "ANY" : String(_C.Vt.pocket) + " " + (_C.js(_C.Vt.pocket) || "").toUpperCase();
    (_C.drawPixelText("FORCE WHEEL", 74, 228, 1.5, _C.he, 1),
      _C.drawPixelText(l, _C.S / 2, 228, 1.5, _C.jn, 1),
      _C.drawUiButton(16, 242, 50, 22, "<", "labPkL", !0),
      _C.drawUiButton(222, 242, 50, 22, ">", "labPkR", !0),
      _C.drawUiButton(80, 242, 128, 22, l, "labPkC", !0));
    const o = _C.Vt.plinko == null ? "ANY" : "SLOT " + (_C.Vt.plinko + 1) + " " + _C.St.muls[_C.Vt.plinko] + "X";
    if (
      (_C.drawPixelText("FORCE PLINKO", _C.S / 2, 272, 1.5, _C.he, 1),
      _C.drawUiButton(16, 286, 50, 22, "<", "labPnL", !0),
      _C.drawUiButton(222, 286, 50, 22, ">", "labPnR", !0),
      _C.drawUiButton(80, 286, 128, 22, o, "labPnC", !0),
      _C.drawUiButton(16, 318, 80, 22, "CLEAR", "labForceClear", !0),
      _C.drawUiButton(104, 318, 168, 22, "AUTO SLOTS x100", "labAutoS", !0),
      _C.drawUiButton(16, 346, 124, 22, "AUTO PLINKO x100", "labAutoP", !0),
      _C.drawUiButton(148, 346, 124, 22, "AUTO WHEEL x100", "labAutoR", !0),
      _C.zo)
    ) {
      const i = _C.zo,
        c = Math.round((i.rtp || 0) * 1e3) / 10;
      _C.drawPixelText(
        (i.game || "").toUpperCase() + " x" + i.n + "  RTP " + c + "%" + (i.forced ? "  FORCED" : ""),
        _C.S / 2,
        376,
        1.5,
        _C.jn,
        1,
      );
    }
    _C.drawUiButton(_C.S / 2 - 70, 430, 140, 36, "BACK", "back", !0);
  }

function Np() {
    (_C.drawPixelText("GAMBLERS ROW", _C.S / 2, 36, 3, _C.We, 1),
      L2(70),
      _C.drawPixelText("BETS USE YOUR WORTH ONLY", _C.S / 2, 94, 1.5, _C.he, 1),
      _C.zg(_C.S / 2 - 100, 140, 200, 44, "SLOT MACHINE", "slot"),
      _C.zg(_C.S / 2 - 100, 200, 200, 44, "PLINKO", "plinko"),
      _C.drawUiButton(_C.S / 2 - 100, 260, 200, 44, "ROULETTE", "roulette", !0),
      _C.drawUiButton(_C.S / 2 - 70, 430, 140, 36, "BACK", "back", !0),
      rf());
  }

function rS() {
    (_C.drawPixelText("SLOT MACHINE", _C.S / 2, 22, 2.5, _C.We, 1), L2(42), Mm(62));
    const t = 70,
      e = 198,
      n = 148,
      l = 230;
    ((_C.ctx2d.fillStyle = "rgba(0,0,0,0.55)"),
      _C.ctx2d.fillRect(t + 3, e + 4, n, l),
      (_C.ctx2d.fillStyle = "rgb(36,22,16)"),
      _C.ctx2d.fillRect(t, e, n, l),
      (_C.ctx2d.fillStyle = "rgb(196,140,48)"),
      _C.ctx2d.fillRect(t, e, n, 3),
      _C.ctx2d.fillRect(t, e + l - 3, n, 3),
      _C.ctx2d.fillRect(t, e, 3, l),
      _C.ctx2d.fillRect(t + n - 3, e, 3, l),
      (_C.ctx2d.fillStyle = "rgb(28,30,34)"),
      _C.ctx2d.fillRect(100, 148, 88, 52),
      (_C.ctx2d.fillStyle = "rgb(80,86,92)"),
      _C.ctx2d.fillRect(100, 148, 88, 3),
      _C.ctx2d.fillRect(100, 148, 3, 52),
      _C.ctx2d.fillRect(185, 148, 3, 52),
      _C.drawPixelText("CHUTE", _C.S / 2, 154, 1.5, _C.he, 1));
    const o = 36,
      i = 52,
      c = 86,
      s = 220,
      f = 8;
    for (let d = 0; d < 3; d++) {
      const h = c + d * (o + f);
      ((_C.ctx2d.fillStyle = "rgb(10,10,12)"),
        _C.ctx2d.fillRect(h, s, o, i),
        _C.ctx2d.save(),
        _C.ctx2d.beginPath(),
        _C.ctx2d.rect(h + 2, s + 2, o - 4, i - 4),
        _C.ctx2d.clip());
      const y = Xk(d),
        x = _C.gi.length,
        g = ((y % x) + x) % x;
      for (let b = -1; b <= 2; b++) {
        const m = (((Math.floor(g) + b) % x) + x) % x,
          k = s + i / 2 + (b - (g - Math.floor(g))) * 28;
        nS(_C.gi[m], h + o / 2, k, 1.1);
      }
      (_C.ctx2d.restore(),
        (_C.ctx2d.fillStyle = "rgb(236,190,90)"),
        _C.ctx2d.fillRect(h, s, o, 1),
        _C.ctx2d.fillRect(h, s + i - 1, o, 1),
        _C.ctx2d.fillRect(h, s, 1, i),
        _C.ctx2d.fillRect(h + o - 1, s, 1, i));
    }
    const u = (_C.P && _C.P.leverA) || 0;
    if (
      (_C.ctx2d.save(),
      _C.ctx2d.translate(200, 362),
      _C.ctx2d.rotate(-0.12 + u * 0.7),
      (_C.ctx2d.fillStyle = "rgb(160,50,50)"),
      _C.ctx2d.fillRect(0, -5, 42, 10),
      (_C.ctx2d.fillStyle = "rgb(200,60,60)"),
      _C.ctx2d.beginPath(),
      _C.ctx2d.arc(44, 0, 8, 0, 6.28),
      _C.ctx2d.fill(),
      _C.ctx2d.restore(),
      _C.Bt)
    ) {
      const d = _C.Bt.position;
      _C.j.ball
        ? ((_C.ctx2d.imageSmoothingEnabled = !1), _C.ctx2d.drawImage(_C.j.ball, d.x - _C.Et, d.y - _C.Et, _C.Et * 2, _C.Et * 2))
        : ((_C.ctx2d.fillStyle = "rgb(180,190,200)"), _C.ctx2d.beginPath(), _C.ctx2d.arc(d.x, d.y, _C.Et, 0, 6.28), _C.ctx2d.fill());
    }
    (Sm(_C.P && _C.P.phase !== "aim"),
      _C.P && _C.P.phase === "aim" && _C.drawPixelText(_C.P.bet ? "AIM AND DROP INTO THE CHUTE" : "PICK A BET FIRST", _C.S / 2, 448, 1.5, _C.he, 1),
      _C.drawUiButton(_C.S / 2 - 70, 470, 140, 28, "BACK", "back", !0),
      rf());
  }

function sS() {
    (_C.drawPixelText("PLINKO", _C.S / 2, 22, 2.5, _C.We, 1), L2(42), Mm(62));
    const t = ef() - _C.St.gap / 2,
      e = ef() + (_C.St.n - 1) * _C.St.gap + _C.St.gap / 2;
    if (
      ((_C.ctx2d.fillStyle = "rgb(24,20,18)"),
      _C.ctx2d.fillRect(t - 12, _C.St.topY - 16, e - t + 24, _C.St.slotY + _C.St.slotH - (_C.St.topY - 16) + 12),
      (_C.ctx2d.fillStyle = "rgb(196,140,48)"),
      _C.ctx2d.fillRect(t - 12, _C.St.topY - 16, e - t + 24, 2),
      (_C.ctx2d.fillStyle = "rgb(220,200,140)"),
      _C.P && _C.P.pegs)
    )
      for (const n of _C.P.pegs) (_C.ctx2d.beginPath(), _C.ctx2d.arc(n.x, n.y, _C.St.pegR, 0, 6.28), _C.ctx2d.fill());
    for (let n = 0; n < _C.St.n; n++) {
      const l = t + n * _C.St.gap,
        o = _C.P && _C.P.land === n;
      ((_C.ctx2d.fillStyle = o ? "rgb(70,50,16)" : "rgb(16,14,12)"),
        _C.ctx2d.fillRect(l + 1, _C.St.slotY, _C.St.gap - 2, _C.St.slotH),
        (_C.ctx2d.fillStyle = "rgb(236,190,90)"),
        _C.ctx2d.fillRect(l, _C.St.slotY, 1, _C.St.slotH));
      const i = _C.St.muls[n],
        c = (i >= 1, i + "X");
      _C.drawPixelText(c, l + _C.St.gap / 2, _C.St.slotY + (n % 2 ? 17 : 5), 1.5, o ? "#C9F6FF" : _C.tt, 1, "S", 2 * _C.St.gap - 6);
    }
    ((_C.ctx2d.fillStyle = "rgb(236,190,90)"),
      _C.ctx2d.fillRect(e, _C.St.slotY, 1, _C.St.slotH),
      _C.Bt &&
        ((_C.ctx2d.fillStyle = "rgb(200,208,216)"),
        _C.ctx2d.beginPath(),
        _C.ctx2d.arc(_C.Bt.position.x, _C.Bt.position.y, _C.St.ballR, 0, 6.28),
        _C.ctx2d.fill(),
        (_C.ctx2d.fillStyle = "rgb(255,255,255)"),
        _C.ctx2d.beginPath(),
        _C.ctx2d.arc(_C.Bt.position.x - 2, _C.Bt.position.y - 2, 2, 0, 6.28),
        _C.ctx2d.fill()),
      Sm(_C.P && _C.P.phase !== "aim"),
      _C.P &&
        _C.P.phase === "aim" &&
        _C.drawPixelText(_C.P.bet ? "AIM AND DROP" : "PICK A BET FIRST", _C.S / 2, _C.St.slotY + _C.St.slotH + 14, 1.5, _C.he, 1),
      _C.drawUiButton(_C.S / 2 - 70, 470, 140, 28, "BACK", "back", !0),
      rf());
  }

const cS = 576;
const fS = 320;
_C.uS = {
      gx0: 320 / 2752,
      gx1: 2492 / 2752,
      gy0: 156 / 1536,
      gy1: 816 / 1536,
      z00: [140 / 2752, 156 / 1536, 312 / 2752, 486 / 1536],
      z0: [140 / 2752, 486 / 1536, 312 / 2752, 816 / 1536],
      cx0: 2504 / 2752,
      cx1: 2708 / 2752,
      dy0: 828 / 1536,
      dy1: 1012 / 1536,
      ey0: 1020 / 1536,
      ey1: 1204 / 1536,
      wcx: 0.5,
      wcy: 0.3936,
      rx0: 0.4032,
      ry0: 0.3164,
      rx1: 0.2419,
      ry1: 0.1921,
      cu0: 20 / 496,
      cv0: 20 / 531,
      cu1: 476 / 496,
      cv1: 448 / 531,
    };
_C.Fm = "rgb(176,26,28)";
_C.Im = "rgb(10,10,12)";
_C.sf = "rgb(28,122,36)";
_C.Lm = "rgb(248,208,48)";
_C.Dm = 0.08;
_C.K0 = 300;
_C.Wp = 300;
_C._p = 10;
_C.Hm = 28;
_C.cf = 1;
_C.H2 = 2.5;

let Bm = !1;
_C.Jt = null;
_C.wo = null;
_C.ir = null;
_C.Dt = { z: 1, x: 0, y: 0, cx: 0, cy: 0 };
_C.tl = new Map();
_C.za = null;

function $s() {
    ((_C.Dt.z = 1), (_C.Dt.x = 0), (_C.Dt.y = 0), (_C.za = null));
  }

function qT() {
    return _C.currentScreen === "roulette" && _C.P && _C.P.phase === "bet" && !_C.rr() && typeof _C.ja == "function" && _C.ja();
  }

function B2(t, e) {
    const n = _C.Dt.z || 1,
      l = _C.Dt.cx || 0,
      o = _C.Dt.cy || 0;
    return { x: l + (t - l) / n - (_C.Dt.x || 0), y: o + (e - o) / n - (_C.Dt.y || 0) };
  }

function Yp(t) {
    if (!t) return t;
    if ((_C.Dt.z || 1) === 1 && !_C.Dt.x && !_C.Dt.y) return { x: t.x, y: t.y };
    const e = _C.B2(t.x, t.y);
    return { x: e.x, y: e.y };
  }

function Gp() {
    ((_C.Dt.z = Math.max(1, Math.min(_C.H2, _C.Dt.z || 1))), _C.Dt.z <= 1.001 && ((_C.Dt.z = 1), (_C.Dt.x = 0), (_C.Dt.y = 0)));
  }

function Nm() {
    const t = [..._C.tl.values()];
    if (t.length < 2) return;
    const e = { x: (t[0].x + t[1].x) / 2, y: (t[0].y + t[1].y) / 2 };
    ((_C.za = { d: Math.max(8, Math.hypot(t[0].x - t[1].x, t[0].y - t[1].y)), z: _C.Dt.z || 1, mid: e, world: _C.B2(e.x, e.y) }),
      _C.Jt && _C.af());
  }

function dS() {
    const t = [..._C.tl.values()];
    if (t.length < 2 || !_C.za) return;
    const e = { x: (t[0].x + t[1].x) / 2, y: (t[0].y + t[1].y) / 2 },
      n = Math.max(8, Math.hypot(t[0].x - t[1].x, t[0].y - t[1].y)),
      l = Math.max(1, Math.min(_C.H2, _C.za.z * (n / _C.za.d))),
      o = _C.za.world,
      i = _C.Dt.cx || 0,
      c = _C.Dt.cy || 0;
    ((_C.Dt.z = l), (_C.Dt.x = (e.x - i) / l - (o.x - i)), (_C.Dt.y = (e.y - c) / l - (o.y - c)), _C.Gp());
  }

function hS(t, e, n) {
    const l = _C.Dt.cx || 0,
      o = _C.Dt.cy || 0,
      i = _C.B2(e, n);
    return (
      (_C.Dt.z = Math.max(1, Math.min(_C.H2, (_C.Dt.z || 1) * t))),
      (_C.Dt.x = (e - l) / _C.Dt.z - (i.x - l)),
      (_C.Dt.y = (n - o) / _C.Dt.z - (i.y - o)),
      _C.Gp(),
      { z: _C.Dt.z, x: _C.Dt.x, y: _C.Dt.y }
    );
  }

function pS(t, e) {
    const n = _C.Dt.z || 1;
    return n <= 1 ? _C.Dt : ((_C.Dt.x += t / n), (_C.Dt.y += e / n), { z: _C.Dt.z, x: _C.Dt.x, y: _C.Dt.y });
  }

function yS() {
    _C.ctx2d.imageSmoothingEnabled = !1;
  }

function xS() {
    if (!_C.v0) return;
    const t = Math.min(innerWidth / _C.S, innerHeight / _C.X);
    ((_C.v0.style.width = _C.S * t + "px"), (_C.v0.style.height = _C.X * t + "px"));
  }

function Vp(t, e) {
    const _lk = window.__aptBackLock;
    let _bw = _lk ? _lk.w : t * 2,
      _bh = _lk ? _lk.h : e * 2;
    if (!_lk && typeof _C.currentScreen !== "undefined" && (_C.currentScreen === "albums" || _C.currentScreen === "albumView") && t === _C.fu && e === _C.uu) {
      const _cv = document.getElementById("c");
      let _cssH = 0;
      try {
        const _r = _cv.getBoundingClientRect();
        _cssH = _r.height;
      } catch (_) {}
      if (!(_cssH > 0)) _cssH = Math.min(innerHeight || e, innerWidth || t);
      const _dpr = Math.min(window.devicePixelRatio || 1, 3);
      let _h = Math.round(_cssH * _dpr);
      _h = Math.max(e * 2, _h);
      _h = Math.min(e * 4, _h);
      _bh = _h;
      _bw = Math.round((_h * t) / e);
    }
    const n = !(_C.S === t && _C.X === e && _C.It.width === _bw && _C.It.height === _bh);
    return (n && ((_C.S = t), (_C.X = e), (_C.It.width = _bw), (_C.It.height = _bh), yS()), xS(), n);
  }

function ja() {
    return _C.currentScreen === "roulette" && innerWidth > innerHeight;
  }

function rr() {
    return _C.currentScreen === "roulette" && _C.P && (_C.P.phase === "spin" || _C.P.phase === "result");
  }

function U0() {
    _C.currentScreen === "roulette" && (_C.ja() || (_C.rr() && innerWidth > innerHeight)) ? Vp(cS, fS) : Vp(_C.fu, _C.uu);
  }

function Wm() {
    try {
      const t = document.documentElement,
        e = t.requestFullscreen || t.webkitRequestFullscreen || t.mozRequestFullScreen || t.msRequestFullscreen;
      if (e) {
        const n = e.call(t);
        n && n.catch && n.catch(() => {});
      }
      if (screen.orientation && screen.orientation.lock) {
        const n = screen.orientation.lock("landscape");
        n && n.catch && n.catch(() => {});
      }
    } catch {}
  }

function sr() {
    ((Bm = !1),
      typeof _C.$s == "function" && _C.$s(),
      (_C.tl = new Map()),
      (_C.za = null),
      typeof _C.jr == "function" && _C.jr(),
      _C.Jt && typeof _C.af == "function" && _C.af());
    try {
      const t = document,
        e = t.fullscreenElement || t.webkitFullscreenElement || t.mozFullScreenElement || t.msFullscreenElement,
        n = t.exitFullscreen || t.webkitExitFullscreen || t.mozCancelFullScreen || t.msExitFullscreen;
      if (e && n) {
        const l = n.call(t);
        l && l.catch && l.catch(() => {});
      }
      screen.orientation && screen.orientation.unlock && screen.orientation.unlock();
    } catch {}
    Vp(_C.fu, _C.uu);
  }

function cr(t, e, n) {
    return t + (e - t) * n;
  }

function gS(t, e, n, l, o, i, c, s) {
    return { x: t + o * n, y: e + i * l, w: (c - o) * n, h: (s - i) * l };
  }

function N2(t) {
    const e = _C.ir;
    if (!e || !e.bh) return 1;
    const n = Math.max(0, Math.min(1, (t - e.by) / e.bh));
    return _C.cf + (1 - _C.cf) * n;
  }

function fr(t, e) {
    const n = _C.ir;
    if (!n) return t;
    const l = n.bx + n.bw / 2;
    return l + (t - l) * N2(e);
  }

function Kp(t, e) {
    const n = _C.ir;
    if (!n) return t;
    const l = N2(e);
    if (!l) return t;
    const o = n.bx + n.bw / 2;
    return o + (t - o) / l;
  }

function bi(t, e) {
    const n = e.map((l) => (l === "00" ? "00" : String(l)));
    return (
      n.sort((l, o) => {
        const i = l === "00" ? 0.5 : +l,
          c = o === "00" ? 0.5 : +o;
        return i - c;
      }),
      t + n.join("-")
    );
  }

function mS(t, e, n, l, o) {
    if (((_C.ctx2d.imageSmoothingEnabled = !1), (_C.cf || 1) >= 0.999)) {
      _C.ctx2d.drawImage(t, e, n, l, o);
      return;
    }
    const i = Math.max(28, Math.min(72, o | 0)),
      c = t.height / i,
      s = o / i;
    for (let f = 0; f < i; f++) {
      const u = n + f * s,
        d = N2(u + s * 0.5),
        h = l * d,
        y = e + (l - h) / 2;
      _C.ctx2d.drawImage(t, 0, f * c, t.width, c + 0.7, y, u, h, s + 0.6);
    }
  }

function W2(t, e, n, l, o) {
    o = o || 0;
    const i = 0.27;
    return [
      { x: t + n - o, y: e + o },
      { x: t + n - o, y: e + l - o },
      { x: t + n * i + o, y: e + l - o },
      { x: t + n * -0.07 + o, y: e + l / 2 },
      { x: t + n * i + o, y: e + o },
    ];
  }
})();
