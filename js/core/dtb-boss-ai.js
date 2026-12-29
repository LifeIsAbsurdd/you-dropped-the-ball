// DTB Boss AI, procedural boss art (generateBossArt), boss HUD (drawBossHud) & boss entity render (drawBossEntity)
(function () {
  "use strict";
  const _C = (window._YDTB_CORE = window._YDTB_CORE || {});

  _C.Lw = Lw;
  _C.Bw = Bw;
  _C.m5 = m5;
  _C.Wf = Wf;
  _C.Xd = Xd;
  _C.y0 = y0;
  _C.drawBossEntity = drawBossEntity;
  _C.drawBossHud = drawBossHud;
  _C.S5 = S5;
  _C.generateBossArt = generateBossArt;

function Lw() {
    if (!_C.E || _C.E.dead || _C.E.lost) return;
    ((_C.E.turn = "boss"), (_C.E.turnF = _C.simFrame), (_C.E.awaitBoss = !1));
    const t = _C.ni.mouth.slice();
    for (let e = t.length - 1; e > 0; e--) {
      const n = (_C.Bf() * (e + 1)) | 0,
        [l, o] = [t[e], t[n]];
      ((t[e] = o), (t[n] = l));
    }
    ((_C.E.wave = { launched: 0, next: 1e9, ready: null, cam: "down", mouth: t }),
      (_C.Cl = !1),
      (_C.rn = !0),
      (_C.Ol = _C.simFrame),
      (_C.dropState = "aim"));
  }

function Dw() {
    !_C.E ||
      _C.E.dead ||
      _C.E.lost ||
      ((_C.E.turn = "drop"),
      (_C.E.turnF = _C.simFrame),
      (_C.E.wave = null),
      (_C.E.tel = -1),
      (_C.E.next = 1e9),
      (_C.rn = !1),
      (_C.Cl = !1),
      _C.ballsLeft > 0 || _C.Me.length ? ((_C.dropState = "aim"), _C._r()) : (_C.dropState = "wait"));
  }

function Hw(t) {
    const e = _C.E.wave;
    if (e) {
      if (e.cam === "down") {
        if (_C.vt < _C.wn() - 12) return;
        e.ready == null && ((e.ready = t), (e.next = t + 12));
      }
      if (e.launched < _C.ni.count && t >= e.next) {
        const n = _C.ni.speeds[e.launched],
          l = _C.E.hx + (e.mouth[e.launched % e.mouth.length] || 0),
          o = _C.E.hy - _C.pe.hr - 6;
        (_C.E.goo.push({
          x: l,
          y: o,
          vx: 0,
          vy: -_C.ni.rise,
          r: _C.pe.gooR,
          f: t,
          home: !1,
          ascent: !0,
          rise: _C.ni.rise,
          arrive: _C.ni.arrive,
          spd: n,
          turn: _C.ni.home,
        }),
          e.launched++,
          (e.next = t + _C.ni.stagger),
          _C.E.shots++,
          (_C.E.fireF = t),
          _C.playSfxCue("pop", 0.8),
          e.launched === 1 && (e.cam = "up"));
        for (let i = 0; i < 8; i++)
          _C.At.push({
            t: "fizz",
            x: l + (_C._() * 2 - 1) * 8,
            y: o,
            vx: (_C._() * 2 - 1) * 0.8,
            vy: -_C._() * 1.5,
            life: 30,
            max: 30,
          });
      }
      e.launched >= _C.ni.count && !_C.E.goo.length && Dw();
    }
  }

function Bw() {
    if (!_C.E) return;
    const t = _C.simFrame;
    for (const n of _C.E.t)
      n.dead ||
        n.bodies.forEach((l, o) => {
          const i = _C.Vd(n, o, t);
          _C.ot.setPosition(l, { x: i.x, y: i.y });
        });
    if (_C.E.intro) {
      _C.Iw();
      return;
    }
    if (_C.E.dead) {
      const n = t - _C.E.deadF;
      if (((_C.rn = !0), (_C.Ol = t), (_C.vt += (_C.wn() - _C.vt) * 0.08), n < 150 && n % 5 === 0)) {
        const l = _C.E.hx + (_C._() * 2 - 1) * 120,
          o = _C.E.hy - _C._() * 170;
        for (let i = 0; i < 12; i++) {
          const c = _C._() * 6.28;
          _C.At.push({
            t: i % 3 ? "spark" : "coin",
            x: l,
            y: o,
            vx: Math.cos(c) * (1 + _C._() * 2),
            vy: Math.sin(c) * (1 + _C._() * 2) - 1,
            life: 40 + _C._() * 30,
            max: 70,
          });
        }
        (_C.Ha(l, o, 6), (_C.me = Math.max(_C.me, 4)), n % 20 === 0 && _C.playSfxCue("pop", 0.7));
      }
      ((n === 40 || n === 90 || n === 140) && (_C.E.flashF = t), n === _C.pe.winF && !_C.K && (_C.K = { kind: "bosswin", f: t }));
      return;
    }
    if (_C.E.lost || _C.K) return;
    if (!(_C.dropState === "wait" && _C.ballsLeft <= 0 && !_C.Me.length && !_C.Pa())) _C.E.outF = null;
    else if ((_C.E.outF == null && (_C.E.outF = t), !_C.He)) {
      if (_C.runBank < _C.Fw()) {
        _C.Nf("broke");
        return;
      }
      if (t - _C.E.outF >= _C.pe.idle) {
        _C.K = { kind: "bossidle", f: t };
        return;
      }
    }
    if (_C.mo()) _C.E.turn === "boss" && Hw(t);
    else if (_C.yc()) Nw(t);
    else {
      const n = _C.bs() ? _C.x5.period : _C.pe.period,
        l = _C.bs() ? _C.x5.tel : _C.pe.tel;
      if ((_C.E.tel < 0 && t >= _C.E.next && (_C.E.tel = t), _C.E.tel >= 0 && t - _C.E.tel >= l * 60)) {
        ((_C.E.tel = -1), (_C.E.fireF = t), _C.E.shots++, (_C.E.next = t + Math.round(60 * (n[0] + _C.Bf() * (n[1] - n[0])))));
        const o = _C.pe.gooG,
          i = _C.E.hy - _C.pe.hr - 6,
          c = i - _C.Re + 30,
          s = -Math.sqrt(2 * o * c),
          f = i - _C.Re,
          u = (-s - Math.sqrt(Math.max(0, s * s - 2 * o * f))) / o,
          d = ((_C.et.x - _C.E.hx) / u) * (0.92 + _C.Bf() * 0.16);
        (_C.E.goo.push({ x: _C.E.hx, y: i, vx: d, vy: s, r: _C.pe.gooR, f: t }), _C.playSfxCue("pop", 0.8));
        for (let h = 0; h < 8; h++)
          _C.At.push({
            t: "fizz",
            x: _C.E.hx + (_C._() * 2 - 1) * 8,
            y: i,
            vx: (_C._() * 2 - 1) * 0.8,
            vy: -_C._() * 1.5,
            life: 30,
            max: 30,
          });
      }
    }
    for (const n of _C.E.goo)
      if (
        (t % 2 === 0 &&
          _C.At.push({ t: "fizz", x: n.x + (_C._() * 2 - 1) * 3, y: n.y + n.r * 0.6, vx: 0, vy: 0.3, life: 18, max: 18 }),
        _C.m5(n, t),
        _C.E.lost)
      )
        return;
    _C.E.goo = _C.E.goo.filter((n) => !n.dead);
  }

function Ud(t) {
    _C.ig();
    const e = [
      [0, 0],
      [0, -t.r],
      [0, t.r],
      [-t.r, 0],
      [t.r, 0],
      [-t.r * 0.71, -t.r * 0.71],
      [t.r * 0.71, -t.r * 0.71],
      [-t.r * 0.71, t.r * 0.71],
      [t.r * 0.71, t.r * 0.71],
    ];
    for (const [n, l] of e) {
      const o = _C.yl(t.x + n, t.y + l);
      if (o) return o;
    }
    return null;
  }

function Nw(t) {
    if (
      (_C.E.tel < 0 && t >= _C.E.next && ((_C.E.tel = t), (_C.E.sweepDir = _C.Bf() < 0.5 ? -1 : 1)), _C.E.tel >= 0 && t - _C.E.tel >= _C.xc.tel)
    ) {
      ((_C.E.tel = -1), (_C.E.fireF = t), _C.E.shots++, (_C.E.next = t + _C.xc.period));
      const e = _C.E.sweepDir || 1,
        n = e < 0 ? _C.S + 14 : -14,
        l = _C.Re,
        o = _C.xc.n;
      for (let i = 0; i < o; i++) {
        const c = l + (i - (o - 1) / 2) * _C.xc.spread;
        _C.E.goo.push({ x: n, y: c, vx: e * _C.xc.spd, vy: 0, r: _C.pe.gooR, f: t, home: !1, sweep: !0, spd: _C.xc.spd });
      }
      _C.playSfxCue("pop", 0.8);
      for (let i = 0; i < 8; i++)
        _C.At.push({
          t: "fizz",
          x: n,
          y: l + (_C._() * 2 - 1) * 12,
          vx: e * (0.4 + _C._()),
          vy: (_C._() * 2 - 1) * 0.8,
          life: 30,
          max: 30,
        });
    }
  }

function m5(t, e) {
    if (t.ascent) {
      if (((t.y -= t.rise || 18), t.y <= (t.arrive || 380))) {
        ((t.ascent = !1), (t.home = !0));
        const l = t.spd || 3,
          o = Math.atan2(_C.Re - t.y, _C.et.x - t.x);
        ((t.vx = Math.cos(o) * l), (t.vy = Math.sin(o) * l));
      }
      _C.Wf(t);
      return;
    }
    if (t.sweep) {
      if (((t.x += t.vx), t.x < -40 || t.x > _C.S + 40)) {
        t.dead = !0;
        return;
      }
      if (_C.Wf(t)) return;
      const l = typeof Ud == "function" ? Ud(t) : null;
      if (l) {
        b5(t, l);
        return;
      }
      if (_C.E && Math.abs(t.x - _C.et.x) < 18 && t.y > _C.Re - 28 && t.y < _C.Re + 16) {
        if (
          ((t.dead = !0),
          _C.E.handHP--,
          _C.E.handHits++,
          (_C.E.handHitF = e),
          (_C.me = Math.max(_C.me, 8)),
          _C.de.push({ txt: "HIT!", x: _C.et.x, y: _C.Re + _C.Hf, f: e }),
          _C.playSfxCue("shatter", 0.6),
          _C.Ot.vib && navigator.vibrate)
        )
          try {
            navigator.vibrate(80);
          } catch {}
        _C.E.handHP <= 0 && _C.Nf("hits");
      }
      return;
    }
    if (t.home) {
      const l = Math.atan2(_C.Re - t.y, _C.et.x - t.x),
        o = Math.atan2(t.vy, t.vx);
      let i = l - o;
      for (; i > Math.PI;) i -= Math.PI * 2;
      for (; i < -Math.PI;) i += Math.PI * 2;
      const c = o + Math.max(-(t.turn || 0.032), Math.min(t.turn || 0.032, i)),
        s = t.spd || Math.hypot(t.vx, t.vy) || 3;
      ((t.vx = Math.cos(c) * s), (t.vy = Math.sin(c) * s));
    } else t.vy += _C.pe.gooG;
    const n = Math.max(1, Math.ceil(Math.hypot(t.vx, t.vy) / 4));
    for (let l = 0; l < n; l++) {
      if (
        ((t.x += t.vx / n),
        (t.y += t.vy / n),
        t.x < t.r && ((t.x = t.r), (t.vx = Math.abs(t.vx))),
        t.x > _C.S - t.r && ((t.x = _C.S - t.r), (t.vx = -Math.abs(t.vx))),
        t.y < -40)
      ) {
        t.dead = !0;
        return;
      }
      if (_C.Wf(t)) return;
      if (_C.E && Math.abs(t.x - _C.et.x) < 18 && t.y > _C.Re - 28 && t.y < _C.Re + 16) {
        if (
          ((t.dead = !0),
          _C.E.handHP--,
          _C.E.handHits++,
          (_C.E.handHitF = e),
          (_C.me = Math.max(_C.me, 8)),
          _C.de.push({ txt: "HIT!", x: _C.et.x, y: _C.Re + _C.Hf, f: e }),
          _C.playSfxCue("shatter", 0.6),
          _C.Ot.vib && navigator.vibrate)
        )
          try {
            navigator.vibrate(80);
          } catch {}
        _C.E.handHP <= 0 && _C.Nf("hits");
        return;
      }
      const o = Ud(t);
      if (o) {
        b5(t, o);
        return;
      }
      if (t.y > _C.xt - t.r) {
        ((t.dead = !0),
          gu(t.x, t.y),
          (_C.R.gooDestroy = _C.R.gooDestroy || []).push({ f: _C.simFrame, x: +t.x.toFixed(1), y: +t.y.toFixed(1), kind: "floor" }));
        return;
      }
    }
  }

function gu(t, e) {
    for (let n = 0; n < 22; n++) {
      const l = _C._() * 6.28,
        o = 0.3 + _C._() * 1.1;
      _C.At.push({
        t: "poof",
        x: t + (_C._() * 2 - 1) * 6,
        y: e + (_C._() * 2 - 1) * 6,
        vx: Math.cos(l) * o,
        vy: Math.sin(l) * o - 0.25,
        life: 28 + _C._() * 22,
        max: 50,
        s: 3 + _C._() * 5,
      });
    }
    for (let n = 0; n < 10; n++)
      _C.At.push({
        t: "smoke",
        x: t + (_C._() * 2 - 1) * 8,
        y: e + (_C._() * 2 - 1) * 6,
        vx: (_C._() * 2 - 1) * 0.5,
        vy: -0.25 - _C._() * 0.5,
        life: 36 + _C._() * 24,
        max: 70,
      });
    (_C.playSfxCue("pop", 0.9), (_C.me = Math.max(_C.me, 3)));
  }

function Wf(t) {
    if (!t || t.dead) return !1;
    for (const e of _C.activeBalls) {
      if (!e || e.dissolved || e.acidGone) continue;
      const n = e.circleRadius || _C.Et;
      if (Math.hypot(e.position.x - t.x, e.position.y - t.y) < t.r + n) return (_C.Xd(t, e), !0);
    }
    for (const e of _C.On) {
      if (!e || e.burstF != null) continue;
      const n = e.circleRadius || _C.Et;
      if (Math.hypot(e.position.x - t.x, e.position.y - t.y) < t.r + n) return (Ww(t, e), !0);
    }
    return !1;
  }

function Xd(t, e) {
    t.dead = !0;
    const n = (t.x + e.position.x) / 2,
      l = (t.y + e.position.y) / 2;
    (gu(n, l),
      _C.Hs(e, "cancel"),
      (_C.R.gooCancel = _C.R.gooCancel || []).push({ f: _C.simFrame, x: +n.toFixed(1), y: +l.toFixed(1), no: e.no }));
  }

function Ww(t, e) {
    t.dead = !0;
    const n = (t.x + e.position.x) / 2,
      l = (t.y + e.position.y) / 2;
    gu(n, l);
    const o = _C.On.indexOf(e);
    o >= 0 && _C.On.splice(o, 1);
    try {
      _C.jt.remove(_C.xe, e);
    } catch {}
    ((e.burstF = _C.simFrame),
      (e.fizzled = !0),
      (e.cancelled = !0),
      (_C.R.gooDestroy = _C.R.gooDestroy || []).push({ f: _C.simFrame, x: +n.toFixed(1), y: +l.toFixed(1), item: e.item || "item" }));
  }

function b5(t, e) {
    t.dead = !0;
    const n = t.x,
      l = t.y;
    gu(n, l);
    const o = { f: _C.simFrame, x: +n.toFixed(1), y: +l.toFixed(1), kind: "none" };
    if (!e) {
      (_C.R.gooDestroy = _C.R.gooDestroy || []).push(o);
      return;
    }
    if (e[0] === "obj") {
      const i = e[1];
      ((o.kind = (i && i.k) || "obj"), i && !i.gone && typeof _C.Ds == "function" && _C.Ds(i, "goo"));
    } else if (e[0] === "bump") {
      const i = e[1];
      if (((o.kind = "bump"), i && !i.gone && ((i.gone = !0), i.body)))
        try {
          _C.jt.remove(_C.xe, i.body);
        } catch {}
    } else if (e[0] && e[0].kind === "floor") o.kind = "floor";
    else if (e[0] && e[0].kind === "pane") {
      const i = e[0];
      o.kind = "pane";
      const c =
        _C.Fe.find((s) => s.pane === i.pane && s.alive && n >= s.x0 - 1 && n <= s.x1 + 1) ||
        _C.Fe.find((s) => s.pane === i.pane && s.alive);
      c &&
        _C.breakGlassPane(
          c,
          n,
          { label: "goo", position: { x: n, y: l }, velocity: { x: t.vx || 0, y: t.vy || 0 } },
          { x: t.vx || 0, y: t.vy || 0 },
          "goo",
        );
    } else if (e[0] && e[0].kind === "cup") {
      const i = e[0],
        c = _C.boardCups[i.ci];
      if (((o.kind = "cup"), c && c.body && !c.gone && typeof _C.damageCupAt == "function")) {
        const s = _C.Nr(c, n, l);
        _C.damageCupAt(i.ci, Math.max(c.HP || 1, c.damage || 0) + 99, s.x, s.y, 24, { x: n, y: l }, 4, "goo");
      }
    }
    (_C.R.gooDestroy = _C.R.gooDestroy || []).push(o);
  }

function mT(t, e) {
    if (!e) {
      _C.y0(t, null);
      return;
    }
    if (e[0] === "obj") {
      _C.y0(t, e[1]);
      return;
    }
    if (e[0] === "bump") {
      _C.y0(t, e[1], "bump");
      return;
    }
    const n = e[0];
    if (n && n.kind === "pane") {
      _C.y0(t, { pane: n.pane }, "pane");
      return;
    }
    if (n && n.kind === "cup") {
      _C.y0(t, { ci: n.ci }, "cup");
      return;
    }
    _C.y0(t, null);
  }

function y0(t, e, n) {
    let l = t.y,
      o = n || (e && e.k) || "none";
    if ((!n || n === "obj") && e && !e.gone && e.k) {
      e.hitF = _C.simFrame;
      const i = e.body ? e.body.bounds : null;
      (i && t.x >= i.min.x - t.r && t.x <= i.max.x + t.r && (l = i.max.y + 1.5), e.a0 == null && (e.a0 = _C.Fh(e)));
      const c = (e.a0 || 1) * 0.25;
      ((e.eatA = (e.eatA || 0) + c),
        e.hp ? _C.Ls(e, e.hp * 0.25, t.x, t.y, "acid") : ((e.acidDirty = !0), _C.Ox()),
        (_C.R.gooDirect = _C.R.gooDirect || []).push({ k: e.k, f: _C.simFrame }));
    } else if (n === "bump" && e && !e.gone)
      (e.a0 == null && ((e.a0 = _C.rg(e)), (e.eatA = 0), (e.sc = 1), (e.pits = [])),
        (e.eatA = (e.eatA || 0) + (e.a0 || 1) * 0.25),
        (e.acidDirty = !0),
        _C.sg(),
        (_C.R.gooDirect = _C.R.gooDirect || []).push({ k: "bump", f: _C.simFrame }));
    else if (n === "pane" && e && e.pane != null) {
      const i = e.pane,
        c = _C.$t[i],
        s =
          _C.Fe.find((f) => f.pane === i && f.alive && t.x >= f.x0 - 1 && t.x <= f.x1 + 1) ||
          _C.Fe.find((f) => f.pane === i && f.alive);
      c &&
        s &&
        ((s.damage += (c.HP || 1) * 0.25),
        (s.hitF = _C.simFrame),
        typeof _C.Dc == "function" && _C.Dc(s, t.x, 8 + 40 * Math.min(1, s.damage / Math.max(1, c.HP))),
        s.damage >= c.HP - 1e-9 &&
          _C.Ic.push({
            seg: s,
            ix: t.x,
            hitter: { label: "goo", position: { x: t.x, y: t.y }, velocity: { x: t.vx || 0, y: t.vy || 0 } },
            pv: { x: t.vx || 0, y: t.vy || 0 },
            cause: "acid",
          }),
        (_C.R.gooDirect = _C.R.gooDirect || []).push({ k: "pane", i, f: _C.simFrame }));
    } else if (n === "cup" && e && e.ci != null) {
      const i = _C.boardCups[e.ci];
      if (i && i.body && !i.gone && !i.dead) {
        const c = _C.Nr(i, t.x, t.y);
        (_C.damageCupAt(e.ci, i.HP * 0.25, c.x, c.y, 14, { x: t.x, y: t.y }, 1.5, "acid"),
          (_C.R.gooDirect = _C.R.gooDirect || []).push({ k: "cup", ci: e.ci, f: _C.simFrame }));
      }
    }
    for (let i = 0; i < _C.ms.n; i++) {
      const c = _C._() * 6.28,
        s = 0.4 + _C._() * 1.6;
      _C.Kn.push({
        up: !0,
        x: t.x + (_C._() * 2 - 1) * 7,
        y: l + _C._() * 4,
        vx: Math.cos(c) * s * _C.ms.spread,
        vy: -_C._() * _C.ms.rise,
        budget: _C.ms.cells,
        life: Math.round(_C.ms.life[0] + _C._() * (_C.ms.life[1] - _C.ms.life[0])),
        life0: 80,
        dir: _C._() < 0.5 ? -1 : 1,
        water: !1,
      });
    }
    for (let i = 0; i < 10; i++) {
      const c = _C._() * 6.28;
      _C.At.push({ t: "skin", x: t.x, y: t.y, vx: Math.cos(c) * 1.5, vy: Math.sin(c) * 1.5, life: 24, max: 24 });
    }
    ((_C.R.gooSplat = _C.R.gooSplat || []).push({ k: o, f: _C.simFrame }), _C.playSfxCue("fizz"));
  }

function drawBossEntity() {
    const t = _C.E,
      e = _C.simFrame,
      n = t.dead ? e - t.deadF : 0,
      l = t.dead ? Math.max(0, 1 - n / 150) : 1;
    if (l <= 0 && !t.goo.length) return;
    const o = (g, b, m, k, v) => {
        ((_C.ctx2d.fillStyle = g), _C.ctx2d.fillRect(Math.round(b * 2) / 2, Math.round(m * 2) / 2, k, v));
      },
      i = (g, b, m, k) => {
        ((_C.ctx2d.fillStyle = k), _C.ctx2d.beginPath(), _C.ctx2d.arc(g, b, m, 0, 7), _C.ctx2d.fill());
      };
    (_C.ctx2d.save(), (_C.ctx2d.globalAlpha = l));
    const c = t.dead && t.why === "acid",
      s = t.dead ? n * (c ? 0.55 : 0.25) : 0;
    _C.ctx2d.translate(0, s);
    for (const g of t.t) {
      if (g.dead) continue;
      const b = e - g.hitF < 6;
      for (let k = 0; k < _C.pe.tN; k++) {
        const v = _C.Vd(g, k, e);
        (i(v.x, v.y + 1.5, v.r, "rgb(30,14,40)"),
          i(v.x, v.y, v.r, b ? "#fff" : "rgb(96,48,120)"),
          i(v.x - v.r * 0.25, v.y - v.r * 0.3, v.r * 0.55, b ? "#fff" : "rgb(140,80,160)"),
          k % 2 === 0 &&
            (i(v.x + g.side * v.r * 0.45, v.y + v.r * 0.2, Math.max(1.2, v.r * 0.22), "rgb(230,170,200)"),
            i(v.x + g.side * v.r * 0.45, v.y + v.r * 0.2, Math.max(0.6, v.r * 0.1), "rgb(120,50,90)")));
      }
      const m = t.tHits || _C.pe.tHits;
      for (let k = 0; k < m; k++)
        o(
          k < g.hp ? "rgb(240,90,110)" : "rgba(60,60,70,0.8)",
          (g.side < 0 ? 24 : 264) - m * 2.5 + k * 5,
          _C.xt - _C.pe.tH - 18,
          4,
          2,
        );
    }
    const f = t.hx,
      u = t.hy,
      d = _C.pe.hr,
      h = t.tel >= 0 ? (e - t.tel) / (_C.pe.tel * 60) : 0,
      y = e - t.hitF < 8,
      x = e - t.blockF < 10;
    if (!t.dead || n < 150) {
      (i(f, u + 2, d + 1, "rgb(24,10,30)"),
        i(f, u, d, y ? "#fff" : "rgb(110,54,132)"),
        i(f - 7, u - 8, d * 0.55, y ? "#fff" : "rgb(150,90,170)"));
      for (const C of [-1, 1])
        (i(f + C * d * 0.8, u - d * 0.6, 4, "rgb(110,54,132)"),
          i(f + C * d * 0.8, u - d * 0.6 - 2, 2, "rgb(250,220,120)"));
      const g = f,
        b = u - 8,
        m = Math.max(-4, Math.min(4, (_C.et.x - f) / 30));
      if (c) {
        const C = Math.min(1, n / 90);
        for (let H = 0; H < 22; H++) {
          const I = (n * 1.4 + H * 17) % 78;
          i(
            f + ((H * 37) % 40) - 20,
            u - 6 + I,
            2 + (H % 3) + C,
            `rgba(120,240,80,${0.45 + 0.35 * Math.sin(e / 4 + H)})`,
          );
        }
        (o(`rgba(80,200,60,${0.45 + 0.25 * C})`, f - 18 - C * 14, u + d - 1, 36 + C * 28, 3 + C * 5),
          n % 3 === 0 &&
            _C.At.push({
              t: "skin",
              x: f + (_C._() * 2 - 1) * 16,
              y: u + 8,
              vx: (_C._() * 2 - 1) * 0.3,
              vy: 0.8 + _C._() * 1.2,
              life: 36,
              max: 36,
            }));
      }
      t.dead
        ? ((_C.ctx2d.strokeStyle = "rgb(20,8,20)"),
          (_C.ctx2d.lineWidth = 2),
          _C.ctx2d.beginPath(),
          _C.ctx2d.moveTo(g - 5, b - 5),
          _C.ctx2d.lineTo(g + 5, b + 5),
          _C.ctx2d.moveTo(g + 5, b - 5),
          _C.ctx2d.lineTo(g - 5, b + 5),
          _C.ctx2d.stroke())
        : (i(g, b, 8, "rgb(250,246,230)"),
          i(g + m, b - 2, 4, h > 0 ? "rgb(120,240,80)" : "rgb(200,30,40)"),
          i(g + m, b - 2, 1.8, "rgb(10,10,10)"),
          o("rgb(60,20,70)", g - 9, b - 10, 18, 2));
      const k = t.intro === "scream",
        v = k ? 24 : 14 + h * 6,
        A = k ? 16 : t.tel >= 0 ? 4 + h * 6 : 3;
      (o("rgb(30,8,30)", f - v / 2, u + 6, v, A),
        (t.tel >= 0 || k) &&
          o(
            `rgba(120,240,80,${k ? 0.55 + 0.35 * Math.sin(e / 3) : 0.4 + 0.5 * h})`,
            f - v / 2 + 2,
            u + 7,
            v - 4,
            Math.max(1, A - 2),
          ));
      for (let C = -v / 2 + 2; C < v / 2 - 1; C += 4) o("rgb(250,246,230)", f + C, u + 6, 2, 2);
      if (k) for (let C = -v / 2 + 3; C < v / 2 - 1; C += 5) o("rgb(250,246,230)", f + C, u + 6 + A - 3, 2, 2);
      if (k) {
        const C = 3.2 + 0.4 * Math.sin(e / 4);
        _C.drawPixelText("ROAR", f, u - d - 28, C, "rgb(255,230,120)", 1);
      }
      (!_C.To() &&
        !t.dead &&
        ((_C.ctx2d.strokeStyle = `rgba(140,255,120,${x ? 0.9 : 0.35 + 0.2 * Math.sin(e / 4)})`),
        (_C.ctx2d.lineWidth = 1.5),
        _C.ctx2d.beginPath(),
        _C.ctx2d.arc(f, u, d + 5, 0, 7),
        _C.ctx2d.stroke()),
        t.tel >= 0 && e % 10 < 6 && _C.drawPixelText("!", f, u - d - 22, 3, "rgb(140,255,120)", 1));
      const T = t.hHits || _C.pe.hHits;
      for (let C = 0; C < T; C++)
        o(C < t.hp ? "rgb(240,90,110)" : "rgba(60,60,70,0.8)", f - T * 3 + C * 6, u - d - 10, 5, 2.5);
    }
    _C.ctx2d.restore();
    for (const g of t.goo)
      (i(g.x, g.y + 1, g.r, "rgb(30,70,20)"),
        i(g.x, g.y, g.r, "rgb(110,220,60)"),
        i(g.x - 3, g.y - 3, g.r * 0.4, "rgb(200,255,160)"),
        i(g.x + 2, g.y + g.r - 2, 2, "rgb(80,180,40)"));
  }

function drawBossHud() {
    const t = _C.E,
      e = _C.simFrame;
    if ((_C.ctx2d.save(), _C.ctx2d.setTransform(2, 0, 0, 2, 0, 0), !t.dead)) {
      const y = t.t.map((x) => (x.dead ? "X" : x.hp)).join(" / ");
      _C.drawPixelText("BOSS HEAD " + Math.max(0, t.hp) + " TENTACLES " + y, _C.S / 2, 52, 1.5, "rgb(230,180,236)", 1);
    }
    const n = 68,
      l = 1.25,
      o = _C.wt("HAND", l),
      i = 5,
      c = _C.pe.handHP * 14 - 4,
      s = o + i + c,
      f = (_C.S - s) / 2,
      u = f + o + i;
    ((_C.ctx2d.fillStyle = "rgba(5,6,10,0.82)"),
      _C.ctx2d.fillRect(f - 5, n - 3, s + 10, 14),
      _C.drawPixelText("HAND", f + o / 2, n + 3, l, "rgb(200,210,214)", 1));
    for (let y = 0; y < _C.pe.handHP; y++) {
      const x = u + y * 14,
        g = n,
        b = y < t.handHP,
        m = b ? "rgb(240,70,90)" : "rgba(70,70,80,0.9)";
      ((_C.ctx2d.fillStyle = m),
        _C.ctx2d.fillRect(x + 1, g, 3, 2),
        _C.ctx2d.fillRect(x + 6, g, 3, 2),
        _C.ctx2d.fillRect(x, g + 1, 10, 3),
        _C.ctx2d.fillRect(x + 1, g + 4, 8, 2),
        _C.ctx2d.fillRect(x + 3, g + 6, 4, 2),
        b && ((_C.ctx2d.fillStyle = "rgb(255,200,210)"), _C.ctx2d.fillRect(x + 2, g + 1, 2, 1)));
    }
    let d = null;
    if (_C.mo() && !t.intro && !t.dead && !t.lost && t.turn) {
      const y = t.turn === "boss" ? "BOSS ATTACK" : "YOUR DROP",
        x = t.turn === "boss" ? "rgb(230,180,236)" : _C.tt,
        g = 2,
        b = _C.wt(y, g),
        m = _C.S / 2 - b / 2,
        k = _C.Rw;
      ((_C.ctx2d.fillStyle = "rgba(5,6,10,0.82)"),
        _C.ctx2d.fillRect(m - 5, k - 2, b + 10, 14),
        _C.drawPixelText(y, m + b / 2, k, g, x, 1),
        (d = { lab: y, x: m - 5, y: k - 2, w: b + 10, h: 14, cx: _C.S / 2 }));
    }
    const h = { bossY: _C.h5, defY: _C.p5, acidY: _C.y5, h: 20 };
    _C.rl = {
      hand: { x: f, y: n + 3, s: 1.25, str: "HAND", w: o, h: 5 * 1.5 },
      hearts: Array.from({ length: _C.pe.handHP }, (y, x) => ({ x: u + x * 14, y: n, w: 10, h: 8 })),
      boss: { y: 52, s: 1.5, h: 5 * 1.5 },
      hy: n,
      block: { x: f - 5, y: n - 3, w: s + 10, h: 14, cx: _C.S / 2 },
      banner: d,
      win: h,
      spr: { x: 84, y: 0, w: 91, h: 117 },
      hitY: _C.Re + _C.Hf,
      hudMsgY: _C.Gd,
    };
    for (const y of t.goo) {
      if (y.y < _C.vt + _C.X - 130) continue;
      const x = _C.at(y.x, 10, _C.S - 10),
        g = 0.6 + 0.4 * Math.sin(e / 3);
      ((_C.ctx2d.fillStyle = `rgba(120,240,80,${g})`),
        _C.ctx2d.fillRect(x - 5, _C.X - 128, 10, 3),
        _C.ctx2d.fillRect(x - 3, _C.X - 131, 6, 3),
        _C.ctx2d.fillRect(x - 1, _C.X - 134, 2, 3),
        _C.drawPixelText(Math.round((y.y - _C.vt - _C.X + 130) / 10) + "", x, _C.X - 122, 1, "rgb(150,255,120)", g));
    }
    if (
      (e - t.handHitF < 10 &&
        ((_C.ctx2d.fillStyle = `rgba(255,40,40,${0.35 * (1 - (e - t.handHitF) / 10)})`), _C.ctx2d.fillRect(0, 0, _C.S, _C.X)),
      t.flashF >= 0 &&
        e - t.flashF < 8 &&
        ((_C.ctx2d.fillStyle = `rgba(255,255,255,${0.6 * (1 - (e - t.flashF) / 8)})`), _C.ctx2d.fillRect(0, 0, _C.S, _C.X)),
      t.intro)
    ) {
      const y = 0.75 + 0.25 * Math.sin(e / 7),
        x = { x: _C.S - 60, y: 10, w: 52, h: 20 };
      ((_C.ctx2d.fillStyle = "rgba(0,0,0,0.75)"),
        _C.ctx2d.fillRect(x.x, x.y, x.w, x.h),
        (_C.ctx2d.fillStyle = `rgba(246,214,120,${y})`),
        _C.ctx2d.fillRect(x.x, x.y, x.w, 1),
        _C.ctx2d.fillRect(x.x, x.y + x.h - 1, x.w, 1),
        _C.ctx2d.fillRect(x.x, x.y, 1, x.h),
        _C.ctx2d.fillRect(x.x + x.w - 1, x.y, 1, x.h),
        _C.drawPixelText("SKIP", x.x + x.w / 2, x.y + 5, 2, _C.tt, y),
        (_C.ws = x));
    }
    if (t.dead && e - t.deadF < _C.pe.winF) {
      const y = e - t.deadF,
        x = y < 10 ? 1 + (0.2 * (10 - y)) / 10 : 1;
      (_C.drawPixelText("BOSS", _C.S / 2, _C.h5, 4 * x, "rgb(255,220,120)", 1),
        _C.drawPixelText("DEFEATED!", _C.S / 2, _C.p5, 4 * x, "rgb(255,220,120)", 1),
        t.why === "acid" && _C.drawPixelText("ACID TO THE FACE!", _C.S / 2, _C.y5, 2, "rgb(150,255,120)", 1));
    }
    _C.ctx2d.restore();
  }

_C.mc = { at: 10, p: 0.1, scale: 0.9, A: 70, P: 3.85 };
_C.Tl = {
      at: 4,
      p0: 0.45,
      p1: 0.6,
      nRamp: 36,
      pLen: 0.05,
      hMin: 60,
      hMax: 233.5,
      res: 0.5,
      floatP: 0.5,
      geyserP: 0.4,
      geyserAt: 8,
    };
_C.Ni = { at: 7, chance: 0.3, each: 0.6, A: [6, 18], P: [4, 7] };
_C.Rl = { lift: 1.1, on: 2.2, off: 1.6, w: 22, tel: 0.8, airLift: 1.25, airH: 60, spray: 3, bulge: 0.22 };
_C.sl = {
      pane: { cost: 1, at: 1, cap: 6, w: 1.1 },
      target: { cost: 1, at: 1, cap: 3, w: 0.6 },
      bumper: { cost: 1, at: 3, cap: 6, w: 1 },
      hard: { cost: 1, at: 4, cap: 8, w: 0.45 },
      ring: { cost: 1, at: 4, cap: 2, w: 0.7 },
      mbumper: { cost: 2, at: 5, cap: 4, w: 1, mov: 1 },
      vent: { cost: 2, at: 5, cap: 2, w: 0.7, zone: 1 },
      paddle: { cost: 2, at: 6, cap: 2, w: 1, mov: 1 },
      shot: { cost: 2, at: 6, cap: 2, w: 0.6 },
      spinner: { cost: 2, at: 7, cap: 3, w: 1, mov: 1 },
      conveyor: { cost: 2, at: 7, cap: 2, w: 0.7 },
      pool: { cost: 3, at: 8, cap: 2, w: 0.8 },
      goo: { cost: 2, at: 8, cap: 2, w: 0.6, zone: 1 },
      piggy: { cost: 2, at: 9, cap: 1, w: 0.6 },
      diamond: { cost: 2, at: 10, cap: 1, w: 0, chance: 0.25 },
      spikes: { cost: 2, at: 11, cap: 2, w: 0.7 },
      magnet: { cost: 2, at: 12, cap: 2, w: 0.7, zone: 1 },
      hippo: { cost: 2, at: 12, cap: 1, w: 0.6 },
      ice: { cost: 2, at: 14, cap: 2, w: 0.7 },
      pendulum: { cost: 3, at: 15, cap: 2, w: 0.8, mov: 1 },
      slot: { cost: 3, at: 16, cap: 1, w: 0.6 },
      wheel: { cost: 2, at: 5, cap: 1, w: 0.35 },
      trapdoor: { cost: 2, at: 18, cap: 2, w: 0.7, mov: 1 },
      portal: { cost: 3, at: 20, cap: 1, w: 0.6, zone: 1 },
      flip: { cost: 3, at: 22, cap: 1, w: 0.6, zone: 1 },
      stars: { cost: 1, at: 6, cap: 2, w: 0.8 },
      movecup: { cost: 2, at: 8, cap: 3, w: 0.9 },
      ghost: { cost: 2, at: 9, cap: 2, w: 0.8, mov: 1 },
      splitter: { cost: 2, at: 10, cap: 1, w: 0.6, zone: 1 },
      wind: { cost: 2, at: 10, cap: 1, w: 0.5 },
      boss: { cost: 3, at: 12, cap: 1, w: 0.3 },
    };
_C.zd = { hits: 6, glintF: 150 };
_C.bc = { r: 9, val: 5 };
_C.vs = { k: 0.2, featherK: 1.4, tel: 60 };
const w5 = { hitsK: 1.8, pay: 250 };
_C.x0 = { r: 11, vx: 1.6 };
_C.jd = (t) => (t < 5 ? 1 : Math.min(4, +(1 + 0.3 * Math.floor(t / 5)).toFixed(1)));
_C.v5 = (t) => Math.round(1 + ((t - 1) * 4) / 3);
_C.mu = [1]
      .concat(Array.from({ length: 10 }, (t, e) => _C.jd(5 * (e + 1))))
      .map((t, e) => ({ k: t, cost: _C.v5(t), at: e ? 5 * e : 1 }));
_C.bn = {
      budget0: 8,
      perLevel: 1.5,
      cap: 60,
      p1: 7,
      movCap: 6,
      zoneCap: 5,
      econ: 1.1,
      goal: { cups: 170, bowls: 100 },
      debt3: 80,
      diamond: 500,
      piggy: 80,
      ring: 15,
      shot: 60,
      hippo: 45,
      slot: 25,
      attempts: 80,
    };
_C.k5 = (t) => Math.min(_C.bn.cap, Math.round(_C.bn.budget0 + _C.bn.perLevel * (t - 4)));
_C._f = (t) => Math.pow(_C.bn.econ, Math.max(0, t - 3));
_C.Lo = (t) => Math.max(5, Math.round(t / 5) * 5);
_C.$d = 18;
_C.bu = [60, 36];
_C.Jd = (t) => Math.round((_C.bu[0] + (_C.bu[1] - _C.bu[0]) * Math.max(0, Math.min(1, (t - 15) / 45))) * 2) / 2;
const Gw = (t, e) => t.w * (1 + 0.08 * Math.max(0, e - t.at)) * (1 + t.at / 8);

function S5(t, e) {
    e = e >>> 0 || 1;
    const n = _C.createSeededRng(e ^ (t * 2654435761));
    let l = null;
    for (let o = 0; o < _C.bn.attempts; o++) {
      const i = generateBossArt(
          t,
          n,
          e,
          o < 12 ? 1 : o < 30 ? Math.max(0.5, 1 - 0.05 * (o - 11)) : Math.max(0.3, 0.5 - 0.01 * (o - 30)),
        ),
        c = _C.du(i);
      if (((i.gen = { seed: e, attempt: o, valid: c }), c.ok)) return i;
      l = i;
    }
    return ((l.gen.fallback = !0), l);
  }

function generateBossArt(t, e, n, l, o) {
    const i = (Y, Z) => Y + (Z - Y) * e(),
      c = (Y, Z) => Math.floor(i(Y, Z + 1 - 1e-9)),
      s = (Y, Z, r) => Math.max(Z, Math.min(r, Y)),
      f = (Y) => Math.round(Y * 2) / 2,
      u = _C.Or,
      d = _C._f(t),
      h = 10.1,
      y = (Y) => {
        let Z = 0;
        for (const p of Y) Z += p[1];
        let r = e() * Z;
        for (const p of Y) if (((r -= p[1]), r <= 0)) return p[0];
        return Y[Y.length - 1][0];
      };
    let x = Math.round(_C.k5(t) * (l || 1)),
      g = x;
    const b = {};
    for (const Y in _C.sl) b[Y] = 0;
    const m = [];
    let k;
    if (o) {
      ((k = _C.mu[_C.mu.length - 1]), m.push(["length" + k.k + "x", k.cost]));
      for (const Y in o) {
        b[Y] = o[Y];
        for (let Z = 0; Z < o[Y]; Z++) m.push([Y, _C.sl[Y].cost]);
      }
      g = 0;
    } else
      ((k = _C.mu.find((Y) => Y.k === _C.jd(t))),
        g < k.cost + 4 && (x = g = k.cost + 4),
        (g -= k.cost),
        m.push(["length" + k.k + "x", k.cost]),
        (b.pane = 2),
        (b.target = 2),
        (g -= 4),
        m.push(["pane", 1], ["pane", 1], ["target", 1], ["target", 1]));
    !o &&
      t >= _C.sl.diamond.at &&
      e() < _C.sl.diamond.chance &&
      g >= 2 &&
      ((b.diamond = 1), (g -= 2), m.push(["diamond", 2]));
    for (let Y = 0; Y < 200 && g > 0; Y++) {
      let Z = 0,
        r = 0;
      for (const F in _C.sl) (_C.sl[F].mov && (Z += b[F]), _C.sl[F].zone && (r += b[F]));
      const p = [];
      for (const F in _C.sl) {
        const V = _C.sl[F];
        V.at > t ||
          V.cost > g ||
          b[F] >= V.cap ||
          !V.w ||
          (V.mov && Z >= _C.bn.movCap) ||
          (V.zone && r >= _C.bn.zoneCap) ||
          (F === "pane" && k.k < 1.5 && b.pane >= 4) ||
          p.push([F, Gw(V, t)]);
      }
      if (!p.length) break;
      const M = y(p);
      (b[M]++, (g -= _C.sl[M].cost), m.push([M, _C.sl[M].cost]));
    }
    const v = JSON.parse(JSON.stringify(_C.Tr[2]));
    ((v.name = "LEVEL " + t), (v.lvl = t), (v.genSeed = n), (v.noWater = !0), (v.bumpers = []), (v.objs = []));
    const A = b.pane,
      T = c(21, 25) + b.hard,
      C = Array.from({ length: A }, () => i(0.6, 1.4)),
      H = C.reduce((Y, Z) => Y + Z, 0);
    if (
      ((v.layers = C.map((Y) => {
        const Z = Math.max(2, Math.round((T * Y) / H)),
          r = u(i(1, 9)),
          p = s(u(Z / (2.75 + 0.25 * r)), 0.5, 10);
        return { T: r, S: p };
      })),
      b.boss > 0 && A >= 2)
    ) {
      const Y = c(0, A - 2),
        Z = v.layers[Y];
      ((Z.boss = !0),
        (Z.S = s(u(Math.max(Z.S, 2) * w5.hitsK), 1, 10)),
        (Z.T = Math.max(Z.T, 6)),
        (Z.jack = _C.Lo(w5.pay * d)));
    }
    const I = k.k,
      D = f(350 + 150 * (I - 1)),
      W = f(296.5 + 80 * (I - 1)),
      z = v.layers.map((Y) => _C.Ss(Y, v.ball && v.ball.weight) / 2),
      q = z.reduce((Y, Z) => Y + Z, 0),
      it = Math.max(61 * (A - 1), 830 * I - D - W - q - 10),
      rt = Array.from({ length: Math.max(1, A - 1) }, () => i(0.6, 1.4)),
      pt = rt.reduce((Y, Z) => Y + Z, 0);
    ((v.gaps = A > 1 ? rt.map((Y) => f(Math.max(61, (it * Y) / pt))) : []),
      (v.world = { fall: D, waterDepth: W }),
      (v.lengthK = I));
    const st = e(),
      Mt = st < 0.375 ? "cups" : st < 0.75 ? "bowls" : "mix",
      _t = Math.min(3, b.target);
    let se = [],
      Qe = b.hippo > 0 && e() < 0.5;
    const qe = () => (e() < 0.5 ? -1 : 1),
      sn = () => {
        const Y = f(i(64, _t === 3 ? 84 : 104)),
          Z = e() < 0.5 ? 5 : 6;
        return {
          kind: "bowl",
          w: Y,
          d: f(i(24, 32)),
          t: Z,
          pal: c(0, 2),
          W: u(i(4, 6)),
          S: u(i(3.5, 5.5)),
          T: u(i(4, 6)),
          ow: Y,
        };
      },
      to = () => {
        const Y = _t === 3 ? [1, 1.25, 1.5] : [1, 1.25, 1.5, 1.75],
          Z = Y[c(0, Y.length - 1)];
        return { scale: Z, W: u(3 * Z * i(0.9, 1.3)), S: u(i(4, 6)), T: u(i(4, 8)), ow: 62.5 * Z };
      };
    for (let Y = 0; Y < 50; Y++) {
      se = [];
      const Z = Array.from({ length: _t }, (r, p) =>
        Mt === "cups" ? "cup" : Mt === "bowls" || p === 0 ? "bowl" : p === 1 ? "cup" : e() < 0.5 ? "bowl" : "cup",
      );
      if (Mt === "mix")
        for (let r = Z.length - 1; r > 0; r--) {
          const p = c(0, r);
          [Z[r], Z[p]] = [Z[p], Z[r]];
        }
      for (const r of Z) se.push(r === "bowl" ? sn() : to());
      if (
        (Qe && se.splice(c(0, se.length), 0, { kind: "hippo", ow: 52 }),
        se.reduce((r, p) => r + p.ow, 0) <= 280 - 6 * (se.length + 1))
      )
        break;
      Qe && Y >= 20 && (Qe = !1);
    }
    const un = se.length,
      gt = 280 - se.reduce((Y, Z) => Y + Z.ow, 0),
      Pt = Array.from({ length: un + 1 }, () => i(0.3, 1.7)),
      Qt = Pt.reduce((Y, Z) => Y + Z, 0);
    let ke = 10 + ((gt - 6 * (un + 1)) * Pt[0]) / Qt;
    const ie = [];
    ((v.cups = []),
      se.forEach((Y, Z) => {
        const r = { ...Y };
        if (
          (Y.kind === "hippo"
            ? (r.x = f(ke + Y.ow / 2))
            : Y.kind === "bowl"
              ? (r.x = f(ke + Y.w / 2))
              : (r.x = f(ke + 24.5 * Y.scale)),
          (ke += Y.ow + 6 + ((gt - 6 * (un + 1)) * Pt[Z + 1]) / Qt),
          Y.kind === "hippo")
        ) {
          ie.push({ k: "hippo", x: r.x, value: _C.Lo(_C.bn.hippo * d), face: qe(), floor: !0 });
          return;
        }
        const p = Y.kind === "bowl" ? Y.w - 2 * Y.t : 32.5 * Y.scale,
          M = s(1 - (p - 30) / 60, 0, 1),
          F = s((Y.S - 3.5) / 2.5, 0, 1),
          V = s(Math.round((15 + 60 * (0.75 * M + 0.25 * F) + i(-5, 5)) / 5) * 5, 15, 75);
        ((r.value = _C.Lo(V * d)), Y.kind === "bowl" && (r.d = _C.Jd(V)), delete r.ow, v.cups.push(r));
      }));
    const je = v.cups.filter((Y) => Y.kind === "bowl").length,
      eo = v.cups.length - je;
    ((v.debt = _C.Lo(_C.bn.debt3 * d)), (v.goal = v.debt), (v.floorMix = je && eo ? "mix" : je ? "bowls" : "cups"));
    const Mn = _C.createSeededRng((n ^ 8045744) >>> 0);
    if (!o && t >= _C.mc.at && Mn() < _C.mc.p) {
      const Y = _C.mc.scale,
        Z = _C.mc.A;
      ((v.cups = [
        {
          scale: Y,
          W: u(3 * Y * 1.1),
          S: 5,
          T: 6,
          x: f(144 - 6.5 * Y),
          value: v.debt,
          move: { A: Z, P: _C.mc.P, ph: +(Mn() * 6.28).toFixed(2) },
          jack: !0,
        },
      ]),
        (ie.length = 0),
        (v.jackpot = !0),
        (v.floorMix = "jackpot"));
    }
    const oe = _C.Lf(v),
      Io = [],
      ia = _C.createSeededRng(((n >>> 0) ^ Math.imul(t, 625341585) ^ 7999973) >>> 0),
      yn = (Y, Z) => Y + (Z - Y) * ia();
    v.paneMv = null;
    const ko = oe.P.map(() => 0);
    if (!o && t >= _C.Ni.at && oe.P.length >= 2 && ia() < _C.Ni.chance) {
      const Y = oe.P.map(() => null);
      for (let Z = 0; Z < oe.P.length - 1; Z++) {
        if (ia() >= _C.Ni.each && !(Z === oe.P.length - 2 && !Y.some(Boolean))) continue;
        const r = Z === 0 ? oe.P[0].y - (oe.HY + 80) : oe.P[Z].y - oe.P[Z - 1].b - ko[Z - 1],
          p = oe.P[Z + 1].y - oe.P[Z].b,
          M = f(Math.min(_C.Ni.A[1], r - 3 * h, (p - 3 * h) / 2, yn(_C.Ni.A[0], _C.Ni.A[1])));
        M < _C.Ni.A[0] ||
          ((ko[Z] = M), (Y[Z] = { A: M, P: +yn(_C.Ni.P[0], _C.Ni.P[1]).toFixed(2), ph: +yn(0, 6.28).toFixed(2) }));
      }
      Y.some(Boolean) && (v.paneMv = Y);
    }
    oe.P[0].y - ko[0] - (oe.HY + 80) > 60 && Io.push([oe.HY + 80, oe.P[0].y - 8 - ko[0]]);
    for (const Y of ie) v.objs.push({ ...Y, y: f(oe.FY - _C.$d) });
    for (let Y = 0; Y + 1 < oe.P.length; Y++) Io.push([oe.P[Y].b + 5 + ko[Y], oe.P[Y + 1].y - 5 - ko[Y + 1]]);
    const il = Math.max(...oe.T.map((Y) => oe.FY - Y.top));
    Io.push([oe.lb + 30, oe.FY - il - 30]);
    const Li = [],
      us = (Y, Z, r, p) =>
        Y >= 4 &&
        r <= 284 &&
        !Li.some((M) => Y < M[2] + 2 * h + 4 && r > M[0] - 2 * h - 4 && Z < M[3] + 2 * h + 4 && p > M[1] - 2 * h - 4),
      ds = (Y, Z, r, p, M, F) => {
        for (let V = 0; V < (p || 60); V++) {
          const J = Io.map((bt) => (F ? [Math.max(bt[0], F[0] - Z), Math.min(bt[1], F[1] + Z)] : bt)).filter(
            (bt) => bt[1] - bt[0] >= 2 * Z + 2,
          );
          if (!J.length) return null;
          const ct = y(J.map((bt) => [bt, bt[1] - bt[0]])),
            mt = f(M ? i(M[0], M[1]) : i(Y + 4, 288 - Y - 4)),
            Ft = f(i(ct[0] + Z, ct[1] - Z));
          if (us(mt - Y, Ft - Z, mt + Y, Ft + Z)) return (Li.push([mt - Y, Ft - Z, mt + Y, Ft + Z]), r(mt, Ft, ct), !0);
        }
        return null;
      },
      Sr = o ? [] : _C.pu.rows(t),
      cc = (Y) => [Y * _C.hu, (Y + 1) * _C.hu],
      hs = () => {
        for (const Y of Sr) {
          const [Z, r] = cc(Y);
          if (!Li.some((p) => (p[1] + p[3]) / 2 >= Z && (p[1] + p[3]) / 2 < r) && Io.some((p) => p[0] < r && p[1] > Z))
            return [Z, r];
        }
        return null;
      },
      Ze = (Y, Z, r, p, M, F) => {
        if (!F) {
          const V = hs();
          if (V) {
            const J = ds(Y, Z, r, 30, M, V);
            if (J) return J;
          }
        }
        return ds(Y, Z, r, p, M, F);
      },
      ps = (Y, Z, r) => {
        for (let p = 0; p < 40; p++) {
          const M = c(0, oe.P.length - 1),
            F = oe.P[M].y,
            V = f(i(Y / 2 + 6, 288 - Y / 2 - 6));
          if (us(V - Y / 2, F - Z, V + Y / 2, F)) return (Li.push([V - Y / 2, F - Z, V + Y / 2, F]), r(V, F, M), !0);
        }
        return null;
      },
      So = e() < 0.5 ? -1 : 1,
      ra = () => (e() < 0.5 ? -1 : 1),
      Di = {},
      ys = (Y) => {
        Di[Y] = (Di[Y] || 0) + 1;
      };
    ie.length && ys("hippo");
    const f0 = Object.keys(b)
      .filter((Y) => !["pane", "target", "hard"].includes(Y))
      .sort((Y, Z) => _C.sl[Z].cost - _C.sl[Y].cost);
    for (const Y of f0)
      for (let Z = Y === "hippo" ? ie.length : 0; Z < b[Y]; Z++) {
        let r = null;
        if (Y === "bumper")
          if (e() < 0.6) {
            const M = f(i(7, 10));
            r = Ze(M, M, (F, V) => v.bumpers.push({ kind: "round", x: F, y: V, r: M }));
          } else {
            const M = f(i(26, 38)),
              F = +(ra() * i(0.35, 0.7)).toFixed(3);
            r = Ze((M / 2) * Math.abs(Math.cos(F)) + 3, (M / 2) * Math.abs(Math.sin(F)) + 3, (V, J) =>
              v.bumpers.push({ kind: "pad", x: V, y: J, len: M, ang: F }),
            );
          }
        else if (Y === "mbumper") {
          const p = f(i(7, 9)),
            M = e() < 0.65 ? "x" : "y",
            F = f(M === "x" ? i(20, 55) : i(12, 30));
          r = Ze(p + (M === "x" ? F : 0), p + (M === "y" ? F : 0), (V, J) =>
            v.bumpers.push({
              kind: "round",
              x: V,
              y: J,
              r: p,
              mv: { ax: M, A: F, P: +i(2.5, 5).toFixed(2), ph: +i(0, 6.28).toFixed(2) },
            }),
          );
        } else if (Y === "paddle") {
          const p = f(i(40, 58)),
            M = t >= 12 && e() < 0.3 ? "y" : "x",
            F = f(M === "x" ? i(30, 70) : i(14, 28));
          r = Ze(p / 2 + (M === "x" ? F : 0), 5 + (M === "y" ? F : 0), (V, J) =>
            v.objs.push({
              k: Y,
              x: V,
              y: J,
              len: p,
              mv: { ax: M, A: F, P: +i(2.8, 5).toFixed(2), ph: +i(0, 6.28).toFixed(2) },
            }),
          );
        } else if (Y === "spinner") {
          const p = f(i(16, 25)),
            M = e() < 0.5 ? 1 : 2;
          r = Ze(p, p, (F, V) =>
            v.objs.push({ k: Y, x: F, y: V, R: p, bars: M, w: +(ra() * i(0.03, 0.06)).toFixed(3) }),
          );
        } else if (Y === "diamond")
          r = Ze(12, 17, (p, M) =>
            v.objs.push({
              k: Y,
              x: p,
              y: M,
              hw: f(i(10, 12)),
              hh: f(i(14, 16)),
              hp: +Math.min(12, 6 + 0.25 * Math.max(0, t - 10)).toFixed(2),
              value: _C.Lo(_C.bn.diamond * Math.pow(_C.bn.econ, Math.max(0, t - 10))),
            }),
          );
        else if (Y === "piggy")
          r = Ze(16, 12, (p, M) => v.objs.push({ k: Y, x: p, y: M, hp: 5, value: _C.Lo(_C.bn.piggy * d) }));
        else if (Y === "ring") {
          const p = f(i(16, 20));
          r = Ze(p + 3, 6, (M, F) => v.objs.push({ k: Y, x: M, y: F, rw: p, value: _C.Lo(_C.bn.ring * d) }));
        } else if (Y === "shot") r = Ze(19, 18, (p, M) => v.objs.push({ k: Y, x: p, y: M, value: _C.Lo(_C.bn.shot * d) }));
        else if (Y === "hippo")
          r = Ze(20, 16, (p, M) => v.objs.push({ k: Y, x: p, y: M, value: _C.Lo(_C.bn.hippo * d), face: ra() }), 60, null, [
            oe.FY - _C.pu.hipRows * _C.hu,
            1e9,
          ]);
        else if (Y === "slot") r = Ze(22, 22, (p, M) => v.objs.push({ k: Y, x: p, y: M, value: _C.Lo(_C.bn.slot * d) }));
        else if (Y === "wheel")
          r = Ze(40, 54, (p, M) => v.objs.push({ k: Y, x: p, y: f(M + 39.5) }), 60, [80, 244], [_C.pu.wheelY, 1e9]);
        else if (Y === "conveyor") {
          const p = f(i(50, 80));
          r = Ze(p / 2, 5, (M, F) => v.objs.push({ k: Y, x: M, y: F, len: p, belt: +(ra() * i(1.2, 2.2)).toFixed(2) }));
        } else if (Y === "ice") {
          const p = f(i(44, 70)),
            M = +(ra() * i(0.22, 0.45)).toFixed(3);
          r = Ze((p / 2) * Math.cos(M) + 3, (p / 2) * Math.abs(Math.sin(M)) + 4, (F, V) =>
            v.objs.push({ k: Y, x: F, y: V, len: p, ang: M }),
          );
        } else if (Y === "pendulum") {
          const p = f(i(40, 62)),
            M = +i(0.55, 0.95).toFixed(2);
          r = Ze(p * Math.sin(M) + 12, (p + 10) / 2, (F, V) =>
            v.objs.push({
              k: Y,
              x: F,
              y: f(V - (p + 10) / 2),
              L: p,
              A: M,
              P: +i(2.4, 3.8).toFixed(2),
              ph: +i(0, 6.28).toFixed(2),
            }),
          );
        } else if (Y === "trapdoor") {
          const p = f(i(40, 56)),
            M = ra();
          r = Ze(p / 2 + 4, p / 2, (F, V) =>
            v.objs.push({
              k: Y,
              x: f(F - (M * p) / 2),
              y: f(V - p / 2),
              len: p,
              s: M,
              P: +i(3.5, 5).toFixed(2),
              ph: +i(0, 3).toFixed(2),
            }),
          );
        } else if (Y === "magnet") {
          const p = f(i(48, 66));
          r = Ze(
            10,
            10,
            (M, F) => v.objs.push({ k: Y, x: M, y: F, R: p, on: +i(1.6, 2.4).toFixed(2), off: +i(1, 1.6).toFixed(2) }),
            80,
          );
        } else if (Y === "vent") {
          const p = ra(),
            M = f(i(50, 90)),
            F = f(i(50, 100));
          r = Ze(
            M / 2,
            F / 2,
            (V, J) => v.objs.push({ k: Y, x: p < 0 ? M / 2 + 4 : 284 - M / 2, y: J, w: M, h: F, s: -p }),
            40,
          );
        } else if (Y === "flip") {
          const p = f(i(60, 100)),
            M = f(i(40, 64));
          r = Ze(p / 2, M / 2, (F, V) => v.objs.push({ k: Y, x: F, y: V, w: p, h: M }));
        } else if (Y === "portal") {
          let p = null;
          ((r = Ze(13, 13, (M, F) => {
            p = { x: M, y: F };
          })),
            r && (r = Ze(13, 13, (M, F) => v.objs.push({ k: Y, x: p.x, y: p.y, x2: M, y2: F }))));
        } else if (Y === "pool") {
          const p = f(i(44, 70)),
            M = f(i(14, 20));
          r = ps(p, M + 8, (F, V, J) => v.objs.push({ k: Y, x: F, y: V, w: p, d: M, pane: J, hp: 1.2 }));
        } else if (Y === "goo")
          if (e() < 0.5) {
            const p = f(i(40, 58)),
              M = t >= 12 && e() < 0.3 ? "y" : "x",
              F = f(M === "x" ? i(30, 70) : i(14, 28));
            r = Ze(p / 2 + (M === "x" ? F : 0), 5 + (M === "y" ? F : 0), (V, J) =>
              v.objs.push({
                k: "paddle",
                sticky: !0,
                x: V,
                y: J,
                len: p,
                mv: { ax: M, A: F, P: +i(2.8, 5).toFixed(2), ph: +i(0, 6.28).toFixed(2) },
              }),
            );
          } else {
            const p = f(i(16, 25)),
              M = e() < 0.5 ? 1 : 2;
            r = Ze(p, p, (F, V) =>
              v.objs.push({
                k: "spinner",
                sticky: !0,
                x: F,
                y: V,
                R: p,
                bars: M,
                w: +(ra() * i(0.03, 0.06)).toFixed(3),
              }),
            );
          }
        else if (Y === "spikes") {
          const p = f(i(30, 56));
          r = ps(p, 6, (M, F, V) => v.objs.push({ k: Y, x: M, y: F, w: p, pane: V }));
        } else if (Y === "ghost") {
          const p = f(i(34, 46)),
            M = e() < 0.65 ? "x" : "y",
            F = f(M === "x" ? i(24, 60) : i(12, 24));
          r = Ze(p / 2 + (M === "x" ? F : 0), 4 + (M === "y" ? F : 0), (V, J) =>
            v.objs.push({
              k: Y,
              x: V,
              y: J,
              len: p,
              hp: _C.zd.hits,
              mv: { ax: M, A: F, P: +i(3, 5.5).toFixed(2), ph: +i(0, 6.28).toFixed(2) },
            }),
          );
        } else if (Y === "splitter") r = Ze(_C.x0.r + 3, _C.x0.r + 3, (p, M) => v.objs.push({ k: Y, x: p, y: M }));
        else if (Y === "stars") {
          const p = c(3, 5),
            M = Z + (Di.stars || 0) * 10,
            F = Math.PI / 2 + i(-0.25, 0.25),
            V = 18,
            J = (((p - 1) * V) / 2) * Math.abs(Math.cos(F)) + _C.bc.r,
            ct = (((p - 1) * V) / 2) * Math.abs(Math.sin(F)) + _C.bc.r;
          r = Ze(J, ct, (mt, Ft) => {
            for (let bt = 0; bt < p; bt++) {
              const ce = (bt - (p - 1) / 2) * V;
              v.objs.push({
                k: "star",
                cl: M,
                x: f(mt + ce * Math.cos(F)),
                y: f(Ft + ce * Math.sin(F)),
                value: _C.Lo(_C.bc.val * d),
              });
            }
          });
        } else if (Y === "wind")
          ((v.wind = {
            k: +i(0.8, 1.2).toFixed(2),
            P: +i(6, 9).toFixed(2),
            gust: +i(2, 3).toFixed(2),
            ph: +i(0, 6).toFixed(2),
            seed: c(1, 1e6),
          }),
            (r = !0));
        else if (Y === "boss") r = v.layers.some((p) => p.boss) ? !0 : null;
        else if (Y === "movecup") {
          const p = v.cups
              .map((V) =>
                V.kind === "bowl"
                  ? [V.x - V.w / 2, V.x + V.w / 2]
                  : [V.x - 24.5 * V.scale, V.x - 24.5 * V.scale + 62.5 * V.scale],
              )
              .concat(v.objs.filter((V) => V.floor).map((V) => [V.x - 26, V.x + 26])),
            M = v.cups.map((V, J) => {
              if (V.move) return 0;
              const ct = p[J];
              let mt = ct[0] - 4,
                Ft = 284 - ct[1];
              for (let bt = 0; bt < p.length; bt++) {
                if (bt === J) continue;
                const ce = p[bt];
                (ce[1] <= ct[0] && (mt = Math.min(mt, ct[0] - ce[1])),
                  ce[0] >= ct[1] && (Ft = Math.min(Ft, ce[0] - ct[1])));
              }
              return Math.min(mt, Ft) - 3;
            });
          let F = -1;
          if (
            (M.forEach((V, J) => {
              V >= 10 && (F < 0 || V > M[F]) && (F = J);
            }),
            F >= 0)
          )
            ((v.cups[F].move = { A: f(Math.min(40, M[F])), P: +i(4, 7).toFixed(2), ph: +i(0, 6.28).toFixed(2) }),
              (r = !0));
          else {
            const V = Io[Io.length - 1],
              J = f(i(20, 40));
            r = Ze(
              16 + J,
              12,
              (ct, mt) =>
                v.objs.push({
                  k: "piggy",
                  x: ct,
                  y: mt,
                  hp: 5,
                  value: _C.Lo(_C.bn.piggy * d),
                  mv: { ax: "x", A: J, P: +i(3.5, 6).toFixed(2), ph: +i(0, 6.28).toFixed(2) },
                  floorMover: !0,
                }),
              40,
            );
          }
        }
        r && ys(Y);
      }
    v.waterH = null;
    {
      const Y = k.k,
        Z = _C.Tl.p0 + (_C.Tl.p1 - _C.Tl.p0) * Math.min(1, Math.max(0, t - _C.Tl.at) / _C.Tl.nRamp) + (_C.Tl.pLen * (Y - 1)) / 3,
        r = v.objs.some((p) => p.k === "pool" && p.pane === oe.P.length - 1);
      if (((v.waterP = +Z.toFixed(3)), !o && t >= _C.Tl.at && !r && ia() < Z)) {
        const p = ia(),
          M = f(oe.lb + 10);
        let F = f(_C.Tl.hMin + p * p * (_C.Tl.hMax - _C.Tl.hMin));
        (oe.FY - F < M && (F = oe.FY - M), (v.noWater = !1), (v.water = { resistance: _C.Tl.res }), (v.waterH = F));
        const V = oe.FY - F;
        if (ia() < _C.Tl.floatP && V < oe.FY - il - 24)
          for (let J = 0; J < 30; J++) {
            const ct = f(yn(30, 258)),
              mt = f(V - 2);
            if (us(ct - 19, mt - 20, ct + 19, mt + 18)) {
              (Li.push([ct - 19, mt - 20, ct + 19, mt + 18]),
                v.objs.push({ k: "shot", float: !0, x: ct, y: mt, value: _C.Lo(_C.bn.shot * d) }));
              break;
            }
          }
        if (t >= _C.Tl.geyserAt && ia() < _C.Tl.geyserP && F >= 90) {
          const J = f(yn(20, 268));
          v.objs.push({
            k: "geyser",
            x: J,
            y: f(oe.FY - F / 2),
            w: _C.Rl.w,
            h: F,
            on: _C.Rl.on,
            off: _C.Rl.off,
            ph: +yn(0, 3).toFixed(2),
          });
        }
      }
    }
    const u0 = m.filter((Y) => {
      const Z = Y[0];
      return Z.startsWith("length") || Z === "pane" || Z === "target" || Z === "hard"
        ? !0
        : Di[Z] > 0
          ? (Di[Z]--, !0)
          : !1;
    });
    return (
      (v.attrs = { budget: x, spent: u0.reduce((Y, Z) => Y + Z[1], 0), count: u0.length, list: u0.map((Y) => Y[0]) }),
      (v.complexity = +(v.attrs.spent / _C.bn.p1).toFixed(2)),
      v
    );
  }
})();
