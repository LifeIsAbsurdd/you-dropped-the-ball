// DTB physics tick (stepPhysicsFrame, rebuildLevelPhysics, startLevel, dropCurrentBall), cup stages, ball/ring/cup collisions, glass shatter & win/loss flow
(function () {
  "use strict";
  const _C = (window._YDTB_CORE = window._YDTB_CORE || {});

  _C.rebuildLevelPhysics = rebuildLevelPhysics;
  _C.Yh = Yh;
  _C.Gc = Gc;
  _C.Nr = Nr;
  _C.Zu = Zu;
  _C.rebuildCupBody = rebuildCupBody;
  _C.Kh = Kh;
  _C.Kx = Kx;
  _C.Wr = Wr;
  _C.Kc = Kc;
  _C.zx = zx;
  _C.damageCupAt = damageCupAt;
  _C.nv = nv;
  _C.Xh = Xh;
  _C.Ha = Ha;
  _C.Jx = Jx;
  _C.o1 = o1;
  _C.hv = hv;
  _C.Qx = Qx;
  _C.breakGlassPane = breakGlassPane;
  _C.stepPhysicsFrame = stepPhysicsFrame;
  _C._r = _r;
  _C.wv = wv;
  _C.vv = vv;
  _C.qx = qx;
  _C.n2 = n2;
  _C.kv = kv;
  _C.Zx = Zx;
  _C.Sv = Sv;
  _C.a1 = a1;
  _C.jh = jh;
  _C.payLevelDebt = payLevelDebt;
  _C.Av = Av;
  _C.s2 = s2;
  _C._a = _a;
  _C.Xc = Xc;
  _C.startLevel = startLevel;
  _C.r1 = r1;
  _C.Ev = Ev;
  _C.tapNextLevel = tapNextLevel;
  _C.Cv = Cv;
  _C.nr = nr;
  _C.handleModalAction = handleModalAction;
  _C.ya = ya;
  _C.xa = xa;
  _C.c1 = c1;
  _C.ng = ng;
  _C.dropCurrentBall = dropCurrentBall;

let BT = 0;

function $3() {
    (_C.Zl(_C.po),
      _C.Zl(_C.Cc),
      (_C.Ps || []).forEach(_C.Zl),
      (_C.Os || []).forEach(_C.Zl),
      (_C.T0 || []).forEach((t) => {
        t && (_C.Zl(t.back), _C.Zl(t.front));
      }),
      (_C.ha || []).forEach((t) => _C.Zl(t.spr)));
  }

function rebuildLevelPhysics() {
    ($3(),
      (_C._ = _C.createSeededRng(_C.k0)),
      _C.R6(),
      (_C.Hr = _C.cu.create()),
      (_C.Hr.gravity.y = 0),
      (_C.Hr.gravity.scale = 0.001),
      (_C.Hr.positionIterations = 10),
      (_C.Hr.velocityIterations = 8),
      (_C.xe = _C.Hr.world));
    const t = _C.cx,
      e = _C.$e.cell;
    ((_C.ji = _C.Qf("floor", 0, _C.xt, _C.S, 20, Math.round(_C.S / e), Math.round(20 / e), !0)),
      _C.Wu(_C.ji),
      _C.jt.add(_C.xe, [
        _C.on.rectangle(_C.S / 2, _C.xt + 50, _C.S + 200, 60, t),
        _C.on.rectangle(-15, _C.no / 2, 30, _C.no * 3, { ...t, label: "wall" }),
        _C.on.rectangle(_C.S + 15, _C.no / 2, 30, _C.no * 3, { ...t, label: "wall" }),
      ]),
      (_C.Cc = document.createElement("canvas")),
      (_C.Cc.width = 576),
      (_C.Cc.height = 40));
    for (const l of _C.ca) {
      const o = { isStatic: !0, restitution: 0, friction: 0.02, frictionStatic: 0.02, label: "bumper" };
      ((l.body =
        l.kind === "round"
          ? _C.on.circle(l.x, l.y, l.r, o, 28)
          : _C.on.rectangle(l.x, l.y, l.len, 6, { ...o, angle: l.ang, chamfer: { radius: 2.5 } })),
        (l.body.bump = l),
        (l.body.isBump = !0),
        _C.jt.add(_C.xe, l.body));
    }
    ((_C.Ru = []),
      (_C._c = []),
      _C.resetBoardObjects(),
      _C.Ew(),
      (_C.T0 = _C.boardCups.map((l) => {
        if (l.bowl) return Z3(l);
        const o = (i, k) => {
          const c =
              (k && _C.j[k]) ||
              (l.k === 1.25 && _C.j[i === "back" ? "mug_back_125" : "mug_front_125"]) ||
              _C.j[i === "back" ? "mug_back" : "mug_front"],
            s = document.createElement("canvas");
          ((s.width = Math.round(l.sw * 2)), (s.height = Math.round(l.sh * 2)));
          const f = s.getContext("2d");
          return (
            (f.imageSmoothingEnabled = !0),
            (f.imageSmoothingQuality = "high"),
            c && f.drawImage(c, 0, 0, s.width, s.height),
            s
          );
        };
        return {
          back: o("back"),
          front: o("front"),
          frontC: [o("front", "mug_front_c1"), o("front", "mug_front_c2"), o("front", "mug_front_c3")],
          backC: [o("back", "mug_back_c1"), o("back", "mug_back_c2"), o("back", "mug_back_c3")],
        };
      })),
      (_C.Ql = _C.boardCups.map((l, o) => {
        if (l.bowl) return q3(l, o);
        const i = l.hx1 - l.mx0,
          c = _C.xt - l.top,
          s = Math.max(4, Math.round(i / e)),
          f = Math.max(3, Math.round(c / e)),
          u = _C.Qf("cup", l.mx0, l.top, i, c, s, f, !1),
          d = _C.T0[o],
          h = d.back.width,
          y = d.back.height,
          x = [d.back, d.front].map((k) => k.getContext("2d").getImageData(0, 0, h, y).data),
          g = (k, v) => {
            const A = Math.floor((k - l.mx0) * 2),
              T = Math.floor((v - l.mugy) * 2);
            if (A < 0 || T < 0 || A >= h || T >= y) return 0;
            const C = (T * h + A) * 4 + 3;
            return Math.max(x[0][C], x[1][C]);
          };
        let b = 0,
          m = 0;
        for (let k = 0; k < f; k++)
          for (let v = 0; v < s; v++) {
            const A = l.mx0 + (v + 0.5) * u.cw,
              T = l.top + (k + 0.5) * u.ch;
            if (A < l.mx1) (A < l.min0 || A > l.min1 || T > _C.xt - 5.5 * l.k) && ((u.d[k * s + v] = 1), b++);
            else {
              let C = 0;
              for (const [H, I] of [
                [-0.5, -0.5],
                [0.5, -0.5],
                [-0.5, 0.5],
                [0.5, 0.5],
                [0, 0],
              ])
                g(A + H * u.cw * 0.8, T + I * u.ch * 0.8) > 128 && C++;
              C >= 3 && ((u.d[k * s + v] = 1), m++);
            }
          }
        return ((u.ci = o), (l.area0 = b * u.cw * u.ch), (l.hcells0 = m), u);
      })),
      _C.boardCups.forEach((l, o) => {
        if ((_C.rebuildCupBody(o), _C.Kh(o), l.mv)) {
          l.bx0 = l.body.position.x;
          const i = l.mv;
          (_C.ot.setPosition(l.body, { x: l.bx0 + i.A * Math.sin(i.ph), y: l.body.position.y }), _C.Gc(l));
        }
      }),
      (_C.ha = []),
      (_C.Fe = []),
      (_C.ul = []),
      (_C.Lu = _C.$t.map(() => 0)),
      (_C.Ic = []),
      (n1 = []),
      (_C.Jf = []),
      (_C.Du = []),
      (_C.At = []),
      (_C.bo = []),
      (_C.Os = _C.$t.map((l) => {
        const o = document.createElement("canvas");
        return ((o.width = 576), (o.height = Math.round(l.vh * 2)), o);
      })),
      (_C.Jo = _C.$t.map((l, o) => {
        const i = _C.Qf("pane", 0, l.y, _C.S, l.h, Math.round(_C.S / _C.$e.cell), Math.max(1, Math.round(l.h / _C.$e.cell)), l.S > 0);
        return ((i.pane = o), i);
      })),
      _C.$t.forEach((l, o) => {
        const i = _C.Nu(o, 0, _C.S, 0);
        ((l.ax0 = i ? i.x0 : 0), (l.ax1 = i ? i.x1 : _C.S), (l.freeEnd = !!i && (l.ax0 > 0.5 || l.ax1 < _C.S - 0.5)));
        const c = ((_C.B.genSeed | 0) ^ ((_C.levelIndex + 1) * 7919)) + o * 131;
        l.weakX = i && _C.o1(o) >= _C.Uo.weak.minHits ? Math.round((30 + _C.Yt(c) * (_C.S - 60)) * 2) / 2 : null;
      }),
      (_C.He = !1),
      (_C.si = {}),
      _C.Pr.forEach((l) => (_C.si[l.id] = _C.B.dev ? 99 : l.stock)),
      (_C.Me = []),
      (_C.ae = "ball"),
      (_C.ci = 0),
      (_C.On = []),
      (_C.Kn = []),
      (_C.Es = []),
      (_C.Dr = null),
      (_C.ql = new Float32Array(_C.ho)),
      (_C.fi = new Float32Array(_C.ho)),
      (_C.R0 = -99),
      (_C.El = []),
      (_C.R = {
        hits: _C.$t.map(() => 0),
        breaks: [],
        drops: [],
        buys: [],
        items: [],
        grenades: [],
        acidCells: 0,
        acidBursts: [],
        acidBubbles: 0,
      }),
      (_C.activeBalls = []),
      (_C.t1 = 0),
      (_C.Gt = _C.createSeededRng((_C.k0 ^ 24301) >>> 0)),
      (_C.Gh = _C.createSeededRng((_C.k0 ^ 47633) >>> 0)));
    const n = _C.pa || { balls: 0, inv: [], boost: null };
    ((_C.ci = n.balls),
      (_C.Me = [...n.inv]),
      (_C.Ya = n.boost || null),
      (_C.ballsLeft = _C.B.balls + n.balls),
      (_C.ge = null),
      (_C.dropState = "aim"),
      (_C.me = 0),
      (_C.simFrame = 0),
      (_C.$i = 0),
      (_C.k6 = 0),
      (_C.S6 = !1),
      (_C.gn = null),
      (_C.levelEarned = 0),
      (_C.Cu = _C.boardCups.map(() => 0)),
      (_C.de = []),
      (_C.Fu = 0),
      (_C.rn = !1),
      (_C.Vo = 0),
      (_C.Cn = null),
      (_C.et = _C.et ? { x: _C.et.x, tx: _C.et.x, vx: 0 } : { x: _C.Ms, tx: _C.Ms, vx: 0 }),
      (_C.Lc = _C.Hu ? 0 : 0.5),
      _C.uc.on(_C.Hr, "beforeUpdate", rv),
      _C.uc.on(_C.Hr, "collisionStart", cv),
      _C.B.boss && _C.gc());
  }

const J3 = 0.04;

function Q3() {
    for (const t of _C.boardCups) {
      const e = t.mv,
        n = t.body;
      if (!e || !n || t.dead || t.gone) continue;
      if (e.jack) _C.ot.setAngularVelocity(n, n.angularVelocity * 0.5 - _C.Wr(t) * 0.2);
      else if (Math.abs(_C.Wr(t)) > 0.3 || _C.simFrame - (t.hitF || -999) < 90) continue;
      const l = (2 * Math.PI) / (e.P * 60),
        o = l * _C.simFrame + e.ph,
        i = t.bx0 + e.A * Math.sin(o),
        c = e.A * l * Math.cos(o);
      _C.ot.setVelocity(n, { x: c + _C.at((i - n.position.x) * 0.06, -0.4, 0.4), y: n.velocity.y });
    }
  }

const NT = (t) =>
    t.body &&
    (t.mv ? Math.abs(t.body.angularVelocity) < 0.02 && Math.abs(t.body.velocity.y) < 0.3 : t.body.speed < 0.3);

function Yh() {
    const t = _C.ul.concat(_C.activeBalls, _C.On, _C.ha);
    for (const e of _C.boardCups) e.body && t.push(e.body);
    return t;
  }

_C.Zf = () => _C.Vi * 12 * _C.Et * _C.Et * Math.sin(Math.PI / 12);

_C.ha = [];
let qu = [];
_C.t1 = 0;
_C.Gh = Math.random;

function Gc(t) {
    const e = t.body;
    e && ((t.ca = Math.cos(e.angle)), (t.sa = Math.sin(e.angle)), (t.px0 = e.position.x), (t.py0 = e.position.y));
  }

function Nr(t, e, n) {
    const l = e - t.px0,
      o = n - t.py0;
    return { x: l * t.ca + o * t.sa + t.pv.x, y: -l * t.sa + o * t.ca + t.pv.y };
  }

function Zu(t, e, n) {
    const l = e - t.pv.x,
      o = n - t.pv.y;
    return { x: l * t.ca - o * t.sa + t.px0, y: l * t.sa + o * t.ca + t.py0 };
  }

function rebuildCupBody(t) {
    const e = _C.boardCups[t],
      n = _C.Ql[t],
      l = e.body;
    l && _C.jt.remove(_C.xe, l);
    const o = e.gone ? [] : _C.kh(n, 0, n.cols - 1, -1e9, 1e9);
    if (!o.length) {
      (l && (e.lastPos = { x: l.position.x, y: l.bounds.min.y }),
        (e.body = null),
        (e.gone = !0),
        (e.dead = !0),
        (n.bodies = []));
      return;
    }
    const i = (e.W * _C.Zf()) / e.area0,
      c = { density: i, friction: 0.6, frictionStatic: 0.9, restitution: 0.08, label: "cup" },
      s = [];
    if (!e.gone) {
      const h = (y, x) => y >= 0 && x >= 0 && x < n.cols && y < n.rows && n.d[y * n.cols + x];
      for (let y = 0; y < n.rows && s.length < 6; y++)
        for (let x = 0; x < n.cols; x++) {
          if (!h(y, x)) continue;
          let g = x;
          for (; h(y, g + 1);) g++;
          const b = x,
            m = g;
          if (((x = g), m - b < 1 || h(y, b - 1) || h(y, m + 1))) continue;
          let k = !0;
          for (let W = b - 1; W <= m + 1; W++) h(y - 1, W) && (k = !1);
          if (!k) continue;
          const v = n.x0 + b * n.cw,
            A = n.x0 + (m + 1) * n.cw,
            T = (A - v) / 2;
          if (T > _C.Et) continue;
          const C = n.y0 + y * n.ch,
            H = Math.ceil(T / n.ch);
          let I = !0;
          for (let W = y; W < y + H && I; W++)
            for (let z = b; z <= m; z++)
              if (!h(W, z)) {
                I = !1;
                break;
              }
          if (!I) continue;
          const D = C + T;
          s.push({ x: (v + A) / 2, y: D, r: T });
          for (const W of o)
            W.x0 >= v - 0.01 && W.x1 <= A + 0.01 && W.y0 >= C - 0.01 && W.y0 < D && (W.y0 = Math.min(D, W.y1));
        }
    }
    const f = o
      .filter((h) => h.y1 - h.y0 > 0.01)
      .map((h) => _C.on.rectangle((h.x0 + h.x1) / 2, (h.y0 + h.y1) / 2, h.x1 - h.x0, h.y1 - h.y0, c))
      .concat(s.map((h) => _C.on.circle(h.x, h.y, h.r, c, 32)));
    e.caps = s.length;
    const u = _C.ot.create({
      parts: f,
      friction: 0.6,
      frictionStatic: 0.9,
      restitution: 0.08,
      frictionAir: 0.002,
      label: "cup",
    });
    ((u.cupI = t), (u.isCup = !0), (u.wet = !0), (u.entered = !0));
    for (const h of f) h.cupI = t;
    e.mv && (u.friction = e.mv.jack ? 0 : J3);
    const d = { x: u.position.x, y: u.position.y };
    if (l) {
      const h = _C.Zu(e, d.x, d.y);
      (_C.ot.setPosition(u, h),
        _C.ot.setAngle(u, l.angle),
        _C.ot.setVelocity(u, l.velocity),
        _C.ot.setAngularVelocity(u, l.angularVelocity));
    }
    ((e.pv = d), (e.body = u), (n.bodies = [u]), _C.jt.add(_C.xe, u), _C.Gc(e));
  }

const Gx = [
    ["rgb(64,110,168)", "rgb(132,172,220)", "rgb(30,52,88)", "rgb(236,228,206)", "rgb(24,36,58)", "rgb(214,232,250)"],
    ["rgb(176,96,58)", "rgb(222,140,94)", "rgb(92,44,24)", "rgb(244,206,164)", "rgb(58,28,16)", "rgb(255,228,190)"],
    ["rgb(78,154,120)", "rgb(134,200,164)", "rgb(36,80,60)", "rgb(226,240,224)", "rgb(24,52,40)", "rgb(220,250,230)"],
  ];

function Vc(t, e, n) {
    const l = e - t.cx,
      o = n - t.top;
    if (o < 0 || n > _C.xt) return 0;
    const i = t.A,
      c = t.d,
      s = i - t.t,
      f = c - t.t,
      u = (l / i) ** 2 + (o / c) ** 2 <= 1 || (Math.abs(l) < i * 0.8 && o >= c * 0.5),
      d = (l / s) ** 2 + (o / f) ** 2 < 1;
    return u && !d ? 1 : d ? 2 : 0;
  }

function q3(t, e) {
    const n = _C.$e.cell,
      l = t.hx1 - t.mx0,
      o = _C.xt - t.top,
      i = Math.max(4, Math.round(l / n)),
      c = Math.max(3, Math.round(o / n)),
      s = _C.Qf("cup", t.mx0, t.top, l, o, i, c, !1);
    let f = 0;
    for (let u = 0; u < c; u++)
      for (let d = 0; d < i; d++) {
        const h = t.mx0 + (d + 0.5) * s.cw,
          y = t.top + (u + 0.5) * s.ch;
        Vc(t, h, y) === 1 && ((s.d[u * i + d] = 1), f++);
      }
    return ((s.ci = e), (t.area0 = f * s.cw * s.ch), (t.hcells0 = 0), (t.side0 = Vx(t, s)), s);
  }

function Vx(t, e) {
    let n = 0,
      l = 0;
    for (let o = 0; o < e.d.length; o++) {
      if (!e.d[o]) continue;
      const i = o % e.cols,
        c = (o / e.cols) | 0,
        s = e.x0 + (i + 0.5) * e.cw;
      e.y0 + (c + 0.5) * e.ch > t.top + t.d * 0.6 || (s < t.cx ? n++ : l++);
    }
    return [n, l];
  }

function Z3(t) {
    const n = Math.round(t.sw * 2),
      l = Math.round(t.sh * 2),
      o = (k) => {
        const c = _C.j[k],
          u = document.createElement("canvas");
        ((u.width = n), (u.height = l));
        const f = u.getContext("2d");
        return ((f.imageSmoothingEnabled = !0), (f.imageSmoothingQuality = "high"), c && f.drawImage(c, 0, 0, n, l), u);
      };
    return {
      back: o("bowl_back"),
      front: o("bowl_front"),
      frontC: [o("bowl_front_c1"), o("bowl_front_c2"), o("bowl_front_c3")],
      backC: [o("bowl_back_c1"), o("bowl_back_c2"), o("bowl_back_c3")],
    };
  }

function Kh(t) {
    const e = _C.boardCups[t],
      n = _C.Ql[t];
    if (!e.body) {
      ((e.dead = !0), (e.wallsOK = !1));
      return;
    }
    const l = e.band != null ? e.band : _C.xt - 5.5 * e.k;
    let o = 0,
      i = 0;
    for (let s = 0; s < n.cols; s++) {
      const f = n.x0 + (s + 0.5) * n.cw;
      if (f < e.min0 || f > e.min1) continue;
      let u = !1;
      for (let d = 0; d < n.rows; d++)
        if (n.y0 + (d + 0.5) * n.ch > l && n.d[d * n.cols + s]) {
          u = !0;
          break;
        }
      u ? (o = 0) : ((o += n.cw), (i = Math.max(i, o)));
    }
    ((e.gap = +i.toFixed(1)), i >= _C.Et * 1.2 && !e.dead && ((e.dead = !0), Ux(t)));
    const c = (s) => {
      let f = 0;
      for (let u = n.rows - 1; u >= 0; u--) {
        let d = !1;
        for (let h = 0; h < n.cols; h++) {
          const y = n.x0 + (h + 0.5) * n.cw;
          if ((s ? y < e.min0 : y > e.min1 && y < e.mx1) && n.d[u * n.cols + h]) {
            d = !0;
            break;
          }
        }
        if (!d) break;
        f += n.ch;
      }
      return f;
    };
    if (e.bowl) {
      const s = Vx(e, n);
      ((e.wallL = s[0]), (e.wallR = s[1]), (e.wallsOK = s[0] >= 0.6 * e.side0[0] && s[1] >= 0.6 * e.side0[1]));
      return;
    }
    ((e.wallL = c(!0)),
      (e.wallR = c(!1)),
      (e.wallsOK = e.wallL >= _C.Et * 1.6 + 5.5 * e.k && e.wallR >= _C.Et * 1.6 + 5.5 * e.k));
  }

const t2 = { hold: 120, total: 300 };

function Kx(t) {
    if (!t.dead || t.deadF == null) return 0;
    const e = _C.simFrame - t.deadF;
    return e >= t2.total ? 0 : 0.95 * Math.min(1, (t2.total - e) / (t2.total - t2.hold));
  }

function Wr(t) {
    let e = t.body ? t.body.angle % (2 * Math.PI) : 0;
    return (e > Math.PI && (e -= 2 * Math.PI), e < -Math.PI && (e += 2 * Math.PI), e);
  }

function Kc(t) {
    return !!t.body && !t.dead && !(t.jackCup && _C.ju(t)) && t.wallsOK && Math.abs(_C.Wr(t)) < 0.35;
  }

function Ux(t) {
    const e = _C.T0[t];
    if (!(!e || e.dark)) {
      e.dark = !0;
      for (const n of [e.back, e.front]) {
        const l = n.getContext("2d");
        ((l.globalCompositeOperation = "source-atop"),
          (l.strokeStyle = "rgba(10,6,6,0.55)"),
          (l.lineWidth = 1),
          l.beginPath());
        const o = n.width,
          i = n.height;
        (l.moveTo(o * 0.3, i * 0.1),
          l.lineTo(o * 0.45, i * 0.45),
          l.lineTo(o * 0.38, i * 0.7),
          l.moveTo(o * 0.45, i * 0.45),
          l.lineTo(o * 0.7, i * 0.55),
          l.lineTo(o * 0.78, i * 0.9),
          l.stroke(),
          (l.globalCompositeOperation = "source-over"));
      }
    }
  }

function Xx(t, e, n, l) {
    const o = _C.boardCups[t],
      i = _C.Ql[t],
      c = _C.T0[t];
    if (!e.length || !o.body) return;
    const s = Math.max(2, Math.ceil(Math.sqrt(e.length / 30))),
      f = new Map();
    for (const u of e) {
      const d = u % i.cols,
        h = (u / i.cols) | 0,
        y = ((d / s) | 0) * 4096 + ((h / s) | 0);
      (f.has(y) || f.set(y, []), f.get(y).push([d, h]));
    }
    for (const u of f.values()) {
      if (u.length < 2) continue;
      let d = 1e9,
        h = -1,
        y = 1e9,
        x = -1;
      for (const [it, rt] of u)
        ((d = Math.min(d, it)), (h = Math.max(h, it)), (y = Math.min(y, rt)), (x = Math.max(x, rt)));
      const g = i.x0 + d * i.cw,
        b = i.y0 + y * i.ch,
        m = (h - d + 1) * i.cw,
        k = (x - y + 1) * i.ch,
        v = document.createElement("canvas");
      ((v.width = Math.max(1, Math.round(m * 2))), (v.height = Math.max(1, Math.round(k * 2))));
      const A = v.getContext("2d"),
        T = Math.round((g - o.mx0) * 2),
        C = Math.round((b - o.mugy) * 2);
      (A.drawImage(c.back, T, C, v.width, v.height, 0, 0, v.width, v.height),
        A.drawImage(c.front, T, C, v.width, v.height, 0, 0, v.width, v.height));
      const H = _C.Zu(o, g + m / 2, b + k / 2),
        I = _C.on.rectangle(H.x, H.y, m, k, {
          density: (o.W * _C.Zf()) / o.area0,
          friction: 0.5,
          restitution: 0.1,
          frictionAir: 0.01,
          label: "chunk",
        });
      (_C.ot.setAngle(I, o.body.angle),
        (I.isChunk = !0),
        (I.spr = v),
        (I.cw = m),
        (I.chh = k),
        (I.wet = H.y > _C.Ct),
        (I.entered = I.wet));
      const D = H.x - n.x,
        W = H.y - n.y,
        z = Math.max(1, Math.hypot(D, W)),
        q = Math.min(6, l * (0.4 + _C._() * 0.6));
      (_C.ot.setVelocity(I, { x: o.body.velocity.x + (D / z) * q, y: o.body.velocity.y + (W / z) * q - 0.5 }),
        _C.ot.setAngularVelocity(I, (_C._() * 2 - 1) * 0.25),
        _C.ha.push(I),
        _C.jt.add(_C.xe, I));
    }
    for (; _C.ha.length > 90;) _C.jt.remove(_C.xe, _C.ha.shift());
  }

function zx(t) {
    const e = _C.boardCups[t],
      n = _C.Ql[t];
    if (!e.body || e.gone) return 0;
    const l = n.d.length,
      o = new Uint8Array(l),
      i = [];
    for (let s = 0; s < l; s++) {
      if (!n.d[s]) continue;
      n.x0 + ((s % n.cols) + 0.5) * n.cw < e.mx1 && ((o[s] = 1), i.push(s));
    }
    for (; i.length;) {
      const s = i.pop(),
        f = s % n.cols,
        u = (s / n.cols) | 0;
      for (const [d, h] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const y = f + d,
          x = u + h;
        if (y < 0 || x < 0 || y >= n.cols || x >= n.rows) continue;
        const g = x * n.cols + y;
        n.d[g] && !o[g] && ((o[g] = 1), i.push(g));
      }
    }
    const c = [];
    for (let s = 0; s < l; s++) n.d[s] && !o[s] && c.push(s);
    if (c.length) {
      Xx(t, c, e.body.position, 0.5);
      for (const s of c) _C.erodeGlassCell(n, s, "blast");
      _C.R.handleDrops = (_C.R.handleDrops || 0) + 1;
    }
    return c.length;
  }

function cupStage(m) {
    const ht = m.hitsTaken || 0,
      mh = m.maxHits || 3;
    return ht <= 0 ? 0 : mh - ht <= 1 ? 3 : ht >= Math.ceil(mh / 2) ? 2 : 1;
  }

function damageCupAt(t, e, n, l, o, i, c, s) {
    const f = _C.boardCups[t],
      u = _C.Ql[t];
    if (!f.body) return;
    if (s === "impact") {
      f.hitsTaken = (f.hitsTaken || 0) + 1;
      f.damage = f.hitsTaken;
    } else {
      f.damage += e;
      f.hitsTaken = Math.min(f.maxHits || 3, Math.floor(f.damage));
    }
    const mh = f.maxHits || f.HP || 3,
      h = s === "impact" ? f.hitsTaken >= mh : f.damage >= f.HP - 1e-9;
    f.crackStage = h ? 3 : cupStage(f);
    const d = [];
    if (h || s !== "impact")
      for (let y = 0; y < u.d.length; y++) {
        if (!u.d[y]) continue;
        if (h) {
          d.push(y);
          continue;
        }
        const x = y % u.cols,
          g = (y / u.cols) | 0,
          b = u.x0 + (x + 0.5) * u.cw,
          m = u.y0 + (g + 0.5) * u.ch;
        Math.hypot(b - n, m - l) <= o && d.push(y);
      }
    if (
      ((_C.R.cupHits = _C.R.cupHits || []).push({
        cup: t + 1,
        cause: s,
        dmg: +e.toFixed(2),
        hitsTaken: f.hitsTaken,
        maxHits: mh,
        stage: f.crackStage,
        hp: f.HP,
        total: +f.damage.toFixed(2),
        cells: d.length,
        shattered: h,
        f: _C.simFrame,
      }),
      h && ((f.dead = !0), (f.shattered = !0)),
      !h && s === "impact")
    ) {
      const cx = i && i.x != null ? i.x : f.body.position.x,
        cy = i && i.y != null ? Math.min(i.y, f.top + 10) : f.top + 2;
      for (let k = 0; k < 3; k++)
        _C.At.push({
          t: "gchip",
          x: cx + (_C._() * 2 - 1) * 4,
          y: cy + (_C._() * 2 - 1) * 2,
          vx: (_C._() * 2 - 1) * 1.9 + (k === 0 ? 0.9 : -0.7),
          vy: -2.1 - _C._() * 1.6,
          ang: _C._() * 6.28,
          va: (_C._() < 0.5 ? 1 : -1) * (0.18 + _C._() * 0.22),
          s: k === 0 ? 3.5 : 2.5,
          life: 46 + ((_C._() * 14) | 0),
          max: 60,
        });
      _C.playSfxCue("clink", 0.85);
      _C.playSfxCue("crack", 0.75);
      (_C.R.cupCues = _C.R.cupCues || []).push({ cup: t + 1, cue: "clink+crack", stage: f.crackStage, f: _C.simFrame });
    }
    if (d.length) {
      Xx(t, d, i, c);
      for (const y of d) _C.erodeGlassCell(u, y, "blast");
      if ((h ? (f.gone = !0) : _C.zx(t), _C.rebuildCupBody(t), _C.Kh(t), h)) {
        for (let y = 0; y < 20; y++) {
          const x = _C._() * Math.PI * 2;
          _C.At.push({
            t: "dust",
            x: (f.lastPos || i).x + (_C._() * 2 - 1) * 20,
            y: (f.lastPos || i).y + 20 + (_C._() * 2 - 1) * 20,
            vx: Math.cos(x) * 0.8,
            vy: Math.sin(x) * 0.8,
            life: 40,
            max: 40,
          });
        }
        _C.playSfxCue("shatter", 0.9);
        (_C.R.cupCues = _C.R.cupCues || []).push({ cup: t + 1, cue: "shatter", f: _C.simFrame });
      }
      _C.playSfxCue("crack", 0.8);
    }
    f.dead && Ux(t);
  }

_C.cn = (t) => t.label === "ball";

function tv() {
    const t = _C.Ru;
    _C.Ru = [];
    for (const e of t) {
      const n = e.o,
        l = e.B;
      if (!n || n.isStatic || !l) continue;
      let o;
      if (l.kind === "round") {
        const x = n.position.x - l.x,
          g = n.position.y - l.y,
          b = Math.hypot(x, g) || 1;
        o = { x: x / b, y: g / b };
      } else
        ((o = { x: -Math.sin(l.ang), y: Math.cos(l.ang) }),
          (n.position.x - l.x) * o.x + (n.position.y - l.y) * o.y < 0 && (o = { x: -o.x, y: -o.y }));
      const i = e.pv,
        c = i.x * o.x + i.y * o.y,
        s = -c;
      if (s < _C.Al.vmin0) continue;
      const f = Math.max(_C.Al.min, _C.Al.kick * s);
      let u = (i.x - o.x * c) * _C.Al.tang + o.x * f,
        d = (i.y - o.y * c) * _C.Al.tang + o.y * f;
      const h = Math.hypot(u, d);
      (h > _C.Al.vmax && ((u *= _C.Al.vmax / h), (d *= _C.Al.vmax / h)),
        _C.ot.setVelocity(n, { x: u, y: d }),
        (_C.cn(n) || n.isItem) &&
          ((l.hitF = _C.simFrame),
          _C.simFrame - l.boingF > 10 &&
            ((l.boingF = _C.simFrame),
            _C.de.push({
              txt: "BOING",
              x: l.x,
              y: l.y - (l.r || 6) - 6,
              f: _C.simFrame,
              s: 1.25,
              col: "rgb(255,150,210)",
              life: 40,
            }),
            (_C.dt += 1),
            _C.playSfxCue("tink", 0.9)),
          (_C.R.bumps = _C.R.bumps || []).push({
            i: l.i,
            kind: l.kind,
            ball: n.no || null,
            item: n.item || null,
            f: _C.simFrame,
            vin: +s.toFixed(2),
            vout: +Math.hypot(u, d).toFixed(2),
            outN: +(u * o.x + d * o.y).toFixed(2),
          })));
    }
  }

const Uh = {};

function ev(t, e) {
    const n = t + "_" + e;
    if (Uh[n]) return Uh[n];
    const l = Math.ceil((t + 1) * 4),
      o = l / 2;
    return (Uh[n] = _C.op(l, (i, c) => {
      const s = Math.hypot(i + 0.5 - o, c + 0.5 - o) / 2;
      if (s > t) return null;
      const f = i + c < l * 0.7;
      return s > t - 1
        ? e
          ? "rgb(255,255,255)"
          : "rgb(70,16,30)"
        : s > t - 3
          ? e
            ? "rgb(255,220,230)"
            : f
              ? "rgb(255,130,140)"
              : "rgb(214,62,80)"
          : s > t - 4.5
            ? e
              ? "rgb(255,250,200)"
              : "rgb(250,200,80)"
            : e || (s < 1.2 && f)
              ? "rgb(255,255,255)"
              : "rgb(255,236,190)";
    }));
  }

function nv() {
    for (const t of _C.ca) {
      if (t.gone) continue;
      const e = _C.simFrame - t.hitF,
        n = e >= 0 && e < 12 ? 1 - e / 12 : 0,
        l = e >= 0 && e < 5;
      if ((_C.ctx2d.save(), _C.ctx2d.translate(t.x, t.y), t.kind === "round")) {
        const o = t.r / (t.sc || 1),
          i = ev(o, l ? 1 : 0),
          c = 1 + 0.22 * n,
          s = t.sc || 1;
        (_C.ctx2d.scale(c * s, (2 - c) * s), _C.ctx2d.drawImage(i, -i.width / 4, -i.height / 4, i.width / 2, i.height / 2));
      } else {
        _C.ctx2d.rotate(t.ang);
        const o = 1 - 0.3 * n,
          i = t.sc || 1,
          c = t.len / i;
        (_C.ctx2d.scale(i, o * i),
          (_C.ctx2d.fillStyle = l ? "rgb(255,255,255)" : "rgb(80,30,12)"),
          _C.ctx2d.fillRect(-c / 2, -3, c, 6),
          (_C.ctx2d.fillStyle = l ? "rgb(255,240,200)" : "rgb(255,150,60)"),
          _C.ctx2d.fillRect(-c / 2 + 1, -2, c - 2, 4),
          (_C.ctx2d.fillStyle = l ? "rgb(255,255,255)" : "rgb(255,214,140)"),
          _C.ctx2d.fillRect(-c / 2 + 1, -2, c - 2, 1),
          (_C.ctx2d.fillStyle = "rgb(60,24,10)"),
          _C.ctx2d.fillRect(-1, 1, 2, 2));
      }
      if (t.pits && t.pits.length) {
        const o = t.sc || 1;
        _C.ctx2d.fillStyle = "rgba(40,90,20,0.85)";
        for (const i of t.pits) _C.ctx2d.fillRect(i[0] - 0.5, i[1] - 0.5, 1, 1);
        _C.ctx2d.fillStyle = "rgba(150,235,90,0.8)";
        for (let i = 0; i < t.pits.length; i += 2) {
          const c = t.pits[i];
          _C.ctx2d.fillRect(c[0], c[1] - 0.5, 0.5, 0.5);
        }
      }
      _C.ctx2d.restore();
    }
  }

_C.Uc = (t) => t.x2F != null && _C.simFrame - t.x2F < _C.g0.dur;
_C.Zi = (t) => (_C.Uc(t) ? 2 : 1);

function ov(t, e, n, l) {
    const o = _C.Uc(t) && _C.Uc(e);
    for (const i of [t, e]) ((i.x2F = _C.simFrame), (i.x2Rest = 0));
    ((_C.R.x2 = _C.R.x2 || []).push({ frame: _C.simFrame, vn: +n.toFixed(2), a: t.no, b: e.no }),
      o || (_C.de.push({ txt: "X2", x: l.x, y: l.y - 14, f: _C.simFrame, big: 1.2, life: 60 }), (_C.dt += 1), _C.playSfxCue("tink", 0.8)));
  }

function e2(t, e = 2) {
    let n = null;
    for (const l of _C.Fe) {
      if (!l.alive) continue;
      const o = l.y - t.position.y;
      t.position.x >= l.x0 - e && t.position.x <= l.x1 + e && o > 0 && o < _C.Et + 26 && (!n || l.y < n.y) && (n = l);
    }
    return n;
  }

function lv(t) {
    const e = [],
      n = t.length;
    for (let o = 0; o < n; o++) {
      const i = t[o],
        c = t[(o + 1) % n],
        s = i.y >= _C.Ct,
        f = c.y >= _C.Ct;
      if ((s && e.push(i), s !== f)) {
        const u = (_C.Ct - i.y) / (c.y - i.y);
        e.push({ x: i.x + (c.x - i.x) * u, y: _C.Ct });
      }
    }
    if (e.length < 3) return 0;
    let l = 0;
    for (let o = 0; o < e.length; o++) {
      const i = e[o],
        c = e[(o + 1) % e.length];
      l += i.x * c.y - c.x * i.y;
    }
    return Math.abs(l) / 2;
  }

_C.C0 = { max: 26, ccdMin: 6 };

function av() {
    const t = [];
    for (const e of _C.boardObjects) !e.gone && e.body && t.push(e.body);
    for (const e of _C.ca) !e.gone && e.body && t.push(e.body);
    return t;
  }

function iv(t) {
    let e = t.velocity,
      n = Math.hypot(e.x, e.y);
    if (
      !isFinite(n) ||
      (n > _C.C0.max &&
        (_C.ot.setVelocity(t, { x: (e.x * _C.C0.max) / n, y: (e.y * _C.C0.max) / n }),
        (t.prevVel = { x: t.velocity.x, y: t.velocity.y }),
        (_C.R.speedCap = (_C.R.speedCap || 0) + 1),
        (e = { x: t.velocity.x, y: t.velocity.y }),
        (n = _C.C0.max)),
      n < _C.C0.ccdMin)
    )
      return;
    const l = av();
    if (!l.length) return;
    const o = _C.Et * (t.sc || 1) * 0.9,
      i = t.position,
      c = (d) => ({ x: i.x + e.x * d, y: i.y + e.y * d });
    if (_C.hc.ray(l, i, i, 2 * o).length || !_C.hc.ray(l, i, c(1), 2 * o).length) return;
    let s = 0,
      f = 1;
    for (let d = 0; d < 9; d++) {
      const h = (s + f) / 2;
      _C.hc.ray(l, i, c(h), 2 * o).length ? (f = h) : (s = h);
    }
    const u = c(f);
    (_C.ot.setPosition(t, { x: u.x - e.x, y: u.y - e.y }),
      _C.ot.setVelocity(t, { x: e.x, y: e.y }),
      (_C.R.ccdObj = (_C.R.ccdObj || 0) + 1));
  }

function rv() {
    for (const t of _C.boardCups) _C.Gc(t);
    for (const t of _C.boardObjects) t.float && !t.gone && t.body && _C.T3(t);
    _C.A3();
    for (const t of Yh()) {
      t.prevVel = { x: t.velocity.x, y: t.velocity.y };
      const e = _C.B.ball.weight,
        n = _C.cn(t);
      if (
        ((t.force.y += t.mass * _C.fo * (n ? (e > 0 ? 1 : e < 0 ? -0.5 * Math.abs(e) : 0) : 1)),
        _C.boardObjects.length && _C.t3(t),
        n &&
          !t.heavy &&
          _C.Bs &&
          _C.Bs.f &&
          !(_C.Bs.f < 0 ? t.position.x < _C.Et + 2 : t.position.x > _C.S - _C.Et - 2) &&
          (t.force.x += t.mass * _C.fo * _C.Bs.f * (t.feather ? _C.vs.featherK : _C.vs.k * _C.B.wind.k)),
        n &&
          !t.heavy &&
          _C.Da &&
          _C.Da.f &&
          t.position.y >= _C.Da.top &&
          t.position.y <= _C.Da.bot &&
          !(_C.Da.f < 0 ? t.position.x < _C.Et + 2 : t.position.x > _C.S - _C.Et - 2) &&
          (t.force.x += t.mass * _C.fo * _C.Da.f * _C.Da.k * (t.feather ? _C.vs.featherK / _C.vs.k : 1)),
        n && t.velocity.y > 2)
      ) {
        const c = t.velocity.y,
          s = t.position.y + _C.Et;
        for (const f of _C.Fe) {
          if (!f.alive || t.position.x < f.x0 - _C.Et * 0.6 || t.position.x > f.x1 + _C.Et * 0.6) continue;
          const u = _C.fx(_C.Jo[f.pane], Math.max(f.x0, t.position.x - _C.Et * 0.6), Math.min(f.x1, t.position.x + _C.Et * 0.6));
          if (u !== null && s <= u + 0.5 && s + c > u + Math.min(f.h * 0.5, _C.Et * 0.5)) {
            (_C.ot.setPosition(t, { x: t.position.x, y: u + 1 - c - _C.Et }), (_C.R.ccd = (_C.R.ccd || 0) + 1));
            break;
          }
        }
      }
      if ((n && !t.dissolved && iv(t), n && t.stick && _C.C3(t), t.item === "grenade" && t.gHalf && t.velocity.y > 2)) {
        const c = t.velocity.y,
          s = t.bounds.max.y - t.position.y,
          f = t.bounds.max.y,
          u = (t.bounds.max.x - t.bounds.min.x) * 0.3;
        for (const d of _C.Fe) {
          if (!d.alive || t.position.x < d.x0 - u || t.position.x > d.x1 + u) continue;
          const h = _C.fx(_C.Jo[d.pane], Math.max(d.x0, t.position.x - u), Math.min(d.x1, t.position.x + u));
          if (h !== null && f <= h + 0.5 && f + c > h + Math.min(d.h * 0.5, 4)) {
            (_C.ot.setPosition(t, { x: t.position.x, y: h + 1 - c - s }), (_C.R.ccdG = (_C.R.ccdG || 0) + 1));
            break;
          }
        }
      }
      const l = t.bounds.max.y > _C.Ct && !t.inFloatG;
      if (l && !t.entered && t.velocity.y > 0 && t.position.y < _C.Ct + _C.Et) {
        const c = 1 - _C.ah(),
          s = { x: t.velocity.x, y: t.velocity.y };
        (_C.ot.setVelocity(t, { x: s.x * c, y: s.y * c }),
          _C.ot.setAngularVelocity(t, t.angularVelocity * c),
          (t.prevVel = { x: t.velocity.x, y: t.velocity.y }),
          (t.entryF = _C.simFrame),
          (t.entryV = Math.hypot(s.x, s.y)),
          _C.cn(t) &&
            (_C.R.entries = _C.R.entries || []).push({
              ball: _C.activeBalls.indexOf(t) + 1,
              frame: _C.simFrame,
              res: _C.ah(),
              before: s,
              after: { x: t.velocity.x, y: t.velocity.y },
            }));
      }
      l ? (t.entered = !0) : t.bounds.max.y < _C.Ct - 2 && (t.entered = !1);
      const o = t.position.y > _C.Ct && !t.inFloatG;
      if (o && !t.wet) {
        const c = t.entryV != null ? t.entryV : Math.hypot(t.prevVel.x, t.prevVel.y);
        (_C.Xh(t.position.x, c, _C.cn(t) ? 1 : 0.35),
          _C.cn(t) ? _C.playSfxCue("splash", Math.min(1, c / 7)) : _C._() < 0.3 && _C.playSfxCue("splash", 0.15));
      }
      t.wet = o;
      const i = t.inFloatG ? 0 : lv(t.vertices);
      if (i > 0) {
        const c = Math.min(1, i / t.area);
        n
          ? e > 0 && (t.force.y -= 0.4 * t.mass * _C.fo * c)
          : ((t.force.y -= 0.4 * t.mass * _C.fo * c),
            !t.isItem &&
              !t.isCup &&
              t.position.y < _C.rh - 2 &&
              t.speed > 0.15 &&
              (t.glide === void 0 && (t.glide = (_C._() < 0.5 ? -1 : 1) * (0.35 + _C._() * 0.45)),
              (t.force.x += t.mass * _C.fo * c * (t.glide + 0.35 * Math.sin(_C.simFrame * 0.06 + t.id * 1.7)))));
        const s = _C.cn(t) || !!t.isItem,
          f = (t.isCup ? 0.08 : n ? _C.uo.wLin + _C.uo.wQuad * t.speed : s ? 0.055 : 0.22) * c,
          u = (t.isCup ? 0.12 : n ? _C.uo.wAng : s ? 0.06 : 0.2) * c;
        (t.entryF !== _C.simFrame && _C.ot.setVelocity(t, { x: t.velocity.x * (1 - f), y: t.velocity.y * (1 - f) }),
          _C.ot.setAngularVelocity(t, t.angularVelocity * (1 - u)));
      }
    }
  }

function Xh(t, e, n) {
    (_C.O0.push({ x: t, f: _C.simFrame, s: n }), _C.O0.length > 12 && _C.O0.shift());
    const l = Math.round((4 + e * 3) * n);
    for (let i = 0; i < l; i++)
      _C.At.push({
        t: "drop",
        x: t + (_C._() * 2 - 1) * 5 * n,
        y: _C.Ct - 1,
        vx: (_C._() * 2 - 1) * (0.6 + e * 0.15),
        vy: -(0.6 + _C._() * e * 0.45 * n),
        life: 60,
        max: 60,
      });
    const o = Math.round(t / 2);
    for (let i = -2; i <= 2; i++) {
      const c = o + i;
      c >= 0 && c < _C.ho && (_C.fi[c] += e * 0.45 * n * (1 - Math.abs(i) * 0.2));
    }
    for (let i = 0; i < l / 2; i++)
      _C.bo.push({ x: t + (_C._() * 2 - 1) * 6, y: _C.Ct + 4 + _C._() * 8, r: _C._() < 0.3 ? 1 : 0.5, ph: _C._() * 6, life: 200 });
  }

function jx(t, e, n, l) {
    const o = (_C.B.ball.weight > 0 && t.W) || _C.B.ball.weight;
    if (
      o <= 0 ||
      !e ||
      !e.alive ||
      _C.dropState === "over" ||
      _C.simFrame - (t.lastHitF || -99) < 6 ||
      (!t.gold && (n < 0.6 || (t.prevVel || t.velocity).y < 0.6)) ||
      (t.gold && n < 0.15)
    )
      return;
    const i =
      t.gooF != null && _C.simFrame - t.gooF < 4 && t.gooO && t.gooO.pane === e.pane
        ? t.gooO
        : _C.boardObjects.find(
            (x) =>
              !x.gone &&
              x.k === "goo" &&
              x.pane === e.pane &&
              Math.abs(t.position.x - x.x) < x.w / 2 &&
              t.position.y < x.y + 1,
          );
    if (i) {
      ((t.gooF = _C.simFrame), (t.gooO = i), (_C.R.gooBlocked = _C.R.gooBlocked || 0), _C.R.gooBlocked++);
      return;
    }
    t.lh = t.lh || {};
    const c = e.pane,
      s = t.lh[c] || 0;
    if (s >= _C.ku) {
      _C.Jf.push(t);
      return;
    }
    const f = _C.Zi(t),
      u = _C.Jx(n),
      d = dv(c, l);
    let h = (o * f + o * u) * (d ? _C.Uo.weak.mult : 1);
    (t.gold && (h = _C.$t[c].HP),
      (t.lh[c] = s + 1),
      (t.lastHitF = _C.simFrame),
      (e.damage += h),
      _C.R.hits[c]++,
      d &&
        ((_C.R.weakHits = _C.R.weakHits || []).push({ pane: c, x: +l.toFixed(1), add: +h.toFixed(3), f: _C.simFrame }), _C.Ha(l, e.y, 10)),
      (_C.R.hitLog = _C.R.hitLog || []).push({
        ball: _C.activeBalls.indexOf(t) + 1,
        no: t.no,
        layer: c + 1,
        n: s + 1,
        add: h,
        vn: +n.toFixed(2),
        sb: +u.toFixed(2),
        weak: d,
        x2: f > 1,
        dmg: +e.damage.toFixed(3),
        hp: _C.$t[c].HP,
      }),
      f > 1 && _C.Ha(l, e.y, 6));
    const y = _C.$t[c];
    (_C.Dc(e, l, 8 + 40 * Math.min(1, e.damage / y.HP)),
      _C.playSfxCue("clink", Math.min(1, n / 9)),
      _C.playSfxCue("crack", Math.min(1, n / 8)),
      (_C.me = Math.max(_C.me, Math.min(4, n * 0.3))),
      _C.Ha(l, e.y, 4),
      e.damage >= y.HP - 1e-9
        ? _C.Ic.push({ seg: e, ix: l, hitter: t, pv: { ...(t.prevVel || t.velocity) } })
        : s + 1 >= _C.ku
          ? _C.Jf.push(t)
          : _C.Du.push({ b: t, vn: n, n: s + 1, tx: (t.prevVel || t.velocity).x }));
  }

function sv(t, e, n) {
    const l = n.depth || 0;
    let o = n.normal || { x: 0, y: -1 };
    o.x * (t.position.x - e.position.x) + o.y * (t.position.y - e.position.y) < 0 && (o = { x: -o.x, y: -o.y });
    const i = Math.hypot(t.velocity.x, t.velocity.y);
    if (i > 0.01) {
      const f = -t.velocity.x / i,
        u = -t.velocity.y / i,
        d = Math.abs(o.x * f + o.y * u),
        h = Math.min(i, l / Math.max(d, 0.3));
      _C.ot.setPosition(t, { x: t.position.x + f * h, y: t.position.y + u * h });
    } else _C.ot.setPosition(t, { x: t.position.x + o.x * l, y: t.position.y + o.y * l });
    const c = t.velocity,
      s = c.x * o.x + c.y * o.y;
    ((t.burstV = s < 0 ? { x: c.x - o.x * s, y: c.y - o.y * s } : { x: c.x, y: c.y }),
      (t.hitInfo = {
        label: e.label,
        pane: e.label === "pane" ? e.seg.pane : null,
        y: +t.position.y.toFixed(1),
        f: _C.simFrame,
      }));
  }

function cv(t) {
    for (const e of t.pairs) {
      const n = e.bodyA.parent,
        l = e.bodyB.parent;
      let o = null,
        i = null;
      if (_C.E && (n.mon || l.mon)) {
        _C.Pw(n.mon ? n : l, n.mon ? l : n);
        continue;
      }
      if (n.obj || l.obj) {
        const h = n.obj || l.obj,
          y = n.obj ? l : n;
        if (!(y.isItem && y.item === "acid")) {
          y.isStatic || _C.g3(h, y, e.collision);
          continue;
        }
      }
      if (n.isBump || l.isBump) {
        const h = n.isBump ? n : l,
          y = h === n ? l : n;
        if (!(y.isItem && y.item === "acid")) {
          !y.isStatic && !y.isCup && _C.Ru.push({ o: y, B: h.bump, pv: { ...(y.prevVel || y.velocity) } });
          continue;
        }
      }
      if (n.isItem || l.isItem) {
        const h = n.isItem ? n : l,
          y = h === n ? l : n;
        if (h.item === "acid") {
          h.hitInfo || sv(h, y, e.collision);
          continue;
        }
        if (y.label === "wall") continue;
        if (h.item === "grenade") {
          (h.firstHitF == null &&
            ((h.firstHitF = _C.simFrame),
            (_C.R.grenadeLand = _C.R.grenadeLand || []).push({
              frames: _C.simFrame - h.dropF,
              s: +((_C.simFrame - h.dropF) / 60).toFixed(3),
              label: y.label,
            })),
            y.label === "pane" && (h.lastPane = y.seg.pane));
          continue;
        }
        h.hitInfo || (h.hitInfo = { label: y.label, pane: y.label === "pane" ? y.seg.pane : null });
        continue;
      }
      n.label === "pane" ? ((o = n.seg), (i = l)) : l.label === "pane" && ((o = l.seg), (i = n));
      const c = e.collision.normal;
      if (o) {
        if (!o.alive || i.isStatic) continue;
        const h = i.prevVel || i.velocity,
          y = Math.abs(h.x * c.x + h.y * c.y);
        _C.cn(i) ? jx(i, o, y, i.position.x) : i.floater ? yv(i, o, y, i.position.x) : y > 1.2 && _C.playSfxCue("tink", 0.5);
        continue;
      }
      if ((n.isCup || l.isCup) && (_C.cn(n) || _C.cn(l))) {
        const h = n.isCup ? n : l,
          y = h === n ? l : n,
          m = _C.boardCups[h.cupI];
        if (m && m.body && !m.dead && !m.gone) {
          m.hitT = m.hitT || {};
          const x = y.prevVel || y.velocity,
            g = h.velocity,
            rx = x.x - g.x,
            ry = x.y - g.y,
            b = Math.abs(rx * c.x + ry * c.y),
            spd = Math.hypot(rx, ry),
            onFloor = y.position.y >= _C.xt - _C.Et - 3 && Math.abs(x.y) < 1.2,
            fallingHit = !onFloor && ((x.y > 1.4 && b >= 2.4) || (x.y > 2.2 && spd >= 3.2 && b >= 1.6));
          if (fallingHit && _C.simFrame - (m.hitT[y.no] || -99) >= 60 && !qu.some((q) => q.ci === h.cupI && q.bn === y.no)) {
            m.hitT[y.no] = _C.simFrame;
            const k = (e.collision.supports && e.collision.supports[0]) || y.position,
              v = _C.Nr(m, k.x, k.y);
            qu.push({ ci: h.cupI, dm: 1, x: v.x, y: v.y, rc: 0, from: { x: k.x, y: k.y }, v: b, bn: y.no });
          }
        }
      }
      const s = n.isStatic ? l : n,
        f = n.prevVel || n.velocity,
        u = l.prevVel || l.velocity,
        d = Math.abs((f.x - u.x) * c.x + (f.y - u.y) * c.y);
      if (
        (_C.cn(n) &&
          _C.cn(l) &&
          d > _C.g0.v0 &&
          _C.B.ball.weight > 0 &&
          ov(n, l, d, (e.collision.supports && e.collision.supports[0]) || n.position),
        _C.cn(n) && _C.cn(l) && d > 0.6 && _C.b3(n, l, d),
        _C.cn(n) || _C.cn(l))
      ) {
        d > 0.8 &&
          (_C.playSfxCue("thunk", Math.min(1, d / 6), (_C.cn(n) ? n : l).position.y > _C.Ct), d > 3 && (_C.me = Math.max(_C.me, d * 0.25)));
        const h = _C.cn(n) && _C.cn(l) ? (n.position.y < l.position.y ? n : l) : _C.cn(n) ? n : l,
          y = h === n ? l : n;
        if (!y.isStatic && y.speed < 1 && y.position.y < _C.Ct && h.position.y < y.position.y) {
          const x = e2(y, _C.cn(y) ? _C.Et : 2);
          x && jx(h, x, d, _C.at(y.position.x, x.x0 + 1, x.x1 - 1));
        }
      } else d > 1 && _C.playSfxCue("tink", Math.min(1, d / 5) * (s.position.y > _C.Ct ? 0.4 : 1));
    }
  }

function Ha(t, e, n) {
    for (let l = 0; l < n; l++)
      _C.At.push({
        t: "glint",
        x: t + (_C._() * 2 - 1) * 14,
        y: e + (_C._() * 2 - 1) * 6,
        vx: (_C._() * 2 - 1) * 0.4,
        vy: (_C._() * 2 - 1) * 0.4 - 0.2,
        life: 20 + _C._() * 25,
        max: 45,
      });
  }

_C.zh = 2;

var n1 = [];
_C.$x = !1;

function fv(t) {
    const e = _C.$t[t],
      n = _C.B.ball && _C.B.ball.weight;
    if (!e || !(e.S > 0) || !(n > 0)) return;
    const l = e.HP,
      o = Math.max(1, Math.ceil(l / n - 1e-9)),
      i = Math.max(1, o - _C.zh);
    ((e.HP = i * n), (e.maxHits = i));
    const c = [];
    for (const f of _C.Fe) {
      if (f.pane !== t || !f.alive) continue;
      const u = Math.max(1, Math.ceil((l - f.damage) / n - 1e-9)),
        d = Math.max(1, Math.min(i, u - _C.zh));
      ((f.damage = Math.max(0, e.HP - d * n)), c.push([u, d]));
      for (let h = 0; h < 6; h++)
        _C.At.push({
          t: "glint",
          x: f.x0 + _C._() * (f.x1 - f.x0),
          y: e.y + _C._() * e.h * 2,
          vx: (_C._() * 2 - 1) * 0.3,
          vy: -0.3 - _C._() * 0.3,
          life: 20 + _C._() * 20,
          max: 40,
        });
    }
    ((e.bonusF = _C.simFrame), (e.bonusD = o - i), (_C.R.bonus = _C.R.bonus || []).push({ pane: t, from: o, to: i, segs: c, f: _C.simFrame }));
    const s = Math.max(6, Math.round((44 * Math.min(i, 16)) / 16));
    s < e.h * 2 - 0.25 && uv(t, s);
  }

function uv(t, e) {
    const n = _C.$t[t],
      l = e / 2,
      o = _C.Jo[t],
      i = _C.Ps[t],
      c = _C.Os[t];
    ((n.h = l), (n.vh = l));
    const s = Math.max(1, Math.round(l / _C.$e.cell)),
      f = _C.Qf("pane", 0, n.y, _C.S, l, o.cols, s, !0);
    ((f.pane = t), (f.eaten = o.eaten));
    for (let y = 0; y < s; y++)
      for (let x = 0; x < f.cols; x++) f.d[y * f.cols + x] = y < o.rows ? o.d[y * o.cols + x] : 1;
    const u = _C.Oh(Math.round(l * 2), n.S),
      d = u.getContext("2d");
    for (let y = 0; y < s; y++)
      for (let x = 0; x < f.cols; x++)
        f.d[y * f.cols + x] ||
          d.clearRect(Math.round(x * f.cw * 2), Math.round(y * f.ch * 2), Math.ceil(f.cw * 2), Math.ceil(f.ch * 2) + 1);
    const h = document.createElement("canvas");
    ((h.width = 576),
      (h.height = Math.round(l * 2)),
      h.getContext("2d").drawImage(c, 0, 0),
      (_C.Ps[t] = u),
      (_C.Os[t] = h),
      _C.Zl(i),
      _C.Zl(c),
      (_C.Jo[t] = f),
      _C.jt.remove(_C.xe, o.bodies || []),
      _C.Sh(t),
      (_C.R.thinned = _C.R.thinned || []).push({ pane: t, px: e, f: _C.simFrame }));
  }

_C.tr = { on: !0, touch: 0.6, pw: [13, 22], maxPieces: 48 };
_C.Uo = {
      spread: { frac: 0.25, leaveHits: 1 },
      fall: { v0: 1.5, k: 0.6, mRef: 0.8, perPiece: 1, capHits: 4 },
      speed: { v0: 12, v1: 20, max: 1 },
      weak: { minHits: 11, hw: 2.5, mult: 2 },
    };

function Jx(t) {
    const e = _C.Uo.speed;
    return e.max * Math.max(0, Math.min(1, (t - e.v0) / (e.v1 - e.v0)));
  }

function o1(t) {
    const e = _C.$t[t],
      n = _C.B.ball && _C.B.ball.weight;
    return n > 0 ? Math.ceil(e.HP / n - 1e-9) : 0;
  }

function dv(t, e) {
    const n = _C.$t[t];
    return n && n.weakX != null && _C.o1(t) >= _C.Uo.weak.minHits && Math.abs(e - n.weakX) <= _C.Uo.weak.hw;
  }

function hv() {
    _C.$t.forEach((t, e) => {
      if (t.weakX == null || _C.o1(e) < _C.Uo.weak.minHits) return;
      const n = t.weakX;
      if (!_C.Fe.some((f) => f.pane === e && f.alive && f.x0 < n - 1 && f.x1 > n + 1)) return;
      const l = _C.simFrame * 0.07 + e,
        o = 0.16 + 0.1 * Math.sin(l),
        i = _C.Uo.weak.hw,
        c = t.y,
        s = t.h;
      ((_C.ctx2d.fillStyle = `rgba(255,236,190,${o.toFixed(3)})`),
        _C.ctx2d.fillRect(n - i - 1, c, 2 * i + 2, s),
        (_C.ctx2d.fillStyle = `rgba(255,248,225,${(o + 0.22).toFixed(3)})`),
        _C.ctx2d.fillRect(n - 0.5, c, 1, s));
      for (let f = 0; f < 3; f++) {
        const u = c + s * (0.2 + 0.3 * f),
          d = (f % 2 ? 1 : -1) * (1 + 0.5 * Math.sin(l * 1.7 + f));
        _C.ctx2d.fillRect(n + d - 0.5, u, 1, 1);
      }
      Math.sin(l * 0.5) > 0.97 && _C.ctx2d.fillRect(n - i, c - 0.5, 2 * i, 0.5);
    });
  }

function pv(t, e, n) {
    const l = _C.$t[t],
      o = _C.B.ball && _C.B.ball.weight;
    if (!(!(o > 0) || !(_C.Uo.spread.frac > 0)))
      for (const i of _C.Fe) {
        if (i.pane !== t || !i.alive) continue;
        const c = Math.abs(i.x1 - e) < 1.01,
          s = Math.abs(i.x0 - n) < 1.01;
        if (!c && !s) continue;
        const f = Math.min(i.damage + _C.Uo.spread.frac * l.HP, l.HP - o * _C.Uo.spread.leaveHits);
        if (f <= i.damage + 1e-9) continue;
        const u = f - i.damage;
        i.damage = f;
        const d = c ? i.x1 : i.x0;
        for (let h = 0; h < 2; h++) _C.Dc(i, d + (c ? -1 : 1) * (3 + h * 7 + _C._() * 4), 14 + _C._() * 14);
        (_C.R.spread = _C.R.spread || []).push({
          pane: t,
          x0: +i.x0.toFixed(1),
          x1: +i.x1.toFixed(1),
          add: +u.toFixed(3),
          d: +i.damage.toFixed(3),
          f: _C.simFrame,
        });
      }
  }

function yv(t, e, n, l) {
    const o = _C.$t[e.pane],
      i = _C.B.ball && _C.B.ball.weight,
      c = t.fev;
    if (
      !(i > 0) ||
      !e.alive ||
      t.fallDone ||
      !c ||
      c.left <= 1e-9 ||
      e.pane === t.pane ||
      n < _C.Uo.fall.v0 ||
      _C.dropState === "over"
    )
      return;
    const s = Math.min(i * _C.Uo.fall.k * (t.mass / _C.Uo.fall.mRef) * (n - _C.Uo.fall.v0), i * _C.Uo.fall.perPiece, c.left);
    s <= 1e-6 ||
      ((c.left -= s),
      (t.fallDone = !0),
      (e.damage += s),
      _C.Dc(e, l, 8 + 40 * Math.min(1, e.damage / o.HP)),
      _C.playSfxCue("crack", Math.min(1, n / 8) * 0.7),
      _C.Ha(l, e.y, 3),
      (_C.R.fallHits = _C.R.fallHits || []).push({
        from: t.pane,
        pane: e.pane,
        vn: +n.toFixed(2),
        d: +s.toFixed(3),
        dmg: +e.damage.toFixed(3),
        hp: o.HP,
        f: _C.simFrame,
      }),
      e.damage >= o.HP - 1e-9 && _C.Ic.push({ seg: e, ix: l, hitter: t, pv: { ...t.velocity }, cause: "fall" }));
  }

function Qx(t, e, n, l) {
    const o = _C.$t[t];
    if (!_C.tr.on || !o || !(o.S > 0)) return 0;
    const i = _C.Fe.filter((h) => h.pane === t && h.alive).sort((h, y) => h.x0 - y.x0);
    if (!i.length) return 0;
    const c = o.ax0 != null ? o.ax0 : 0,
      s = o.ax1 != null ? o.ax1 : _C.S,
      f = [];
    let u = [i[0]];
    for (let h = 1; h < i.length; h++)
      i[h].x0 - u[u.length - 1].x1 <= _C.tr.touch ? u.push(i[h]) : (f.push(u), (u = [i[h]]));
    f.push(u);
    let d = 0;
    for (const h of f) {
      const y = h[0].x0,
        x = Math.max(...h.map((g) => g.x1));
      y <= c + _C.tr.touch || x >= s - _C.tr.touch || (xv(t, h, y, x, e), d++);
    }
    return d;
  }

function xv(t, e, n, l, o) {
    const i = _C.$t[t],
      c = _C.Jo[t];
    for (const T of e) ((T.alive = !1), _C.jt.remove(_C.xe, T.bodies), _C.Fe.splice(_C.Fe.indexOf(T), 1));
    for (let T = 0; T < c.cols; T++) {
      const C = (T + 0.5) * c.cw;
      if (C > n && C < l) for (let H = 0; H < c.rows; H++) c.d[H * c.cols + T] = 0;
    }
    const s = i.y,
      f = i.h,
      u = s + f,
      d = l - n,
      h = Math.max(1, Math.round(f / 9));
    let y = _C.tr.pw[0] + _C._() * (_C.tr.pw[1] - _C.tr.pw[0]);
    (d / y) * h > _C.tr.maxPieces && (y = (d * h) / _C.tr.maxPieces);
    const x = Math.max(1, Math.round(d / y)),
      g = [n];
    for (let T = 1; T < x; T++) g.push(n + (d * T) / x + (_C._() * 2 - 1) * Math.min(3, (d / x) * 0.25));
    g.push(l);
    const b = g.map((T, C) =>
        C === 0 || C === g.length - 1 ? [T, T] : [T + (_C._() * 2 - 1) * 1.5, T + (_C._() * 2 - 1) * 1.5],
      ),
      m = [];
    for (let T = 0; T < b.length - 1; T++)
      for (let C = 0; C < h; C++) {
        const H = C / h,
          I = (C + 1) / h,
          D = (W, z) => b[W][0] + (b[W][1] - b[W][0]) * z;
        m.push([
          { x: D(T, H), y: s + f * H },
          { x: D(T + 1, H), y: s + f * H },
          { x: D(T + 1, I), y: s + f * I },
          { x: D(T, I), y: s + f * I },
        ]);
      }
    let k = 0;
    const v = (n + l) / 2,
      A = { left: ((_C.B.ball && _C.B.ball.weight) || 0) * _C.Uo.fall.capHits };
    for (const T of m) {
      const C = _C.dc.centre(T),
        H = _C.on.fromVertices(C.x, C.y, [T.map((D) => ({ x: D.x, y: D.y }))], {
          friction: 0.25,
          frictionStatic: 0.35,
          restitution: 0.1,
          density: 9e-4,
          frictionAir: 0.004,
          label: "shard",
        });
      if (!H) continue;
      ((H.pane = t),
        (H.c0 = { x: H.position.x, y: H.position.y }),
        (H.local = T.map((D) => ({ x: D.x - H.c0.x, y: D.y - H.c0.y }))),
        (H.floater = !0),
        (H.fev = A));
      const I = (C.x - v) / Math.max(1, d / 2);
      (_C.ot.setVelocity(H, { x: I * 0.35 + (_C._() * 2 - 1) * 0.12, y: 0.4 + _C._() * 0.5 }),
        _C.ot.setAngularVelocity(H, (_C._() * 2 - 1) * 0.05 + I * 0.03),
        (H.wet = !1),
        _C.ul.push(H),
        _C.jt.add(_C.xe, H),
        _C.Lu[t]++,
        k++);
    }
    for (const T of [n, l]) {
      (_C.At.push({ t: "snap", x: T, y: s, h: f, vx: 0, vy: 0, life: 16, max: 16 }), _C.Ha(T, s + f / 2, 6));
      for (let C = 0; C < 6; C++)
        _C.At.push({
          t: "dust",
          x: T + (_C._() * 2 - 1) * 3,
          y: s + _C._() * f,
          vx: (_C._() * 2 - 1) * 0.6,
          vy: -_C._() * 0.6,
          life: 24 + _C._() * 16,
          max: 40,
        });
    }
    ((_C.dt += 2),
      _C.playSfxCue("crack", 0.8),
      _C.playSfxCue("shatter", 0.45),
      (_C.me = Math.max(_C.me, 1.5)),
      (_C.R.floaters = _C.R.floaters || []).push({
        pane: t,
        x0: +n.toFixed(1),
        x1: +l.toFixed(1),
        w: +d.toFixed(1),
        pieces: k,
        segs: e.length,
        cause: o,
        f: _C.simFrame,
      }));
  }

function breakGlassPane(t, e, n, l, o, i) {
    if (!t.alive) return;
    (_C.R.breaks.push({
      pane: t.pane,
      hits: _C.R.hits[t.pane],
      cause: o || "impact",
      t: +((_C.simFrame - _C.$i) / 60).toFixed(2),
      x0: i ? +i.a.toFixed(1) : void 0,
      x1: i ? +i.b.toFixed(1) : void 0,
    }),
      (t.alive = !1),
      _C.jt.remove(_C.xe, t.bodies),
      _C.Fe.splice(_C.Fe.indexOf(t), 1),
      _C.c3(t, e));
    const c = 17 + _C._() * 10,
      s = 17 + _C._() * 10;
    let f = i ? i.a : Math.max(t.x0, e - c),
      u = i ? i.b : Math.min(t.x1, e + s);
    (f - t.x0 < 16 && (f = t.x0),
      t.x1 - u < 16 && (u = t.x1),
      (f = Math.round(f * 2) / 2),
      (u = Math.round(u * 2) / 2),
      (e = _C.at(e, f + 5, u - 5)),
      f > t.x0 && _C.Nu(t.pane, t.x0, f, 0),
      u < t.x1 && _C.Nu(t.pane, u, t.x1, 0),
      n1.push(t.pane),
      pv(t.pane, f, u),
      _C.Qx(t.pane, o || "impact", f, u));
    const d = 14 - _C.Lu[t.pane] / Math.max(1, Math.round(t.h / 9)),
      h = i ? _C.at(Math.round((u - f) / 11), 5, 18) : _C.at(Math.round(9 + _C._() * 4), 5, Math.max(5, d));
    {
      const rt = _C.Jo[t.pane];
      for (let pt = 0; pt < rt.cols; pt++) {
        const st = (pt + 0.5) * rt.cw;
        if (st > f && st < u) for (let Mt = 0; Mt < rt.rows; Mt++) rt.d[Mt * rt.cols + pt] = 0;
      }
    }
    const y = h - 2,
      x = e - f,
      g = u - e;
    let b = Math.max(1, Math.round((y * x) / (x + g))),
      m = Math.max(1, y - b);
    const k = (rt, pt, st) => {
        const Mt = [];
        let _t = 0;
        for (let qe = 0; qe < pt; qe++) (Mt.push(1 + 0.9 * qe), (_t += Mt[qe]));
        const se = [];
        let Qe = 0;
        for (let qe = 0; qe < pt; qe++) ((Qe += Mt[qe]), se.push(e + (st * rt * Qe) / _t));
        return se;
      },
      v = k(x, b, -1),
      A = k(g, m, 1),
      T = [...v.reverse(), e, ...A];
    ((T[0] = f), (T[T.length - 1] = u));
    const C = t.y,
      H = t.y + t.h,
      I = b,
      D = T.map((rt, pt) => {
        if (pt === 0 || pt === T.length - 1) return [rt, rt];
        const st = Math.min(rt - T[pt - 1], T[pt + 1] - rt),
          Mt = Math.min(3, st * 0.3);
        return [rt + (_C._() * 2 - 1) * Mt, rt + (_C._() * 2 - 1) * Mt];
      }),
      W = [],
      z = Math.max(1, Math.round(t.h / 9));
    if (z > 1) {
      const rt = (st, Mt) => D[st][0] + (D[st][1] - D[st][0]) * Mt,
        pt = [];
      for (let st = 0; st < D.length; st++) {
        const Mt = [0];
        for (let _t = 1; _t < z; _t++) Mt.push(_t / z + ((_C._() * 2 - 1) * 0.12) / z);
        (Mt.push(1), pt.push(Mt));
      }
      for (let st = 0; st < D.length - 1; st++)
        for (let Mt = 0; Mt < z; Mt++) {
          const _t = pt[st][Mt],
            se = pt[st][Mt + 1],
            Qe = pt[st + 1][Mt],
            qe = pt[st + 1][Mt + 1];
          W.push([
            { x: rt(st, _t), y: C + t.h * _t },
            { x: rt(st + 1, Qe), y: C + t.h * Qe },
            { x: rt(st + 1, qe), y: C + t.h * qe },
            { x: rt(st, se), y: C + t.h * se },
          ]);
        }
    } else
      for (let rt = 0; rt < D.length - 1; rt++) {
        const pt = { x: D[rt][0], y: C },
          st = { x: D[rt + 1][0], y: C },
          Mt = { x: D[rt + 1][1], y: H },
          _t = { x: D[rt][1], y: H };
        rt === I - 1
          ? W.push([pt, st, _t], [st, Mt, _t])
          : rt === I
            ? W.push([pt, st, Mt], [pt, Mt, _t])
            : W.push([pt, st, Mt, _t]);
      }
    const q = l || { x: 0, y: 0 };
    for (const rt of W) {
      const pt = _C.dc.centre(rt),
        st = _C.on.fromVertices(pt.x, pt.y, [rt.map((Qe) => ({ x: Qe.x, y: Qe.y }))], {
          friction: 0.25,
          frictionStatic: 0.35,
          restitution: 0.1,
          density: 9e-4,
          frictionAir: 0.004,
          label: "shard",
        });
      if (!st) continue;
      ((st.pane = t.pane),
        (st.c0 = { x: st.position.x, y: st.position.y }),
        (st.local = rt.map((Qe) => ({ x: Qe.x - st.c0.x, y: Qe.y - st.c0.y }))));
      const Mt = pt.x - e,
        _t = Math.abs(Mt),
        se = Math.max(0, 1 - _t / 55);
      (_C.ot.setVelocity(st, {
        x: Math.sign(Mt) * (0.25 + _C._() * 0.8) * se + q.x * 0.2,
        y: q.y * 0.4 * se + _C._() * 0.5 - 0.15 * se,
      }),
        _C.ot.setAngularVelocity(st, (_C._() * 2 - 1) * 0.18 * (0.3 + se)),
        (st.wet = !1),
        _C.ul.push(st),
        _C.jt.add(_C.xe, st),
        _C.Lu[t.pane]++);
    }
    _C.cn(n) && (_C.ot.setVelocity(n, { x: q.x * 0.6, y: Math.max(1, Math.abs(q.y) * 0.85) }), (n.lastHitF = -99));
    const it = Math.min(1, 0.45 + Math.abs(q.y) / 10);
    ((_C.dt += 2), _C.playSfxCue("shatter", it), (_C.me = Math.max(_C.me, 2.5 + Math.abs(q.y) * 0.5)), _C.Ha(e, t.y + t.h / 2, 16));
    for (let rt = 0; rt < 10; rt++)
      _C.At.push({
        t: "dust",
        x: e + (_C._() * 2 - 1) * 20,
        y: t.y + _C._() * t.h,
        vx: (_C._() * 2 - 1) * 1.2,
        vy: -_C._() * 1.2,
        life: 30 + _C._() * 20,
        max: 50,
      });
  }

function stepPhysicsFrame() {
    _C.simFrame++;
    const t = (_C.al.left ? -1 : 0) + (_C.al.right ? 1 : 0);
    t && !(_C.E && _C.E.intro) && (_C.et.tx = _C.at(_C.et.tx + t * 2.4, 14, _C.S - 14));
    const e = _C.et.x + (_C.et.tx - _C.et.x) * 0.25;
    ((_C.et.vx = e - _C.et.x), (_C.et.x = e), _C.Hu && _C.Lc > 0 && (_C.Lc = Math.max(0, _C.Lc - 0.02)));
    {
      if (_C.Wo) {
        const o = Math.min(1, (_C.simFrame - _C.Wo.f) / _C.Wo.dur),
          i = o * o * (3 - 2 * o);
        ((_C.vt = _C.Wo.from * (1 - i)),
          o >= 1 &&
            ((_C.vt = 0),
            (_C.rx = { from: +_C.Wo.from.toFixed(1), frames: _C.simFrame - _C.Wo.f, ms: Math.round(performance.now() - _C.Wo.t0) }),
            (_C.Wo = null),
            _C.dropState === "aim" && _C.dropCurrentBall()));
      } else {
        (Math.abs(_C.Vo) > 0.05 ? ((_C.vt += _C.Vo), (_C.Vo *= 0.92), (_C.Ol = _C.simFrame)) : (_C.Vo = 0),
          (_C.al.up || _C.al.down) && ((_C.vt += (_C.al.down ? 1 : -1) * 6), (_C.rn = !0), (_C.Ol = _C.simFrame)));
        const o = _C.El.length ? _C.El[_C.El.length - 1] : null,
          i = o && !o.done ? o : null;
        if (_C.mo() && _C.E && !_C.E.intro && !_C.E.dead) {
          if (_C.E.turn === "drop" && i) ((_C.rn = !1), (_C.Cl = !0));
          else if (_C.E.turn === "boss") {
            ((_C.Cl = !1), (_C.rn = !0), (_C.Ol = _C.simFrame));
            const c = _C.E.wave && _C.E.wave.cam === "down" ? _C.wn() : 0;
            _C.vt += (c - _C.vt) * 0.14;
          }
        }
        if (
          (_C.rn && _C.cameraMode === "always" && i && !_C.nt && _C.simFrame - _C.Ol > 90 && (_C.rn = !1),
          _C.Cl && !i && (_C.Cl = !1),
          (_C.cameraMode === "always" || _C.Cl) && !_C.rn)
        ) {
          const c =
            _C.dropState === "ending" || _C.dropState === "over"
              ? _C.vt
              : i
                ? (i.b.focusY != null ? i.b.focusY : i.b.position.y) - _C.X * 0.42
                : 0;
          _C.vt += (_C.at(c, 0, _C.wn()) - _C.vt) * 0.09;
        }
      }
      (_C.B && _C.B.vault && _C.UA(), isFinite(_C.vt) || (_C.vt = 0), (_C.vt = _C.at(_C.vt, 0, _C.wn())), _C.If != null && (_C.vt = _C.at(_C.If, 0, _C.wn())));
      {
        const o = _C.I6();
        if (o != null) {
          if (window.__V126RC && window.__V126RC.kt === _C.kt && window.__V126RC.lock != null) {
            _C.vt = window.__V126RC.lock;
          } else _C.vt = o;
          _C.Vo = 0;
        }
      }
    }
    (Q3(),
      _C.$t.some((o) => o.mv) && _C.$6(),
      (_C.boardObjects.length || _C.ca.some((o) => o.mv)) && _C.Q6(),
      _C.boardObjects.length && _C.updateBoardTriggers(),
      _C.d3(),
      _C.x3(),
      _C.s3(),
      _C.i3(),
      _C.D3(),
      _C.Bw(),
      _C.cu.update(_C.Hr, 1e3 / 60),
      _C.tfStep(),
      _C.Zw());
    for (const o of _C.activeBalls)
      if (o.feather && o.prevVel) {
        const i = o.velocity,
          c = o.prevVel;
        i.x * c.x + i.y * c.y < 0 &&
          Math.hypot(i.x, i.y) > 0.3 &&
          _C.ot.setVelocity(o, { x: i.x * _C.Eo.bounce, y: i.y * _C.Eo.bounce });
      }
    (tv(), _C.boardObjects.length && (_C.m3(), _C.Ox(), _C.F3(), _C.hg()));
    for (const o of _C.On.slice()) {
      const i = o.item === "grenade" && _C.simFrame - o.dropF >= Math.round(_C.A5 * 60);
      if (o.item === "grenade" && i) {
        const c = e2(o, 2),
          s =
            c && c.y - o.position.y < (o.gHalf || o.circleRadius) + 3 ? c.pane : o.lastPane != null ? o.lastPane : null;
        o.hitInfo = { label: o.position.y > _C.Ct ? "water" : s != null ? "pane" : "air", pane: s };
      }
      if (o.item === "acid" && !o.hitInfo && !o.noWater && o.position.y + o.circleRadius > _C.Ct) {
        const c = o.position.y + o.circleRadius - _C.Ct,
          s = o.velocity.y,
          f = s > 0.01 ? Math.min(1, c / s) : 0;
        (_C.ot.setPosition(o, { x: o.position.x - o.velocity.x * f, y: o.position.y - s * f }),
          (o.hitInfo = { label: "water", pane: null, y: +o.position.y.toFixed(1), f: _C.simFrame }));
      }
      (o.item === "grenade"
        ? i || o.position.y > _C.no + 40
        : o.hitInfo || (o.position.y + o.circleRadius > _C.Ct && !o.noWater) || o.position.y > _C.no + 40) &&
        (_C.On.splice(_C.On.indexOf(o), 1),
        _C.jt.remove(_C.xe, o),
        (o.burstF = _C.simFrame),
        (o.focusY = o.position.y),
        o.item === "grenade" ? _C.Fv(o) : _C.qh(o));
    }
    _C._v();
    const n = _C.Ic;
    _C.Ic = [];
    for (const o of n) _C.breakGlassPane(o.seg, o.ix, o.hitter, o.pv, o.cause || "hits");
    if (n1.length) {
      const o = n1;
      n1 = [];
      for (const i of o) fv(i);
    }
    {
      const o = qu;
      qu = [];
      for (const i of o) _C.damageCupAt(i.ci, i.dm, i.x, i.y, i.rc, i.from, 1.5, "impact");
    }
    for (const o of _C.boardCups)
      ((o.upright = o.body ? Math.abs(_C.Wr(o)) < 0.35 : !1), o.dead && o.deadF == null && (o.deadF = _C.simFrame));
    const l = new Set(n.map((o) => o.hitter));
    for (const o of _C.Du)
      if (!l.has(o.b)) {
        const i = o.tx * 0.7;
        (_C.ot.setVelocity(o.b, {
          x: i,
          y: o.b.feather ? -o.vn * _C.Eo.bounce : -Math.max(o.vn * _C.z5, o.n === 1 ? 2.6 : 1.8),
        }),
          _C.ot.setAngularVelocity(o.b, i / _C.Et));
      }
    _C.Du = [];
    for (const o of _C.Jf)
      if (!l.has(o)) {
        const i = o.velocity.x;
        (_C.ot.setVelocity(o, { x: i, y: Math.min(0, o.velocity.y) * 0 }), _C.ot.setAngularVelocity(o, i / _C.Et));
      }
    _C.Jf = [];
    for (const o of _C.On)
      if (o.item === "grenade" && o.position.y < _C.Ct && o.speed < 2.5 && e2(o, 2)) {
        const i = o.velocity.x,
          c = Math.min(Math.abs(i), _C.Zo ? _C.D0.roll : 0.04);
        (_C.ot.setVelocity(o, { x: i - Math.sign(i) * c, y: o.velocity.y }),
          _C.ot.setAngularVelocity(o, o.angularVelocity * (_C.Zo ? _C.D0.spinKeep : 0.9)));
      }
    for (const o of _C.activeBalls)
      o.x2F != null &&
        (_C.Uc(o)
          ? _C.simFrame - o.x2F > _C.g0.restF && o.speed < _C.g0.rest
            ? ++o.x2Rest >= _C.g0.restF && (o.x2F = null)
            : (o.x2Rest = 0)
          : (o.x2F = null));
    for (const o of _C.activeBalls)
      if (((o.stress = !1), o.position.y < _C.Ct && o.speed < 2.5)) {
        const i = e2(o);
        if (i && i.y - o.position.y < _C.Et * (o.sc || 1) + 5) {
          const c = o.velocity.x,
            s = Math.min(Math.abs(c), _C.uo.roll);
          (_C.ot.setVelocity(o, { x: c - Math.sign(c) * s, y: o.velocity.y }),
            _C.ot.setAngularVelocity(o, o.angularVelocity + (o.velocity.x / _C.Et - o.angularVelocity) * 0.3));
        }
      }
    for (let o = 0; o < _C.ho; o++) ((_C.fi[o] += -0.03 * _C.ql[o]), (_C.fi[o] *= 0.985));
    for (let o = 0; o < 2; o++)
      for (let i = 0; i < _C.ho; i++) {
        const c = i > 0 ? _C.ql[i - 1] : _C.ql[i],
          s = i < _C.ho - 1 ? _C.ql[i + 1] : _C.ql[i];
        _C.fi[i] += (c + s - 2 * _C.ql[i]) * 0.12;
      }
    for (let o = 0; o < _C.ho; o++) _C.ql[o] += _C.fi[o];
    for (const o of _C.activeBalls)
      o.position.y > _C.Ct + 4 &&
        o.speed > 0.35 &&
        _C._() < 0.25 + o.speed * 0.15 &&
        (_C.bo.push({
          x: o.position.x + (_C._() * 2 - 1) * 4,
          y: o.position.y - _C.Et + _C._() * 4,
          r: _C._() < 0.25 ? 1 : 0.5,
          ph: _C._() * 6,
          life: 900,
        }),
        _C._() < 0.15 && _C.playSfxCue("bubble"));
    for (const o of _C.ul)
      o.position.y > _C.Ct + 4 &&
        o.speed > 0.6 &&
        _C._() < 0.03 &&
        _C.bo.push({ x: o.position.x, y: o.position.y, r: 0.5, ph: _C._() * 6, life: 200 });
    for (const o of _C.bo)
      ((o.y -= (o.acid ? 0.8 : o.boom ? Math.max(0.6, o.boom-- * 0.02) : 0.35) + o.r * 0.3),
        (o.ph += 0.15),
        (o.x += Math.sin(o.ph) * 0.25),
        o.life--,
        o.y <= _C.Ct + 1 &&
          ((o.life = 0),
          o.acid
            ? ((_C.R.acidPops = (_C.R.acidPops || 0) + 1),
              _C.At.push(
                { t: "fizz", x: o.x, y: _C.Ct - 0.5, vx: (_C._() * 2 - 1) * 0.3, vy: -0.4, life: 14, max: 14 },
                { t: "fizz", x: o.x, y: _C.Ct - 1, vx: (_C._() * 2 - 1) * 0.5, vy: -0.6, life: 10, max: 10 },
              ))
            : _C._() < 0.5 && _C.At.push({ t: "glint", x: o.x, y: _C.Ct, vx: 0, vy: 0, life: 10, max: 10 })));
    ((_C.bo = _C.bo.filter((o) => o.life > 0)), _C.bo.length > 450 && _C.bo.splice(0, _C.bo.length - 450));
    for (const o of _C.At)
      (o.life--,
        (o.x += o.vx),
        (o.y += o.vy),
        o.t === "drop"
          ? ((o.vy += 0.12), o.y > _C.Ct && o.vy > 0 && (o.life = 0))
          : o.t === "dust"
            ? ((o.vy += 0.03), (o.vx *= 0.96))
            : o.t === "spark" || o.t === "skin" || o.t === "coin"
              ? ((o.vy += 0.08), (o.vx *= 0.97))
              : o.t === "smoke" || o.t === "fizz" || o.t === "poof"
                ? ((o.vx *= 0.97), o.t === "poof" && (o.vy -= 0.02))
                : o.t === "goo"
                  ? ((o.vy += 0.05), (o.vx *= 0.9))
                  : o.t === "gshard"
                    ? ((o.vy += 0.14), (o.vx *= 0.98))
                    : o.t === "gchip"
                      ? ((o.vy += 0.16), (o.vx *= 0.99), (o.ang = (o.ang || 0) + (o.va || 0.2)))
                      : o.t === "snap" || o.t === "wdust" || ((o.vx *= 0.9), (o.vy *= 0.9)));
    (_C.dA(), (_C.At = _C.At.filter((o) => o.life > 0)), bv(), (_C.me *= 0.86), _C.me < 0.2 && (_C.me = 0));
    for (const o of _C.activeBalls) {
      const i = o.position;
      o.cup = _C.boardCups.findIndex((f) => {
        if (!f.body) return !1;
        const u = _C.Nr(f, i.x, i.y);
        return u.x > f.min0 - 1 && u.x < f.min1 + 1 && u.y > f.top && u.y < _C.xt;
      });
      const c = o.cup >= 0 ? _C.boardCups[o.cup].body : null,
        s = c ? Math.hypot(o.velocity.x - c.velocity.x, o.velocity.y - c.velocity.y) : o.speed;
      (s < 0.12 && Math.abs(o.angularVelocity) < 0.03 && !o.stress ? (o.restT = (o.restT || 0) + 1) : (o.restT = 0),
        s >= _C.As.vKeep
          ? (o.settleT = 0)
          : (o.settleT > 0 || (s < _C.As.v0 && Math.abs(o.angularVelocity) < _C.As.w0)) && (o.settleT = (o.settleT || 0) + 1),
        (o.inMug = o.cup >= 0 && _C.Kc(_C.boardCups[o.cup])),
        o.inMug && !o.scored && !o.dissolved && _C.dropState !== "over" && Mv(o));
    }
    _C.xa();
    for (const o of _C.Es) o.t++;
    _C.Es = _C.Es.filter((o) => o.t < 40);
    for (let o = 0; o < _C.ho; o++) _C.ql[o] = _C.at(_C.ql[o], -12, 12);
    for (const o of _C.El) {
      if (o.done) continue;
      const i = o.b;
      let c = null;
      if (o.item) {
        const s = i.burstF != null ? _C.simFrame - i.burstF : -1;
        (s >= 0
          ? (o.item === "grenade" ? s > 75 : s > 60 && (_C.Kn.length === 0 || s > 360)) &&
            (c = o.item === "grenade" ? (i.fizzled ? "FIZZLED" : "GRENADE") : "ACID")
          : (i.position.y > _C.no + 40 || i.position.x < -30 || i.position.x > _C.S + 30) && (c = "LEFT THE LEVEL"),
          !c && _C.simFrame - o.f > 1500 && (c = "OUT OF TIME"),
          c && ((o.done = !0), (o.why = c), (o.endF = _C.simFrame), _C.R.drops.push({ item: o.item, why: c })));
      } else {
        const s = i.position;
        (i.dissolved
          ? (c = i.eatenWhy || "DISSOLVED")
          : s.y < -30
            ? (c = "FLOATED AWAY")
            : s.y > _C.no + 40 || s.x < -30 || s.x > _C.S + 30
              ? (c = "LEFT THE LEVEL")
              : _C.B.ball.weight === 0 && i.settleT >= _C.As.hold
                ? (c = "PERFECTLY BALANCED")
                : i.scored && i.settleT >= _C.As.hold
                  ? (c = "CUP")
                  : i.settleT >= _C.As.hold && !i.inMug
                    ? (c = i.cup >= 0 ? "BROKEN CUP" : "STOPPED OUTSIDE THE CUPS")
                    : _C.simFrame - o.f > 60 * _C.As.cap && (c = "OUT OF TIME"),
          c &&
            ((o.done = !0),
            (o.why = c),
            (o.endF = _C.simFrame),
            _C.R.drops.push({
              ball: i.no,
              why: c,
              settle: i.settleT,
              cup: i.scored ? i.scoredCup + 1 : 0,
              x: +s.x.toFixed(1),
              y: +s.y.toFixed(1),
              t: +((_C.simFrame - o.f) / 60).toFixed(2),
            })));
      }
    }
    (_C.mo() && _C.E && !_C.E.dead && !_C.E.lost
      ? _C.E.turn === "drop" && _C.E.awaitBoss && !_C.Pa() && _C.Lw()
      : (_C.dropState === "falling" &&
          _C.simFrame - _C.$i >= _C.Xw &&
          (_C.xa(),
          _C.ballsLeft > 0 || _C.Me.length
            ? ((_C.dropState = "aim"), _C._r(), (_C.R.refills = _C.R.refills || []).push({ f: _C.simFrame, dt: _C.simFrame - _C.$i, sel: _C.ae }))
            : (_C.dropState = "wait")),
        _C.dropState === "wait" &&
          (_C.ballsLeft > 0 || _C.Me.length
            ? ((_C.dropState = "aim"), _C._r())
            : _C.Pa() || (_C.B.boss ? _C.E && _C.E.outF == null && (_C.E.outF = _C.simFrame) : ((_C.dropState = "ending"), (_C.Fu = _C.simFrame))))),
      _C.mo() &&
        _C.E &&
        _C.E.turn === "drop" &&
        !_C.E.awaitBoss &&
        !_C.Pa() &&
        _C.dropState === "wait" &&
        _C.ballsLeft <= 0 &&
        !_C.Me.length &&
        _C.E.outF == null &&
        (_C.E.outF = _C.simFrame),
      _C.dropState === "ending" && _C.simFrame - _C.Fu > gv && _C.jh());
  }

const gv = 30;

function _r() {
    ((_C.R0 = _C.simFrame), mv());
  }

function mv() {
    const t = _C.et.x,
      e = _C.Re;
    _C.fa = [];
    for (let n = 0; n < 36; n++) {
      const l = (n / 36) * 6.28 + _C.Gt() * 0.3,
        o = _C.Gt() * 9;
      _C.fa.push({
        x: t + Math.cos(l) * o * 0.55,
        y: e + Math.sin(l) * o * 0.4 + 2,
        vx: (_C.Gt() - 0.5) * 0.28,
        vy: -0.12 - _C.Gt() * 0.4,
        life: 34 + _C.Gt() * 14,
        max: 48,
        s: 5 + _C.Gt() * 6,
      });
    }
    for (let n = 0; n < 10; n++)
      _C.fa.push({
        x: t + (_C.Gt() - 0.5) * 8,
        y: e + (_C.Gt() - 0.5) * 6 + 2,
        vx: (_C.Gt() - 0.5) * 0.2,
        vy: -0.08 - _C.Gt() * 0.25,
        life: 28 + _C.Gt() * 10,
        max: 42,
        s: 7 + _C.Gt() * 5,
      });
  }

function bv() {
    for (const t of _C.fa) (t.life--, (t.x += t.vx), (t.y += t.vy), (t.vx *= 0.94), (t.vy -= 0.012), (t.s += 0.07));
    _C.fa = _C.fa.filter((t) => t.life > 0);
  }

function wv() {
    for (const t of _C.fa) {
      const e = Math.max(0, t.life / t.max),
        n = Math.round(t.s * 2) / 2,
        l = Math.round(t.x * 2) / 2,
        o = Math.round(t.y * 2) / 2;
      ((_C.ctx2d.fillStyle = `rgba(255,255,255,${(0.95 * e).toFixed(2)})`),
        _C.ctx2d.fillRect(l - n / 2, o - n / 2, n, n),
        (_C.ctx2d.fillStyle = `rgba(236,236,240,${(0.7 * e).toFixed(2)})`),
        _C.ctx2d.fillRect(l - n / 3, o - n / 3, Math.max(1, n * 0.6), Math.max(1, n * 0.6)));
    }
  }

function vv(t, e, n) {
    const l = t.position.x,
      o = t.position.y;
    if (Math.hypot(l - e.x, o - e.y) < n) return !0;
    const i = l - (t.velocity ? t.velocity.x : 0),
      c = o - (t.velocity ? t.velocity.y : 0),
      s = l - i,
      f = o - c,
      u = s * s + f * f;
    if (u < 1e-6) return !1;
    let d = ((e.x - i) * s + (e.y - c) * f) / u;
    return ((d = d < 0 ? 0 : d > 1 ? 1 : d), Math.hypot(i + s * d - e.x, c + f * d - e.y) < n);
  }

function qx() {
    return { x: 6, y: 8, w: 44, h: 16 };
  }

function n2() {
    const t = _C.qx();
    (_C.drawPixelText("BACK", t.x + t.w / 2, t.y + 3, 1.5, "rgb(200,208,216)", 1, "T"), (_C.uiHitboxes.back = t), (_C.uiHitboxes.playBack = t));
  }

function kv() {
    return { x: 4, y: 4, w: 40, h: 14 };
  }

function Zx(t) {
    return !1;
  }

function Sv() {
    if (_C.currentScreen) {
      _C.currentScreen = "main";
      return;
    }
    _C.nr("backmenu");
  }

function a1() {
    (_C.clearHoverState(),
      (_C.l0 = !1),
      (_C.Le = null),
      (_C.io = null),
      (_C.K = null),
      typeof _C.ue == "function" && _C.vl && _C.ue(),
      (_C.He = !1),
      (_C.Ae = null),
      (_C.currentScreen = "main"),
      typeof _C.stopAmbientLoop == "function" && _C.stopAmbientLoop(),
      (_C.R.menu = _C.R.menu || []).push("play>main"));
  }

function WT() {
    _C.ballsLeft > 0 || _C.Me.length ? ((_C.dropState = "aim"), (_C.ge = null), _C._r(), (_C.rn = !1)) : ((_C.dropState = "ending"), (_C.Fu = _C.simFrame), (_C.ge = null));
  }

function Mv(t) {
    const e = _C.boardCups[t.cup];
    if (e.jackCup && _C.ju(e)) {
      ((t.scored = !0),
        (t.scoredCup = t.cup),
        _C.de.push({
          txt: "BROKEN",
          x: (e.body.bounds.min.x + e.body.bounds.max.x) / 2,
          y: e.body.bounds.min.y - 10,
          f: _C.simFrame,
        }),
        (_C.R.devDead = _C.R.devDead || []).push({ k: "jackcup", ball: t.no }));
      return;
    }
    (e.jackCup && _C.Hh(e), (t.scored = !0), (t.scoredCup = t.cup), _C.Cu[t.cup]++, (_C.levelEarned += e.value), (_C.runBank += e.value));
    const n = _C.Ce[_C.levelIndex];
    ((n.earned += e.value),
      !n.reached && _C.runBank >= _C.co() && _C.s2(),
      (_C.R.scores = _C.R.scores || []).push({ ball: t.no, cup: t.cup + 1, value: e.value, f: _C.simFrame, bank: _C.runBank }),
      _C.de.push({
        txt: "+" + _C.zi(e.value),
        x: (e.body.bounds.min.x + e.body.bounds.max.x) / 2,
        y: e.body.bounds.min.y - 10,
        f: _C.simFrame,
      }),
      (_C.dt += 2),
      _C.playSfxCue("coin"));
  }

function jh() {
    ((_C.dropState = "over"),
      (_C.ge = null),
      (_C.gn = { win: _C.levelEarned > 0, earned: _C.levelEarned, f: _C.simFrame, t: performance.now() }),
      (_C.dt += 2),
      _C.playSfxCue(_C.levelEarned > 0 || _C.Ce[_C.levelIndex].reached ? "win" : "lose"),
      typeof _C.Jr == "function" && _C.Jr(!1));
  }

_C.K = null;
_C.pl = [];
_C.Ba = [];
_C.kn = null;
_C.i1 = {};

_C.tg = () => _C.Se && !_C.Ue;
_C.Na = () => !_C.jl() && _C.runBank >= _C.Xt().debt;

function payLevelDebt(t) {
    if (t) {
      if (_C.jl()) return !1;
    } else if (!_C.Na()) return !1;
    if (_C.v123L20Idx >= 0 && _C.Se)
      return (
        t || ((_C.runBank -= _C.Xt().debt), void 0),
        _C.playSfxCue("coin"),
        typeof _C.Jr == "function" && _C.Jr(!0),
        _C.v123L20Play((_C.v123L20Idx + 1) % _C.V123_L20.length),
        !0
      );
    if (_C.Xe != null && _C.Se) return (t || ((_C.runBank -= _C.Xt().debt), void 0), _C.Ii(_C.Xe + 1), !0);
    if (_C.te != null && _C.Se) return (t || ((_C.runBank -= _C.Xt().debt), void 0), _C.$o(_C.te + 1), !0);
    delete _C.i1[_C.levelIndex];
    const e = _C.Xt().debt;
    t || (_C.runBank -= e);
    const n = Math.max(0, _C.ballsLeft),
      l = { balls: n, inv: [..._C.Me], boost: _C.Ya };
    (_C.R.paid = _C.R.paid || []).push({ level: _C.levelIndex + 1, debt: e, bank: _C.runBank, carry: { balls: n, inv: [..._C.Me] } });
    const o = _C.levelIndex;
    return (
      _C.startLevel(_C.levelIndex + 1, l),
      (_C.lo = { from: o + 1, debt: e, f: _C.simFrame, t: performance.now(), carry: l }),
      (_C.dt += 2),
      _C.playSfxCue("coin"),
      typeof _C.Jr == "function" && _C.Jr(!0),
      !0
    );
  }

_C.pa = { balls: 0, inv: [] };

function Av(t) {
    if (!t) return "";
    const e = [],
      n = (l, o, i) => (l ? e.push((l > 1 ? l + " " : "") + (l > 1 ? i : o)) : 0);
    return (
      n(t.balls, "1 BALL", "BALLS"),
      n(t.inv.filter((l) => l === "grenade").length, "GRENADE", "GRENADES"),
      n(t.inv.filter((l) => l === "acid").length, "ACID", "ACID"),
      e.join(" + ")
    );
  }

_C.o2 = 2500;
_C.l2 = 2e3;
_C.eg = 250;
_C.a2 = 2e3;
_C.$h = 333;
_C.i2 = 2e3;
_C.r2 = 600;
const _T = 150;

_C.lo = null;

_C.Tv = 120;

_C.Wa = null;

const YT = 120;

function s2() {
    const t = _C.Ce[_C.levelIndex];
    ((t.reached = !0),
      (t.stayed = !0),
      (_C.Wa = { f: _C.simFrame, t: performance.now() }),
      (_C.R.goal = _C.R.goal || []).push({ frame: _C.simFrame, earned: t.earned, bank: _C.runBank, popup: !1 }),
      (_C.dt += 1),
      _C.playSfxCue("coin"));
  }

function _a() {
    return _C.jl() ? "hidden" : _C.Na() ? (_C.Wa && performance.now() - _C.Wa.t < _C.l2 ? "on" : "glow") : "off";
  }

_C.Rv = () => _C._a() === "glow";

function Xc() {
    const t = _C._a();
    return ((_C.R.payTaps = _C.R.payTaps || []).push({ frame: _C.simFrame, st: t, bank: _C.runBank }), t !== "on" && t !== "glow" ? !1 : _C.payLevelDebt());
  }

_C.c2 = () => !!(_C.Wa && performance.now() - _C.Wa.t < _C.l2 + _C.eg);

((window.__v121mm = () => (_C.T4(), _C.Sa)),
    (window.__v121st = () => ({
      camY: +_C.vt.toFixed(1),
      camMax: +_C.wn().toFixed(1),
      H: _C.no,
      mmMin: _C.Sa,
      tabL: _C.Do,
      tabR: _C.Ho,
      tune: typeof _C.vl < "u" && _C.vl,
      modal: _C.K && _C.K.kind,
      pick: !!_C.En,
      lv: _C.levelIndex + 1,
      state: _C.dropState,
    })));

function startLevel(t, e) {
    ((_C.currentScreen = null),
      (_C.Do = !1),
      (_C.Ho = !1),
      (_C.En = null),
      typeof _C.vl < "u" && _C.vl && _C.ue(),
      (_C.pa = e
        ? { balls: e.balls | 0, inv: [...(e.inv || [])], boost: e.boost || null }
        : { balls: 0, inv: [], boost: null }),
      (_C.Wa = null),
      (_C.kn = null),
      (_C.levelIndex = _C.at(t, 0, _C.dn - 1)),
      (_C.li = _C.runBank),
      (_C.di = _C.Qn),
      _C.Is(),
      (_C.B = _C.getLevelConfig(_C.levelIndex, !0)),
      (_C.Wo = null),
      (_C.He = !1),
      (_C.K = null),
      (_C.vt = 0),
      (_C.rn = !1),
      (_C.Cl = !1),
      _C.rebuildLevelPhysics(),
      _C.oi());
  }

function r1() {
    ((_C.Oa = !1), (_C.b0 = null), (_C.Pn = _C.Pl), (_C.i1 = {}), (_C.Qn = !1), (_C.di = !1), (_C.runBank = _C.Mu), (_C.Ce = _C.w0()));
    try {
      for (let t = 1; t <= 3; t++) localStorage.removeItem(_C.Su + t);
    } catch {}
    _C.startLevel(_C.Ke);
  }

function Ev() {
    return !_C.jl() && (_C.Na() || (_C.Ce[_C.levelIndex].reached && _C.Ce[_C.levelIndex].stayed));
  }

function tapNextLevel() {
    return _C.Xc();
  }

const Ov = _C.Pr.find((t) => t.id === "ball");
_C.s1 = () => _C.ballsLeft > 0 || (_C.runBank >= Ov.price && (_C.si.ball || 0) > 0);

function Cv() {
    ((_C.Wa = null), _C.levelIndex >= 2 && (_C.B = _C.getLevelConfig(_C.levelIndex, !1)));
    const t = _C.runBank;
    ((_C.runBank = _C.li),
      (_C.Qn = _C.di),
      _C.Is(),
      (_C.Ce[_C.levelIndex] = _C.w0()[_C.levelIndex]),
      _C.Kl(),
      _C.rebuildLevelPhysics(),
      (_C.R.restarts = _C.R.restarts || []).push({ level: _C.levelIndex + 1, from: t, to: _C.runBank }),
      (_C.kn = { txt: "PLAYING AGAIN", f: _C.simFrame, t: performance.now() }));
  }

function nr(t) {
    _C.currentScreen ||
      ((t = t || "restart"),
      (_C.K = { kind: t, f: _C.simFrame, prev: _C.K && _C.K.kind !== "restart" && _C.K.kind !== "newgame" ? _C.K : null }));
  }

function handleModalAction(t) {
    if (t === "restart") {
      _C.nr();
      return;
    }
    if (_C.K)
      if (t === "pay") ((_C.K = null), _C.payLevelDebt());
      else if (t === "stay") {
        if (!_C.s1()) return;
        ((_C.Ce[_C.levelIndex].stayed = !0), (_C.K = null));
      } else if (t === "devback") ((_C.K = null), !_C.currentScreen || _C.currentScreen === "play" ? _C.transitionToScreen("main") : _C.playSfxCue("tink", 0.5));
      else if (t === "cancel" || t === "resume")
        _C.K && _C.K.kind === "homePause" && _C.K.prev ? (_C.K = { ..._C.K.prev, f: _C.simFrame }) : (_C.K = null);
      else if (t === "gohome") _C.lh();
      else if (t === "dmapm") _C.Ci("map");
      else if (t === "dreqm") _C.Ci("req");
      else if (t === "dbossm") _C.Ci("boss");
      else if (t === "dbuildm") _C.Ci("build");
      else if (t === "dpackm") _C.dp();
      else if (t === "dpom") _C.v122DPO();
      else if (t === "hvopen") _C.hvOpen();
      else if (t === "ciopen") _C.ciOpen();
      else if (t === "dtutest") _C.v123TUTestStart();
      else if (t === "dlvl20") _C.v123L20Open();
      else if (t === "dgamblem") _C.D2();
      else if (t === "dledm") _C.rc();
      else if (t === "redo" || t === "redoyes") _C.useRedo();
      else if (t === "checkyes") _C.rk();
      else if (t === "brestart" || t === "startover") ((_C.K = null), (_C.gn = null), _C.b2());
      else if (t === "bshop") ((_C.K = null), _C.E && (_C.E.outF = _C.simFrame), _C.openItemShop());
      else if (t === "bnext")
        if ((delete _C.i1[_C.levelIndex], (_C.K = null), _C.Se && _C.v123L20Idx >= 0)) _C.v123L20Play((_C.v123L20Idx + 1) % _C.V123_L20.length);
        else if (_C.Se && _C.Xe != null) _C.Ii(_C.Xe + 1);
        else if (_C.Se && _C.te != null) _C.$o(_C.te + 1);
        else {
          const e = { balls: Math.max(0, _C.ballsLeft), inv: [..._C.Me] };
          (_C.Kl(), _C.startLevel(_C.levelIndex + 1, e));
        }
      else if (t === "yes" && _C.K.kind === "restart") _C.useRedo();
      else if (t === "backyes") _C.a1();
      else if (t === "yes" && _C.K.kind === "newgame")
        ((_C.K = null), _C.r1(), (_C.kn = { txt: "NEW GAME", f: _C.simFrame, t: performance.now() }));
      else if (t === "music") (_C.ensureAudioContext(), (_C.K = { kind: "music", f: _C.simFrame, prev: _C.K }));
      else if (t === "mvup" || t === "mvdn")
        ((_C.Ot.music = _C.at(Math.round((_C.Ot.music + (t === "mvup" ? 0.1 : -0.1)) * 10) / 10, 0, 1)),
          _C.Ot.music > 0 && (_C.Ot.musicMute = !1),
          _C.Gi());
      else if (t === "mmute") ((_C.Ot.musicMute = !_C.Ot.musicMute), _C.Gi());
      else if (t === "mback") {
        const e = _C.K.prev;
        _C.K = e ? { ...e, f: _C.simFrame - 99 } : null;
      } else if (t === "no" && (_C.K.kind === "restart" || _C.K.kind === "newgame")) {
        const e = _C.K.prev;
        _C.K = e ? { ...e, f: _C.simFrame - 99 } : null;
      } else
        t === "dreset"
          ? (_C.K = { kind: "resetall", f: _C.simFrame })
          : t === "resetyes"
            ? _C.ob()
            : t === "payrent"
              ? _C.Zp()
              : t === "payelec"
                ? _C.payElectricBill()
                : typeof t == "string" &&
                  t.indexOf("furn-") === 0 &&
                  _C.K &&
                  _C.K.kind === "furnshop" &&
                  ((_C.K.warn = "COMING SOON"), _C.ensureAudioContext(), (_C.dt += 1), _C.playSfxCue("thunk", 0.4));
  }

_C.pi = ["ball", "heavy", "feather", "gold", "grenade", "acid", "barH", "barT"];
_C.Ns = { barH: { tilt: 0, len: 52 }, barT: { tilt: 0.56, len: 52 } };
_C.Jh = { r: 11 };

_C.Ya = null;
_C.zc = -99;

_C.Eo = { W: 0.25, dens: 0.25, air: 0.1, rest: 0.02, fric: 0.6, bounce: 0.2 };

function ya(t) {
    return t === "ball" ? _C.ballsLeft : _C.Me.filter((e) => e === t).length;
  }

function xa() {
    if (_C.ya(_C.ae) > 0) return;
    const t = Math.max(0, _C.pi.indexOf(_C.ae));
    for (let e = 1; e <= _C.pi.length; e++) {
      const n = _C.pi[(t + e) % _C.pi.length];
      if (_C.ya(n) > 0) {
        _C.ae = n;
        return;
      }
    }
    _C.ae = "ball";
  }

function c1(t) {
    return !_C.pi.includes(t) || _C.ya(t) <= 0
      ? !1
      : (_C.ae !== t && ((_C.ae = t), (_C.dt += 1), _C.playSfxCue("tink", 0.6)), (_C.R.selects = _C.R.selects || []).push(t), !0);
  }

function ng(t) {
    const e = _C.pi.filter((n) => _C.ya(n) > 0);
    e.length < 2 || _C.c1(e[(e.indexOf(_C.ae) + t + e.length) % e.length]);
  }

function dropCurrentBall() {
    if (_C.dropState !== "aim" || (_C.E && _C.E.intro) || (_C.mo() && _C.E && _C.E.turn !== "drop") || (_C.xa(), _C.Ns[_C.ae])) return;
    let t = !1,
      e = !1,
      n = !1;
    if ((_C.Ya === "heavy" && ((t = !0), (_C.Ya = null)), _C.ae !== "ball")) {
      const o = _C.Me.indexOf(_C.ae);
      if (o >= 0)
        if ((_C.Me.splice(o, 1), _C.ae === "heavy")) ((t = !0), _C.ensureAudioContext());
        else if (_C.ae === "feather") ((e = !0), _C.ensureAudioContext());
        else if (_C.ae === "gold") ((n = !0), _C.ensureAudioContext());
        else {
          _C.useSpecialItem(_C.ae);
          return;
        }
    }
    if (!t && !e && !n) {
      if (_C.ballsLeft <= 0) return;
      (_C.ensureAudioContext(), _C.ballsLeft--);
    }
    const l = t ? 3 * Math.max(0.25, _C.B.ball.weight) : e ? _C.Eo.W * Math.max(0.25, _C.B.ball.weight) : _C.B.ball.weight;
    ((_C.ge = e
      ? _C.on.polygon(_C.et.x, _C.Re, _C.uo.sides, _C.Et, {
          density: _C.Vi * _C.Eo.dens,
          friction: _C.Eo.fric,
          frictionStatic: _C.uo.frictionStatic,
          restitution: _C.Eo.rest,
          frictionAir: _C.Eo.air,
          label: "ball",
        })
      : _C.on.polygon(_C.et.x, _C.Re, _C.uo.sides, _C.Et, {
          density: _C.Vi * Math.max(0.25, Math.abs(l)),
          friction: _C.uo.friction,
          frictionStatic: _C.uo.frictionStatic,
          restitution: 0.2,
          frictionAir: l === 0 ? 0 : _C.uo.frictionAir,
          label: "ball",
        })),
      _C.ot.setAngle(_C.ge, 0),
      _C.ot.setPosition(_C.ge, { x: _C.at(_C.et.x, _C.Et, _C.S - _C.Et), y: _C.Re }),
      _C.ot.setAngularVelocity(_C.ge, 0),
      _C.ot.setVelocity(_C.ge, { x: l > 0 ? _C.et.vx * 0.8 : 0, y: 0 }),
      t && ((_C.ge.W = l), (_C.ge.heavy = !0)),
      e && ((_C.ge.W = l), (_C.ge.feather = !0)),
      n && (_C.ge.gold = !0),
      (_C.ge.lh = {}),
      (_C.ge.wet = !1),
      (_C.ge.restT = 0),
      (_C.ge.settleT = 0),
      (_C.ge.no = ++_C.t1),
      _C.activeBalls.push(_C.ge),
      _C.jt.add(_C.xe, _C.ge),
      (_C.dropState = "falling"),
      (_C.$i = _C.simFrame),
      _C.El.push({ b: _C.ge, f: _C.simFrame, item: null, done: !1 }),
      _C.mo() && _C.E && _C.E.turn === "drop" && (_C.E.awaitBoss = !0),
      (_C.R.releases = _C.R.releases || []).push({ no: _C.ge.no, item: t ? "heavy" : e ? "feather" : "ball", f: _C.simFrame }));
  }
})();
