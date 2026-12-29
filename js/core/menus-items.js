// DTB main renderer (renderDtbFrame), modal dialogs (buildModalLayout, drawModalDialog), items/shop equip drawer & pause/redo HUD handlers
(function () {
  "use strict";
  const _C = (window._YDTB_CORE = window._YDTB_CORE || {});

  _C.renderDtbFrame = renderDtbFrame;
  _C.Sd = Sd;
  _C.Mf = Mf;
  _C.buildModalLayout = buildModalLayout;
  _C.drawModalDialog = drawModalDialog;
  _C.Z1 = Z1;
  _C.F4 = F4;
  _C.lc = lc;
  _C.Kl = Kl;
  _C.N4 = N4;
  _C.IA = IA;
  _C.W4 = W4;
  _C._4 = _4;

function renderDtbFrame() {
    if (!_C.currentScreen && window.__aptBackLock && window.REAL_APT && REAL_APT.syncBackingStore)
      REAL_APT.syncBackingStore(_C.currentScreen, false, false);
    if ((_C.M0++, _C.M0 % 300 === 0 && typeof _C.R === "object" && _C.R)) {
      for (const _rk in _C.R) {
        const _ra = _C.R[_rk];
        if (Array.isArray(_ra) && _ra.length > 200) _ra.splice(0, _ra.length - 200);
      }
    }
    if ((_C.fl && _C.fl.length > 2e4 && (_C.fl = _C.fl.filter((f) => f.f >= _C.M0 - 2)), _C.currentScreen)) {
      ((_C.np = ""), (_C.oa.style.display = "none"), _C.renderMenuFrame());
      return;
    }
    {
      const f = performance.now(),
        u = Math.min(100, f - (_C.renderDtbFrame._t || f));
      if (((_C.renderDtbFrame._t = f), _C.He || _C.K)) for (const d of [_C.Wa, _C.lo, _C.kn, _C.Je, _C.gn]) d && d.t != null && (d.t += u);
      else _C.lo && _C.lo.t != null && _C.L6() > 150 && (_C.lo.t += u);
    }
    (_C.Ao || _C.He || _C.K) && _C.kg(null);
    const t = _C.me > 0 && _C.Ot.shake ? Math.round((Math.random() * 2 - 1) * _C.me * 2) : 0,
      e = _C.me > 0 && _C.Ot.shake ? Math.round((Math.random() * 2 - 1) * _C.me * 2) : 0;
    ((_C.q5 = [t, e, _C.me]), isFinite(_C.vt) || (_C.vt = 0));
    const n = Math.round(_C.vt * 2);
    (_C.ctx2d.setTransform(1, 0, 0, 1, 0, 0),
      (_C.ctx2d.fillStyle = "rgb(14,18,22)"),
      _C.ctx2d.fillRect(0, 0, 576, 1024),
      _C.kx(n, t, e),
      _C.po && _C.po.width && _C.ctx2d.drawImage(_C.po, 0, n, 576, 1024, t, e, 576, 1024),
      _C.ctx2d.setTransform(2, 0, 0, 2, t, e),
      _C.ux(_C.vt),
      _C.ctx2d.setTransform(2, 0, 0, 2, t, e - n),
      wA(),
      _C.iA(t, e, n),
      _C.ji && _C.ji.eaten && _C.ctx2d.drawImage(_C.Cc, 0, _C.xt, _C.S, 20),
      _C.$t.forEach((f, u) => {
        f.S <= 0 &&
          !_C.B.boss &&
          !_C.B.hideAir &&
          ((_C.ctx2d.globalAlpha = 0.14), _C.ctx2d.drawImage(_C.Ps[u], 0, f.y, _C.S, f.h), (_C.ctx2d.globalAlpha = 1));
      }));
    for (const f of _C.Fe) _C.rA(f);
    (_C.hv(),
      _C.f3(),
      _C.ctx2d.save(),
      (_C.ctx2d.shadowColor = "rgba(0,0,0,0.5)"),
      (_C.ctx2d.shadowOffsetX = 2),
      (_C.ctx2d.shadowOffsetY = 3),
      (_C.ctx2d.shadowBlur = 0),
      _C.nv(),
      _C.ctx2d.restore(),
      _C.boardObjects.length &&
        (_C.ctx2d.save(),
        (_C.ctx2d.shadowColor = "rgba(0,0,0,0.42)"),
        (_C.ctx2d.shadowOffsetX = 2),
        (_C.ctx2d.shadowOffsetY = 3),
        (_C.ctx2d.shadowBlur = 0),
        _C.drawBoardObjects(),
        _C.ctx2d.restore()),
      _C.Da && _C.r3(),
      _C.hA(),
      _C.E && _C.drawBossEntity());
    for (const f of _C.boardCups) _C.M4(f, "back");
    (_C.boardObjects.some((f) => f.float && !f.gone) &&
      (_C.ctx2d.save(),
      (_C.ctx2d.shadowColor = "rgba(0,0,0,0.42)"),
      (_C.ctx2d.shadowOffsetX = 2),
      (_C.ctx2d.shadowOffsetY = 3),
      (_C.ctx2d.shadowBlur = 0),
      _C.drawBoardObjects("float"),
      _C.ctx2d.restore()),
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
    for (const f of _C.activeBalls) _C.fA(_C.$n, f);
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
      _C.ctx2d.setTransform(1, 0, 0, 1, t, e),
      _C.ctx2d.drawImage(_C.Eu, 0, 0),
      _C.ctx2d.setTransform(2, 0, 0, 2, t, e - n),
      _C.boardObjects.length)
    ) {
      (_C.L3(), _C.I3());
      for (const f of _C.boardObjects) f.k === "geyser" && !f.gone && _C.H3(f, _C.simFrame);
    }
    for (const f of _C.boardCups) _C.M4(f, "front");
    _C.B.vault && _C.GA();
    for (const f of _C.boardCups) {
      const u = f.body ? f.body.bounds : null,
        d = u ? _C.Zu(f, (f.mx0 + f.mx1) / 2, f.top).x : f.lastPos ? f.lastPos.x : (f.mx0 + f.mx1) / 2,
        h = u ? u.min.y - 9 : (f.lastPos ? f.lastPos.y : f.top) - 9;
      if (f.dead) {
        const y = _C.Kx(f);
        y > 0 && _C.drawPixelText("BROKEN", d, h - (_C.simFrame - f.deadF) * 0.03, 1, "rgb(230,110,90)", y);
      } else
        f.brokeT != null
          ? _C.A0("BROKEN", d, u ? u.min.y : h + 9, _C.Ou)
          : (f.bowl || f.jackCup || !u) &&
            (f.bowl ? _C.A0nb : _C.A0)(_C.zi(f.value), d, u ? u.min.y : h + 9, _C.Kc(f) ? _C.Oc : "rgb(170,170,170)");
    }
    for (const f of _C.boardCups) {
      if (!f.body || f.bowl) continue;
      const u = _C.activeBalls.map((d) => [d, _C.Nr(f, d.position.x, d.position.y)]).filter(
        ([d, h]) => h.x > f.min0 - 2 && h.x < f.min1 + 2 && h.y > f.lip - 6 && h.y < _C.xt,
      );
      if (u.length) {
        (_C.ctx2d.save(), _C.Gy(_C.ctx2d, f), _C.ctx2d.beginPath(), _C.ctx2d.rect(f.min0, f.lip + 1, f.min1 - f.min0, _C.xt - 6 * f.k - f.lip), _C.ctx2d.clip());
        for (const [d, h] of u) {
          ((_C.ctx2d.globalAlpha = 0.45), _C.ctx2d.save(), _C.ctx2d.translate(h.x, h.y), _C.ctx2d.rotate(d.angle - f.body.angle));
          const y = _C.j.ball,
            x = (d.sc || 1) / 4;
          (_C.ctx2d.drawImage(y, -y.width * x, -y.height * x, y.width * 2 * x, y.height * 2 * x), _C.ctx2d.restore());
        }
        (_C.ctx2d.restore(), (_C.ctx2d.globalAlpha = 1));
      }
    }
    for (const f of _C.boardCups)
      !f.body ||
        f.bowl ||
        f.jackCup ||
        f.dead ||
        f.brokeT != null ||
        (_C.ctx2d.save(),
        _C.Gy(_C.ctx2d, f),
        _C.lx(
          _C.ox(f.value),
          (f.mx0 + f.mx1) / 2 - 1.4475 * f.k,
          _C.xt - 20 * f.k + 0.8 * f.k,
          f.mx1 - f.mx0 - 7,
          _C.Kc(f) ? _C.Go : "rgb(200,200,200)",
        ),
        _C.ctx2d.restore());
    for (const f of _C.de) {
      const u = _C.simFrame - f.f,
        d = f.life || 100;
      if (!(u > d)) {
        if (f.big) {
          ((_C.ctx2d.globalAlpha = Math.min(1, (d - u) / 20)),
            _C.p1(f.txt, f.x, f.y - u * 0.25, f.big, "rgb(255,150,80)", "rgb(200,90,40)", "rgb(255,220,170)"),
            (_C.ctx2d.globalAlpha = 1));
          continue;
        }
        _C.drawPixelText(f.txt, f.x, f.y - u * 0.25, f.s || 1.5, f.col || _C.Go, Math.min(1, (d - u) / 30));
      }
    }
    for (const f of _C.bo) {
      const u = Math.round(f.x * 2) / 2,
        d = Math.round(f.y * 2) / 2;
      ((_C.ctx2d.fillStyle = f.acid ? "rgba(180,240,160,0.75)" : "rgba(150,170,175,0.55)"),
        _C.ctx2d.fillRect(u, d, f.r + 0.5, f.r + 0.5),
        (_C.ctx2d.fillStyle = f.acid ? "rgba(245,255,240,0.95)" : "rgba(238,230,216,0.85)"),
        _C.ctx2d.fillRect(u, d, 0.5, 0.5));
    }
    for (const f of _C.At) {
      const u = f.life / f.max,
        d = Math.round(f.x * 2) / 2,
        h = Math.round(f.y * 2) / 2;
      if (f.t === "drop")
        ((_C.ctx2d.fillStyle = `rgba(${u > 0.5 ? "238,230,216" : "150,170,175"},${0.5 + u * 0.5})`), _C.ctx2d.fillRect(d, h, 1, 1));
      else if (f.t === "gshard")
        ((_C.ctx2d.fillStyle = `rgba(225,248,255,${(0.95 * u).toFixed(2)})`),
          _C.ctx2d.fillRect(d, h, f.s, f.s - 1),
          (_C.ctx2d.fillStyle = `rgba(140,200,230,${(0.8 * u).toFixed(2)})`),
          _C.ctx2d.fillRect(d + f.s * 0.5, h + 0.5, 0.5, 0.5));
      else if (f.t === "gchip") {
        (_C.ctx2d.save(),
          _C.ctx2d.translate(d, h),
          _C.ctx2d.rotate(f.ang || 0),
          (_C.ctx2d.fillStyle = `rgba(230,248,255,${(0.95 * u).toFixed(2)})`),
          _C.ctx2d.beginPath(),
          _C.ctx2d.moveTo(-f.s * 0.6, -f.s * 0.4),
          _C.ctx2d.lineTo(f.s * 0.7, -f.s * 0.1),
          _C.ctx2d.lineTo(f.s * 0.2, f.s * 0.6),
          _C.ctx2d.lineTo(-f.s * 0.5, f.s * 0.3),
          _C.ctx2d.closePath(),
          _C.ctx2d.fill(),
          (_C.ctx2d.fillStyle = `rgba(155,205,228,${(0.85 * u).toFixed(2)})`),
          _C.ctx2d.fillRect(-f.s * 0.3, -f.s * 0.1, f.s * 0.6, f.s * 0.35),
          _C.ctx2d.restore());
      } else if (f.t === "goo")
        ((_C.ctx2d.fillStyle = `rgba(236,96,170,${(0.9 * u).toFixed(2)})`),
          _C.ctx2d.fillRect(d - 0.5, h - 0.5, 1.5, 2),
          (_C.ctx2d.fillStyle = `rgba(255,190,225,${(0.8 * u).toFixed(2)})`),
          _C.ctx2d.fillRect(d - 0.5, h - 0.5, 0.5, 0.5));
      else if (f.t === "dust") ((_C.ctx2d.fillStyle = `rgba(238,230,216,${u * 0.6})`), _C.ctx2d.fillRect(d, h, 0.5, 0.5));
      else if (f.t === "snap")
        ((_C.ctx2d.fillStyle = `rgba(255,248,230,${(0.9 * u).toFixed(2)})`),
          _C.ctx2d.fillRect(d - 0.5, h - 1, 1, f.h + 2),
          (_C.ctx2d.fillStyle = `rgba(255,248,230,${(0.3 * u).toFixed(2)})`),
          _C.ctx2d.fillRect(d - 2, h - 1, 4, f.h + 2));
      else if (f.t === "spark")
        ((_C.ctx2d.fillStyle = `rgba(255,170,70,${(0.25 * u).toFixed(2)})`),
          _C.ctx2d.fillRect(d - 0.5, h - 0.5, 2, 2),
          (_C.ctx2d.fillStyle = u > 0.6 ? "rgb(255,240,170)" : u > 0.3 ? "rgb(246,170,70)" : "rgb(170,80,40)"),
          _C.ctx2d.fillRect(d, h, 1, 1));
      else if (f.t === "smoke") {
        const y = Math.round((1 + (1 - u) * 3) * 2) / 2;
        ((_C.ctx2d.fillStyle = `rgba(120,120,116,${u * 0.45})`), _C.ctx2d.fillRect(d - y / 2, h - y / 2, y, y));
      } else if (f.t === "poof") {
        const y = Math.round(((f.s || 2) + (1 - u) * 4) * 2) / 2;
        ((_C.ctx2d.fillStyle = `rgba(236,228,214,${u * 0.55})`),
          _C.ctx2d.fillRect(d - y / 2, h - y / 2, y, y),
          (_C.ctx2d.fillStyle = `rgba(255,248,230,${u * 0.35})`),
          _C.ctx2d.fillRect(d - y / 4, h - y / 4, Math.max(1, y / 2), Math.max(1, y / 2)));
      } else if (f.t === "coin") {
        const y = ((_C.simFrame + ((f.x * 7) | 0)) >> 2) % 4,
          x = y === 1 || y === 3 ? 1 : 2;
        ((_C.ctx2d.fillStyle = "rgb(150,96,24)"),
          _C.ctx2d.fillRect(d - x / 2 + 0.5, h + 0.5, x, 2),
          (_C.ctx2d.fillStyle = u > 0.5 ? "rgb(255,214,90)" : "rgb(220,160,50)"),
          _C.ctx2d.fillRect(d - x / 2, h, x, 2),
          (_C.ctx2d.fillStyle = "rgb(255,248,200)"),
          _C.ctx2d.fillRect(d - x / 2, h, 0.5, 0.5));
      } else
        f.t === "fizz"
          ? ((_C.ctx2d.fillStyle = `rgba(200,250,170,${u * 0.8})`), _C.ctx2d.fillRect(d, h, 0.5, 0.5))
          : f.t === "wdust"
            ? ((_C.ctx2d.fillStyle = `rgba(236,228,210,${(f.g ? 0.55 : 0.3) * Math.min(1, u * 3)})`),
              _C.ctx2d.fillRect(d, h, f.g ? 3 : 1.5, 0.5))
            : f.t === "skin"
              ? ((_C.ctx2d.fillStyle = `rgba(64,150,44,${u})`), _C.ctx2d.fillRect(d, h, 1, 0.5))
              : ((_C.ctx2d.fillStyle = `rgba(246,240,228,${u})`),
                _C.ctx2d.fillRect(d, h, 0.5, 0.5),
                u > 0.5 && (_C.ctx2d.fillRect(d - 1, h, 2.5, 0.5), _C.ctx2d.fillRect(d, h - 1, 0.5, 2.5)));
    }
    for (const f of _C.Kn) {
      const u = Math.round(f.x * 2) / 2,
        d = Math.round(f.y * 2) / 2;
      if (f.water) {
        const h = Math.max(0, f.fade / f.fade0);
        ((_C.ctx2d.fillStyle = `rgba(150,225,110,${0.25 + 0.6 * h})`), _C.ctx2d.fillRect(u - 0.5, d - 0.5, 1, 1));
      } else {
        const h = f.sh || 0;
        ((_C.ctx2d.globalAlpha = f.up ? Math.min(1, f.life / 25) : 1),
          (_C.ctx2d.fillStyle = h === 0 ? "rgb(70,170,40)" : h === 1 ? "rgb(104,204,58)" : "rgb(134,228,78)"),
          _C.ctx2d.fillRect(u - 0.75, d - 0.75, 1.5, 1.5),
          (_C.ctx2d.fillStyle = (_C.simFrame + f.id * 13) % 120 < 4 ? "rgb(235,255,200)" : "rgb(178,248,122)"),
          _C.ctx2d.fillRect(u - 0.75, d - 0.75, 0.75, 0.5),
          (_C.ctx2d.globalAlpha = 1));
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
              ((_C.ctx2d.fillStyle =
                g > 0.8 ? "rgba(200,230,235,0.75)" : g > 0.6 ? "rgba(120,160,175,0.55)" : "rgba(18,30,40,0.6)"),
              _C.ctx2d.fillRect(Math.round((f.x + x) * 2) / 2, Math.round((f.y + y) * 2) / 2, h, h));
          }
      } else if (f.k === "ring" && f.t >= 0 && f.t < 26) {
        const u = f.t / 26,
          d = f.r * u;
        ((_C.ctx2d.strokeStyle = `rgba(200,232,238,${0.7 * (1 - u)})`),
          (_C.ctx2d.lineWidth = 1.5 - u),
          _C.ctx2d.beginPath(),
          _C.ctx2d.arc(f.x, f.y, Math.max(0.5, d), 0, Math.PI * 2),
          _C.ctx2d.stroke());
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
            ((_C.ctx2d.fillStyle =
              m < 0.4
                ? `rgba(255,250,230,${0.9 * u})`
                : m < 0.75
                  ? `rgba(255,210,120,${0.7 * u})`
                  : `rgba(230,120,50,${0.5 * u})`),
            _C.ctx2d.fillRect(Math.round((f.x + b) * 2) / 2, Math.round((f.y + g) * 2) / 2, h, h));
        }
      const y = f.r * (0.7 + 1.1 * (1 - u)),
        x = Math.max(12, Math.round(y * 0.9));
      _C.ctx2d.fillStyle = `rgba(255,236,190,${(0.55 * u).toFixed(2)})`;
      for (let g = 0; g < x; g++) {
        const b = (g / x) * 6.283;
        _C.ctx2d.fillRect(Math.round((f.x + Math.cos(b) * y) * 2) / 2, Math.round((f.y + Math.sin(b) * y) * 2) / 2, 1.5, 1.5);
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
        ((_C.ctx2d.fillStyle = "rgba(5,6,10,0.82)"),
          _C.ctx2d.fillRect(k - g - 16, m - 1.5, g + 17, b + 3),
          (_C.ctx2d.fillStyle = "rgba(238,230,216,0.35)"),
          _C.ctx2d.fillRect(k - g - 14, m + b - 1, 12, 1.5),
          (_C.ctx2d.fillStyle = u.damage > 0 ? "rgb(236,170,120)" : "rgb(238,230,216)"),
          _C.ctx2d.fillRect(k - g - 14, m + b - 1, 12 * Math.min(1, u.damage / d.HP), 1.5),
          _C.drawPixelText(y, k - g / 2 - 1, m, x, _C.We, 1));
      }
      (_C.$t.forEach((u, d) => {
        u.S <= 0 && !_C.B.vault && _C.drawPixelText("AIR", _C.S - 14, Math.round(u.y + u.h / 2 - 4), 1.5, "rgb(210,220,224)", 1);
      }),
        _C.$t.forEach((u) => {
          if (u.bonusF == null) return;
          const d = _C.simFrame - u.bonusF;
          if (d < 0 || d >= 90) return;
          const h = d < 70 ? 1 : (90 - d) / 20;
          for (const y of _C.Fe)
            y.pane !== _C.$t.indexOf(u) ||
              !y.alive ||
              y.x1 - y.x0 < 30 ||
              y.x1 < 62 ||
              (_C.drawPixelText("-" + u.bonusD, y.x1 - 12, Math.round(u.y - 9 - d * 0.12), 1.5, "rgb(255,170,90)", h),
              d < 24 &&
                ((_C.ctx2d.fillStyle = `rgba(255,236,200,${(0.35 * (1 - d / 24)).toFixed(2)})`),
                _C.ctx2d.fillRect(y.x0, u.y, y.x1 - y.x0, u.h)));
        }));
    }
    const l = Math.round((_C.et.x - _C.Ms) * 2) / 2;
    let o = _C.j.hand_held,
      i = 0;
    _C.xa();
    const c = _C.dropState === "aim" && _C.ae !== "ball" ? _C.ae : null;
    if (c || _C.dropState !== "aim" || _C.ballsLeft <= 0) {
      const f = _C.simFrame - _C.$i;
      ((o = f < 4 ? _C.j.hand_open1 : f < 8 ? _C.j.hand_open2 : _C.j.hand_open), (i = f < 4 ? 0 : -0.5));
    }
    ((_C.Iu = i),
      c === "grenade" && _C.fe.handGrenadeArt
        ? (o = _C.fe.handGrenadeArt)
        : c === "grenade" && _C.fe.fist
          ? (o = _C.fe.fist)
          : c === "grenade" && _C.fe.handGrenade
            ? ((o = _C.fe.handGrenade), _C.q1(_C.ctx2d, "grenade", _C.et.x, _C.Re + i + _C.p2, 0))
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
                      : c && ((o = _C.j.hand_open), _C.q1(_C.ctx2d, c, _C.et.x, _C.Re + i + (c === "acid" ? 3 : 2), 0)),
      _C.ctx2d.drawImage(o, 168 / 2 + l, i, o.width / 2, o.height / 2),
      _C.wv(),
      _C.V6(l, i),
      _C.ctx2d.setTransform(2, 0, 0, 2, 0, 0),
      _C.dx(_C.vt, 1),
      _C.Br && (_C.ctx2d.setTransform(1, 0, 0, 1, 0, 0), _C.ctx2d.drawImage(_C.Br, 0, 0), _C.ctx2d.setTransform(2, 0, 0, 2, 0, 0)),
      _C.yA(),
      _C.B && _C.B.vault && _C.VA(),
      _C.ctx2d.setTransform(2, 0, 0, 2, 0, 0));
    const s = _C.B.balls + _C.ci;
    if (!_C.Ao) {
      const f = _C.zc >= 0 && _C.simFrame - _C.zc < 48,
        u = f ? 1 - Math.max(0, (_C.simFrame - _C.zc - 30) / 18) : 0;
      ((_C.ctx2d.globalAlpha = _C.ballsLeft > 0 ? 1 : 0.35), _C.ctx2d.drawImage(_C.j.ball, 6, 5, 11, 11), (_C.ctx2d.globalAlpha = 1));
      const d = "X" + _C.ballsLeft;
      (_C.fillRect2d(f ? "rgba(40,80,50,0.8)" : "rgba(0,0,0,0.45)", 19, 6, d.length * 6 + 3, 9),
        f &&
          ((_C.ctx2d.strokeStyle = `rgba(140,255,180,${(0.4 + 0.6 * u).toFixed(2)})`),
          _C.ctx2d.strokeRect(18.5, 5.5, d.length * 6 + 4, 10)),
        _C.drawPixelText(
          d,
          20 + d.length * 3,
          7.5,
          1.5,
          f ? "rgb(160,255,190)" : _C.ballsLeft > 0 ? "rgb(240,236,226)" : "rgb(150,150,150)",
          1,
        ));
    }
    if (!_C.Ao) {
      const f = _C.B && _C.B.vault ? _C.J4() : 1;
      (_C.ctx2d.save(), (_C.ctx2d.globalAlpha = f), vA(), _C.ctx2d.restore());
    }
    if ((!_C.Ao && _C.Ns[_C.ae] && _C.dropState === "aim" && _C.drawPixelText("TAP TO PLACE BARRIER", _C.S / 2, 446, 1.5, _C.We, 1), !_C.Ao)) {
      const f = _C.co(),
        u = mA(f);
      if (!(_C.E && _C.E.intro)) {
        const d = _C.Za;
        (_C.ctx2d.save(),
          (_C.ctx2d.globalAlpha = u),
          (_C.ctx2d.fillStyle = "rgba(5,8,14,0.72)"),
          _C.ctx2d.fillRect(d.x, d.y, d.w, d.h),
          (_C.ctx2d.fillStyle = "rgba(127,227,255,0.55)"),
          _C.ctx2d.fillRect(d.x, d.y, d.w, 1),
          _C.ctx2d.fillRect(d.x, d.y + d.h - 1, d.w, 1),
          (_C.ctx2d.fillStyle = "rgba(127,227,255,0.30)"),
          _C.ctx2d.fillRect(d.x + d.w / 2, d.y + 5, 1, d.h - 12));
        const h = d.x + d.w / 4,
          y = d.x + (d.w * 3) / 4,
          x = d.w / 2 - 10;
        (_C.drawPixelText("BALANCE", h, d.y + 5, 1, _C.tt, u, "S"), _C.drawPixelText("DEBT", y, d.y + 5, 1, _C.Rs, u, "S"));
        {
          const b = performance.now(),
            m = _C.levelIndex + ":" + f,
            k = _C.runBank >= f;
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
              ((_C.ctx2d.fillStyle = "rgba(210,255,225," + (0.4 * (1 - v)).toFixed(2) + ")"),
              _C.ctx2d.fillRect(d.x + 1, d.y + 1, d.w / 2 - 1, d.h - 2)),
            _C.ctx2d.save(),
            A)
          ) {
            const I = 1 + 0.4 * Math.sin(Math.PI * v);
            (_C.ctx2d.translate(h, C), _C.ctx2d.scale(I, I), _C.ctx2d.translate(-h, -C));
          }
          (_C.drawPixelText(
            _C.formatDollars(_C.runBank),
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
            _C.ctx2d.restore());
        }
        _C.drawPixelText(_C.formatDollars(f), y, d.y + 15, 2, _C.Pc, u, "T", x);
        const g = Math.min(1, _C.runBank / Math.max(1, f));
        ((_C.ctx2d.fillStyle = "rgba(90,100,105,0.7)"),
          _C.ctx2d.fillRect(d.x + 6, d.y + d.h - 5, d.w - 12, 2),
          (_C.ctx2d.fillStyle = g >= 1 ? "rgb(150,255,170)" : _C.Go),
          _C.ctx2d.fillRect(d.x + 6, d.y + d.h - 5, Math.round((d.w - 12) * g * 2) / 2, 2),
          _C.ctx2d.restore());
      }
      ((_C.uiHitboxes.balHud = {
        x: _C.Za.x,
        y: _C.Za.y,
        w: _C.Za.w,
        h: _C.Za.h,
        lab: "BALANCE",
        amt: " " + _C.formatDollars(_C.runBank),
        txt: "BALANCE " + _C.formatDollars(_C.runBank),
        alpha: u,
      }),
        (_C.uiHitboxes.moneyHud = {
          ..._C.Za,
          alpha: u,
          bank: _C.formatDollars(_C.runBank),
          debt: _C.formatDollars(f),
          balCol: _C.runBank >= f ? _C.Go : _C.Rs,
          debtLabCol: _C.Rs,
          debtCol: _C.Pc,
          fx: performance.now() - _C.ri.t < 500,
        }),
        (_C.uiHitboxes.redoHud = { txt: _C.sp(), left: _C.Pn, max: _C.Pl, shown: !1 }),
        _C.j3(),
        _C.B && _C.B.vault && !_C.Ao && !(_C.E && _C.E.intro) && _C.KA(),
        _C.kn &&
          _C.kn.t != null &&
          performance.now() - _C.kn.t < _C.o2 &&
          _C.drawPixelText(
            _C.kn.txt,
            _C.S / 2,
            _C.B && _C.B.boss ? _C.Gd : 52,
            1.5,
            "rgb(240,120,110)",
            1 - Math.max(0, (performance.now() - _C.kn.t - 2e3) / 500),
          ));
    }
    {
      const f = _C.Lc * _C.zA();
      f > 0.01 &&
        (_C.drawPixelText("DOUBLE-TAP OR TAP THE HAND TO DROP", _C.S / 2, 250, 1, _C.We, f),
        _C.drawPixelText("DRAG HAND TO AIM \xB7 DRAG ELSEWHERE TO LOOK", _C.S / 2, 260, 1, "rgb(160,175,180)", f),
        _C.drawPixelText("TAP THE ITEM SLOT TO SWITCH", _C.S / 2, 270, 1, "rgb(160,175,180)", f));
    }
    if ((_C.En && !_C.Ao && !_C.He && TA(), _C.He && EA(), (_C.Ba = []), _C.gn && !_C.He && !_C.K)) {
      const f = Math.min(1, (performance.now() - _C.gn.t) / 333),
        u = _C.Ce[_C.levelIndex],
        d = _C.S / 2 - 100,
        h = 200,
        y = _C.ma(),
        x = [
          [u.reached ? "LEVEL DONE" : "OUT OF BALLS", 3, _C.We, 10],
          ["EARNED " + _C.formatDollars(_C.gn.earned), 2, _C.Go, 8],
          [_C.boardCups.map((A, T) => _C.formatDollars(A.value) + "X" + _C.Cu[T]).join(" "), 1.5, _C.he, 6],
          ["DEBT " + _C.formatDollars(Math.min(_C.runBank, _C.Xt().debt)) + "/" + _C.formatDollars(_C.Xt().debt) + (u.reached ? " OK" : ""), 1.5, _C.Pc, 6],
          ["BANK " + _C.formatDollars(_C.runBank), 1.5, _C.he, 8],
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
      for (const A of x) (_C.drawPixelText(A[0], _C.S / 2, v, A[1], A[2], f), (v += 5 * A[1] + A[3]));
      ((v += 8),
        _C.Og(_C.S / 2, v, 2, f),
        (v += 22),
        g
          ? (_C.Ba.push(_C.Xo(d, v, h, 36, "", "pay", "primary", { a: f })),
            _C.ex(d + h / 2, v + 36 / 2 - 2.5 * 1.75, _C.formatDollars(_C.Xt().debt), h - 10, 1.75, _C.Jc.primary[2], f),
            (v += 46))
          : _C.jl() ||
            (_C.Ba.push(_C.Xo(d, v, h, 36, "", "payoff", "off", { a: f })),
            _C.ex(d + h / 2, v + 36 / 2 - 2.5 * 1.75, _C.formatDollars(_C.Xt().debt), h - 10, 1.75, _C.Jc.off[2], f),
            (v += 46)),
        _C.Ba.push(_C.Xo(d, v, h, 36, "SHOP", "shop", "normal", { a: f })),
        (v += 46),
        _C.Ba.push(_C.Xo(d, v, h, 36, _C.rp(y), y.can ? "redo" : "none", y.can ? "gold" : "off", { a: f })),
        (v += 46),
        _C.Ba.push(_C.Xo(d, v, h, 36, "START OVER", "startover", "danger", { a: f })),
        (v += 46));
      for (const A of b) (_C.drawPixelText(A[0], _C.S / 2, v, A[1], A[2], f), (v += 5 * A[1] + A[3]));
    }
    if (_C.c2() && !_C.He && !_C.K) {
      const f = Math.max(0, performance.now() - _C.Wa.t),
        u = f < _C.l2 ? 1 : Math.max(0, 1 - (f - _C.l2) / _C.eg),
        d = f < 133 ? 0.85 + (0.15 * f) / 133 : 1,
        h = 220 * d,
        y = 52 * d,
        x = { x: _C.S / 2 - h / 2, y: _C.B && _C.B.vault ? 74 : 142, w: h, h: y };
      (_C.Mf(x, u, !1),
        _C.drawPixelText("DEBT REACHED!", _C.S / 2, x.y + 10, 3 * d, _C.i0, u),
        _C.drawPixelText(
          _C.jl()
            ? "MORE LEVELS COMING"
            : _C.Na()
              ? _C.Ho
                ? "TAP PAY DEBT TO MOVE ON"
                : "OPEN THE RIGHT TAB TO PAY"
              : "NEED " + _C.formatDollars(_C.Xt().debt - _C.runBank) + " FOR THE DEBT",
          _C.S / 2,
          x.y + 34 * d,
          1.5 * d,
          _C.jn,
          u,
        ));
    }
    (_C.u3(), _C.E && _C.drawBossHud());
    {
      const f = _C.B && _C.B.vault ? _C.J4() : 1;
      (_C.ctx2d.save(), (_C.ctx2d.globalAlpha *= f), _C.drawDtbHud(), _C.ctx2d.restore());
    }
    (_C.D6(), _C.B6(), (_C.pl = []), _C.K && !_C.He && _C.drawModalDialog(), _C.ee && _C.vb(), _C.ctx2d.setTransform(1, 0, 0, 1, 0, 0));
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
      n !== !1 && ((_C.ctx2d.fillStyle = `rgba(0,0,0,${0.72 * e})`), _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8)),
      (_C.ctx2d.globalAlpha = e),
      (_C.ctx2d.fillStyle = "rgba(0,0,0,0.7)"),
      _C.ctx2d.fillRect(t.x + 3, t.y + 4, t.w, t.h),
      (_C.ctx2d.fillStyle = "rgb(14,16,22)"),
      _C.ctx2d.fillRect(t.x, t.y, t.w, t.h),
      (_C.ctx2d.fillStyle = "rgb(236,190,90)"),
      _C.ctx2d.fillRect(t.x, t.y, t.w, 1),
      _C.ctx2d.fillRect(t.x, t.y + t.h - 1, t.w, 1),
      _C.ctx2d.fillRect(t.x, t.y, 1, t.h),
      _C.ctx2d.fillRect(t.x + t.w - 1, t.y, 1, t.h),
      (_C.ctx2d.fillStyle = "rgba(255,255,255,0.03)"),
      _C.ctx2d.fillRect(t.x + 1, t.y + 1, t.w - 2, t.h / 2),
      (_C.ctx2d.globalAlpha = 1));
  }

function buildModalLayout(t) {
    const e = _C.Xt().debt,
      n = { name: "LEVEL " + (_C.levelIndex + 2) },
      l = [],
      o = [];
    if (t.kind === "confirm-removed-v25") {
      const i = _C.Ce[_C.levelIndex];
      (l.push([i.reached ? "DEBT REACHED!" : "SKIP THIS LEVEL?", 3, i.reached ? _C.i0 : _C.We, 10]),
        _C.Na()
          ? (l.push(["BANK " + _C.formatDollars(_C.runBank) + " -> " + _C.formatDollars(_C.runBank - e), 2, _C.Go, 8]),
            l.push(["PAY THE " + _C.formatDollars(e) + " DEBT", 1.5, _C.he, 6]),
            l.push(["TO MOVE ON TO " + n.name, 1.5, _C.he, 6]))
          : (l.push(["BANK " + _C.formatDollars(_C.runBank) + " DEBT " + _C.formatDollars(e), 2, _C.Pc, 8]),
            l.push(["NEED " + _C.formatDollars(e - _C.runBank) + " MORE TO PAY", 1.5, _C.wl, 6])),
        i.reached || l.push(["DEBT NOT COVERED YET", 1.5, _C.wl, 6]),
        o.push(
          _C.Na() ? ["PAY " + _C.formatDollars(e) + " - " + n.name, "pay", "primary"] : ["NEED " + _C.formatDollars(e - _C.runBank) + " MORE", "none", "off"],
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
        l.push(["BANK " + _C.formatDollars(_C.runBank), 2, _C.Go, 8]),
        l.push([_C.sp(), 1.5, _C.jn, 4]),
        l.push(["CHECKPOINT: LEVEL " + (_C.Ke + 1), 1.5, _C.he, 6]),
        o.push(i.can ? [_C.rp(i), "redo", i.free ? "gold" : "primary"] : ["NEED " + _C.formatWorth(i.cost), "none", "off"]),
        o.push(["START OVER", "brestart", "danger"]));
    } else if (t.kind === "bossidle") {
      const i = _C.ma();
      (l.push(["OUT OF BALLS", 3, _C.wl, 8]),
        l.push(["THE BOSS KEEPS ATTACKING", 1.5, _C.he, 6]),
        l.push(["BANK " + _C.formatDollars(_C.runBank), 2, _C.Go, 8]),
        l.push([_C.sp(), 1.5, _C.jn, 4]),
        l.push(["CHECKPOINT: LEVEL " + (_C.Ke + 1), 1.5, _C.he, 6]),
        o.push(i.can ? [_C.rp(i), "redo", i.free ? "gold" : "primary"] : ["NEED " + _C.formatWorth(i.cost), "none", "off"]),
        o.push(["OPEN SHOP", "bshop", "normal"]),
        o.push(["START OVER", "brestart", "danger"]));
    } else if (t.kind === "bosswin")
      (l.push(["BOSS DEFEATED!", 3, _C.i0, 8]),
        l.push(["REWARD " + _C.formatDollars(2 * _C.Xt().debt) + " (2X THE DEBT)", 1.5, _C.Go, 6]),
        l.push(["+" + _C.formatWorth(25) + " REWARD", 1.5, _C.Bn, 6]),
        l.push(["BANK " + _C.formatDollars(_C.runBank), 2, _C.Go, 8]),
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
        c = _C.levelIndex + 1,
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
      const f = i.free ? "REDO LEVEL " + c : i.can ? "REDO LEVEL " + c + " " + _C.formatWorth(i.cost) : "NOT ENOUGH WORTH";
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
      const i = _C.getBillsForDate(t.iso || _C.we(_C.xo()));
      if ((l.push([i.title, 3, _C.We, 8]), !i.items.length)) l.push(["NO BILL ON THIS DATE", 2, _C.he, 8]);
      else
        for (const c of i.items)
          (l.push([c.label, 2, c.paid ? _C.i0 : _C.jn, c.paid ? 6 : 4]),
            c.kind === "rent" && c.early && !c.paid && l.push(["10% OFF", 1.5, _C.he, 4]),
            c.paid || l.push([_C.formatWorth(c.price), 2, _C.Bn, 6]));
      t.warn && t.warn !== "PAID" && l.push([t.warn, 2, _C.wl, 6]);
      for (const c of i.items)
        c.paid ||
          (c.kind === "rent" && o.push(["PAY RENT", "payrent", _C.ht >= c.price ? "gold" : "off"]),
          c.kind === "elec" && o.push(["PAY ELECTRIC", "payelec", _C.ht >= c.price ? "gold" : "off"]));
      o.push(["CANCEL", "cancel", "normal"]);
    } else if (t.kind === "furnshop") {
      (l.push(["FURNITURE SHOP", 3, _C.We, 8]), l.push(["TEST MENU", 1.5, _C.he, 6]));
      for (const i of _C.Xm)
        (l.push([i.name, 2, _C.jn, 2, { act: "furn-" + i.id }]), l.push([_C.formatWorth(i.price), 2, _C.Bn, 6, { act: "furn-" + i.id }]));
      (t.warn && l.push([t.warn, 2, t.warn === "COMING SOON" ? _C.jn : _C.wl, 6]), o.push(["CLOSE", "cancel", "primary"]));
    } else
      t.kind === "coming" &&
        (l.push([t.title || "APP", 3, _C.We, 8]),
        l.push(["COMING SOON", 2, _C.jn, 8]),
        o.push(["CLOSE", "cancel", "primary"]));
    return { L: l, Bt: o };
  }

function drawModalDialog() {
    const t = _C.K,
      e = 1,
      n = 236,
      { L: l, Bt: o } = _C.buildModalLayout(t),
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
      (_C.drawPixelText(g[0], _C.S / 2, y, g[1], g[2], 1, void 0, d.w - 20),
        (y += 5 * g[1] + g[3]),
        x++,
        g[1] >= 3 &&
          (x === l.length || l[x][1] < 3) &&
          ((_C.ctx2d.fillStyle = "rgba(236,190,90,0.4)"), _C.ctx2d.fillRect(d.x + 14, y - g[3] + 1, d.w - 28, 1)),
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
        t.kind === "devmenu" && g[1] === "devback" && ((_C.uiHitboxes.back = b), (_C.uiHitboxes.playBack = b)),
        (y += f));
    }
  }

function gA(t, e, n) {
    if (_C.s1()) {
      _C.pl.push(_C.Xo(t.x + 14, t.y + e, 236, 36, "KEEP PLAYING", "stay", n ? "primary" : "normal"));
      return;
    }
    (_C.pl.push(_C.Xo(t.x + 14, t.y + e, 236, 36, "KEEP PLAYING", "none", "off")),
      _C.drawPixelText("NO BALLS OR MONEY", _C.S / 2, t.y + e + 41, 1.5, _C.wl, 1));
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
    (_C.runBank !== P4 || t !== O4) && ((P4 = _C.runBank), (O4 = t), (_C.Af = e));
    const n = e - _C.Af;
    return n < E4 ? 1 : Math.max(0.25, 1 - ((n - E4) / 400) * 0.75);
  }

function bA(t) {
    return !_C.Ao && !(_C.E && _C.E.intro) && t.y >= 0 && t.y <= _C.Za.y + _C.Za.h + 3 && t.x >= _C.Za.x - 3 && t.x <= _C.Za.x + _C.Za.w + 3;
  }

function wA() {
    const t = _C.B && _C.B.dev ? "DEV" : String(_C.levelIndex + 1);
    (_C.ctx2d.save(), (_C.ctx2d.textAlign = "center"), (_C.ctx2d.textBaseline = "alphabetic"));
    const e = _C.C4,
      n = typeof _C.Ji == "number" && _C.Ji >= 5,
      l = n ? "rgba(16,34,72,0.50)" : "rgba(150,232,255,0.38)",
      o = n ? "rgba(255,255,255,0.30)" : "rgba(0,0,10,0.55)",
      i = "LEVEL";
    ((_C.ctx2d.font = "8px " + _C.yh),
      (_C.ctx2d.fillStyle = o),
      _C.ctx2d.fillText(i, _C.S / 2 + 1, 55 + e),
      (_C.ctx2d.fillStyle = l),
      _C.ctx2d.fillText(i, _C.S / 2, 54 + e),
      (_C.ctx2d.font = "48px " + _C.Fr),
      (_C.ctx2d.fillStyle = o),
      _C.ctx2d.fillText(t, _C.S / 2 + 2, 110 + e),
      (_C.ctx2d.fillStyle = l),
      _C.ctx2d.fillText(t, _C.S / 2, 108 + e),
      _C.B &&
        _C.B.vault &&
        ((_C.ctx2d.font = "12px " + _C.Fr), (_C.ctx2d.fillStyle = "rgba(246,206,76,0.26)"), _C.ctx2d.fillText("COLOR VAULT", _C.S / 2, 38 + e)),
      _C.ctx2d.restore());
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
    (_C.ctx2d.save(),
      _C.ctx2d.translate(t, e),
      _C.ctx2d.rotate(n || 0),
      (_C.ctx2d.fillStyle = "rgb(70,74,80)"),
      _C.ctx2d.fillRect(-12 * l, -2 * l + 1, 24 * l, 4 * l),
      (_C.ctx2d.fillStyle = "rgb(190,198,206)"),
      _C.ctx2d.fillRect(-12 * l, -2 * l, 24 * l, 4 * l),
      (_C.ctx2d.fillStyle = "rgb(240,242,245)"),
      _C.ctx2d.fillRect(-12 * l, -2 * l, 24 * l, 1),
      _C.ctx2d.restore());
  }

function L4(t) {
    if (_C.Ao || _C.He) return -1;
    const e = Uy();
    return t.x >= e.x - 3 && t.x <= e.x + e.w + 3 && t.y >= e.y - 4 && t.y <= e.y + e.h + 5 ? 0 : -1;
  }

function D4(t, e, n, l) {
    ((_C.ctx2d.globalAlpha = l),
      t === "ball" || t === "heavy" || t === "feather" || t === "gold"
        ? t === "gold"
          ? (_C.ctx2d.save(),
            _C.ctx2d.drawImage(_C.j.ball, e - 9, n, 18, 18),
            (_C.ctx2d.globalCompositeOperation = "source-atop"),
            (_C.ctx2d.fillStyle = "rgba(236,190,70,0.55)"),
            _C.ctx2d.fillRect(e - 9, n, 18, 18),
            _C.ctx2d.restore())
          : _C.ctx2d.drawImage(t === "ball" ? _C.j.ball : t === "heavy" ? _C.fe.heavy : _C.fe.feather, e - 9, n, 18, 18)
        : t === "barH" || t === "barT"
          ? I4(e, n + 13, t === "barT" ? 0.56 : 0, 0.85)
          : _C.q1(_C.ctx2d, t, e, n + 9, 0, t === "grenade" ? (_C.Zo ? 0.17 : 0.27) : 0.5),
      (_C.ctx2d.globalAlpha = 1));
  }

function vA() {
    const t = _C.ae,
      e = Uy(),
      n = _C.ya(t),
      l = n > 0,
      o = _C.$c(e.x, e.y, e.w, e.h, 3) || _C.En ? 2 : 0,
      i = H4();
    (o || ((_C.ctx2d.fillStyle = "rgba(0,0,0,0.6)"), _C.ctx2d.fillRect(e.x, e.y + 2, e.w, e.h)),
      (_C.ctx2d.fillStyle = l ? "rgba(40,32,14,0.95)" : "rgba(8,9,13,0.92)"),
      _C.ctx2d.fillRect(e.x, e.y + o, e.w, e.h),
      (_C.ctx2d.fillStyle = l ? "rgba(255,214,120,0.08)" : "rgba(255,255,255,0.035)"),
      _C.ctx2d.fillRect(e.x + 1, e.y + o + 1, e.w - 2, e.h / 2 - 1),
      (_C.ctx2d.fillStyle = "rgba(0,0,0,0.3)"),
      _C.ctx2d.fillRect(e.x + 1, e.y + o + e.h - 4, e.w - 2, 3),
      l && ((_C.ctx2d.fillStyle = "rgba(255,214,120,0.15)"), _C.ctx2d.fillRect(e.x - 1.5, e.y + o - 1.5, e.w + 3, e.h + 3)),
      (_C.ctx2d.fillStyle = l ? "rgb(236,190,90)" : "rgba(238,230,216,0.35)"));
    const c = l ? 1.5 : 1;
    if (
      (_C.ctx2d.fillRect(e.x, e.y + o, e.w, c),
      _C.ctx2d.fillRect(e.x, e.y + o + e.h - c, e.w, c),
      _C.ctx2d.fillRect(e.x, e.y + o, c, e.h),
      _C.ctx2d.fillRect(e.x + e.w - c, e.y + o, c, e.h),
      D4(t, e.x + e.w / 2, e.y + o + 6, l ? 1 : 0.3),
      _C.v126BallFont("X" + n, e.x + e.w / 2, e.y + o + e.h - 13, l ? "rgb(150,240,255)" : "rgb(130,140,145)", e.w - 6),
      i.length > 1)
    ) {
      _C.ctx2d.fillStyle = _C.tt;
      const s = e.x + e.w - 7,
        f = e.y + o + 4;
      (_C.ctx2d.fillRect(s - 1, f, 2, 1), _C.ctx2d.fillRect(s - 2, f + 1, 4, 1));
    }
    _C.uiHitboxes.hotSlot = { ...e, item: t, n, owned: i };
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
      (_C.En = { scroll: 0, f: _C.simFrame }),
      (_C.Cn = null),
      _C.playSfxCue("tink", 0.5),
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
      (_C.ctx2d.fillStyle = "rgba(0,0,0,0.45)"),
      _C.ctx2d.fillRect(0, 0, _C.S, _C.X),
      (_C.ctx2d.fillStyle = "rgb(6,9,16)"),
      _C.ctx2d.fillRect(t.x, t.y, t.w, t.h),
      (_C.ctx2d.fillStyle = "rgba(127,227,255,0.8)"),
      _C.ctx2d.fillRect(t.x, t.y, t.w, 1),
      _C.ctx2d.fillRect(t.x, t.y + t.h - 1, t.w, 1),
      _C.ctx2d.fillRect(t.x, t.y, 1, t.h),
      _C.ctx2d.fillRect(t.x + t.w - 1, t.y, 1, t.h),
      _C.drawPixelText("ITEMS", _C.S / 2, t.y + 8, 2, _C.tt, 1, "T"));
    const e = AA(t);
    ((_C.uiHitboxes.pickTiles = []), _C.ctx2d.save(), _C.ctx2d.beginPath(), _C.ctx2d.rect(t.x + 1, t.viewY - 2, t.w - 2, t.viewH + 4), _C.ctx2d.clip());
    for (const n of e) {
      if (n.y + n.h + Sn.lab < t.viewY - 2 || n.y > t.viewY + t.viewH + 2) continue;
      const l = n.k === _C.ae,
        o = _C.ya(n.k);
      ((_C.ctx2d.fillStyle = l ? "rgba(40,32,14,0.95)" : "rgba(14,16,22,0.95)"),
        _C.ctx2d.fillRect(n.x, n.y, n.w, n.h),
        (_C.ctx2d.fillStyle = l ? "rgb(236,190,90)" : "rgba(127,227,255,0.35)"));
      const i = l ? 1.5 : 1;
      (_C.ctx2d.fillRect(n.x, n.y, n.w, i),
        _C.ctx2d.fillRect(n.x, n.y + n.h - i, n.w, i),
        _C.ctx2d.fillRect(n.x, n.y, i, n.h),
        _C.ctx2d.fillRect(n.x + n.w - i, n.y, i, n.h),
        D4(n.k, n.x + n.w / 2, n.y + 5, 1),
        _C.drawPixelText("X" + o, n.x + n.w / 2, n.y + n.h - 12, 1.5, l ? "rgb(255,226,140)" : _C.tt, 1, "T", n.w - 4),
        _C.drawPixelText(SA(n.k), n.x + n.w / 2, n.y + n.h + 3, 1, l ? "rgb(255,226,140)" : _C.tt, 1, "S", n.w + Sn.gap - 1));
      const c = Math.max(n.y, t.viewY),
        s = Math.min(n.y + n.h + Sn.lab, t.viewY + t.viewH);
      s > c && _C.uiHitboxes.pickTiles.push({ k: n.k, x: n.x, y: c, w: n.w, h: s - c, sel: l });
    }
    if ((_C.ctx2d.restore(), t.maxScroll > 0)) {
      const n = t.viewH,
        l = Math.max(12, (n * t.viewH) / (t.viewH + t.maxScroll)),
        o = t.viewY + (n - l) * (_C.En.scroll / t.maxScroll);
      ((_C.ctx2d.fillStyle = "rgba(127,227,255,0.18)"),
        _C.ctx2d.fillRect(t.x + t.w - 5, t.viewY, 2, n),
        (_C.ctx2d.fillStyle = "rgba(127,227,255,0.8)"),
        _C.ctx2d.fillRect(t.x + t.w - 5, o, 2, l));
    }
    (_C.drawPixelText(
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
      (_C.uiHitboxes.picker = {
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
    for (const n of _C.uiHitboxes.pickTiles || [])
      if (t.x >= n.x && t.x <= n.x + n.w && t.y >= n.y && t.y <= n.y + n.h) {
        (_C.c1(n.k), Ad(), (_C.R.picker = _C.R.picker || []).push("equip:" + n.k));
        return;
      }
  }

function EA() {
    const t = _C.h2;
    ((_C.Lr = []),
      _C.Mf(t, 1),
      _C.drawPixelText("SHOP", _C.S / 2, t.y + 12, 3, _C.We, 1),
      _C.drawPixelText("BANK " + _C.formatDollars(_C.runBank), _C.S / 2, t.y + 36, 2, _C.Go, 1),
      _C.drawPixelText("GAME PAUSED", _C.S / 2, t.y + 54, 1.5, _C.he, 1),
      _C.Pr.forEach((e, n) => {
        const l = t.y + 54 + n * 40,
          o = e.id === "laser",
          i = o ? (_C.Qn ? 0 : 1) : _C.si[e.id],
          c = i > 0 && _C.runBank >= e.price;
        ((_C.ctx2d.fillStyle = o ? "rgb(40,30,36)" : "rgb(30,34,42)"),
          _C.ctx2d.fillRect(t.x + 6, l, t.w - 12, 38),
          (_C.ctx2d.fillStyle = o ? "rgb(92,56,62)" : "rgb(54,60,70)"),
          _C.ctx2d.fillRect(t.x + 6, l, t.w - 12, 1),
          o
            ? _C.K6(t.x + 25, l + 8, 1.1)
            : e.id === "gold"
              ? (_C.ctx2d.drawImage(_C.j.ball, t.x + 12, l + 6, 24, 24),
                (_C.ctx2d.fillStyle = "rgba(236,190,70,0.45)"),
                _C.ctx2d.fillRect(t.x + 12, l + 6, 24, 24))
              : e.id === "barH" || e.id === "barT"
                ? I4(t.x + 24, l + 18, e.id === "barT" ? 0.56 : 0, 1.1)
                : e.id === "ball" || e.id === "heavy" || e.id === "feather"
                  ? _C.ctx2d.drawImage(
                      e.id === "ball" ? _C.j.ball : e.id === "heavy" ? _C.fe.heavy : _C.fe.feather,
                      t.x + 12,
                      l + 6,
                      24,
                      24,
                    )
                  : _C.q1(_C.ctx2d, e.id, t.x + 25, l + 18, 0, e.id === "grenade" ? (_C.Zo ? 0.25 : 0.4) : 0.55));
        const s = t.x + 46;
        (_C.an(e.name, s, l + 2, 1.75, _C.We, 1),
          _C.an("CLICK HERE", s, l + 13, 1.25, _C.tt, 1),
          _C.an(
            _C.formatDollars(e.price) + " " + (o ? (_C.Qn ? "OWNED" : "ONE-TIME") : "LEFT " + i + "/" + e.stock),
            s,
            l + 24,
            1.25,
            o ? (_C.Qn ? "rgb(150,230,120)" : _C.he) : i ? _C.Go : _C.wl,
            1,
          ));
        const f = 70,
          u = t.x + t.w - f - 10,
          d = l + 8,
          h = o && _C.Qn ? "OWNED" : i <= 0 ? "SOLD OUT" : _C.runBank < e.price ? "NEED " + _C.formatDollars(e.price - _C.runBank) : "BUY",
          y = _C.Xo(u, d, f, 26, h, "buy", c ? "gold" : "off", { s: h === "BUY" ? 2 : 1.5, pad: 4 });
        ((y.id = e.id),
          (y.can = c),
          _C.Lr.push(y),
          _C.Lr.push({ x: t.x + 6, y: l, w: Math.max(8, y.x - (t.x + 6)), h: 38, act: "info", id: e.id }),
          _C.Dr &&
            _C.Dr.id === e.id &&
            _C.simFrame - _C.Dr.f < 9999 &&
            _C.drawPixelText(_C.Dr.txt, u + f / 2, l + 6, 1.5, _C.Dr.ok ? "rgb(150,230,120)" : "rgb(230,130,110)", 1));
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
      (_C.ctx2d.fillStyle = "rgba(0,0,0,0.45)"),
      _C.ctx2d.fillRect(0, 0, _C.S, _C.X),
      _C.Mf(s, 1),
      _C.drawPixelText(t.name, _C.S / 2, s.y + 10, 2, _C.We, 1),
      i.forEach((f, u) => _C.drawPixelText(f, _C.S / 2, s.y + 34 + u * 16, e, "rgb(230,230,220)", 1)),
      _C.drawPixelText("TAP TO CLOSE", _C.S / 2, s.y + s.h - 16, 1.5, _C.he, 1));
  }

_C.al = { left: !1, right: !1, up: !1, down: !1 };

function Xy() {
    (_C.ensureAudioContext(), (_C.Hu = !0));
  }

(addEventListener("keydown", (t) => {
    if (_C.vl || (_C.currentScreen && !(typeof _C.ba == "function" && _C.ba()))) return;
    if (_C.currentScreen && typeof _C.ba == "function" && _C.ba()) {
      Xy();
      const n = t.key;
      n === "ArrowLeft" || n === "a" || n === "A"
        ? (_C.al.left = !0)
        : n === "ArrowRight" || n === "d" || n === "D"
          ? (_C.al.right = !0)
          : n === " " || n === "Enter"
            ? (_C.P1(), t.preventDefault())
            : n === "Escape" && (_C.currentScreen === "row" ? _C.rm() : _C.P2(), t.preventDefault());
      return;
    }
    const e = t.key;
    if ((Xy(), _C.P0())) {
      t.preventDefault();
      return;
    }
    if (_C.K) {
      (e === "Escape"
        ? _C.handleModalAction(_C.K.kind === "restart" || _C.K.kind === "newgame" ? "no" : "cancel")
        : e === "Enter" && _C.K.kind !== "restart" && _C.K.kind !== "newgame" && _C.Na() && _C.handleModalAction("pay"),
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
      _C.openItemShop();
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
              ? (_C.E && _C.E.intro ? (_C.sa(), t.preventDefault()) : _C.dropState === "aim" ? zy("key") : _C.gn && !_C.K && _C.useRedo(),
                t.preventDefault())
              : (e === "r" || e === "R") && (_C.gn ? _C.useRedo() : _C.m2());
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
    return _C.dropState === "aim" && Math.hypot(t.x - _C.et.x, t.y - (_C.Re - _C.vt)) < 22;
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
    if (_C.currentScreen === "main" && _C.IM(t, e)) {
      t.preventDefault();
      return;
    }
    if (
      _C.currentScreen === "roulette" &&
      _C.P &&
      !_C.rr() &&
      typeof _C.ja == "function" &&
      _C.ja() &&
      (_C.tl.set(t.pointerId, { x: e.x, y: e.y, id: t.pointerId }), _C.tl.size >= 2)
    ) {
      (_C.Nm(), _C.nt && ((_C.nt.pinch = !0), (_C.nt.skipTap = !0)), t.preventDefault());
      return;
    }
    if (!_C.currentScreen && _C.oh(e)) {
      ((_C.nt = { id: t.pointerId, homeBtn: !0, g: e, sx: t.clientX, sy: t.clientY, t: performance.now(), moved: 0 }),
        (_C.Cn = null),
        t.preventDefault());
      return;
    }
    if (_C.currentScreen) {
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
      const n = _C.currentScreen === "roulette" && _C.P && _C.P.phase === "bet" && typeof _C.pm == "function" ? _C.pm(e, t.pointerId) : null;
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
        _C.currentScreen === "roulette")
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
          const n = _C.Q0(_C.currentScreen),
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
        if (_C.currentScreen === "pctrader" && _C.nt.g && !_C.v122Tr.anim && !_C.v122Tr.wildOpen && _C.uiHitboxes.trGrid && _C.nt.g.y >= _C.uiHitboxes.trGrid.y) {
          if (_C.nt.trS0 == null) _C.nt.trS0 = _C.v122Tr.scroll || 0;
          _C.v122Tr.scroll = Math.max(0, Math.min(_C.uiHitboxes.trGrid.max, _C.nt.trS0 - (e.y - _C.nt.g.y)));
        }
        if (
          _C.currentScreen === "pctrader" &&
          _C.nt.g &&
          _C.v122Tr.wildOpen &&
          !_C.v124WPInspectOn() &&
          _C.uiHitboxes.wpGrid &&
          _C.nt.g.y >= _C.uiHitboxes.wpGrid.y &&
          _C.nt.g.y <= _C.uiHitboxes.wpGrid.y + _C.uiHitboxes.wpGrid.h
        ) {
          if (_C.nt.wpS0 == null) _C.nt.wpS0 = _C.v122Tr.wildScroll || 0;
          _C.v122Tr.wildScroll = Math.max(0, Math.min(_C.uiHitboxes.wpGrid.max, _C.nt.wpS0 - (e.y - _C.nt.g.y)));
        }
        if (
          ((_C.nt.movedWorld = Math.max(_C.nt.movedWorld || 0, Math.hypot(e.x - _C.nt.g.x, e.y - _C.nt.g.y))),
          (_C.nt.gLast = e),
          (_C.currentScreen === "albums" || _C.currentScreen === "albumView") && !_C.Ut && _C.nt.g && _C.AVmove(e.y - _C.nt.g.y, e.x - _C.nt.g.x, _C.nt),
          _C.currentScreen === "profile" && _C.qr && _C.nt.g)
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
        ((_C.vt = _C.at(_C.nt.cam - (e.y - _C.nt.g.y), 0, _C.wn())), (_C.rn = !0), (_C.Ol = _C.simFrame));
        const n = performance.now(),
          l = Math.max(1, n - _C.nt.lt);
        ((_C.nt.vy = 0.7 * _C.nt.vy + 0.3 * ((-(e.y - _C.nt.ly) / l) * 16.7)), (_C.nt.ly = e.y), (_C.nt.lt = n));
      } else _C.nt.mode === "map" && B4(e);
      t.preventDefault();
    }));

function B4(t) {
    ((_C.vt = _C.at((t.y - _C.Be.y) / (_C.Be.sy || _C.Be.w / _C.S) - _C.X / 2, 0, _C.wn())), (_C.rn = !0), (_C.Ol = _C.simFrame), (_C.Vo = 0));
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
          (_C.K && _C.K.kind === "homePause" ? _C.handleModalAction("resume") : _C.Y5()),
          (_C.Cn = null));
        return;
      }
      if (e.side) {
        const o = _C.mg(n);
        ((e.side === "tabL" || e.side === "tabR") &&
        Math.hypot(t.clientX - e.sx, t.clientY - e.sy) < 20 &&
        Math.max(e.moved || 0, 0) < 20
          ? _C.handleHudButton(e.side)
          : e.side === "redolbl" ||
            (Math.hypot(t.clientX - e.sx, t.clientY - e.sy) < 20 && o && o.act === e.side && _C.handleHudButton(e.side)),
          (_C.Cn = null));
        return;
      }
      if (e.row) {
        _C.currentScreen &&
          Math.hypot(t.clientX - e.sx, t.clientY - e.sy) < 16 &&
          (typeof _C.C1 == "function" && _C.C1(n) ? _C.handleMenuTap(n) : typeof _C.P1 == "function" && _C.P1());
        return;
      }
      if (e.menu) {
        if (window.REAL_APT && REAL_APT.pcCloseGuardSwallow && REAL_APT.pcCloseGuardSwallow()) return;
        if (e.rou && typeof _C.Op == "function" && _C.Op(n)) return;
        if (e.skipTap) {
          _C.jr();
          return;
        }
        if (_C.currentScreen === "profile" && _C.qr) {
          const o = n.x - e.g.x,
            i = n.y - e.g.y;
          if (((_C.In.drag = 0), Math.abs(o) > 28 && Math.abs(o) > Math.abs(i))) {
            _C.ry(o < 0 ? Math.max(1, Math.round(-o / 90)) : -Math.max(1, Math.round(o / 90)));
            return;
          }
        }
        if ((_C.currentScreen === "albums" || _C.currentScreen === "albumView") && !_C.Ut) {
          if (_C.AVup(n.y - e.g.y, n.x - e.g.x, e)) return;
        }
        _C.currentScreen && Math.hypot(t.clientX - e.sx, t.clientY - e.sy) < 16 && _C.handleMenuTap(n);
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
            ? _C.handleModalAction(o.act)
            : _C.K.kind === "confirm" &&
              !(n.x >= _C.vo.x && n.x <= _C.vo.x + _C.vo.w && n.y >= _C.vo.y && n.y <= _C.vo.y + _C.vo.h) &&
              _C.handleModalAction("cancel");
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
                ? _C.useRedo()
                : o && o.act === "startover"
                  ? _C.nr("newgame")
                  : o && o.act === "again"
                    ? _C.useRedo()
                    : o && o.act === "shop" && (_C.openItemShop(), (_C.R.popShop = (_C.R.popShop || 0) + 1));
          }
          return;
        }
        if (e.hz) {
          ((_C.Af = performance.now()), (_C.Cn = null), (_C.R.hudWake = _C.R.hudWake || []).push(_C.simFrame));
          return;
        }
        if (e.map) {
          (B4(n), (_C.Cn = null));
          return;
        }
        if (_C.Ns[_C.ae] && _C.dropState === "aim") {
          (_C.W4(n.x, n.y + _C.vt), (_C.Cn = null));
          return;
        }
        if (e.ball || e.hand) {
          (_C.dropState === "aim" && zy("hand"), (_C.Cn = null));
          return;
        }
        if (_C.Cn && l - _C.Cn.t < 300 && Math.hypot(n.x - _C.Cn.x, n.y - _C.Cn.y) < 28) {
          ((_C.Cn = null), _C.dropState === "aim" && zy("double"));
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
        const b = _C.uiHitboxes.trMode;
        if (!b || !p) return !1;
        pad = pad || 0;
        return p.x >= b.x - pad && p.x <= b.x + b.w + pad && p.y >= b.y - pad && p.y <= b.y + b.h + pad;
      }
      function trFxBack() {
        _C.v122Tr.anim = null;
        _C.v122Tr.wildOpen = !1;
        _C.v122Tr.wildPick = null;
        _C.dt += 1;
        _C.playSampledSfx("mouse", 0.9);
        (_C.R.v121snd = _C.R.v121snd || []).push("mouse:trader-longpress-back");
        if (typeof _C.v123TUT !== "undefined" && _C.v123TUT.active) {
          _C.v123TUTestEnd();
          return;
        }
        const l = _C.Le || "pc";
        _C.Le = null;
        _C.transitionToScreen(l);
        _C.Xn();
        (_C.R.menu = _C.R.menu || []).push("pctrader>" + l + " (fx long-press)");
      }
      _C.It.addEventListener("pointerdown", (t) => {
        trFxLpCancel();
        if (_C.currentScreen !== "pctrader" || !_C.nt || _C.nt.id !== t.pointerId || !_C.nt.menu || _C.v122Tr.anim || _C.v122Tr.wildOpen) return;
        if (!trFxIn(_C.nt.g, 0)) return;
        const rec = { id: t.pointerId, timer: 0 };
        rec.timer = setTimeout(() => {
          if (window.__trFxLp !== rec) return;
          window.__trFxLp = null;
          if (_C.currentScreen !== "pctrader" || !_C.nt || _C.nt.id !== rec.id || _C.v122Tr.anim || _C.v122Tr.wildOpen) return;
          _C.nt.trFxConsumed = !0;
          trFxBack();
        }, 550);
        window.__trFxLp = rec;
      });
      _C.It.addEventListener("pointermove", (t) => {
        if (!window.__trFxLp || window.__trFxLp.id !== t.pointerId) return;
        if (!_C.nt || _C.nt.id !== t.pointerId || _C.currentScreen !== "pctrader") {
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
        const e = _C.Q0(_C.currentScreen),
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
        if (_C.En && !_C.currentScreen) {
          const l = Md();
          ((_C.En.scroll = _C.at(_C.En.scroll + t.deltaY * 0.5, 0, l.maxScroll)), t.preventDefault());
          return;
        }
        _C.currentScreen ||
          (_C.E && _C.E.intro) ||
          ((_C.vt = _C.at(_C.vt + t.deltaY * 0.5, 0, _C.wn())), (_C.rn = !0), (_C.Ol = _C.simFrame), (_C.Vo = 0), t.preventDefault());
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
    (_C.Kl(), _C.rebuildLevelPhysics());
  }

function IA() {
    _C.levelIndex >= 2 && (_C.B = _C.getLevelConfig(_C.levelIndex, !1));
    const t = _C.runBank;
    ((_C.runBank = _C.li),
      (_C.Qn = _C.di),
      _C.Is(),
      (_C.Ce[_C.levelIndex] = _C.w0()[_C.levelIndex]),
      (_C.K = null),
      _C.N4(),
      (_C.R.playAgain = _C.R.playAgain || []).push({ level: _C.levelIndex + 1, from: t, to: _C.runBank }));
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
    if (!_C.Ns[_C.ae] || _C.dropState !== "aim") return !1;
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
      i: _C.boardObjects.length,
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
      _C.boardObjects.push(i),
      _C.xa(),
      _C.de.push({ txt: "BARRIER", x: t, y: e - 12, f: _C.simFrame }),
      (_C.dt += 1),
      _C.playSfxCue("tink", 0.8),
      (_C.R.barriers = _C.R.barriers || []).push({ k: _C.ae, x: +t.toFixed(1), y: +e.toFixed(1), tilt: o, f: _C.simFrame }),
      !0
    );
  }

function zy(t) {
    if (!(_C.dropState !== "aim" || _C.Wo) && !(_C.E && _C.E.intro) && !(_C.mo() && _C.E && _C.E.turn !== "drop") && !_C.Ns[_C.ae]) {
      if (t === "hand") {
        ((_C.rn = !1), (_C.Vo = 0), _C.dropCurrentBall(), (_C.Cl = _C.cameraMode === "never" && _C.dropState === "falling"));
        return;
      }
      _C.cameraMode === "always"
        ? _C.vt > 1
          ? ((_C.Wo = { from: _C.vt, f: _C.simFrame, dur: 20, t0: performance.now() }), (_C.rn = !1), (_C.Vo = 0))
          : ((_C.rn = !1), _C.dropCurrentBall())
        : (_C.dropCurrentBall(), (_C.rn = !0), (_C.Ol = _C.simFrame));
    }
  }

_C.vl = !1;
_C.pn = null;

_C.oa = document.createElement("button");

((_C.oa.id = "gear"), (_C.oa.textContent = "\u2699"), document.getElementById("wrap").appendChild(_C.oa));

_C.jo = document.createElement("div");

((_C.jo.id = "tune"), document.getElementById("wrap").appendChild(_C.jo));

const tu = (t) => (Math.round(t * 100) / 100).toFixed(2),
    Td = (t, e) =>
      `<b data-k=${t} class='tg ${e ? "on" : "off"}'><s style='text-decoration:none'>${e ? "ON" : "OFF"}</s><u></u></b>`;

_C.Rd = 4;

function _4() {
    const t = _C.pn.ball.weight;
    let e = 0,
      n = "";
    if (
      ((n += `<div class=top><div class=t>SETTINGS<small>${_C.Xt().name}</small></div><b data-k=close class=xb><span>\u2715</span></b></div>`),
      (n += "<div class=h style='margin-top:12px'>GAME</div>"),
      (n += `<div class=r><span>FOLLOW THE BALL</span>${Td("cam", _C.cameraMode === "always")}</div>`),
      (n += "<div class=h>SOUND</div>"),
      (n += `<div class=r><span>SOUND EFFECTS</span>${Td("snd", _C.Ot.sound)}</div>`),
      (n += `<div class=r><span>VOLUME</span><b data-k=vol data-d=-1><span class=vm>\u2212</span></b><i class=pv>${Math.round(_C.Ot.vol * 100)}%</i><b data-k=vol data-d=1>+</b></div>`),
      (n += "<div class=h>FEEL</div>"),
      (n += `<div class=r><span>SCREEN SHAKE</span>${Td("shk", _C.Ot.shake)}</div>`),
      navigator.vibrate && (n += `<div class=r><span>VIBRATION</span>${Td("vib", _C.Ot.vib)}</div>`),
      (n += `<div class=r><span>HAND</span><div class=seg>${_C.Oo.map((l) => `<b data-k=skin data-s=${l.id}${l.id === _C.activeSkin ? " class=big" : ""}>${l.name}</b>`).join("")}</div></div>`),
      (n += "<div class=h>GAME OPTIONS</div>"),
      _C.currentScreen || (n += "<div class=two><b data-k=home>RETURN HOME</b></div>"),
      (n += "<div class=two><b data-k=restart>PLAY AGAIN</b><b data-k=bank class=warn>NEW GAME</b></div>"),
      _C.Se)
    ) {
      ((n += "<div class='dev'><div class=h>DEV TOOLS</div>"),
        (n += `<div class=f>${_C.Ue ? "DEV MAP (every piece) \xB7 seed " + _C.Gf : "LEVEL " + (_C.levelIndex + 1)} \xB7 BANK ${_C.formatDollars(_C.runBank)} \xB7 BALLS ${_C.ballsLeft}</div>`),
        (n +=
          "<div class=r><b data-k=dnext class=big>DEV SKIP \u2192 NEXT LEVEL</b></div><div class=f>Dev skip is free. The in-game PAY <span class=debtw>DEBT</span> buttons need the balance to cover the <span class=debtw>debt</span>, like the real game.</div>"),
        (n += `<div class=r><b data-k=dreq class=big>TEST LEVELS</b>${_C.te != null ? "<b data-k=drprev>\u25C0 PREV</b><b data-k=drnext>SKIP \u25B6</b>" : ""}</div><div class=f>${_C.te != null ? "TEST " + (_C.te + 1) + "/" + _C.Hn.length + ": " + _C.Hn[_C.te].name + " (skip loops around)" : "Current request for testing: " + _C.Hn.map((o) => o.name).join(", ")}</div>`));
      const l = _C.Er();
      ((n += `<div class=r><b data-k=dboss class=big>BOSS ARENA</b>${_C.Xe != null ? "<b data-k=dbprev>\u25C0 PREV</b><b data-k=dbnext>SKIP \u25B6</b>" : ""}</div><div class=f>${_C.Xe != null ? "BOSS " + (_C.Xe + 1) + "/" + l.length + ": " + l[_C.Xe].name + " (skip loops around)" : "Boss fights only: " + l.map((o) => o.name).join(", ")}</div>`),
        (n += `<div class=r><b data-k=dmap class=big>DEV MAP</b><b data-k=dreseed>RESEED</b>${_C.Ue ? "<b data-k=dplay>BACK TO PLAY</b>" : ""}</div>`),
        (n += `<div class=r><span>GO TO LEVEL</span><b data-k=dlv data-d=-1>\u2212</b><i>${_C.Rd}</i><b data-k=dlv data-d=1>+</b><b data-k=dgo class=big>GO</b></div>`),
        (n += `<div class=r><span>SKY PHASE</span><b data-k=dsky data-d=-1>\u2212</b><i>${_C.Fl()}</i><b data-k=dsky data-d=1>+</b><b data-k=dskya>${_C.Cs == null ? "AUTO \u2713" : "AUTO"}</b></div><div class=f>${_C.E0[_C.Fl()]} \xB7 levels ${_C.Fl() * 10 || 1}-${_C.Fl() * 10 + 9}${_C.Fl() === 9 ? "+" : ""}</div>`),
        (n += "<div class=r><b data-k=dsktr class=big>PLAY TRANSITION</b></div>"),
        (n += `<div class=r><b data-k=dcash>+$1000</b><b data-k=dballs>+10 BALLS</b><b data-k=ditems>+ITEMS</b></div><div class=r><b data-k=dlaser>${_C.Qn ? "WRIST LASER \u2713" : "GIVE LASER"}</b></div>`),
        (n += `<div class=h>TUNING</div><div class=f>HP = S \xD7 (2.75 + 0.25 \xD7 T) \xB7 hit dmg = W<br>hits = ceil(HP \xF7 W) \xB7 max ${_C.ku} counted bounces per ball per layer</div>`),
        (n += `<div class=r><span>BALL WEIGHT</span><b data-k=w data-d=-1>\u2212</b><i>${tu(t)}</i><b data-k=w data-d=1>+</b></div>`),
        (n += `<div class=r><span>WATER RESIST</span><b data-k=wr data-d=-1>\u2212</b><i>${tu(_C.pn.water ? _C.pn.water.resistance : 0.5)}</i><b data-k=wr data-d=1>+</b></div>`),
        (n += `<div class=r><span>LAYER GAP</span><b data-k=gap data-d=-1>\u2212</b><i>${tu(_C.pn.layerGap != null ? _C.pn.layerGap : 3)}</i><b data-k=gap data-d=1>+</b></div>`),
        (n += `<div class=r><span>BALLS</span><b data-k=n data-d=-1>\u2212</b><i>${_C.pn.balls}</i><b data-k=n data-d=1>+</b></div>`),
        _C.pn.layers.forEach((o, i) => {
          const c = _C.vu(o),
            s = _C.Zd(o, t);
          (isFinite(s) && (e += s),
            (n += `<div class=l><div class=lh>LAYER ${i + 1}${i === 0 ? " (TOP)" : ""}${i === _C.pn.layers.length - 1 ? " (BOTTOM)" : ""}</div>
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
})();
