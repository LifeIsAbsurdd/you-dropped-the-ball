// v126 DTB OS v1.0 PC desktop apps, browser & Card Sets
(function () {
  "use strict";
  const _C = (window._YDTB_CORE = window._YDTB_CORE || {});

(function dtbOs() {
    const DTB_SRC = {
      window: "./assets/img_242_window.webp",
      row: "./assets/img_243_row.webp",
      back: "./assets/img_244_back.webp",
      info: "./assets/img_245_info.webp",
      x: "./assets/img_246.webp",
      tile: "./assets/img_247_tile.webp",
      popup: "./assets/img_248_popup.webp",
      track: "./assets/img_249_track.webp",
      fill_orange: "./assets/img_250_fill_orange.webp",
      fill_green: "./assets/img_251_fill_green.webp",
      check: "./assets/img_252_check.webp",
      locked: "./assets/img_253_locked.webp",
      pill_red: "./assets/img_254_pill_red.webp",
      pill_purple: "./assets/img_255_pill_purple.webp",
    };
    const DTB = {};
    for (const k in DTB_SRC) {
      const im = new Image();
      im.src = DTB_SRC[k];
      DTB[k] = im;
    }
    window.__DTB = {
      DTB,
      perfImgs: () => {
        const out = [];
        try {
          for (const im of window.__perfBK || []) out.push(im);
        } catch (_) {}
        try {
          for (const im of window.__perfCards || []) out.push(im);
        } catch (_) {}
        try {
          for (const im of window.__perfWarmCards || []) out.push(im);
        } catch (_) {}
        return out;
      },
      state: () => ({ L: _C.L, set: DTBSET, hits: _C.w.dtbHits || null }),
    };
    function ok(im) {
      return im && im.complete && im.naturalWidth;
    }
    function dim(im, x, y, w_, h_, al) {
      if (!ok(im)) return;
      _C.a.save();
      _C.a.globalAlpha = al;
      _C.M2(im, x, y, w_, h_);
      _C.a.restore();
    }
    function dImg(im, x, y, w_, h_) {
      if (ok(im)) _C.M2(im, x, y, w_, h_);
    }
    function pressed(key, r) {
      return !!(_C.Zr && _C.Zr.key === key && performance.now() - _C.Zr.t < 220);
    }
    function hit(r, t, e) {
      return r && t >= r.x && t <= r.x + r.w && e >= r.y && e <= r.y + r.h;
    }
    const GOLD = "rgb(246,196,83)",
      CREAM = "rgb(236,232,214)",
      PALE = "rgb(170,184,214)",
      GREEN = "rgb(96,214,120)";

    /* ---------- shared window chrome (generated window image) ---------- */
    function dtbWindow(appTitle) {
      _C.a.fillStyle = "rgb(5,6,9)";
      _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8);
      dImg(DTB.window, 0, 0, _C.S, _C.X);
      _C.an("DTB OS", 31, 12.5, 1.5, CREAM, 1, "T");
      const bx = 31 + _C.wt("DTB OS", 1.5, "T") + 5;
      dImg(DTB.pill_purple, bx, 10.5, 25, 11.5);
      _C.G("v1.0", bx + 12.5, 13.6, 1, "rgb(255,255,255)", 1, "S");
      if (appTitle) {
        const tw = _C.wt(appTitle, 1.2, "T");
        _C.an(appTitle, 252 - tw, 13, 1.2, "rgb(196,210,240)", 1, "T");
      }
      _C.w.back = _C.w.playBack = { x: 256, y: 4, w: 28, h: 26, lab: "X" };
      _C.w.pcClose = { x: 256, y: 4, w: 28, h: 26, lab: "X" };
    }
    function dtbBackBtn(key, x, y, label) {
      const r = { x, y, w: 46, h: 18, lab: label || "BACK" };
      dImg(DTB.back, x, y, 18, 18);
      _C.an(label || "BACK", x + 21, y + 5.5, 1.2, CREAM, 1, "T");
      if (pressed(key)) {
        _C.a.fillStyle = "rgba(255,255,255,0.18)";
        _C.a.fillRect(x, y, r.w, 18);
      }
      return r;
    }

    /* ---------- DTB OS v1.0 desktop: roomy 2x2 scrollable grid inside the CRT glass ---------- */
    const DSX = 281.4 / 720,
      DOX = 3.3;
    function dx(px) {
      return DOX + px * DSX;
    }
    function dy(py) {
      return py * 0.4;
    }
    function dbox(x0, y0, x1, y1, lab) {
      return { x: dx(x0), y: dy(y0), w: dx(x1) - dx(x0), h: dy(y1) - dy(y0), lab };
    }
    /* geometry in source-image pixels of dtb_desktop_gen1 (720x1280) */
    const DSK = {
      glass: [52, 446, 668, 863] /* interior glass below the DTB OS title bar, inside the bezel */,
      view: [110, 452, 606, 858] /* scroll viewport: between the left and right stickers */,
      bw: 188,
      bh: 180,
      gapx: 22,
      gapy: 14,
      padTop: 10,
      padBot: 10,
      sb: [582, 474, 598, 838] /* scrollbar track (between arrow buttons) */,
    };
    DSK.colX = [(DSK.view[0] + DSK.view[2] - DSK.sb[2] + DSK.sb[0] - 2 * DSK.bw - DSK.gapx) / 2 + 0, 0];
    {
      const areaL = 118,
        areaR = DSK.sb[0] - 10;
      const x0 = areaL + (areaR - areaL - 2 * DSK.bw - DSK.gapx) / 2;
      DSK.colX = [x0, x0 + DSK.bw + DSK.gapx];
    }
    const DSK_BTNS = [
      ["pcPay", "pay", 0, 0, "PAYCHECK"],
      ["pcBills", "bills", 1, 0, "BILLS"],
      ["pcTrader", "trader", 0, 1, "TRADER"],
      ["pcSets", "sets", 1, 1, "CARD SETS"],
      ["pcStores", "stores", 0, 2, "STORES"],
      ["pcData", "data", 1, 2, "DATA"],
      ["pcOther", "other", 0.5, 3, "OTHER"],
    ];
    const DSKS = { y: 0, target: 0, anim: false, max: 0, lastL: null };
    function dskContentH() {
      return DSK.padTop + 4 * DSK.bh + 3 * DSK.gapy + DSK.padBot;
    }
    function dskViewH() {
      return DSK.view[3] - DSK.view[1];
    }
    function dskClamp(v) {
      return Math.max(0, Math.min(DSKS.max, v));
    }
    function dskScrollBy(d, smooth) {
      const t = dskClamp((DSKS.anim ? DSKS.target : DSKS.y) + d);
      if (smooth) {
        DSKS.target = t;
        DSKS.anim = true;
      } else {
        DSKS.y = t;
        DSKS.target = t;
        DSKS.anim = false;
      }
    }
    function dskBtnRect(b) {
      const [, spr, col, row] = b;
      const im = DTB["btn_" + spr];
      const ar = ok(im) ? im.naturalWidth / im.naturalHeight : 1;
      let h = DSK.bh,
        w_ = h * ar;
      if (w_ > DSK.bw + 8) {
        w_ = DSK.bw + 8;
        h = w_ / ar;
      }
      const cx = col === 0.5 ? (DSK.colX[0] + DSK.colX[1] + DSK.bw) / 2 : DSK.colX[col] + DSK.bw / 2;
      const yTop = DSK.view[1] + DSK.padTop + row * (DSK.bh + DSK.gapy) + (DSK.bh - h) / 2 - DSKS.y;
      return { x0: cx - w_ / 2, y0: yTop, x1: cx + w_ / 2, y1: yTop + h };
    }
    function dskBtnHighlight(im, x, y, w_, h_, isPressed) {
      if (!ok(im)) return;
      if (!dskBtnHighlight.c) dskBtnHighlight.c = document.createElement("canvas");
      const c = dskBtnHighlight.c,
        g = c.getContext("2d");
      const cw = Math.max(1, Math.ceil(im.naturalWidth)),
        ch = Math.max(1, Math.ceil(im.naturalHeight));
      if (c.width !== cw || c.height !== ch) {
        c.width = cw;
        c.height = ch;
      }
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = "source-over";
      g.clearRect(0, 0, cw, ch);
      g.drawImage(im, 0, 0);
      g.globalCompositeOperation = "source-atop";
      if (isPressed) {
        g.fillStyle = "rgba(255,255,255,0.16)";
        g.fillRect(0, 0, cw, ch);
      } else {
        /* inner rim glow: sprite minus eroded sprite */
        const t = document.createElement("canvas");
        t.width = cw;
        t.height = ch;
        const tg = t.getContext("2d");
        tg.drawImage(im, 0, 0);
        g.fillStyle = "rgba(255,236,170,0.0)";
        g.globalCompositeOperation = "source-over";
        const ring = document.createElement("canvas");
        ring.width = cw;
        ring.height = ch;
        const rg = ring.getContext("2d");
        rg.drawImage(im, 0, 0);
        rg.globalCompositeOperation = "source-in";
        rg.fillStyle = "rgba(255,236,170,0.9)";
        rg.fillRect(0, 0, cw, ch);
        rg.globalCompositeOperation = "destination-out";
        const e = Math.max(2, Math.round(cw * 0.025));
        for (const [ox, oy] of [
          [e, 0],
          [-e, 0],
          [0, e],
          [0, -e],
          [e, e],
          [e, -e],
          [-e, e],
          [-e, -e],
        ])
          rg.drawImage(im, ox, oy);
        _C.a.save();
        _C.a.drawImage(ring, x, y, w_, h_);
        _C.a.restore();
        return;
      }
      g.globalCompositeOperation = "source-over";
      _C.a.save();
      _C.a.drawImage(c, x, y, w_, h_);
      _C.a.restore();
    }
    function dskArrowRects() {
      const [sx0, , sx1] = DSK.sb;
      return {
        up: [sx0 - 3, DSK.view[1] + 6, sx1 + 3, DSK.view[1] + 28],
        down: [sx0 - 3, DSK.view[3] - 28, sx1 + 3, DSK.view[3] - 6],
      };
    }
    function dskRetroRect(x0, y0, x1, y1, fill, hi, lo) {
      _C.a.fillStyle = fill;
      _C.a.fillRect(dx(x0), dy(y0), dx(x1) - dx(x0), dy(y1) - dy(y0));
      _C.a.fillStyle = hi;
      _C.a.fillRect(dx(x0), dy(y0), dx(x1) - dx(x0), 0.8);
      _C.a.fillRect(dx(x0), dy(y0), 0.8, dy(y1) - dy(y0));
      _C.a.fillStyle = lo;
      _C.a.fillRect(dx(x0), dy(y1) - 0.8, dx(x1) - dx(x0), 0.8);
      _C.a.fillRect(dx(x1) - 0.8, dy(y0), 0.8, dy(y1) - dy(y0));
    }
    function dskArrow(r, dir, key) {
      const [x0, y0, x1, y1] = r;
      const pr = pressed(key);
      dskRetroRect(x0, y0, x1, y1, pr ? "rgb(150,142,120)" : "rgb(196,188,164)", "rgb(236,230,210)", "rgb(96,90,74)");
      const cx = (dx(x0) + dx(x1)) / 2,
        cy = (dy(y0) + dy(y1)) / 2,
        s = 3.2;
      _C.a.fillStyle = "rgb(30,28,40)";
      _C.a.beginPath();
      if (dir < 0) {
        _C.a.moveTo(cx, cy - s * 0.8);
        _C.a.lineTo(cx - s, cy + s * 0.6);
        _C.a.lineTo(cx + s, cy + s * 0.6);
      } else {
        _C.a.moveTo(cx, cy + s * 0.8);
        _C.a.lineTo(cx - s, cy - s * 0.6);
        _C.a.lineTo(cx + s, cy - s * 0.6);
      }
      _C.a.closePath();
      _C.a.fill();
    }
    function dskClipPath() {
      /* glass interior polygon, source pixels, slightly rounded bottom corners */
      const P = [
        [52, 446],
        [668, 446],
        [668, 832],
        [664, 846],
        [654, 856],
        [640, 862],
        [84, 863],
        [68, 858],
        [58, 848],
        [53, 834],
      ];
      _C.a.beginPath();
      P.forEach(([x, y], i) => (i ? _C.a.lineTo(dx(x), dy(y)) : _C.a.moveTo(dx(x), dy(y))));
      _C.a.closePath();
      _C.a.clip();
    }
    /* ---------- v127 WIP: DTB OS v1.0 6-button non-scrollable desktop (approved NET image, painted buttons) ---------- */
    const D6_SRC = "./assets/img_256_D6_SRC.webp";
    const D6IMG = new Image();
    D6IMG.src = D6_SRC;
    /* measured outer edges (incl. dark bevel rim) of the painted buttons, source pixels of the 720x1280 image */
    const D6_BOX = {
      pcBank: [94, 464, 261, 644, "BANK"],
      pcTrader: [281, 464, 443, 645, "TRADER"],
      pcSets: [462, 464, 627, 644, "CARD SETS"],
      pcStores: [94, 659, 261, 842, "STORES"],
      pcNet: [280, 659, 444, 842, "NET"],
      pcOther: [462, 659, 628, 843, "OTHER"],
      pcClose: [631, 406, 658, 433, "CLOSE"],
    };
    function d6Rect(key) {
      const [x0, y0, x1, y1, lab] = D6_BOX[key];
      return { x: dx(x0), y: dy(y0), w: dx(x1) - dx(x0), h: dy(y1) - dy(y0), lab };
    }
    function d6Highlight(r, isPressed, rad) {
      _C.a.save();
      rr(r.x, r.y, r.w, r.h, rad);
      _C.a.fillStyle = isPressed ? "rgba(255,255,255,0.20)" : "rgba(255,244,200,0.10)";
      _C.a.fill();
      _C.a.strokeStyle = isPressed ? "rgba(255,255,255,0.75)" : "rgba(255,240,190,0.55)";
      _C.a.lineWidth = isPressed ? 1.6 : 1.2;
      _C.a.stroke();
      _C.a.restore();
    }
    _C.vk = function () {
      DSKS.lastL = "pc";
      _C.a.fillStyle = "rgb(5,6,9)";
      _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8);
      dImg(D6IMG, _C.es.x, _C.es.y, _C.es.w, _C.es.h);
      _C.w.monitor = { x: _C.es.x, y: _C.es.y, w: _C.es.w, h: _C.es.h };
      _C.w.pcGlass = { ..._C.Ai };
      /* old desktop keys are gone from the 6-button desktop */
      _C.w.pcPay = null;
      _C.w.pcBills = null;
      _C.w.pcData = null;
      _C.w.dskUp = null;
      _C.w.dskDown = null;
      _C.w.dskTrack = null;
      _C.w.dskThumb = null;
      _C.w.dskView = null;
      for (const key of ["pcBank", "pcTrader", "pcSets", "pcStores", "pcNet", "pcOther"]) {
        const r = d6Rect(key);
        _C.w[key] = r;
        if (_C.nl(key, r.x, r.y, r.w, r.h) || pressed(key)) d6Highlight(r, pressed(key), 5);
      }
      _C.w.pcClose = d6Rect("pcClose");
      if (_C.nl("pcClose", _C.w.pcClose.x, _C.w.pcClose.y, _C.w.pcClose.w, _C.w.pcClose.h) || pressed("pcClose"))
        d6Highlight(_C.w.pcClose, pressed("pcClose"), 2);
      _C.w.back = null; /* no separate BACK button on the painted desktop; [X] closes the PC */
      _C.w.d6 = {
        bank: _C.w.pcBank,
        trader: _C.w.pcTrader,
        sets: _C.w.pcSets,
        stores: _C.w.pcStores,
        net: _C.w.pcNet,
        other: _C.w.pcOther,
        close: _C.w.pcClose,
      };
    };
    /* v127 WIP: desktop is non-scrollable; pointer capture only forwards taps */
    const DSKP = { id: null, sx: 0, sy: 0, moved: false };
    function dskActive() {
      return _C.L === "pc" && !_C.ee;
    }
    function perfSkip() {
      if (_C.ee && !_C.Ae) {
        _C.ad();
        typeof _C.ft === "function" && _C.ft();
      }
      return !!_C.ee;
    }
    addEventListener(
      "pointerdown",
      (ev) => {
        if (_C.L === "pc" && _C.ee) perfSkip();
        if (!dskActive()) return;
        DSKP.id = ev.pointerId;
        DSKP.sx = ev.clientX;
        DSKP.sy = ev.clientY;
        DSKP.moved = false;
        ev.stopImmediatePropagation();
        ev.preventDefault();
      },
      true,
    );
    addEventListener(
      "pointermove",
      (ev) => {
        if (DSKP.id !== ev.pointerId || !dskActive()) return;
        ev.stopImmediatePropagation();
        ev.preventDefault();
        if (Math.hypot(ev.clientX - DSKP.sx, ev.clientY - DSKP.sy) > 10) DSKP.moved = true;
      },
      true,
    );
    addEventListener(
      "pointerup",
      (ev) => {
        if (DSKP.id !== ev.pointerId) return;
        DSKP.id = null;
        if (_C.L === "pc" && _C.ee) perfSkip(); /* tap began while the CRT entry was still running */
        if (!dskActive()) return;
        ev.stopImmediatePropagation();
        ev.preventDefault();
        if (DSKP.moved) {
          return;
        }
        const p = _C.lc(ev);
        try {
          _C.vd(p);
        } catch (err) {
          console.error("dtb desk tap", err);
        }
        typeof _C.ft === "function" && _C.ft();
      },
      true,
    );
    addEventListener(
      "pointercancel",
      (ev) => {
        if (DSKP.id === ev.pointerId) DSKP.id = null;
      },
      true,
    );
    addEventListener(
      "wheel",
      (ev) => {
        if (dskActive()) ev.preventDefault();
      },
      { passive: false, capture: true },
    );
    const _kk = _C.kk;
    _C.kk = function (t, e) {
      if (e(_C.w.pcSets, 0)) {
        _C.Zr = { key: "pcSets", t: performance.now() };
        _C.dt += 1;
        _C.Cr("mouse", 0.9);
        (_C.R.v121snd = _C.R.v121snd || []).push("mouse:pc-icon");
        _C.Le = "pc";
        DTBSET.view = "overview";
        DTBSET.popup = null;
        _C.Wl("iris", "pcsets", { dir: "in", focus: _C.w.pcSets || _C.xr("pc") });
        (_C.R.menu = _C.R.menu || []).push("pc>cardsets");
        return;
      }
      return _kk(t, e);
    };

    /* ---------- app windows: Paycheck, Bills, Stores, Data ---------- */
    function rowPlate(x, y, w_, h_, al) {
      dim(DTB.row, x, y, w_, h_, al == null ? 1 : al);
    }
    _C.f8 = function () {
      _C.t0();
      dtbWindow("PAYCHECK");
      const t = _C.vi();
      _C.G((t.mon || "").slice(5) + "  -  " + (t.sun || "").slice(5), _C.S / 2, 44, 1.3, PALE, 1);
      const e = [
        ["BASE PAY", t.base],
        ["DAYS PLAYED " + t.days.length, t.dayPay],
        ["LEVELS WON " + t.wins, t.winPay],
        ["QUESTS " + t.quests, t.questPay],
      ];
      let n = 84;
      e.forEach(([l, o]) => {
        rowPlate(14, n - 17, 260, 34);
        _C.G(l, 90, n, 1.5, CREAM, 1);
        _C.G(String(o) + " " + _C.De, 232, n, 1.6, _C.Bn, 1);
        n += 36;
      });
      rowPlate(14, n - 17, 260, 38);
      _C.G("THIS WEEK", 90, n + 2, 1.7, GOLD, 1);
      _C.G(String(t.total) + " " + _C.De, 232, n + 2, 2, _C.Bn, 1);
      n += 52;
      if (t.paid) _C.G("PAID " + t.paidAmt + " " + _C.De, _C.S / 2, n, 1.7, _C.Bn, 1);
      else if (t.canCollect) {
        _C.G("PAYDAY TODAY", _C.S / 2, n, 1.7, CREAM, 1);
        _C.w.collect = { x: 74, y: n + 16, w: 140, h: 32, lab: "COLLECT" };
        rowPlate(74, n + 16, 140, 32);
        _C.G("COLLECT", _C.S / 2, n + 32, 1.6, GREEN, 1);
      } else _C.G("NEXT PAYDAY IN " + t.daysLeft + " DAY" + (t.daysLeft === 1 ? "" : "S"), _C.S / 2, n, 1.5, PALE, 1);
      _C.G("YOUR WORTH  " + _C.vn(_C.ht) + " " + _C.De, _C.S / 2, 492, 1.4, _C.Bn, 1);
    };
    _C.Sk = function () {
      _C.t0();
      _C.Fo();
      dtbWindow("BILLS");
      const t = _C.we(_C.xo()),
        e = [],
        n = [];
      for (let s = -21; s <= 21; s++) n.push(_C.we(_C.dr(_C.xo(), s)));
      n.forEach((s) => {
        (_C.X2(s).items || []).forEach((u) => e.push(u));
      });
      e.sort((s, f) => (s.iso < f.iso ? -1 : s.iso > f.iso ? 1 : 0));
      const l = new Set(),
        o = [];
      e.forEach((s) => {
        const f = s.kind + "@" + s.iso;
        l.has(f) || (l.add(f), (!s.paid || s.price > 0 || s.overdue || s.due || s.early) && o.push(s));
      });
      const i = o.filter((s) => s.overdue || s.due || s.early || (s.paid && s.iso === t)).slice(0, 6);
      _C.w.billRows = [];
      _C.w.billShown = [];
      if (!i.length) {
        _C.G("NO BILLS DUE", _C.S / 2, 120, 1.7, CREAM, 1);
        return;
      }
      let c = 70;
      i.forEach((s) => {
        const u = s.free && s.kind === "elec" ? "ELECTRIC FREE" : s.label || (s.kind === "rent" ? "RENT" : "ELECTRIC");
        rowPlate(12, c - 14, 264, 44, s.paid ? 0.7 : 1);
        _C.G(u, 90, c - 2, 1.3, s.overdue ? _C._1 : CREAM, 1);
        _C.G((s.iso || "").slice(5), 90, c + 12, 1.2, PALE, 1);
        _C.w.billShown.push({ lab: u, right: s.paid ? "PAID" : s.price + " W", paid: !!s.paid });
        if (s.paid) _C.G("PAID", 232, c + 4, 1.5, _C.i0, 1);
        else _C.G(s.price + " " + _C.De, 232, c + 4, 1.5, _C.Bn, 1);
        if (!s.paid && s.price > 0)
          _C.w.billRows.push({ x: 200, y: c + 8, w: 68, h: 18, lab: "PAY", kind: s.kind, iso: s.iso, act: "paybill" });
        c += 46;
      });
    };
    // === v127 WIP YDTB-230: STORES = code-drawn DTB browser search page (Google-style, scrollable store links) ===
    const SB = { scroll: 0, max: 0, vel: 0, last: 0, was: false, fromDesk: false, contentH: 0, top: 38, rows: [] };
    const SB_FONT = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, "Helvetica Neue", sans-serif';
    const SB_RESULTS = [
      {
        id: "furn",
        letter: "F",
        col: "#262a2f",
        site: "Forma Home",
        crumb: "www.formahome.home \u203A boxes",
        title: "FORMA HOME \u2014 Modern Furniture",
        snip: ["Upgraded egg boxes and modern apartment", "furnishings. Delivered straight to your room."],
        lab: "FORMA HOME",
      },
      {
        id: "packs",
        letter: "B",
        col: "#2c1256",
        site: "Bony Cards",
        crumb: "www.bonycards.home \u203A packs",
        title: "BONY CARDS \u2014 Trading Card Shop",
        snip: ["Fresh booster packs, rare holos, and", "collectible card drops. Pull something wild."],
        lab: "BONY CARDS",
      },
      {
        id: "pet",
        letter: "P",
        col: "#5a3a26",
        site: "Paws & Co.",
        crumb: "www.pawsandco.home \u203A eggs",
        title: "PAWS & CO. \u2014 Cozy Pet Boutique",
        snip: ["Mystery pet eggs to hatch at home.", "Keep your egg warm \u2014 one egg at a time."],
        lab: "PAWS & CO.",
      },
      {
        id: "homes",
        letter: "N",
        col: "#13213a",
        site: "NestQuest Homes",
        crumb: "www.nestquest.home \u203A listings",
        title: "NESTQUEST HOMES \u2014 Home Listings",
        snip: ["Browse new rooms and apartment upgrades.", "Cabin, Future, Underwater, and more."],
        lab: "NESTQUEST HOMES",
      },
      {
        id: "row",
        letter: "G",
        col: "#7a1c22",
        site: "Gamblers Row",
        crumb: "www.gamblersrow.home",
        title: "GAMBLERS ROW \u2014 Slots & Roulette",
        snip: ["High-stakes slot machines and roulette", "tables. Bets use your worth only."],
        lab: "GAMBLERS ROW",
      },
    ];
    function sbRR(x, y, w_, h_, r) {
      r = Math.min(r, w_ / 2, h_ / 2);
      _C.a.beginPath();
      if (_C.a.roundRect) _C.a.roundRect(x, y, w_, h_, r);
      else {
        _C.a.moveTo(x + r, y);
        _C.a.arcTo(x + w_, y, x + w_, y + h_, r);
        _C.a.arcTo(x + w_, y + h_, x, y + h_, r);
        _C.a.arcTo(x, y + h_, x, y, r);
        _C.a.arcTo(x, y, x + w_, y, r);
        _C.a.closePath();
      }
    }
    /* text helper: y is the vertical CENTER; glyph ink box is optically centered with actualBoundingBox metrics */
    function sbT(txt, x, cy, px, color, align, weight) {
      txt = String(txt);
      _C.a.save();
      _C.a.font = (weight || "400") + " " + px + "px " + SB_FONT;
      const m = _C.a.measureText(txt);
      const asc = m.actualBoundingBoxAscent,
        desc = m.actualBoundingBoxDescent;
      _C.a.textAlign = align || "left";
      _C.a.textBaseline = "alphabetic";
      _C.a.fillStyle = color;
      _C.a.fillText(txt, x, cy + (asc - desc) / 2);
      _C.a.restore();
      return m.width;
    }
    function sbW(txt, px, weight) {
      _C.a.save();
      _C.a.font = (weight || "400") + " " + px + "px " + SB_FONT;
      const w_ = _C.a.measureText(String(txt)).width;
      _C.a.restore();
      return w_;
    }
    function sbClampScroll(v) {
      return Math.max(0, Math.min(SB.max, v));
    }
    _C.Mk = function () {
      if (!SB.was) {
        SB.was = true;
        if (SB.fromDesk) {
          SB.scroll = 0;
          SB.fromDesk = false;
        }
        SB.vel = 0;
        SB.last = performance.now();
      }
      const now = performance.now(),
        dtm = Math.min(64, now - SB.last);
      SB.last = now;
      if (SB.vel && !SB.drag) {
        SB.scroll = sbClampScroll(SB.scroll + (SB.vel * dtm) / 16.67);
        SB.vel *= Math.pow(0.92, dtm / 16.67);
        if (Math.abs(SB.vel) < 0.05 || SB.scroll <= 0 || SB.scroll >= SB.max) SB.vel = 0;
      }
      const cx = _C.S / 2,
        TOP = SB.top,
        VH = _C.X - TOP;
      _C.a.save();
      /* ---------- page content (scrolls) ---------- */
      _C.a.fillStyle = "#ffffff";
      _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8);
      _C.a.save();
      _C.a.beginPath();
      _C.a.rect(0, TOP, _C.S, VH);
      _C.a.clip();
      const Y = (cy0) => TOP + cy0 - SB.scroll;
      /* DTB wordmark */
      const logoPx = 46,
        letters = [
          ["D", "#4285F4"],
          ["T", "#EA4335"],
          ["B", "#34A853"],
        ];
      _C.a.save();
      _C.a.font = "700 " + logoPx + "px " + SB_FONT;
      const lw = letters.map((l) => _C.a.measureText(l[0]).width),
        lsp = -1.5;
      const total = lw[0] + lw[1] + lw[2] + 2 * lsp;
      let lx = cx - total / 2;
      const lcy = Y(62);
      letters.forEach((l, i) => {
        const m = _C.a.measureText(l[0]);
        _C.a.textAlign = "left";
        _C.a.textBaseline = "alphabetic";
        _C.a.fillStyle = l[1];
        _C.a.fillText(l[0], lx, lcy + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
        lx += lw[i] + lsp;
      });
      _C.a.restore();
      SB.logo = { x: cx - total / 2, w: total, cy: 62 };
      /* search pill */
      const pw = 236,
        ph = 32,
        px0 = cx - pw / 2,
        pcy = 116,
        py0 = pcy - ph / 2;
      _C.a.save();
      _C.a.shadowColor = "rgba(32,33,36,0.22)";
      _C.a.shadowBlur = 5;
      _C.a.shadowOffsetY = 1.5;
      sbRR(px0, Y(py0), pw, ph, ph / 2);
      _C.a.fillStyle = "#ffffff";
      _C.a.fill();
      _C.a.restore();
      sbRR(px0, Y(py0), pw, ph, ph / 2);
      _C.a.strokeStyle = "#dfe1e5";
      _C.a.lineWidth = 1;
      _C.a.stroke();
      /* magnifier, optically centered: circle + handle bounding box centered on pill center */
      const mr = 4.2,
        mcx = px0 + 18,
        mcy = Y(pcy) - 1.2;
      _C.a.save();
      _C.a.strokeStyle = "#9aa0a6";
      _C.a.lineWidth = 1.5;
      _C.a.lineCap = "round";
      _C.a.beginPath();
      _C.a.arc(mcx, mcy, mr, 0, Math.PI * 2);
      _C.a.stroke();
      _C.a.beginPath();
      _C.a.moveTo(mcx + mr * 0.72, mcy + mr * 0.72);
      _C.a.lineTo(mcx + mr * 0.72 + 4.2, mcy + mr * 0.72 + 4.2);
      _C.a.stroke();
      _C.a.restore();
      sbT("stores", px0 + 34, Y(pcy) + 1.05, 13, "#202124", "left", "500");
      /* filter strip */
      const tabs = [
        ["All", true],
        ["Shops", false],
        ["Web", false],
      ];
      let tx = 18;
      const tcy = 154;
      SB.tabs = [];
      tabs.forEach((t) => {
        const wdt = sbT(t[0], tx, Y(tcy), 11.5, t[1] ? "#1a73e8" : "#3c4043", "left", t[1] ? "600" : "500");
        if (t[1]) {
          _C.a.fillStyle = "#1a73e8";
          _C.a.fillRect(tx, Y(tcy + 11), wdt, 2);
        }
        SB.tabs.push({ lab: t[0], x: tx, w: wdt });
        tx += wdt + 20;
      });
      _C.a.fillStyle = "#ebebeb";
      _C.a.fillRect(0, Y(168), _C.S, 1);
      sbT("About 5 results (0.04 s)", 18, Y(181), 10, "#4d5156", "left", "500");
      /* results */
      const RH = 88,
        R0 = 196;
      SB.rows = [];
      _C.w.storeRows = [];
      SB_RESULTS.forEach((r, i) => {
        const ry = R0 + i * RH,
          top = Y(ry);
        if (top + RH < TOP - 2 || top > _C.X + 2) {
          SB.rows.push(null);
          return;
        }
        const bcx = 30,
          bcy = top + 17,
          br = 11;
        _C.a.beginPath();
        _C.a.arc(bcx, bcy, br, 0, Math.PI * 2);
        _C.a.fillStyle = r.col;
        _C.a.fill();
        sbT(r.letter, bcx, bcy - 0.5, 12.5, "#ffffff", "center", "700");
        sbT(r.site, 48, top + 11.5, 11, "#202124", "left", "500");
        sbT(r.crumb, 48, top + 22.5, 9.75, "#3c4043", "left", "500");
        sbT(r.title, 18, top + 42, 14.5, "#1a0dab", "left", "500");
        sbT(r.snip[0], 18, top + 59.5, 11, "#3c4043", "left", "500");
        sbT(r.snip[1], 18, top + 73.5, 11, "#3c4043", "left", "500");
        _C.a.fillStyle = "#f1f3f4";
        _C.a.fillRect(18, top + RH - 0.5, _C.S - 36, 1);
        SB.rows.push({ id: r.id, y: ry });
        /* clipped hitbox: only the part visible inside the scroll viewport below the fixed chrome */
        const hy0 = Math.max(top, TOP),
          hy1 = Math.min(top + RH, _C.X);
        if (hy1 - hy0 > 6) _C.w.storeRows.push({ x: 0, y: hy0, w: _C.S, h: hy1 - hy0, id: r.id, soon: false, lab: r.lab });
      });
      /* footer */
      const fy = R0 + 5 * RH;
      _C.a.fillStyle = "#f8f9fa";
      _C.a.fillRect(0, Y(fy), _C.S, 400);
      _C.a.fillStyle = "#ebebeb";
      _C.a.fillRect(0, Y(fy), _C.S, 1);
      const fcy = fy + 34;
      /* footer group (DTB wordmark + 5 pagination dots) centered as one group on cx */
      const fw = sbW("DTB", 15, "700"),
        fgap = 12,
        dspan = 4 * 11,
        gW = fw + fgap + dspan,
        gx = cx - gW / 2 - 1.46;
      sbT("DTB", gx, Y(fcy), 15, "#9aa0a6", "left", "700");
      for (let k = 0; k < 5; k++) {
        const dxp = gx + fw + fgap + k * 11;
        _C.a.beginPath();
        _C.a.arc(dxp, Y(fcy), k === 0 ? 3.2 : 2.4, 0, Math.PI * 2);
        _C.a.fillStyle = k === 0 ? "#4285F4" : "#dadce0";
        _C.a.fill();
      }
      sbT("End of results", cx, Y(fy + 60), 10.5, "#4d5156", "center", "500");
      SB.contentH = fy + 86;
      SB.max = Math.max(0, SB.contentH - VH);
      if (SB.scroll > SB.max) SB.scroll = SB.max;
      _C.a.restore();
      /* scrollbar indicator */
      if (SB.max > 0) {
        const th = Math.max(22, (VH * VH) / SB.contentH),
          ty = TOP + (VH - th) * (SB.scroll / SB.max);
        sbRR(_C.S - 4.5, ty + 1, 3, th - 2, 1.5);
        _C.a.fillStyle = "rgba(95,99,104,0.45)";
        _C.a.fill();
      }
      /* ---------- fixed browser chrome ---------- */
      _C.a.fillStyle = "#f1f3f4";
      _C.a.fillRect(-4, -4, _C.S + 8, TOP + 4);
      _C.a.fillStyle = "#dadce0";
      _C.a.fillRect(0, TOP - 1, _C.S, 1);
      const abx = 8,
        aby = 7,
        abw = 238,
        abh = 24,
        abcy = aby + abh / 2;
      sbRR(abx, aby, abw, abh, abh / 2);
      _C.a.fillStyle = "#ffffff";
      _C.a.fill();
      /* padlock */
      const lkx = abx + 15;
      _C.a.save();
      _C.a.strokeStyle = "#5f6368";
      _C.a.lineWidth = 1.1;
      _C.a.beginPath();
      _C.a.arc(lkx, abcy - 1.6, 2.3, Math.PI, 0);
      _C.a.stroke();
      _C.a.fillStyle = "#5f6368";
      sbRR(lkx - 3.4, abcy - 1.6, 6.8, 5.2, 1);
      _C.a.fill();
      _C.a.restore();
      sbT("dtb.home/search?q=stores", lkx + 10, abcy, 11.5, "#202124", "left", "500");
      /* close button */
      const cb = { x: 254, y: 5, w: 28, h: 28 },
        ccx = cb.x + cb.w / 2,
        ccy = cb.y + cb.h / 2;
      const pr = !!(typeof _C.Zr !== "undefined" && _C.Zr && _C.Zr.key === "pcClose" && performance.now() - _C.Zr.t < 220);
      _C.a.beginPath();
      _C.a.arc(ccx, ccy, 12, 0, Math.PI * 2);
      _C.a.fillStyle = pr ? "#f6c9c5" : "#fce8e6";
      _C.a.fill();
      _C.a.save();
      _C.a.strokeStyle = "#d93025";
      _C.a.lineWidth = 1.8;
      _C.a.lineCap = "round";
      _C.a.beginPath();
      _C.a.moveTo(ccx - 4, ccy - 4);
      _C.a.lineTo(ccx + 4, ccy + 4);
      _C.a.moveTo(ccx + 4, ccy - 4);
      _C.a.lineTo(ccx - 4, ccy + 4);
      _C.a.stroke();
      _C.a.restore();
      const cf = { x: cb.x - 2, y: 0, w: cb.w + 6, h: TOP - 1, lab: "X" };
      _C.w.pcClose = cf;
      _C.w.back = cf;
      _C.w.playBack = cf;
      _C.a.restore();
    };
    function sbHit(r, t, e) {
      return r && t >= r.x && t <= r.x + r.w && e >= r.y && e <= r.y + r.h;
    }
    function sbActive() {
      return _C.L === "pcstores" && !_C.ee;
    }
    let sbDown = null;
    addEventListener(
      "pointerdown",
      (ev) => {
        if (_C.L === "pc") {
          const p = _C.lc(ev);
          if (
            _C.w.pcStores &&
            p.x >= _C.w.pcStores.x &&
            p.x <= _C.w.pcStores.x + _C.w.pcStores.w &&
            p.y >= _C.w.pcStores.y &&
            p.y <= _C.w.pcStores.y + _C.w.pcStores.h
          )
            SB.fromDesk = true;
        }
        if (_C.L === "pcstores" && _C.ee) {
          if (typeof _C.ad === "function" && !_C.Ae) {
            _C.ad();
            typeof _C.ft === "function" && _C.ft();
          }
        }
        if (_C.L !== "pcstores") return;
        SB.vel = 0;
        sbDown = {
          id: ev.pointerId,
          x: ev.clientX,
          y: ev.clientY,
          sy: _C.lc(ev).y,
          s0: SB.scroll,
          moved: false,
          ly: ev.clientY,
          lt: performance.now(),
          vy: 0,
        };
        ev.stopImmediatePropagation();
        ev.preventDefault();
      },
      true,
    );
    addEventListener(
      "pointermove",
      (ev) => {
        if (!sbDown || sbDown.id !== ev.pointerId || _C.L !== "pcstores") return;
        ev.stopImmediatePropagation();
        ev.preventDefault();
        if (_C.ee) return;
        const d = _C.lc(ev).y - sbDown.sy;
        if (Math.abs(ev.clientY - sbDown.y) > 6 || Math.abs(ev.clientX - sbDown.x) > 10) sbDown.moved = true;
        if (sbDown.moved && SB.max > 0) {
          SB.drag = true;
          SB.scroll = sbClampScroll(sbDown.s0 - d);
          const t = performance.now(),
            dtp = Math.max(1, t - sbDown.lt),
            k = _C.X / _C.It.getBoundingClientRect().height;
          const inst = ((-(ev.clientY - sbDown.ly) * k) / dtp) * 16.67;
          sbDown.vy = sbDown.vy * 0.4 + inst * 0.6;
          sbDown.ly = ev.clientY;
          sbDown.lt = t;
        }
      },
      true,
    );
    function sbRelease(ev, cancel) {
      if (!sbDown || sbDown.id !== ev.pointerId) {
        if (_C.L === "pcstores") ev.stopImmediatePropagation();
        return;
      }
      const dn = sbDown;
      sbDown = null;
      SB.drag = false;
      if (_C.L !== "pcstores") return;
      ev.stopImmediatePropagation();
      ev.preventDefault();
      if (cancel) return;
      if (dn.moved) {
        if (performance.now() - dn.lt < 80) SB.vel = Math.max(-40, Math.min(40, dn.vy));
        return;
      }
      if (_C.ee || Math.hypot(ev.clientX - dn.x, ev.clientY - dn.y) > 14) return;
      const p = _C.lc(ev);
      if ((_C.w.back && sbHit(_C.w.back, p.x, p.y)) || (_C.w.pcClose && sbHit(_C.w.pcClose, p.x, p.y))) {
        _C.Zr = { key: "pcClose", t: performance.now() };
        const l = _C.Le || "pc";
        SB.was = false;
        SB.scroll = 0;
        SB.vel = 0;
        _C.Le = null;
        _C.gl(l);
        _C.Xn();
        (_C.R.menu = _C.R.menu || []).push("pcstores>" + l);
        return;
      }
      if (p.y < SB.top) return;
      const n = (_C.w.storeRows || []).find((l) => sbHit(l, p.x, p.y));
      if (n && (n.id === "furn" || n.id === "pet" || n.id === "packs" || n.id === "row" || n.id === "homes")) {
        SB.was = false;
        SB.vel = 0;
        _C.uf = null;
        _C.Le = "pcstores";
        _C.dt += 1;
        _C.Cr("mouse", 0.9);
        (_C.R.v121snd = _C.R.v121snd || []).push("mouse:stores-row");
        const l = n.id === "packs" ? "cardshop" : n.id === "row" ? "rowsite" : n.id;
        _C.Wl("iris", l, { dir: "in", focus: n });
      }
    }
    addEventListener("pointerup", (ev) => sbRelease(ev, false), true);
    addEventListener("pointercancel", (ev) => sbRelease(ev, true), true);
    addEventListener(
      "wheel",
      (ev) => {
        if (_C.L !== "pcstores" || _C.ee) return;
        ev.preventDefault();
        SB.vel = 0;
        SB.scroll = sbClampScroll(SB.scroll + ev.deltaY * 0.3);
      },
      { passive: false, capture: true },
    );
    const _ftSB = _C.ft;
    _C.ft = function () {
      const r = _ftSB.apply(this, arguments);
      if (_C.L !== "pcstores" && !_C.ee) SB.was = false;
      return r;
    };
    try {
      window.__SB = SB;
    } catch (_) {}
    _C.Tk = function () {
      dtbWindow("DATA");
      const t = (typeof _C.qs === "function" && _C.qs()) || "";
      _C.G("MOVE-IN DATE", _C.S / 2, 50, 1.3, PALE, 1);
      _C.G(t || "\u2014", _C.S / 2, 66, 1.7, _C.Bn, 1);
      _C.G("LEVELS BEATEN", _C.S / 2, 94, 1.3, PALE, 1);
      _C.G("COMING SOON", _C.S / 2, 108, 1.3, CREAM, 1);
      _C.G("BALLS DROPPED", _C.S / 2, 132, 1.3, PALE, 1);
      _C.G("COMING SOON", _C.S / 2, 146, 1.3, CREAM, 1);
      _C.G("COLLECTED " + _C.up() + " / " + _C.Ka.length, _C.S / 2, 178, 1.5, GOLD, 1);
      _C.w.dataRows = [];
      _C.yp().forEach((e, n) => {
        const l = 200 + n * 32,
          o = 14,
          i = 260,
          c = 28,
          s = e.id !== "holo" && e.prog.n === e.prog.total;
        rowPlate(o, l, i, c);
        const f = e.name.toUpperCase().replace(/&/g, "AND"),
          u = e.id === "holo" ? String(e.prog.n) : e.prog.n + " / " + e.prog.total,
          d = 1.3;
        _C.an(f, o + 8, l + 10, f.length > 20 ? 1.1 : d, CREAM, 1);
        const uw = _C.wt(u, d);
        _C.an(u, o + i - 8 - uw, l + 10, d, s ? _C.i0 : CREAM, 1);
        _C.w.dataRows.push({ id: e.id, n: e.prog.n, total: e.prog.total, x: o, y: l, w: i, h: c });
      });
    };

    /* ---------- OTHER: black-and-green Matrix console (approved code-rendered exception) ---------- */
    const MTX_CHARS = "ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789Z:*+-<>=|#";
    let mtxCols = null;
    _C.Rk = function () {
      _C.a.fillStyle = "#000";
      _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8);
      const now = performance.now() / 1000,
        cw = 9,
        cols = Math.ceil(_C.S / cw);
      if (!mtxCols || mtxCols.length !== cols) {
        mtxCols = [];
        for (let i = 0; i < cols; i++)
          mtxCols.push({
            y: Math.random() * -_C.X,
            v: 28 + Math.random() * 50,
            len: 8 + Math.floor(Math.random() * 14),
            seed: Math.random() * 1000,
          });
      }
      _C.a.save();
      _C.a.font = "8px monospace";
      _C.a.textAlign = "center";
      _C.a.textBaseline = "top";
      for (let i = 0; i < cols; i++) {
        const c = mtxCols[i];
        const head = ((c.y + now * c.v) % (_C.X + c.len * 10)) - c.len * 10;
        for (let k = 0; k < c.len; k++) {
          const y = head - k * 10;
          if (y < -10 || y > _C.X) continue;
          const ch =
            MTX_CHARS[
              Math.floor(
                ((Math.sin(c.seed + k * 7.3 + Math.floor(now * 6 + k)) * 43758.5) % 1) * MTX_CHARS.length +
                  MTX_CHARS.length,
              ) % MTX_CHARS.length
            ];
          const al = k === 0 ? 0.55 : Math.max(0, 0.32 * (1 - k / c.len));
          _C.a.fillStyle = k === 0 ? "rgba(190,255,200," + al + ")" : "rgba(0,220,70," + al + ")";
          _C.a.fillText(ch, i * cw + cw / 2, y);
        }
      }
      _C.a.restore();
      _C.a.fillStyle = "rgba(0,0,0,0.55)";
      _C.a.fillRect(0, 0, _C.S, _C.X);
      const G_ = "rgb(60,255,110)",
        GD = "rgb(0,170,60)",
        GB = "rgb(170,255,190)";
      _C.a.save();
      _C.a.font = "8px monospace";
      /* console header */
      _C.a.fillStyle = GD;
      _C.a.textAlign = "left";
      _C.a.textBaseline = "top";
      _C.a.fillText("DTB OS v1.0 // tty1", 10, 8);
      _C.a.textAlign = "right";
      _C.a.fillText("[X]", _C.S - 12, 8);
      _C.w.back = _C.w.playBack = { x: _C.S - 36, y: 2, w: 34, h: 22, lab: "X" };
      _C.w.pcClose = { x: _C.S - 36, y: 2, w: 34, h: 22, lab: "X" };
      _C.a.strokeStyle = "rgba(0,200,70,0.6)";
      _C.a.lineWidth = 1;
      _C.a.beginPath();
      _C.a.moveTo(8, 22.5);
      _C.a.lineTo(_C.S - 8, 22.5);
      _C.a.stroke();
      _C.a.textAlign = "left";
      _C.a.fillStyle = G_;
      _C.a.fillText("guest@dtb:~$ other --list", 12, 32);
      _C.a.fillStyle = GD;
      _C.a.fillText("5 utilities found. select one:", 12, 46);
      _C.a.restore();
      _C.G("OTHER", _C.S / 2, 66, 2.4, G_, 1, "T");
      const t = [
        ["how", "HOW TO PLAY"],
        ["set", "SETTINGS"],
        ["dev", "DEV"],
        ["led", "DESIGNER"],
        ["data", "DATA"],
      ];
      _C.w.otherRows = [];
      t.forEach((e, n) => {
        const l = 92 + n * 44,
          o = 24,
          i = 240,
          c = 38;
        _C.a.fillStyle = "rgba(0,20,6,0.85)";
        _C.a.fillRect(o, l, i, c);
        _C.a.strokeStyle = "rgba(0,230,80,0.85)";
        _C.a.lineWidth = 1;
        _C.a.strokeRect(o + 0.5, l + 0.5, i - 1, c - 1);
        _C.a.save();
        _C.a.font = "9px monospace";
        _C.a.textAlign = "left";
        _C.a.textBaseline = "middle";
        _C.a.fillStyle = GD;
        _C.a.fillText("[" + (n + 1) + "]", o + 8, l + c / 2 + 1);
        _C.a.fillStyle = G_;
        _C.a.fillText(">", o + 30, l + c / 2 + 1);
        _C.a.restore();
        _C.G(e[1], _C.S / 2 + 12, l + 16, 1.7, GB, 1, "T", i - 50);
        _C.w.otherRows.push({ x: o, y: l, w: i, h: c, id: e[0], lab: e[1] });
      });
      _C.a.save();
      _C.a.font = "9px monospace";
      _C.a.textAlign = "left";
      _C.a.textBaseline = "top";
      _C.a.fillStyle = G_;
      const blink = Math.floor(performance.now() / 500) % 2 === 0;
      _C.a.fillText("guest@dtb:~$ _".replace("_", blink ? "_" : " "), 12, 318);
      _C.a.fillStyle = GD;
      _C.a.fillText("tap [X] or BACK to return to desktop", 12, 470);
      _C.a.restore();
      /* scanlines */
      _C.a.fillStyle = "rgba(0,0,0,0.18)";
      for (let y = 0; y < _C.X; y += 3) _C.a.fillRect(0, y, _C.S, 1);
    };

    /* ---------- CARD SETS (#14) ---------- */
    const DTBSET = { view: "overview", set: 0, popup: null, card: null };
    function setsData() {
      return _C.x1.map((s, i) => {
        const cards = s.cards.map((id) => {
          const c = _C.Kr(id) || {};
          const cc = _C.v122CardCounts(id);
          return {
            id,
            name: c.name || "",
            r: c.r | 0,
            number: c.number || String(id).padStart(3, "0"),
            n: cc.n,
            h: cc.h,
            total: cc.total,
            owned: cc.total > 0,
          };
        });
        const owned = cards.filter((c) => c.owned).length;
        return { id: s.id, name: s.name, idx: i + 1, cards, owned, total: cards.length, done: owned === cards.length };
      });
    }
    function progBar(x, y, w_, h_, frac, done) {
      dImg(DTB.track, x, y, w_, h_);
      frac = Math.max(0, Math.min(1, frac));
      if (frac <= 0) return;
      const fill = done ? DTB.fill_green : DTB.fill_orange;
      if (!ok(fill)) return;
      const inset = 1.5;
      _C.a.save();
      _C.a.beginPath();
      _C.a.rect(x, y, inset + (w_ - 2 * inset) * frac + (frac >= 1 ? inset : 0), h_);
      _C.a.clip();
      _C.M2(fill, x, y, w_, h_);
      _C.a.restore();
    }
    /* shared card pool: A2() draws the card front from Ag (same source as binder, trader, inspection) */
    function poolCard(id, holo, x, y, w_, h_, al) {
      _C.a.save();
      if (al != null && al < 1) _C.a.globalAlpha = al;
      _C.A2(x, y, w_, h_, id, !!holo);
      if (holo) {
        _C.a.save();
        _C.a.translate(x + w_ / 2, y + h_ / 2);
        _C.k1(w_, h_);
        _C.a.restore();
      }
      _C.a.restore();
    }
    function fitText(txt, maxW, size, font) {
      let s = size;
      while (s > 0.45 && _C.wt(txt, s, font) > maxW) s -= 0.05;
      return s;
    }
    function wrapName(name, maxW, size) {
      const words = String(name).toUpperCase().split(" ");
      if (_C.wt(name.toUpperCase(), size, "T") <= maxW) return [name.toUpperCase()];
      const lines = [];
      let cur = "";
      for (const wd of words) {
        const t = cur ? cur + " " + wd : wd;
        if (_C.wt(t, size, "T") <= maxW || !cur) cur = t;
        else {
          lines.push(cur);
          cur = wd;
        }
      }
      if (cur) lines.push(cur);
      return lines.slice(0, 2);
    }
    /* the bitmap pixel font never renders below 8px, so long labels are shrunk by a canvas scale instead */
    function fitDraw(txt, x, y, size, color, maxW, font, align) {
      txt = String(txt);
      font = font || "T";
      const w0 = _C.wt(txt, size, font);
      const sc = maxW && w0 > maxW ? maxW / w0 : 1;
      _C.a.save();
      _C.a.translate(x, y);
      _C.a.scale(sc, sc);
      if (align === "L") _C.an(txt, 0, 0, size, color, 1, font);
      else _C.G(txt, 0, 0, size, color, 1, font);
      _C.a.restore();
      return w0 * sc;
    }
    function popupPanel(px, py, pw, ph) {
      _C.a.fillStyle = "rgba(0,0,0,0.62)";
      _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8);
      dImg(DTB.popup, px, py, pw, ph);
      const cb = { x: px + pw - 22, y: py - 6, w: 24, h: 24, lab: "X", act: "closePopup" };
      dImg(DTB.x, cb.x, cb.y, 20, 20);
      return cb;
    }
    function star(cx, cy, r) {
      _C.a.beginPath();
      for (let i = 0; i < 10; i++) {
        const rr = i % 2 ? r * 0.45 : r,
          ang = -Math.PI / 2 + (i * Math.PI) / 5;
        const x = cx + Math.cos(ang) * rr,
          y = cy + Math.sin(ang) * rr;
        i ? _C.a.lineTo(x, y) : _C.a.moveTo(x, y);
      }
      _C.a.closePath();
      _C.a.fill();
    }
    /* ---------- Card Sets restyled to the OG v2 mockup: VISION CRT bezel + smooth rounded navy UI ---------- */
    const CSM = { x: 6, y: 13.2, w: 276, h: 485.5 };
    const CSS_ = { x: CSM.x + 12.1, y: CSM.y + 12.1 };
    CSS_.w = CSM.w - 12.1 - 11.3;
    CSS_.h = CSM.h - 12.1 - 16.4;
    CSS_.r = CSS_.x + CSS_.w;
    CSS_.b = CSS_.y + CSS_.h;
    const CS_TB = 20.5;
    const F_PX = "'Press Start 2P', monospace",
      F_SK = "'Silkscreen', monospace";
    function rr(x, y, w_, h_, r) {
      r = Math.min(r, w_ / 2, h_ / 2);
      _C.a.beginPath();
      if (_C.a.roundRect) _C.a.roundRect(x, y, w_, h_, r);
      else {
        _C.a.moveTo(x + r, y);
        _C.a.arcTo(x + w_, y, x + w_, y + h_, r);
        _C.a.arcTo(x + w_, y + h_, x, y + h_, r);
        _C.a.arcTo(x, y + h_, x, y, r);
        _C.a.arcTo(x, y, x + w_, y, r);
        _C.a.closePath();
      }
    }
    function rrFill(x, y, w_, h_, r, style) {
      rr(x, y, w_, h_, r);
      _C.a.fillStyle = style;
      _C.a.fill();
    }
    function rrStroke(x, y, w_, h_, r, style, lw) {
      rr(x + lw / 2, y + lw / 2, w_ - lw, h_ - lw, Math.max(0.5, r - lw / 2));
      _C.a.strokeStyle = style;
      _C.a.lineWidth = lw;
      _C.a.stroke();
    }
    function vGrad(x, y, h_, stops) {
      const g = _C.a.createLinearGradient(0, y, 0, y + h_);
      for (const [o, c] of stops) g.addColorStop(o, c);
      return g;
    }
    function csFont(px, fam, bold) {
      _C.a.font = (bold ? "700 " : "") + px.toFixed(2) + "px " + (fam || F_SK);
    }
    function csW(txt, px, fam, bold) {
      _C.a.save();
      csFont(px, fam, bold);
      const w_ = _C.a.measureText(String(txt)).width;
      _C.a.restore();
      return w_;
    }
    function csT(txt, x, y, px, color, align, fam, bold, shadow, maxW) {
      txt = String(txt);
      fam = fam || F_SK;
      _C.a.save();
      if (maxW) {
        let w_ = csW(txt, px, fam, bold);
        if (w_ > maxW) px = (px * maxW) / w_;
      }
      csFont(px, fam, bold);
      _C.a.textAlign = align || "left";
      _C.a.textBaseline = "middle";
      if (shadow) {
        _C.a.fillStyle = "rgba(0,0,0,0.85)";
        _C.a.fillText(txt, x + shadow, y + shadow);
      }
      _C.a.fillStyle = color;
      _C.a.fillText(txt, x, y);
      _C.a.restore();
      return csW(txt, px, fam, bold);
    }
    function csImg(im, sx, sy, sw, sh, x, y, w_, h_) {
      if (!ok(im)) return;
      const s = _C.a.imageSmoothingEnabled;
      _C.a.imageSmoothingEnabled = true;
      _C.a.imageSmoothingQuality = "high";
      _C.a.drawImage(im, sx, sy, sw, sh, x, y, w_, h_);
      _C.a.imageSmoothingEnabled = s;
    }
    function csScreenPath() {
      const { x, y, w, h } = { x: CSS_.x, y: CSS_.y, w: CSS_.w, h: CSS_.h };
      const rt = 7,
        rb = 11;
      _C.a.beginPath();
      _C.a.moveTo(x + rt, y);
      _C.a.lineTo(x + w - rt, y);
      _C.a.quadraticCurveTo(x + w, y, x + w, y + rt);
      _C.a.lineTo(x + w, y + h - rb);
      _C.a.quadraticCurveTo(x + w, y + h, x + w - rb, y + h);
      _C.a.lineTo(x + rb, y + h);
      _C.a.quadraticCurveTo(x, y + h, x, y + h - rb);
      _C.a.lineTo(x, y + rt);
      _C.a.quadraticCurveTo(x, y, x + rt, y);
      _C.a.closePath();
    }
    function csMonitor(appTitle) {
      /* stage */
      const bg = _C.a.createRadialGradient(_C.S / 2, 0, 10, _C.S / 2, _C.X * 0.55, _C.X * 0.8);
      bg.addColorStop(0, "#3a2a1e");
      bg.addColorStop(0.6, "#221710");
      bg.addColorStop(1, "#150e09");
      _C.a.fillStyle = bg;
      _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8);
      /* bezel */
      _C.a.save();
      _C.a.shadowColor = "rgba(0,0,0,0.6)";
      _C.a.shadowBlur = 8;
      _C.a.shadowOffsetY = 5;
      rrFill(CSM.x, CSM.y, CSM.w, CSM.h, 12.5, "#6d644e");
      _C.a.restore();
      rrFill(
        CSM.x,
        CSM.y,
        CSM.w,
        CSM.h - 3.5,
        12.5,
        vGrad(CSM.x, CSM.y, CSM.h, [
          [0, "#cfc3a6"],
          [0.55, "#b3a789"],
          [1, "#9a8f74"],
        ]),
      );
      _C.a.save();
      rr(CSM.x + 1, CSM.y + 0.8, CSM.w - 2, 3, 2);
      _C.a.clip();
      _C.a.fillStyle = "rgba(239,230,207,0.7)";
      _C.a.fillRect(CSM.x, CSM.y, CSM.w, 1.4);
      _C.a.restore();
      /* screen with dark rim */
      _C.a.save();
      csScreenPath();
      _C.a.fillStyle = "#0d1230";
      _C.a.fill();
      _C.a.clip();
      const sg = _C.a.createRadialGradient(
        CSS_.x + CSS_.w / 2,
        CSS_.y + CS_TB + CSS_.h * 0.15,
        10,
        CSS_.x + CSS_.w / 2,
        CSS_.y + CSS_.h * 0.55,
        CSS_.h * 0.75,
      );
      sg.addColorStop(0, "#1b245c");
      sg.addColorStop(0.55, "#111742");
      sg.addColorStop(1, "#0b0f2c");
      _C.a.fillStyle = sg;
      _C.a.fillRect(CSS_.x, CSS_.y, CSS_.w, CSS_.h);
      /* title bar */
      _C.a.fillStyle = vGrad(0, CSS_.y, CS_TB, [
        [0, "#4b5fd0"],
        [0.6, "#2d3a9a"],
        [1, "#232e80"],
      ]);
      _C.a.fillRect(CSS_.x, CSS_.y, CSS_.w, CS_TB);
      _C.a.fillStyle = "#0a0d24";
      _C.a.fillRect(CSS_.x, CSS_.y + CS_TB - 1.4, CSS_.w, 1.4);
      csImg(DTB.window, 30, 25, 40, 44, CSS_.x + 6, CSS_.y + 3.6, 9.6, 10.6);
      csT("DTB OS", CSS_.x + 19, CSS_.y + CS_TB / 2 - 0.4, 5.8, "#8ff0ff", "left", F_PX, false, 1);
      const vw = csW("v1.0", 3.9, F_PX) + 4.5;
      const vpx = CSS_.x + 19 + csW("DTB OS", 5.8, F_PX) + 4;
      rrFill(vpx, CSS_.y + CS_TB / 2 - 4.2, vw, 8, 1.5, "#c9d2ff");
      csT("v1.0", vpx + vw / 2, CSS_.y + CS_TB / 2 - 0.2, 3.9, "#1b2358", "center", F_PX);
      const xw = 12,
        xh = 11,
        xx = CSS_.r - 6 - xw,
        xy = CSS_.y + (CS_TB - 1.4 - xh) / 2;
      csImg(DTB.window, 655, 22, 43, 40, xx, xy, xw, xh);
      _C.w.back = _C.w.playBack = { x: xx - 3, y: CSS_.y, w: xw + 8, h: CS_TB + 2, lab: "X" };
      _C.w.pcClose = { x: xx - 3, y: CSS_.y, w: xw + 8, h: CS_TB + 2, lab: "X" };
      if (appTitle)
        csT(
          appTitle,
          xx - 6,
          CSS_.y + CS_TB / 2 - 0.4,
          6.2,
          "#c9d2ff",
          "right",
          F_SK,
          false,
          0,
          xx - 6 - (vpx + vw + 6),
        );
      _C.a.restore();
      _C.a.save();
      csScreenPath();
      _C.a.strokeStyle = "#2a2620";
      _C.a.lineWidth = 3;
      _C.a.stroke();
      _C.a.restore();
      /* chin */
      const cy = CSS_.b + 3 + (CSM.y + CSM.h - 3.5 - CSS_.b - 3) / 2 + 0.5;
      csT("VISION", CSM.x + 13, cy, 3.8, "#5d5646", "left", F_PX);
      _C.a.save();
      _C.a.shadowColor = "#5fdc7a";
      _C.a.shadowBlur = 3;
      _C.a.fillStyle = "#5fdc7a";
      _C.a.beginPath();
      _C.a.arc(CSM.x + CSM.w - 15, cy, 2, 0, Math.PI * 2);
      _C.a.fill();
      _C.a.restore();
    }
    function csScanlines() {
      perfLayer("csScan|" + [CSS_.x, CSS_.y, CSS_.w, CSS_.h, CSS_.b].join(","), (g) => {
        const x = CSS_.x,
          y0 = CSS_.y,
          w = CSS_.w,
          h = CSS_.h,
          rt = 7,
          rb = 11;
        g.beginPath();
        g.moveTo(x + rt, y0);
        g.lineTo(x + w - rt, y0);
        g.quadraticCurveTo(x + w, y0, x + w, y0 + rt);
        g.lineTo(x + w, y0 + h - rb);
        g.quadraticCurveTo(x + w, y0 + h, x + w - rb, y0 + h);
        g.lineTo(x + rb, y0 + h);
        g.quadraticCurveTo(x, y0 + h, x, y0 + h - rb);
        g.lineTo(x, y0 + rt);
        g.quadraticCurveTo(x, y0, x + rt, y0);
        g.closePath();
        g.clip();
        for (let y = CSS_.y; y < CSS_.b; y += 1.5) {
          g.fillStyle = "rgba(0,0,0,0.045)";
          g.fillRect(CSS_.x, y + 0.75, CSS_.w, 0.6);
        }
      });
    }
    function csBar(x, y, w_, h_, frac, done) {
      rrFill(x, y, w_, h_, h_ / 2, "#070a1c");
      rrStroke(x, y, w_, h_, h_ / 2, "#05060f", 1);
      frac = Math.max(0, Math.min(1, frac));
      if (frac <= 0) return;
      const ins = 1,
        fw = Math.max(h_ - 2 * ins, (w_ - 2 * ins) * frac);
      const g = done
        ? vGrad(0, y, h_, [
            [0, "#9af5a8"],
            [0.55, "#4ccf6a"],
            [1, "#2c9e49"],
          ])
        : vGrad(0, y, h_, [
            [0, "#ffe58a"],
            [0.55, "#f2b632"],
            [1, "#d8931c"],
          ]);
      rrFill(x + ins, y + ins, fw, h_ - 2 * ins, (h_ - 2 * ins) / 2, g);
    }
    function csInfoBtn(x, y, d, act, hits) {
      _C.a.save();
      _C.a.fillStyle = "#070a1c";
      _C.a.beginPath();
      _C.a.arc(x + d / 2, y + d / 2 + 1, d / 2, 0, Math.PI * 2);
      _C.a.fill();
      _C.a.restore();
      _C.a.fillStyle = "#1a2160";
      _C.a.beginPath();
      _C.a.arc(x + d / 2, y + d / 2, d / 2, 0, Math.PI * 2);
      _C.a.fill();
      _C.a.strokeStyle = "#4a5bb5";
      _C.a.lineWidth = 1;
      _C.a.beginPath();
      _C.a.arc(x + d / 2, y + d / 2, d / 2 - 0.5, 0, Math.PI * 2);
      _C.a.stroke();
      csT("i", x + d / 2, y + d / 2 + 0.3, d * 0.42, "#c9d2ff", "center", F_PX);
      hits.push({ x: x - 3, y: y - 3, w: d + 6, h: d + 6, lab: "i", act });
    }
    function csCard(id, holo, x, y, w_, h_, r, missing) {
      _C.a.save();
      rr(x, y, w_, h_, r);
      _C.a.clip();
      if (missing) _C.a.filter = "grayscale(1) brightness(0.30)";
      poolCard(id, holo && !missing, x, y, w_, h_);
      _C.a.filter = "none";
      _C.a.restore();
      if (missing) {
        _C.a.save();
        _C.a.setLineDash([2.2, 1.8]);
        rrStroke(x, y, w_, h_, r, "#5d69a8", 1.4);
        _C.a.restore();
        csT("?", x + w_ / 2, y + h_ / 2, Math.max(8, w_ * 0.24), "#7f8ac8", "center", F_PX, false, 1);
      } else rrStroke(x, y, w_, h_, r, "#efe6c8", Math.max(1, w_ * 0.035));
    }
    function csWrap(txt, maxW, px, fam, bold) {
      txt = String(txt).toUpperCase();
      if (csW(txt, px, fam, bold) <= maxW) return [txt];
      const words = txt.split(" ");
      const lines = [];
      let cur = "";
      for (const wd of words) {
        const t = cur ? cur + " " + wd : wd;
        if (csW(t, px, fam, bold) <= maxW || !cur) cur = t;
        else {
          lines.push(cur);
          cur = wd;
        }
      }
      if (cur) lines.push(cur);
      return lines.slice(0, 2);
    }
    function csModal(px, py, pw, ph, hits) {
      _C.a.fillStyle = "rgba(4,6,18,0.78)";
      _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8);
      _C.a.save();
      _C.a.shadowColor = "rgba(0,0,0,0.55)";
      _C.a.shadowBlur = 12;
      _C.a.shadowOffsetY = 4;
      rrFill(px, py, pw, ph, 7, "#070a1c");
      _C.a.restore();
      rrFill(
        px,
        py,
        pw,
        ph,
        7,
        vGrad(px, py, ph, [
          [0, "#222c70"],
          [1, "#161d4c"],
        ]),
      );
      rrStroke(px, py, pw, ph, 7, "#6a7bd0", 1.5);
      const cw = 14,
        cx = px + pw - cw + 5,
        cy = py - 5;
      rrFill(
        cx,
        cy,
        cw,
        cw,
        3,
        vGrad(cx, cy, cw, [
          [0, "#ff7a6a"],
          [1, "#d8403a"],
        ]),
      );
      rrStroke(cx, cy, cw, cw, 3, "#5a1410", 1);
      csT("X", cx + cw / 2, cy + cw / 2 + 0.3, 5.5, "#ffffff", "center", F_PX);
      return { x: cx - 3, y: cy - 3, w: cw + 6, h: cw + 6, lab: "X", act: "closePopup" };
    }
    function dtbPopup(sets) {
      const hits = _C.w.dtbHits;
      if (DTBSET.popup === "card") {
        const c = _C.Kr(DTBSET.card) || {},
          cc = _C.v122CardCounts(DTBSET.card);
        const set = sets.find((s) => s.cards.some((k) => k.id === DTBSET.card)) || sets[0];
        const pw = 224,
          ph = 150,
          px = (CSS_.x + CSS_.r) / 2 - pw / 2,
          py = (CSS_.y + CSS_.b) / 2 - ph / 2;
        hits.push({ x: -4, y: -4, w: _C.S + 8, h: _C.X + 8, act: "closePopup", outside: true });
        hits.push(csModal(px, py, pw, ph, hits));
        const owned = cc.total > 0;
        const iw = 74,
          ih = 111,
          ix = px + 11,
          iy = py + 19;
        csCard(c.id != null ? c.id : DTBSET.card, cc.h > 0 && cc.n === 0, ix, iy, iw, ih, 3.5, !owned);
        const tx = ix + iw + 10,
          tmax = px + pw - 10 - tx;
        let y = py + 22;
        csT(
          "#" + (c.number || "") + "  -  " + set.name.toUpperCase(),
          tx,
          y,
          4.6,
          "#8f9ad6",
          "left",
          F_SK,
          false,
          0,
          tmax,
        );
        y += 13;
        csT(String(c.name || "").toUpperCase(), tx, y, 6, "#ffe08a", "left", F_PX, false, 1, tmax);
        y += 14;
        const rn = _C.Gs[c.r | 0] || "",
          rc = _C.v2[rn] || CREAM;
        const rw = csT(rn, tx, y, 5.4, rc, "left", F_PX);
        _C.a.fillStyle = rc;
        for (let k = 0; k < (c.r | 0) + 1; k++) star(tx + rw + 6 + k * 7.5, y, 3.2);
        y += 14;
        const kv = (k, v, col) => {
          csT(k, tx, y, 4.8, "#8f9ad6", "left", F_SK);
          y += 8.5;
          csT(v, tx, y, 7, col || "#ffffff", "left", F_SK, true, 0, tmax);
          y += 12.5;
        };
        kv("STATUS", owned ? "COLLECTED" : "MISSING", owned ? "#5fdc7a" : "#e66e6e");
        kv(
          "COPIES OWNED",
          String(cc.total) + (cc.total > 1 ? " (+" + (cc.total - 1) + " EXTRA)" : ""),
          cc.total > 1 ? "#ff8a7a" : "#ffffff",
        );
        kv("HOLOS", cc.h > 0 ? "YES x" + cc.h : "NONE", cc.h > 0 ? "#dcb4ff" : "#ffffff");
        csT(
          "ALSO IN YOUR PHYSICAL ALBUM IN THE ROOM,",
          px + pw / 2,
          py + ph - 17,
          4.8,
          "#bfe6c9",
          "center",
          F_SK,
          false,
          0,
          pw - 16,
        );
        csT("WHICH STAYS UNCHANGED.", px + pw / 2, py + ph - 9, 4.8, "#bfe6c9", "center", F_SK);
      } else if (DTBSET.popup === "setInfo" || DTBSET.popup === "albumInfo") {
        const pw = 206,
          ph = DTBSET.popup === "setInfo" ? 200 : 176,
          px = (CSS_.x + CSS_.r) / 2 - pw / 2,
          py = (CSS_.y + CSS_.b) / 2 - ph / 2;
        hits.push({ x: -4, y: -4, w: _C.S + 8, h: _C.X + 8, act: "closePopup", outside: true });
        hits.push(csModal(px, py, pw, ph, hits));
        const cxm = px + pw / 2;
        let y = py + 18;
        if (DTBSET.popup === "setInfo") {
          const s = sets[DTBSET.set] || sets[0];
          csT("SET " + s.idx + " OF " + sets.length, cxm, y, 4.6, "#8f9ad6", "center", F_SK);
          y += 13;
          csT(s.name.toUpperCase(), cxm, y, 6.2, "#ffe08a", "center", F_PX, false, 1, pw - 24);
          y += 15;
          const c2 = s.owned + " / " + s.total,
            c2w = csW(c2, 4.9, F_PX);
          csBar(px + 14, y - 3.4, pw - 28 - c2w - 6, 6.8, s.owned / s.total, s.done);
          csT(c2, px + pw - 14, y, 4.9, "#ffffff", "right", F_PX);
          y += 13;
          const sect = (label, h_) => {
            rrFill(px + 12, y, pw - 24, h_, 4.5, "#0f1438");
            rrStroke(px + 12, y, pw - 24, h_, 4.5, "#2c3678", 1);
            csT(label, px + 19, y + 8, 4.4, "#8f9ad6", "left", F_SK);
          };
          const rar = [];
          for (let r = 0; r < 4; r++) {
            const all = s.cards.filter((c) => c.r === r);
            if (all.length) rar.push([_C.Gs[r], all.filter((c) => c.owned).length + "/" + all.length]);
          }
          const rows = Math.ceil(rar.length / 3),
            sh = 14 + rows * 13;
          sect("CARDS BY RARITY", sh);
          rar.forEach(([nm, v], k) => {
            const t = nm + " " + v,
              cw_ = csW(t, 5.4, F_SK, true) + 8;
            const cxx = px + 19 + (k % 3) * 56,
              cyy = y + 14 + Math.floor(k / 3) * 13;
            rrFill(cxx, cyy, Math.min(cw_, 54), 10.5, 2.5, "#1a2160");
            rrStroke(cxx, cyy, Math.min(cw_, 54), 10.5, 2.5, "#3a4690", 0.7);
            csT(t, cxx + Math.min(cw_, 54) / 2, cyy + 5.4, 5.4, _C.v2[nm] || "#ffffff", "center", F_SK, true);
          });
          y += sh + 6;
          sect("YOUR COPIES", 26);
          const dup = s.cards.reduce((q, c) => q + Math.max(0, c.total - 1), 0),
            hol = s.cards.reduce((q, c) => q + c.h, 0);
          csT("DUPLICATES x" + dup, px + 19, y + 19, 5.4, "#ffffff", "left", F_SK, true);
          csT("HOLO CARDS x" + hol, px + 80, y + 19, 5.4, "#ffffff", "left", F_SK, true);
        } else {
          const tot = sets.reduce((s, x) => s + x.total, 0),
            own = sets.reduce((s, x) => s + x.owned, 0),
            done = sets.filter((s) => s.done).length;
          csT("SEASON 1 ALBUM", cxm, y, 6.4, "#ffe08a", "center", F_PX, false, 1);
          y += 16;
          csT(own + " / " + tot + " CARDS COLLECTED", cxm, y, 6, "#ffffff", "center", F_SK, true);
          y += 11;
          csT(done + " / " + sets.length + " SETS COMPLETE", cxm, y, 6, "#ffffff", "center", F_SK, true);
          y += 14;
          sets.forEach((s) => {
            csT(s.name.toUpperCase(), px + 18, y, 5.6, "#8f9ad6", "left", F_SK);
            const t = s.owned + "/" + s.total;
            csT(t, px + pw - 18, y, 5.6, s.done ? "#8ff0a8" : "#ffffff", "right", F_SK, true);
            y += 10;
          });
        }
        csT("PHYSICAL ALBUM IN THE ROOM", cxm, py + ph - 17, 4.8, "#bfe6c9", "center", F_SK);
        csT("STAYS UNCHANGED.", cxm, py + ph - 9, 4.8, "#bfe6c9", "center", F_SK);
      }
    }

    let dtbDown = null;
    addEventListener(
      "pointerdown",
      (ev) => {
        if (_C.L === "pcsets" && _C.ee) perfSkip();
        if (_C.L !== "pcsets" || _C.ee) return;
        dtbDown = { id: ev.pointerId, x: ev.clientX, y: ev.clientY };
        ev.stopImmediatePropagation();
        ev.preventDefault();
      },
      true,
    );
    addEventListener(
      "pointerup",
      (ev) => {
        if (_C.L !== "pcsets") {
          dtbDown = null;
          return;
        }
        ev.stopImmediatePropagation();
        ev.preventDefault();
        if (_C.ee || !dtbDown || dtbDown.id !== ev.pointerId) {
          dtbDown = null;
          return;
        }
        const moved = Math.hypot(ev.clientX - dtbDown.x, ev.clientY - dtbDown.y);
        dtbDown = null;
        if (moved > 14) return;
        const p = _C.lc(ev);
        try {
          dtbSetsTap(p.x, p.y);
        } catch (err) {
          console.error("dtb tap", err);
        }
        typeof _C.ft === "function" && _C.ft();
      },
      true,
    );
    addEventListener(
      "pointercancel",
      () => {
        dtbDown = null;
      },
      true,
    );
    /* hook draw + tap dispatch */
    const _ft = _C.ft;
    _C.ft = function () {
      const r = _ft.apply(this, arguments);
      if (_C.L === "pcsets") {
        try {
          perfScreen("pcsets", dtbSetsDraw);
        } catch (err) {
          console.error("dtb sets", err);
        }
      }
      return r;
    };

    /* ==== v127 WIP: BANK app, NET placeholder, DATA folded into OTHER ==== */

    /* ==== v127 WIP: full-screen 3-screen CARD SETS flow (approved refs 070719e6 / 96180425 / dc71f6e5) ==== */
    const FS = Object.assign(DTBSET, { inspect: null, flipT: 0, flipped: false, holo: false });
    function fsBg() {
      const g = _C.a.createRadialGradient(_C.S / 2, _C.X * 0.38, 10, _C.S / 2, _C.X * 0.5, _C.X * 0.72);
      g.addColorStop(0, "#16204f");
      g.addColorStop(0.55, "#0e163c");
      g.addColorStop(1, "#070b24");
      _C.a.fillStyle = g;
      _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8);
    }
    try {
      window.__perfAg = _C.Ag;
    } catch (_) {}
    /* ==== v127 perf: whole-screen frame cache for static PC app screens ==== */
    const PERF_SCREEN = { key: null, canvas: null, tick: 0, builds: 0, hits: 0, map: new Map(), pending: new Set() };
    function perfPressedSig() {
      try {
        if (_C.Zr && performance.now() - _C.Zr.t < 240) return "p:" + _C.Zr.key + ":" + _C.Zr.t;
      } catch (_) {}
      return "";
    }
    function perfScreenKey(name) {
      const parts = [name, _C.S, _C.X, _C.It.width, _C.It.height, perfPressedSig()];
      try {
        if (typeof _C.ml !== "undefined") parts.push("ml" + _C.ml);
      } catch (_) {}
      if (name === "pcsets") {
        const f = FS;
        parts.push(f.view, f.set, f.inspect, f.popup, f.card, f.flipped, f.holo, f.flipT);
        try {
          const sets = setsData();
          parts.push(
            sets
              .map(
                (s) =>
                  s.owned +
                  "/" +
                  s.total +
                  ":" +
                  s.cards.map((c) => (c.owned ? 1 : 0) + "" + (c.h > 0 ? "h" : "") + "" + c.n).join(""),
              )
              .join(","),
          );
        } catch (_) {}
        try {
          const arr = window.__perfCards || [];
          let n = 0;
          for (const im of arr) if (im.complete && im.naturalWidth) n++;
          parts.push("cimg" + n + "/" + arr.length);
        } catch (_) {}
      } else if (name === "pcbank") {
        const B6 = window.__DTB6.bank();
        parts.push(B6.view, B6.scroll);
        try {
          parts.push(_C.vn(_C.ht));
        } catch (_) {}
      } else if (name === "pcnet") {
        parts.push(Math.floor(performance.now() / 600) % 2);
      }
      return parts.join("|");
    }
    function perfScreen(name, draw) {
      PERF_SCREEN.tick++;
      const key = perfScreenKey(name);
      const ent = PERF_SCREEN.map.get(key);
      if (ent && !window.__perfNoScreenCache && ent.bmp && ent.wpx === _C.It.width && ent.hpx === _C.It.height) {
        _C.a.save();
        _C.a.setTransform(1, 0, 0, 1, 0, 0);
        _C.a.drawImage(ent.bmp, 0, 0);
        _C.a.restore();
        Object.assign(_C.w, ent.w);
        PERF_SCREEN.hits++;
        return;
      }
      _C.a.save();
      _C.a.setTransform(_C.It.width / _C.S, 0, 0, _C.It.width / _C.S, 0, 0);
      draw();
      _C.a.restore();
      PERF_SCREEN.builds++;
      if (window.__perfNoScreenCache || ent || PERF_SCREEN.pending.has(key) || typeof createImageBitmap !== "function")
        return;
      /* capture asynchronously so the GPU readback never blocks the frame that opened the screen */
      const wsnap = Object.assign({}, _C.w);
      const wpx = _C.It.width,
        hpx = _C.It.height;
      PERF_SCREEN.pending.add(key);
      const store = (bmp) => {
        PERF_SCREEN.pending.delete(key);
        if (PERF_SCREEN.map.size > 12) {
          const k0 = PERF_SCREEN.map.keys().next().value;
          const e0 = PERF_SCREEN.map.get(k0);
          try {
            e0.bmp && e0.bmp.close && e0.bmp.close();
          } catch (_) {}
          PERF_SCREEN.map.delete(k0);
        }
        PERF_SCREEN.map.set(key, { bmp, w: wsnap, wpx, hpx });
      };
      const later = (fn) =>
        window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 250 }) : setTimeout(fn, 60);
      const capture = () => {
        /* v127 startup-lag fix: never force a GPU readback while a transition (ee) is running; retry shortly after */
        let busy = false;
        try {
          busy = typeof _C.ee !== "undefined" && !!_C.ee;
        } catch (_) {}
        if (busy) {
          setTimeout(() => later(capture), 150);
          return;
        }
        try {
          createImageBitmap(_C.It).then(store, () => PERF_SCREEN.pending.delete(key));
        } catch (_) {
          PERF_SCREEN.pending.delete(key);
        }
      };
      later(capture);
    }
    /* ==== v127 perf: cached offscreen layers (scanlines, shadows, glows) ==== */
    const PERF_CACHE = new Map();
    function perfK() {
      return _C.It.width / _C.S;
    }
    function perfLayer(key, paint, rect) {
      const k = perfK();
      key = key + "|" + _C.S + "x" + _C.X + "@" + k;
      let c = PERF_CACHE.get(key);
      if (!c) {
        const rx = rect ? Math.max(0, Math.floor(rect[0] * k) - 2) : 0,
          ry = rect ? Math.max(0, Math.floor(rect[1] * k) - 2) : 0;
        const rx1 = rect ? Math.min(_C.It.width, Math.ceil((rect[0] + rect[2]) * k) + 2) : _C.It.width,
          ry1 = rect ? Math.min(_C.It.height, Math.ceil((rect[1] + rect[3]) * k) + 2) : _C.It.height;
        c = document.createElement("canvas");
        c.width = Math.max(1, rx1 - rx);
        c.height = Math.max(1, ry1 - ry);
        c._ox = rx;
        c._oy = ry;
        const g = c.getContext("2d");
        g.setTransform(k, 0, 0, k, -rx, -ry);
        paint(g);
        if (PERF_CACHE.size > 240) PERF_CACHE.clear();
        PERF_CACHE.set(key, c);
      }
      _C.a.save();
      _C.a.setTransform(1, 0, 0, 1, 0, 0);
      _C.a.drawImage(c, c._ox, c._oy);
      _C.a.restore();
    }
    function bkChamOn(g, x, y, w_, h_, c) {
      c = Math.min(c, w_ / 2, h_ / 2);
      g.beginPath();
      g.moveTo(x + c, y);
      g.lineTo(x + w_ - c, y);
      g.lineTo(x + w_, y + c);
      g.lineTo(x + w_, y + h_ - c);
      g.lineTo(x + w_ - c, y + h_);
      g.lineTo(x + c, y + h_);
      g.lineTo(x, y + h_ - c);
      g.lineTo(x, y + c);
      g.closePath();
    }
    function perfShadow(kind, x, y, w_, h_, r, blur, offY, color) {
      const m = _C.a.getTransform(),
        k = perfK(),
        ga = _C.a.globalAlpha;
      const key = ["sh", kind, x, y, w_, h_, r, blur, offY, color, ga, m.a, m.b, m.c, m.d, m.e, m.f]
        .map((v) => (typeof v === "number" ? Math.round(v * 1000) / 1000 : v))
        .join(",");
      const path = (g) => {
        if (kind === "cham") bkChamOn(g, x, y, w_, h_, r);
        else {
          g.beginPath();
          if (g.roundRect) g.roundRect(x, y, w_, h_, r);
          else g.rect(x, y, w_, h_);
        }
      };
      const pts = [
        [x, y],
        [x + w_, y],
        [x, y + h_],
        [x + w_, y + h_],
      ].map(([px, py]) => [(m.a * px + m.c * py + m.e) / k, (m.b * px + m.d * py + m.f) / k]);
      const pad = blur * 2 + Math.abs(offY) + 4;
      const xs = pts.map((p) => p[0]),
        ys = pts.map((p) => p[1]);
      const x0 = Math.min(...xs),
        y0 = Math.min(...ys);
      const rect = [x0 - pad, y0 - pad, Math.max(...xs) - x0 + 2 * pad, Math.max(...ys) - y0 + 2 * pad];
      perfLayer(
        key,
        (g) => {
          g.setTransform(m.a, m.b, m.c, m.d, m.e, m.f);
          g.globalAlpha = ga;
          g.shadowColor = color;
          g.shadowBlur = blur;
          g.shadowOffsetY = offY;
          path(g);
          g.fillStyle = "#000";
          g.fill();
          g.shadowColor = "rgba(0,0,0,0)";
          g.shadowBlur = 0;
          g.shadowOffsetY = 0;
          g.globalCompositeOperation = "destination-out";
          path(g);
          g.fillStyle = "#000";
          g.fill();
        },
        rect,
      );
    }
    function perfGlowText(txt, x, y, px, color, blur, glow) {
      txt = String(txt);
      const w_ = csW(txt, px, F_PX);
      const key = ["glow", txt, x, y, px, color, blur, glow, _C.a.globalAlpha].join(",");
      const half = w_ / 2 + blur * 2 + 6;
      perfLayer(
        key,
        (g) => {
          g.globalAlpha = _C.a.globalAlpha;
          g.font = px.toFixed(2) + "px " + F_PX;
          g.textAlign = "center";
          g.textBaseline = "middle";
          g.shadowColor = glow;
          g.shadowBlur = blur;
          g.fillStyle = color;
          g.fillText(txt, x, y);
        },
        [x - half, y - px - blur * 2 - 6, half * 2, px * 2 + blur * 4 + 12],
      );
    }
    const PERF_MISS = new Map();
    function perfMissKey(id, w_, h_) {
      return id + "|" + Math.round(w_ * 100) + "|" + Math.round(h_ * 100) + "|" + perfK();
    }
    function perfBlitMissing(id, x, y, w_, h_) {
      const c = PERF_MISS.get(perfMissKey(id, w_, h_));
      if (!c) return false;
      _C.a.drawImage(c, x, y, w_, h_);
      return true;
    }
    function perfCaptureMissing(id, x, y, w_, h_) {
      try {
        const img = _C.S2(id, false);
        if (!img) return;
        const m = _C.a.getTransform();
        if (m.b || m.c || Math.abs(m.a - m.d) > 1e-6) return; /* only axis-aligned, uniformly scaled */
        const x0 = m.a * x + m.e,
          y0 = m.d * y + m.f,
          x1 = m.a * (x + w_) + m.e,
          y1 = m.d * (y + h_) + m.f;
        const sx = Math.round(Math.min(x0, x1)),
          sy = Math.round(Math.min(y0, y1));
        const sw = Math.round(Math.abs(x1 - x0)),
          sh = Math.round(Math.abs(y1 - y0));
        if (sw < 2 || sh < 2) return;
        const c = document.createElement("canvas");
        c.width = sw;
        c.height = sh;
        const g = c.getContext("2d");
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.drawImage(_C.It, sx, sy, sw, sh, 0, 0, sw, sh);
        if (PERF_MISS.size > 120) PERF_MISS.clear();
        PERF_MISS.set(perfMissKey(id, w_, h_), c);
      } catch (_) {}
    }
    function perfMissingCard(id, x, y, w_, h_) {
      const k = perfK();
      const key = id + "|" + Math.round(w_ * 100) + "|" + Math.round(h_ * 100) + "|" + k;
      let c = PERF_MISS.get(key);
      const img = _C.S2(id, false);
      if (!c && img) {
        c = document.createElement("canvas");
        c.width = Math.max(1, Math.round(w_ * k));
        c.height = Math.max(1, Math.round(h_ * k));
        const g = c.getContext("2d");
        g.imageSmoothingEnabled = true;
        g.imageSmoothingQuality = "high";
        g.filter = "brightness(0.62) saturate(0.55)";
        g.drawImage(img, 0, 0, img.width, img.height, 0, 0, c.width, c.height);
        g.filter = "none";
        g.fillStyle = "rgba(6,10,34,0.18)";
        g.fillRect(0, 0, c.width, c.height);
        if (PERF_MISS.size > 120) PERF_MISS.clear();
        PERF_MISS.set(key, c);
      }
      if (c) {
        const s = _C.a.imageSmoothingEnabled,
          q = _C.a.imageSmoothingQuality;
        _C.a.imageSmoothingEnabled = true;
        _C.a.imageSmoothingQuality = "high";
        _C.a.drawImage(c, x, y, w_, h_);
        _C.a.imageSmoothingEnabled = s;
        _C.a.imageSmoothingQuality = q;
        return true;
      }
      return false;
    }
    function fsScan() {
      perfLayer("fsScan", (g) => {
        for (let y = 0; y < _C.X; y += 1.5) {
          g.fillStyle = "rgba(0,0,0,0.06)";
          g.fillRect(0, y + 0.75, _C.S, 0.6);
        }
      });
    }
    function fsHeaderBar() {
      _C.a.fillStyle = "rgba(3,6,22,0.55)";
      _C.a.fillRect(0, 0, _C.S, 31);
      _C.a.fillStyle = "#02040f";
      _C.a.fillRect(0, 31, _C.S, 1.4);
    }
    function fsSetClose() {
      /* red [X] top-right, returns to the DTB OS desktop */
      const xw = 17,
        xh = 16,
        xx = _C.S - 9 - xw,
        xy = 8;
      const pr = pressed("pcClose");
      rrFill(xx, xy + 1, xw, xh, 3, "#4a0e0a");
      rrFill(
        xx,
        xy,
        xw,
        xh,
        3,
        pr
          ? vGrad(xx, xy, xh, [
              [0, "#ff6a58"],
              [1, "#c8302a"],
            ])
          : vGrad(xx, xy, xh, [
              [0, "#f25a48"],
              [1, "#c42c26"],
            ]),
      );
      rrStroke(xx, xy, xw, xh, 3, "#5a120e", 1);
      _C.a.save();
      _C.a.strokeStyle = "#ffffff";
      _C.a.lineWidth = 2;
      _C.a.lineCap = "round";
      const cx = xx + xw / 2,
        cy = xy + xh / 2,
        r = 3.8;
      _C.a.beginPath();
      _C.a.moveTo(cx - r, cy - r);
      _C.a.lineTo(cx + r, cy + r);
      _C.a.moveTo(cx + r, cy - r);
      _C.a.lineTo(cx - r, cy + r);
      _C.a.stroke();
      _C.a.restore();
      _C.w.back = _C.w.playBack = { x: xx - 3, y: xy - 4, w: xw + 7, h: xh + 8, lab: "X" };
      _C.w.pcClose = { x: xx - 3, y: xy - 4, w: xw + 7, h: xh + 8, lab: "X" };
      return xx;
    }
    function fsBack(hits, act) {
      csT("< BACK", 9, 16.5, 6.2, "#f4f1e6", "left", F_PX, false, 1);
      hits.push({ x: 3, y: 4, w: 50, h: 25, lab: "BACK", act });
    }
    function fsCheck(cx, cy, r) {
      _C.a.save();
      _C.a.shadowColor = "rgba(0,0,0,0.5)";
      _C.a.shadowBlur = 2;
      _C.a.shadowOffsetY = 1;
      _C.a.fillStyle = "#2fbf55";
      _C.a.beginPath();
      _C.a.arc(cx, cy, r, 0, Math.PI * 2);
      _C.a.fill();
      _C.a.restore();
      const g = _C.a.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.1, cx, cy, r);
      g.addColorStop(0, "#6fe084");
      g.addColorStop(1, "#2aa84c");
      _C.a.fillStyle = g;
      _C.a.beginPath();
      _C.a.arc(cx, cy, r, 0, Math.PI * 2);
      _C.a.fill();
      _C.a.strokeStyle = "#d9f7df";
      _C.a.lineWidth = Math.max(0.6, r * 0.1);
      _C.a.beginPath();
      _C.a.arc(cx, cy, r - 0.4, 0, Math.PI * 2);
      _C.a.stroke();
      _C.a.strokeStyle = "#ffffff";
      _C.a.lineWidth = Math.max(1.2, r * 0.24);
      _C.a.lineCap = "round";
      _C.a.lineJoin = "round";
      _C.a.beginPath();
      _C.a.moveTo(cx - r * 0.45, cy + r * 0.02);
      _C.a.lineTo(cx - r * 0.12, cy + r * 0.36);
      _C.a.lineTo(cx + r * 0.48, cy - r * 0.34);
      _C.a.stroke();
    }
    function fsBar(x, y, w_, h_, frac, done) {
      rrFill(x, y, w_, h_, h_ / 2, "#05081a");
      rrStroke(x, y, w_, h_, h_ / 2, "#1b234f", 0.7);
      frac = Math.max(0, Math.min(1, frac));
      if (frac <= 0) return;
      const ins = 1,
        fw = Math.max(h_ - 2 * ins, (w_ - 2 * ins) * frac);
      const g = done
        ? vGrad(0, y, h_, [
            [0, "#8ff0a0"],
            [0.5, "#45cf66"],
            [1, "#279a45"],
          ])
        : vGrad(0, y, h_, [
            [0, "#ffd36a"],
            [0.5, "#f5ad2e"],
            [1, "#e08a16"],
          ]);
      rrFill(x + ins, y + ins, fw, h_ - 2 * ins, (h_ - 2 * ins) / 2, g);
      _C.a.save();
      rr(x + ins, y + ins, fw, (h_ - 2 * ins) * 0.45, (h_ - 2 * ins) / 2);
      _C.a.clip();
      _C.a.fillStyle = "rgba(255,255,255,0.28)";
      _C.a.fillRect(x, y, w_, h_);
      _C.a.restore();
    }
    /* ==== v127 WIP: Card Sets crisp thumbnails (cached stepped-halving downscale + subtle unsharp mask) ==== */
    const CS_THUMB_CACHE = new Map();
    const CS_THUMB_MAX = 80;
    const CS_SHARPEN_K = 0.32; /* gentle 3x3 unsharp: center 1+4k, 4-neighbours -k */
    window.__csThumb = { builds: 0, hits: 0, steps: 0, lastMs: 0, cache: CS_THUMB_CACHE };
    function csCrispThumb(id, im, tw, th) {
      const key = id + "@" + tw + "x" + th;
      let c = CS_THUMB_CACHE.get(key);
      if (c) {
        CS_THUMB_CACHE.delete(key);
        CS_THUMB_CACHE.set(key, c);
        window.__csThumb.hits++;
        return c;
      }
      const t0 = performance.now();
      let src = im,
        sw = im.naturalWidth || im.width,
        sh = im.naturalHeight || im.height;
      /* stepped halving while the current source is still more than 1.8x the target */
      while (sw > tw * 1.8 && sh > th * 1.8) {
        const nw = Math.max(tw, Math.round(sw / 2)),
          nh = Math.max(th, Math.round(sh / 2));
        if (nw >= sw) break;
        const t = document.createElement("canvas");
        t.width = nw;
        t.height = nh;
        const tg = t.getContext("2d");
        tg.imageSmoothingEnabled = true;
        tg.imageSmoothingQuality = "high";
        tg.drawImage(src, 0, 0, sw, sh, 0, 0, nw, nh);
        src = t;
        sw = nw;
        sh = nh;
        window.__csThumb.steps++;
      }
      c = document.createElement("canvas");
      c.width = tw;
      c.height = th;
      const g = c.getContext("2d", { willReadFrequently: true });
      g.imageSmoothingEnabled = true;
      g.imageSmoothingQuality = "high";
      g.drawImage(src, 0, 0, sw, sh, 0, 0, tw, th);
      /* subtle unsharp mask on RGB only; alpha untouched so transparent rounded corners stay clean */
      try {
        const img = g.getImageData(0, 0, tw, th),
          d = img.data;
        const o = new Uint8ClampedArray(d);
        const k = CS_SHARPEN_K,
          ctr = 1 + 4 * k;
        for (let y = 1; y < th - 1; y++) {
          for (let x = 1; x < tw - 1; x++) {
            const i = (y * tw + x) * 4;
            if (o[i + 3] === 0) continue;
            const l = i - 4,
              r = i + 4,
              u = i - tw * 4,
              dn = i + tw * 4;
            if (o[l + 3] === 0 || o[r + 3] === 0 || o[u + 3] === 0 || o[dn + 3] === 0)
              continue; /* skip edge pixels next to transparency: no halos */
            for (let ch = 0; ch < 3; ch++)
              d[i + ch] = ctr * o[i + ch] - k * (o[l + ch] + o[r + ch] + o[u + ch] + o[dn + ch]);
          }
        }
        g.putImageData(img, 0, 0);
      } catch (_) {}
      while (CS_THUMB_CACHE.size >= CS_THUMB_MAX) CS_THUMB_CACHE.delete(CS_THUMB_CACHE.keys().next().value);
      CS_THUMB_CACHE.set(key, c);
      window.__csThumb.builds++;
      window.__csThumb.lastMs = performance.now() - t0;
      return c;
    }
    /* returns true if the crisp thumbnail (and holo overlay, same as poolCard) was drawn; false -> caller falls back to poolCard */
    function csDrawCrisp(id, holo, x, y, w_, h_) {
      try {
        const im = _C.S2(id, false);
        if (!im) return false;
        const m = _C.a.getTransform(),
          k = perfK();
        const sc = Math.hypot(m.a, m.b) / k; /* extra scale from any local transform (normally 1) */
        const tw = Math.max(1, Math.round(w_ * k * sc)),
          th = Math.max(1, Math.round(h_ * k * sc));
        const c = csCrispThumb(id, im, tw, th);
        const s = _C.a.imageSmoothingEnabled,
          q = _C.a.imageSmoothingQuality;
        _C.a.imageSmoothingEnabled = true;
        _C.a.imageSmoothingQuality = "high";
        _C.a.drawImage(c, x, y, w_, h_);
        _C.a.imageSmoothingEnabled = s;
        _C.a.imageSmoothingQuality = q;
        if (holo && typeof _C.V122HB !== "undefined" && _C.V122HB.complete && _C.V122HB.naturalWidth) _C.M2(_C.V122HB, x, y, w_, h_);
        return true;
      } catch (_) {
        return false;
      }
    }
    /* card from the shared pool with cream frame; missing = darkened + desaturated art with MISSING pill */
    function fsCard(id, holo, x, y, w_, h_, r, missing, crisp) {
      _C.a.save();
      rr(x, y, w_, h_, r);
      _C.a.clip();
      if (missing) _C.a.filter = "brightness(0.62) saturate(0.55)";
      if (!(crisp && csDrawCrisp(id, holo && !missing, x, y, w_, h_))) poolCard(id, holo && !missing, x, y, w_, h_);
      _C.a.filter = "none";
      if (missing) {
        _C.a.fillStyle = "rgba(6,10,34,0.18)";
        _C.a.fillRect(x, y, w_, h_);
      }
      _C.a.restore();
      rrStroke(x, y, w_, h_, r, missing ? "#b9b29a" : "#efe6c8", Math.max(1.2, w_ * 0.04));
      if (missing) {
        const pw = w_ * 0.86,
          ph = Math.max(9, h_ * 0.15),
          px = x + (w_ - pw) / 2,
          py = y + h_ * 0.56 - ph / 2;
        rrFill(px, py + 0.8, pw, ph, 2, "rgba(0,0,0,0.55)");
        rrFill(px, py, pw, ph, 2, "rgba(9,14,40,0.92)");
        rrStroke(px, py, pw, ph, 2, "rgba(120,132,200,0.55)", 0.6);
        csT("MISSING", px + pw / 2, py + ph / 2 + 0.4, ph * 0.56, "#f4f1e6", "center", F_PX, false, 0.6, pw - 4);
      }
    }
    function fsOverview(sets) {
      fsBg();
      const hits = (_C.w.dtbHits = []);
      fsHeaderBar();
      csT("CARD SETS", 12, 16.5, 8.4, "#f6c453", "left", F_PX, false, 1.2);
      const xx = fsSetClose();
      csInfoBtn(xx - 8 - 16, 8, 16, "albumInfo", hits);
      const L0 = 14,
        R0 = _C.S - 14;
      const tot = sets.reduce((s, x) => s + x.total, 0),
        own = sets.reduce((s, x) => s + x.owned, 0);
      const cnt = own + " / " + tot,
        cw_ = csW(cnt, 6.4, F_PX);
      fsBar(L0, 44, R0 - L0 - cw_ - 9, 8, tot ? own / tot : 0, own === tot);
      csT(cnt, R0, 48.2, 6.4, "#ffffff", "right", F_PX, false, 0.8);
      /* borderless 2 + 2 + 1 layout */
      const rows = [
        [0, 66, 206],
        [1, 212, 352],
        [2, 358, 508],
      ];
      sets.forEach((s, i) => {
        const row = Math.min(2, Math.floor(i / 2)),
          col = i % 2;
        const [, y0, y1] = rows[row];
        const lone = i === sets.length - 1 && sets.length % 2 === 1;
        const ccx = lone ? _C.S / 2 : col === 0 ? _C.S * 0.265 : _C.S * 0.735;
        const zone = y1 - y0;
        const cht = zone * 0.66,
          cwd = (cht * 2) / 3;
        const cy = y0 + 4 + cht / 2;
        const cA = s.cards[1] || s.cards[0],
          cB = s.cards[0];
        _C.a.save();
        _C.a.translate(ccx - cwd * 0.13, cy + 1.5);
        _C.a.rotate(-0.13);
        _C.a.shadowColor = "rgba(0,0,0,0.55)";
        _C.a.shadowBlur = 4;
        _C.a.shadowOffsetY = 2;
        fsCard(cA.id, false, -cwd / 2, -cht / 2, cwd, cht, 3, false, true);
        _C.a.restore();
        _C.a.save();
        _C.a.translate(ccx + cwd * 0.13, cy);
        _C.a.rotate(0.09);
        _C.a.shadowColor = "rgba(0,0,0,0.55)";
        _C.a.shadowBlur = 4;
        _C.a.shadowOffsetY = 2;
        fsCard(cB.id, false, -cwd / 2, -cht / 2, cwd, cht, 3, false, true);
        _C.a.restore();
        if (s.done) fsCheck(ccx + cwd * 0.13 + cwd * 0.47, cy - cht / 2 + 1.5, 6.6);
        csT(s.name.toUpperCase(), ccx, y0 + zone * 0.8, 6.2, "#ffffff", "center", F_PX, false, 1, _C.S / 2 - 16);
        const c2 = s.owned + "/" + s.total,
          c2w = csW(c2, 6, F_PX);
        const bw = 78,
          by = y0 + zone * 0.93;
        const bx = ccx - (bw + 7 + c2w) / 2;
        fsBar(bx, by - 3.6, bw, 7.2, s.owned / s.total, s.done);
        csT(c2, bx + bw + 7, by, 6, s.done ? "#8ff0a8" : "#ffffff", "left", F_PX);
        hits.push({ x: ccx - _C.S / 4, y: y0 - 2, w: _C.S / 2, h: zone + 2, act: "openSet", i, lab: s.name });
      });
      fsScan();
    }
    function fsDetail(sets) {
      const s = sets[FS.set] || sets[0];
      fsBg();
      const hits = (_C.w.dtbHits = []);
      fsHeaderBar();
      fsBack(hits, "backOverview");
      const xx = fsSetClose();
      const ib = 16;
      csInfoBtn(xx - 8 - ib, 8, ib, "setInfo", hits);
      csT(s.name.toUpperCase(), _C.S / 2, 16.5, 8, "#f6c453", "center", F_PX, false, 1.2, xx - 8 - ib - 62);
      const L0 = 14,
        R0 = _C.S - 14;
      const c2 = s.owned + " / " + s.total,
        c2w = csW(c2, 6.4, F_PX);
      fsBar(L0, 44, R0 - L0 - c2w - 9, 8, s.owned / s.total, s.done);
      csT(c2, R0, 48.2, 6.4, s.done ? "#8ff0a8" : "#ffffff", "right", F_PX, false, 0.8);
      /* 3-column grid */
      const cols = 3,
        nrows = Math.ceil(s.cards.length / cols);
      const gy0 = 62,
        footTop = 470;
      const gapx = 14,
        gapy = 9,
        nameH = 11;
      let cht = (footTop - gy0 - (nrows - 1) * gapy) / nrows - nameH;
      let cwd = (cht * 2) / 3;
      const maxW = (_C.S - 36 - (cols - 1) * gapx) / cols;
      if (cwd > maxW) {
        cwd = maxW;
        cht = (cwd * 3) / 2;
      }
      const rowh = cht + nameH + gapy;
      const gridH = nrows * (cht + nameH) + (nrows - 1) * gapy;
      const y0 = gy0 + Math.max(0, (footTop - gy0 - gridH) / 2);
      s.cards.forEach((c, i) => {
        const col = i % cols,
          row = Math.floor(i / cols);
        const inRow = Math.min(cols, s.cards.length - row * cols);
        const rowW = inRow * cwd + (inRow - 1) * gapx;
        const x = (_C.S - rowW) / 2 + col * (cwd + gapx),
          y = y0 + row * rowh;
        _C.a.save();
        _C.a.shadowColor = "rgba(0,0,0,0.55)";
        _C.a.shadowBlur = 4;
        _C.a.shadowOffsetY = 2;
        fsCard(c.id, c.h > 0 && c.n === 0, x, y, cwd, cht, 3.4, !c.owned, true);
        _C.a.restore();
        if (c.owned) {
          fsCheck(x + cwd - 1, y + 1, 6.2);
          if (c.h > 0) {
            const pw = 19,
              ph = 9,
              px = x - 4,
              py = y - 4;
            const g = _C.a.createLinearGradient(px, 0, px + pw, 0);
            g.addColorStop(0, "#ffd1f3");
            g.addColorStop(0.5, "#c8f7ff");
            g.addColorStop(1, "#fff3b0");
            rrFill(px, py, pw, ph, ph / 2, g);
            rrStroke(px, py, pw, ph, ph / 2, "#ffffff", 1);
            csT("HOLO", px + pw / 2, py + ph / 2 + 0.3, 3.4, "#1a1030", "center", F_PX);
          }
          hits.push({ x: x - 4, y: y - 4, w: cwd + 8, h: cht + nameH + 4, act: "card", id: c.id, lab: c.name });
        }
        csT(
          String(c.name || "").toUpperCase(),
          x + cwd / 2,
          y + cht + 6.5,
          5.2,
          c.owned ? "#ffffff" : "#9aa3c8",
          "center",
          F_PX,
          false,
          0.8,
          cwd + gapx - 2,
        );
      });
      /* bottom status strip */
      _C.a.fillStyle = "#02040f";
      _C.a.fillRect(0, footTop, _C.S, 1.2);
      const left = s.total - s.owned;
      const msg =
        left > 0 ? left + (left === 1 ? " CARD LEFT TO COMPLETE SET" : " CARDS LEFT TO COMPLETE SET") : "SET COMPLETE!";
      const mw = csW(msg, 6.2, F_PX);
      const tx = _C.S / 2 - (mw + 18) / 2;
      /* trophy */
      _C.a.save();
      _C.a.translate(tx + 6, footTop + 21);
      _C.a.fillStyle = left > 0 ? "#f0b93a" : "#5fdc7a";
      _C.a.beginPath();
      _C.a.moveTo(-4.5, -6);
      _C.a.lineTo(4.5, -6);
      _C.a.lineTo(3.6, 0.5);
      _C.a.quadraticCurveTo(0, 3.5, -3.6, 0.5);
      _C.a.closePath();
      _C.a.fill();
      _C.a.lineWidth = 1.1;
      _C.a.strokeStyle = _C.a.fillStyle;
      _C.a.beginPath();
      _C.a.arc(-5, -3.2, 2.2, Math.PI * 0.5, Math.PI * 1.5);
      _C.a.stroke();
      _C.a.beginPath();
      _C.a.arc(5, -3.2, 2.2, -Math.PI * 0.5, Math.PI * 0.5);
      _C.a.stroke();
      _C.a.fillRect(-1, 2, 2, 3);
      _C.a.fillRect(-3.6, 5, 7.2, 1.8);
      _C.a.restore();
      csT(msg, tx + 18, footTop + 21.5, 6.2, left > 0 ? "#f6c453" : "#5fdc7a", "left", F_PX, false, 1);
      fsScan();
    }
    function fsOwnedInSet(s) {
      return s.cards.filter((c) => c.owned);
    }
    function fsInspect(sets) {
      const s = sets[FS.set] || sets[0];
      const owned = fsOwnedInSet(s);
      let k = owned.findIndex((c) => c.id === FS.inspect);
      if (k < 0) {
        FS.view = "detail";
        return fsDetail(sets);
      }
      const c = owned[k];
      const def = _C.Kr(c.id) || {};
      fsBg();
      const hits = (_C.w.dtbHits = []);
      fsHeaderBar();
      fsBack(hits, "backDetail");
      fsSetClose();
      csT(s.name.toUpperCase(), _C.S / 2, 16.5, 8, "#f6c453", "center", F_PX, false, 1.2, _C.S - 130);
      /* hero card (scaled up into the space freed by removing Flip / Holo) */
      const cht = 262,
        cwd = (cht * 2) / 3,
        cx = _C.S / 2,
        cy = 48 + cht / 2;
      const spot = _C.a.createRadialGradient(cx, cy, 10, cx, cy, 160);
      spot.addColorStop(0, "rgba(255,214,140,0.30)");
      spot.addColorStop(0.45, "rgba(255,190,110,0.10)");
      spot.addColorStop(1, "rgba(255,190,110,0)");
      _C.a.fillStyle = spot;
      _C.a.fillRect(cx - 170, cy - 170, 340, 340);
      const x = cx - cwd / 2,
        y = cy - cht / 2;
      _C.a.save();
      _C.a.translate(cx, cy);
      _C.a.shadowColor = "rgba(0,0,0,0.6)";
      _C.a.shadowBlur = 8;
      _C.a.shadowOffsetY = 3;
      fsCard(c.id, c.h > 0 && c.n === 0, -cwd / 2, -cht / 2, cwd, cht, 5, false);
      _C.a.restore();
      fsCheck(x + cwd - 2, y + 2, 10.5);
      /* arrows cycle owned cards */
      if (owned.length > 1) {
        csT("\u2039", 17, cy, 24, "#f4f1e6", "center", F_SK, true, 1.2);
        csT("\u203a", _C.S - 17, cy, 24, "#f4f1e6", "center", F_SK, true, 1.2);
        hits.push({ x: 0, y: cy - 34, w: 36, h: 68, act: "prevCard", lab: "<" });
        hits.push({ x: _C.S - 36, y: cy - 34, w: 36, h: 68, act: "nextCard", lab: ">" });
      }
      /* collector info panel */
      const px = 12,
        py = 326,
        pw = _C.S - 24,
        ph = _C.X - py - 14;
      _C.a.save();
      _C.a.shadowColor = "rgba(0,0,0,0.5)";
      _C.a.shadowBlur = 6;
      _C.a.shadowOffsetY = 2;
      rrFill(px, py, pw, ph, 7, "#060a22");
      _C.a.restore();
      rrFill(
        px,
        py,
        pw,
        ph,
        7,
        vGrad(px, py, ph, [
          [0, "#0d1438"],
          [1, "#080d2a"],
        ]),
      );
      rrStroke(px, py, pw, ph, 7, "#2b3678", 1.4);
      const idx = s.cards.findIndex((q) => q.id === c.id) + 1;
      const num = "#" + String(idx).padStart(2, "0") + " / " + String(s.total).padStart(2, "0");
      const nw = csW(num, 7.2, F_PX);
      csT(num, px + pw - 14, py + 24, 7.2, "#ffffff", "right", F_PX, false, 0.8);
      /* card title: one uniform color for the whole name */
      csT(
        String(def.name || c.name || "").toUpperCase(),
        px + 14,
        py + 24,
        8.6,
        "#f4f1e6",
        "left",
        F_PX,
        false,
        1,
        pw - 40 - nw,
      );
      _C.a.strokeStyle = "rgba(70,84,160,0.55)";
      _C.a.lineWidth = 0.8;
      _C.a.beginPath();
      _C.a.moveTo(px + 10, py + 44);
      _C.a.lineTo(px + pw - 10, py + 44);
      _C.a.stroke();
      const flavTop = py + ph - 40;
      _C.a.strokeStyle = "rgba(70,84,160,0.55)";
      _C.a.lineWidth = 0.8;
      _C.a.beginPath();
      _C.a.moveTo(px + 10, flavTop);
      _C.a.lineTo(px + pw - 10, flavTop);
      _C.a.stroke();
      const rn = _C.Gs[def.r | 0] || "";
      /* QUALITY: card state quality if present, else PERFECT (best of Perfect / Worn / Damaged) */
      let qual = c.quality || def.quality || "";
      if (!qual) {
        try {
          const e = _C.hn.find((q) => q && q.id === c.id && q.quality);
          if (e) qual = e.quality;
        } catch (_) {}
      }
      qual = String(qual || "PERFECT").toUpperCase();
      /* 2x2 grid: slot 1 RARITY, slot 2 OWNED, slot 3 QUALITY, slot 4 VALUE */
      const labels = ["RARITY:", "OWNED:", "QUALITY:", "VALUE:"];
      const vals = [rn, "x" + c.total, qual, _C.De + "0"]; /* VALUE hardcoded to ₩0 for now */
      const vcols = [
        _C.v2[rn] || "#ffffff",
        "#ffffff",
        qual === "PERFECT" ? "#5fdc7a" : qual === "WORN" ? "#f6c453" : "#ff9a8a",
        "#f6c453",
      ];
      const gridTop = py + 44,
        gridBot = flavTop;
      const rowH = (gridBot - gridTop) / 2;
      _C.a.strokeStyle = "rgba(70,84,160,0.35)";
      _C.a.beginPath();
      _C.a.moveTo(px + pw / 2, gridTop + 10);
      _C.a.lineTo(px + pw / 2, gridBot - 10);
      _C.a.stroke();
      for (let q = 0; q < 4; q++) {
        const qx = px + (pw * ((q % 2) + 0.5)) / 2;
        const ry = gridTop + rowH * Math.floor(q / 2);
        csT(labels[q], qx, ry + rowH * 0.36, 5.6, "#c9d0f0", "center", F_PX, false, 0.6, pw / 2 - 16);
        csT(vals[q], qx, ry + rowH * 0.7, 9.2, vcols[q], "center", F_PX, false, 1, pw / 2 - 16);
      }
      const flav = String(def.flavor || "").trim();
      const line = flav
        ? flav
        : s.name.toUpperCase() + "  -  CARD " + String(def.number || c.number || idx).padStart(3, "0");
      csT(line, px + pw / 2, flavTop + 20, 6.4, "#e6e9fb", "center", F_SK, false, 0, pw - 20);
      fsScan();
    }
    function dtbSetsOverview(sets) {
      fsOverview(sets);
    }
    function dtbSetsDetail(sets) {
      fsDetail(sets);
    }
    function dtbSetsDraw() {
      const sets = setsData();
      if (FS.view === "inspect") fsInspect(sets);
      else if (FS.view === "detail") fsDetail(sets);
      else fsOverview(sets);
      if (FS.popup) dtbPopup(sets);
      window.__DTB.last = {
        view: FS.view,
        set: FS.set,
        popup: FS.popup,
        inspect: FS.inspect,
        flipped: FS.flipped,
        holo: FS.holo,
        hits: (_C.w.dtbHits || []).map((h) => ({ ...h })),
        close: _C.w.pcClose,
      };
    }
    function dtbSetsTap(t, e) {
      const hits = _C.w.dtbHits || [];
      if (!FS.popup && hit(_C.w.pcClose, t, e)) {
        _C.Zr = { key: "pcClose", t: performance.now() };
        _C.Le = null;
        _C.gl("pc");
        _C.Xn();
        (_C.R.menu = _C.R.menu || []).push("pcsets>pc");
        return;
      }
      for (let i = hits.length - 1; i >= 0; i--) {
        const h = hits[i];
        if (!hit(h, t, e)) continue;
        if (h.act === "closePopup") {
          FS.popup = null;
          _C.dt += 1;
          _C.Cr("mouse", 0.9);
          (_C.R.v121snd = _C.R.v121snd || []).push("mouse:pc-inside");
          return;
        }
        if (FS.popup) return;
        if (h.act === "openSet") {
          FS.view = "detail";
          FS.set = h.i;
          _C.dt += 1;
          _C.Cr("mouse", 0.9);
          (_C.R.v121snd = _C.R.v121snd || []).push("mouse:pc-inside");
          return;
        }
        if (h.act === "backOverview") {
          FS.view = "overview";
          _C.dt += 1;
          _C.Cr("mouse", 0.9);
          (_C.R.v121snd = _C.R.v121snd || []).push("mouse:pc-inside");
          return;
        }
        if (h.act === "backDetail") {
          FS.view = "detail";
          FS.flipT = 0;
          _C.dt += 1;
          _C.Cr("mouse", 0.9);
          (_C.R.v121snd = _C.R.v121snd || []).push("mouse:pc-inside");
          return;
        }
        if (h.act === "albumInfo") {
          FS.popup = "albumInfo";
          _C.dt += 1;
          _C.Cr("mouse", 0.9);
          (_C.R.v121snd = _C.R.v121snd || []).push("mouse:pc-inside");
          return;
        }
        if (h.act === "setInfo") {
          FS.popup = "setInfo";
          _C.dt += 1;
          _C.Cr("mouse", 0.9);
          (_C.R.v121snd = _C.R.v121snd || []).push("mouse:pc-inside");
          return;
        }
        if (h.act === "card") {
          const sets = setsData();
          const s = sets[FS.set] || sets[0];
          const c = s.cards.find((q) => q.id === h.id);
          if (!c || !c.owned) return;
          FS.view = "inspect";
          FS.inspect = h.id;
          FS.flipped = false;
          FS.flipT = 0;
          FS.holo = false;
          _C.dt += 1;
          _C.Cr("mouse", 0.9);
          (_C.R.v121snd = _C.R.v121snd || []).push("mouse:pc-inside");
          return;
        }
        if (h.act === "prevCard" || h.act === "nextCard") {
          const sets = setsData();
          const s = sets[FS.set] || sets[0];
          const owned = fsOwnedInSet(s);
          if (owned.length > 1) {
            let k = owned.findIndex((q) => q.id === FS.inspect);
            if (k < 0) k = 0;
            k = (k + (h.act === "nextCard" ? 1 : -1) + owned.length) % owned.length;
            FS.inspect = owned[k].id;
            FS.flipped = false;
            FS.flipT = 0;
            _C.dt += 1;
            _C.Cr("mouse", 0.9);
            (_C.R.v121snd = _C.R.v121snd || []).push("mouse:pc-inside");
          }
          return;
        }
        return;
      }
      if (FS.popup) {
        FS.popup = null;
        return;
      }
    }

    (function dtb6Apps() {
      const LEDGER_KEY = "glassdrop.live121.purchaseLedger";
      let purchaseLedger = [];
      try {
        const t = JSON.parse(localStorage.getItem(LEDGER_KEY) || "[]");
        if (Array.isArray(t)) purchaseLedger = t.filter((x) => x && typeof x === "object");
      } catch (_) {}
      function ledgerSave() {
        try {
          localStorage.setItem(LEDGER_KEY, JSON.stringify(purchaseLedger.slice(-500)));
        } catch (_) {}
      }
      function ledgerAdd(name, cost, qty) {
        let d = new Date();
        try {
          d = typeof _C.gf === "function" ? _C.gf() : new Date();
        } catch (_) {}
        const p2 = (n) => (n < 10 ? "0" : "") + n;
        let day = "";
        try {
          day = _C.we(d);
        } catch (_) {
          day = d.toISOString().slice(0, 10);
        }
        purchaseLedger.push({
          name: String(name),
          cost: +cost || 0,
          qty: qty || 1,
          day,
          time: p2(d.getHours()) + ":" + p2(d.getMinutes()),
          t: d.getTime(),
        });
        if (purchaseLedger.length > 500) purchaseLedger = purchaseLedger.slice(-500);
        ledgerSave();
      }
      const ITEM_NAMES = { egg: "CAT EGG", eggBox: "UPGRADED EGG BOX", pack: "CARD PACK" };
      /* hooks: record successful purchases without changing purchase behaviour */
      try {
        const _Ng = _C.Ng;
        _C.Ng = function () {
          const ok_ = _Ng.apply(this, arguments);
          if (ok_) ledgerAdd("CARD PACK", _C.Gr, 1);
          return ok_;
        };
      } catch (e) {
        console.error("ledger Ng", e);
      }
      try {
        const _Nb = _C.Nb;
        _C.Nb = function (t) {
          const ok_ = _Nb.apply(this, arguments);
          if (ok_ && Array.isArray(t)) {
            for (const n of t)
              ledgerAdd(ITEM_NAMES[n.id] || String(n.id).toUpperCase(), (n.q || 1) * (n.price || 0), n.q || 1);
          }
          return ok_;
        };
      } catch (e) {
        console.error("ledger Nb", e);
      }
      try {
        const _NM = _C.NM;
        _C.NM = function (t) {
          const ok_ = _NM.apply(this, arguments);
          if (ok_) {
            const h = (typeof _C.Kb !== "undefined" ? _C.Kb : []).find((n) => n.id === t);
            ledgerAdd(h ? h.name : String(t).toUpperCase(), h ? h.price : 0, 1);
          }
          return ok_;
        };
      } catch (e) {
        console.error("ledger NM", e);
      }
      try {
        const _Vr = _C.Vr;
        _C.Vr = function () {
          let paid = 0;
          try {
            const m = _C.ma();
            if (m && m.can && !m.free) paid = m.cost || 0;
          } catch (_) {}
          const ok_ = _Vr.apply(this, arguments);
          if (ok_ && paid > 0) ledgerAdd("LEVEL REDO", paid, 1);
          return ok_;
        };
      } catch (e) {
        console.error("ledger Vr", e);
      }
      try {
        const _ob = _C.ob;
        _C.ob = function () {
          const r_ = _ob.apply(this, arguments);
          purchaseLedger = [];
          try {
            localStorage.removeItem(LEDGER_KEY);
          } catch (_) {}
          return r_;
        };
      } catch (e) {
        console.error("ledger reset", e);
      }

      const BANK = { view: "home", scroll: 0, max: 0 };
      const OTHER6 = { data: false };
      /* v127 startup-lag fix: expose transition state (ee is scoped inside dtb6Apps) for the tail pre-decode */
      try {
        window.__perfTransitioning = () => {
          try {
            return typeof _C.ee !== "undefined" && !!_C.ee;
          } catch (_) {
            return false;
          }
        };
      } catch (_) {}
      window.__DTB6 = {
        ledger: () => purchaseLedger.map((x) => ({ ...x })),
        bank: () => ({ ...BANK }),
        other: () => ({ ...OTHER6 }),
        L: () => _C.L,
        hits: () => _C.w.dtb6Hits || null,
        desk: () => _C.w.d6 || null,
        menu: () => ({ back: _C.w.back, close: _C.w.pcClose, otherRows: _C.w.otherRows }),
        otherDataBack: () => _C.w.otherDataBack || null,
      };

      function openScreen(key, to, tag) {
        _C.Zr = { key, t: performance.now() };
        _C.dt += 1;
        _C.Cr("mouse", 0.9);
        (_C.R.v121snd = _C.R.v121snd || []).push("mouse:pc-icon");
        _C.Le = "pc";
        _C.Wl("iris", to, { dir: "in", focus: _C.w[key] || _C.xr("pc") });
        (_C.R.menu = _C.R.menu || []).push("pc>" + tag);
      }
      const _kk6 = _C.kk;
      _C.kk = function (t, e) {
        if (_C.L === "pc") {
          if (e(_C.w.pcBank, 0)) {
            BANK.view = "home";
            openScreen("pcBank", "pcbank", "bank");
            return;
          }
          if (e(_C.w.pcNet, 0)) {
            openScreen("pcNet", "pcnet", "net");
            return;
          }
        }
        return _kk6(t, e);
      };

      function toDesktop(from) {
        _C.Le = null;
        _C.gl("pc");
        _C.Xn();
        (_C.R.menu = _C.R.menu || []).push(from + ">pc");
      }
      function appBackBtn(x, y, label) {
        const w_ = 52,
          h_ = 16;
        const pr = pressed("dtb6Back");
        rrFill(x, y, w_, h_, 4, pr ? "#3a4aa8" : "#1c2560");
        rrStroke(x, y, w_, h_, 4, "#6f80e0", 1);
        csT("< " + (label || "BACK"), x + w_ / 2, y + h_ / 2 + 0.3, 5.6, "#e6ebff", "center", F_PX);
        return { x: x - 3, y: y - 3, w: w_ + 6, h: h_ + 6, lab: "BACK", act: "back" };
      }
      function panel(x, y, w_, h_) {
        _C.a.save();
        _C.a.shadowColor = "#070a1c";
        _C.a.shadowOffsetY = 2;
        rrFill(x, y, w_, h_, 7, "#070a1c");
        _C.a.restore();
        rrFill(
          x,
          y,
          w_,
          h_,
          7,
          vGrad(x, y, h_, [
            [0, "#1f2968"],
            [1, "#161d4c"],
          ]),
        );
        rrStroke(x, y, w_, h_, 7, "#3d4da0", 1.5);
      }
      function actionBtn(x, y, w_, h_, label, key, enabled, hits, act, data) {
        const pr = pressed(key);
        rrFill(x, y, w_, h_, 5, enabled ? (pr ? "#3aa856" : "#2c9e49") : "#2a2f55");
        rrStroke(x, y, w_, h_, 5, enabled ? "#9af5a8" : "#454c80", 1);
        csT(label, x + w_ / 2, y + h_ / 2 + 0.3, 5.8, enabled ? "#ffffff" : "#8f97c8", "center", F_PX, false, 0.8);
        if (enabled) hits.push({ x, y, w: w_, h: h_, lab: label, act, key, ...(data || {}) });
      }

      /* ==== v127 WIP: full-screen forest-emerald & brass DTB BANK (approved ref 9565aac6) ==== */
      const BK_SRC = {
        bg: "./assets/img_257_bg.webp",
        columns: "./assets/img_258_columns.webp",
        pay: "./assets/img_259_pay.webp",
        bill: "./assets/img_260_bill.webp",
        ledger: "./assets/img_261_ledger.webp",
      };
      const BK_IMG = {};
      try {
        window.__perfBK = [];
      } catch (_) {}
      for (const k in BK_SRC) {
        const im = new Image();
        im.src = BK_SRC[k];
        BK_IMG[k] = im;
        try {
          window.__perfBK.push(im);
        } catch (_) {}
      }
      const BK_GOLD = "#d9b25a",
        BK_GOLD_HI = "#f3d98a",
        BK_GOLD_DK = "#6e5420";
      const BK_CREAM = "#efe6c8",
        BK_SAGE = "#b9c3a6";
      function bkImg(k, x, y, w_, h_) {
        const im = BK_IMG[k];
        if (!im || !im.complete || !im.naturalWidth) return;
        const s = _C.a.imageSmoothingEnabled;
        _C.a.imageSmoothingEnabled = true;
        _C.a.imageSmoothingQuality = "high";
        _C.a.drawImage(im, x, y, w_, h_);
        _C.a.imageSmoothingEnabled = s;
      }
      function bkCham(x, y, w_, h_, c) {
        c = Math.min(c, w_ / 2, h_ / 2);
        _C.a.beginPath();
        _C.a.moveTo(x + c, y);
        _C.a.lineTo(x + w_ - c, y);
        _C.a.lineTo(x + w_, y + c);
        _C.a.lineTo(x + w_, y + h_ - c);
        _C.a.lineTo(x + w_ - c, y + h_);
        _C.a.lineTo(x + c, y + h_);
        _C.a.lineTo(x, y + h_ - c);
        _C.a.lineTo(x, y + c);
        _C.a.closePath();
      }
      function bkFill(x, y, w_, h_, c, style) {
        bkCham(x, y, w_, h_, c);
        _C.a.fillStyle = style;
        _C.a.fill();
      }
      function bkStroke(x, y, w_, h_, c, style, lw) {
        bkCham(x + lw / 2, y + lw / 2, w_ - lw, h_ - lw, Math.max(0.5, c - lw / 2));
        _C.a.strokeStyle = style;
        _C.a.lineWidth = lw;
        _C.a.stroke();
      }
      function bkBackground() {
        _C.a.fillStyle = "#06160f";
        _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8);
        bkImg("bg", 0, 0, _C.S, _C.X);
      }
      function bkScanlines() {
        perfLayer("bkScan", (g) => {
          for (let y = 0; y < _C.X; y += 1.5) {
            g.fillStyle = "rgba(0,0,0,0.07)";
            g.fillRect(0, y + 0.75, _C.S, 0.6);
          }
          const vg = g.createRadialGradient(_C.S / 2, _C.X * 0.5, _C.X * 0.35, _C.S / 2, _C.X * 0.5, _C.X * 0.75);
          vg.addColorStop(0, "rgba(0,0,0,0)");
          vg.addColorStop(1, "rgba(0,0,0,0.35)");
          g.fillStyle = vg;
          g.fillRect(0, 0, _C.S, _C.X);
        });
      }
      /* brass-framed chamfered panel */
      function bkFrame(x, y, w_, h_, fillStops, c) {
        c = c == null ? 5 : c;
        _C.a.save();
        _C.a.shadowColor = "rgba(0,0,0,0.55)";
        _C.a.shadowBlur = 4;
        _C.a.shadowOffsetY = 2;
        bkFill(x, y, w_, h_, c, "#020a06");
        _C.a.restore();
        bkFill(
          x,
          y,
          w_,
          h_,
          c,
          vGrad(x, y, h_, [
            [0, "#e2c373"],
            [0.5, "#b8903f"],
            [1, "#7d6126"],
          ]),
        );
        bkFill(x + 1.4, y + 1.4, w_ - 2.8, h_ - 2.8, c - 1, "#1a1408");
        bkFill(x + 2.4, y + 2.4, w_ - 4.8, h_ - 4.8, c - 1.5, vGrad(x, y, h_, fillStops));
        bkStroke(x + 3.6, y + 3.6, w_ - 7.2, h_ - 7.2, c - 2, "rgba(217,178,90,0.35)", 0.6);
      }
      function bkHeader(hits, title, backLabel) {
        /* full-width header bar */
        _C.a.fillStyle = vGrad(0, 0, 46, [
          [0, "#04261a"],
          [1, "#021a12"],
        ]);
        _C.a.fillRect(0, 0, _C.S, 46);
        _C.a.fillStyle = "#000000";
        _C.a.fillRect(0, 46, _C.S, 1.6);
        _C.a.fillStyle = BK_GOLD_DK;
        _C.a.fillRect(0, 47.6, _C.S, 0.8);
        /* BACK */
        const bx = 7,
          by = 8,
          bw = 55,
          bh = 31;
        const prB = pressed("dtb6Back");
        bkFrame(
          bx,
          by,
          bw,
          bh,
          prB
            ? [
                [0, "#0d4a33"],
                [1, "#07301f"],
              ]
            : [
                [0, "#063524"],
                [1, "#03231a"],
              ],
          4,
        );
        csT("< " + (backLabel || "BACK"), bx + bw / 2, by + bh / 2 + 0.5, 6.2, BK_GOLD_HI, "center", F_PX, false, 1);
        hits.push({ x: bx - 3, y: by - 3, w: bw + 6, h: bh + 6, lab: "BACK", act: "back" });
        /* title with columns icon */
        title = String(title || "DTB BANK").toUpperCase();
        let px = 9.5;
        let tw = csW(title, px, F_PX);
        const maxTw = 150;
        if (tw > maxTw) {
          px = (px * maxTw) / tw;
          tw = maxTw;
        }
        const ic = 24,
          gap = 6;
        const showIcon = title === "DTB BANK";
        const total = (showIcon ? ic + gap : 0) + tw;
        let tx = _C.S / 2 - total / 2;
        if (showIcon) {
          bkImg("columns", tx, 23 - ic / 2, ic, (ic * 73) / 74);
          tx += ic + gap;
        }
        csT(title, tx, 23.5, px, "#F6D678", "left", F_PX, false, 1.2);
        /* [X] */
        const xw = 32,
          xh = 31,
          xx = _C.S - 7 - xw,
          xy = 8;
        const prX = pressed("pcClose");
        bkFrame(
          xx,
          xy,
          xw,
          xh,
          prX
            ? [
                [0, "#c8402e"],
                [1, "#8c2218"],
              ]
            : [
                [0, "#b8352a"],
                [1, "#7c1d15"],
              ],
          4,
        );
        _C.a.save();
        _C.a.strokeStyle = "#f08a78";
        _C.a.lineWidth = 3.2;
        _C.a.lineCap = "square";
        const cx = xx + xw / 2,
          cy = xy + xh / 2,
          r = 6.2;
        _C.a.beginPath();
        _C.a.moveTo(cx - r, cy - r);
        _C.a.lineTo(cx + r, cy + r);
        _C.a.moveTo(cx + r, cy - r);
        _C.a.lineTo(cx - r, cy + r);
        _C.a.stroke();
        _C.a.restore();
        _C.w.back = _C.w.playBack = { x: xx - 3, y: xy - 4, w: xw + 7, h: xh + 8, lab: "X" };
        _C.w.pcClose = { x: xx - 3, y: xy - 4, w: xw + 7, h: xh + 8, lab: "X" };
      }
      function bankHome(hits) {
        const L0 = 14,
          R0 = _C.S - 14,
          cx = _C.S / 2;
        bkHeader(hits, "DTB BANK");
        /* wealth vault panel */
        const wy = 64,
          wh = 184;
        bkFrame(
          L0,
          wy,
          R0 - L0,
          wh,
          [
            [0, "#03241a"],
            [0.5, "#021c14"],
            [1, "#01140e"],
          ],
          7,
        );
        csT("WEALTH BALANCE", cx, wy + 30, 8.2, BK_CREAM, "center", F_PX, false, 1.2);
        const worth = _C.vn(_C.ht);
        let ws = 22;
        while (ws > 10 && csW(worth, ws, F_PX) > R0 - L0 - 30) ws -= 0.5;
        _C.a.save();
        _C.a.shadowColor = "rgba(240,190,70,0.45)";
        _C.a.shadowBlur = 6;
        csT(worth, cx + 1, wy + 72, ws, "#8a6420", "center", F_PX);
        _C.a.restore();
        csT(worth, cx, wy + 71, ws, "#F6D678", "center", F_PX);
        /* divider with diamond */
        const dy = wy + 107;
        _C.a.strokeStyle = "rgba(217,178,90,0.8)";
        _C.a.lineWidth = 0.8;
        _C.a.beginPath();
        _C.a.moveTo(cx - 52, dy);
        _C.a.lineTo(cx - 8, dy);
        _C.a.moveTo(cx + 8, dy);
        _C.a.lineTo(cx + 52, dy);
        _C.a.stroke();
        _C.a.fillStyle = BK_GOLD_HI;
        _C.a.beginPath();
        _C.a.moveTo(cx, dy - 3.2);
        _C.a.lineTo(cx + 3.2, dy);
        _C.a.lineTo(cx, dy + 3.2);
        _C.a.lineTo(cx - 3.2, dy);
        _C.a.closePath();
        _C.a.fill();
        let packs = 0;
        try {
          packs = _C._e | 0;
        } catch (_) {}
        csT("CASH ON HAND - UNOPENED PACKS", cx, wy + 128, 6.2, BK_SAGE, "center", F_PX, false, 0, R0 - L0 - 24);
        csT(String(packs), cx, wy + 156, 13, BK_CREAM, "center", F_PX, false, 1.2);
        /* action buttons */
        let t = null;
        try {
          t = _C.vi();
        } catch (_) {}
        const paySub = !t
          ? ""
          : t.paid
            ? "PAID " + _C.vn(t.paidAmt)
            : t.canCollect
              ? "PAYDAY TODAY - " + _C.vn(t.total)
              : "NEXT PAYDAY IN " + t.daysLeft + " DAY" + (t.daysLeft === 1 ? "" : "S");
        let due = 0,
          dueAmt = 0;
        try {
          const bills = bankBills();
          for (const s of bills)
            if (!s.paid && s.price > 0 && (s.overdue || s.due || s.early)) {
              due++;
              dueAmt += s.price;
            }
        } catch (_) {}
        const rows = [
          [
            "paycheck",
            "PAYCHECK",
            paySub,
            "pay",
            [
              [0, "#1d5a48"],
              [0.5, "#17493b"],
              [1, "#103a2e"],
            ],
            !!(t && t.canCollect),
            "#F6D678",
          ],
          [
            "bills",
            "BILLS",
            due ? due + " DUE - " + _C.vn(dueAmt) : "ALL PAID",
            "bill",
            [
              [0, "#7a2c1c"],
              [0.5, "#672417"],
              [1, "#4e1a10"],
            ],
            due > 0,
            "#F6D678",
          ],
          [
            "ledger",
            "PURCHASES LEDGER",
            purchaseLedger.length
              ? purchaseLedger.length + " PURCHASE" + (purchaseLedger.length === 1 ? "" : "S") + " RECORDED"
              : "NO PURCHASES YET",
            "ledger",
            [
              [0, "#4d4a3c"],
              [0.5, "#434034"],
              [1, "#35332a"],
            ],
            false,
            "#c9c3a8",
          ],
        ];
        const bh = 60,
          gap = 14;
        let y = 262;
        rows.forEach(([id, lab, sub, icon, stops, alert, subCol]) => {
          bkFrame(L0, y, R0 - L0, bh, stops, 6);
          if (pressed("bank_" + id)) {
            _C.a.save();
            bkCham(L0, y, R0 - L0, bh, 6);
            _C.a.clip();
            _C.a.fillStyle = "rgba(255,255,255,0.14)";
            _C.a.fillRect(L0, y, R0 - L0, bh);
            _C.a.restore();
          }
          const im = BK_IMG[icon];
          const iw = 44,
            ih = im && im.naturalWidth ? (iw * im.naturalHeight) / im.naturalWidth : 36;
          bkImg(
            icon,
            L0 + 14 + (icon === "ledger" ? 4 : 0),
            y + bh / 2 - Math.min(ih, 46) / 2,
            iw * Math.min(1, 46 / ih),
            Math.min(ih, 46),
          );
          const tx = L0 + 72;
          csT(lab, tx, y + 23, 9.2, BK_CREAM, "left", F_PX, false, 1.2, R0 - tx - 26);
          csT(
            sub,
            tx,
            y + 41,
            5.8,
            alert && id === "paycheck" ? "#9af5a8" : subCol,
            "left",
            F_PX,
            false,
            0.8,
            R0 - tx - 26,
          );
          csT(">", R0 - 17, y + bh / 2 + 0.5, 10, "#e8bf5a", "center", F_PX, false, 1);
          hits.push({ x: L0, y, w: R0 - L0, h: bh, lab, act: "bankView", view: id, key: "bank_" + id });
          y += bh + gap;
        });
        csT("DTB BANK // MEMBER SINCE MOVE-IN.", cx, 492, 5.6, "#8f9a80", "center", F_PX);
      }
      function bankBills() {
        const t = _C.we(_C.xo()),
          e = [],
          n = [];
        for (let s = -21; s <= 21; s++) n.push(_C.we(_C.dr(_C.xo(), s)));
        n.forEach((s) => {
          (_C.X2(s).items || []).forEach((u) => e.push(u));
        });
        e.sort((s, f) => (s.iso < f.iso ? -1 : s.iso > f.iso ? 1 : 0));
        const l = new Set(),
          o = [];
        e.forEach((s) => {
          const f = s.kind + "@" + s.iso;
          l.has(f) || (l.add(f), (!s.paid || s.price > 0 || s.overdue || s.due || s.early) && o.push(s));
        });
        return o.filter((s) => s.overdue || s.due || s.early || (s.paid && s.iso === t)).slice(0, 6);
      }
      function bankHeader(hits, title) {
        bkHeader(hits, title);
        return 60;
      }
      function bkPanel(x, y, w_, h_) {
        bkFrame(
          x,
          y,
          w_,
          h_,
          [
            [0, "#03241a"],
            [1, "#01160f"],
          ],
          4.5,
        );
      }
      function bkBtn(x, y, w_, h_, label, key, enabled, hits, act, data, tone) {
        const pr = pressed(key);
        const stops = !enabled
          ? [
              [0, "#2c332c"],
              [1, "#1d231e"],
            ]
          : tone === "red"
            ? pr
              ? [
                  [0, "#9a3a28"],
                  [1, "#6a2216"],
                ]
              : [
                  [0, "#8a3020"],
                  [1, "#5a1c12"],
                ]
            : pr
              ? [
                  [0, "#2a7a5c"],
                  [1, "#17523c"],
                ]
              : [
                  [0, "#227056"],
                  [1, "#12432f"],
                ];
        bkFrame(x, y, w_, h_, stops, 4);
        csT(label, x + w_ / 2, y + h_ / 2 + 0.4, 6.4, enabled ? BK_CREAM : "#8a9080", "center", F_PX, false, 0.8);
        if (enabled) hits.push({ x, y, w: w_, h: h_, lab: label, act, key, ...(data || {}) });
      }
      function bankPay(hits) {
        const L0 = 14,
          R0 = _C.S - 14,
          cx = _C.S / 2;
        let y = bankHeader(hits, "PAYCHECK");
        _C.t0();
        const t = _C.vi();
        bkPanel(L0, y, R0 - L0, 20);
        csT((t.mon || "").slice(5) + "  -  " + (t.sun || "").slice(5), cx, y + 10.5, 6, BK_SAGE, "center", F_PX);
        y += 28;
        const e = [
          ["BASE PAY", t.base],
          ["DAYS PLAYED " + t.days.length, t.dayPay],
          ["LEVELS WON " + t.wins, t.winPay],
          ["QUESTS " + t.quests, t.questPay],
        ];
        e.forEach(([l, o]) => {
          bkPanel(L0, y, R0 - L0, 38);
          csT(l, L0 + 14, y + 19.5, 6.4, BK_CREAM, "left", F_PX);
          csT(_C.vn(o), R0 - 14, y + 19.5, 7, "#F6D678", "right", F_PX);
          y += 44;
        });
        bkFrame(
          L0,
          y,
          R0 - L0,
          44,
          [
            [0, "#1d5a48"],
            [1, "#103a2e"],
          ],
          5,
        );
        csT("THIS WEEK", L0 + 14, y + 22.5, 7.2, BK_CREAM, "left", F_PX, false, 1);
        csT(_C.vn(t.total), R0 - 14, y + 22.5, 9, "#F6D678", "right", F_PX, false, 1);
        y += 62;
        if (t.paid) csT("PAID " + _C.vn(t.paidAmt), cx, y + 16, 8, "#9af5a8", "center", F_PX, false, 1);
        else if (t.canCollect) {
          csT("PAYDAY TODAY", cx, y + 8, 7, BK_CREAM, "center", F_PX, false, 1);
          bkBtn(cx - 66, y + 22, 132, 32, "COLLECT", "bankCollect", true, hits, "collect");
        } else
          csT(
            "NEXT PAYDAY IN " + t.daysLeft + " DAY" + (t.daysLeft === 1 ? "" : "S"),
            cx,
            y + 16,
            6.6,
            BK_SAGE,
            "center",
            F_PX,
          );
        csT("YOUR WORTH  " + _C.vn(_C.ht), cx, 492, 6.4, "#F6D678", "center", F_PX, false, 1);
      }
      function bankBillsView(hits) {
        const L0 = 14,
          R0 = _C.S - 14,
          cx = _C.S / 2;
        let y = bankHeader(hits, "BILLS");
        _C.t0();
        _C.Fo();
        const i = bankBills();
        _C.w.billShown = [];
        if (!i.length) {
          bkPanel(L0, y + 30, R0 - L0, 60);
          csT("NO BILLS DUE", cx, y + 60, 7.5, BK_CREAM, "center", F_PX, false, 1);
        }
        i.forEach((s) => {
          const u =
            s.free && s.kind === "elec" ? "ELECTRIC FREE" : s.label || (s.kind === "rent" ? "RENT" : "ELECTRIC");
          bkFrame(
            L0,
            y,
            R0 - L0,
            52,
            s.paid
              ? [
                  [0, "#02201a"],
                  [1, "#01140e"],
                ]
              : s.kind === "elec"
                ? [
                    [0, "#1e5f8a"],
                    [1, "#123d5a"],
                  ]
                : [
                    [0, "#6a2719"],
                    [1, "#481810"],
                  ],
            5,
          );
          csT(u, L0 + 14, y + 19, 6.6, s.overdue ? "#ff9a8a" : BK_CREAM, "left", F_PX, false, 0.8, 140);
          csT(
            (s.iso || "").slice(5) + (s.overdue ? "  OVERDUE" : s.early ? "  EARLY" : ""),
            L0 + 14,
            y + 36,
            5.4,
            s.overdue ? "#ff9a8a" : BK_SAGE,
            "left",
            F_PX,
          );
          _C.w.billShown.push({ lab: u, right: s.paid ? "PAID" : s.price + " W", paid: !!s.paid });
          if (s.paid) csT("PAID", R0 - 16, y + 26, 7, "#9af5a8", "right", F_PX, false, 1);
          else {
            csT(_C.vn(s.price), R0 - 14, y + 16, 6.6, "#F6D678", "right", F_PX);
            if (s.price > 0)
              bkBtn(R0 - 70, y + 27, 56, 18, "PAY", "bankPay_" + s.kind + s.iso, true, hits, "paybill", {
                kind: s.kind,
                iso: s.iso,
              });
          }
          y += 60;
        });
        csT("YOUR WORTH  " + _C.vn(_C.ht), cx, 492, 6.4, "#F6D678", "center", F_PX, false, 1);
      }
      function bankLedger(hits) {
        const L0 = 14,
          R0 = _C.S - 14,
          cx = _C.S / 2;
        let y = bankHeader(hits, "PURCHASES LEDGER");
        const top = y,
          bot = _C.X - 16;
        if (!purchaseLedger.length) {
          bkPanel(L0, top + 30, R0 - L0, 60);
          csT("NO PURCHASES YET", cx, top + 60, 7, BK_SAGE, "center", F_PX);
          BANK.max = 0;
          BANK.scroll = 0;
          _C.w.bankLedgerArea = null;
          return;
        }
        const rh = 34,
          gap = 6;
        const list = purchaseLedger.slice().reverse();
        const contentH = list.length * (rh + gap);
        BANK.max = Math.max(0, contentH - (bot - top));
        BANK.scroll = Math.max(0, Math.min(BANK.max, BANK.scroll));
        _C.a.save();
        _C.a.beginPath();
        _C.a.rect(0, top - 2, _C.S, bot - top + 4);
        _C.a.clip();
        list.forEach((p, i) => {
          const ry = top + i * (rh + gap) - BANK.scroll;
          if (ry + rh < top - 2 || ry > bot + 2) return;
          bkFrame(
            L0,
            ry,
            R0 - L0 - (BANK.max ? 6 : 0),
            rh,
            [
              [0, "#4a473a"],
              [1, "#33312a"],
            ],
            4,
          );
          const nm = p.name + (p.qty > 1 ? " x" + p.qty : "");
          csT(nm, L0 + 12, ry + 13, 6.2, BK_CREAM, "left", F_PX, false, 0, R0 - L0 - 90);
          csT((p.day || "") + "  " + (p.time || ""), L0 + 12, ry + 25, 4.8, BK_SAGE, "left", F_PX);
          csT("-" + _C.vn(p.cost), R0 - 14 - (BANK.max ? 6 : 0), ry + 17.5, 6.4, "#F6D678", "right", F_PX);
        });
        _C.a.restore();
        if (BANK.max > 0) {
          const th = Math.max(18, ((bot - top) * (bot - top)) / contentH);
          const ty = top + (bot - top - th) * (BANK.scroll / BANK.max);
          rrFill(R0 - 3, top, 3, bot - top, 1.5, "#01140e");
          rrFill(R0 - 3, ty, 3, th, 1.5, BK_GOLD);
        }
        _C.w.bankLedgerArea = { x: 0, y: top, w: _C.S, h: bot - top };
      }
      function dtbBankDraw() {
        bkBackground();
        const hits = (_C.w.dtb6Hits = []);
        if (BANK.view === "paycheck") bankPay(hits);
        else if (BANK.view === "bills") bankBillsView(hits);
        else if (BANK.view === "ledger") bankLedger(hits);
        else bankHome(hits);
        bkScanlines();
      }

      function dtbNetDraw() {
        csMonitor("NET");
        const hits = (_C.w.dtb6Hits = []);
        const L0 = CSS_.x + 10,
          R0 = CSS_.r - 10,
          cx = (L0 + R0) / 2;
        const y = CSS_.y + CS_TB + 7;
        hits.push(appBackBtn(L0, y, "BACK"));
        const cy = (CSS_.y + CS_TB + CSS_.b) / 2;
        /* wireframe globe */
        _C.a.save();
        _C.a.strokeStyle = "rgba(127,227,255,0.85)";
        _C.a.lineWidth = 1.2;
        const gr = 34;
        _C.a.beginPath();
        _C.a.arc(cx, cy - 40, gr, 0, Math.PI * 2);
        _C.a.stroke();
        for (const k of [-0.66, -0.33, 0, 0.33, 0.66]) {
          _C.a.beginPath();
          _C.a.ellipse(cx, cy - 40, gr * Math.sqrt(1 - k * k), gr * Math.sqrt(1 - k * k) * 0.0 + 0.001, 0, 0, Math.PI * 2);
          _C.a.moveTo(cx - gr * Math.sqrt(1 - k * k), cy - 40 + k * gr);
          _C.a.lineTo(cx + gr * Math.sqrt(1 - k * k), cy - 40 + k * gr);
          _C.a.stroke();
        }
        for (const k of [0.35, 0.7]) {
          _C.a.beginPath();
          _C.a.ellipse(cx, cy - 40, gr * k, gr, 0, 0, Math.PI * 2);
          _C.a.stroke();
        }
        _C.a.beginPath();
        _C.a.moveTo(cx, cy - 40 - gr);
        _C.a.lineTo(cx, cy - 40 + gr);
        _C.a.stroke();
        _C.a.restore();
        csT("DTB NET // OFFLINE", cx, cy + 20, 8, "#8ff0ff", "center", F_PX, false, 1);
        const blink = Math.floor(performance.now() / 600) % 2 === 0;
        csT("Coming soon..." + (blink ? "_" : " "), cx, cy + 44, 6.4, "#c9d2ff", "center", F_SK, true);
        csT("NO CARRIER DETECTED", cx, cy + 70, 4.8, "#7f8ac8", "center", F_SK);
        csScanlines();
      }
      function dtb6Tap(p) {
        const t = p.x,
          e = p.y;
        if (hit(_C.w.pcClose, t, e)) {
          _C.Zr = { key: "pcClose", t: performance.now() };
          toDesktop(_C.L);
          return;
        }
        const hits = _C.w.dtb6Hits || [];
        for (let i = hits.length - 1; i >= 0; i--) {
          const h = hits[i];
          if (!hit(h, t, e)) continue;
          if (h.key) _C.Zr = { key: h.key, t: performance.now() };
          else if (h.act === "back") _C.Zr = { key: "dtb6Back", t: performance.now() };
          if (h.act === "back") {
            if (_C.L === "pcbank" && BANK.view !== "home") {
              _C.dt += 1;
              _C.Cr("mouse", 0.9);
              (_C.R.v121snd = _C.R.v121snd || []).push("mouse:pc-inside");
              BANK.view = "home";
              BANK.scroll = 0;
              return;
            }
            toDesktop(_C.L);
            return;
          }
          if (h.act === "bankView") {
            BANK.view = h.view;
            BANK.scroll = 0;
            _C.dt += 1;
            _C.Cr("mouse", 0.9);
            (_C.R.v121snd = _C.R.v121snd || []).push("mouse:pc-inside");
            return;
          }
          if (h.act === "collect") {
            _C.eb();
            _C.Cr("mouse", 0.9);
            return;
          }
          if (h.act === "paybill") {
            const ok_ = _C.z2(h.kind, h.iso);
            if (ok_ !== false) _C.Xn();
            return;
          }
          return;
        }
      }

      let d6Down = null;
      function d6Screen() {
        return (_C.L === "pcbank" || _C.L === "pcnet") && !_C.ee;
      }
      addEventListener(
        "pointerdown",
        (ev) => {
          if ((_C.L === "pcbank" || _C.L === "pcnet") && _C.ee) perfSkip();
          if (!d6Screen()) return;
          d6Down = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, sy: _C.lc(ev).y, s0: BANK.scroll, moved: false };
          ev.stopImmediatePropagation();
          ev.preventDefault();
        },
        true,
      );
      addEventListener(
        "pointermove",
        (ev) => {
          if (!d6Down || d6Down.id !== ev.pointerId || !d6Screen()) return;
          ev.stopImmediatePropagation();
          ev.preventDefault();
          if (_C.L === "pcbank" && BANK.view === "ledger" && BANK.max > 0) {
            const d = _C.lc(ev).y - d6Down.sy;
            if (Math.abs(ev.clientY - d6Down.y) > 6) d6Down.moved = true;
            if (d6Down.moved) BANK.scroll = Math.max(0, Math.min(BANK.max, d6Down.s0 - d));
          }
        },
        true,
      );
      addEventListener(
        "pointerup",
        (ev) => {
          if (!d6Down || d6Down.id !== ev.pointerId) {
            if (_C.L === "pcbank" || _C.L === "pcnet") ev.stopImmediatePropagation();
            return;
          }
          const dn = d6Down;
          d6Down = null;
          if (_C.L !== "pcbank" && _C.L !== "pcnet") return;
          ev.stopImmediatePropagation();
          ev.preventDefault();
          if (_C.ee || dn.moved) return;
          const moved = Math.hypot(ev.clientX - dn.x, ev.clientY - dn.y);
          if (moved > 14) return;
          try {
            dtb6Tap(_C.lc(ev));
          } catch (err) {
            console.error("dtb6 tap", err);
          }
          typeof _C.ft === "function" && _C.ft();
        },
        true,
      );
      addEventListener(
        "pointercancel",
        () => {
          d6Down = null;
        },
        true,
      );
      addEventListener(
        "wheel",
        (ev) => {
          if (_C.L !== "pcbank" || BANK.view !== "ledger" || _C.ee) return;
          ev.preventDefault();
          BANK.scroll = Math.max(0, Math.min(BANK.max, BANK.scroll + ev.deltaY * 0.3));
        },
        { passive: false, capture: true },
      );

      /* ---------- DATA folded into OTHER (Matrix console) ---------- */
      const _Rk6 = _C.Rk;
      _C.Rk = function () {
        _Rk6.apply(this, arguments);
        const G_ = "rgb(60,255,110)",
          GD = "rgb(0,170,60)",
          GB = "rgb(170,255,190)";
        if (OTHER6.data) {
          /* repaint console body with the DATA readout */
          _C.a.fillStyle = "#000";
          _C.a.fillRect(0, 23, _C.S, _C.X - 23);
          _C.a.save();
          _C.a.font = "8px monospace";
          _C.a.textAlign = "left";
          _C.a.textBaseline = "top";
          _C.a.fillStyle = G_;
          _C.a.fillText("guest@dtb:~$ other --data", 12, 32);
          _C.a.restore();
          _C.G("DATA", _C.S / 2, 58, 2.4, G_, 1, "T");
          const t = (typeof _C.qs === "function" && _C.qs()) || "";
          const line = (lab, val, y, col) => {
            _C.a.fillStyle = "rgba(0,20,6,0.85)";
            _C.a.fillRect(18, y, _C.S - 36, 26);
            _C.a.strokeStyle = "rgba(0,230,80,0.6)";
            _C.a.lineWidth = 1;
            _C.a.strokeRect(18.5, y + 0.5, _C.S - 37, 25);
            _C.an(lab, 26, y + 9, 1.3, GB, 1);
            const vw = _C.wt(val, 1.3);
            _C.an(val, _C.S - 26 - vw, y + 9, 1.3, col || CREAM0, 1);
          };
          const CREAM0 = "rgb(236,232,214)";
          line("MOVE-IN DATE", t || "\u2014", 80, _C.Bn);
          line("LEVELS BEATEN", "COMING SOON", 110, CREAM0);
          line("BALLS DROPPED", "COMING SOON", 140, CREAM0);
          _C.G("COLLECTED " + _C.up() + " / " + _C.Ka.length, _C.S / 2, 184, 1.5, GOLD, 1);
          _C.w.dataRows = [];
          _C.yp().forEach((e, n) => {
            const l = 200 + n * 30,
              o = 18,
              i = _C.S - 36,
              c = 26,
              s = e.id !== "holo" && e.prog.n === e.prog.total;
            _C.a.fillStyle = "rgba(0,20,6,0.85)";
            _C.a.fillRect(o, l, i, c);
            _C.a.strokeStyle = "rgba(0,230,80,0.6)";
            _C.a.lineWidth = 1;
            _C.a.strokeRect(o + 0.5, l + 0.5, i - 1, c - 1);
            const f = e.name.toUpperCase().replace(/&/g, "AND"),
              u = e.id === "holo" ? String(e.prog.n) : e.prog.n + " / " + e.prog.total,
              d = 1.3;
            _C.an(f, o + 8, l + 9, f.length > 20 ? 1.1 : d, CREAM0, 1);
            const uw = _C.wt(u, d);
            _C.an(u, o + i - 8 - uw, l + 9, d, s ? _C.i0 : CREAM0, 1);
            _C.w.dataRows.push({ id: e.id, n: e.prog.n, total: e.prog.total, x: o, y: l, w: i, h: c });
          });
          const by = 200 + _C.yp().length * 30 + 10;
          _C.a.fillStyle = "rgba(0,20,6,0.85)";
          _C.a.fillRect(_C.S / 2 - 60, by, 120, 26);
          _C.a.strokeStyle = "rgba(0,230,80,0.85)";
          _C.a.lineWidth = 1;
          _C.a.strokeRect(_C.S / 2 - 59.5, by + 0.5, 119, 25);
          _C.G("< BACK TO OTHER", _C.S / 2, by + 9, 1.3, GB, 1);
          _C.w.otherDataBack = { x: _C.S / 2 - 60, y: by, w: 120, h: 26, lab: "BACK TO OTHER" };
          _C.w.otherRows = [];
          _C.a.fillStyle = "rgba(0,0,0,0.18)";
          for (let y = 0; y < _C.X; y += 3) _C.a.fillRect(0, y, _C.S, 1);
          return;
        }
        _C.w.otherDataBack = null;
      };
      let otherLastL = null;
      const _ft6 = _C.ft;
      _C.ft = function () {
        if (_C.L !== "pcother") OTHER6.data = false;
        const r = _ft6.apply(this, arguments);
        if (_C.L === "pcbank" || _C.L === "pcnet") {
          try {
            if (_C.L === "pcbank") perfScreen("pcbank", dtbBankDraw);
            else perfScreen("pcnet", dtbNetDraw);
          } catch (err) {
            console.error("dtb6 draw", err);
          }
        }
        return r;
      };

      let o6Down = null;
      addEventListener(
        "pointerdown",
        (ev) => {
          if (_C.L === "pcother" && _C.ee) perfSkip();
          if (_C.L !== "pcother" || _C.ee || !OTHER6.data) return;
          o6Down = { id: ev.pointerId, x: ev.clientX, y: ev.clientY };
          ev.stopImmediatePropagation();
          ev.preventDefault();
        },
        true,
      );
      addEventListener(
        "pointerup",
        (ev) => {
          if (_C.L !== "pcother" || !OTHER6.data) {
            o6Down = null;
            return;
          }
          ev.stopImmediatePropagation();
          ev.preventDefault();
          const dn = o6Down;
          o6Down = null;
          if (_C.ee || !dn || dn.id !== ev.pointerId) return;
          if (Math.hypot(ev.clientX - dn.x, ev.clientY - dn.y) > 14) return;
          const p = _C.lc(ev);
          if (hit(_C.w.back, p.x, p.y) || hit(_C.w.pcClose, p.x, p.y) || hit(_C.w.otherDataBack, p.x, p.y)) {
            OTHER6.data = false;
            _C.dt += 1;
            _C.Cr("mouse", 0.9);
            (_C.R.v121snd = _C.R.v121snd || []).push("mouse:pc-inside");
          }
          typeof _C.ft === "function" && _C.ft();
        },
        true,
      );
      addEventListener(
        "pointerup",
        (ev) => {
          if (_C.L !== "pcother" || _C.ee || OTHER6.data) return;
          const p = _C.lc(ev);
          const row = (_C.w.otherRows || []).find((r) => r.id === "data" && hit(r, p.x, p.y));
          if (row) {
            OTHER6.data = true;
            _C.dt += 1;
            _C.Cr("mouse", 0.9);
            (_C.R.v121snd = _C.R.v121snd || []).push("mouse:pc-inside");
            setTimeout(() => {
              typeof _C.ft === "function" && _C.ft();
            }, 0);
          }
        },
        true,
      );
    })();
  })();
})();
