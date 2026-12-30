// PC store screen rendering (drawWebStorePage, renderActiveWebStore, renderMenuFrame) & pointer routing (handleWebStoreTap, handleMenuTap)
(function () {
  "use strict";
  const _C = (window._YDTB_CORE = window._YDTB_CORE || {});

  _C.renderMenuFrame = renderMenuFrame;
  _C.handleMenuTap = handleMenuTap;
  _C.iA = iA;
  _C.rA = rA;
  _C.cA = cA;
  _C.fA = fA;
  _C.dA = dA;
  _C.Gy = Gy;
  _C.hA = hA;
  _C.M4 = M4;
  _C.pA = pA;
  _C.q1 = q1;
  _C.A4 = A4;
  _C.T4 = T4;
  _C.yA = yA;

function drawWebStorePage(t) {
    const e = _C.Ti[t],
      n = e.item,
      l = _C.j[_C.Yy[t]],
      o = _C.oA[t],
      i = _C.ve;
    ((_C.uiHitboxes.webBtns = []),
      (_C.uiHitboxes.webSite = t),
      (_C.uiHitboxes.webPage = _C.ne),
      (_C._n[t] = _C.at(_C._n[t], 0, _C.$a())),
      (_C.ctx2d.fillStyle = e.bg),
      _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8),
      _C.ctx2d.save(),
      _C.ctx2d.beginPath(),
      _C.ctx2d.rect(0, _C.Te, _C.S, _C.X - _C.Te),
      _C.ctx2d.clip());
    const c = _C.Te - _C._n[t];
    if (l && (l.naturalWidth || l.width)) {
      const v = _C.ctx2d.imageSmoothingEnabled;
      ((_C.ctx2d.imageSmoothingEnabled = !0), _C.ctx2d.drawImage(l, 0, c, _C.S, _C.ns), (_C.ctx2d.imageSmoothingEnabled = v));
    }
    const s = (v) => c + v * i,
      f = (v) => v * i,
      u = (v, A, T, C, H, I, D) => {
        let W = H;
        for (; W > 0.6 && _C.wt(v, W, D || "S") > C;) W -= 0.05;
        return (_C.drawPixelText(v, A, T - 3.5 * W, W, I, 1, D || "S"), W);
      },
      d = _C.va[t],
      h = d.reduce((v, A) => v + A.q, 0),
      y = _C.Hb(t);
    {
      const v = f((o.div + (t === "pet" ? 650 : t === "furn" ? 692 : 652)) / 2),
        A = f((t === "pet" ? 650 : t === "furn" ? 692 : 652) - o.div) - 12,
        T = s((o.prod[0] + o.prod[1]) / 2);
      (u(n.name, v, T - (t === "packs" ? 26 : 16), A, 1.5, o.ink),
        u("QTY " + h, v, T - (t === "packs" ? 7 : 0), A, 1.3, o.val),
        u(n.price + " " + _C.De + " EACH", v, T + (t === "packs" ? 12 : 16), A, 1.2, o.price),
        t === "packs" && u("BALANCE " + _C.ht + " " + _C.De, v, T + 30, A, 1.1, _C.ht < y ? "#ff6a6a" : "#F6D678"));
    }
    const x =
      t === "packs"
        ? [
            ["QTY", String(h)],
            ["PRICE", n.price + " " + _C.De],
            ["TOTAL", y + " " + _C.De],
          ]
        : [
            ["ITEM", n.name],
            ["QTY  " + h + "   x   " + n.price + " " + _C.De, "TOTAL  " + y + " " + _C.De],
            ["BALANCE", _C.ht + " " + _C.De],
          ];
    o.rows.forEach((v, A) => {
      const T = s((v[0] + v[1]) / 2);
      if (t === "packs") {
        const C = f((64 + o.split) / 2),
          H = f((o.split + 652) / 2);
        (u(x[A][0], C, T, f(o.split - 64) - 10, 1.2, o.ink),
          u(x[A][1], H, T, f(652 - o.split) - 12, 1.2, A === 0 ? o.val : o.price));
      } else {
        const C = t === "pet" ? 72 : 30,
          H = t === "pet" ? 650 : 692,
          I = f((C + o.split) / 2),
          D = f((o.split + H) / 2);
        (u(x[A][0], I, T, f(o.split - C) - 14, 1.2, o.ink),
          u(x[A][1], D, T, f(H - o.split) - 14, 1.2, A === 0 ? o.val : A === 2 && _C.ht < y ? "#e0554a" : "#F6D678"));
      }
    });
    const g = (v, A, T) =>
      _C.uiHitboxes.webBtns.push({ x: f(A[0]), y: s(A[1]), w: f(A[2] - A[0]), h: (A[3] - A[1]) * i, act: v, lab: T });
    if ((g("placeOrder", o.place, "PLACE ORDER"), g("backCart", o.back, "BACK TO CART"), t === "pet")) {
      const v = s(1211);
      (_C.uiHitboxes.webBtns.push({ x: f(140), y: v, w: f(122), h: 68 * i, act: "about", lab: "ABOUT US" }),
        _C.uiHitboxes.webBtns.push({ x: f(498), y: v, w: f(66), h: 68 * i, act: "faq", lab: "FAQ" }));
    }
    _C.uiHitboxes.coInfo = { q: h, total: y, balance: _C.ht, item: n.name };
    const b = _C.$a();
    if (b > 0) {
      const v = ((_C.X - _C.Te) * (_C.X - _C.Te)) / _C.ns,
        A = _C.Te + ((_C.X - _C.Te - v) * _C._n[t]) / b;
      ((_C.ctx2d.fillStyle = "rgba(255,255,255,0.35)"), _C.ctx2d.fillRect(_C.S - 3, A, 2, v));
    }
    (_C.ctx2d.restore(),
      (_C.ctx2d.fillStyle = "#0d0a14"),
      _C.ctx2d.fillRect(0, 0, _C.S, 44),
      _C.Ge(t, "back", 6, 6, 44, 18, "BACK", { fill: "#2a2436", labCol: _C.tt, s: 1.2 }),
      (_C.ctx2d.fillStyle = "#2a2436"),
      _C.ctx2d.fillRect(56, 6, 176, 18));
    const m = _C.Tn(e.name, 168, 1.2, "S");
    (_C.drawPixelText(e.name, 144, 10, m, _C.tt, 1, "S"),
      _C.Ge(t, "close", _C.S - 26, 6, 20, 18, "X", { fill: "#c8403a", labCol: "#ffffff", s: 1.2 }),
      (_C.ctx2d.fillStyle = "#1c1628"),
      _C.ctx2d.fillRect(6, 27, 232, 14),
      (_C.ctx2d.strokeStyle = e.edge),
      _C.ctx2d.strokeRect(6.5, 27.5, 231, 13),
      _C.an(e.url, 11, 30, 1, _C.tt, 0.8, "S"));
    const k = _C.cd(t);
    (_C.Ge(t, "cart", 242, 27, 40, 14, "CART " + k, { fill: e.edge, labCol: t === "packs" ? "#1a0b33" : "#1b1e22", s: 1 }),
      _C.wf());
  }

function renderActiveWebStore(t) {
    if (t === "homes") {
      _C._M();
      return;
    }
    if (t === "pet" && (_C.ne === "about" || _C.ne === "faq")) {
      _C.tM(_C.ne);
      return;
    }
    if (t === "packs" && (_C.ne === "checkout" || _C.ne === "cart")) {
      _C.bcCheckout();
      return;
    }
    if (t === "packs" && _C.ne === "done") {
      _C.bcDone();
      return;
    }
    if (_C.ne === "list") {
      _C.drawPackStorePage(t);
      return;
    }
    if (_C.ne === "checkout" && _C.Yy[t]) {
      drawWebStorePage(t);
      return;
    }
    const e = _C.Ti[t],
      n = e.item,
      l = !1,
      o = _C.tt;
    ((_C.uiHitboxes.webBtns = []),
      (_C.uiHitboxes.webSite = t),
      (_C.uiHitboxes.webPage = _C.ne),
      (_C.ctx2d.fillStyle = e.bg),
      _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8),
      (_C.ctx2d.fillStyle = l ? "#d3d0ca" : "#0d0a14"),
      _C.ctx2d.fillRect(0, 0, _C.S, 44),
      _C.Ge(t, "back", 6, 6, 44, 18, "BACK", { fill: l ? "#f7f6f3" : "#2a2436", labCol: _C.tt, s: 1.2 }),
      (_C.ctx2d.fillStyle = l ? "#f7f6f3" : "#2a2436"),
      _C.ctx2d.fillRect(56, 6, 176, 18));
    const i = _C.Tn(e.name, 168, 1.2, "S");
    (_C.drawPixelText(e.name, 144, 10, i, _C.tt, 1, "S"),
      _C.Ge(t, "close", _C.S - 26, 6, 20, 18, "X", { fill: "#c8403a", labCol: "#ffffff", s: 1.2 }),
      (_C.ctx2d.fillStyle = l ? "#ffffff" : "#1c1628"),
      _C.ctx2d.fillRect(6, 27, 232, 14),
      (_C.ctx2d.strokeStyle = e.edge),
      _C.ctx2d.strokeRect(6.5, 27.5, 231, 13),
      _C.an(e.url, 11, 30, 1, _C.tt, 0.8, "S"));
    const c = _C.cd(t);
    (_C.Ge(t, "cart", 242, 27, 40, 14, "CART " + c, { fill: e.edge, labCol: t === "packs" ? "#1a0b33" : "#1b1e22", s: 1 }),
      _C.drawPixelText(e.name, _C.S / 2, 52, 2, _C.tt, 1, "T"),
      _C.drawPixelText(e.tag, _C.S / 2, 74, 1.1, o, 0.85, "S"));
    const s = "WORTH ",
      f = _C.ht + " " + _C.De,
      u = _C.wt(s, 1.1, "S") + _C.wt(f, 1.1, "S");
    (_C.an(s, _C.S / 2 - u / 2, 86, 1.1, o, 1, "S"), _C.an(f, _C.S / 2 - u / 2 + _C.wt(s, 1.1, "S"), 86, 1.1, _C.Bn, 1, "S"));
    const d = _C.sd(n.id);
    if (_C.ne === "list")
      ((_C.ctx2d.fillStyle = e.panel),
        _C.ctx2d.fillRect(16, 104, 256, 150),
        (_C.ctx2d.strokeStyle = e.edge),
        (_C.ctx2d.lineWidth = 2),
        _C.ctx2d.strokeRect(17, 105, 254, 148),
        (_C.ctx2d.lineWidth = 1),
        _C.my(t, _C.S / 2, 156, 1.6),
        _C.drawPixelText(n.name, _C.S / 2, 200, 1.4, o, 1, "S"),
        _C.q0(n.price, _C.S / 2, 216, 1.5),
        d ? _C.drawPixelText("OWNED", _C.S / 2, 234, 1.2, o, 0.9, "S") : _C.drawPixelText("TAP TO VIEW", _C.S / 2, 234, 1, o, 0.7, "S"),
        _C.uiHitboxes.webBtns.push({ x: 16, y: 104, w: 256, h: 150, act: "item", lab: n.name }));
    else if (_C.ne === "item") {
      ((_C.ctx2d.fillStyle = e.panel),
        _C.ctx2d.fillRect(16, 104, 256, 300),
        (_C.ctx2d.strokeStyle = e.edge),
        (_C.ctx2d.lineWidth = 2),
        _C.ctx2d.strokeRect(17, 105, 254, 298),
        (_C.ctx2d.lineWidth = 1),
        _C.my(t, _C.S / 2, 154, 1.8),
        _C.drawPixelText(n.name, _C.S / 2, 194, 1.5, o, 1, "S"),
        _C.q0(n.price, _C.S / 2, 212, 1.6),
        n.desc.forEach((m, k) => _C.drawPixelText(m, _C.S / 2, 234 + k * 12, 1.1, o, 0.9, "S")));
      let b = 280;
      (n.id === "pack" &&
        (_C.Ge(t, "qminus", 84, b, 28, 22, "-", { s: 1.6 }),
        (_C.ctx2d.fillStyle = l ? "#ffffff" : "#1c1628"),
        _C.ctx2d.fillRect(116, b, 56, 22),
        (_C.ctx2d.strokeStyle = e.edge),
        _C.ctx2d.strokeRect(116.5, b + 0.5, 55, 21),
        _C.drawPixelText("QTY " + _C.Ri, 144, b + 7, 1.1, o, 1, "S"),
        _C.Ge(t, "qplus", 176, b, 28, 22, "+", { s: 1.6 }),
        (b += 32)),
        d
          ? _C.drawPixelText("SOLD OUT - OWNED", _C.S / 2, b + 8, 1.3, o, 1, "S")
          : (_C.Ge(t, "add", 40, b, 100, 26, "ADD TO CART", {
              fill: l ? "#ffffff" : "#ffe14d",
              labCol: "#1a0b33",
              stroke: e.edge,
            }),
            _C.Ge(t, "buynow", 148, b, 100, 26, "BUY NOW", {
              fill: t === "packs" ? "#ff4fd8" : e.edge,
              labCol: t === "packs" ? "#1a0b33" : "#1b1e22",
            })),
        _C.Ge(t, "list", 94, 368, 100, 22, "BACK TO SHOP", { fill: l ? "#d3d0ca" : "#2a2436", labCol: _C.tt, s: 1.1 }));
    } else if (_C.ne === "cart") {
      ((_C.ctx2d.fillStyle = e.panel),
        _C.ctx2d.fillRect(16, 104, 256, 300),
        (_C.ctx2d.strokeStyle = e.edge),
        (_C.ctx2d.lineWidth = 2),
        _C.ctx2d.strokeRect(17, 105, 254, 298),
        (_C.ctx2d.lineWidth = 1),
        _C.drawPixelText("YOUR CART", _C.S / 2, 116, 1.5, o, 1, "S"));
      const b = _C.va[t];
      (b.length || _C.drawPixelText("YOUR CART IS EMPTY", _C.S / 2, 184, 1.2, o, 0.85, "S"),
        b.forEach((m, k) => {
          const v = 140 + k * 44;
          (_C.my(t, 46, v + 16, 0.8),
            _C.an(n.name, 74, v + 4, 1.1, o, 1, "S"),
            _C.an(m.q + " x " + n.price + " " + _C.De, 74, v + 18, 1.1, _C.Bn, 1, "S"),
            _C.Ge(t, "remove" + k, 210, v + 6, 52, 20, "REMOVE", { fill: "#c8403a", labCol: "#ffffff", s: 1 }));
        }),
        _C.drawPixelText("TOTAL", 46, 318, 1.3, o, 1, "S"),
        _C.q0(_C.Hb(t), 202, 318, 1.4),
        b.length &&
          _C.Ge(t, "checkout", 64, 340, 160, 26, "CHECKOUT", {
            fill: t === "packs" ? "#ff4fd8" : e.edge,
            labCol: t === "packs" ? "#1a0b33" : "#1b1e22",
          }),
        _C.Ge(t, "list", 94, 372, 100, 22, "BACK TO SHOP", { fill: l ? "#d3d0ca" : "#2a2436", labCol: _C.tt, s: 1.1 }));
    } else
      _C.ne === "done" && t === "packs"
        ? _C.v122cDone(t)
        : _C.ne === "done" &&
          ((_C.ctx2d.fillStyle = e.panel),
          _C.ctx2d.fillRect(16, 104, 256, 220),
          (_C.ctx2d.strokeStyle = e.edge),
          (_C.ctx2d.lineWidth = 2),
          _C.ctx2d.strokeRect(17, 105, 254, 218),
          (_C.ctx2d.lineWidth = 1),
          _C.drawPixelText("THANK YOU!", _C.S / 2, 134, 1.8, o, 1, "S"),
          _C.drawPixelText("YOUR ORDER IS PLACED", _C.S / 2, 162, 1.2, o, 0.9, "S"),
          n.id === "pack"
            ? _C.drawPixelText("PACKS OWNED: " + _C._e, _C.S / 2, 188, 1.2, o, 1, "S")
            : _C.drawPixelText(n.name + " OWNED", _C.S / 2, 188, 1.2, o, 1, "S"),
          _C.Ge(t, "list", 74, 288, 140, 22, "CONTINUE SHOPPING", {
            fill: l ? "#d3d0ca" : "#2a2436",
            labCol: _C.tt,
            s: 1.1,
          }));
    _C.wf();
  }

function handleWebStoreTap(t, e) {
    const n = (i) => i && e.x >= i.x && e.x <= i.x + i.w && e.y >= i.y && e.y <= i.y + i.h,
      l = (_C.uiHitboxes.webBtns || []).find(n);
    if (!l) return;
    const o = l.act;
    if (
      ((_C.R.menu = _C.R.menu || []).push(t + ":" + o),
      t === "homes" && o.indexOf("buy:") === 0 && _C.Xn(),
      !(t === "homes" && _C.YM(o)))
    ) {
      if (o === "close" || (o === "back" && _C.ne === "list")) {
        _C.Db();
        const i = _C.Le || "main";
        ((_C.Le = null), _C.transitionToScreen(i), _C.Xn());
        return;
      }
      if (o === "about" || o === "faq") {
        ((_C.ne = o), (_C.Ei[o] = 0), _C.Xn());
        return;
      }
      if (o === "back" && (_C.ne === "about" || _C.ne === "faq")) {
        ((_C.ne = "list"), _C.Xn());
        return;
      }
      if (o === "back") {
        ((_C.ne = t === "packs" ? "list" : _C.ne === "checkout" ? "cart" : "list"), _C.Xn());
        return;
      }
      if (o === "item") {
        ((_C.ne = "item"), (_C.Ri = 1), _C.Xn());
        return;
      }
      if (o === "list") {
        ((_C.ne = "list"), _C.Xn());
        return;
      }
      if (o === "cart" || o === "cartImg") {
        ((_C.ne = t === "packs" ? "checkout" : "cart"), _C.Xn());
        return;
      }
      if (o === "qminus") {
        ((_C.Ri = Math.max(1, _C.Ri - 1)), _C.Xn());
        return;
      }
      if (o === "qplus") {
        ((_C.Ri = Math.min(_C.gy, _C.Ri + 1)), _C.Xn());
        return;
      }
      if (o === "coMinus") {
        if (_C.va.packs.length) {
          _C.va.packs[0].q -= 1;
          if (_C.va.packs[0].q <= 0) _C.va.packs = [];
        }
        _C.Xn();
        return;
      }
      if (o === "coPlus") {
        if (_C.va.packs.length) {
          _C.va.packs[0].q = Math.min(_C.gy, _C.va.packs[0].q + 1);
        } else {
          _C.va.packs.push({ id: "pack", q: 1 });
        }
        _C.Xn();
        return;
      }
      if (o === "coRemove") {
        ((_C.va.packs = []), _C.Xn());
        return;
      }
      if (o === "add") {
        _C.addItemToStoreCart(t, t === "packs" ? _C.Ri : 1) || _C.Xn();
        return;
      }
      if (o === "buynow") {
        if (t === "packs") {
          const l = _C.va.packs.find((x) => x.id === "pack");
          if (l) {
            l.q = Math.min(_C.gy, l.q + _C.Ri);
          } else {
            _C.va.packs.push({ id: "pack", q: Math.min(_C.gy, _C.Ri) });
          }
          ((_C.ne = "checkout"), _C.Xn());
          return;
        }
        (_C.V8(), _C.U8(t));
        return;
      }
      if (o === "checkout") {
        if (_C.Yy[t]) {
          ((_C.ne = "checkout"), (_C._n[t] = 0), _C.Xn());
          return;
        }
        _C.Wb(t);
        return;
      }
      if (o === "placeOrder") {
        if (t === "packs") {
          _C.bcLastOrder = { q: _C.cd(t), total: _C.Hb(t) };
          _C.V8();
          const i = _C.bf;
          ((_C.bf = !0), _C.Wb(t), (_C.bf = i));
          return;
        }
        _C.Xn();
        const i = _C.bf;
        ((_C.bf = !0), _C.Wb(t), (_C.bf = i));
        return;
      }
      if (o === "backCart") {
        ((_C.ne = "cart"), _C.Xn());
        return;
      }
      if (o.indexOf("remove") === 0) {
        (_C.va[t].splice(+o.slice(6), 1), _C.Xn());
        return;
      }
      if (o === "openPacks") {
        ((_C.Ut = null), (_C.ga = null), (_C.ne = "done"), _C.Hy("cardshop"));
        return;
      }
    }
  }

let S4 = null;

function renderMenuFrame() {
    const t = _C.Q0(_C.currentScreen);
    (t && S4 !== _C.currentScreen && (_C.Db(), _C.J8(t)), (S4 = _C.currentScreen));
    const e = performance.now() / 16.67;
    (typeof _C.U0 == "function" && _C.U0(),
      window.REAL_APT &&
        REAL_APT.syncBackingStore &&
        REAL_APT.syncBackingStore(_C.currentScreen, !!_C.Pi, _C.zn.cur !== "original" && !!_C.zn.own[_C.zn.cur]));
    /* cp35: album card inspect idle frame - canvas still holds the finished inspector; skip all drawing.
       kx still runs its non-visual state updates (Jn clock, kt finish, shooting star). */
    if (typeof _C.cp35CiIdleSkip == "function") {
      const cp35F = _C.cp35CiIdleSkip();
      if (cp35F) {
        _C.kx(0, 0, 0, true);
        /* blit the cached frame: covers a canvas reset (resize to same size clears it) or any other draw */
        _C.cp35Blit(cp35F);
        _C.uiHitboxes = cp35F.hits;
        ((_C.pl = []), _C.Ut && _C.currentScreen ? _C.bk() : _C.qg(), _C.ctx2d.setTransform(1, 0, 0, 1, 0, 0));
        return;
      }
    }
    (_C.ctx2d.setTransform(1, 0, 0, 1, 0, 0),
      (_C.ctx2d.fillStyle = "rgb(14,18,22)"),
      _C.ctx2d.fillRect(0, 0, _C.It.width, _C.It.height));
    const n = _C.currentScreen === "roulette" && ((typeof _C.ja == "function" && _C.ja()) || (typeof _C.rr == "function" && _C.rr()));
    if (
      (n ||
        (_C.kx(0, 0, 0),
        _C.ctx2d.setTransform(1, 0, 0, 1, 0, 0),
        _C.po && _C.po.width && _C.ctx2d.drawImage(_C.po, 0, 0, 576, 1024, 0, 0, 576, 1024)),
      _C.ctx2d.setTransform(_C.It.width / _C.S, 0, 0, _C.It.width / _C.S, 0, 0),
      (_C.ctx2d.fillStyle = "rgba(5,6,10,0.45)"),
      _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8),
      (_C.uiHitboxes = {}),
      n ||
        (_C.Br &&
          (_C.ctx2d.setTransform(1, 0, 0, 1, 0, 0),
          _C.ctx2d.drawImage(_C.Br, 0, 0),
          _C.ctx2d.setTransform(_C.It.width / _C.S, 0, 0, _C.It.width / _C.S, 0, 0)),
        _C.dx(e * 0.6, 1.4),
        _C.ux(0)),
      _C.currentScreen === "main")
    )
      _C.drawRoomOverlay(e);
    else if (_C.currentScreen === "profile") _C.k8();
    else if (_C.currentScreen === "pc") {
      if (window.REAL_APT && REAL_APT.drawPcDesktop) REAL_APT.drawPcDesktop(_C.ctx2d, e, !_C.isDaytimeHours(), !!(_C.so && _C.ml), !!_C.Ae, !!_C.so, _C.uiHitboxes);
      else _C.vk(e);
    } else if (_C.currentScreen === "furn") renderActiveWebStore("furn");
    else if (_C.currentScreen === "pet") renderActiveWebStore("pet");
    else if (_C.currentScreen === "cardshop") renderActiveWebStore("packs");
    else if (_C.currentScreen === "homes") renderActiveWebStore("homes");
    else if (_C.currentScreen === "rowsite") _C.FS();
    else if (_C.currentScreen === "casino") _C.DS();
    else if (_C.currentScreen === "domicile") _C.u8();
    else if (_C.currentScreen === "window") _C.drawRoomOverlay(e);
    else if (_C.currentScreen === "paycheck") _C.drawPaycheckScreen();
    else if (_C.currentScreen === "pcbills") _C.drawPcBillsScreen();
    else if (_C.currentScreen === "pcstores") _C.drawPcStoresMenu();
    else if (_C.currentScreen === "pctrader") _C.Ak();
    else if (_C.currentScreen === "pcdata") _C.drawDataProfileScreen();
    else if (_C.currentScreen === "pcother") _C.drawPcOtherMenu();
    else if (_C.currentScreen === "title") {
      const l = _C.j.hand_held,
        o = Math.sin(e * 0.05) * 1.5;
      (_C.ctx2d.drawImage(l, 84, -6 + o * 0.4, l.width / 2, l.height / 2),
        _C.p1("YOU", _C.S / 2, 138, 6, "rgb(222,230,236)", "rgb(140,160,172)", "rgb(250,252,255)"),
        _C.p1("DROPPED", _C.S / 2, 196, 6, "rgb(222,230,236)", "rgb(140,160,172)", "rgb(250,252,255)"),
        _C.p1("THE", _C.S / 2, 254, 6, "rgb(222,230,236)", "rgb(140,160,172)", "rgb(250,252,255)"));
      const i = ((e * 0.35) % 60) - 12,
        c = 322 + Math.round(Math.sin(e * 0.06) * 3);
      {
        const s = 0.5 + 0.5 * Math.sin(e * 0.05),
          f = c + 28;
        for (const [u, d, h] of [
          [150, 62, 0.035],
          [118, 46, 0.04],
          [84, 32, 0.05],
        ]) {
          _C.ctx2d.fillStyle = `rgba(246,190,90,${(h * (0.7 + 0.5 * s)).toFixed(3)})`;
          for (let y = -d; y < d; y += 2) {
            const x = Math.round(Math.sqrt(1 - ((y + 1) / d) ** 2) * u);
            _C.ctx2d.fillRect(_C.S / 2 - x, f + y, 2 * x, 2);
          }
        }
      }
      ((_C.uiHitboxes.ball = _C.p1("BALL", _C.S / 2, c, 8, _C.tt, "rgb(32,96,120)", "#C9F6FF", i >= 0 && i < 30 ? i : null)),
        _C.drawPixelText("DEV", _C.S - 18, _C.X - 16, 1.5, "rgb(190,200,206)", 1),
        (_C.uiHitboxes.dev = { x: _C.S - 36, y: _C.X - 28, w: 34, h: 26 }),
        _C.n2());
      {
        const u = _C.S / 2 - 75,
          d = 470;
        ((_C.ctx2d.fillStyle = "rgba(0,0,0,0.55)"),
          _C.ctx2d.fillRect(u + 2, d + 3, 150, 28),
          (_C.ctx2d.fillStyle = "rgba(16,18,24,0.92)"),
          _C.ctx2d.fillRect(u, d, 150, 28),
          (_C.ctx2d.fillStyle = "rgba(160,170,180,0.45)"),
          _C.ctx2d.fillRect(u, d, 150, 1),
          _C.ctx2d.fillRect(u, d + 28 - 1, 150, 1),
          _C.ctx2d.fillRect(u, d, 1, 28),
          _C.ctx2d.fillRect(u + 150 - 1, d, 1, 28),
          _C.drawPixelText("HOW TO PLAY", _C.S / 2, d + 6, 2, _C.tt, 1),
          (_C.uiHitboxes.howto = { x: u, y: d, w: 150, h: 28 }));
      }
    } else if (_C.currentScreen === "avatar") {
      (_C.drawPixelText("CHOOSE YOUR HAND", _C.S / 2, 64, 2.5, _C.We, 1),
        (_C.uiHitboxes.cards = []),
        _C.Oo.forEach((m, k) => {
          const v = 8 + k * 94,
            A = 108,
            T = 84,
            C = 170,
            H = m.id === _C.activeSkin;
          if (H) {
            const z = 0.5 + 0.5 * Math.sin(e * 0.08);
            ((_C.ctx2d.fillStyle = `rgba(246,200,100,${(0.1 + 0.12 * z).toFixed(3)})`),
              _C.ctx2d.fillRect(v - 3, A - 3, T + 6, C + 6));
          }
          ((_C.ctx2d.fillStyle = "rgba(0,0,0,0.6)"),
            _C.ctx2d.fillRect(v + 2, A + 3, T, C),
            (_C.ctx2d.fillStyle = "rgba(12,14,20,0.9)"),
            _C.ctx2d.fillRect(v, A, T, C));
          for (let z = 0; z < 8; z++)
            ((_C.ctx2d.fillStyle = `rgba(${H ? "255,214,140" : "160,190,220"},${(0.05 - z * 0.006).toFixed(3)})`),
              _C.ctx2d.fillRect(v + 1, A + 1 + z * 6, T - 2, 6));
          ((_C.ctx2d.fillStyle = "rgba(0,0,0,0.35)"),
            _C.ctx2d.fillRect(v + 1, A + C - 30, T - 2, 29),
            (_C.ctx2d.fillStyle = H ? "rgb(236,190,90)" : "rgba(238,230,216,0.35)"));
          const I = H ? 1 : 0.5;
          (_C.ctx2d.fillRect(v, A, T, I),
            _C.ctx2d.fillRect(v, A + C - I, T, I),
            _C.ctx2d.fillRect(v, A, I, C),
            _C.ctx2d.fillRect(v + T - I, A, I, C),
            _C.ctx2d.save(),
            _C.ctx2d.beginPath(),
            _C.ctx2d.rect(v + 1, A + 1, T - 2, C - 2),
            _C.ctx2d.clip());
          const D = (m.ramp ? (_C.H0[m.id] || {}).hand_held : _C.Ga && _C.Ga.hand_held) || _C.j.hand_held,
            W = 0.78;
          (_C.ctx2d.drawImage(D, v + T / 2 - (D.width / 2) * W * 0.62, A + 10, (D.width / 2) * W, (D.height / 2) * W),
            _C.ctx2d.restore(),
            _C.drawPixelText(m.name, v + T / 2, A + C - 18, 1.5, H ? _C.tt : _C.We, 1),
            _C.uiHitboxes.cards.push({ x: v, y: A, w: T, h: C, id: m.id }));
        }));
      const o = _C.Oo.find((m) => m.id === (_C.Yr || _C.activeSkin)) || _C.Oo[0],
        i = 294;
      _C.drawPixelText(_C.Yr ? "THIS IS YOUR HAND" : "TAP A HAND, THEN CONTINUE", _C.S / 2, i, 1.5, _C.Yr ? _C.tt : _C.We, 1);
      const s = (o.ramp ? (_C.H0[o.id] || {}).hand_held : _C.Ga && _C.Ga.hand_held) || _C.j.hand_held,
        f = 0.62,
        u = s ? (s.width / 2) * f : 0,
        d = s ? (s.height / 2) * f : 0,
        h = i + 16;
      s && _C.ctx2d.drawImage(s, _C.S / 2 - u / 2, h, u, d);
      const y = 140,
        x = 32,
        g = _C.S / 2 - y / 2,
        b = h + d + 16;
      ((_C.ctx2d.fillStyle = "rgba(0,0,0,0.55)"),
        _C.ctx2d.fillRect(g + 2, b + 3, y, x),
        (_C.ctx2d.fillStyle = "rgba(28,22,10,0.95)"),
        _C.ctx2d.fillRect(g, b, y, x),
        (_C.ctx2d.fillStyle = "rgb(236,190,90)"),
        _C.ctx2d.fillRect(g, b, y, 1),
        _C.ctx2d.fillRect(g, b + x - 1, y, 1),
        _C.ctx2d.fillRect(g, b, 1, x),
        _C.ctx2d.fillRect(g + y - 1, b, 1, x),
        _C.drawPixelText("CONTINUE", _C.S / 2, b + 10, 2, _C.tt, 1),
        (_C.uiHitboxes.go = { x: g, y: b, w: y, h: x }),
        (_C.uiHitboxes._hand = { msgY: i, handY: h, handH: d, handX: _C.S / 2 - u / 2, handW: u, overlap: h < i + 10 }),
        _C.n2());
    } else
      _C.currentScreen === "pack"
        ? _C.wk(e)
        : _C.currentScreen === "packOpen"
          ? _C.Hk(e)
          : _C.currentScreen === "packSec"
            ? _C.QM()
            : _C.currentScreen === "packLab"
              ? _C.drawPackLabScreen()
              : _C.currentScreen === "hvView"
                ? _C.hvDraw()
                : _C.currentScreen === "ciView"
                  ? _C.ciDraw()
                  : _C.currentScreen === "devPO"
                    ? _C.v122DPODraw()
                    : _C.currentScreen === "devL20"
                      ? _C.v123L20Draw()
                      : _C.currentScreen === "albums" || _C.currentScreen === "albumView"
                        ? window.__ydtbAlbumRoomMatch && typeof window.__ydtbDrawAlbumRoomScreen === "function"
                          ? window.__ydtbDrawAlbumRoomScreen(e)
                          : _C.T1()
                        : _C.currentScreen === "gambleLab"
                          ? _C.Cm()
                          : _C.currentScreen === "row"
                            ? _C.Np()
                            : _C.currentScreen === "slot"
                              ? _C.rS()
                              : _C.currentScreen === "plinko"
                                ? _C.sS()
                                : _C.currentScreen === "roulette"
                                  ? _C.F1()
                                  : _C.currentScreen === "howto" && _C.PS();
    ((_C.pl = []), _C.K && !_C.He && _C.drawModalDialog(), _C.vb(), _C.Ut && _C.currentScreen ? _C.bk() : _C.qg(), _C.ctx2d.setTransform(1, 0, 0, 1, 0, 0));
  }

function handleMenuTap(t) {
    if (_C.currentScreen === "main" && window.REAL_APT && REAL_APT.pcCloseGuardSwallow && REAL_APT.pcCloseGuardSwallow()) return;
    t && _C.od(t);
    const e = (n, l) => n && t.x >= n.x - l && t.x <= n.x + n.w + l && t.y >= n.y - l && t.y <= n.y + n.h + l;
    if (!_C.ee) {
      if (_C.currentScreen === "packSec") {
        _C.nA(t);
        return;
      }
      if (_C.currentScreen === "main") {
        const n = (l) => {
          _C.Zr = { key: l, t: performance.now() };
        };
        if (_C.Ae || _C.CM(t, e)) return;
        if (_C.io) {
          const l = _C.io;
          if (e(_C.uiHitboxes.cardOpen, 0)) {
            ((_C.io = null),
              (_C.Le = null),
              _C.ensureAudioContext(),
              l === "box"
                ? (n("pet"), _C.startScreenTransition("iris", "pet", { bell: !0, focus: _C.xr("pet") }))
                : l === "couch"
                  ? (n("couch"), _C.startScreenTransition("iris", "furn", { bell: !0, focus: _C.xr("couch") }))
                  : l === "shelf" &&
                    (n("pack"), (_C.Il = null), (_C.Ut = null), (_C.l0 = !0), _C.startScreenTransition("iris", "albums", { focus: _C.xr("pack") })),
              (_C.R.menu = _C.R.menu || []).push("main>" + _C.currentScreen));
            return;
          }
          ((_C.io = null), _C.playSfxCue("tink", 0.4), (_C.R.menu = _C.R.menu || []).push("card>close"));
          return;
        }
        if (_C.uiHitboxes.stepBack && e(_C.uiHitboxes.stepBack, 4)) {
          window.REAL_APT && REAL_APT.stepBack();
          return;
        }
        if (window.REAL_APT && REAL_APT.onCalendarClick && REAL_APT.onCalendarClick(t)) return;
        if (_C.uiHitboxes.sunCycle && e(_C.uiHitboxes.sunCycle, 4)) {
          window.REAL_APT && REAL_APT.toggleSunCycle();
          return;
        }
        if (((_C.Le = null), e(_C.uiHitboxes.dev, 0))) {
          (n("dev"), _C.s0());
          return;
        }
        if (e(_C.uiHitboxes.lightsw, 0)) {
          (_C.Cb(!_C.ml),
            _C.ensureAudioContext(),
            (_C.dt += 1),
            window.REAL_APT && REAL_APT.cordPulled(_C.ml),
            (_C.R.menu = _C.R.menu || []).push("light:" + (_C.ml ? "on" : "off")));
          return;
        }
        if (e(_C.uiHitboxes.play, 2)) {
          if (window.REAL_APT && typeof REAL_APT.enterHallway === "function") REAL_APT.enterHallway();
          else _C.uy();
          return;
        }
        if (e(_C.uiHitboxes.howto, 0)) {
          (n("howto"), _C.L1("main"));
          return;
        }
        if (e(_C.uiHitboxes.profile, 0)) {
          if (window.REAL_APT && REAL_APT.zoomCalendar()) {
            (_C.R.menu = _C.R.menu || []).push("main>calendar3d");
            return;
          }
          (n("profile"),
            (_C.qr = !1),
            (_C.Mi = null),
            _C.startScreenTransition("iris", "profile", { focus: _C.xr("profile") }),
            (_C.R.menu = _C.R.menu || []).push("main>profile"));
          return;
        }
        if (e(_C.uiHitboxes.pack, 0)) {
          (n("pack"),
            _C.gr("binder")
              ? ((_C.Il = null),
                (_C.Ut = null),
                (_C.l0 = !0),
                _C.startScreenTransition("iris", "albums", { focus: _C.xr("pack") }),
                (_C.R.menu = _C.R.menu || []).push("main>albums"))
              : ((_C.io = "shelf"), _C.ensureAudioContext(), (_C.dt += 1), _C.playSfxCue("tink", 0.7), (_C.R.menu = _C.R.menu || []).push("card:shelf")));
          return;
        }
        if (e(_C.uiHitboxes.window, 0)) {
          if (window.REAL_APT) {
            if (REAL_APT.zoomWindow()) (_C.R.menu = _C.R.menu || []).push("main>window3d");
            return;
          }
          (_C.startScreenTransition("iris", "window", { focus: _C.xr("window") }), (_C.R.menu = _C.R.menu || []).push("main>window"));
          return;
        }
        if (e(_C.uiHitboxes.pc, 0)) {
          if ((n("pc"), !_C.so)) {
            ((_C.K = { kind: "nopower", f: _C.simFrame }),
              _C.ensureAudioContext(),
              (_C.dt += 1),
              _C.playSfxCue("thunk", 0.5),
              (_C.R.menu = _C.R.menu || []).push("main>nopower"));
            return;
          }
          (_C.ensureAudioContext(), (_C.dt += 1), _C.playSampledSfx("kb", 0.9), (_C.R.v121snd = _C.R.v121snd || []).push("kb:main-pc"));
          const _openPc = () => {
            (_C.startScreenTransition("pc", "pc", { dir: "in", focus: _C.id }), (_C.R.menu = _C.R.menu || []).push("main>pc"));
          };
          if (window.REAL_APT && REAL_APT.zoomPc(_openPc)) return;
          _openPc();
          return;
        }
        if (e(_C.uiHitboxes.pet, 0)) {
          (n("pet"),
            _C.gr("petbox") ? _C.startScreenTransition("iris", "pet", { focus: _C.xr("pet") }) : ((_C.io = "box"), _C.ensureAudioContext(), (_C.dt += 2), _C.playSfxCue("tink", 0.7)),
            (_C.R.menu = _C.R.menu || []).push(_C.io ? "card:box" : "main>pet"));
          return;
        }
        if (e(_C.uiHitboxes.domicile, 0)) {
          (n("domicile"),
            _C.startScreenTransition("iris", "domicile", { dir: "in", focus: _C.xr("domicile") }),
            (_C.R.menu = _C.R.menu || []).push("main>domicile"));
          return;
        }
        if (e(_C.uiHitboxes.settings, 0)) {
          (n("settings"),
            _C.ensureAudioContext(),
            typeof _C.ac == "function" && _C.ac(),
            (_C.dt += 2),
            _C.playSfxCue("tink", 0.6),
            (_C.R.menu = _C.R.menu || []).push("main>settings"));
          return;
        }
        if (e(_C.uiHitboxes.outpost, 0)) {
          (n("outpost"),
            (_C.xi = { txt: "TRADER OUTPOST IS UNDER CONSTRUCTION", t: performance.now() / 16.67 }),
            (_C.dt += 1),
            _C.playSfxCue("thunk", 0.5),
            (_C.R.menu = _C.R.menu || []).push("soon:outpost"));
          return;
        }
        if (e(_C.uiHitboxes.couch, 0)) {
          (n("couch"), (_C.io = "couch"), _C.ensureAudioContext(), (_C.dt += 1), _C.playSfxCue("tink", 0.7), (_C.R.menu = _C.R.menu || []).push("card:couch"));
          return;
        }
        return;
      }
      if (_C.currentScreen === "pc") {
        _C.handlePcDesktopTap(t, e);
        return;
      }
      if (_C.currentScreen === "rowsite") {
        _C.IS(t);
        return;
      }
      if (_C.Q0(_C.currentScreen)) {
        handleWebStoreTap(_C.Q0(_C.currentScreen), t);
        return;
      }
      if (_C.currentScreen === "casino") {
        if (e(_C.uiHitboxes.back, 0) || e(_C.uiHitboxes.pcClose, 0) || e(_C.uiHitboxes.xClose, 0)) {
          _C.uf = null;
          const n = _C.Le || "pc";
          ((_C.Le = null),
            _C.transitionToScreen(n),
            _C.o6.has(n) ? _C.Xn() : ((_C.en = "btn"), _C.playSfxCue("tink", 0.5), (_C.en = null)),
            (_C.R.menu = _C.R.menu || []).push(_C.currentScreen + ">" + n));
          return;
        }
        if (
          ((_C.currentScreen === "furn" || _C.currentScreen === "pet") &&
            e(_C.uiHitboxes.sign, 0) &&
            ((_C.uf = performance.now()), _C.playSampledSfx("mouse", 0.9), (_C.R.menu = _C.R.menu || []).push(_C.currentScreen + ":soon")),
          _C.currentScreen === "cardshop" && e(_C.uiHitboxes.sign, 0))
        ) {
          ((_C.Ut = null),
            (_C.ga = null),
            (_C.V2 = _C.Le),
            (_C.Le = "cardshop"),
            (_C.currentScreen = "pack"),
            _C.Xn(),
            (_C.R.menu = _C.R.menu || []).push("cardshop>pack"),
            typeof _C.renderMenuFrame == "function" && _C.renderMenuFrame());
          return;
        }
        if (_C.currentScreen === "casino" && e(_C.uiHitboxes.casinoRou, 0)) {
          ((_C.D1 = !0), _C.lf(), _C.playSfxCue("clink", 0.8), (_C.R.menu = _C.R.menu || []).push("casino>roulette"));
          return;
        }
        return;
      }
      if (
        _C.currentScreen === "paycheck" ||
        _C.currentScreen === "pcbills" ||
        _C.currentScreen === "pcstores" ||
        _C.currentScreen === "pctrader" ||
        _C.currentScreen === "pcdata" ||
        _C.currentScreen === "pcother"
      ) {
        if (e(_C.uiHitboxes.back, 0) || e(_C.uiHitboxes.pcClose, 0)) {
          const n = _C.currentScreen,
            l = _C.Le || "pc";
          if (n === "pctrader") {
            _C.v122Tr.anim = null;
            _C.v122Tr.wildOpen = !1;
            _C.v122Tr.wildPick = null;
          }
          if (n === "pctrader" && _C.v123TUT.active) {
            _C.v123TUTestEnd();
            return;
          }
          ((_C.Le = null), _C.transitionToScreen(l), _C.Xn(), (_C.R.menu = _C.R.menu || []).push(n + ">" + l));
          return;
        }
        if (_C.currentScreen === "paycheck" && e(_C.uiHitboxes.collect, 0)) {
          (_C.eb(), _C.playSampledSfx("mouse", 0.9), typeof _C.renderMenuFrame == "function" && _C.renderMenuFrame());
          return;
        }
        if (_C.currentScreen === "pcbills" && _C.uiHitboxes.billRows) {
          const n = (_C.uiHitboxes.billRows || []).find((l) => e(l, 0));
          if (n) {
            (_C.Xn(), _C.payBillByKind(n.kind, n.iso), typeof _C.renderMenuFrame == "function" && _C.renderMenuFrame());
            return;
          }
        }
        if (_C.currentScreen === "pcstores" && _C.uiHitboxes.storeRows) {
          const n = (_C.uiHitboxes.storeRows || []).find((l) => e(l, 0));
          if (n) {
            if (n.soon) {
              _C.Zg(n.lab);
              return;
            }
            if (n.id === "furn" || n.id === "pet" || n.id === "packs" || n.id === "row" || n.id === "homes") {
              ((_C.uf = null),
                (_C.Le = "pcstores"),
                (_C.dt += 1),
                _C.playSampledSfx("mouse", 0.9),
                (_C.R.v121snd = _C.R.v121snd || []).push("mouse:stores-row"));
              const l = n.id === "packs" ? "cardshop" : n.id === "row" ? "rowsite" : n.id;
              _C.startScreenTransition("iris", l, { dir: "in", focus: n });
              return;
            }
          }
        }
        if (_C.currentScreen === "pctrader") {
          _C.v122TrTap(t, e);
          return;
        }
        if (_C.currentScreen === "pcother" && _C.uiHitboxes.otherRows) {
          const n = (_C.uiHitboxes.otherRows || []).find((l) => e(l, 0));
          if (n) {
            if (n.id === "how") {
              ((_C.en = "mouse"), _C.L1("pcother"), (_C.en = null));
              return;
            }
            if (n.id === "set") {
              (_C.ensureAudioContext(), _C.ac(), _C.playSfxCue("tink", 0.6));
              return;
            }
            if (n.id === "dev") {
              (_C.s0(), _C.playSfxCue("tink", 0.6));
              return;
            }
            if (n.id === "led") {
              ((_C.Ff = "pc"), _C.rc(), (_C.en = "mouse"), _C.playSfxCue("tink", 0.6), (_C.en = null));
              return;
            }
          }
        }
        return;
      }
      if (_C.currentScreen === "profile") {
        _C.handleCardPickTap(t, e);
        return;
      }
      if (_C.currentScreen === "profile" || _C.currentScreen === "pet" || _C.currentScreen === "domicile" || _C.currentScreen === "window") {
        if (e(_C.uiHitboxes.back, 0)) {
          const n = _C.currentScreen,
            l = _C.Le || "main";
          ((_C.Le = null),
            _C.transitionToScreen(l),
            n === "pet" && _C.o6.has(l) ? _C.Xn() : ((_C.en = "btn"), _C.playSfxCue("tink", 0.5), (_C.en = null)),
            (_C.R.menu = _C.R.menu || []).push(n + ">" + l));
          return;
        }
        if (_C.currentScreen === "domicile") {
          const n = (_C.uiHitboxes.calCells || []).find((l) => e(l, 0));
          if (n) {
            _C.qp(n.iso);
            return;
          }
          if (e(_C.uiHitboxes.payBill, 0)) {
            _C.nb();
            return;
          }
          return;
        }
        return;
      }
      if (_C.currentScreen === "title") {
        if (e(_C.uiHitboxes.back, 0)) {
          ((_C.currentScreen = "main"),
            (_C.dt += 2),
            (_C.en = "btn"),
            _C.playSfxCue("clink", 0.8),
            (_C.en = null),
            (_C.R.menu = _C.R.menu || []).push("title>main"));
          return;
        }
        if (e(_C.uiHitboxes.howto, 0)) {
          _C.L1("title");
          return;
        }
        if (e(_C.uiHitboxes.dev, 0)) {
          _C.s0();
          return;
        }
        if (e(_C.uiHitboxes.ball, 4)) {
          ((_C.currentScreen = null), _C.ensureAudioContext(), (_C.dt += 2), _C.playSfxCue("clink", 0.8), (_C.R.menu = _C.R.menu || []).push("title>play"), (_C.vt = 0));
          return;
        }
        return;
      }
      if (_C.currentScreen === "avatar") {
        if (e(_C.uiHitboxes.back, 0)) {
          ((_C.currentScreen = "main"),
            (_C.dt += 2),
            (_C.en = "btn"),
            _C.playSfxCue("clink", 0.8),
            (_C.en = null),
            (_C.R.menu = _C.R.menu || []).push("avatar>main"));
          return;
        }
        for (const n of _C.uiHitboxes.cards || [])
          if (e(n, 0)) {
            (_C.setBallSkin(n.id), (_C.Yr = n.id), (_C.dt += 2), _C.playSfxCue("coin"), (_C.R.menu = _C.R.menu || []).push("avatar>" + n.id));
            return;
          }
        if (e(_C.uiHitboxes.go, 0)) {
          (_C.Yr || ((_C.Yr = _C.activeSkin), _C.setBallSkin(_C.activeSkin)),
            (_C.currentScreen = null),
            _C.ensureAudioContext(),
            (_C.dt += 2),
            _C.playSfxCue("clink", 0.8),
            (_C.R.menu = _C.R.menu || []).push("avatar>play"),
            (_C.vt = 0));
          return;
        }
      }
      if (_C.currentScreen === "howto") {
        e(_C.uiHitboxes.back, 0) && _C.Vm();
        return;
      }
      if (typeof _C.am == "function" && _C.am()) {
        _C.eS(t);
        return;
      }
      _C.Bk(t);
    }
  }

function iA(t, e, n) {
    if (_C.B.noWater) return;
    const l = _C.simFrame,
      o = _C.Ct,
      i = Math.round((o - _C.vt) * 2);
    if (i > 1100 || o + 60 < _C.vt - 4) return;
    if (_C.La && _C.La.width) {
      const u = _C.mx(n);
      (_C.ctx2d.save(), _C.ctx2d.setTransform(1, 0, 0, -1, t, e + 2 * i));
      for (const [d, h, y] of [
        [0, 12, 0.26],
        [12, 28, 0.15],
        [28, 52, 0.07],
      ]) {
        const x = u + i - h;
        x < 0 || ((_C.ctx2d.globalAlpha = y), _C.ctx2d.drawImage(_C.La, 0, x, 576, h - d, 0, i - h, 576, h - d));
      }
      _C.ctx2d.restore();
    }
    if (_C.Qi) {
      const u = (l * 0.22) % 288,
        d = (l * 0.13) % 288;
      ((_C.ctx2d.globalAlpha = 0.16),
        _C.ctx2d.drawImage(_C.Qi, 0, 0, 576, 96, -u, o + 3, 288, 48),
        _C.ctx2d.drawImage(_C.Qi, 0, 0, 576, 96, 288 - u, o + 3, 288, 48),
        (_C.ctx2d.globalAlpha = 0.1),
        _C.ctx2d.drawImage(_C.Qi, 0, 0, 576, 96, d - 288, o + 5, 288, 48),
        _C.ctx2d.drawImage(_C.Qi, 0, 0, 576, 96, d, o + 5, 288, 48),
        (_C.ctx2d.globalAlpha = 1));
    }
    const c = new Array(_C.ho);
    for (let u = 0; u < _C.ho; u++) {
      const d = u * 2;
      c[u] =
        o +
        0.55 * Math.sin(d * 0.105 + l * 0.045) +
        0.35 * Math.sin(d * 0.27 - l * 0.07 + 1.3) +
        0.18 * Math.sin(d * 0.61 + l * 0.12 + 0.4) +
        (_C.ql[u] || 0);
    }
    const s = `rgb(${_C.Vu})`,
      f = `rgb(${_C.Ko(_C.Vu, [150, 200, 210], 0.35).map((u) => u | 0)})`;
    for (let u = 0; u < _C.ho - 1; u++) {
      const d = u * 2,
        h = Math.round(c[u] * 2) / 2,
        y = o + 3;
      h < y && ((_C.ctx2d.fillStyle = s), _C.ctx2d.fillRect(d, h, 2, y - h));
      const x = c[u + 1] - c[Math.max(0, u - 1)],
        g = c[u] <= c[Math.max(0, u - 1)] && c[u] <= c[u + 1];
      ((_C.ctx2d.fillStyle = g ? "rgba(240,252,255,0.95)" : x < 0 ? "rgba(214,244,250,0.85)" : "rgba(170,220,232,0.7)"),
        _C.ctx2d.fillRect(d, h, 2, 0.5),
        (_C.ctx2d.fillStyle = f),
        _C.ctx2d.fillRect(d, h + 0.5, 2, 0.5),
        _C.Yt(u * 5 + Math.floor((l + u * 7) / 36)) > 0.72 &&
          ((_C.ctx2d.fillStyle = "rgba(205,240,248,0.22)"), _C.ctx2d.fillRect(d, h + 2 + ((u * 3) % 3) * 0.5, 2, 0.5)));
    }
    for (let u = 0; u < 9; u++) {
      const d = 200 + ((_C.Yt(u * 7 + 601) * 260) | 0),
        h = (l + _C.Yt(u * 7 + 602) * d) % d,
        y = Math.floor((l + _C.Yt(u * 7 + 602) * d) / d),
        x = 4 + _C.Yt(u * 7 + 603 + y * 13) * (_C.S - 8),
        g = 18 + _C.Yt(u * 7 + 604 + y * 13) * 40,
        b = h / d,
        m = o + g * (1 - b),
        k = x + Math.sin(h * 0.12 + u) * 1.2,
        v = _C.Yt(u * 7 + 605) > 0.6 ? 1 : 0.5;
      if (b < 0.97)
        ((_C.ctx2d.fillStyle = "rgba(170,215,225,0.45)"),
          _C.ctx2d.fillRect(Math.round(k * 2) / 2, Math.round(m * 2) / 2, v + 0.5, v + 0.5),
          (_C.ctx2d.fillStyle = "rgba(235,250,255,0.85)"),
          _C.ctx2d.fillRect(Math.round(k * 2) / 2, Math.round(m * 2) / 2, 0.5, 0.5));
      else {
        const A = Math.min(_C.ho - 1, Math.max(0, Math.round(k / 2))),
          T = Math.round(c[A] * 2) / 2,
          C = (b - 0.97) / 0.03;
        ((_C.ctx2d.fillStyle = `rgba(235,250,255,${(0.8 * (1 - C)).toFixed(2)})`),
          _C.ctx2d.fillRect(Math.round(k * 2) / 2 - 1 - C * 2, T - 0.5, 0.5, 0.5),
          _C.ctx2d.fillRect(Math.round(k * 2) / 2 + 1 + C * 2, T - 0.5, 0.5, 0.5));
      }
    }
    _C.O0 = _C.O0.filter((u) => l - u.f >= 0 && l - u.f < 46);
    for (const u of _C.O0) {
      const d = (l - u.f) / 46,
        h = 2 + d * 26 * Math.min(1.6, u.s),
        y = (1 - d) * 0.8;
      for (const x of [-1, 1])
        for (const g of [1, 0.55]) {
          const b = u.x + x * h * g;
          if (b < 0 || b >= _C.S) continue;
          const m = Math.min(_C.ho - 1, Math.max(0, Math.round(b / 2))),
            k = Math.round(c[m] * 2) / 2;
          ((_C.ctx2d.fillStyle = `rgba(240,252,255,${(y * (g < 1 ? 0.5 : 1)).toFixed(2)})`),
            _C.ctx2d.fillRect(Math.round(b * 2) / 2 - 1, k - 0.5, 2, 0.5));
        }
    }
    for (let u = 0; u < 10; u++) {
      const d = (l + u * 41) % 90;
      if (d >= 12) continue;
      const h = 1 - Math.abs(d - 6) / 6,
        y = Math.round(_C.Yt(u * 13 + (((l + u * 41) / 90) | 0) * 7) * _C.S * 2) / 2,
        x = Math.min(_C.ho - 1, Math.max(0, Math.round(y / 2))),
        g = Math.round(c[x] * 2) / 2;
      ((_C.ctx2d.fillStyle = `rgba(255,255,250,${(0.85 * h).toFixed(2)})`),
        _C.ctx2d.fillRect(y, g, 0.5, 0.5),
        h > 0.5 && _C.ctx2d.fillRect(y - 1, g, 2.5, 0.5));
    }
    {
      const d = Math.max(o + 35 + 2, _C.vt),
        h = Math.min(_C.xt - 2, _C.vt + _C.X);
      for (let y = 0; y < 70; y++) {
        const x = o + 35 + 2 + _C.Yt(y * 3 + 900) * (_C.xt - o - 35 - 4);
        if (x < d || x > h) continue;
        const g = (x - o) / (_C.xt - o + 1),
          b = (((_C.Yt(y * 3 + 901) * _C.S + Math.sin(l * 0.02 + y) * 8) % _C.S) + _C.S) % _C.S,
          m = 4 + _C.Yt(y * 3 + 902) * 8,
          k = (0.5 + 0.5 * Math.sin(l * 0.035 + y * 1.7)) * 0.1 * (1 - g * 0.6);
        ((_C.ctx2d.fillStyle = `rgba(190,230,235,${k.toFixed(3)})`),
          _C.ctx2d.fillRect(Math.round(b * 2) / 2, Math.round(x * 2) / 2, Math.round(m * 2) / 2, 0.5),
          _C.ctx2d.fillRect(Math.round((b + m * 0.3) * 2) / 2, Math.round(x * 2) / 2 + 0.5, Math.round(m * 0.5 * 2) / 2, 0.5));
      }
    }
  }

function rA(t) {
    const e = _C.$t[t.pane],
      n = _C.Ps[t.pane],
      l = Math.round(t.x0 * 2),
      o = Math.round(t.x1 * 2) - l,
      i = n.height;
    (_C.ctx2d.drawImage(n, l, 0, o, i, l / 2, e.y, o / 2, i / 2),
      _C.ctx2d.drawImage(_C.Os[t.pane], l, 0, o, i, l / 2, e.y, o / 2, i / 2),
      (_C.ctx2d.fillStyle = "rgba(238,230,216,0.55)"),
      t.x0 > 0 && _C.ctx2d.fillRect(l / 2, e.y, 0.5, e.h),
      t.x1 < _C.S && _C.ctx2d.fillRect((l + o - 1) / 2, e.y, 0.5, e.h),
      sA(t, e, l / 2, o / 2));
  }

function sA(t, e, n, l) {
    const o = e.y,
      i = e.h;
    ((_C.ctx2d.fillStyle = "rgba(0,0,0,0.26)"),
      _C.ctx2d.fillRect(n, o + i, l, 1),
      (_C.ctx2d.fillStyle = "rgba(0,0,0,0.12)"),
      _C.ctx2d.fillRect(n + 1, o + i + 1, l - 2, 1.5));
    const c = Math.max(3, Math.round(_C.S / 34));
    for (let s = 0; s < c; s++) {
      const f = t.pane * 131 + s * 17,
        u = 120 + ((_C.Yt(f) * 300) | 0),
        d = _C.Yt(f + 1) * u,
        h = Math.floor((_C.simFrame + d) / u),
        y = (_C.simFrame + d) % u,
        x = (T) => _C.Yt(f * 7 + h * 29 + T),
        g = 8 + ((x(2) * 22) | 0);
      if (y >= g) continue;
      const b = 1 + x(3) * (_C.S - 2);
      if (b < n || b > n + l) continue;
      const m = Math.sin((Math.PI * y) / g) * (0.45 + 0.55 * x(4)),
        k = Math.round(b * 2) / 2,
        v = Math.round((o + 0.5 + x(5) * Math.max(0, i - 1.5)) * 2) / 2,
        A = x(6);
      if (A < 0.16) {
        const T = 2 + ((x(7) * 4) | 0);
        for (let C = 0; C < T; C++)
          ((_C.ctx2d.fillStyle = `rgba(235,248,255,${(m * 0.7 * (1 - C / T)).toFixed(2)})`),
            _C.ctx2d.fillRect(k + C * 0.5, Math.max(o, v - C * 0.5), 0.5, 0.5));
      } else if (A < 0.55)
        ((_C.ctx2d.fillStyle = `rgba(255,255,255,${(m * 0.85).toFixed(2)})`), _C.ctx2d.fillRect(k, v, x(7) > 0.5 ? 1 : 0.5, 0.5));
      else {
        const T = Math.round((0.5 + m * (1 + x(7) * 1.5)) * 2) / 2;
        ((_C.ctx2d.fillStyle = `rgba(255,255,255,${(m * 0.95).toFixed(2)})`),
          _C.ctx2d.fillRect(k, v, 0.5, 0.5),
          (_C.ctx2d.fillStyle = `rgba(225,242,255,${(m * 0.5).toFixed(2)})`),
          _C.ctx2d.fillRect(k - T, v, T * 2 + 0.5, 0.5),
          _C.ctx2d.fillRect(k, Math.max(o, v - T), 0.5, Math.min(T * 2 + 0.5, o + i - Math.max(o, v - T))));
      }
    }
  }

function cA(t, e) {
    const n = _C.$t[e.pane],
      l = _C.Ps[e.pane];
    (t.save(),
      t.translate(e.position.x, e.position.y),
      t.rotate(e.angle),
      e.sc && e.sc !== 1 && t.scale(e.sc, e.sc),
      t.beginPath(),
      t.moveTo(e.local[0].x, e.local[0].y));
    for (let o = 1; o < e.local.length; o++) t.lineTo(e.local[o].x, e.local[o].y);
    (t.closePath(),
      e.floater && ((t.fillStyle = "rgba(150,172,180,0.42)"), t.fill()),
      t.save(),
      t.clip(),
      t.drawImage(l, -e.c0.x, n.y - e.c0.y, 288, l.height / 2),
      t.drawImage(_C.Os[e.pane], -e.c0.x, n.y - e.c0.y, 288, l.height / 2),
      t.restore(),
      (t.strokeStyle = "rgba(238,230,216,0.32)"),
      (t.lineWidth = 0.5),
      t.stroke(),
      t.restore());
  }

function fA(t, e) {
    if (_C.Uc(e)) {
      const o = _C.Et * (e.sc || 1),
        i = 0.22 + 0.12 * Math.sin(_C.simFrame * 0.4),
        c = 1 - (_C.simFrame - e.x2F) / _C.g0.dur;
      (t.save(),
        (t.globalAlpha = i * Math.min(1, c * 3)),
        (t.fillStyle = "rgb(255,140,70)"),
        t.beginPath(),
        t.arc(e.position.x, e.position.y, o + 2.5, 0, Math.PI * 2),
        t.fill(),
        t.restore());
    }
    (t.save(), t.translate(e.position.x, e.position.y), t.rotate(e.angle));
    const n = e.heavy ? _C.fe.heavy : e.feather ? _C.fe.feather : _C.j.ball,
      l = (e.sc || 1) / 4;
    if (
      (e.poolF0 != null &&
        e.af != null &&
        (t.globalAlpha = 0.35 + 0.65 * Math.max(0, Math.min(1, (e.af - _C.yi.minF) / (1 - _C.yi.minF)))),
      t.drawImage(n, -n.width * l, -n.height * l, n.width * 2 * l, n.height * 2 * l),
      (t.globalAlpha = 1),
      _C.tp(t, e),
      e.gooCoat && uA(t, e),
      e.gold)
    ) {
      const o = _C.Et * (e.sc || 1);
      ((t.globalAlpha = 0.42 + 0.18 * Math.sin(_C.simFrame * 0.28)),
        (t.fillStyle = "rgb(255,210,70)"),
        t.beginPath(),
        t.arc(0, 0, o + 1.2, 0, 7),
        t.fill(),
        (t.globalAlpha = 0.9),
        (t.fillStyle = "rgb(255,245,180)"),
        t.fillRect(-3, -4, 2, 2),
        (t.globalAlpha = 1));
    }
    t.restore();
  }

function uA(t, e) {
    const n = e.gooCoat,
      l = (_C.simFrame - n.f) / _C.ua.coat;
    if (l >= 1) {
      e.gooCoat = null;
      return;
    }
    const o = _C.Et * (e.sc || 1),
      i = (1 - l) * (1 - l * 0.3);
    (t.save(), (t.globalAlpha = Math.min(1, i * 1.15)));
    for (let c = -3; c <= 3; c++) {
      const s = n.a + c * 0.22,
        f = o - 1.2 + (Math.abs(c) < 2 ? 0.6 : 0),
        u = (4 - Math.abs(c)) * 0.55 + 1;
      ((t.fillStyle = c % 2 ? "rgb(220,80,160)" : "rgb(240,110,182)"),
        t.fillRect(Math.cos(s) * f - u / 2, Math.sin(s) * f - u / 2, u, u));
    }
    ((t.fillStyle = "rgb(255,196,228)"),
      t.fillRect(Math.cos(n.a) * (o - 1.5) - 0.5, Math.sin(n.a) * (o - 1.5) - 0.5, 1, 1),
      t.restore());
  }

function dA() {
    for (const t of _C.activeBalls) {
      const e = t.gooCoat;
      if (!e || t.dissolved) continue;
      const n = _C.simFrame - e.f;
      if (n >= _C.ua.coat - 10 || n % 9) continue;
      const l = _C.Et * (t.sc || 1);
      _C.At.push({
        t: "goo",
        x: t.position.x + (_C._() * 2 - 1) * l * 0.4,
        y: t.position.y + l * 0.9,
        vx: t.velocity.x * 0.3,
        vy: Math.max(0.2, t.velocity.y * 0.5),
        life: 28,
        max: 28,
      });
    }
  }

function Gy(t, e) {
    (t.translate(e.body.position.x, e.body.position.y), t.rotate(e.body.angle), t.translate(-e.pv.x, -e.pv.y));
  }

function hA() {
    for (const t of _C.boardCups) {
      if (!t.body || t.gone) continue;
      const e = t.body.bounds;
      if (e.max.y < _C.xt - 6) continue;
      const n = e.max.x - e.min.x,
        l = (e.min.x + e.max.x) / 2,
        o = Math.max(0, 1 - (_C.xt - e.max.y) / 6);
      ((_C.ctx2d.fillStyle = `rgba(0,0,0,${(0.32 * o).toFixed(2)})`),
        _C.ctx2d.fillRect(Math.round((l - n * 0.46) * 2) / 2, _C.xt - 1, Math.round(n * 0.92 * 2) / 2, 1.5),
        (_C.ctx2d.fillStyle = `rgba(0,0,0,${(0.16 * o).toFixed(2)})`),
        _C.ctx2d.fillRect(Math.round((l - n * 0.56) * 2) / 2, _C.xt - 0.5, Math.round(n * 1.12 * 2) / 2, 1));
    }
  }

function M4(t, e) {
    if (!t.body) return;
    let n = _C.T0[_C.boardCups.indexOf(t)];
    const crImg = e === "front" && t.crackStage > 0 && n && n.frontC && n.frontC[t.crackStage - 1];
    (t.brokeT != null &&
      n &&
      (t.bkCanv ||
        (t.bkCanv = {
          back: _C.Hx((t.crackStage > 0 && n.backC && n.backC[t.crackStage - 1]) || n.back),
          front: _C.Hx(crImg || n.front),
        }),
      (n = t.bkCanv)),
      _C.ctx2d.save(),
      _C.Gy(_C.ctx2d, t),
      _C.ctx2d.drawImage(
        e === "back"
          ? (t.brokeT == null && t.crackStage > 0 && n.backC && n.backC[t.crackStage - 1]) || n.back
          : t.brokeT != null
            ? n.front
            : crImg || n.front,
        t.mx0,
        t.mugy,
        t.sw,
        t.sh,
      ),
      t.brokeT != null && e === "front" && _C.h3(t),
      _C.ctx2d.restore());
  }

function pA(t, e) {
    (t.save(), t.translate(e.position.x, e.position.y), t.rotate(e.angle));
    const n = e.sc || 1;
    (t.drawImage(e.spr, (-e.cw * n) / 2, (-e.chh * n) / 2, e.cw * n, e.chh * n), _C.tp(t, e), t.restore());
  }

function q1(t, e, n, l, o, i = 0.5) {
    const c = _C.fe[e];
    (t.save(),
      t.translate(n, l),
      o && t.rotate(o),
      t.drawImage(c, (-c.width * i) / 2, (-c.height * i) / 2, c.width * i, c.height * i),
      t.restore());
  }

_C.Be = { x: 5, y: 22, w: 30, h: 90 };

_C.Sa = !1;

_C.kd = () =>
    _C.Sa ? { x: _C.Be.x - 1, y: _C.Be.y - 1, w: _C.Be.w + 2, h: 11 } : { x: _C.Be.x - 1, y: _C.Be.y + _C.Be.h + 2, w: _C.Be.w + 2, h: 10 };

function A4(t) {
    if (_C.Ao) return !1;
    const e = _C.kd();
    return t.x >= e.x - 3 && t.x <= e.x + e.w + 3 && t.y >= e.y - 2 && t.y <= e.y + e.h + 3;
  }

function T4() {
    _C.Sa = !_C.Sa;
  }

function R4() {
    const t = _C.kd();
    const e = t.x + t.w / 2,
      n = t.y + t.h / 2,
      l = _C.$c(t.x, t.y, t.w, t.h, 3) ? 2 : 0;
    const x = t.x,
      y = t.y + l,
      w = t.w,
      h = t.h;
    _C.ctx2d.save();
    _C.ctx2d.fillStyle = "rgba(0,0,0,0.55)";
    _C.ctx2d.fillRect(x + 1, y + 1.5, w, h);
    _C.ctx2d.fillStyle = l ? "rgb(40,46,60)" : "rgb(18,22,31)";
    _C.ctx2d.fillRect(x, y, w, h);
    _C.ctx2d.strokeStyle = "rgb(214,170,78)";
    _C.ctx2d.lineWidth = 1;
    _C.ctx2d.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    const GL = {
      M: ["#...#", "##.##", "#.#.#", "#...#", "#...#", "#...#", "#...#"],
      A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
      P: ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
    };
    const gw = 5,
      gh = 7,
      lg = 1,
      gap = 3,
      aw = 5,
      ah = 3,
      total = gw * 3 + lg * 2 + gap + aw;
    const gx = Math.round((x + (w - total) / 2) * 2) / 2,
      gy = Math.round((y + (h - gh) / 2) * 2) / 2;
    _C.ctx2d.fillStyle = "rgb(244,226,170)";
    let cx = gx;
    for (const ch of "MAP") {
      const g = GL[ch];
      for (let r = 0; r < gh; r++) for (let c = 0; c < gw; c++) if (g[r][c] === "#") _C.ctx2d.fillRect(cx + c, gy + r, 1, 1);
      cx += gw + lg;
    }
    const ax = gx + gw * 3 + lg * 2 + gap,
      ay = gy + (gh - ah) / 2;
    _C.ctx2d.fillStyle = "rgb(236,206,120)";
    if (!_C.Sa) {
      _C.ctx2d.fillRect(ax, ay, 5, 1);
      _C.ctx2d.fillRect(ax + 1, ay + 1, 3, 1);
      _C.ctx2d.fillRect(ax + 2, ay + 2, 1, 1);
    } else {
      _C.ctx2d.fillRect(ax + 2, ay, 1, 1);
      _C.ctx2d.fillRect(ax + 1, ay + 1, 3, 1);
      _C.ctx2d.fillRect(ax, ay + 2, 5, 1);
    }
    _C.ctx2d.restore();
  }

function yA() {
    if (_C.Ao) return;
    if (_C.Sa) {
      R4();
      return;
    }
    const t = _C.Be.w,
      e = Math.min(t / _C.S, 260 / _C.no),
      n = Math.round(_C.no * e * 2) / 2;
    _C.Be.sy = e;
    const l = t / _C.S,
      o = _C.Be.x,
      i = _C.Be.y;
    _C.Be.h = n;
    const c = (u) => o + Math.round(u * l * 2) / 2,
      s = (u) => i + Math.round(u * e * 2) / 2;
    ((_C.ctx2d.fillStyle = "rgba(5,6,10,0.75)"), _C.ctx2d.fillRect(o - 1, i - 1, t + 2, n + 2));
    const f = Math.min(_C.Ct, _C.xt);
    ((_C.ctx2d.fillStyle = "rgba(16,19,26,0.95)"),
      _C.ctx2d.fillRect(o, i, t, s(f) - i),
      _C.Ct < _C.xt &&
        ((_C.ctx2d.fillStyle = "rgba(58,78,88,0.95)"),
        _C.ctx2d.fillRect(o, s(_C.Ct), t, s(_C.xt) - s(_C.Ct)),
        (_C.ctx2d.fillStyle = "rgba(120,140,150,0.95)"),
        _C.ctx2d.fillRect(o, s(_C.Ct), t, 0.5)),
      (_C.ctx2d.fillStyle = "rgba(255,120,150,0.95)"));
    for (const u of _C.ca) u.gone || _C.ctx2d.fillRect(c(u.x) - 0.5, s(u.y) - 0.5, 1, 1);
    ((_C.ctx2d.fillStyle = "rgba(70,72,74,1)"),
      _C.ctx2d.fillRect(o, s(_C.xt), t, i + n - s(_C.xt)),
      (_C.ctx2d.fillStyle = "rgba(238,230,216,0.9)"));
    for (const u of _C.Fe)
      _C.ctx2d.fillRect(c(u.x0), s(u.y), Math.max(0.5, c(u.x1) - c(u.x0)), Math.max(0.5, Math.round(u.h * e * 2) / 2));
    _C.$t.forEach((u) => {
      u.S <= 0 && ((_C.ctx2d.fillStyle = "rgba(160,175,180,0.3)"), _C.ctx2d.fillRect(o, s(u.y), t, 0.5));
    });
    for (const u of _C.boardCups) {
      if (!u.body) continue;
      const d = u.body.bounds;
      ((_C.ctx2d.fillStyle = u.dead ? "rgba(110,112,110,1)" : "rgba(200,205,200,1)"),
        _C.ctx2d.fillRect(
          c(d.min.x),
          s(d.min.y),
          Math.max(0.5, c(d.max.x) - c(d.min.x)),
          Math.max(0.5, s(d.max.y) - s(d.min.y)),
        ));
    }
    _C.ctx2d.fillStyle = "rgba(236,170,120,0.55)";
    for (let u = s(_C.Re); u < s(_C.xt); u += 2) _C.ctx2d.fillRect(c(_C.et.x), u, 0.5, 1);
    ((_C.ctx2d.fillStyle = "rgb(236,170,120)"), _C.ctx2d.fillRect(c(_C.et.x) - 0.5, i, 1.5, 1));
    for (const u of _C.activeBalls)
      ((_C.ctx2d.fillStyle = u === _C.ge ? "rgb(255,255,255)" : "rgb(150,160,165)"),
        _C.ctx2d.fillRect(c(u.position.x) - 0.5, s(u.position.y) - 0.5, 1.5, 1.5));
    ((_C.ctx2d.strokeStyle = "rgba(238,230,216,0.6)"),
      (_C.ctx2d.lineWidth = 0.5),
      _C.ctx2d.strokeRect(o + 0.25, s(_C.vt) + 0.25, t - 0.5, Math.round(_C.X * e * 2) / 2 - 0.5),
      R4());
  }
})();
