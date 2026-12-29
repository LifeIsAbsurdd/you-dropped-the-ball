// DTB rings & hazard triggers (updateBoardTriggers, drawBoardObjects, awardBonusMoney), acid/sharks/megalodon, star combo, splitters, ghosts, conveyors, geysers & spinners
(function () {
  "use strict";
  const _C = (window._YDTB_CORE = window._YDTB_CORE || {});

  _C.Z6 = Z6;
  _C.Ox = Ox;
  _C.Ls = Ls;
  _C.Ds = Ds;
  _C.awardBonusMoney = awardBonusMoney;
  _C.Hs = Hs;
  _C.t3 = t3;
  _C.updateBoardTriggers = updateBoardTriggers;
  _C.Dh = Dh;
  _C.i3 = i3;
  _C.r3 = r3;
  _C.s3 = s3;
  _C.c3 = c3;
  _C.f3 = f3;
  _C.u3 = u3;
  _C.Ix = Ix;
  _C.ju = ju;
  _C.Hh = Hh;
  _C.d3 = d3;
  _C.Hx = Hx;
  _C.h3 = h3;
  _C.x3 = x3;
  _C.g3 = g3;
  _C.m3 = m3;
  _C.b3 = b3;
  _C.w3 = w3;
  _C.k3 = k3;
  _C.A3 = A3;
  _C.T3 = T3;
  _C.C3 = C3;
  _C.F3 = F3;
  _C.fillRect2d = fillRect2d;
  _C.I3 = I3;
  _C.L3 = L3;
  _C.D3 = D3;
  _C.H3 = H3;
  _C.drawBoardObjects = drawBoardObjects;
  _C._h = _h;
  _C.j3 = j3;

function Z6(t, e, n) {
    _C.Id[e.k] ||
      e.gone ||
      _C._() >= _C.$e.eat * n ||
      (t.budget--,
      (e.eatA += _C.yi.cellA),
      (_C.R.acidObj = (_C.R.acidObj || 0) + 1),
      e.hp ? _C.Ls(e, ((e.hp * _C.yi.cellA) / e.a0) * 1.4, t.x, t.y, "acid") : (e.acidDirty = !0),
      _C._() < 0.5 &&
        _C.At.push({ t: "fizz", x: t.x, y: t.y - 1, vx: (_C._() * 2 - 1) * 0.2, vy: -0.3 - _C._() * 0.3, life: 25, max: 25 }));
  }

function Ox() {
    for (const t of _C.boardObjects) {
      if (!t.acidDirty || t.gone) continue;
      t.acidDirty = !1;
      const e = Math.max(0, 1 - t.eatA / t.a0);
      if (e < _C.yi.minF) {
        _C.Ds(t, "acid");
        continue;
      }
      const n = Math.sqrt(e) / t.sc;
      Math.abs(n - 1) > 1e-4 &&
        t.body &&
        (_C.ot.scale(t.body, n, n, { x: t.x, y: t.y }), (t.cx *= n), (t.cy *= n), (t.sc *= n));
    }
  }

function Ls(t, e, n, l, o) {
    if (t.gone || !t.hp) return;
    ((t.dmg += e), (t.hitF = _C.simFrame));
    const i = _C.Xu(t, n, l);
    if (t.cr.length < 14 && t.k !== "shark" && t.k !== "megalodon") {
      const c = _C._() * 6.28,
        s = 2 + ((_C._() * 3) | 0),
        f = [[i.x, i.y]];
      let u = i.x,
        d = i.y;
      for (let h = 0; h < s; h++)
        ((u += Math.cos(c + (_C._() - 0.5)) * 4), (d += Math.sin(c + (_C._() - 0.5)) * 4), f.push([u, d]));
      t.cr.push(f);
    }
    (_C.Ha(n, l, 3),
      _C.playSfxCue("crack", 0.6),
      (_C.R.objHits = _C.R.objHits || []).push({ k: t.k, d: +e.toFixed(2), dmg: +t.dmg.toFixed(2), hp: t.hp, why: o }),
      t.dmg >= t.hp - 1e-9 && _C.Ds(t, o));
  }

function Ds(t, e) {
    if (t.gone) return;
    ((t.gone = !0), t.body && _C.jt.remove(_C.xe, t.body));
    const n = t.x,
      l = t.y;
    for (let o = 0; o < 14; o++)
      _C.At.push({
        t: t.k === "diamond" ? "glint" : "spark",
        x: n + (_C._() * 2 - 1) * 8,
        y: l + (_C._() * 2 - 1) * 8,
        vx: (_C._() * 2 - 1) * 1.4,
        vy: -_C._() * 1.6,
        life: 30 + _C._() * 30,
        max: 60,
      });
    if (t.k === "pool") {
      const o = Math.min(150, Math.round(((t.w - 6) * t.d) / 5));
      for (let i = 0; i < o; i++)
        _C.Kn.push({
          x: n - t.w / 2 + 3 + _C._() * (t.w - 6),
          y: l - 4 - _C._() * t.d,
          vx: (_C._() * 2 - 1) * 0.4,
          vy: 0,
          budget: _C.$e.cells,
          life: _C.$e.life,
          dir: _C._() < 0.5 ? -1 : 1,
          water: !1,
        });
    }
    if (t.k === "ghost") {
      for (let o = 0; o < 22; o++) {
        const i = _C._() * 6.28,
          c = ((_C._() * 2 - 1) * t.len) / 2;
        _C.At.push({
          t: "gshard",
          x: t.x + c * Math.cos(t.ang),
          y: t.y + c * Math.sin(t.ang),
          vx: Math.cos(i) * (0.5 + _C._() * 1.4),
          vy: -0.6 - _C._() * 1.6,
          life: 45 + _C._() * 30,
          max: 75,
          s: _C._() < 0.5 ? 3 : 2,
        });
      }
      _C.Ha(n, l, 6);
    }
    if (t.k === "shot") {
      for (let o = 0; o < 26; o++) {
        const i = _C._() * 6.28;
        _C.At.push({
          t: "gshard",
          x: n + (_C._() * 2 - 1) * 13,
          y: l + (_C._() * 2 - 1) * 12,
          vx: Math.cos(i) * (0.6 + _C._() * 1.6),
          vy: -0.8 - _C._() * 1.8,
          life: 45 + _C._() * 30,
          max: 75,
          s: _C._() < 0.5 ? 3 : 2,
        });
      }
      (_C.Ha(n, l - 6, 8), _C.de.push({ txt: "SHATTERED", x: n, y: l - 24, f: _C.simFrame }));
    }
    if (t.k === "shark" && t.value) {
      _C.awardBonusMoney(t.value, n, l, "SHARK DOWN!");
      for (let o = 0; o < 14; o++)
        _C.At.push({ t: "coin", x: n, y: l, vx: (_C._() * 2 - 1) * 1.2, vy: -1 - _C._() * 1.5, life: 60, max: 60 });
    }
    if (t.k === "megalodon" && t.value) {
      _C.awardBonusMoney(t.value, n, l, "BIG SHARK DOWN!");
      for (let o = 0; o < 14; o++)
        _C.At.push({ t: "coin", x: n, y: l, vx: (_C._() * 2 - 1) * 1.2, vy: -1 - _C._() * 1.5, life: 60, max: 60 });
    }
    if (t.k === "dpane") {
      for (let o = 0; o < 18; o++) {
        const i = _C._() * 6.28,
          c = ((_C._() * 2 - 1) * t.len) / 2;
        _C.At.push({
          t: "gshard",
          x: t.x + c * Math.cos(t.tilt),
          y: t.y + c * Math.sin(t.tilt),
          vx: Math.cos(i) * (0.5 + _C._() * 1.4),
          vy: -0.4 - _C._() * 1.4,
          life: 45 + _C._() * 30,
          max: 75,
          s: _C._() < 0.5 ? 3 : 2,
        });
      }
      _C.Ha(n, l, 6);
      for (const o of _C.boardObjects)
        o !== t &&
          o.k === "dpane" &&
          o.grp === t.grp &&
          !o.gone &&
          ((o.dmg = Math.min(o.hp - 1, o.dmg + 2)), (o.hitF = _C.simFrame));
    }
    if ((t.k === "diamond" || t.k === "piggy") && t.value) {
      _C.awardBonusMoney(t.value, n, l, t.k === "diamond" ? "DIAMOND!" : "PIGGY BANK!");
      for (let o = 0; o < 20; o++)
        _C.At.push({
          t: "coin",
          x: n + (_C._() * 2 - 1) * 6,
          y: l,
          vx: (_C._() * 2 - 1) * 1.2,
          vy: -1 - _C._() * 1.5,
          life: 70,
          max: 70,
        });
    }
    ((_C.R.broken = _C.R.broken || []).push({ k: t.k, why: e, frame: _C.simFrame, value: t.value || 0 }),
      (_C.dt += 2),
      _C.playSfxCue(t.k === "pool" ? "pop" : "shatter", 0.8));
  }

function awardBonusMoney(t, e, n, l) {
    ((_C.levelEarned += t), (_C.runBank += t));
    const o = _C.Ce[_C.levelIndex];
    ((o.earned += t),
      !o.reached && _C.runBank >= _C.co() && _C.s2(),
      _C.de.push({ txt: "+" + _C.zi(t), x: e, y: n - 12, f: _C.simFrame }),
      l && (_C.Je = { txt: l, v: t, f: _C.simFrame, t: performance.now() }),
      (_C.R.payouts = _C.R.payouts || []).push({ v: t, big: l || null, f: _C.simFrame, bank: _C.runBank }),
      (_C.dt += 2),
      _C.playSfxCue("coin"));
  }

function Hs(t, e) {
    if (t.dissolved) return;
    ((t.dissolved = !0), (t.eatenWhy = e), _C.jt.remove(_C.xe, t));
    const n = _C.activeBalls.indexOf(t);
    n >= 0 && _C.activeBalls.splice(n, 1);
  }

_C.Ih = (t) => !t.fanOn || (_C.simFrame / 60) % (t.fanOn + t.fanOff) < t.fanOn;

function t3(t) {
    for (const e of _C.boardObjects) {
      if (e.gone) continue;
      const n = t.position.x,
        l = t.position.y;
      if (
        (e.k === "vent" &&
          Math.abs(n - e.x) < e.w / 2 &&
          Math.abs(l - e.y) < e.h / 2 &&
          (t.force.x += t.mass * _C.fo * 0.55 * e.s),
        e.k === "hole")
      ) {
        const o = e.x - n,
          i = e.y - l,
          c = Math.hypot(o, i);
        if (c < _C.d0.pull && c > 0.4) {
          const s = (_C.d0.k * (1 - c / _C.d0.pull)) / c;
          ((t.force.x += t.mass * _C.fo * s * o), (t.force.y += t.mass * _C.fo * s * i));
        }
      }
      if (
        e.fan &&
        _C.Ih(e) &&
        (e.fan > 0 ? n > e.x + 4 && n < e.x + _C.Rr.reach : n < e.x - 4 && n > e.x - _C.Rr.reach) &&
        Math.abs(l - (e.y - 12)) < _C.Rr.h / 2 &&
        !(e.fan > 0 ? n > _C.S - _C.Et - 2 : n < _C.Et + 2)
      )
        t.force.x += t.mass * _C.fo * (e.fanK || _C.Rr.k) * e.fan * (t.heavy ? 0 : t.feather ? _C.vs.featherK / _C.vs.k : 1);
      else if (e.k === "geyser" && _C.Qu(e) && Math.abs(n - e.x) < e.w / 2 && l > _C.Ct - _C.Rl.airH && l < _C.xt)
        ((t.force.y -= t.mass * _C.fo * (l > _C.Ct ? _C.Rl.lift : _C.Rl.airLift * (1 - (_C.Ct - l) / _C.Rl.airH))),
          _C.cn(t) && ((_C.R.geyser = _C.R.geyser || 0), _C.R.geyser++));
      else if (e.k === "magnet" && _C.cn(t) && (_C.simFrame / 60) % (e.on + e.off) < e.on) {
        const o = e.x - n,
          i = e.y - l,
          c = Math.hypot(o, i);
        if (c < e.R && c > 1) {
          const s = (t.mass * _C.fo * 1.2 * (1 - c / e.R)) / c;
          ((t.force.x += o * s), (t.force.y += i * s));
        }
      } else
        e.k === "flip" &&
          Math.abs(n - e.x) < e.w / 2 &&
          Math.abs(l - e.y) < e.h / 2 &&
          ((t.flipT = (t.flipT || 0) + 1), t.flipT < 50 && (t.force.y -= t.mass * _C.fo * 1.7));
    }
  }

function e3() {
    for (const t of _C.boardObjects) {
      if (t.gone || t.k !== "pool") continue;
      const e = t.x - t.w / 2 + 3,
        n = t.x + t.w / 2 - 3,
        l = t.y - 4 - t.d;
      for (const o of _C.ul.concat(_C.ha)) {
        if (o.acidGone) continue;
        const i = o.position.x,
          c = o.position.y;
        i < e ||
          i > n ||
          c < l - 2 ||
          c > t.y ||
          (_C.jc(o),
          (o.eatA += (o.a0 * 0.75) / _C.qi.dissF),
          (o.acidDirty = !0),
          _C.ot.setVelocity(o, { x: o.velocity.x * _C.qi.drag, y: o.velocity.y * _C.qi.drag }),
          _C.Gt() < 0.4 && _C.At.push({ t: "fizz", x: i, y: l, vx: (_C.Gt() * 2 - 1) * 0.3, vy: -0.5, life: 25, max: 25 }),
          (_C.R.poolEat = _C.R.poolEat || {}),
          (_C.R.poolEat.loose = (_C.R.poolEat.loose || 0) + 1));
      }
    }
  }

function updateBoardTriggers() {
    const t = _C.activeBalls.concat(_C.On);
    e3();
    for (const e of _C.boardObjects) !e.gone && e.k === "shot" && !e.float && R3(e);
    for (const e of t) {
      if (e.dissolved || e.acidGone) continue;
      const n = e.position.x,
        l = e.position.y,
        o = e.velocity,
        i = _C.cn(e);
      let c = !1;
      if (!(_C.B.vault && i && _C.WA(e, n, l))) {
        for (const s of _C.boardObjects)
          if (!s.gone) {
            if (s.k === "goo" && Math.abs(n - s.x) < s.w / 2 && l > s.y - _C.Wc.h - _C.Et * (e.sc || 1) * 0.8 && l < s.y)
              (_C.ot.setVelocity(e, { x: o.x * _C.Wc.damp, y: Math.min(o.y * _C.Wc.damp, _C.Wc.vmax) }),
                (e.gooF = _C.simFrame),
                (e.gooO = s),
                (!s.splat || (_C.simFrame - s.splat.f > 20 && Math.abs(o.y) > 1.5)) &&
                  ((s.splat = { f: _C.simFrame, x: n }), Math.abs(o.y) > 1.5 && ((_C.dt += 1), _C.playSfxCue("thunk", 0.35, !0))),
                (_C.R.goo = _C.R.goo || 0),
                _C.R.goo++);
            else if (s.k === "pool" && Math.abs(n - s.x) < s.w / 2 - 3 && l > s.y - 4 - s.d - _C.Et * 0.4 && l < s.y)
              (_C.ot.setVelocity(e, { x: o.x * _C.qi.drag, y: o.y * _C.qi.drag }),
                e.item === "acid"
                  ? e.hitInfo || (e.hitInfo = { label: "pool", pane: null })
                  : (_C.jc(e),
                    (e.eatA += i ? (e.a0 * (1 - _C.yi.minF)) / _C.qi.ballF : (e.a0 * 0.75) / _C.qi.dissF),
                    (e.acidDirty = !0),
                    i &&
                      (e.poolF0 == null && (e.poolF0 = _C.simFrame),
                      (e.poolO = s),
                      (e.poolF = _C.simFrame),
                      _C._() < 0.35 &&
                        _C.bo.push({
                          x: n + (_C._() * 2 - 1) * 6,
                          y: l + (_C._() * 2 - 1) * 5,
                          r: _C._() < 0.3 ? 1 : 0.5,
                          ph: _C._() * 6,
                          life: 200,
                          acid: 1,
                        })),
                    _C._() < 0.6 &&
                      _C.At.push({
                        t: "fizz",
                        x: n + (_C._() * 2 - 1) * 6,
                        y: s.y - 4 - s.d,
                        vx: (_C._() * 2 - 1) * 0.3,
                        vy: -0.5,
                        life: 25,
                        max: 25,
                      }),
                    _C._() < 0.1 && _C.playSfxCue("fizz")));
            else if (s.k === "portal" && i && !(e.portF > _C.simFrame)) {
              const f = Math.hypot(n - s.x, l - s.y) < 11,
                u = Math.hypot(n - s.x2, l - s.y2) < 11;
              (f || u) &&
                (_C.ot.setPosition(e, f ? { x: s.x2, y: s.y2 } : { x: s.x, y: s.y }),
                (e.portF = _C.simFrame + 45),
                (s.useF = _C.simFrame),
                _C.playSfxCue("tink", 0.8),
                (_C.R.portals = _C.R.portals || 0),
                _C.R.portals++);
            } else if (s.k === "flip" && Math.abs(n - s.x) < s.w / 2 && Math.abs(l - s.y) < s.h / 2) c = !0;
            else if (s.k === "star" && i && Math.hypot(n - s.x, l - s.y) < _C.bc.r + _C.Et * 0.5) o3(s, e);
            else if (s.k === "splitter" && i && !e.split && _C.vv(e, s, _C.x0.r + _C.Et)) l3(e, s);
            else if (
              s.k === "conveyor" &&
              Math.abs(n - s.x) < (s.len / 2) * s.sc &&
              Math.abs(l - (s.y - 4 * s.sc - _C.Et)) < 2.5
            )
              _C.ot.setVelocity(e, { x: o.x + (s.belt - o.x) * 0.15, y: o.y });
            else if (s.k === "ring" && i && !s.gone && !(e.ringF > _C.simFrame))
              l - o.y < s.y &&
                l >= s.y &&
                Math.abs(n - s.x) < s.rw - 3 &&
                ((s.gone = !0), (e.ringF = _C.simFrame + 30), (s.useF = _C.simFrame), _C.awardBonusMoney(s.value, s.x, s.y));
            else if (
              s.k === "shot" &&
              !s.float &&
              i &&
              !e.shotPaid &&
              Math.abs(n - s.x) < _C.ln.hw &&
              l > s.y + _C.ln.top &&
              l < s.y + _C.ln.bot
            )
              ((e.shotPaid = !0), (s.useF = _C.simFrame), _C.awardBonusMoney(s.value, s.x, s.y - 14, "SHOT GLASS!"));
            else if (s.k === "hole" && i && Math.hypot(n - s.x, l - s.y) < _C.d0.eat) {
              (_C.Hs(e, "BLACK HOLE"), (s.useF = _C.simFrame));
              for (let f = 0; f < 14; f++) {
                const u = _C._() * 6.28;
                _C.At.push({
                  t: "spark",
                  x: s.x,
                  y: s.y,
                  vx: Math.cos(u) * 1.4,
                  vy: Math.sin(u) * 1.4,
                  life: 24,
                  max: 24,
                });
              }
              (_C.de.push({ txt: "SUCKED IN!", x: s.x, y: s.y - 18, f: _C.simFrame }),
                (_C.dt += 1),
                _C.playSfxCue("thunk", 0.8),
                (_C.R.holeEat = _C.R.holeEat || 0),
                _C.R.holeEat++);
              break;
            } else if (s.k === "worm" && i && !(e.wormF > _C.simFrame) && Math.hypot(n - s.x, l - s.y) < _C.h0.r) {
              const f = _C.boardObjects.find((u) => u !== s && u.k === "worm" && u.pair === s.pair && !u.gone);
              if (f) {
                const u = Math.hypot(o.x, o.y) || 1,
                  d = o.x / u,
                  h = o.y / u;
                (_C.ot.setPosition(e, { x: f.x + d * (_C.h0.r + _C.Et + 3), y: f.y + h * (_C.h0.r + _C.Et + 3) }),
                  _C.ot.setVelocity(e, { x: 0, y: 0 }),
                  _C.ot.setAngularVelocity(e, 0),
                  (e.wormF = _C.simFrame + 22),
                  (s.useF = f.useF = _C.simFrame),
                  _C.de.push({ txt: "WORMHOLE", x: f.x, y: f.y - 16, f: _C.simFrame }),
                  (_C.dt += 1),
                  _C.playSfxCue("tink", 0.9),
                  (_C.R.worm = _C.R.worm || 0),
                  _C.R.worm++);
              }
            } else if (s.k === "gold" && i) {
              if (Math.hypot(n - s.x, l - s.y) < _C._d.r + _C.Et) {
                ((s.gone = !0),
                  (e.gold = !0),
                  (s.useF = _C.simFrame),
                  _C.de.push({ txt: "GOLD BALL!", x: s.x, y: s.y - 16, f: _C.simFrame }),
                  (_C.dt += 1),
                  _C.playSfxCue("coin"));
                for (let f = 0; f < 16; f++)
                  _C.At.push({ t: "coin", x: s.x, y: s.y, vx: (_C._() * 2 - 1) * 1.3, vy: -_C._() * 1.6, life: 50, max: 50 });
                ((_C.R.gold = _C.R.gold || 0), _C.R.gold++);
              }
            } else if (s.k === "pup" && i) {
              if (Math.hypot(n - s.x, l - s.y) < _C.Jh.r + _C.Et) {
                ((s.gone = !0),
                  (s.useF = _C.simFrame),
                  s.typ === "acid"
                    ? (_C.og(e), _C.de.push({ txt: "ACID!", x: s.x, y: s.y - 18, f: _C.simFrame, big: 1.15, life: 80 }))
                    : s.typ === "heavy"
                      ? ((_C.Ya = "heavy"), _C.de.push({ txt: "HEAVY UP!", x: s.x, y: s.y - 16, f: _C.simFrame }))
                      : (_C.ballsLeft++,
                        _C.ci++,
                        (_C.zc = _C.simFrame),
                        _C.de.push({ txt: "+1 BALL", x: s.x, y: s.y - 18, f: _C.simFrame, big: 1.15, life: 80 })),
                  (_C.dt += 1),
                  _C.playSfxCue("coin"));
                for (let f = 0; f < 16; f++)
                  _C.At.push({ t: "coin", x: s.x, y: s.y, vx: (_C._() * 2 - 1) * 1.3, vy: -_C._() * 1.6, life: 50, max: 50 });
                ((_C.R.pups = _C.R.pups || 0), _C.R.pups++);
              }
            } else if ((s.k === "shark" || s.k === "megalodon") && i) {
              const sL = s.k === "megalodon" ? _C.Mgd.L : _C.Gn.L,
                sH = s.k === "megalodon" ? _C.Mgd.H : _C.Gn.H,
                f = (n - s.x) * s.face,
                u = l - s.y;
              if (f > -1 && f < sL / 2 + _C.Et * 0.5 && Math.abs(u) < sH / 2 + _C.Et * 0.55) {
                (_C.Hs(e, "SHARK"), (s.chompF = _C.simFrame));
                for (let d = 0; d < 10; d++)
                  _C.At.push({ t: "spark", x: n, y: l, vx: (_C._() * 2 - 1) * 1.2, vy: -_C._() * 1.2, life: 20, max: 20 });
                (_C.de.push({ txt: "CHOMP!", x: s.x, y: s.y - 16, f: _C.simFrame }),
                  (_C.dt += 1),
                  _C.playSfxCue("thunk", 0.7),
                  (_C.R.sharkEat = _C.R.sharkEat || 0),
                  _C.R.sharkEat++);
                break;
              }
            } else if (s.k === "vessel" && i && !e.vesPaid) {
              const f = _C.Hi[s.v];
              Math.abs(n - s.x) < f.hw &&
                l > s.y + f.top &&
                l < s.y + f.bot &&
                ((e.vesPaid = !0), (s.useF = _C.simFrame), _C.awardBonusMoney(s.value, s.x, s.y + f.top - 8, null));
            } else if (s.k === "hippo" && !s.full && i && Math.abs(n - s.x) < 12.5 && l > s.y - 19 && l < s.y + 4) {
              (_C.Hs(e, "EATEN"),
                (s.useF = _C.simFrame),
                (s.ate = (s.ate || 0) + 1),
                s.ate >= (s.cap || 3) && ((s.full = !0), (s.fullF = _C.simFrame), _C.hippoFull(s)),
                _C.awardBonusMoney(s.value, s.x, s.y - 30));
              for (let f = 0; f < 16; f++)
                _C.At.push({
                  t: "coin",
                  x: s.x + s.face * 20,
                  y: s.y + 8,
                  vx: s.face * (0.5 + _C._()),
                  vy: _C._() * 0.5,
                  life: 60,
                  max: 60,
                });
              break;
            } else if (s.k === "wheel" && i && !_C.ju(s) && Math.abs(n - s.x) < 13 && l > s.y - 8 && l < s.y + 11) {
              (_C.Hs(e, "WHEEL"), (s.useF = _C.simFrame), _C.Hh(s), (s.q = (s.q || 0) + 1), s.busy || Bx(s));
              break;
            } else if (s.k === "slot" && i && !_C.ju(s) && Math.abs(n - s.x) < 10 && l > s.y - 16 && l < s.y + 12) {
              (_C.Hs(e, "SLOT"), (s.spinF = _C.simFrame), _C.Hh(s));
              const f = _C._(),
                u = f < 0.3 ? 0 : f < 0.6 ? 1 : f < 0.85 ? 2 : f < 0.97 ? 4 : 10;
              if (((s.res = u), u)) {
                const d = _C.Lo(s.value * u);
                ((s.pay = d), Lh(() => _C.awardBonusMoney(d, s.x, s.y - 26, u >= 4 ? "JACKPOT!" : null), 60));
              } else s.pay = 0;
              break;
            }
          }
        !c && e.flipT && _C._() < 0.03 && (e.flipT = 0);
      }
    }
  }

_C._c = [];

function Lh(t, e) {
    _C._c.push({ fn: t, f: _C.simFrame + e });
  }

function o3(t, e) {
    t.gone = !0;
    const n = (e.starN = (e.starN || 0) + 1);
    let l = 0;
    n >= 5
      ? ((l = 25), _C.awardBonusMoney(25, t.x, t.y - 20, "STAR BONUS! " + _C.formatDollars(25)))
      : t.value &&
        ((l = t.value * n),
        _C.awardBonusMoney(l, t.x, t.y, n >= 3 ? "STAR COMBO X" + n : null),
        n >= 2 && _C.de.push({ txt: "X" + n, x: t.x, y: t.y - 22, f: _C.simFrame }));
    for (let o = 0; o < 10; o++) {
      const i = (o / 10) * 6.28;
      _C.At.push({ t: "glint", x: t.x, y: t.y, vx: Math.cos(i) * 1.2, vy: Math.sin(i) * 1.2, life: 22, max: 22 });
    }
    (_C.R.stars = _C.R.stars || []).push({ ball: e.no, n, v: l, f: _C.simFrame });
  }

function Cx(t) {
    (_C.ot.setDensity(t, _C.Vi * _C.Eo.dens),
      (t.frictionAir = _C.Eo.air),
      (t.restitution = _C.Eo.rest),
      (t.friction = _C.Eo.fric),
      (t.W = _C.Eo.W * Math.max(0.25, _C.B.ball.weight)),
      (t.feather = !0),
      (t.heavy = !1),
      (t.split = !0));
  }

function l3(t, e) {
    const n = t.position.x,
      l = t.position.y,
      o = { x: t.velocity.x, y: t.velocity.y };
    (Cx(t), (e.gone = !0), (e.useF = _C.simFrame));
    const i = _C.on.polygon(n, l, _C.uo.sides, _C.Et, {
      density: _C.Vi * _C.Eo.dens,
      friction: _C.Eo.fric,
      frictionStatic: _C.uo.frictionStatic,
      restitution: _C.Eo.rest,
      frictionAir: _C.Eo.air,
      label: "ball",
    });
    (Cx(i), (i.lh = {}), (i.wet = !1), (i.restT = 0), (i.settleT = 0), (i.no = ++_C.t1));
    const c = _C.Et + 0.6,
      s = _C.at(n - c, _C.Et, _C.S - _C.Et - 2 * c),
      f = s + 2 * c;
    (_C.ot.setPosition(t, { x: s, y: l }),
      _C.ot.setPosition(i, { x: f, y: l }),
      _C.ot.setVelocity(t, { x: o.x * 0.5 - _C.x0.vx, y: o.y * 0.5 }),
      _C.ot.setVelocity(i, { x: o.x * 0.5 + _C.x0.vx, y: o.y * 0.5 }),
      _C.activeBalls.push(i),
      _C.jt.add(_C.xe, i));
    const u = _C.El.findIndex((d) => d.b === t);
    _C.El.splice(u >= 0 ? u : _C.El.length, 0, { b: i, f: _C.simFrame, item: null, done: !1 });
    for (let d = 0; d < 12; d++) {
      const h = (d / 12) * 6.28;
      _C.At.push({ t: "spark", x: n, y: l, vx: Math.cos(h) * 1.3, vy: Math.sin(h) * 1.3, life: 20, max: 20 });
    }
    (_C.de.push({ txt: "SPLIT!", x: n, y: l - 18, f: _C.simFrame }),
      (_C.dt += 1),
      _C.playSfxCue("tink", 0.9),
      (_C.R.splits = _C.R.splits || []).push({ ball: t.no, nb: i.no, f: _C.simFrame }));
  }

const Fx = (t) => {
    const e = Math.sin(t * 127.1 + 311.7) * 43758.5453;
    return e - Math.floor(e);
  };

function a3() {
    const t = _C.B.wind;
    if (!t) return null;
    const e = _C.simFrame / 60 + t.ph,
      n = Math.floor(e / t.P),
      l = e - n * t.P,
      o = t.P - t.gust,
      i = Fx(t.seed + n) < 0.5 ? -1 : 1;
    if (l >= o) {
      const c = (l - o) / t.gust;
      return { ph: "gust", dir: i, f: i * Math.min(1, Math.sin(Math.PI * c) * 2.5) };
    }
    return l >= o - _C.vs.tel / 60 ? { ph: "tel", dir: i, f: 0 } : { ph: "calm", dir: i, f: 0 };
  }

_C.Bs = null;
_C.Da = null;

function Dh() {
    const t = _C.B && _C.B.wzone;
    if (!t) return null;
    const e = _C.simFrame / 60,
      n = t.gust + t.pause,
      l = Math.floor(e / n),
      o = e - l * n,
      i = l % 2 === 0 ? 1 : -1;
    return { ph: o < t.gust ? "gust" : "calm", dir: i, f: o < t.gust ? i : 0, top: t.top, bot: t.bot, k: t.k, u: o };
  }

function i3() {
    _C.Da = _C.Dh();
    const t = _C.Da;
    if (!(!t || t.ph !== "gust"))
      for (let e = 0; e < 5; e++)
        _C.Gt() > 0.75 ||
          _C.At.push({
            t: "wdust",
            x: t.dir > 0 ? -2 : _C.S + 2,
            y: t.top + _C.Gt() * (t.bot - t.top),
            vx: t.dir * (2.2 + _C.Gt() * 2.5),
            vy: (_C.Gt() - 0.5) * 0.25,
            life: 90,
            max: 90,
            g: 1,
          });
  }

function r3() {
    const t = _C.Da;
    if (!t || _C.Ao || _C.currentScreen || _C.He || _C.K) return;
    const e = (t.top + t.bot) / 2,
      n = t.bot - t.top;
    t.ph === "gust"
      ? ((_C.ctx2d.fillStyle = "rgba(200,230,255,0.08)"),
        _C.ctx2d.fillRect(0, t.top, _C.S, n),
        _C.drawPixelText(t.dir > 0 ? ">>>" : "<<<", _C.S / 2, e - 6, 2.5, "rgb(220,240,255)", 1))
      : ((_C.ctx2d.fillStyle = "rgba(180,200,210,0.04)"),
        _C.ctx2d.fillRect(0, t.top, _C.S, n),
        _C.drawPixelText("CALM", _C.S / 2, e - 5, 2, "rgb(230,240,246)", 1));
  }

function s3() {
    _C.Bs = a3();
    const t = _C.Bs;
    if (!t || t.ph === "calm") return;
    const e = t.ph === "gust",
      n = e ? 2 * Math.abs(t.f) : 0.35;
    for (let l = 0; l < 3; l++)
      _C.Gt() >= n - l ||
        _C.At.push({
          t: "wdust",
          x: t.dir > 0 ? -2 : _C.S + 2,
          y: _C.vt + _C.Gt() * 512,
          vx: t.dir * (e ? 2.5 + _C.Gt() * 2.5 : 0.8 + _C.Gt() * 0.6),
          vy: (_C.Gt() - 0.5) * 0.3,
          life: 140,
          max: 140,
          g: e,
        });
    e && (_C.R.windF = (_C.R.windF || 0) + 1);
  }

function c3(t, e) {
    const n = _C.$t[t.pane];
    if (!(!n || !n.boss || n.bossPaid)) {
      ((n.bossPaid = !0), (n.bossF = _C.simFrame), _C.awardBonusMoney(n.jack, e, n.y, "BOSS PANE!"));
      for (let l = 0; l < 30; l++)
        _C.At.push({
          t: "coin",
          x: e + (_C._() * 2 - 1) * 10,
          y: n.y,
          vx: (_C._() * 2 - 1) * 1.6,
          vy: -1 - _C._() * 2,
          life: 80,
          max: 80,
        });
      (_C.R.boss = _C.R.boss || []).push({ pane: t.pane, v: n.jack, f: _C.simFrame });
    }
  }

function f3() {
    _C.$t.forEach((t, e) => {
      if (!t.boss) return;
      let n = null;
      for (const u of _C.Fe)
        u.pane === e &&
          ((!n || u.x1 - u.x0 > n.x1 - n.x0) && (n = u),
          t.bossPaid ||
            ((_C.ctx2d.fillStyle = `rgba(255,70,60,${(0.13 + 0.05 * Math.sin(_C.simFrame / 12)).toFixed(3)})`),
            _C.ctx2d.fillRect(u.x0, t.y, u.x1 - u.x0, t.h)));
      if (!n) return;
      const l = Math.round(n.x0 + n.x1) / 2,
        o = Math.round((t.y + t.h / 2) * 2) / 2,
        i = Math.max(3, Math.min(6, Math.round(t.h / 3))),
        c = t.bossPaid,
        s = !c && _C.simFrame % 180 < 6,
        f = "rgba(30,10,20,0.92)";
      if (c) {
        _C.ctx2d.fillStyle = f;
        for (const u of [-1, 1]) {
          const d = l + u * 12;
          for (let h = -2; h <= 2; h++)
            (_C.ctx2d.fillRect(d + h - 0.5, o - 2 + h - 0.5, 1.5, 1.5), _C.ctx2d.fillRect(d + h - 0.5, o - 2 - h - 0.5, 1.5, 1.5));
        }
        _C.ctx2d.fillRect(l - 6, o + i / 2 + 2, 12, 1.5);
      } else {
        for (const d of [-1, 1]) {
          const h = l + d * 12;
          ((_C.ctx2d.fillStyle = f),
            _C.ctx2d.save(),
            _C.ctx2d.translate(h, o - i / 2 - 2),
            _C.ctx2d.rotate(d * 0.35),
            _C.ctx2d.fillRect(-4.5, -1, 9, 2),
            _C.ctx2d.restore(),
            s
              ? _C.ctx2d.fillRect(h - 3.5, o - 0.5, 7, 1.5)
              : (_C.ctx2d.fillRect(h - 4, o - i / 2 - 0.5, 8, i + 1),
                (_C.ctx2d.fillStyle = "rgb(255,250,240)"),
                _C.ctx2d.fillRect(h - 3.5, o - i / 2, 7, i),
                (_C.ctx2d.fillStyle = "rgb(210,30,40)"),
                _C.ctx2d.fillRect(h - 1.5 - d, o - 1, 3, 3),
                (_C.ctx2d.fillStyle = f),
                _C.ctx2d.fillRect(h - 0.5 - d, o, 1, 1)));
        }
        const u = o + i / 2 + 2.5;
        ((_C.ctx2d.fillStyle = f), _C.ctx2d.fillRect(l - 8, u, 16, 3.5), (_C.ctx2d.fillStyle = "rgb(255,250,240)"));
        for (let d = -7; d <= 5; d += 3) (_C.ctx2d.fillRect(l + d, u, 1.5, 1.5), _C.ctx2d.fillRect(l + d + 1, u + 2, 1.5, 1.5));
        _C.wh("BOSS " + _C.zi(t.jack), l, t.y + t.h + 4, 1.5, _C.jn, 1, 120);
      }
    });
  }

function u3() {
    const t = _C.Bs;
    if (!t || _C.Ao || _C.currentScreen || _C.He || _C.K) return;
    const e = t.dir > 0 ? ">>>" : "<<<";
    t.ph === "tel"
      ? ((_C.simFrame >> 3) & 1) === 0 && _C.drawPixelText("WIND " + e, _C.S / 2, 46, 2, "rgb(200,235,255)", 1)
      : t.ph === "gust" && _C.drawPixelText("WIND " + e, _C.S / 2, 46, 2, "rgb(255,255,255)", 1);
  }

_C.oo = {
      R: 36,
      cy: 52,
      F: 120,
      cols: ["rgb(220,50,50)", "rgb(80,200,90)", "rgb(70,140,240)", "rgb(240,200,60)"],
      div: [0, 1, 2, 4],
      word: ["RED - NO WIN", "FULL DEBT!", "HALF DEBT!", "QUARTER DEBT!"],
      roll: () => Math.min(3, Math.floor(Math.random() * 4)),
    };
_C.zu = (t) => (t ? _C.Lo((_C.Xt().debt || 50) / _C.oo.div[t]) : 0);

function Ix(t, e) {
    if (t.spinF == null) return t.wa || 0;
    const n = Math.min(1, (e - t.spinF) / _C.oo.F),
      l = 1 - Math.pow(1 - n, 3);
    return t.wa0 + (t.wa1 - t.wa0) * l;
  }

const Lx = 3;

function ju(t) {
    return (t.uses || 0) >= Lx;
  }

function Hh(t) {
    ((t.uses = (t.uses || 0) + 1), (t.useT = performance.now()), t.uses >= Lx && (t.breakPend = !0));
  }

function Dx(t, e, n, l, o) {
    const i = performance.now(),
      c = Math.random;
    ((t.brokeT = i), (t.smokeT = i), (t.breakPend = !1), (_C.dt += 2), _C.playSfxCue("devBreak"));
    for (let s = 0; s < 14; s++) {
      const f = c() * 6.28;
      _C.At.push({
        t: "spark",
        x: e + (c() * 2 - 1) * l * 0.4,
        y: n + (c() * 2 - 1) * 8,
        vx: Math.cos(f) * (0.6 + c() * 1.6),
        vy: Math.sin(f) * 1.4 - 1,
        life: 30 + c() * 25,
        max: 55,
      });
    }
    for (let s = 0; s < 10; s++)
      _C.At.push({
        t: "smoke",
        x: e + (c() * 2 - 1) * l * 0.3,
        y: n - 4,
        vx: (c() * 2 - 1) * 0.25,
        vy: -0.3 - c() * 0.4,
        life: 60 + c() * 40,
        max: 100,
      });
    ((_C.me = Math.max(_C.me, 2)),
      _C.de.push({ txt: "BROKEN!", x: e, y: n - 30, f: _C.simFrame }),
      (_C.R.devBreak = _C.R.devBreak || []).push({
        k: o,
        x: Math.round(e),
        t: Math.round(i),
        snd: !!(_C.ut && _C.Ot.sound),
        sfxN: _C.Xf,
      }));
  }

function d3() {
    const t = performance.now(),
      e = Math.random;
    for (const n of _C.boardObjects)
      if (!(n.gone || (n.k !== "slot" && n.k !== "wheel"))) {
        if (n.breakPend && n.brokeT == null) {
          let l;
          (n.k === "slot"
            ? (l = t - (n.useT || 0) >= 1300 && _C.simFrame - (n.spinF || 0) >= 64)
            : (n.busy || n.q > 0 ? (n.idleT = null) : n.idleT == null && (n.idleT = t),
              (l = n.idleT != null && t - n.idleT >= 700)),
            l && Dx(n, n.x, n.k === "wheel" ? n.y - _C.oo.cy : n.y - 8, 40, n.k));
        }
        if (n.brokeT != null && t - n.smokeT >= 420) {
          n.smokeT = t;
          const l = n.k === "wheel" ? n.x + 8 : n.x + 4,
            o = n.k === "wheel" ? n.y - _C.oo.cy - 20 : n.y - 28;
          (_C.At.push({
            t: "smoke",
            x: l + (e() * 2 - 1) * 4,
            y: o,
            vx: (e() * 2 - 1) * 0.15,
            vy: -0.35 - e() * 0.3,
            life: 70 + e() * 30,
            max: 100,
          }),
            e() < 0.25 &&
              _C.At.push({ t: "spark", x: l, y: o + 6, vx: (e() * 2 - 1) * 0.8, vy: -0.6 - e(), life: 20, max: 20 }));
        }
      }
    for (const n of _C.boardCups) {
      if (!n.jackCup || n.gone || n.dead || !n.body) continue;
      const l = (n.body.bounds.min.x + n.body.bounds.max.x) / 2,
        o = n.body.bounds.min.y;
      (n.breakPend && n.brokeT == null && t - (n.useT || 0) >= 600 && Dx(n, l, o + 10, n.sw, "jackcup"),
        n.brokeT != null &&
          t - n.smokeT >= 500 &&
          ((n.smokeT = t),
          _C.At.push({
            t: "smoke",
            x: l + (e() * 2 - 1) * n.sw * 0.3,
            y: o,
            vx: (e() * 2 - 1) * 0.15,
            vy: -0.35 - e() * 0.3,
            life: 70 + e() * 30,
            max: 100,
          })));
    }
  }

function Hx(t) {
    const e = document.createElement("canvas");
    ((e.width = t.width), (e.height = t.height));
    const n = e.getContext("2d");
    n.drawImage(t, 0, 0);
    try {
      const l = n.getImageData(0, 0, e.width, e.height),
        o = l.data;
      for (let i = 0; i < o.length; i += 4) {
        const c = o[i] * 0.3 + o[i + 1] * 0.59 + o[i + 2] * 0.11;
        ((o[i] = (o[i] * 0.35 + c * 0.65) * 0.55),
          (o[i + 1] = (o[i + 1] * 0.35 + c * 0.65) * 0.55),
          (o[i + 2] = (o[i + 2] * 0.35 + c * 0.65) * 0.6));
      }
      n.putImageData(l, 0, 0);
    } catch {}
    return e;
  }

function h3(t) {
    const e = t.mx0,
      n = t.mugy,
      l = t.sw,
      o = t.sh;
    ((_C.ctx2d.strokeStyle = "rgba(225,232,240,0.75)"),
      (_C.ctx2d.lineWidth = 0.7),
      _C.ctx2d.beginPath(),
      _C.ctx2d.moveTo(e + l * 0.22, n + o * 0.18),
      _C.ctx2d.lineTo(e + l * 0.34, n + o * 0.45),
      _C.ctx2d.lineTo(e + l * 0.28, n + o * 0.72),
      _C.ctx2d.moveTo(e + l * 0.34, n + o * 0.45),
      _C.ctx2d.lineTo(e + l * 0.5, n + o * 0.38),
      _C.ctx2d.lineTo(e + l * 0.62, n + o * 0.55),
      _C.ctx2d.moveTo(e + l * 0.78, n + o * 0.2),
      _C.ctx2d.lineTo(e + l * 0.7, n + o * 0.42),
      _C.ctx2d.lineTo(e + l * 0.76, n + o * 0.62),
      _C.ctx2d.stroke());
  }

function p3(t) {
    const e = performance.now(),
      n = e - t.brokeT;
    (_C.fillRect2d("rgb(92,26,32)", -20, -12, 40, 34),
      _C.fillRect2d("rgb(128,104,58)", -20, -12, 40, 2),
      _C.fillRect2d("rgb(120,34,42)", -20, -12, 2, 34),
      _C.fillRect2d("rgb(56,14,18)", 18, -12, 2, 34),
      _C.fillRect2d("rgba(0,0,0,0.35)", -20, 16, 40, 6),
      _C.fillRect2d("rgb(12,12,16)", -12, -12, 24, 24));
    for (let l = 0; l < 3; l++) _C.fillRect2d(["rgb(70,36,36)", "rgb(62,54,30)", "rgb(38,56,40)"][l], -13 + l * 9, -25, 7, 9);
    (_C.fillRect2d("rgb(44,44,50)", -15, -27, 30, 2),
      (_C.ctx2d.strokeStyle = "rgba(220,230,240,0.75)"),
      (_C.ctx2d.lineWidth = 0.6),
      _C.ctx2d.beginPath(),
      _C.ctx2d.moveTo(-9, -25),
      _C.ctx2d.lineTo(-4, -20),
      _C.ctx2d.lineTo(-6, -16),
      _C.ctx2d.moveTo(-4, -20),
      _C.ctx2d.lineTo(3, -22),
      _C.ctx2d.lineTo(8, -17),
      _C.ctx2d.moveTo(3, -22),
      _C.ctx2d.lineTo(5, -26),
      _C.ctx2d.moveTo(-10, -10),
      _C.ctx2d.lineTo(-3, -3),
      _C.ctx2d.lineTo(-7, 4),
      _C.ctx2d.moveTo(-3, -3),
      _C.ctx2d.lineTo(6, -6),
      _C.ctx2d.lineTo(10, 0),
      _C.ctx2d.moveTo(-3, -3),
      _C.ctx2d.lineTo(1, 9),
      _C.ctx2d.stroke());
    for (let l = 0; l < 5; l++)
      _C.fillRect2d(l === 2 && Math.floor(e / 170) % 7 === 0 ? "rgb(200,170,90)" : "rgb(52,40,24)", -16 + l * 8, -30, 2, 2);
    (_C.fillRect2d("rgb(90,90,98)", 20, -8, 2, 14),
      _C.fillRect2d("rgb(110,110,118)", 22, -8, 2, 2),
      (_C.ctx2d.strokeStyle = "rgb(110,110,118)"),
      (_C.ctx2d.lineWidth = 1.5),
      _C.ctx2d.beginPath(),
      _C.ctx2d.moveTo(23.75, -8),
      _C.ctx2d.lineTo(24.5, -13),
      _C.ctx2d.lineTo(29, -15),
      _C.ctx2d.stroke(),
      (_C.ctx2d.fillStyle = "rgb(120,28,28)"),
      _C.ctx2d.beginPath(),
      _C.ctx2d.arc(30, -15.5, 2.5, 0, 7),
      _C.ctx2d.fill(),
      n < 500 &&
        ((_C.ctx2d.fillStyle = `rgba(255,250,220,${(0.6 * (1 - n / 500)).toFixed(2)})`), _C.ctx2d.fillRect(-20, -30, 40, 52)),
      _C.A0("BROKEN", 0, -30, _C.Ou));
  }

function y3(t) {
    const e = performance.now(),
      n = e - t.brokeT,
      l = t.x,
      o = t.y - _C.oo.cy,
      i = _C.oo.R,
      c = (t.wa || 0) + 0.35;
    (_C.fillRect2d("rgb(50,50,60)", l - 2.5, o, 5, _C.oo.cy - 10),
      _C.fillRect2d("rgb(90,90,104)", l - 1.5, o, 1, _C.oo.cy - 10),
      _C.ctx2d.save(),
      _C.ctx2d.translate(l, o + 3),
      _C.ctx2d.rotate(0.12),
      _C.ctx2d.translate(-l, -o));
    const s = ["rgb(96,40,40)", "rgb(44,86,50)", "rgb(40,64,104)", "rgb(104,90,40)"];
    for (let f = 0; f < 4; f++)
      ((_C.ctx2d.fillStyle = s[f]),
        _C.ctx2d.beginPath(),
        _C.ctx2d.moveTo(l, o),
        _C.ctx2d.arc(l, o, i, c - Math.PI / 2 + (f * Math.PI) / 2, c - Math.PI / 2 + ((f + 1) * Math.PI) / 2),
        _C.ctx2d.closePath(),
        _C.ctx2d.fill());
    ((_C.ctx2d.strokeStyle = "rgb(150,144,128)"),
      (_C.ctx2d.lineWidth = 2),
      _C.ctx2d.beginPath(),
      _C.ctx2d.arc(l, o, i, 0.5, 5.6),
      _C.ctx2d.stroke(),
      (_C.ctx2d.strokeStyle = "rgba(20,20,26,0.85)"),
      (_C.ctx2d.lineWidth = 1.2));
    for (let f = 0; f < 4; f++) {
      const u = c - Math.PI / 2 + (f * Math.PI) / 2;
      (_C.ctx2d.beginPath(), _C.ctx2d.moveTo(l, o), _C.ctx2d.lineTo(l + Math.cos(u) * i, o + Math.sin(u) * i), _C.ctx2d.stroke());
    }
    ((_C.ctx2d.strokeStyle = "rgba(225,230,240,0.7)"),
      (_C.ctx2d.lineWidth = 0.7),
      _C.ctx2d.beginPath(),
      _C.ctx2d.moveTo(l + i * 0.9, o - 6),
      _C.ctx2d.lineTo(l + 12, o - 2),
      _C.ctx2d.lineTo(l + 16, o + 9),
      _C.ctx2d.moveTo(l + 12, o - 2),
      _C.ctx2d.lineTo(l + 4, o - 14),
      _C.ctx2d.moveTo(l - i * 0.8, o + 14),
      _C.ctx2d.lineTo(l - 10, o + 6),
      _C.ctx2d.lineTo(l - 14, o - 6),
      _C.ctx2d.stroke(),
      _C.fillRect2d("rgb(40,40,48)", l - 4, o - 4, 8, 8),
      _C.fillRect2d("rgb(110,110,118)", l - 1.5, o - 1.5, 3, 3),
      _C.ctx2d.restore(),
      (_C.ctx2d.fillStyle = "rgb(150,146,130)"),
      _C.ctx2d.beginPath(),
      _C.ctx2d.moveTo(l - 6, o - i - 7),
      _C.ctx2d.lineTo(l + 6, o - i - 7),
      _C.ctx2d.lineTo(l + 9, o - i + 3),
      _C.ctx2d.closePath(),
      _C.ctx2d.fill(),
      n < 500 &&
        ((_C.ctx2d.fillStyle = `rgba(255,250,220,${(0.5 * (1 - n / 500)).toFixed(2)})`),
        _C.ctx2d.beginPath(),
        _C.ctx2d.arc(l, o, i + 4, 0, 7),
        _C.ctx2d.fill()),
      _C.fillRect2d("rgb(48,50,58)", t.x - 18, t.y - 10, 5, 24),
      _C.fillRect2d("rgb(48,50,58)", t.x + 13, t.y - 10, 5, 24),
      _C.fillRect2d("rgb(48,50,58)", t.x - 18, t.y + 9.5, 36, 5),
      _C.fillRect2d("rgb(120,104,60)", t.x - 18, t.y - 10, 5, 1.5),
      _C.fillRect2d("rgb(120,104,60)", t.x + 13, t.y - 10, 5, 1.5),
      _C.fillRect2d("rgba(0,0,0,0.25)", t.x - 13, t.y - 10, 26, 19.5),
      _C.wh("BROKEN", t.x, t.y + 2, 1, _C.Ou, 1, 22));
  }

function Bx(t) {
    (t.q--, (t.busy = !0));
    const e = _C.oo.roll();
    t.wa0 = t.wa || 0;
    let n = (-(e + 0.5) * Math.PI) / 2;
    for (; n < t.wa0 + 6 * Math.PI;) n += 2 * Math.PI;
    ((t.wa1 = n),
      (t.spinF = _C.simFrame),
      (t.res = null),
      (t.next = e),
      _C.playSfxCue("tink", 0.7),
      Lh(() => {
        ((t.wa = t.wa1), (t.res = e), (t.resF = _C.simFrame));
        const l = _C.zu(e);
        ((_C.R.wheel = _C.R.wheel || []).push({ r: e, v: l, f: _C.simFrame }),
          l
            ? _C.awardBonusMoney(l, t.x, t.y - 52, _C.oo.word[e])
            : (_C.de.push({ txt: _C.formatDollars(0), x: t.x, y: t.y - 64, f: _C.simFrame }),
              (_C.Je = { txt: _C.oo.word[0], v: null, f: _C.simFrame, t: performance.now() }),
              (_C.dt += 1),
              _C.playSfxCue("tink", 0.5)),
          Lh(() => {
            ((t.busy = !1), t.q > 0 && Bx(t));
          }, 24));
      }, _C.oo.F));
  }

function x3() {
    if (!_C._c.length) return;
    const t = _C._c;
    _C._c = [];
    for (const e of t) e.f <= _C.simFrame ? e.fn() : _C._c.push(e);
  }

function g3(t, e, n) {
    const l = (n.supports && n.supports[0]) || e.position;
    let o = n.normal;
    (o.x * (e.position.x - l.x) + o.y * (e.position.y - l.y) < 0 && (o = { x: -o.x, y: -o.y }),
      _C.Ku.push({ o: t, d: e, pv: { ...(e.prevVel || e.velocity) }, n: { x: o.x, y: o.y }, sp: { x: l.x, y: l.y } }));
  }

function m3() {
    const t = _C.Ku;
    _C.Ku = [];
    for (const e of t) {
      const n = e.o,
        l = e.d,
        o = e.n;
      if (n.gone || l.dissolved || l.isStatic) continue;
      const i = e.pv,
        c = -(i.x * o.x + i.y * o.y),
        s = _C.cn(l);
      if (n.vx || n.vy || n.w1) {
        const u = e.sp.x - n.x,
          d = e.sp.y - n.y,
          h = (n.vx || 0) - (n.w1 || 0) * d,
          y = (n.vy || 0) + (n.w1 || 0) * u,
          x = (i.x - h) * o.x + (i.y - y) * o.y;
        if (x < 0) {
          let g = i.x - 1.45 * x * o.x,
            b = i.y - 1.45 * x * o.y;
          const m = Math.hypot(g, b);
          (m > 13 && ((g *= 13 / m), (b *= 13 / m)), _C.ot.setVelocity(l, { x: g, y: b }));
        }
      }
      if (s && n.k === "ghost" && o.y < -0.3 && c >= 0.6 && _C.simFrame - (l.gbF || -99) > 6) {
        const u = e.sp.x - n.x,
          d = e.sp.y - n.y,
          h = (n.vx || 0) - (n.w1 || 0) * d,
          y = (n.vy || 0) + (n.w1 || 0) * u,
          x = i.x - h,
          g = i.y - y,
          b = -(x * o.x + g * o.y);
        ((l.gbF = _C.simFrame), (l.gbo = l.gbo || {}));
        const m = (l.gbo[n.i] = (l.gbo[n.i] || 0) + 1);
        if (b >= 0.6 && m <= _C.ku) {
          const k = l.feather ? b * _C.Eo.bounce : Math.max(b * _C.z5, m === 1 ? 2.6 : 1.8),
            v = x + b * o.x,
            A = g + b * o.y;
          _C.ot.setVelocity(l, { x: h + v * 0.7 + o.x * k, y: y + A * 0.7 + o.y * k });
        }
      }
      if (
        (n.k === "conveyor" &&
          Math.abs(o.y) > 0.7 &&
          _C.ot.setVelocity(l, { x: l.velocity.x + (n.belt - l.velocity.x) * 0.3, y: l.velocity.y }),
        !s)
      )
        continue;
      (n.sticky && O3(n, l, e), n.k === "shot" && !n.float && c > _C.Yc.v0 && v3(n, l, e));
      const f = _C.simFrame - (n.hitT[l.no] || -99);
      if (s && l.gold && _C.kw[n.k] && c > 0.7 && f > 4) {
        ((n.hitT[l.no] = _C.simFrame), n.hp ? _C.Ls(n, n.hp, e.sp.x, e.sp.y, "gold") : _C.Ds(n, "gold"));
        for (let u = 0; u < 8; u++)
          _C.At.push({ t: "spark", x: e.sp.x, y: e.sp.y, vx: (_C._() * 2 - 1) * 1.2, vy: -_C._() * 1.4, life: 24, max: 24 });
        _C.playSfxCue("shatter", 0.7);
      } else if (n.hp && n.k !== "pool" && c > 1.2 && f > 6)
        ((n.hitT[l.no] = _C.simFrame),
          _C.Ls(
            n,
            n.k === "ghost" || n.k === "shark" || n.k === "megalodon" ? 1 : Math.max(1, $u(l)) * _C.Zi(l),
            e.sp.x,
            e.sp.y,
            "ball",
          ));
      else if (
        n.k === "pool" &&
        c > 0.6 &&
        f > 6 &&
        l.position.y < n.y - 4 &&
        Math.abs(l.position.x - n.x) < n.w / 2 - 3
      )
        ((n.hitT[l.no] = _C.simFrame), _C.Ls(n, _C.qi.k * $u(l) * (_C.Zi(l) > 1 ? 3 : 1), e.sp.x, e.sp.y, _C.Zi(l) > 1 ? "x2 ball" : "ball"));
      else if (n.k === "spikes" && f > 12) {
        ((n.hitT[l.no] = _C.simFrame),
          _C.jc(l),
          (l.eatA += l.a0 * 0.14),
          (l.acidDirty = !0),
          (_C.R.spiked = _C.R.spiked || 0),
          _C.R.spiked++);
        for (let u = 0; u < 5; u++)
          _C.At.push({ t: "spark", x: e.sp.x, y: e.sp.y, vx: (_C._() * 2 - 1) * 1, vy: -_C._() * 1.2, life: 20, max: 20 });
        _C.playSfxCue("tink", 0.9);
      }
    }
  }

function b3(t, e, n) {
    for (const [l, o] of [
      [t, e],
      [e, t],
    ]) {
      const i = l.poolO;
      if (!i || i.gone || _C.simFrame - l.poolF > 3 || l.dissolved || o.position.y > l.position.y - 2) continue;
      const c = "r" + o.no;
      _C.simFrame - (i.hitT[c] || -99) <= 6 ||
        ((i.hitT[c] = _C.simFrame),
        (_C.R.poolRelay = _C.R.poolRelay || []).push({ on: l.no, by: o.no, vn: +n.toFixed(2), x2: _C.Zi(o) > 1, f: _C.simFrame }),
        _C.Ls(
          i,
          _C.qi.k * $u(o) * (_C.Zi(o) > 1 ? 3 : 1),
          l.position.x,
          l.position.y - 4,
          _C.Zi(o) > 1 ? "x2 ball (on a dissolving ball)" : "ball (on a dissolving ball)",
        ));
    }
  }

function w3(t, e, n, l) {
    for (const o of _C.boardObjects) {
      if (o.gone) continue;
      const i = Math.hypot(o.x - t, o.y - e);
      if (i >= n + 10) continue;
      const c = 1 - Math.min(1, i / (n + 10));
      o.hp && _C.Ls(o, l * (o.k === "pool" ? 0.15 : 0.5) * c, o.x, o.y, "grenade");
    }
  }

const $u = (t) => t.W || _C.B.ball.weight;
_C.Yc = { hits: 3, v0: 1.5, cool: 10, restV: 0.5, restF: 30 };
_C.qo = {
      freeV: 0.3,
      underF: 12,
      rightK: 0.3,
      maxA: 0.4,
      d0: 7,
      ballK: 2.4,
      damp: 0.22,
      adamp: 0.18,
      wave: 1.2,
      catchK: 0.25,
      sinkPay: 2,
      geyK: 0.6,
      flipA: 1.2,
    };

function v3(t, e, n) {
    const l = "s" + e.no;
    if (_C.simFrame - (t.hitT[l] || -99) <= _C.Yc.cool) return;
    ((t.hitT[l] = _C.simFrame), (t.shotHits = (t.shotHits || 0) + 1), (t.hitF = _C.simFrame));
    const o = _C.Xu(t, n.sp.x, n.sp.y),
      i = _C._() * 6.28;
    (t.cr.push([
      [o.x, o.y],
      [o.x + Math.cos(i) * 4, o.y + Math.sin(i) * 4],
      [o.x + Math.cos(i + 0.6) * 7, o.y + Math.sin(i + 0.6) * 7],
    ]),
      _C.Ha(n.sp.x, n.sp.y, 3),
      _C.playSfxCue("crack", 0.5),
      (_C.R.shotHits = _C.R.shotHits || []).push({ ball: e.no, n: t.shotHits, f: _C.simFrame }),
      t.shotHits >= _C.Yc.hits && _C.Ds(t, "3 hits"));
  }

function k3(t) {
    const e = _C.uo.sides,
      n = 0.5 * e * _C.Et * _C.Et * Math.sin((2 * Math.PI) / e),
      l = _C.Vi * Math.max(0.25, Math.abs(_C.B.ball.weight)) * n;
    (_C.ot.setMass(t.body, l / _C.qo.ballK), (t.mB = l), (t.n = 0), (t.flooded = !1), (t.sunkPaid = !1));
  }

const Ju = (t) => {
      const e = Math.round(t / 2);
      return _C.Ct + (e >= 0 && e < _C.ho ? _C.ql[e] : 0) + _C.qo.wave * Math.sin(_C.simFrame * 0.05 + t * 0.07);
    };
_C.hi = 100;

function S3(t) {
    const e = _C.ln;
    for (const n of _C.activeBalls) {
      if (n.dissolved) continue;
      const l = _C.Xu(t, n.position.x, n.position.y);
      if (Math.abs(l.x) < e.hw && l.y > e.top - 2 && l.y < e.bot) return n;
    }
    return null;
  }

function M3(t) {
    if (t.x == null) return null;
    const e = t.x,
      n = t.y + _C.ln.bot - 2;
    for (let l = 0; l < _C.boardCups.length; l++) {
      const o = _C.boardCups[l];
      if (!o.body || o.dead) continue;
      _C.Gc(o);
      const i = _C.Nr(o, e, n);
      if (i.x > o.min0 + 2 && i.x < o.min1 - 2 && i.y > o.top && i.y < _C.xt)
        return { kind: o.bowl ? "bowl" : "cup", i: l, key: "c" + l };
    }
    for (const l of _C.boardObjects) {
      if (l === t || l.gone || l.k !== "vessel") continue;
      const o = _C.Hi[l.v];
      if (Math.abs(e - l.x) < o.hw - 1 && n > l.y + o.top && n < l.y + o.bot + o.t)
        return { kind: l.v, i: l.i, key: "v" + l.i };
    }
    return null;
  }

function A3() {
    for (const t of _C.boardObjects) {
      if (t.gone || t.k !== "shot") continue;
      const e = S3(t),
        n = e ? M3(t) : null;
      n
        ? ((t.bonusOut = 0),
          t.bonusAt !== n.key &&
            ((t.bonusAt = n.key),
            _C.awardBonusMoney(_C.hi, t.x, t.y - 24, "TRICK SHOT! " + _C.formatDollars(_C.hi)),
            _C.de.push({ txt: "TRICK SHOT! " + _C.formatDollars(_C.hi), x: t.x, y: t.y - 36, f: _C.simFrame, s: 2 }),
            (_C.R.shotBonus = _C.R.shotBonus || []).push({
              f: _C.simFrame,
              x: +t.x.toFixed(1),
              y: +t.y.toFixed(1),
              kind: n.kind,
              v: _C.hi,
              ball: e.no,
            })))
        : (t.bonusOut = (t.bonusOut || 0) + 1) > 30 && (t.bonusAt = null);
    }
  }

function T3(t) {
    const e = t.body,
      n = _C.ln,
      l = e.angle,
      o = Math.cos(l),
      i = Math.sin(l),
      c = n.bot + n.t,
      s = n.hw + n.t,
      f = c - n.top;
    ((t.ang = l), (t.x = e.position.x - (t.cx * o - t.cy * i)), (t.y = e.position.y - (t.cx * i + t.cy * o)));
    const u = (m, k) => ({ x: t.x + m * o - k * i, y: t.y + m * i + k * o });
    e.force.y += e.mass * _C.fo;
    let d = 0;
    const h = ((t.mB / _C.qo.ballK) * _C.fo) / _C.qo.d0;
    for (const m of [-0.75, -0.25, 0.25, 0.75]) {
      const k = u(m * s, c),
        v = Math.max(0, Math.min(f, k.y - Ju(k.x)));
      if (v <= 0) continue;
      d++;
      const A = t.flooded ? (0.4 * e.mass * _C.fo * v) / f / 4 : (h * v) / 4;
      _C.ot.applyForce(e, { x: k.x, y: k.y - v / 2 }, { x: 0, y: -A });
    }
    if (d && !t.flooded) {
      const m = Ju(t.x - 8) - Ju(t.x + 8);
      Math.abs(m) > 0.15 && (e.force.x += e.mass * _C.fo * m * 0.12);
    }
    if (!t.flooded && _C.Ct < _C.xt) {
      const m = u(-s, n.top),
        k = u(s, n.top),
        v = m.y > k.y ? m : k;
      ((t.under = v.y > Ju(v.x) + 0.5 ? (t.under || 0) + 1 : 0),
        (t.under >= _C.qo.underF || Math.abs(l) > _C.qo.flipA) &&
          ((t.flooded = !0),
          (t.floodF = _C.simFrame),
          (_C.R.floatSink = _C.R.floatSink || []).push({ n: t.n, f: _C.simFrame }),
          _C.Xh(t.x, 2, 0.8)));
    }
    for (const m of _C.boardObjects)
      m.k === "geyser" &&
        !m.gone &&
        _C.Qu(m) &&
        Math.abs(t.x - m.x) < m.w / 2 &&
        t.y > _C.Ct - 30 &&
        (e.force.y -= e.mass * _C.fo * _C.Rl.lift * _C.qo.geyK);
    const y = !t.flooded || e.velocity.y > _C.qo.freeV;
    if (
      ((t.free = y),
      !t.flooded &&
        Math.abs(l) > _C.qo.maxA &&
        (_C.ot.setAngle(e, Math.sign(l) * _C.qo.maxA), _C.ot.setAngularVelocity(e, -e.angularVelocity * 0.3)),
      d && y && (e.torque -= _C.qo.rightK * (e.mass + t.n * t.mB) * _C.fo * Math.sin(l) * s * s),
      d)
    ) {
      const m = (_C.qo.damp * d) / 4;
      (_C.ot.setVelocity(e, { x: e.velocity.x * (1 - m), y: e.velocity.y * (1 - m) }),
        _C.ot.setAngularVelocity(e, e.angularVelocity * (1 - (_C.qo.adamp * d) / 4)));
    }
    const x = s + 1,
      g = _C.S - s - 1;
    ((e.position.x < x || e.position.x > g) &&
      (_C.ot.setPosition(e, { x: _C.at(e.position.x, x, g), y: e.position.y }),
      _C.ot.setVelocity(e, { x: -e.velocity.x * 0.3, y: e.velocity.y })),
      e.position.y > _C.xt - 2 &&
        (_C.ot.setPosition(e, { x: e.position.x, y: _C.xt - f / 2 }), _C.ot.setVelocity(e, { x: 0, y: 0 })),
      _C.Ct < _C.xt && e.position.y < _C.Ct - 50 && e.velocity.y < 0 && _C.ot.setVelocity(e, { x: e.velocity.x, y: 0 }));
    let b = 0;
    for (const m of _C.activeBalls) {
      if (m.dissolved) continue;
      const k = _C.Xu(t, m.position.x, m.position.y);
      if (Math.abs(k.x) < n.hw && k.y > n.top - 2 && k.y < n.bot) {
        if (
          (b++,
          m.shotPaid || ((m.shotPaid = !0), (t.useF = _C.simFrame), _C.awardBonusMoney(t.value, t.x, t.y - 14, "FLOATING GLASS!")),
          t.flooded)
        )
          m.inFloatG = null;
        else if (m.inFloatG !== t) {
          const A = e.velocity,
            T = _C.qo.catchK;
          (_C.ot.setVelocity(m, { x: A.x + (m.velocity.x - A.x) * T, y: A.y + (m.velocity.y - A.y) * T }),
            (m.inFloatG = t),
            (_C.dt += 1),
            _C.playSfxCue("tink", 0.5));
        } else if (d) {
          const A = e.velocity,
            T = (_C.qo.damp * d) / 4;
          _C.ot.setVelocity(m, {
            x: m.velocity.x - (m.velocity.x - A.x) * T * 0.5,
            y: m.velocity.y - (m.velocity.y - A.y) * T,
          });
        }
      } else m.inFloatG === t && (m.inFloatG = null);
    }
    t.n = b;
  }

function R3(t) {
    const e = _C.ln;
    let n = 0,
      l = null;
    for (const i of _C.activeBalls) {
      if (i.dissolved) continue;
      const c = i.position.x,
        s = i.position.y,
        f = _C.Et * (i.sc || 1);
      Math.hypot(i.velocity.x, i.velocity.y) >= _C.Yc.restV ||
        Math.abs(c - t.x) >= e.hw + e.t + f ||
        s <= t.y + e.top - 2 * f - 3 ||
        s >= t.y + e.bot ||
        (n++, s < t.y + e.top + 2 && (l = i));
    }
    const o = l || n >= 2;
    ((t.stackT = o ? (t.stackT || 0) + 1 : 0),
      t.stackT >= _C.Yc.restF && ((_C.R.shotStack = _C.R.shotStack || []).push({ n, onRim: !!l, f: _C.simFrame }), _C.Ds(t, "stacked")));
  }

_C.ua = {
    hold: 30,
    slide: 40,
    holdDamp: 0.25,
    holdG: 0.1,
    slideDamp: 0.9,
    slideG: 0.4,
    cool: 45,
    fastK: 0.9,
    fastCut: 0.5,
    coat: 120,
  };

function E3(t) {
    const e = t.body.parts;
    return e.length > 1 ? e.slice(1) : [t.body];
  }

function P3(t, e, n) {
    ((t.gooCoat = { f: _C.simFrame, a: Math.atan2(n.y - t.position.y, n.x - t.position.x) - t.angle }),
      (_C.R.gooCoat = (_C.R.gooCoat || 0) + 1));
  }

function O3(t, e, n) {
    P3(e, t, n.sp);
    const l = n.pv,
      o = Math.hypot(l.x, l.y);
    if (o >= _C.ua.fastK * _C.C0.max) {
      if (_C.simFrame - (e.gooFastF || -99) > 6) {
        e.gooFastF = _C.simFrame;
        const s = e.velocity,
          f = Math.hypot(s.x, s.y) || 1,
          u = (o * _C.ua.fastCut) / f;
        (_C.ot.setVelocity(e, { x: s.x * u, y: s.y * u }),
          (_C.R.gooFast = _C.R.gooFast || []).push({
            no: e.no,
            vin: +o.toFixed(2),
            out: +Math.hypot(e.velocity.x, e.velocity.y).toFixed(2),
          }));
        for (let d = 0; d < 6; d++)
          _C.At.push({ t: "goo", x: n.sp.x, y: n.sp.y, vx: (_C._() * 2 - 1) * 1.2, vy: -_C._() * 1.2, life: 30, max: 30 });
        ((_C.dt += 1), _C.playSfxCue("thunk", 0.4, !0));
      }
      return;
    }
    if ((e.stick && e.stick.o === t) || _C.simFrame < ((e.stickCool || {})[t.body.id] || 0)) return;
    const i = Math.cos(-t.ang || 0),
      c = Math.sin(-t.ang || 0);
    ((e.stick = { o: t, f: _C.simFrame, touchF: _C.simFrame, nl: { x: n.n.x * i - n.n.y * c, y: n.n.x * c + n.n.y * i } }),
      (_C.R.stuck = _C.R.stuck || []).push({ no: e.no, k: t.k, vin: +o.toFixed(2), f: _C.simFrame }),
      (_C.dt += 1),
      _C.playSfxCue("thunk", 0.3, !0));
  }

function C3(t) {
    const e = t.stick;
    if (!e) return;
    const n = e.o,
      l = _C.simFrame - e.f;
    if (n.gone || !n.body) {
      t.stick = null;
      return;
    }
    if ((_C.hc.collides(t, E3(n)).length && (e.touchF = _C.simFrame), l > _C.ua.hold + _C.ua.slide || _C.simFrame - e.touchF > 4)) {
      (((t.stickCool = t.stickCool || {})[n.body.id] = _C.simFrame + _C.ua.cool), (t.stick = null));
      return;
    }
    const o = l < _C.ua.hold,
      i = t.position.x - n.x,
      c = t.position.y - n.y,
      s = (n.vx || 0) - (n.w1 || 0) * c,
      f = (n.vy || 0) + (n.w1 || 0) * i,
      u = o ? _C.ua.holdDamp : _C.ua.slideDamp,
      d = t.velocity,
      h = Math.cos(n.ang || 0),
      y = Math.sin(n.ang || 0),
      x = e.nl.x * h - e.nl.y * y,
      g = e.nl.x * y + e.nl.y * h,
      b = o ? 0.35 : 0.12;
    (_C.ot.setVelocity(t, { x: s + (d.x - s) * u - x * b, y: f + (d.y - f) * u - g * b }),
      (t.force.y -= t.mass * _C.fo * (1 - (o ? _C.ua.holdG : _C.ua.slideG))));
  }

function F3() {
    if (!(_C.simFrame % 5))
      for (const t of _C.boardObjects)
        t.gone ||
          t.pane == null ||
          _C.Fe.some((e) => e.alive && e.pane === t.pane && e.x0 <= t.x && t.x <= e.x1) ||
          (t.k === "pool" ? _C.Ds(t, "pane") : ((t.gone = !0), t.body && _C.jt.remove(_C.xe, t.body)));
  }

function Nx(t, e) {
    const n = "rgb(232,92,168)",
      l = "rgb(255,176,218)",
      o = "rgb(196,58,136)",
      i = (c, s, f) => {
        (_C.fillRect2d(n, -c / 2, -s - 1.5, c, 2),
          _C.fillRect2d(l, -c / 2 + 1, -s - 1.5, c - 2, 0.5),
          _C.fillRect2d(n, -c / 2, s - 0.5, c, 2),
          _C.fillRect2d(o, -c / 2, s + 1, c, 0.5));
        for (let u = 0; u < 3; u++) {
          const d = -c / 2 + c * (0.2 + 0.3 * u),
            h = 1.5 + 1.2 * Math.sin(e / 14 + u * 2.1 + f);
          (_C.fillRect2d(n, Math.round(d * 2) / 2, s + 1, 1.5, h), _C.fillRect2d(o, Math.round(d * 2) / 2, s + 1 + h, 1.5, 0.5));
        }
        (_C.fillRect2d(n, -c / 2 - 1, -s - 1, 1.5, 2 * s + 2), _C.fillRect2d(n, c / 2 - 0.5, -s - 1, 1.5, 2 * s + 2));
      };
    if (t.k === "paddle") i(t.len, 3.5, 0);
    else if (t.k === "spinner")
      for (let c = 0; c < t.bars; c++) (_C.ctx2d.save(), _C.ctx2d.rotate((c * Math.PI) / t.bars), i(2 * t.R, 2.5, c), _C.ctx2d.restore());
  }

function fillRect2d(t, e, n, l, o) {
    ((_C.ctx2d.fillStyle = t), _C.ctx2d.fillRect(e, n, l, o));
  }

function Wx(t, e, n) {
    const l = (e - (t.x - t.w / 2)) / t.w;
    let o =
      _C.Wc.h * Math.min(1, Math.sin(Math.PI * Math.max(0, Math.min(1, l))) * 1.8) + 0.6 * Math.sin(e * 0.45 + n / 22);
    if (t.splat) {
      const i = (n - t.splat.f) / 40;
      i < 1 && (o -= 2.5 * (1 - i) * Math.exp(-Math.pow((e - t.splat.x) / 6, 2)) * Math.cos(i * 9));
    }
    return Math.max(1, o);
  }

function _x(t, e, n) {
    const l = Math.round((t.x - t.w / 2) * 2) / 2,
      o = t.x + t.w / 2;
    for (let i = l; i < o; i += 1) {
      const c = Math.round(Wx(t, i + 0.5, e) * 2) / 2;
      if (n) {
        ((_C.ctx2d.fillStyle = "rgba(236,92,170,0.42)"), _C.ctx2d.fillRect(i, t.y - c + 1, 1, c - 1));
        continue;
      }
      ((_C.ctx2d.fillStyle = "rgb(120,30,84)"),
        _C.ctx2d.fillRect(i, t.y - c - 0.5, 1, c + 0.5),
        (_C.ctx2d.fillStyle = "rgb(222,84,160)"),
        _C.ctx2d.fillRect(i, t.y - c, 1, c),
        (_C.ctx2d.fillStyle = "rgb(176,52,124)"),
        _C.ctx2d.fillRect(i, t.y - Math.min(c, 2), 1, Math.min(c, 2)),
        c > 2.5 && ((_C.ctx2d.fillStyle = "rgba(255,196,232,0.9)"), _C.ctx2d.fillRect(i, t.y - c + 0.5, 1, 0.5)));
    }
    if (!n) {
      for (let i = 0; i < 3; i++) {
        const c = t.x - t.w / 2 + t.w * (0.22 + 0.28 * i) + Math.sin(e / 40 + i) * 2,
          s = Wx(t, c, e);
        _C.fillRect2d("rgba(255,236,248,0.85)", Math.round(c * 2) / 2, Math.round((t.y - s * 0.6) * 2) / 2, 1, 0.5);
      }
      for (let i = 0; i < 2; i++) {
        const c = i ? t.x + t.w / 2 - 3 : t.x - t.w / 2 + 2.5,
          s = 1.5 + 1.5 * (0.5 + 0.5 * Math.sin(e / 30 + i * 2));
        (_C.fillRect2d("rgb(222,84,160)", c, t.y - 0.5, 1, s), _C.fillRect2d("rgb(255,170,214)", c, t.y + s - 1, 1, 0.5));
      }
    }
  }

function I3() {
    for (const t of _C.boardObjects) {
      if (t.gone || t.k !== "pool") continue;
      const e = t.d - 2;
      ((_C.ctx2d.fillStyle = "rgba(110,230,60,0.38)"), _C.ctx2d.fillRect(t.x - t.w / 2 + 3, t.y - 4 - e, t.w - 6, e));
    }
  }

function L3() {
    for (const t of _C.boardObjects)
      if (!t.gone && t.k === "goo") {
        for (const e of _C.activeBalls)
          if (e.gooO === t && _C.simFrame - e.gooF < 3) {
            _x(t, _C.simFrame, !0);
            break;
          }
      }
  }

_C.Qu = (t) => (_C.simFrame / 60 + t.ph) % (t.on + t.off) < t.on;
_C.Bh = (t) => {
      const e = (_C.simFrame / 60 + t.ph) % (t.on + t.off);
      return e >= t.on + t.off - _C.Rl.tel ? (e - (t.on + t.off - _C.Rl.tel)) / _C.Rl.tel : 0;
    };
_C.Nh = (t) => {
      const e = (_C.simFrame / 60 + t.ph) % (t.on + t.off);
      return e < t.on ? Math.min(1, e / 0.25, (t.on - e) / 0.3) : 0;
    };

function D3() {
    if (!_C.B.noWater)
      for (const t of _C.boardObjects) {
        if (t.k !== "geyser" || t.gone) continue;
        const e = _C.Nh(t),
          n = _C.Bh(t),
          l = Math.round(t.x / 2),
          o = Math.round(t.w / 4) + 2;
        if (e > 0) {
          for (let i = l - o; i <= l + o; i++)
            i >= 0 && i < _C.ho && (_C.fi[i] -= _C.Rl.bulge * e * (1 - Math.abs(i - l) / (o + 1)));
          for (let i = 0; i < _C.Rl.spray; i++)
            _C.Gt() < e &&
              _C.At.push({
                t: "drop",
                x: t.x + (_C.Gt() * 2 - 1) * t.w * 0.22,
                y: _C.Ct - 2,
                vx: (_C.Gt() * 2 - 1) * 0.7,
                vy: -(2.6 + _C.Gt() * 2.4) * (0.6 + 0.4 * e),
                life: 70,
                max: 70,
              });
          _C.Gt() < 0.5 * e &&
            _C.bo.push({
              x: t.x + (_C.Gt() * 2 - 1) * t.w * 0.4,
              y: _C.xt - 6,
              r: _C.Gt() < 0.4 ? 1 : 0.5,
              ph: _C.Gt() * 6,
              life: 120,
              acid: 0,
            });
        } else if (n > 0) {
          for (let i = l - 1; i <= l + 1; i++) i >= 0 && i < _C.ho && (_C.fi[i] += (_C.Gt() - 0.5) * 0.5 * n);
          _C.Gt() < 0.25 * n &&
            _C.At.push({
              t: "drop",
              x: t.x + (_C.Gt() * 2 - 1) * 4,
              y: _C.Ct - 1,
              vx: (_C.Gt() * 2 - 1) * 0.3,
              vy: -(0.6 + _C.Gt() * 0.8),
              life: 30,
              max: 30,
            });
        }
      }
  }

function H3(t, e) {
    const n = _C.Nh(t),
      l = _C.Bh(t),
      o = _C.Ct,
      i = _C.xt;
    (_C.fillRect2d("rgb(70,80,90)", t.x - t.w / 2, i - 3, t.w, 3), _C.fillRect2d("rgb(140,160,170)", t.x - t.w / 2, i - 3, t.w, 1));
    for (let f = -1; f <= 1; f++)
      _C.fillRect2d(n > 0 || (l > 0.5 && (e >> 2) % 2) ? "rgb(170,220,240)" : "rgb(30,36,44)", t.x + f * 6 - 1, i - 2.5, 2, 2);
    const c = n > 0 ? 16 : l > 0 ? 4 + Math.round(10 * l) : 3,
      s = n > 0 ? 2.4 : 0.5 + 1.4 * l;
    for (let f = 0; f < c; f++) {
      const u = i - o,
        d = (e * s + (f * u) / c) % u,
        h = i - 4 - d,
        y = t.x + Math.sin(e / 9 + f * 1.7) * (t.w / 2 - 3) * (n > 0 ? 0.6 : 1),
        x = f % 3 ? 1 : 1.5;
      ((_C.ctx2d.fillStyle = `rgba(225,248,255,${n > 0 ? 0.9 : 0.3 + 0.4 * l})`),
        _C.ctx2d.fillRect(Math.round(y * 2) / 2, Math.round(h * 2) / 2, x, x));
    }
    if (n > 0) {
      const f = i - o - 3;
      ((_C.ctx2d.fillStyle = `rgba(200,235,255,${(0.14 + 0.16 * n).toFixed(2)})`),
        _C.ctx2d.fillRect(t.x - (t.w / 2) * 0.8, o, t.w * 0.8, f));
      for (let h = 0; h < 7; h++) {
        const y = t.x + (h - 3) * t.w * 0.1,
          x = (e * 6 + h * 23) % f,
          g = 10 + ((h * 7) % 9);
        ((_C.ctx2d.fillStyle = `rgba(240,252,255,${(0.35 + 0.4 * n).toFixed(2)})`),
          _C.ctx2d.fillRect(Math.round(y * 2) / 2, Math.max(o, i - 4 - x - g), 0.5, g));
      }
      const u = (22 + 8 * Math.sin(e / 3)) * n,
        d = t.w * 0.32;
      for (let h = 0; h < u; h += 1.5) {
        const y = h / u,
          x = d * (1 - 0.65 * y) + Math.sin(e / 2 + h) * 0.6;
        ((_C.ctx2d.fillStyle = `rgba(${y > 0.6 ? 245 : 215},${y > 0.6 ? 252 : 240},255,${(0.85 - 0.5 * y).toFixed(2)})`),
          _C.ctx2d.fillRect(Math.round((t.x - x / 2) * 2) / 2, o - 2 - h, Math.round(x * 2) / 2, 1.5));
      }
      ((_C.ctx2d.fillStyle = "rgba(255,255,255,0.9)"), _C.ctx2d.fillRect(t.x - 0.5, o - 2 - u, 1, 1));
    }
  }

function drawBoardObjects(t) {
    const e = _C.simFrame;
    for (const n of _C.boardObjects) {
      if (n.gone || (t === "float") != !!n.float) continue;
      const l = n.hitF != null && e - n.hitF < 6;
      if ((_C.ctx2d.save(), _C.Id[n.k])) {
        (_C.YA(n), _C.ctx2d.restore());
        continue;
      }
      if (n.k === "geyser") {
        _C.ctx2d.restore();
        continue;
      }
      if (n.k === "vent") {
        const o = 0.18 + 0.08 * Math.sin(e / 6);
        _C.ctx2d.fillStyle = `rgba(200,230,255,${o})`;
        for (let i = 0; i < 5; i++) {
          const c = n.y - n.h / 2 + (((i * n.h) / 5 + e * 0.6) % n.h),
            s = n.x + n.s * (((e * 2.2 + i * 37) % n.w) - n.w / 2);
          _C.ctx2d.fillRect(s, c, 6, 1);
        }
        (_C.fillRect2d("rgb(70,78,90)", n.s > 0 ? 0 : _C.S - 6, n.y - n.h / 2, 6, n.h), (_C.ctx2d.fillStyle = "rgb(40,44,52)"));
        for (let i = 2; i < n.h; i += 4) _C.ctx2d.fillRect(n.s > 0 ? 1 : _C.S - 5, n.y - n.h / 2 + i, 4, 1.5);
        _C.ctx2d.restore();
        continue;
      }
      if (n.k === "flip") {
        ((_C.ctx2d.fillStyle = `rgba(190,120,255,${0.1 + 0.05 * Math.sin(e / 8)})`),
          _C.ctx2d.fillRect(n.x - n.w / 2, n.y - n.h / 2, n.w, n.h),
          (_C.ctx2d.fillStyle = "rgba(220,170,255,0.55)"));
        for (let o = 0; o < 4; o++) {
          const i = n.y + n.h / 2 - ((e * 0.8 + (o * n.h) / 4) % n.h),
            c = n.x - n.w / 2 + (n.w * (o + 0.5)) / 4;
          (_C.ctx2d.fillRect(c - 1.5, i, 3, 1), _C.ctx2d.fillRect(c - 0.5, i - 1, 1, 1));
        }
        _C.ctx2d.restore();
        continue;
      }
      if (n.k === "portal") {
        for (const [o, i, c] of [
          [n.x, n.y, "120,220,255"],
          [n.x2, n.y2, "255,160,90"],
        ]) {
          const s = n.useF != null && e - n.useF < 10 ? 1.3 : 1;
          for (let f = 12; f > 3; f -= 3)
            ((_C.ctx2d.fillStyle = `rgba(${c},${0.15 + (0.25 * ((f + e / 3) % 3)) / 3})`),
              _C.ctx2d.beginPath(),
              _C.ctx2d.arc(o, i, f * s, 0, 7),
              _C.ctx2d.fill());
          _C.fillRect2d(`rgb(${c})`, o - 1, i - 1, 2, 2);
        }
        _C.ctx2d.restore();
        continue;
      }
      if (n.k === "ring") {
        const o = n.useF != null && e - n.useF < 12;
        ((_C.ctx2d.strokeStyle = o ? "rgb(255,250,200)" : "rgb(240,190,60)"),
          (_C.ctx2d.lineWidth = 2),
          _C.ctx2d.beginPath(),
          _C.ctx2d.ellipse(n.x, n.y, n.rw, 3.5, 0, 0, 7),
          _C.ctx2d.stroke(),
          (_C.ctx2d.strokeStyle = o ? "#fff" : "rgb(255,236,160)"),
          (_C.ctx2d.lineWidth = 0.8),
          _C.ctx2d.beginPath(),
          _C.ctx2d.ellipse(n.x, n.y, n.rw, 3.5, 0, 0.2, 2.9),
          _C.ctx2d.stroke(),
          _C.fillRect2d("rgb(255,255,230)", Math.round((n.x - n.rw * 0.6) * 2) / 2, n.y + 2, 1, 1),
          _C.A0(_C.zi(n.value), n.x, n.y - 3.5, _C.Oc),
          _C.ctx2d.restore());
        continue;
      }
      if (n.k === "goo") {
        ((_C.ctx2d.shadowColor = "rgba(0,0,0,0)"), _x(n, e, !1), _C.ctx2d.restore());
        continue;
      }
      if (n.k === "wheel" && n.brokeT != null) {
        (y3(n), _C.ctx2d.restore());
        continue;
      }
      if (n.k === "wheel") {
        const o = n.x,
          i = n.y - _C.oo.cy,
          c = _C.oo.R,
          s = _C.Ix(n, e),
          f = n.busy && n.res == null;
        (_C.fillRect2d("rgb(50,50,60)", o - 2.5, i, 5, _C.oo.cy - 10), _C.fillRect2d("rgb(90,90,104)", o - 1.5, i, 1, _C.oo.cy - 10));
        for (let d = 0; d < 4; d++)
          ((_C.ctx2d.fillStyle = _C.oo.cols[d]),
            _C.ctx2d.beginPath(),
            _C.ctx2d.moveTo(o, i),
            _C.ctx2d.arc(o, i, c, s - Math.PI / 2 + (d * Math.PI) / 2, s - Math.PI / 2 + ((d + 1) * Math.PI) / 2),
            _C.ctx2d.closePath(),
            _C.ctx2d.fill());
        ((_C.ctx2d.strokeStyle = "rgb(250,240,210)"),
          (_C.ctx2d.lineWidth = 2),
          _C.ctx2d.beginPath(),
          _C.ctx2d.arc(o, i, c, 0, 7),
          _C.ctx2d.stroke(),
          (_C.ctx2d.strokeStyle = "rgba(20,20,26,0.9)"),
          (_C.ctx2d.lineWidth = 1),
          _C.ctx2d.beginPath(),
          _C.ctx2d.arc(o, i, c + 1.5, 0, 7),
          _C.ctx2d.stroke(),
          (_C.ctx2d.strokeStyle = "rgba(20,20,26,0.85)"),
          (_C.ctx2d.lineWidth = 1.2));
        for (let d = 0; d < 4; d++) {
          const h = s - Math.PI / 2 + (d * Math.PI) / 2;
          (_C.ctx2d.beginPath(), _C.ctx2d.moveTo(o, i), _C.ctx2d.lineTo(o + Math.cos(h) * c, i + Math.sin(h) * c), _C.ctx2d.stroke());
        }
        if (!f)
          for (let d = 0; d < 4; d++) {
            let h = s - Math.PI / 2 + ((d + 0.5) * Math.PI) / 2,
              y = _C.zi(_C.zu(d)),
              x,
              g,
              b = c * 0.58,
              m = Math.cos(h) * (b + 5),
              k = Math.sin(h) * (b + 3);
            const v = 1;
            (_C.wt(y, 1, "S") > c * 0.56 && (b -= 6), (x = o + Math.cos(h) * b));
            (Math.abs(m) + _C.wt(y, v, "S") / 2 > c - 3 && (x = o + Math.sign(m) * (c - 3 - _C.wt(y, v, "S") / 2)),
              (g = _C.b6(i + k, y, v)));
            for (const [A, T] of [
              [-0.6, 0],
              [0.6, 0],
              [0, -0.6],
              [0, 0.6],
              [-0.6, -0.6],
              [0.6, 0.6],
              [-0.6, 0.6],
              [0.6, -0.6],
            ])
              _C.drawPixelText(y, x + A, g + T, v, "rgb(16,14,20)", 1, "S");
            _C.drawPixelText(y, x, g, v, "rgb(240,236,222)", 1, "S");
          }
        (_C.fillRect2d("rgb(40,40,48)", o - 4, i - 4, 8, 8),
          _C.fillRect2d("rgb(230,230,240)", o - 1.5, i - 1.5, 3, 3),
          (_C.ctx2d.fillStyle = "rgb(255,250,230)"),
          _C.ctx2d.beginPath(),
          _C.ctx2d.moveTo(o - 6, i - c - 7),
          _C.ctx2d.lineTo(o + 6, i - c - 7),
          _C.ctx2d.lineTo(o, i - c + 5),
          _C.ctx2d.closePath(),
          _C.ctx2d.fill());
        const u = n.res != null && e - n.resF < 90;
        (u &&
          (e >> 3) % 2 &&
          ((_C.ctx2d.strokeStyle = _C.oo.cols[n.res]), (_C.ctx2d.lineWidth = 3), _C.ctx2d.beginPath(), _C.ctx2d.arc(o, i, c + 3.5, 0, 7), _C.ctx2d.stroke()),
          _C.fillRect2d("rgb(60,64,76)", n.x - 18, n.y - 10, 5, 24),
          _C.fillRect2d("rgb(60,64,76)", n.x + 13, n.y - 10, 5, 24),
          _C.fillRect2d("rgb(60,64,76)", n.x - 18, n.y + 9.5, 36, 5),
          _C.fillRect2d("rgb(240,200,80)", n.x - 18, n.y - 10, 5, 1.5),
          _C.fillRect2d("rgb(240,200,80)", n.x + 13, n.y - 10, 5, 1.5),
          _C.fillRect2d("rgba(255,255,255,0.06)", n.x - 13, n.y - 10, 26, 19.5));
        {
          const d = u ? _C.zi(n.res ? _C.zu(n.res) : 0) : "SPIN";
          _C.wh(d, n.x, n.y + 1, 1.5, u ? _C.oo.cols[n.res] : _C.Oc, 1, 22);
        }
        _C.ctx2d.restore();
        continue;
      }
      if (n.k === "magnet" && (e / 60) % (n.on + n.off) < n.on) {
        ((_C.ctx2d.strokeStyle = "rgba(255,90,90,0.22)"), (_C.ctx2d.lineWidth = 1));
        const i = n.R * (1 - (e % 30) / 30);
        (_C.ctx2d.beginPath(), _C.ctx2d.arc(n.x, n.y, i, 0, 7), _C.ctx2d.stroke());
      }
      if ((_C.ctx2d.translate(n.x, n.y), _C.ctx2d.rotate(n.ang), _C.ctx2d.scale(n.sc, n.sc), n.k === "ghost")) {
        const o = Math.round(n.dmg),
          i = o ? Math.min(0.75, 0.12 + 0.11 * o) : 0;
        if (((_C.ctx2d.shadowColor = "rgba(0,0,0,0)"), i))
          ((_C.ctx2d.fillStyle = `rgba(190,230,255,${(i * 0.45).toFixed(2)})`),
            _C.ctx2d.fillRect(-n.len / 2, -3, n.len, 6),
            (_C.ctx2d.fillStyle = `rgba(235,250,255,${i.toFixed(2)})`),
            _C.ctx2d.fillRect(-n.len / 2, -3, n.len, 0.5),
            _C.ctx2d.fillRect(-n.len / 2, -3, 0.5, 6),
            _C.ctx2d.fillRect(n.len / 2 - 0.5, -3, 0.5, 6));
        else {
          const c = (e + n.i * 53) % _C.zd.glintF;
          if (c < 8) {
            const s = -n.len / 2 + 3 + Fx(Math.floor((e + n.i * 53) / _C.zd.glintF) + n.i) * (n.len - 6),
              f = c < 4 ? 1 : 0.5;
            ((_C.ctx2d.fillStyle = "rgba(255,255,255,0.85)"),
              _C.ctx2d.fillRect(s - 0.25, -1.5 * f, 0.5, 3 * f),
              _C.ctx2d.fillRect(s - 1.5 * f, -0.25, 3 * f, 0.5));
          }
        }
      } else if (n.k === "paddle")
        (n.tilt && _C.ctx2d.rotate(n.tilt),
          _C.fillRect2d(l ? "#fff" : "rgb(60,70,90)", -n.len / 2, -3.5, n.len, 7),
          _C.fillRect2d("rgb(150,190,240)", -n.len / 2 + 1, -3.5, n.len - 2, 2),
          _C.fillRect2d("rgb(220,240,255)", -n.len / 2, -3.5, 2, 7),
          _C.fillRect2d("rgb(220,240,255)", n.len / 2 - 2, -3.5, 2, 7),
          n.sticky && Nx(n, e),
          n.fan && U3(n, e));
      else if (n.k === "rotor") {
        const o = n.len;
        (_C.fillRect2d(l ? "#fff" : "rgb(70,50,30)", -o / 2, -3, o, 6),
          _C.fillRect2d("rgb(200,140,70)", -o / 2 + 1, -3, o - 2, 2),
          _C.fillRect2d("rgb(120,80,40)", -o / 2 + 1, 1, o - 2, 1.5));
        for (let i = -o / 2 + 6; i < o / 2 - 3; i += 10) _C.fillRect2d("rgba(60,40,20,0.7)", i, -1, 1, 2);
        (_C.fillRect2d("rgb(50,50,60)", -4, -4, 8, 8), _C.fillRect2d("rgb(210,210,220)", -2, -2, 4, 4), _C.fillRect2d("rgb(90,90,100)", -0.5, -0.5, 1, 1));
      } else if (n.k === "slab") {
        n.tilt && _C.ctx2d.rotate(n.tilt);
        const o = n.len,
          i = n.h || 10;
        (_C.fillRect2d("rgb(30,34,42)", -o / 2, -i / 2, o, i),
          _C.fillRect2d(l ? "#fff" : "rgb(96,104,118)", -o / 2 + 1, -i / 2 + 1, o - 2, i - 2),
          _C.fillRect2d("rgb(150,158,172)", -o / 2 + 1, -i / 2 + 1, o - 2, 1.5),
          _C.fillRect2d("rgb(60,66,78)", -o / 2 + 1, i / 2 - 2.5, o - 2, 1.5));
        for (let c = -o / 2 + 4; c <= o / 2 - 4; c += 12)
          (_C.fillRect2d("rgb(40,44,52)", c - 1, -1, 2, 2), _C.fillRect2d("rgb(190,196,210)", c - 1, -1, 1, 1));
      } else if (n.k === "spinner") {
        for (let o = 0; o < n.bars; o++)
          (_C.ctx2d.save(),
            _C.ctx2d.rotate((o * Math.PI) / n.bars),
            _C.fillRect2d("rgb(90,60,30)", -n.R, -2.5, 2 * n.R, 5),
            _C.fillRect2d("rgb(230,170,80)", -n.R + 1, -2.5, 2 * n.R - 2, 2),
            _C.ctx2d.restore());
        (n.sticky && Nx(n, e), _C.fillRect2d("rgb(60,60,70)", -4, -4, 8, 8), _C.fillRect2d("rgb(200,200,210)", -1.5, -1.5, 3, 3));
      } else if (n.k === "diamond") {
        const o = [
          [0, -n.hh],
          [n.hw, -n.hh * 0.35],
          [0, n.hh],
          [-n.hw, -n.hh * 0.35],
        ];
        (_C.ctx2d.beginPath(),
          o.forEach((i, c) => (c ? _C.ctx2d.lineTo(i[0], i[1]) : _C.ctx2d.moveTo(i[0], i[1]))),
          _C.ctx2d.closePath(),
          (_C.ctx2d.fillStyle = l ? "#fff" : "rgba(150,235,255,0.92)"),
          _C.ctx2d.fill(),
          (_C.ctx2d.fillStyle = "rgba(230,255,255,0.9)"),
          _C.ctx2d.beginPath(),
          _C.ctx2d.moveTo(0, -n.hh),
          _C.ctx2d.lineTo(-n.hw * 0.5, -n.hh * 0.35),
          _C.ctx2d.lineTo(0, -n.hh * 0.1),
          _C.ctx2d.fill(),
          (_C.ctx2d.fillStyle = "rgba(60,150,200,0.55)"),
          _C.ctx2d.beginPath(),
          _C.ctx2d.moveTo(0, n.hh),
          _C.ctx2d.lineTo(n.hw, -n.hh * 0.35),
          _C.ctx2d.lineTo(0, -n.hh * 0.1),
          _C.ctx2d.fill(),
          (e >> 4) % 4 === 0 && _C.fillRect2d("#fff", -n.hw * 0.3 + (e % 16) * 0.2, -n.hh * 0.5, 1, 1));
      } else if (n.k === "piggy")
        (_C.fillRect2d(l ? "#fff" : "rgb(240,150,170)", -15, -9, 30, 18),
          _C.fillRect2d("rgb(255,190,205)", -13, -9, 24, 3),
          _C.fillRect2d("rgb(200,100,125)", 13, -3, 4, 6),
          _C.fillRect2d("rgb(60,30,40)", 8, -5, 2, 2),
          _C.fillRect2d("rgb(200,100,125)", -12, 9, 4, 3),
          _C.fillRect2d("rgb(200,100,125)", 8, 9, 4, 3),
          _C.fillRect2d("rgb(90,40,50)", -4, -9, 8, 1.5),
          _C.fillRect2d("rgb(200,100,125)", 4, -13, 4, 4));
      else if (n.k === "shot") {
        const o = _C.ln,
          i = o.bot + o.t - o.top;
        ((_C.ctx2d.fillStyle = "rgba(220,240,250,0.35)"),
          _C.ctx2d.fillRect(-o.hw, o.top, 2 * o.hw, o.bot - o.top),
          _C.fillRect2d("rgba(230,250,255,0.85)", -o.hw - o.t, o.top, o.t, i),
          _C.fillRect2d("rgba(230,250,255,0.85)", o.hw, o.top, o.t, i),
          _C.fillRect2d("rgba(230,250,255,0.85)", -o.hw - o.t, o.bot, 2 * (o.hw + o.t), o.t),
          n.flooded && _C.fillRect2d("rgba(70,140,200,0.35)", -o.hw, o.top, 2 * o.hw, o.bot - o.top),
          n.flooded || _C.lx(_C.ox(n.value), 0, o.bot - 8, 2 * o.hw - 2, _C.Go));
      } else if (n.k === "hippo") X3(n, e, l);
      else if (n.k === "shark") V3(n, e, l);
      else if (n.k === "megalodon") MGd(n, e, l);
      else if (n.k === "hole") _3(n, e);
      else if (n.k === "worm") Y3(n, e);
      else if (n.k === "gold") G3(n, e);
      else if (n.k === "pup") W3(n, e);
      else if (n.k === "star") N3(n, e);
      else if (n.k === "splitter") qf(n, e, "255,100,200", "255,180,230", "SPLIT");
      else if (n.k === "dpane") {
        (_C.ctx2d.save(), _C.ctx2d.rotate(n.tilt));
        const o = n.len,
          i = n.th,
          c = n.hp ? n.dmg / n.hp : 0;
        ((_C.ctx2d.fillStyle = l ? "rgba(255,255,255,0.8)" : `rgba(150,200,220,${(0.32 + 0.2 * c).toFixed(2)})`),
          _C.ctx2d.fillRect(-o / 2, -i / 2, o, i),
          _C.fillRect2d("rgba(225,245,255,0.9)", -o / 2, -i / 2, o, 1),
          _C.fillRect2d("rgba(120,170,190,0.85)", -o / 2, i / 2 - 1, o, 1),
          _C.fillRect2d("rgba(255,255,255,0.35)", -o / 2 + ((n.i * 13) % 20), -i / 2 + 2, 6, 1),
          n.i % 2 && _C.drawPixelText("" + Math.max(1, Math.ceil(n.hp - n.dmg - 1e-9)), 0, -1.5, 1, "rgb(220,236,244)", 0.75),
          _C.ctx2d.restore());
      } else if (n.k === "vessel") K3(n, e, l);
      else if (n.k === "slot" && n.brokeT != null) p3(n);
      else if (n.k === "slot") {
        (_C.fillRect2d("rgb(150,30,40)", -20, -12, 40, 34),
          _C.fillRect2d("rgb(240,200,80)", -20, -12, 40, 2),
          _C.fillRect2d("rgb(30,30,40)", -12, -12, 24, 24));
        const o = n.spinF != null && e - n.spinF < 60;
        for (let i = 0; i < 3; i++) {
          const c = o ? ((e >> 1) + i * 3) % 5 : n.res == null ? i : Math.min(4, n.res);
          _C.fillRect2d(
            ["rgb(240,80,80)", "rgb(240,200,80)", "rgb(120,220,120)", "rgb(120,180,255)", "rgb(255,255,255)"][c],
            -13 + i * 9,
            -25,
            7,
            9,
          );
        }
        (_C.fillRect2d("rgb(60,60,70)", -15, -27, 30, 2), _C.A0(_C.zi(n.value) + "+", 0, -30, _C.Oc));
      } else if (n.k === "conveyor") {
        (_C.fillRect2d("rgb(40,40,46)", -n.len / 2, -4, n.len, 8), (_C.ctx2d.fillStyle = "rgb(120,120,130)"));
        const o = (((e * n.belt) % 6) + 6) % 6;
        for (let i = -n.len / 2 + o; i < n.len / 2 - 1; i += 6) _C.ctx2d.fillRect(i, -4, 2, 1.5);
        (_C.fillRect2d("rgb(170,170,180)", -n.len / 2 - 1, -3, 3, 6), _C.fillRect2d("rgb(170,170,180)", n.len / 2 - 2, -3, 3, 6));
      } else if (n.k === "ice")
        (_C.ctx2d.rotate(n.tilt || 0),
          _C.fillRect2d("rgba(200,240,255,0.85)", -n.len / 2, -2.5, n.len, 5),
          _C.fillRect2d("rgba(255,255,255,0.9)", -n.len / 2, -2.5, n.len, 1.2));
      else if (n.k === "pendulum")
        (_C.fillRect2d("rgb(120,120,130)", -0.75, 0, 1.5, n.L - 6),
          _C.fillRect2d("rgb(60,60,70)", -2, -2, 4, 4),
          _C.fillRect2d(l ? "#fff" : "rgb(90,90,100)", -11, n.L - 6.5, 22, 13),
          _C.fillRect2d("rgb(170,170,180)", -11, n.L - 6.5, 22, 3),
          _C.fillRect2d("rgb(50,50,60)", -3, n.L - 6.5, 6, 13));
      else if (n.k === "trapdoor")
        (_C.fillRect2d("rgb(110,70,30)", n.s > 0 ? 0 : -n.len, -2.5, n.len, 5),
          _C.fillRect2d("rgb(170,120,60)", n.s > 0 ? 0 : -n.len, -2.5, n.len, 1.5),
          _C.fillRect2d("rgb(60,60,70)", -2, -2.5, 4, 5));
      else if (n.k === "magnet") {
        const o = (e / 60) % (n.on + n.off) < n.on;
        (_C.fillRect2d(o ? "rgb(220,50,50)" : "rgb(120,60,60)", -9, -6, 18, 8),
          _C.fillRect2d("rgb(200,200,210)", -9, 2, 6, 4),
          _C.fillRect2d("rgb(200,200,210)", 3, 2, 6, 4));
      } else if (n.k === "spikes") {
        _C.ctx2d.fillStyle = "rgb(180,185,195)";
        for (let o = -n.w / 2; o < n.w / 2 - 0.5; o += 4)
          (_C.ctx2d.beginPath(), _C.ctx2d.moveTo(o, 0), _C.ctx2d.lineTo(o + 2, -5), _C.ctx2d.lineTo(o + 4, 0), _C.ctx2d.fill());
      } else if (n.k === "pool") {
        (_C.fillRect2d("rgba(230,240,240,0.8)", -n.w / 2, -4 - n.d, 3, n.d + 4),
          _C.fillRect2d("rgba(230,240,240,0.8)", n.w / 2 - 3, -4 - n.d, 3, n.d + 4),
          _C.fillRect2d(l ? "#fff" : "rgba(230,240,240,0.8)", -n.w / 2, -4, n.w, 4));
        const o = n.d - 2;
        ((_C.ctx2d.fillStyle = "rgba(120,230,60,0.6)"),
          _C.ctx2d.fillRect(-n.w / 2 + 3, -4 - o, n.w - 6, o),
          (_C.ctx2d.fillStyle = "rgba(200,255,140,0.8)"));
        for (let i = -n.w / 2 + 3; i < n.w / 2 - 4; i += 3) _C.ctx2d.fillRect(i, -4 - o + Math.sin(i + e / 10) * 0.6, 2, 1);
        for (let i = 0; i < 6; i++) {
          const c = (e / 50 + _C.Yt(i * 13 + n.x)) % 1,
            s = -n.w / 2 + 5 + _C.Yt(i * 7 + n.x) * (n.w - 10),
            f = -4 - c * o;
          _C.fillRect2d(
            `rgba(220,255,170,${(0.9 * (1 - c)).toFixed(2)})`,
            Math.round(s * 2) / 2,
            Math.round(f * 2) / 2,
            c < 0.5 ? 1 : 0.5,
            c < 0.5 ? 1 : 0.5,
          );
        }
        (_C.fillRect2d("rgba(40,90,20,0.5)", -n.w / 2 + 3, -4 - o, n.w - 6, 0.5),
          _C._() < 0.05 &&
            _C.At.push({
              t: "fizz",
              x: n.x + (_C._() - 0.5) * (n.w - 8),
              y: n.y - 4 - o,
              vx: 0,
              vy: -0.3,
              life: 20,
              max: 20,
            }));
      }
      if (
        ((_C.ctx2d.shadowColor = "rgba(0,0,0,0)"),
        z3(n, e, l),
        (_C.ctx2d.shadowColor = "rgba(0,0,0,0.42)"),
        n.k === "ghost" && (_C.ctx2d.beginPath(), _C.ctx2d.rect(-n.len / 2, -3, n.len, 6), _C.ctx2d.clip()),
        n.cr.length)
      ) {
        ((_C.ctx2d.strokeStyle = n.k === "ghost" ? "rgba(240,252,255,0.95)" : "rgba(30,40,50,0.85)"), (_C.ctx2d.lineWidth = 0.7));
        for (const o of n.cr)
          (_C.ctx2d.beginPath(), o.forEach((i, c) => (c ? _C.ctx2d.lineTo(i[0], i[1]) : _C.ctx2d.moveTo(i[0], i[1]))), _C.ctx2d.stroke());
      }
      _C.ctx2d.restore();
    }
  }

const B3 = {
      OL: [30, 18, 48],
      L: [200, 166, 240],
      B: [152, 112, 204],
      S: [110, 76, 160],
      D: [76, 50, 116],
      BL: [212, 190, 246],
      M: [232, 106, 146],
      MS: [178, 54, 94],
      MD: [96, 18, 50],
      TG: [250, 150, 176],
      TL: [255, 196, 210],
      LP: [132, 44, 84],
      T: [252, 250, 240],
      TS: [196, 192, 186],
      EW: [250, 250, 250],
      EP: [24, 16, 34],
      N: [44, 22, 56],
      IN: [236, 146, 182],
    },
    Wh = {};

function N3(t, e) {
    const n = Math.sin(e / 18 + (t.i || 0)) * 1.5,
      l = (e + (t.i || 0) * 9) % 40 < 4;
    ((_C.vh = "sprite"),
      (_C.ctx2d.shadowColor = "rgba(0,0,0,0)"),
      (_C.ctx2d.fillStyle = "rgba(255,230,120,0.18)"),
      _C.ctx2d.fillRect(-5, n - 5, 10, 10),
      (_C.ctx2d.fillStyle = "rgb(150,96,24)"),
      _C.ctx2d.fillRect(-0.5, n - 3.5, 2, 8),
      _C.ctx2d.fillRect(-3.5, n - 0.5, 8, 2),
      (_C.ctx2d.fillStyle = l ? "#fff" : "rgb(255,214,90)"),
      _C.ctx2d.fillRect(-1, n - 4, 2, 8),
      _C.ctx2d.fillRect(-4, n - 1, 8, 2),
      _C.ctx2d.fillRect(-2, n - 2, 4, 4),
      (_C.ctx2d.fillStyle = "rgb(255,250,210)"),
      _C.ctx2d.fillRect(-1, n - 2, 1, 1));
  }

function qf(t, e, n, l, o) {
    const i = t.k === "pup" ? _C.Jh.r : t.k === "gold" ? _C._d.r : t.k === "splitter" ? _C.x0.r : _C.bc.r,
      c = Math.sin(e / 16 + (t.i || 0)) * 1.8,
      s = 0.55 + 0.45 * Math.sin(e / 10 + (t.i || 0) * 1.3);
    (_C.ctx2d.save(),
      _C.ctx2d.translate(0, c),
      (_C.ctx2d.fillStyle = `rgba(${l},${(0.1 + 0.1 * s).toFixed(2)})`),
      _C.ctx2d.beginPath(),
      _C.ctx2d.arc(0, 0, i + 8 + s * 2.4, 0, 7),
      _C.ctx2d.fill(),
      (_C.ctx2d.fillStyle = `rgba(${l},${(0.2 + 0.14 * s).toFixed(2)})`),
      _C.ctx2d.beginPath(),
      _C.ctx2d.arc(0, 0, i + 4 + s, 0, 7),
      _C.ctx2d.fill(),
      (_C.ctx2d.fillStyle = `rgb(${n})`),
      _C.ctx2d.beginPath(),
      _C.ctx2d.arc(0, 0, i, 0, 7),
      _C.ctx2d.fill(),
      (_C.ctx2d.fillStyle = `rgba(255,255,255,${(0.32 + 0.16 * s).toFixed(2)})`),
      _C.ctx2d.beginPath(),
      _C.ctx2d.arc(-i * 0.28, -i * 0.28, i * 0.38, 0, 7),
      _C.ctx2d.fill(),
      _C.ctx2d.restore(),
      _C.drawPixelText(o, 0, -i - 10 + c, 1.5, `rgb(${l})`, 1));
  }

function W3(t, e) {
    t.typ === "acid"
      ? qf(t, e, "80,200,50", "160,255,120", "ACID")
      : t.typ === "heavy"
        ? qf(t, e, "220,140,50", "255,210,130", "HEAVY")
        : qf(t, e, "80,200,140", "200,255,200", "+1 BALL");
  }

function _3(t, e) {
    const n = _C.d0.r,
      l = e * 0.12,
      o = t.useF != null && e - t.useF < 10;
    for (let i = 5; i >= 0; i--) {
      const c = n * (0.35 + i * 0.18) * (o ? 1.15 : 1),
        s = i === 0 ? 1 : 0.16 + i * 0.1;
      ((_C.ctx2d.fillStyle = i === 0 ? "rgb(8,4,12)" : `rgba(${20 + i * 8},${8 + i * 4},${28 + i * 10},${s.toFixed(2)})`),
        _C.ctx2d.beginPath(),
        _C.ctx2d.arc(0, 0, c, 0, 7),
        _C.ctx2d.fill());
    }
    ((_C.ctx2d.strokeStyle = "rgba(160,80,200,0.55)"),
      (_C.ctx2d.lineWidth = 1),
      _C.ctx2d.beginPath(),
      _C.ctx2d.arc(0, 0, n + 1, l, l + 4.2),
      _C.ctx2d.stroke(),
      (_C.ctx2d.fillStyle = "rgba(240,200,80,0.7)"));
    for (let i = 0; i < 8; i++) {
      const c = l + i * 0.785,
        s = n + 3 + Math.sin(e * 0.3 + i) * 1.2;
      _C.ctx2d.fillRect(Math.cos(c) * s - 0.5, Math.sin(c) * s - 0.5, 1, 1);
    }
    ((_C.ctx2d.fillStyle = "rgb(20,8,24)"), _C.ctx2d.fillRect(-2, -2, 4, 4));
  }

function Y3(t, e) {
    const n = _C.h0.r,
      l = t.useF != null && e - t.useF < 12 ? 1.2 : 1,
      o = t.pair % 2 ? "80,220,255" : "255,120,220",
      i = e * 0.15 + (t.i || 0);
    for (let c = 4; c >= 1; c--)
      ((_C.ctx2d.fillStyle = `rgba(${o},${(0.12 + 0.16 * c).toFixed(2)})`),
        _C.ctx2d.beginPath(),
        _C.ctx2d.arc(0, 0, (n * 0.3 + c * 3) * l, 0, 7),
        _C.ctx2d.fill());
    ((_C.ctx2d.strokeStyle = `rgba(${o},0.9)`),
      (_C.ctx2d.lineWidth = 1.5),
      _C.ctx2d.beginPath(),
      _C.ctx2d.arc(0, 0, n * l, i, i + 4),
      _C.ctx2d.stroke(),
      (_C.ctx2d.fillStyle = `rgb(${o})`),
      _C.ctx2d.fillRect(-1, -1, 2, 2));
  }

function G3(t, e) {
    qf(t, e, "255,200,60", "255,230,120", "GOLD");
  }

_C.MGIMG = new Image();

_C.MGIMG.src = "./assets/img_070_src.png";

const MGATLAS = new Image();

MGATLAS.src = "./assets/img_071_src.webp";

const MGSEQ = [0, 1, 2, 3, 4, 5],
    MGSTEP = 8;

let MGFR = {},
    MGFD = {};

function MGslice(fi, red) {
    const cache = red ? MGFD : MGFR;
    if (cache[fi]) return cache[fi];
    const c = document.createElement("canvas");
    c.width = 640;
    c.height = 277;
    const g = c.getContext("2d");
    g.drawImage(MGATLAS, fi * 640, 0, 640, 277, 0, 0, 640, 277);
    if (red) {
      g.globalCompositeOperation = "source-atop";
      g.fillStyle = "rgba(215,45,45,0.18)";
      g.fillRect(0, 0, 640, 277);
    }
    cache[fi] = c;
    return c;
  }

let MGR = null,
    MGD = null;

function MGtint(im, red) {
    const c = document.createElement("canvas");
    c.width = im.naturalWidth;
    c.height = im.naturalHeight;
    const g = c.getContext("2d");
    g.drawImage(im, 0, 0);
    if (red) {
      g.globalCompositeOperation = "source-atop";
      g.fillStyle = "rgba(215,45,45,0.18)";
      g.fillRect(0, 0, c.width, c.height);
    }
    return c;
  }

function MGd(t, e, n) {
    const l = _C.Mgd.L,
      o = _C.Mgd.H;
    _C.ctx2d.scale(t.face || 1, 1);
    const ch = t.chompF != null && e - t.chompF < 14 ? Math.sin((Math.PI * (e - t.chompF)) / 14) : 0;
    if (ch > 0) _C.ctx2d.scale(1 + 0.07 * ch, 1 - 0.05 * ch);
    const okA = MGATLAS.complete && MGATLAS.naturalWidth > 0;
    if (!okA && !(_C.MGIMG.complete && _C.MGIMG.naturalWidth > 0)) return;
    const fi = okA ? MGSEQ[Math.floor(e / MGSTEP) % MGSEQ.length] : -1;
    let base;
    if (fi >= 0) base = MGslice(fi, !1);
    else {
      MGR || (MGR = MGtint(_C.MGIMG, !1));
      base = MGR;
    }
    const hurt = t.dmg >= 1 || (t.hitF != null && e - t.hitF < 14);
    let im = base;
    if (hurt) {
      im = fi >= 0 ? MGslice(fi, !0) : MGD || (MGD = MGtint(_C.MGIMG, !0));
    }
    const q = _C.ctx2d.imageSmoothingEnabled;
    _C.ctx2d.imageSmoothingEnabled = !0;
    _C.ctx2d.drawImage(im, -l / 2, -o / 2, l, o);
    if (t.hitF != null && e - t.hitF < 10) {
      _C.ctx2d.globalAlpha = 0.18 * (1 - (e - t.hitF) / 10);
      _C.ctx2d.drawImage(fi >= 0 ? MGslice(fi, !0) : MGD || (MGD = MGtint(_C.MGIMG, !0)), -l / 2, -o / 2, l, o);
      _C.ctx2d.globalAlpha = 1;
    }
    n &&
      ((_C.ctx2d.globalAlpha = 0.35),
      (_C.ctx2d.globalCompositeOperation = "lighter"),
      _C.ctx2d.drawImage(base, -l / 2, -o / 2, l, o),
      (_C.ctx2d.globalCompositeOperation = "source-over"),
      (_C.ctx2d.globalAlpha = 1));
    _C.ctx2d.imageSmoothingEnabled = q;
  }

function V3(t, e, n) {
    const l = _C.Gn.L,
      o = _C.Gn.H,
      i = t.chompF != null && e - t.chompF < 14 ? 5 : 2.5 + 2 * Math.sin(e * 0.35);
    _C.ctx2d.scale(t.face, 1);
    const c = n ? "#fff" : t.dmg >= 1 ? "rgb(140,120,130)" : "rgb(96,118,140)";
    (_C.fillRect2d("rgb(40,50,64)", -l / 2 - 8, -7, 6, 5),
      _C.fillRect2d("rgb(40,50,64)", -l / 2 - 8, 2, 6, 5),
      _C.fillRect2d(c, -l / 2 - 3, -3, 5, 6),
      _C.fillRect2d("rgb(40,50,64)", -l / 2, -o / 2 + 1, l - 4, o - 2),
      _C.fillRect2d(c, -l / 2 + 1, -o / 2 + 2, l - 6, o - 4),
      _C.fillRect2d(c, l / 2 - 6, -o / 2 + 3, 4, o - 6),
      _C.fillRect2d("rgb(220,228,236)", -l / 2 + 6, 1, l - 12, o / 2 - 3),
      (_C.ctx2d.fillStyle = "rgb(40,50,64)"),
      _C.ctx2d.beginPath(),
      _C.ctx2d.moveTo(-6, -o / 2 + 2),
      _C.ctx2d.lineTo(1, -o / 2 - 8),
      _C.ctx2d.lineTo(4, -o / 2 + 2),
      _C.ctx2d.fill(),
      (_C.ctx2d.fillStyle = c),
      _C.ctx2d.beginPath(),
      _C.ctx2d.moveTo(-4, -o / 2 + 2),
      _C.ctx2d.lineTo(1, -o / 2 - 6),
      _C.ctx2d.lineTo(2.5, -o / 2 + 2),
      _C.ctx2d.fill(),
      _C.fillRect2d("rgb(70,88,108)", -2, 2, 7, 2),
      _C.fillRect2d("rgb(20,20,28)", l / 2 - 12, -4, 3, 3),
      _C.fillRect2d("#fff", l / 2 - 12, -4, 1, 1),
      _C.fillRect2d("rgb(120,20,40)", l / 2 - 14, 1, 14, i));
    for (let s = l / 2 - 13; s < l / 2 - 1; s += 3)
      (_C.fillRect2d("#fff", s, 1, 1.5, 1.5), _C.fillRect2d("#fff", s + 1, 1 + i - 1.5, 1.5, 1.5));
    t.dmg >= 1 && (_C.fillRect2d("rgb(200,60,60)", -l / 2 + 6, -3, 6, 1), _C.fillRect2d("rgb(200,60,60)", -l / 2 + 8, -1, 4, 1));
  }

function K3(t, e, n) {
    const l = _C.Hi[t.v],
      o = l.bot + l.t,
      i = l.hw + l.t;
    (t.v === "bucket"
      ? (_C.fillRect2d("rgb(40,44,52)", -i - 1, l.top - 1, 2 * i + 2, o - l.top + 2),
        _C.fillRect2d(n ? "#fff" : "rgb(150,160,172)", -i, l.top, 2 * i, o - l.top),
        _C.fillRect2d("rgb(30,34,42)", -l.hw, l.top, 2 * l.hw, l.bot - l.top),
        _C.fillRect2d("rgb(196,204,214)", -i, l.top, 2 * i, 2),
        _C.fillRect2d("rgb(110,118,130)", -i, l.top + 9, 2 * i, 1.5),
        _C.fillRect2d("rgb(110,118,130)", -i, l.bot - 2, 2 * i, 1.5),
        (_C.ctx2d.strokeStyle = "rgb(170,178,190)"),
        (_C.ctx2d.lineWidth = 1),
        _C.ctx2d.beginPath(),
        _C.ctx2d.arc(0, l.top, l.hw, Math.PI, 0),
        _C.ctx2d.stroke())
      : t.v === "vase"
        ? ((_C.ctx2d.fillStyle = "rgba(150,230,210,0.3)"),
          _C.ctx2d.fillRect(-l.hw, l.top, 2 * l.hw, l.bot - l.top),
          _C.fillRect2d("rgba(190,250,235,0.85)", -i, l.top, l.t, o - l.top),
          _C.fillRect2d("rgba(190,250,235,0.85)", l.hw, l.top, l.t, o - l.top),
          _C.fillRect2d("rgba(190,250,235,0.85)", -i, l.bot, 2 * i, l.t),
          _C.fillRect2d("rgba(230,255,250,0.95)", -i - 1.5, l.top - 1.5, 2 * i + 3, 2),
          _C.fillRect2d("rgba(255,255,255,0.5)", -l.hw + 2, l.top + 4, 1, l.bot - l.top - 8))
        : (_C.fillRect2d("rgb(70,40,20)", -i - 1, l.top - 1, 2 * i + 2, o - l.top + 2),
          _C.fillRect2d(n ? "#fff" : "rgb(200,120,60)", -i, l.top + 2, 2 * i, o - l.top - 2),
          _C.fillRect2d("rgb(60,30,16)", -l.hw, l.top, 2 * l.hw, l.bot - l.top),
          _C.fillRect2d("rgb(230,160,90)", -i - 1.5, l.top - 1, 2 * i + 3, 3),
          _C.fillRect2d("rgb(160,90,40)", -i, l.bot - 3, 2 * i, 2),
          _C.fillRect2d("rgb(250,200,120)", -i + 1, l.top + 5, 2, l.bot - l.top - 8)),
      (t.useF == null || e - t.useF > 40) && _C.A0(_C.zi(t.value), 0, t.v === "bucket" ? l.top - l.hw - 1 : l.top - 2, _C.Oc));
  }

function U3(t, e) {
    const n = t.fan,
      l = n * -2,
      o = _C.Ih(t);
    (o ? (t.fanStopT = null) : (e = t.fanStopT != null ? t.fanStopT : e),
      !o && t.fanStopT == null && (t.fanStopT = e),
      _C.fillRect2d("rgb(40,44,54)", l - 7, -20, 14, 17),
      _C.fillRect2d("rgb(120,130,150)", l - 6, -19, 12, 15),
      _C.fillRect2d("rgb(30,34,42)", l - 5, -18, 10, 13));
    const i = e * 0.5;
    (_C.ctx2d.save(), _C.ctx2d.translate(l, -11.5));
    for (let c = 0; c < 3; c++) {
      const s = i + c * 2.094;
      ((_C.ctx2d.fillStyle = "rgb(220,228,240)"),
        _C.ctx2d.fillRect(Math.cos(s) * 3 - 0.75, Math.sin(s) * 5 - 0.75, 1.5, 1.5),
        _C.ctx2d.fillRect(Math.cos(s) * 1.5 - 0.75, Math.sin(s) * 2.5 - 0.75, 1.5, 1.5));
    }
    if (
      ((_C.ctx2d.fillStyle = "rgb(240,200,80)"),
      _C.ctx2d.fillRect(-1, -1, 2, 2),
      _C.ctx2d.restore(),
      _C.fillRect2d("rgb(240,200,80)", l + n * 6 - 0.5, -19, 1, 15),
      (_C.ctx2d.fillStyle = "rgba(200,230,255,0.5)"),
      o)
    )
      for (let c = 0; c < 7; c++) {
        const s = (e * 3.2 + c * 41) % _C.Rr.reach,
          f = -12 + ((c * 13) % _C.Rr.h) - _C.Rr.h / 2 + 3;
        ((_C.ctx2d.globalAlpha = 0.55 * (1 - s / _C.Rr.reach)), _C.ctx2d.fillRect(n * (8 + s), f, n * 8, 1));
      }
    _C.ctx2d.globalAlpha = 1;
  }

function _h(t) {
    if (Wh[t]) return Wh[t];
    const e = [0, 3, 6, 9, 9][t],
      n = 56,
      l = 48,
      o = 28,
      i = 27,
      c = (I, D) => [I, D],
      s = (I, D) => [I, D - e],
      f = [
        ["f", "e", c, -17, 13.5, 4, 3.4],
        ["f", "e", c, 17, 13.5, 4, 3.4],
        ["b", "e", c, 0, 9, 17, 8],
        ["g", "e", c, -9, 14.5, 5, 3.4],
        ["g", "e", c, 9, 14.5, 5, 3.4],
        ["u", "e", s, 0, -13, 14, 8],
        ["u", "e", s, -20, -14, 3, 3.4],
        ["u", "e", s, 20, -14, 3, 3.4],
        ["u", "e", s, -15, -8, 4.6, 4.4],
        ["u", "e", s, 15, -8, 4.6, 4.4],
        ["h", "e", c, 0, 0, 22, 8.2],
        ["m", "e", c, 0, -5.5, 13.2, 6.6],
      ],
      u = new Int16Array(n * l).fill(-1),
      d = new Float32Array(n * l);
    for (let I = 0; I < l; I++)
      for (let D = 0; D < n; D++) {
        const W = D - o + 0.5,
          z = I - i + 0.5;
        f.forEach((q, it) => {
          const [rt, pt] = q[2](W, z),
            st = (rt - q[3]) / q[5],
            Mt = (pt - q[4]) / q[6];
          let _t = st * st + Mt * Mt <= 1;
          (q[0] === "m" && z < -12 + e && (_t = !1),
            q[0] === "m" && t >= 4 && (_t = !1),
            _t && ((u[I * n + D] = it), (d[I * n + D] = -0.5 * st - 0.86 * Mt)));
        });
      }
    if (e > 0)
      for (let I = 0; I < l; I++)
        for (let D = 0; D < n; D++) {
          const W = u[I * n + D];
          if (W >= 0 && f[W][0] === "m") {
            const z = D - o + 0.5,
              q = I - i + 0.5,
              it = z / 14,
              rt = (q - e + 13) / 8;
            it * it + rt * rt <= 1 && ((u[I * n + D] = 5), (d[I * n + D] = -0.5 * it - 0.86 * rt));
          }
        }
    const h = document.createElement("canvas");
    ((h.width = n), (h.height = l));
    const y = h.getContext("2d"),
      x = y.createImageData(n, l),
      g = x.data,
      b = (I, D, W) => {
        if (I < 0 || D < 0 || I >= n || D >= l) return;
        const z = (D * n + I) * 4;
        ((g[z] = W[0]), (g[z + 1] = W[1]), (g[z + 2] = W[2]), (g[z + 3] = 255));
      },
      m = B3,
      k = (I) => (I < 0 ? null : f[I][0]),
      v = { f: 0, b: 1, g: 2, u: 3, h: 4, m: 5 },
      A = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ],
      T = (I, D) => {
        if (I < 0 || D < 0 || I >= n || D >= l) return 99;
        const W = u[D * n + I];
        return W < 0 ? 99 : v[k(W)];
      };
    for (let I = 0; I < l; I++)
      for (let D = 0; D < n; D++) {
        const W = u[I * n + D],
          z = D - o + 0.5,
          q = I - i + 0.5;
        if (W < 0) {
          A.some(([st, Mt]) => T(D + st, I + Mt) < 99) && b(D, I, m.OL);
          continue;
        }
        const it = k(W),
          rt = d[I * n + D],
          pt = v[it];
        if (it === "m") {
          const st = A.some(([_t, se]) => T(D + _t, I + se) !== 5),
            Mt = Math.hypot(z / 8.5, (q + 6.5) / 3.8);
          b(
            D,
            I,
            st
              ? m.LP
              : q > -1.5 && Math.abs(z) < 9
                ? q < -0.5
                  ? m.TL
                  : m.TG
                : Mt < 0.6
                  ? m.MD
                  : Mt < 1.05
                    ? m.MS
                    : m.M,
          );
          continue;
        }
        if (
          A.some(([st, Mt]) => {
            const _t = T(D + st, I + Mt);
            return _t < pt && _t !== 99;
          })
        ) {
          b(D, I, it === "f" ? m.OL : m.D);
          continue;
        }
        if (it === "u" && t < 3) {
          const st = z / 10.5,
            Mt = (q - e + 8) / 5.5;
          if (st * st + Mt * Mt <= 1 && q < -6) {
            const _t = st * st + Mt * Mt > 0.72;
            b(D, I, _t ? m.LP : Math.abs(z) < 1 && q < -9 ? m.MS : m.M);
            continue;
          }
        }
        if (it === "f") {
          b(D, I, rt > 0.1 ? m.S : m.D);
          continue;
        }
        b(D, I, rt > 0.5 ? m.L : rt > -0.3 ? m.B : rt > -0.72 ? m.S : m.D);
      }
    const C = (I, D, W) => b(o + I, i + D, W),
      H = (I, D, W) => b(o + I, i + D + e, W);
    for (let I = -8; I <= 8; I++) k(u[(i + 12) * n + o + I]) === "b" && C(I, 12, m.BL);
    for (let I = -6; I <= 6; I++) k(u[(i + 13) * n + o + I]) === "b" && C(I, 13, m.BL);
    for (const I of [-12, -10, -8, 8, 10, 12]) C(I, 17, m.T);
    for (const I of [-20, -18, 18, 20]) C(I, 16, m.TS);
    for (const [I, D] of [
      [-17, 1],
      [-16, 1],
      [-18, 2],
      [-17, 2],
      [16, 1],
      [15, 1],
      [17, 2],
      [16, 2],
    ])
      C(I, D, m.IN);
    for (const I of [-1, 1]) {
      const D = I * 15;
      for (let W = 0; W < 3; W++) for (let z = 0; z < 3; z++) H(D + W - 1, -10 + z, m.EW);
      (H(D, -10, m.EP),
        H(D + I, -10, m.EP),
        H(D, -9, m.EP),
        H(D - 1, -11, m.OL),
        H(D, -11, m.OL),
        H(D + 1, -11, m.OL),
        H(D - I, -8, m.EW),
        H(I * 20, -15, m.IN),
        H(I * 20, -14, m.IN),
        H(I * 20, -13, m.IN),
        H(I * 4, -19, m.N),
        H(I * 5, -19, m.N),
        H(I * 4, -18, m.N),
        H(I * 5, -18, m.D),
        H(I * 6, -19, m.D),
        H(I * 3, -19, m.D));
    }
    if ((H(-2, -20, m.L), H(-1, -20, m.L), H(0, -20, m.L), H(1, -20, m.L), H(-7, -19, m.L), H(-8, -18, m.L), t < 4)) {
      for (const I of [-1, 1]) {
        for (let D = -7; D <= -3; D++) C(I * 10, D, D < -6 ? m.TS : m.T);
        for (let D = -6; D <= -3; D++) C(I * 11, D, m.T);
        C(I * 9, -4, m.TS);
      }
      if (t < 3) for (const I of [-1, 1]) (H(I * 8, -9, m.T), H(I * 8, -8, m.T), H(I * 7, -8, m.TS), H(I * 4, -7, m.T));
    } else {
      for (let I = -12; I <= 12; I++) {
        const D = -1 - Math.round((I * I) / 40);
        (C(I, D, m.OL), Math.abs(I) < 11 && C(I, D + 1, m.L));
      }
      for (const I of [-1, 1])
        (C(I * 13, -6, m.OL), C(I * 14, -6, m.OL), C(I * 8, -2, m.T), C(I * 8, -3, m.T), C(I * 9, -3, m.TS));
    }
    return (y.putImageData(x, 0, 0), (Wh[t] = { cv: h, ox: o, oy: i }));
  }

const H3FULL = new Image();

H3FULL.src = "./assets/img_072_src.png";

const H3OPEN = new Image();

H3OPEN.src = "./assets/img_073_src.png";

const H3EAT = new Image();

H3EAT.src = "./assets/img_074_src.png";

function X3(t, e, n) {
    const l = t.useF != null ? e - t.useF : 99;
    let o = l < 30 ? Math.round(Math.sin((Math.PI * l) / 30) * 4) : 0;
    if (t.full) o = Math.min(4, Math.round((e - (t.fullF != null ? t.fullF : e - 99)) / 3));
    const i = _C._h(o),
      HA = t.full ? H3FULL : l < 24 ? H3EAT : H3OPEN,
      HF = HA.complete && HA.naturalWidth > 0;
    const HD = (im) => {
      const q = _C.ctx2d.imageSmoothingEnabled;
      _C.ctx2d.imageSmoothingEnabled = !0;
      _C.ctx2d.drawImage(im, -24.64, -23.02, 48.87, 41.6);
      _C.ctx2d.imageSmoothingEnabled = q;
    };
    (_C.fillRect2d("rgba(0,0,0,0.3)", -19, 17, 38, 2),
      HF ? HD(HA) : _C.ctx2d.drawImage(i.cv, -i.ox, -i.oy),
      n &&
        ((_C.ctx2d.globalAlpha = 0.35),
        (_C.ctx2d.globalCompositeOperation = "lighter"),
        HF ? HD(HA) : _C.ctx2d.drawImage(i.cv, -i.ox, -i.oy),
        (_C.ctx2d.globalCompositeOperation = "source-over"),
        (_C.ctx2d.globalAlpha = 1)),
      t.full
        ? _C.wh("FULL", -0.6, -31, 1, "rgb(175,185,195)")
        : _C.wh(_C.zi(t.value), -0.6, -31, 1, _C.Oc)); /* v123hipporefine: no backplate, floating label above hippo */
  }

function z3(t, e, n) {
    if (n) return;
    const l = t.k;
    if (!(t.brokeT != null && (l === "slot" || l === "wheel")))
      if (l === "paddle") {
        _C.fillRect2d("rgba(0,0,0,0.3)", -t.len / 2 + 1, 1.5, t.len - 2, 2);
        for (let o = -6; o <= 6; o += 3) _C.fillRect2d("rgba(20,26,40,0.8)", o, -1.5, 1, 3);
        (_C.fillRect2d("rgba(120,200,255,0.5)", -t.len / 2 + 2, 3, t.len - 4, 0.5),
          _C.fillRect2d("#fff", -t.len / 2 + 1, -3.5, 1, 1),
          _C.fillRect2d("#fff", t.len / 2 - 2, -3.5, 1, 1));
      } else if (l === "spinner") {
        ((_C.ctx2d.strokeStyle = "rgba(255,210,140,0.10)"),
          (_C.ctx2d.lineWidth = 1),
          _C.ctx2d.beginPath(),
          _C.ctx2d.arc(0, 0, t.R - 1, 0, 7),
          _C.ctx2d.stroke());
        for (let o = 0; o < t.bars; o++)
          (_C.ctx2d.save(),
            _C.ctx2d.rotate((o * Math.PI) / t.bars),
            _C.fillRect2d("rgba(0,0,0,0.3)", -t.R + 1, 1, 2 * t.R - 2, 1.5),
            _C.fillRect2d("rgb(255,230,170)", t.R - 3, -2.5, 2, 1),
            _C.fillRect2d("rgb(255,230,170)", -t.R + 1, -2.5, 2, 1),
            _C.ctx2d.restore());
        _C.fillRect2d("rgb(30,30,36)", -4, 3, 8, 1);
      } else if (l === "piggy")
        (_C.fillRect2d("rgba(160,60,90,0.45)", -15, 4, 30, 5),
          _C.fillRect2d("rgb(255,215,225)", -12, -8, 6, 1),
          _C.fillRect2d("rgb(60,30,40)", -3, -9, 6, 1),
          _C.fillRect2d("rgb(255,170,190)", 2, -3, 4, 2.5),
          _C.fillRect2d("#fff", 8, -5, 1, 1),
          _C.fillRect2d("rgb(170,70,100)", 15, -2, 1, 1),
          _C.fillRect2d("rgb(170,70,100)", 15, 0, 1, 1),
          (_C.ctx2d.strokeStyle = "rgb(200,100,125)"),
          (_C.ctx2d.lineWidth = 0.7),
          _C.ctx2d.beginPath(),
          _C.ctx2d.moveTo(-15, -2),
          _C.ctx2d.quadraticCurveTo(-19, -5, -17, -8),
          _C.ctx2d.stroke());
      else if (l === "shot") {
        const o = _C.ln;
        (_C.fillRect2d("rgba(230,170,60,0.45)", -o.hw, o.bot - 5, 2 * o.hw, 5),
          _C.fillRect2d("rgba(255,230,140,0.6)", -o.hw, o.bot - 5, 2 * o.hw, 1),
          _C.fillRect2d("rgba(255,255,255,0.55)", -o.hw + 1.5, o.top + 2, 1, 20),
          _C.fillRect2d("rgba(255,255,255,0.3)", o.hw - 3, o.top + 2, 1, 12),
          _C.fillRect2d("rgba(255,255,255,0.9)", -o.hw - o.t, o.top, o.t, 1),
          _C.fillRect2d("rgba(255,255,255,0.9)", o.hw, o.top, o.t, 1));
      } else if (l === "slot") {
        (_C.fillRect2d("rgb(200,60,70)", -20, -12, 2, 34),
          _C.fillRect2d("rgb(100,20,28)", 18, -12, 2, 34),
          _C.fillRect2d("rgba(0,0,0,0.35)", -20, 16, 40, 6),
          _C.fillRect2d("rgb(255,240,190)", -20, -12, 40, 0.5),
          _C.fillRect2d("rgb(120,120,130)", 20, -8, 2, 14),
          _C.fillRect2d("rgb(150,150,160)", 22, -8, 2, 2));
        const o = t.spinF != null && e - t.spinF < 20 ? 6 : 0;
        (_C.fillRect2d("rgb(140,140,150)", 23, -8 + o, 1.5, -10),
          (_C.ctx2d.fillStyle = "rgb(230,40,40)"),
          _C.ctx2d.beginPath(),
          _C.ctx2d.arc(23.75, -19 + o, 2.5, 0, 7),
          _C.ctx2d.fill(),
          _C.fillRect2d("#fff", 23, -20 + o, 1, 1));
        for (let i = 0; i < 5; i++) {
          const c = ((e >> 3) + i) % 2;
          _C.fillRect2d(c ? "rgb(255,240,150)" : "rgb(120,90,40)", -16 + i * 8, -30, 2, 2);
        }
      } else if (l === "conveyor") {
        for (const o of [-t.len / 2 + 2, t.len / 2 - 2])
          ((_C.ctx2d.fillStyle = "rgb(90,90,100)"),
            _C.ctx2d.beginPath(),
            _C.ctx2d.arc(o, 0, 3.5, 0, 7),
            _C.ctx2d.fill(),
            _C.ctx2d.save(),
            _C.ctx2d.translate(o, 0),
            _C.ctx2d.rotate(e * t.belt * 0.3),
            _C.fillRect2d("rgb(200,200,210)", -0.5, -3, 1, 6),
            _C.ctx2d.restore());
        (_C.fillRect2d("rgba(255,255,255,0.18)", -t.len / 2 + 3, -4, t.len - 6, 0.5),
          _C.fillRect2d("rgba(0,0,0,0.35)", -t.len / 2 + 3, 2.5, t.len - 6, 1.5));
      } else if (l === "pendulum") {
        for (let o = 2; o < t.L - 8; o += 4) _C.fillRect2d("rgb(170,170,180)", -1, o, 2, 1.5);
        (_C.fillRect2d("rgba(0,0,0,0.35)", -11, t.L + 3.5, 22, 3),
          _C.fillRect2d("rgb(220,220,230)", -10, t.L - 6, 6, 1),
          _C.fillRect2d("rgb(255,255,255)", -10, t.L - 6.5, 1, 1));
      } else if (l === "trapdoor") {
        const o = t.s > 0 ? 0 : -t.len;
        for (let i = o + 6; i < o + t.len - 1; i += 8) _C.fillRect2d("rgba(60,36,14,0.7)", i, -2.5, 0.75, 5);
        (_C.fillRect2d("rgba(0,0,0,0.3)", o, 1, t.len, 1.5), _C.fillRect2d("rgb(210,210,220)", -1, -1, 2, 2));
      } else if (l === "magnet")
        (_C.fillRect2d("rgba(255,255,255,0.35)", -9, -6, 18, 1),
          _C.fillRect2d("rgba(0,0,0,0.3)", -9, 0, 18, 2),
          _C.fillRect2d("rgb(255,255,255)", -8, 2, 1, 1),
          _C.fillRect2d("rgb(255,255,255)", 4, 2, 1, 1));
      else if (l === "spikes") {
        (_C.fillRect2d("rgb(70,74,84)", -t.w / 2, -1, t.w, 1), (_C.ctx2d.fillStyle = "rgb(240,244,250)"));
        for (let o = -t.w / 2; o < t.w / 2 - 0.5; o += 4) _C.ctx2d.fillRect(o + 1.5, -4.5, 0.75, 1);
      } else
        l === "pool" &&
          (_C.fillRect2d("rgba(255,255,255,0.6)", -t.w / 2, -4 - t.d, 1, t.d + 4),
          _C.fillRect2d("rgba(255,255,255,0.6)", t.w / 2 - 3, -4 - t.d, 1, t.d + 4));
  }

function j3() {
    if (!_C.Je) return;
    const t = performance.now() - _C.Je.t;
    if (t < 0 || t > _C.i2 + _C.r2) return;
    const e = t < _C.i2 ? 1 : (_C.i2 + _C.r2 - t) / _C.r2,
      n = 1.6 + 0.4 * Math.max(0, 1 - t / 200);
    _C.ctx2d.globalAlpha = e;
    const l = Math.round(n * 1.9 * 2) / 2,
      o = Math.round(n * 2.2 * 2) / 2;
    (_C.drawPixelText(_C.Je.txt, _C.S / 2, _C.B && _C.B.vault ? 140 : 250, l, _C.Je.col || "rgb(140,230,255)", e),
      _C.Je.v != null && !/\$/.test(_C.Je.txt) && _C.drawPixelText("+" + _C.formatDollars(_C.Je.v), _C.S / 2, 272, o, _C.Go, e),
      (_C.ctx2d.globalAlpha = 1));
  }

_C.Zl = (t) => {
    t && t.width && ((t.width = 0), (t.height = 0));
  };
})();
