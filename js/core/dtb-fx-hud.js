// DTB special items & FX (useSpecialItem, detonateGrenade, erodeGlassCell), DTB HUD (drawDtbHud, getHudButtons, handleHudButton) & item shop (openItemShop, buyShopItem)
(function () {
  "use strict";
  const _C = (window._YDTB_CORE = window._YDTB_CORE || {});

  _C.Qh = Qh;
  _C.og = og;
  _C.useSpecialItem = useSpecialItem;
  _C.Fv = Fv;
  _C.detonateGrenade = detonateGrenade;
  _C.qh = qh;
  _C.erodeGlassCell = erodeGlassCell;
  _C.yl = yl;
  _C.ig = ig;
  _C._v = _v;
  _C.rg = rg;
  _C.sg = sg;
  _C.jc = jc;
  _C.hg = hg;
  _C.Xv = Xv;
  _C.tp = tp;
  _C.buyShopItem = buyShopItem;
  _C.openItemShop = openItemShop;
  _C.u1 = u1;
  _C.xg = xg;
  _C.getHudButtons = getHudButtons;
  _C.mg = mg;
  _C.handleHudButton = handleHudButton;
  _C.Xo = Xo;
  _C.drawDtbHud = drawDtbHud;
  _C.kg = kg;
  _C.op = op;
  _C.buildItemSprites = buildItemSprites;

function Qh(t, e, n, l) {
    const o = _C.on.circle(t, e, 8.5, {
      density: 0.002,
      friction: 0.3,
      restitution: 0,
      frictionAir: 0.001,
      isSensor: !0,
      label: "acid",
    });
    return (
      _C.ot.setVelocity(o, { x: n || 0, y: l || 0 }),
      _C.ot.setAngularVelocity(o, 0),
      (o.item = "acid"),
      (o.isItem = !0),
      (o.dropF = _C.simFrame),
      (o.restT = 0),
      (o.lh = {}),
      _C.On.push(o),
      _C.jt.add(_C.xe, o),
      o
    );
  }

function og(t) {
    const e = _C.Qh(t.position.x, t.position.y, t.velocity.x, t.velocity.y),
      n = _C.El.find((o) => o.b === t && !o.done);
    (n && ((n.b = e), (n.item = "acid")), _C.jt.remove(_C.xe, t));
    const l = _C.activeBalls.indexOf(t);
    return (l >= 0 && _C.activeBalls.splice(l, 1), _C.ge === t && (_C.ge = e), e);
  }

function useSpecialItem(t) {
    if ((_C.E && _C.E.intro) || (_C.mo() && _C.E && _C.E.turn !== "drop")) return;
    if ((_C.ensureAudioContext(), t === "acid")) {
      const l = _C.Qh(_C.et.x, _C.Re, _C.et.vx * 0.8, 0);
      ((_C.ge = l),
        (_C.dropState = "falling"),
        (_C.$i = _C.simFrame),
        _C.El.push({ b: l, f: _C.simFrame, item: t, done: !1 }),
        _C.mo() && _C.E && (_C.E.awaitBoss = !0),
        (_C.R.releases = _C.R.releases || []).push({ item: t, f: _C.simFrame }),
        _C.R.items.push({ kind: t, frame: _C.simFrame, x: +_C.et.x.toFixed(1) }));
      return;
    }
    const e = t === "grenade" ? qv : 8.5;
    let n;
    if (t === "grenade" && _C.Zo) {
      const l = _C.Zo.verts.map((c) => ({ x: c[0] / 2, y: c[1] / 2 })),
        o = Math.abs(
          l.reduce((c, s, f) => {
            const u = l[(f + 1) % l.length];
            return c + s.x * u.y - u.x * s.y;
          }, 0) / 2,
        ),
        i = ((_C.Vi * Math.max(0.25, Math.abs(_C.B.ball.weight)) * 24) / 2) * _C.Et * _C.Et * Math.sin((2 * Math.PI) / 24);
      ((n = _C.on.fromVertices(_C.et.x + _C.h1.dx, _C.h1.y, [l], {
        density: (_C.D0.massX * i) / o,
        friction: _C.D0.friction,
        frictionStatic: _C.D0.frictionStatic,
        restitution: _C.D0.restitution,
        frictionAir: _C.D0.frictionAir,
        label: t,
      })),
        _C.ot.setPosition(n, { x: _C.et.x + _C.h1.dx, y: _C.h1.y }),
        _C.ot.setAngularVelocity(n, _C.et.vx * 0.003),
        (n.gHalf = Math.max(...l.map((c) => c.y))),
        (n.ballMass = i));
    } else
      n = _C.on.circle(_C.et.x, _C.Re + (t === "grenade" ? _C.p2 : 0), e, {
        density: 0.002,
        friction: 0.3,
        restitution: t === "acid" ? 0 : 0.1,
        frictionAir: 0.001,
        isSensor: t === "acid",
        label: t,
      });
    (_C.ot.setVelocity(n, { x: _C.et.vx * 0.8, y: 0 }),
      (n.item = t),
      (n.isItem = !0),
      (n.dropF = _C.simFrame),
      (n.restT = 0),
      (n.lh = {}),
      _C.On.push(n),
      _C.jt.add(_C.xe, n),
      (_C.ge = n),
      (_C.dropState = "falling"),
      (_C.$i = _C.simFrame),
      _C.El.push({ b: n, f: _C.simFrame, item: t, done: !1 }),
      _C.mo() && _C.E && (_C.E.awaitBoss = !0),
      (_C.R.releases = _C.R.releases || []).push({ item: t, f: _C.simFrame }),
      _C.R.items.push({ kind: t, frame: _C.simFrame, x: +_C.et.x.toFixed(1) }));
  }

function GT(t, e, n, l) {
    for (const o of _C.Yh()) {
      const i = o.position.x - t,
        c = o.position.y - e,
        s = Math.hypot(i, c);
      if (s >= n || s < 0.01) continue;
      const f = l * (1 - s / n) * (_C.cn(o) ? 0.6 : 1);
      (_C.ot.setVelocity(o, { x: o.velocity.x + (i / s) * f, y: o.velocity.y + (c / s) * f - f * 0.25 }),
        _C.ot.setAngularVelocity(o, o.angularVelocity + ((_C._() * 2 - 1) * 0.2 * f) / l));
    }
  }

function Fv(t) {
    _C.detonateGrenade(t.position.x, t.position.y, t);
  }

function detonateGrenade(t, e, n) {
    const l = n && n.af != null ? n.af : 1,
      o = _C._i.R * Math.sqrt(l),
      i = _C._i.dmg * l,
      c = e > _C.Ct,
      s = {
        x: +t.toFixed(1),
        y: +e.toFixed(1),
        water: c,
        R: +o.toFixed(1),
        dmg: +i.toFixed(2),
        left: +l.toFixed(2),
        frame: _C.simFrame,
        panes: [],
        cups: [],
        touched: n && n.hitInfo ? n.hitInfo.label : n && n.lastPane != null ? "pane" : c ? "water" : "air",
      };
    for (const f of _C.Fe.slice()) {
      if (!f.alive) continue;
      const u = _C.$t[f.pane];
      if (u.S <= 0) continue;
      const d = _C.at(t, f.x0, f.x1),
        h = _C.at(e, f.y, f.y + f.h),
        y = Math.hypot(d - t, h - e);
      if (y >= o) continue;
      const x = Math.abs(h - e),
        g = i * (1 - y / o),
        b = u.HP - f.damage,
        m = { pane: f.pane + 1, d: +y.toFixed(1), dmg: +g.toFixed(2), hp: u.HP };
      if (g >= b) {
        const k = o * (1 - b / i),
          v = Math.max(6, Math.sqrt(Math.max(0, k * k - x * x))),
          A = Math.max(f.x0, t - v),
          T = Math.min(f.x1, t + v);
        ((m.broke = [+A.toFixed(1), +T.toFixed(1)]),
          _C.breakGlassPane(f, _C.at(t, A + 1, T - 1), n || { velocity: { x: 0, y: 0 } }, { x: 0, y: 0 }, "grenade", { a: A, b: T }));
      } else ((f.damage += g), _C.Dc(f, _C.at(t, f.x0 + 1, f.x1 - 1), 10 + 40 * Math.min(1, f.damage / u.HP)));
      s.panes.push(m);
    }
    _C.boardCups.forEach((f, u) => {
      if (!f.body) return;
      const d = _C.Nr(f, t, e),
        h = _C.at(d.x, f.mx0, f.hx1),
        y = _C.at(d.y, f.top, _C.xt),
        x = Math.hypot(h - d.x, y - d.y);
      if (x >= o) return;
      const g = i * _C._i.cupDmg * (1 - x / o);
      (s.cups.push({ cup: u + 1, d: +x.toFixed(1), dmg: +g.toFixed(2), hp: f.HP }),
        _C.damageCupAt(u, g, h, y, o * _C._i.craterK * Math.min(1, g / f.HP), { x: t, y: e }, 4 * (1 - x / o), "grenade"));
    });
    for (const f of _C.boardCups)
      f.body && Math.hypot(f.body.position.x - t, f.body.position.y - e) < _C._i.pushR + 40 && (f.hitF = _C.simFrame);
    if (
      (_C.w3(t, e, o, i),
      Iv(t, e, _C._i.pushR * Math.sqrt(l), _C._i.push * l * (c ? _C._i.water : 1), n),
      _C.Es.push({ k: "flash", x: t, y: e, r: c ? 30 : 46, t: 0 }),
      (_C.me = Math.max(_C.me, 8)),
      c)
    )
      Lv(t, e, o, s);
    else {
      for (let f = 0; f < 36; f++) {
        const u = _C._() * Math.PI * 2,
          d = 1 + _C._() * 4;
        _C.At.push({ t: "spark", x: t, y: e, vx: Math.cos(u) * d, vy: Math.sin(u) * d - 1, life: 25 + _C._() * 25, max: 50 });
      }
      for (let f = 0; f < 16; f++)
        _C.At.push({
          t: "smoke",
          x: t + (_C._() * 2 - 1) * 10,
          y: e + (_C._() * 2 - 1) * 6,
          vx: (_C._() * 2 - 1) * 0.5,
          vy: -0.3 - _C._() * 0.5,
          life: 50 + _C._() * 40,
          max: 90,
        });
      if (_C.Ct - e < o) {
        const f = 1 - (_C.Ct - e) / o;
        for (let u = 0; u < _C.ho; u++) {
          const d = Math.abs(u * 2 - t);
          d < o && (_C.fi[u] += 1.5 * f * (1 - d / o));
        }
        _C.Xh(t, 4 * f, 1);
      }
    }
    return ((_C.dt += 3), _C.playSfxCue("boom"), _C.playSfxCue("shatter", 1), _C.Cw(t, e, o), n && (n.focusY = e), _C.R.grenades.push(s), s);
  }

function Iv(t, e, n, l, o) {
    const i = _C.Zf(),
      c = Math.pow(1e3 / 60, 2);
    for (const s of _C.Yh()) {
      if (s === o) continue;
      let f = s.position.x,
        u = s.position.y;
      s.isCup && ((f = _C.at(t, s.bounds.min.x, s.bounds.max.x)), (u = _C.at(e, s.bounds.min.y, s.bounds.max.y)));
      const d = f - t,
        h = u - e,
        y = Math.hypot(d, h);
      if (y >= n) continue;
      const x = y < 0.5 ? 0 : d / y,
        g = y < 0.5 ? -1 : h / y,
        b = l * (1 - y / n);
      if (s.isCup) {
        const m = b * _C._i.cupPush * Math.sqrt(i / s.mass);
        _C.ot.applyForce(s, { x: f, y: u }, { x: (s.mass * m * x) / c, y: (s.mass * m * g) / c });
      } else {
        const m = b * (_C.cn(s) ? 0.6 : s.isChunk ? 0.8 : 1);
        (_C.ot.setVelocity(s, { x: s.velocity.x + x * m, y: s.velocity.y + g * m - m * 0.25 }),
          _C.ot.setAngularVelocity(s, s.angularVelocity + ((_C._() * 2 - 1) * 0.2 * m) / Math.max(1, l)));
      }
    }
  }

function Lv(t, e, n, l) {
    const o = e - _C.Ct,
      i = _C.at(1 - o / (n * 3.5), 0.2, 1);
    _C.Es.push(
      { k: "wbub", x: t, y: e, r: n * 0.5, t: 0 },
      { k: "ring", x: t, y: e, r: n * 1.5, t: 0 },
      { k: "ring", x: t, y: e, r: n * 0.9, t: -6 },
    );
    for (let s = 0; s < 110; s++) {
      const f = _C._() * Math.PI * 2,
        u = Math.sqrt(_C._()) * n * 0.55;
      _C.bo.push({
        x: t + Math.cos(f) * u,
        y: e + Math.sin(f) * u,
        r: _C._() < 0.4 ? 1 : 0.5,
        ph: _C._() * 6,
        life: 900,
        boom: 60 + _C._() * 60,
      });
    }
    for (let s = 0; s < _C.ho; s++) {
      const f = Math.abs(s * 2 - t);
      f < n * 1.2 && (_C.fi[s] -= 4.5 * i * Math.cos(((f / (n * 1.2)) * Math.PI) / 2));
    }
    const c = Math.round(50 * i);
    for (let s = 0; s < c; s++)
      _C.At.push({
        t: "drop",
        x: t + (_C._() * 2 - 1) * n * 0.6,
        y: _C.Ct - 1,
        vx: (_C._() * 2 - 1) * 1.6,
        vy: -(1 + _C._() * 4.5) * i - 0.5,
        life: 90,
        max: 90,
      });
    ((l.surface = +i.toFixed(2)), (_C.R.waterBursts = (_C.R.waterBursts || 0) + 1));
  }

function qh(t) {
    const e = t.position.x,
      n = t.position.y,
      l = t.burstV || t.velocity,
      o = Math.round(_C.$e.count[0] + _C._() * (_C.$e.count[1] - _C.$e.count[0]));
    for (let c = 0; c < o; c++)
      _C.Kn.push({
        bx: e,
        x: e + (_C._() * 2 - 1) * 6,
        y: n - 2 + (_C._() * 2 - 1) * 4,
        vx: (_C._() * 2 - 1) * 1.6 + l.x * 0.2,
        vy: -_C._() * 1.8 + Math.max(0, l.y) * 0.15,
        budget: _C.$e.cells,
        life: _C.$e.life,
        dir: _C._() < 0.5 ? -1 : 1,
        water: !1,
      });
    for (let c = 0; c < 10; c++) {
      const s = _C._() * Math.PI * 2;
      _C.At.push({ t: "skin", x: e, y: n, vx: Math.cos(s) * 1.5, vy: Math.sin(s) * 1.5 - 1, life: 30, max: 30 });
    }
    (_C.R.acidBursts.push({
      x: +e.toFixed(1),
      y: +n.toFixed(1),
      n: o,
      hit: t.hitInfo ? t.hitInfo.label : "water",
      frame: _C.simFrame,
    }),
      (_C.dt += 2),
      _C.playSfxCue("pop"),
      _C.g5(e, n) === !0 && _C.Bi("acid"));
  }

function erodeGlassCell(t, e, n) {
    if (!t.d[e]) return;
    ((t.d[e] = 0), (t.dirty = !0), t.eaten++, n === "blast" ? (_C.R.blastCells = (_C.R.blastCells || 0) + 1) : _C.R.acidCells++);
    const l = e % t.cols,
      o = (e / t.cols) | 0,
      i = t.x0 + l * t.cw,
      c = t.y0 + o * t.ch;
    let s = [],
      f = 0,
      u = 0,
      d = null;
    if (t.kind === "pane") {
      const b = _C.$t[t.pane];
      ((s = [_C.Ps[t.pane].getContext("2d"), _C.Os[t.pane].getContext("2d")]), (u = b.y), (d = s[0]));
    } else if (t.kind === "cup") {
      const b = _C.boardCups[t.ci],
        m = _C.T0[t.ci];
      ((s = [m.back.getContext("2d"), m.front.getContext("2d")]), (f = b.mx0), (u = b.mugy), (d = s[1]));
    }
    const h = Math.round((i - f) * 2),
      y = Math.round((c - u) * 2),
      x = Math.round((i + t.cw - f) * 2),
      g = Math.round((c + t.ch - u) * 2);
    if (t.kind === "floor") {
      const b = _C.Cc.getContext("2d");
      ((b.fillStyle = "rgb(12,16,20)"), b.fillRect(h, y, x - h, g - y), (d = b));
    } else for (const b of s) b.clearRect(h, y, x - h, g - y);
    if (n !== "blast") {
      d.fillStyle = "rgba(120,200,80,0.3)";
      for (const [b, m] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const k = l + b,
          v = o + m;
        if (k < 0 || v < 0 || k >= t.cols || v >= t.rows || !t.d[v * t.cols + k]) continue;
        const A = t.x0 + k * t.cw,
          T = t.y0 + v * t.ch,
          C = Math.round((A - f) * 2),
          H = Math.round((T - u) * 2);
        d.fillRect(C, H, Math.max(1, Math.round(t.cw * 2)), Math.max(1, Math.round(t.ch * 2)));
      }
    }
  }

let lg = [];

function yl(t, e) {
    if (e >= _C.xt + 20 || t < 0 || t >= _C.S) return null;
    for (const n of _C.ca)
      if (
        !n.gone &&
        (n.kind === "round"
          ? Math.hypot(t - n.x, e - n.y) < n.r
          : Math.abs(-(t - n.x) * Math.sin(n.ang) + (e - n.y) * Math.cos(n.ang)) < (n.th || 6) / 2 &&
            Math.abs((t - n.x) * Math.cos(n.ang) + (e - n.y) * Math.sin(n.ang)) < n.len / 2)
      )
        return ["bump", n];
    if (_C.boardObjects.length) {
      const n = _C.q6(t, e);
      if (n) return ["obj", n];
    }
    for (const n of lg) {
      const l = _C.M6(n, t, e);
      if (l >= 0 && n.d[l]) return [n, l];
    }
    return null;
  }

function F0(t, e, n) {
    if (e[0] === "bump") {
      Vv(t, e[1], n);
      return;
    }
    if (e[0] === "obj") {
      _C.Z6(t, e[1], n);
      return;
    }
    _C._() < _C.$e.eat * n &&
      (_C.erodeGlassCell(e[0], e[1]),
      t.budget--,
      _C._() < 0.5 &&
        _C.At.push({ t: "fizz", x: t.x, y: t.y - 1, vx: (_C._() * 2 - 1) * 0.2, vy: -0.3 - _C._() * 0.3, life: 25, max: 25 }),
      _C._() < 0.08 && _C.playSfxCue("fizz"));
  }

const I0 = { D: 1.7, fric: 0.82, bounce: 0.15, tang: 0.35, side: 0.1, iters: 2 },
    d2 = new Map();

function Dv(t, e, n) {
    const l = Math.max(1, Math.ceil(Math.max(Math.abs(e), Math.abs(n))));
    let o = null,
      i = null;
    for (let c = 0; c < l; c++) {
      if (!i) {
        const s = t.y + n / l,
          f = _C.yl(t.x, s);
        f ? (i = f) : (t.y = s);
      }
      if (!o) {
        const s = t.x + e / l,
          f = _C.yl(s, t.y);
        f ? (o = f) : (t.x = s);
      }
      if (o && i) break;
    }
    return [o, i];
  }

function ag(t, e, n) {
    const l = t.x + e,
      o = t.y + n;
    if (!_C.yl(l, o)) {
      ((t.x = l), (t.y = o));
      return;
    }
    _C.yl(l, t.y) ? _C.yl(t.x, o) || (t.y = o) : (t.x = l);
  }

function Hv(t) {
    ((t.vy = Math.min(_C.$e.vmax, t.vy + _C.$e.g)), (t.vx *= 0.985));
    const e = t.vy,
      [n, l] = Dv(t, t.vx, t.vy);
    ((t.sup = !1),
      l && (e > 0 ? ((t.sup = !0), (t.vy = e > 1 ? -e * I0.bounce : 0), (t.vx *= I0.fric)) : (t.vy = 0)),
      n && (t.vx = -t.vx * 0.3),
      !t.sup && _C.yl(t.x, t.y + 1.05) && ((t.sup = !0), t.vy > 0 && (t.vy = 0), (t.vx *= I0.fric)));
  }

function Bv(t) {
    const e = I0.D,
      n = e * e;
    for (let l = 0; l < I0.iters; l++) {
      d2.clear();
      for (const o of t) {
        const i = Math.floor(o.x / e) * 4096 + Math.floor(o.y / e);
        let c = d2.get(i);
        (c || d2.set(i, (c = [])), c.push(o));
      }
      for (const o of t) {
        const i = Math.floor(o.x / e),
          c = Math.floor(o.y / e);
        for (let s = -1; s <= 1; s++)
          for (let f = -1; f <= 1; f++) {
            const u = d2.get((i + s) * 4096 + c + f);
            if (u)
              for (const d of u) {
                if (d === o || d.id < o.id) continue;
                let h = d.x - o.x,
                  y = d.y - o.y,
                  x = h * h + y * y;
                if (x >= n) continue;
                let g = Math.sqrt(x);
                g < 1e-4 && ((h = _C._() - 0.5), (y = 0.5), (g = Math.hypot(h, y)));
                let b = h / g,
                  m = y / g;
                if (Math.abs(b) < 0.15) {
                  b += (_C._() - 0.5) * 0.3;
                  const v = Math.hypot(b, m);
                  ((b /= v), (m /= v));
                }
                const k = (e - g) * 0.5;
                if ((ag(o, -b * k, -m * k), ag(d, b * k, m * k), l === 0)) {
                  const v = d.vx - o.vx,
                    A = d.vy - o.vy,
                    T = v * b + A * m;
                  T < 0 && ((o.vx += b * T * 0.5), (o.vy += m * T * 0.5), (d.vx -= b * T * 0.5), (d.vy -= m * T * 0.5));
                  const C = -m,
                    H = b,
                    I = (d.vx - o.vx) * C + (d.vy - o.vy) * H,
                    D = I * I0.tang * 0.5;
                  ((o.vx += C * D), (o.vy += H * D), (d.vx -= C * D), (d.vy -= H * D));
                }
                m > 0.5 ? (o.sup = !0) : m < -0.5 && (d.sup = !0);
              }
          }
      }
    }
  }

function Nv(t) {
    const e = _C.yl(t.x, t.y + 1.05);
    if (e) {
      const n = _C._(),
        l = n < _C.$e.diag ? -1 : n < 2 * _C.$e.diag ? 1 : 0,
        o = (l && _C.yl(t.x + l * 1.5, t.y + 1.05)) || e;
      F0(t, o, 1);
    }
    if (_C._() < I0.side) {
      const n = _C._() < 0.5 ? -1 : 1,
        l = _C.yl(t.x + n * 1.2, t.y);
      l && F0(t, l, 1);
    }
  }

let Wv = 0;

function ig() {
    lg = _C.Jo.filter((t) => _C.$t[t.pane].S > 0).concat(_C.Ql || [], _C.ji ? [_C.ji] : []);
  }

function _v() {
    if ((_C.ig(), !_C.Kn.length)) return;
    const t = cg();
    let e = 0,
      n = 0;
    const l = [];
    for (const o of _C.Kn) {
      if ((o.id == null && (o.id = ++Wv), o.sh == null && (o.sh = (o.id * 7919) % 3), o.stuck && Uv(o))) {
        ((e += o.y), n++);
        continue;
      }
      if (!o.water && o.y > _C.Ct) {
        ((o.water = !0),
          (o.settled = !1),
          (o.fade0 = o.fade = _C.$e.fade[0] + _C._() * (_C.$e.fade[1] - _C.$e.fade[0])),
          (o.vx *= 0.5),
          (o.vy *= 1 - _C.ah()));
        const f = Math.round(o.x / 2);
        f >= 0 && f < _C.ho && (_C.fi[f] += 0.15);
      }
      if (o.up) {
        Yv(o);
        continue;
      }
      if (!o.water) {
        (Hv(o), l.push(o));
        continue;
      }
      let i = 1;
      if (
        o.water &&
        (o.fade--,
        (i = Math.sqrt(Math.max(0, o.fade / o.fade0))),
        (o.vy += (_C.$e.sink - o.vy) * 0.08),
        (o.vx = o.vx * 0.92 + (_C._() * 2 - 1) * 0.08),
        _C._() < 0.05 &&
          (_C.bo.push({
            x: o.x + (_C._() * 2 - 1) * 3,
            y: o.y + (_C._() * 2 - 1) * 2,
            r: _C._() < 0.3 ? 1 : 0.5,
            ph: _C._() * 6,
            life: 900,
            acid: 1,
          }),
          _C.R.acidBubbles++),
        o.fade <= 0)
      ) {
        o.dead = !0;
        for (let f = 0; f < 2; f++)
          (_C.bo.push({ x: o.x + (_C._() * 2 - 1) * 2, y: o.y, r: 0.5, ph: _C._() * 6, life: 900, acid: 1 }), _C.R.acidBubbles++);
        continue;
      }
      const c = Math.max(1, Math.ceil(Math.max(Math.abs(o.vx), Math.abs(o.vy))));
      let s = !1;
      for (let f = 0; f < c; f++) {
        const u = o.y + o.vy / c;
        let d = _C.yl(o.x, u);
        if (d) {
          ((s = !0), F0(o, d, i));
          break;
        }
        o.y = u;
        const h = o.x + o.vx / c;
        ((d = _C.yl(h, o.y)), d ? (F0(o, d, i * 0.5), (o.vx = -o.vx * 0.3)) : (o.x = h));
      }
      if (s) {
        ((o.vy = 0), (o.vx *= 0.5));
        const f = o.x + o.dir * _C.$e.flow * (0.5 + _C._()),
          u = _C.yl(f, o.y);
        (u ? ((o.dir = -o.dir), _C._() < 0.5 && F0(o, u, i)) : (o.x = f), _C._() < 0.02 && (o.dir = -o.dir));
      }
    }
    l.length > 1 && Bv(l);
    for (const o of l) ((o.settled = o.sup && Math.abs(o.vx) < 0.4 && Math.abs(o.vy) < 0.6), o.sup && Nv(o));
    for (const o of _C.Kn)
      o.dead ||
        (o.stuck && !o.stuck.acidGone) ||
        (t.length && Kv(o, t),
        Gv(o),
        o.stuck ||
          (o.x < 0.5
            ? ((o.x = 0.5), (o.dir = 1), (o.vx = Math.abs(o.vx)))
            : o.x > _C.S - 0.5 && ((o.x = _C.S - 0.5), (o.dir = -1), (o.vx = -Math.abs(o.vx)))),
        (o.budget <= 0 || --o.life <= 0 || o.y >= _C.xt + 20) && (o.dead = !0),
        (e += o.y),
        n++);
    if (
      ((_C.Kn = _C.Kn.filter((o) => !o.dead)),
      hg(),
      _C.sg(),
      _C.ge && _C.ge.isItem && _C.ge.item === "acid" && n && (_C.ge.focusY = e / n),
      _C.simFrame % 3 === 0 || !_C.Kn.length)
    ) {
      _C.Jo.forEach((o, i) => {
        o.dirty && _C.Sh(i);
      });
      for (const o of _C.Ql) o.dirty && _C.Wu(o);
      _C.ji.dirty && _C.Wu(_C.ji);
    }
  }

function Yv(t) {
    ((t.vy += (-_C.ms.rise - t.vy) * 0.12), (t.vx = t.vx * 0.9 + (_C._() * 2 - 1) * 0.12));
    const e = Math.max(1, Math.ceil(Math.max(Math.abs(t.vx), Math.abs(t.vy))));
    for (let n = 0; n < e; n++) {
      const l = t.y + t.vy / e;
      let o = _C.yl(t.x, l);
      if (o) {
        (F0(t, o, 0.6), (t.vy = 0));
        const c = t.x + t.dir * _C.$e.flow * (0.5 + _C._());
        _C.yl(c, t.y) ? (t.dir = -t.dir) : (t.x = c);
        break;
      }
      t.y = l;
      const i = t.x + t.vx / e;
      ((o = _C.yl(i, t.y)), o ? (F0(t, o, 0.5), (t.vx = -t.vx * 0.3)) : (t.x = i));
    }
    t.y < _C.vt - 40 && (t.dead = !0);
  }

function Gv(t) {
    for (const e of _C.On)
      e.item !== "acid" ||
        e.hitInfo ||
        !fg(e, t.x, t.y) ||
        ((e.hitInfo = { label: "acid", pane: null, y: +e.position.y.toFixed(1), f: _C.simFrame }),
        (_C.R.acidPops = _C.R.acidPops || 0),
        _C.R.acidPops++);
  }

function rg(t) {
    return t.kind === "round" ? Math.PI * t.r * t.r : t.len * (t.th || 6);
  }

function Vv(t, e, n) {
    if (e.gone || _C._() >= _C.$e.eat * n) return;
    (e.a0 == null && ((e.a0 = _C.rg(e)), (e.eatA = 0), (e.sc = 1), (e.pits = [])),
      (e.eatA += _C.yi.cellA),
      (e.acidDirty = !0),
      t.budget--,
      (_C.R.acidBump = (_C.R.acidBump || 0) + 1));
    const l = t.x - e.x,
      o = t.y - e.y,
      i = Math.cos(-(e.ang || 0)),
      c = Math.sin(-(e.ang || 0));
    (e.pits.length < 80 && e.pits.push([(l * i - o * c) / e.sc, (l * c + o * i) / e.sc]),
      _C._() < 0.5 &&
        _C.At.push({ t: "fizz", x: t.x, y: t.y - 1, vx: (_C._() * 2 - 1) * 0.2, vy: -0.3 - _C._() * 0.3, life: 25, max: 25 }),
      _C._() < 0.08 && _C.playSfxCue("fizz"));
  }

function sg() {
    for (const t of _C.ca) {
      if (!t.acidDirty || t.gone) continue;
      t.acidDirty = !1;
      const e = Math.max(0, 1 - t.eatA / t.a0);
      if (((t.af = e), e < _C.yi.minF)) {
        ((t.gone = !0), t.body && _C.jt.remove(_C.xe, t.body));
        for (let l = 0; l < 16; l++)
          _C.At.push({
            t: "fizz",
            x: t.x + (_C._() * 2 - 1) * 5,
            y: t.y + (_C._() * 2 - 1) * 4,
            vx: (_C._() * 2 - 1) * 0.5,
            vy: -0.3 - _C._() * 0.6,
            life: 30 + _C._() * 20,
            max: 50,
          });
        for (let l = 0; l < 8; l++)
          _C.At.push({
            t: "smoke",
            x: t.x + (_C._() * 2 - 1) * 4,
            y: t.y + (_C._() * 2 - 1) * 3,
            vx: (_C._() * 2 - 1) * 0.3,
            vy: -0.3 - _C._() * 0.4,
            life: 40 + _C._() * 30,
            max: 70,
          });
        ((_C.R.dissolved = _C.R.dissolved || []).push({
          kind: "bumper",
          i: t.i,
          x: +t.x.toFixed(1),
          y: +t.y.toFixed(1),
          frame: _C.simFrame,
        }),
          (_C.dt += 1),
          _C.playSfxCue("fizz"));
        continue;
      }
      const n = Math.sqrt(e) / t.sc;
      Math.abs(n - 1) > 1e-4 &&
        (t.body && _C.ot.scale(t.body, n, n),
        (t.sc *= n),
        t.kind === "round" ? (t.r *= n) : ((t.len *= n), (t.th = (t.th || 6) * n)));
    }
  }

_C.yi = { minF: 0.3, cellA: 4, stickR: 1.5 };

_C.Gt = _C.createSeededRng((_C.k0 ^ 24301) >>> 0);

_C.Gh = _C.createSeededRng((_C.k0 ^ 47633) >>> 0);

function cg() {
    const t = [];
    for (const e of _C.activeBalls) e.dissolved || t.push(e);
    for (const e of _C.On) e.item === "grenade" && t.push(e);
    for (const e of _C.ha) t.push(e);
    for (const e of _C.ul) e.acidGone || t.push(e);
    return t;
  }

function fg(t, e, n) {
    const l = t.bounds,
      o = _C.yi.stickR;
    if (e < l.min.x - o || e > l.max.x + o || n < l.min.y - o || n > l.max.y + o) return !1;
    if (_C.dc.contains(t.vertices, { x: e, y: n })) return !0;
    const i = t.position.x - e,
      c = t.position.y - n,
      s = Math.hypot(i, c) || 1;
    return _C.dc.contains(t.vertices, { x: e + (i / s) * o, y: n + (c / s) * o });
  }

function jc(t) {
    t.a0 == null && ((t.a0 = t.area), (t.sc = 1), (t.eatA = 0), (t.pits = []));
  }

function ug(t, e, n) {
    const l = e - t.position.x,
      o = n - t.position.y,
      i = Math.cos(-t.angle),
      c = Math.sin(-t.angle);
    return { x: (l * i - o * c) / t.sc, y: (l * c + o * i) / t.sc };
  }

function dg(t) {
    return t.water && t.fade0 ? Math.sqrt(Math.max(0, t.fade / t.fade0)) : 1;
  }

function Zh(t, e, n) {
    if (_C.Gt() >= _C.$e.eat * n) return;
    (_C.jc(e), t.budget--, (e.eatA += _C.yi.cellA), (e.acidDirty = !0), (_C.R.acidMove = (_C.R.acidMove || 0) + 1));
    const l = ug(e, t.x, t.y);
    (e.pits.length < 60 && e.pits.push([l.x, l.y]),
      _C.Gt() < 0.5 &&
        _C.At.push({ t: "fizz", x: t.x, y: t.y - 1, vx: (_C.Gt() * 2 - 1) * 0.2, vy: -0.3 - _C.Gt() * 0.3, life: 25, max: 25 }),
      _C.Gt() < 0.06 && _C.playSfxCue("fizz"));
  }

function Kv(t, e) {
    if (!(t.dead || t.stuck))
      for (const n of e) {
        if (n.acidGone || !fg(n, t.x, t.y)) continue;
        if (t.settled) {
          Zh(t, n, 1);
          return;
        }
        _C.jc(n);
        const l = ug(n, t.x, t.y);
        ((t.stuck = n), (t.lx = l.x), (t.ly = l.y), Zh(t, n, dg(t)));
        return;
      }
  }

function Uv(t) {
    const e = t.stuck;
    if (e.acidGone) return ((t.stuck = null), (t.vy = Math.max(0, t.vy)), !1);
    const n = Math.cos(e.angle),
      l = Math.sin(e.angle),
      o = t.lx * e.sc,
      i = t.ly * e.sc;
    return (
      (t.x = e.position.x + o * n - i * l),
      (t.y = e.position.y + o * l + i * n),
      (t.vx = e.velocity.x),
      (t.vy = e.velocity.y),
      t.y > _C.Ct &&
      (t.water || ((t.water = !0), (t.fade0 = t.fade = _C.$e.fade[0] + _C.Gt() * (_C.$e.fade[1] - _C.$e.fade[0]))),
      t.fade--,
      _C.Gt() < 0.05 && (_C.bo.push({ x: t.x, y: t.y, r: 0.5, ph: _C.Gt() * 6, life: 900, acid: 1 }), _C.R.acidBubbles++),
      t.fade <= 0)
        ? ((t.dead = !0), !0)
        : (Zh(t, e, dg(t)), (t.budget <= 0 || --t.life <= 0) && (t.dead = !0), !0)
    );
  }

function hg() {
    for (const t of cg()) {
      if (!t.acidDirty) continue;
      t.acidDirty = !1;
      const e = Math.max(0, 1 - t.eatA / t.a0);
      if (((t.af = e), e < _C.yi.minF)) {
        pg(t);
        continue;
      }
      const n = Math.sqrt(e) / t.sc;
      Math.abs(n - 1) > 1e-4 && (_C.ot.scale(t, n, n), (t.sc *= n), t.gHalf && (t.gHalf *= n));
    }
  }

function Xv(t) {
    !t ||
      t.dissolved ||
      t.acidGone ||
      !_C.cn(t) ||
      (_C.jc(t),
      pg(t),
      (_C.R.blockMelt = _C.R.blockMelt || []).push({
        no: t.no,
        f: _C.simFrame,
        x: +t.position.x.toFixed(1),
        y: +t.position.y.toFixed(1),
      }));
  }

function pg(t) {
    const e = t.position.x,
      n = t.position.y,
      l = n > _C.Ct,
      o = _C.cn(t) ? "ball" : t.item || "piece";
    ((t.acidGone = !0), _C.jt.remove(_C.xe, t));
    for (let i = 0; i < 16; i++)
      _C.At.push({
        t: "fizz",
        x: e + (_C.Gt() * 2 - 1) * 5,
        y: n + (_C.Gt() * 2 - 1) * 5,
        vx: (_C.Gt() * 2 - 1) * 0.5,
        vy: -0.3 - _C.Gt() * 0.6,
        life: 30 + _C.Gt() * 20,
        max: 50,
      });
    if (l)
      for (let i = 0; i < 18; i++)
        (_C.bo.push({
          x: e + (_C.Gt() * 2 - 1) * 5,
          y: n + (_C.Gt() * 2 - 1) * 4,
          r: _C.Gt() < 0.3 ? 1 : 0.5,
          ph: _C.Gt() * 6,
          life: 900,
          acid: 1,
        }),
          _C.R.acidBubbles++);
    else
      for (let i = 0; i < 8; i++)
        _C.At.push({
          t: "smoke",
          x: e + (_C.Gt() * 2 - 1) * 4,
          y: n + (_C.Gt() * 2 - 1) * 3,
          vx: (_C.Gt() * 2 - 1) * 0.3,
          vy: -0.3 - _C.Gt() * 0.4,
          life: 40 + _C.Gt() * 30,
          max: 70,
        });
    if (o === "ball") {
      t.dissolved = !0;
      const i = _C.activeBalls.indexOf(t);
      i >= 0 && _C.activeBalls.splice(i, 1);
    } else if (t.item === "grenade") {
      t.fizzled = !0;
      const i = _C.On.indexOf(t);
      (i >= 0 && _C.On.splice(i, 1), (t.burstF = _C.simFrame), (t.focusY = n));
    } else if (t.label === "shard" || _C.ul.includes(t)) {
      const i = _C.ul.indexOf(t);
      (i >= 0 && _C.ul.splice(i, 1), (_C.R.acidShards = (_C.R.acidShards || 0) + 1));
    } else {
      const i = _C.ha.indexOf(t);
      i >= 0 && _C.ha.splice(i, 1);
    }
    ((_C.R.dissolved = _C.R.dissolved || []).push({ kind: o, no: t.no, x: +e.toFixed(1), y: +n.toFixed(1), frame: _C.simFrame }),
      (_C.dt += 1),
      _C.playSfxCue("fizz"));
  }

function tp(t, e) {
    if (!e.pits || !e.pits.length) return;
    const n = e.sc * 0.85;
    t.fillStyle = "rgba(24,52,18,0.9)";
    for (const l of e.pits) t.fillRect(l[0] * n - 0.5, l[1] * n - 0.5, 1, 1);
    t.fillStyle = "rgba(130,220,80,0.7)";
    for (let l = 0; l < e.pits.length; l += 2) {
      const o = e.pits[l];
      t.fillRect(o[0] * n, o[1] * n - 1, 0.5, 0.5);
    }
  }

function buyShopItem(t) {
    const e = _C.Pr.find((n) => n.id === t);
    return e
      ? t === "laser"
        ? _C.Qn
          ? { ok: !1, why: "OWNED" }
          : _C.runBank < e.price
            ? { ok: !1, why: "NOT ENOUGH MONEY" }
            : ((_C.runBank -= e.price),
              (_C.Qn = !0),
              _C.Is(),
              _C.R.buys.push({ id: t, price: e.price, bank: _C.runBank, left: 0 }),
              (_C.dt += 2),
              _C.playSfxCue("coin"),
              { ok: !0 })
        : _C.si[t] <= 0
          ? { ok: !1, why: "SOLD OUT" }
          : _C.runBank < e.price
            ? { ok: !1, why: "NOT ENOUGH MONEY" }
            : ((_C.runBank -= e.price),
              _C.si[t]--,
              t === "ball" ? (_C.ballsLeft++, _C.ci++) : (_C.Me.push(t), (_C.ae = t)),
              (_C.dropState === "ending" || _C.dropState === "over" || _C.dropState === "wait") && ((_C.dropState = "aim"), (_C.gn = null), _C._r(), (_C.rn = !1)),
              _C.R.buys.push({ id: t, price: e.price, bank: _C.runBank, left: _C.si[t] }),
              (_C.dt += 2),
              _C.playSfxCue("coin"),
              { ok: !0 })
      : { ok: !1, why: "NO ITEM" };
  }

function openItemShop() {
    ((_C.En = null), (_C.He = !0), (_C.Dr = null), (_C.Jl = null), (_C.Cn = null), (_C.nt = null));
  }

function u1() {
    ((_C.He = !1), (_C.Jl = null));
  }

function xg(t) {
    if (!_C.He) return;
    if (_C.Jl) {
      _C.Jl = null;
      return;
    }
    for (const n of _C.Lr)
      if (t.x >= n.x && t.x <= n.x + n.w && t.y >= n.y && t.y <= n.y + n.h) {
        if (n.act === "close") _C.u1();
        else if (n.act === "buy") {
          const l = _C.buyShopItem(n.id);
          _C.Dr = { txt: l.ok ? "BOUGHT" : l.why, f: _C.simFrame, ok: l.ok, id: n.id };
        } else if (n.act === "info") {
          const l = _C.Pr.find((o) => o.id === n.id);
          l && (_C.Jl = { id: l.id, name: l.name, desc: l.desc });
        }
        return;
      }
    const e = _C.h2;
    (t.x < e.x || t.x > e.x + e.w || t.y < e.y || t.y > e.y + e.h) && _C.u1();
  }

const d1 = 50,
    Lt = { w: 44, h: 40, gap: 6, pad: 4 },
    Po = { w: 32, h: 42, y: 462, pad: 4 },
    gg = 11;

function VT() {
    const t = (1 - _C.Bo) * 60;
    return { x: 4, y: Po.y - 3 * (Lt.gap + Lt.h) + t - Lt.gap - gg, w: Lt.w, h: gg };
  }

function getHudButtons() {
    const t = [];
    if (_C.Ao || _C.currentScreen || _C.He || _C.K) return t;
    const e = 4,
      n = _C.S - 4 - Lt.w,
      l = (1 - _C.Bo) * 60,
      o = (1 - _C.Ea) * 60;
    return (
      _C.Do &&
        _C.Bo > 0.9 &&
        t.push(
          { act: "restart", x: e, y: Po.y - Lt.gap - Lt.h + l, w: Lt.w, h: Lt.h },
          { act: "gear", x: e, y: Po.y - 2 * (Lt.gap + Lt.h) + l, w: Lt.w, h: Lt.h },
          { act: "music", x: e, y: Po.y - 3 * (Lt.gap + Lt.h) + l, w: Lt.w, h: Lt.h },
        ),
      _C.Ho &&
        _C.Ea > 0.9 &&
        t.push(
          { act: "pay", x: n, y: Po.y - Lt.gap - d1 + o, w: Lt.w, h: d1 },
          { act: "shop", x: n, y: Po.y - 2 * Lt.gap - d1 - Lt.h + o, w: Lt.w, h: Lt.h },
        ),
      t.push({ act: "tabL", x: 4, y: Po.y, w: Po.w, h: Po.h, tab: 1 }),
      t.push({ act: "tabR", x: _C.S - 4 - Po.w, y: Po.y, w: Po.w, h: Po.h, tab: 1 }),
      t
    );
  }

function mg(t) {
    const e = _C.getHudButtons();
    for (const n of e) {
      const l = n.tab ? Po.pad : Lt.pad;
      if (t.x >= n.x - l && t.x <= n.x + n.w + l && t.y >= n.y - l * 0.5 && t.y <= n.y + n.h + l * 0.5) return n;
    }
    return null;
  }

_C.bg = () => !_C.Ho && _C._a() === "glow";

function handleHudButton(t) {
    if (((_C.R.side = _C.R.side || []).push(t), t === "tabL")) {
      _C.Do = !_C.Do;
      return;
    }
    if (t === "tabR") {
      _C.Ho = !_C.Ho;
      return;
    }
    if (t === "cam") {
      ((_C.cameraMode = _C.cameraMode === "always" ? "never" : "always"), _C.cameraMode === "never" && ((_C.Wo = null), (_C.Cl = !1)));
      try {
        localStorage.setItem(_C.eh, _C.cameraMode);
      } catch {}
      return;
    }
    t === "shop"
      ? _C.openItemShop()
      : t === "pay" || t === "next"
        ? _C.Xc()
        : t === "restart"
          ? (_C.Kf(), _C.m2())
          : t === "gear"
            ? (_C.Kf(), _C.ac())
            : t === "music" && (_C.Kf(), _C.ensureAudioContext(), (_C.K = { kind: "music", f: _C.simFrame, prev: null }));
  }

const zv = {
    restart: ["..XXXX.X.", ".X....XX.", "X....XXX.", "X........", "X.......X", "X.......X", ".X.....X.", "..XXXXX.."],
    gear: [
      "...X.X...",
      ".XXXXXXX.",
      ".XX...XX.",
      "XX..X..XX",
      ".X.XXX.X.",
      "XX..X..XX",
      ".XX...XX.",
      ".XXXXXXX.",
      "...X.X...",
    ],
    shop: [
      "...XXX...",
      "..X...X..",
      "..X...X..",
      "XXXXXXXXX",
      "X.......X",
      "X..XXX..X",
      "X...X...X",
      "X.......X",
      "XXXXXXXXX",
    ],
    next: [
      "....X....",
      "....XX...",
      "XXXXXXX..",
      "XXXXXXXX.",
      "XXXXXXXXX",
      "XXXXXXXX.",
      "XXXXXXX..",
      "....XX...",
      "....X....",
    ],
    music: [
      "...XXXXXX",
      "...XXXXXX",
      "...X....X",
      "...X....X",
      "...X....X",
      ".XXX..XXX",
      "XXXX.XXXX",
      "XXXX.XXXX",
      ".XX...XX.",
    ],
    cam: [".........", "XXXXXX...", "X....XX.X", "X....XXXX", "X....XXXX", "X....XX.X", "XXXXXX...", "........."],
    open: ["...X", "..X.", ".X..", "X...", ".X..", "..X.", "...X"],
    close: ["X...", ".X..", "..X.", "...X", "..X.", ".X..", "X..."],
  };

function vg(t, e, n, l, o) {
    const i = zv[t],
      c = i.length,
      s = i[0].length;
    _C.ctx2d.fillStyle = o;
    const f = Math.round((e - (s * l) / 2) * 2) / 2,
      u = Math.round((n - (c * l) / 2) * 2) / 2;
    for (let d = 0; d < c; d++) for (let h = 0; h < s; h++) i[d][h] === "X" && _C.ctx2d.fillRect(f + h * l, u + d * l, l, l);
  }

_C.$c = (t, e, n, l, o) => !!_C.Yi && _C.Yi.x >= t - o && _C.Yi.x <= t + n + o && _C.Yi.y >= e - o && _C.Yi.y <= e + l + o;
_C.Jc = {
      primary: ["rgb(28,58,32)", "rgb(150,220,140)", "rgb(205,245,195)"],
      gold: ["rgb(120,82,26)", "rgb(246,206,110)", _C.tt],
      normal: ["rgb(28,33,40)", "rgba(238,230,216,0.6)", "rgb(238,230,216)"],
      off: ["rgb(32,34,38)", "rgb(78,84,88)", "rgb(150,156,160)"],
      danger: ["rgb(70,30,26)", "rgb(240,140,120)", "rgb(255,205,195)"],
    };

function Xo(t, e, n, l, o, i, c, s) {
    (_C.fl && _C.fl.push({ f: _C.M0, t: "box", kind: "btn", x: t, y: e, w: n, h: l }), (s = s || {}));
    const f = s.pad != null ? s.pad : 4,
      u = s.a == null ? 1 : s.a,
      d = _C.Jc[c] || _C.Jc.normal,
      h = c !== "off" && _C.$c(t, e, n, l, f) ? 2 : 0;
    if (
      ((_C.ctx2d.globalAlpha = u),
      h || ((_C.ctx2d.fillStyle = "rgba(0,0,0,0.6)"), _C.ctx2d.fillRect(t, e + 2, n, l)),
      (_C.ctx2d.fillStyle = d[0]),
      _C.ctx2d.fillRect(t, e + h, n, l),
      (_C.ctx2d.fillStyle = "rgba(255,255,255,0.07)"),
      _C.ctx2d.fillRect(t + 1, e + h + 1, n - 2, 1),
      (_C.ctx2d.fillStyle = "rgba(255,255,255,0.05)"),
      _C.ctx2d.fillRect(t + 1, e + h + 1, n - 2, Math.floor(l / 2) - 1),
      (_C.ctx2d.fillStyle = "rgba(0,0,0,0.22)"),
      _C.ctx2d.fillRect(t + 1, e + h + l - 3, n - 2, 2),
      (_C.ctx2d.fillStyle = d[1]),
      _C.ctx2d.fillRect(t + 1, e + h, n - 2, 1),
      _C.ctx2d.fillRect(t + 1, e + h + l - 1, n - 2, 1),
      _C.ctx2d.fillRect(t, e + h + 1, 1, l - 2),
      _C.ctx2d.fillRect(t + n - 1, e + h + 1, 1, l - 2),
      c !== "off" &&
        ((_C.ctx2d.fillStyle = d[2]), (_C.ctx2d.globalAlpha = u * 0.55), _C.ctx2d.fillRect(t + 2, e + h + 1, Math.min(10, n / 4), 0.5)),
      (_C.ctx2d.globalAlpha = 1),
      s.icon)
    )
      (vg(s.icon, t + n / 2, e + h + l / 2 - (o ? 5 : 0), s.isc || 2, d[2]),
        o && _C.drawPixelText(o, t + n / 2, e + h + l - 9, s.s || 1, d[2], u));
    else {
      const y = s.s || (l >= 34 ? 2 : 1.5);
      let x = "T";
      (o && _C.wt(o, 1, "T") > n - 6 && _C.wt(o, 1, "S") < _C.wt(o, 1, "T") && (x = "S"),
        _C.drawPixelText(o, t + n / 2, e + h + l / 2 - 2.5 * y, y, d[2], u, x, n - 6));
    }
    return { x: t - f, y: e - f, w: n + 2 * f, h: l + 2 * f, act: i };
  }

_C.ep = () => 0.5 + 0.5 * Math.sin(performance.now() * 0.0048);

function jv(t, e) {
    const n = _C.ep(),
      l = 0.67 + 0.33 * n,
      o = e ? "90,240,110" : "255,214,90",
      i = e ? "170,255,170" : "255,230,140";
    ((_C.ctx2d.fillStyle = `rgba(${o},${(0.36 + 0.14 * n).toFixed(3)})`),
      _C.ctx2d.fillRect(t.x - l, t.y - l, t.w + 2 * l, t.h + 2 * l),
      (_C.ctx2d.fillStyle = `rgba(${i},${(0.52 + 0.17 * n).toFixed(3)})`),
      _C.ctx2d.fillRect(t.x - 0.7, t.y - 0.7, t.w + 1.4, t.h + 1.4));
  }

function $v(t) {
    const e = _C._a(),
      n = e === "off" || e === "hidden" ? "off" : "primary";
    (e === "glow" && jv(t, 1), _C.Xo(t.x, t.y, t.w, t.h, "", "pay", n, { pad: Lt.pad }));
    const l = n !== "off" && _C.$c(t.x, t.y, t.w, t.h, Lt.pad) ? 2 : 0,
      o = e === "glow" ? "rgb(225,255,215)" : _C.Jc[n][2],
      i = t.x + t.w / 2,
      c = _C.jl() ? "NONE" : _C.formatDollars(_C.Xt().debt),
      s = n === "off" ? o : _C.Pc,
      f = !_C.jl() && _C.wt(c, 2, "S") <= t.w - 8 + 0.05 ? 9 : 6.5,
      u = (t.h - (22 + f)) / 2 + t.y + l;
    (_C.drawPixelText("PAY", i, u + 0.5, 1.5, o, 1),
      _C.drawPixelText("DEBT", i, u + 11.5, 1.5, _C.Rs, 1),
      _C.Ir(c, i + (f === 9 ? 0.5 : 0), u + 22.5, _C.jl() ? 1.5 : 2, s, 1, "S", t.w - 8));
  }

function drawDtbHud() {
    if (_C.Ao || _C.currentScreen || _C.He || _C.K) return;
    const t = (s, f) => ((s += ((f ? 1 : 0) - s) * 0.35), Math.abs(s - (f ? 1 : 0)) < 0.01 ? (f ? 1 : 0) : s);
    ((_C.Bo = t(_C.Bo, _C.Do)), (_C.Ea = t(_C.Ea, _C.Ho)));
    const e = 4,
      n = _C.S - 4 - Lt.w,
      l = (1 - _C.Bo) * 60,
      o = (1 - _C.Ea) * 60,
      i = Po.y - Lt.gap - Lt.h,
      c = Po.y - 2 * (Lt.gap + Lt.h);
    if ((_C.ctx2d.save(), _C.ctx2d.beginPath(), _C.ctx2d.rect(0, 0, _C.S, Po.y - 2), _C.ctx2d.clip(), _C.Bo > 0.01)) {
      ((_C.ctx2d.globalAlpha = _C.Bo),
        _C.Xo(e, i + l, Lt.w, Lt.h, "", "restart", "normal", { pad: Lt.pad }),
        _C.Xo(e, c + l, Lt.w, Lt.h, "", "gear", "normal", { icon: "gear", pad: Lt.pad }));
      const s = c - Lt.gap - Lt.h;
      if ((_C.Xo(e, s + l, Lt.w, Lt.h, "", "music", "normal", { icon: "music", pad: Lt.pad }), _C.Ot.musicMute)) {
        _C.ctx2d.fillStyle = "rgb(240,120,110)";
        for (let f = 0; f < 14; f++) _C.ctx2d.fillRect(e + 15 + f, s + l + 27 - f * 1, 1.6, 1.6);
      }
      _C.uiHitboxes.musicBtn = { x: e, y: s + l, w: Lt.w, h: Lt.h, mute: !!_C.Ot.musicMute, vol: _C.Ot.music };
    }
    if (_C.Ea > 0.01) {
      _C.ctx2d.globalAlpha = _C.Ea;
      const s = Po.y - Lt.gap - d1;
      (_C.Xo(n, s - Lt.gap - Lt.h + o, Lt.w, Lt.h, "", "shop", "gold", { icon: "shop", pad: Lt.pad }),
        $v({ x: n, y: s + o, w: Lt.w, h: d1 }));
    }
    if (_C.Bo > 0.01) {
      const s = i + l,
        f = _C.$c(e, s, Lt.w, Lt.h, Lt.pad) ? 2 : 0,
        u = _C.Pn + "/" + _C.Pl,
        d = _C.Pn > 0 ? _C.Jc.normal[2] : "rgb(150,150,160)";
      _C.ctx2d.globalAlpha = _C.Bo;
      const h = 26,
        y = s + f + (Lt.h - 2 - h) / 2;
      vg("restart", e + Lt.w / 2, y + 8, 2, d);
      let x = 1;
      for (; x > 0.6 && _C.wt(u, x, "T") > Lt.w - 12;) x -= 0.05;
      (_C.drawPixelText(u, e + Lt.w / 2, y + 21, x, d, _C.Bo, "T"),
        (_C.ctx2d.globalAlpha = 1),
        (_C.uiHitboxes.redoLbl = {
          x: e,
          y: s,
          w: Lt.w,
          h: Lt.h,
          txt: u,
          alpha: _C.Bo,
          inBtn: !0,
          icon: { y0: y, y1: y + 16 },
          txtBox: { y0: y + 21, y1: y + 21 + 5 * x, w: _C.wt(u, x, "T") },
        }));
    }
    (_C.ctx2d.restore(), (_C.ctx2d.globalAlpha = 1), _C.kg(_C.Do && _C.Bo >= 1 ? { x: e, y: c, w: Lt.w, h: Lt.h } : null));
    for (const s of _C.getHudButtons()) {
      if (!s.tab) continue;
      const f = s.act === "tabL",
        u = f ? _C.Do : _C.Ho,
        d = !f && _C.bg(),
        h = _C.ep();
      if (d) {
        const k = s.x + s.w / 2,
          v = s.y + s.h / 2,
          A = s.w * 0.5,
          T = s.w * 0.5 + (4.5 + 3.5 * h),
          C = 0.34 + 0.26 * h;
        (_C.ctx2d.save(), _C.ctx2d.translate(k, v), _C.ctx2d.scale(1, s.h / s.w));
        const H = _C.ctx2d.createRadialGradient(0, 0, A * 0.9, 0, 0, T);
        (H.addColorStop(0, "rgba(255,160,50," + C.toFixed(3) + ")"),
          H.addColorStop(0.45, "rgba(255,140,30," + (C * 0.45).toFixed(3) + ")"),
          H.addColorStop(1, "rgba(255,130,20,0)"),
          (_C.ctx2d.fillStyle = H),
          _C.ctx2d.fillRect(-T, -T, 2 * T, 2 * T),
          _C.ctx2d.restore());
      }
      const y = _C.$c(s.x, s.y, s.w, s.h, Po.pad) ? 1 : 0;
      ((_C.ctx2d.fillStyle = "rgba(0,0,0,0.6)"),
        _C.ctx2d.fillRect(s.x, s.y + 2, s.w, s.h),
        (_C.ctx2d.fillStyle = d
          ? `rgb(${Math.round(210 + 20 * h)},${Math.round(103 + 13 * h)},20)`
          : y
            ? "rgb(60,50,28)"
            : u
              ? "rgb(58,48,26)"
              : "rgb(40,36,26)"),
        _C.ctx2d.fillRect(s.x, s.y + y, s.w, s.h),
        (_C.ctx2d.fillStyle = "rgba(255,255,255,0.07)"),
        _C.ctx2d.fillRect(s.x + 1, s.y + y + 1, s.w - 2, s.h / 2 - 1),
        (_C.ctx2d.fillStyle = "rgba(0,0,0,0.25)"),
        _C.ctx2d.fillRect(s.x + 1, s.y + y + s.h - 4, s.w - 2, 3));
      const x = d ? "rgb(255,214,150)" : "rgb(246,206,110)",
        g = d ? "rgb(255,255,235)" : "rgb(255,236,170)";
      ((_C.ctx2d.fillStyle = x),
        _C.ctx2d.fillRect(s.x, s.y + y, s.w, 1),
        _C.ctx2d.fillRect(s.x, s.y + y + s.h - 1, s.w, 1),
        _C.ctx2d.fillRect(s.x, s.y + y, 1, s.h),
        _C.ctx2d.fillRect(s.x + s.w - 1, s.y + y, 1, s.h),
        (_C.ctx2d.fillStyle = g));
      const b = s.x + s.w / 2,
        m = s.y + y + 11;
      for (let k = 0; k < 5; k++) {
        const v = 2 + k * 2,
          A = u ? m - 4 + k : m + 2 - k;
        _C.ctx2d.fillRect(b - v / 2, A, v, 1.2);
      }
      if (f) for (let k = 0; k < 3; k++) _C.ctx2d.fillRect(s.x + 9, s.y + y + 21 + k * 5, s.w - 18, 1.5);
      else _C.drawPixelText("$", b, s.y + y + 21, 2, g, 1);
    }
  }

_C.np = "";

function kg(t) {
    const e = t ? `${t.x},${t.y}` : "none";
    if (e !== _C.np) {
      if (((_C.np = e), !t)) {
        _C.oa.style.display = "none";
        return;
      }
      ((_C.oa.style.display = ""),
        (_C.oa.style.left = ((t.x - Lt.pad) / _C.S) * 100 + "%"),
        (_C.oa.style.top = (t.y / _C.X) * 100 + "%"),
        (_C.oa.style.width = ((t.w + 2 * Lt.pad) / _C.S) * 100 + "%"),
        (_C.oa.style.height = ((t.h + Lt.pad) / _C.X) * 100 + "%"));
    }
  }

_C.h2 = { x: 10, y: 18, w: 268, h: 476 };

function op(t, e) {
    const n = document.createElement("canvas");
    n.width = n.height = t;
    const l = n.getContext("2d");
    for (let o = 0; o < t; o++)
      for (let i = 0; i < t; i++) {
        const c = e(i, o);
        c && ((l.fillStyle = c), l.fillRect(i, o, 1, 1));
      }
    return n;
  }

_C.fe = {};
const Sg = 29;
const Qv = 31;
const qv = 14.5;
_C.p2 = 3.5;
const y2 = { x: 140.5, y: 209.5 };
_C.Zo = {
      verts: [
        [-33.7, 4.14],
        [-24.7, -54.86],
        [-15.7, -57.86],
        [10.3, -58.86],
        [20.3, -44.86],
        [31.3, -17.86],
        [36.3, 7.14],
        [36.3, 22.14],
        [32.3, 35.14],
        [10.3, 55.14],
        [-10.7, 57.14],
        [-18.7, 52.14],
        [-28.7, 37.14],
        [-33.7, 19.14],
      ],
      held: [156.12, 180.05],
      size: [71, 117],
      canvas: [76, 122],
      off: [0.2, 0.36],
      S: 0.22,
      hand: [74, 74],
      frame: [232, 271],
      SX: 0.128,
      SY: 0.138,
    };
const L0 = { patch: [119, 188], frame: [181, 238] };
_C.h1 = _C.Zo ? { dx: _C.Zo.held[0] / 2 - 70.25, y: _C.Zo.held[1] / 2 } : { dx: 0, y: _C.Re + _C.p2 };
_C.D0 = {
      massX: 1.75,
      restitution: 0.32,
      friction: 0.6,
      frictionStatic: 0.8,
      frictionAir: 0.001,
      roll: 0.05,
      spinKeep: 0.86,
    };

function buildItemSprites() {
    _C.fe.grenade = op(76, (n, l) => {
      const c = (n - 37.5) / Sg,
        s = (l - 42) / Qv,
        f = c * c + s * s,
        u = 37.5 + Sg * Math.sqrt(Math.max(0, 1 - s * s));
      if (l >= 10 && l <= 56 && n >= u - 1 && n <= u + 2 && l <= 10 + (n - 37.5))
        return n >= u + 1 ? "rgb(118,120,114)" : "rgb(176,176,168)";
      if (f <= 1) {
        const x = -(c * 0.6 + s * 0.8);
        let g = x > 0.45 ? 3 : x > 0.05 ? 2 : x > -0.45 ? 1 : 0;
        return (
          f > 0.86 && (g = Math.max(0, g - 1)),
          ((l - 12) % 9 === 0 || ((n - 4) % 10 === 0 && f < 0.92)) && (g = Math.max(0, g - 1)),
          x > 0.62 && f > 0.25 && f < 0.55 && (g = 3),
          ["rgb(34,42,24)", "rgb(58,70,38)", "rgb(84,100,56)", "rgb(128,146,88)"][g]
        );
      }
      if (l >= 3 && l <= 12 && n >= 31 && n <= 44)
        return l === 3 || n === 31 ? "rgb(190,190,180)" : l === 12 ? "rgb(90,92,88)" : "rgb(132,134,128)";
      const d = n - 24.5,
        h = l - 9.5,
        y = d * d + h * h;
      return y >= 12 && y <= 30 ? (y < 19 ? "rgb(240,212,120)" : "rgb(170,140,60)") : null;
    });
    try {
      const n = _C.j.hand_held,
        l = document.createElement("canvas");
      ((l.width = n.width), (l.height = n.height));
      const o = l.getContext("2d");
      o.drawImage(n, 0, 0);
      const i = o.getImageData(0, 0, l.width, l.height),
        c = i.data;
      let s = 0;
      for (let f = 0; f < l.height; f++)
        for (let u = 0; u < l.width; u++) {
          const d = (f * l.width + u) * 4;
          c[d + 3] < 8 || (Math.hypot(u - y2.x, f - y2.y) <= 24.5 && c[d + 2] >= c[d] - 4 && ((c[d + 3] = 0), s++));
        }
      (o.putImageData(i, 0, 0), s > 300 && (_C.fe.handGrenade = l));
    } catch {
      _C.fe.handGrenade = null;
    }
    try {
      const n = _C.j.hand_held,
        l = n.width,
        o = 262,
        i = document.createElement("canvas");
      ((i.width = l), (i.height = o));
      const c = i.getContext("2d");
      c.imageSmoothingEnabled = !1;
      const s = y2.x,
        f = y2.y + _C.p2 * 2;
      c.drawImage(_C.fe.grenade, s - 37.5, f - 42);
      const u = document.createElement("canvas");
      ((u.width = l), (u.height = n.height));
      const d = u.getContext("2d");
      d.drawImage(n, 0, 0);
      const h = d.getImageData(0, 0, l, n.height).data,
        y = c.getImageData(0, 0, l, o),
        x = y.data,
        g = new Uint8Array(l * o),
        b = new Uint8Array(l * o),
        m = 166,
        k = (gt, Pt, Qt) => {
          if (gt < 0 || Pt < 0 || gt >= l || Pt >= o) return;
          const ke = (Pt * l + gt) * 4;
          ((x[ke] = Qt[0]), (x[ke + 1] = Qt[1]), (x[ke + 2] = Qt[2]), (x[ke + 3] = 255));
        };
      for (let gt = 0; gt < Math.min(m, n.height); gt++)
        for (let Pt = 0; Pt < l; Pt++) {
          const Qt = (gt * l + Pt) * 4;
          h[Qt + 3] > 8 &&
            ((x[Qt] = h[Qt]),
            (x[Qt + 1] = h[Qt + 1]),
            (x[Qt + 2] = h[Qt + 2]),
            (x[Qt + 3] = h[Qt + 3]),
            (g[gt * l + Pt] = 1));
        }
      const v = [17, 21, 30],
        A = [66, 41, 43],
        T = [93, 62, 65],
        C = [117, 75, 75],
        H = [154, 105, 97],
        I = [210, 153, 133],
        D = [215, 161, 146],
        W = [226, 184, 166],
        z = [240, 212, 120],
        q = [170, 140, 60],
        it = (gt, Pt, Qt) => {
          (k(gt, Pt, Qt), (b[Pt * l + gt] = 1));
        };
      for (let gt = 180; gt < 204; gt++)
        for (let Pt = 92; Pt < 116; Pt++) {
          const Qt = Math.hypot(Pt - 103.5, gt - 191.5);
          Qt >= 4.5 && Qt <= 7 && k(Pt, gt, Qt < 5.8 ? z : q);
        }
      const rt = (gt) => h[gt] * 0.3 + h[gt + 1] * 0.59 + h[gt + 2] * 0.11,
        pt = (gt) => h[gt + 3] > 200 && h[gt] > h[gt + 2] + 15 && rt(gt) > 105;
      for (let gt = 118; gt < m; gt++)
        for (let Pt = 104; Pt < 168; Pt++) {
          const Qt = (gt * l + Pt) * 4;
          if (!g[gt * l + Pt]) continue;
          ((Pt - 137) / 27) ** 2 + ((gt - 160) / 38) ** 2 <= 1 && rt(Qt) < 169 && k(Pt, gt, I);
        }
      let st = 999,
        Mt = 0;
      for (let gt = 0; gt < l; gt++) {
        const Pt = ((m - 2) * l + gt) * 4;
        pt(Pt) && ((st = Math.min(st, gt)), (Mt = Math.max(Mt, gt)));
      }
      const _t = (gt) => {
        const Pt = ((m - 2) * l + _C.at(gt, st, Mt)) * 4;
        return pt(Pt) ? [h[Pt], h[Pt + 1], h[Pt + 2]] : I;
      };
      for (let gt = m; gt < 200; gt++) {
        const Pt = (gt - m) / (200 - m),
          Qt = Math.round(st + (106 - st) * Pt),
          ke = Math.round(Mt + (166 - Mt) * Pt);
        for (let ie = Qt; ie <= ke; ie++) {
          if (
            gt > 188 &&
            (Math.hypot(Math.max(0, Qt + 10 - ie), gt - 188) > 10 ||
              Math.hypot(Math.max(0, ie - (ke - 10)), gt - 188) > 10)
          )
            continue;
          let je = _t(ie);
          (ie < Qt + 3 ? (je = C) : ie < Qt + 6 && (je = H), gt > 193 && (je = ie < Qt + 6 ? C : H), it(ie, gt, je));
        }
      }
      for (const gt of [115, 128, 141, 154])
        for (let Pt = gt - 3; Pt <= gt + 3; Pt++) k(Pt, 192 - (Math.abs(Pt - gt) < 2 ? 1 : 0), D);
      for (let gt = 0; gt < 4; gt++) {
        const Pt = 193 + gt * 11,
          Qt = 152 - gt * 3,
          ke = 105 + gt;
        for (let ie = Pt; ie < Pt + 11; ie++) {
          const je = (ie - Pt) / 10;
          for (let eo = ke; eo <= Qt; eo++) {
            const Mn = Qt - eo,
              oe = eo - ke;
            if (
              (Mn < 5 && Math.hypot(5 - Mn, (je - 0.5) * 10) > 5.6) ||
              (oe < 4 && Math.hypot(4 - oe, (je - 0.5) * 10) > 5.4)
            )
              continue;
            let Io = je < 0.08 ? A : je < 0.27 ? D : je < 0.6 ? I : je < 0.8 ? H : je < 0.93 ? C : T;
            (Mn < 2 && je > 0.08 && (Io = H), oe < 2 && je > 0.08 && (Io = C), it(eo, ie, Io));
          }
        }
      }
      const se = 164,
        Qe = 150,
        qe = 169,
        sn = 210,
        to = Math.hypot(qe - se, sn - Qe);
      for (let gt = 140; gt < 222; gt++)
        for (let Pt = 150; Pt < 182; Pt++) {
          const Qt = _C.at(((Pt - se) * (qe - se) + (gt - Qe) * (sn - Qe)) / (to * to), 0, 1),
            ke = se + (qe - se) * Qt,
            ie = Qe + (sn - Qe) * Qt,
            je = Math.hypot(Pt - ke, gt - ie);
          if (je > 6.5) continue;
          const eo = ((Pt - ke) * (sn - Qe) - (gt - ie) * (qe - se)) / to / 6.5;
          let Mn = eo < -0.72 ? A : eo < -0.25 ? D : eo < 0.35 ? I : eo < 0.7 ? H : C;
          (Qt > 0.8 && Math.abs(eo) < 0.42 && je < 5 && (Mn = Qt > 0.97 || Math.abs(eo) > 0.3 ? H : W), it(Pt, gt, Mn));
        }
      const un = [];
      for (let gt = 1; gt < o - 1; gt++)
        for (let Pt = 1; Pt < l - 1; Pt++)
          if (b[gt * l + Pt])
            for (const [Qt, ke] of [
              [1, 0],
              [-1, 0],
              [0, 1],
              [0, -1],
            ]) {
              const ie = (gt + ke) * l + Pt + Qt;
              if (!b[ie] && !g[ie]) {
                un.push([Pt, gt]);
                break;
              }
            }
      for (const [gt, Pt] of un) k(gt, Pt, v);
      (c.putImageData(y, 0, 0), (_C.fe.fist = i));
    } catch (n) {
      ((_C.fe.fist = null), console.warn("fist sprite", n));
    }
    _C.j.grenade_art && _C.Zo && (_C.fe.grenade = _C.j.grenade_art);
    try {
      if (_C.j.hand_grenade && _C.Zo && _C.Zo.hand) {
        const n = _C.j.hand_held,
          l = document.createElement("canvas");
        ((l.width = _C.Zo.frame[0]), (l.height = _C.Zo.frame[1]));
        const o = l.getContext("2d");
        o.drawImage(_C.j.hand_grenade, _C.Zo.hand[0], _C.Zo.hand[1]);
        const i = document.createElement("canvas");
        ((i.width = n.width), (i.height = n.height));
        const c = i.getContext("2d");
        c.drawImage(n, 0, 0);
        const s = c.getImageData(0, 0, n.width, n.height),
          f = s.data,
          u = o.getImageData(0, 0, n.width, n.height),
          d = u.data;
        for (let h = 0; h <= 124 && h < n.width; h++) {
          let y = 130;
          for (let x = 0; x < n.height; x++) {
            const g = (x * n.width + h) * 4;
            if (f[g + 3] > 128 && f[g] > f[g + 1] + 25 && f[g] > 90) {
              y = x;
              break;
            }
          }
          for (let x = 0; x < y; x++) {
            const g = (x * n.width + h) * 4;
            f[g + 3] > 0 && ((d[g] = f[g]), (d[g + 1] = f[g + 1]), (d[g + 2] = f[g + 2]), (d[g + 3] = f[g + 3]));
          }
        }
        (o.putImageData(u, 0, 0), (_C.fe.handGrenadeArt = l));
      }
    } catch (n) {
      ((_C.fe.handGrenadeArt = null), console.warn("grenade hand", n));
    }
    ((_C.fe.acid = op(36, (n, l) => {
      const c = (n - 17.5) / 16,
        s = (l - 19) / 16.5,
        f = c * c + s * s;
      if (f <= 1) {
        const u = -(c * 0.6 + s * 0.8);
        if (u > 0.55 && f > 0.15 && f < 0.5 && n < 17.5) return "rgb(230,255,210)";
        const d = f > 0.82 ? 0 : u > 0.3 ? 3 : u > -0.2 ? 2 : 1;
        return ["rgb(34,96,30)", "rgb(64,150,44)", "rgb(98,196,62)", "rgb(150,230,100)"][d];
      }
      return l <= 3 && Math.abs(n - 17.5) <= 1.5 ? (l === 0 ? "rgb(150,230,100)" : "rgb(64,150,44)") : null;
    })),
      _C.j.acid_art && (_C.fe.acid = _C.j.acid_art));
    try {
      if (_C.j.acid_patch && L0) {
        const n = _C.j.hand_held,
          l = document.createElement("canvas");
        ((l.width = L0.frame[0]), (l.height = L0.frame[1]));
        const o = l.getContext("2d");
        (o.drawImage(n, 0, 0),
          o.clearRect(L0.patch[0], L0.patch[1], _C.j.acid_patch.width, _C.j.acid_patch.height),
          o.drawImage(_C.j.acid_patch, L0.patch[0], L0.patch[1]),
          (_C.fe.handAcid = l));
      }
    } catch (n) {
      ((_C.fe.handAcid = null), console.warn("acid hand", n));
    }
    const t = (n, l, o, i) => {
      const c = document.createElement("canvas");
      ((c.width = n.width), (c.height = n.height));
      const s = c.getContext("2d");
      s.drawImage(n, 0, 0);
      const f = s.getImageData(0, 0, c.width, c.height),
        u = f.data;
      for (let d = 0; d < u.length; d += 4) {
        if (!u[d + 3]) continue;
        const h = (d / 4) % c.width,
          y = (d / 4 / c.width) | 0;
        if (i && Math.hypot(h - l, y - o) > i) continue;
        const x = u[d],
          g = u[d + 1],
          b = u[d + 2];
        if (i && Math.max(x, g, b) - Math.min(x, g, b) > 40) continue;
        const m = 0.3 * x + 0.59 * g + 0.11 * b;
        ((u[d] = m * 0.4 + 14), (u[d + 1] = m * 0.45 + 16), (u[d + 2] = m * 0.55 + 26));
      }
      return (
        s.putImageData(f, 0, 0),
        i || ((s.fillStyle = "rgba(20,22,30,0.85)"), s.fillRect(0, c.height * 0.47, c.width, c.height * 0.07)),
        c
      );
    };
    try {
      ((_C.fe.heavy = t(_C.j.ball)), (_C.fe.handHeavy = t(_C.j.hand_held, (_C.Ms - 84) * 2, _C.Re * 2, 21.5)));
    } catch {
      ((_C.fe.heavy = _C.j.ball), (_C.fe.handHeavy = null));
    }
    const e = (n, l, o, i) => {
      const c = document.createElement("canvas");
      ((c.width = n.width), (c.height = n.height));
      const s = c.getContext("2d");
      s.drawImage(n, 0, 0);
      const f = s.getImageData(0, 0, c.width, c.height),
        u = f.data;
      for (let x = 0; x < u.length; x += 4) {
        if (!u[x + 3]) continue;
        const g = (x / 4) % c.width,
          b = (x / 4 / c.width) | 0;
        if (i && Math.hypot(g - l, b - o) > i) continue;
        const m = u[x],
          k = u[x + 1],
          v = u[x + 2];
        if (i && Math.max(m, k, v) - Math.min(m, k, v) > 40) continue;
        const A = 0.3 * m + 0.59 * k + 0.11 * v;
        ((u[x] = A * 0.42 + 138), (u[x + 1] = A * 0.4 + 152), (u[x + 2] = A * 0.3 + 186));
      }
      s.putImageData(f, 0, 0);
      const d = i ? l : c.width / 2,
        h = i ? o : c.height / 2,
        y = (i || c.width / 2) / 12;
      (s.save(),
        s.translate(d, h),
        s.rotate(-0.7),
        (s.fillStyle = "rgba(120,150,190,0.9)"),
        s.fillRect(-7 * y, -0.5 * y, 14 * y, 1 * y));
      for (let x = -5; x <= 5; x += 2) {
        const g = (6 - Math.abs(x)) * 0.55 * y;
        ((s.fillStyle = "rgba(255,255,255,0.85)"),
          s.fillRect(x * y, -g - 0.5 * y, 1.2 * y, g),
          (s.fillStyle = "rgba(200,220,245,0.85)"),
          s.fillRect(x * y, 0.5 * y, 1.2 * y, g));
      }
      return (s.restore(), c);
    };
    try {
      ((_C.fe.feather = e(_C.j.ball)), (_C.fe.handFeather = e(_C.j.hand_held, (_C.Ms - 84) * 2, _C.Re * 2, 21.5)));
    } catch {
      ((_C.fe.feather = _C.j.ball), (_C.fe.handFeather = null));
    }
  }
})();
