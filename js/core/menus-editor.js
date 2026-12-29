// Menus, level select, dev menu, level editor (#led) & import/export
(function () {
  "use strict";
  const _C = (window._YDTB_CORE = window._YDTB_CORE || {});

  _C.zt = zt;
  _C.Sd = Sd;
  _C.Mf = Mf;
  _C.vr = vr;
  _C.qa = qa;
  _C.Z1 = Z1;
  _C.F4 = F4;
  _C.lc = lc;
  _C.Kl = Kl;
  _C.N4 = N4;
  _C.IA = IA;
  _C.W4 = W4;
  _C.ac = ac;
  _C.ue = ue;
  _C.Ci = Ci;
  _C.Cd = Cd;
  _C.Fd = Fd;
  _C.Rf = Rf;
  _C.U4 = U4;
  _C.NA = NA;
  _C.WA = WA;
  _C.YA = YA;
  _C.UA = UA;
  _C.XA = XA;
  _C.jA = jA;
  _C.$A = $A;
  _C.q4 = q4;
  _C.Pf = Pf;
  _C.is = is;
  _C.Aa = Aa;
  _C.Fi = Fi;
  _C.lu = lu;
  _C.Z4 = Z4;
  _C.ss = ss;
  _C.ew = ew;
  _C.Ul = Ul;
  _C.nw = nw;
  _C.ow = ow;
  _C.lw = lw;
  _C.au = au;
  _C.Of = Of;
  _C.ru = ru;
  _C.su = su;
  _C.fn = fn;
  _C.t5 = t5;
  _C.rw = rw;
  _C.sw = sw;
  _C.cw = cw;
  _C.Bd = Bd;
  _C.fw = fw;
  _C.uw = uw;
  _C.dw = dw;
  _C.e5 = e5;
  _C.yT = yT;
  _C.rc = rc;
  _C.sc = sc;
  _C.hw = hw;
  _C.n5 = n5;
  _C.pw = pw;
  _C.s0 = s0;
  _C.$o = $o;
  _C.Ii = Ii;
  _C.c0 = c0;

function zt() {
    if (!_C.L && window.__aptBackLock && window.REAL_APT && REAL_APT.syncBackingStore)
      REAL_APT.syncBackingStore(_C.L, false, false);
    if ((_C.M0++, _C.M0 % 300 === 0 && typeof _C.R === "object" && _C.R)) {
      for (const _rk in _C.R) {
        const _ra = _C.R[_rk];
        if (Array.isArray(_ra) && _ra.length > 200) _ra.splice(0, _ra.length - 200);
      }
    }
    if ((_C.fl && _C.fl.length > 2e4 && (_C.fl = _C.fl.filter((f) => f.f >= _C.M0 - 2)), _C.L)) {
      ((_C.np = ""), (_C.oa.style.display = "none"), _C.ft());
      return;
    }
    {
      const f = performance.now(),
        u = Math.min(100, f - (_C.zt._t || f));
      if (((_C.zt._t = f), _C.He || _C.K)) for (const d of [_C.Wa, _C.lo, _C.kn, _C.Je, _C.gn]) d && d.t != null && (d.t += u);
      else _C.lo && _C.lo.t != null && _C.L6() > 150 && (_C.lo.t += u);
    }
    (_C.Ao || _C.He || _C.K) && _C.kg(null);
    const t = _C.me > 0 && _C.Ot.shake ? Math.round((Math.random() * 2 - 1) * _C.me * 2) : 0,
      e = _C.me > 0 && _C.Ot.shake ? Math.round((Math.random() * 2 - 1) * _C.me * 2) : 0;
    ((_C.q5 = [t, e, _C.me]), isFinite(_C.vt) || (_C.vt = 0));
    const n = Math.round(_C.vt * 2);
    (_C.a.setTransform(1, 0, 0, 1, 0, 0),
      (_C.a.fillStyle = "rgb(14,18,22)"),
      _C.a.fillRect(0, 0, 576, 1024),
      _C.kx(n, t, e),
      _C.po && _C.po.width && _C.a.drawImage(_C.po, 0, n, 576, 1024, t, e, 576, 1024),
      _C.a.setTransform(2, 0, 0, 2, t, e),
      _C.ux(_C.vt),
      _C.a.setTransform(2, 0, 0, 2, t, e - n),
      wA(),
      _C.iA(t, e, n),
      _C.ji && _C.ji.eaten && _C.a.drawImage(_C.Cc, 0, _C.xt, _C.S, 20),
      _C.$t.forEach((f, u) => {
        f.S <= 0 &&
          !_C.B.boss &&
          !_C.B.hideAir &&
          ((_C.a.globalAlpha = 0.14), _C.a.drawImage(_C.Ps[u], 0, f.y, _C.S, f.h), (_C.a.globalAlpha = 1));
      }));
    for (const f of _C.Fe) _C.rA(f);
    (_C.hv(),
      _C.f3(),
      _C.a.save(),
      (_C.a.shadowColor = "rgba(0,0,0,0.5)"),
      (_C.a.shadowOffsetX = 2),
      (_C.a.shadowOffsetY = 3),
      (_C.a.shadowBlur = 0),
      _C.nv(),
      _C.a.restore(),
      _C.Tt.length &&
        (_C.a.save(),
        (_C.a.shadowColor = "rgba(0,0,0,0.42)"),
        (_C.a.shadowOffsetX = 2),
        (_C.a.shadowOffsetY = 3),
        (_C.a.shadowBlur = 0),
        _C.Yx(),
        _C.a.restore()),
      _C.Da && _C.r3(),
      _C.hA(),
      _C.E && _C._w());
    for (const f of _C.Nt) _C.M4(f, "back");
    (_C.Tt.some((f) => f.float && !f.gone) &&
      (_C.a.save(),
      (_C.a.shadowColor = "rgba(0,0,0,0.42)"),
      (_C.a.shadowOffsetX = 2),
      (_C.a.shadowOffsetY = 3),
      (_C.a.shadowBlur = 0),
      _C.Yx("float"),
      _C.a.restore()),
      _C.tfDraw(),
      _C.$n.setTransform(1, 0, 0, 1, 0, 0),
      _C.$n.clearRect(0, 0, 576, 1024),
      _C.$n.setTransform(2, 0, 0, 2, 0, -n));
    for (const f of _C.ul) _C.cA(_C.$n, f);
    (_C.$n.save(),
      (_C.$n.shadowColor = "rgba(0,0,0,0.38)"),
      (_C.$n.shadowOffsetX = 2),
      (_C.$n.shadowOffsetY = 3),
      (_C.$n.shadowBlur = 0));
    for (const f of _C.Wt) _C.fA(_C.$n, f);
    _C.$n.restore();
    for (const f of _C.On)
      (_C.q1(_C.$n, f.item, f.position.x, f.position.y, f.angle, 0.5 * (f.sc || 1)),
        f.pits &&
          f.pits.length &&
          (_C.$n.save(), _C.$n.translate(f.position.x, f.position.y), _C.$n.rotate(f.angle), _C.tp(_C.$n, f), _C.$n.restore()));
    for (const f of _C.ha) _C.pA(_C.$n, f);
    if (
      (_C.B.noWater ||
        ((_C.$n.globalCompositeOperation = "source-atop"),
        (_C.$n.fillStyle = "rgba(38,56,66,0.42)"),
        _C.$n.fillRect(0, _C.Ct, _C.S, _C.no - _C.Ct),
        (_C.$n.globalCompositeOperation = "source-over")),
      _C.a.setTransform(1, 0, 0, 1, t, e),
      _C.a.drawImage(_C.Eu, 0, 0),
      _C.a.setTransform(2, 0, 0, 2, t, e - n),
      _C.Tt.length)
    ) {
      (_C.L3(), _C.I3());
      for (const f of _C.Tt) f.k === "geyser" && !f.gone && _C.H3(f, _C.O);
    }
    for (const f of _C.Nt) _C.M4(f, "front");
    _C.B.vault && GA();
    for (const f of _C.Nt) {
      const u = f.body ? f.body.bounds : null,
        d = u ? _C.Zu(f, (f.mx0 + f.mx1) / 2, f.top).x : f.lastPos ? f.lastPos.x : (f.mx0 + f.mx1) / 2,
        h = u ? u.min.y - 9 : (f.lastPos ? f.lastPos.y : f.top) - 9;
      if (f.dead) {
        const y = _C.Kx(f);
        y > 0 && _C.G("BROKEN", d, h - (_C.O - f.deadF) * 0.03, 1, "rgb(230,110,90)", y);
      } else
        f.brokeT != null
          ? _C.A0("BROKEN", d, u ? u.min.y : h + 9, _C.Ou)
          : (f.bowl || f.jackCup || !u) &&
            (f.bowl ? _C.A0nb : _C.A0)(_C.zi(f.value), d, u ? u.min.y : h + 9, _C.Kc(f) ? _C.Oc : "rgb(170,170,170)");
    }
    for (const f of _C.Nt) {
      if (!f.body || f.bowl) continue;
      const u = _C.Wt.map((d) => [d, _C.Nr(f, d.position.x, d.position.y)]).filter(
        ([d, h]) => h.x > f.min0 - 2 && h.x < f.min1 + 2 && h.y > f.lip - 6 && h.y < _C.xt,
      );
      if (u.length) {
        (_C.a.save(), _C.Gy(_C.a, f), _C.a.beginPath(), _C.a.rect(f.min0, f.lip + 1, f.min1 - f.min0, _C.xt - 6 * f.k - f.lip), _C.a.clip());
        for (const [d, h] of u) {
          ((_C.a.globalAlpha = 0.45), _C.a.save(), _C.a.translate(h.x, h.y), _C.a.rotate(d.angle - f.body.angle));
          const y = _C.j.ball,
            x = (d.sc || 1) / 4;
          (_C.a.drawImage(y, -y.width * x, -y.height * x, y.width * 2 * x, y.height * 2 * x), _C.a.restore());
        }
        (_C.a.restore(), (_C.a.globalAlpha = 1));
      }
    }
    for (const f of _C.Nt)
      !f.body ||
        f.bowl ||
        f.jackCup ||
        f.dead ||
        f.brokeT != null ||
        (_C.a.save(),
        _C.Gy(_C.a, f),
        _C.lx(
          _C.ox(f.value),
          (f.mx0 + f.mx1) / 2 - 1.4475 * f.k,
          _C.xt - 20 * f.k + 0.8 * f.k,
          f.mx1 - f.mx0 - 7,
          _C.Kc(f) ? _C.Go : "rgb(200,200,200)",
        ),
        _C.a.restore());
    for (const f of _C.de) {
      const u = _C.O - f.f,
        d = f.life || 100;
      if (!(u > d)) {
        if (f.big) {
          ((_C.a.globalAlpha = Math.min(1, (d - u) / 20)),
            _C.p1(f.txt, f.x, f.y - u * 0.25, f.big, "rgb(255,150,80)", "rgb(200,90,40)", "rgb(255,220,170)"),
            (_C.a.globalAlpha = 1));
          continue;
        }
        _C.G(f.txt, f.x, f.y - u * 0.25, f.s || 1.5, f.col || _C.Go, Math.min(1, (d - u) / 30));
      }
    }
    for (const f of _C.bo) {
      const u = Math.round(f.x * 2) / 2,
        d = Math.round(f.y * 2) / 2;
      ((_C.a.fillStyle = f.acid ? "rgba(180,240,160,0.75)" : "rgba(150,170,175,0.55)"),
        _C.a.fillRect(u, d, f.r + 0.5, f.r + 0.5),
        (_C.a.fillStyle = f.acid ? "rgba(245,255,240,0.95)" : "rgba(238,230,216,0.85)"),
        _C.a.fillRect(u, d, 0.5, 0.5));
    }
    for (const f of _C.At) {
      const u = f.life / f.max,
        d = Math.round(f.x * 2) / 2,
        h = Math.round(f.y * 2) / 2;
      if (f.t === "drop")
        ((_C.a.fillStyle = `rgba(${u > 0.5 ? "238,230,216" : "150,170,175"},${0.5 + u * 0.5})`), _C.a.fillRect(d, h, 1, 1));
      else if (f.t === "gshard")
        ((_C.a.fillStyle = `rgba(225,248,255,${(0.95 * u).toFixed(2)})`),
          _C.a.fillRect(d, h, f.s, f.s - 1),
          (_C.a.fillStyle = `rgba(140,200,230,${(0.8 * u).toFixed(2)})`),
          _C.a.fillRect(d + f.s * 0.5, h + 0.5, 0.5, 0.5));
      else if (f.t === "gchip") {
        (_C.a.save(),
          _C.a.translate(d, h),
          _C.a.rotate(f.ang || 0),
          (_C.a.fillStyle = `rgba(230,248,255,${(0.95 * u).toFixed(2)})`),
          _C.a.beginPath(),
          _C.a.moveTo(-f.s * 0.6, -f.s * 0.4),
          _C.a.lineTo(f.s * 0.7, -f.s * 0.1),
          _C.a.lineTo(f.s * 0.2, f.s * 0.6),
          _C.a.lineTo(-f.s * 0.5, f.s * 0.3),
          _C.a.closePath(),
          _C.a.fill(),
          (_C.a.fillStyle = `rgba(155,205,228,${(0.85 * u).toFixed(2)})`),
          _C.a.fillRect(-f.s * 0.3, -f.s * 0.1, f.s * 0.6, f.s * 0.35),
          _C.a.restore());
      } else if (f.t === "goo")
        ((_C.a.fillStyle = `rgba(236,96,170,${(0.9 * u).toFixed(2)})`),
          _C.a.fillRect(d - 0.5, h - 0.5, 1.5, 2),
          (_C.a.fillStyle = `rgba(255,190,225,${(0.8 * u).toFixed(2)})`),
          _C.a.fillRect(d - 0.5, h - 0.5, 0.5, 0.5));
      else if (f.t === "dust") ((_C.a.fillStyle = `rgba(238,230,216,${u * 0.6})`), _C.a.fillRect(d, h, 0.5, 0.5));
      else if (f.t === "snap")
        ((_C.a.fillStyle = `rgba(255,248,230,${(0.9 * u).toFixed(2)})`),
          _C.a.fillRect(d - 0.5, h - 1, 1, f.h + 2),
          (_C.a.fillStyle = `rgba(255,248,230,${(0.3 * u).toFixed(2)})`),
          _C.a.fillRect(d - 2, h - 1, 4, f.h + 2));
      else if (f.t === "spark")
        ((_C.a.fillStyle = `rgba(255,170,70,${(0.25 * u).toFixed(2)})`),
          _C.a.fillRect(d - 0.5, h - 0.5, 2, 2),
          (_C.a.fillStyle = u > 0.6 ? "rgb(255,240,170)" : u > 0.3 ? "rgb(246,170,70)" : "rgb(170,80,40)"),
          _C.a.fillRect(d, h, 1, 1));
      else if (f.t === "smoke") {
        const y = Math.round((1 + (1 - u) * 3) * 2) / 2;
        ((_C.a.fillStyle = `rgba(120,120,116,${u * 0.45})`), _C.a.fillRect(d - y / 2, h - y / 2, y, y));
      } else if (f.t === "poof") {
        const y = Math.round(((f.s || 2) + (1 - u) * 4) * 2) / 2;
        ((_C.a.fillStyle = `rgba(236,228,214,${u * 0.55})`),
          _C.a.fillRect(d - y / 2, h - y / 2, y, y),
          (_C.a.fillStyle = `rgba(255,248,230,${u * 0.35})`),
          _C.a.fillRect(d - y / 4, h - y / 4, Math.max(1, y / 2), Math.max(1, y / 2)));
      } else if (f.t === "coin") {
        const y = ((_C.O + ((f.x * 7) | 0)) >> 2) % 4,
          x = y === 1 || y === 3 ? 1 : 2;
        ((_C.a.fillStyle = "rgb(150,96,24)"),
          _C.a.fillRect(d - x / 2 + 0.5, h + 0.5, x, 2),
          (_C.a.fillStyle = u > 0.5 ? "rgb(255,214,90)" : "rgb(220,160,50)"),
          _C.a.fillRect(d - x / 2, h, x, 2),
          (_C.a.fillStyle = "rgb(255,248,200)"),
          _C.a.fillRect(d - x / 2, h, 0.5, 0.5));
      } else
        f.t === "fizz"
          ? ((_C.a.fillStyle = `rgba(200,250,170,${u * 0.8})`), _C.a.fillRect(d, h, 0.5, 0.5))
          : f.t === "wdust"
            ? ((_C.a.fillStyle = `rgba(236,228,210,${(f.g ? 0.55 : 0.3) * Math.min(1, u * 3)})`),
              _C.a.fillRect(d, h, f.g ? 3 : 1.5, 0.5))
            : f.t === "skin"
              ? ((_C.a.fillStyle = `rgba(64,150,44,${u})`), _C.a.fillRect(d, h, 1, 0.5))
              : ((_C.a.fillStyle = `rgba(246,240,228,${u})`),
                _C.a.fillRect(d, h, 0.5, 0.5),
                u > 0.5 && (_C.a.fillRect(d - 1, h, 2.5, 0.5), _C.a.fillRect(d, h - 1, 0.5, 2.5)));
    }
    for (const f of _C.Kn) {
      const u = Math.round(f.x * 2) / 2,
        d = Math.round(f.y * 2) / 2;
      if (f.water) {
        const h = Math.max(0, f.fade / f.fade0);
        ((_C.a.fillStyle = `rgba(150,225,110,${0.25 + 0.6 * h})`), _C.a.fillRect(u - 0.5, d - 0.5, 1, 1));
      } else {
        const h = f.sh || 0;
        ((_C.a.globalAlpha = f.up ? Math.min(1, f.life / 25) : 1),
          (_C.a.fillStyle = h === 0 ? "rgb(70,170,40)" : h === 1 ? "rgb(104,204,58)" : "rgb(134,228,78)"),
          _C.a.fillRect(u - 0.75, d - 0.75, 1.5, 1.5),
          (_C.a.fillStyle = (_C.O + f.id * 13) % 120 < 4 ? "rgb(235,255,200)" : "rgb(178,248,122)"),
          _C.a.fillRect(u - 0.75, d - 0.75, 0.75, 0.5),
          (_C.a.globalAlpha = 1));
      }
    }
    for (const f of _C.Es)
      if (f.k === "wbub" && f.t < 30) {
        const u = f.t < 10 ? f.t / 10 : Math.max(0, 1 - (f.t - 10) / 20),
          d = f.r * Math.sqrt(u),
          h = 2;
        if (d < 1) continue;
        for (let y = -d; y <= d; y += h)
          for (let x = -d; x <= d; x += h) {
            const g = Math.hypot(x, y) / d;
            g > 1 ||
              ((_C.a.fillStyle =
                g > 0.8 ? "rgba(200,230,235,0.75)" : g > 0.6 ? "rgba(120,160,175,0.55)" : "rgba(18,30,40,0.6)"),
              _C.a.fillRect(Math.round((f.x + x) * 2) / 2, Math.round((f.y + y) * 2) / 2, h, h));
          }
      } else if (f.k === "ring" && f.t >= 0 && f.t < 26) {
        const u = f.t / 26,
          d = f.r * u;
        ((_C.a.strokeStyle = `rgba(200,232,238,${0.7 * (1 - u)})`),
          (_C.a.lineWidth = 1.5 - u),
          _C.a.beginPath(),
          _C.a.arc(f.x, f.y, Math.max(0.5, d), 0, Math.PI * 2),
          _C.a.stroke());
      }
    for (const f of _C.Es) {
      if (f.k !== "flash" || f.t > 18) continue;
      const u = 1 - f.t / 18,
        d = f.r * (0.45 + 0.55 * Math.min(1, f.t / 6)),
        h = 3;
      for (let g = -d; g <= d; g += h)
        for (let b = -d; b <= d; b += h) {
          const m = Math.hypot(b, g) / d;
          m > 1 ||
            ((_C.a.fillStyle =
              m < 0.4
                ? `rgba(255,250,230,${0.9 * u})`
                : m < 0.75
                  ? `rgba(255,210,120,${0.7 * u})`
                  : `rgba(230,120,50,${0.5 * u})`),
            _C.a.fillRect(Math.round((f.x + b) * 2) / 2, Math.round((f.y + g) * 2) / 2, h, h));
        }
      const y = f.r * (0.7 + 1.1 * (1 - u)),
        x = Math.max(12, Math.round(y * 0.9));
      _C.a.fillStyle = `rgba(255,236,190,${(0.55 * u).toFixed(2)})`;
      for (let g = 0; g < x; g++) {
        const b = (g / x) * 6.283;
        _C.a.fillRect(Math.round((f.x + Math.cos(b) * y) * 2) / 2, Math.round((f.y + Math.sin(b) * y) * 2) / 2, 1.5, 1.5);
      }
    }
    {
      const f = _C.B.ball.weight;
      for (const u of _C.Fe) {
        if (!u.alive || u.x1 - u.x0 < 14) continue;
        const d = _C.$t[u.pane],
          h = f > 0 ? Math.max(1, Math.ceil((d.HP - u.damage) / f - 1e-9)) : "-",
          y = String(h),
          x = 1.5,
          g = _C.wt(y, x),
          b = 5 * x,
          m = Math.round((d.y + d.h / 2 - b / 2) * 2) / 2,
          k = u.x1 - 3.5;
        ((_C.a.fillStyle = "rgba(5,6,10,0.82)"),
          _C.a.fillRect(k - g - 16, m - 1.5, g + 17, b + 3),
          (_C.a.fillStyle = "rgba(238,230,216,0.35)"),
          _C.a.fillRect(k - g - 14, m + b - 1, 12, 1.5),
          (_C.a.fillStyle = u.damage > 0 ? "rgb(236,170,120)" : "rgb(238,230,216)"),
          _C.a.fillRect(k - g - 14, m + b - 1, 12 * Math.min(1, u.damage / d.HP), 1.5),
          _C.G(y, k - g / 2 - 1, m, x, _C.We, 1));
      }
      (_C.$t.forEach((u, d) => {
        u.S <= 0 && !_C.B.vault && _C.G("AIR", _C.S - 14, Math.round(u.y + u.h / 2 - 4), 1.5, "rgb(210,220,224)", 1);
      }),
        _C.$t.forEach((u) => {
          if (u.bonusF == null) return;
          const d = _C.O - u.bonusF;
          if (d < 0 || d >= 90) return;
          const h = d < 70 ? 1 : (90 - d) / 20;
          for (const y of _C.Fe)
            y.pane !== _C.$t.indexOf(u) ||
              !y.alive ||
              y.x1 - y.x0 < 30 ||
              y.x1 < 62 ||
              (_C.G("-" + u.bonusD, y.x1 - 12, Math.round(u.y - 9 - d * 0.12), 1.5, "rgb(255,170,90)", h),
              d < 24 &&
                ((_C.a.fillStyle = `rgba(255,236,200,${(0.35 * (1 - d / 24)).toFixed(2)})`),
                _C.a.fillRect(y.x0, u.y, y.x1 - y.x0, u.h)));
        }));
    }
    const l = Math.round((_C.et.x - _C.Ms) * 2) / 2;
    let o = _C.j.hand_held,
      i = 0;
    _C.xa();
    const c = _C.yt === "aim" && _C.ae !== "ball" ? _C.ae : null;
    if (c || _C.yt !== "aim" || _C.Kt <= 0) {
      const f = _C.O - _C.$i;
      ((o = f < 4 ? _C.j.hand_open1 : f < 8 ? _C.j.hand_open2 : _C.j.hand_open), (i = f < 4 ? 0 : -0.5));
    }
    ((_C.Iu = i),
      c === "grenade" && _C.fe.handGrenadeArt
        ? (o = _C.fe.handGrenadeArt)
        : c === "grenade" && _C.fe.fist
          ? (o = _C.fe.fist)
          : c === "grenade" && _C.fe.handGrenade
            ? ((o = _C.fe.handGrenade), _C.q1(_C.a, "grenade", _C.et.x, _C.Re + i + _C.p2, 0))
            : c === "acid" && _C.fe.handAcid
              ? (o = _C.fe.handAcid)
              : c === "heavy" && _C.fe.handHeavy
                ? (o = _C.fe.handHeavy)
                : c === "feather" && _C.fe.handFeather
                  ? (o = _C.fe.handFeather)
                  : c === "gold"
                    ? (o = _C.j.hand_held)
                    : _C.Ns[c]
                      ? (o = _C.j.hand_open)
                      : c && ((o = _C.j.hand_open), _C.q1(_C.a, c, _C.et.x, _C.Re + i + (c === "acid" ? 3 : 2), 0)),
      _C.a.drawImage(o, 168 / 2 + l, i, o.width / 2, o.height / 2),
      _C.wv(),
      _C.V6(l, i),
      _C.a.setTransform(2, 0, 0, 2, 0, 0),
      _C.dx(_C.vt, 1),
      _C.Br && (_C.a.setTransform(1, 0, 0, 1, 0, 0), _C.a.drawImage(_C.Br, 0, 0), _C.a.setTransform(2, 0, 0, 2, 0, 0)),
      _C.yA(),
      _C.B && _C.B.vault && VA(),
      _C.a.setTransform(2, 0, 0, 2, 0, 0));
    const s = _C.B.balls + _C.ci;
    if (!_C.Ao) {
      const f = _C.zc >= 0 && _C.O - _C.zc < 48,
        u = f ? 1 - Math.max(0, (_C.O - _C.zc - 30) / 18) : 0;
      ((_C.a.globalAlpha = _C.Kt > 0 ? 1 : 0.35), _C.a.drawImage(_C.j.ball, 6, 5, 11, 11), (_C.a.globalAlpha = 1));
      const d = "X" + _C.Kt;
      (_C.N(f ? "rgba(40,80,50,0.8)" : "rgba(0,0,0,0.45)", 19, 6, d.length * 6 + 3, 9),
        f &&
          ((_C.a.strokeStyle = `rgba(140,255,180,${(0.4 + 0.6 * u).toFixed(2)})`),
          _C.a.strokeRect(18.5, 5.5, d.length * 6 + 4, 10)),
        _C.G(
          d,
          20 + d.length * 3,
          7.5,
          1.5,
          f ? "rgb(160,255,190)" : _C.Kt > 0 ? "rgb(240,236,226)" : "rgb(150,150,150)",
          1,
        ));
    }
    if (!_C.Ao) {
      const f = _C.B && _C.B.vault ? J4() : 1;
      (_C.a.save(), (_C.a.globalAlpha = f), vA(), _C.a.restore());
    }
    if ((!_C.Ao && _C.Ns[_C.ae] && _C.yt === "aim" && _C.G("TAP TO PLACE BARRIER", _C.S / 2, 446, 1.5, _C.We, 1), !_C.Ao)) {
      const f = _C.co(),
        u = mA(f);
      if (!(_C.E && _C.E.intro)) {
        const d = _C.Za;
        (_C.a.save(),
          (_C.a.globalAlpha = u),
          (_C.a.fillStyle = "rgba(5,8,14,0.72)"),
          _C.a.fillRect(d.x, d.y, d.w, d.h),
          (_C.a.fillStyle = "rgba(127,227,255,0.55)"),
          _C.a.fillRect(d.x, d.y, d.w, 1),
          _C.a.fillRect(d.x, d.y + d.h - 1, d.w, 1),
          (_C.a.fillStyle = "rgba(127,227,255,0.30)"),
          _C.a.fillRect(d.x + d.w / 2, d.y + 5, 1, d.h - 12));
        const h = d.x + d.w / 4,
          y = d.x + (d.w * 3) / 4,
          x = d.w / 2 - 10;
        (_C.G("BALANCE", h, d.y + 5, 1, _C.tt, u, "S"), _C.G("DEBT", y, d.y + 5, 1, _C.Rs, u, "S"));
        {
          const b = performance.now(),
            m = _C.lt + ":" + f,
            k = _C.Q >= f;
          _C.ri.k !== m
            ? ((_C.ri.k = m), (_C.ri.was = k), (_C.ri.t = -1e9))
            : k && !_C.ri.was
              ? ((_C.ri.was = !0), (_C.ri.t = b))
              : k || (_C.ri.was = !1);
          const v = Math.min(1, (b - _C.ri.t) / 500),
            A = v < 1,
            T = k ? _C.Go : _C.Rs,
            C = d.y + 15 + 7,
            H = Math.min(1, v * 1.6);
          if (
            (A &&
              ((_C.a.fillStyle = "rgba(210,255,225," + (0.4 * (1 - v)).toFixed(2) + ")"),
              _C.a.fillRect(d.x + 1, d.y + 1, d.w / 2 - 1, d.h - 2)),
            _C.a.save(),
            A)
          ) {
            const I = 1 + 0.4 * Math.sin(Math.PI * v);
            (_C.a.translate(h, C), _C.a.scale(I, I), _C.a.translate(-h, -C));
          }
          (_C.G(
            _C.Rt(_C.Q),
            h,
            d.y + 15,
            2,
            A
              ? "rgb(" +
                  Math.round(255 - 165 * H) +
                  "," +
                  Math.round(255 - 35 * H) +
                  "," +
                  Math.round(255 - 125 * H) +
                  ")"
              : T,
            u,
            "T",
            x,
          ),
            _C.a.restore());
        }
        _C.G(_C.Rt(f), y, d.y + 15, 2, _C.Pc, u, "T", x);
        const g = Math.min(1, _C.Q / Math.max(1, f));
        ((_C.a.fillStyle = "rgba(90,100,105,0.7)"),
          _C.a.fillRect(d.x + 6, d.y + d.h - 5, d.w - 12, 2),
          (_C.a.fillStyle = g >= 1 ? "rgb(150,255,170)" : _C.Go),
          _C.a.fillRect(d.x + 6, d.y + d.h - 5, Math.round((d.w - 12) * g * 2) / 2, 2),
          _C.a.restore());
      }
      ((_C.w.balHud = {
        x: _C.Za.x,
        y: _C.Za.y,
        w: _C.Za.w,
        h: _C.Za.h,
        lab: "BALANCE",
        amt: " " + _C.Rt(_C.Q),
        txt: "BALANCE " + _C.Rt(_C.Q),
        alpha: u,
      }),
        (_C.w.moneyHud = {
          ..._C.Za,
          alpha: u,
          bank: _C.Rt(_C.Q),
          debt: _C.Rt(f),
          balCol: _C.Q >= f ? _C.Go : _C.Rs,
          debtLabCol: _C.Rs,
          debtCol: _C.Pc,
          fx: performance.now() - _C.ri.t < 500,
        }),
        (_C.w.redoHud = { txt: _C.sp(), left: _C.Pn, max: _C.Pl, shown: !1 }),
        _C.j3(),
        _C.B && _C.B.vault && !_C.Ao && !(_C.E && _C.E.intro) && KA(),
        _C.kn &&
          _C.kn.t != null &&
          performance.now() - _C.kn.t < _C.o2 &&
          _C.G(
            _C.kn.txt,
            _C.S / 2,
            _C.B && _C.B.boss ? _C.Gd : 52,
            1.5,
            "rgb(240,120,110)",
            1 - Math.max(0, (performance.now() - _C.kn.t - 2e3) / 500),
          ));
    }
    {
      const f = _C.Lc * zA();
      f > 0.01 &&
        (_C.G("DOUBLE-TAP OR TAP THE HAND TO DROP", _C.S / 2, 250, 1, _C.We, f),
        _C.G("DRAG HAND TO AIM \xB7 DRAG ELSEWHERE TO LOOK", _C.S / 2, 260, 1, "rgb(160,175,180)", f),
        _C.G("TAP THE ITEM SLOT TO SWITCH", _C.S / 2, 270, 1, "rgb(160,175,180)", f));
    }
    if ((_C.En && !_C.Ao && !_C.He && TA(), _C.He && EA(), (_C.Ba = []), _C.gn && !_C.He && !_C.K)) {
      const f = Math.min(1, (performance.now() - _C.gn.t) / 333),
        u = _C.Ce[_C.lt],
        d = _C.S / 2 - 100,
        h = 200,
        y = _C.ma(),
        x = [
          [u.reached ? "LEVEL DONE" : "OUT OF BALLS", 3, _C.We, 10],
          ["EARNED " + _C.Rt(_C.gn.earned), 2, _C.Go, 8],
          [_C.Nt.map((A, T) => _C.Rt(A.value) + "X" + _C.Cu[T]).join(" "), 1.5, _C.he, 6],
          ["DEBT " + _C.Rt(Math.min(_C.Q, _C.Xt().debt)) + "/" + _C.Rt(_C.Xt().debt) + (u.reached ? " OK" : ""), 1.5, _C.Pc, 6],
          ["BANK " + _C.Rt(_C.Q), 1.5, _C.he, 8],
        ],
        g = _C.Na();
      (!_C.jl() && !g && x.push(["DEBT NEEDS $" + _C.Xt().debt, 1.5, _C.Rs, 6]),
        _C.jl() && u.reached && x.push(["MORE LEVELS COMING", 1.5, _C.i0, 6]));
      const b = [
        ["CHECKPOINT: LEVEL " + (_C.Ke + 1), 1.5, _C.he, 5],
        ["REDO RESETS THE", 1.5, _C.wl, 5],
        ["RUN BANK TO $" + _C.li + ",", 1.5, _C.wl, 5],
        ["WHAT YOU CARRIED IN.", 1.5, _C.wl, 5],
      ];
      let m = 16;
      for (const A of x.concat(b)) m += 5 * A[1] + A[3];
      m += 30 + (g || !_C.jl() ? 4 : 3) * 46 + 6;
      const k = _C.Sd(220, m);
      ((_C.Vy = k), _C.Mf(k, f));
      let v = k.y + 14;
      for (const A of x) (_C.G(A[0], _C.S / 2, v, A[1], A[2], f), (v += 5 * A[1] + A[3]));
      ((v += 8),
        _C.Og(_C.S / 2, v, 2, f),
        (v += 22),
        g
          ? (_C.Ba.push(_C.Xo(d, v, h, 36, "", "pay", "primary", { a: f })),
            _C.ex(d + h / 2, v + 36 / 2 - 2.5 * 1.75, _C.Rt(_C.Xt().debt), h - 10, 1.75, _C.Jc.primary[2], f),
            (v += 46))
          : _C.jl() ||
            (_C.Ba.push(_C.Xo(d, v, h, 36, "", "payoff", "off", { a: f })),
            _C.ex(d + h / 2, v + 36 / 2 - 2.5 * 1.75, _C.Rt(_C.Xt().debt), h - 10, 1.75, _C.Jc.off[2], f),
            (v += 46)),
        _C.Ba.push(_C.Xo(d, v, h, 36, "SHOP", "shop", "normal", { a: f })),
        (v += 46),
        _C.Ba.push(_C.Xo(d, v, h, 36, _C.rp(y), y.can ? "redo" : "none", y.can ? "gold" : "off", { a: f })),
        (v += 46),
        _C.Ba.push(_C.Xo(d, v, h, 36, "START OVER", "startover", "danger", { a: f })),
        (v += 46));
      for (const A of b) (_C.G(A[0], _C.S / 2, v, A[1], A[2], f), (v += 5 * A[1] + A[3]));
    }
    if (_C.c2() && !_C.He && !_C.K) {
      const f = Math.max(0, performance.now() - _C.Wa.t),
        u = f < _C.l2 ? 1 : Math.max(0, 1 - (f - _C.l2) / _C.eg),
        d = f < 133 ? 0.85 + (0.15 * f) / 133 : 1,
        h = 220 * d,
        y = 52 * d,
        x = { x: _C.S / 2 - h / 2, y: _C.B && _C.B.vault ? 74 : 142, w: h, h: y };
      (_C.Mf(x, u, !1),
        _C.G("DEBT REACHED!", _C.S / 2, x.y + 10, 3 * d, _C.i0, u),
        _C.G(
          _C.jl()
            ? "MORE LEVELS COMING"
            : _C.Na()
              ? _C.Ho
                ? "TAP PAY DEBT TO MOVE ON"
                : "OPEN THE RIGHT TAB TO PAY"
              : "NEED " + _C.Rt(_C.Xt().debt - _C.Q) + " FOR THE DEBT",
          _C.S / 2,
          x.y + 34 * d,
          1.5 * d,
          _C.jn,
          u,
        ));
    }
    (_C.u3(), _C.E && _C.Yw());
    {
      const f = _C.B && _C.B.vault ? J4() : 1;
      (_C.a.save(), (_C.a.globalAlpha *= f), _C.Jv(), _C.a.restore());
    }
    (_C.D6(), _C.B6(), (_C.pl = []), _C.K && !_C.He && _C.qa(), _C.ee && _C.vb(), _C.a.setTransform(1, 0, 0, 1, 0, 0));
  }

_C.xA = { x: 0, y: 0, w: 0, h: 0 };

function mR(t, e, n, l, o, i, c, s) {
    return _C.Xo(t, e, n, l, o, i, i === "none" ? "off" : c ? "primary" : "normal", { a: s });
  }

_C.he = "rgb(214,222,226)";
_C.wl = "rgb(255,150,130)";
_C.jn = _C.tt;
_C.i0 = "rgb(160,232,150)";

_C.vo = { x: 0, y: 0, w: 0, h: 0 };
_C.Vy = null;
_C.Ky = null;

function Sd(t, e) {
    return { x: Math.round((_C.S - t) / 2), y: Math.round((_C.X - e) / 2), w: t, h: e };
  }

function Mf(t, e, n) {
    (_C.fl && _C.fl.push({ f: _C.M0, t: "box", kind: "panel", x: t.x, y: t.y, w: t.w, h: t.h }),
      n !== !1 && ((_C.a.fillStyle = `rgba(0,0,0,${0.72 * e})`), _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8)),
      (_C.a.globalAlpha = e),
      (_C.a.fillStyle = "rgba(0,0,0,0.7)"),
      _C.a.fillRect(t.x + 3, t.y + 4, t.w, t.h),
      (_C.a.fillStyle = "rgb(14,16,22)"),
      _C.a.fillRect(t.x, t.y, t.w, t.h),
      (_C.a.fillStyle = "rgb(236,190,90)"),
      _C.a.fillRect(t.x, t.y, t.w, 1),
      _C.a.fillRect(t.x, t.y + t.h - 1, t.w, 1),
      _C.a.fillRect(t.x, t.y, 1, t.h),
      _C.a.fillRect(t.x + t.w - 1, t.y, 1, t.h),
      (_C.a.fillStyle = "rgba(255,255,255,0.03)"),
      _C.a.fillRect(t.x + 1, t.y + 1, t.w - 2, t.h / 2),
      (_C.a.globalAlpha = 1));
  }

function vr(t) {
    const e = _C.Xt().debt,
      n = { name: "LEVEL " + (_C.lt + 2) },
      l = [],
      o = [];
    if (t.kind === "confirm-removed-v25") {
      const i = _C.Ce[_C.lt];
      (l.push([i.reached ? "DEBT REACHED!" : "SKIP THIS LEVEL?", 3, i.reached ? _C.i0 : _C.We, 10]),
        _C.Na()
          ? (l.push(["BANK " + _C.Rt(_C.Q) + " -> " + _C.Rt(_C.Q - e), 2, _C.Go, 8]),
            l.push(["PAY THE " + _C.Rt(e) + " DEBT", 1.5, _C.he, 6]),
            l.push(["TO MOVE ON TO " + n.name, 1.5, _C.he, 6]))
          : (l.push(["BANK " + _C.Rt(_C.Q) + " DEBT " + _C.Rt(e), 2, _C.Pc, 8]),
            l.push(["NEED " + _C.Rt(e - _C.Q) + " MORE TO PAY", 1.5, _C.wl, 6])),
        i.reached || l.push(["DEBT NOT COVERED YET", 1.5, _C.wl, 6]),
        o.push(
          _C.Na() ? ["PAY " + _C.Rt(e) + " - " + n.name, "pay", "primary"] : ["NEED " + _C.Rt(e - _C.Q) + " MORE", "none", "off"],
        ),
        o.push(["KEEP PLAYING", "keep"]),
        o.push(["PLAY AGAIN", "restart", "normal"]));
    } else if (t.kind === "devmenu")
      (l.push(["DEV MODE", 3, _C.We, 6]),
        l.push(["PICK WHAT TO TEST", 1.5, _C.he, 4]),
        o.push(["BACK", "devback", "normal"]),
        o.push(["TESTING GROUND", "dmapm", "normal"]),
        o.push(["CURRENT REQUEST", "dreqm", "primary"]),
        o.push(["BOSS ARENA", "dbossm", "normal"]),
        o.push(["CURRENT BUILD", "dbuildm", "normal"]),
        o.push(["PACK LAB", "dpackm", "normal"]),
        o.push(["PACK OPENING", "dpom", "normal"]),
        o.push(["HOLO VIEWER", "hvopen", "primary"]),
        o.push(["CARD INSPECT", "ciopen", "primary"]),
        o.push(["TRADE-UP TEST", "dtutest", "primary"]),
        o.push(["TEST LEVELS 21-42", "dlvl20", "primary"]),
        o.push(["GAMBLE LAB", "dgamblem", "normal"]),
        o.push(["LEVEL DESIGNER", "dledm", "normal"]),
        o.push(["RESET EVERYTHING", "dreset", "danger"]));
    else if (t.kind === "bosslose") {
      const i = _C.ma();
      (l.push(["YOU LOST", 3, _C.wl, 8]),
        l.push([t.why === "hits" ? "THE HAND TOOK 3 HITS" : "OUT OF BALLS AND MONEY", 1.5, _C.he, 6]),
        l.push(["BANK " + _C.Rt(_C.Q), 2, _C.Go, 8]),
        l.push([_C.sp(), 1.5, _C.jn, 4]),
        l.push(["CHECKPOINT: LEVEL " + (_C.Ke + 1), 1.5, _C.he, 6]),
        o.push(i.can ? [_C.rp(i), "redo", i.free ? "gold" : "primary"] : ["NEED " + _C.vn(i.cost), "none", "off"]),
        o.push(["START OVER", "brestart", "danger"]));
    } else if (t.kind === "bossidle") {
      const i = _C.ma();
      (l.push(["OUT OF BALLS", 3, _C.wl, 8]),
        l.push(["THE BOSS KEEPS ATTACKING", 1.5, _C.he, 6]),
        l.push(["BANK " + _C.Rt(_C.Q), 2, _C.Go, 8]),
        l.push([_C.sp(), 1.5, _C.jn, 4]),
        l.push(["CHECKPOINT: LEVEL " + (_C.Ke + 1), 1.5, _C.he, 6]),
        o.push(i.can ? [_C.rp(i), "redo", i.free ? "gold" : "primary"] : ["NEED " + _C.vn(i.cost), "none", "off"]),
        o.push(["OPEN SHOP", "bshop", "normal"]),
        o.push(["START OVER", "brestart", "danger"]));
    } else if (t.kind === "bosswin")
      (l.push(["BOSS DEFEATED!", 3, _C.i0, 8]),
        l.push(["REWARD " + _C.Rt(2 * _C.Xt().debt) + " (2X THE DEBT)", 1.5, _C.Go, 6]),
        l.push(["+" + _C.vn(25) + " REWARD", 1.5, _C.Bn, 6]),
        l.push(["BANK " + _C.Rt(_C.Q), 2, _C.Go, 8]),
        l.push(["CHECKPOINT: LEVEL " + (_C.Ke + 1), 1.5, _C.he, 6]),
        o.push(["CONTINUE", "bnext", "primary"]));
    else if (t.kind === "newgame")
      (l.push(["NEW GAME?", 3, _C.We, 10]),
        l.push(["A NEW RUN STARTS AT", 1.5, _C.he, 6]),
        l.push(["CHECKPOINT: LEVEL " + (_C.Ke + 1), 1.5, _C.jn, 6]),
        l.push(["WITH $" + _C.Mu + " AND 3 REDOS.", 1.5, _C.he, 6]),
        l.push(["YOUR CHECKPOINT STAYS.", 1.5, _C.he, 6]),
        o.push(["NEW GAME", "yes", "danger"]),
        o.push(["CANCEL", "no", "normal"]));
    else if (t.kind === "restart") {
      const i = _C.ma(),
        c = _C.lt + 1,
        s = _C.Ke + 1;
      (l.push(["REDO OR RESTART?", 3, _C.We, 8]),
        l.push(["REDO LEVEL " + c, 2, _C.jn, 4]),
        l.push(["BALLS AND MONEY GO BACK", 1.5, _C.he, 4]),
        l.push(["TO HOW THEY WERE WHEN", 1.5, _C.he, 4]),
        l.push(["YOU ENTERED THIS LEVEL.", 1.5, _C.he, 6]),
        i.free
          ? l.push(["FREE REDOS " + i.left + " / " + i.max, 1.5, _C.jn, 6])
          : i.can
            ? l.push(["COSTS $" + i.cost + " WORTH", 1.5, _C.jn, 6])
            : l.push(["NOT ENOUGH WORTH", 1.5, _C.wl, 6]),
        l.push(["RESTART FROM CHECKPOINT", 2, _C.jn, 4]),
        l.push(["GO BACK TO LEVEL " + s + ".", 1.5, _C.he, 6]));
      const f = i.free ? "REDO LEVEL " + c : i.can ? "REDO LEVEL " + c + " " + _C.vn(i.cost) : "NOT ENOUGH WORTH";
      (o.push([f, i.can ? "redoyes" : "none", i.can ? (i.free ? "primary" : "gold") : "off"]),
        o.push(["RESTART FROM CHECKPOINT", "checkyes", "danger"]),
        o.push(["CANCEL", "no", "normal"]));
    } else if (t.kind === "music") {
      const i = Math.round(_C.Ot.music * 100);
      (l.push(["MUSIC", 3, _C.We, 8]),
        l.push(["EVERY LEVEL HAS ITS OWN TRACK", 1.5, _C.he, 6]),
        l.push([_C.Ot.musicMute ? "MUTED" : "VOLUME " + i + "%", 2, _C.Ot.musicMute ? _C.wl : _C.jn, 6]),
        o.push(["VOLUME +", _C.Ot.music < 1 ? "mvup" : "none", _C.Ot.music < 1 ? "primary" : "off"]),
        o.push(["VOLUME -", _C.Ot.music > 0 ? "mvdn" : "none", _C.Ot.music > 0 ? "normal" : "off"]),
        o.push([_C.Ot.musicMute ? "UNMUTE MUSIC" : "MUTE MUSIC", "mmute", _C.Ot.musicMute ? "gold" : "danger"]),
        o.push(["BACK", "mback", "normal"]));
    } else if (t.kind === "backmenu")
      (l.push(["BACK TO MENU?", 3, _C.We, 8]),
        l.push(["YOUR WORTH AND THIS RUN", 1.5, _C.he, 6]),
        l.push(["STAY WHERE THEY ARE.", 1.5, _C.he, 6]),
        o.push(["BACK TO MENU", "backyes", "primary"]),
        o.push(["CANCEL", "cancel", "normal"]));
    else if (t.kind === "homePause")
      (l.push(["PAUSED", 3, _C.We, 8]),
        l.push(["YOUR RUN STAYS WHERE IT IS.", 1.5, _C.he, 6]),
        o.push(["RESUME", "resume", "primary"]),
        o.push(["GO HOME", "gohome", "normal"]));
    else if (t.kind === "resetall")
      (l.push(["RESET EVERYTHING?", 3, _C.We, 8]),
        l.push(["THIS WIPES YOUR WORTH, CARDS,", 1.5, _C.he, 4]),
        l.push(["ALBUMS, CHECKPOINT, REDOS", 1.5, _C.he, 4]),
        l.push(["AND SETTINGS ON THIS BUILD.", 1.5, _C.he, 6]),
        l.push(["YOU START OVER AS A NEW PLAYER.", 1.5, _C.he, 6]),
        o.push(["RESET EVERYTHING", "resetyes", "danger"]),
        o.push(["CANCEL", "cancel", "normal"]));
    else if (t.kind === "nopower")
      (l.push(["NO POWER", 3, _C.wl, 8]),
        l.push(["THE ELECTRIC BILL IS OVERDUE.", 1.5, _C.he, 6]),
        l.push(["PAY IT ON THE CALENDAR", 1.5, _C.he, 4]),
        l.push(["TO TURN THE LIGHTS BACK ON.", 1.5, _C.he, 6]),
        o.push(["OK", "cancel", "primary"]));
    else if (t.kind === "bills") {
      const i = _C.X2(t.iso || _C.we(_C.xo()));
      if ((l.push([i.title, 3, _C.We, 8]), !i.items.length)) l.push(["NO BILL ON THIS DATE", 2, _C.he, 8]);
      else
        for (const c of i.items)
          (l.push([c.label, 2, c.paid ? _C.i0 : _C.jn, c.paid ? 6 : 4]),
            c.kind === "rent" && c.early && !c.paid && l.push(["10% OFF", 1.5, _C.he, 4]),
            c.paid || l.push([_C.vn(c.price), 2, _C.Bn, 6]));
      t.warn && t.warn !== "PAID" && l.push([t.warn, 2, _C.wl, 6]);
      for (const c of i.items)
        c.paid ||
          (c.kind === "rent" && o.push(["PAY RENT", "payrent", _C.ht >= c.price ? "gold" : "off"]),
          c.kind === "elec" && o.push(["PAY ELECTRIC", "payelec", _C.ht >= c.price ? "gold" : "off"]));
      o.push(["CANCEL", "cancel", "normal"]);
    } else if (t.kind === "furnshop") {
      (l.push(["FURNITURE SHOP", 3, _C.We, 8]), l.push(["TEST MENU", 1.5, _C.he, 6]));
      for (const i of _C.Xm)
        (l.push([i.name, 2, _C.jn, 2, { act: "furn-" + i.id }]), l.push([_C.vn(i.price), 2, _C.Bn, 6, { act: "furn-" + i.id }]));
      (t.warn && l.push([t.warn, 2, t.warn === "COMING SOON" ? _C.jn : _C.wl, 6]), o.push(["CLOSE", "cancel", "primary"]));
    } else
      t.kind === "coming" &&
        (l.push([t.title || "APP", 3, _C.We, 8]),
        l.push(["COMING SOON", 2, _C.jn, 8]),
        o.push(["CLOSE", "cancel", "primary"]));
    return { L: l, Bt: o };
  }

function qa() {
    const t = _C.K,
      e = 1,
      n = 236,
      { L: l, Bt: o } = _C.vr(t),
      i = t.kind === "bosslose" || t.kind === "bossidle" || t.kind === "restart",
      c = t.kind === "devmenu" || t.kind === "furnshop",
      s = c ? 26 : 36,
      f = t.kind === "devmenu" ? 29.5 : c ? 32 : 46;
    let u = 18;
    for (const g of l) u += 5 * g[1] + g[3];
    u += 8 + (i ? 22 : 0) + o.length * f + (o.some((g) => g[1] === "keep") && !_C.s1() ? 16 : 0) + 8;
    const d = _C.Sd(264, u),
      h = d.x + 14;
    ((_C.vo = d), _C.Mf(d, e));
    let y = d.y + 16,
      x = 0;
    for (const g of l) {
      const b = y;
      (_C.G(g[0], _C.S / 2, y, g[1], g[2], 1, void 0, d.w - 20),
        (y += 5 * g[1] + g[3]),
        x++,
        g[1] >= 3 &&
          (x === l.length || l[x][1] < 3) &&
          ((_C.a.fillStyle = "rgba(236,190,90,0.4)"), _C.a.fillRect(d.x + 14, y - g[3] + 1, d.w - 28, 1)),
        g[4] && g[4].act && _C.pl.push({ x: d.x + 10, y: b - 2, w: d.w - 20, h: y - b + 2, act: g[4].act, lab: g[0] }));
    }
    ((y += 8), i && (_C.Og(_C.S / 2, y, 2, 1), (y += 22)));
    for (const g of o) {
      if (g[1] === "keep") {
        (gA(d, y - d.y, !1), (y += 46 + (_C.s1() ? 0 : 16)));
        continue;
      }
      const b = _C.Xo(h, y, n, s, g[0], g[1], g[2], { s: g[0].length > 16 ? 1.75 : 2 });
      (_C.pl.push(b),
        g[1] === "music" && _C.c6(h + 12, y + s / 2, _C.tt),
        t.kind === "devmenu" && g[1] === "devback" && ((_C.w.back = b), (_C.w.playBack = b)),
        (y += f));
    }
  }

function gA(t, e, n) {
    if (_C.s1()) {
      _C.pl.push(_C.Xo(t.x + 14, t.y + e, 236, 36, "KEEP PLAYING", "stay", n ? "primary" : "normal"));
      return;
    }
    (_C.pl.push(_C.Xo(t.x + 14, t.y + e, 236, 36, "KEEP PLAYING", "none", "off")),
      _C.G("NO BALLS OR MONEY", _C.S / 2, t.y + e + 41, 1.5, _C.wl, 1));
  }

function Z1(t, e) {
    for (const n of t) if (e.x >= n.x && e.x <= n.x + n.w && e.y >= n.y && e.y <= n.y + n.h) return n;
    return null;
  }

const bR = { y: 460, w: 40, h: 46, gap: 3, max: 212 };
_C.Za = { x: 46, y: 3, w: 196, h: 38 };
const E4 = 3e3;

_C.Af = 0;
let P4 = null;
let O4 = null;

function mA(t) {
    const e = performance.now();
    (_C.Q !== P4 || t !== O4) && ((P4 = _C.Q), (O4 = t), (_C.Af = e));
    const n = e - _C.Af;
    return n < E4 ? 1 : Math.max(0.25, 1 - ((n - E4) / 400) * 0.75);
  }

function bA(t) {
    return !_C.Ao && !(_C.E && _C.E.intro) && t.y >= 0 && t.y <= _C.Za.y + _C.Za.h + 3 && t.x >= _C.Za.x - 3 && t.x <= _C.Za.x + _C.Za.w + 3;
  }

function wA() {
    const t = _C.B && _C.B.dev ? "DEV" : String(_C.lt + 1);
    (_C.a.save(), (_C.a.textAlign = "center"), (_C.a.textBaseline = "alphabetic"));
    const e = _C.C4,
      n = typeof _C.Ji == "number" && _C.Ji >= 5,
      l = n ? "rgba(16,34,72,0.50)" : "rgba(150,232,255,0.38)",
      o = n ? "rgba(255,255,255,0.30)" : "rgba(0,0,10,0.55)",
      i = "LEVEL";
    ((_C.a.font = "8px " + _C.yh),
      (_C.a.fillStyle = o),
      _C.a.fillText(i, _C.S / 2 + 1, 55 + e),
      (_C.a.fillStyle = l),
      _C.a.fillText(i, _C.S / 2, 54 + e),
      (_C.a.font = "48px " + _C.Fr),
      (_C.a.fillStyle = o),
      _C.a.fillText(t, _C.S / 2 + 2, 110 + e),
      (_C.a.fillStyle = l),
      _C.a.fillText(t, _C.S / 2, 108 + e),
      _C.B &&
        _C.B.vault &&
        ((_C.a.font = "12px " + _C.Fr), (_C.a.fillStyle = "rgba(246,206,76,0.26)"), _C.a.fillText("COLOR VAULT", _C.S / 2, 38 + e)),
      _C.a.restore());
  }

_C.C4 = 114;
const oc = { w: 44, h: 46, y: 460 };

function Uy() {
    return { x: Math.round(_C.S / 2 - oc.w / 2), y: oc.y, w: oc.w, h: oc.h };
  }

function wR() {
    return { n: 1, w: oc.w, gap: 0, y: oc.y, h: oc.h };
  }

function F4(t) {
    return Uy();
  }

function I4(t, e, n, l) {
    (_C.a.save(),
      _C.a.translate(t, e),
      _C.a.rotate(n || 0),
      (_C.a.fillStyle = "rgb(70,74,80)"),
      _C.a.fillRect(-12 * l, -2 * l + 1, 24 * l, 4 * l),
      (_C.a.fillStyle = "rgb(190,198,206)"),
      _C.a.fillRect(-12 * l, -2 * l, 24 * l, 4 * l),
      (_C.a.fillStyle = "rgb(240,242,245)"),
      _C.a.fillRect(-12 * l, -2 * l, 24 * l, 1),
      _C.a.restore());
  }

function L4(t) {
    if (_C.Ao || _C.He) return -1;
    const e = Uy();
    return t.x >= e.x - 3 && t.x <= e.x + e.w + 3 && t.y >= e.y - 4 && t.y <= e.y + e.h + 5 ? 0 : -1;
  }

function D4(t, e, n, l) {
    ((_C.a.globalAlpha = l),
      t === "ball" || t === "heavy" || t === "feather" || t === "gold"
        ? t === "gold"
          ? (_C.a.save(),
            _C.a.drawImage(_C.j.ball, e - 9, n, 18, 18),
            (_C.a.globalCompositeOperation = "source-atop"),
            (_C.a.fillStyle = "rgba(236,190,70,0.55)"),
            _C.a.fillRect(e - 9, n, 18, 18),
            _C.a.restore())
          : _C.a.drawImage(t === "ball" ? _C.j.ball : t === "heavy" ? _C.fe.heavy : _C.fe.feather, e - 9, n, 18, 18)
        : t === "barH" || t === "barT"
          ? I4(e, n + 13, t === "barT" ? 0.56 : 0, 0.85)
          : _C.q1(_C.a, t, e, n + 9, 0, t === "grenade" ? (_C.Zo ? 0.17 : 0.27) : 0.5),
      (_C.a.globalAlpha = 1));
  }

function vA() {
    const t = _C.ae,
      e = Uy(),
      n = _C.ya(t),
      l = n > 0,
      o = _C.$c(e.x, e.y, e.w, e.h, 3) || _C.En ? 2 : 0,
      i = H4();
    (o || ((_C.a.fillStyle = "rgba(0,0,0,0.6)"), _C.a.fillRect(e.x, e.y + 2, e.w, e.h)),
      (_C.a.fillStyle = l ? "rgba(40,32,14,0.95)" : "rgba(8,9,13,0.92)"),
      _C.a.fillRect(e.x, e.y + o, e.w, e.h),
      (_C.a.fillStyle = l ? "rgba(255,214,120,0.08)" : "rgba(255,255,255,0.035)"),
      _C.a.fillRect(e.x + 1, e.y + o + 1, e.w - 2, e.h / 2 - 1),
      (_C.a.fillStyle = "rgba(0,0,0,0.3)"),
      _C.a.fillRect(e.x + 1, e.y + o + e.h - 4, e.w - 2, 3),
      l && ((_C.a.fillStyle = "rgba(255,214,120,0.15)"), _C.a.fillRect(e.x - 1.5, e.y + o - 1.5, e.w + 3, e.h + 3)),
      (_C.a.fillStyle = l ? "rgb(236,190,90)" : "rgba(238,230,216,0.35)"));
    const c = l ? 1.5 : 1;
    if (
      (_C.a.fillRect(e.x, e.y + o, e.w, c),
      _C.a.fillRect(e.x, e.y + o + e.h - c, e.w, c),
      _C.a.fillRect(e.x, e.y + o, c, e.h),
      _C.a.fillRect(e.x + e.w - c, e.y + o, c, e.h),
      D4(t, e.x + e.w / 2, e.y + o + 6, l ? 1 : 0.3),
      _C.v126BallFont("X" + n, e.x + e.w / 2, e.y + o + e.h - 13, l ? "rgb(150,240,255)" : "rgb(130,140,145)", e.w - 6),
      i.length > 1)
    ) {
      _C.a.fillStyle = _C.tt;
      const s = e.x + e.w - 7,
        f = e.y + o + 4;
      (_C.a.fillRect(s - 1, f, 2, 1), _C.a.fillRect(s - 2, f + 1, 4, 1));
    }
    _C.w.hotSlot = { ...e, item: t, n, owned: i };
  }

_C.En = null;

const Sn = { cols: 3, tw: 50, th: 44, lab: 11, gap: 6, pad: 10, rowsVis: 2 },
    kA = {
      ball: "BALL",
      heavy: "HEAVY",
      feather: "FEATHER",
      gold: "GOLD",
      grenade: "GRENADE",
      acid: "ACID",
      barH: "H BAR",
      barT: "TILT BAR",
    };

function H4() {
    return _C.pi.filter((t) => _C.ya(t) > 0);
  }

function SA(t) {
    return kA[t] || (_C.Pr.find((e) => e.id === t) || {}).name || t.toUpperCase();
  }

function Md() {
    const t = H4(),
      e = Math.max(1, Math.ceil(t.length / Sn.cols)),
      n = Sn.th + Sn.lab + Sn.gap,
      l = Math.min(e, Sn.rowsVis),
      o = Sn.cols * Sn.tw + (Sn.cols - 1) * Sn.gap + Sn.pad * 2,
      i = l * n - Sn.gap,
      c = 26 + i + 22,
      s = Math.round(_C.S / 2 - o / 2),
      f = Math.round(_C.X / 2 - c / 2 - 10);
    return {
      x: s,
      y: f,
      w: o,
      h: c,
      viewY: f + 26,
      viewH: i,
      rh: n,
      rows: e,
      vis: l,
      maxScroll: Math.max(0, e * n - Sn.gap - i),
      items: t,
    };
  }

function MA() {
    (typeof _C.P0 == "function" && _C.P0(),
      (_C.En = { scroll: 0, f: _C.O }),
      (_C.Cn = null),
      _C.U("tink", 0.5),
      (_C.R.picker = _C.R.picker || []).push("open"));
  }

function Ad() {
    ((_C.En = null), (_C.Cn = null));
  }

function AA(t) {
    const e = [],
      n = t.items.length;
    return (
      t.items.forEach((l, o) => {
        const i = o % Sn.cols,
          c = (o / Sn.cols) | 0,
          s = Math.min(Sn.cols, n - c * Sn.cols),
          f = ((Sn.cols - s) * (Sn.tw + Sn.gap)) / 2;
        e.push({
          k: l,
          x: Math.round(t.x + Sn.pad + f + i * (Sn.tw + Sn.gap)),
          y: t.viewY + c * t.rh - Math.round(_C.En.scroll),
          w: Sn.tw,
          h: Sn.th,
        });
      }),
      e
    );
  }

function TA() {
    const t = Md();
    ((_C.En.scroll = _C.at(_C.En.scroll, 0, t.maxScroll)),
      (_C.a.fillStyle = "rgba(0,0,0,0.45)"),
      _C.a.fillRect(0, 0, _C.S, _C.X),
      (_C.a.fillStyle = "rgb(6,9,16)"),
      _C.a.fillRect(t.x, t.y, t.w, t.h),
      (_C.a.fillStyle = "rgba(127,227,255,0.8)"),
      _C.a.fillRect(t.x, t.y, t.w, 1),
      _C.a.fillRect(t.x, t.y + t.h - 1, t.w, 1),
      _C.a.fillRect(t.x, t.y, 1, t.h),
      _C.a.fillRect(t.x + t.w - 1, t.y, 1, t.h),
      _C.G("ITEMS", _C.S / 2, t.y + 8, 2, _C.tt, 1, "T"));
    const e = AA(t);
    ((_C.w.pickTiles = []), _C.a.save(), _C.a.beginPath(), _C.a.rect(t.x + 1, t.viewY - 2, t.w - 2, t.viewH + 4), _C.a.clip());
    for (const n of e) {
      if (n.y + n.h + Sn.lab < t.viewY - 2 || n.y > t.viewY + t.viewH + 2) continue;
      const l = n.k === _C.ae,
        o = _C.ya(n.k);
      ((_C.a.fillStyle = l ? "rgba(40,32,14,0.95)" : "rgba(14,16,22,0.95)"),
        _C.a.fillRect(n.x, n.y, n.w, n.h),
        (_C.a.fillStyle = l ? "rgb(236,190,90)" : "rgba(127,227,255,0.35)"));
      const i = l ? 1.5 : 1;
      (_C.a.fillRect(n.x, n.y, n.w, i),
        _C.a.fillRect(n.x, n.y + n.h - i, n.w, i),
        _C.a.fillRect(n.x, n.y, i, n.h),
        _C.a.fillRect(n.x + n.w - i, n.y, i, n.h),
        D4(n.k, n.x + n.w / 2, n.y + 5, 1),
        _C.G("X" + o, n.x + n.w / 2, n.y + n.h - 12, 1.5, l ? "rgb(255,226,140)" : _C.tt, 1, "T", n.w - 4),
        _C.G(SA(n.k), n.x + n.w / 2, n.y + n.h + 3, 1, l ? "rgb(255,226,140)" : _C.tt, 1, "S", n.w + Sn.gap - 1));
      const c = Math.max(n.y, t.viewY),
        s = Math.min(n.y + n.h + Sn.lab, t.viewY + t.viewH);
      s > c && _C.w.pickTiles.push({ k: n.k, x: n.x, y: c, w: n.w, h: s - c, sel: l });
    }
    if ((_C.a.restore(), t.maxScroll > 0)) {
      const n = t.viewH,
        l = Math.max(12, (n * t.viewH) / (t.viewH + t.maxScroll)),
        o = t.viewY + (n - l) * (_C.En.scroll / t.maxScroll);
      ((_C.a.fillStyle = "rgba(127,227,255,0.18)"),
        _C.a.fillRect(t.x + t.w - 5, t.viewY, 2, n),
        (_C.a.fillStyle = "rgba(127,227,255,0.8)"),
        _C.a.fillRect(t.x + t.w - 5, o, 2, l));
    }
    (_C.G(
      t.items.length > 1
        ? t.maxScroll > 0 && _C.En.scroll < t.maxScroll - 1
          ? "SWIPE UP FOR MORE"
          : "TAP AN ITEM TO EQUIP"
        : "BUY ITEMS IN THE SHOP",
      _C.S / 2,
      t.y + t.h - 14,
      1,
      _C.tt,
      1,
      "S",
      t.w - 8,
    ),
      (_C.w.picker = {
        x: t.x,
        y: t.y,
        w: t.w,
        h: t.h,
        viewY: t.viewY,
        viewH: t.viewH,
        scroll: _C.En.scroll,
        maxScroll: t.maxScroll,
        items: t.items,
        cols: Sn.cols,
      }));
  }

function RA(t) {
    const e = Md();
    if (!(t.x >= e.x && t.x <= e.x + e.w && t.y >= e.y && t.y <= e.y + e.h)) {
      Ad();
      return;
    }
    for (const n of _C.w.pickTiles || [])
      if (t.x >= n.x && t.x <= n.x + n.w && t.y >= n.y && t.y <= n.y + n.h) {
        (_C.c1(n.k), Ad(), (_C.R.picker = _C.R.picker || []).push("equip:" + n.k));
        return;
      }
  }

function EA() {
    const t = _C.h2;
    ((_C.Lr = []),
      _C.Mf(t, 1),
      _C.G("SHOP", _C.S / 2, t.y + 12, 3, _C.We, 1),
      _C.G("BANK " + _C.Rt(_C.Q), _C.S / 2, t.y + 36, 2, _C.Go, 1),
      _C.G("GAME PAUSED", _C.S / 2, t.y + 54, 1.5, _C.he, 1),
      _C.Pr.forEach((e, n) => {
        const l = t.y + 54 + n * 40,
          o = e.id === "laser",
          i = o ? (_C.Qn ? 0 : 1) : _C.si[e.id],
          c = i > 0 && _C.Q >= e.price;
        ((_C.a.fillStyle = o ? "rgb(40,30,36)" : "rgb(30,34,42)"),
          _C.a.fillRect(t.x + 6, l, t.w - 12, 38),
          (_C.a.fillStyle = o ? "rgb(92,56,62)" : "rgb(54,60,70)"),
          _C.a.fillRect(t.x + 6, l, t.w - 12, 1),
          o
            ? _C.K6(t.x + 25, l + 8, 1.1)
            : e.id === "gold"
              ? (_C.a.drawImage(_C.j.ball, t.x + 12, l + 6, 24, 24),
                (_C.a.fillStyle = "rgba(236,190,70,0.45)"),
                _C.a.fillRect(t.x + 12, l + 6, 24, 24))
              : e.id === "barH" || e.id === "barT"
                ? I4(t.x + 24, l + 18, e.id === "barT" ? 0.56 : 0, 1.1)
                : e.id === "ball" || e.id === "heavy" || e.id === "feather"
                  ? _C.a.drawImage(
                      e.id === "ball" ? _C.j.ball : e.id === "heavy" ? _C.fe.heavy : _C.fe.feather,
                      t.x + 12,
                      l + 6,
                      24,
                      24,
                    )
                  : _C.q1(_C.a, e.id, t.x + 25, l + 18, 0, e.id === "grenade" ? (_C.Zo ? 0.25 : 0.4) : 0.55));
        const s = t.x + 46;
        (_C.an(e.name, s, l + 2, 1.75, _C.We, 1),
          _C.an("CLICK HERE", s, l + 13, 1.25, _C.tt, 1),
          _C.an(
            _C.Rt(e.price) + " " + (o ? (_C.Qn ? "OWNED" : "ONE-TIME") : "LEFT " + i + "/" + e.stock),
            s,
            l + 24,
            1.25,
            o ? (_C.Qn ? "rgb(150,230,120)" : _C.he) : i ? _C.Go : _C.wl,
            1,
          ));
        const f = 70,
          u = t.x + t.w - f - 10,
          d = l + 8,
          h = o && _C.Qn ? "OWNED" : i <= 0 ? "SOLD OUT" : _C.Q < e.price ? "NEED " + _C.Rt(e.price - _C.Q) : "BUY",
          y = _C.Xo(u, d, f, 26, h, "buy", c ? "gold" : "off", { s: h === "BUY" ? 2 : 1.5, pad: 4 });
        ((y.id = e.id),
          (y.can = c),
          _C.Lr.push(y),
          _C.Lr.push({ x: t.x + 6, y: l, w: Math.max(8, y.x - (t.x + 6)), h: 38, act: "info", id: e.id }),
          _C.Dr &&
            _C.Dr.id === e.id &&
            _C.O - _C.Dr.f < 9999 &&
            _C.G(_C.Dr.txt, u + f / 2, l + 6, 1.5, _C.Dr.ok ? "rgb(150,230,120)" : "rgb(230,130,110)", 1));
      }),
      _C.Lr.push(_C.Xo(_C.S / 2 - 22, t.y + t.h - 48, 44, 36, "X", "close", "normal", { s: 2 })),
      _C.Jl && PA());
  }

function PA() {
    const t = _C.Jl;
    if (!t) return;
    const e = 1.5,
      n = 220,
      l = (t.desc || "").split(" ");
    let o = "",
      i = [];
    for (const f of l) {
      const u = o ? o + " " + f : f;
      _C.wt(u, e) > n && o ? (i.push(o), (o = f)) : (o = u);
    }
    o && i.push(o);
    const c = 62 + i.length * 16,
      s = _C.Sd(236, c);
    ((_C.Ky = s),
      (_C.a.fillStyle = "rgba(0,0,0,0.45)"),
      _C.a.fillRect(0, 0, _C.S, _C.X),
      _C.Mf(s, 1),
      _C.G(t.name, _C.S / 2, s.y + 10, 2, _C.We, 1),
      i.forEach((f, u) => _C.G(f, _C.S / 2, s.y + 34 + u * 16, e, "rgb(230,230,220)", 1)),
      _C.G("TAP TO CLOSE", _C.S / 2, s.y + s.h - 16, 1.5, _C.he, 1));
  }

_C.al = { left: !1, right: !1, up: !1, down: !1 };

function Xy() {
    (_C.le(), (_C.Hu = !0));
  }

(addEventListener("keydown", (t) => {
    if (_C.vl || (_C.L && !(typeof _C.ba == "function" && _C.ba()))) return;
    if (_C.L && typeof _C.ba == "function" && _C.ba()) {
      Xy();
      const n = t.key;
      n === "ArrowLeft" || n === "a" || n === "A"
        ? (_C.al.left = !0)
        : n === "ArrowRight" || n === "d" || n === "D"
          ? (_C.al.right = !0)
          : n === " " || n === "Enter"
            ? (_C.P1(), t.preventDefault())
            : n === "Escape" && (_C.L === "row" ? _C.rm() : _C.P2(), t.preventDefault());
      return;
    }
    const e = t.key;
    if ((Xy(), _C.P0())) {
      t.preventDefault();
      return;
    }
    if (_C.K) {
      (e === "Escape"
        ? _C.ta(_C.K.kind === "restart" || _C.K.kind === "newgame" ? "no" : "cancel")
        : e === "Enter" && _C.K.kind !== "restart" && _C.K.kind !== "newgame" && _C.Na() && _C.ta("pay"),
        t.preventDefault());
      return;
    }
    if (_C.En && e === "Escape") {
      Ad();
      return;
    }
    if (_C.He) {
      if (e === "Escape" && _C.Jl) {
        _C.Jl = null;
        return;
      }
      (e === "Escape" || e === "b" || e === "B") && _C.u1();
      return;
    }
    if (e === "b" || e === "B") {
      _C.Ws();
      return;
    }
    if (e >= "1" && e <= String(_C.pi.length) && e.length === 1) {
      _C.c1(_C.pi[+e - 1]);
      return;
    }
    if (e === "q" || e === "Q") {
      _C.ng(-1);
      return;
    }
    if (e === "e" || e === "E") {
      _C.ng(1);
      return;
    }
    e === "ArrowLeft" || e === "a" || e === "A"
      ? (_C.al.left = !0)
      : e === "ArrowRight" || e === "d" || e === "D"
        ? (_C.al.right = !0)
        : e === "ArrowUp" || e === "w" || e === "W"
          ? ((_C.al.up = !0), t.preventDefault())
          : e === "ArrowDown" || e === "s" || e === "S"
            ? ((_C.al.down = !0), t.preventDefault())
            : e === " " || e === "Enter"
              ? (_C.E && _C.E.intro ? (_C.sa(), t.preventDefault()) : _C.yt === "aim" ? zy("key") : _C.gn && !_C.K && _C.Vr(),
                t.preventDefault())
              : (e === "r" || e === "R") && (_C.gn ? _C.Vr() : _C.m2());
  }),
    addEventListener("keyup", (t) => {
      const e = t.key;
      e === "ArrowLeft" || e === "a" || e === "A"
        ? (_C.al.left = !1)
        : e === "ArrowRight" || e === "d" || e === "D"
          ? (_C.al.right = !1)
          : e === "ArrowUp" || e === "w" || e === "W"
            ? (_C.al.up = !1)
            : (e === "ArrowDown" || e === "s" || e === "S") && (_C.al.down = !1);
    }));

function lc(t) {
    const e = _C.It.getBoundingClientRect();
    return { x: ((t.clientX - e.left) / e.width) * _C.S, y: ((t.clientY - e.top) / e.height) * _C.X };
  }

function OA(t) {
    const e = 0 - _C.vt;
    return t.x > _C.et.x - 48 && t.x < _C.et.x + 42 && t.y > e - 10 && t.y < e + 130;
  }

function CA(t) {
    return _C.yt === "aim" && Math.hypot(t.x - _C.et.x, t.y - (_C.Re - _C.vt)) < 22;
  }

function FA(t) {
    return !_C.Ao && !_C.Sa && t.x >= _C.Be.x - 2 && t.x <= _C.Be.x + _C.Be.w + 2 && t.y >= _C.Be.y - 2 && t.y <= _C.Be.y + _C.Be.h + 2;
  }

_C.nt = null;

(_C.It.addEventListener("pointerdown", (t) => {
    if (window.REAL_APT && REAL_APT.pcCloseGuardSwallow && REAL_APT.pcCloseGuardSwallow()) {
      _C.nt = null;
      t.preventDefault();
      return;
    }
    if ((Xy(), _C.ee && !_C.Ae && performance.now() - _C.ee.t0 > 80)) _C.ad();
    if (_C.ee || _C.Ae) {
      t.preventDefault();
      return;
    }
    const e = _C.lc(t);
    if (_C.K) {
      ((_C.nt = { id: t.pointerId, ui: !0, g: e, sx: t.clientX, sy: t.clientY, t: performance.now(), moved: 0 }),
        (_C.Cn = null),
        t.preventDefault());
      return;
    }
    if (_C.L === "main" && _C.IM(t, e)) {
      t.preventDefault();
      return;
    }
    if (
      _C.L === "roulette" &&
      _C.P &&
      !_C.rr() &&
      typeof _C.ja == "function" &&
      _C.ja() &&
      (_C.tl.set(t.pointerId, { x: e.x, y: e.y, id: t.pointerId }), _C.tl.size >= 2)
    ) {
      (_C.Nm(), _C.nt && ((_C.nt.pinch = !0), (_C.nt.skipTap = !0)), t.preventDefault());
      return;
    }
    if (!_C.L && _C.oh(e)) {
      ((_C.nt = { id: t.pointerId, homeBtn: !0, g: e, sx: t.clientX, sy: t.clientY, t: performance.now(), moved: 0 }),
        (_C.Cn = null),
        t.preventDefault());
      return;
    }
    if (_C.L) {
      if (typeof _C.E2 == "function" && _C.E2() && typeof _C.C1 == "function" && !_C.C1(e)) {
        ((_C.nt = {
          id: t.pointerId,
          row: !0,
          g: e,
          sx: t.clientX,
          sy: t.clientY,
          t: performance.now(),
          hx: _C.et ? _C.et.tx : e.x,
          moved: 0,
        }),
          t.preventDefault());
        return;
      }
      const n = _C.L === "roulette" && _C.P && _C.P.phase === "bet" && typeof _C.pm == "function" ? _C.pm(e, t.pointerId) : null;
      if (
        ((_C.nt = {
          id: t.pointerId,
          menu: !0,
          rou: !!n,
          chipKey: n && n.chipKey,
          g: e,
          gLast: e,
          sx: t.clientX,
          sy: t.clientY,
          t: performance.now(),
          moved: 0,
          movedWorld: 0,
          skipTap: !1,
        }),
        _C.L === "roulette")
      )
        try {
          _C.It.setPointerCapture(t.pointerId);
        } catch {}
      t.preventDefault();
      return;
    }
    if (_C.E && _C.E.intro) {
      ((_C.nt = { id: t.pointerId, skip: !0, g: e, sx: t.clientX, sy: t.clientY, t: performance.now(), moved: 0 }),
        t.preventDefault());
      return;
    }
    if (((_C.Yi = { x: e.x, y: e.y }), _C.En && !_C.K && !_C.He)) {
      ((_C.nt = {
        id: t.pointerId,
        pick: !0,
        g: e,
        sx: t.clientX,
        sy: t.clientY,
        t: performance.now(),
        moved: 0,
        s0: _C.En.scroll,
      }),
        (_C.Cn = null),
        t.preventDefault());
      return;
    }
    if (!_C.K && !_C.He && _C.A4(e)) {
      ((_C.nt = { id: t.pointerId, mm: !0, g: e, sx: t.clientX, sy: t.clientY, t: performance.now(), moved: 0 }),
        (_C.Cn = null));
      try {
        _C.It.setPointerCapture(t.pointerId);
      } catch {}
      t.preventDefault();
      return;
    }
    {
      const n = L4(e);
      if (n >= 0) {
        ((_C.nt = { id: t.pointerId, hot: n, g: e, sx: t.clientX, sy: t.clientY, t: performance.now(), moved: 0 }),
          (_C.Cn = null),
          t.preventDefault());
        return;
      }
    }
    if (!_C.K) {
      const n = _C.mg(e);
      if (n) {
        ((_C.nt = { id: t.pointerId, side: n.act, g: e, sx: t.clientX, sy: t.clientY, t: performance.now(), moved: 0 }),
          (_C.Cn = null),
          t.preventDefault());
        return;
      }
    }
    if (_C.K) {
      ((_C.nt = { id: t.pointerId, ui: !0, g: e, sx: t.clientX, sy: t.clientY, t: performance.now(), moved: 0 }),
        (_C.Cn = null),
        t.preventDefault());
      return;
    }
    if (_C.He) {
      ((_C.nt = { id: t.pointerId, shop: !0, g: e, sx: t.clientX, sy: t.clientY, t: performance.now(), moved: 0 }),
        t.preventDefault());
      return;
    }
    ((_C.nt = {
      id: t.pointerId,
      sx: t.clientX,
      sy: t.clientY,
      g: e,
      t: performance.now(),
      hx: _C.et.tx,
      cam: _C.vt,
      type: t.pointerType,
      moved: 0,
      mode: null,
      hand: OA(e),
      ball: CA(e),
      map: FA(e),
      hz: bA(e),
      ly: e.y,
      lt: performance.now(),
      vy: 0,
    }),
      (_C.Vo = 0));
    try {
      _C.It.setPointerCapture(t.pointerId);
    } catch {}
    t.preventDefault();
  }),
    _C.It.addEventListener("pointermove", (t) => {
      if (_C.nt && _C.nt.cat && _C.nt.id === t.pointerId) {
        (_C.LM(t), t.preventDefault());
        return;
      }
      if (_C.tl && _C.tl.has(t.pointerId)) {
        const n = _C.lc(t),
          l = _C.tl.get(t.pointerId);
        if (((l.x = n.x), (l.y = n.y), _C.tl.size >= 2)) {
          (_C.za || _C.Nm(), _C.dS(), t.preventDefault());
          return;
        }
      }
      if (_C.nt && _C.nt.pick && _C.nt.id === t.pointerId) {
        const n = _C.lc(t);
        if (((_C.nt.moved = Math.max(_C.nt.moved, Math.hypot(t.clientX - _C.nt.sx, t.clientY - _C.nt.sy))), _C.En)) {
          const l = Md();
          _C.En.scroll = _C.at(_C.nt.s0 - (n.y - _C.nt.g.y), 0, l.maxScroll);
        }
        t.preventDefault();
        return;
      }
      if (!_C.nt || _C.nt.id !== t.pointerId || _C.nt.shop || _C.nt.hot != null || _C.nt.mm || _C.nt.skip || (_C.E && _C.E.intro)) return;
      if (_C.nt.side) {
        ((_C.nt.moved = Math.max(_C.nt.moved, Math.hypot(t.clientX - _C.nt.sx, t.clientY - _C.nt.sy))), t.preventDefault());
        return;
      }
      const e = _C.lc(t);
      if (_C.nt.menu) {
        _C.nt.moved = Math.max(_C.nt.moved, Math.hypot(t.clientX - _C.nt.sx, t.clientY - _C.nt.sy));
        {
          const n = _C.Q0(_C.L),
            l = n === "pet" && (_C.ne === "about" || _C.ne === "faq");
          if (n && (_C.ne === "list" || _C.ne === "checkout" || l)) {
            const o = _C.lc(t),
              i = l ? _C.Ei[_C.ne] : _C._n[n];
            if ((_C.nt.wsY == null && ((_C.nt.wsY = _C.nt.g.y), (_C.nt.wsS = i)), _C.nt.moved >= 6)) {
              const bpk = n === "packs" && _C.ne === "list";
              const bhx = bpk && _C.bcBannerMove(_C.nt, o);
              if (!bhx && !(bpk && _C.nt.bcBan && _C.nt.bcAxis == null)) {
                const c = _C.at(_C.nt.wsS - (o.y - _C.nt.wsY), 0, l ? _C.j1(_C.ne) : _C.bcMax(n, _C.ne));
                l ? (_C.Ei[_C.ne] = c) : (_C._n[n] = c);
              }
            }
          }
        }
        if (_C.L === "pctrader" && _C.nt.g && !_C.v122Tr.anim && !_C.v122Tr.wildOpen && _C.w.trGrid && _C.nt.g.y >= _C.w.trGrid.y) {
          if (_C.nt.trS0 == null) _C.nt.trS0 = _C.v122Tr.scroll || 0;
          _C.v122Tr.scroll = Math.max(0, Math.min(_C.w.trGrid.max, _C.nt.trS0 - (e.y - _C.nt.g.y)));
        }
        if (
          _C.L === "pctrader" &&
          _C.nt.g &&
          _C.v122Tr.wildOpen &&
          !_C.v124WPInspectOn() &&
          _C.w.wpGrid &&
          _C.nt.g.y >= _C.w.wpGrid.y &&
          _C.nt.g.y <= _C.w.wpGrid.y + _C.w.wpGrid.h
        ) {
          if (_C.nt.wpS0 == null) _C.nt.wpS0 = _C.v122Tr.wildScroll || 0;
          _C.v122Tr.wildScroll = Math.max(0, Math.min(_C.w.wpGrid.max, _C.nt.wpS0 - (e.y - _C.nt.g.y)));
        }
        if (
          ((_C.nt.movedWorld = Math.max(_C.nt.movedWorld || 0, Math.hypot(e.x - _C.nt.g.x, e.y - _C.nt.g.y))),
          (_C.nt.gLast = e),
          (_C.L === "albums" || _C.L === "albumView") && !_C.Ut && _C.nt.g && _C.AVmove(e.y - _C.nt.g.y, e.x - _C.nt.g.x, _C.nt),
          _C.L === "profile" && _C.qr && _C.nt.g)
        ) {
          const n = e.x - _C.nt.g.x;
          _C.In.drag = Math.abs(n) > 6 ? n : 0;
        }
        (_C.nt.rou && typeof _C.ym == "function" && _C.ym(e, t.pointerId), t.preventDefault());
        return;
      }
      if (_C.nt.row) {
        _C.nt.moved = Math.max(_C.nt.moved, Math.hypot(t.clientX - _C.nt.sx, t.clientY - _C.nt.sy));
        const n = (_C.P && _C.P.xmin) || 14,
          l = (_C.P && _C.P.xmax) || _C.S - 14;
        (_C.et && (_C.et.tx = _C.at((_C.nt.hx != null ? _C.nt.hx : _C.nt.g.x) + (e.x - _C.nt.g.x), n, l)), t.preventDefault());
        return;
      }
      if (
        ((_C.nt.moved = Math.max(_C.nt.moved, Math.hypot(t.clientX - _C.nt.sx, t.clientY - _C.nt.sy))),
        !_C.nt.mode && _C.nt.moved > 8 && (_C.nt.mode = _C.nt.hand || _C.nt.ball ? "hand" : _C.nt.map ? "map" : "pan"),
        _C.nt.mode === "hand")
      )
        _C.et.tx = _C.at(_C.nt.hx + (e.x - _C.nt.g.x), 14, _C.S - 14);
      else if (_C.nt.mode === "pan" && isFinite(_C.nt.cam)) {
        ((_C.vt = _C.at(_C.nt.cam - (e.y - _C.nt.g.y), 0, _C.wn())), (_C.rn = !0), (_C.Ol = _C.O));
        const n = performance.now(),
          l = Math.max(1, n - _C.nt.lt);
        ((_C.nt.vy = 0.7 * _C.nt.vy + 0.3 * ((-(e.y - _C.nt.ly) / l) * 16.7)), (_C.nt.ly = e.y), (_C.nt.lt = n));
      } else _C.nt.mode === "map" && B4(e);
      t.preventDefault();
    }));

function B4(t) {
    ((_C.vt = _C.at((t.y - _C.Be.y) / (_C.Be.sy || _C.Be.w / _C.S) - _C.X / 2, 0, _C.wn())), (_C.rn = !0), (_C.Ol = _C.O), (_C.Vo = 0));
  }

(_C.It.addEventListener("pointerup", (t) => {
    if (
      ((_C.Yi = null),
      (_C.fh = !0),
      queueMicrotask(() => {
        _C.fh = !1;
      }),
      _C.tl && _C.tl.delete(t.pointerId),
      _C.za && _C.tl && _C.tl.size < 2 && ((_C.za = null), _C.nt && _C.nt.pinch))
    ) {
      _C.nt = null;
      return;
    }
    if (!_C.nt || _C.nt.id !== t.pointerId) return;
    const e = _C.nt;
    _C.nt = null;
    const n = _C.lc(t),
      l = performance.now();
    if (window.__trFxLp && window.__trFxLp.id === t.pointerId) {
      clearTimeout(window.__trFxLp.timer);
      window.__trFxLp = null;
    }
    if (e.trFxConsumed) {
      return;
    }
    if (e.cat) {
      _C.d4(t);
      return;
    }
    if (!e.pinch) {
      if (e.homeBtn) {
        (Math.hypot(t.clientX - e.sx, t.clientY - e.sy) < 16 &&
          _C.oh(n) &&
          (_C.K && _C.K.kind === "homePause" ? _C.ta("resume") : _C.Y5()),
          (_C.Cn = null));
        return;
      }
      if (e.side) {
        const o = _C.mg(n);
        ((e.side === "tabL" || e.side === "tabR") &&
        Math.hypot(t.clientX - e.sx, t.clientY - e.sy) < 20 &&
        Math.max(e.moved || 0, 0) < 20
          ? _C.wg(e.side)
          : e.side === "redolbl" ||
            (Math.hypot(t.clientX - e.sx, t.clientY - e.sy) < 20 && o && o.act === e.side && _C.wg(e.side)),
          (_C.Cn = null));
        return;
      }
      if (e.row) {
        _C.L &&
          Math.hypot(t.clientX - e.sx, t.clientY - e.sy) < 16 &&
          (typeof _C.C1 == "function" && _C.C1(n) ? _C.vd(n) : typeof _C.P1 == "function" && _C.P1());
        return;
      }
      if (e.menu) {
        if (window.REAL_APT && REAL_APT.pcCloseGuardSwallow && REAL_APT.pcCloseGuardSwallow()) return;
        if (e.rou && typeof _C.Op == "function" && _C.Op(n)) return;
        if (e.skipTap) {
          _C.jr();
          return;
        }
        if (_C.L === "profile" && _C.qr) {
          const o = n.x - e.g.x,
            i = n.y - e.g.y;
          if (((_C.In.drag = 0), Math.abs(o) > 28 && Math.abs(o) > Math.abs(i))) {
            _C.ry(o < 0 ? Math.max(1, Math.round(-o / 90)) : -Math.max(1, Math.round(o / 90)));
            return;
          }
        }
        if ((_C.L === "albums" || _C.L === "albumView") && !_C.Ut) {
          if (_C.AVup(n.y - e.g.y, n.x - e.g.x, e)) return;
        }
        _C.L && Math.hypot(t.clientX - e.sx, t.clientY - e.sy) < 16 && _C.vd(n);
        return;
      }
      if (e.skip) {
        _C.E &&
          _C.E.intro &&
          _C.ws &&
          n.x >= _C.ws.x - 2 &&
          n.x <= _C.ws.x + _C.ws.w + 2 &&
          n.y >= _C.ws.y - 2 &&
          n.y <= _C.ws.y + _C.ws.h + 2 &&
          _C.sa();
        return;
      }
      if (e.mm) {
        (Math.hypot(t.clientX - e.sx, t.clientY - e.sy) < 16 && _C.A4(n) && _C.T4(), (_C.Cn = null));
        return;
      }
      if (e.pick) {
        e.moved < 12 && _C.En && RA(n);
        return;
      }
      if (e.hot != null) {
        (Math.hypot(t.clientX - e.sx, t.clientY - e.sy) < 16 && L4(n) === e.hot && (_C.En ? Ad() : MA()), (_C.Cn = null));
        return;
      }
      if (e.ui) {
        if (Math.hypot(t.clientX - e.sx, t.clientY - e.sy) < 16 && (_C.od(n), _C.K)) {
          const o = _C.Z1(_C.pl, n);
          o
            ? _C.ta(o.act)
            : _C.K.kind === "confirm" &&
              !(n.x >= _C.vo.x && n.x <= _C.vo.x + _C.vo.w && n.y >= _C.vo.y && n.y <= _C.vo.y + _C.vo.h) &&
              _C.ta("cancel");
        }
        _C.Cn = null;
        return;
      }
      if (e.shop) {
        Math.hypot(t.clientX - e.sx, t.clientY - e.sy) < 16 && _C.He && _C.xg(n);
        return;
      }
      if (e.mode === "pan") {
        l - e.lt < 80 && (_C.Vo = _C.at(e.vy, -25, 25));
        return;
      }
      if (!(e.mode || e.moved >= 8 || l - e.t > 250)) {
        if (_C.gn) {
          if (performance.now() - _C.gn.t > 250) {
            const o = _C.Z1(_C.Ba, n);
            o && (o.act === "pay" || o.act === "next")
              ? _C.Xc()
              : o && o.act === "redo"
                ? _C.Vr()
                : o && o.act === "startover"
                  ? _C.nr("newgame")
                  : o && o.act === "again"
                    ? _C.Vr()
                    : o && o.act === "shop" && (_C.Ws(), (_C.R.popShop = (_C.R.popShop || 0) + 1));
          }
          return;
        }
        if (e.hz) {
          ((_C.Af = performance.now()), (_C.Cn = null), (_C.R.hudWake = _C.R.hudWake || []).push(_C.O));
          return;
        }
        if (e.map) {
          (B4(n), (_C.Cn = null));
          return;
        }
        if (_C.Ns[_C.ae] && _C.yt === "aim") {
          (_C.W4(n.x, n.y + _C.vt), (_C.Cn = null));
          return;
        }
        if (e.ball || e.hand) {
          (_C.yt === "aim" && zy("hand"), (_C.Cn = null));
          return;
        }
        if (_C.Cn && l - _C.Cn.t < 300 && Math.hypot(n.x - _C.Cn.x, n.y - _C.Cn.y) < 28) {
          ((_C.Cn = null), _C.yt === "aim" && zy("double"));
          return;
        }
        _C.Cn = { t: l, x: n.x, y: n.y };
      }
    }
  }),
    _C.It.addEventListener("pointercancel", (t) => {
      if (_C.nt && _C.nt.cat && _C.nt.id === t.pointerId) {
        (_C.d4(t), (_C.nt = null));
        return;
      }
      (_C.tl && _C.tl.delete(t.pointerId),
        (!_C.nt || _C.nt.id === t.pointerId || (_C.Jt && _C.Jt.id === t.pointerId) || (_C.wo && _C.wo.id === t.pointerId)) &&
          (typeof _C.af == "function" && _C.af(), _C.nt && _C.nt.id === t.pointerId && (_C.nt = null)),
        _C.za && _C.tl && _C.tl.size < 2 && (_C.za = null),
        (_C.Yi = null));
    }),
    (function () {
      /* === v127 trader FX long-press back-out (short tap still cycles FX) === */
      window.__trFxLp = null;
      function trFxLpCancel() {
        if (window.__trFxLp) {
          clearTimeout(window.__trFxLp.timer);
          window.__trFxLp = null;
        }
      }
      function trFxIn(p, pad) {
        const b = _C.w.trMode;
        if (!b || !p) return !1;
        pad = pad || 0;
        return p.x >= b.x - pad && p.x <= b.x + b.w + pad && p.y >= b.y - pad && p.y <= b.y + b.h + pad;
      }
      function trFxBack() {
        _C.v122Tr.anim = null;
        _C.v122Tr.wildOpen = !1;
        _C.v122Tr.wildPick = null;
        _C.dt += 1;
        _C.Cr("mouse", 0.9);
        (_C.R.v121snd = _C.R.v121snd || []).push("mouse:trader-longpress-back");
        if (typeof _C.v123TUT !== "undefined" && _C.v123TUT.active) {
          _C.v123TUTestEnd();
          return;
        }
        const l = _C.Le || "pc";
        _C.Le = null;
        _C.gl(l);
        _C.Xn();
        (_C.R.menu = _C.R.menu || []).push("pctrader>" + l + " (fx long-press)");
      }
      _C.It.addEventListener("pointerdown", (t) => {
        trFxLpCancel();
        if (_C.L !== "pctrader" || !_C.nt || _C.nt.id !== t.pointerId || !_C.nt.menu || _C.v122Tr.anim || _C.v122Tr.wildOpen) return;
        if (!trFxIn(_C.nt.g, 0)) return;
        const rec = { id: t.pointerId, timer: 0 };
        rec.timer = setTimeout(() => {
          if (window.__trFxLp !== rec) return;
          window.__trFxLp = null;
          if (_C.L !== "pctrader" || !_C.nt || _C.nt.id !== rec.id || _C.v122Tr.anim || _C.v122Tr.wildOpen) return;
          _C.nt.trFxConsumed = !0;
          trFxBack();
        }, 550);
        window.__trFxLp = rec;
      });
      _C.It.addEventListener("pointermove", (t) => {
        if (!window.__trFxLp || window.__trFxLp.id !== t.pointerId) return;
        if (!_C.nt || _C.nt.id !== t.pointerId || _C.L !== "pctrader") {
          trFxLpCancel();
          return;
        }
        const moved = Math.hypot(t.clientX - _C.nt.sx, t.clientY - _C.nt.sy);
        if (moved > 12 || !trFxIn(_C.lc(t), 6)) trFxLpCancel();
      });
      _C.It.addEventListener("pointercancel", (t) => {
        if (window.__trFxLp && window.__trFxLp.id === t.pointerId) trFxLpCancel();
      });
    })(),
    _C.It.addEventListener("dblclick", (t) => t.preventDefault()),
    _C.It.addEventListener(
      "wheel",
      (t) => {
        const e = _C.Q0(_C.L),
          n = e === "pet" && (_C.ne === "about" || _C.ne === "faq");
        if (e && (_C.ne === "list" || _C.ne === "checkout" || n)) {
          const l = t.deltaMode === 1 ? 16 : t.deltaMode === 2 ? _C.X : 1,
            o = _C.It.getBoundingClientRect(),
            i = t.deltaY * l * (_C.S / o.width);
          if (
            e === "packs" &&
            _C.ne === "list" &&
            _C.bcBannerHit(_C.lc(t)) &&
            (Math.abs(t.deltaX) > Math.abs(t.deltaY) || t.shiftKey)
          ) {
            const d = (Math.abs(t.deltaX) > Math.abs(t.deltaY) ? t.deltaX : t.deltaY) * l * (_C.S / o.width);
            _C.bonyBannerScrollX = _C.at(_C.bonyBannerScrollX + d, 0, _C.BC_BAN.max);
            t.preventDefault();
            return;
          }
          (n ? (_C.Ei[_C.ne] = _C.at(_C.Ei[_C.ne] + i, 0, _C.j1(_C.ne))) : (_C._n[e] = _C.at(_C._n[e] + i, 0, _C.bcMax(e, _C.ne))), t.preventDefault());
          return;
        }
        if (_C.En && !_C.L) {
          const l = Md();
          ((_C.En.scroll = _C.at(_C.En.scroll + t.deltaY * 0.5, 0, l.maxScroll)), t.preventDefault());
          return;
        }
        _C.L ||
          (_C.E && _C.E.intro) ||
          ((_C.vt = _C.at(_C.vt + t.deltaY * 0.5, 0, _C.wn())), (_C.rn = !0), (_C.Ol = _C.O), (_C.Vo = 0), t.preventDefault());
      },
      { passive: !1 },
    ));

function Kl() {
    ((_C.En = null),
      (_C.Af = performance.now()),
      (_C.Wa = null),
      (_C.lo = null),
      (_C.kn = null),
      (_C.Dr = null),
      (_C.Jl = null),
      (_C.Wo = null),
      (_C.He = !1),
      (_C.K = null),
      (_C.vt = 0),
      (_C.Vo = 0),
      (_C.rn = !1),
      (_C.Cl = !1));
  }

function N4() {
    (_C.Kl(), _C.da());
  }

function IA() {
    _C.lt >= 2 && (_C.B = _C.Ro(_C.lt, !1));
    const t = _C.Q;
    ((_C.Q = _C.li),
      (_C.Qn = _C.di),
      _C.Is(),
      (_C.Ce[_C.lt] = _C.w0()[_C.lt]),
      (_C.K = null),
      _C.N4(),
      (_C.R.playAgain = _C.R.playAgain || []).push({ level: _C.lt + 1, from: t, to: _C.Q }));
  }

function LA(t) {
    const e = _C.Ch(t);
    if (!e) return;
    const n = e.map((l) => {
      const o = {
        isStatic: !t.float && t.k !== "rotor",
        friction: 0.3,
        frictionStatic: 0.5,
        restitution: 0.2,
        label: "obj",
      };
      return l[0] === "c"
        ? _C.on.circle(t.x + l[1], t.y + l[2], l[3], o, 16)
        : l[0] === "p"
          ? _C.on.fromVertices(t.x, t.y, [l[1].map((i) => ({ x: i[0], y: i[1] }))], o)
          : _C.on.rectangle(t.x + l[1], t.y + l[2], l[3], l[4], { ...o, angle: l[5] || 0 });
    });
    (n.length > 1 ? ((t.body = _C.ot.create({ parts: n, label: "obj" })), _C.ot.setStatic(t.body, !0)) : (t.body = n[0]),
      (t.body.obj = t));
    for (const l of t.body.parts) l.obj = t;
    ((t.cx = t.body.position.x - t.x),
      (t.cy = t.body.position.y - t.y),
      (t.a0 = _C.Fh(t)),
      (t.eatA = 0),
      _C.jt.add(_C.xe, t.body));
  }

function W4(t, e) {
    if (!_C.Ns[_C.ae] || _C.yt !== "aim") return !1;
    const n = _C.Me.indexOf(_C.ae);
    if (n < 0) return !1;
    const l = _C.Ns[_C.ae];
    let o = l.tilt || 0;
    (_C.ae === "barT" && (o = t < _C.S / 2 ? 0.56 : -0.56),
      (t = _C.at(t, 16, _C.S - 16)),
      (e = _C.at(e, _C.Re + 24, _C.xt - 16)),
      _C.Me.splice(n, 1));
    const i = {
      k: "paddle",
      x: t,
      y: e,
      len: l.len,
      tilt: o,
      placed: !0,
      i: _C.Tt.length,
      ang: 0,
      dmg: 0,
      sc: 1,
      gone: !1,
      cr: [],
      hitT: {},
      t0: 0,
    };
    return (
      (i.x0 = i.x),
      (i.y0 = i.y),
      LA(i),
      _C.Tt.push(i),
      _C.xa(),
      _C.de.push({ txt: "BARRIER", x: t, y: e - 12, f: _C.O }),
      (_C.dt += 1),
      _C.U("tink", 0.8),
      (_C.R.barriers = _C.R.barriers || []).push({ k: _C.ae, x: +t.toFixed(1), y: +e.toFixed(1), tilt: o, f: _C.O }),
      !0
    );
  }

function zy(t) {
    if (!(_C.yt !== "aim" || _C.Wo) && !(_C.E && _C.E.intro) && !(_C.mo() && _C.E && _C.E.turn !== "drop") && !_C.Ns[_C.ae]) {
      if (t === "hand") {
        ((_C.rn = !1), (_C.Vo = 0), _C.Fn(), (_C.Cl = _C.No === "never" && _C.yt === "falling"));
        return;
      }
      _C.No === "always"
        ? _C.vt > 1
          ? ((_C.Wo = { from: _C.vt, f: _C.O, dur: 20, t0: performance.now() }), (_C.rn = !1), (_C.Vo = 0))
          : ((_C.rn = !1), _C.Fn())
        : (_C.Fn(), (_C.rn = !0), (_C.Ol = _C.O));
    }
  }

_C.vl = !1;
let pn = null;

_C.oa = document.createElement("button");

((_C.oa.id = "gear"), (_C.oa.textContent = "\u2699"), document.getElementById("wrap").appendChild(_C.oa));

_C.jo = document.createElement("div");

((_C.jo.id = "tune"), document.getElementById("wrap").appendChild(_C.jo));

const tu = (t) => (Math.round(t * 100) / 100).toFixed(2),
    Td = (t, e) =>
      `<b data-k=${t} class='tg ${e ? "on" : "off"}'><s style='text-decoration:none'>${e ? "ON" : "OFF"}</s><u></u></b>`;

let Rd = 4;

function _4() {
    const t = pn.ball.weight;
    let e = 0,
      n = "";
    if (
      ((n += `<div class=top><div class=t>SETTINGS<small>${_C.Xt().name}</small></div><b data-k=close class=xb><span>\u2715</span></b></div>`),
      (n += "<div class=h style='margin-top:12px'>GAME</div>"),
      (n += `<div class=r><span>FOLLOW THE BALL</span>${Td("cam", _C.No === "always")}</div>`),
      (n += "<div class=h>SOUND</div>"),
      (n += `<div class=r><span>SOUND EFFECTS</span>${Td("snd", _C.Ot.sound)}</div>`),
      (n += `<div class=r><span>VOLUME</span><b data-k=vol data-d=-1><span class=vm>\u2212</span></b><i class=pv>${Math.round(_C.Ot.vol * 100)}%</i><b data-k=vol data-d=1>+</b></div>`),
      (n += "<div class=h>FEEL</div>"),
      (n += `<div class=r><span>SCREEN SHAKE</span>${Td("shk", _C.Ot.shake)}</div>`),
      navigator.vibrate && (n += `<div class=r><span>VIBRATION</span>${Td("vib", _C.Ot.vib)}</div>`),
      (n += `<div class=r><span>HAND</span><div class=seg>${_C.Oo.map((l) => `<b data-k=skin data-s=${l.id}${l.id === _C.xl ? " class=big" : ""}>${l.name}</b>`).join("")}</div></div>`),
      (n += "<div class=h>GAME OPTIONS</div>"),
      _C.L || (n += "<div class=two><b data-k=home>RETURN HOME</b></div>"),
      (n += "<div class=two><b data-k=restart>PLAY AGAIN</b><b data-k=bank class=warn>NEW GAME</b></div>"),
      _C.Se)
    ) {
      ((n += "<div class='dev'><div class=h>DEV TOOLS</div>"),
        (n += `<div class=f>${_C.Ue ? "DEV MAP (every piece) \xB7 seed " + _C.Gf : "LEVEL " + (_C.lt + 1)} \xB7 BANK ${_C.Rt(_C.Q)} \xB7 BALLS ${_C.Kt}</div>`),
        (n +=
          "<div class=r><b data-k=dnext class=big>DEV SKIP \u2192 NEXT LEVEL</b></div><div class=f>Dev skip is free. The in-game PAY <span class=debtw>DEBT</span> buttons need the balance to cover the <span class=debtw>debt</span>, like the real game.</div>"),
        (n += `<div class=r><b data-k=dreq class=big>TEST LEVELS</b>${_C.te != null ? "<b data-k=drprev>\u25C0 PREV</b><b data-k=drnext>SKIP \u25B6</b>" : ""}</div><div class=f>${_C.te != null ? "TEST " + (_C.te + 1) + "/" + _C.Hn.length + ": " + _C.Hn[_C.te].name + " (skip loops around)" : "Current request for testing: " + _C.Hn.map((o) => o.name).join(", ")}</div>`));
      const l = _C.Er();
      ((n += `<div class=r><b data-k=dboss class=big>BOSS ARENA</b>${_C.Xe != null ? "<b data-k=dbprev>\u25C0 PREV</b><b data-k=dbnext>SKIP \u25B6</b>" : ""}</div><div class=f>${_C.Xe != null ? "BOSS " + (_C.Xe + 1) + "/" + l.length + ": " + l[_C.Xe].name + " (skip loops around)" : "Boss fights only: " + l.map((o) => o.name).join(", ")}</div>`),
        (n += `<div class=r><b data-k=dmap class=big>DEV MAP</b><b data-k=dreseed>RESEED</b>${_C.Ue ? "<b data-k=dplay>BACK TO PLAY</b>" : ""}</div>`),
        (n += `<div class=r><span>GO TO LEVEL</span><b data-k=dlv data-d=-1>\u2212</b><i>${Rd}</i><b data-k=dlv data-d=1>+</b><b data-k=dgo class=big>GO</b></div>`),
        (n += `<div class=r><span>SKY PHASE</span><b data-k=dsky data-d=-1>\u2212</b><i>${_C.Fl()}</i><b data-k=dsky data-d=1>+</b><b data-k=dskya>${_C.Cs == null ? "AUTO \u2713" : "AUTO"}</b></div><div class=f>${_C.E0[_C.Fl()]} \xB7 levels ${_C.Fl() * 10 || 1}-${_C.Fl() * 10 + 9}${_C.Fl() === 9 ? "+" : ""}</div>`),
        (n += "<div class=r><b data-k=dsktr class=big>PLAY TRANSITION</b></div>"),
        (n += `<div class=r><b data-k=dcash>+$1000</b><b data-k=dballs>+10 BALLS</b><b data-k=ditems>+ITEMS</b></div><div class=r><b data-k=dlaser>${_C.Qn ? "WRIST LASER \u2713" : "GIVE LASER"}</b></div>`),
        (n += `<div class=h>TUNING</div><div class=f>HP = S \xD7 (2.75 + 0.25 \xD7 T) \xB7 hit dmg = W<br>hits = ceil(HP \xF7 W) \xB7 max ${_C.ku} counted bounces per ball per layer</div>`),
        (n += `<div class=r><span>BALL WEIGHT</span><b data-k=w data-d=-1>\u2212</b><i>${tu(t)}</i><b data-k=w data-d=1>+</b></div>`),
        (n += `<div class=r><span>WATER RESIST</span><b data-k=wr data-d=-1>\u2212</b><i>${tu(pn.water ? pn.water.resistance : 0.5)}</i><b data-k=wr data-d=1>+</b></div>`),
        (n += `<div class=r><span>LAYER GAP</span><b data-k=gap data-d=-1>\u2212</b><i>${tu(pn.layerGap != null ? pn.layerGap : 3)}</i><b data-k=gap data-d=1>+</b></div>`),
        (n += `<div class=r><span>BALLS</span><b data-k=n data-d=-1>\u2212</b><i>${pn.balls}</i><b data-k=n data-d=1>+</b></div>`),
        pn.layers.forEach((o, i) => {
          const c = _C.vu(o),
            s = _C.Zd(o, t);
          (isFinite(s) && (e += s),
            (n += `<div class=l><div class=lh>LAYER ${i + 1}${i === 0 ? " (TOP)" : ""}${i === pn.layers.length - 1 ? " (BOTTOM)" : ""}</div>
<div class=r><span>T</span><b data-k=T data-i=${i} data-d=-1>\u2212</b><i>${tu(o.T)}</i><b data-k=T data-i=${i} data-d=1>+</b>
<span>S</span><b data-k=S data-i=${i} data-d=-1>\u2212</b><i>${tu(o.S)}</i><b data-k=S data-i=${i} data-d=1>+</b></div>
<div class=f>HP ${Math.round(c * 1e3) / 1e3} \u2192 ${o.S <= 0 ? "air (no hits)" : isFinite(s) ? s + " hit" + (s === 1 ? "" : "s") : "unbreakable (W \u2264 0)"}</div></div>`));
        }),
        (n += `<div class=f>TOTAL HITS NEEDED ${isFinite(e) ? e : "\u221E"}</div>`),
        (n +=
          "<div class=r><b data-k=add>+ LAYER</b><b data-k=del>\u2212 LAYER</b><b data-k=apply class=big>APPLY</b><b data-k=reset>DEFAULTS</b></div>"),
        (n += "<div class=r><b data-k=dexit class=warn>EXIT DEV</b></div></div>"));
    }
    (_C.Se && (n += "<div class=r><b data-k=close class=big>\u2715</b></div>"), (_C.jo.innerHTML = n));
  }

function ac() {
    ((pn = JSON.parse(JSON.stringify(_C.B))), (_C.vl = !0), (_C.jo.style.display = "block"), _4());
  }

function ue() {
    ((_C.vl = !1), (_C.jo.style.display = "none"));
  }

(_C.oa.addEventListener("pointerdown", (t) => {
    t.stopPropagation();
    const e = _C.or().find((n) => n.act === "gear");
    e && (_C.Yi = { x: e.x + e.w / 2, y: e.y + e.h / 2 });
  }),
    _C.oa.addEventListener("pointerup", () => {
      _C.Yi = null;
    }),
    _C.oa.addEventListener("click", (t) => {
      (t.stopPropagation(), _C.Kf(), _C.vl ? _C.ue() : _C.ac());
    }),
    _C.jo.addEventListener("pointerdown", (t) => t.stopPropagation()),
    _C.jo.addEventListener("click", (t) => {
      t.stopPropagation();
      const e = t.target.closest("b");
      if (!e) return;
      (e.dataset.k !== "snd" || !_C.Ot.sound) && _C.Kf();
      const n = e.dataset.k,
        l = +e.dataset.d,
        o = +e.dataset.i;
      if (n === "w") pn.ball.weight = _C.at(_C.Or(pn.ball.weight + 0.25 * l), -1, 10);
      else if (n === "wr")
        ((pn.water = pn.water || { resistance: 0.5 }),
          (pn.water.resistance = _C.at(_C.Or(pn.water.resistance + 0.25 * l), 0, 1)));
      else if (n === "gap") pn.layerGap = _C.at(_C.Or((pn.layerGap != null ? pn.layerGap : 3) + 0.25 * l), 1, 8);
      else if (n === "n") pn.balls = _C.at(pn.balls + l, 1, 20);
      else if (n === "T") pn.layers[o].T = _C.at(_C.Or(pn.layers[o].T + 0.25 * l), 1, 10);
      else if (n === "S") pn.layers[o].S = _C.at(_C.Or(pn.layers[o].S + 0.25 * l), 0, 10);
      else if (n === "add") pn.layers.length < 6 && pn.layers.push({ T: 1, S: 1 });
      else if (n === "del") pn.layers.length > 1 && pn.layers.pop();
      else if (n === "reset") pn = _C.Ro(_C.lt, !1);
      else if (n === "close") {
        _C.ue();
        return;
      } else if (n === "skin") _C.B0(e.dataset.s);
      else if (n === "layout") _C.R5(e.dataset.s);
      else if (n === "bank") {
        (_C.ue(), _C.nr("newgame"));
        return;
      } else if (n === "home") {
        (_C.ue(), _C.lh());
        return;
      } else if (n === "restart") {
        (_C.ue(), _C.m2());
        return;
      } else if (n === "cam") {
        ((_C.No = _C.No === "always" ? "never" : "always"), _C.No === "never" && ((_C.Wo = null), (_C.Cl = !1)));
        try {
          localStorage.setItem(_C.eh, _C.No);
        } catch {}
      } else if (n === "snd") ((_C.Ot.sound = !_C.Ot.sound), _C.Gi(), _C.Ot.sound ? (_C.le(), (_C.dt += 1), _C.U("coin")) : _C.S0());
      else if (n === "vol")
        ((_C.Ot.vol = _C.at(Math.round((_C.Ot.vol + 0.1 * l) * 10) / 10, 0, 1)),
          l > 0 && _C.Ot.vol > 0 && (_C.Ot.sound = !0),
          _C.Gi(),
          _C.le(),
          (_C.dt += 1),
          _C.U("clink", 0.8));
      else if (n === "shk") ((_C.Ot.shake = !_C.Ot.shake), _C.Gi());
      else if (n === "vib") {
        if (((_C.Ot.vib = !_C.Ot.vib), _C.Gi(), _C.Ot.vib && navigator.vibrate))
          try {
            navigator.vibrate(20);
          } catch {}
      } else if (n === "dlv") Rd = _C.at(Rd + l, 1, _C.dn);
      else if (n === "dsky") ((_C.Cs = _C.at(_C.Fl() + l, 0, _C.Fa.length - 1)), _C.Gu(!1));
      else if (n === "dskya") ((_C.Cs = null), _C.Gu(!1));
      else if (n === "dsktr") {
        (_C.ue(), _C.Eh());
        return;
      } else if (n === "dreq" || n === "drnext" || n === "drprev") {
        (_C.ue(), _C.c0({ dreq: "req", drnext: "rnext", drprev: "rprev" }[n]));
        return;
      } else if (n === "dboss" || n === "dbnext" || n === "dbprev") {
        (_C.ue(), _C.c0({ dboss: "boss", dbnext: "bossnext", dbprev: "bossprev" }[n]));
        return;
      } else if (n === "dnext" || n === "dplay") {
        (_C.ue(), _C.c0(n === "dnext" ? "next" : "play"));
        return;
      } else if (n === "dmap" || n === "dreseed" || n === "dgo" || n === "dexit") {
        (_C.ue(),
          (n === "dgo" || n === "dmap") && (_C.Cs = null),
          _C.c0({ dmap: "map", dreseed: "reseed", dgo: "go", dexit: "exit" }[n], Rd));
        return;
      } else if (n === "dlaser") ((_C.Qn = !_C.Qn), (_C.di = _C.Qn), _C.Is());
      else if (n === "dcash" || n === "dballs" || n === "ditems")
        _C.c0({ dcash: "cash", dballs: "balls", ditems: "items" }[n]);
      else if (n === "apply") {
        ((_C.B = pn), _C.ue(), _C.da());
        return;
      }
      _4();
    }));

const Y4 = window.YDTB_LEVELS_11_19 || [];

Y4.forEach((t, e) => {
    const n = JSON.parse(t.slice(6));
    _C.Hn.push({
      name: "L" + (11 + e) + ": " + String(n.name).toUpperCase(),
      lvl: 10 + e,
      cfg: () => {
        const l = _C.Rf(_C.is(t));
        return (delete l.editor, JSON.parse(JSON.stringify(l)));
      },
    });
  });

function Ci(t) {
    const e = t === !0 || t === "map";
    ((_C.Se = !0),
      (_C.Ue = e),
      (_C.te = null),
      (_C.Xe = null),
      (_C.L = null),
      (_C.K = null),
      _C.Kl(),
      (_C.Q = Math.max(_C.Q, 5e3)),
      e ? _C.nn(9) : t === "req" ? _C.$o(0) : t === "boss" ? _C.Ii(0) : _C.nn(0),
      (_C.R.menu = _C.R.menu || []).push(e ? "dev map" : t === "req" ? "dev req" : t === "boss" ? "dev boss" : "dev build"));
  }

_C.kr = null;
_C.Ed = 0;
var jy = null;

_C.Tf = _C.Oe + "v90.led.draft";
const G4 = _C.Oe + "v90.led.drafts";
_C.eu = "YDTB1:";
const kl = 105.25;
const Pd = 489.5 - 105.25;
const $y = (t) => Math.round(t * 100) / 100;
const qt = {
      x: ["x", "X", 0, 288, 1],
      y: ["y", "Y", 110, 4e3, 1],
      val: ["value", "VALUE $", 0, 1e5, 5],
      len: ["len", "LENGTH", 8, 288, 2],
      tilt: ["tilt", "TILT", -1.5, 1.5, 0.05],
      ang: ["ang", "ANGLE", -1.5, 1.5, 0.05],
      hp: ["hp", "HITS", 1, 40, 1],
      P: ["P", "PERIOD S", 0.5, 20, 0.1],
      ph: ["ph", "PHASE", 0, 6.3, 0.1],
      W: ["W", "WEIGHT", 0.5, 10, 0.25],
      S: ["S", "STRENGTH", 0.5, 10, 0.25],
      T: ["T", "WALL", 1, 10, 0.25],
      w: ["w", "WIDTH", 10, 288, 2],
      h: ["h", "HEIGHT", 4, 400, 2],
    };
const ze = [qt.x, qt.y];
_C.Ma = {
      pane: {
        c: "g",
        n: "PANE",
        f: [
          qt.y,
          ["hits", "HITS", 1, 60, 1],
          ["T", "THICKNESS", 1, 10, 0.25],
          ["metal", "METAL", "b"],
          ["boss", "BOSS PANE", "b"],
          ["jack", "JACKPOT $", 0, 1e5, 25],
        ],
        mv: "pane",
      },
      dpane: {
        c: "g",
        n: "GLASS PIECE",
        f: [...ze, qt.len, ["th", "THICK", 4, 20, 1], qt.tilt, qt.hp, ["grp", "GROUP", 1, 9, 1]],
      },
      cup: {
        c: "t",
        n: "CUP",
        fl: 1,
        f: [
          qt.x,
          ["scale", "SIZE", 0.5, 2.5, 0.05],
          ["hits", "HITS", 1, 99999, 1],
          qt.val,
          qt.W,
          qt.S,
          qt.T,
          ["jack", "JACKPOT CUP", "b"],
        ],
        mv: "cup",
      },
      bowl: {
        c: "t",
        n: "BOWL",
        fl: 1,
        f: [
          qt.x,
          ["w", "WIDTH", 30, 200, 2],
          ["d", "DEPTH", 12, 80, 1],
          ["t", "RIM", 3, 10, 1],
          ["pal", "COLOR", [0, 1, 2]],
          ["hits", "HITS", 1, 99999, 1],
          qt.val,
          qt.W,
          qt.S,
          qt.T,
        ],
        mv: "cup",
      },
      vessel: { c: "t", n: "VESSEL", fl: 1, f: [qt.x, ["v", "TYPE", ["bucket", "vase", "jar"]], qt.val] },
      shot: { c: "t", n: "SHOT GLASS", f: [...ze, qt.val, ["float", "FLOATS", "b"], ["onFloor", "ON FLOOR", "b"]] },
      hippo: { c: "t", n: "HIPPO", f: [...ze, qt.val, ["face", "FACING", [1, -1]], ["floor", "ON FLOOR", "b"]] },
      piggy: { c: "t", n: "PIGGY BANK", f: [...ze, qt.hp, qt.val], mv: "obj" },
      diamond: {
        c: "t",
        n: "DIAMOND",
        f: [...ze, ["hw", "HALF W", 6, 20, 0.5], ["hh", "HALF H", 8, 24, 0.5], qt.hp, qt.val],
      },
      ring: { c: "t", n: "RING", f: [...ze, ["rw", "SIZE", 10, 30, 0.5], qt.val] },
      slot: { c: "t", n: "SLOT", f: [...ze, qt.val] },
      wheel: { c: "t", n: "COLOR WHEEL", f: [...ze] },
      star: { c: "t", n: "STAR", f: [...ze, qt.val] },
      paddle: {
        c: "p",
        n: "PADDLE",
        f: [
          ...ze,
          qt.len,
          qt.tilt,
          ["sticky", "GOO", "b"],
          ["fan", "FAN", "b"],
          ["fanK", "FAN POWER", 1, 10, 0.5],
          ["fanOn", "FAN ON S", 0, 6, 0.1],
          ["fanOff", "FAN OFF S", 0, 6, 0.1],
        ],
        mv: "obj",
      },
      slab: { c: "p", n: "SLAB", f: [...ze, qt.len, ["h", "THICK", 4, 30, 1], qt.tilt] },
      ice: { c: "p", n: "ICE", f: [...ze, qt.len, qt.ang] },
      rotor: { c: "p", n: "ROTOR", f: [...ze, ["len", "LENGTH", 20, 200, 2]] },
      conveyor: { c: "p", n: "CONVEYOR", f: [...ze, qt.len, ["belt", "BELT SPEED", -4, 4, 0.1]] },
      trapdoor: { c: "p", n: "TRAPDOOR", f: [...ze, qt.len, ["s", "OPENS", [1, -1]], qt.P, qt.ph] },
      pendulum: {
        c: "p",
        n: "PENDULUM",
        f: [...ze, ["L", "ROPE", 20, 120, 1], ["A", "SWING", 0.1, 1.5, 0.05], qt.P, qt.ph],
      },
      spinner: {
        c: "p",
        n: "SPINNER",
        f: [
          ...ze,
          ["R", "RADIUS", 8, 40, 0.5],
          ["bars", "BARS", [1, 2]],
          ["w", "SPIN", -0.15, 0.15, 0.005],
          ["sticky", "GOO", "b"],
        ],
      },
      ghost: { c: "p", n: "GHOST PANE", f: [...ze, qt.len, qt.hp], mv: "obj" },
      round: { c: "b", n: "BUMPER", f: [...ze, ["r", "RADIUS", 4, 20, 0.5]], mv: "obj" },
      pad: { c: "b", n: "PAD", f: [...ze, ["len", "LENGTH", 10, 80, 1], qt.ang] },
      shark: { c: "h", n: "SHARK", f: [...ze, qt.hp, qt.val], mv: "objreq" },
      megalodon: { c: "h", n: "BIG SHARK", f: [...ze, qt.hp, qt.val], mv: "objreq" },
      hole: { c: "h", n: "BLACK HOLE", f: [...ze], mv: "obj" },
      spikes: { c: "h", n: "SPIKES", f: [...ze, qt.w] },
      pool: { c: "h", n: "ACID POOL", f: [...ze, qt.w, ["d", "DEPTH", 6, 40, 1], ["hp", "BURN", 0.2, 5, 0.1]] },
      goo: { c: "h", n: "GOO", f: [...ze, qt.w] },
      magnet: {
        c: "h",
        n: "MAGNET",
        f: [...ze, ["R", "REACH", 20, 120, 1], ["on", "ON S", 0.2, 6, 0.1], ["off", "OFF S", 0, 6, 0.1]],
      },
      vent: { c: "h", n: "VENT", f: [...ze, qt.w, qt.h, ["s", "BLOWS", [1, -1]]] },
      flip: { c: "h", n: "FLIP ZONE", f: [...ze, qt.w, qt.h] },
      geyser: {
        c: "h",
        n: "GEYSER",
        f: [...ze, ["w", "WIDTH", 10, 60, 1], qt.h, ["on", "ON S", 0.2, 6, 0.1], ["off", "OFF S", 0, 6, 0.1], qt.ph],
      },
      pup: { c: "u", n: "POWER-UP", f: [...ze, ["typ", "TYPE", ["acid", "heavy", "ball"]]] },
      gold: { c: "u", n: "GOLD BALL", f: [...ze] },
      splitter: { c: "u", n: "SPLITTER", f: [...ze] },
      worm: { c: "u", n: "WORMHOLE", f: [...ze, ["pair", "PAIR", 1, 9, 1]] },
      portal: { c: "u", n: "PORTAL", f: [...ze, ["x2", "EXIT X", 0, 288, 1], ["y2", "EXIT Y", 110, 4e3, 1]] },
      raw: { c: "r", n: "OTHER", f: [...ze] },
    };
const DA = () => ({ ax: "x", A: 40, P: 4, ph: 0 });
const Jy = [
      [
        "GLASS",
        [
          ["pane", "PANE", { hits: 4, T: 5 }],
          ["metal", "METAL PANE", { _t: "pane", hits: 20, T: 5, metal: !0 }],
          ["bosspane", "BOSS PANE", { _t: "pane", hits: 8, T: 6, boss: !0, jack: 250 }],
          ["dpane", "GLASS PIECE", { len: 40, th: 8, tilt: 0, hp: 6, grp: 1 }],
        ],
      ],
      [
        "TARGETS",
        [
          ["cup", "CUP", { scale: 1, value: 30, W: 3, S: 4, T: 5 }],
          ["bowl", "BOWL", { w: 64, d: 28, t: 5, pal: 1, W: 4.5, S: 4.5, T: 5, value: 40 }],
          ["bucket", "BUCKET", { _t: "vessel", v: "bucket", value: 30 }],
          ["vase", "VASE", { _t: "vessel", v: "vase", value: 55 }],
          ["jar", "JAR", { _t: "vessel", v: "jar", value: 40 }],
          ["shot", "SHOT GLASS", { value: 60 }],
          ["fshot", "FLOAT SHOT", { _t: "shot", value: 60, float: !0 }],
          ["hippo", "HIPPO", { value: 45, face: 1 }],
          ["piggy", "PIGGY BANK", { hp: 5, value: 80 }],
          ["diamond", "DIAMOND", { hw: 11, hh: 15, hp: 6, value: 500 }],
          ["ring", "RING", { rw: 18, value: 15 }],
          ["slot", "SLOT", { value: 25 }],
          ["wheel", "COLOR WHEEL", {}],
          ["star", "STAR", { value: 5 }],
          [
            "jackcup",
            "JACKPOT CUP",
            { _t: "cup", scale: 0.9, value: 80, W: 3, S: 5, T: 6, jack: !0, move: { A: 70, P: 3.85, ph: 0 } },
          ],
        ],
      ],
      [
        "PLATFORMS",
        [
          ["paddle", "PADDLE", { len: 50, tilt: 0 }],
          ["mpaddle", "MOVING PADDLE", { _t: "paddle", len: 50, tilt: 0, mv: { ax: "x", A: 60, P: 4, ph: 0 } }],
          ["fan", "FAN PADDLE", { _t: "paddle", len: 42, tilt: 0, fan: !0, fanK: 6 }],
          ["gpaddle", "GOO PADDLE", { _t: "paddle", len: 46, tilt: 0, sticky: !0 }],
          ["slab", "SLAB", { len: 80, h: 10, tilt: 0 }],
          ["ice", "ICE", { len: 56, ang: 0.3 }],
          ["rotor", "ROTOR", { len: 80 }],
          ["conveyor", "CONVEYOR", { len: 64, belt: 1.6 }],
          ["trapdoor", "TRAPDOOR", { len: 48, s: 1, P: 4, ph: 0 }],
          ["pendulum", "PENDULUM", { L: 50, A: 0.75, P: 3, ph: 0 }],
          ["spinner", "SPINNER", { R: 20, bars: 1, w: 0.04 }],
          ["ghost", "GHOST PANE", { len: 40, hp: 6, mv: { ax: "x", A: 40, P: 4, ph: 0 } }],
        ],
      ],
      [
        "BUMPERS",
        [
          ["round", "BUMPER", { r: 9 }],
          ["mround", "MOVING BUMPER", { _t: "round", r: 8, mv: { ax: "x", A: 40, P: 3.5, ph: 0 } }],
          ["pad", "PAD", { len: 32, ang: 0.5 }],
        ],
      ],
      [
        "HAZARDS",
        [
          ["shark", "SHARK", { hp: 2, value: 25, mv: { ax: "x", A: 200, P: 4, ph: 0 } }],
          ["megalodon", "BIG SHARK", { hp: 5, value: 150, mv: { ax: "x", A: 200, P: 4, ph: 0 } }],
          ["hole", "BLACK HOLE", {}],
          ["spikes", "SPIKES", { w: 40 }],
          ["pool", "ACID POOL", { w: 56, d: 16, hp: 1.2 }],
          ["goo", "GOO", { w: 48 }],
          ["magnet", "MAGNET", { R: 56, on: 2, off: 1.3 }],
          ["vent", "VENT", { w: 70, h: 70, s: 1 }],
          ["flip", "FLIP ZONE", { w: 80, h: 50 }],
          ["geyser", "GEYSER", { w: 22, h: 100, on: 2.2, off: 1.6, ph: 0 }],
        ],
      ],
      [
        "POWER-UPS",
        [
          ["acid", "ACID BALLOON", { _t: "pup", typ: "acid" }],
          ["heavy", "HEAVY BALL", { _t: "pup", typ: "heavy" }],
          ["extra", "+1 BALL", { _t: "pup", typ: "ball" }],
          ["gold", "GOLD BALL", {}],
          ["splitter", "SPLITTER", {}],
          ["worm", "WORMHOLE PAIR", { pair: 1 }],
          ["portal", "PORTAL", {}],
        ],
      ],
    ];
_C.Od = {};

for (const [, t] of Jy) for (const [e, n, l] of t) _C.Od[e] = { id: e, n, _t: l._t || e, p: l };

const V4 = {
    g: ["rgba(150,210,235,0.55)", "rgb(200,240,255)"],
    t: ["rgba(236,190,90,0.45)", "rgb(255,220,130)"],
    p: ["rgba(150,120,90,0.7)", "rgb(220,190,150)"],
    b: ["rgba(230,100,170,0.55)", "rgb(255,170,220)"],
    h: ["rgba(230,80,60,0.5)", "rgb(255,150,130)"],
    u: ["rgba(90,210,120,0.5)", "rgb(170,255,190)"],
    r: ["rgba(140,140,150,0.5)", "rgb(210,210,220)"],
  };

_C.$ = {
    open: !1,
    doc: null,
    sel: null,
    tool: null,
    cat: 0,
    undo: [],
    camY: 0,
    sheet: null,
    msg: null,
    nid: 1,
    drag: null,
    saveT: 0,
  };

function Cd() {
    return {
      fmt: "ydtb-level",
      v: 1,
      name: "MY LEVEL",
      lv: 11,
      len: 1.5,
      balls: 5,
      bank: 2e3,
      debt: 80,
      weight: 1,
      res: 0.5,
      grid: 8,
      waterH: null,
      wind: null,
      wzone: null,
      els: [
        { _t: "pane", y: 220, hits: 4, T: 5 },
        { _t: "pane", y: 380, hits: 6, T: 5 },
        { _t: "cup", x: 64, scale: 1, value: 30, W: 3, S: 4, T: 5 },
        { _t: "bowl", x: 210, w: 64, d: 28, t: 5, pal: 1, W: 4.5, S: 4.5, T: 5, value: 40 },
      ],
    };
  }

_C.la = (t) => Math.round((kl + Pd * t.len) * 2) / 2;

function Fd(t) {
    for (const e of t.els) e.id || (e.id = _C.$.nid++);
    return t;
  }

function HA(t, e) {
    const n = _C.at(+t.T || 5, 1, 10),
      l = (+t.hits || 1) / (2.75 + 0.25 * n);
    return _C.Ss({ T: n, S: l }, (e && e.weight) || 1) / 2;
  }

function Qy(t) {
    return t.els.filter((e) => e._t === "pane").sort((e, n) => e.y - n.y);
  }

function Rf(t) {
    const e = kl,
      n = _C.la(t),
      l = t.weight || 1,
      o = Qy(t);
    let i,
      c,
      s = [],
      f,
      u = !1;
    if (o.length) {
      i = o.map((A) => {
        const T = _C.at(+A.T || 5, 1, 10),
          C = { T, S: Math.max(0.01, (+A.hits || 1) / (2.75 + 0.25 * T)) };
        return (A.metal && (C.metal = !0), A.boss && ((C.boss = !0), (C.jack = +A.jack || 0)), C);
      });
      const k = i.map((A) => _C.Ss(A, l) / 2);
      let v = Math.max(e + 20, o[0].y);
      c = v - e;
      for (let A = 1; A < o.length; A++) {
        const T = Math.max(v + k[A - 1] + 4, o[A].y);
        (s.push(+(T - v - k[A - 1]).toFixed(2)), (v = T));
      }
      f = v + k[k.length - 1];
    } else ((i = [{ T: 1, S: 0 }]), (c = 370 - e), (f = 373.5), (u = !0));
    const d = Math.round((f + 10) * 2) / 2,
      h = Math.max(n, d + 40),
      y = (k) => {
        let v = -1,
          A = 1e9;
        return (
          o.forEach((T, C) => {
            const H = Math.abs(T.y - k);
            H < A && ((A = H), (v = C));
          }),
          v
        );
      },
      x = [],
      g = [],
      b = [];
    for (const k of t.els) {
      const v = Q4(k);
      if (k._t !== "pane") {
        if (k._t === "cup" || k._t === "bowl") {
          x.push(v);
          continue;
        }
        if (k._t === "round" || k._t === "pad") {
          g.push(v);
          continue;
        }
        if (k._t === "raw") {
          b.push(v);
          continue;
        }
        if (k._t === "spikes" || k._t === "pool" || k._t === "goo") {
          const A = y(k.y);
          if (A < 0) continue;
          v.pane = A;
        }
        (k._t === "hippo" && k.floor && (v.y = h - _C.$d), b.push(v));
      }
    }
    const m = {
      name: (t.name || "MY LEVEL").toUpperCase(),
      lvl: t.lv | 0 || 11,
      design: !0,
      editor: !0,
      goal: +t.debt || 0,
      debt: +t.debt || 0,
      ball: { weight: l },
      balls: Math.max(1, t.balls | 0),
      layerGap: 3,
      world: { fall: c, waterDepth: h - d },
      gaps: s,
      layers: i,
      hideAir: u,
      cups: x,
      bumpers: g,
      objs: b,
      lengthK: t.len,
      complexity: +((i.length + x.length + b.length) / _C.bn.p1).toFixed(2),
      attrs: { budget: 0, spent: 0, count: 0, list: [] },
    };
    return (
      o.some((k) => k.mv) &&
        (m.paneMv = o.map((k) => (k.mv ? { A: +k.mv.A || 0, P: +k.mv.P || 4, ph: +k.mv.ph || 0 } : null))),
      t.waterH != null
        ? ((m.noWater = !1),
          (m.water = { resistance: +t.res }),
          (m.waterH = _C.at(+t.waterH, 10, h - d)),
          (m.waterTop = !0))
        : ((m.noWater = !0), (m.water = { resistance: +t.res })),
      t.wind && (m.wind = { k: +t.wind.k || 1, P: +t.wind.P || 7, gust: +t.wind.gust || 2.5, ph: 0, seed: 7 }),
      t.wzone &&
        (m.wzone = { top: +t.wzone.top, bot: +t.wzone.bot, gust: +t.wzone.gust, pause: +t.wzone.pause, k: +t.wzone.k }),
      x.some((k) => k.jack) && (m.jackpot = !0),
      m
    );
  }

const BA = 'YDTB1:{"fmt":"ydtb-level","v":1,"name":"MY LEVEL","lv":11,"len":1.5,"balls":5,"bank":0,"debt":80,"weight":1,"res":0.5,"grid":8,"waterH":248,"wind":null,"wzone":null,"panes":[{"hits":10,"T":5,"y":136},{"hits":4,"T":5,"y":168}],"cups":[{"x":56,"scale":1,"value":30,"W":3,"S":4,"T":5},{"kind":"bowl","x":208,"w":80,"d":39,"t":5,"pal":1,"W":4.5,"S":4.5,"T":5,"value":40}],"bumpers":[{"kind":"round","r":9,"x":192,"y":392},{"kind":"round","r":9,"x":144,"y":384},{"kind":"round","r":9,"x":200,"y":328},{"kind":"round","r":9,"x":272,"y":496},{"kind":"round","r":18,"x":80,"y":368},{"kind":"round","r":9,"x":24,"y":400},{"kind":"round","r":9,"x":96,"y":424},{"kind":"round","r":9,"x":152,"y":464},{"kind":"round","r":9,"x":248,"y":448},{"kind":"round","r":9,"x":184,"y":512},{"kind":"round","r":9,"x":144,"y":568}],"objs":[{"k":"paddle","len":74,"tilt":0,"mv":{"ax":"x","A":60,"P":4,"ph":0},"x":44,"y":219}]}';
_C.Id = { vplate: 1, vdiv: 1, vbtn: 1 };

let K4 = !1;

const nu = { R: "236,86,74", G: "98,212,114", Y: "246,206,76", B: "90,156,250", "+": "226,242,250" },
    Zt = {
      chuteVy: 1.2,
      pitch: 48,
      dw: 18,
      ew: 9,
      wallH: 40,
      plateH: 12,
      openMs: 850,
      wrongMs: 900,
      hitMs: 650,
      flashMs: 320,
    };

let Sl = {
      name: "COLOR VAULT",
      len: 3.5,
      balls: 9,
      debt: 155,
      prize: 160,
      bonus: 3,
      floors: [
        { top: 405, socks: ["G", "Y", "R", "B", "G", "+"], seq: ["R", "G"] },
        { top: 805, socks: ["B", "R", "Y", "G", "B", "Y"], seq: ["Y", "B", "R"] },
        { top: 1205, socks: ["Y", "G", "B", "R", "G", "B"], seq: ["G", "R", "Y"] },
      ],
      slabs: [
        { x: 195, y: 345, len: 63.2, tilt: 2.82, h: 8 },
        { x: 33, y: 512.5, len: 59.5, tilt: 0.434, h: 8 },
        { x: 120, y: 530, len: 44.7, tilt: 2.678, h: 8 },
        { x: 223, y: 572.5, len: 59.5, tilt: 0.434, h: 8 },
        { x: 257, y: 532.5, len: 55.9, tilt: 2.678, h: 8 },
        { x: 33, y: 912.5, len: 59.5, tilt: 0.434, h: 8 },
        { x: 120, y: 930, len: 44.7, tilt: 2.678, h: 8 },
        { x: 223, y: 972.5, len: 59.5, tilt: 0.434, h: 8 },
        { x: 257, y: 932.5, len: 55.9, tilt: 2.678, h: 8 },
        { x: 60, y: 1347.5, len: 153.1, tilt: 0.67, h: 16 },
        { x: 228, y: 1347.5, len: 153.1, tilt: 2.472, h: 16 },
        { x: 116, y: 1410, len: 36, tilt: 1.571, h: 8 },
        { x: 172, y: 1410, len: 36, tilt: 1.571, h: 8 },
      ],
      bumpers: [],
    },
    ou = null;

function ti() {
    return (
      (!ou || ou.objs !== _C.Tt) &&
        (ou = {
          objs: _C.Tt,
          fl: Sl.floors.map(() => ({
            prog: 0,
            open: !1,
            openT: -1e9,
            wrongT: -1e9,
            hitJ: -1,
            hitT: -1e9,
            openF: null,
            chJ: -1,
            chT: -1e9,
          })),
          bonusUsed: !1,
          btn: !1,
          btnT: -1e9,
          btnF: null,
          log: [],
        }),
      ou
    );
  }

function U4() {
    const t = Sl,
      e = Math.round((kl + Pd * t.len) * 2) / 2,
      n = {
        fmt: "ydtb-level",
        v: 1,
        name: t.name,
        lv: 10,
        len: t.len,
        balls: t.balls,
        bank: 0,
        debt: t.debt,
        weight: 1,
        res: 0.5,
        grid: 8,
        waterH: null,
        wind: null,
        wzone: null,
        panes: [],
        cups: [],
        bumpers: t.bumpers.map((o) => ({ kind: "round", r: o.r || 9, x: o.x, y: o.y })),
        objs: t.slabs.map((o) => ({ k: "slab", len: o.len, h: o.h || 8, tilt: o.tilt || 0, x: o.x, y: o.y })),
      },
      l = _C.Rf(_C.is(_C.eu + JSON.stringify(n)));
    return (
      delete l.editor,
      (l.name = t.name),
      (l.lvl = 10),
      (l.vault = !0),
      t.floors.forEach((o, i) => {
        l.objs.push({ k: "vplate", fl: i, x: 144, y: o.top + Zt.wallH + Zt.plateH / 2, len: 288, h: Zt.plateH });
        for (let c = 0; c <= 6; c++) {
          const s = c === 0 || c === 6,
            f = s ? Zt.ew : Zt.dw,
            u = c === 0 ? f / 2 : c === 6 ? 288 - f / 2 : c * Zt.pitch;
          l.objs.push({ k: "vdiv", fl: i, d: c, x: u, y: o.top + Zt.wallH / 2, w: f, h: Zt.wallH });
        }
      }),
      l.objs.push({ k: "vbtn", x: 144, y: e - 5 }),
      JSON.parse(JSON.stringify(l))
    );
  }

function NA(t) {
    return t.k === "vplate"
      ? [["r", 0, 0, t.len, t.h]]
      : t.k === "vdiv"
        ? [
            ["r", 0, 0, t.w, t.h],
            ["c", 0, -t.h / 2, t.w / 2],
          ]
        : t.k === "vbtn"
          ? [
              ["r", 0, 0, 48, 10],
              ["r", 0, -8, 40, 6],
            ]
          : null;
  }

function Ef(t) {
    if (!(!_C.ut || !_C.Ot.sound))
      try {
        t === "ok"
          ? (_C.tn(880, 0.09, 0.09, "square"), _C.tn(1319, 0.13, 0.08, "square", 0.07))
          : t === "wrong"
            ? (_C.tn(233, 0.16, 0.11, "square"), _C.tn(156, 0.26, 0.11, "square", 0.13))
            : t === "open"
              ? ([392, 523, 659, 784].forEach((e, n) => _C.tn(e, 0.32, 0.09, "triangle", n * 0.08)),
                _C._o(0.7, "lowpass", 420, 0.8, 0.22, 0.28))
              : t === "bonus"
                ? (_C.tn(660, 0.08, 0.09, "square"),
                  _C.tn(990, 0.1, 0.09, "square", 0.07),
                  _C.tn(1320, 0.16, 0.09, "square", 0.14))
                : t === "dud"
                  ? _C.tn(300, 0.12, 0.06, "sine", 0, 200)
                  : t === "btn" &&
                    (_C._o(0.05, "bandpass", 2200, 2, 0.3),
                    [523, 659, 784, 1047].forEach((e, n) => _C.tn(e, 0.35, 0.11, "triangle", 0.05 + n * 0.09)));
      } catch {}
  }

function WA(t, e, n) {
    const l = ti(),
      o = Sl;
    for (let i = 0; i < o.floors.length; i++) {
      const c = l.fl[i],
        s = o.floors[i].top,
        f = s + Zt.wallH;
      if (c.open) {
        if (!((t.vch | 0) & (1 << i)) && n > f - 10 && n < f + 10 && e > 0 && e < 288) {
          const u = _C.at(Math.floor(e / Zt.pitch), 0, 5),
            d = Ld(u) + qy(u) / 2;
          ((t.vch = t.vch | 0 | (1 << i)),
            _C.ot.setPosition(t, { x: d, y: Math.max(n, f - 4) }),
            _C.ot.setVelocity(t, { x: 0, y: Zt.chuteVy }),
            _C.ot.setAngularVelocity(t, 0),
            (c.chJ = u),
            (c.chT = performance.now()),
            l.log.push({ f: _C.O, fl: i, j: u, chute: !0 }));
        }
        X4(t, e, n, s);
        continue;
      }
      if (n > s + Zt.wallH - 16 && n < s + Zt.wallH + 6) {
        const u = _C.at(Math.floor(e / Zt.pitch), 0, 5);
        return (_C.Hs(t, "VAULT"), _A(i, u), !0);
      }
      X4(t, e, n, s);
      break;
    }
    if (!l.btn && l.fl.every((i) => i.open) && Math.abs(e - 144) < 22 && n > _C.xt - 16 - _C.Et - 3 && n < _C.xt) {
      ((l.btn = !0),
        (l.btnT = performance.now()),
        (l.btnF = _C.O),
        l.log.push({ f: _C.O, btn: !0 }),
        Ef("btn"),
        _C.hl(o.prize, 144, _C.xt - 46, "VAULT OPEN!"),
        _C.de.length && _C.de[_C.de.length - 1].txt[0] === "+" && _C.de.pop());
      for (let i = 0; i < 22; i++)
        _C.At.push({
          t: "coin",
          x: 144 + (_C._() * 2 - 1) * 8,
          y: _C.xt - 20,
          vx: (_C._() * 2 - 1) * 1.3,
          vy: -1 - _C._() * 1.6,
          life: 70,
          max: 70,
        });
    }
    return !1;
  }

function X4(t, e, n, l) {
    if (n > l - 26 && n < l - 4 && t.speed < 0.3) {
      const o = Math.round(e / Zt.pitch),
        i = e - o * Zt.pitch;
      if (o > 0 && o < 6 && Math.abs(i) < 4) {
        const c = Math.abs(i) > 0.3 ? Math.sign(i) : t.no % 2 ? 1 : -1;
        _C.ot.setVelocity(t, { x: c * 0.9, y: t.velocity.y });
      } else
        e < Zt.ew + _C.Et + 2
          ? _C.ot.setVelocity(t, { x: 0.9, y: t.velocity.y })
          : e > 288 - Zt.ew - _C.Et - 2 && _C.ot.setVelocity(t, { x: -0.9, y: t.velocity.y });
    }
  }

function _A(t, e) {
    const n = ti(),
      l = Sl,
      o = l.floors[t],
      i = n.fl[t],
      c = o.socks[e],
      s = performance.now();
    if (((i.hitJ = e), (i.hitT = s), n.log.push({ f: _C.O, fl: t, j: e, c, prog: i.prog }), c === "+")) {
      n.bonusUsed
        ? Ef("dud")
        : ((n.bonusUsed = !0),
          (_C.Kt += l.bonus),
          (_C.ci += l.bonus),
          (_C.zc = _C.O),
          (_C.Je = { txt: "+" + l.bonus + " BALLS", t: s, col: "rgb(127,227,255)" }),
          Ef("bonus"));
      return;
    }
    c === o.seq[i.prog]
      ? (i.prog++, i.prog >= o.seq.length ? z4(t) : Ef("ok"))
      : ((i.prog = c === o.seq[0] ? 1 : 0),
        (i.wrongT = s),
        Ef("wrong"),
        (_C.Je = { txt: "WRONG ORDER", t: s, col: "rgb(240,120,110)" }));
  }

function z4(t) {
    const e = ti(),
      n = e.fl[t];
    ((n.open = !0), (n.openT = performance.now()), (n.openF = _C.O));
    for (const o of _C.Tt) o.k === "vplate" && o.fl === t && o.body && (_C.jt.remove(_C.xe, o.body), (o.body = null));
    ((_C.Je = {
      txt: e.fl.every((o) => o.open) ? "ALL FLOORS OPEN" : "FLOOR " + (t + 1) + " OPEN",
      t: n.openT,
      col: "rgb(150,255,170)",
    }),
      Ef("open"),
      (_C.me = Math.max(_C.me, 2)));
    for (let o = 0; o < 24; o++)
      _C.At.push({
        t: "spark",
        x: _C._() * 288,
        y: Sl.floors[t].top + Zt.wallH + Zt.plateH / 2,
        vx: (_C._() * 2 - 1) * 1.2,
        vy: -_C._() * 1.2,
        life: 30 + _C._() * 20,
        max: 50,
      });
  }

const vR = (t) => (t < 0 ? 0 : t > 1 ? 1 : 1 - Math.pow(1 - t, 3));

function Ld(t) {
    return t * Zt.pitch + (t === 0 ? Zt.ew : Zt.dw / 2);
  }

function qy(t) {
    return (t + 1) * Zt.pitch - (t === 5 ? Zt.ew : Zt.dw / 2) - Ld(t);
  }

function j4(t, e, n) {
    const l = ti(),
      o = l.fl[t],
      i = Sl.floors[t];
    return n - o.wrongT < Zt.wrongMs
      ? Math.floor((n - o.wrongT) / 150) % 2
        ? ["70,30,30", 0.9]
        : ["240,90,80", 1]
      : o.open
        ? Math.floor((n - o.openT) / 110) % 2
          ? [nu[i.seq[e]], 1]
          : ["255,255,240", 1]
        : e < o.prog
          ? [nu[i.seq[e]], 1]
          : [nu[i.seq[e]], 0.28];
  }

function Zy(t, e, n) {
    const l = ti(),
      o = l.fl[t],
      i = Sl.floors[t],
      c = i.top,
      s = c + Zt.wallH;
    if (n !== "plate") {
      (_C.a.save(), (_C.a.shadowColor = "rgba(0,0,0,0)"));
      const h = (y, x, g, b, m, k = 0, v = Math.PI * 2) => {
        ((_C.a.fillStyle = m), _C.a.beginPath(), _C.a.ellipse(y, x, g, b, 0, k, v), _C.a.fill());
      };
      for (let y = 0; y < 6; y++) {
        const x = Ld(y),
          g = qy(y),
          b = i.socks[y],
          m = b === "+" && l.bonusUsed,
          k = m ? "120,126,134" : nu[b],
          v = o.hitJ === y && e - o.hitT < Zt.hitMs,
          A = v ? 1 - (e - o.hitT) / Zt.hitMs : 0,
          T = x + g / 2,
          C = o.open,
          H = C && o.chJ === y && e - o.chT < Zt.hitMs,
          I = H ? 1 - (e - o.chT) / Zt.hitMs : 0;
        _C.N("rgba(6,8,12,0.62)", x, c - 2, g, Zt.wallH + 2);
        const D = g / 2 - 3.5,
          W = 4.2,
          z = c + 12,
          q = s - 3;
        if ((h(T + 1, s - 0.5, D + 1.5, 2.2, "rgba(0,0,0,0.45)"), C)) {
          (_C.N("rgba(8,10,16,0.9)", T - D + 3, z, 2 * D - 6, s - z),
            _C.N("rgba(" + k + ",0.5)", T - D + 3, z, 1.5, s - z),
            _C.N("rgba(" + k + ",0.35)", T + D - 4.5, z, 1.5, s - z));
          for (let it = 0; it < 3; it++) {
            const rt = z + 8 + it * 7;
            ((_C.a.fillStyle = "rgba(" + k + "," + (0.35 + 0.55 * I + 0.1 * it).toFixed(2) + ")"),
              _C.a.beginPath(),
              _C.a.moveTo(T - 4, rt),
              _C.a.lineTo(T + 4, rt),
              _C.a.lineTo(T, rt + 3.5),
              _C.a.closePath(),
              _C.a.fill());
          }
          ((_C.a.fillStyle = "rgb(62,68,80)"),
            _C.a.beginPath(),
            _C.a.moveTo(T - D, z),
            _C.a.lineTo(T - D + 3, s),
            _C.a.lineTo(T - D + 5.5, s),
            _C.a.lineTo(T - D + 2.5, z),
            _C.a.closePath(),
            _C.a.fill(),
            (_C.a.fillStyle = "rgb(46,50,60)"),
            _C.a.beginPath(),
            _C.a.moveTo(T + D, z),
            _C.a.lineTo(T + D - 3, s),
            _C.a.lineTo(T + D - 5.5, s),
            _C.a.lineTo(T + D - 2.5, z),
            _C.a.closePath(),
            _C.a.fill());
        } else {
          ((_C.a.fillStyle = "rgb(52,57,68)"),
            _C.a.beginPath(),
            _C.a.moveTo(T - D, z),
            _C.a.lineTo(T - D + 3, q - 2),
            _C.a.quadraticCurveTo(T, q + 3, T + D - 3, q - 2),
            _C.a.lineTo(T + D, z),
            _C.a.closePath(),
            _C.a.fill(),
            (_C.a.fillStyle = "rgb(96,104,118)"),
            _C.a.beginPath(),
            _C.a.moveTo(T - D + 0.8, z),
            _C.a.lineTo(T - D + 3.6, q - 2),
            _C.a.lineTo(T - D + 5, q - 1.5),
            _C.a.lineTo(T - D + 2.4, z),
            _C.a.closePath(),
            _C.a.fill(),
            (_C.a.fillStyle = "rgb(34,38,46)"),
            _C.a.beginPath(),
            _C.a.moveTo(T + D - 0.8, z),
            _C.a.lineTo(T + D - 3.6, q - 2),
            _C.a.lineTo(T + D - 5, q - 1.5),
            _C.a.lineTo(T + D - 2.4, z),
            _C.a.closePath(),
            _C.a.fill(),
            _C.a.save(),
            _C.a.beginPath(),
            _C.a.moveTo(T - D + 2.2, z),
            _C.a.lineTo(T - D + 4.4, q - 3),
            _C.a.quadraticCurveTo(T, q + 1.5, T + D - 4.4, q - 3),
            _C.a.lineTo(T + D - 2.2, z),
            _C.a.closePath(),
            _C.a.clip(),
            _C.N("rgb(12,14,20)", T - D, z, 2 * D, s - z));
          const it = _C.a.createLinearGradient(0, z + 6, 0, q);
          (it.addColorStop(0, "rgba(" + k + "," + (0.55 + 0.35 * A).toFixed(2) + ")"),
            it.addColorStop(1, "rgba(" + k + "," + (0.95).toFixed(2) + ")"),
            (_C.a.fillStyle = it),
            _C.a.fillRect(T - D, z + 7, 2 * D, s - z),
            _C.N("rgba(255,255,255," + (0.18 + 0.4 * A).toFixed(2) + ")", T - D + 5, q - 5, 5, 1.5),
            _C.a.restore(),
            b === "+" &&
              _C.G(
                m ? "USED" : "+" + Sl.bonus,
                T,
                z + 13,
                1,
                m ? "rgb(150,156,162)" : "rgb(225,246,255)",
                1,
                "S",
                2 * D - 8,
              ));
        }
        (h(T, z, D + 1.2, W + 1.2, "rgb(28,31,38)"),
          h(T, z, D + 0.4, W + 0.5, "rgb(160,168,182)"),
          h(T, z + 0.6, D - 0.6, W - 0.4, "rgb(96,104,118)"),
          h(T, z + 0.4, D - 1.8, W - 1.4, C ? "rgb(6,8,12)" : "rgb(10,12,18)"),
          C || h(T, z + 1.2, D - 2.6, W - 2.2, "rgba(" + k + ",0.35)"),
          (_C.a.fillStyle = "rgb(214,220,230)"),
          _C.a.beginPath(),
          _C.a.ellipse(T, z, D - 0.2, W, 0, Math.PI * 1.08, Math.PI * 1.55),
          _C.a.lineTo(T + (D - 1.6) * Math.cos(Math.PI * 1.55), z + (W - 0.9) * Math.sin(Math.PI * 1.55)),
          _C.a.ellipse(T, z, D - 1.6, W - 0.9, 0, Math.PI * 1.55, Math.PI * 1.08, !0),
          _C.a.closePath(),
          _C.a.fill());
      }
      _C.a.restore();
      for (let y = 0; y <= 6; y++) {
        const x = y === 0 || y === 6,
          g = x ? Zt.ew : Zt.dw,
          b = y === 0 ? g / 2 : y === 6 ? 288 - g / 2 : y * Zt.pitch,
          m = b - g / 2;
        (_C.N("rgb(30,34,42)", m, c, g, Zt.wallH),
          _C.N("rgb(96,104,118)", m + 1, c, g - 2, Zt.wallH),
          _C.N("rgb(150,158,172)", m + 1, c, 1.5, Zt.wallH),
          _C.N("rgb(60,66,78)", m + g - 2.5, c, 1.5, Zt.wallH),
          (_C.a.fillStyle = "rgb(30,34,42)"),
          _C.a.beginPath(),
          _C.a.arc(b, c, g / 2, Math.PI, 0),
          _C.a.fill(),
          (_C.a.fillStyle = "rgb(110,118,132)"),
          _C.a.beginPath(),
          _C.a.arc(b, c + 0.5, g / 2 - 1, Math.PI, 0),
          _C.a.fill(),
          (_C.a.fillStyle = "rgb(176,184,198)"),
          _C.a.fillRect(b - g / 4 - 1, c - g / 2 + 2.5, 2, 1.5));
        for (let k = c + 8; k < s - 4; k += 12)
          (_C.N("rgb(40,44,52)", b - 1, k, 2, 2), _C.N("rgb(190,196,210)", b - 1, k, 1, 1));
      }
    }
    if (n === "row") return;
    (_C.N("rgb(30,34,42)", 0, s, 288, Zt.plateH),
      _C.N("rgb(88,94,108)", 0, s + 1, 288, Zt.plateH - 2),
      _C.N("rgb(150,158,172)", 0, s + 1, 288, 1.5),
      _C.a.save(),
      (_C.a.shadowColor = "rgba(0,0,0,0)"));
    for (let h = 0; h < 288; h += 8) _C.N(h % 16 ? "rgb(34,30,26)" : "rgb(206,166,52)", h, s + Zt.plateH - 4, 8, 2.5);
    const f = i.seq.length,
      u = f * 9 + (f - 1) * 7 + 10,
      d = 144 - u / 2;
    _C.N("rgb(18,20,26)", d, s + 1.5, u, 7);
    for (let h = 0; h < f; h++) {
      const y = d + 5 + h * 16,
        [x, g] = j4(t, h, e);
      (_C.N("rgba(" + x + "," + g + ")", y, s + 2.5, 9, 5),
        g >= 1 && _C.N("rgba(255,255,255,0.6)", y + 1, s + 3, 3, 1),
        h < f - 1 &&
          (_C.N("rgba(127,227,255,0.55)", y + 11, s + 4, 2, 2), _C.N("rgba(127,227,255,0.55)", y + 13, s + 4.5, 1, 1)));
    }
    _C.a.restore();
  }

function YA(t) {
    const e = performance.now();
    if (t.k === "vbtn") {
      const u = ti(),
        d = u.btn ? Math.min(1, (e - u.btnT) / 120) : 0,
        h = u.fl.every((b) => b.open),
        y = t.y;
      (_C.N("rgb(30,34,42)", t.x - 24, y - 5, 48, 10),
        _C.N("rgb(96,104,118)", t.x - 23, y - 4, 46, 8),
        _C.N("rgb(150,158,172)", t.x - 23, y - 4, 46, 1.5));
      const x = y - 11 + 3 * d,
        g = u.btn ? "120,240,150" : "232,70,60";
      if (
        (_C.N("rgb(70,20,18)", t.x - 20, x, 40, 6),
        _C.N("rgb(" + g + ")", t.x - 19, x, 38, 4.5),
        _C.N("rgba(255,255,255,0.55)", t.x - 16, x + 1, 10, 1.5),
        _C.a.save(),
        (_C.a.shadowColor = "rgba(0,0,0,0)"),
        _C.G("PUSH", t.x, y - 2.5, 1, h && !u.btn ? "rgb(127,227,255)" : "rgb(150,156,162)", 1, "S", 44),
        h && !u.btn)
      ) {
        const b = 0.25 + 0.2 * Math.sin(e / 260);
        ((_C.a.fillStyle = "rgba(232,70,60," + b.toFixed(2) + ")"), _C.a.fillRect(t.x - 21, x - 2, 42, 1));
      }
      _C.a.restore();
      return;
    }
    if (t.k !== "vplate") return;
    const n = ti().fl[t.fl];
    if (!n) return;
    let l = 0;
    if ((n.open && (l = 1), !n.open)) {
      Zy(t.fl, e);
      return;
    }
    Zy(t.fl, e, "row");
    const o = Sl.floors[t.fl].top,
      i = o + Zt.wallH,
      c = Zt.plateH,
      s = 46;
    _C.a.save();
    const f = _C.a.createLinearGradient(0, i, 0, i + s);
    (f.addColorStop(0, "rgba(2,3,6,0.96)"),
      f.addColorStop(0.55, "rgba(4,6,11,0.8)"),
      f.addColorStop(1, "rgba(6,8,14,0)"),
      (_C.a.fillStyle = f),
      _C.a.fillRect(0, i, 288, s),
      _C.N("rgba(0,0,0,0.55)", 0, i, 288, 2));
    for (const u of [0, 1]) {
      const d = u ? 284 : 0;
      (_C.N("rgb(30,34,42)", d, i, 4, s - 8), _C.N("rgb(80,86,100)", d + (u ? 0 : 1), i, 1.5, s - 8));
    }
    for (let u = 0; u < 3; u++) {
      const d = i + 8 + u * 10;
      _C.N("rgba(120,130,150," + (0.22 - 0.06 * u).toFixed(2) + ")", 8, d, 272, 1);
    }
    if ((_C.a.restore(), !(l >= 1)))
      for (const u of [-1, 1])
        (_C.a.save(),
          _C.a.beginPath(),
          _C.a.rect(u < 0 ? -200 : 144, 0, 344, 99999),
          _C.a.clip(),
          _C.a.translate(u * l * 150, 0),
          (_C.a.globalAlpha = 1 - 0.35 * l),
          Zy(t.fl, e, "plate"),
          _C.a.restore());
  }

function GA() {
    const t = ti(),
      e = Sl;
    _C.a.save();
    for (let n = 0; n < e.floors.length; n++) {
      const l = t.fl[n].open,
        o = e.floors[n],
        i = o.top;
      for (let c = 0; c < 6; c++) {
        const s = Ld(c),
          f = qy(c),
          u = o.socks[c],
          d = u === "+" && t.bonusUsed ? "120,126,134" : nu[u];
        (_C.N("rgba(" + d + "," + (l ? 0.08 : 0.13) + ")", s, i + 16, f, Zt.wallH - 16),
          _C.N("rgba(255,255,255,0.16)", s, i + 16, f, 1),
          _C.N("rgba(255,255,255,0.10)", s + 2, i + 17, 1, Zt.wallH - 18));
      }
    }
    _C.a.restore();
  }

function VA() {
    if (_C.Ao || (_C.E && _C.E.intro)) return;
    _C.a.save();
    const t = _C.a.createLinearGradient(0, 0, 0, 64);
    (t.addColorStop(0, "rgba(5,8,14,0.94)"),
      t.addColorStop(0.86, "rgba(5,8,14,0.9)"),
      t.addColorStop(1, "rgba(5,8,14,0)"),
      (_C.a.fillStyle = t),
      _C.a.fillRect(0, 0, _C.S, 64),
      _C.a.restore());
  }

function KA() {
    const t = ti(),
      e = Sl,
      n = performance.now();
    if ((_C.kn && _C.kn.t != null && n - _C.kn.t < _C.o2) || t.btn) return;
    const l = t.fl.findIndex((x) => !x.open),
      o = 45,
      i = 12,
      c = "rgb(127,227,255)";
    if ((_C.a.save(), l < 0)) {
      const x = "DROP ON THE BUTTON",
        g = _C.wt(x, 1, "S"),
        b = g + 12;
      (_C.N("rgba(6,10,14,0.62)", 144 - b / 2, o, b, i),
        (_C.a.strokeStyle = "rgba(127,227,255,0.35)"),
        (_C.a.lineWidth = 0.5),
        _C.a.strokeRect(144 - b / 2 + 0.25, o + 0.25, b - 0.5, i - 0.5),
        _C.G(x, 144, o + 3, 1, c, 1, "S", b - 8),
        _C.a.restore());
      return;
    }
    const s = e.floors[l],
      f = s.seq.length,
      u = "FLOOR " + (l + 1),
      d = _C.wt(u, 1, "S"),
      h = 6 + d + 6 + f * 9 + (f - 1) * 7 + 6,
      y = 144 - h / 2;
    (_C.N("rgba(6,10,14,0.62)", y, o, h, i),
      (_C.a.strokeStyle = "rgba(127,227,255,0.35)"),
      (_C.a.lineWidth = 0.5),
      _C.a.strokeRect(y + 0.25, o + 0.25, h - 0.5, i - 0.5),
      _C.G(u, y + 6 + d / 2, o + 3, 1, c, 1, "S"));
    for (let x = 0; x < f; x++) {
      const g = y + 6 + d + 6 + x * 16,
        [b, m] = j4(l, x, n);
      (_C.N("rgba(" + b + "," + m + ")", g, o + 3, 9, 6),
        m >= 1 && _C.N("rgba(255,255,255,0.6)", g + 1, o + 3.5, 3, 1),
        x < f - 1 &&
          (_C.N("rgba(127,227,255,0.6)", g + 11, o + 5, 2, 2), _C.N("rgba(127,227,255,0.6)", g + 13, o + 5.5, 1, 1)));
    }
    _C.a.restore();
  }

let $4 = null,
    aa = null;

function UA() {
    const t = ti(),
      e = performance.now();
    $4 !== t && (($4 = t), (aa = null));
    for (let o = 0; o < t.fl.length; o++) {
      const i = t.fl[o];
      i.open && i.vSeen !== !0 && ((i.vSeen = !0), e - i.openT < 400 && (aa = { i: o, t0: e, from: _C.vt, mid: null }));
    }
    if (!aa && !_C.nt && _C.rn && _C.If == null && !_C.Wo && Math.abs(_C.Vo) < 0.05)
      for (const i of Sl.floors) {
        const c = i.top - Zt.dw / 2 - 2 - _C.vt,
          s = i.top + Zt.wallH + Zt.plateH - _C.vt;
        if (s > 458 && c < _C.X) {
          const f = s - 458,
            u = c - _C.X;
          let d = Math.abs(f) <= Math.abs(u) ? f : u;
          const h = _C.at(_C.vt + d, 0, _C.wn());
          ((d = h - _C.vt), Math.abs(d) > 0.3 ? ((_C.vt += d * Math.min(1, 0.2)), (_C.Ol = _C.O)) : (_C.vt = h));
          break;
        }
      }
    if (!aa) return;
    const n = e - aa.t0;
    if (n > 2100 || _C.nt || _C.rn || _C.Wo) {
      aa = null;
      return;
    }
    const l = _C.at(Sl.floors[aa.i].top - _C.X * 0.58, 0, _C.wn());
    if (n < 450) {
      const o = n / 450,
        i = o * o * (3 - 2 * o);
      _C.vt = aa.from + (l - aa.from) * i;
    } else if (n < 1400) _C.vt = l;
    else {
      aa.mid == null && (aa.mid = _C.vt);
      const o = (n - 1400) / 700,
        i = o * o * (3 - 2 * o);
      _C.vt = aa.mid * (1 - i);
    }
    _C.vt = _C.at(_C.vt, 0, _C.wn());
  }

function XA() {
    return {
      def: () => JSON.parse(JSON.stringify(Sl)),
      setDef(t) {
        return ((Sl = t), (ou = null), !0);
      },
      cfg: () => _C.U4(),
      st: () => {
        const t = ti();
        return {
          vault: !!(_C.B && _C.B.vault),
          fl: t.fl.map((e) => ({ prog: e.prog, open: e.open, openF: e.openF })),
          bonusUsed: t.bonusUsed,
          btn: t.btn,
          btnF: t.btnF,
          log: t.log.slice(),
          ballsLeft: _C.Kt,
          extraBalls: _C.ci,
          bank: _C.Q,
          earned: _C.Ca,
          state: _C.yt,
          frame: _C.O,
          FY: _C.xt,
          hand: +_C.et.x.toFixed(2),
          camY: +_C.vt.toFixed(1),
          flying: _C.Wt.length,
          balls: _C.Wt.map((e) => ({
            no: e.no,
            x: +e.position.x.toFixed(1),
            y: +e.position.y.toFixed(1),
            sp: +e.speed.toFixed(3),
          })),
        };
      },
      setBalls(t) {
        return ((_C.Kt = t), _C.yt !== "aim" && ((_C.yt = "aim"), _C._r()), _C.Kt);
      },
      clearBalls() {
        for (const t of _C.Wt.slice()) _C.Hs(t, "TEST");
        return !0;
      },
      resetBtn() {
        const t = ti();
        return ((t.btn = !1), !0);
      },
      forceOpen(t) {
        return (z4(t), !0);
      },
      jit(t) {
        return ((K4 = !!t), K4);
      },
      reseed(t) {
        return ((_C.Gh = _C.cl(t >>> 0)), !0);
      },
      lastRel() {
        const t = _C.Wt[_C.Wt.length - 1];
        return t ? { x: t.position.x, vx: t.velocity.x, a: t.angle, w: t.angularVelocity } : null;
      },
      spawn(t, e, n, l) {
        (_C.Kt++, (_C.yt = "aim"), (_C.et.x = _C.et.tx = t), (_C.et.vx = 0), _C.Fn());
        const o = _C.ge;
        return (_C.ot.setPosition(o, { x: t, y: e }), _C.ot.setVelocity(o, { x: n || 0, y: l || 0 }), o.no);
      },
      camHold: () => aa && { ...aa },
      cam(t) {
        return ((_C.rn = !0), (_C.Cl = !1), (_C.vt = t), (_C.Ol = _C.O), _C.vt);
      },
      plates: () =>
        _C.Tt.filter((t) => _C.Id[t.k]).map((t) => ({ k: t.k, fl: t.fl, d: t.d, x: t.x, y: t.y, body: !!t.body })),
    };
  }

function J4() {
    if (!_C.B || !_C.B.vault) return 1;
    const t = Sl;
    let e = 1;
    for (const n of t.floors) {
      const l = n.top - _C.vt;
      n.top + Zt.wallH + Zt.plateH - _C.vt - Zt.plateH > 466 && l < 506 && (e = Math.min(e, 0.22));
    }
    return e;
  }

function zA() {
    return _C.B && _C.B.vault ? Math.max(0, Math.min(1, 1 - _C.vt / 36)) : 1;
  }

function jA(t) {
    const e = Y4[t - 11],
      n = _C.Rf(_C.is(e));
    return (delete n.editor, (n.lvl = t), JSON.parse(JSON.stringify(n)));
  }

function $A() {
    const t = _C.Rf(_C.is(BA));
    return (
      (t.name = (t.name || "MY LEVEL").toUpperCase()),
      (t.lvl = 11),
      delete t.editor,
      JSON.parse(JSON.stringify(t))
    );
  }

function Q4(t) {
    if (t._t === "raw") return JSON.parse(JSON.stringify(t.raw || { k: "star", x: t.x, y: t.y }));
    const e = {};
    t._t === "bowl"
      ? (e.kind = "bowl")
      : t._t === "round"
        ? (e.kind = "round")
        : t._t === "pad"
          ? (e.kind = "pad")
          : t._t !== "cup" && t._t !== "pane" && (e.k = t._t);
    for (const n in t) {
      if (n === "id" || n === "_t" || n === "raw") continue;
      const l = t[n];
      l == null || l === !1 || (e[n] = typeof l == "number" ? $y(l) : l);
    }
    (t._t === "vessel" && (e.floorV = !0),
      t._t === "paddle" &&
        (t.fan
          ? ((e.fan = 1), t.fanOn > 0 || (delete e.fanOn, delete e.fanOff))
          : (delete e.fanK, delete e.fanOn, delete e.fanOff)),
      t._t === "pane" && !t.boss && delete e.jack,
      e.mv && (e.mv = Object.fromEntries(Object.entries(e.mv).map(([n, l]) => [n, typeof l == "number" ? $y(l) : l]))),
      e.move && (e.move = Object.fromEntries(Object.entries(e.move).map(([n, l]) => [n, $y(l)]))));
    for (const n of ["sticky", "float", "onFloor", "floor", "metal", "boss", "jack"])
      e[n] === !0 && (e[n] = n === "jack" && t._t === "pane" ? e[n] : !0);
    return e;
  }

function q4(t) {
    const e = {
      fmt: "ydtb-level",
      v: 1,
      name: t.name,
      lv: t.lv,
      len: t.len,
      balls: t.balls,
      bank: t.bank,
      debt: t.debt,
      weight: t.weight,
      res: t.res,
      grid: t.grid,
      waterH: t.waterH,
      wind: t.wind ? { ...t.wind } : null,
      wzone: t.wzone ? { ...t.wzone } : null,
      panes: [],
      cups: [],
      bumpers: [],
      objs: [],
    };
    for (const n of t.els) {
      const l = Q4(n);
      n._t === "pane"
        ? e.panes.push(l)
        : n._t === "cup" || n._t === "bowl"
          ? e.cups.push(l)
          : n._t === "round" || n._t === "pad"
            ? e.bumpers.push(l)
            : e.objs.push(l);
    }
    return (e.panes.sort((n, l) => n.y - l.y), e);
  }

function Pf(t) {
    return _C.eu + JSON.stringify(_C.q4(t || _C.$.doc));
  }

function is(t) {
    ((t = String(t || "").trim()), t.startsWith(_C.eu) && (t = t.slice(_C.eu.length)));
    const e = JSON.parse(t);
    if (!e || e.fmt !== "ydtb-level") throw new Error("NOT A LEVEL CODE");
    if ((e.v | 0) > 1) throw new Error("NEWER FORMAT V" + e.v);
    const n = { ..._C.Cd(), els: [] };
    for (const l of ["name", "lv", "len", "balls", "bank", "debt", "weight", "res", "grid", "waterH", "wind", "wzone"])
      l in e && (n[l] = e[l]);
    n.len = _C.at(+n.len || 1, 1, 8);
    for (const l of e.panes || []) n.els.push({ _t: "pane", ...l });
    for (const l of e.cups || []) {
      const o = { ...l };
      (delete o.kind, n.els.push({ _t: l.kind === "bowl" ? "bowl" : "cup", ...o }));
    }
    for (const l of e.bumpers || []) {
      const o = { ...l };
      (delete o.kind, n.els.push({ _t: l.kind === "pad" ? "pad" : "round", ...o }));
    }
    for (const l of e.objs || []) {
      const o = { ...l };
      (delete o.k,
        delete o.pane,
        delete o.floorV,
        o.fan && (o.fan = !0),
        _C.Ma[l.k] && l.k !== "raw"
          ? n.els.push({ _t: l.k, ...o })
          : n.els.push({ _t: "raw", x: +l.x || 144, y: +l.y || 200, raw: l }));
    }
    return _C.Fd(n);
  }

function Aa(t) {
    clearTimeout(_C.$.saveT);
    const e = () => {
      try {
        localStorage.setItem(_C.Tf, _C.Pf());
      } catch {}
    };
    t ? e() : (_C.$.saveT = setTimeout(e, 250));
  }

function JA() {
    try {
      const t = localStorage.getItem(_C.Tf);
      if (t) return _C.is(t);
    } catch {}
    return _C.Fd(_C.Cd());
  }

function Fi() {
    try {
      return JSON.parse(localStorage.getItem(G4) || "{}") || {};
    } catch {
      return {};
    }
  }

function Dd(t) {
    try {
      localStorage.setItem(G4, JSON.stringify(t));
    } catch {}
  }

function lu() {
    (_C.$.undo.push(JSON.stringify(_C.$.doc)), _C.$.undo.length > 80 && _C.$.undo.shift());
  }

function ic(t, e) {
    (e || _C.lu(), t(), _C.Aa(), r0());
  }

function Z4() {
    const t = _C.$.undo.pop();
    return t
      ? ((_C.$.doc = JSON.parse(t)), _C.$.sel && !_C.$.doc.els.some((e) => e.id === _C.$.sel) && (_C.$.sel = null), _C.Aa(), _C.fn(), !0)
      : (Ln("NOTHING TO UNDO"), !1);
  }

const rs = (t) => {
    const e = +_C.$.doc.grid || 0;
    return e ? Math.round(t / e) * e : Math.round(t * 2) / 2;
  };

function ss(t, e) {
    const n = e.split(".");
    let l = t;
    for (const o of n) {
      if (l == null) return;
      l = l[o];
    }
    return l;
  }

function tw(t, e, n) {
    const l = e.split(".");
    let o = t;
    for (let i = 0; i < l.length - 1; i++) (o[l[i]] == null && (o[l[i]] = {}), (o = o[l[i]]));
    o[l[l.length - 1]] = n;
  }

function ew(t, e, n) {
    const l = typeof t == "string" ? _C.Od[t] : t;
    if (!l) return null;
    const o = _C.$.doc,
      i = _C.la(o);
    let c = null;
    return (
      ic(() => {
        const s = JSON.parse(JSON.stringify(l.p));
        if (
          (delete s._t,
          (c = { _t: l._t, ...s, id: _C.$.nid++ }),
          c._t === "pane"
            ? (c.y = _C.at(rs(n), kl + 25, i - 60))
            : ((c.x = _C.at(rs(e), 0, 288)), _C.Ma[c._t].fl || (c.y = _C.at(rs(n), kl + 10, i))),
          c._t === "worm")
        ) {
          const f = new Set(o.els.filter((h) => h._t === "worm").map((h) => h.pair));
          let u = 1;
          for (; f.has(u);) u++;
          ((c.pair = u), o.els.push(c));
          const d = {
            _t: "worm",
            x: _C.at(c.x > 144 ? c.x - 96 : c.x + 96, 12, 276),
            y: _C.at(c.y + 64, kl + 10, i - 20),
            pair: u,
            id: _C.$.nid++,
          };
          o.els.push(d);
          return;
        }
        if (
          (c._t === "portal" &&
            ((c.x2 = _C.at(c.x > 144 ? c.x - 96 : c.x + 96, 12, 276)), (c.y2 = _C.at(c.y + 64, kl + 10, i - 20))),
          c._t === "spikes" || c._t === "pool" || c._t === "goo")
        ) {
          const f = Qy(o);
          if (f.length) {
            let u = f[0];
            for (const d of f) Math.abs(d.y - c.y) < Math.abs(u.y - c.y) && (u = d);
            c.y = u.y;
          }
        }
        (c._t === "hippo" && c.y > i - 40 && (c.floor = !0), o.els.push(c));
      }),
      (_C.$.sel = c.id),
      _C.fn(),
      c.id
    );
  }

function Ul(t) {
    return _C.$.doc.els.find((e) => e.id === t) || null;
  }

function nw(t) {
    return (
      (t = t || _C.$.sel),
      _C.Ul(t)
        ? (ic(() => {
            _C.$.doc.els = _C.$.doc.els.filter((e) => e.id !== t);
          }),
          _C.$.sel === t && (_C.$.sel = null),
          _C.fn(),
          !0)
        : !1
    );
  }

function ow(t) {
    const e = _C.Ul(t || _C.$.sel);
    if (!e) return null;
    let n = null;
    return (
      ic(() => {
        ((n = { ...JSON.parse(JSON.stringify(e)), id: _C.$.nid++ }),
          e._t === "pane"
            ? (n.y = Math.min(e.y + 40, _C.la(_C.$.doc) - 60))
            : ((n.x = _C.at(e.x + 24, 0, 288)), _C.Ma[e._t].fl || (n.y = e.y + 16)),
          _C.$.doc.els.push(n));
      }),
      (_C.$.sel = n.id),
      _C.fn(),
      n.id
    );
  }

function lw(t, e, n) {
    const l = _C.Ul(t);
    if (!l) return !1;
    const o = _C.la(_C.$.doc);
    if (
      (l._t === "pane"
        ? (l.y = _C.at(rs(n), kl + 25, o - 60))
        : ((l.x = _C.at(rs(e), 0, 288)),
          !_C.Ma[l._t].fl &&
            !(l._t === "hippo" && l.floor) &&
            !(l._t === "shot" && l.onFloor) &&
            (l.y = _C.at(rs(n), kl + 10, o))),
      l._t === "spikes" || l._t === "pool" || l._t === "goo")
    ) {
      const i = Qy(_C.$.doc);
      if (i.length) {
        let c = i[0];
        for (const s of i) Math.abs(s.y - l.y) < Math.abs(c.y - l.y) && (c = s);
        l.y = c.y;
      }
    }
    return !0;
  }

function au(t, e, n) {
    const l = _C.Ul(t);
    return l
      ? (ic(() => {
          tw(l, e, n);
        }),
        _C.fn(),
        !0)
      : !1;
  }

function aw(t, e) {
    const n = _C.Ma[t._t];
    if (e.startsWith("mv.") || e.startsWith("move.")) {
      const l = e.split(".")[1];
      return l === "A"
        ? [e, "RANGE", 0, 288, 2]
        : l === "P"
          ? [e, "PERIOD S", 0.5, 20, 0.1]
          : [e, "PHASE", 0, 6.3, 0.1];
    }
    return n.f.find((l) => l[0] === e);
  }

function QA(t, e, n) {
    const l = _C.Ul(t),
      o = aw(l, e);
    if (!l || !o) return;
    let i = +_C.ss(l, e);
    (isFinite(i) || (i = e === "hits" && (l._t === "cup" || l._t === "bowl") ? 3 : o[2]),
      (i =
        e === "hits" && (l._t === "cup" || l._t === "bowl")
          ? Math.max(1, Math.round(i + n * o[4]))
          : _C.at(+(i + n * o[4]).toFixed(4), o[2], o[3])),
      _C.au(t, e, i));
  }

const iu = [
    ["lv", "LEVEL NUMBER", 1, 200, 1],
    ["len", "MAP LENGTH", 1, 8, 0.25],
    ["balls", "STARTING BALLS", 1, 50, 1],
    ["bank", "STARTING MONEY $", 0, 1e5, 5],
    ["debt", "DEBT $", 0, 1e5, 5],
    ["weight", "BALL WEIGHT", 0.25, 10, 0.25],
    ["waterH", "WATER HEIGHT", 10, 3e3, 2],
    ["res", "WATER DRAG", 0, 1, 0.05],
    ["wind.k", "WIND POWER", 0.2, 3, 0.1],
    ["wind.P", "WIND EVERY S", 2, 20, 0.5],
    ["wind.gust", "GUST S", 0.5, 10, 0.5],
    ["wzone.top", "ZONE TOP Y", 110, 4e3, 2],
    ["wzone.bot", "ZONE BOTTOM Y", 110, 4e3, 2],
    ["wzone.gust", "ZONE GUST S", 0.5, 10, 0.1],
    ["wzone.pause", "ZONE PAUSE S", 0, 10, 0.1],
    ["wzone.k", "ZONE POWER", 0.2, 6, 0.1],
  ];

function Of(t, e) {
    const n = iu.find((l) => l[0] === t);
    (ic(() => {
      if ((n && typeof e == "number" && (e = _C.at(+e.toFixed(4), n[2], n[3])), tw(_C.$.doc, t, e), t === "len")) {
        const l = _C.la(_C.$.doc);
        for (const o of _C.$.doc.els)
          o._t === "pane" ? (o.y = Math.min(o.y, l - 60)) : o.y != null && (o.y = Math.min(o.y, l));
      }
    }),
      _C.fn());
  }

function qA(t, e) {
    const n = iu.find((o) => o[0] === t);
    let l = +_C.ss(_C.$.doc, t);
    (isFinite(l) || (l = n[2]), _C.Of(t, l + e * n[4]));
  }

function ru(t, e) {
    const n = _C.la(e),
      l = t.x,
      o = t.y;
    switch (t._t) {
      case "pane": {
        const i = HA(t, e);
        return [["r", 144, t.y + i / 2, 288, Math.max(i, 2), 0]];
      }
      case "dpane":
        return [["r", l, o, t.len, t.th || 8, t.tilt || 0]];
      case "cup": {
        const i = t.scale || 1,
          c = l - 24.5 * i,
          s = 62.5 * i,
          f = 48.5 * i;
        return [["r", c + s / 2, n - f / 2, s, f, 0]];
      }
      case "bowl":
        return [["r", l, n - t.d / 2, t.w, t.d, 0]];
      case "vessel": {
        const i = _C.Hi[t.v] || _C.Hi.bucket,
          c = n - (i.bot + i.t);
        return [["r", l, c + (i.top + i.bot + i.t) / 2, 2 * (i.hw + i.t), i.bot + i.t - i.top, 0]];
      }
      case "shot": {
        const i = t.onFloor ? n - (_C.ln.bot + _C.ln.t) : o;
        return [["r", l, i + (_C.ln.top + _C.ln.bot + _C.ln.t) / 2, 2 * (_C.ln.hw + _C.ln.t), _C.ln.bot + _C.ln.t - _C.ln.top, 0]];
      }
      case "hippo":
        return [["r", l, t.floor ? n - _C.$d : o, 40, 32, 0]];
      case "piggy":
        return [["r", l, o, 32, 24, 0]];
      case "diamond":
        return [["r", l, o, 2 * t.hw, 2 * t.hh, 0]];
      case "ring":
        return [["r", l, o, 2 * t.rw + 6, 12, 0]];
      case "slot":
        return [["r", l, o, 44, 44, 0]];
      case "wheel":
        return [["r", l, o - 14, 80, 84, 0]];
      case "star":
        return [["c", l, o, _C.bc.r]];
      case "paddle":
        return [["r", l, o, t.len, 7, t.tilt || 0]];
      case "slab":
        return [["r", l, o, t.len, t.h || 10, t.tilt || 0]];
      case "ice":
        return [["r", l, o, t.len, 5, t.ang || 0]];
      case "rotor":
        return [["r", l, o, t.len, 6, 0]];
      case "conveyor":
        return [["r", l, o, t.len, 10, 0]];
      case "trapdoor":
        return [["r", l + ((t.s || 1) * t.len) / 2, o, t.len, 5, 0]];
      case "pendulum":
        return [["r", l, o + t.L / 2, 24, t.L + 22, 0]];
      case "spinner":
        return [["c", l, o, t.R]];
      case "ghost":
        return [["r", l, o, t.len, 8, 0]];
      case "round":
        return [["c", l, o, t.r]];
      case "pad":
        return [["r", l, o, t.len, 6, t.ang || 0]];
      case "shark":
        return [["r", l, o, _C.Gn.L, _C.Gn.H, 0]];
      case "megalodon":
        return [["r", l, o, _C.Mgd.L, _C.Mgd.H, 0]];
      case "hole":
        return [["c", l, o, _C.d0.r]];
      case "spikes":
        return [["r", l, o - 3, t.w, 6, 0]];
      case "pool":
        return [["r", l, o - t.d / 2, t.w, t.d, 0]];
      case "goo":
        return [["r", l, o - 2.5, t.w, 5, 0]];
      case "magnet":
        return [["c", l, o, 10]];
      case "vent":
      case "flip":
        return [["r", l, o, t.w, t.h, 0]];
      case "geyser":
        return [["r", l, o, t.w, t.h, 0]];
      case "pup":
      case "gold":
      case "splitter":
        return [["c", l, o, 11]];
      case "worm":
        return [["c", l, o, _C.h0.r]];
      case "portal":
        return [
          ["c", l, o, 13],
          ["c", t.x2, t.y2, 13, 0, 1],
        ];
      default:
        return [["c", l, o, 8]];
    }
  }

function ZA(t, e, n, l) {
    if (t[0] === "c") return Math.hypot(e - t[1], n - t[2]) <= Math.max(t[3], 8) + l;
    const o = -(t[5] || 0),
      i = e - t[1],
      c = n - t[2],
      s = i * Math.cos(o) - c * Math.sin(o),
      f = i * Math.sin(o) + c * Math.cos(o);
    return Math.abs(s) <= t[3] / 2 + l && Math.abs(f) <= Math.max(t[4], 6) / 2 + l;
  }

function tT(t, e) {
    const n = _C.$.doc,
      l = [...n.els].reverse().sort((o, i) => (o._t === "pane") - (i._t === "pane"));
    for (const o of [0, 7])
      for (const i of l) {
        const c = _C.ru(i, n);
        for (let s = 0; s < c.length; s++) if (ZA(c[s], t, e, o)) return { id: i.id, end: c[s][6] ? 2 : 1 };
      }
    return null;
  }

function eT(t) {
    const e = _C.Ma[t._t];
    switch (t._t) {
      case "pane":
        return (t.hits | 0) + " HITS" + (t.metal ? " METAL" : "") + (t.boss ? " BOSS" : "");
      case "dpane":
        return (t.hp | 0) + " HITS";
      case "cup":
      case "bowl":
      case "vessel":
      case "shot":
      case "hippo":
      case "piggy":
      case "diamond":
      case "ring":
      case "slot":
      case "star":
      case "shark":
      case "megalodon":
        return (t._t === "cup" && t.jack ? "JACK " : "") + _C.Rt(t.value | 0);
      case "pup":
        return t.typ === "acid" ? "ACID" : t.typ === "heavy" ? "HEAVY" : "+1";
      case "worm":
        return "W" + t.pair;
      case "paddle":
        return t.fan ? "FAN" : t.sticky ? "GOO" : "";
      default:
        return e ? e.n.split(" ")[0] : "?";
    }
  }

_C.Ne = null;
let Xl = null;
let cs = null;

function nT() {
    if (_C.Ne) return;
    const t = document.createElement("style");
    ((t.textContent = `
#led{position:absolute;inset:0;display:none;flex-direction:column;background:#07080c;color:#e8e2d4;font:16px/1.5 Silkscreen,monospace;z-index:20}
#led b{display:inline-flex;align-items:center;justify-content:center;min-height:32px;min-width:34px;box-sizing:border-box;padding:3px 8px;background:#1d232d;border:1.5px solid #6c7b86;color:#e8e2d4;cursor:pointer;font-weight:bold;font-size:8px;white-space:nowrap;touch-action:manipulation}
#led b:active{background:#2a3340}#led b.big{background:#2a3340;border-color:#ecbe5a;color:#f6d678}#led b.warn{background:#4a2a24;border-color:#ff9a82;color:#ffd0c2}
#led b.on{background:#1f4a2c;border-color:#7fdc8c;color:#b8f5bf}#led b.off{background:#4a2428;border-color:#d27a82;color:#f2b8bd}
#led .lt{display:flex;gap:4px;padding:4px;background:#0e1016;border-bottom:1.5px solid #ecbe5a}#led .lt b{flex:1;padding:2px 4px}#led .lt b.xb{flex:0 0 36px;font-size:16px;border-color:#ecbe5a;color:#f6d678}
#led .lc{position:relative;flex:1;min-height:80px;overflow:hidden}#led canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;image-rendering:auto}
#led .lz{position:absolute;right:4px;top:4px;display:flex;flex-direction:column;gap:4px}#led .lz b{min-width:34px;opacity:.85}
#led .lb{background:#0e1016;border-top:1.5px solid #ecbe5a;padding:4px 6px 6px;max-height:38%;overflow-y:auto;overflow-x:hidden;touch-action:pan-y}
#led .tabs{display:flex;gap:4px;overflow-x:auto;touch-action:pan-x;padding-bottom:3px}#led .tabs b{flex:0 0 auto;min-height:28px;font-size:8px}
#led .chips{display:flex;flex-wrap:wrap;gap:4px;margin-top:3px}#led .chips b{min-height:30px;font-size:8px;padding:2px 6px}
#led .h{color:#ecbe5a;font-weight:bold;font-size:8px;margin:6px 0 2px;padding-bottom:2px;border-bottom:1px solid rgba(236,190,90,.4);display:flex;justify-content:space-between;align-items:center;gap:6px}
#led .r{display:flex;align-items:center;gap:5px;min-height:34px}#led .r span{flex:1;min-width:0;color:#d8dfe4;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#led .r i{font-style:normal;min-width:64px;text-align:center;font-weight:bold;color:#f6d678;padding:6px 2px;border-bottom:1px dashed rgba(236,190,90,.5);white-space:nowrap}
#led .seg{display:flex}#led .seg b{margin-left:-1.5px;min-width:30px;padding:2px 7px}#led .seg b.big{position:relative;z-index:1}
#led .two{display:flex;gap:5px;margin:5px 0}#led .two b{flex:1}
#led .sh{position:absolute;inset:0;background:rgba(0,0,0,.65);overflow:hidden;padding:8px;display:none;align-items:center;justify-content:center;touch-action:none;z-index:3}#led .sh .box{width:90%;max-height:86%;overflow-y:auto;background:#0e1016;border:1.5px solid #ecbe5a;box-shadow:0 0 0 1px #000,0 10px 28px rgba(0,0,0,.75);padding:6px 10px 10px;touch-action:pan-y;box-sizing:border-box}
#led textarea{width:100%;box-sizing:border-box;height:96px;background:#05060a;color:#cfe;border:1.5px solid #6c7b86;font:8px/1.5 Silkscreen,monospace;user-select:text;-webkit-user-select:text;touch-action:auto;padding:4px}
#led .f{color:#8d9da6;font-size:8px;line-height:1.4;margin:2px 0 4px}
#led .msg{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:84%;padding:8px;background:#1a1408;border:1.5px solid #ecbe5a;color:#f6d678;text-align:center;font-weight:bold;display:none;z-index:9;pointer-events:none;box-sizing:border-box}
#led .dlg{position:absolute;inset:0;background:rgba(0,0,0,.72);display:none;align-items:center;justify-content:center;z-index:12;padding:10px;box-sizing:border-box}#led .dlg .bx{width:86%;max-width:340px;background:#0e1016;border:2px solid #ecbe5a;box-shadow:0 0 0 1px #000,0 10px 28px rgba(0,0,0,.8);padding:14px 12px 12px;box-sizing:border-box;text-align:center}#led .dlg .t{color:#f6d678;font-weight:bold;font-size:16px;line-height:1.4;margin-bottom:10px;word-break:break-word}#led .dlg input{width:100%;box-sizing:border-box;background:#141820;color:#f6d678;border:1px solid #ecbe5a;padding:8px;font:bold 16px Silkscreen,monospace;text-align:center;margin-bottom:10px;text-transform:uppercase}#led .dlg .two{margin:0}
#ledback{position:absolute;right:1.5%;top:6%;display:none;z-index:15;padding:6px 10px;background:#1a1408;border:1.5px solid #ecbe5a;color:#f6d678;font:bold 8px Silkscreen,monospace;cursor:pointer;touch-action:manipulation}#led b,#led .h,#ledback,#led .msg,#led .dlg .t{font-family:'Press Start 2P',monospace;font-weight:400}#led b,#led .h,#ledback,#led .msg{font-size:8px}#led .lt b.xb{font-size:16px}`),
      document.head.appendChild(t),
      (_C.Ne = document.createElement("div")),
      (_C.Ne.id = "led"),
      (_C.Ne.innerHTML = `<div class=lt><b data-a=x class=xb>\u2715</b><b data-a=undo>UNDO</b><b data-a=lvl>LEVEL</b><b data-a=file>FILE</b><b data-a=play class=big>\u25B6 PLAY</b></div>
<div class=lc><canvas></canvas><div class=lz><b data-a=up>\u25B2</b><b data-a=dn>\u25BC</b></div></div><div class=lb></div><div class=sh></div><div class=msg></div>`),
      _C.v0.appendChild(_C.Ne),
      (Xl = _C.Ne.querySelector("canvas")),
      (cs = document.createElement("div")),
      (cs.id = "ledback"),
      (cs.textContent = "\u25C0 EDITOR"),
      _C.v0.appendChild(cs),
      cs.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
      }),
      cs.addEventListener("click", (e) => {
        (e.stopPropagation(), _C.n5());
      }),
      _C.Ne.addEventListener("pointerdown", (e) => e.stopPropagation()),
      _C.Ne.addEventListener("click", sT),
      Xl.addEventListener("pointerdown", lT),
      Xl.addEventListener("pointermove", aT),
      Xl.addEventListener("pointerup", iT),
      Xl.addEventListener("pointercancel", () => {
        _C.$.drag = null;
      }),
      Xl.addEventListener(
        "wheel",
        (e) => {
          ((_C.$.camY += e.deltaY * 0.5), r0(), e.preventDefault());
        },
        { passive: !1 },
      ),
      addEventListener("resize", () => {
        _C.$.open && r0();
      }));
  }

function Cf(t, e, n) {
    if (((e = e || {}), !_C.Ne)) return;
    let l = _C.Ne.querySelector(".dlg");
    l || ((l = document.createElement("div")), (l.className = "dlg"), _C.Ne.appendChild(l));
    const o = (c) => String(c).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
    ((l.innerHTML =
      "<div class=bx><div class=t>" +
      o(t) +
      "</div>" +
      (e.input != null
        ? '<input class=dv inputmode=decimal autocomplete=off spellcheck=false value="' + o(e.input) + '">'
        : "") +
      "<div class=two><b data-a=dyes class=big>" +
      (e.yes || "YES") +
      "</b><b data-a=dno>CANCEL</b></div></div>"),
      (l.style.display = "flex"),
      (_C.$.ask = { cb: n, input: e.input != null, num: !!e.num }));
    const i = l.querySelector(".dv");
    i &&
      (i.addEventListener("keydown", (c) => {
        c.key === "Enter" && (c.preventDefault(), iw(!0));
      }),
      setTimeout(() => {
        try {
          (i.focus(), i.select());
        } catch {}
      }, 30));
  }

function iw(t) {
    const e = _C.$.ask;
    _C.$.ask = null;
    const n = _C.Ne && _C.Ne.querySelector(".dlg");
    let l = null;
    if (n) {
      const o = n.querySelector(".dv");
      (o && (l = o.value), (n.style.display = "none"), (n.innerHTML = ""));
    }
    !e || !t || !e.cb || e.cb(e.input ? l : !0);
  }

function Ln(t) {
    _C.$.msg = { t, at: performance.now() };
    const e = _C.Ne && _C.Ne.querySelector(".msg");
    e &&
      ((e.textContent = t),
      (e.style.display = "block"),
      clearTimeout(Ln.T),
      (Ln.T = setTimeout(() => {
        e.style.display = "none";
      }, 2300)));
  }

function su() {
    const t = Xl.getBoundingClientRect(),
      e = t.width / 288;
    return { r: t, s: e, vh: t.height / e };
  }

function oT(t) {
    const e = _C.su();
    return { x: (t.clientX - e.r.left) / e.s, y: (t.clientY - e.r.top) / e.s + _C.$.camY };
  }

function lT(t) {
    if (_C.$.sheet) return;
    Xl.setPointerCapture && Xl.setPointerCapture(t.pointerId);
    const e = oT(t),
      n = tT(e.x, e.y),
      l = _C.la(_C.$.doc),
      o = _C.$.doc;
    let i = !1;
    !n && o.waterH != null && Math.abs(e.y - (l - o.waterH)) < 8 && (i = !0);
    const c = n && _C.Ul(n.id);
    _C.$.drag = {
      sx: t.clientX,
      sy: t.clientY,
      p0: e,
      cam0: _C.$.camY,
      hit: n,
      water: i,
      moved: !1,
      o0: c ? { x: n.end === 2 ? c.x2 : c.x, y: n.end === 2 ? c.y2 : c.y } : null,
      w0: o.waterH,
    };
  }

function aT(t) {
    const e = _C.$.drag;
    if (!e) return;
    const n = t.clientX - e.sx,
      l = t.clientY - e.sy;
    if (!e.moved && Math.hypot(n, l) < 7) return;
    e.moved || ((e.moved = !0), (e.hit || e.water) && _C.lu());
    const o = _C.su();
    if (e.hit) {
      const i = _C.Ul(e.hit.id);
      if (!i) return;
      const c = e.o0.x + n / o.s,
        s = e.o0.y + l / o.s;
      (e.hit.end === 2 ? ((i.x2 = _C.at(rs(c), 0, 288)), (i.y2 = _C.at(rs(s), kl + 10, _C.la(_C.$.doc)))) : _C.lw(i.id, c, s),
        (_C.$.sel = i.id),
        r0());
    } else if (e.water) {
      const i = _C.la(_C.$.doc);
      ((_C.$.doc.waterH = _C.at(rs(e.w0 - l / o.s), 10, i - kl - 20)), r0());
    } else ((_C.$.camY = e.cam0 - l / o.s), r0());
  }

function iT(t) {
    const e = _C.$.drag;
    if (((_C.$.drag = null), !!e)) {
      if (e.moved) {
        (e.hit || e.water) && (_C.Aa(), _C.fn());
        return;
      }
      if (e.hit) {
        ((_C.$.sel = e.hit.id), _C.fn());
        return;
      }
      if (_C.$.sel) {
        ((_C.$.sel = null), _C.fn());
        return;
      }
      if (_C.$.tool) {
        _C.ew(_C.$.tool, e.p0.x, e.p0.y);
        return;
      }
      Ln("PICK A PIECE BELOW, THEN TAP TO PLACE");
    }
  }

function Hd(t, e) {
    const n = e < 0.01 ? 3 : e < 0.1 ? 2 : e < 1 ? (String(e).split(".")[1] || "").length : 0;
    return (+t)
      .toFixed(Math.min(n, 3))
      .replace(/\.0+$/, "")
      .replace(/(\.\d*?)0+$/, "$1");
  }

function fs(t, e, n, l, o) {
    return `<div class=r><span>${String(t).replace(/\bDEBT\b/i, (i) => "<span class=debtw>" + i + "</span>")}</span><b data-a=${o}dec data-f="${e}">\u2212</b><i data-a=${o}type data-f="${e}">${Hd(n, l)}</i><b data-a=${o}inc data-f="${e}">+</b></div>`;
  }

function fn() {
    if (!_C.Ne) return;
    const t = _C.$.doc,
      e = _C.Ne.querySelector(".lb");
    let n = "";
    const l = _C.$.sel && _C.Ul(_C.$.sel);
    if (l) {
      const i = _C.Ma[l._t];
      n += `<div class=h><span>${i.n}${l._t === "vessel" ? " " + l.v.toUpperCase() : ""}</span><span style="display:flex;gap:4px"><b data-a=dup>COPY</b><b data-a=del class=warn>DELETE</b><b data-a=done class=big>DONE</b></span></div>`;
      for (const c of i.f) {
        const s = c[0] === "hits" && (l._t === "cup" || l._t === "bowl") && l.hits == null ? 3 : l[c[0]];
        c[2] === "b"
          ? (n += `<div class=r><span>${c[1]}</span><b data-a=tog data-f="${c[0]}" class="${s ? "on" : "off"}">${s ? "ON" : "OFF"}</b></div>`)
          : Array.isArray(c[2])
            ? (n += `<div class=r><span>${c[1]}</span><span class=seg style="flex:0 0 auto">${c[2].map((f) => `<b data-a=enum data-f="${c[0]}" data-v="${f}" class="${String(s) === String(f) ? "big" : ""}">${String(f).toUpperCase()}</b>`).join("")}</span></div>`)
            : (n += fs(c[1], c[0], s ?? c[2], c[4], ""));
      }
      if (i.mv) {
        const c = i.mv === "obj" || i.mv === "objreq",
          s = i.mv === "cup" ? "move" : "mv",
          f = l[s],
          u = c ? (i.mv === "objreq" ? ["x", "y"] : ["off", "x", "y"]) : ["off", "on"],
          d = f ? (c ? f.ax : "on") : "off";
        ((n += `<div class=r><span>MOVE${i.mv === "pane" ? " UP/DOWN" : ""}</span><span class=seg style="flex:0 0 auto">${u.map((h) => `<b data-a=mv data-v="${h}" class="${d === h ? "big" : ""}">${h.toUpperCase()}</b>`).join("")}</span></div>`),
          f &&
            ((n += fs("RANGE", s + ".A", f.A, 2, "")),
            (n += fs("PERIOD S", s + ".P", f.P, 0.1, "")),
            (n += fs("PHASE", s + ".ph", f.ph, 0.1, ""))));
      }
    } else
      n += `<div class=tabs>${Jy.map((i, c) => `<b data-a=cat data-v=${c} class="${_C.$.cat === c ? "big" : ""}">${i[0]}</b>`).join("")}</div><div class=chips><b data-a=tool data-v="" class="${_C.$.tool ? "" : "big"}">\u270B SELECT</b>${Jy[_C.$.cat][1].map((i) => `<b data-a=tool data-v="${i[0]}" class="${_C.$.tool === i[0] ? "big" : ""}">${i[1]}</b>`).join("")}</div>`;
    ((e.innerHTML = n), (e.style.display = _C.$.sheet ? "none" : "block"));
    const o = _C.Ne.querySelector(".sh");
    if (_C.$.sheet === "lvl") {
      let i = `<div class=h><span>LEVEL SETTINGS</span><b data-a=shut class=big>\u2715</b></div><div class=r><span>NAME</span><i data-a=rename>${(t.name || "").toUpperCase()}</i></div>`;
      const c = (s, f, u) =>
        `<div class=r><span>${f}</span><b data-a=ltog data-f=${s} class="${u ? "on" : "off"}">${u ? "ON" : "OFF"}</b></div>`;
      for (const s of iu.slice(0, 6)) i += fs(s[1], s[0], _C.ss(t, s[0]), s[4], "l");
      if (
        ((i += `<div class=f>${Hd(t.len, 0.25)} SCREENS LONG. FLOOR AT Y ${Hd(_C.la(t), 1)}.</div>`),
        (i += "<div class=h><span>WATER</span></div>" + c("water", "WATER", t.waterH != null)),
        t.waterH != null &&
          ((i += fs("WATER HEIGHT", "waterH", t.waterH, 2, "l")),
          (i += fs("WATER DRAG", "res", t.res, 0.05, "l")),
          (i += "<div class=f>YOU CAN ALSO DRAG THE BLUE WATER LINE.</div>")),
        (i += "<div class=h><span>WIND</span></div>" + c("wind", "GUSTS", !!t.wind)),
        t.wind)
      )
        for (const s of iu.slice(8, 11)) i += fs(s[1], s[0], _C.ss(t, s[0]), s[4], "l");
      if (((i += c("wzone", "WIND ZONE", !!t.wzone)), t.wzone))
        for (const s of iu.slice(11)) i += fs(s[1], s[0], _C.ss(t, s[0]), s[4], "l");
      ((i += `<div class=h><span>EDITOR</span></div><div class=r><span>GRID SNAP</span><span class=seg style="flex:0 0 auto">${[0, 4, 8, 16].map((s) => `<b data-a=grid data-v=${s} class="${(t.grid | 0) === s ? "big" : ""}">${s || "OFF"}</b>`).join("")}</span></div>`),
        (i += "<div class=two><b data-a=newlvl class=warn>NEW BLANK LEVEL</b></div>"),
        (o.innerHTML = "<div class=box>" + i + "</div>"),
        (o.style.display = "flex"));
    } else if (_C.$.sheet === "file") {
      const i = _C.Fi();
      let c = `<div class=h><span>EXPORT / IMPORT</span><b data-a=shut class=big>\u2715</b></div>
<div class=f>COPY THIS CODE AND PASTE IT TO ME. TO LOAD A CODE, PASTE IT IN THE BOX AND TAP IMPORT.</div><textarea spellcheck=false>${_C.Pf().replace(/</g, "&lt;")}</textarea>
<div class=two><b data-a=copy class=big>COPY</b><b data-a=imp>IMPORT</b><b data-a=paste>PASTE</b></div>
<div class=two><b data-a=expall class=big>EXPORT ALL</b><b data-a=impfile>IMPORT FILE</b></div>
<input type=file accept=".txt,text/plain,text/*" class=levfile style="display:none">
<div class=h><span>SAVED LEVELS</span></div>
<div class=r><input class=dname maxlength=24 value="${(t.name || "MY LEVEL").replace(/"/g, "&quot;")}" style="flex:1;min-width:0;background:#141820;color:#f6d678;border:1px solid #ecbe5a;padding:6px 8px;font:bold 16px Silkscreen,monospace;text-transform:uppercase"><b data-a=saveas class=big>SAVE</b></div>`;
      const s = Object.keys(i).sort();
      s.length || (c += "<div class=f>NO SAVED LEVELS YET. SAVE ONE, THEN EXPORT ALL TO DOWNLOAD A .TXT FILE.</div>");
      for (const f of s)
        c += `<div class=r><span>${f.replace(/</g, "")}</span><b data-a=dload data-v="${encodeURIComponent(f)}">LOAD</b><b data-a=ddel data-v="${encodeURIComponent(f)}" class=warn>DEL</b></div>`;
      ((o.innerHTML = "<div class=box>" + c + "</div>"), (o.style.display = "flex"), pT());
    } else ((o.style.display = "none"), (o.innerHTML = ""));
    r0();
  }

async function rT() {
    const t = _C.Ne.querySelector("textarea"),
      e = t ? t.value : _C.Pf();
    let n = !1;
    try {
      navigator.clipboard && navigator.clipboard.writeText && (await navigator.clipboard.writeText(e), (n = !0));
    } catch {}
    if (!n && t)
      try {
        (t.focus(), t.select(), t.setSelectionRange(0, e.length), (n = document.execCommand("copy")));
      } catch {}
    return (Ln(n ? "COPIED" : "SELECT THE CODE AND COPY IT"), (_C.$.lastCopy = n), n);
  }

function t5(t) {
    try {
      const e = _C.is(t);
      return (_C.lu(), (_C.$.doc = e), (_C.$.sel = null), (_C.$.camY = 0), _C.Aa(!0), (_C.$.sheet = null), _C.fn(), Ln("LEVEL LOADED"), !0);
    } catch {
      return (Ln("CAN'T READ THAT CODE"), !1);
    }
  }

function sT(t) {
    const e = t.target.closest("[data-a]");
    if (!e || !_C.Ne.contains(e)) return;
    const n = e.dataset.a,
      l = e.dataset.f,
      o = e.dataset.v,
      i = _C.$.sel && _C.Ul(_C.$.sel),
      c = _C.$.doc;
    if (n === "dyes" || n === "dno") {
      iw(n === "dyes");
      return;
    }
    if (!_C.$.ask) {
      if (n === "x") {
        _C.sc();
        return;
      }
      if (n === "undo") {
        _C.Z4();
        return;
      }
      if (n === "play") {
        _C.hw();
        return;
      }
      if (n === "lvl" || n === "file") {
        ((_C.$.sheet = _C.$.sheet === n ? null : n), _C.fn());
        return;
      }
      if (n === "shut") {
        ((_C.$.sheet = null), _C.fn());
        return;
      }
      if (n === "up" || n === "dn") {
        ((_C.$.camY += (n === "up" ? -1 : 1) * _C.su().vh * 0.6), r0());
        return;
      }
      if (n === "cat") {
        ((_C.$.cat = +o), _C.fn());
        return;
      }
      if (n === "tool") {
        ((_C.$.tool = o || null), _C.fn(), o && Ln("TAP THE GRID TO PLACE " + _C.Od[o].n));
        return;
      }
      if (n === "done") {
        ((_C.$.sel = null), _C.fn());
        return;
      }
      if (n === "del") {
        _C.nw();
        return;
      }
      if (n === "dup") {
        _C.ow();
        return;
      }
      if (i && n === "tog") {
        _C.au(i.id, l, !i[l]);
        return;
      }
      if (i && n === "enum") {
        const s = _C.Ma[i._t].f.find((f) => f[0] === l)[2].find((f) => String(f) === o);
        _C.au(i.id, l, s);
        return;
      }
      if (i && n === "mv") {
        const s = _C.Ma[i._t],
          f = s.mv === "cup" ? "move" : "mv";
        (ic(() => {
          o === "off"
            ? delete i[f]
            : s.mv === "obj" || s.mv === "objreq"
              ? (i[f] = { ...DA(), ...(i[f] || {}), ax: o })
              : (i[f] = i[f] || { A: s.mv === "pane" ? 12 : 30, P: 5, ph: 0 });
        }),
          _C.fn());
        return;
      }
      if (i && (n === "dec" || n === "inc")) {
        QA(i.id, l, n === "inc" ? 1 : -1);
        return;
      }
      if (i && n === "type") {
        const s = l === "hits" && (i._t === "cup" || i._t === "bowl") && i.hits == null ? 3 : _C.ss(i, l),
          f = i.id;
        Cf("NEW VALUE", { input: s, yes: "OK" }, (u) => {
          if (u != null && u.trim() !== "" && isFinite(+u)) {
            const el = _C.Ul(f),
              d = aw(el, l);
            _C.au(
              f,
              l,
              l === "hits" && (el._t === "cup" || el._t === "bowl") ? Math.max(1, Math.round(+u)) : _C.at(+u, d[2], d[3]),
            );
          }
        });
        return;
      }
      if (n === "ldec" || n === "linc") {
        qA(l, n === "linc" ? 1 : -1);
        return;
      }
      if (n === "ltype") {
        Cf("NEW VALUE", { input: _C.ss(c, l), yes: "OK" }, (s) => {
          s != null && s.trim() !== "" && isFinite(+s) && _C.Of(l, +s);
        });
        return;
      }
      if (n === "rename") {
        Cf("LEVEL NAME", { input: c.name, yes: "OK" }, (s) => {
          s != null && s.trim() && _C.Of("name", s.trim().slice(0, 24));
        });
        return;
      }
      if (n === "ltog") {
        (ic(() => {
          if (l === "water") c.waterH = c.waterH == null ? Math.min(120, _C.la(c) - kl - 40) : null;
          else if (l === "wind") c.wind = c.wind ? null : { k: 1, P: 7, gust: 2.5 };
          else if (l === "wzone") {
            const s = _C.la(c);
            c.wzone = c.wzone ? null : { top: Math.round(s - 260), bot: Math.round(s - 52), gust: 2, pause: 1.3, k: 3 };
          }
        }),
          _C.fn());
        return;
      }
      if (n === "grid") {
        _C.Of("grid", +o);
        return;
      }
      if (n === "newlvl") {
        Cf("START A NEW BLANK LEVEL? YOUR CURRENT ONE STAYS IN UNDO.", {}, _C.rw);
        return;
      }
      if (n === "copy") {
        rT();
        return;
      }
      if (n === "imp") {
        const s = _C.Ne.querySelector("textarea");
        _C.e5(s ? s.value : "");
        return;
      }
      if (n === "paste") {
        (async () => {
          try {
            const s = await navigator.clipboard.readText(),
              f = _C.Ne.querySelector("textarea");
            ((f.value = s), Ln("PASTED. TAP IMPORT"));
          } catch {
            Ln("LONG-PRESS THE BOX TO PASTE");
          }
        })();
        return;
      }
      if (n === "expall") {
        _C.uw();
        return;
      }
      if (n === "impfile") {
        const s = _C.Ne.querySelector(".levfile");
        s && s.click();
        return;
      }
      if (n === "saveas") {
        const s = _C.Ne && _C.Ne.querySelector(".dname"),
          f = ((s && s.value) || c.name || "MY LEVEL").trim();
        if (!f) {
          Ln("NAME THE DRAFT");
          return;
        }
        _C.cw(f);
        return;
      }
      if (n === "dload") {
        const s = decodeURIComponent(o);
        _C.fw(s);
        return;
      }
      if (n === "ddel") {
        cT(decodeURIComponent(o));
        return;
      }
    }
  }

function rw() {
    return (
      _C.lu(),
      (_C.$.doc = _C.Fd(_C.Cd())),
      (_C.$.doc.els = []),
      (_C.$.sel = null),
      (_C.$.tool = null),
      (_C.$.camY = 0),
      _C.Aa(!0),
      (_C.$.sheet = null),
      _C.fn(),
      Ln("NEW BLANK LEVEL"),
      !0
    );
  }

function sw(t) {
    const e = _C.Fi();
    return t in e ? (delete e[t], Dd(e), Ln("DELETED " + t), _C.fn(), !0) : (Ln("NO DRAFT " + t), !1);
  }

function cT(t) {
    Cf("DELETE " + t + "?", {}, () => _C.sw(t));
  }

function cw(t) {
    if (
      ((t = String(t || "")
        .trim()
        .toUpperCase()
        .slice(0, 24)),
      !t)
    ) {
      Ln("NAME THE DRAFT");
      return;
    }
    if (_C.Fi()[t] != null) {
      Cf("OVERWRITE " + t + "?", {}, () => _C.Bd(t));
      return;
    }
    _C.Bd(t);
  }

function Bd(t) {
    if (
      ((t = String(t || "")
        .trim()
        .toUpperCase()
        .slice(0, 24)),
      !t)
    )
      return (Ln("NAME THE DRAFT"), null);
    const e = _C.Pf();
    try {
      const n = _C.Fi();
      if (((n[t] = e), Dd(n), !_C.Fi()[t])) return (Ln("SAVE FAILED"), null);
    } catch {
      return (Ln("SAVE FAILED"), null);
    }
    return (Ln("SAVED " + t), typeof _C.fn == "function" && _C.fn(), t);
  }

function fw(t) {
    t = String(t || "")
      .trim()
      .toUpperCase();
    const e = _C.Fi();
    return e[t] ? _C.t5(e[t]) : (Ln("NO DRAFT " + t), !1);
  }

function kR() {
    return ((_C.$.doc = null), _C.rc());
  }

function fT() {
    const t = new Date(),
      e = (n) => String(n).padStart(2, "0");
    return t.getFullYear() + e(t.getMonth() + 1) + e(t.getDate());
  }

function uT() {
    const t = _C.Fi(),
      e = Object.keys(t).sort(),
      n = e.map((l) => String(t[l] || "").trim()).filter(Boolean);
    return {
      filename: "ydtb-levels-" + fT() + ".txt",
      text:
        n.join(`
`) +
        (n.length
          ? `
`
          : ""),
      n: n.length,
      names: e,
    };
  }

function dT(t, e) {
    const n = new Blob([e], { type: "text/plain" }),
      l = URL.createObjectURL(n),
      o = document.createElement("a");
    return (
      (o.href = l),
      (o.download = t),
      (o.rel = "noopener"),
      (o.style.display = "none"),
      document.body.appendChild(o),
      o.click(),
      setTimeout(() => {
        try {
          URL.revokeObjectURL(l);
        } catch {}
        try {
          o.remove();
        } catch {}
      }, 2e3),
      { filename: t, bytes: n.size, url: !0 }
    );
  }

function uw(t) {
    t = t === !1 ? { download: !1 } : t || {};
    const e = uT();
    return e.n
      ? (t.download !== !1 && (dT(e.filename, e.text), Ln("EXPORTED " + e.n + " LEVEL" + (e.n === 1 ? "" : "S"))),
        (_C.$.lastExport = e),
        e)
      : (Ln("NO SAVED LEVELS"), e);
  }

function dw(t) {
    t = String(t || "").replace(/^\uFEFF/, "");
    const e = [],
      n = /YDTB1:\s*\{/g;
    let l,
      o = [];
    for (; (l = n.exec(t));) o.push(l.index);
    if (!o.length) {
      const i = t.trim();
      if (i)
        try {
          (_C.is(i), e.push(i));
        } catch {}
      return e;
    }
    for (let i = 0; i < o.length; i++) {
      const c = t.slice(o[i], i + 1 < o.length ? o[i + 1] : t.length).trim();
      try {
        (_C.is(c), e.push(c));
      } catch {}
    }
    return e;
  }

function hT(t, e) {
    if (
      ((t =
        String(t || "MY LEVEL")
          .trim()
          .toUpperCase()
          .slice(0, 24) || "MY LEVEL"),
      !e[t])
    )
      return t;
    for (let n = 2; n < 1e3; n++) {
      const l = " " + n,
        o = t.slice(0, Math.max(1, 24 - l.length)) + l;
      if (!e[o]) return o;
    }
    return t.slice(0, 20) + " X";
  }

function e5(t, e) {
    e = e || {};
    const n = _C.dw(t);
    if (!n.length) return (Ln("CAN'T READ THAT CODE"), { ok: !1, n: 0, names: [] });
    const l = _C.Fi(),
      o = Object.assign({}, l),
      i = [];
    for (const c of n)
      try {
        const s = _C.is(c),
          f = hT(s.name, o),
          u = c.indexOf(_C.eu) === 0 ? c : _C.Pf(s);
        ((l[f] = u), (o[f] = 1), i.push(f));
      } catch {}
    try {
      Dd(l);
    } catch {
      return (Ln("SAVE FAILED"), { ok: !1, n: 0, names: [] });
    }
    return (
      n.length === 1 && e.load !== !1
        ? _C.t5(n[0])
        : (Ln("IMPORTED " + i.length + " LEVEL" + (i.length === 1 ? "" : "S")), typeof _C.fn == "function" && _C.fn()),
      { ok: i.length > 0, n: i.length, names: i }
    );
  }

function pT() {
    const t = _C.Ne && _C.Ne.querySelector(".levfile");
    !t ||
      t._bound ||
      ((t._bound = !0),
      t.addEventListener("change", () => {
        const e = t.files && t.files[0];
        if (((t.value = ""), !e)) return;
        const n = new FileReader();
        ((n.onload = () => _C.e5(String(n.result || ""))),
          (n.onerror = () => Ln("CAN'T READ THAT FILE")),
          n.readAsText(e));
      }));
  }

function yT() {
    return (Dd({}), typeof _C.fn == "function" && _C.fn(), {});
  }

function r0() {
    if (!_C.$.open || !Xl) return;
    const t = _C.su(),
      e = Math.min(3, window.devicePixelRatio || 1),
      n = Math.max(1, Math.round(t.r.width * e)),
      l = Math.max(1, Math.round(t.r.height * e));
    (Xl.width !== n || Xl.height !== l) && ((Xl.width = n), (Xl.height = l));
    const o = Xl.getContext("2d"),
      i = _C.$.doc,
      c = _C.la(i),
      s = t.s * e,
      f = t.vh;
    _C.$.camY = _C.at(_C.$.camY, 0, Math.max(0, c + 40 - f));
    const u = _C.$.camY;
    if (
      (o.setTransform(1, 0, 0, 1, 0, 0),
      (o.fillStyle = "#0a0c12"),
      o.fillRect(0, 0, n, l),
      o.setTransform(s, 0, 0, s, 0, -u * s),
      (o.fillStyle = "#111826"),
      o.fillRect(0, 0, 288, c),
      (o.fillStyle = "#1b1510"),
      o.fillRect(0, c, 288, 60),
      i.waterH != null)
    ) {
      const b = c - i.waterH;
      ((o.fillStyle = "rgba(40,110,200,0.28)"),
        o.fillRect(0, b, 288, i.waterH),
        (o.fillStyle = "rgba(120,190,255,0.9)"),
        o.fillRect(0, b - 0.75, 288, 1.5),
        (o.fillStyle = "rgba(120,190,255,0.95)"),
        o.fillRect(4, b - 4, 22, 8));
    }
    i.wzone &&
      ((o.fillStyle = "rgba(200,220,255,0.07)"),
      o.fillRect(0, i.wzone.top, 288, i.wzone.bot - i.wzone.top),
      (o.strokeStyle = "rgba(200,220,255,0.4)"),
      o.setLineDash([4, 4]),
      (o.lineWidth = 0.75),
      o.strokeRect(0.5, i.wzone.top, 287, i.wzone.bot - i.wzone.top),
      o.setLineDash([]));
    const d = +i.grid || 8,
      h = Math.floor(u / d) * d;
    o.lineWidth = 0.5;
    for (let b = 0; b <= 288; b += d)
      ((o.strokeStyle = b % (d * 4) === 0 ? "rgba(236,190,90,0.16)" : "rgba(255,255,255,0.05)"),
        o.beginPath(),
        o.moveTo(b, u),
        o.lineTo(b, u + f),
        o.stroke());
    for (let b = h; b <= u + f; b += d)
      ((o.strokeStyle = b % (d * 4) === 0 ? "rgba(236,190,90,0.16)" : "rgba(255,255,255,0.05)"),
        o.beginPath(),
        o.moveTo(0, b),
        o.lineTo(288, b),
        o.stroke());
    ((o.font = "bold 8px Silkscreen,monospace"), (o.textAlign = "left"), (o.textBaseline = "middle"));
    for (let b = 1; kl + Pd * (b - 1) < c + 1; b++) {
      const m = b === 1 ? 0 : kl + Pd * (b - 1);
      (b > 1 && ((o.fillStyle = "rgba(236,190,90,0.5)"), o.fillRect(0, m, 288, 0.75)),
        (o.fillStyle = "rgba(236,190,90,0.75)"),
        o.fillText("SCREEN " + b, 4, b === 1 ? m + 26 : m + 7));
    }
    ((o.fillStyle = "rgba(255,255,255,0.35)"),
      o.fillRect(0, kl, 288, 0.75),
      o.fillText("HAND", 4, kl - 5),
      (o.fillStyle = "rgb(150,110,70)"),
      o.fillRect(0, c, 288, 2),
      (o.fillStyle = "rgba(236,190,90,0.85)"),
      o.fillText("FLOOR", 4, c + 9),
      (o.textAlign = "center"));
    const y = [...i.els].sort((b, m) => (m._t === "pane") - (b._t === "pane"));
    for (const b of y) {
      const m = _C.Ma[b._t] || _C.Ma.raw,
        k = V4[m.c] || V4.r,
        v = b.id === _C.$.sel,
        A = _C.ru(b, i);
      b._t === "magnet" &&
        ((o.strokeStyle = "rgba(255,150,130,0.35)"),
        o.setLineDash([3, 3]),
        o.beginPath(),
        o.arc(b.x, b.y, b.R, 0, 6.283),
        o.stroke(),
        o.setLineDash([]));
      const T = b.mv || b.move;
      if (T && T.A > 0) {
        ((o.strokeStyle = "rgba(255,255,255,0.4)"), o.setLineDash([3, 2]), (o.lineWidth = 0.75), o.beginPath());
        let I = "y";
        if (b._t === "pane") (o.moveTo(282, b.y - T.A), o.lineTo(282, b.y + T.A));
        else if (b.move || T.ax !== "y") {
          const D = A[0][2];
          (o.moveTo(b.x - T.A, D), o.lineTo(b.x + T.A, D), (I = "x"));
        } else (o.moveTo(b.x, b.y - T.A), o.lineTo(b.x, b.y + T.A));
        (o.stroke(),
          o.setLineDash([]),
          o.save(),
          o.setLineDash([2, 2]),
          (o.lineWidth = 0.85),
          (o.strokeStyle = "rgba(255,255,255,0.5)"),
          (o.fillStyle = "rgba(255,255,255,0.08)"));
        for (const D of [-1, 1]) {
          const W = I === "x" ? D * T.A : 0,
            z = I === "y" ? D * T.A : 0;
          for (const q of A)
            (o.save(),
              o.translate(q[1] + W, q[2] + z),
              q[5] && o.rotate(q[5]),
              q[0] === "c"
                ? (o.beginPath(), o.arc(0, 0, q[3], 0, 6.283), o.fill(), o.stroke())
                : (o.fillRect(-q[3] / 2, -q[4] / 2, q[3], q[4]), o.strokeRect(-q[3] / 2, -q[4] / 2, q[3], q[4])),
              o.restore());
        }
        (o.restore(), o.setLineDash([]));
      }
      (b._t === "portal" &&
        ((o.strokeStyle = k[1]),
        o.setLineDash([2, 3]),
        o.beginPath(),
        o.moveTo(b.x, b.y),
        o.lineTo(b.x2, b.y2),
        o.stroke(),
        o.setLineDash([])),
        b._t === "pendulum" &&
          ((o.strokeStyle = k[1]),
          (o.lineWidth = 1),
          o.beginPath(),
          o.moveTo(b.x, b.y),
          o.lineTo(b.x, b.y + b.L),
          o.stroke(),
          (o.fillStyle = k[1]),
          o.beginPath(),
          o.arc(b.x, b.y + b.L, 10, 0, 6.283),
          o.fill()));
      for (const I of A)
        (o.save(),
          o.translate(I[1], I[2]),
          I[5] && o.rotate(I[5]),
          (o.fillStyle = k[0]),
          (o.strokeStyle = v ? "rgb(255,236,150)" : k[1]),
          (o.lineWidth = v ? 1.6 : 0.8),
          I[0] === "c"
            ? (o.beginPath(), o.arc(0, 0, I[3], 0, 6.283), o.fill(), o.stroke())
            : (o.fillRect(-I[3] / 2, -I[4] / 2, I[3], I[4]), o.strokeRect(-I[3] / 2, -I[4] / 2, I[3], I[4])),
          b._t === "pane" &&
            b.metal &&
            ((o.fillStyle = "rgba(180,180,190,0.5)"), o.fillRect(-I[3] / 2, -I[4] / 2, I[3], I[4])),
          o.restore());
      const C = eT(b),
        H = A[0];
      if (C) {
        const I = (b._t === "pane", H[2]);
        o.fillStyle = "rgba(0,0,0,0.6)";
        const D = o.measureText(C).width + 4,
          W = b._t === "pane" ? 144 : H[1];
        (o.fillRect(W - D / 2, I - 4.5, D, 9),
          (o.fillStyle = v ? "rgb(255,240,170)" : "#fff"),
          o.fillText(C, W, I + 0.5));
      }
      if (v) {
        ((o.strokeStyle = "rgba(255,236,150,0.9)"), o.setLineDash([3, 2]), (o.lineWidth = 1));
        for (const I of A) {
          const D = I[0] === "c" ? I[3] : Math.max(I[3], I[4]) / 2;
          I[0] === "c" || !I[5]
            ? o.strokeRect(
                I[1] - (I[0] === "c" ? D : I[3] / 2) - 3,
                I[2] - (I[0] === "c" ? D : I[4] / 2) - 3,
                (I[0] === "c" ? 2 * D : I[3]) + 6,
                (I[0] === "c" ? 2 * D : I[4]) + 6,
              )
            : (o.beginPath(), o.arc(I[1], I[2], D + 3, 0, 6.283), o.stroke());
        }
        o.setLineDash([]);
      }
    }
    (o.setTransform(1, 0, 0, 1, 0, 0),
      (o.font = `bold ${Math.round(8 * e)}px Silkscreen,monospace`),
      (o.textAlign = "left"),
      (o.textBaseline = "top"),
      (o.fillStyle = "rgba(0,0,0,0.6)"));
    const x = (i.name || "").toUpperCase() + "  " + Hd(i.len, 0.25) + " SCREENS",
      g = o.measureText(x).width;
    (o.fillRect(4 * e, 4 * e, g + 8 * e, 16 * e), (o.fillStyle = _C.tt), o.fillText(x, 8 * e, 7 * e));
  }

_C.Ff = null;

function rc() {
    (_C.Ff == null && (_C.Ff = _C.L),
      nT(),
      (_C.K = null),
      typeof _C.ue == "function" && _C.vl && _C.ue(),
      (_C.L = "main"),
      _C.$.doc || ((_C.$.doc = JA()), (_C.$.camY = 60)),
      (_C.$.open = !0),
      (_C.Ne.style.display = "flex"),
      (cs.style.display = "none"),
      _C.fn(),
      (_C.R.menu = _C.R.menu || []).push("level designer"));
  }

function sc() {
    (_C.Aa(!0), (_C.$.open = !1), (_C.$.sheet = null), _C.Ne && (_C.Ne.style.display = "none"));
    const t = _C.Ff || "main";
    ((_C.Ff = null), (_C.L = t === "pc" ? "pc" : "main"), (_C.K = null), _C.L === "pc" && typeof _C.ft == "function" && _C.ft());
  }

function hw() {
    _C.Aa(!0);
    const t = _C.Rf(_C.$.doc);
    return (
      (jy = { run: _C.nh(), packBank: _C.ht, runHold: _C.b0, homePaused: _C.Oa }),
      (_C.kr = t),
      (_C.Ed = +_C.$.doc.bank > 0 ? +_C.$.doc.bank : 2e3),
      (_C.Se = !0),
      (_C.Ue = !1),
      (_C.te = null),
      (_C.Xe = null),
      (_C.K = null),
      (_C.gn = null),
      _C.Kl(),
      (_C.Q = _C.Ed),
      (_C.$.open = !1),
      (_C.Ne.style.display = "none"),
      (cs.style.display = "block"),
      _C.nn(_C.at((_C.$.doc.lv | 0) - 1, 0, _C.dn - 1)),
      (_C.kn = { txt: "PLAY TEST", f: _C.O, t: performance.now() }),
      (_C.R.menu = _C.R.menu || []).push("designer play test"),
      t
    );
  }

function n5() {
    if (_C.v123L20Idx >= 0) {
      return _C.v123L20Exit();
    }
    if (!_C.kr) return !1;
    ((_C.kr = null), typeof _C.ue == "function" && _C.vl && _C.ue());
    const t = jy;
    ((jy = null),
      (_C.Se = !1),
      (_C.K = null),
      (_C.gn = null),
      _C.Kl(),
      t && (_C.B5(t.run), (_C.ht = t.packBank), _C.Ee(), (_C.b0 = t.runHold), (_C.Oa = t.homePaused)));
    try {
      ((_C.B = _C.Ro(_C.lt, !1)), _C.da());
    } catch {}
    return ((cs.style.display = "none"), (_C.L = "main"), (_C.$.open = !0), (_C.Ne.style.display = "flex"), _C.fn(), !0);
  }

function pw() {
    ((_C.K = null), (_C.gn = null), _C.Kl(), (_C.Q = _C.Ed), _C.nn(_C.lt), (_C.kn = { txt: "PLAY TEST", f: _C.O, t: performance.now() }));
  }

function s0() {
    (_C.L || (_C.L = "main"),
      (_C.K = { kind: "devmenu", f: _C.O }),
      typeof _C.ft == "function" && _C.L && _C.ft(),
      typeof _C.qa == "function" && _C.K && _C.qa(),
      (_C.R.menu = _C.R.menu || []).push("dev menu"));
  }

function $o(t) {
    ((_C.Se = !0),
      (_C.Ue = !1),
      (_C.Xe = null),
      (_C.te = ((t % _C.Hn.length) + _C.Hn.length) % _C.Hn.length),
      _C.Kl(),
      (_C.K = null),
      _C.nn(_C.Hn[_C.te].lvl),
      (_C.kn = { txt: "TEST " + (_C.te + 1) + "/" + _C.Hn.length + ": " + _C.Hn[_C.te].name, f: _C.O, t: performance.now() }));
  }

function Ii(t) {
    const e = _C.Er();
    ((_C.Se = !0),
      (_C.Ue = !1),
      (_C.te = null),
      (_C.Xe = ((t % e.length) + e.length) % e.length),
      _C.Kl(),
      (_C.K = null),
      _C.nn(e[_C.Xe].lvl),
      (_C.kn = { txt: "BOSS " + (_C.Xe + 1) + "/" + e.length + ": " + e[_C.Xe].name, f: _C.O, t: performance.now() }));
  }

function c0(t, e) {
    _C.Se &&
      ((t === "map" || t === "reseed" || t === "go") && _C.Kl(),
      t === "map"
        ? ((_C.Ue = !0), (_C.te = null), (_C.Xe = null), _C.Gf++, _C.nn(9))
        : t === "reseed"
          ? (_C.Ue && _C.Gf++, _C.nn(_C.lt))
          : t === "go"
            ? ((_C.Ue = !1), (_C.te = null), (_C.Xe = null), _C.nn(_C.at((e | 0) - 1, 0, _C.dn - 1)))
            : t === "play"
              ? (_C.Kl(), (_C.Ue = !1), (_C.te = null), (_C.Xe = null), _C.nn(0))
              : t === "req"
                ? _C.$o(0)
                : t === "rnext"
                  ? _C.$o((_C.te || 0) + 1)
                  : t === "rprev"
                    ? _C.$o((_C.te || 0) - 1)
                    : t === "boss"
                      ? _C.Ii(0)
                      : t === "bossnext"
                        ? _C.Ii((_C.Xe || 0) + 1)
                        : t === "bossprev"
                          ? _C.Ii((_C.Xe || 0) - 1)
                          : t === "next"
                            ? _C.Ue
                              ? (_C.Kl(), (_C.Ue = !1), _C.nn(0))
                              : _C.Xe != null
                                ? _C.Ii(_C.Xe + 1)
                                : _C.te != null
                                  ? _C.$o(_C.te + 1)
                                  : _C.er(!0)
                            : t === "cash"
                              ? (_C.Q += 1e3)
                              : t === "balls"
                                ? ((_C.Kt += 10), _C.yt !== "aim" && ((_C.yt = "aim"), (_C.gn = null), _C._r()))
                                : t === "items"
                                  ? (_C.Me.push("heavy", "feather", "grenade", "acid"),
                                    _C.yt !== "aim" && ((_C.yt = "aim"), (_C.gn = null), _C._r()))
                                  : t === "exit" && (location.href = location.pathname));
  }
})();
