// DTB level geometry, pegs, bumpers, slots, obstacles & board setup
(function () {
  "use strict";
  const _C = (window._YDTB_CORE = window._YDTB_CORE || {});

  _C.bh = bh;
  _C.Pu = Pu;
  _C.zi = zi;
  _C.A0 = A0;
  _C.A0nb = A0nb;
  _C.ox = ox;
  _C.lx = lx;
  _C.Rt = Rt;
  _C.vn = vn;
  _C.ix = ix;
  _C.Qf = Qf;
  _C.M6 = M6;
  _C.Bu = Bu;
  _C.kh = kh;
  _C.Nu = Nu;
  _C.Sh = Sh;
  _C.Wu = Wu;
  _C.fx = fx;
  _C.Dc = Dc;
  _C.R6 = R6;
  _C.ux = ux;
  _C.dx = dx;
  _C.Fl = Fl;
  _C.Gu = Gu;
  _C.mx = mx;
  _C.I6 = I6;
  _C.L6 = L6;
  _C.D6 = D6;
  _C.kx = kx;
  _C.Rh = Rh;
  _C.B6 = B6;
  _C.Eh = Eh;
  _C.P0 = P0;
  _C.Nc = Nc;
  _C.Is = Is;
  _C.Tx = Tx;
  _C.V6 = V6;
  _C.K6 = K6;
  _C.Oh = Oh;
  _C.Ch = Ch;
  _C.j6 = j6;
  _C.Fh = Fh;
  _C.Uu = Uu;
  _C.$6 = $6;
  _C.Q6 = Q6;
  _C.q6 = q6;
  _C.Z6 = Z6;
  _C.Ox = Ox;
  _C.Ls = Ls;
  _C.Ds = Ds;
  _C.hl = hl;
  _C.Hs = Hs;
  _C.t3 = t3;
  _C.n3 = n3;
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
  _C.A3 = A3;
  _C.T3 = T3;
  _C.C3 = C3;
  _C.F3 = F3;
  _C.N = N;
  _C.I3 = I3;
  _C.L3 = L3;
  _C.D3 = D3;
  _C.H3 = H3;
  _C.Yx = Yx;
  _C._h = _h;
  _C.j3 = j3;

function bh(t, e, n, l, o, i, c) {
    (_C.a.save(), _C.a.translate(e, n), _C.a.rotate(i || 0));
    const s = _C.Tc(l);
    (_C.G(t, 0, (-2.5 * s) / 2, l, o, c), _C.a.restore());
  }

function Pu(t) {
    t = +t || 0;
    const e = t < 0 ? "-" : "",
      n = Math.abs(t);
    if (n < 1e4) {
      if (Number.isFinite(t) && !Number.isInteger(t)) {
        const i = n
          .toFixed(2)
          .replace(/\.00$/, "")
          .replace(/(\.\d)0$/, "$1");
        return e + i;
      }
      return e + String(Math.round(n));
    }
    const l = [
        [1e12, "T"],
        [1e9, "B"],
        [1e6, "M"],
        [1e3, "K"],
      ],
      o = Math.round(n);
    for (let i = 0; i < l.length; i++) {
      const [c, s] = l[i];
      if (o >= c) {
        let f = o / c;
        if (((f = f < 100 ? Math.round(f * 10) / 10 : Math.round(f)), f >= 1e3 && i > 0)) {
          const [u, d] = l[i - 1];
          return (
            (f = (f * c) / u),
            (f = f < 100 ? Math.round(f * 10) / 10 : Math.round(f)),
            e + (f % 1 === 0 ? String(f | 0) : String(f)) + d
          );
        }
        return e + (f % 1 === 0 ? String(f | 0) : String(f)) + s;
      }
    }
    return e + String(o);
  }

_C.Oc = "rgb(124,186,136)";
_C.Ou = "rgb(150,156,162)";
const g6 = "rgba(8,12,14,0.85)";

function zi(t) {
    t = +t || 0;
    const e = Math.abs(t);
    if (e < 1e3) return _C.Rt(t);
    const n = t < 0 ? "-" : "";
    for (const [l, o] of [
      [1e12, "T"],
      [1e9, "B"],
      [1e6, "M"],
      [1e3, "K"],
    ])
      if (e >= l) {
        const i = Math.round((e / l) * 10) / 10;
        return n + "$" + (i % 1 === 0 ? String(i) : i.toFixed(1)) + o;
      }
    return _C.Rt(t);
  }

function m6(t, e) {
    let n = 1.5;
    for (; n > 1 && _C.wt(t, n, "S") > e;) n -= 0.25;
    return n;
  }

const b6 = (t, e, n) => t - 0.3125 * _C.ii(n, "S");

function A0(t, e, n, l, o) {
    o = o ?? 3;
    const i = 1,
      c = 0.625 * _C.ii(i, "S"),
      s = _C.wt(t, i, "S"),
      f = Math.max(s + 6, 14),
      u = c + 3,
      d = n - o,
      h = d - u;
    (_C.a.save(),
      (_C.a.fillStyle = "rgba(10,12,18,0.78)"),
      _C.a.fillRect(e - f / 2, h, f, u),
      (_C.a.strokeStyle = l === _C.Ou ? "rgba(150,156,162,0.55)" : "rgba(124,186,136,0.5)"),
      (_C.a.lineWidth = 0.5),
      _C.a.strokeRect(e - f / 2 + 0.25, h + 0.25, f - 0.5, u - 0.5),
      _C.a.restore(),
      _C.G(t, e, h + 1.5, i, l, 1, "S"));
  }

function A0nb(t, e, n, l, o) {
    o = o ?? 3;
    const i = 1,
      c = 0.625 * _C.ii(i, "S"),
      u = c + 3,
      d = n - o,
      h = d - u;
    wh(t, e, h + 1.5, i, l, 1);
  }

function ox(t) {
    return "$" + String(Math.round(+t || 0));
  }

function lx(t, e, n, l, o) {
    const i = _C.wt(t, 1.5, "S"),
      c = Math.min(1, l / i),
      s = 0.625 * _C.ii(1.5, "S");
    (_C.a.save(), _C.a.translate(Math.round(e * 2) / 2, n - (s * c) / 2), _C.a.scale(c, c));
    const f = 0.6 / Math.max(c, 0.5);
    _C.a.save();
    for (const [u, d] of [
      [-f, 0],
      [f, 0],
      [0, -f],
      [0, f],
      [-f, -f],
      [f, f],
      [-f, f],
      [f, -f],
    ])
      _C.G(t, u, d, 1.5, "rgba(8,12,14,0.9)", 1, "S");
    (_C.a.restore(), _C.G(t, 0, 0, 1.5, o, 1, "S"), _C.a.restore());
  }

function wh(t, e, n, l, o, i, c) {
    c && (l = Math.min(l, m6(t, c)));
    const s = 0.5;
    (_C.a.save(), (_C.a.globalAlpha = i ?? 1));
    for (const [f, u] of [
      [-s, 0],
      [s, 0],
      [0, -s],
      [0, s],
      [-s, -s],
      [s, s],
      [-s, s],
      [s, -s],
    ])
      _C.G(t, e + f, n + u, l, g6, 1, "S");
    (_C.a.restore(), _C.G(t, e, n, l, o, i, "S"));
  }

function Rt(t) {
    return "$" + _C.Pu(t);
  }

function vn(t) {
    return _C.De + _C.Pu(t);
  }

const ax = [
      "001111100",
      "012222210",
      "122323221",
      "123333321",
      "122323221",
      "123222321",
      "122222221",
      "012222210",
      "001111100",
    ],
    w6 = ["rgba(0,0,0,0)", "rgb(168,112,32)", "rgb(246,214,120)", "rgb(96,54,14)"];

function ix() {
    return ax.length;
  }

function v6(t, e, n) {
    n = n ?? 1;
    const l = ax,
      o = l.length,
      i = Math.round(t * 2) / 2,
      c = Math.round(e * 2) / 2;
    (_C.a.save(), (_C.a.globalAlpha = n));
    for (let s = 0; s < o; s++)
      for (let f = 0; f < l[s].length; f++)
        l[s][f] | 0 && ((_C.a.fillStyle = "#000"), _C.a.fillRect(i + f - 0.5, c + s - 0.5, 2, 2));
    for (let s = 0; s < o; s++)
      for (let f = 0; f < l[s].length; f++) {
        const u = l[s][f] | 0;
        u && ((_C.a.fillStyle = w6[u]), _C.a.fillRect(i + f, c + s, 1, 1));
      }
    _C.a.restore();
  }

function LT(t) {
    t = _C.Tc(t || 1.5);
    const e = "YOUR WORTH",
      n = _C.Pu(_C.ht),
      l = _C.ix(),
      o = 2,
      i = _C.wt(e, t, "S"),
      c = _C.wt(n, t, "T"),
      s = i + o + l + o + c,
      f = _C.S - 6 - s,
      u = 5;
    _C.an(e, f, u, t, _C.tt, 1, "S");
    const d = f + i + o,
      h = u + (5 * t - l) / 2;
    return (
      v6(d, h, 1),
      _C.an(n, d + l + o, u, t, _C.Bn, 1, "T"),
      (_C.w.worth = {
        lab: e,
        amt: n,
        packBank: _C.ht,
        coin: !0,
        coinBox: { x: d, y: h, w: l, h: l },
        x: f,
        y: u,
        w: s,
        h: 14,
      }),
      _C.w.worth
    );
  }

_C.vh = null;
_C.ae = "ball";
_C.He = !1;
_C.Lr = [];
_C.Dr = null;
_C.Jl = null;
_C.si = {};
_C.Me = [];
_C.ci = 0;
_C.On = [];
_C.Kn = [];
_C.Es = [];
_C.Jo = [];
_C.Ql = [];
_C.ji = null;
_C.T0 = [];
_C.Cc = null;
_C.Fc = { step: 0, render: 0, n: 0 };
_C.rx = null;
_C.Ca = 0;
_C.Cu = [];
_C.de = [];
_C.Fu = 0;
_C.rn = !1;
_C.Ol = -999;
_C.Vo = 0;
_C.Cl = !1;
_C.Cn = null;
_C.Iu = 0;
_C.fa = [];
_C.R0 = -99;
_C.Wt = [];
_C.Kt = 3;
_C.Jf = [];
_C.Ps = [];
_C.R = { hits: [0, 0, 0], breaks: [] };
_C.Hr = undefined;
_C.xe = undefined;
_C.ge = undefined;
_C.Fe = undefined;
_C.ul = undefined;
_C.yt = undefined;
_C.At = undefined;
_C.bo = undefined;
_C.ql = undefined;
_C.fi = undefined;
_C.me = undefined;
_C.O = undefined;
_C.$i = undefined;
_C.k6 = undefined;
_C.Lu = undefined;
_C.Ic = undefined;
_C.Du = [];
_C.et = undefined;
_C.S6 = undefined;
_C.gn = undefined;
_C.Lc = undefined;
_C.Hu = !1;
_C.Os = undefined;

_C.ho = _C.S / 2 + 1;

function Qf(t, e, n, l, o, i, c, s) {
    return {
      kind: t,
      x0: e,
      y0: n,
      w: l,
      h: o,
      cols: i,
      rows: c,
      cw: l / i,
      ch: o / c,
      d: new Uint8Array(i * c).fill(s ? 1 : 0),
      dirty: !1,
      bodies: [],
      eaten: 0,
    };
  }

function M6(t, e, n) {
    if (t.kind === "cup") {
      const l = _C.Nt[t.ci];
      if (!l.body) return -1;
      const o = _C.Nr(l, e, n);
      ((e = o.x), (n = o.y));
    }
    return e < t.x0 || n < t.y0 || e >= t.x0 + t.w || n >= t.y0 + t.h
      ? -1
      : (((n - t.y0) / t.ch) | 0) * t.cols + (((e - t.x0) / t.cw) | 0);
  }

function Bu(t, e) {
    for (let n = 0; n < t.rows; n++) if (t.d[n * t.cols + e]) return !0;
    return !1;
  }

function kh(t, e, n, l, o) {
    const i = [];
    let c = {};
    for (let f = 0; f < t.rows; f++) {
      const u = {};
      let d = e;
      for (; d <= n;)
        if (t.d[f * t.cols + d]) {
          const h = d;
          for (; d <= n && t.d[f * t.cols + d];) d++;
          const y = h * 4096 + d - 1;
          if (c[y]) ((c[y].r1 = f), (u[y] = c[y]));
          else {
            const x = { s: h, e: d - 1, r0: f, r1: f };
            (i.push(x), (u[y] = x));
          }
        } else d++;
      c = u;
    }
    const s = [];
    for (const f of i) {
      const u = Math.max(l, t.x0 + f.s * t.cw),
        d = Math.min(o, t.x0 + (f.e + 1) * t.cw);
      d - u >= 0.25 && s.push({ x0: u, x1: d, y0: t.y0 + f.r0 * t.ch, y1: t.y0 + (f.r1 + 1) * t.ch });
    }
    return s;
  }

function sx(t, e, n) {
    return t.map((l) => {
      const o = _C.on.rectangle((l.x0 + l.x1) / 2, (l.y0 + l.y1) / 2, l.x1 - l.x0, l.y1 - l.y0, e);
      return (n && (o.seg = n), o);
    });
  }

const A6 = { isStatic: !0, label: "pane", friction: 0.3, restitution: 0 };
const T6 = { isStatic: !0, friction: 0.6, restitution: 0.1, label: "mug" };
_C.cx = { isStatic: !0, friction: 0.7, restitution: 0.05, label: "floor" };

function Nu(t, e, n, l) {
    const o = _C.$t[t];
    if (o.S <= 0) return null;
    const i = _C.Jo[t],
      c = _C.kh(i, Math.max(0, Math.floor(e / i.cw)), Math.min(i.cols - 1, Math.ceil(n / i.cw) - 1), e, n);
    if (!c.length) return null;
    const s = { pane: t, x0: e, x1: n, y: o.y, h: o.h, damage: l, bodies: [], alive: !0, creakT: 0 };
    return ((s.bodies = sx(c, A6, s)), (s.body = s.bodies[0]), _C.Fe.push(s), _C.jt.add(_C.xe, s.bodies), s);
  }

function Sh(t) {
    const e = _C.Jo[t];
    e.dirty = !1;
    const n = _C.Fe.filter((l) => l.pane === t && l.alive);
    for (const l of n) ((l.alive = !1), _C.jt.remove(_C.xe, l.bodies), _C.Fe.splice(_C.Fe.indexOf(l), 1));
    for (const l of n) {
      const o = Math.max(0, Math.floor(l.x0 / e.cw)),
        i = Math.min(e.cols - 1, Math.ceil(l.x1 / e.cw) - 1);
      let c = o;
      for (; c <= i;)
        if (_C.Bu(e, c)) {
          const s = c;
          for (; c <= i && _C.Bu(e, c);) c++;
          const f = Math.max(l.x0, s * e.cw),
            u = Math.min(l.x1, c * e.cw);
          if (u - f < _C.$e.sliver && f > 0 && u < _C.S) {
            for (let d = s; d < c; d++) for (let h = 0; h < e.rows; h++) e.d[h * e.cols + d] && _C.f1(e, h * e.cols + d);
            _C.R.slivers = (_C.R.slivers || 0) + 1;
          } else _C.Nu(t, f, u, l.damage);
        } else c++;
    }
    ((e.dirty = !1), _C.Qx(t, "rebuild"));
  }

function Wu(t) {
    if (t.kind === "cup") {
      ((t.dirty = !1), _C.zx(t.ci), _C.Vh(t.ci), _C.Kh(t.ci));
      return;
    }
    ((t.dirty = !1),
      _C.jt.remove(_C.xe, t.bodies),
      (t.bodies = sx(_C.kh(t, 0, t.cols - 1, -1e9, 1e9), t.kind === "cup" ? T6 : _C.cx)),
      _C.jt.add(_C.xe, t.bodies));
  }

function fx(t, e, n) {
    let l = null;
    const o = Math.max(0, Math.floor(e / t.cw)),
      i = Math.min(t.cols - 1, Math.floor(n / t.cw));
    for (let c = o; c <= i; c++)
      for (let s = 0; s < t.rows; s++)
        if (t.d[s * t.cols + c]) {
          const f = t.y0 + s * t.ch;
          (l === null || f < l) && (l = f);
          break;
        }
    return l;
  }

function Dc(t, e, n) {
    const l = _C.$t[t.pane],
      o = _C.Os[t.pane].getContext("2d"),
      i = [];
    let c = e * 2,
      s = 0;
    const f = l.vh * 2;
    for (i.push([c, s]); s < f - 1;)
      ((s += 1 + _C._() * 2.2), (c += (_C._() * 2 - 1) * 2.2), i.push([c, Math.min(s, f - 1)]));
    const u = [i],
      d = 1 + Math.floor(_C._() * 2 + n / 25);
    for (let h = 0; h < d; h++) {
      const y = i[Math.floor(_C._() * i.length)];
      let x = y[0],
        g = y[1];
      const b = _C._() < 0.5 ? -1 : 1,
        m = [[x, g]];
      let k = 0;
      const v = n * 2 * (0.5 + _C._() * 0.6);
      for (; k < v;) {
        const A = b * (2 + _C._() * 4);
        ((x += A), (g = _C.at(g + (_C._() * 2 - 1) * 2.5, 0, l.h * 2 - 1)), (k += Math.abs(A)), m.push([x, g]));
      }
      u.push(m);
    }
    for (const h of u)
      for (let y = 1; y < h.length; y++) {
        const [x, g] = h[y - 1],
          [b, m] = h[y],
          k = Math.max(1, Math.ceil(Math.max(Math.abs(b - x), Math.abs(m - g))));
        for (let v = 0; v <= k; v++) {
          const A = Math.round(x + ((b - x) * v) / k),
            T = Math.round(g + ((m - g) * v) / k);
          A < t.x0 * 2 ||
            A >= t.x1 * 2 ||
            ((o.fillStyle = "rgba(0,0,0,0.35)"),
            o.fillRect(A + 1, T + 1, 1, 1),
            (o.fillStyle = "rgba(238,230,216,0.22)"),
            o.fillRect(A - 1, T, 3, 1),
            (o.fillStyle = "rgba(200,235,255,0.25)"),
            o.fillRect(A, T - 1, 1, 1),
            (o.fillStyle = "rgba(246,240,228,0.95)"),
            o.fillRect(A, T, 1, 1));
        }
      }
  }

const ui = (t) => Math.round(t * 2) / 2;

function R6() {
    const t = _C.at(_C.B.layerGap != null ? _C.B.layerGap : 3, 0, 8) * 2 * _C.Et,
      e = _C.B.world || {},
      n = e.fall != null ? e.fall : 350,
      l = Math.max(103.5, e.waterDepth != null ? e.waterDepth : 296.5);
    _C.$t = [];
    let o = ui(_C.Re + n);
    (_C.B.layers.forEach((s, f) => {
      const u = _C.Ss(s, _C.B.ball && _C.B.ball.weight);
      ((_C.$t[f] = {
        y: o,
        h: u / 2,
        vh: u / 2,
        T: s.T,
        S: s.S,
        HP: _C.vu(s),
        boss: !!s.boss,
        jack: s.jack || 0,
        metal: !!s.metal,
      }),
        (o = ui(o + u / 2 + (_C.B.gaps && _C.B.gaps[f] != null ? _C.B.gaps[f] : t))));
    }),
      _C.$t.forEach((s, f) => {
        const u = _C.B.paneMv && _C.B.paneMv[f];
        ((s.mv = u || null), (s.y00 = s.y));
      }));
    const i = _C.$t[_C.$t.length - 1];
    ((_C.Ct = ui(i.y + i.h + 10)),
      (_C.xt = ui(_C.Ct + l)),
      !_C.B.noWater && _C.B.waterH != null && (_C.Ct = _C.B.waterTop ? ui(_C.xt - _C.B.waterH) : Math.max(_C.Ct, ui(_C.xt - _C.B.waterH))),
      _C.B.noWater && (_C.Ct = _C.xt + 4e3),
      (_C.no = 512 + (_C.xt - 489.5)),
      (_C.Nt = (_C.B.cups || _C.V5).map((s) => {
        if (s.kind === "bowl") {
          const m = s.w / 2,
            k = ui(_C.xt - s.d),
            v = s.S != null ? s.S : 4,
            A = s.T != null ? s.T : 5;
          return {
            bowl: !0,
            cx: s.x,
            A: m,
            d: s.d,
            t: s.t,
            pal: s.pal || 0,
            k: 1,
            value: s.value,
            mx0: s.x - m,
            mx1: s.x + m,
            min0: s.x - (m - s.t),
            min1: s.x + (m - s.t),
            hx1: s.x + m,
            top: k,
            lip: k + 2,
            mugy: k - 1,
            sw: s.w,
            sh: _C.xt - k + 1,
            band: k,
            W: s.W != null ? s.W : 3,
            S: v,
            T: A,
            maxHits: Math.max(1, Math.round(s.hits != null ? +s.hits : 3)),
            hitsTaken: 0,
            crackStage: 0,
            hitT: {},
            HP: Math.max(1, Math.round(s.hits != null ? +s.hits : 3)),
            mv: s.move && s.move.A > 0 ? { A: s.move.A, P: s.move.P || 5, ph: s.move.ph || 0, jack: !!s.jack } : null,
            damage: 0,
            dead: !1,
            gone: !1,
            wallsOK: !0,
            upright: !0,
            body: null,
          };
        }
        const f = s.scale,
          u = ui(s.x - 24.5 * f),
          d = ui(s.x + 24.5 * f),
          h = (_C.B.cups || _C.V5).indexOf(s),
          y = _C.Kw[h] || { W: _C.Or(3 * f), S: 3, T: _C.Or(4 * f) },
          x = s.W != null ? s.W : y.W,
          g = s.S != null ? s.S : y.S,
          b = s.T != null ? s.T : y.T;
        return {
          k: f,
          jackCup: !!s.jack,
          value: s.value,
          mx0: u,
          mx1: d,
          min0: u + 9 * f,
          min1: d - 7.5 * f,
          hx1: ui(s.x - 24.5 * f + 62.5 * f),
          top: ui(_C.xt - 48.5 * f),
          lip: _C.xt - 41 * f,
          mugy: _C.xt - 50 * f,
          sw: 62.5 * f,
          sh: 53.5 * f,
          W: x,
          S: g,
          T: b,
          maxHits: Math.max(1, Math.round(s.hits != null ? +s.hits : 3)),
          hitsTaken: 0,
          crackStage: 0,
          hitT: {},
          HP: Math.max(1, Math.round(s.hits != null ? +s.hits : 3)),
          mv: s.move && s.move.A > 0 ? { A: s.move.A, P: s.move.P || 5, ph: s.move.ph || 0, jack: !!s.jack } : null,
          damage: 0,
          dead: !1,
          gone: !1,
          wallsOK: !0,
          upright: !0,
          body: null,
        };
      })),
      (_C.rh = Math.min(..._C.Nt.map((s) => s.top))),
      (_C.ca = (_C.B.bumpers || []).map((s, f) => ({ ...s, i: f, hitF: -99, boingF: -99, body: null }))),
      (_C.Ps = _C.$t.map((s) => _C.Oh(Math.round(s.h * 2), s.S, s.metal))),
      U6());
  }

_C.po = null;

_C.Yt = (t) => (
    (t |= 0),
    (t = Math.imul(t ^ (t >>> 16), 73244475)),
    (t = Math.imul(t ^ (t >>> 16), 73244475)),
    (t ^= t >>> 16),
    (t >>> 0) / 4294967296
  );

_C.Br = null;

function E6() {
    if (_C.Br) return;
    ((_C.Br = document.createElement("canvas")), (_C.Br.width = 576), (_C.Br.height = 1024));
    const t = _C.Br.getContext("2d"),
      e = 4;
    for (let l = 0; l < 1024 / e; l++)
      for (let o = 0; o < 576 / e; o++) {
        const i = (o + 0.5) * e,
          c = (l + 0.5) * e,
          s = (i - 288) / 330,
          f = (c - 470) / 640,
          u = Math.sqrt(s * s + f * f),
          d = Math.min(0.5, Math.max(0, u - 0.58) * 1.15);
        d > 0.004 && ((t.fillStyle = `rgba(2,3,8,${d.toFixed(3)})`), t.fillRect(o * e, l * e, e, e));
      }
    ((Hc = document.createElement("canvas")), (Hc.width = 576), (Hc.height = 760));
    const n = Hc.getContext("2d");
    for (let l = 0; l < 760; l += 2) {
      const o = 1 - l / 760,
        i = 40 + l * 0.3;
      for (const [c, s] of [
        [1, 0.03],
        [0.66, 0.03],
        [0.36, 0.035],
      ]) {
        const f = Math.round((i * c) / 2) * 2;
        ((n.fillStyle = `rgba(255,226,170,${(s * o).toFixed(4)})`), n.fillRect(288 - f, l, 2 * f, 2));
      }
    }
  }

let Hc = null;

function ux(t) {
    if (!Hc) return;
    const e = Math.max(0, 1 - t / 500);
    e <= 0 ||
      (_C.a.save(),
      _C.a.setTransform(1, 0, 0, 1, 0, 0),
      (_C.a.globalAlpha = e),
      _C.a.drawImage(Hc, 0, -Math.round(t * 2)),
      _C.a.restore());
  }

function DT(t) {
    for (let e = 0; e < 9; e++) {
      const n = 3 + _C.Yt(e * 11 + 5) * 5,
        l = _C.Yt(e * 11 + 6) * _C.S,
        o =
          ((((_C.Yt(e * 11 + 7) * _C.X * 1.6 - t * 0.35 - _C.O * 0.04 * (1 + (e % 3))) % (_C.X * 1.6)) + _C.X * 1.6) % (_C.X * 1.6)) -
          _C.X * 0.3,
        i = 0.04 + _C.Yt(e * 11 + 8) * 0.05;
      _C.a.fillStyle = `rgba(${e % 3 ? "150,190,230" : "240,210,160"},${i.toFixed(3)})`;
      for (let c = -n; c < n; c += 1) {
        const s = Math.round(Math.sqrt(Math.max(0, 1 - ((c + 0.5) / n) ** 2)) * n * 2) / 2;
        _C.a.fillRect(Math.round(l * 2) / 2 - s, Math.round((o + c) * 2) / 2, 2 * s, 1);
      }
    }
  }

function dx(t, e) {
    for (let n = 0; n < 26; n++) {
      const l = _C.Yt(n * 7 + 1),
        o = _C.Yt(n * 7 + 2),
        i = _C.Yt(n * 7 + 3),
        c = 0.15 + i * 0.35,
        s = (((l * _C.S + Math.sin((_C.O + n * 97) * 0.011) * 6) % _C.S) + _C.S) % _C.S,
        f = (((o * _C.X - _C.O * c * 0.25 - t * (0.15 + i * 0.25)) % _C.X) + _C.X) % _C.X,
        u = 0.35 + 0.35 * Math.sin(_C.O * 0.05 + n);
      ((_C.a.fillStyle = `rgba(238,226,200,${(u * e * (0.3 + i * 0.5)).toFixed(3)})`),
        _C.a.fillRect(Math.round(s * 2) / 2, Math.round(f * 2) / 2, i > 0.7 ? 1 : 0.5, i > 0.7 ? 1 : 0.5));
    }
  }

function P6() {
    if (!_C.po || !_C.po.width) return;
    const t = _C.po.getContext("2d"),
      e = _C.po.height,
      n = _C.B.noWater ? Math.round(_C.xt * 2) - 40 : Math.round(_C.Ct * 2) + 6,
      l = t.createLinearGradient(0, n, 0, e);
    (l.addColorStop(0, "rgba(50,90,140,0.10)"),
      l.addColorStop(0.5, "rgba(24,60,80,0.10)"),
      l.addColorStop(1, "rgba(70,46,26,0.14)"),
      (t.fillStyle = l),
      t.fillRect(0, n, 576, e - n));
    for (let o = 0; o < e / 9; o++) {
      const i = Math.floor(_C.Yt(o * 3 + 11) * 288) * 2,
        c = Math.floor((_C.Yt(o * 3 + 12) * e) / 2) * 2,
        s = _C.Yt(o * 3 + 13);
      c < n ||
        ((t.fillStyle = `rgba(${s > 0.8 ? "200,220,255" : "230,220,200"},${(0.05 + s * 0.1).toFixed(3)})`),
        t.fillRect(i, c, 2, 2));
    }
    for (let o = 0; o < 3; o++)
      ((t.fillStyle = `rgba(0,0,0,${0.16 - o * 0.05})`), t.fillRect(o * 4, 0, 4, e), t.fillRect(572 - o * 4, 0, 4, e));
  }

const Qo = 1224;
const dl = 820;
const O6 = 0.1;
_C.E0 = [
      "DEEP SPACE",
      "INDIGO NIGHT",
      "FIRST LIGHT",
      "ROSE SKY",
      "GOLDEN DAWN",
      "SUNRISE",
      "MORNING GLOW",
      "BLUE MORNING",
      "BRIGHT MORNING",
      "BROAD DAYLIGHT",
    ];
const hx = [
      {
        c: [
          [6, 7, 18],
          [10, 12, 28],
          [16, 18, 40],
        ],
        st: 1,
        neb: 1,
        gal: 1,
      },
      {
        c: [
          [7, 9, 24],
          [12, 17, 42],
          [30, 34, 74],
        ],
        st: 0.92,
        neb: 0.7,
        gal: 0.7,
      },
      {
        c: [
          [8, 12, 32],
          [18, 26, 62],
          [46, 52, 104],
        ],
        st: 0.75,
        neb: 0.35,
        gal: 0.3,
        hl: [10, 12, 26],
      },
      {
        c: [
          [10, 12, 38],
          [30, 32, 84],
          [92, 64, 128],
        ],
        st: 0.56,
        neb: 0.15,
        hl: [16, 13, 32],
      },
      {
        c: [
          [14, 16, 48],
          [54, 42, 104],
          [164, 86, 146],
        ],
        st: 0.38,
        hl: [24, 15, 38],
      },
      {
        c: [
          [20, 24, 62],
          [90, 58, 126],
          [226, 120, 150],
        ],
        st: 0.22,
        cl: 0.6,
        hl: [32, 18, 42],
      },
      {
        c: [
          [30, 40, 84],
          [132, 82, 142],
          [246, 152, 128],
        ],
        st: 0.1,
        cl: 0.8,
        hl: [40, 22, 44],
      },
      {
        c: [
          [44, 62, 112],
          [176, 112, 150],
          [255, 178, 110],
        ],
        st: 0.03,
        cl: 0.9,
        sun: 0.62,
        hl: [46, 26, 46],
      },
      {
        c: [
          [68, 98, 148],
          [212, 140, 140],
          [255, 196, 120],
        ],
        st: 0,
        cl: 1,
        sun: 0.05,
        hl: [54, 32, 50],
      },
      {
        c: [
          [92, 136, 186],
          [228, 176, 150],
          [255, 212, 140],
        ],
        st: 0,
        cl: 1,
        sun: -1.5,
        hl: [58, 42, 60],
      },
    ];

hx.forEach((t, e) => (t.pe = e));

_C.Fa = [0, 2, 4, 6, 8, 9]
      .map((t) => hx[t])
      .concat([
        {
          c: [
            [78, 140, 206],
            [190, 188, 184],
            [255, 220, 160],
          ],
          st: 0,
          cl: 1,
          sun: -3,
          hl: [56, 52, 72],
          pe: 9,
          glow: 0.75,
        },
        {
          c: [
            [68, 144, 218],
            [156, 196, 214],
            [246, 228, 186],
          ],
          st: 0,
          cl: 1,
          sun: -4.5,
          hl: [52, 60, 80],
          pe: 9,
          glow: 0.58,
        },
        {
          c: [
            [60, 148, 228],
            [136, 200, 232],
            [226, 234, 214],
          ],
          st: 0,
          cl: 1,
          sun: -6,
          hl: [48, 66, 86],
          pe: 9,
          glow: 0.45,
        },
        {
          c: [
            [54, 152, 236],
            [122, 204, 244],
            [204, 234, 248],
          ],
          st: 0,
          cl: 0.95,
          sun: -7.5,
          hl: [46, 72, 90],
          pe: 9,
          glow: 0.34,
        },
      ]);
_C.px = (t) => ((t = Math.max(1, t | 0)), t <= 10 ? t - 1 : 10 + Math.min(9, t - 11));

for (let t = 0; t < 10; t++)
    (_C.Fa.push(Object.assign({}, _C.Fa[9], { tilt: (t + 1) / 10, pe: 9 })), _C.E0.push("INTO THE CLOUDS"));

_C.Ia = {
      hold: 9,
      sw: 0.62 * 340 - 9,
      b0: 0.18 * 340,
      bin: 0.12 * 340 * 0.96,
      bout: 0.18 * 340 * 0.96,
      blen: 0.82 * 340 * 0.96,
    };
_C._u = Math.round(_C.Ia.b0 + _C.Ia.blen);

_C.La = null;
_C.Ji = -1;
_C.Cs = null;
_C.kt = null;
_C.Jn = 0;
_C.Fs = null;
_C.Yu = 200;
let yx = 0;

_C.Ko = (t, e, n) => [t[0] + (e[0] - t[0]) * n, t[1] + (e[1] - t[1]) * n, t[2] + (e[2] - t[2]) * n];
const xx = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

function Bc(t, e, n) {
    const l = Math.floor(t),
      o = Math.floor(e),
      i = t - l,
      c = e - o,
      s = i * i * (3 - 2 * i),
      f = c * c * (3 - 2 * c),
      u = (d, h) => _C.Yt(d * 7919 + h * 104729 + n * 31337);
    return (u(l, o) * (1 - s) + u(l + 1, o) * s) * (1 - f) + (u(l, o + 1) * (1 - s) + u(l + 1, o + 1) * s) * f;
  }

function C6(t, e) {
    const n = Math.min(1, Math.max(0, e / dl));
    return n < 0.55 ? _C.Ko(t.c[0], t.c[1], n / 0.55) : _C.Ko(t.c[1], t.c[2], (n - 0.55) / 0.45);
  }

function gx(t) {
    if (_C.Fa[t] && _C.Fa[t].tilt != null) return F6(_C.Fa[t]);
    const e = _C.Fa[t],
      n = e.pe,
      l = e.glow != null ? e.glow : 1,
      o = document.createElement("canvas");
    ((o.width = 576), (o.height = Qo));
    const i = o.getContext("2d"),
      c = i.createImageData(576, Qo),
      s = c.data,
      f = 24,
      u = 376,
      d = 54,
      h = e.sun != null ? dl + e.sun * d : null,
      y = (g, b, m, k) => {
        for (let v = 0; v < 2; v++)
          for (let A = 0; A < 2; A++) {
            const T = ((b * 2 + v) * 576 + g * 2 + A) * 4;
            (k == null || k >= 1
              ? ((s[T] = m[0]), (s[T + 1] = m[1]), (s[T + 2] = m[2]))
              : ((s[T] += (m[0] - s[T]) * k), (s[T + 1] += (m[1] - s[T + 1]) * k), (s[T + 2] += (m[2] - s[T + 2]) * k)),
              (s[T + 3] = 255));
          }
      },
      x = (g, b) => (xx[(g & 3) + (b & 3) * 4] + 0.5) / 16;
    for (let g = 0; g < Qo / 2; g++) {
      const b = g * 2,
        m = b / f,
        k = Math.floor(m),
        v = m - k;
      for (let A = 0; A < 288; A++) {
        const T = v > x(A, g) ? k + 1 : k;
        y(A, g, C6(e, T * f));
      }
    }
    if (n >= 3)
      for (let g = Math.floor((dl - 460) / 2); g < dl / 2; g++)
        for (let b = 0; b < 288; b++) {
          const m = (b * 2 - u) / 620,
            k = (g * 2 - dl) / (200 + n * 30),
            v = Math.sqrt(m * m + k * k);
          let A = Math.max(0, 1 - v) * (0.1 + n * 0.035) * l;
          ((A = Math.floor(A * 6 + x(b, g)) / 6), A > 0 && y(b, g, _C.Ko(e.c[2], [255, 236, 200], 0.3), Math.min(0.6, A)));
        }
    if (e.neb)
      for (let g = 0; g < dl / 2; g++)
        for (let b = 0; b < 288; b++) {
          const m = Bc(b / 38, g / 30, 3) * 0.6 + Bc(b / 14, g / 12, 5) * 0.4,
            k = Bc(b / 50, g / 44, 9);
          let v = Math.max(0, m - 0.52) * 1.6 * e.neb;
          v <= 0 ||
            ((v = (Math.floor(v * 4 + x(b, g)) / 4) * 0.32),
            v > 0 && y(b, g, k > 0.5 ? [96, 52, 146] : [40, 104, 140], v));
        }
    if (e.gal)
      for (let g = 0; g < dl / 2; g++)
        for (let b = 0; b < 288; b++) {
          const m = 150 + (b - 144) * 0.55,
            k = (g - m) / 34,
            v = Math.exp(-k * k) * 0.16 * e.gal * (0.6 + 0.4 * Bc(b / 9, g / 9, 11)),
            A = (Math.floor(v * 5 + x(b, g)) / 5) * 0.5;
          (A > 0 && y(b, g, [170, 160, 210], A),
            _C.Yt(b * 977 + g * 13) < v * 0.5 && y(b, g, [230, 230, 255], 0.55 * e.gal));
        }
    if (e.st > 0)
      for (let g = 0; g < 620; g++) {
        const b = Math.floor(_C.Yt(g * 5 + 101) * 288),
          m = Math.floor(Math.pow(_C.Yt(g * 5 + 102), 1.35) * (Qo / 2)),
          k = _C.Yt(g * 5 + 103),
          v = m * 2,
          A = n <= 1 ? 1 : Math.max(0, 1 - (v / dl) * 0.9),
          T = e.st * A * (0.25 + 0.75 * k);
        if (T < 0.04) continue;
        const C = k > 0.92 ? [255, 236, 190] : k > 0.8 ? [180, 210, 255] : [235, 235, 245];
        (y(b, m, C, T),
          k > 0.965 &&
            b > 0 &&
            m > 0 &&
            b < 287 &&
            (y(b - 1, m, C, T * 0.45), y(b + 1, m, C, T * 0.45), y(b, m - 1, C, T * 0.45), y(b, m + 1, C, T * 0.45)));
      }
    if (h != null) {
      const g = d / 2,
        b = u / 2,
        m = h / 2;
      for (let k = Math.max(0, Math.floor(m - g * 3.2)); k < Math.min(Qo / 2, m + g * 3.2); k++)
        for (let v = Math.max(0, Math.floor(b - g * 3.2)); v < Math.min(288, b + g * 3.2); v++) {
          const A = Math.hypot(v + 0.5 - b, k + 0.5 - m) / g;
          if (A <= 1) y(v, k, A < 0.55 ? [255, 252, 228] : A < 0.82 ? [255, 238, 160] : [255, 204, 110]);
          else {
            const T = A < 1.35 ? 0.42 : A < 1.9 ? 0.22 : A < 2.8 ? 0.1 : 0;
            T && x(v, k) < 0.75 + (1.35 - Math.min(1.35, A)) * 0.4 && y(v, k, [255, 214, 150], T);
          }
        }
    }
    if (e.cl)
      for (let g = 0; g < 7; g++) {
        const b = _C.Yt(g * 9 + 301) * 576,
          m = dl * (0.22 + 0.62 * _C.Yt(g * 9 + 302)),
          k = 90 + _C.Yt(g * 9 + 303) * 150,
          v = 10 + _C.Yt(g * 9 + 304) * 12,
          A = _C.Ko(e.c[2], [255, 240, 226], 0.35),
          T = _C.Ko(e.c[1], e.c[2], 0.55),
          C = _C.Ko(e.c[1], [30, 22, 52], 0.35),
          H = e.cl * (0.55 + 0.4 * _C.Yt(g * 9 + 305));
        for (let I = Math.floor((m - v * 2) / 2); I < (m + v) / 2; I++)
          for (let D = Math.floor((b - k) / 2); D < (b + k) / 2; D++) {
            if (D < 0 || D >= 288 || I < 0) continue;
            const W = D * 2,
              z = I * 2;
            let q = !1;
            for (let rt = 0; rt < 5; rt++) {
              const pt = b + (rt - 2) * k * 0.22,
                st = m - (rt === 2 ? v * 0.9 : rt % 2 ? v * 0.5 : 0),
                Mt = k * (rt === 2 ? 0.3 : 0.24),
                _t = v * (rt === 2 ? 1.2 : 0.85),
                se = (W - pt) / Mt,
                Qe = (z - st) / _t;
              if (se * se + Qe * Qe <= 1) {
                q = !0;
                break;
              }
            }
            if (!q || z > m + v * 0.35) continue;
            const it = (z - (m - v * 1.6)) / (v * 1.9);
            y(D, I, it > 0.82 ? A : it > 0.45 ? T : C, H);
          }
      }
    if (e.hl) {
      const g = _C.Ko(e.hl, e.c[2], 0.38),
        b = e.hl,
        m = _C.Ko(e.c[2], [255, 236, 190], 0.5);
      for (let k = 0; k < 288; k++) {
        const v = k * 2,
          A = dl - 28 - 18 * Math.sin(v * 0.011 + 1.2) - 12 * Math.sin(v * 0.027 + 0.4) - 6 * Bc(v / 40, 0, 21) * 2,
          T = dl + 6 - 14 * Math.sin(v * 0.0085 + 3.1) - 8 * Math.sin(v * 0.031) - 4 * Bc(v / 30, 1, 22) * 2;
        for (let C = Math.floor(A / 2); C < Qo / 2; C++)
          C * 2 >= T ? y(k, C, b) : y(k, C, C === Math.floor(A / 2) && n >= 6 ? m : g);
        n >= 7 && y(k, Math.floor(T / 2), _C.Ko(b, m, 0.35));
      }
    } else
      for (let g = Math.floor(dl / 2); g < Qo / 2; g++)
        for (let b = 0; b < 288; b++) y(b, g, [4, 5, 12], Math.min(0.5, (g * 2 - dl) / 800));
    return (i.putImageData(c, 0, 0), o);
  }

function F6(t) {
    const e = t.tilt,
      n = document.createElement("canvas");
    ((n.width = 576), (n.height = Qo));
    const l = n.getContext("2d"),
      o = l.createImageData(576, Qo),
      i = o.data,
      c = (T, C, H, I) => {
        for (let D = 0; D < 2; D++)
          for (let W = 0; W < 2; W++) {
            const z = ((C * 2 + D) * 576 + T * 2 + W) * 4;
            (I == null || I >= 1
              ? ((i[z] = H[0]), (i[z + 1] = H[1]), (i[z + 2] = H[2]))
              : ((i[z] += (H[0] - i[z]) * I), (i[z + 1] += (H[1] - i[z + 1]) * I), (i[z + 2] += (H[2] - i[z + 2]) * I)),
              (i[z + 3] = 255));
          }
      },
      s = (T, C) => (xx[(T & 3) + (C & 3) * 4] + 0.5) / 16,
      f = 900,
      u = 600,
      d = ((8 + 52 * e) * Math.PI) / 180,
      h = u + f * Math.tan(d),
      y = (T) => d + Math.atan((u - T) / f),
      x = [34, 118, 222],
      g = [54, 152, 236],
      b = [122, 204, 244],
      m = [204, 234, 248],
      k = (T) => {
        const C = Math.max(0, T) / (Math.PI / 2);
        return C < 0.08
          ? _C.Ko(m, b, C / 0.08)
          : C < 0.4
            ? _C.Ko(b, g, (C - 0.08) / 0.32)
            : _C.Ko(g, x, Math.min(1, (C - 0.4) / 0.6));
      },
      v = 24;
    for (let T = 0; T < Qo / 2; T++) {
      const C = T * 2,
        H = C / v,
        I = Math.floor(H),
        D = H - I;
      for (let W = 0; W < 288; W++) {
        const z = D > s(W, T) ? I + 1 : I;
        c(W, T, k(y(z * v)));
      }
    }
    {
      const C = u - f * Math.tan(0.42 - d),
        H = 27,
        I = 188,
        D = C / 2;
      for (let W = Math.max(0, Math.floor(D - H * 3.2)); W < Math.min(Qo / 2, D + H * 3.2); W++)
        for (let z = Math.max(0, Math.floor(I - H * 3.2)); z < Math.min(288, I + H * 3.2); z++) {
          const q = Math.hypot(z + 0.5 - I, W + 0.5 - D) / H;
          if (q <= 1) c(z, W, q < 0.55 ? [255, 252, 228] : q < 0.82 ? [255, 244, 190] : [255, 226, 150]);
          else {
            const it = q < 1.35 ? 0.4 : q < 1.9 ? 0.2 : q < 2.8 ? 0.08 : 0;
            it && s(z, W) < 0.75 + (1.35 - Math.min(1.35, q)) * 0.4 && c(z, W, [255, 240, 200], it);
          }
        }
    }
    const A = [];
    for (let T = 0; T < 30; T++) {
      const C = (0.03 + 0.9 * Math.pow(_C.Yt(T * 13 + 901), 0.8)) * (Math.PI / 2),
        H = (_C.Yt(T * 13 + 902) - 0.5) * 1.5,
        I = 1 / Math.max(0.05, Math.sin(C));
      A.push({ e: C, az: H, dist: I, w: 150 + _C.Yt(T * 13 + 903) * 190, seed: T });
    }
    A.sort((T, C) => C.dist - T.dist);
    for (const T of A) {
      const C = u - f * Math.tan(T.e - d),
        H = 288 + ((f * Math.tan(T.az)) / Math.max(0.35, Math.cos(T.e - d))) * 0.55,
        I = 1 / T.dist,
        D = T.w * (0.2 + 0.62 * I),
        W = D * (0.16 + 0.34 * I);
      if (C + W < -40 || C - W * 1.6 > Qo + 20 || H + D < -40 || H - D > 616) continue;
      const z = [252, 253, 255],
        q = _C.Ko([232, 240, 250], k(T.e), 0.12),
        it = _C.Ko([214, 224, 240], [188, 202, 226], I),
        rt = [255, 250, 236],
        pt = 5 + (T.seed % 3),
        st = [];
      for (let sn = 0; sn < pt; sn++) {
        const to = sn / (pt - 1) - 0.5;
        st.push({
          x: H + to * D * 0.9 + (_C.Yt(T.seed * 31 + sn) - 0.5) * D * 0.1,
          y: C - W * (0.45 + 0.65 * (1 - Math.abs(to) * 1.6)) * _C.Yt(T.seed * 37 + sn * 3 + 1) + W * 0.2,
          r: D * (0.16 + 0.12 * (1 - Math.abs(to))) * (0.8 + 0.4 * _C.Yt(T.seed * 41 + sn)),
        });
      }
      const Mt = Math.max(0, Math.floor((C - W * 2.4) / 2)),
        _t = Math.min(Qo / 2, Math.ceil((C + W * 0.9) / 2)),
        se = Math.max(0, Math.floor((H - D) / 2)),
        Qe = Math.min(288, Math.ceil((H + D) / 2)),
        qe = C + W * (0.35 + 0.25 * (1 - I));
      for (let sn = Mt; sn < _t; sn++)
        for (let to = se; to < Qe; to++) {
          const un = to * 2 + 1,
            gt = sn * 2 + 1;
          if (gt > qe) continue;
          let Pt = 0,
            Qt = 1e9;
          for (const je of st) {
            const eo = (un - je.x) / je.r,
              Mn = (gt - je.y) / (je.r * (0.55 + 0.35 * I));
            eo * eo + Mn * Mn <= 1 && ((Pt = 1), (Qt = Math.min(Qt, Mn)));
          }
          if (!Pt) continue;
          const ke = (gt - (C - W * 1.6)) / (qe - (C - W * 1.6)),
            ie = ke > 0.86 ? it : ke > 0.6 ? _C.Ko(q, it, (ke - 0.6) / 0.26) : Qt < -0.55 ? z : q;
          c(to, sn, Qt < -0.82 && s(to, sn) < 0.5 ? rt : ie, 0.96);
        }
    }
    if (h < Qo) {
      const T = [46, 72, 90],
        C = _C.Ko(T, m, 0.4);
      for (let H = 0; H < 288; H++) {
        const I = H * 2,
          D = h - 28 - 18 * Math.sin(I * 0.011 + 1.2) - 12 * Math.sin(I * 0.027 + 0.4),
          W = h + 6 - 14 * Math.sin(I * 0.0085 + 3.1) - 8 * Math.sin(I * 0.031);
        for (let z = Math.max(0, Math.floor(D / 2)); z < Qo / 2; z++) {
          const q = z * 2;
          c(H, z, q >= W ? T : C);
        }
      }
    }
    return (l.putImageData(o, 0, 0), n);
  }

function Fl() {
    return _C.Cs ?? _C.px((typeof _C.lt == "number" ? _C.lt : 0) + 1);
  }

function Gu(t) {
    const e = _C.Fl();
    if (_C.La && _C.Ji === e) return;
    const n = _C.La,
      l = _C.Ji;
    ((_C.La = gx(e)),
      (_C.Ji = e),
      _C.kt && _C.kt.from && _C.kt.from !== n && _C.Zl(_C.kt.from),
      n && t && !_C.L && e > l
        ? (_C.kt =
            e >= 11 && l >= 10
              ? { from: n, fp: l, tp: e, f0: _C.Jn, dur: 150, quiet: !0 }
              : { from: n, fp: l, tp: e, f0: _C.Jn, dur: _C._u })
        : (n && _C.Zl(n), (_C.kt = null)));
  }

function mx(t) {
    return Math.min(Qo - 1024, Math.round((t * O6) / 2) * 2);
  }

let Mh = 0,
    bx = 0,
    wx = 0,
    vx = 0;

function Ah() {
    if (!_C.kt || _C.kt.quiet || !_C.kt.from) return null;
    if (_C.kt.swK == null) {
      const i = _C.wn(),
        c = i > 60;
      ((_C.kt.lng = c),
        (_C.kt.swK = c ? Math.min(1.4, 1 + (0.2 * i) / _C.X) : 1),
        (_C.kt.dur += _C.Ia.sw * (_C.kt.swK - 1)),
        (_C.kt.cm = i));
    }
    const t = Math.min(1, Math.max(0, (_C.Jn - _C.kt.f0 - _C.Ia.hold) / (_C.Ia.sw * _C.kt.swK)));
    if (t >= 1) return { e: 1, done: !0, edge: -1, cam: null };
    const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    if (!_C.kt.lng) return { e: t, ee: e, edge: Math.max(512, _C.X) * (1 - e), cam: null };
    const n = _C.kt.cm,
      l = (n + _C.X) * (1 - e),
      o = _C.at(l - _C.X * 0.25, 0, n);
    return { e: t, ee: e, edge: l - o, cam: o, wE: l };
  }

function I6() {
    const t = Ah();
    return t && !t.done && t.cam != null ? t.cam : null;
  }

function L6() {
    const t = Ah();
    return t && !t.done ? t.edge : -1;
  }

function D6() {
    if (!_C.kt || _C.kt.quiet || !_C.kt.from || !_C.kt.from.width) return;
    const t = Ah(),
      e = t ? t.e : 1;
    if (
      ((window.__v121tr = {
        e: +e.toFixed(3),
        done: e >= 1,
        cam: t && t.cam != null ? +t.cam.toFixed(1) : null,
        edge: t ? +t.edge.toFixed(1) : null,
      }),
      e >= 1)
    )
      return;
    const n = Math.round((t.edge * 2) / 4) * 4,
      l = bx,
      o = wx,
      i = vx;
    if (
      (_C.a.save(),
      _C.a.setTransform(1, 0, 0, 1, 0, 0),
      (_C.a.globalAlpha = 1),
      (_C.a.globalCompositeOperation = "source-over"),
      n > 0)
    ) {
      ((_C.a.fillStyle = "rgb(14,18,22)"), _C.a.fillRect(0, 0, _C.It.width, n));
      const s = Math.min(n - i, Qo - l);
      s > 0 && _C.a.drawImage(_C.kt.from, 0, l, 576, s, o, i, Math.max(576, _C.It.width), s);
    }
    const c = _C.Fa[_C.kt.tp].c[2];
    for (let s = 0; s < 4; s++)
      ((_C.a.fillStyle =
        "rgba(" + (c[0] | 0) + "," + (c[1] | 0) + "," + (c[2] | 0) + "," + (0.55 - s * 0.12).toFixed(2) + ")"),
        _C.a.fillRect(0, n - s * 4, _C.It.width, 4));
    for (let s = 0; s < 18; s++) {
      const f = Math.floor(_C.Yt(s * 7 + _C.kt.f0 + Math.floor(_C.Jn / 3)) * 288) * 2,
        u = n - 4 - Math.floor(_C.Yt(s * 11 + _C.Jn) * 24);
      ((_C.a.fillStyle = "rgba(255,255,240," + (0.5 + 0.5 * _C.Yt(s + _C.Jn)).toFixed(2) + ")"), _C.a.fillRect(f, u, 2, 2));
    }
    _C.a.restore();
  }

function kx(t, e, n) {
    if (!_C.La || !_C.La.width) return;
    const l = _C.mx(t);
    {
      const c = performance.now();
      ((_C.Jn += Mh ? Math.min(6, (c - Mh) / 16.667) : 1), (Mh = c));
    }
    if ((_C.a.setTransform(1, 0, 0, 1, 0, 0), _C.a.drawImage(_C.La, 0, l, 576, 1024, e, n, 576, 1024), _C.kt && _C.kt.quiet)) {
      const c = (_C.Jn - _C.kt.f0) / _C.kt.dur;
      c >= 1
        ? (_C.Zl(_C.kt.from), (_C.kt = null))
        : _C.kt.from &&
          _C.kt.from.width &&
          ((_C.a.globalAlpha = 1 - c * c * (3 - 2 * c)),
          _C.a.drawImage(_C.kt.from, 0, l, 576, 1024, e, n, 576, 1024),
          (_C.a.globalAlpha = 1));
    } else _C.kt && (_C.Jn - _C.kt.f0) / _C.kt.dur >= 1 && (_C.Zl(_C.kt.from), (_C.kt = null));
    ((bx = l), (wx = e), (vx = n));
    const o = _C.Fa[_C.Ji].st * (_C.kt ? 0.5 : 1);
    if (o > 0.04)
      for (let c = 0; c < 46; c++) {
        const s = Math.floor(_C.Yt(c * 3 + 701) * 288) * 2,
          f = Math.floor((Math.pow(_C.Yt(c * 3 + 702), 1.4) * dl) / 2) * 2 - l,
          u = 0.5 + 0.5 * Math.sin(_C.Jn * (0.03 + _C.Yt(c * 3 + 703) * 0.07) + c * 2.3);
        if (f < -4 || f > 1024) continue;
        const d = o * u * u * (_C.Fa[_C.Ji].pe <= 1 ? 1 : Math.max(0, 1 - (f + l) / dl));
        d < 0.05 ||
          ((_C.a.fillStyle = `rgba(240,244,255,${d.toFixed(2)})`),
          _C.a.fillRect(s + e, f + n, 2, 2),
          u > 0.9 &&
            _C.Yt(c * 3 + 704) > 0.6 &&
            ((_C.a.fillStyle = `rgba(240,244,255,${(d * 0.4).toFixed(2)})`),
            _C.a.fillRect(s + e - 2, f + n, 6, 2),
            _C.a.fillRect(s + e, f + n - 2, 2, 6)));
      }
    if (o > 0.15) {
      if (!_C.Fs && _C.Jn >= _C.Yu) {
        yx++;
        const c = (s) => _C.Yt(yx * 17 + s + 4242);
        ((_C.Fs = {
          x: 60 + c(1) * 456,
          y: 30 + c(2) * 420,
          a: c(3) < 0.5 ? 1 : -1,
          sl: 0.35 + c(4) * 0.5,
          len: 50 + c(5) * 120,
          sp: 6 + c(6) * 6,
          f: _C.Jn,
          dur: 28 + c(7) * 24,
        }),
          (_C.Yu = _C.Jn + (4 + 8 * c(8)) * 60));
      }
      if (_C.Fs) {
        const c = _C.Fs,
          s = _C.Jn - c.f;
        if (s > c.dur) _C.Fs = null;
        else {
          const f = s < c.dur * 0.7 ? 1 : 1 - (s - c.dur * 0.7) / (c.dur * 0.3),
            u = c.a,
            d = c.sl,
            h = Math.hypot(u, d),
            y = c.x + (u / h) * s * c.sp,
            x = c.y + (d / h) * s * c.sp,
            g = Math.min(c.len, s * c.sp);
          for (let b = 0; b < g; b += 2) {
            const m = (1 - b / g) * f * o,
              k = Math.round((y - (u / h) * b) / 2) * 2,
              v = Math.round((x - (d / h) * b) / 2) * 2;
            ((_C.a.fillStyle = b < 4 ? `rgba(255,255,255,${m.toFixed(2)})` : `rgba(190,215,255,${(m * 0.8).toFixed(2)})`),
              _C.a.fillRect(k + e, v + n, 2, 2));
          }
          ((_C.a.fillStyle = `rgba(255,255,255,${(0.35 * f * o).toFixed(2)})`),
            _C.a.fillRect(Math.round(y / 2) * 2 - 2 + e, Math.round(x / 2) * 2 + n, 6, 2),
            _C.a.fillRect(Math.round(y / 2) * 2 + e, Math.round(x / 2) * 2 - 2 + n, 2, 6));
        }
      }
    } else _C.Fs = null;
    const i = _C.Fa[_C.Ji];
    if (i.sun != null) {
      const c = dl + i.sun * 54 - l,
        s = 0.05 + 0.03 * Math.sin(_C.Jn * 0.03);
      (_C.a.save(), _C.a.translate(376 + e, c + n), _C.a.scale(1, 0.62));
      const f = _C.a.createRadialGradient(0, 0, 30, 0, 0, 150);
      (f.addColorStop(0, `rgba(255,220,160,${(s * 2.2).toFixed(3)})`),
        f.addColorStop(1, "rgba(255,220,160,0)"),
        (_C.a.fillStyle = f),
        _C.a.beginPath(),
        _C.a.arc(0, 0, 150, 0, 6.2832),
        _C.a.fill(),
        _C.a.restore());
    }
  }

const H6 = 43,
    Th = 46;

function HT() {
    if (!_C.kt || _C.kt.quiet) return;
    const t = (_C.Jn - _C.kt.f0) / _C.kt.dur,
      e = t * _C.kt.dur - _C.Ia.b0;
    if (e < 0 || t >= 1) return;
    const n = Math.min(1, e / _C.Ia.bin, (_C.kt.dur - t * _C.kt.dur) / _C.Ia.bout),
      l = H6;
    (_C.a.setTransform(2, 0, 0, 2, 0, 0),
      (_C.a.globalAlpha = n * 0.55),
      (_C.a.fillStyle = "rgb(6,6,14)"),
      _C.a.fillRect(0, l, _C.S, Th),
      (_C.a.globalAlpha = n),
      (_C.a.fillStyle = "rgb(236,190,90)"),
      _C.a.fillRect(18, l, _C.S - 36, 1),
      _C.a.fillRect(18, l + Th - 1, _C.S - 36, 1),
      _C.G("LEVEL " + (_C.lt + 1) + " - A NEW SKY", _C.S / 2, l + 5, 1.5, "rgb(214,222,226)", n, void 0, _C.S - 48));
    const o = _C.E0[_C.kt.tp],
      i = o.length > 11 ? 3 : 3.5;
    _C.G(o, _C.S / 2, l + 15, i, _C.tt, n, void 0, _C.S - 48);
    for (let c = 0; c < 10; c++) {
      const s = c <= _C.kt.tp;
      ((_C.a.fillStyle = s ? _C.tt : "rgba(214,222,226,0.35)"), _C.a.fillRect(_C.S / 2 - 49 + c * 10, l + 38, 6, 3));
    }
    ((_C.w.skyBan = { x: 0, y: l, w: _C.S, h: Th }), (_C.a.globalAlpha = 1));
  }

function Sx() {
    return !!(_C.lo && performance.now() - _C.lo.t < _C.a2 + _C.$h);
  }

function Rh(t, e, n, l, o, i, c, s) {
    ((_C.a.font = l + "px " + _C.Fr), (_C.a.fontKerning = "none"), (_C.a.textAlign = "center"), (_C.a.textBaseline = "middle"));
    let f = _C.a.measureText(t).width;
    if ((s && f > s && ((l = (l * s) / f), (_C.a.font = l + "px " + _C.Fr)), c)) {
      const u = Math.max(2, Math.floor(l / 0.4 / 12)) * 0.4;
      ((_C.a.globalAlpha = i), (_C.a.fillStyle = "#000"), _C.a.fillText(t, e + u, n + u));
    }
    ((_C.a.globalAlpha = i), (_C.a.fillStyle = o), _C.a.fillText(t, e, n));
  }

function B6() {
    let t = 0;
    const e = !!(_C.kt && !_C.kt.quiet);
    if (e) {
      const v = (_C.Jn - _C.kt.f0) / _C.kt.dur,
        A = v * _C.kt.dur - _C.Ia.b0;
      A >= 0 && v < 1 && (t = Math.min(1, A / _C.Ia.bin, (_C.kt.dur - v * _C.kt.dur) / _C.Ia.bout));
    }
    let n = 0;
    if (Sx()) {
      const v = performance.now() - _C.lo.t;
      n = v < _C.a2 ? 1 : Math.max(0, 1 - (v - _C.a2) / _C.$h);
    }
    const l = Math.max(t, n);
    if (l <= 0.001) return;
    const o = !!(_C.lo && (Sx() || (e && _C.lo.from === _C.lt))),
      i = o ? _C.Av(_C.lo.carry) : "",
      c = 0.4,
      s = _C.S / 2,
      f = e ? _C.kt.tp : _C.Fl(),
      u = ((o ? (i ? 350 : 322) : 300) / 1280) * _C.X,
      d = ((o ? (i ? 740 : 676) : 566) / 1280) * _C.X,
      h = 24 * c,
      y = _C.S - 24 * c;
    (_C.a.save(), _C.a.setTransform(2, 0, 0, 2, 0, 0));
    const f2 = e ? _C.kt.tp : _C.Fl(),
      k = _C.E0[f2] || _C.E0[_C.Fl()] || _C.E0[_C.E0.length - 1] || "",
      lv = _C.lt + 1,
      boss = lv % 10 === 0;
    const lab = boss
      ? "LEVEL " + lv + "  -  " + (lv % 20 === 0 ? "BOSS LEVEL: MONSTER" : "BOSS LEVEL: PUZZLE")
      : "LEVEL " + lv;
    let debtTxt = "";
    try {
      debtTxt = "DEBT NEEDED  $" + _C.Xt().debt;
    } catch (_) {
      debtTxt = "";
    }
    const cx = _C.S / 2,
      cy = _C.X * 0.27;
    _C.v126ShadowText(k, cx, cy, k.length > 11 ? 3 : 3.5, boss ? "rgb(255,206,110)" : "rgb(96,220,248)", l);
    _C.v126ShadowText(debtTxt, cx, cy + 24, 1.5, "rgb(255,110,110)", l);
    _C.v126ShadowText(lab, cx, cy + 40, 1.25, "rgb(236,240,244)", l);
    ((_C.w.skyBan = {
      x: cx - 110,
      y: cy - 16,
      w: 220,
      h: 72,
      card: true,
      paid: false,
      kept: "",
      v126: true,
      title: k,
      debt: debtTxt,
      level: lab,
    }),
      _C.a.restore(),
      (_C.a.globalAlpha = 1));
  }

function Eh() {
    const t = _C.Fl(),
      e = t > 0 ? t - 1 : 0;
    (_C.P0(!0), (_C.kt = { from: gx(e), fp: e, tp: t, f0: _C.Jn, dur: _C._u }));
  }

function P0(t) {
    return _C.kt
      ? !t && _C.Jn - _C.kt.f0 < 120
        ? !1
        : (_C.kt.lng && !_C.kt.quiet && (_C.vt = 0), _C.kt.from && _C.Zl(_C.kt.from), (_C.kt = null), !0)
      : !1;
  }

_C.Vu = [70, 112, 122];
let Ph = [40, 64, 72];
_C.Qi = null;
_C.O0 = [];

function N6() {
    if (_C.Qi) return;
    ((_C.Qi = document.createElement("canvas")), (_C.Qi.width = 576), (_C.Qi.height = 96));
    const t = _C.Qi.getContext("2d"),
      e = t.createImageData(576, 96),
      n = e.data,
      l = [];
    for (let o = 0; o < 30; o++) l.push([_C.Yt(o * 2 + 501) * 576, _C.Yt(o * 2 + 502) * 120 - 12]);
    for (let o = 0; o < 48; o++)
      for (let i = 0; i < 288; i++) {
        const c = i * 2 + 1,
          s = o * 2 + 1;
        let f = 1e9,
          u = 1e9;
        for (const x of l)
          for (const g of [-576, 0, 576]) {
            const b = Math.hypot(c - x[0] - g, s - x[1]);
            b < f ? ((u = f), (f = b)) : b < u && (u = b);
          }
        const d = u - f;
        if (d > 3.2) continue;
        const h = Math.pow(1 - o / 48, 1.3),
          y = (d < 1.6 ? 1 : 0.5) * h;
        if (!(y < 0.05))
          for (let x = 0; x < 2; x++)
            for (let g = 0; g < 2; g++) {
              const b = ((o * 2 + x) * 576 + i * 2 + g) * 4;
              ((n[b] = 196), (n[b + 1] = 240), (n[b + 2] = 246), (n[b + 3] = Math.round(255 * y)));
            }
      }
    t.putImageData(e, 0, 0);
  }

const W6 = {
      price: 500,
      pivot: [134.5, 62],
      len: 16,
      grav: 0.011,
      damp: 0.07,
      drive: 0.7,
      beamLen: 1 / 0,
      passMaxPx: 20,
      col: "255,46,46",
      core: "255,150,140",
      width: 0.5,
      glow: 1.6,
      dot: 1.5,
    },
    _6 = 3,
    Y6 = { 1: {} };

_C.Qn = !1;
_C.di = !1;
_C.Mx = 1;
_C.re = { th: 0, om: 0, hx: null, hx1: null, f: -1, tip: null, end: null, hit: null, still: 0 };

function Nc() {
    let t = { ...W6 };
    for (let e = 1; e <= _C.Mx; e++) Object.assign(t, Y6[e] || {});
    return t;
  }

function Is() {
    ((_C.re.th = 0), (_C.re.om = 0), (_C.re.hx = null), (_C.re.hx1 = null), (_C.re.still = 0));
  }

function Ax(t) {
    const e = _C.Nc();
    _C.re.hx == null && (_C.re.hx = _C.re.hx1 = t);
    const n = t - 2 * _C.re.hx + _C.re.hx1;
    ((_C.re.hx1 = _C.re.hx),
      (_C.re.hx = t),
      (_C.re.om += -e.grav * Math.sin(_C.re.th) - ((n * e.drive) / e.len) * Math.cos(_C.re.th)),
      (_C.re.om *= 1 - e.damp),
      (_C.re.th += _C.re.om),
      Math.abs(_C.re.th) < 0.003 && Math.abs(_C.re.om) < 4e-4 ? ((_C.re.th = 0), (_C.re.om = 0), _C.re.still++) : (_C.re.still = 0));
  }

function Tx(t, e, n, l, o) {
    const i = _C.Nc(),
      c = i.passMaxPx,
      s = [];
    o = o ?? 1 / 0;
    let f = i.beamLen;
    (l > 1e-6 && (f = Math.min(f, (_C.xt - e) / l + 1)),
      n < -1e-6 && (f = Math.min(f, -t / n + 1)),
      n > 1e-6 && (f = Math.min(f, (_C.S - t) / n + 1)),
      isFinite(f) || (f = 4e3));
    const u = Math.min(t, t + n * f) - 1,
      d = Math.max(t, t + n * f) + 1,
      h = Math.min(e, e + l * f) - 1,
      y = Math.max(e, e + l * f) + 1,
      x = (m) => m.bounds.max.x >= u && m.bounds.min.x <= d && m.bounds.max.y >= h && m.bounds.min.y <= y,
      g = [];
    for (const m of _C.Nt) m.body && !m.gone && s.push(m.body);
    for (const m of _C.ca) m.body && !m.gone && s.push(m.body);
    for (const m of _C.Tt) m.body && !m.gone && s.push(m.body);
    for (const m of s) x(m) && g.push(m);
    const b = [];
    for (const m of _C.Fe) {
      const k = _C.$t[m.pane];
      if (m.alive && k && k.S > 0 && k.h * 2 > c + 1e-9) for (const v of m.bodies) x(v) && b.push(v);
    }
    for (let m = 0; m <= f; m += 1) {
      const k = t + n * m,
        v = e + l * m;
      if (k < 0 || k > _C.S) return { x: _C.at(k, 0, _C.S), y: v, hit: "wall", d: m };
      if (v >= _C.xt) return { x: k, y: _C.xt, hit: "floor", d: m };
      if (v > o) return { x: k, y: v, hit: "off", d: m };
      if (b.length) {
        const A = _C.hc.point(b, { x: k, y: v });
        if (A.length) {
          const T = A[0].seg || (A[0].parent && A[0].parent.seg);
          return { x: k, y: v, hit: "pane", pane: T ? T.pane : -1, d: m };
        }
      }
      if (g.length && _C.hc.point(g, { x: k, y: v }).length) return { x: k, y: v, hit: "solid", d: m };
    }
    return { x: t + n * f, y: e + l * f, hit: "max", d: f };
  }

function Rx(t, e) {
    const n = _C.Nc();
    return { x: n.pivot[0] + (_C.Ms - 154.25) + t, y: n.pivot[1] + e };
  }

function Ex(t, e) {
    const n = Math.round(t * 2) / 2,
      l = Math.round(e * 2) / 2;
    (_C.N("rgba(0,0,0,0.28)", n - 2, l - 1, 4.5, 4),
      _C.N("rgb(24,24,30)", n - 2, l - 2.5, 4, 5),
      _C.N("rgb(24,24,30)", n - 2.5, l - 2, 5, 4),
      _C.N("rgb(150,154,166)", n - 1.5, l - 2, 3, 4),
      _C.N("rgb(150,154,166)", n - 2, l - 1.5, 4, 3),
      _C.N("rgb(222,226,236)", n - 1.5, l - 2, 2, 0.5),
      _C.N("rgb(222,226,236)", n - 2, l - 1.5, 0.5, 1.5),
      _C.N("rgb(250,250,255)", n - 1.5, l - 1.5, 0.5, 0.5),
      _C.N("rgb(96,100,112)", n + 1.5, l - 1, 0.5, 2.5),
      _C.N("rgb(96,100,112)", n - 1, l + 1.5, 2.5, 0.5),
      _C.N("rgb(60,62,72)", n - 1, l - 0.25, 2, 0.5),
      _C.N("rgb(190,194,204)", n - 1, l + 0.25, 2, 0.25));
  }

function G6(t, e) {
    const n = Rx(t, e);
    (Ex(n.x, n.y - _6),
      _C.N("rgb(200,204,214)", n.x - 1, n.y - 0.5, 2, 0.5),
      _C.N("rgb(200,204,214)", n.x - 1.5, n.y, 0.5, 1),
      _C.N("rgb(200,204,214)", n.x + 1, n.y, 0.5, 1),
      _C.N("rgb(150,154,166)", n.x - 1, n.y + 1, 2, 0.5));
  }

function V6(t, e) {
    if (!_C.Qn || _C.L) return;
    const n = _C.Nc(),
      l = Rx(t, e),
      o = Math.max(0, Math.min(6, _C.O - _C.re.f));
    if (_C.re.f < 0 || _C.O < _C.re.f) (_C.Is(), Ax(_C.et.x));
    else for (let u = 0; u < o; u++) Ax(_C.et.x);
    ((_C.re.f = _C.O), G6(t, e));
    const i = Math.sin(_C.re.th),
      c = Math.cos(_C.re.th),
      s = { x: l.x + i * n.len, y: l.y + c * n.len };
    if (((_C.re.tip = s), _C.yt === "aim" && !_C.He)) {
      const u = _C.Tx(s.x, s.y, i, c);
      ((_C.re.end = u), (_C.re.hit = u.hit));
      const d = 0.85 + 0.15 * Math.sin(_C.O * 0.7);
      if (
        (_C.a.save(),
        (_C.a.lineCap = "butt"),
        (_C.a.strokeStyle = `rgba(${n.col},${(0.16 * d).toFixed(3)})`),
        (_C.a.lineWidth = n.glow),
        _C.a.beginPath(),
        _C.a.moveTo(s.x, s.y),
        _C.a.lineTo(u.x, u.y),
        _C.a.stroke(),
        (_C.a.strokeStyle = `rgba(${n.col},${(0.9 * d).toFixed(3)})`),
        (_C.a.lineWidth = n.width),
        _C.a.beginPath(),
        _C.a.moveTo(s.x, s.y),
        _C.a.lineTo(u.x, u.y),
        _C.a.stroke(),
        _C.a.restore(),
        u.hit !== "off" && u.hit !== "max")
      ) {
        const h = Math.round(u.x * 2) / 2,
          y = Math.round(u.y * 2) / 2;
        (_C.N(`rgba(${n.col},${(0.3 * d).toFixed(2)})`, h - 1.5, y - 1.5, 3.5, 3.5),
          _C.N(`rgb(${n.core})`, h - n.dot / 2, y - n.dot / 2, n.dot, n.dot),
          _C.N("rgba(255,255,255,0.8)", h - 0.25, y - 0.25, 0.5, 0.5));
      }
    } else ((_C.re.end = null), (_C.re.hit = null));
    (_C.a.save(), _C.a.translate(l.x, l.y), _C.a.rotate(-_C.re.th));
    for (let u = 0; u < 3; u++)
      _C.N(u % 2 ? "rgb(150,154,166)" : "rgb(214,218,228)", -0.5 + (u % 2) * 0.25, u * 1.5 + 0.5, u % 2 ? 0.5 : 1, 1.5);
    const f = n.len - 5;
    (_C.N("rgb(16,16,22)", -2, 4.5, 4, f + 1),
      _C.N("rgb(150,156,170)", -1.5, 5, 3, f - 0.5),
      _C.N("rgb(228,232,240)", -1, 5, 0.5, f - 1),
      _C.N("rgb(96,100,112)", 1, 5, 0.5, f - 0.5),
      _C.N("rgb(54,54,64)", -1.5, 5, 3, 1.5),
      _C.N("rgb(200,204,214)", -0.5, 4.5, 1, 0.5),
      _C.N("rgb(210,36,36)", -1, 8, 2, 1.5),
      _C.N("rgb(255,110,100)", -0.5, 8, 0.5, 0.5),
      _C.N("rgb(54,54,64)", -1.5, n.len - 1.5, 3, 1),
      _C.N("rgb(255,70,60)", -1, n.len - 0.5, 2, 0.5),
      _C.N("rgba(255,210,200,0.95)", -0.5, n.len - 0.5, 0.5, 0.5),
      _C.a.restore());
  }

function K6(t, e, n) {
    (_C.a.save(), _C.a.translate(t, e), _C.a.scale(n, n), Ex(-6, -4.5));
    for (let l = 0; l < 3; l++) _C.N("rgb(214,218,228)", -6.5, -1.5 + l * 1.5, 1, 1);
    (_C.a.rotate(-0.25),
      _C.N("rgb(20,20,26)", -7.5, 2.5, 3, 9),
      _C.N("rgb(170,176,190)", -7, 3, 2, 8),
      _C.N("rgb(255,90,80)", -7, 10, 2, 1),
      _C.a.restore(),
      (_C.a.fillStyle = "rgba(255,46,46,0.75)"),
      _C.a.fillRect(t - 4 * n, e + 11 * n, 0.5, 9 * n),
      _C.N("rgb(255,150,140)", t - 4 * n - 0.5, e + 20 * n, 1.5, 1.5));
  }

function U6() {
    (X6(), P6(), E6(), N6(), _C.Gu(!0));
  }

function X6() {
    const t = _C.j.bg,
      e = Math.round((_C.no + _C.X5) * 2),
      n = Math.round(_C.Ct * 2),
      l = Math.round(_C.xt * 2);
    ((_C.po = document.createElement("canvas")), (_C.po.width = 576), (_C.po.height = e));
    const o = _C.po.getContext("2d");
    o.imageSmoothingEnabled = !1;
    const i = (g, b, m) => o.drawImage(t, 0, g, 576, b, 0, m, 576, b),
      c = (g, b, m, k) => {
        let v = g,
          A = 0;
        const T = k - m;
        for (; v < b;) {
          const C = Math.min(T, b - v);
          if (A % 2 === 0) i(m, C, v);
          else for (let H = 0; H < C; H++) i(k - 1 - H, 1, v + H);
          ((v += C), A++);
        }
      };
    {
      const g = document.createElement("canvas");
      ((g.width = 576), (g.height = 6));
      const b = g.getContext("2d");
      b.drawImage(t, 0, 842, 576, 6, 0, 0, 576, 6);
      const m = b.getImageData(0, 0, 576, 6).data;
      let k = 0,
        v = 0,
        A = 0,
        T = 0;
      for (let C = 0; C < m.length; C += 4) ((k += m[C]), (v += m[C + 1]), (A += m[C + 2]), T++);
      ((g.width = g.height = 0),
        (Ph = [(k / T) | 0, (v / T) | 0, (A / T) | 0]),
        (_C.Vu = _C.Ko(Ph, [104, 160, 172], 0.42).map((C) => C | 0)));
    }
    if (_C.B.noWater) {
      const g = o.createLinearGradient(0, l - 700, 0, l);
      (g.addColorStop(0, "rgba(40,26,20,0)"),
        g.addColorStop(1, "rgba(40,26,20,0.35)"),
        (o.fillStyle = g),
        o.fillRect(0, l - 700, 576, 700),
        i(979, 45, l),
        Px(o, l, e));
      return;
    }
    const s = 500,
      f = 272;
    {
      const g = o.createLinearGradient(0, n + 6, 0, n + 70);
      (g.addColorStop(0, `rgb(${_C.Vu})`),
        g.addColorStop(1, `rgb(${Ph})`),
        (o.fillStyle = g),
        o.fillRect(0, n + 6, 576, 64));
    }
    const u = n + 70,
      d = l - u,
      h = 58,
      y = 79;
    i(842, h, u);
    {
      const g = document.createElement("canvas");
      ((g.width = 576), (g.height = 70));
      const b = g.getContext("2d");
      b.drawImage(t, 0, 905, 576, 70, 0, 0, 576, 70);
      const m = b.getImageData(0, 0, 576, 70).data;
      g.width = g.height = 0;
      const k = _C.cl(97),
        v = u + h,
        A = l - y;
      let T = 0,
        C = 0,
        H = 0,
        I = 0;
      for (let W = 0; W < m.length; W += 16) ((T += m[W]), (C += m[W + 1]), (H += m[W + 2]), I++);
      ((T = Math.round(T / I)), (C = Math.round(C / I)), (H = Math.round(H / I)));
      for (let W = 0; W < 576; W += 4) {
        let z = v;
        for (; z < A;) {
          const q = 4 * (1 + Math.floor(k() * 3));
          let it;
          do it = Math.floor(k() * 576);
          while (it > 226 && it < 386);
          const rt = (Math.floor(k() * 70) * 576 + it) * 4,
            pt = 0.5;
          ((o.fillStyle = `rgb(${Math.round(m[rt] * pt + T * (1 - pt))},${Math.round(m[rt + 1] * pt + C * (1 - pt))},${Math.round(m[rt + 2] * pt + H * (1 - pt))})`),
            o.fillRect(W, z, 4, Math.min(q, A - z)),
            (z += q));
        }
      }
      const D = (W, z, q) => {
        const it = o.createLinearGradient(0, W, 0, z);
        (it.addColorStop(q ? 0 : 1, `rgba(${T},${C},${H},0.85)`),
          it.addColorStop(q ? 1 : 0, `rgba(${T},${C},${H},0)`),
          (o.fillStyle = it),
          o.fillRect(0, W, 576, z - W));
      };
      (D(v - 12, v + 28, !0), D(A - 28, A + 16, !1));
    }
    i(900, y, l - y);
    const x = o.createLinearGradient(0, u, 0, l);
    (x.addColorStop(0, "rgba(6,9,14,0)"),
      x.addColorStop(0.35, "rgba(6,9,14,0.3)"),
      x.addColorStop(1, "rgba(6,9,14,0.5)"),
      (o.fillStyle = x),
      o.fillRect(0, u, 576, d),
      i(979, 45, l),
      Px(o, l, e));
  }

function Px(t, e, n) {
    const l = e + 45;
    t.drawImage(_C.j.bg, 0, 1020, 576, 4, 0, l, 576, 4);
    const o = t.createLinearGradient(0, l + 4, 0, n);
    (o.addColorStop(0, "rgb(30,27,28)"),
      o.addColorStop(1, "rgb(12,11,12)"),
      (t.fillStyle = o),
      t.fillRect(0, l + 4, 576, n - l - 4));
  }

function z6(t) {
    const e = document.createElement("canvas");
    ((e.width = 576), (e.height = t));
    const n = e.getContext("2d");
    n.imageSmoothingEnabled = !1;
    for (let l = 0; l < t; l++) {
      const o = 112 + ((_C.Yt(l * 17 + t) * 26) | 0) + (l % 3 === 0 ? 8 : 0);
      ((n.fillStyle = `rgb(${o},${o + 2},${o + 6})`), n.fillRect(0, l, 576, 1));
    }
    for (let l = 10; l < 576; l += 24)
      for (const o of [3, t >> 1, t - 5])
        o < 1 ||
          o > t - 3 ||
          ((n.fillStyle = "rgb(70,74,80)"),
          n.fillRect(l, o, 3, 3),
          (n.fillStyle = "rgb(200,204,210)"),
          n.fillRect(l, o, 2, 2),
          (n.fillStyle = "rgb(240,242,245)"),
          n.fillRect(l, o, 1, 1));
    return (
      (n.fillStyle = "rgba(255,255,255,0.35)"),
      n.fillRect(0, 0, 576, 1),
      (n.fillStyle = "rgba(0,0,0,0.55)"),
      n.fillRect(0, t - 1, 576, 1),
      (n.fillStyle = "rgba(0,0,0,0.2)"),
      n.fillRect(0, 1, 576, 1),
      e
    );
  }

function Oh(t, e, n) {
    if (n) return z6(t);
    const l = document.createElement("canvas");
    ((l.width = 576), (l.height = t));
    const o = l.getContext("2d");
    o.imageSmoothingEnabled = !1;
    const i = (u, d, h) => o.drawImage(u, 0, d, 576, 1, 0, h, 576, 1),
      c = t <= 7 ? [0, 1] : [0, 1, 2],
      s = [10, 11, 12],
      f = t - c.length - s.length;
    c.forEach((u, d) => i(_C.j.pane0, u, d));
    for (let u = 0; u < f; u++) {
      const d = u % 40,
        h = 4 + (d < 20 ? d : 39 - d);
      i(_C.j.pane1, h, c.length + u);
    }
    if (
      (s.forEach((u, d) => i(_C.j.pane2, u, t - s.length + d)),
      e > 0 &&
        ((o.fillStyle = `rgba(110,150,190,${Math.min(0.18, 0.018 * e)})`),
        o.fillRect(0, c.length, 576, Math.max(0, f))),
      (o.fillStyle = "rgba(255,255,255,0.45)"),
      o.fillRect(0, 0, 576, 1),
      (o.fillStyle = "rgba(200,235,255,0.18)"),
      o.fillRect(0, 1, 576, 1),
      (o.fillStyle = "rgba(0,0,0,0.4)"),
      o.fillRect(0, t - 1, 576, 1),
      e > 0 && ((o.fillStyle = "rgba(120,200,230,0.07)"), o.fillRect(0, 2, 576, Math.max(0, t - 4))),
      f > 2)
    ) {
      for (let u = (_C.Yt(t * 31 + e * 7) * 60) | 0; u < 576; u += 56 + ((_C.Yt(u + t) * 60) | 0)) {
        const d = 2 + ((_C.Yt(u * 3 + 1) * 3) | 0) * 2;
        for (let h = c.length; h < t - s.length; h++) {
          const y = u + (h - c.length);
          ((o.fillStyle = "rgba(225,240,255,0.16)"),
            o.fillRect(y, h, d, 1),
            (o.fillStyle = "rgba(255,255,255,0.2)"),
            o.fillRect(y, h, 1, 1));
        }
      }
      for (let u = 0; u < 12; u++) {
        const d = (_C.Yt(u * 5 + t * 13 + 1) * 574) | 0,
          h = c.length + ((_C.Yt(u * 5 + t * 13 + 2) * Math.max(1, f - 1)) | 0);
        ((o.fillStyle = "rgba(235,245,255,0.28)"),
          o.fillRect(d, h, 2, 2),
          (o.fillStyle = "rgba(255,255,255,0.5)"),
          o.fillRect(d, h, 1, 1));
      }
    }
    return l;
  }

_C.Tt = [];
let Ku = [];
_C.Je = null;

_C.qi = { k: 0.4, dissF: 14, drag: 0.8, ballF: 120 };
_C.Wc = { h: 7, damp: 0.45, vmax: 1.2 };

function Ch(t) {
    const e = t.k;
    if (e === "ghost") return [["r", 0, 0, t.len, 6]];
    if (e === "star" || e === "splitter") return null;
    if (e === "paddle") return [["r", 0, 0, t.len, 7, t.tilt || 0]];
    if (e === "shark") return [["r", (-(t.face || 1) * _C.Gn.L) / 4, 1, _C.Gn.L / 2, _C.Gn.H - 2]];
    if (e === "megalodon") return [["r", (-(t.face || 1) * _C.Mgd.L) / 4, 1, _C.Mgd.L / 2, _C.Mgd.H - 2]];
    if (e === "dpane") return [["r", 0, 0, t.len, t.th, t.tilt]];
    if (e === "vessel") {
      const n = _C.Hi[t.v];
      return [
        ["r", -(n.hw + n.t / 2), (n.top + n.bot + n.t) / 2, n.t, n.bot + n.t - n.top],
        ["r", n.hw + n.t / 2, (n.top + n.bot + n.t) / 2, n.t, n.bot + n.t - n.top],
        ["r", 0, n.bot + n.t / 2, 2 * (n.hw + n.t), n.t],
      ];
    }
    if (e === "rotor") return [["r", 0, 0, t.len, 6]];
    if (e === "slab") return [["r", 0, 0, t.len, t.h || 10, t.tilt || 0]];
    if (e === "spinner") {
      const n = [["c", 0, 0, 4]];
      for (let l = 0; l < t.bars; l++) n.push(["r", 0, 0, 2 * t.R, 5, (l * Math.PI) / t.bars]);
      return n;
    }
    if (e === "diamond")
      return [
        [
          "p",
          [
            [0, -t.hh],
            [t.hw, -t.hh * 0.35],
            [0, t.hh],
            [-t.hw, -t.hh * 0.35],
          ],
        ],
      ];
    if (e === "piggy") return [["r", 0, 0, 30, 18]];
    if (e === "shot") {
      const n = _C.ln,
        l = n.t / 2,
        o = n.bot + n.t - n.top - l,
        i = (n.top + l + n.bot + n.t) / 2;
      return [
        ["r", -(n.hw + l), i, n.t, o],
        ["r", n.hw + l, i, n.t, o],
        ["r", 0, n.bot + n.t / 2, 2 * (n.hw + n.t), n.t],
        ["c", -(n.hw + l), n.top + l, l],
        ["c", n.hw + l, n.top + l, l],
      ];
    }
    return e === "hippo"
      ? t.full
        ? [
            ["r", 0, 9, 40, 12],
            ["c", 0, 5, 18],
            ["r", 0, -13.6, 7, 1.6],
          ]
        : [
            ["r", 0, 9, 40, 12],
            ["c", -13.5, -2.5, 3.5],
            ["c", 13.5, -2.5, 3.5],
          ] /* v123hipporefine: rounded cheeks */
      : e === "slot"
        ? [
            ["r", -16, 5, 8, 34],
            ["r", 16, 5, 8, 34],
            ["r", 0, 17, 40, 10],
          ]
        : e === "wheel"
          ? [
              ["r", -15.5, 2, 5, 24],
              ["r", 15.5, 2, 5, 24],
              ["r", 0, 12, 36, 5],
            ]
          : e === "conveyor"
            ? [["r", 0, 0, t.len, 8]]
            : e === "ice"
              ? [["r", 0, 0, t.len, 5, t.tilt]]
              : e === "pendulum"
                ? [["r", 0, t.L, 22, 13]]
                : e === "trapdoor"
                  ? [["r", (t.s * t.len) / 2, 0, t.len, 5]]
                  : _C.Id[e]
                    ? _C.NA(t)
                    : e === "magnet"
                      ? [["r", 0, 0, 18, 12]]
                      : e === "spikes"
                        ? [["r", 0, -2.5, t.w, 5]]
                        : e === "pool"
                          ? [
                              ["r", 0, -2, t.w, 4],
                              ["r", -t.w / 2 + 1.5, -4 - t.d / 2, 3, t.d + 4],
                              ["r", t.w / 2 - 1.5, -4 - t.d / 2, 3, t.d + 4],
                            ]
                          : null;
  }

function j6() {
    ((_C.Tt = (_C.B.objs || []).map((t, e) => ({
      ...t,
      i: e,
      tilt: t.k === "ice" ? t.ang : t.tilt || 0,
      face: t.k === "shark" || t.k === "megalodon" ? (Math.cos(t.mv.ph) >= 0 ? 1 : -1) : t.face,
      ang: 0,
      dmg: 0,
      sc: 1,
      gone: !1,
      cr: [],
      hitT: {},
      t0: 0,
    }))),
      (Ku = []),
      (_C.Je = null));
    for (const t of _C.Tt) {
      if (t.k === "pool" || t.k === "goo" || t.k === "spikes") {
        const l = _C.$t[t.pane];
        l && (t.y = l.y);
      }
      (t.floorV && (t.y = _C.xt - (_C.Hi[t.v].bot + _C.Hi[t.v].t)),
        t.k === "shot" && t.onFloor && (t.y = _C.xt - (_C.ln.bot + _C.ln.t)),
        t.float && _C.Ct < _C.xt && (t.y = _C.Ct + _C.qo.d0 - (_C.ln.bot + _C.ln.t)),
        (t.x0 = t.x),
        (t.y0 = t.y));
      const e = _C.Ch(t);
      if (!e) continue;
      const n = e.map((l) => {
        const o = {
          isStatic: !t.float && t.k !== "rotor",
          friction: t.k === "ice" ? 0 : t.k === "conveyor" ? 0.9 : t.k === "shot" ? 0.2 : 0.3,
          frictionStatic: t.k === "ice" ? 0 : 0.5,
          restitution: t.k === "spikes" ? 0.1 : 0.2,
          label: "obj",
        };
        return l[0] === "c"
          ? _C.on.circle(t.x + l[1], t.y + l[2], l[3], o, 16)
          : l[0] === "p"
            ? _C.on.fromVertices(t.x, t.y, [l[1].map((i) => ({ x: i[0], y: i[1] }))], o)
            : _C.on.rectangle(t.x + l[1], t.y + l[2], l[3], l[4], { ...o, angle: l[5] || 0 });
      });
      if (
        (t.float && n.length > 1
          ? ((t.body = _C.ot.create({ parts: n, label: "obj", frictionAir: 0 })), k3(t))
          : n.length > 1
            ? ((t.body = _C.ot.create({ parts: n, label: "obj" })), _C.ot.setStatic(t.body, !0))
            : (t.body = n[0]),
        e[0][0] === "p")
      ) {
        const l = _C.dc.centre(e[0][1].map((o) => ({ x: o[0], y: o[1] })));
        _C.ot.setPosition(t.body, { x: t.x + l.x, y: t.y + l.y });
      }
      (t.k === "rotor" &&
        (_C.ot.setDensity(t.body, _C.Df.dens),
        (t.body.frictionAir = _C.Df.air),
        (t.pin = Matter.Constraint.create({
          pointA: { x: t.x, y: t.y },
          bodyB: t.body,
          pointB: { x: 0, y: 0 },
          stiffness: 1,
          length: 0,
        })),
        _C.jt.add(_C.xe, t.pin)),
        (t.body.obj = t));
      for (const l of t.body.parts) l.obj = t;
      if (
        ((t.cx = t.body.position.x - t.x),
        (t.cy = t.body.position.y - t.y),
        (t.a0 = _C.Fh(t)),
        (t.eatA = 0),
        t.pass && t.k !== "shot")
      ) {
        t.body.collisionFilter.group = -9;
        for (const l of t.body.parts) l.collisionFilter.group = -9;
      }
      _C.jt.add(_C.xe, t.body);
    }
  }

function hippoFull(t) {
    /* v123hippo: full hippo = solid closed mouth, balls bounce off */ if (
      !t ||
      t.k !== "hippo" ||
      t.hippoClosed ||
      !t.body
    )
      return;
    t.hippoClosed = !0;
    const e = t.body,
      l = [
        ["r", 0, 9, 40, 12],
        ["c", 0, 5, 18],
        ["r", 0, -13.6, 7, 1.6],
      ].map((o) =>
        o[0] === "c"
          ? _C.on.circle(
              t.x + o[1],
              t.y + o[2],
              o[3],
              { isStatic: !0, friction: 0.3, frictionStatic: 0.5, restitution: 0.2, label: "obj" },
              16,
            )
          : _C.on.rectangle(t.x + o[1], t.y + o[2], o[3], o[4], {
              isStatic: !0,
              friction: 0.3,
              frictionStatic: 0.5,
              restitution: 0.2,
              label: "obj",
            }),
      );
    const n = _C.ot.create({ parts: l, label: "obj" });
    _C.ot.setStatic(n, !0);
    n.obj = t;
    for (const o of n.parts) {
      o.obj = t;
      o.collisionFilter.group = e.collisionFilter.group;
    }
    n.collisionFilter.group = e.collisionFilter.group;
    try {
      _C.jt.remove(_C.xe, e);
    } catch (o) {}
    t.body = n;
    _C.jt.add(_C.xe, n);
  }

function Fh(t) {
    let e = 0;
    for (const n of _C.Ch(t) || [])
      n[0] === "r" ? (e += n[3] * n[4]) : n[0] === "c" ? (e += Math.PI * n[3] * n[3]) : (e += 2 * t.hw * t.hh * 0.83);
    return e;
  }

function Uu(t, e) {
    const n = e / 60;
    if (t.mv && t.mv.alt) {
      const l = t.mv.A,
        o = t.mv.P,
        i = t.mv.fast || 3,
        c = o,
        s = o / i,
        f = c + s,
        u = (((n + (t.mv.ph || 0)) % f) + f) % f;
      return { x: u < c ? t.x0 - l + 2 * l * (u / c) : t.x0 + l - 2 * l * ((u - c) / s), y: t.y0, a: 0 };
    }
    if (t.mv) {
      const l = Math.sin((2 * Math.PI * n) / t.mv.P + t.mv.ph);
      return { x: t.x0 + (t.mv.ax === "x" ? t.mv.A * l : 0), y: t.y0 + (t.mv.ax === "y" ? t.mv.A * l : 0), a: 0 };
    }
    if (t.k === "spinner") return { x: t.x0, y: t.y0, a: t.w * e };
    if (t.k === "pendulum") return { x: t.x0, y: t.y0, a: -t.A * Math.sin((2 * Math.PI * n) / t.P + t.ph) };
    if (t.k === "trapdoor") {
      const l = t.P,
        o = ((n + t.ph) % l) / l,
        i = 0.07;
      let c = o < 0.6 ? 0 : o < 0.6 + i ? (o - 0.6) / i : o < 0.92 - i ? 1 : o < 0.92 ? (0.92 - o) / i : 0;
      return { x: t.x0, y: t.y0, a: t.s * c * 1.45 };
    }
    return { x: t.x0, y: t.y0, a: 0 };
  }

function $6() {
    for (let t = 0; t < _C.$t.length; t++) {
      const e = _C.$t[t];
      if (!e.mv) continue;
      const n = J6(e.y00 + e.mv.A * Math.sin((2 * Math.PI * (_C.O / 60)) / e.mv.P + e.mv.ph)),
        l = n - e.y;
      if (l) {
        ((e.y = n), (e.vy = l), _C.Jo[t] && (_C.Jo[t].y0 += l));
        for (const o of _C.Fe)
          if (o.pane === t) {
            o.y += l;
            for (const i of o.bodies) _C.ot.translate(i, { x: 0, y: l });
          }
        for (const o of _C.Tt) o.pane === t && !o.gone && (o.y0 += l);
        for (const o of _C.Wt) {
          if (o.dissolved) continue;
          const i = _C.Et * (o.sc || 1);
          l < 0 &&
            o.position.x > 0 &&
            Math.abs(o.position.y + i - n) < 2.5 &&
            _C.Fe.some((c) => c.alive && c.pane === t && o.position.x >= c.x0 && o.position.x <= c.x1) &&
            _C.ot.translate(o, { x: 0, y: l });
        }
      }
    }
  }

const J6 = (t) => Math.round(t * 4) / 4;

function Q6() {
    for (const t of _C.ca) {
      if (!t.mv || t.gone || !t.body) continue;
      t.bx0 == null && ((t.bx0 = t.x), (t.by0 = t.y));
      const e = Math.sin((2 * Math.PI * (_C.O / 60)) / t.mv.P + t.mv.ph),
        n = t.bx0 + (t.mv.ax === "x" ? t.mv.A * e : 0),
        l = t.by0 + (t.mv.ax === "y" ? t.mv.A * e : 0);
      ((t.vx = n - t.x), (t.vy = l - t.y), (t.x = n), (t.y = l), _C.ot.setPosition(t.body, { x: n, y: l }));
    }
    for (const t of _C.Tt) {
      if (t.gone) continue;
      if (t.float || t.k === "rotor") {
        ((t.vx = t.vy = t.w1 = 0),
          t.k === "rotor" &&
            t.body &&
            (_C.ot.setPosition(t.body, { x: t.x0, y: t.y0 }),
            _C.ot.setVelocity(t.body, { x: 0, y: 0 }),
            _C.ot.setAngularVelocity(t.body, _C.at(t.body.angularVelocity, -_C.Df.wmax, _C.Df.wmax)),
            (t.ang = t.body.angle),
            (t.x = t.x0),
            (t.y = t.y0)));
        continue;
      }
      if (t.k === "shark" || t.k === "megalodon") {
        let l;
        if (t.mv && t.mv.alt) {
          const o = _C.O / 60,
            i = t.mv.P,
            c = t.mv.fast || 3,
            s = i + i / c;
          l = (((o + (t.mv.ph || 0)) % s) + s) % s < i ? 1 : -1;
        } else l = Math.cos((2 * Math.PI * (_C.O / 60)) / t.mv.P + t.mv.ph) >= 0 ? 1 : -1;
        l !== t.face && ((t.face = l), (t.cx = (-l * (t.k === "megalodon" ? _C.Mgd.L : _C.Gn.L)) / 4));
      }
      const e = _C.Uu(t, _C.O),
        n = _C.Uu(t, _C.O + 1);
      if (
        ((t.vx = n.x - e.x),
        (t.vy = n.y - e.y),
        (t.w1 = n.a - e.a),
        t.body && (e.x !== t.x || e.y !== t.y || e.a !== t.ang))
      ) {
        ((t.x = e.x), (t.y = e.y), (t.ang = e.a));
        const l = Math.cos(e.a),
          o = Math.sin(e.a);
        (_C.ot.setAngle(t.body, e.a),
          _C.ot.setPosition(t.body, { x: e.x + t.cx * l - t.cy * o, y: e.y + t.cx * o + t.cy * l }));
      } else ((t.x = e.x), (t.y = e.y), (t.ang = e.a));
    }
  }

const Xu = (t, e, n) => {
    const l = e - t.x,
      o = n - t.y,
      i = Math.cos(-t.ang),
      c = Math.sin(-t.ang);
    return { x: (l * i - o * c) / t.sc, y: (l * c + o * i) / t.sc };
  };

function q6(t, e) {
    for (const n of _C.Tt) {
      if (n.gone || !n.body) continue;
      const l = n.body.bounds;
      if (t < l.min.x - 1 || t > l.max.x + 1 || e < l.min.y - 1 || e > l.max.y + 1) continue;
      const o = n.body.parts.length > 1 ? n.body.parts.slice(1) : [n.body];
      for (const i of o) if (_C.dc.contains(i.vertices, { x: t, y: e })) return n;
    }
    return null;
  }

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
    for (const t of _C.Tt) {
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
    ((t.dmg += e), (t.hitF = _C.O));
    const i = Xu(t, n, l);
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
      _C.U("crack", 0.6),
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
      (_C.Ha(n, l - 6, 8), _C.de.push({ txt: "SHATTERED", x: n, y: l - 24, f: _C.O }));
    }
    if (t.k === "shark" && t.value) {
      _C.hl(t.value, n, l, "SHARK DOWN!");
      for (let o = 0; o < 14; o++)
        _C.At.push({ t: "coin", x: n, y: l, vx: (_C._() * 2 - 1) * 1.2, vy: -1 - _C._() * 1.5, life: 60, max: 60 });
    }
    if (t.k === "megalodon" && t.value) {
      _C.hl(t.value, n, l, "BIG SHARK DOWN!");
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
      for (const o of _C.Tt)
        o !== t &&
          o.k === "dpane" &&
          o.grp === t.grp &&
          !o.gone &&
          ((o.dmg = Math.min(o.hp - 1, o.dmg + 2)), (o.hitF = _C.O));
    }
    if ((t.k === "diamond" || t.k === "piggy") && t.value) {
      _C.hl(t.value, n, l, t.k === "diamond" ? "DIAMOND!" : "PIGGY BANK!");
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
    ((_C.R.broken = _C.R.broken || []).push({ k: t.k, why: e, frame: _C.O, value: t.value || 0 }),
      (_C.dt += 2),
      _C.U(t.k === "pool" ? "pop" : "shatter", 0.8));
  }

function hl(t, e, n, l) {
    ((_C.Ca += t), (_C.Q += t));
    const o = _C.Ce[_C.lt];
    ((o.earned += t),
      !o.reached && _C.Q >= _C.co() && _C.s2(),
      _C.de.push({ txt: "+" + _C.zi(t), x: e, y: n - 12, f: _C.O }),
      l && (_C.Je = { txt: l, v: t, f: _C.O, t: performance.now() }),
      (_C.R.payouts = _C.R.payouts || []).push({ v: t, big: l || null, f: _C.O, bank: _C.Q }),
      (_C.dt += 2),
      _C.U("coin"));
  }

function Hs(t, e) {
    if (t.dissolved) return;
    ((t.dissolved = !0), (t.eatenWhy = e), _C.jt.remove(_C.xe, t));
    const n = _C.Wt.indexOf(t);
    n >= 0 && _C.Wt.splice(n, 1);
  }

_C.Ih = (t) => !t.fanOn || (_C.O / 60) % (t.fanOn + t.fanOff) < t.fanOn;

function t3(t) {
    for (const e of _C.Tt) {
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
      else if (e.k === "magnet" && _C.cn(t) && (_C.O / 60) % (e.on + e.off) < e.on) {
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
    for (const t of _C.Tt) {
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

function n3() {
    const t = _C.Wt.concat(_C.On);
    e3();
    for (const e of _C.Tt) !e.gone && e.k === "shot" && !e.float && R3(e);
    for (const e of t) {
      if (e.dissolved || e.acidGone) continue;
      const n = e.position.x,
        l = e.position.y,
        o = e.velocity,
        i = _C.cn(e);
      let c = !1;
      if (!(_C.B.vault && i && _C.WA(e, n, l))) {
        for (const s of _C.Tt)
          if (!s.gone) {
            if (s.k === "goo" && Math.abs(n - s.x) < s.w / 2 && l > s.y - _C.Wc.h - _C.Et * (e.sc || 1) * 0.8 && l < s.y)
              (_C.ot.setVelocity(e, { x: o.x * _C.Wc.damp, y: Math.min(o.y * _C.Wc.damp, _C.Wc.vmax) }),
                (e.gooF = _C.O),
                (e.gooO = s),
                (!s.splat || (_C.O - s.splat.f > 20 && Math.abs(o.y) > 1.5)) &&
                  ((s.splat = { f: _C.O, x: n }), Math.abs(o.y) > 1.5 && ((_C.dt += 1), _C.U("thunk", 0.35, !0))),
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
                      (e.poolF0 == null && (e.poolF0 = _C.O),
                      (e.poolO = s),
                      (e.poolF = _C.O),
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
                    _C._() < 0.1 && _C.U("fizz")));
            else if (s.k === "portal" && i && !(e.portF > _C.O)) {
              const f = Math.hypot(n - s.x, l - s.y) < 11,
                u = Math.hypot(n - s.x2, l - s.y2) < 11;
              (f || u) &&
                (_C.ot.setPosition(e, f ? { x: s.x2, y: s.y2 } : { x: s.x, y: s.y }),
                (e.portF = _C.O + 45),
                (s.useF = _C.O),
                _C.U("tink", 0.8),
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
            else if (s.k === "ring" && i && !s.gone && !(e.ringF > _C.O))
              l - o.y < s.y &&
                l >= s.y &&
                Math.abs(n - s.x) < s.rw - 3 &&
                ((s.gone = !0), (e.ringF = _C.O + 30), (s.useF = _C.O), _C.hl(s.value, s.x, s.y));
            else if (
              s.k === "shot" &&
              !s.float &&
              i &&
              !e.shotPaid &&
              Math.abs(n - s.x) < _C.ln.hw &&
              l > s.y + _C.ln.top &&
              l < s.y + _C.ln.bot
            )
              ((e.shotPaid = !0), (s.useF = _C.O), _C.hl(s.value, s.x, s.y - 14, "SHOT GLASS!"));
            else if (s.k === "hole" && i && Math.hypot(n - s.x, l - s.y) < _C.d0.eat) {
              (_C.Hs(e, "BLACK HOLE"), (s.useF = _C.O));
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
              (_C.de.push({ txt: "SUCKED IN!", x: s.x, y: s.y - 18, f: _C.O }),
                (_C.dt += 1),
                _C.U("thunk", 0.8),
                (_C.R.holeEat = _C.R.holeEat || 0),
                _C.R.holeEat++);
              break;
            } else if (s.k === "worm" && i && !(e.wormF > _C.O) && Math.hypot(n - s.x, l - s.y) < _C.h0.r) {
              const f = _C.Tt.find((u) => u !== s && u.k === "worm" && u.pair === s.pair && !u.gone);
              if (f) {
                const u = Math.hypot(o.x, o.y) || 1,
                  d = o.x / u,
                  h = o.y / u;
                (_C.ot.setPosition(e, { x: f.x + d * (_C.h0.r + _C.Et + 3), y: f.y + h * (_C.h0.r + _C.Et + 3) }),
                  _C.ot.setVelocity(e, { x: 0, y: 0 }),
                  _C.ot.setAngularVelocity(e, 0),
                  (e.wormF = _C.O + 22),
                  (s.useF = f.useF = _C.O),
                  _C.de.push({ txt: "WORMHOLE", x: f.x, y: f.y - 16, f: _C.O }),
                  (_C.dt += 1),
                  _C.U("tink", 0.9),
                  (_C.R.worm = _C.R.worm || 0),
                  _C.R.worm++);
              }
            } else if (s.k === "gold" && i) {
              if (Math.hypot(n - s.x, l - s.y) < _C._d.r + _C.Et) {
                ((s.gone = !0),
                  (e.gold = !0),
                  (s.useF = _C.O),
                  _C.de.push({ txt: "GOLD BALL!", x: s.x, y: s.y - 16, f: _C.O }),
                  (_C.dt += 1),
                  _C.U("coin"));
                for (let f = 0; f < 16; f++)
                  _C.At.push({ t: "coin", x: s.x, y: s.y, vx: (_C._() * 2 - 1) * 1.3, vy: -_C._() * 1.6, life: 50, max: 50 });
                ((_C.R.gold = _C.R.gold || 0), _C.R.gold++);
              }
            } else if (s.k === "pup" && i) {
              if (Math.hypot(n - s.x, l - s.y) < _C.Jh.r + _C.Et) {
                ((s.gone = !0),
                  (s.useF = _C.O),
                  s.typ === "acid"
                    ? (_C.og(e), _C.de.push({ txt: "ACID!", x: s.x, y: s.y - 18, f: _C.O, big: 1.15, life: 80 }))
                    : s.typ === "heavy"
                      ? ((_C.Ya = "heavy"), _C.de.push({ txt: "HEAVY UP!", x: s.x, y: s.y - 16, f: _C.O }))
                      : (_C.Kt++,
                        _C.ci++,
                        (_C.zc = _C.O),
                        _C.de.push({ txt: "+1 BALL", x: s.x, y: s.y - 18, f: _C.O, big: 1.15, life: 80 })),
                  (_C.dt += 1),
                  _C.U("coin"));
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
                (_C.Hs(e, "SHARK"), (s.chompF = _C.O));
                for (let d = 0; d < 10; d++)
                  _C.At.push({ t: "spark", x: n, y: l, vx: (_C._() * 2 - 1) * 1.2, vy: -_C._() * 1.2, life: 20, max: 20 });
                (_C.de.push({ txt: "CHOMP!", x: s.x, y: s.y - 16, f: _C.O }),
                  (_C.dt += 1),
                  _C.U("thunk", 0.7),
                  (_C.R.sharkEat = _C.R.sharkEat || 0),
                  _C.R.sharkEat++);
                break;
              }
            } else if (s.k === "vessel" && i && !e.vesPaid) {
              const f = _C.Hi[s.v];
              Math.abs(n - s.x) < f.hw &&
                l > s.y + f.top &&
                l < s.y + f.bot &&
                ((e.vesPaid = !0), (s.useF = _C.O), _C.hl(s.value, s.x, s.y + f.top - 8, null));
            } else if (s.k === "hippo" && !s.full && i && Math.abs(n - s.x) < 12.5 && l > s.y - 19 && l < s.y + 4) {
              (_C.Hs(e, "EATEN"),
                (s.useF = _C.O),
                (s.ate = (s.ate || 0) + 1),
                s.ate >= (s.cap || 3) && ((s.full = !0), (s.fullF = _C.O), hippoFull(s)),
                _C.hl(s.value, s.x, s.y - 30));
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
              (_C.Hs(e, "WHEEL"), (s.useF = _C.O), _C.Hh(s), (s.q = (s.q || 0) + 1), s.busy || Bx(s));
              break;
            } else if (s.k === "slot" && i && !_C.ju(s) && Math.abs(n - s.x) < 10 && l > s.y - 16 && l < s.y + 12) {
              (_C.Hs(e, "SLOT"), (s.spinF = _C.O), _C.Hh(s));
              const f = _C._(),
                u = f < 0.3 ? 0 : f < 0.6 ? 1 : f < 0.85 ? 2 : f < 0.97 ? 4 : 10;
              if (((s.res = u), u)) {
                const d = _C.Lo(s.value * u);
                ((s.pay = d), Lh(() => _C.hl(d, s.x, s.y - 26, u >= 4 ? "JACKPOT!" : null), 60));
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
    _C._c.push({ fn: t, f: _C.O + e });
  }

function o3(t, e) {
    t.gone = !0;
    const n = (e.starN = (e.starN || 0) + 1);
    let l = 0;
    n >= 5
      ? ((l = 25), _C.hl(25, t.x, t.y - 20, "STAR BONUS! " + _C.Rt(25)))
      : t.value &&
        ((l = t.value * n),
        _C.hl(l, t.x, t.y, n >= 3 ? "STAR COMBO X" + n : null),
        n >= 2 && _C.de.push({ txt: "X" + n, x: t.x, y: t.y - 22, f: _C.O }));
    for (let o = 0; o < 10; o++) {
      const i = (o / 10) * 6.28;
      _C.At.push({ t: "glint", x: t.x, y: t.y, vx: Math.cos(i) * 1.2, vy: Math.sin(i) * 1.2, life: 22, max: 22 });
    }
    (_C.R.stars = _C.R.stars || []).push({ ball: e.no, n, v: l, f: _C.O });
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
    (Cx(t), (e.gone = !0), (e.useF = _C.O));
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
      _C.Wt.push(i),
      _C.jt.add(_C.xe, i));
    const u = _C.El.findIndex((d) => d.b === t);
    _C.El.splice(u >= 0 ? u : _C.El.length, 0, { b: i, f: _C.O, item: null, done: !1 });
    for (let d = 0; d < 12; d++) {
      const h = (d / 12) * 6.28;
      _C.At.push({ t: "spark", x: n, y: l, vx: Math.cos(h) * 1.3, vy: Math.sin(h) * 1.3, life: 20, max: 20 });
    }
    (_C.de.push({ txt: "SPLIT!", x: n, y: l - 18, f: _C.O }),
      (_C.dt += 1),
      _C.U("tink", 0.9),
      (_C.R.splits = _C.R.splits || []).push({ ball: t.no, nb: i.no, f: _C.O }));
  }

const Fx = (t) => {
    const e = Math.sin(t * 127.1 + 311.7) * 43758.5453;
    return e - Math.floor(e);
  };

function a3() {
    const t = _C.B.wind;
    if (!t) return null;
    const e = _C.O / 60 + t.ph,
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
    const e = _C.O / 60,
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
    if (!t || _C.Ao || _C.L || _C.He || _C.K) return;
    const e = (t.top + t.bot) / 2,
      n = t.bot - t.top;
    t.ph === "gust"
      ? ((_C.a.fillStyle = "rgba(200,230,255,0.08)"),
        _C.a.fillRect(0, t.top, _C.S, n),
        _C.G(t.dir > 0 ? ">>>" : "<<<", _C.S / 2, e - 6, 2.5, "rgb(220,240,255)", 1))
      : ((_C.a.fillStyle = "rgba(180,200,210,0.04)"),
        _C.a.fillRect(0, t.top, _C.S, n),
        _C.G("CALM", _C.S / 2, e - 5, 2, "rgb(230,240,246)", 1));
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
      ((n.bossPaid = !0), (n.bossF = _C.O), _C.hl(n.jack, e, n.y, "BOSS PANE!"));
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
      (_C.R.boss = _C.R.boss || []).push({ pane: t.pane, v: n.jack, f: _C.O });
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
            ((_C.a.fillStyle = `rgba(255,70,60,${(0.13 + 0.05 * Math.sin(_C.O / 12)).toFixed(3)})`),
            _C.a.fillRect(u.x0, t.y, u.x1 - u.x0, t.h)));
      if (!n) return;
      const l = Math.round(n.x0 + n.x1) / 2,
        o = Math.round((t.y + t.h / 2) * 2) / 2,
        i = Math.max(3, Math.min(6, Math.round(t.h / 3))),
        c = t.bossPaid,
        s = !c && _C.O % 180 < 6,
        f = "rgba(30,10,20,0.92)";
      if (c) {
        _C.a.fillStyle = f;
        for (const u of [-1, 1]) {
          const d = l + u * 12;
          for (let h = -2; h <= 2; h++)
            (_C.a.fillRect(d + h - 0.5, o - 2 + h - 0.5, 1.5, 1.5), _C.a.fillRect(d + h - 0.5, o - 2 - h - 0.5, 1.5, 1.5));
        }
        _C.a.fillRect(l - 6, o + i / 2 + 2, 12, 1.5);
      } else {
        for (const d of [-1, 1]) {
          const h = l + d * 12;
          ((_C.a.fillStyle = f),
            _C.a.save(),
            _C.a.translate(h, o - i / 2 - 2),
            _C.a.rotate(d * 0.35),
            _C.a.fillRect(-4.5, -1, 9, 2),
            _C.a.restore(),
            s
              ? _C.a.fillRect(h - 3.5, o - 0.5, 7, 1.5)
              : (_C.a.fillRect(h - 4, o - i / 2 - 0.5, 8, i + 1),
                (_C.a.fillStyle = "rgb(255,250,240)"),
                _C.a.fillRect(h - 3.5, o - i / 2, 7, i),
                (_C.a.fillStyle = "rgb(210,30,40)"),
                _C.a.fillRect(h - 1.5 - d, o - 1, 3, 3),
                (_C.a.fillStyle = f),
                _C.a.fillRect(h - 0.5 - d, o, 1, 1)));
        }
        const u = o + i / 2 + 2.5;
        ((_C.a.fillStyle = f), _C.a.fillRect(l - 8, u, 16, 3.5), (_C.a.fillStyle = "rgb(255,250,240)"));
        for (let d = -7; d <= 5; d += 3) (_C.a.fillRect(l + d, u, 1.5, 1.5), _C.a.fillRect(l + d + 1, u + 2, 1.5, 1.5));
        wh("BOSS " + _C.zi(t.jack), l, t.y + t.h + 4, 1.5, _C.jn, 1, 120);
      }
    });
  }

function u3() {
    const t = _C.Bs;
    if (!t || _C.Ao || _C.L || _C.He || _C.K) return;
    const e = t.dir > 0 ? ">>>" : "<<<";
    t.ph === "tel"
      ? ((_C.O >> 3) & 1) === 0 && _C.G("WIND " + e, _C.S / 2, 46, 2, "rgb(200,235,255)", 1)
      : t.ph === "gust" && _C.G("WIND " + e, _C.S / 2, 46, 2, "rgb(255,255,255)", 1);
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
    ((t.brokeT = i), (t.smokeT = i), (t.breakPend = !1), (_C.dt += 2), _C.U("devBreak"));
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
      _C.de.push({ txt: "BROKEN!", x: e, y: n - 30, f: _C.O }),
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
    for (const n of _C.Tt)
      if (!(n.gone || (n.k !== "slot" && n.k !== "wheel"))) {
        if (n.breakPend && n.brokeT == null) {
          let l;
          (n.k === "slot"
            ? (l = t - (n.useT || 0) >= 1300 && _C.O - (n.spinF || 0) >= 64)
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
    for (const n of _C.Nt) {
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
    ((_C.a.strokeStyle = "rgba(225,232,240,0.75)"),
      (_C.a.lineWidth = 0.7),
      _C.a.beginPath(),
      _C.a.moveTo(e + l * 0.22, n + o * 0.18),
      _C.a.lineTo(e + l * 0.34, n + o * 0.45),
      _C.a.lineTo(e + l * 0.28, n + o * 0.72),
      _C.a.moveTo(e + l * 0.34, n + o * 0.45),
      _C.a.lineTo(e + l * 0.5, n + o * 0.38),
      _C.a.lineTo(e + l * 0.62, n + o * 0.55),
      _C.a.moveTo(e + l * 0.78, n + o * 0.2),
      _C.a.lineTo(e + l * 0.7, n + o * 0.42),
      _C.a.lineTo(e + l * 0.76, n + o * 0.62),
      _C.a.stroke());
  }

function p3(t) {
    const e = performance.now(),
      n = e - t.brokeT;
    (_C.N("rgb(92,26,32)", -20, -12, 40, 34),
      _C.N("rgb(128,104,58)", -20, -12, 40, 2),
      _C.N("rgb(120,34,42)", -20, -12, 2, 34),
      _C.N("rgb(56,14,18)", 18, -12, 2, 34),
      _C.N("rgba(0,0,0,0.35)", -20, 16, 40, 6),
      _C.N("rgb(12,12,16)", -12, -12, 24, 24));
    for (let l = 0; l < 3; l++) _C.N(["rgb(70,36,36)", "rgb(62,54,30)", "rgb(38,56,40)"][l], -13 + l * 9, -25, 7, 9);
    (_C.N("rgb(44,44,50)", -15, -27, 30, 2),
      (_C.a.strokeStyle = "rgba(220,230,240,0.75)"),
      (_C.a.lineWidth = 0.6),
      _C.a.beginPath(),
      _C.a.moveTo(-9, -25),
      _C.a.lineTo(-4, -20),
      _C.a.lineTo(-6, -16),
      _C.a.moveTo(-4, -20),
      _C.a.lineTo(3, -22),
      _C.a.lineTo(8, -17),
      _C.a.moveTo(3, -22),
      _C.a.lineTo(5, -26),
      _C.a.moveTo(-10, -10),
      _C.a.lineTo(-3, -3),
      _C.a.lineTo(-7, 4),
      _C.a.moveTo(-3, -3),
      _C.a.lineTo(6, -6),
      _C.a.lineTo(10, 0),
      _C.a.moveTo(-3, -3),
      _C.a.lineTo(1, 9),
      _C.a.stroke());
    for (let l = 0; l < 5; l++)
      _C.N(l === 2 && Math.floor(e / 170) % 7 === 0 ? "rgb(200,170,90)" : "rgb(52,40,24)", -16 + l * 8, -30, 2, 2);
    (_C.N("rgb(90,90,98)", 20, -8, 2, 14),
      _C.N("rgb(110,110,118)", 22, -8, 2, 2),
      (_C.a.strokeStyle = "rgb(110,110,118)"),
      (_C.a.lineWidth = 1.5),
      _C.a.beginPath(),
      _C.a.moveTo(23.75, -8),
      _C.a.lineTo(24.5, -13),
      _C.a.lineTo(29, -15),
      _C.a.stroke(),
      (_C.a.fillStyle = "rgb(120,28,28)"),
      _C.a.beginPath(),
      _C.a.arc(30, -15.5, 2.5, 0, 7),
      _C.a.fill(),
      n < 500 &&
        ((_C.a.fillStyle = `rgba(255,250,220,${(0.6 * (1 - n / 500)).toFixed(2)})`), _C.a.fillRect(-20, -30, 40, 52)),
      _C.A0("BROKEN", 0, -30, _C.Ou));
  }

function y3(t) {
    const e = performance.now(),
      n = e - t.brokeT,
      l = t.x,
      o = t.y - _C.oo.cy,
      i = _C.oo.R,
      c = (t.wa || 0) + 0.35;
    (_C.N("rgb(50,50,60)", l - 2.5, o, 5, _C.oo.cy - 10),
      _C.N("rgb(90,90,104)", l - 1.5, o, 1, _C.oo.cy - 10),
      _C.a.save(),
      _C.a.translate(l, o + 3),
      _C.a.rotate(0.12),
      _C.a.translate(-l, -o));
    const s = ["rgb(96,40,40)", "rgb(44,86,50)", "rgb(40,64,104)", "rgb(104,90,40)"];
    for (let f = 0; f < 4; f++)
      ((_C.a.fillStyle = s[f]),
        _C.a.beginPath(),
        _C.a.moveTo(l, o),
        _C.a.arc(l, o, i, c - Math.PI / 2 + (f * Math.PI) / 2, c - Math.PI / 2 + ((f + 1) * Math.PI) / 2),
        _C.a.closePath(),
        _C.a.fill());
    ((_C.a.strokeStyle = "rgb(150,144,128)"),
      (_C.a.lineWidth = 2),
      _C.a.beginPath(),
      _C.a.arc(l, o, i, 0.5, 5.6),
      _C.a.stroke(),
      (_C.a.strokeStyle = "rgba(20,20,26,0.85)"),
      (_C.a.lineWidth = 1.2));
    for (let f = 0; f < 4; f++) {
      const u = c - Math.PI / 2 + (f * Math.PI) / 2;
      (_C.a.beginPath(), _C.a.moveTo(l, o), _C.a.lineTo(l + Math.cos(u) * i, o + Math.sin(u) * i), _C.a.stroke());
    }
    ((_C.a.strokeStyle = "rgba(225,230,240,0.7)"),
      (_C.a.lineWidth = 0.7),
      _C.a.beginPath(),
      _C.a.moveTo(l + i * 0.9, o - 6),
      _C.a.lineTo(l + 12, o - 2),
      _C.a.lineTo(l + 16, o + 9),
      _C.a.moveTo(l + 12, o - 2),
      _C.a.lineTo(l + 4, o - 14),
      _C.a.moveTo(l - i * 0.8, o + 14),
      _C.a.lineTo(l - 10, o + 6),
      _C.a.lineTo(l - 14, o - 6),
      _C.a.stroke(),
      _C.N("rgb(40,40,48)", l - 4, o - 4, 8, 8),
      _C.N("rgb(110,110,118)", l - 1.5, o - 1.5, 3, 3),
      _C.a.restore(),
      (_C.a.fillStyle = "rgb(150,146,130)"),
      _C.a.beginPath(),
      _C.a.moveTo(l - 6, o - i - 7),
      _C.a.lineTo(l + 6, o - i - 7),
      _C.a.lineTo(l + 9, o - i + 3),
      _C.a.closePath(),
      _C.a.fill(),
      n < 500 &&
        ((_C.a.fillStyle = `rgba(255,250,220,${(0.5 * (1 - n / 500)).toFixed(2)})`),
        _C.a.beginPath(),
        _C.a.arc(l, o, i + 4, 0, 7),
        _C.a.fill()),
      _C.N("rgb(48,50,58)", t.x - 18, t.y - 10, 5, 24),
      _C.N("rgb(48,50,58)", t.x + 13, t.y - 10, 5, 24),
      _C.N("rgb(48,50,58)", t.x - 18, t.y + 9.5, 36, 5),
      _C.N("rgb(120,104,60)", t.x - 18, t.y - 10, 5, 1.5),
      _C.N("rgb(120,104,60)", t.x + 13, t.y - 10, 5, 1.5),
      _C.N("rgba(0,0,0,0.25)", t.x - 13, t.y - 10, 26, 19.5),
      wh("BROKEN", t.x, t.y + 2, 1, _C.Ou, 1, 22));
  }

function Bx(t) {
    (t.q--, (t.busy = !0));
    const e = _C.oo.roll();
    t.wa0 = t.wa || 0;
    let n = (-(e + 0.5) * Math.PI) / 2;
    for (; n < t.wa0 + 6 * Math.PI;) n += 2 * Math.PI;
    ((t.wa1 = n),
      (t.spinF = _C.O),
      (t.res = null),
      (t.next = e),
      _C.U("tink", 0.7),
      Lh(() => {
        ((t.wa = t.wa1), (t.res = e), (t.resF = _C.O));
        const l = _C.zu(e);
        ((_C.R.wheel = _C.R.wheel || []).push({ r: e, v: l, f: _C.O }),
          l
            ? _C.hl(l, t.x, t.y - 52, _C.oo.word[e])
            : (_C.de.push({ txt: _C.Rt(0), x: t.x, y: t.y - 64, f: _C.O }),
              (_C.Je = { txt: _C.oo.word[0], v: null, f: _C.O, t: performance.now() }),
              (_C.dt += 1),
              _C.U("tink", 0.5)),
          Lh(() => {
            ((t.busy = !1), t.q > 0 && Bx(t));
          }, 24));
      }, _C.oo.F));
  }

function x3() {
    if (!_C._c.length) return;
    const t = _C._c;
    _C._c = [];
    for (const e of t) e.f <= _C.O ? e.fn() : _C._c.push(e);
  }

function g3(t, e, n) {
    const l = (n.supports && n.supports[0]) || e.position;
    let o = n.normal;
    (o.x * (e.position.x - l.x) + o.y * (e.position.y - l.y) < 0 && (o = { x: -o.x, y: -o.y }),
      Ku.push({ o: t, d: e, pv: { ...(e.prevVel || e.velocity) }, n: { x: o.x, y: o.y }, sp: { x: l.x, y: l.y } }));
  }

function m3() {
    const t = Ku;
    Ku = [];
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
      if (s && n.k === "ghost" && o.y < -0.3 && c >= 0.6 && _C.O - (l.gbF || -99) > 6) {
        const u = e.sp.x - n.x,
          d = e.sp.y - n.y,
          h = (n.vx || 0) - (n.w1 || 0) * d,
          y = (n.vy || 0) + (n.w1 || 0) * u,
          x = i.x - h,
          g = i.y - y,
          b = -(x * o.x + g * o.y);
        ((l.gbF = _C.O), (l.gbo = l.gbo || {}));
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
      const f = _C.O - (n.hitT[l.no] || -99);
      if (s && l.gold && _C.kw[n.k] && c > 0.7 && f > 4) {
        ((n.hitT[l.no] = _C.O), n.hp ? _C.Ls(n, n.hp, e.sp.x, e.sp.y, "gold") : _C.Ds(n, "gold"));
        for (let u = 0; u < 8; u++)
          _C.At.push({ t: "spark", x: e.sp.x, y: e.sp.y, vx: (_C._() * 2 - 1) * 1.2, vy: -_C._() * 1.4, life: 24, max: 24 });
        _C.U("shatter", 0.7);
      } else if (n.hp && n.k !== "pool" && c > 1.2 && f > 6)
        ((n.hitT[l.no] = _C.O),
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
        ((n.hitT[l.no] = _C.O), _C.Ls(n, _C.qi.k * $u(l) * (_C.Zi(l) > 1 ? 3 : 1), e.sp.x, e.sp.y, _C.Zi(l) > 1 ? "x2 ball" : "ball"));
      else if (n.k === "spikes" && f > 12) {
        ((n.hitT[l.no] = _C.O),
          _C.jc(l),
          (l.eatA += l.a0 * 0.14),
          (l.acidDirty = !0),
          (_C.R.spiked = _C.R.spiked || 0),
          _C.R.spiked++);
        for (let u = 0; u < 5; u++)
          _C.At.push({ t: "spark", x: e.sp.x, y: e.sp.y, vx: (_C._() * 2 - 1) * 1, vy: -_C._() * 1.2, life: 20, max: 20 });
        _C.U("tink", 0.9);
      }
    }
  }

function b3(t, e, n) {
    for (const [l, o] of [
      [t, e],
      [e, t],
    ]) {
      const i = l.poolO;
      if (!i || i.gone || _C.O - l.poolF > 3 || l.dissolved || o.position.y > l.position.y - 2) continue;
      const c = "r" + o.no;
      _C.O - (i.hitT[c] || -99) <= 6 ||
        ((i.hitT[c] = _C.O),
        (_C.R.poolRelay = _C.R.poolRelay || []).push({ on: l.no, by: o.no, vn: +n.toFixed(2), x2: _C.Zi(o) > 1, f: _C.O }),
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
    for (const o of _C.Tt) {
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
    if (_C.O - (t.hitT[l] || -99) <= _C.Yc.cool) return;
    ((t.hitT[l] = _C.O), (t.shotHits = (t.shotHits || 0) + 1), (t.hitF = _C.O));
    const o = Xu(t, n.sp.x, n.sp.y),
      i = _C._() * 6.28;
    (t.cr.push([
      [o.x, o.y],
      [o.x + Math.cos(i) * 4, o.y + Math.sin(i) * 4],
      [o.x + Math.cos(i + 0.6) * 7, o.y + Math.sin(i + 0.6) * 7],
    ]),
      _C.Ha(n.sp.x, n.sp.y, 3),
      _C.U("crack", 0.5),
      (_C.R.shotHits = _C.R.shotHits || []).push({ ball: e.no, n: t.shotHits, f: _C.O }),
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
      return _C.Ct + (e >= 0 && e < _C.ho ? _C.ql[e] : 0) + _C.qo.wave * Math.sin(_C.O * 0.05 + t * 0.07);
    };
_C.hi = 100;

function S3(t) {
    const e = _C.ln;
    for (const n of _C.Wt) {
      if (n.dissolved) continue;
      const l = Xu(t, n.position.x, n.position.y);
      if (Math.abs(l.x) < e.hw && l.y > e.top - 2 && l.y < e.bot) return n;
    }
    return null;
  }

function M3(t) {
    if (t.x == null) return null;
    const e = t.x,
      n = t.y + _C.ln.bot - 2;
    for (let l = 0; l < _C.Nt.length; l++) {
      const o = _C.Nt[l];
      if (!o.body || o.dead) continue;
      _C.Gc(o);
      const i = _C.Nr(o, e, n);
      if (i.x > o.min0 + 2 && i.x < o.min1 - 2 && i.y > o.top && i.y < _C.xt)
        return { kind: o.bowl ? "bowl" : "cup", i: l, key: "c" + l };
    }
    for (const l of _C.Tt) {
      if (l === t || l.gone || l.k !== "vessel") continue;
      const o = _C.Hi[l.v];
      if (Math.abs(e - l.x) < o.hw - 1 && n > l.y + o.top && n < l.y + o.bot + o.t)
        return { kind: l.v, i: l.i, key: "v" + l.i };
    }
    return null;
  }

function A3() {
    for (const t of _C.Tt) {
      if (t.gone || t.k !== "shot") continue;
      const e = S3(t),
        n = e ? M3(t) : null;
      n
        ? ((t.bonusOut = 0),
          t.bonusAt !== n.key &&
            ((t.bonusAt = n.key),
            _C.hl(_C.hi, t.x, t.y - 24, "TRICK SHOT! " + _C.Rt(_C.hi)),
            _C.de.push({ txt: "TRICK SHOT! " + _C.Rt(_C.hi), x: t.x, y: t.y - 36, f: _C.O, s: 2 }),
            (_C.R.shotBonus = _C.R.shotBonus || []).push({
              f: _C.O,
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
          (t.floodF = _C.O),
          (_C.R.floatSink = _C.R.floatSink || []).push({ n: t.n, f: _C.O }),
          _C.Xh(t.x, 2, 0.8)));
    }
    for (const m of _C.Tt)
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
    for (const m of _C.Wt) {
      if (m.dissolved) continue;
      const k = Xu(t, m.position.x, m.position.y);
      if (Math.abs(k.x) < n.hw && k.y > n.top - 2 && k.y < n.bot) {
        if (
          (b++,
          m.shotPaid || ((m.shotPaid = !0), (t.useF = _C.O), _C.hl(t.value, t.x, t.y - 14, "FLOATING GLASS!")),
          t.flooded)
        )
          m.inFloatG = null;
        else if (m.inFloatG !== t) {
          const A = e.velocity,
            T = _C.qo.catchK;
          (_C.ot.setVelocity(m, { x: A.x + (m.velocity.x - A.x) * T, y: A.y + (m.velocity.y - A.y) * T }),
            (m.inFloatG = t),
            (_C.dt += 1),
            _C.U("tink", 0.5));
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
    for (const i of _C.Wt) {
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
      t.stackT >= _C.Yc.restF && ((_C.R.shotStack = _C.R.shotStack || []).push({ n, onRim: !!l, f: _C.O }), _C.Ds(t, "stacked")));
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
    ((t.gooCoat = { f: _C.O, a: Math.atan2(n.y - t.position.y, n.x - t.position.x) - t.angle }),
      (_C.R.gooCoat = (_C.R.gooCoat || 0) + 1));
  }

function O3(t, e, n) {
    P3(e, t, n.sp);
    const l = n.pv,
      o = Math.hypot(l.x, l.y);
    if (o >= _C.ua.fastK * _C.C0.max) {
      if (_C.O - (e.gooFastF || -99) > 6) {
        e.gooFastF = _C.O;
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
        ((_C.dt += 1), _C.U("thunk", 0.4, !0));
      }
      return;
    }
    if ((e.stick && e.stick.o === t) || _C.O < ((e.stickCool || {})[t.body.id] || 0)) return;
    const i = Math.cos(-t.ang || 0),
      c = Math.sin(-t.ang || 0);
    ((e.stick = { o: t, f: _C.O, touchF: _C.O, nl: { x: n.n.x * i - n.n.y * c, y: n.n.x * c + n.n.y * i } }),
      (_C.R.stuck = _C.R.stuck || []).push({ no: e.no, k: t.k, vin: +o.toFixed(2), f: _C.O }),
      (_C.dt += 1),
      _C.U("thunk", 0.3, !0));
  }

function C3(t) {
    const e = t.stick;
    if (!e) return;
    const n = e.o,
      l = _C.O - e.f;
    if (n.gone || !n.body) {
      t.stick = null;
      return;
    }
    if ((_C.hc.collides(t, E3(n)).length && (e.touchF = _C.O), l > _C.ua.hold + _C.ua.slide || _C.O - e.touchF > 4)) {
      (((t.stickCool = t.stickCool || {})[n.body.id] = _C.O + _C.ua.cool), (t.stick = null));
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
    if (!(_C.O % 5))
      for (const t of _C.Tt)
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
        (_C.N(n, -c / 2, -s - 1.5, c, 2),
          _C.N(l, -c / 2 + 1, -s - 1.5, c - 2, 0.5),
          _C.N(n, -c / 2, s - 0.5, c, 2),
          _C.N(o, -c / 2, s + 1, c, 0.5));
        for (let u = 0; u < 3; u++) {
          const d = -c / 2 + c * (0.2 + 0.3 * u),
            h = 1.5 + 1.2 * Math.sin(e / 14 + u * 2.1 + f);
          (_C.N(n, Math.round(d * 2) / 2, s + 1, 1.5, h), _C.N(o, Math.round(d * 2) / 2, s + 1 + h, 1.5, 0.5));
        }
        (_C.N(n, -c / 2 - 1, -s - 1, 1.5, 2 * s + 2), _C.N(n, c / 2 - 0.5, -s - 1, 1.5, 2 * s + 2));
      };
    if (t.k === "paddle") i(t.len, 3.5, 0);
    else if (t.k === "spinner")
      for (let c = 0; c < t.bars; c++) (_C.a.save(), _C.a.rotate((c * Math.PI) / t.bars), i(2 * t.R, 2.5, c), _C.a.restore());
  }

function N(t, e, n, l, o) {
    ((_C.a.fillStyle = t), _C.a.fillRect(e, n, l, o));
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
        ((_C.a.fillStyle = "rgba(236,92,170,0.42)"), _C.a.fillRect(i, t.y - c + 1, 1, c - 1));
        continue;
      }
      ((_C.a.fillStyle = "rgb(120,30,84)"),
        _C.a.fillRect(i, t.y - c - 0.5, 1, c + 0.5),
        (_C.a.fillStyle = "rgb(222,84,160)"),
        _C.a.fillRect(i, t.y - c, 1, c),
        (_C.a.fillStyle = "rgb(176,52,124)"),
        _C.a.fillRect(i, t.y - Math.min(c, 2), 1, Math.min(c, 2)),
        c > 2.5 && ((_C.a.fillStyle = "rgba(255,196,232,0.9)"), _C.a.fillRect(i, t.y - c + 0.5, 1, 0.5)));
    }
    if (!n) {
      for (let i = 0; i < 3; i++) {
        const c = t.x - t.w / 2 + t.w * (0.22 + 0.28 * i) + Math.sin(e / 40 + i) * 2,
          s = Wx(t, c, e);
        _C.N("rgba(255,236,248,0.85)", Math.round(c * 2) / 2, Math.round((t.y - s * 0.6) * 2) / 2, 1, 0.5);
      }
      for (let i = 0; i < 2; i++) {
        const c = i ? t.x + t.w / 2 - 3 : t.x - t.w / 2 + 2.5,
          s = 1.5 + 1.5 * (0.5 + 0.5 * Math.sin(e / 30 + i * 2));
        (_C.N("rgb(222,84,160)", c, t.y - 0.5, 1, s), _C.N("rgb(255,170,214)", c, t.y + s - 1, 1, 0.5));
      }
    }
  }

function I3() {
    for (const t of _C.Tt) {
      if (t.gone || t.k !== "pool") continue;
      const e = t.d - 2;
      ((_C.a.fillStyle = "rgba(110,230,60,0.38)"), _C.a.fillRect(t.x - t.w / 2 + 3, t.y - 4 - e, t.w - 6, e));
    }
  }

function L3() {
    for (const t of _C.Tt)
      if (!t.gone && t.k === "goo") {
        for (const e of _C.Wt)
          if (e.gooO === t && _C.O - e.gooF < 3) {
            _x(t, _C.O, !0);
            break;
          }
      }
  }

_C.Qu = (t) => (_C.O / 60 + t.ph) % (t.on + t.off) < t.on;
_C.Bh = (t) => {
      const e = (_C.O / 60 + t.ph) % (t.on + t.off);
      return e >= t.on + t.off - _C.Rl.tel ? (e - (t.on + t.off - _C.Rl.tel)) / _C.Rl.tel : 0;
    };
_C.Nh = (t) => {
      const e = (_C.O / 60 + t.ph) % (t.on + t.off);
      return e < t.on ? Math.min(1, e / 0.25, (t.on - e) / 0.3) : 0;
    };

function D3() {
    if (!_C.B.noWater)
      for (const t of _C.Tt) {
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
    (_C.N("rgb(70,80,90)", t.x - t.w / 2, i - 3, t.w, 3), _C.N("rgb(140,160,170)", t.x - t.w / 2, i - 3, t.w, 1));
    for (let f = -1; f <= 1; f++)
      _C.N(n > 0 || (l > 0.5 && (e >> 2) % 2) ? "rgb(170,220,240)" : "rgb(30,36,44)", t.x + f * 6 - 1, i - 2.5, 2, 2);
    const c = n > 0 ? 16 : l > 0 ? 4 + Math.round(10 * l) : 3,
      s = n > 0 ? 2.4 : 0.5 + 1.4 * l;
    for (let f = 0; f < c; f++) {
      const u = i - o,
        d = (e * s + (f * u) / c) % u,
        h = i - 4 - d,
        y = t.x + Math.sin(e / 9 + f * 1.7) * (t.w / 2 - 3) * (n > 0 ? 0.6 : 1),
        x = f % 3 ? 1 : 1.5;
      ((_C.a.fillStyle = `rgba(225,248,255,${n > 0 ? 0.9 : 0.3 + 0.4 * l})`),
        _C.a.fillRect(Math.round(y * 2) / 2, Math.round(h * 2) / 2, x, x));
    }
    if (n > 0) {
      const f = i - o - 3;
      ((_C.a.fillStyle = `rgba(200,235,255,${(0.14 + 0.16 * n).toFixed(2)})`),
        _C.a.fillRect(t.x - (t.w / 2) * 0.8, o, t.w * 0.8, f));
      for (let h = 0; h < 7; h++) {
        const y = t.x + (h - 3) * t.w * 0.1,
          x = (e * 6 + h * 23) % f,
          g = 10 + ((h * 7) % 9);
        ((_C.a.fillStyle = `rgba(240,252,255,${(0.35 + 0.4 * n).toFixed(2)})`),
          _C.a.fillRect(Math.round(y * 2) / 2, Math.max(o, i - 4 - x - g), 0.5, g));
      }
      const u = (22 + 8 * Math.sin(e / 3)) * n,
        d = t.w * 0.32;
      for (let h = 0; h < u; h += 1.5) {
        const y = h / u,
          x = d * (1 - 0.65 * y) + Math.sin(e / 2 + h) * 0.6;
        ((_C.a.fillStyle = `rgba(${y > 0.6 ? 245 : 215},${y > 0.6 ? 252 : 240},255,${(0.85 - 0.5 * y).toFixed(2)})`),
          _C.a.fillRect(Math.round((t.x - x / 2) * 2) / 2, o - 2 - h, Math.round(x * 2) / 2, 1.5));
      }
      ((_C.a.fillStyle = "rgba(255,255,255,0.9)"), _C.a.fillRect(t.x - 0.5, o - 2 - u, 1, 1));
    }
  }

function Yx(t) {
    const e = _C.O;
    for (const n of _C.Tt) {
      if (n.gone || (t === "float") != !!n.float) continue;
      const l = n.hitF != null && e - n.hitF < 6;
      if ((_C.a.save(), _C.Id[n.k])) {
        (_C.YA(n), _C.a.restore());
        continue;
      }
      if (n.k === "geyser") {
        _C.a.restore();
        continue;
      }
      if (n.k === "vent") {
        const o = 0.18 + 0.08 * Math.sin(e / 6);
        _C.a.fillStyle = `rgba(200,230,255,${o})`;
        for (let i = 0; i < 5; i++) {
          const c = n.y - n.h / 2 + (((i * n.h) / 5 + e * 0.6) % n.h),
            s = n.x + n.s * (((e * 2.2 + i * 37) % n.w) - n.w / 2);
          _C.a.fillRect(s, c, 6, 1);
        }
        (_C.N("rgb(70,78,90)", n.s > 0 ? 0 : _C.S - 6, n.y - n.h / 2, 6, n.h), (_C.a.fillStyle = "rgb(40,44,52)"));
        for (let i = 2; i < n.h; i += 4) _C.a.fillRect(n.s > 0 ? 1 : _C.S - 5, n.y - n.h / 2 + i, 4, 1.5);
        _C.a.restore();
        continue;
      }
      if (n.k === "flip") {
        ((_C.a.fillStyle = `rgba(190,120,255,${0.1 + 0.05 * Math.sin(e / 8)})`),
          _C.a.fillRect(n.x - n.w / 2, n.y - n.h / 2, n.w, n.h),
          (_C.a.fillStyle = "rgba(220,170,255,0.55)"));
        for (let o = 0; o < 4; o++) {
          const i = n.y + n.h / 2 - ((e * 0.8 + (o * n.h) / 4) % n.h),
            c = n.x - n.w / 2 + (n.w * (o + 0.5)) / 4;
          (_C.a.fillRect(c - 1.5, i, 3, 1), _C.a.fillRect(c - 0.5, i - 1, 1, 1));
        }
        _C.a.restore();
        continue;
      }
      if (n.k === "portal") {
        for (const [o, i, c] of [
          [n.x, n.y, "120,220,255"],
          [n.x2, n.y2, "255,160,90"],
        ]) {
          const s = n.useF != null && e - n.useF < 10 ? 1.3 : 1;
          for (let f = 12; f > 3; f -= 3)
            ((_C.a.fillStyle = `rgba(${c},${0.15 + (0.25 * ((f + e / 3) % 3)) / 3})`),
              _C.a.beginPath(),
              _C.a.arc(o, i, f * s, 0, 7),
              _C.a.fill());
          _C.N(`rgb(${c})`, o - 1, i - 1, 2, 2);
        }
        _C.a.restore();
        continue;
      }
      if (n.k === "ring") {
        const o = n.useF != null && e - n.useF < 12;
        ((_C.a.strokeStyle = o ? "rgb(255,250,200)" : "rgb(240,190,60)"),
          (_C.a.lineWidth = 2),
          _C.a.beginPath(),
          _C.a.ellipse(n.x, n.y, n.rw, 3.5, 0, 0, 7),
          _C.a.stroke(),
          (_C.a.strokeStyle = o ? "#fff" : "rgb(255,236,160)"),
          (_C.a.lineWidth = 0.8),
          _C.a.beginPath(),
          _C.a.ellipse(n.x, n.y, n.rw, 3.5, 0, 0.2, 2.9),
          _C.a.stroke(),
          _C.N("rgb(255,255,230)", Math.round((n.x - n.rw * 0.6) * 2) / 2, n.y + 2, 1, 1),
          _C.A0(_C.zi(n.value), n.x, n.y - 3.5, _C.Oc),
          _C.a.restore());
        continue;
      }
      if (n.k === "goo") {
        ((_C.a.shadowColor = "rgba(0,0,0,0)"), _x(n, e, !1), _C.a.restore());
        continue;
      }
      if (n.k === "wheel" && n.brokeT != null) {
        (y3(n), _C.a.restore());
        continue;
      }
      if (n.k === "wheel") {
        const o = n.x,
          i = n.y - _C.oo.cy,
          c = _C.oo.R,
          s = _C.Ix(n, e),
          f = n.busy && n.res == null;
        (_C.N("rgb(50,50,60)", o - 2.5, i, 5, _C.oo.cy - 10), _C.N("rgb(90,90,104)", o - 1.5, i, 1, _C.oo.cy - 10));
        for (let d = 0; d < 4; d++)
          ((_C.a.fillStyle = _C.oo.cols[d]),
            _C.a.beginPath(),
            _C.a.moveTo(o, i),
            _C.a.arc(o, i, c, s - Math.PI / 2 + (d * Math.PI) / 2, s - Math.PI / 2 + ((d + 1) * Math.PI) / 2),
            _C.a.closePath(),
            _C.a.fill());
        ((_C.a.strokeStyle = "rgb(250,240,210)"),
          (_C.a.lineWidth = 2),
          _C.a.beginPath(),
          _C.a.arc(o, i, c, 0, 7),
          _C.a.stroke(),
          (_C.a.strokeStyle = "rgba(20,20,26,0.9)"),
          (_C.a.lineWidth = 1),
          _C.a.beginPath(),
          _C.a.arc(o, i, c + 1.5, 0, 7),
          _C.a.stroke(),
          (_C.a.strokeStyle = "rgba(20,20,26,0.85)"),
          (_C.a.lineWidth = 1.2));
        for (let d = 0; d < 4; d++) {
          const h = s - Math.PI / 2 + (d * Math.PI) / 2;
          (_C.a.beginPath(), _C.a.moveTo(o, i), _C.a.lineTo(o + Math.cos(h) * c, i + Math.sin(h) * c), _C.a.stroke());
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
              (g = b6(i + k, y, v)));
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
              _C.G(y, x + A, g + T, v, "rgb(16,14,20)", 1, "S");
            _C.G(y, x, g, v, "rgb(240,236,222)", 1, "S");
          }
        (_C.N("rgb(40,40,48)", o - 4, i - 4, 8, 8),
          _C.N("rgb(230,230,240)", o - 1.5, i - 1.5, 3, 3),
          (_C.a.fillStyle = "rgb(255,250,230)"),
          _C.a.beginPath(),
          _C.a.moveTo(o - 6, i - c - 7),
          _C.a.lineTo(o + 6, i - c - 7),
          _C.a.lineTo(o, i - c + 5),
          _C.a.closePath(),
          _C.a.fill());
        const u = n.res != null && e - n.resF < 90;
        (u &&
          (e >> 3) % 2 &&
          ((_C.a.strokeStyle = _C.oo.cols[n.res]), (_C.a.lineWidth = 3), _C.a.beginPath(), _C.a.arc(o, i, c + 3.5, 0, 7), _C.a.stroke()),
          _C.N("rgb(60,64,76)", n.x - 18, n.y - 10, 5, 24),
          _C.N("rgb(60,64,76)", n.x + 13, n.y - 10, 5, 24),
          _C.N("rgb(60,64,76)", n.x - 18, n.y + 9.5, 36, 5),
          _C.N("rgb(240,200,80)", n.x - 18, n.y - 10, 5, 1.5),
          _C.N("rgb(240,200,80)", n.x + 13, n.y - 10, 5, 1.5),
          _C.N("rgba(255,255,255,0.06)", n.x - 13, n.y - 10, 26, 19.5));
        {
          const d = u ? _C.zi(n.res ? _C.zu(n.res) : 0) : "SPIN";
          wh(d, n.x, n.y + 1, 1.5, u ? _C.oo.cols[n.res] : _C.Oc, 1, 22);
        }
        _C.a.restore();
        continue;
      }
      if (n.k === "magnet" && (e / 60) % (n.on + n.off) < n.on) {
        ((_C.a.strokeStyle = "rgba(255,90,90,0.22)"), (_C.a.lineWidth = 1));
        const i = n.R * (1 - (e % 30) / 30);
        (_C.a.beginPath(), _C.a.arc(n.x, n.y, i, 0, 7), _C.a.stroke());
      }
      if ((_C.a.translate(n.x, n.y), _C.a.rotate(n.ang), _C.a.scale(n.sc, n.sc), n.k === "ghost")) {
        const o = Math.round(n.dmg),
          i = o ? Math.min(0.75, 0.12 + 0.11 * o) : 0;
        if (((_C.a.shadowColor = "rgba(0,0,0,0)"), i))
          ((_C.a.fillStyle = `rgba(190,230,255,${(i * 0.45).toFixed(2)})`),
            _C.a.fillRect(-n.len / 2, -3, n.len, 6),
            (_C.a.fillStyle = `rgba(235,250,255,${i.toFixed(2)})`),
            _C.a.fillRect(-n.len / 2, -3, n.len, 0.5),
            _C.a.fillRect(-n.len / 2, -3, 0.5, 6),
            _C.a.fillRect(n.len / 2 - 0.5, -3, 0.5, 6));
        else {
          const c = (e + n.i * 53) % _C.zd.glintF;
          if (c < 8) {
            const s = -n.len / 2 + 3 + Fx(Math.floor((e + n.i * 53) / _C.zd.glintF) + n.i) * (n.len - 6),
              f = c < 4 ? 1 : 0.5;
            ((_C.a.fillStyle = "rgba(255,255,255,0.85)"),
              _C.a.fillRect(s - 0.25, -1.5 * f, 0.5, 3 * f),
              _C.a.fillRect(s - 1.5 * f, -0.25, 3 * f, 0.5));
          }
        }
      } else if (n.k === "paddle")
        (n.tilt && _C.a.rotate(n.tilt),
          _C.N(l ? "#fff" : "rgb(60,70,90)", -n.len / 2, -3.5, n.len, 7),
          _C.N("rgb(150,190,240)", -n.len / 2 + 1, -3.5, n.len - 2, 2),
          _C.N("rgb(220,240,255)", -n.len / 2, -3.5, 2, 7),
          _C.N("rgb(220,240,255)", n.len / 2 - 2, -3.5, 2, 7),
          n.sticky && Nx(n, e),
          n.fan && U3(n, e));
      else if (n.k === "rotor") {
        const o = n.len;
        (_C.N(l ? "#fff" : "rgb(70,50,30)", -o / 2, -3, o, 6),
          _C.N("rgb(200,140,70)", -o / 2 + 1, -3, o - 2, 2),
          _C.N("rgb(120,80,40)", -o / 2 + 1, 1, o - 2, 1.5));
        for (let i = -o / 2 + 6; i < o / 2 - 3; i += 10) _C.N("rgba(60,40,20,0.7)", i, -1, 1, 2);
        (_C.N("rgb(50,50,60)", -4, -4, 8, 8), _C.N("rgb(210,210,220)", -2, -2, 4, 4), _C.N("rgb(90,90,100)", -0.5, -0.5, 1, 1));
      } else if (n.k === "slab") {
        n.tilt && _C.a.rotate(n.tilt);
        const o = n.len,
          i = n.h || 10;
        (_C.N("rgb(30,34,42)", -o / 2, -i / 2, o, i),
          _C.N(l ? "#fff" : "rgb(96,104,118)", -o / 2 + 1, -i / 2 + 1, o - 2, i - 2),
          _C.N("rgb(150,158,172)", -o / 2 + 1, -i / 2 + 1, o - 2, 1.5),
          _C.N("rgb(60,66,78)", -o / 2 + 1, i / 2 - 2.5, o - 2, 1.5));
        for (let c = -o / 2 + 4; c <= o / 2 - 4; c += 12)
          (_C.N("rgb(40,44,52)", c - 1, -1, 2, 2), _C.N("rgb(190,196,210)", c - 1, -1, 1, 1));
      } else if (n.k === "spinner") {
        for (let o = 0; o < n.bars; o++)
          (_C.a.save(),
            _C.a.rotate((o * Math.PI) / n.bars),
            _C.N("rgb(90,60,30)", -n.R, -2.5, 2 * n.R, 5),
            _C.N("rgb(230,170,80)", -n.R + 1, -2.5, 2 * n.R - 2, 2),
            _C.a.restore());
        (n.sticky && Nx(n, e), _C.N("rgb(60,60,70)", -4, -4, 8, 8), _C.N("rgb(200,200,210)", -1.5, -1.5, 3, 3));
      } else if (n.k === "diamond") {
        const o = [
          [0, -n.hh],
          [n.hw, -n.hh * 0.35],
          [0, n.hh],
          [-n.hw, -n.hh * 0.35],
        ];
        (_C.a.beginPath(),
          o.forEach((i, c) => (c ? _C.a.lineTo(i[0], i[1]) : _C.a.moveTo(i[0], i[1]))),
          _C.a.closePath(),
          (_C.a.fillStyle = l ? "#fff" : "rgba(150,235,255,0.92)"),
          _C.a.fill(),
          (_C.a.fillStyle = "rgba(230,255,255,0.9)"),
          _C.a.beginPath(),
          _C.a.moveTo(0, -n.hh),
          _C.a.lineTo(-n.hw * 0.5, -n.hh * 0.35),
          _C.a.lineTo(0, -n.hh * 0.1),
          _C.a.fill(),
          (_C.a.fillStyle = "rgba(60,150,200,0.55)"),
          _C.a.beginPath(),
          _C.a.moveTo(0, n.hh),
          _C.a.lineTo(n.hw, -n.hh * 0.35),
          _C.a.lineTo(0, -n.hh * 0.1),
          _C.a.fill(),
          (e >> 4) % 4 === 0 && _C.N("#fff", -n.hw * 0.3 + (e % 16) * 0.2, -n.hh * 0.5, 1, 1));
      } else if (n.k === "piggy")
        (_C.N(l ? "#fff" : "rgb(240,150,170)", -15, -9, 30, 18),
          _C.N("rgb(255,190,205)", -13, -9, 24, 3),
          _C.N("rgb(200,100,125)", 13, -3, 4, 6),
          _C.N("rgb(60,30,40)", 8, -5, 2, 2),
          _C.N("rgb(200,100,125)", -12, 9, 4, 3),
          _C.N("rgb(200,100,125)", 8, 9, 4, 3),
          _C.N("rgb(90,40,50)", -4, -9, 8, 1.5),
          _C.N("rgb(200,100,125)", 4, -13, 4, 4));
      else if (n.k === "shot") {
        const o = _C.ln,
          i = o.bot + o.t - o.top;
        ((_C.a.fillStyle = "rgba(220,240,250,0.35)"),
          _C.a.fillRect(-o.hw, o.top, 2 * o.hw, o.bot - o.top),
          _C.N("rgba(230,250,255,0.85)", -o.hw - o.t, o.top, o.t, i),
          _C.N("rgba(230,250,255,0.85)", o.hw, o.top, o.t, i),
          _C.N("rgba(230,250,255,0.85)", -o.hw - o.t, o.bot, 2 * (o.hw + o.t), o.t),
          n.flooded && _C.N("rgba(70,140,200,0.35)", -o.hw, o.top, 2 * o.hw, o.bot - o.top),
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
        (_C.a.save(), _C.a.rotate(n.tilt));
        const o = n.len,
          i = n.th,
          c = n.hp ? n.dmg / n.hp : 0;
        ((_C.a.fillStyle = l ? "rgba(255,255,255,0.8)" : `rgba(150,200,220,${(0.32 + 0.2 * c).toFixed(2)})`),
          _C.a.fillRect(-o / 2, -i / 2, o, i),
          _C.N("rgba(225,245,255,0.9)", -o / 2, -i / 2, o, 1),
          _C.N("rgba(120,170,190,0.85)", -o / 2, i / 2 - 1, o, 1),
          _C.N("rgba(255,255,255,0.35)", -o / 2 + ((n.i * 13) % 20), -i / 2 + 2, 6, 1),
          n.i % 2 && _C.G("" + Math.max(1, Math.ceil(n.hp - n.dmg - 1e-9)), 0, -1.5, 1, "rgb(220,236,244)", 0.75),
          _C.a.restore());
      } else if (n.k === "vessel") K3(n, e, l);
      else if (n.k === "slot" && n.brokeT != null) p3(n);
      else if (n.k === "slot") {
        (_C.N("rgb(150,30,40)", -20, -12, 40, 34),
          _C.N("rgb(240,200,80)", -20, -12, 40, 2),
          _C.N("rgb(30,30,40)", -12, -12, 24, 24));
        const o = n.spinF != null && e - n.spinF < 60;
        for (let i = 0; i < 3; i++) {
          const c = o ? ((e >> 1) + i * 3) % 5 : n.res == null ? i : Math.min(4, n.res);
          _C.N(
            ["rgb(240,80,80)", "rgb(240,200,80)", "rgb(120,220,120)", "rgb(120,180,255)", "rgb(255,255,255)"][c],
            -13 + i * 9,
            -25,
            7,
            9,
          );
        }
        (_C.N("rgb(60,60,70)", -15, -27, 30, 2), _C.A0(_C.zi(n.value) + "+", 0, -30, _C.Oc));
      } else if (n.k === "conveyor") {
        (_C.N("rgb(40,40,46)", -n.len / 2, -4, n.len, 8), (_C.a.fillStyle = "rgb(120,120,130)"));
        const o = (((e * n.belt) % 6) + 6) % 6;
        for (let i = -n.len / 2 + o; i < n.len / 2 - 1; i += 6) _C.a.fillRect(i, -4, 2, 1.5);
        (_C.N("rgb(170,170,180)", -n.len / 2 - 1, -3, 3, 6), _C.N("rgb(170,170,180)", n.len / 2 - 2, -3, 3, 6));
      } else if (n.k === "ice")
        (_C.a.rotate(n.tilt || 0),
          _C.N("rgba(200,240,255,0.85)", -n.len / 2, -2.5, n.len, 5),
          _C.N("rgba(255,255,255,0.9)", -n.len / 2, -2.5, n.len, 1.2));
      else if (n.k === "pendulum")
        (_C.N("rgb(120,120,130)", -0.75, 0, 1.5, n.L - 6),
          _C.N("rgb(60,60,70)", -2, -2, 4, 4),
          _C.N(l ? "#fff" : "rgb(90,90,100)", -11, n.L - 6.5, 22, 13),
          _C.N("rgb(170,170,180)", -11, n.L - 6.5, 22, 3),
          _C.N("rgb(50,50,60)", -3, n.L - 6.5, 6, 13));
      else if (n.k === "trapdoor")
        (_C.N("rgb(110,70,30)", n.s > 0 ? 0 : -n.len, -2.5, n.len, 5),
          _C.N("rgb(170,120,60)", n.s > 0 ? 0 : -n.len, -2.5, n.len, 1.5),
          _C.N("rgb(60,60,70)", -2, -2.5, 4, 5));
      else if (n.k === "magnet") {
        const o = (e / 60) % (n.on + n.off) < n.on;
        (_C.N(o ? "rgb(220,50,50)" : "rgb(120,60,60)", -9, -6, 18, 8),
          _C.N("rgb(200,200,210)", -9, 2, 6, 4),
          _C.N("rgb(200,200,210)", 3, 2, 6, 4));
      } else if (n.k === "spikes") {
        _C.a.fillStyle = "rgb(180,185,195)";
        for (let o = -n.w / 2; o < n.w / 2 - 0.5; o += 4)
          (_C.a.beginPath(), _C.a.moveTo(o, 0), _C.a.lineTo(o + 2, -5), _C.a.lineTo(o + 4, 0), _C.a.fill());
      } else if (n.k === "pool") {
        (_C.N("rgba(230,240,240,0.8)", -n.w / 2, -4 - n.d, 3, n.d + 4),
          _C.N("rgba(230,240,240,0.8)", n.w / 2 - 3, -4 - n.d, 3, n.d + 4),
          _C.N(l ? "#fff" : "rgba(230,240,240,0.8)", -n.w / 2, -4, n.w, 4));
        const o = n.d - 2;
        ((_C.a.fillStyle = "rgba(120,230,60,0.6)"),
          _C.a.fillRect(-n.w / 2 + 3, -4 - o, n.w - 6, o),
          (_C.a.fillStyle = "rgba(200,255,140,0.8)"));
        for (let i = -n.w / 2 + 3; i < n.w / 2 - 4; i += 3) _C.a.fillRect(i, -4 - o + Math.sin(i + e / 10) * 0.6, 2, 1);
        for (let i = 0; i < 6; i++) {
          const c = (e / 50 + _C.Yt(i * 13 + n.x)) % 1,
            s = -n.w / 2 + 5 + _C.Yt(i * 7 + n.x) * (n.w - 10),
            f = -4 - c * o;
          _C.N(
            `rgba(220,255,170,${(0.9 * (1 - c)).toFixed(2)})`,
            Math.round(s * 2) / 2,
            Math.round(f * 2) / 2,
            c < 0.5 ? 1 : 0.5,
            c < 0.5 ? 1 : 0.5,
          );
        }
        (_C.N("rgba(40,90,20,0.5)", -n.w / 2 + 3, -4 - o, n.w - 6, 0.5),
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
        ((_C.a.shadowColor = "rgba(0,0,0,0)"),
        z3(n, e, l),
        (_C.a.shadowColor = "rgba(0,0,0,0.42)"),
        n.k === "ghost" && (_C.a.beginPath(), _C.a.rect(-n.len / 2, -3, n.len, 6), _C.a.clip()),
        n.cr.length)
      ) {
        ((_C.a.strokeStyle = n.k === "ghost" ? "rgba(240,252,255,0.95)" : "rgba(30,40,50,0.85)"), (_C.a.lineWidth = 0.7));
        for (const o of n.cr)
          (_C.a.beginPath(), o.forEach((i, c) => (c ? _C.a.lineTo(i[0], i[1]) : _C.a.moveTo(i[0], i[1]))), _C.a.stroke());
      }
      _C.a.restore();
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
      (_C.a.shadowColor = "rgba(0,0,0,0)"),
      (_C.a.fillStyle = "rgba(255,230,120,0.18)"),
      _C.a.fillRect(-5, n - 5, 10, 10),
      (_C.a.fillStyle = "rgb(150,96,24)"),
      _C.a.fillRect(-0.5, n - 3.5, 2, 8),
      _C.a.fillRect(-3.5, n - 0.5, 8, 2),
      (_C.a.fillStyle = l ? "#fff" : "rgb(255,214,90)"),
      _C.a.fillRect(-1, n - 4, 2, 8),
      _C.a.fillRect(-4, n - 1, 8, 2),
      _C.a.fillRect(-2, n - 2, 4, 4),
      (_C.a.fillStyle = "rgb(255,250,210)"),
      _C.a.fillRect(-1, n - 2, 1, 1));
  }

function qf(t, e, n, l, o) {
    const i = t.k === "pup" ? _C.Jh.r : t.k === "gold" ? _C._d.r : t.k === "splitter" ? _C.x0.r : _C.bc.r,
      c = Math.sin(e / 16 + (t.i || 0)) * 1.8,
      s = 0.55 + 0.45 * Math.sin(e / 10 + (t.i || 0) * 1.3);
    (_C.a.save(),
      _C.a.translate(0, c),
      (_C.a.fillStyle = `rgba(${l},${(0.1 + 0.1 * s).toFixed(2)})`),
      _C.a.beginPath(),
      _C.a.arc(0, 0, i + 8 + s * 2.4, 0, 7),
      _C.a.fill(),
      (_C.a.fillStyle = `rgba(${l},${(0.2 + 0.14 * s).toFixed(2)})`),
      _C.a.beginPath(),
      _C.a.arc(0, 0, i + 4 + s, 0, 7),
      _C.a.fill(),
      (_C.a.fillStyle = `rgb(${n})`),
      _C.a.beginPath(),
      _C.a.arc(0, 0, i, 0, 7),
      _C.a.fill(),
      (_C.a.fillStyle = `rgba(255,255,255,${(0.32 + 0.16 * s).toFixed(2)})`),
      _C.a.beginPath(),
      _C.a.arc(-i * 0.28, -i * 0.28, i * 0.38, 0, 7),
      _C.a.fill(),
      _C.a.restore(),
      _C.G(o, 0, -i - 10 + c, 1.5, `rgb(${l})`, 1));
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
      ((_C.a.fillStyle = i === 0 ? "rgb(8,4,12)" : `rgba(${20 + i * 8},${8 + i * 4},${28 + i * 10},${s.toFixed(2)})`),
        _C.a.beginPath(),
        _C.a.arc(0, 0, c, 0, 7),
        _C.a.fill());
    }
    ((_C.a.strokeStyle = "rgba(160,80,200,0.55)"),
      (_C.a.lineWidth = 1),
      _C.a.beginPath(),
      _C.a.arc(0, 0, n + 1, l, l + 4.2),
      _C.a.stroke(),
      (_C.a.fillStyle = "rgba(240,200,80,0.7)"));
    for (let i = 0; i < 8; i++) {
      const c = l + i * 0.785,
        s = n + 3 + Math.sin(e * 0.3 + i) * 1.2;
      _C.a.fillRect(Math.cos(c) * s - 0.5, Math.sin(c) * s - 0.5, 1, 1);
    }
    ((_C.a.fillStyle = "rgb(20,8,24)"), _C.a.fillRect(-2, -2, 4, 4));
  }

function Y3(t, e) {
    const n = _C.h0.r,
      l = t.useF != null && e - t.useF < 12 ? 1.2 : 1,
      o = t.pair % 2 ? "80,220,255" : "255,120,220",
      i = e * 0.15 + (t.i || 0);
    for (let c = 4; c >= 1; c--)
      ((_C.a.fillStyle = `rgba(${o},${(0.12 + 0.16 * c).toFixed(2)})`),
        _C.a.beginPath(),
        _C.a.arc(0, 0, (n * 0.3 + c * 3) * l, 0, 7),
        _C.a.fill());
    ((_C.a.strokeStyle = `rgba(${o},0.9)`),
      (_C.a.lineWidth = 1.5),
      _C.a.beginPath(),
      _C.a.arc(0, 0, n * l, i, i + 4),
      _C.a.stroke(),
      (_C.a.fillStyle = `rgb(${o})`),
      _C.a.fillRect(-1, -1, 2, 2));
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
    _C.a.scale(t.face || 1, 1);
    const ch = t.chompF != null && e - t.chompF < 14 ? Math.sin((Math.PI * (e - t.chompF)) / 14) : 0;
    if (ch > 0) _C.a.scale(1 + 0.07 * ch, 1 - 0.05 * ch);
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
    const q = _C.a.imageSmoothingEnabled;
    _C.a.imageSmoothingEnabled = !0;
    _C.a.drawImage(im, -l / 2, -o / 2, l, o);
    if (t.hitF != null && e - t.hitF < 10) {
      _C.a.globalAlpha = 0.18 * (1 - (e - t.hitF) / 10);
      _C.a.drawImage(fi >= 0 ? MGslice(fi, !0) : MGD || (MGD = MGtint(_C.MGIMG, !0)), -l / 2, -o / 2, l, o);
      _C.a.globalAlpha = 1;
    }
    n &&
      ((_C.a.globalAlpha = 0.35),
      (_C.a.globalCompositeOperation = "lighter"),
      _C.a.drawImage(base, -l / 2, -o / 2, l, o),
      (_C.a.globalCompositeOperation = "source-over"),
      (_C.a.globalAlpha = 1));
    _C.a.imageSmoothingEnabled = q;
  }

function V3(t, e, n) {
    const l = _C.Gn.L,
      o = _C.Gn.H,
      i = t.chompF != null && e - t.chompF < 14 ? 5 : 2.5 + 2 * Math.sin(e * 0.35);
    _C.a.scale(t.face, 1);
    const c = n ? "#fff" : t.dmg >= 1 ? "rgb(140,120,130)" : "rgb(96,118,140)";
    (_C.N("rgb(40,50,64)", -l / 2 - 8, -7, 6, 5),
      _C.N("rgb(40,50,64)", -l / 2 - 8, 2, 6, 5),
      _C.N(c, -l / 2 - 3, -3, 5, 6),
      _C.N("rgb(40,50,64)", -l / 2, -o / 2 + 1, l - 4, o - 2),
      _C.N(c, -l / 2 + 1, -o / 2 + 2, l - 6, o - 4),
      _C.N(c, l / 2 - 6, -o / 2 + 3, 4, o - 6),
      _C.N("rgb(220,228,236)", -l / 2 + 6, 1, l - 12, o / 2 - 3),
      (_C.a.fillStyle = "rgb(40,50,64)"),
      _C.a.beginPath(),
      _C.a.moveTo(-6, -o / 2 + 2),
      _C.a.lineTo(1, -o / 2 - 8),
      _C.a.lineTo(4, -o / 2 + 2),
      _C.a.fill(),
      (_C.a.fillStyle = c),
      _C.a.beginPath(),
      _C.a.moveTo(-4, -o / 2 + 2),
      _C.a.lineTo(1, -o / 2 - 6),
      _C.a.lineTo(2.5, -o / 2 + 2),
      _C.a.fill(),
      _C.N("rgb(70,88,108)", -2, 2, 7, 2),
      _C.N("rgb(20,20,28)", l / 2 - 12, -4, 3, 3),
      _C.N("#fff", l / 2 - 12, -4, 1, 1),
      _C.N("rgb(120,20,40)", l / 2 - 14, 1, 14, i));
    for (let s = l / 2 - 13; s < l / 2 - 1; s += 3)
      (_C.N("#fff", s, 1, 1.5, 1.5), _C.N("#fff", s + 1, 1 + i - 1.5, 1.5, 1.5));
    t.dmg >= 1 && (_C.N("rgb(200,60,60)", -l / 2 + 6, -3, 6, 1), _C.N("rgb(200,60,60)", -l / 2 + 8, -1, 4, 1));
  }

function K3(t, e, n) {
    const l = _C.Hi[t.v],
      o = l.bot + l.t,
      i = l.hw + l.t;
    (t.v === "bucket"
      ? (_C.N("rgb(40,44,52)", -i - 1, l.top - 1, 2 * i + 2, o - l.top + 2),
        _C.N(n ? "#fff" : "rgb(150,160,172)", -i, l.top, 2 * i, o - l.top),
        _C.N("rgb(30,34,42)", -l.hw, l.top, 2 * l.hw, l.bot - l.top),
        _C.N("rgb(196,204,214)", -i, l.top, 2 * i, 2),
        _C.N("rgb(110,118,130)", -i, l.top + 9, 2 * i, 1.5),
        _C.N("rgb(110,118,130)", -i, l.bot - 2, 2 * i, 1.5),
        (_C.a.strokeStyle = "rgb(170,178,190)"),
        (_C.a.lineWidth = 1),
        _C.a.beginPath(),
        _C.a.arc(0, l.top, l.hw, Math.PI, 0),
        _C.a.stroke())
      : t.v === "vase"
        ? ((_C.a.fillStyle = "rgba(150,230,210,0.3)"),
          _C.a.fillRect(-l.hw, l.top, 2 * l.hw, l.bot - l.top),
          _C.N("rgba(190,250,235,0.85)", -i, l.top, l.t, o - l.top),
          _C.N("rgba(190,250,235,0.85)", l.hw, l.top, l.t, o - l.top),
          _C.N("rgba(190,250,235,0.85)", -i, l.bot, 2 * i, l.t),
          _C.N("rgba(230,255,250,0.95)", -i - 1.5, l.top - 1.5, 2 * i + 3, 2),
          _C.N("rgba(255,255,255,0.5)", -l.hw + 2, l.top + 4, 1, l.bot - l.top - 8))
        : (_C.N("rgb(70,40,20)", -i - 1, l.top - 1, 2 * i + 2, o - l.top + 2),
          _C.N(n ? "#fff" : "rgb(200,120,60)", -i, l.top + 2, 2 * i, o - l.top - 2),
          _C.N("rgb(60,30,16)", -l.hw, l.top, 2 * l.hw, l.bot - l.top),
          _C.N("rgb(230,160,90)", -i - 1.5, l.top - 1, 2 * i + 3, 3),
          _C.N("rgb(160,90,40)", -i, l.bot - 3, 2 * i, 2),
          _C.N("rgb(250,200,120)", -i + 1, l.top + 5, 2, l.bot - l.top - 8)),
      (t.useF == null || e - t.useF > 40) && _C.A0(_C.zi(t.value), 0, t.v === "bucket" ? l.top - l.hw - 1 : l.top - 2, _C.Oc));
  }

function U3(t, e) {
    const n = t.fan,
      l = n * -2,
      o = _C.Ih(t);
    (o ? (t.fanStopT = null) : (e = t.fanStopT != null ? t.fanStopT : e),
      !o && t.fanStopT == null && (t.fanStopT = e),
      _C.N("rgb(40,44,54)", l - 7, -20, 14, 17),
      _C.N("rgb(120,130,150)", l - 6, -19, 12, 15),
      _C.N("rgb(30,34,42)", l - 5, -18, 10, 13));
    const i = e * 0.5;
    (_C.a.save(), _C.a.translate(l, -11.5));
    for (let c = 0; c < 3; c++) {
      const s = i + c * 2.094;
      ((_C.a.fillStyle = "rgb(220,228,240)"),
        _C.a.fillRect(Math.cos(s) * 3 - 0.75, Math.sin(s) * 5 - 0.75, 1.5, 1.5),
        _C.a.fillRect(Math.cos(s) * 1.5 - 0.75, Math.sin(s) * 2.5 - 0.75, 1.5, 1.5));
    }
    if (
      ((_C.a.fillStyle = "rgb(240,200,80)"),
      _C.a.fillRect(-1, -1, 2, 2),
      _C.a.restore(),
      _C.N("rgb(240,200,80)", l + n * 6 - 0.5, -19, 1, 15),
      (_C.a.fillStyle = "rgba(200,230,255,0.5)"),
      o)
    )
      for (let c = 0; c < 7; c++) {
        const s = (e * 3.2 + c * 41) % _C.Rr.reach,
          f = -12 + ((c * 13) % _C.Rr.h) - _C.Rr.h / 2 + 3;
        ((_C.a.globalAlpha = 0.55 * (1 - s / _C.Rr.reach)), _C.a.fillRect(n * (8 + s), f, n * 8, 1));
      }
    _C.a.globalAlpha = 1;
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
      const q = _C.a.imageSmoothingEnabled;
      _C.a.imageSmoothingEnabled = !0;
      _C.a.drawImage(im, -24.64, -23.02, 48.87, 41.6);
      _C.a.imageSmoothingEnabled = q;
    };
    (_C.N("rgba(0,0,0,0.3)", -19, 17, 38, 2),
      HF ? HD(HA) : _C.a.drawImage(i.cv, -i.ox, -i.oy),
      n &&
        ((_C.a.globalAlpha = 0.35),
        (_C.a.globalCompositeOperation = "lighter"),
        HF ? HD(HA) : _C.a.drawImage(i.cv, -i.ox, -i.oy),
        (_C.a.globalCompositeOperation = "source-over"),
        (_C.a.globalAlpha = 1)),
      t.full
        ? wh("FULL", -0.6, -31, 1, "rgb(175,185,195)")
        : wh(_C.zi(t.value), -0.6, -31, 1, _C.Oc)); /* v123hipporefine: no backplate, floating label above hippo */
  }

function z3(t, e, n) {
    if (n) return;
    const l = t.k;
    if (!(t.brokeT != null && (l === "slot" || l === "wheel")))
      if (l === "paddle") {
        _C.N("rgba(0,0,0,0.3)", -t.len / 2 + 1, 1.5, t.len - 2, 2);
        for (let o = -6; o <= 6; o += 3) _C.N("rgba(20,26,40,0.8)", o, -1.5, 1, 3);
        (_C.N("rgba(120,200,255,0.5)", -t.len / 2 + 2, 3, t.len - 4, 0.5),
          _C.N("#fff", -t.len / 2 + 1, -3.5, 1, 1),
          _C.N("#fff", t.len / 2 - 2, -3.5, 1, 1));
      } else if (l === "spinner") {
        ((_C.a.strokeStyle = "rgba(255,210,140,0.10)"),
          (_C.a.lineWidth = 1),
          _C.a.beginPath(),
          _C.a.arc(0, 0, t.R - 1, 0, 7),
          _C.a.stroke());
        for (let o = 0; o < t.bars; o++)
          (_C.a.save(),
            _C.a.rotate((o * Math.PI) / t.bars),
            _C.N("rgba(0,0,0,0.3)", -t.R + 1, 1, 2 * t.R - 2, 1.5),
            _C.N("rgb(255,230,170)", t.R - 3, -2.5, 2, 1),
            _C.N("rgb(255,230,170)", -t.R + 1, -2.5, 2, 1),
            _C.a.restore());
        _C.N("rgb(30,30,36)", -4, 3, 8, 1);
      } else if (l === "piggy")
        (_C.N("rgba(160,60,90,0.45)", -15, 4, 30, 5),
          _C.N("rgb(255,215,225)", -12, -8, 6, 1),
          _C.N("rgb(60,30,40)", -3, -9, 6, 1),
          _C.N("rgb(255,170,190)", 2, -3, 4, 2.5),
          _C.N("#fff", 8, -5, 1, 1),
          _C.N("rgb(170,70,100)", 15, -2, 1, 1),
          _C.N("rgb(170,70,100)", 15, 0, 1, 1),
          (_C.a.strokeStyle = "rgb(200,100,125)"),
          (_C.a.lineWidth = 0.7),
          _C.a.beginPath(),
          _C.a.moveTo(-15, -2),
          _C.a.quadraticCurveTo(-19, -5, -17, -8),
          _C.a.stroke());
      else if (l === "shot") {
        const o = _C.ln;
        (_C.N("rgba(230,170,60,0.45)", -o.hw, o.bot - 5, 2 * o.hw, 5),
          _C.N("rgba(255,230,140,0.6)", -o.hw, o.bot - 5, 2 * o.hw, 1),
          _C.N("rgba(255,255,255,0.55)", -o.hw + 1.5, o.top + 2, 1, 20),
          _C.N("rgba(255,255,255,0.3)", o.hw - 3, o.top + 2, 1, 12),
          _C.N("rgba(255,255,255,0.9)", -o.hw - o.t, o.top, o.t, 1),
          _C.N("rgba(255,255,255,0.9)", o.hw, o.top, o.t, 1));
      } else if (l === "slot") {
        (_C.N("rgb(200,60,70)", -20, -12, 2, 34),
          _C.N("rgb(100,20,28)", 18, -12, 2, 34),
          _C.N("rgba(0,0,0,0.35)", -20, 16, 40, 6),
          _C.N("rgb(255,240,190)", -20, -12, 40, 0.5),
          _C.N("rgb(120,120,130)", 20, -8, 2, 14),
          _C.N("rgb(150,150,160)", 22, -8, 2, 2));
        const o = t.spinF != null && e - t.spinF < 20 ? 6 : 0;
        (_C.N("rgb(140,140,150)", 23, -8 + o, 1.5, -10),
          (_C.a.fillStyle = "rgb(230,40,40)"),
          _C.a.beginPath(),
          _C.a.arc(23.75, -19 + o, 2.5, 0, 7),
          _C.a.fill(),
          _C.N("#fff", 23, -20 + o, 1, 1));
        for (let i = 0; i < 5; i++) {
          const c = ((e >> 3) + i) % 2;
          _C.N(c ? "rgb(255,240,150)" : "rgb(120,90,40)", -16 + i * 8, -30, 2, 2);
        }
      } else if (l === "conveyor") {
        for (const o of [-t.len / 2 + 2, t.len / 2 - 2])
          ((_C.a.fillStyle = "rgb(90,90,100)"),
            _C.a.beginPath(),
            _C.a.arc(o, 0, 3.5, 0, 7),
            _C.a.fill(),
            _C.a.save(),
            _C.a.translate(o, 0),
            _C.a.rotate(e * t.belt * 0.3),
            _C.N("rgb(200,200,210)", -0.5, -3, 1, 6),
            _C.a.restore());
        (_C.N("rgba(255,255,255,0.18)", -t.len / 2 + 3, -4, t.len - 6, 0.5),
          _C.N("rgba(0,0,0,0.35)", -t.len / 2 + 3, 2.5, t.len - 6, 1.5));
      } else if (l === "pendulum") {
        for (let o = 2; o < t.L - 8; o += 4) _C.N("rgb(170,170,180)", -1, o, 2, 1.5);
        (_C.N("rgba(0,0,0,0.35)", -11, t.L + 3.5, 22, 3),
          _C.N("rgb(220,220,230)", -10, t.L - 6, 6, 1),
          _C.N("rgb(255,255,255)", -10, t.L - 6.5, 1, 1));
      } else if (l === "trapdoor") {
        const o = t.s > 0 ? 0 : -t.len;
        for (let i = o + 6; i < o + t.len - 1; i += 8) _C.N("rgba(60,36,14,0.7)", i, -2.5, 0.75, 5);
        (_C.N("rgba(0,0,0,0.3)", o, 1, t.len, 1.5), _C.N("rgb(210,210,220)", -1, -1, 2, 2));
      } else if (l === "magnet")
        (_C.N("rgba(255,255,255,0.35)", -9, -6, 18, 1),
          _C.N("rgba(0,0,0,0.3)", -9, 0, 18, 2),
          _C.N("rgb(255,255,255)", -8, 2, 1, 1),
          _C.N("rgb(255,255,255)", 4, 2, 1, 1));
      else if (l === "spikes") {
        (_C.N("rgb(70,74,84)", -t.w / 2, -1, t.w, 1), (_C.a.fillStyle = "rgb(240,244,250)"));
        for (let o = -t.w / 2; o < t.w / 2 - 0.5; o += 4) _C.a.fillRect(o + 1.5, -4.5, 0.75, 1);
      } else
        l === "pool" &&
          (_C.N("rgba(255,255,255,0.6)", -t.w / 2, -4 - t.d, 1, t.d + 4),
          _C.N("rgba(255,255,255,0.6)", t.w / 2 - 3, -4 - t.d, 1, t.d + 4));
  }

function j3() {
    if (!_C.Je) return;
    const t = performance.now() - _C.Je.t;
    if (t < 0 || t > _C.i2 + _C.r2) return;
    const e = t < _C.i2 ? 1 : (_C.i2 + _C.r2 - t) / _C.r2,
      n = 1.6 + 0.4 * Math.max(0, 1 - t / 200);
    _C.a.globalAlpha = e;
    const l = Math.round(n * 1.9 * 2) / 2,
      o = Math.round(n * 2.2 * 2) / 2;
    (_C.G(_C.Je.txt, _C.S / 2, _C.B && _C.B.vault ? 140 : 250, l, _C.Je.col || "rgb(140,230,255)", e),
      _C.Je.v != null && !/\$/.test(_C.Je.txt) && _C.G("+" + _C.Rt(_C.Je.v), _C.S / 2, 272, o, _C.Go, e),
      (_C.a.globalAlpha = 1));
  }

_C.Zl = (t) => {
    t && t.width && ((t.width = 0), (t.height = 0));
  };
})();
