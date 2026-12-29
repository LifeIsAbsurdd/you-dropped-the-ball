// Roulette, How-to-Play tutorial & casino idle/throw animations
(function () {
  "use strict";
  const _C = (window._YDTB_CORE = window._YDTB_CORE || {});

  _C.Up = Up;
  _C.Ym = Ym;
  _C.F1 = F1;
  _C.PS = PS;
  _C.L1 = L1;
  _C.Vm = Vm;
  _C.Js = Js;
  _C.FS = FS;
  _C.IS = IS;
  _C.LS = LS;
  _C.DS = DS;
  _C.HS = HS;
  _C.BS = BS;
  _C.NS = NS;
  _C.jp = jp;
  _C.K2 = K2;
  _C.B1 = B1;
  _C.qs = qs;
  _C.jS = jS;
  _C.wi = wi;
  _C.Zs = Zs;
  _C.$m = $m;
  _C.Jm = Jm;
  _C.Qm = Qm;
  _C.hf = hf;
  _C.pf = pf;
  _C.qm = qm;
  _C.yf = yf;
  _C.$S = $S;
  _C.t0 = t0;
  _C.vi = vi;
  _C.eb = eb;
  _C.Jr = Jr;
  _C.xo = xo;
  _C.JS = JS;
  _C.we = we;
  _C.e0 = e0;
  _C.dr = dr;
  _C.N1 = N1;

function Up(t, e, n) {
    let l = !1;
    for (let o = 0, i = n.length - 1; o < n.length; i = o++) {
      const c = n[o],
        s = n[i];
      c.y > e != s.y > e && t < ((s.x - c.x) * (e - c.y)) / (s.y - c.y || 1e-9) + c.x && (l = !l);
    }
    return l;
  }

function bS(t, e) {
    if (!(!t || !t.length)) {
      ((_C.ctx2d.fillStyle = e), _C.ctx2d.beginPath(), _C.ctx2d.moveTo(_C.fr(t[0].x, t[0].y), t[0].y));
      for (let n = 1; n < t.length; n++) _C.ctx2d.lineTo(_C.fr(t[n].x, t[n].y), t[n].y);
      (_C.ctx2d.closePath(), _C.ctx2d.fill());
    }
  }

function _m(t, e, n, l, o, i) {
    i = i || {};
    const c = Math.max(0.8, n * _C.Dm * 0.35),
      s = Math.max(0.8, l * _C.Dm * 0.35);
    if (i.cut) {
      bS(_C.W2(t, e, n, l, Math.max(c, s)), o);
      return;
    }
    const f = t + c,
      u = e + s,
      d = t + n - c,
      h = e + l - s;
    ((_C.ctx2d.fillStyle = o),
      _C.ctx2d.beginPath(),
      _C.ctx2d.moveTo(_C.fr(f, u), u),
      _C.ctx2d.lineTo(_C.fr(d, u), u),
      _C.ctx2d.lineTo(_C.fr(d, h), h),
      _C.ctx2d.lineTo(_C.fr(f, h), h),
      _C.ctx2d.closePath(),
      _C.ctx2d.fill());
  }

function X0(t, e, n, l, o, i, c, s) {
    ((s = s || {}), c && _m(e, n, l, o, c, s));
    const f = s.cut ? e + (l * (0.27 + 1)) / 2 : e + l / 2,
      u = n + o / 2,
      d = _C.fr(f, u),
      h = u + (s.inside ? 0 : 3);
    if (s.diamond) {
      const g = Math.min(l, o) * 0.32,
        b = g * 0.72,
        m = s.diamond,
        k = _C.N2(u);
      ((_C.ctx2d.fillStyle = m === "red" ? "rgb(180,24,26)" : "rgb(8,8,10)"),
        _C.ctx2d.beginPath(),
        _C.ctx2d.moveTo(d, u - b),
        _C.ctx2d.lineTo(d + g * k, u),
        _C.ctx2d.lineTo(d, u + b),
        _C.ctx2d.lineTo(d - g * k, u),
        _C.ctx2d.closePath(),
        _C.ctx2d.fill(),
        (_C.ctx2d.strokeStyle = m === "red" ? "rgb(255,90,80)" : "rgb(70,70,76)"),
        (_C.ctx2d.lineWidth = 0.8),
        _C.ctx2d.stroke());
    }
    if (i) {
      const g = s.sc || 1.5;
      _C.drawPixelText(i, d, n + o / 2 - (s.diamond ? o * 0.28 : (5 * g) / 2), g, s.labCol || _C.Lm, 1);
    }
    s.inside &&
      !(_C.P && _C.P.chips && _C.P.chips[t]) &&
      ((_C.ctx2d.fillStyle = "rgba(236,190,90,0.85)"), _C.ctx2d.fillRect(d - 1, u - 1, 2, 2));
    const y = _C.P && _C.P.chips && _C.P.chips[t];
    if (_C.Jt && _C.Jt.hover === t) {
      if ((_C.ctx2d.save(), (_C.ctx2d.strokeStyle = "rgb(255,230,120)"), (_C.ctx2d.lineWidth = 2), s.cut)) {
        const g = _C.W2(e, n, l, o, 0);
        (_C.ctx2d.beginPath(), g.forEach((b, m) => (m ? _C.ctx2d.lineTo(b.x, b.y) : _C.ctx2d.moveTo(b.x, b.y))), _C.ctx2d.closePath(), _C.ctx2d.stroke());
      } else _C.ctx2d.strokeRect(e + 1, n + 1, l - 2, o - 2);
      _C.ctx2d.restore();
    }
    if (y && !(_C.Jt && (_C.Jt.key === t || _C.Jt.origin === t))) {
      const g = s.inside ? 5 : Math.min(6, l * 0.22);
      ((_C.ctx2d.fillStyle = "rgb(200,40,40)"),
        _C.ctx2d.beginPath(),
        _C.ctx2d.arc(d, h, g, 0, 6.28),
        _C.ctx2d.fill(),
        _C.drawPixelText(_C.formatWorth(y), d, h - 4, 1.5, _C.We, 1));
    }
    const x = { key: t, x: e, y: n, w: l, h: o, lab: i, inside: !!s.inside, cx: f, cy: u };
    (s.cut && (x.poly = _C.W2(e, n, l, o, 0)), (_C.uiHitboxes.spots = _C.uiHitboxes.spots || []).push(x));
  }

function wS(t, e, n) {
    const l = t[0][0].w,
      o = t[0][0].h,
      i = Math.max(5.5, l * 0.22),
      c = Math.max(5.5, o * 0.22),
      s = (d, h, y, x, g) => X0(d, h - x / 2, y - g / 2, x, g, null, null, { inside: !0 });
    for (let d = 0; d < 12; d++)
      for (let h = 0; h < 3; h++) {
        const y = t[d][h];
        if (d < 11) {
          const x = t[d + 1][h];
          s(_C.bi("s:", [y.num, x.num]), (y.x + y.w + x.x) / 2, y.y + y.h / 2, i, c);
        }
        if (h < 2) {
          const x = t[d][h + 1];
          s(_C.bi("s:", [y.num, x.num]), y.x + y.w / 2, (y.y + y.h + x.y) / 2, i, c);
        }
        if (d < 11 && h < 2) {
          const x = t[d][h + 1],
            g = t[d + 1][h],
            b = t[d + 1][h + 1];
          s(_C.bi("c:", [y.num, x.num, g.num, b.num]), (y.x + y.w + g.x) / 2, (y.y + y.h + x.y) / 2, i, c);
        }
      }
    const f = t[0][2];
    for (let d = 0; d < 12; d++) {
      const h = t[d][2],
        y = [t[d][2].num, t[d][1].num, t[d][0].num];
      if ((s(_C.bi("st:", y), h.x + h.w / 2, h.y + h.h, i * 1.15, c), d < 11)) {
        const x = t[d + 1][2],
          g = y.concat([t[d + 1][2].num, t[d + 1][1].num, t[d + 1][0].num]);
        s(_C.bi("sx:", g), (h.x + h.w + x.x) / 2, h.y + h.h, i, c);
      }
    }
    const u = (e.y + e.h + n.y) / 2;
    (s(_C.bi("s:", [0, "00"]), e.x + e.w * 0.4, u, i * 1.2, c),
      s("bsk", (e.x + e.w + t[0][1].x) / 2, u, i * 1.2, c),
      s(_C.bi("s:", ["00", 3]), (e.x + e.w + t[0][0].x) / 2, t[0][0].y + t[0][0].h * 0.5, i, c),
      s(_C.bi("s:", ["00", 2]), (e.x + e.w + t[0][1].x) / 2, e.y + e.h - c * 0.6, i, c),
      s(_C.bi("s:", [0, 2]), (n.x + n.w + t[0][1].x) / 2, n.y + c * 0.6, i, c),
      s(_C.bi("s:", [0, 1]), (n.x + n.w + t[0][2].x) / 2, t[0][2].y + t[0][2].h * 0.5, i, c));
  }

function vS(t, e, n, l) {
    _C.ir = { bx: t, by: e, bw: n, bh: l };
    const o = _C.j.rou_table;
    (o ? _C.mS(o, t, e, n, l) : ((_C.ctx2d.fillStyle = "rgb(16,90,40)"), _m(t, e, n, l, "rgb(16,90,40)")), (_C.uiHitboxes.spots = []));
    const i = _C.uS,
      c = (g, b, m, k) => _C.gS(t, e, n, l, g, b, m, k);
    let s = c(i.z00[0], i.z00[1], i.z00[2], i.z00[3]);
    X0("n:00", s.x, s.y, s.w, s.h, "00", _C.sf, { cut: !0 });
    let f = c(i.z0[0], i.z0[1], i.z0[2], i.z0[3]);
    X0("n:0", f.x, f.y, f.w, f.h, "0", _C.sf, { cut: !0 });
    const u = [];
    for (let g = 0; g < 12; g++) {
      const b = _C.cr(i.gx0, i.gx1, g / 12),
        m = _C.cr(i.gx0, i.gx1, (g + 1) / 12);
      u[g] = [];
      for (let k = 0; k < 3; k++) {
        const v = g * 3 + (3 - k),
          A = _C.cr(i.gy0, i.gy1, k / 3),
          T = _C.cr(i.gy0, i.gy1, (k + 1) / 3),
          C = _C.js(v),
          H = c(b, A, m, T);
        (X0("n:" + v, H.x, H.y, H.w, H.h, String(v), C === "red" ? _C.Fm : _C.Im),
          (u[g][k] = { num: v, x: H.x, y: H.y, w: H.w, h: H.h }));
      }
    }
    wS(u, s, f);
    for (let g = 0; g < 3; g++) {
      const b = _C.cr(i.gy0, i.gy1, g / 3),
        m = _C.cr(i.gy0, i.gy1, (g + 1) / 3),
        k = c(i.cx0, b, i.cx1, m);
      X0(g === 0 ? "c3" : g === 1 ? "c2" : "c1", k.x, k.y, k.w, k.h, "2:1", _C.sf);
    }
    const d = ["d1", "d2", "d3"],
      h = ["1ST 12", "2ND 12", "3RD 12"];
    for (let g = 0; g < 3; g++) {
      const b = _C.cr(i.gx0, i.gx1, g / 3),
        m = _C.cr(i.gx0, i.gx1, (g + 1) / 3),
        k = c(b, i.dy0, m, i.dy1);
      X0(d[g], k.x, k.y, k.w, k.h, h[g], _C.sf);
    }
    const y = ["lo", "even", "red", "black", "odd", "hi"],
      x = ["1-18", "EVEN", null, null, "ODD", "19-36"];
    for (let g = 0; g < 6; g++) {
      const b = _C.cr(i.gx0, i.gx1, g / 6),
        m = _C.cr(i.gx0, i.gx1, (g + 1) / 6),
        k = c(b, i.ey0, m, i.ey1),
        v = y[g] === "red" ? "red" : y[g] === "black" ? "black" : null;
      X0(y[g], k.x, k.y, k.w, k.h, x[g], _C.sf, { diamond: v });
    }
  }

function ZT(t, e, n, l, o) {
    return { x: t + n * Math.cos(o), y: e + l * Math.sin(o) };
  }

function Ym(t, e, n) {
    if (!_C.P || !_C.P.spin) return null;
    const l = _C.P.spin,
      o = Math.min(1, l.t / _C.K0),
      i = l.dropT == null ? 0.82 : l.dropT,
      c = l.from + (l.to - l.from) * _C.V0(o),
      s = (l.pocket0 != null ? l.pocket0 : -Math.PI / 2 + ((l.idx + 0.5) * 6.283185307179586) / _C.Wn.length) + c,
      f = n * 0.9,
      u = n * 0.66;
    let d, h;
    if (o <= i) {
      const y = i ? o / i : 1,
        x = _C.V0(y);
      ((d = (l.ballFrom || 0) + (l.extra || 0) * x), (h = f));
    } else {
      const y = (o - i) / Math.max(1e-6, 1 - i),
        x = y * y * (3 - 2 * y);
      d = s;
      const g = Math.sin(2 * Math.PI * y) * (1 - y) * 0.1 * (f - u);
      h = f + (u - f) * x + g;
    }
    return { x: t + Math.cos(d) * h, y: e + Math.sin(d) * h, ang: d, rad: h, t: o, pocket: s };
  }

function kS(t, e, n, l) {
    const o = t + n / 2,
      i = e + l / 2,
      c = Math.min(n, l) / 2 - 2,
      s = (_C.P && _C.P.ang) || 0,
      f = _C.Wn.length,
      u = 6.283185307179586 / f;
    (_C.ctx2d.save(),
      _C.ctx2d.beginPath(),
      _C.ctx2d.rect(0, 22, _C.S, _C.X - 22),
      _C.ctx2d.clip(),
      (_C.ctx2d.imageSmoothingEnabled = !1),
      (_C.ctx2d.fillStyle = "rgb(96,54,22)"),
      _C.ctx2d.beginPath(),
      _C.ctx2d.arc(o, i, c, 0, 7),
      _C.ctx2d.fill(),
      (_C.ctx2d.fillStyle = "rgb(148,88,36)"),
      _C.ctx2d.beginPath(),
      _C.ctx2d.arc(o, i, c * 0.975, 0, 7),
      _C.ctx2d.fill(),
      (_C.ctx2d.fillStyle = "rgb(72,40,16)"),
      _C.ctx2d.beginPath(),
      _C.ctx2d.arc(o, i, c * 0.93, 0, 7),
      _C.ctx2d.fill(),
      (_C.ctx2d.fillStyle = "rgb(28,22,16)"),
      _C.ctx2d.beginPath(),
      _C.ctx2d.arc(o, i, c * 0.915, 0, 7),
      _C.ctx2d.fill(),
      (_C.ctx2d.fillStyle = "rgb(18,14,12)"),
      _C.ctx2d.beginPath(),
      _C.ctx2d.arc(o, i, c * 0.835, 0, 7),
      _C.ctx2d.fill());
    const d = c * 0.82,
      h = c * 0.52;
    for (let g = 0; g < f; g++) {
      const b = -Math.PI / 2 + g * u + s,
        m = b + u,
        k = _C.Wn[g],
        v = _C.js(k),
        A = _C.P && _C.P.phase === "result" && _C.P.spin && ((k === "00" && _C.P.spin.land === "00") || k === _C.P.spin.land);
      ((_C.ctx2d.fillStyle =
        v === "green"
          ? A
            ? "rgb(48,186,56)"
            : _C.sf
          : v === "red"
            ? A
              ? "rgb(224,40,42)"
              : _C.Fm
            : A
              ? "rgb(48,48,56)"
              : _C.Im),
        _C.ctx2d.beginPath());
      const T = 5;
      for (let C = 0; C <= T; C++) {
        const H = b + ((m - b) * C) / T;
        (C ? _C.ctx2d.lineTo : _C.ctx2d.moveTo).call(_C.ctx2d, o + Math.cos(H) * d, i + Math.sin(H) * d);
      }
      for (let C = T; C >= 0; C--) {
        const H = b + ((m - b) * C) / T;
        _C.ctx2d.lineTo(o + Math.cos(H) * h, i + Math.sin(H) * h);
      }
      (_C.ctx2d.closePath(),
        _C.ctx2d.fill(),
        (_C.ctx2d.strokeStyle = A ? "rgb(255,230,120)" : "rgb(196,150,60)"),
        (_C.ctx2d.lineWidth = A ? 1.5 : 0.6),
        _C.ctx2d.stroke());
    }
    for (let g = 0; g < f; g++) {
      const b = -Math.PI / 2 + (g + 0.5) * u + s,
        m = _C.Wn[g],
        k = m === "00" ? "00" : String(m),
        v = d * 0.72 + h * 0.28,
        A = o + Math.cos(b) * v,
        T = i + Math.sin(b) * v,
        C = b - Math.PI / 2,
        H = _C.P && _C.P.phase === "result" && _C.P.spin && ((m === "00" && _C.P.spin.land === "00") || m === _C.P.spin.land);
      _C.bh(k, A, T, H ? 2 : 1.5, _C.Lm, C, 1);
    }
    ((_C.ctx2d.fillStyle = "rgb(72,44,16)"),
      _C.ctx2d.beginPath(),
      _C.ctx2d.arc(o, i, h * 0.98, 0, 7),
      _C.ctx2d.fill(),
      (_C.ctx2d.fillStyle = "rgb(196,146,52)"),
      _C.ctx2d.beginPath(),
      _C.ctx2d.arc(o, i, h * 0.86, 0, 7),
      _C.ctx2d.fill(),
      (_C.ctx2d.fillStyle = "rgb(120,78,24)"),
      _C.ctx2d.beginPath(),
      _C.ctx2d.arc(o, i, h * 0.62, 0, 7),
      _C.ctx2d.fill(),
      (_C.ctx2d.fillStyle = "rgb(232,190,80)"),
      _C.ctx2d.beginPath(),
      _C.ctx2d.arc(o, i, h * 0.46, 0, 7),
      _C.ctx2d.fill(),
      (_C.ctx2d.fillStyle = "rgb(80,48,16)"),
      _C.ctx2d.beginPath(),
      _C.ctx2d.arc(o, i, h * 0.16, 0, 7),
      _C.ctx2d.fill(),
      (_C.ctx2d.fillStyle = "rgb(246,214,120)"),
      _C.ctx2d.beginPath(),
      _C.ctx2d.arc(o, i, h * 0.08, 0, 7),
      _C.ctx2d.fill());
    const y = i + c + 1;
    ((_C.ctx2d.fillStyle = "rgb(246,214,120)"),
      _C.ctx2d.beginPath(),
      _C.ctx2d.moveTo(o, i + c * 0.9),
      _C.ctx2d.lineTo(o - 7, y + 2),
      _C.ctx2d.lineTo(o + 7, y + 2),
      _C.ctx2d.closePath(),
      _C.ctx2d.fill(),
      (_C.ctx2d.fillStyle = "rgb(80,48,16)"),
      _C.ctx2d.fillRect(o - 3, y, 6, 7));
    const x = _C.P && (_C.P.phase === "spin" || _C.P.phase === "result") && _C.P.spin ? Ym(o, i, c) : null;
    (x &&
      ((_C.ctx2d.fillStyle = "rgb(16,16,18)"),
      _C.ctx2d.beginPath(),
      _C.ctx2d.arc(x.x + 0.6, x.y + 0.8, 5.2, 0, 7),
      _C.ctx2d.fill(),
      (_C.ctx2d.fillStyle = "rgb(230,230,236)"),
      _C.ctx2d.beginPath(),
      _C.ctx2d.arc(x.x, x.y, 5, 0, 7),
      _C.ctx2d.fill(),
      (_C.ctx2d.fillStyle = "rgb(255,255,255)"),
      _C.ctx2d.beginPath(),
      _C.ctx2d.arc(x.x - 1.5, x.y - 1.8, 1.6, 0, 7),
      _C.ctx2d.fill()),
      (_C.uiHitboxes.rouWheel = {
        x: t,
        y: e,
        w: n,
        h: l,
        cx: o,
        cy: i,
        r: c,
        rx0: d,
        ry0: d,
        rx1: h,
        ry1: h,
        ang: s,
        flat: !0,
        ball: x && { x: +x.x.toFixed(2), y: +x.y.toFixed(2), t: +x.t.toFixed(3) },
      }),
      _C.ctx2d.restore());
  }

function SS() {
    const n = _C.X - 24 - 34,
      l = 8,
      o = 2752 / 1536;
    let i = _C.S - l * 2,
      c = i / o;
    return (c > n && ((c = n), (i = c * o)), { tx: (_C.S - i) / 2, ty: 24 + (n - c) / 2, tw: i, th: c, top: 24, bot: 34 });
  }

function MS() {
    const e = _C.P && _C.P.phase === "result" ? 78 : 40,
      n = Math.min(_C.S - 10, _C.X - 22 - e);
    return { wx: (_C.S - n) / 2, wy: 22 + Math.max(0, (_C.X - 22 - e - n) / 2), ww: n, wh: n, top: 22, bot: e };
  }

function Gm(t) {
    ((_C.ctx2d.fillStyle = "rgba(0,0,0,0.35)"), _C.ctx2d.fillRect(0, 0, _C.S, 22), _C.drawPixelText("ROULETTE", t, 4, 2, _C.We, 1));
    const e = _C.mn ? "TEST BANK" : "YOUR WORTH",
      n = " " + _C.formatWorth(_C.Xr()),
      l = _C.wt(e, 1.5, "S") + _C.wt(n, 2, "T"),
      o = _C.S / 2 - l / 2;
    (_C.an(e, o, 9, 1.5, _C.tt, 1, "S"), _C.an(n, o + _C.wt(e, 1.5, "S"), 6, 2, _C.Bn, 1, "T"));
  }

function AS() {
    ((_C.ctx2d.fillStyle = "rgb(10,56,28)"), _C.ctx2d.fillRect(0, 0, _C.S, _C.X), Gm(70));
    const t = _C.F2();
    _C.drawPixelText("BET $" + t, _C.S - 70, 6, 1.5, _C.jn, 1);
    const e = SS();
    _C.uiHitboxes.rou = Object.assign({ view: "table", zoom: _C.Dt.z, panX: _C.Dt.x, panY: _C.Dt.y }, e);
    const n = e.tx + e.tw / 2,
      l = e.ty + e.th / 2;
    ((_C.Dt.cx = n),
      (_C.Dt.cy = l),
      _C.ctx2d.save(),
      _C.ctx2d.beginPath(),
      _C.ctx2d.rect(0, 22, _C.S, _C.X - 56),
      _C.ctx2d.clip(),
      _C.ctx2d.translate(n, l),
      _C.ctx2d.scale(_C.Dt.z || 1, _C.Dt.z || 1),
      _C.ctx2d.translate(-n + (_C.Dt.x || 0), -l + (_C.Dt.y || 0)),
      vS(e.tx, e.ty, e.tw, e.th),
      _C.ctx2d.restore());
    const o = _C.P && _C.P.phase === "bet" && t > 0 && _C.Xr() >= t;
    (_C.drawUiButton(16, _C.X - 30, 130, 26, "SPIN", "spin", !!o),
      _C.drawUiButton(154, _C.X - 30, 130, 26, "CLEAR", "clear", _C.P && _C.P.phase === "bet" && t > 0),
      _C.drawUiButton(_C.S - 146, _C.X - 30, 130, 26, "BACK", "back", !0),
      (_C.Dt.z || 1) > 1.01 && _C.drawUiButton(200, 2, 54, 18, "1X", "zoomReset", !0),
      _C.rf());
  }

function TS() {
    ((_C.ctx2d.fillStyle = "rgb(10,56,28)"), _C.ctx2d.fillRect(0, 0, _C.S, _C.X), Gm(70));
    const t = MS();
    if (
      ((_C.uiHitboxes.rou = Object.assign({ view: "wheel" }, t)), kS(t.wx, t.wy, t.ww, t.wh), _C.P && _C.P.phase === "result" && _C.P.result)
    ) {
      const e = _C.P.result,
        n = _C.P.spin && (_C.P.spin.land === "00" ? "00" : String(_C.P.spin.land)),
        l = (_C.js(_C.P.spin && _C.P.spin.land) || "").toUpperCase(),
        o = e.pay > 0 ? "WIN " + _C.De + _C.of(e.pay) : "NO WIN",
        i = [
          [n + " " + l, 2, _C.We],
          [o, 2, e.pay > 0 ? _C.i0 : _C.wl],
          [(_C.mn ? "TEST BANK " : "YOUR WORTH ") + _C.formatWorth(_C.Xr()), 1.5, _C.Bn],
        ],
        c = Math.min(_C.S - 16, 260),
        s = 64,
        f = (_C.S - c) / 2,
        u = _C.X - s - 6;
      ((_C.ctx2d.fillStyle = "rgba(0,0,0,0.6)"),
        _C.ctx2d.fillRect(f + 2, u + 3, c, s),
        (_C.ctx2d.fillStyle = "rgba(16,18,24,0.95)"),
        _C.ctx2d.fillRect(f, u, c, s),
        (_C.ctx2d.fillStyle = "rgb(236,190,90)"),
        _C.ctx2d.fillRect(f, u, c, 2),
        _C.ctx2d.fillRect(f, u + s - 2, c, 2),
        _C.ctx2d.fillRect(f, u, 2, s),
        _C.ctx2d.fillRect(f + c - 2, u, 2, s),
        i.forEach((d, h) => _C.drawPixelText(d[0], _C.S / 2, u + 6 + h * 18, d[1], d[2], 1)),
        (_C.uiHitboxes.rouResult = { x: f, y: u, w: c, h: s, pocket: n, col: l, pay: e.pay, worth: _C.Xr() }));
    } else _C.rf();
    _C.drawUiButton(8, _C.X - 30, 90, 24, "BACK", "back", !0);
  }

function RS() {
    (_C.drawPixelText("ROULETTE", _C.S / 2, 36, 2.5, _C.We, 1), _C.L2(64));
    const t = _C.S / 2 - 110,
      e = 150,
      n = 220,
      l = 180;
    ((_C.ctx2d.fillStyle = "rgba(0,0,0,0.55)"),
      _C.ctx2d.fillRect(t + 3, e + 4, n, l),
      (_C.ctx2d.fillStyle = "rgba(16,18,24,0.95)"),
      _C.ctx2d.fillRect(t, e, n, l),
      (_C.ctx2d.fillStyle = "rgb(236,190,90)"),
      _C.ctx2d.fillRect(t, e, n, 2),
      _C.ctx2d.fillRect(t, e + l - 2, n, 2),
      _C.ctx2d.fillRect(t, e, 2, l),
      _C.ctx2d.fillRect(t + n - 2, e, 2, l));
    const o = performance.now() / 400,
      i = _C.S / 2,
      c = e + 58;
    (_C.ctx2d.save(),
      _C.ctx2d.translate(i, c),
      _C.ctx2d.rotate(0.35 + Math.sin(o) * 0.12),
      (_C.ctx2d.fillStyle = "rgb(200,208,216)"),
      _C.ctx2d.fillRect(-16, -28, 32, 56),
      (_C.ctx2d.fillStyle = "rgb(20,24,32)"),
      _C.ctx2d.fillRect(-13, -24, 26, 44),
      (_C.ctx2d.fillStyle = "rgb(236,190,90)"),
      _C.ctx2d.fillRect(-4, 23, 8, 3),
      _C.ctx2d.restore(),
      _C.drawPixelText("ROTATE YOUR PHONE", _C.S / 2, e + 100, 2, _C.jn, 1),
      _C.drawPixelText("FOR THE TABLE", _C.S / 2, e + 124, 1.5, _C.he, 1),
      _C.drawUiButton(_C.S / 2 - 70, 420, 140, 32, "BACK", "back", !0),
      (_C.uiHitboxes.rouPrompt = { x: t, y: e, w: n, h: l }),
      (_C.uiHitboxes.rou = { view: "prompt" }),
      _C.rf());
  }

function F1() {
    if (
      (typeof _C.I2 == "function" && _C.I2(), _C.P && _C.P.phase === "result" && _C.vm(), _C.U0(), _C.rr() ? TS() : _C.ja() ? AS() : RS(), _C.Jt)
    ) {
      const t = _C.Jt.x,
        e = _C.Jt.y - 6;
      ((_C.ctx2d.fillStyle = "rgba(0,0,0,0.45)"),
        _C.ctx2d.beginPath(),
        _C.ctx2d.arc(t + 1.2, e + 2, 11, 0, 6.28),
        _C.ctx2d.fill(),
        (_C.ctx2d.fillStyle = "rgb(200,40,40)"),
        _C.ctx2d.beginPath(),
        _C.ctx2d.arc(t, e, 10, 0, 6.28),
        _C.ctx2d.fill(),
        (_C.ctx2d.strokeStyle = "rgb(255,230,140)"),
        (_C.ctx2d.lineWidth = 1.6),
        _C.ctx2d.stroke(),
        _C.drawPixelText(_C.formatWorth(_C.Jt.amt), t, e - 6, 2, _C.We, 1));
    }
  }

function ES(t, e) {
    let n = 0;
    for (const l of t) n = Math.max(n, _C.wt(l, e, "S"));
    return n;
  }

function I1(t, e, n, l, o) {
    l = Math.min(l || 2, 1.5);
    const i = 4,
      c = 3,
      s = 8 * l,
      f = ES(n, l) + i * 2,
      u = n.length * s - l + c * 2;
    ((t = Math.max(2, Math.min(t, _C.S - 2 - f))),
      (_C.ctx2d.fillStyle = "rgba(0,0,0,0.82)"),
      _C.ctx2d.fillRect(t + 1, e + 2, f, u),
      (_C.ctx2d.fillStyle = "rgba(8,10,16,0.94)"),
      _C.ctx2d.fillRect(t, e, f, u),
      (_C.ctx2d.fillStyle = "rgba(236,190,90,0.7)"),
      _C.ctx2d.fillRect(t, e, f, 1),
      _C.ctx2d.fillRect(t, e + u - 1, f, 1),
      _C.ctx2d.fillRect(t, e, 1, u),
      _C.ctx2d.fillRect(t + f - 1, e, 1, u),
      n.forEach((h, y) => _C.an(h, t + i, e + c + y * s, l, o || _C.tt, 1, "S")));
    const d = { x: t, y: e, w: f, h: u, lines: n, cx: t + f / 2, cy: e + u / 2 };
    return ((_C.uiHitboxes.howLabs = _C.uiHitboxes.howLabs || []).push(d), d);
  }

function _2(t, e, n, l, o) {
    o = o || _C.tt;
    const i = n,
      c =
        Math.abs(l - e) < 2
          ? [
              [t, e],
              [n, l],
            ]
          : [
              [t, e],
              [i, e],
              [n, l],
            ];
    ((_C.ctx2d.strokeStyle = o), (_C.ctx2d.lineWidth = 1.5), (_C.ctx2d.lineJoin = "miter"), _C.ctx2d.beginPath(), _C.ctx2d.moveTo(c[0][0], c[0][1]));
    for (let u = 1; u < c.length; u++) _C.ctx2d.lineTo(c[u][0], c[u][1]);
    _C.ctx2d.stroke();
    const s = Math.atan2(l - c[c.length - 2][1], n - c[c.length - 2][0]),
      f = 6;
    (_C.ctx2d.beginPath(),
      _C.ctx2d.moveTo(n, l),
      _C.ctx2d.lineTo(n - Math.cos(s - 0.5) * f, l - Math.sin(s - 0.5) * f),
      _C.ctx2d.lineTo(n - Math.cos(s + 0.5) * f, l - Math.sin(s + 0.5) * f),
      _C.ctx2d.closePath(),
      (_C.ctx2d.fillStyle = o),
      _C.ctx2d.fill());
  }

function Y2(t, e, n, l, o) {
    let i = t.x + t.w / 2,
      c = t.y + t.h / 2;
    (e === "r"
      ? ((i = t.x + t.w), (c = t.cy))
      : e === "l"
        ? ((i = t.x), (c = t.cy))
        : e === "t"
          ? ((i = t.cx), (c = t.y))
          : e === "b" && ((i = t.cx), (c = t.y + t.h)),
      _2(i, c, n, l, o));
  }

function PS() {
    _C.drawPixelText("HOW TO PLAY", _C.S / 2, 10, 2.5, _C.We, 1);
    const t = _C.formatDollars(0),
      e = "/" + _C.formatDollars(50) + " DEBT",
      n = 2,
      l = _C.wt(t, n),
      o = _C.wt(e, n),
      i = l + o,
      c = Math.max(48, Math.min(_C.S / 2 - i / 2, _C.S - 48 - i));
    ((_C.ctx2d.fillStyle = "rgba(5,6,10,0.78)"),
      _C.ctx2d.fillRect(c - 6, 30, i + 12, 15),
      (_C.ctx2d.fillStyle = "rgba(236,190,90,0.6)"),
      _C.ctx2d.fillRect(c - 6, 30, i + 12, 1),
      _C.ctx2d.fillRect(c - 6, 44.5, i + 12, 1),
      _C.drawPixelText(t, c + l / 2, 32, n, "rgb(90,220,130)", 1),
      _C.drawPixelText(e, c + l + o / 2, 32, n, _C.Pc, 1),
      (_C.uiHitboxes.howDebt = { x: c - 6, y: 30, w: i + 12, h: 16, cx: c + i / 2, cy: 38, lab: _C.formatDollars(0) + "/" + _C.formatDollars(50) + " DEBT" }));
    const s = 146,
      f = 76,
      u = 118,
      d = 384;
    ((_C.ctx2d.fillStyle = "rgba(0,0,0,0.55)"),
      _C.ctx2d.fillRect(s + 3, f + 4, u, d),
      (_C.ctx2d.fillStyle = "rgb(16,20,26)"),
      _C.ctx2d.fillRect(s, f, u, d),
      (_C.ctx2d.fillStyle = "rgb(196,140,48)"),
      _C.ctx2d.fillRect(s, f, u, 2),
      _C.ctx2d.fillRect(s, f + d - 2, u, 2),
      _C.ctx2d.fillRect(s, f, 2, d),
      _C.ctx2d.fillRect(s + u - 2, f, 2, d),
      _C.po &&
        _C.po.width &&
        (_C.ctx2d.save(),
        _C.ctx2d.beginPath(),
        _C.ctx2d.rect(s + 2, f + 2, u - 4, d - 4),
        _C.ctx2d.clip(),
        _C.ctx2d.drawImage(_C.po, s * 2, f * 2, u * 2, d * 2, s, f, u, d),
        _C.ctx2d.restore()));
    const h = 0.68,
      y = s + u * 0.58,
      x = f + 86,
      g = _C.j.hand_held,
      b = 70.25 * h,
      m = 105.25 * h;
    g &&
      ((_C.ctx2d.imageSmoothingEnabled = !1),
      _C.ctx2d.save(),
      _C.ctx2d.beginPath(),
      _C.ctx2d.rect(s + 2, f + 2, u - 4, d - 4),
      _C.ctx2d.clip(),
      _C.ctx2d.drawImage(g, y - b, x - m, (g.width / 2) * h, (g.height / 2) * h),
      _C.ctx2d.restore());
    const k = y - 16,
      v = x - 8;
    ((_C.uiHitboxes.howHand = {
      x: k,
      y: v,
      cx: k,
      cy: v,
      sprX: y - b,
      sprY: x - m,
      sprW: g ? (g.width / 2) * h : 0,
      sprH: g ? (g.height / 2) * h : 0,
    }),
      (_C.uiHitboxes.howBall = { x: y, y: x, cx: y, cy: x }));
    const A = f + 210,
      T = s + 10,
      C = u - 20,
      H = 12;
    (_C.j.pane0
      ? ((_C.ctx2d.imageSmoothingEnabled = !1), _C.ctx2d.drawImage(_C.j.pane0, 0, 0, _C.j.pane0.width, _C.j.pane0.height, T, A, C, H))
      : ((_C.ctx2d.fillStyle = "rgba(180,220,230,0.55)"),
        _C.ctx2d.fillRect(T, A, C, H),
        (_C.ctx2d.fillStyle = "rgba(255,255,255,0.5)"),
        _C.ctx2d.fillRect(T, A, C, 2)),
      (_C.ctx2d.fillStyle = "rgba(5,6,10,0.72)"),
      _C.ctx2d.fillRect(T + C - 18, A + 1, 16, 9),
      _C.drawPixelText("1", T + C - 10, A + 2, 1.5, _C.We, 1),
      (_C.uiHitboxes.howPane = { x: T, y: A, w: C, h: H, cx: T + 20, cy: A + H / 2 }));
    const I = s + u * 0.55,
      D = f + d - 70,
      W = 62.5 * 0.9,
      z = 53.5 * 0.9;
    (_C.j.mug_back && _C.ctx2d.drawImage(_C.j.mug_back, I - W / 2, D, W, z),
      _C.j.mug_front && _C.ctx2d.drawImage(_C.j.mug_front, I - W / 2, D, W, z),
      (_C.uiHitboxes.howCup = { x: I, y: D + z * 0.4, cx: I, cy: D + z * 0.35 }),
      (_C.uiHitboxes.howLabs = []));
    const q = I1(6, 84, ["MOVE THIS"], 2);
    ((_C.uiHitboxes.howMoveTip = { x: k + 6, y: v - 14 }), Y2(q, "r", k + 6, v - 14));
    const it = I1(6, 154, ["TAP TO DROP THIS", "OR DOUBLE TAP", "ANYWHERE"], 2);
    Y2(it, "r", y - 8, x);
    const rt = I1(6, 268, ["BREAK THIS", "WITH THE BALL"], 2);
    Y2(rt, "r", _C.uiHitboxes.howPane.cx, _C.uiHitboxes.howPane.cy);
    const pt = I1(6, 400, ["DROP INTO THIS"], 2);
    Y2(pt, "r", _C.uiHitboxes.howCup.cx - 20, _C.uiHitboxes.howCup.cy);
    const st = I1(186, 50, ["AND PAY THIS"], 2),
      Mt = I + W / 2 + 2,
      _t = Math.min(_C.S - 8, Math.max(st.cx, s + u + 8));
    (_2(Mt, _C.uiHitboxes.howCup.cy, _t, _C.uiHitboxes.howCup.cy),
      _2(_t, _C.uiHitboxes.howCup.cy, _t, _C.uiHitboxes.howDebt.cy),
      _2(_t, _C.uiHitboxes.howDebt.cy, _C.uiHitboxes.howDebt.x + _C.uiHitboxes.howDebt.w, _C.uiHitboxes.howDebt.cy),
      _C.drawUiButton(_C.S / 2 - 70, 472, 140, 28, "BACK", "back", !0));
  }

_C.ff = "main";

function L1(t) {
    ((_C.ff = t || "main"),
      _C.startScreenTransition("iris", "howto", { focus: _C.ff === "title" ? { x: _C.S / 2 - 75, y: 470, w: 150, h: 28 } : _C.xr("howto") }),
      (_C.dt += 2),
      _C.playSfxCue("clink", 0.8),
      (_C.R.menu = _C.R.menu || []).push(_C.ff + ">howto"));
  }

function Vm() {
    const t = _C.ff || "main";
    (_C.transitionToScreen(t), (_C.dt += 2), _C.playSfxCue("tink", 0.5), (_C.R.menu = _C.R.menu || []).push("howto>" + t));
  }

function tR(t, e) {
    _C.drawPixelText(t, _C.S / 2, 16, 2.5, _C.We, 1);
    const n = { x: 18, y: 46, w: _C.S - 36, h: _C.X - 110 };
    ((_C.ctx2d.fillStyle = "rgba(0,0,0,0.55)"),
      _C.ctx2d.fillRect(n.x + 2, n.y + 3, n.w, n.h),
      (_C.ctx2d.fillStyle = "rgba(16,18,24,0.92)"),
      _C.ctx2d.fillRect(n.x, n.y, n.w, n.h),
      _C.ctx2d.save(),
      _C.ctx2d.beginPath(),
      _C.ctx2d.rect(n.x + 2, n.y + 2, n.w - 4, 28),
      _C.ctx2d.clip());
    const l = 7;
    for (let i = -28; i < n.w + 28; i += l * 2)
      ((_C.ctx2d.fillStyle = "rgba(232,196,40,0.55)"),
        _C.ctx2d.beginPath(),
        _C.ctx2d.moveTo(n.x + i, n.y),
        _C.ctx2d.lineTo(n.x + i + l, n.y),
        _C.ctx2d.lineTo(n.x + i + l - 28, n.y + 28),
        _C.ctx2d.lineTo(n.x + i - 28, n.y + 28),
        _C.ctx2d.closePath(),
        _C.ctx2d.fill());
    (_C.ctx2d.restore(), _C.drawPixelText("UNDER CONSTRUCTION", _C.S / 2, n.y + 8, 1.5, "rgb(255,220,100)", 1));
    let o = n.y + 42;
    for (const i of e) (_C.drawPixelText(i, _C.S / 2, o, 1.5, "rgb(210,216,220)", 1), (o += 18));
    ((_C.uiHitboxes.placeLines = e.slice()), _C.n2());
  }

function eR() {}

function Js(t, e, n, l, o) {
    const i = _C.nl(t, e, n, l, l);
    ((_C.ctx2d.fillStyle = "rgba(0,0,0,0.6)"),
      _C.ctx2d.fillRect(e + 1, n + 2, l, l),
      (_C.ctx2d.fillStyle = i ? "rgba(52,40,18,0.97)" : "rgba(12,10,8,0.93)"),
      _C.ctx2d.fillRect(e, n, l, l),
      (_C.ctx2d.fillStyle = i ? "rgb(255,226,140)" : "rgb(236,190,90)"),
      _C.ctx2d.fillRect(e, n, l, 1),
      _C.ctx2d.fillRect(e, n + l - 1, l, 1),
      _C.ctx2d.fillRect(e, n, 1, l),
      _C.ctx2d.fillRect(e + l - 1, n, 1, l));
    const c = Math.round(l * 0.3),
      s = l - 2 * c;
    _C.ctx2d.fillStyle = i ? "#C9F6FF" : _C.tt;
    for (let u = 0; u < s; u++)
      (_C.ctx2d.fillRect(e + c + u, n + c + u, 1.5, 1.5), _C.ctx2d.fillRect(e + c + s - 1 - u, n + c + u, 1.5, 1.5));
    const f = { x: e, y: n, w: l, h: l, lab: "X" };
    return ((_C.uiHitboxes[t] = f), o && ((_C.uiHitboxes.back = f), (_C.uiHitboxes.playBack = f)), f);
  }

_C.Qs = null;

function nR(t) {
    _C.Qs = { txt: t, t: performance.now() };
  }

function OS(t, e) {
    _C.j[t] ? _C.ctx2d.drawImage(_C.j[t], 0, 0, _C.S, _C.X) : ((_C.ctx2d.fillStyle = "rgb(20,14,10)"), _C.ctx2d.fillRect(0, 0, _C.S, _C.X));
    const n = { x: 66, y: 444, w: 156, h: 54 },
      l = _C.nl("shopSign", n.x, n.y, n.w, n.h);
    _C.uiHitboxes.sign = { x: n.x, y: n.y, w: n.w, h: n.h, lab: "SIGN" };
    const o = 0.5 + 0.5 * Math.sin(performance.now() * 0.004);
    if (
      (_C.ctx2d.save(),
      (_C.ctx2d.globalCompositeOperation = "lighter"),
      (_C.ctx2d.fillStyle = `rgba(255,224,150,${l ? 0.2 : (0.04 + 0.06 * o).toFixed(3)})`),
      _C.ctx2d.fillRect(n.x, n.y, n.w, n.h),
      _C.ctx2d.restore(),
      _C.Qs && performance.now() - _C.Qs.t < 2400)
    ) {
      const i = Math.min(1, (2400 - (performance.now() - _C.Qs.t)) / 300);
      _C.J0("toast", Math.round((_C.S - 150) / 2), e || 410, 150, 24, [[_C.Qs.txt, "rgb(255,226,140)", [2, 1.5], "T"]], !0);
    }
    _C.Js("xClose", _C.S - 30, 6, 24, !0);
  }

_C.uf = null;

function Km() {
    if (!_C.uf) return;
    const t = performance.now() - _C.uf;
    if (t > 2600) {
      _C.uf = null;
      return;
    }
    const e = t > 2200 ? 1 - (t - 2200) / 400 : 1,
      n = 170,
      l = 36,
      o = _C.S / 2 - n / 2,
      i = _C.X / 2 - l / 2;
    ((_C.ctx2d.fillStyle = `rgba(10,14,22,${(0.92 * e).toFixed(3)})`),
      _C.ctx2d.fillRect(o, i, n, l),
      (_C.ctx2d.strokeStyle = `rgba(127,227,255,${e.toFixed(3)})`),
      (_C.ctx2d.lineWidth = 1.5),
      _C.ctx2d.strokeRect(o + 0.5, i + 0.5, n - 1, l - 1),
      _C.drawPixelText("COMING SOON", _C.S / 2, i + 12, 2.5, _C.tt, e),
      (_C.uiHitboxes.shopSoon = { x: o, y: i, w: n, h: l }));
  }

function G2() {
    {
      const t = { x: 8, y: 6, w: 48, h: 28, lab: "BACK" };
      _C.uiHitboxes.back = _C.uiHitboxes.playBack = t;
      const e = _C.nl("back", t.x, t.y, t.w, t.h);
      ((_C.ctx2d.fillStyle = "rgba(6,10,22,0.82)"),
        _C.ctx2d.fillRect(10, 8, 44, 24),
        (_C.ctx2d.strokeStyle = e ? "rgba(127,227,255,0.95)" : "rgba(127,227,255,0.55)"),
        (_C.ctx2d.lineWidth = 1),
        _C.ctx2d.strokeRect(10.5, 8.5, 43, 23),
        _C.drawPixelText("BACK", 32, 16, 1.5, _C.tt, 1, "T"));
    }
    ((_C.uiHitboxes.pcClose = { x: _C.S - 36, y: 6, w: 28, h: 28, lab: "X" }), _C.Js("pcClose", _C.S - 24, 8, 22, !1));
  }

function CS() {
    ((_C.ctx2d.fillStyle = "rgb(20,14,10)"),
      _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8),
      _C.j.home_pet && _C.ctx2d.drawImage(_C.j.home_pet, 0, 0, _C.S, _C.X),
      (_C.uiHitboxes.sign = { x: 40, y: 438, w: 210, h: 58, lab: "GOT EGGS!" }),
      G2(),
      Km());
  }

function oR() {
    ((_C.ctx2d.fillStyle = "rgb(20,14,10)"),
      _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8),
      _C.j.home_furn && _C.ctx2d.drawImage(_C.j.home_furn, 0, 0, _C.S, _C.X),
      (_C.uiHitboxes.sign = { x: 40, y: 438, w: 208, h: 58, lab: "CHECK DEALS!" }),
      G2(),
      Km());
  }

function lR() {
    ((_C.ctx2d.fillStyle = "rgb(20,14,10)"),
      _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8),
      _C.j.home_cardshop && _C.ctx2d.drawImage(_C.j.home_cardshop, 0, 0, _C.S, _C.X),
      (_C.uiHitboxes.sign = { x: 30, y: 440, w: 222, h: 64, lab: "GOT CARDS!" }),
      G2());
  }

_C.D1 = !1;
_C.V2 = null;

const Um = { x: 31, y: 248 },
    Xp = {
      rou: [17, 548, 700, 696],
      slot: [17, 706, 700, 848],
      plk: [17, 859, 700, 1e3],
      bj: [18, 1011, 341, 1194],
      sc: [352, 1011, 700, 1194],
      bal: [566, 30, 681, 64],
      jp: [
        [30, 434, 226, 524],
        [263, 434, 455, 524],
        [492, 434, 687, 524],
      ],
    };

function zp(t) {
    return ((t = Math.round(t)), t >= 1e3 ? (t % 1e3 ? (t / 1e3).toFixed(1) : String(t / 1e3)) + "K" : String(t));
  }

function FS() {
    const t = _C.j.rowSite;
    ((_C.uiHitboxes.webBtns = []),
      (_C.uiHitboxes.rowSite = []),
      (_C._n.row = _C.at(_C._n.row || 0, 0, _C.$a())),
      (_C.ctx2d.fillStyle = "#2a0d10"),
      _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8),
      _C.ctx2d.save(),
      _C.ctx2d.beginPath(),
      _C.ctx2d.rect(0, _C.Te, _C.S, _C.X - _C.Te),
      _C.ctx2d.clip());
    const e = _C.Te - _C._n.row;
    if (t && (t.naturalWidth || t.width)) {
      const i = _C.ctx2d.imageSmoothingEnabled;
      ((_C.ctx2d.imageSmoothingEnabled = !0), _C.ctx2d.drawImage(t, 0, e, _C.S, _C.ns), (_C.ctx2d.imageSmoothingEnabled = i));
    }
    const n = (i) => ({ x: i[0] * _C.ve, y: e + i[1] * _C.ve, w: (i[2] - i[0]) * _C.ve, h: (i[3] - i[1]) * _C.ve });
    {
      const i = n(Xp.bal),
        c = _C.formatWorth(_C.ht),
        s = _C.Tn(c, i.w - 6, 1.3, "S");
      (_C.drawPixelText(c, i.x + i.w / 2, i.y + (i.h - 5 * s) / 2, s, _C.Bn, 1, "S"), (_C.uiHitboxes.rowBal = { txt: c, ...i, s }));
    }
    const l = [
      ["SLOTS JACKPOT", _C.De + zp(_C.Xs.hand * _C.Us[_C.Us.length - 1])],
      ["MIN BET", _C.De + zp(_C.Us[0])],
      ["MAX BET", _C.De + zp(_C.Us[_C.Us.length - 1])],
    ];
    ((_C.uiHitboxes.rowJp = []),
      Xp.jp.forEach((i, c) => {
        const s = n(i),
          f = l[c][0],
          u = l[c][1],
          d = _C.Tn(f, s.w - 8, 1, "S"),
          h = _C.Tn(u, s.w - 8, 1.8, "S"),
          y = 5 * d + 5 + 5 * h,
          x = s.y + (s.h - y) / 2;
        (_C.drawPixelText(f, s.x + s.w / 2, x, d, "#6b3a1c", 1, "S"),
          _C.drawPixelText(u, s.x + s.w / 2, x + 5 * d + 5, h, "#7a1e14", 1, "S"),
          _C.uiHitboxes.rowJp.push({ c: f, v: u, s1: d, s2: h, ...s }));
      }));
    for (const [i, c, s] of [
      ["rou", "roulette", "ROULETTE"],
      ["slot", "slot", "SLOTS"],
      ["plk", "plinko", "PLINKO"],
      ["bj", "soonbj", "BLACKJACK"],
      ["sc", "soonsc", "SCRATCH CARDS"],
    ]) {
      const f = n(Xp[i]);
      _C.uiHitboxes.rowSite.push({ ...f, act: c, lab: s });
    }
    const o = _C.$a();
    if (o > 0) {
      const i = ((_C.X - _C.Te) * (_C.X - _C.Te)) / _C.ns,
        c = _C.Te + ((_C.X - _C.Te - i) * _C._n.row) / o;
      ((_C.ctx2d.fillStyle = "rgba(255,255,255,0.35)"), _C.ctx2d.fillRect(_C.S - 3, c, 2, i));
    }
    (_C.ctx2d.restore(),
      (_C.ctx2d.fillStyle = "#0d0a14"),
      _C.ctx2d.fillRect(0, 0, _C.S, 44),
      _C.Ge("packs", "back", 6, 6, 44, 18, "BACK", { fill: "#2a2436", labCol: _C.tt, s: 1.2 }),
      (_C.ctx2d.fillStyle = "#2a2436"),
      _C.ctx2d.fillRect(56, 6, 176, 18));
    {
      const i = _C.Tn("GAMBLERS ROW", 168, 1.2, "S");
      _C.drawPixelText("GAMBLERS ROW", 144, 10, i, _C.tt, 1, "S");
    }
    (_C.Ge("packs", "close", _C.S - 26, 6, 20, 18, "X", { fill: "#c8403a", labCol: "#ffffff", s: 1.2 }),
      (_C.ctx2d.fillStyle = "#1c1628"),
      _C.ctx2d.fillRect(6, 27, 276, 14),
      (_C.ctx2d.strokeStyle = "#e8b04a"),
      _C.ctx2d.strokeRect(6.5, 27.5, 275, 13),
      _C.an("www.gamblersrow.bet", 11, 30, 1, _C.tt, 0.8, "S"),
      _C.wf());
  }

function IS(t) {
    const e = (o) => o && t.x >= o.x && t.x <= o.x + o.w && t.y >= o.y && t.y <= o.y + o.h,
      n = (_C.uiHitboxes.webBtns || []).find(e);
    if (n && (n.act === "back" || n.act === "close")) {
      _C.Yl = null;
      const o = _C.Le || "pcstores";
      ((_C.Le = null), _C.transitionToScreen(o), _C.Xn(), (_C.R.menu = _C.R.menu || []).push("rowsite>" + o));
      return;
    }
    if (t.y < _C.Te) return;
    const l = (_C.uiHitboxes.rowSite || []).find(e);
    if (l) {
      if (((_C.R.menu = _C.R.menu || []).push("rowsite:" + l.act), l.act === "soonbj" || l.act === "soonsc")) {
        ((_C.Yl = { txt: l.lab + " - COMING SOON", t: performance.now() }), _C.Xn());
        return;
      }
      ((_C.D1 = "rowsite"), (_C.Yl = null), l.act === "roulette" ? _C.lf() : l.act === "slot" ? _C.Sp() : _C.nf(), _C.Xn());
    }
  }

function LS() {
    return {
      st: () => ({
        smp: _C.Ac,
        ac: _C.ut && _C.ut.state,
        mus: {
          lv: _C.Ht.lv,
          buf: !!_C.Ht.buf,
          src: !!_C.Ht.src,
          err: _C.Ht.err,
          ms: _C.Ht.renderMs,
          dur: _C.Ht.buf && _C.Ht.buf.duration,
          gain: _C.Ht.gain && _C.Ht.gain.gain.value,
          off: _C.Ht.off,
          pending: _C.Ht.pending,
        },
        set: { music: _C.Ot.music, mute: _C.Ot.musicMute },
        menu: _C.currentScreen,
        modal: _C.K && _C.K.kind,
        modalUI: (_C.pl || []).map((t) => ({ act: t.act, lab: t.label || t.lab, x: t.x, y: t.y, w: t.w, h: t.h })),
        mbox: _C.vo,
        VH: _C.X,
        W: _C.S,
        fx: !!_C.ee,
        sky: { ph: _C.Ji, want: _C.Fl(), tr: _C.kt ? { q: !!_C.kt.quiet, fp: _C.kt.fp, tp: _C.kt.tp } : null },
        webMsg: _C.Yl && _C.Yl.txt,
        rowScroll: _C._n.row,
        rowMax: _C.$a(),
        rowSite: _C.uiHitboxes.rowSite,
        rowJp: _C.uiHitboxes.rowJp,
        rowBal: _C.uiHitboxes.rowBal,
        webBtns: _C.uiHitboxes.webBtns,
        storeRows: _C.uiHitboxes.storeRows,
        pc: _C.uiHitboxes.pc,
        power: _C.so,
        snd: (_C.R.v120snd || []).slice(-5),
        meows: (_C.R.v119j || []).slice(-3),
        saved: localStorage.getItem(_C.SAVE_KEY_SETTINGS),
      }),
      initAudio: () => _C.ensureAudioContext(),
      skipSky: () => _C.P0(!0),
      askRestart: () => _C.nr(),
      setMusic: (t) => {
        ((_C.Ot.music = t), _C.Gi());
      },
      go: (t) => {
        ((_C.K = null), (_C.ee = null), t === "pcstores" && (_C.Le = "pc"), (_C.currentScreen = t), _C.renderMenuFrame());
      },
      home: () => {
        ((_C.K = null), (_C.ee = null), _C.transitionToScreen("main"));
      },
      pay: () => (
        (_C.runBank = Math.max(_C.runBank, _C.co() + 5)),
        { ok: _C.payLevelDebt(), lv: _C.levelIndex + 1, name: _C.B && _C.B.name, boss: !!(_C.B && _C.B.boss), vault: !!(_C.B && _C.B.vault), check: _C.Ke + 1 }
      ),
      rel: () => {
        const t = _C.activeBalls[_C.activeBalls.length - 1];
        return t ? { x: t.position.x, y: t.position.y, vx: t.velocity.x, a: t.angle } : null;
      },
      main: () => {
        ((_C.K = null), (_C.ee = null), (_C.currentScreen = "main"), _C.renderMenuFrame());
      },
      leaveRow: () => _C.P2(),
      camTop: () => {
        _C.vt = 0;
      },
      meows: () => {
        _C.Sf = 0;
        const t = _C.nc("tap");
        _C.Sf = 0;
        const e = _C.nc("throw", 0.9);
        _C.Sf = 0;
        const n = _C.nc("idle", 0, 0.1);
        return [t, e, n, (_C.R.v119j || []).slice(-3)];
      },
    };
  }

function DS() {
    ((_C.ctx2d.fillStyle = "rgb(20,14,10)"),
      _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8),
      _C.j.home_casino && _C.ctx2d.drawImage(_C.j.home_casino, 0, 0, _C.S, _C.X));
    const t = Um.x,
      e = Um.y,
      n = 0.5 + 0.5 * Math.sin(performance.now() * _C.tx + t * 0.13),
      l = 3.4,
      o = 0.4 + 0.58 * n,
      i = 0.14 + 0.26 * n;
    (_C.ctx2d.save(), (_C.ctx2d.globalCompositeOperation = "lighter"));
    const c = _C.ctx2d.createRadialGradient(t, e, 0.5, t, e, l * 1.3);
    (c.addColorStop(0, `rgba(255,226,140,${o.toFixed(3)})`),
      c.addColorStop(0.35, `rgba(255,190,90,${i.toFixed(3)})`),
      c.addColorStop(1, "rgba(255,170,60,0)"),
      (_C.ctx2d.fillStyle = c),
      _C.ctx2d.beginPath(),
      _C.ctx2d.arc(t, e, l * 1.3, 0, 6.2832),
      _C.ctx2d.fill(),
      _C.ctx2d.restore(),
      (_C.ctx2d.fillStyle = "rgba(255,246,206,0.95)"),
      _C.ctx2d.beginPath(),
      _C.ctx2d.arc(t, e, l * 0.55, 0, 6.2832),
      _C.ctx2d.fill(),
      (_C.uiHitboxes.casinoRou = { x: t - 22, y: e - 22, w: 44, h: 44, lab: "ROULETTE" }),
      G2());
  }

_C.Xm = [
    { id: "couch", name: "COUCH", price: 25 },
    { id: "shelf", name: "SHELF", price: 40 },
    { id: "lamp", name: "LAMP", price: 15 },
    { id: "rug", name: "RUG", price: 20 },
  ];

function HS() {
    return (
      (_C.K = { kind: "furnshop", f: _C.simFrame, warn: null, opened: performance.now() }),
      _C.ensureAudioContext(),
      (_C.dt += 1),
      _C.playSfxCue("tink", 0.6),
      (_C.R.menu = _C.R.menu || []).push("furn:shop"),
      typeof _C.renderMenuFrame == "function" && _C.currentScreen ? _C.renderMenuFrame() : typeof _C.drawModalDialog == "function" && _C.drawModalDialog(),
      _C.K
    );
  }

function BS() {
    if (((_C.K = null), (_C.io = null), typeof _C.sc == "function"))
      try {
        _C.$ && _C.$.open && _C.sc();
      } catch {}
    return (
      (_C.currentScreen = "furn"),
      typeof _C.renderMenuFrame == "function" ? _C.renderMenuFrame() : typeof _C.renderDtbFrame == "function" && _C.renderDtbFrame(),
      { menu: _C.currentScreen, sign: _C.uiHitboxes.sign, back: _C.uiHitboxes.back }
    );
  }

function NS() {
    return (
      (_C.K = null),
      (_C.io = null),
      (_C.currentScreen = "pet"),
      typeof _C.renderMenuFrame == "function" ? _C.renderMenuFrame() : typeof _C.renderDtbFrame == "function" && _C.renderDtbFrame(),
      { menu: _C.currentScreen, sign: _C.uiHitboxes.sign, back: _C.uiHitboxes.back }
    );
  }

_C.z0 = 100;
const WS = 25;
_C._S = "2026-12-06";
const YS = 4;
_C.H1 = 10;
_C.GS = "2026-12-02";

function jp(t) {
    return ((t = t | 0), t - Math.floor(t * 0.1));
  }

const zm = _C.Oe + "v95.rent";

_C.$r = null;
_C.ao = { rentPaid: [], elecPaid: [] };

try {
    const t = JSON.parse(localStorage.getItem(zm) || "null");
    t &&
      typeof t == "object" &&
      ((_C.ao.rentPaid = Array.isArray(t.rentPaid) ? t.rentPaid : []),
      (_C.ao.elecPaid = Array.isArray(t.elecPaid) ? t.elecPaid : []));
  } catch {}

function K2() {
    try {
      localStorage.setItem(zm, JSON.stringify(_C.ao));
    } catch {}
  }

const VS = 80, KS = 16, US = 6, XS = 20;
  _C.$p = _C.Oe + "v99.moveIn";
  _C.Jp = _C.Oe + "v99.shade";
  _C.Qp = _C.Oe + "v99.pay";

_C.ur = null;
_C.df = !1;
_C.Pe = { week: null, days: [], wins: 0, quests: 0, paid: {} };

try {
    const t = localStorage.getItem(_C.$p);
    t && (_C.ur = t);
  } catch {}

try {
    _C.df = localStorage.getItem(_C.Jp) === "1";
  } catch {}

try {
    const t = JSON.parse(localStorage.getItem(_C.Qp) || "null");
    t &&
      typeof t == "object" &&
      ((_C.Pe.week = t.week || null),
      (_C.Pe.days = Array.isArray(t.days) ? t.days.slice() : []),
      (_C.Pe.wins = t.wins | 0),
      (_C.Pe.quests = t.quests | 0),
      (_C.Pe.paid = t.paid && typeof t.paid == "object" ? t.paid : {}));
  } catch {}

function jm() {
    try {
      _C.ur && localStorage.setItem(_C.$p, _C.ur);
    } catch {}
  }

function zS() {
    try {
      localStorage.setItem(_C.Jp, _C.df ? "1" : "0");
    } catch {}
  }

function B1() {
    try {
      localStorage.setItem(_C.Qp, JSON.stringify(_C.Pe));
    } catch {}
  }

function qs() {
    return (_C.ur || ((_C.ur = _C.we(_C.xo())), jm()), _C.ur);
  }

function jS(t) {
    return ((_C.ur = _C.we(t ? (typeof t == "string" ? _C.e0(t) : t) : _C.xo())), jm(), _C.ur);
  }

function wi() {
    return _C.e0(_C.qs());
  }

function Zs() {
    return !!_C.df;
  }

function $m(t) {
    return ((_C.df = !!t), zS(), _C.df);
  }

function Jm(t) {
    t = t instanceof Date ? t : _C.e0(t);
    const e = U2(t, 0),
      n = _C.dr(t, 1);
    return n > e ? 0 : Math.round((e - n) / 864e5) + 1;
  }

function Qm(t) {
    return Math.ceil((_C.z0 * _C.Jm(t)) / 7);
  }

function hf() {
    return U2(_C.wi(), 0);
  }

function pf(t) {
    return t === _C.we(hf()) ? _C.Qm(_C.wi()) : _C.z0;
  }

function qm() {
    const t = _C.wi(),
      e = [];
    let n = t;
    for (let l = 0; l < 60 && e.length < 2; l++, n = _C.dr(n, 1)) _C.ki(n) && e.push(_C.we(n));
    return e;
  }

function yf(t) {
    return _C.qm().indexOf(t) >= 0;
  }

function $S() {
    _C.qs();
    const t = _C.xo(),
      e = _C.ao.rentPaid || [],
      n = _C.ao.elecPaid || [];
    for (let l = hf(); l < t; l = _C.dr(l, 7)) {
      const o = _C.we(l);
      _C.pf(o) > 0 && e.indexOf(o) < 0 && e.push(o);
    }
    for (let l = _C.wi(); l < t; l = _C.dr(l, 1)) {
      const o = _C.we(l);
      _C.ki(l) && !_C.yf(o) && n.indexOf(o) < 0 && n.push(o);
    }
    return (
      (_C.ao.rentPaid = e),
      (_C.ao.elecPaid = n),
      K2(),
      typeof _C.refreshRentStatus == "function" && _C.refreshRentStatus(),
      { rentPaid: e.slice(), elecPaid: n.slice(), power: _C.so }
    );
  }

function Zm(t) {
    return U2(t instanceof Date ? t : _C.e0(t), 0);
  }

function tb(t) {
    const e = (t.days || []).length,
      n = t.wins | 0,
      l = t.quests | 0,
      o = e > 0 ? VS : 0,
      i = KS * e,
      c = US * n,
      s = XS * l;
    return { days: e, wins: n, quests: l, base: o, day: i, win: c, quest: s, total: o + i + c + s };
  }

function t0() {
    _C.qs();
    const t = _C.xo(),
      e = _C.we(Zm(t));
    if (!_C.Pe.week) return ((_C.Pe.week = e), _C.B1(), _C.vi());
    if (_C.Pe.week !== e) {
      const n = _C.Pe.week;
      if (!(_C.Pe.paid && _C.Pe.paid[n] != null)) {
        const l = tb(_C.Pe).total;
        ((_C.ht += l), typeof _C.scheduleEconomySave == "function" && _C.scheduleEconomySave(), (_C.Pe.paid = _C.Pe.paid || {}), (_C.Pe.paid[n] = l));
      }
      ((_C.Pe.week = e), (_C.Pe.days = []), (_C.Pe.wins = 0), (_C.Pe.quests = 0), _C.B1());
    }
    return _C.vi();
  }

function vi() {
    _C.qs();
    const t = _C.xo(),
      e = Zm(t),
      n = _C.we(e),
      l = _C.dr(e, -6);
    _C.Pe.week || (_C.Pe.week = n);
    const o = tb(_C.Pe),
      i = _C.Pe.paid && _C.Pe.paid[n] != null ? _C.Pe.paid[n] : null,
      c = t.getDay() === 0,
      s = c ? 0 : Math.round((e - t) / 864e5);
    return {
      week: n,
      mon: _C.we(l),
      sun: n,
      moveIn: _C.ur,
      days: _C.Pe.days.slice(),
      wins: _C.Pe.wins | 0,
      quests: _C.Pe.quests | 0,
      base: o.base,
      dayPay: o.day,
      winPay: o.win,
      questPay: o.quest,
      total: o.total,
      paid: i != null,
      paidAmt: i,
      sunday: c,
      daysLeft: s,
      canCollect: c && i == null,
    };
  }

function eb() {
    _C.t0();
    const t = _C.vi();
    if (!t.canCollect) return { ok: !1, why: t.paid ? "paid" : "not-sunday", amt: t.paidAmt, stub: t };
    const e = t.total;
    return (
      (_C.ht += e),
      typeof _C.scheduleEconomySave == "function" && _C.scheduleEconomySave(),
      (_C.Pe.paid = _C.Pe.paid || {}),
      (_C.Pe.paid[t.week] = e),
      _C.B1(),
      { ok: !0, amt: e, stub: _C.vi() }
    );
  }

function Jr(t) {
    if ((typeof _C.tg == "function" && _C.tg()) || (typeof _C.$ < "u" && _C.$ && _C.$.open)) return _C.vi();
    _C.t0();
    const e = _C.we(_C.xo());
    return ((_C.Pe.days || []).indexOf(e) < 0 && _C.Pe.days.push(e), t && (_C.Pe.wins = (_C.Pe.wins || 0) + 1), _C.B1(), _C.vi());
  }

function xo() {
    const t = _C.$r ? new Date(_C.$r.getTime()) : typeof _C.getSyncedNow == "function" ? _C.getSyncedNow() : new Date();
    return new Date(t.getFullYear(), t.getMonth(), t.getDate());
  }

function JS(t) {
    if (!t) return ((_C.$r = null), typeof _C.refreshRentStatus == "function" && _C.refreshRentStatus(), _C.xo());
    const e = typeof t == "string" ? t.split("-") : null;
    return (
      (_C.$r = e
        ? new Date(+e[0], +e[1] - 1, +e[2])
        : t instanceof Date
          ? new Date(t.getFullYear(), t.getMonth(), t.getDate())
          : null),
      typeof _C.refreshRentStatus == "function" && _C.refreshRentStatus(),
      _C.xo()
    );
  }

function we(t) {
    const e = t.getFullYear(),
      n = t.getMonth() + 1,
      l = t.getDate();
    return e + "-" + (n < 10 ? "0" : "") + n + "-" + (l < 10 ? "0" : "") + l;
  }

function e0(t) {
    const e = String(t).split("-");
    return new Date(+e[0], +e[1] - 1, +e[2]);
  }

function dr(t, e) {
    return new Date(t.getFullYear(), t.getMonth(), t.getDate() + e);
  }

function U2(t, e) {
    let n = new Date(t.getFullYear(), t.getMonth(), t.getDate());
    for (; n.getDay() !== e;) n = _C.dr(n, 1);
    return n;
  }

function N1() {
    const t = _C.xo(),
      e = hf(),
      n = new Set(_C.ao.rentPaid || []),
      l = [];
    for (let y = e; y < t; y = _C.dr(y, 7)) {
      const x = _C.we(y);
      _C.pf(x) > 0 && !n.has(x) && l.push(y);
    }
    let o = U2(t, 0);
    o < e && (o = e);
    const i = n.has(_C.we(o)),
      c = t < o,
      s = _C.we(t) === _C.we(o);
    let f = 0,
      u = 0;
    l.length === 1 ? (f = 2 * _C.z0) : l.length >= 2 && ((f = Math.min(l.length, YS) * _C.z0), (u = WS));
    let d = 0,
      h = null;
    if (!i && o >= e) {
      const y = _C.pf(_C.we(o));
      y <= 0 || (c ? ((d = _C.jp(y)), (h = "early")) : s && ((d = y), (h = "due")));
    }
    return {
      missed: l,
      upcoming: o,
      upPaid: i,
      early: c,
      dueToday: s,
      arrears: f,
      lateFee: u,
      current: d,
      currentKind: h,
      total: f + u + d,
      paid: n,
    };
  }
})();
