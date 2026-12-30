// DTB board geometry, sky/backgrounds, level init (resetBoardObjects), walls, panes, slots, cups, pegs, bumpers, paddles & hippo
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
  _C.wh = wh;
  _C.formatDollars = formatDollars;
  _C.formatWorth = formatWorth;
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
  _C.resetBoardObjects = resetBoardObjects;
  _C.hippoFull = hippoFull;
  _C.Fh = Fh;
  _C.Uu = Uu;
  _C.$6 = $6;
  _C.Q6 = Q6;
  _C.q6 = q6;

function bh(t, e, n, l, o, i, c) {
    (_C.ctx2d.save(), _C.ctx2d.translate(e, n), _C.ctx2d.rotate(i || 0));
    const s = _C.Tc(l);
    (_C.drawPixelText(t, 0, (-2.5 * s) / 2, l, o, c), _C.ctx2d.restore());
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
    if (e < 1e3) return _C.formatDollars(t);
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
    return _C.formatDollars(t);
  }

function m6(t, e) {
    let n = 1.5;
    for (; n > 1 && _C.wt(t, n, "S") > e;) n -= 0.25;
    return n;
  }

_C.b6 = (t, e, n) => t - 0.3125 * _C.ii(n, "S");

function A0(t, e, n, l, o) {
    o = o ?? 3;
    const i = 1,
      c = 0.625 * _C.ii(i, "S"),
      s = _C.wt(t, i, "S"),
      f = Math.max(s + 6, 14),
      u = c + 3,
      d = n - o,
      h = d - u;
    (_C.ctx2d.save(),
      (_C.ctx2d.fillStyle = "rgba(10,12,18,0.78)"),
      _C.ctx2d.fillRect(e - f / 2, h, f, u),
      (_C.ctx2d.strokeStyle = l === _C.Ou ? "rgba(150,156,162,0.55)" : "rgba(124,186,136,0.5)"),
      (_C.ctx2d.lineWidth = 0.5),
      _C.ctx2d.strokeRect(e - f / 2 + 0.25, h + 0.25, f - 0.5, u - 0.5),
      _C.ctx2d.restore(),
      _C.drawPixelText(t, e, h + 1.5, i, l, 1, "S"));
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
    (_C.ctx2d.save(), _C.ctx2d.translate(Math.round(e * 2) / 2, n - (s * c) / 2), _C.ctx2d.scale(c, c));
    const f = 0.6 / Math.max(c, 0.5);
    _C.ctx2d.save();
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
      _C.drawPixelText(t, u, d, 1.5, "rgba(8,12,14,0.9)", 1, "S");
    (_C.ctx2d.restore(), _C.drawPixelText(t, 0, 0, 1.5, o, 1, "S"), _C.ctx2d.restore());
  }

function wh(t, e, n, l, o, i, c) {
    c && (l = Math.min(l, m6(t, c)));
    const s = 0.5;
    (_C.ctx2d.save(), (_C.ctx2d.globalAlpha = i ?? 1));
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
      _C.drawPixelText(t, e + f, n + u, l, g6, 1, "S");
    (_C.ctx2d.restore(), _C.drawPixelText(t, e, n, l, o, i, "S"));
  }

function formatDollars(t) {
    return "$" + _C.Pu(t);
  }

function formatWorth(t) {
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
    (_C.ctx2d.save(), (_C.ctx2d.globalAlpha = n));
    for (let s = 0; s < o; s++)
      for (let f = 0; f < l[s].length; f++)
        l[s][f] | 0 && ((_C.ctx2d.fillStyle = "#000"), _C.ctx2d.fillRect(i + f - 0.5, c + s - 0.5, 2, 2));
    for (let s = 0; s < o; s++)
      for (let f = 0; f < l[s].length; f++) {
        const u = l[s][f] | 0;
        u && ((_C.ctx2d.fillStyle = w6[u]), _C.ctx2d.fillRect(i + f, c + s, 1, 1));
      }
    _C.ctx2d.restore();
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
      (_C.uiHitboxes.worth = {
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
      _C.uiHitboxes.worth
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
_C.levelEarned = 0;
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
_C.activeBalls = [];
_C.ballsLeft = 3;
_C.Jf = [];
_C.Ps = [];
_C.R = { hits: [0, 0, 0], breaks: [] };
_C.Hr = undefined;
_C.xe = undefined;
_C.ge = undefined;
_C.Fe = undefined;
_C.ul = undefined;
_C.dropState = undefined;
_C.At = undefined;
_C.bo = undefined;
_C.ql = undefined;
_C.fi = undefined;
_C.me = undefined;
_C.simFrame = undefined;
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
      const l = _C.boardCups[t.ci];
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
            for (let d = s; d < c; d++) for (let h = 0; h < e.rows; h++) e.d[h * e.cols + d] && _C.erodeGlassCell(e, h * e.cols + d);
            _C.R.slivers = (_C.R.slivers || 0) + 1;
          } else _C.Nu(t, f, u, l.damage);
        } else c++;
    }
    ((e.dirty = !1), _C.Qx(t, "rebuild"));
  }

function Wu(t) {
    if (t.kind === "cup") {
      ((t.dirty = !1), _C.zx(t.ci), _C.rebuildCupBody(t.ci), _C.Kh(t.ci));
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
      (_C.boardCups = (_C.B.cups || _C.V5).map((s) => {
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
      (_C.rh = Math.min(..._C.boardCups.map((s) => s.top))),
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
      (_C.ctx2d.save(),
      _C.ctx2d.setTransform(1, 0, 0, 1, 0, 0),
      (_C.ctx2d.globalAlpha = e),
      _C.ctx2d.drawImage(Hc, 0, -Math.round(t * 2)),
      _C.ctx2d.restore());
  }

function DT(t) {
    for (let e = 0; e < 9; e++) {
      const n = 3 + _C.Yt(e * 11 + 5) * 5,
        l = _C.Yt(e * 11 + 6) * _C.S,
        o =
          ((((_C.Yt(e * 11 + 7) * _C.X * 1.6 - t * 0.35 - _C.simFrame * 0.04 * (1 + (e % 3))) % (_C.X * 1.6)) + _C.X * 1.6) % (_C.X * 1.6)) -
          _C.X * 0.3,
        i = 0.04 + _C.Yt(e * 11 + 8) * 0.05;
      _C.ctx2d.fillStyle = `rgba(${e % 3 ? "150,190,230" : "240,210,160"},${i.toFixed(3)})`;
      for (let c = -n; c < n; c += 1) {
        const s = Math.round(Math.sqrt(Math.max(0, 1 - ((c + 0.5) / n) ** 2)) * n * 2) / 2;
        _C.ctx2d.fillRect(Math.round(l * 2) / 2 - s, Math.round((o + c) * 2) / 2, 2 * s, 1);
      }
    }
  }

function dx(t, e) {
    for (let n = 0; n < 26; n++) {
      const l = _C.Yt(n * 7 + 1),
        o = _C.Yt(n * 7 + 2),
        i = _C.Yt(n * 7 + 3),
        c = 0.15 + i * 0.35,
        s = (((l * _C.S + Math.sin((_C.simFrame + n * 97) * 0.011) * 6) % _C.S) + _C.S) % _C.S,
        f = (((o * _C.X - _C.simFrame * c * 0.25 - t * (0.15 + i * 0.25)) % _C.X) + _C.X) % _C.X,
        u = 0.35 + 0.35 * Math.sin(_C.simFrame * 0.05 + n);
      ((_C.ctx2d.fillStyle = `rgba(238,226,200,${(u * e * (0.3 + i * 0.5)).toFixed(3)})`),
        _C.ctx2d.fillRect(Math.round(s * 2) / 2, Math.round(f * 2) / 2, i > 0.7 ? 1 : 0.5, i > 0.7 ? 1 : 0.5));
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
    return _C.Cs ?? _C.px((typeof _C.levelIndex == "number" ? _C.levelIndex : 0) + 1);
  }

function Gu(t) {
    const e = _C.Fl();
    if (_C.La && _C.Ji === e) return;
    const n = _C.La,
      l = _C.Ji;
    ((_C.La = gx(e)),
      (_C.Ji = e),
      _C.kt && _C.kt.from && _C.kt.from !== n && _C.Zl(_C.kt.from),
      n && t && !_C.currentScreen && e > l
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
    const rc = window.__V126RC;
    if (rc && rc.kt === _C.kt && rc.lock != null && rc.wipeStop) {
      const stop = rc.wipeStop,
        sweepStart = _C.kt.f0 + _C.Ia.hold,
        from = Math.max(stop.time, sweepStart),
        end = sweepStart + _C.Ia.sw * _C.kt.swK,
        p = Math.min(1, Math.max(0, (_C.Jn - from) / (end - from))),
        smooth = p * (1.5 - 0.5 * p),
        exitEdge = Math.min(stop.edge, -2);
      return { e: t, ee: e, edge: stop.edge + (exitEdge - stop.edge) * smooth, cam: o, wE: l };
    }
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
      (_C.ctx2d.save(),
      _C.ctx2d.setTransform(1, 0, 0, 1, 0, 0),
      (_C.ctx2d.globalAlpha = 1),
      (_C.ctx2d.globalCompositeOperation = "source-over"),
      n > 0)
    ) {
      ((_C.ctx2d.fillStyle = "rgb(14,18,22)"), _C.ctx2d.fillRect(0, 0, _C.It.width, n));
      const s = Math.min(n - i, Qo - l);
      s > 0 && _C.ctx2d.drawImage(_C.kt.from, 0, l, 576, s, o, i, Math.max(576, _C.It.width), s);
    }
    const c = _C.Fa[_C.kt.tp].c[2];
    for (let s = 0; s < 4; s++)
      ((_C.ctx2d.fillStyle =
        "rgba(" + (c[0] | 0) + "," + (c[1] | 0) + "," + (c[2] | 0) + "," + (0.55 - s * 0.12).toFixed(2) + ")"),
        _C.ctx2d.fillRect(0, n - s * 4, _C.It.width, 4));
    for (let s = 0; s < 18; s++) {
      const f = Math.floor(_C.Yt(s * 7 + _C.kt.f0 + Math.floor(_C.Jn / 3)) * 288) * 2,
        u = n - 4 - Math.floor(_C.Yt(s * 11 + _C.Jn) * 24);
      ((_C.ctx2d.fillStyle = "rgba(255,255,240," + (0.5 + 0.5 * _C.Yt(s + _C.Jn)).toFixed(2) + ")"), _C.ctx2d.fillRect(f, u, 2, 2));
    }
    _C.ctx2d.restore();
  }

function kx(t, e, n, cp35SkipDraw) {
    if (!cp35SkipDraw) return kxBody(t, e, n);
    /* cp35: card inspect idle frame - run kx's non-visual state updates only (Jn clock, kt finish, shooting star), no drawing */
    const real = _C.ctx2d;
    CP35_REAL_CANVAS = real && real.canvas;
    _C.ctx2d = CP35_NOOP_CTX;
    try { return kxBody(t, e, n); } finally { _C.ctx2d = real; }
  }
  let CP35_REAL_CANVAS = null;
  const CP35_NOOP_CTX = new Proxy({}, { get(t, k) {
      if (k === "canvas") return CP35_REAL_CANVAS;
      if (k === "createRadialGradient" || k === "createLinearGradient") return () => ({ addColorStop() {} });
      if (k === "measureText") return () => ({ width: 0 });
      if (k === "getTransform") return () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 });
      return typeof k === "string" ? function () {} : undefined;
    }, set() { return true; } });
  function kxBody(t, e, n) {
    if (!_C.La || !_C.La.width) return;
    const l = _C.mx(t);
    {
      const c = performance.now();
      ((_C.Jn += Mh ? Math.min(6, (c - Mh) / 16.667) : 1), (Mh = c));
    }
    if ((_C.ctx2d.setTransform(1, 0, 0, 1, 0, 0), _C.ctx2d.drawImage(_C.La, 0, l, 576, 1024, e, n, 576, 1024), _C.kt && _C.kt.quiet)) {
      const c = (_C.Jn - _C.kt.f0) / _C.kt.dur;
      c >= 1
        ? (_C.Zl(_C.kt.from), (_C.kt = null))
        : _C.kt.from &&
          _C.kt.from.width &&
          ((_C.ctx2d.globalAlpha = 1 - c * c * (3 - 2 * c)),
          _C.ctx2d.drawImage(_C.kt.from, 0, l, 576, 1024, e, n, 576, 1024),
          (_C.ctx2d.globalAlpha = 1));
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
          ((_C.ctx2d.fillStyle = `rgba(240,244,255,${d.toFixed(2)})`),
          _C.ctx2d.fillRect(s + e, f + n, 2, 2),
          u > 0.9 &&
            _C.Yt(c * 3 + 704) > 0.6 &&
            ((_C.ctx2d.fillStyle = `rgba(240,244,255,${(d * 0.4).toFixed(2)})`),
            _C.ctx2d.fillRect(s + e - 2, f + n, 6, 2),
            _C.ctx2d.fillRect(s + e, f + n - 2, 2, 6)));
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
            ((_C.ctx2d.fillStyle = b < 4 ? `rgba(255,255,255,${m.toFixed(2)})` : `rgba(190,215,255,${(m * 0.8).toFixed(2)})`),
              _C.ctx2d.fillRect(k + e, v + n, 2, 2));
          }
          ((_C.ctx2d.fillStyle = `rgba(255,255,255,${(0.35 * f * o).toFixed(2)})`),
            _C.ctx2d.fillRect(Math.round(y / 2) * 2 - 2 + e, Math.round(x / 2) * 2 + n, 6, 2),
            _C.ctx2d.fillRect(Math.round(y / 2) * 2 + e, Math.round(x / 2) * 2 - 2 + n, 2, 6));
        }
      }
    } else _C.Fs = null;
    const i = _C.Fa[_C.Ji];
    if (i.sun != null) {
      const c = dl + i.sun * 54 - l,
        s = 0.05 + 0.03 * Math.sin(_C.Jn * 0.03);
      (_C.ctx2d.save(), _C.ctx2d.translate(376 + e, c + n), _C.ctx2d.scale(1, 0.62));
      const f = _C.ctx2d.createRadialGradient(0, 0, 30, 0, 0, 150);
      (f.addColorStop(0, `rgba(255,220,160,${(s * 2.2).toFixed(3)})`),
        f.addColorStop(1, "rgba(255,220,160,0)"),
        (_C.ctx2d.fillStyle = f),
        _C.ctx2d.beginPath(),
        _C.ctx2d.arc(0, 0, 150, 0, 6.2832),
        _C.ctx2d.fill(),
        _C.ctx2d.restore());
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
    (_C.ctx2d.setTransform(2, 0, 0, 2, 0, 0),
      (_C.ctx2d.globalAlpha = n * 0.55),
      (_C.ctx2d.fillStyle = "rgb(6,6,14)"),
      _C.ctx2d.fillRect(0, l, _C.S, Th),
      (_C.ctx2d.globalAlpha = n),
      (_C.ctx2d.fillStyle = "rgb(236,190,90)"),
      _C.ctx2d.fillRect(18, l, _C.S - 36, 1),
      _C.ctx2d.fillRect(18, l + Th - 1, _C.S - 36, 1),
      _C.drawPixelText("LEVEL " + (_C.levelIndex + 1) + " - A NEW SKY", _C.S / 2, l + 5, 1.5, "rgb(214,222,226)", n, void 0, _C.S - 48));
    const o = _C.E0[_C.kt.tp],
      i = o.length > 11 ? 3 : 3.5;
    _C.drawPixelText(o, _C.S / 2, l + 15, i, _C.tt, n, void 0, _C.S - 48);
    for (let c = 0; c < 10; c++) {
      const s = c <= _C.kt.tp;
      ((_C.ctx2d.fillStyle = s ? _C.tt : "rgba(214,222,226,0.35)"), _C.ctx2d.fillRect(_C.S / 2 - 49 + c * 10, l + 38, 6, 3));
    }
    ((_C.uiHitboxes.skyBan = { x: 0, y: l, w: _C.S, h: Th }), (_C.ctx2d.globalAlpha = 1));
  }

function Sx() {
    return !!(_C.lo && performance.now() - _C.lo.t < _C.a2 + _C.$h);
  }

function Rh(t, e, n, l, o, i, c, s) {
    ((_C.ctx2d.font = l + "px " + _C.Fr), (_C.ctx2d.fontKerning = "none"), (_C.ctx2d.textAlign = "center"), (_C.ctx2d.textBaseline = "middle"));
    let f = _C.ctx2d.measureText(t).width;
    if ((s && f > s && ((l = (l * s) / f), (_C.ctx2d.font = l + "px " + _C.Fr)), c)) {
      const u = Math.max(2, Math.floor(l / 0.4 / 12)) * 0.4;
      ((_C.ctx2d.globalAlpha = i), (_C.ctx2d.fillStyle = "#000"), _C.ctx2d.fillText(t, e + u, n + u));
    }
    ((_C.ctx2d.globalAlpha = i), (_C.ctx2d.fillStyle = o), _C.ctx2d.fillText(t, e, n));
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
    const o = !!(_C.lo && (Sx() || (e && _C.lo.from === _C.levelIndex))),
      i = o ? _C.Av(_C.lo.carry) : "",
      c = 0.4,
      s = _C.S / 2,
      f = e ? _C.kt.tp : _C.Fl(),
      u = ((o ? (i ? 350 : 322) : 300) / 1280) * _C.X,
      d = ((o ? (i ? 740 : 676) : 566) / 1280) * _C.X,
      h = 24 * c,
      y = _C.S - 24 * c;
    (_C.ctx2d.save(), _C.ctx2d.setTransform(2, 0, 0, 2, 0, 0));
    const f2 = e ? _C.kt.tp : _C.Fl(),
      k = _C.E0[f2] || _C.E0[_C.Fl()] || _C.E0[_C.E0.length - 1] || "",
      lv = _C.levelIndex + 1,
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
    ((_C.uiHitboxes.skyBan = {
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
      _C.ctx2d.restore(),
      (_C.ctx2d.globalAlpha = 1));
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
    for (const m of _C.boardCups) m.body && !m.gone && s.push(m.body);
    for (const m of _C.ca) m.body && !m.gone && s.push(m.body);
    for (const m of _C.boardObjects) m.body && !m.gone && s.push(m.body);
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
    (_C.fillRect2d("rgba(0,0,0,0.28)", n - 2, l - 1, 4.5, 4),
      _C.fillRect2d("rgb(24,24,30)", n - 2, l - 2.5, 4, 5),
      _C.fillRect2d("rgb(24,24,30)", n - 2.5, l - 2, 5, 4),
      _C.fillRect2d("rgb(150,154,166)", n - 1.5, l - 2, 3, 4),
      _C.fillRect2d("rgb(150,154,166)", n - 2, l - 1.5, 4, 3),
      _C.fillRect2d("rgb(222,226,236)", n - 1.5, l - 2, 2, 0.5),
      _C.fillRect2d("rgb(222,226,236)", n - 2, l - 1.5, 0.5, 1.5),
      _C.fillRect2d("rgb(250,250,255)", n - 1.5, l - 1.5, 0.5, 0.5),
      _C.fillRect2d("rgb(96,100,112)", n + 1.5, l - 1, 0.5, 2.5),
      _C.fillRect2d("rgb(96,100,112)", n - 1, l + 1.5, 2.5, 0.5),
      _C.fillRect2d("rgb(60,62,72)", n - 1, l - 0.25, 2, 0.5),
      _C.fillRect2d("rgb(190,194,204)", n - 1, l + 0.25, 2, 0.25));
  }

function G6(t, e) {
    const n = Rx(t, e);
    (Ex(n.x, n.y - _6),
      _C.fillRect2d("rgb(200,204,214)", n.x - 1, n.y - 0.5, 2, 0.5),
      _C.fillRect2d("rgb(200,204,214)", n.x - 1.5, n.y, 0.5, 1),
      _C.fillRect2d("rgb(200,204,214)", n.x + 1, n.y, 0.5, 1),
      _C.fillRect2d("rgb(150,154,166)", n.x - 1, n.y + 1, 2, 0.5));
  }

function V6(t, e) {
    if (!_C.Qn || _C.currentScreen) return;
    const n = _C.Nc(),
      l = Rx(t, e),
      o = Math.max(0, Math.min(6, _C.simFrame - _C.re.f));
    if (_C.re.f < 0 || _C.simFrame < _C.re.f) (_C.Is(), Ax(_C.et.x));
    else for (let u = 0; u < o; u++) Ax(_C.et.x);
    ((_C.re.f = _C.simFrame), G6(t, e));
    const i = Math.sin(_C.re.th),
      c = Math.cos(_C.re.th),
      s = { x: l.x + i * n.len, y: l.y + c * n.len };
    if (((_C.re.tip = s), _C.dropState === "aim" && !_C.He)) {
      const u = _C.Tx(s.x, s.y, i, c);
      ((_C.re.end = u), (_C.re.hit = u.hit));
      const d = 0.85 + 0.15 * Math.sin(_C.simFrame * 0.7);
      if (
        (_C.ctx2d.save(),
        (_C.ctx2d.lineCap = "butt"),
        (_C.ctx2d.strokeStyle = `rgba(${n.col},${(0.16 * d).toFixed(3)})`),
        (_C.ctx2d.lineWidth = n.glow),
        _C.ctx2d.beginPath(),
        _C.ctx2d.moveTo(s.x, s.y),
        _C.ctx2d.lineTo(u.x, u.y),
        _C.ctx2d.stroke(),
        (_C.ctx2d.strokeStyle = `rgba(${n.col},${(0.9 * d).toFixed(3)})`),
        (_C.ctx2d.lineWidth = n.width),
        _C.ctx2d.beginPath(),
        _C.ctx2d.moveTo(s.x, s.y),
        _C.ctx2d.lineTo(u.x, u.y),
        _C.ctx2d.stroke(),
        _C.ctx2d.restore(),
        u.hit !== "off" && u.hit !== "max")
      ) {
        const h = Math.round(u.x * 2) / 2,
          y = Math.round(u.y * 2) / 2;
        (_C.fillRect2d(`rgba(${n.col},${(0.3 * d).toFixed(2)})`, h - 1.5, y - 1.5, 3.5, 3.5),
          _C.fillRect2d(`rgb(${n.core})`, h - n.dot / 2, y - n.dot / 2, n.dot, n.dot),
          _C.fillRect2d("rgba(255,255,255,0.8)", h - 0.25, y - 0.25, 0.5, 0.5));
      }
    } else ((_C.re.end = null), (_C.re.hit = null));
    (_C.ctx2d.save(), _C.ctx2d.translate(l.x, l.y), _C.ctx2d.rotate(-_C.re.th));
    for (let u = 0; u < 3; u++)
      _C.fillRect2d(u % 2 ? "rgb(150,154,166)" : "rgb(214,218,228)", -0.5 + (u % 2) * 0.25, u * 1.5 + 0.5, u % 2 ? 0.5 : 1, 1.5);
    const f = n.len - 5;
    (_C.fillRect2d("rgb(16,16,22)", -2, 4.5, 4, f + 1),
      _C.fillRect2d("rgb(150,156,170)", -1.5, 5, 3, f - 0.5),
      _C.fillRect2d("rgb(228,232,240)", -1, 5, 0.5, f - 1),
      _C.fillRect2d("rgb(96,100,112)", 1, 5, 0.5, f - 0.5),
      _C.fillRect2d("rgb(54,54,64)", -1.5, 5, 3, 1.5),
      _C.fillRect2d("rgb(200,204,214)", -0.5, 4.5, 1, 0.5),
      _C.fillRect2d("rgb(210,36,36)", -1, 8, 2, 1.5),
      _C.fillRect2d("rgb(255,110,100)", -0.5, 8, 0.5, 0.5),
      _C.fillRect2d("rgb(54,54,64)", -1.5, n.len - 1.5, 3, 1),
      _C.fillRect2d("rgb(255,70,60)", -1, n.len - 0.5, 2, 0.5),
      _C.fillRect2d("rgba(255,210,200,0.95)", -0.5, n.len - 0.5, 0.5, 0.5),
      _C.ctx2d.restore());
  }

function K6(t, e, n) {
    (_C.ctx2d.save(), _C.ctx2d.translate(t, e), _C.ctx2d.scale(n, n), Ex(-6, -4.5));
    for (let l = 0; l < 3; l++) _C.fillRect2d("rgb(214,218,228)", -6.5, -1.5 + l * 1.5, 1, 1);
    (_C.ctx2d.rotate(-0.25),
      _C.fillRect2d("rgb(20,20,26)", -7.5, 2.5, 3, 9),
      _C.fillRect2d("rgb(170,176,190)", -7, 3, 2, 8),
      _C.fillRect2d("rgb(255,90,80)", -7, 10, 2, 1),
      _C.ctx2d.restore(),
      (_C.ctx2d.fillStyle = "rgba(255,46,46,0.75)"),
      _C.ctx2d.fillRect(t - 4 * n, e + 11 * n, 0.5, 9 * n),
      _C.fillRect2d("rgb(255,150,140)", t - 4 * n - 0.5, e + 20 * n, 1.5, 1.5));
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
      const k = _C.createSeededRng(97),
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

_C.boardObjects = [];
_C.Ku = [];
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

function resetBoardObjects() {
    ((_C.boardObjects = (_C.B.objs || []).map((t, e) => ({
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
      (_C.Ku = []),
      (_C.Je = null));
    for (const t of _C.boardObjects) {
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
          ? ((t.body = _C.ot.create({ parts: n, label: "obj", frictionAir: 0 })), _C.k3(t))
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
      const n = J6(e.y00 + e.mv.A * Math.sin((2 * Math.PI * (_C.simFrame / 60)) / e.mv.P + e.mv.ph)),
        l = n - e.y;
      if (l) {
        ((e.y = n), (e.vy = l), _C.Jo[t] && (_C.Jo[t].y0 += l));
        for (const o of _C.Fe)
          if (o.pane === t) {
            o.y += l;
            for (const i of o.bodies) _C.ot.translate(i, { x: 0, y: l });
          }
        for (const o of _C.boardObjects) o.pane === t && !o.gone && (o.y0 += l);
        for (const o of _C.activeBalls) {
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
      const e = Math.sin((2 * Math.PI * (_C.simFrame / 60)) / t.mv.P + t.mv.ph),
        n = t.bx0 + (t.mv.ax === "x" ? t.mv.A * e : 0),
        l = t.by0 + (t.mv.ax === "y" ? t.mv.A * e : 0);
      ((t.vx = n - t.x), (t.vy = l - t.y), (t.x = n), (t.y = l), _C.ot.setPosition(t.body, { x: n, y: l }));
    }
    for (const t of _C.boardObjects) {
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
          const o = _C.simFrame / 60,
            i = t.mv.P,
            c = t.mv.fast || 3,
            s = i + i / c;
          l = (((o + (t.mv.ph || 0)) % s) + s) % s < i ? 1 : -1;
        } else l = Math.cos((2 * Math.PI * (_C.simFrame / 60)) / t.mv.P + t.mv.ph) >= 0 ? 1 : -1;
        l !== t.face && ((t.face = l), (t.cx = (-l * (t.k === "megalodon" ? _C.Mgd.L : _C.Gn.L)) / 4));
      }
      const e = _C.Uu(t, _C.simFrame),
        n = _C.Uu(t, _C.simFrame + 1);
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

_C.Xu = (t, e, n) => {
    const l = e - t.x,
      o = n - t.y,
      i = Math.cos(-t.ang),
      c = Math.sin(-t.ang);
    return { x: (l * i - o * c) / t.sc, y: (l * c + o * i) / t.sc };
  };

function q6(t, e) {
    for (const n of _C.boardObjects) {
      if (n.gone || !n.body) continue;
      const l = n.body.bounds;
      if (t < l.min.x - 1 || t > l.max.x + 1 || e < l.min.y - 1 || e > l.max.y + 1) continue;
      const o = n.body.parts.length > 1 ? n.body.parts.slice(1) : [n.body];
      for (const i of o) if (_C.dc.contains(i.vertices, { x: t, y: e })) return n;
    }
    return null;
  }
})();
