// DTB physics step, ball/ring/cup collisions, scoring & round flow
(function () {
  "use strict";
  const _C = (window._YDTB_CORE = window._YDTB_CORE || {});

  _C.da = da;
  _C.Gc = Gc;
  _C.Nr = Nr;
  _C.Zu = Zu;
  _C.Vh = Vh;
  _C.Kh = Kh;
  _C.Kx = Kx;
  _C.Wr = Wr;
  _C.Kc = Kc;
  _C.zx = zx;
  _C.e1 = e1;
  _C.nv = nv;
  _C.Xh = Xh;
  _C.Ha = Ha;
  _C.Jx = Jx;
  _C.o1 = o1;
  _C.hv = hv;
  _C.Qx = Qx;
  _C.l1 = l1;
  _C.qn = qn;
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
  _C.er = er;
  _C.Av = Av;
  _C.s2 = s2;
  _C._a = _a;
  _C.Xc = Xc;
  _C.nn = nn;
  _C.r1 = r1;
  _C.Ev = Ev;
  _C.Pv = Pv;
  _C.Cv = Cv;
  _C.nr = nr;
  _C.ta = ta;
  _C.ya = ya;
  _C.xa = xa;
  _C.c1 = c1;
  _C.ng = ng;
  _C.Fn = Fn;
  _C.Qh = Qh;
  _C.og = og;
  _C.f2 = f2;
  _C.u2 = u2;
  _C.qh = qh;
  _C.f1 = f1;
  _C.yl = yl;
  _C.ig = ig;
  _C.rg = rg;
  _C.sg = sg;
  _C.jc = jc;
  _C.Xv = Xv;
  _C.tp = tp;
  _C.yg = yg;
  _C.Ws = Ws;
  _C.u1 = u1;
  _C.xg = xg;
  _C.or = or;
  _C.mg = mg;
  _C.wg = wg;
  _C.Xo = Xo;
  _C.Jv = Jv;
  _C.kg = kg;
  _C.Zv = Zv;
  _C.p1 = p1;
  _C.B0 = B0;
  _C.g1 = g1;
  _C.Ee = Ee;
  _C.lk = lk;
  _C.ma = ma;
  _C.rp = rp;
  _C.sp = sp;
  _C.Og = Og;
  _C.Vr = Vr;
  _C.m2 = m2;
  _C.b2 = b2;
  _C.w2 = w2;
  _C._0 = _0;
  _C.Ig = Ig;
  _C.Lg = Lg;
  _C.cp = cp;
  _C.Ua = Ua;
  _C.Kr = Kr;
  _C.fp = fp;
  _C.w1 = w1;
  _C.up = up;
  _C.Hg = Hg;
  _C.fk = fk;
  _C.Bg = Bg;
  _C.uk = uk;
  _C.Ng = Ng;
  _C.Wg = Wg;
  _C.dk = dk;
  _C._g = _g;
  _C.Yg = Yg;
  _C.qc = qc;
  _C.v1 = v1;
  _C.Gg = Gg;
  _C.Vg = Vg;
  _C.Kg = Kg;
  _C.dp = dp;
  _C.Ug = Ug;
  _C.hk = hk;
  _C.Xg = Xg;
  _C.Ye = Ye;
  _C.zg = zg;
  _C.pk = pk;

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

function da() {
    ($3(),
      (_C._ = _C.cl(_C.k0)),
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
      _C.j6(),
      _C.Ew(),
      (_C.T0 = _C.Nt.map((l) => {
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
      (_C.Ql = _C.Nt.map((l, o) => {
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
      _C.Nt.forEach((l, o) => {
        if ((_C.Vh(o), _C.Kh(o), l.mv)) {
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
        const c = ((_C.B.genSeed | 0) ^ ((_C.lt + 1) * 7919)) + o * 131;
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
      (_C.Wt = []),
      (_C.t1 = 0),
      (_C.Gt = _C.cl((_C.k0 ^ 24301) >>> 0)),
      (_C.Gh = _C.cl((_C.k0 ^ 47633) >>> 0)));
    const n = _C.pa || { balls: 0, inv: [], boost: null };
    ((_C.ci = n.balls),
      (_C.Me = [...n.inv]),
      (_C.Ya = n.boost || null),
      (_C.Kt = _C.B.balls + n.balls),
      (_C.ge = null),
      (_C.yt = "aim"),
      (_C.me = 0),
      (_C.O = 0),
      (_C.$i = 0),
      (_C.k6 = 0),
      (_C.S6 = !1),
      (_C.gn = null),
      (_C.Ca = 0),
      (_C.Cu = _C.Nt.map(() => 0)),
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
    for (const t of _C.Nt) {
      const e = t.mv,
        n = t.body;
      if (!e || !n || t.dead || t.gone) continue;
      if (e.jack) _C.ot.setAngularVelocity(n, n.angularVelocity * 0.5 - _C.Wr(t) * 0.2);
      else if (Math.abs(_C.Wr(t)) > 0.3 || _C.O - (t.hitF || -999) < 90) continue;
      const l = (2 * Math.PI) / (e.P * 60),
        o = l * _C.O + e.ph,
        i = t.bx0 + e.A * Math.sin(o),
        c = e.A * l * Math.cos(o);
      _C.ot.setVelocity(n, { x: c + _C.at((i - n.position.x) * 0.06, -0.4, 0.4), y: n.velocity.y });
    }
  }

const NT = (t) =>
    t.body &&
    (t.mv ? Math.abs(t.body.angularVelocity) < 0.02 && Math.abs(t.body.velocity.y) < 0.3 : t.body.speed < 0.3);

function Yh() {
    const t = _C.ul.concat(_C.Wt, _C.On, _C.ha);
    for (const e of _C.Nt) e.body && t.push(e.body);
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

function Vh(t) {
    const e = _C.Nt[t],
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
    const e = _C.Nt[t],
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
    const e = _C.O - t.deadF;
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
    const o = _C.Nt[t],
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
    const e = _C.Nt[t],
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
      for (const s of c) _C.f1(n, s, "blast");
      _C.R.handleDrops = (_C.R.handleDrops || 0) + 1;
    }
    return c.length;
  }

function cupStage(m) {
    const ht = m.hitsTaken || 0,
      mh = m.maxHits || 3;
    return ht <= 0 ? 0 : mh - ht <= 1 ? 3 : ht >= Math.ceil(mh / 2) ? 2 : 1;
  }

function e1(t, e, n, l, o, i, c, s) {
    const f = _C.Nt[t],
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
        f: _C.O,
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
      _C.U("clink", 0.85);
      _C.U("crack", 0.75);
      (_C.R.cupCues = _C.R.cupCues || []).push({ cup: t + 1, cue: "clink+crack", stage: f.crackStage, f: _C.O });
    }
    if (d.length) {
      Xx(t, d, i, c);
      for (const y of d) _C.f1(u, y, "blast");
      if ((h ? (f.gone = !0) : _C.zx(t), _C.Vh(t), _C.Kh(t), h)) {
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
        _C.U("shatter", 0.9);
        (_C.R.cupCues = _C.R.cupCues || []).push({ cup: t + 1, cue: "shatter", f: _C.O });
      }
      _C.U("crack", 0.8);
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
          ((l.hitF = _C.O),
          _C.O - l.boingF > 10 &&
            ((l.boingF = _C.O),
            _C.de.push({
              txt: "BOING",
              x: l.x,
              y: l.y - (l.r || 6) - 6,
              f: _C.O,
              s: 1.25,
              col: "rgb(255,150,210)",
              life: 40,
            }),
            (_C.dt += 1),
            _C.U("tink", 0.9)),
          (_C.R.bumps = _C.R.bumps || []).push({
            i: l.i,
            kind: l.kind,
            ball: n.no || null,
            item: n.item || null,
            f: _C.O,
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
    return (Uh[n] = op(l, (i, c) => {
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
      const e = _C.O - t.hitF,
        n = e >= 0 && e < 12 ? 1 - e / 12 : 0,
        l = e >= 0 && e < 5;
      if ((_C.a.save(), _C.a.translate(t.x, t.y), t.kind === "round")) {
        const o = t.r / (t.sc || 1),
          i = ev(o, l ? 1 : 0),
          c = 1 + 0.22 * n,
          s = t.sc || 1;
        (_C.a.scale(c * s, (2 - c) * s), _C.a.drawImage(i, -i.width / 4, -i.height / 4, i.width / 2, i.height / 2));
      } else {
        _C.a.rotate(t.ang);
        const o = 1 - 0.3 * n,
          i = t.sc || 1,
          c = t.len / i;
        (_C.a.scale(i, o * i),
          (_C.a.fillStyle = l ? "rgb(255,255,255)" : "rgb(80,30,12)"),
          _C.a.fillRect(-c / 2, -3, c, 6),
          (_C.a.fillStyle = l ? "rgb(255,240,200)" : "rgb(255,150,60)"),
          _C.a.fillRect(-c / 2 + 1, -2, c - 2, 4),
          (_C.a.fillStyle = l ? "rgb(255,255,255)" : "rgb(255,214,140)"),
          _C.a.fillRect(-c / 2 + 1, -2, c - 2, 1),
          (_C.a.fillStyle = "rgb(60,24,10)"),
          _C.a.fillRect(-1, 1, 2, 2));
      }
      if (t.pits && t.pits.length) {
        const o = t.sc || 1;
        _C.a.fillStyle = "rgba(40,90,20,0.85)";
        for (const i of t.pits) _C.a.fillRect(i[0] - 0.5, i[1] - 0.5, 1, 1);
        _C.a.fillStyle = "rgba(150,235,90,0.8)";
        for (let i = 0; i < t.pits.length; i += 2) {
          const c = t.pits[i];
          _C.a.fillRect(c[0], c[1] - 0.5, 0.5, 0.5);
        }
      }
      _C.a.restore();
    }
  }

_C.Uc = (t) => t.x2F != null && _C.O - t.x2F < _C.g0.dur;
_C.Zi = (t) => (_C.Uc(t) ? 2 : 1);

function ov(t, e, n, l) {
    const o = _C.Uc(t) && _C.Uc(e);
    for (const i of [t, e]) ((i.x2F = _C.O), (i.x2Rest = 0));
    ((_C.R.x2 = _C.R.x2 || []).push({ frame: _C.O, vn: +n.toFixed(2), a: t.no, b: e.no }),
      o || (_C.de.push({ txt: "X2", x: l.x, y: l.y - 14, f: _C.O, big: 1.2, life: 60 }), (_C.dt += 1), _C.U("tink", 0.8)));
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
    for (const e of _C.Tt) !e.gone && e.body && t.push(e.body);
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
    for (const t of _C.Nt) _C.Gc(t);
    for (const t of _C.Tt) t.float && !t.gone && t.body && _C.T3(t);
    _C.A3();
    for (const t of Yh()) {
      t.prevVel = { x: t.velocity.x, y: t.velocity.y };
      const e = _C.B.ball.weight,
        n = _C.cn(t);
      if (
        ((t.force.y += t.mass * _C.fo * (n ? (e > 0 ? 1 : e < 0 ? -0.5 * Math.abs(e) : 0) : 1)),
        _C.Tt.length && _C.t3(t),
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
          (t.entryF = _C.O),
          (t.entryV = Math.hypot(s.x, s.y)),
          _C.cn(t) &&
            (_C.R.entries = _C.R.entries || []).push({
              ball: _C.Wt.indexOf(t) + 1,
              frame: _C.O,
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
          _C.cn(t) ? _C.U("splash", Math.min(1, c / 7)) : _C._() < 0.3 && _C.U("splash", 0.15));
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
              (t.force.x += t.mass * _C.fo * c * (t.glide + 0.35 * Math.sin(_C.O * 0.06 + t.id * 1.7)))));
        const s = _C.cn(t) || !!t.isItem,
          f = (t.isCup ? 0.08 : n ? _C.uo.wLin + _C.uo.wQuad * t.speed : s ? 0.055 : 0.22) * c,
          u = (t.isCup ? 0.12 : n ? _C.uo.wAng : s ? 0.06 : 0.2) * c;
        (t.entryF !== _C.O && _C.ot.setVelocity(t, { x: t.velocity.x * (1 - f), y: t.velocity.y * (1 - f) }),
          _C.ot.setAngularVelocity(t, t.angularVelocity * (1 - u)));
      }
    }
  }

function Xh(t, e, n) {
    (_C.O0.push({ x: t, f: _C.O, s: n }), _C.O0.length > 12 && _C.O0.shift());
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
      _C.yt === "over" ||
      _C.O - (t.lastHitF || -99) < 6 ||
      (!t.gold && (n < 0.6 || (t.prevVel || t.velocity).y < 0.6)) ||
      (t.gold && n < 0.15)
    )
      return;
    const i =
      t.gooF != null && _C.O - t.gooF < 4 && t.gooO && t.gooO.pane === e.pane
        ? t.gooO
        : _C.Tt.find(
            (x) =>
              !x.gone &&
              x.k === "goo" &&
              x.pane === e.pane &&
              Math.abs(t.position.x - x.x) < x.w / 2 &&
              t.position.y < x.y + 1,
          );
    if (i) {
      ((t.gooF = _C.O), (t.gooO = i), (_C.R.gooBlocked = _C.R.gooBlocked || 0), _C.R.gooBlocked++);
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
      (t.lastHitF = _C.O),
      (e.damage += h),
      _C.R.hits[c]++,
      d &&
        ((_C.R.weakHits = _C.R.weakHits || []).push({ pane: c, x: +l.toFixed(1), add: +h.toFixed(3), f: _C.O }), _C.Ha(l, e.y, 10)),
      (_C.R.hitLog = _C.R.hitLog || []).push({
        ball: _C.Wt.indexOf(t) + 1,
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
      _C.U("clink", Math.min(1, n / 9)),
      _C.U("crack", Math.min(1, n / 8)),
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
        f: _C.O,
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
            ((h.firstHitF = _C.O),
            (_C.R.grenadeLand = _C.R.grenadeLand || []).push({
              frames: _C.O - h.dropF,
              s: +((_C.O - h.dropF) / 60).toFixed(3),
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
        _C.cn(i) ? jx(i, o, y, i.position.x) : i.floater ? yv(i, o, y, i.position.x) : y > 1.2 && _C.U("tink", 0.5);
        continue;
      }
      if ((n.isCup || l.isCup) && (_C.cn(n) || _C.cn(l))) {
        const h = n.isCup ? n : l,
          y = h === n ? l : n,
          m = _C.Nt[h.cupI];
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
          if (fallingHit && _C.O - (m.hitT[y.no] || -99) >= 60 && !qu.some((q) => q.ci === h.cupI && q.bn === y.no)) {
            m.hitT[y.no] = _C.O;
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
          (_C.U("thunk", Math.min(1, d / 6), (_C.cn(n) ? n : l).position.y > _C.Ct), d > 3 && (_C.me = Math.max(_C.me, d * 0.25)));
        const h = _C.cn(n) && _C.cn(l) ? (n.position.y < l.position.y ? n : l) : _C.cn(n) ? n : l,
          y = h === n ? l : n;
        if (!y.isStatic && y.speed < 1 && y.position.y < _C.Ct && h.position.y < y.position.y) {
          const x = e2(y, _C.cn(y) ? _C.Et : 2);
          x && jx(h, x, d, _C.at(y.position.x, x.x0 + 1, x.x1 - 1));
        }
      } else d > 1 && _C.U("tink", Math.min(1, d / 5) * (s.position.y > _C.Ct ? 0.4 : 1));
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
    ((e.bonusF = _C.O), (e.bonusD = o - i), (_C.R.bonus = _C.R.bonus || []).push({ pane: t, from: o, to: i, segs: c, f: _C.O }));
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
      (_C.R.thinned = _C.R.thinned || []).push({ pane: t, px: e, f: _C.O }));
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
      const l = _C.O * 0.07 + e,
        o = 0.16 + 0.1 * Math.sin(l),
        i = _C.Uo.weak.hw,
        c = t.y,
        s = t.h;
      ((_C.a.fillStyle = `rgba(255,236,190,${o.toFixed(3)})`),
        _C.a.fillRect(n - i - 1, c, 2 * i + 2, s),
        (_C.a.fillStyle = `rgba(255,248,225,${(o + 0.22).toFixed(3)})`),
        _C.a.fillRect(n - 0.5, c, 1, s));
      for (let f = 0; f < 3; f++) {
        const u = c + s * (0.2 + 0.3 * f),
          d = (f % 2 ? 1 : -1) * (1 + 0.5 * Math.sin(l * 1.7 + f));
        _C.a.fillRect(n + d - 0.5, u, 1, 1);
      }
      Math.sin(l * 0.5) > 0.97 && _C.a.fillRect(n - i, c - 0.5, 2 * i, 0.5);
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
          f: _C.O,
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
      _C.yt === "over"
    )
      return;
    const s = Math.min(i * _C.Uo.fall.k * (t.mass / _C.Uo.fall.mRef) * (n - _C.Uo.fall.v0), i * _C.Uo.fall.perPiece, c.left);
    s <= 1e-6 ||
      ((c.left -= s),
      (t.fallDone = !0),
      (e.damage += s),
      _C.Dc(e, l, 8 + 40 * Math.min(1, e.damage / o.HP)),
      _C.U("crack", Math.min(1, n / 8) * 0.7),
      _C.Ha(l, e.y, 3),
      (_C.R.fallHits = _C.R.fallHits || []).push({
        from: t.pane,
        pane: e.pane,
        vn: +n.toFixed(2),
        d: +s.toFixed(3),
        dmg: +e.damage.toFixed(3),
        hp: o.HP,
        f: _C.O,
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
      _C.U("crack", 0.8),
      _C.U("shatter", 0.45),
      (_C.me = Math.max(_C.me, 1.5)),
      (_C.R.floaters = _C.R.floaters || []).push({
        pane: t,
        x0: +n.toFixed(1),
        x1: +l.toFixed(1),
        w: +d.toFixed(1),
        pieces: k,
        segs: e.length,
        cause: o,
        f: _C.O,
      }));
  }

function l1(t, e, n, l, o, i) {
    if (!t.alive) return;
    (_C.R.breaks.push({
      pane: t.pane,
      hits: _C.R.hits[t.pane],
      cause: o || "impact",
      t: +((_C.O - _C.$i) / 60).toFixed(2),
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
    ((_C.dt += 2), _C.U("shatter", it), (_C.me = Math.max(_C.me, 2.5 + Math.abs(q.y) * 0.5)), _C.Ha(e, t.y + t.h / 2, 16));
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

function qn() {
    _C.O++;
    const t = (_C.al.left ? -1 : 0) + (_C.al.right ? 1 : 0);
    t && !(_C.E && _C.E.intro) && (_C.et.tx = _C.at(_C.et.tx + t * 2.4, 14, _C.S - 14));
    const e = _C.et.x + (_C.et.tx - _C.et.x) * 0.25;
    ((_C.et.vx = e - _C.et.x), (_C.et.x = e), _C.Hu && _C.Lc > 0 && (_C.Lc = Math.max(0, _C.Lc - 0.02)));
    {
      if (_C.Wo) {
        const o = Math.min(1, (_C.O - _C.Wo.f) / _C.Wo.dur),
          i = o * o * (3 - 2 * o);
        ((_C.vt = _C.Wo.from * (1 - i)),
          o >= 1 &&
            ((_C.vt = 0),
            (_C.rx = { from: +_C.Wo.from.toFixed(1), frames: _C.O - _C.Wo.f, ms: Math.round(performance.now() - _C.Wo.t0) }),
            (_C.Wo = null),
            _C.yt === "aim" && _C.Fn()));
      } else {
        (Math.abs(_C.Vo) > 0.05 ? ((_C.vt += _C.Vo), (_C.Vo *= 0.92), (_C.Ol = _C.O)) : (_C.Vo = 0),
          (_C.al.up || _C.al.down) && ((_C.vt += (_C.al.down ? 1 : -1) * 6), (_C.rn = !0), (_C.Ol = _C.O)));
        const o = _C.El.length ? _C.El[_C.El.length - 1] : null,
          i = o && !o.done ? o : null;
        if (_C.mo() && _C.E && !_C.E.intro && !_C.E.dead) {
          if (_C.E.turn === "drop" && i) ((_C.rn = !1), (_C.Cl = !0));
          else if (_C.E.turn === "boss") {
            ((_C.Cl = !1), (_C.rn = !0), (_C.Ol = _C.O));
            const c = _C.E.wave && _C.E.wave.cam === "down" ? _C.wn() : 0;
            _C.vt += (c - _C.vt) * 0.14;
          }
        }
        if (
          (_C.rn && _C.No === "always" && i && !_C.nt && _C.O - _C.Ol > 90 && (_C.rn = !1),
          _C.Cl && !i && (_C.Cl = !1),
          (_C.No === "always" || _C.Cl) && !_C.rn)
        ) {
          const c =
            _C.yt === "ending" || _C.yt === "over"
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
      (_C.Tt.length || _C.ca.some((o) => o.mv)) && _C.Q6(),
      _C.Tt.length && _C.n3(),
      _C.d3(),
      _C.x3(),
      _C.s3(),
      _C.i3(),
      _C.D3(),
      _C.Bw(),
      _C.cu.update(_C.Hr, 1e3 / 60),
      _C.tfStep(),
      _C.Zw());
    for (const o of _C.Wt)
      if (o.feather && o.prevVel) {
        const i = o.velocity,
          c = o.prevVel;
        i.x * c.x + i.y * c.y < 0 &&
          Math.hypot(i.x, i.y) > 0.3 &&
          _C.ot.setVelocity(o, { x: i.x * _C.Eo.bounce, y: i.y * _C.Eo.bounce });
      }
    (tv(), _C.Tt.length && (_C.m3(), _C.Ox(), _C.F3(), hg()));
    for (const o of _C.On.slice()) {
      const i = o.item === "grenade" && _C.O - o.dropF >= Math.round(_C.A5 * 60);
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
          (o.hitInfo = { label: "water", pane: null, y: +o.position.y.toFixed(1), f: _C.O }));
      }
      (o.item === "grenade"
        ? i || o.position.y > _C.no + 40
        : o.hitInfo || (o.position.y + o.circleRadius > _C.Ct && !o.noWater) || o.position.y > _C.no + 40) &&
        (_C.On.splice(_C.On.indexOf(o), 1),
        _C.jt.remove(_C.xe, o),
        (o.burstF = _C.O),
        (o.focusY = o.position.y),
        o.item === "grenade" ? Fv(o) : _C.qh(o));
    }
    _v();
    const n = _C.Ic;
    _C.Ic = [];
    for (const o of n) _C.l1(o.seg, o.ix, o.hitter, o.pv, o.cause || "hits");
    if (n1.length) {
      const o = n1;
      n1 = [];
      for (const i of o) fv(i);
    }
    {
      const o = qu;
      qu = [];
      for (const i of o) _C.e1(i.ci, i.dm, i.x, i.y, i.rc, i.from, 1.5, "impact");
    }
    for (const o of _C.Nt)
      ((o.upright = o.body ? Math.abs(_C.Wr(o)) < 0.35 : !1), o.dead && o.deadF == null && (o.deadF = _C.O));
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
          c = Math.min(Math.abs(i), _C.Zo ? D0.roll : 0.04);
        (_C.ot.setVelocity(o, { x: i - Math.sign(i) * c, y: o.velocity.y }),
          _C.ot.setAngularVelocity(o, o.angularVelocity * (_C.Zo ? D0.spinKeep : 0.9)));
      }
    for (const o of _C.Wt)
      o.x2F != null &&
        (_C.Uc(o)
          ? _C.O - o.x2F > _C.g0.restF && o.speed < _C.g0.rest
            ? ++o.x2Rest >= _C.g0.restF && (o.x2F = null)
            : (o.x2Rest = 0)
          : (o.x2F = null));
    for (const o of _C.Wt)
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
    for (const o of _C.Wt)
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
        _C._() < 0.15 && _C.U("bubble"));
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
    for (const o of _C.Wt) {
      const i = o.position;
      o.cup = _C.Nt.findIndex((f) => {
        if (!f.body) return !1;
        const u = _C.Nr(f, i.x, i.y);
        return u.x > f.min0 - 1 && u.x < f.min1 + 1 && u.y > f.top && u.y < _C.xt;
      });
      const c = o.cup >= 0 ? _C.Nt[o.cup].body : null,
        s = c ? Math.hypot(o.velocity.x - c.velocity.x, o.velocity.y - c.velocity.y) : o.speed;
      (s < 0.12 && Math.abs(o.angularVelocity) < 0.03 && !o.stress ? (o.restT = (o.restT || 0) + 1) : (o.restT = 0),
        s >= _C.As.vKeep
          ? (o.settleT = 0)
          : (o.settleT > 0 || (s < _C.As.v0 && Math.abs(o.angularVelocity) < _C.As.w0)) && (o.settleT = (o.settleT || 0) + 1),
        (o.inMug = o.cup >= 0 && _C.Kc(_C.Nt[o.cup])),
        o.inMug && !o.scored && !o.dissolved && _C.yt !== "over" && Mv(o));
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
        const s = i.burstF != null ? _C.O - i.burstF : -1;
        (s >= 0
          ? (o.item === "grenade" ? s > 75 : s > 60 && (_C.Kn.length === 0 || s > 360)) &&
            (c = o.item === "grenade" ? (i.fizzled ? "FIZZLED" : "GRENADE") : "ACID")
          : (i.position.y > _C.no + 40 || i.position.x < -30 || i.position.x > _C.S + 30) && (c = "LEFT THE LEVEL"),
          !c && _C.O - o.f > 1500 && (c = "OUT OF TIME"),
          c && ((o.done = !0), (o.why = c), (o.endF = _C.O), _C.R.drops.push({ item: o.item, why: c })));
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
                    : _C.O - o.f > 60 * _C.As.cap && (c = "OUT OF TIME"),
          c &&
            ((o.done = !0),
            (o.why = c),
            (o.endF = _C.O),
            _C.R.drops.push({
              ball: i.no,
              why: c,
              settle: i.settleT,
              cup: i.scored ? i.scoredCup + 1 : 0,
              x: +s.x.toFixed(1),
              y: +s.y.toFixed(1),
              t: +((_C.O - o.f) / 60).toFixed(2),
            })));
      }
    }
    (_C.mo() && _C.E && !_C.E.dead && !_C.E.lost
      ? _C.E.turn === "drop" && _C.E.awaitBoss && !_C.Pa() && _C.Lw()
      : (_C.yt === "falling" &&
          _C.O - _C.$i >= _C.Xw &&
          (_C.xa(),
          _C.Kt > 0 || _C.Me.length
            ? ((_C.yt = "aim"), _C._r(), (_C.R.refills = _C.R.refills || []).push({ f: _C.O, dt: _C.O - _C.$i, sel: _C.ae }))
            : (_C.yt = "wait")),
        _C.yt === "wait" &&
          (_C.Kt > 0 || _C.Me.length
            ? ((_C.yt = "aim"), _C._r())
            : _C.Pa() || (_C.B.boss ? _C.E && _C.E.outF == null && (_C.E.outF = _C.O) : ((_C.yt = "ending"), (_C.Fu = _C.O))))),
      _C.mo() &&
        _C.E &&
        _C.E.turn === "drop" &&
        !_C.E.awaitBoss &&
        !_C.Pa() &&
        _C.yt === "wait" &&
        _C.Kt <= 0 &&
        !_C.Me.length &&
        _C.E.outF == null &&
        (_C.E.outF = _C.O),
      _C.yt === "ending" && _C.O - _C.Fu > gv && _C.jh());
  }

const gv = 30;

function _r() {
    ((_C.R0 = _C.O), mv());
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
      ((_C.a.fillStyle = `rgba(255,255,255,${(0.95 * e).toFixed(2)})`),
        _C.a.fillRect(l - n / 2, o - n / 2, n, n),
        (_C.a.fillStyle = `rgba(236,236,240,${(0.7 * e).toFixed(2)})`),
        _C.a.fillRect(l - n / 3, o - n / 3, Math.max(1, n * 0.6), Math.max(1, n * 0.6)));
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
    (_C.G("BACK", t.x + t.w / 2, t.y + 3, 1.5, "rgb(200,208,216)", 1, "T"), (_C.w.back = t), (_C.w.playBack = t));
  }

function kv() {
    return { x: 4, y: 4, w: 40, h: 14 };
  }

function Zx(t) {
    return !1;
  }

function Sv() {
    if (_C.L) {
      _C.L = "main";
      return;
    }
    _C.nr("backmenu");
  }

function a1() {
    (_C.ro(),
      (_C.l0 = !1),
      (_C.Le = null),
      (_C.io = null),
      (_C.K = null),
      typeof _C.ue == "function" && _C.vl && _C.ue(),
      (_C.He = !1),
      (_C.Ae = null),
      (_C.L = "main"),
      typeof _C.S0 == "function" && _C.S0(),
      (_C.R.menu = _C.R.menu || []).push("play>main"));
  }

function WT() {
    _C.Kt > 0 || _C.Me.length ? ((_C.yt = "aim"), (_C.ge = null), _C._r(), (_C.rn = !1)) : ((_C.yt = "ending"), (_C.Fu = _C.O), (_C.ge = null));
  }

function Mv(t) {
    const e = _C.Nt[t.cup];
    if (e.jackCup && _C.ju(e)) {
      ((t.scored = !0),
        (t.scoredCup = t.cup),
        _C.de.push({
          txt: "BROKEN",
          x: (e.body.bounds.min.x + e.body.bounds.max.x) / 2,
          y: e.body.bounds.min.y - 10,
          f: _C.O,
        }),
        (_C.R.devDead = _C.R.devDead || []).push({ k: "jackcup", ball: t.no }));
      return;
    }
    (e.jackCup && _C.Hh(e), (t.scored = !0), (t.scoredCup = t.cup), _C.Cu[t.cup]++, (_C.Ca += e.value), (_C.Q += e.value));
    const n = _C.Ce[_C.lt];
    ((n.earned += e.value),
      !n.reached && _C.Q >= _C.co() && _C.s2(),
      (_C.R.scores = _C.R.scores || []).push({ ball: t.no, cup: t.cup + 1, value: e.value, f: _C.O, bank: _C.Q }),
      _C.de.push({
        txt: "+" + _C.zi(e.value),
        x: (e.body.bounds.min.x + e.body.bounds.max.x) / 2,
        y: e.body.bounds.min.y - 10,
        f: _C.O,
      }),
      (_C.dt += 2),
      _C.U("coin"));
  }

function jh() {
    ((_C.yt = "over"),
      (_C.ge = null),
      (_C.gn = { win: _C.Ca > 0, earned: _C.Ca, f: _C.O, t: performance.now() }),
      (_C.dt += 2),
      _C.U(_C.Ca > 0 || _C.Ce[_C.lt].reached ? "win" : "lose"),
      typeof _C.Jr == "function" && _C.Jr(!1));
  }

_C.K = null;
_C.pl = [];
_C.Ba = [];
_C.kn = null;
_C.i1 = {};

_C.tg = () => _C.Se && !_C.Ue;
_C.Na = () => !_C.jl() && _C.Q >= _C.Xt().debt;

function er(t) {
    if (t) {
      if (_C.jl()) return !1;
    } else if (!_C.Na()) return !1;
    if (_C.v123L20Idx >= 0 && _C.Se)
      return (
        t || ((_C.Q -= _C.Xt().debt), void 0),
        _C.U("coin"),
        typeof _C.Jr == "function" && _C.Jr(!0),
        _C.v123L20Play((_C.v123L20Idx + 1) % _C.V123_L20.length),
        !0
      );
    if (_C.Xe != null && _C.Se) return (t || ((_C.Q -= _C.Xt().debt), void 0), _C.Ii(_C.Xe + 1), !0);
    if (_C.te != null && _C.Se) return (t || ((_C.Q -= _C.Xt().debt), void 0), _C.$o(_C.te + 1), !0);
    delete _C.i1[_C.lt];
    const e = _C.Xt().debt;
    t || (_C.Q -= e);
    const n = Math.max(0, _C.Kt),
      l = { balls: n, inv: [..._C.Me], boost: _C.Ya };
    (_C.R.paid = _C.R.paid || []).push({ level: _C.lt + 1, debt: e, bank: _C.Q, carry: { balls: n, inv: [..._C.Me] } });
    const o = _C.lt;
    return (
      _C.nn(_C.lt + 1, l),
      (_C.lo = { from: o + 1, debt: e, f: _C.O, t: performance.now(), carry: l }),
      (_C.dt += 2),
      _C.U("coin"),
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
    const t = _C.Ce[_C.lt];
    ((t.reached = !0),
      (t.stayed = !0),
      (_C.Wa = { f: _C.O, t: performance.now() }),
      (_C.R.goal = _C.R.goal || []).push({ frame: _C.O, earned: t.earned, bank: _C.Q, popup: !1 }),
      (_C.dt += 1),
      _C.U("coin"));
  }

function _a() {
    return _C.jl() ? "hidden" : _C.Na() ? (_C.Wa && performance.now() - _C.Wa.t < _C.l2 ? "on" : "glow") : "off";
  }

_C.Rv = () => _C._a() === "glow";

function Xc() {
    const t = _C._a();
    return ((_C.R.payTaps = _C.R.payTaps || []).push({ frame: _C.O, st: t, bank: _C.Q }), t !== "on" && t !== "glow" ? !1 : _C.er());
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
      lv: _C.lt + 1,
      state: _C.yt,
    })));

function nn(t, e) {
    ((_C.L = null),
      (_C.Do = !1),
      (_C.Ho = !1),
      (_C.En = null),
      typeof _C.vl < "u" && _C.vl && _C.ue(),
      (_C.pa = e
        ? { balls: e.balls | 0, inv: [...(e.inv || [])], boost: e.boost || null }
        : { balls: 0, inv: [], boost: null }),
      (_C.Wa = null),
      (_C.kn = null),
      (_C.lt = _C.at(t, 0, _C.dn - 1)),
      (_C.li = _C.Q),
      (_C.di = _C.Qn),
      _C.Is(),
      (_C.B = _C.Ro(_C.lt, !0)),
      (_C.Wo = null),
      (_C.He = !1),
      (_C.K = null),
      (_C.vt = 0),
      (_C.rn = !1),
      (_C.Cl = !1),
      _C.da(),
      _C.oi());
  }

function r1() {
    ((_C.Oa = !1), (_C.b0 = null), (_C.Pn = _C.Pl), (_C.i1 = {}), (_C.Qn = !1), (_C.di = !1), (_C.Q = _C.Mu), (_C.Ce = _C.w0()));
    try {
      for (let t = 1; t <= 3; t++) localStorage.removeItem(_C.Su + t);
    } catch {}
    _C.nn(_C.Ke);
  }

function Ev() {
    return !_C.jl() && (_C.Na() || (_C.Ce[_C.lt].reached && _C.Ce[_C.lt].stayed));
  }

function Pv() {
    return _C.Xc();
  }

const Ov = _C.Pr.find((t) => t.id === "ball");
_C.s1 = () => _C.Kt > 0 || (_C.Q >= Ov.price && (_C.si.ball || 0) > 0);

function Cv() {
    ((_C.Wa = null), _C.lt >= 2 && (_C.B = _C.Ro(_C.lt, !1)));
    const t = _C.Q;
    ((_C.Q = _C.li),
      (_C.Qn = _C.di),
      _C.Is(),
      (_C.Ce[_C.lt] = _C.w0()[_C.lt]),
      _C.Kl(),
      _C.da(),
      (_C.R.restarts = _C.R.restarts || []).push({ level: _C.lt + 1, from: t, to: _C.Q }),
      (_C.kn = { txt: "PLAYING AGAIN", f: _C.O, t: performance.now() }));
  }

function nr(t) {
    _C.L ||
      ((t = t || "restart"),
      (_C.K = { kind: t, f: _C.O, prev: _C.K && _C.K.kind !== "restart" && _C.K.kind !== "newgame" ? _C.K : null }));
  }

function ta(t) {
    if (t === "restart") {
      _C.nr();
      return;
    }
    if (_C.K)
      if (t === "pay") ((_C.K = null), _C.er());
      else if (t === "stay") {
        if (!_C.s1()) return;
        ((_C.Ce[_C.lt].stayed = !0), (_C.K = null));
      } else if (t === "devback") ((_C.K = null), !_C.L || _C.L === "play" ? _C.gl("main") : _C.U("tink", 0.5));
      else if (t === "cancel" || t === "resume")
        _C.K && _C.K.kind === "homePause" && _C.K.prev ? (_C.K = { ..._C.K.prev, f: _C.O }) : (_C.K = null);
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
      else if (t === "redo" || t === "redoyes") _C.Vr();
      else if (t === "checkyes") rk();
      else if (t === "brestart" || t === "startover") ((_C.K = null), (_C.gn = null), _C.b2());
      else if (t === "bshop") ((_C.K = null), _C.E && (_C.E.outF = _C.O), _C.Ws());
      else if (t === "bnext")
        if ((delete _C.i1[_C.lt], (_C.K = null), _C.Se && _C.v123L20Idx >= 0)) _C.v123L20Play((_C.v123L20Idx + 1) % _C.V123_L20.length);
        else if (_C.Se && _C.Xe != null) _C.Ii(_C.Xe + 1);
        else if (_C.Se && _C.te != null) _C.$o(_C.te + 1);
        else {
          const e = { balls: Math.max(0, _C.Kt), inv: [..._C.Me] };
          (_C.Kl(), _C.nn(_C.lt + 1, e));
        }
      else if (t === "yes" && _C.K.kind === "restart") _C.Vr();
      else if (t === "backyes") _C.a1();
      else if (t === "yes" && _C.K.kind === "newgame")
        ((_C.K = null), _C.r1(), (_C.kn = { txt: "NEW GAME", f: _C.O, t: performance.now() }));
      else if (t === "music") (_C.le(), (_C.K = { kind: "music", f: _C.O, prev: _C.K }));
      else if (t === "mvup" || t === "mvdn")
        ((_C.Ot.music = _C.at(Math.round((_C.Ot.music + (t === "mvup" ? 0.1 : -0.1)) * 10) / 10, 0, 1)),
          _C.Ot.music > 0 && (_C.Ot.musicMute = !1),
          _C.Gi());
      else if (t === "mmute") ((_C.Ot.musicMute = !_C.Ot.musicMute), _C.Gi());
      else if (t === "mback") {
        const e = _C.K.prev;
        _C.K = e ? { ...e, f: _C.O - 99 } : null;
      } else if (t === "no" && (_C.K.kind === "restart" || _C.K.kind === "newgame")) {
        const e = _C.K.prev;
        _C.K = e ? { ...e, f: _C.O - 99 } : null;
      } else
        t === "dreset"
          ? (_C.K = { kind: "resetall", f: _C.O })
          : t === "resetyes"
            ? _C.ob()
            : t === "payrent"
              ? _C.Zp()
              : t === "payelec"
                ? _C.ty()
                : typeof t == "string" &&
                  t.indexOf("furn-") === 0 &&
                  _C.K &&
                  _C.K.kind === "furnshop" &&
                  ((_C.K.warn = "COMING SOON"), _C.le(), (_C.dt += 1), _C.U("thunk", 0.4));
  }

_C.pi = ["ball", "heavy", "feather", "gold", "grenade", "acid", "barH", "barT"];
_C.Ns = { barH: { tilt: 0, len: 52 }, barT: { tilt: 0.56, len: 52 } };
_C.Jh = { r: 11 };

_C.Ya = null;
_C.zc = -99;

_C.Eo = { W: 0.25, dens: 0.25, air: 0.1, rest: 0.02, fric: 0.6, bounce: 0.2 };

function ya(t) {
    return t === "ball" ? _C.Kt : _C.Me.filter((e) => e === t).length;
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
      : (_C.ae !== t && ((_C.ae = t), (_C.dt += 1), _C.U("tink", 0.6)), (_C.R.selects = _C.R.selects || []).push(t), !0);
  }

function ng(t) {
    const e = _C.pi.filter((n) => _C.ya(n) > 0);
    e.length < 2 || _C.c1(e[(e.indexOf(_C.ae) + t + e.length) % e.length]);
  }

function Fn() {
    if (_C.yt !== "aim" || (_C.E && _C.E.intro) || (_C.mo() && _C.E && _C.E.turn !== "drop") || (_C.xa(), _C.Ns[_C.ae])) return;
    let t = !1,
      e = !1,
      n = !1;
    if ((_C.Ya === "heavy" && ((t = !0), (_C.Ya = null)), _C.ae !== "ball")) {
      const o = _C.Me.indexOf(_C.ae);
      if (o >= 0)
        if ((_C.Me.splice(o, 1), _C.ae === "heavy")) ((t = !0), _C.le());
        else if (_C.ae === "feather") ((e = !0), _C.le());
        else if (_C.ae === "gold") ((n = !0), _C.le());
        else {
          _C.f2(_C.ae);
          return;
        }
    }
    if (!t && !e && !n) {
      if (_C.Kt <= 0) return;
      (_C.le(), _C.Kt--);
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
      _C.Wt.push(_C.ge),
      _C.jt.add(_C.xe, _C.ge),
      (_C.yt = "falling"),
      (_C.$i = _C.O),
      _C.El.push({ b: _C.ge, f: _C.O, item: null, done: !1 }),
      _C.mo() && _C.E && _C.E.turn === "drop" && (_C.E.awaitBoss = !0),
      (_C.R.releases = _C.R.releases || []).push({ no: _C.ge.no, item: t ? "heavy" : e ? "feather" : "ball", f: _C.O }));
  }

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
      (o.dropF = _C.O),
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
    const l = _C.Wt.indexOf(t);
    return (l >= 0 && _C.Wt.splice(l, 1), _C.ge === t && (_C.ge = e), e);
  }

function f2(t) {
    if ((_C.E && _C.E.intro) || (_C.mo() && _C.E && _C.E.turn !== "drop")) return;
    if ((_C.le(), t === "acid")) {
      const l = _C.Qh(_C.et.x, _C.Re, _C.et.vx * 0.8, 0);
      ((_C.ge = l),
        (_C.yt = "falling"),
        (_C.$i = _C.O),
        _C.El.push({ b: l, f: _C.O, item: t, done: !1 }),
        _C.mo() && _C.E && (_C.E.awaitBoss = !0),
        (_C.R.releases = _C.R.releases || []).push({ item: t, f: _C.O }),
        _C.R.items.push({ kind: t, frame: _C.O, x: +_C.et.x.toFixed(1) }));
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
        density: (D0.massX * i) / o,
        friction: D0.friction,
        frictionStatic: D0.frictionStatic,
        restitution: D0.restitution,
        frictionAir: D0.frictionAir,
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
      (n.dropF = _C.O),
      (n.restT = 0),
      (n.lh = {}),
      _C.On.push(n),
      _C.jt.add(_C.xe, n),
      (_C.ge = n),
      (_C.yt = "falling"),
      (_C.$i = _C.O),
      _C.El.push({ b: n, f: _C.O, item: t, done: !1 }),
      _C.mo() && _C.E && (_C.E.awaitBoss = !0),
      (_C.R.releases = _C.R.releases || []).push({ item: t, f: _C.O }),
      _C.R.items.push({ kind: t, frame: _C.O, x: +_C.et.x.toFixed(1) }));
  }

function GT(t, e, n, l) {
    for (const o of Yh()) {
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
    _C.u2(t.position.x, t.position.y, t);
  }

function u2(t, e, n) {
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
        frame: _C.O,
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
          _C.l1(f, _C.at(t, A + 1, T - 1), n || { velocity: { x: 0, y: 0 } }, { x: 0, y: 0 }, "grenade", { a: A, b: T }));
      } else ((f.damage += g), _C.Dc(f, _C.at(t, f.x0 + 1, f.x1 - 1), 10 + 40 * Math.min(1, f.damage / u.HP)));
      s.panes.push(m);
    }
    _C.Nt.forEach((f, u) => {
      if (!f.body) return;
      const d = _C.Nr(f, t, e),
        h = _C.at(d.x, f.mx0, f.hx1),
        y = _C.at(d.y, f.top, _C.xt),
        x = Math.hypot(h - d.x, y - d.y);
      if (x >= o) return;
      const g = i * _C._i.cupDmg * (1 - x / o);
      (s.cups.push({ cup: u + 1, d: +x.toFixed(1), dmg: +g.toFixed(2), hp: f.HP }),
        _C.e1(u, g, h, y, o * _C._i.craterK * Math.min(1, g / f.HP), { x: t, y: e }, 4 * (1 - x / o), "grenade"));
    });
    for (const f of _C.Nt)
      f.body && Math.hypot(f.body.position.x - t, f.body.position.y - e) < _C._i.pushR + 40 && (f.hitF = _C.O);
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
    return ((_C.dt += 3), _C.U("boom"), _C.U("shatter", 1), _C.Cw(t, e, o), n && (n.focusY = e), _C.R.grenades.push(s), s);
  }

function Iv(t, e, n, l, o) {
    const i = _C.Zf(),
      c = Math.pow(1e3 / 60, 2);
    for (const s of Yh()) {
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
      frame: _C.O,
    }),
      (_C.dt += 2),
      _C.U("pop"),
      _C.g5(e, n) === !0 && _C.Bi("acid"));
  }

function f1(t, e, n) {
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
      const b = _C.Nt[t.ci],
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
    if (_C.Tt.length) {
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
      (_C.f1(e[0], e[1]),
      t.budget--,
      _C._() < 0.5 &&
        _C.At.push({ t: "fizz", x: t.x, y: t.y - 1, vx: (_C._() * 2 - 1) * 0.2, vy: -0.3 - _C._() * 0.3, life: 25, max: 25 }),
      _C._() < 0.08 && _C.U("fizz"));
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
      _C.O % 3 === 0 || !_C.Kn.length)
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
        ((e.hitInfo = { label: "acid", pane: null, y: +e.position.y.toFixed(1), f: _C.O }),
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
      _C._() < 0.08 && _C.U("fizz"));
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
          frame: _C.O,
        }),
          (_C.dt += 1),
          _C.U("fizz"));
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

_C.Gt = _C.cl((_C.k0 ^ 24301) >>> 0);

_C.Gh = _C.cl((_C.k0 ^ 47633) >>> 0);

function cg() {
    const t = [];
    for (const e of _C.Wt) e.dissolved || t.push(e);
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
      _C.Gt() < 0.06 && _C.U("fizz"));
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
        f: _C.O,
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
      const i = _C.Wt.indexOf(t);
      i >= 0 && _C.Wt.splice(i, 1);
    } else if (t.item === "grenade") {
      t.fizzled = !0;
      const i = _C.On.indexOf(t);
      (i >= 0 && _C.On.splice(i, 1), (t.burstF = _C.O), (t.focusY = n));
    } else if (t.label === "shard" || _C.ul.includes(t)) {
      const i = _C.ul.indexOf(t);
      (i >= 0 && _C.ul.splice(i, 1), (_C.R.acidShards = (_C.R.acidShards || 0) + 1));
    } else {
      const i = _C.ha.indexOf(t);
      i >= 0 && _C.ha.splice(i, 1);
    }
    ((_C.R.dissolved = _C.R.dissolved || []).push({ kind: o, no: t.no, x: +e.toFixed(1), y: +n.toFixed(1), frame: _C.O }),
      (_C.dt += 1),
      _C.U("fizz"));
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

function yg(t) {
    const e = _C.Pr.find((n) => n.id === t);
    return e
      ? t === "laser"
        ? _C.Qn
          ? { ok: !1, why: "OWNED" }
          : _C.Q < e.price
            ? { ok: !1, why: "NOT ENOUGH MONEY" }
            : ((_C.Q -= e.price),
              (_C.Qn = !0),
              _C.Is(),
              _C.R.buys.push({ id: t, price: e.price, bank: _C.Q, left: 0 }),
              (_C.dt += 2),
              _C.U("coin"),
              { ok: !0 })
        : _C.si[t] <= 0
          ? { ok: !1, why: "SOLD OUT" }
          : _C.Q < e.price
            ? { ok: !1, why: "NOT ENOUGH MONEY" }
            : ((_C.Q -= e.price),
              _C.si[t]--,
              t === "ball" ? (_C.Kt++, _C.ci++) : (_C.Me.push(t), (_C.ae = t)),
              (_C.yt === "ending" || _C.yt === "over" || _C.yt === "wait") && ((_C.yt = "aim"), (_C.gn = null), _C._r(), (_C.rn = !1)),
              _C.R.buys.push({ id: t, price: e.price, bank: _C.Q, left: _C.si[t] }),
              (_C.dt += 2),
              _C.U("coin"),
              { ok: !0 })
      : { ok: !1, why: "NO ITEM" };
  }

function Ws() {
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
          const l = _C.yg(n.id);
          _C.Dr = { txt: l.ok ? "BOUGHT" : l.why, f: _C.O, ok: l.ok, id: n.id };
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

function or() {
    const t = [];
    if (_C.Ao || _C.L || _C.He || _C.K) return t;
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
    const e = _C.or();
    for (const n of e) {
      const l = n.tab ? Po.pad : Lt.pad;
      if (t.x >= n.x - l && t.x <= n.x + n.w + l && t.y >= n.y - l * 0.5 && t.y <= n.y + n.h + l * 0.5) return n;
    }
    return null;
  }

_C.bg = () => !_C.Ho && _C._a() === "glow";

function wg(t) {
    if (((_C.R.side = _C.R.side || []).push(t), t === "tabL")) {
      _C.Do = !_C.Do;
      return;
    }
    if (t === "tabR") {
      _C.Ho = !_C.Ho;
      return;
    }
    if (t === "cam") {
      ((_C.No = _C.No === "always" ? "never" : "always"), _C.No === "never" && ((_C.Wo = null), (_C.Cl = !1)));
      try {
        localStorage.setItem(_C.eh, _C.No);
      } catch {}
      return;
    }
    t === "shop"
      ? _C.Ws()
      : t === "pay" || t === "next"
        ? _C.Xc()
        : t === "restart"
          ? (_C.Kf(), _C.m2())
          : t === "gear"
            ? (_C.Kf(), _C.ac())
            : t === "music" && (_C.Kf(), _C.le(), (_C.K = { kind: "music", f: _C.O, prev: null }));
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
    _C.a.fillStyle = o;
    const f = Math.round((e - (s * l) / 2) * 2) / 2,
      u = Math.round((n - (c * l) / 2) * 2) / 2;
    for (let d = 0; d < c; d++) for (let h = 0; h < s; h++) i[d][h] === "X" && _C.a.fillRect(f + h * l, u + d * l, l, l);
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
      ((_C.a.globalAlpha = u),
      h || ((_C.a.fillStyle = "rgba(0,0,0,0.6)"), _C.a.fillRect(t, e + 2, n, l)),
      (_C.a.fillStyle = d[0]),
      _C.a.fillRect(t, e + h, n, l),
      (_C.a.fillStyle = "rgba(255,255,255,0.07)"),
      _C.a.fillRect(t + 1, e + h + 1, n - 2, 1),
      (_C.a.fillStyle = "rgba(255,255,255,0.05)"),
      _C.a.fillRect(t + 1, e + h + 1, n - 2, Math.floor(l / 2) - 1),
      (_C.a.fillStyle = "rgba(0,0,0,0.22)"),
      _C.a.fillRect(t + 1, e + h + l - 3, n - 2, 2),
      (_C.a.fillStyle = d[1]),
      _C.a.fillRect(t + 1, e + h, n - 2, 1),
      _C.a.fillRect(t + 1, e + h + l - 1, n - 2, 1),
      _C.a.fillRect(t, e + h + 1, 1, l - 2),
      _C.a.fillRect(t + n - 1, e + h + 1, 1, l - 2),
      c !== "off" &&
        ((_C.a.fillStyle = d[2]), (_C.a.globalAlpha = u * 0.55), _C.a.fillRect(t + 2, e + h + 1, Math.min(10, n / 4), 0.5)),
      (_C.a.globalAlpha = 1),
      s.icon)
    )
      (vg(s.icon, t + n / 2, e + h + l / 2 - (o ? 5 : 0), s.isc || 2, d[2]),
        o && _C.G(o, t + n / 2, e + h + l - 9, s.s || 1, d[2], u));
    else {
      const y = s.s || (l >= 34 ? 2 : 1.5);
      let x = "T";
      (o && _C.wt(o, 1, "T") > n - 6 && _C.wt(o, 1, "S") < _C.wt(o, 1, "T") && (x = "S"),
        _C.G(o, t + n / 2, e + h + l / 2 - 2.5 * y, y, d[2], u, x, n - 6));
    }
    return { x: t - f, y: e - f, w: n + 2 * f, h: l + 2 * f, act: i };
  }

_C.ep = () => 0.5 + 0.5 * Math.sin(performance.now() * 0.0048);

function jv(t, e) {
    const n = _C.ep(),
      l = 0.67 + 0.33 * n,
      o = e ? "90,240,110" : "255,214,90",
      i = e ? "170,255,170" : "255,230,140";
    ((_C.a.fillStyle = `rgba(${o},${(0.36 + 0.14 * n).toFixed(3)})`),
      _C.a.fillRect(t.x - l, t.y - l, t.w + 2 * l, t.h + 2 * l),
      (_C.a.fillStyle = `rgba(${i},${(0.52 + 0.17 * n).toFixed(3)})`),
      _C.a.fillRect(t.x - 0.7, t.y - 0.7, t.w + 1.4, t.h + 1.4));
  }

function $v(t) {
    const e = _C._a(),
      n = e === "off" || e === "hidden" ? "off" : "primary";
    (e === "glow" && jv(t, 1), _C.Xo(t.x, t.y, t.w, t.h, "", "pay", n, { pad: Lt.pad }));
    const l = n !== "off" && _C.$c(t.x, t.y, t.w, t.h, Lt.pad) ? 2 : 0,
      o = e === "glow" ? "rgb(225,255,215)" : _C.Jc[n][2],
      i = t.x + t.w / 2,
      c = _C.jl() ? "NONE" : _C.Rt(_C.Xt().debt),
      s = n === "off" ? o : _C.Pc,
      f = !_C.jl() && _C.wt(c, 2, "S") <= t.w - 8 + 0.05 ? 9 : 6.5,
      u = (t.h - (22 + f)) / 2 + t.y + l;
    (_C.G("PAY", i, u + 0.5, 1.5, o, 1),
      _C.G("DEBT", i, u + 11.5, 1.5, _C.Rs, 1),
      _C.Ir(c, i + (f === 9 ? 0.5 : 0), u + 22.5, _C.jl() ? 1.5 : 2, s, 1, "S", t.w - 8));
  }

function Jv() {
    if (_C.Ao || _C.L || _C.He || _C.K) return;
    const t = (s, f) => ((s += ((f ? 1 : 0) - s) * 0.35), Math.abs(s - (f ? 1 : 0)) < 0.01 ? (f ? 1 : 0) : s);
    ((_C.Bo = t(_C.Bo, _C.Do)), (_C.Ea = t(_C.Ea, _C.Ho)));
    const e = 4,
      n = _C.S - 4 - Lt.w,
      l = (1 - _C.Bo) * 60,
      o = (1 - _C.Ea) * 60,
      i = Po.y - Lt.gap - Lt.h,
      c = Po.y - 2 * (Lt.gap + Lt.h);
    if ((_C.a.save(), _C.a.beginPath(), _C.a.rect(0, 0, _C.S, Po.y - 2), _C.a.clip(), _C.Bo > 0.01)) {
      ((_C.a.globalAlpha = _C.Bo),
        _C.Xo(e, i + l, Lt.w, Lt.h, "", "restart", "normal", { pad: Lt.pad }),
        _C.Xo(e, c + l, Lt.w, Lt.h, "", "gear", "normal", { icon: "gear", pad: Lt.pad }));
      const s = c - Lt.gap - Lt.h;
      if ((_C.Xo(e, s + l, Lt.w, Lt.h, "", "music", "normal", { icon: "music", pad: Lt.pad }), _C.Ot.musicMute)) {
        _C.a.fillStyle = "rgb(240,120,110)";
        for (let f = 0; f < 14; f++) _C.a.fillRect(e + 15 + f, s + l + 27 - f * 1, 1.6, 1.6);
      }
      _C.w.musicBtn = { x: e, y: s + l, w: Lt.w, h: Lt.h, mute: !!_C.Ot.musicMute, vol: _C.Ot.music };
    }
    if (_C.Ea > 0.01) {
      _C.a.globalAlpha = _C.Ea;
      const s = Po.y - Lt.gap - d1;
      (_C.Xo(n, s - Lt.gap - Lt.h + o, Lt.w, Lt.h, "", "shop", "gold", { icon: "shop", pad: Lt.pad }),
        $v({ x: n, y: s + o, w: Lt.w, h: d1 }));
    }
    if (_C.Bo > 0.01) {
      const s = i + l,
        f = _C.$c(e, s, Lt.w, Lt.h, Lt.pad) ? 2 : 0,
        u = _C.Pn + "/" + _C.Pl,
        d = _C.Pn > 0 ? _C.Jc.normal[2] : "rgb(150,150,160)";
      _C.a.globalAlpha = _C.Bo;
      const h = 26,
        y = s + f + (Lt.h - 2 - h) / 2;
      vg("restart", e + Lt.w / 2, y + 8, 2, d);
      let x = 1;
      for (; x > 0.6 && _C.wt(u, x, "T") > Lt.w - 12;) x -= 0.05;
      (_C.G(u, e + Lt.w / 2, y + 21, x, d, _C.Bo, "T"),
        (_C.a.globalAlpha = 1),
        (_C.w.redoLbl = {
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
    (_C.a.restore(), (_C.a.globalAlpha = 1), _C.kg(_C.Do && _C.Bo >= 1 ? { x: e, y: c, w: Lt.w, h: Lt.h } : null));
    for (const s of _C.or()) {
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
        (_C.a.save(), _C.a.translate(k, v), _C.a.scale(1, s.h / s.w));
        const H = _C.a.createRadialGradient(0, 0, A * 0.9, 0, 0, T);
        (H.addColorStop(0, "rgba(255,160,50," + C.toFixed(3) + ")"),
          H.addColorStop(0.45, "rgba(255,140,30," + (C * 0.45).toFixed(3) + ")"),
          H.addColorStop(1, "rgba(255,130,20,0)"),
          (_C.a.fillStyle = H),
          _C.a.fillRect(-T, -T, 2 * T, 2 * T),
          _C.a.restore());
      }
      const y = _C.$c(s.x, s.y, s.w, s.h, Po.pad) ? 1 : 0;
      ((_C.a.fillStyle = "rgba(0,0,0,0.6)"),
        _C.a.fillRect(s.x, s.y + 2, s.w, s.h),
        (_C.a.fillStyle = d
          ? `rgb(${Math.round(210 + 20 * h)},${Math.round(103 + 13 * h)},20)`
          : y
            ? "rgb(60,50,28)"
            : u
              ? "rgb(58,48,26)"
              : "rgb(40,36,26)"),
        _C.a.fillRect(s.x, s.y + y, s.w, s.h),
        (_C.a.fillStyle = "rgba(255,255,255,0.07)"),
        _C.a.fillRect(s.x + 1, s.y + y + 1, s.w - 2, s.h / 2 - 1),
        (_C.a.fillStyle = "rgba(0,0,0,0.25)"),
        _C.a.fillRect(s.x + 1, s.y + y + s.h - 4, s.w - 2, 3));
      const x = d ? "rgb(255,214,150)" : "rgb(246,206,110)",
        g = d ? "rgb(255,255,235)" : "rgb(255,236,170)";
      ((_C.a.fillStyle = x),
        _C.a.fillRect(s.x, s.y + y, s.w, 1),
        _C.a.fillRect(s.x, s.y + y + s.h - 1, s.w, 1),
        _C.a.fillRect(s.x, s.y + y, 1, s.h),
        _C.a.fillRect(s.x + s.w - 1, s.y + y, 1, s.h),
        (_C.a.fillStyle = g));
      const b = s.x + s.w / 2,
        m = s.y + y + 11;
      for (let k = 0; k < 5; k++) {
        const v = 2 + k * 2,
          A = u ? m - 4 + k : m + 2 - k;
        _C.a.fillRect(b - v / 2, A, v, 1.2);
      }
      if (f) for (let k = 0; k < 3; k++) _C.a.fillRect(s.x + 9, s.y + y + 21 + k * 5, s.w - 18, 1.5);
      else _C.G("$", b, s.y + y + 21, 2, g, 1);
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
const D0 = {
      massX: 1.75,
      restitution: 0.32,
      friction: 0.6,
      frictionStatic: 0.8,
      frictionAir: 0.001,
      roll: 0.05,
      spinKeep: 0.86,
    };

function Zv() {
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

_C.We = "rgb(238,230,216)";

_C.L = _C.Ts.has("play") || _C.Ts.has("dev") ? null : "main";
_C.w = {};
_C.Yr = null;
_C.xi = null;

const tk = {
      Y: "1000110001010100010000100",
      O: "0111010001100011000110001",
      U: "1000110001100011000110001",
      D: "1111010001100011000110001",
      R: "1111010001100011111010100",
      P: "1111010001100011111010000",
      E: "1111110000100001111010000",
      T: "1111100100001000010000100",
      H: "1000110001100011111110001",
      B: "1111010001100011111010001",
      A: "0111010001100011111110001",
      L: "1000010000100001000010000",
      X: "1000110001010100010001010",
      2: "0111010001000010001000100",
    },
    ek = {
      Y: "0010000100",
      O: "1000101110",
      U: "1000101110",
      D: "1000111110",
      R: "1001010001",
      P: "1000010000",
      E: "1000011111",
      T: "0010000100",
      H: "1000110001",
      B: "1000111110",
      A: "1000110001",
      L: "1000011111",
      X: "1000110001",
      2: "0100011111",
    },
    Mg = (t, e, n) => (tk[t] + ek[t])[e * 5 + n] === "1";

function p1(t, e, n, l, o, i, c, s) {
    l = Math.max(1, Math.round(l * 2) / 2);
    const f = t.length * 6 * l - l,
      u = Math.round(e - f / 2),
      d = 0.5,
      h = [
        [-d, 0],
        [d, 0],
        [0, -d],
        [0, d],
        [-d, -d],
        [d, -d],
        [-d, d],
        [d, d],
        [0, d * 2],
      ];
    for (const [y, x] of h)
      for (let g = 0; g < t.length; g++)
        for (let b = 0; b < 7; b++)
          for (let m = 0; m < 5; m++)
            Mg(t[g], b, m) && ((_C.a.fillStyle = "#000"), _C.a.fillRect(u + (g * 6 + m) * l + y, n + b * l + x, l, l));
    for (let y = 0; y < t.length; y++)
      for (let x = 0; x < 7; x++)
        for (let g = 0; g < 5; g++) {
          if (!Mg(t[y], x, g)) continue;
          const b = u + (y * 6 + g) * l,
            m = n + x * l,
            k = y * 6 + g + x;
          ((_C.a.fillStyle = s != null && k >= s && k < s + 2 ? "rgb(255,255,250)" : x < 2 ? c : x > 4 ? i : o),
            _C.a.fillRect(b, m, l, l));
        }
    return { x: u, y: n, w: f, h: 7 * l };
  }

_C.Oo = [
    { id: "light", name: "LIGHT" },
    {
      id: "brown",
      name: "BROWN",
      ramp: [
        [34, 18, 14],
        [74, 42, 27],
        [116, 72, 46],
        [166, 112, 78],
      ],
    },
    {
      id: "yellow",
      name: "YELLOW",
      ramp: [
        [104, 66, 22],
        [186, 136, 40],
        [238, 198, 68],
        [255, 236, 140],
      ],
    },
  ];

_C.xl = "light";

try {
    const t = localStorage.getItem(_C.F5);
    _C.Oo.some((e) => e.id === t) && (_C.xl = t);
  } catch {}

const lp = [
    ["SPR", "handAcid"],
    ["SPR", "handHeavy"],
    ["SPR", "handFeather"],
    ["IMG", "hand_held"],
    ["IMG", "hand_open"],
    ["IMG", "hand_open1"],
    ["IMG", "hand_open2"],
    ["SPR", "handGrenadeArt"],
    ["SPR", "handGrenade"],
  ];

_C.Ga = null;

_C.H0 = {};

function nk(t, e) {
    const n = document.createElement("canvas");
    ((n.width = t.width), (n.height = t.height));
    const l = n.getContext("2d");
    l.drawImage(t, 0, 0);
    const o = l.getImageData(0, 0, n.width, n.height),
      i = o.data,
      c = 28,
      s = 184.4;
    for (let f = 0; f < i.length; f += 4) {
      if (i[f + 3] === 0) continue;
      const u = i[f],
        d = i[f + 1],
        h = i[f + 2],
        y = Math.max(u, d, h),
        x = Math.min(u, d, h);
      if (y < 41 || (y - x) / y < 0.1) continue;
      let b =
        y === x
          ? 0
          : y === u
            ? ((d - h) / (y - x)) * 60
            : y === d
              ? (2 + (h - u) / (y - x)) * 60
              : (4 + (u - d) / (y - x)) * 60;
      if ((b < 0 && (b += 360), !(b >= 325 || b < 25))) continue;
      let m = _C.at((0.299 * u + 0.587 * d + 0.114 * h - c) / (s - c), 0, 1) * (e.length - 1);
      const k = Math.min(e.length - 2, m | 0),
        v = m - k;
      for (let A = 0; A < 3; A++) i[f + A] = Math.round(e[k][A] * (1 - v) + e[k + 1][A] * v);
    }
    return (l.putImageData(o, 0, 0), n);
  }

function B0(t) {
    (_C.Oo.some((n) => n.id === t) || (t = "light"), (_C.xl = t));
    try {
      localStorage.setItem(_C.F5, t);
    } catch {}
    if (!_C.Ga) {
      _C.Ga = {};
      for (const [n, l] of lp) _C.Ga[l] = (n === "IMG" ? _C.j : _C.fe)[l];
    }
    const e = _C.Oo.find((n) => n.id === t);
    if (e.ramp && !_C.H0[t]) {
      _C.H0[t] = {};
      for (const [, n] of lp) _C.Ga[n] && (_C.H0[t][n] = nk(_C.Ga[n], e.ramp));
    }
    for (const [n, l] of lp) {
      const o = e.ramp ? _C.H0[t][l] : _C.Ga[l];
      o !== void 0 && ((n === "IMG" ? _C.j : _C.fe)[l] = o);
    }
  }

_C.Gr = 10;
_C.Va = 1e3;
_C._s = _C.Oe + "v51.packBank";
_C.x2 = _C.Oe + "v51.packHeld";
_C.y1 = _C.Oe + "v64.packCol";
_C.g2 = _C.Oe + "v51.packOpened";
_C.N0 = [0.65, 0.25, 0.085, 0.015];
_C.ap = 4;
_C.Ka = [
      { id: 1, name: "LEFTOVERS", r: 0, album: "holidays-folklore", flavor: "", number: "001", needsUpdate: false },
      { id: 2, name: "EXPIRED COUPON", r: 0, album: "holidays-folklore", flavor: "", number: "002", needsUpdate: true },
      { id: 3, name: "OFFICE CAKE", r: 0, album: "holidays-folklore", flavor: "", number: "003", needsUpdate: true },
      {
        id: 4,
        name: "BROKEN RESOLUTION",
        r: 0,
        album: "holidays-folklore",
        flavor: "",
        number: "004",
        needsUpdate: true,
      },
      { id: 5, name: "EASTER BUNNY", r: 1, album: "holidays-folklore", flavor: "", number: "005", needsUpdate: true },
      { id: 6, name: "LOCH NESS", r: 1, album: "holidays-folklore", flavor: "", number: "006", needsUpdate: true },
      {
        id: 7,
        name: "THE GREEN ASSHOLE",
        r: 2,
        album: "holidays-folklore",
        flavor: "",
        number: "007",
        needsUpdate: true,
      },
      { id: 8, name: "DRACULA", r: 2, album: "holidays-folklore", flavor: "", number: "008", needsUpdate: true },
      { id: 9, name: "BIGFOOT", r: 2, album: "holidays-folklore", flavor: "", number: "009", needsUpdate: true },
      { id: 10, name: "SANTA CLAUS", r: 3, album: "holidays-folklore", flavor: "", number: "010", needsUpdate: true },
      { id: 11, name: "RED SHIRT", r: 0, album: "cartoons-movies", flavor: "", number: "011", needsUpdate: false },
      { id: 12, name: "PLOT HOLE", r: 0, album: "cartoons-movies", flavor: "", number: "012", needsUpdate: false },
      {
        id: 13,
        name: "CONTINUITY ERROR",
        r: 0,
        album: "cartoons-movies",
        flavor: "",
        number: "013",
        needsUpdate: false,
      },
      {
        id: 14,
        name: "BACKGROUND EXTRA",
        r: 0,
        album: "cartoons-movies",
        flavor: "",
        number: "014",
        needsUpdate: false,
      },
      { id: 15, name: "ATLANTA JONES", r: 1, album: "cartoons-movies", flavor: "", number: "015", needsUpdate: false },
      { id: 16, name: "KING MONKEY", r: 1, album: "cartoons-movies", flavor: "", number: "016", needsUpdate: false },
      { id: 17, name: "IGGY", r: 2, album: "cartoons-movies", flavor: "", number: "017", needsUpdate: false },
      { id: 18, name: "JIM BONDAGE", r: 2, album: "cartoons-movies", flavor: "", number: "018", needsUpdate: false },
      { id: 19, name: "SUGAR DADDY", r: 2, album: "cartoons-movies", flavor: "", number: "019", needsUpdate: false },
      { id: 20, name: "JACK SKELLY", r: 3, album: "cartoons-movies", flavor: "", number: "020", needsUpdate: false },
      { id: 21, name: "STRIP MALL", r: 0, album: "landmarks", flavor: "", number: "021", needsUpdate: true },
      { id: 22, name: "TRAFFIC CONE", r: 0, album: "landmarks", flavor: "", number: "022", needsUpdate: false },
      { id: 23, name: "POTHOLE", r: 0, album: "landmarks", flavor: "", number: "023", needsUpdate: false },
      { id: 24, name: "BROKEN DOWN CAR", r: 0, album: "landmarks", flavor: "", number: "024", needsUpdate: false },
      { id: 25, name: "TAJ MAHAL", r: 1, album: "landmarks", flavor: "", number: "025", needsUpdate: false },
      { id: 26, name: "GREAT WALL", r: 1, album: "landmarks", flavor: "", number: "026", needsUpdate: false },
      { id: 27, name: "TWIN TOWERS", r: 1, album: "landmarks", flavor: "", number: "027", needsUpdate: false },
      { id: 28, name: "KING TUT", r: 2, album: "landmarks", flavor: "", number: "028", needsUpdate: false },
      { id: 29, name: "EIFFEL TOWER", r: 2, album: "landmarks", flavor: "", number: "029", needsUpdate: false },
      { id: 30, name: "BOLLYWOOD", r: 2, album: "landmarks", flavor: "", number: "030", needsUpdate: false },
      { id: 31, name: "THE PYRAMIDS", r: 3, album: "landmarks", flavor: "", number: "031", needsUpdate: true },
      { id: 32, name: "DMV TICKET", r: 0, album: "celebrities-memes", flavor: "", number: "032", needsUpdate: true },
      { id: 33, name: "INFLUENCER", r: 0, album: "celebrities-memes", flavor: "", number: "033", needsUpdate: false },
      {
        id: 34,
        name: "PARKING TICKET",
        r: 0,
        album: "celebrities-memes",
        flavor: "",
        number: "034",
        needsUpdate: false,
      },
      { id: 35, name: "HOMELESS", r: 0, album: "celebrities-memes", flavor: "", number: "035", needsUpdate: false },
      { id: 36, name: "CHEF TANTRUM", r: 1, album: "celebrities-memes", flavor: "", number: "036", needsUpdate: false },
      { id: 37, name: "THE GENERAL", r: 1, album: "celebrities-memes", flavor: "", number: "037", needsUpdate: false },
      { id: 38, name: "DRANK MAN", r: 1, album: "celebrities-memes", flavor: "", number: "038", needsUpdate: false },
      { id: 39, name: "HIPS", r: 2, album: "celebrities-memes", flavor: "", number: "039", needsUpdate: false },
      { id: 40, name: "CLEOPATRA", r: 2, album: "celebrities-memes", flavor: "", number: "040", needsUpdate: false },
      { id: 41, name: "MONA LISA", r: 3, album: "celebrities-memes", flavor: "", number: "041", needsUpdate: false },
      {
        id: 42,
        name: "LAWN CROP CIRCLE",
        r: 0,
        album: "aliens-conspiracies",
        flavor: "",
        number: "042",
        needsUpdate: true,
      },
      {
        id: 43,
        name: "CONSPIRACY BOARD",
        r: 0,
        album: "aliens-conspiracies",
        flavor: "",
        number: "043",
        needsUpdate: true,
      },
      {
        id: 44,
        name: "WEATHER BALLOON",
        r: 0,
        album: "aliens-conspiracies",
        flavor: "",
        number: "044",
        needsUpdate: true,
      },
      {
        id: 45,
        name: "TIN FOIL HAT",
        r: 0,
        album: "aliens-conspiracies",
        flavor: "",
        number: "045",
        needsUpdate: true,
      },
      { id: 46, name: "AREA 51", r: 1, album: "aliens-conspiracies", flavor: "", number: "046", needsUpdate: true },
      { id: 47, name: "ROSWELL", r: 1, album: "aliens-conspiracies", flavor: "", number: "047", needsUpdate: true },
      { id: 48, name: "THE SAUCER", r: 1, album: "aliens-conspiracies", flavor: "", number: "048", needsUpdate: true },
      { id: 49, name: "THE GREYS", r: 2, album: "aliens-conspiracies", flavor: "", number: "049", needsUpdate: true },
      {
        id: 50,
        name: "MEN IN SUITS",
        r: 2,
        album: "aliens-conspiracies",
        flavor: "",
        number: "050",
        needsUpdate: true,
      },
    ];
_C.x1 = [
      { id: "holidays-folklore", name: "Holidays & Folklore", cards: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] },
      { id: "cartoons-movies", name: "Cartoons & Movies", cards: [11, 12, 13, 14, 15, 16, 17, 18, 19, 20] },
      { id: "landmarks", name: "Landmarks", cards: [21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31] },
      { id: "celebrities-memes", name: "Celebrities & Memes", cards: [32, 33, 34, 35, 36, 37, 38, 39, 40, 41] },
      { id: "aliens-conspiracies", name: "Aliens & Conspiracies", cards: [42, 43, 44, 45, 46, 47, 48, 49, 50] },
    ];
_C.Ag = {
      1: "./assets/img_075.webp",
      2: "./assets/img_076.webp",
      3: "./assets/img_077.webp",
      4: "./assets/img_078.webp",
      5: "./assets/img_079.webp",
      6: "./assets/img_080.webp",
      7: "./assets/img_081.webp",
      8: "./assets/img_082.webp",
      9: "./assets/img_083.webp",
      10: "./assets/img_084_10.webp",
      11: "./assets/img_085_11.webp",
      12: "./assets/img_086_12.webp",
      13: "./assets/img_087_13.webp",
      14: "./assets/img_088_14.webp",
      15: "./assets/img_089_15.webp",
      16: "./assets/img_090_16.webp",
      17: "./assets/img_091_17.webp",
      18: "./assets/img_092_18.webp",
      19: "./assets/img_093_19.webp",
      20: "./assets/img_094_20.webp",
      21: "./assets/img_095_21.webp",
      22: "./assets/img_096_22.webp",
      23: "./assets/img_097_23.webp",
      24: "./assets/img_098_24.webp",
      25: "./assets/img_099_25.webp",
      26: "./assets/img_100_26.webp",
      27: "./assets/img_101_27.webp",
      28: "./assets/img_102_28.webp",
      29: "./assets/img_103_29.webp",
      30: "./assets/img_104_30.webp",
      31: "./assets/img_105_31.webp",
      32: "./assets/img_106_32.webp",
      33: "./assets/img_107_33.webp",
      34: "./assets/img_108_34.webp",
      35: "./assets/img_109_35.webp",
      36: "./assets/img_110_36.webp",
      37: "./assets/img_111_37.webp",
      38: "./assets/img_112_38.webp",
      39: "./assets/img_113_39.webp",
      40: "./assets/img_114_40.webp",
      41: "./assets/img_115_41.webp",
      42: "./assets/img_116_42.webp",
      43: "./assets/img_117_43.webp",
      44: "./assets/img_118_44.webp",
      45: "./assets/img_119_45.webp",
      46: "./assets/img_120_46.webp",
      47: "./assets/img_121_47.webp",
      48: "./assets/img_122_48.webp",
      49: "./assets/img_123_49.webp",
      50: "./assets/img_124_50.webp",
    };
const KT = 2 / 3;
_C.Tg = 40;
_C.Ys = new Map();

_C.Rg = 0;

function g1(t) {
    let e = _C.Ys.get(t);
    if (e) return (_C.Ys.delete(t), _C.Ys.set(t, e), e);
    const n = _C.Ag[t];
    return n
      ? ((e = new Image()),
        (e.src = n),
        _C.Rg++,
        _C.Ys.set(t, e),
        (window.__perfCards || (window.__perfCards = [])).push(e),
        _C.Ys.size > _C.Tg && _C.Ys.delete(_C.Ys.keys().next().value),
        e)
      : null;
  }

_C.ht = _C.Va;
_C._e = 0;
_C.hn = [];
_C.ye = null;
_C.ga = null;
_C.lr = 0;
_C.W0 = null;
_C.m1 = null;
_C.Il = null;
_C.Ut = null;

try {
    const t = localStorage.getItem(_C._s);
    (t != null && isFinite(+t) ? (_C.ht = +t) : ((_C.ht = _C.Va), localStorage.setItem(_C._s, String(_C.Va))),
      (_C._e = Math.max(0, +localStorage.getItem(_C.x2) || 0)),
      (_C.hn = JSON.parse(localStorage.getItem(_C.y1) || "[]")),
      Array.isArray(_C.hn) || (_C.hn = []),
      (_C.hn = _C.hn.filter((e) => e && e.id != null)),
      (_C.lr = Math.max(0, +localStorage.getItem(_C.g2) || 0)));
  } catch {
    ((_C.ht = _C.Va), (_C._e = 0), (_C.hn = []), (_C.lr = 0));
  }

const Eg = _C.Oe + "v109.cardSet";
_C.ip = _C.Oe + "v109.legacyCards";

_C.b1 = { mapped: 0, deleted: [], ran: !1 };

(function () {
    try {
      const t = new Map(_C.Ka.map((o) => [String(o.name).toUpperCase(), o])),
        e = localStorage.getItem(Eg) !== "s1",
        n = [];
      for (const o of _C.hn)
        if (o)
          if (e) {
            const i = t.get(String(o.name || "").toUpperCase());
            i
              ? (n.push({ id: i.id, name: i.name, r: i.r, album: i.album, holo: !!o.holo }), _C.b1.mapped++)
              : _C.b1.deleted.push(o.name || "?");
          } else _C.Ka.some((i) => i.id === o.id) ? n.push(o) : _C.b1.deleted.push(o.name || "?");
      _C.b1.ran = e;
      const l = n.length !== _C.hn.length;
      ((_C.hn = n),
        localStorage.getItem(_C.ip) != null && localStorage.removeItem(_C.ip),
        (e || l) && (localStorage.setItem(Eg, "s1"), localStorage.setItem(_C.y1, JSON.stringify(_C.hn.slice(-240)))));
    } catch {}
  })();

const Pg = _C.Oe + "v96.worthBump";

try {
    localStorage.getItem(Pg) ||
      (_C.ht < _C.Va && (_C.ht = _C.Va), localStorage.setItem(Pg, "1"), localStorage.setItem(_C._s, String(_C.ht)));
  } catch {}

if (!1)
    try {
      _C.ht < 1e3 && ((_C.ht = 1e3), localStorage.setItem(_C._s, String(_C.ht)));
    } catch {}

let _eeTimer = null;

function _eeFlush() {
    if (_eeTimer) {
      clearTimeout(_eeTimer);
      _eeTimer = null;
    }
    try {
      (localStorage.setItem(_C._s, String(_C.ht)),
        localStorage.setItem(_C.x2, String(_C._e)),
        localStorage.setItem(_C.y1, JSON.stringify(_C.hn.slice(-2000))),
        localStorage.setItem(_C.g2, String(_C.lr)),
        typeof _C.v122SaveCol === "function" && _C.v122SaveCol());
    } catch {}
  }

function Ee() {
    if (_eeTimer) return;
    _eeTimer = setTimeout(_eeFlush, 180);
  }

try {
    window.addEventListener("pagehide", _eeFlush);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) _eeFlush();
    });
  } catch {}

_C.ok = {
    bands: [
      { lo: 1, hi: 9, cost: 5 },
      { lo: 11, hi: 19, cost: 7 },
      { lo: 21, hi: 29, cost: 9 },
    ],
    bosses: [
      { lvl: 10, cost: 25 },
      { lvl: 20, cost: 30 },
    ],
    bandStep: 2,
    bossStep: 5,
    bossEvery: 10,
    firstBoss: 10,
  };

function lk(t) {
    return _C.Au;
  }

function ak() {
    return _C.Pn > 0;
  }

function ma() {
    const t = ak(),
      e = t ? 0 : _C.Au,
      n = t || _C.ht >= e;
    return {
      free: t,
      cost: e,
      can: n,
      need: t ? 0 : Math.max(0, e - _C.ht),
      left: _C.Pn,
      max: _C.Pl,
      boss: !!(_C.B && _C.B.boss),
      lv: _C.lt + 1,
    };
  }

function rp(t) {
    return (
      (t = t || _C.ma()),
      t.free ? "REDO " + t.left + "/" + t.max : t.can ? "REDO " + _C.vn(t.cost) : "NEED " + _C.vn(t.cost)
    );
  }

function sp() {
    return "REDOS " + _C.Pn + "/" + _C.Pl;
  }

function Og(t, e, n, l) {
    const o = "YOUR WORTH",
      i = " " + _C.vn(_C.ht),
      c = Math.min(n, 1.5),
      s = _C.wt(o, c, "S") + _C.wt(i, n, "T"),
      f = t - s / 2;
    (_C.an(o, f, e + (n > c ? 3 : 0), c, _C.tt, l, "S"), _C.an(i, f + _C.wt(o, c, "S"), e, n, _C.Bn, l, "T"));
  }

function ik() {
    _C.lt >= 2 && (_C.B = _C.Ro(_C.lt, !1));
    const t = _C.Q;
    return ((_C.Q = _C.li), (_C.Qn = _C.di), _C.Is(), (_C.Ce[_C.lt] = _C.w0()[_C.lt]), (_C.K = null), (_C.gn = null), _C.Kl(), _C.da(), _C.oi(), t);
  }

function Vr() {
    const t = _C.ma();
    if (!t.can) return !1;
    t.free ? _C.Pn-- : ((_C.ht -= t.cost), _C.Ee());
    const e = ik();
    return (
      _C.oi(),
      (_C.kn = { txt: t.free ? "REDO " + _C.Pn + "/" + _C.Pl : "REDO " + _C.vn(t.cost), f: _C.O, t: performance.now() }),
      (_C.R.redo = _C.R.redo || []).push({ level: t.lv, free: t.free, cost: t.cost, left: _C.Pn, from: e, to: _C.Q, worth: _C.ht }),
      !0
    );
  }

function m2() {
    _C.L || _C.nr("restart");
  }

function b2() {
    if (_C.kr && _C.Se) {
      _C.pw();
      return;
    }
    if (_C.Se && _C.Xe != null) {
      ((_C.Pn = _C.Pl), (_C.K = null), (_C.gn = null), _C.Ii(0));
      return;
    }
    if (_C.Se && _C.te != null) {
      ((_C.Pn = _C.Pl), (_C.K = null), (_C.gn = null), _C.$o(0));
      return;
    }
    (_C.Kl(), (_C.gn = null), _C.r1());
  }

function rk() {
    const t = _C.lt + 1;
    if (((_C.K = null), (_C.gn = null), _C.kr && _C.Se)) {
      _C.pw();
      return;
    }
    if (_C.Se && (_C.Xe != null || _C.te != null)) {
      _C.b2();
      return;
    }
    (_C.r1(),
      (_C.kn = { txt: "LEVEL " + (_C.Ke + 1), f: _C.O, t: performance.now() }),
      (_C.R.checkRestart = _C.R.checkRestart || []).push({ from: t, to: _C.Ke + 1, bank: _C.Q, redoLeft: _C.Pn }));
  }

const Cg = "./assets/vid_001_pack_bg.mp4";
_C.sk = 4;

_C.yo = null;
_C.Ll = "none";
_C.Fg = 0;

function w2() {
    if (!(_C.yo || _C.Ll === "failed" || !Cg))
      try {
        const n =
            Cg.startsWith("./") || Cg.startsWith("data:")
              ? Cg
              : (() => {
                  const t = atob(Cg),
                    e = new Uint8Array(t.length);
                  for (let o = 0; o < t.length; o++) e[o] = t.charCodeAt(o);
                  return URL.createObjectURL(new Blob([e], { type: "video/mp4" }));
                })(),
          l = document.createElement("video");
        ((l.muted = !0),
          (l.defaultMuted = !0),
          (l.playsInline = !0),
          l.setAttribute("playsinline", ""),
          l.setAttribute("webkit-playsinline", ""),
          (l.preload = "auto"),
          (l.loop = !1),
          (l.style.cssText = "position:fixed;left:-9999px;top:0;width:2px;height:2px;opacity:0;pointer-events:none"),
          l.addEventListener("error", () => {
            _C.Ll = "failed";
          }),
          l.addEventListener("loadeddata", () => {
            _C.Ll === "loading" && (_C.Ll = "ready");
          }),
          (_C.Ll = "loading"),
          (_C.yo = l),
          _C.Fg++,
          document.body.appendChild(l),
          (l.src = n),
          l.load());
      } catch {
        ((_C.Ll = "failed"), (_C.yo = null));
      }
  }

function _0() {
    try {
      _C.yo && _C.yo.pause();
    } catch {}
  }

function Ig() {
    const t = _C.ye;
    (_C._0(),
      !(!t || t.phase !== "clip") &&
        ((t.clip = !1),
        (t.phase = "sealed"),
        (t.taps = 0),
        (t.t0 = _C.Ua()),
        (_C.R.packs = _C.R.packs || []).push("clip fallback")));
  }

function Lg(t) {
    const e = _C.ye;
    !e ||
      e.phase !== "clip" ||
      ((e.skipped = !!t),
      (e.burstMs = t ? 350 : 600),
      _C.hp(),
      t && _C._0(),
      (_C.R.packs = _C.R.packs || []).push(t ? "clip skip" : "clip split"));
  }

function cp(t) {
    const e = _C.yo;
    if (!e || e.readyState < 2 || !e.videoWidth) return !1;
    const n = _C.X,
      l = (n * e.videoWidth) / e.videoHeight;
    return (
      _C.a.save(),
      (_C.a.globalAlpha = t),
      (_C.a.imageSmoothingEnabled = !0),
      _C.a.drawImage(e, (_C.S - l) / 2, 0, l, n),
      _C.a.restore(),
      !0
    );
  }

_C.Gs = ["COMMON", "RARE", "EPIC", "LEGENDARY"];
_C.v2 = {
      COMMON: "rgb(180,186,194)",
      RARE: "rgb(80,160,255)",
      EPIC: "rgb(186,110,255)",
      LEGENDARY: "rgb(255,200,70)",
    };

function Ua() {
    return _C.W0 ?? performance.now();
  }

function Dg(t) {
    return (
      (t = t | 0),
      () => {
        t = (t + 1831565813) | 0;
        let e = Math.imul(t ^ (t >>> 15), 1 | t);
        return ((e = (e + Math.imul(e ^ (e >>> 7), 61 | e)) ^ e), ((e ^ (e >>> 14)) >>> 0) / 4294967296);
      }
    );
  }

function Kr(t) {
    return _C.Ka.find((e) => e.id === t) || null;
  }

function ck(t) {
    const e = t();
    let n = 0;
    for (let l = 0; l < _C.N0.length; l++) if (((n += _C.N0[l]), e < n)) return l;
    return _C.N0.length - 1;
  }

function Qc(t) {
    let e = ck(t),
      n = _C.Ka.filter((o) => o.r === e);
    n.length || ((e = 0), (n = _C.Ka.filter((o) => o.r === 0)));
    const l = n[(t() * n.length) | 0];
    return {
      id: l.id,
      name: l.name,
      r: e,
      album: l.album,
      flavor: l.flavor,
      holo: !1,
      seed: (t() * 1e9) | 0,
      face: 0,
      flip: 0,
    };
  }

function fp() {
    const t = Dg((Math.random() * 1e9) | 0);
    let e = _C.m1 ? _C.m1.map((o) => ({ ...o, face: 0, flip: 0, holo: !!o.holo })) : [Qc(t), Qc(t), Qc(t)];
    _C.m1 = null;
    const n = e[0].r >= e[1].r && e[0].r >= e[2].r ? 0 : e[1].r >= e[2].r ? 1 : 2;
    if (n !== 1) {
      const o = e[1];
      ((e[1] = e[n]), (e[n] = o));
    }
    const l = _C.lr === 0;
    return (
      e.forEach((o, i) => {
        (((l && i === 1) || (!l && t() < (i === 1 ? 0.12 : 0.03))) && (o.holo = !0), (o.face = 0), (o.flip = 0));
      }),
      e
    );
  }

function w1() {
    const t = new Set();
    for (const e of _C.hn) e && e.id != null && t.add(e.id);
    return t;
  }

function up() {
    return _C.w1().size;
  }

function Hg(t) {
    let e = 0;
    for (const n of _C.hn) n && n.id === t && e++;
    return e;
  }

function fk(t) {
    return _C.hn.some((e) => e && e.id === t && e.holo);
  }

function Bg() {
    const t = new Map();
    for (const e of _C.hn) {
      if (!(e && e.holo)) continue;
      const n = t.get(e.id) || { id: e.id, n: 0, name: e.name, r: e.r, src: _C.Kr(e.id) };
      (n.n++, t.set(e.id, n));
    }
    return [...t.values()];
  }

function uk(t) {
    const e = _C.w1();
    let n = 0;
    for (const l of t.cards) e.has(l) && n++;
    return { n, total: t.cards.length };
  }

function Ng() {
    return _C.ht < _C.Gr
      ? ((_C.ga = { txt: "NEED " + _C.vn(_C.Gr - _C.ht), f: performance.now() }), (_C.dt += 1), _C.U("thunk", 0.5), !1)
      : ((_C.ht -= _C.Gr),
        _C._e++,
        _C.Ee(),
        (_C.ga = { txt: "PACK BOUGHT", f: performance.now() }),
        (_C.dt += 2),
        _C.U("coin"),
        (_C.R.packs = _C.R.packs || []).push("buy"),
        !0);
  }

function Wg() {
    if (_C._e <= 0) return ((_C.ga = { txt: "BUY A PACK FIRST", f: performance.now() }), _C.U("thunk", 0.5), !1);
    _C._e--;
    const t = _C.fp();
    return (
      _C.Ee(),
      t.forEach((e) => _C.g1(e.id)),
      (_C.ye = {
        phase: "sealed",
        taps: 0,
        need: _C.ap,
        t0: _C.Ua(),
        cards: t,
        fx: [],
        added: !1,
        burstAt: null,
        dealAt: null,
        msg: null,
      }),
      (_C.Ut = null),
      (_C.L = "packOpen"),
      _C.le(),
      (_C.dt += 1),
      _C.U("tink", 0.6),
      (_C.R.packs = _C.R.packs || []).push("open"),
      _C.w2(),
      (_C.ye.phase = "wait"),
      !0
    );
  }

function dk() {
    const t = _C.ye;
    if (!t || t.phase !== "wait") return !1;
    const e = _C.yo;
    if (e && _C.Ll !== "failed" && !e.error && e.readyState >= 2)
      try {
        e.currentTime = 0;
        const n = e.play();
        return (
          n &&
            n.catch &&
            n.catch(() => {
              ((_C.Ll = "failed"), _C.ye === t && t.phase === "clip" && _C.Ig());
            }),
          Object.assign(t, { phase: "clip", clip: !0, clipWall: performance.now(), snd3: !1, snd35: !1, skipped: !1 }),
          (_C.dt += 1),
          _C.U("thunk", 0.5),
          !0
        );
      } catch {
        _C.Ll = "failed";
      }
    return (
      (t.phase = "sealed"),
      (t.taps = 0),
      (t.t0 = _C.Ua()),
      (_C.dt += 1),
      _C.U("thunk", 0.5),
      (_C.R.packs = _C.R.packs || []).push("tap old opening"),
      !0
    );
  }

function _g() {
    !_C.ye ||
      _C.ye.added ||
      _C.ye.lab ||
      (_C.lr++,
      _C.ye.cards.forEach((t) => _C.hn.push({ id: t.id, name: t.name, r: t.r, album: t.album, holo: !!t.holo })),
      (_C.ye.added = !0),
      _C.Ee());
  }

function Yg() {
    _C._0();
    const t = _C.ye && _C.ye.lab;
    (_C.ye && !_C.ye.added && (_C._e++, _C.Ee()), (_C.ye = null), (_C.Ut = null), (_C.L = t ? "packLab" : "pack"));
  }

_C.Ie = { page: 0, picks: [], per: 15 };

function qc() {
    const t = [];
    for (const e of _C.Ka)
      (t.push({ id: e.id, name: e.name, r: e.r, album: e.album, flavor: e.flavor, holo: !1, src: e }),
        t.push({ id: e.id, name: e.name, r: e.r, album: e.album, flavor: e.flavor, holo: !0, src: e }));
    return t;
  }

function v1(t) {
    return t ? _C.Ie.picks.findIndex((e) => e.id === t.id && !!e.holo == !!t.holo) : -1;
  }

function Gg(t) {
    if (!t || t.id == null) return !1;
    const e = _C.v1(t);
    if (e >= 0) return (_C.Ie.picks.splice(e, 1), !1);
    _C.Ie.picks.length >= 3 && _C.Ie.picks.shift();
    const n = _C.Kr(t.id) || t;
    return (
      _C.Ie.picks.push({ id: n.id, name: n.name, r: n.r, album: n.album, flavor: n.flavor || t.flavor, holo: !!t.holo }),
      !0
    );
  }

function Vg(t) {
    const e = (l) => {
        const o = _C.Kr(l.id) || l;
        return {
          id: o.id,
          name: o.name,
          r: o.r,
          album: o.album,
          flavor: o.flavor,
          holo: !!l.holo,
          seed: (Math.random() * 1e9) | 0,
          face: 0,
          flip: 0,
        };
      },
      n = t.map(e);
    return n.length <= 0
      ? null
      : n.length === 1
        ? [e(t[0]), e(t[0]), e(t[0])]
        : n.length === 2
          ? [n[0], n[1], e(t[0])]
          : n.slice(0, 3);
  }

function Kg(t) {
    t = t || (_C.Ie.picks.length ? _C.Ie.picks.slice() : null);
    let e;
    if (t && t.length) e = _C.Vg(t);
    else {
      const n = Dg((Math.random() * 1e9) | 0);
      e = [Qc(n), Qc(n), Qc(n)];
      const l = e[0].r >= e[1].r && e[0].r >= e[2].r ? 0 : e[1].r >= e[2].r ? 1 : 2;
      if (l !== 1) {
        const o = e[1];
        ((e[1] = e[l]), (e[l] = o));
      }
      e.forEach((o, i) => {
        (n() < (i === 1 ? 0.12 : 0.03) && (o.holo = !0), (o.face = 0), (o.flip = 0));
      });
    }
    return (
      (_C.ye = {
        phase: "sealed",
        taps: 0,
        need: _C.ap,
        t0: _C.Ua(),
        cards: e,
        fx: [],
        added: !0,
        burstAt: null,
        dealAt: null,
        msg: null,
        lab: !0,
      }),
      _C.w2(),
      (_C.ye.phase = "wait"),
      (_C.Ut = null),
      (_C.L = "packOpen"),
      _C.le(),
      (_C.dt += 1),
      _C.U("tink", 0.6),
      e
    );
  }

function dp() {
    ((_C.K = null),
      (_C.L = "packLab"),
      (_C.Ie.page = _C.Ie.page || 0),
      (_C.Ie.picks = _C.Ie.picks || []),
      (_C.Ut = null),
      (_C.ye = null),
      (_C.R.menu = _C.R.menu || []).push("dev pack lab"));
  }

function Ug() {
    ((_C.Ut = null), _C.ye && _C.ye.lab && (_C.ye = null), (_C.L = "main"));
  }

function hk() {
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
    return { worth: _C.ht, held: _C._e, colN: _C.hn.length, opened: _C.lr, ls: t };
  }

function Xg() {
    const t = _C.qc(),
      e = _C.Ie.per || 15,
      n = Math.max(1, Math.ceil(t.length / e));
    ((_C.Ie.page = (((_C.Ie.page || 0) % n) + n) % n),
      _C.G("PACK LAB", _C.S / 2, 8, 2.5, _C.We, 1),
      _C.G("TEST ONLY - DOES NOT SAVE", _C.S / 2, 28, 1.5, _C.jn, 1),
      (_C.w.labTray = []));
    const l = 38,
      o = 57,
      i = 8,
      c = _C.S / 2 - (3 * l + 2 * i) / 2,
      s = 42;
    for (let k = 0; k < 3; k++) {
      const v = c + k * (l + i),
        A = s,
        T = _C.Ie.picks[k];
      ((_C.a.fillStyle = "rgba(0,0,0,0.55)"),
        _C.a.fillRect(v + 2, A + 3, l, o),
        T
          ? (_C.A2(v, A, l, o, T.id, T.holo),
            T.holo && (_C.a.save(), _C.a.translate(v + l / 2, A + o / 2), _C.k1(l, o), _C.a.restore()),
            (_C.a.fillStyle = "rgb(236,190,90)"),
            _C.a.fillRect(v - 1, A - 1, l + 2, 1),
            _C.a.fillRect(v - 1, A + o, l + 2, 1),
            _C.a.fillRect(v - 1, A - 1, 1, o + 2),
            _C.a.fillRect(v + l, A - 1, 1, o + 2))
          : ((_C.a.fillStyle = "rgb(12,10,16)"),
            _C.a.fillRect(v, A, l, o),
            (_C.a.fillStyle = "rgba(238,230,216,0.3)"),
            _C.a.fillRect(v, A, l, 1),
            _C.a.fillRect(v, A + o - 1, l, 1),
            _C.a.fillRect(v, A, 1, o),
            _C.a.fillRect(v + l - 1, A, 1, o),
            _C.G(String(k + 1), v + l / 2, A + o / 2 - 6, 1.5, "rgb(70,76,88)", 1)),
        _C.w.labTray.push({ x: v, y: A, w: l, h: o, i: k }));
    }
    _C.w.cards = [];
    const f = 5,
      u = 46,
      d = 69,
      h = 4,
      y = (_C.S - (f * u + (f - 1) * h)) / 2,
      x = 106;
    t.slice(_C.Ie.page * e, _C.Ie.page * e + e).forEach((k, v) => {
      const A = v % f,
        T = (v / f) | 0,
        C = y + A * (u + h),
        H = x + T * (d + h),
        I = k.src || _C.Kr(k.id),
        D = _C.v1(k);
      ((_C.a.fillStyle = "rgba(0,0,0,0.55)"),
        _C.a.fillRect(C + 2, H + 3, u, d),
        I &&
          (_C.A2(C, H, u, d, k.id, k.holo),
          k.holo && (_C.a.save(), _C.a.translate(C + u / 2, H + d / 2), _C.k1(u, d), _C.a.restore())),
        D >= 0 &&
          ((_C.a.fillStyle = "rgb(236,190,90)"),
          _C.a.fillRect(C - 2, H - 2, u + 4, 2),
          _C.a.fillRect(C - 2, H + d, u + 4, 2),
          _C.a.fillRect(C - 2, H, 2, d),
          _C.a.fillRect(C + u, H, 2, d),
          (_C.a.fillStyle = "rgba(0,0,0,0.7)"),
          _C.a.fillRect(C + u - 14, H + 2, 12, 12),
          _C.G(String(D + 1), C + u - 8, H + 3, 1.5, _C.jn, 1)),
        _C.w.cards.push({ x: C, y: H, w: u, h: d, id: k.id, has: !0, src: I, holo: !!k.holo, r: k.r, name: k.name }));
    });
    const b = _C.Ie.page + 1;
    (_C.G(b + " / " + n, _C.S / 2, 370, 1.5, _C.he, 1),
      _C.Ye(16, 364, 70, 22, "PREV", "labPrev", n > 1),
      _C.Ye(_C.S - 86, 364, 70, 22, "NEXT", "labNext", n > 1));
    const m = _C.Ie.picks.length > 0;
    (_C.Ye(16, 396, 80, 28, "CLEAR", "labClear", m),
      _C.Ye(104, 396, 168, 28, _C.Ie.picks.length ? "OPEN PICKED PACK" : "OPEN TEST PACK", "labOpen", !0),
      _C.Ye(_C.S / 2 - 70, 444, 140, 28, "BACK", "back", !0));
  }

function Ye(t, e, n, l, o, i, c) {
    ((_C.a.fillStyle = "rgba(0,0,0,0.55)"),
      _C.a.fillRect(t + 2, e + 3, n, l),
      (_C.a.fillStyle = c ? "rgba(28,22,10,0.95)" : "rgba(16,18,24,0.92)"),
      _C.a.fillRect(t, e, n, l),
      (_C.a.fillStyle = c ? "rgb(236,190,90)" : "rgba(160,170,180,0.45)"),
      _C.a.fillRect(t, e, n, 1),
      _C.a.fillRect(t, e + l - 1, n, 1),
      _C.a.fillRect(t, e, 1, l),
      _C.a.fillRect(t + n - 1, e, 1, l),
      _C.G(
        o,
        t + n / 2,
        e + l / 2 - 6,
        o.length > 14 ? 1.5 : 2,
        c ? _C.tt : "rgb(200,208,216)",
        1,
        o.length > 12 ? "S" : "T",
        n - 8,
      ),
      (_C.w[i] = { x: t, y: e, w: n, h: l, lab: o }));
  }

function zg(t, e, n, l, o, i) {
    (_C.Ye(t, e, n, l, o, i, !1), _C.a.save(), _C.a.beginPath(), _C.a.rect(t + 2, e + 2, n - 4, l - 4), _C.a.clip());
    const c = 7;
    for (let h = -l; h < n + l; h += c * 2)
      ((_C.a.fillStyle = "rgba(232,196,40,0.55)"),
        _C.a.beginPath(),
        _C.a.moveTo(t + h, e),
        _C.a.lineTo(t + h + c, e),
        _C.a.lineTo(t + h + c - l, e + l),
        _C.a.lineTo(t + h - l, e + l),
        _C.a.closePath(),
        _C.a.fill());
    _C.a.restore();
    const s = n - 12,
      f = 13,
      u = t + (n - s) / 2,
      d = e + l - f - 4;
    ((_C.a.fillStyle = "rgba(16,18,24,0.88)"),
      _C.a.fillRect(u, d, s, f),
      _C.G("UNDER CONSTRUCTION", t + n / 2, d + 3, 1, "rgb(255,220,100)", 1, "S", s - 4),
      (_C.w[i].shut = !0),
      (_C.w[i].tag = "UNDER CONSTRUCTION"));
  }

function pk() {
    (_C.Hl("COMING SOON", 2e3), _C.U("thunk", 0.5));
  }

_C.V122HB = new Image();

_C.V122HB.src = "./assets/img_125_src.webp";

const k2 = { x: 0.09, y: 0.16, w: 0.82, h: 0.67 };

function yk(t, e) {
    return { x: -t / 2 + k2.x * t, y: -e / 2 + k2.y * e, w: k2.w * t, h: k2.h * e };
  }

_C.V122HM = ["CLASSIC", "COSMOS", "CRACKED ICE", "SUNBURST", "DIAGONAL"];

_C.v122hm = 0;
})();
