// v126 DTB OS v1.0 desktop chrome, icons, scroll & Search Browser (SB_*)
(function () {
  "use strict";
  const _C = (window._YDTB_CORE = window._YDTB_CORE || {});
  const _OS = (_C._dtbOs = _C._dtbOs || {});

    _OS.ok = ok;
    _OS.dImg = dImg;
    _OS.pressed = pressed;
    _OS.hit = hit;
    _OS.perfSkip = perfSkip;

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
    _OS.DTB = {};
    for (const k in DTB_SRC) {
      const im = new Image();
      im.src = DTB_SRC[k];
      _OS.DTB[k] = im;
    }
    window.__DTB = {
      DTB: _OS.DTB,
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
      state: () => ({ L: _C.currentScreen, set: _OS.DTBSET, hits: _C.uiHitboxes.dtbHits || null }),
    };
    function ok(im) {
      return im && im.complete && im.naturalWidth;
    }
    function dim(im, x, y, w_, h_, al) {
      if (!ok(im)) return;
      _C.ctx2d.save();
      _C.ctx2d.globalAlpha = al;
      _C.M2(im, x, y, w_, h_);
      _C.ctx2d.restore();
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
    const PALE = "rgb(170,184,214)", GREEN = "rgb(96,214,120)";
    _OS.GOLD = "rgb(246,196,83)";
    _OS.CREAM = "rgb(236,232,214)";

    /* ---------- shared window chrome (generated window image) ---------- */
    function dtbWindow(appTitle) {
      _C.ctx2d.fillStyle = "rgb(5,6,9)";
      _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8);
      dImg(_OS.DTB.window, 0, 0, _C.S, _C.X);
      _C.an("DTB OS", 31, 12.5, 1.5, _OS.CREAM, 1, "T");
      const bx = 31 + _C.wt("DTB OS", 1.5, "T") + 5;
      dImg(_OS.DTB.pill_purple, bx, 10.5, 25, 11.5);
      _C.drawPixelText("v1.0", bx + 12.5, 13.6, 1, "rgb(255,255,255)", 1, "S");
      if (appTitle) {
        const tw = _C.wt(appTitle, 1.2, "T");
        _C.an(appTitle, 252 - tw, 13, 1.2, "rgb(196,210,240)", 1, "T");
      }
      _C.uiHitboxes.back = _C.uiHitboxes.playBack = { x: 256, y: 4, w: 28, h: 26, lab: "X" };
      _C.uiHitboxes.pcClose = { x: 256, y: 4, w: 28, h: 26, lab: "X" };
    }
    function dtbBackBtn(key, x, y, label) {
      const r = { x, y, w: 46, h: 18, lab: label || "BACK" };
      dImg(_OS.DTB.back, x, y, 18, 18);
      _C.an(label || "BACK", x + 21, y + 5.5, 1.2, _OS.CREAM, 1, "T");
      if (pressed(key)) {
        _C.ctx2d.fillStyle = "rgba(255,255,255,0.18)";
        _C.ctx2d.fillRect(x, y, r.w, 18);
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
      const im = _OS.DTB["btn_" + spr];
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
        _C.ctx2d.save();
        _C.ctx2d.drawImage(ring, x, y, w_, h_);
        _C.ctx2d.restore();
        return;
      }
      g.globalCompositeOperation = "source-over";
      _C.ctx2d.save();
      _C.ctx2d.drawImage(c, x, y, w_, h_);
      _C.ctx2d.restore();
    }
    function dskArrowRects() {
      const [sx0, , sx1] = DSK.sb;
      return {
        up: [sx0 - 3, DSK.view[1] + 6, sx1 + 3, DSK.view[1] + 28],
        down: [sx0 - 3, DSK.view[3] - 28, sx1 + 3, DSK.view[3] - 6],
      };
    }
    function dskRetroRect(x0, y0, x1, y1, fill, hi, lo) {
      _C.ctx2d.fillStyle = fill;
      _C.ctx2d.fillRect(dx(x0), dy(y0), dx(x1) - dx(x0), dy(y1) - dy(y0));
      _C.ctx2d.fillStyle = hi;
      _C.ctx2d.fillRect(dx(x0), dy(y0), dx(x1) - dx(x0), 0.8);
      _C.ctx2d.fillRect(dx(x0), dy(y0), 0.8, dy(y1) - dy(y0));
      _C.ctx2d.fillStyle = lo;
      _C.ctx2d.fillRect(dx(x0), dy(y1) - 0.8, dx(x1) - dx(x0), 0.8);
      _C.ctx2d.fillRect(dx(x1) - 0.8, dy(y0), 0.8, dy(y1) - dy(y0));
    }
    function dskArrow(r, dir, key) {
      const [x0, y0, x1, y1] = r;
      const pr = pressed(key);
      dskRetroRect(x0, y0, x1, y1, pr ? "rgb(150,142,120)" : "rgb(196,188,164)", "rgb(236,230,210)", "rgb(96,90,74)");
      const cx = (dx(x0) + dx(x1)) / 2,
        cy = (dy(y0) + dy(y1)) / 2,
        s = 3.2;
      _C.ctx2d.fillStyle = "rgb(30,28,40)";
      _C.ctx2d.beginPath();
      if (dir < 0) {
        _C.ctx2d.moveTo(cx, cy - s * 0.8);
        _C.ctx2d.lineTo(cx - s, cy + s * 0.6);
        _C.ctx2d.lineTo(cx + s, cy + s * 0.6);
      } else {
        _C.ctx2d.moveTo(cx, cy + s * 0.8);
        _C.ctx2d.lineTo(cx - s, cy - s * 0.6);
        _C.ctx2d.lineTo(cx + s, cy - s * 0.6);
      }
      _C.ctx2d.closePath();
      _C.ctx2d.fill();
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
      _C.ctx2d.beginPath();
      P.forEach(([x, y], i) => (i ? _C.ctx2d.lineTo(dx(x), dy(y)) : _C.ctx2d.moveTo(dx(x), dy(y))));
      _C.ctx2d.closePath();
      _C.ctx2d.clip();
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
      _C.ctx2d.save();
      _OS.rr(r.x, r.y, r.w, r.h, rad);
      _C.ctx2d.fillStyle = isPressed ? "rgba(255,255,255,0.20)" : "rgba(255,244,200,0.10)";
      _C.ctx2d.fill();
      _C.ctx2d.strokeStyle = isPressed ? "rgba(255,255,255,0.75)" : "rgba(255,240,190,0.55)";
      _C.ctx2d.lineWidth = isPressed ? 1.6 : 1.2;
      _C.ctx2d.stroke();
      _C.ctx2d.restore();
    }
    _C.vk = function () {
      DSKS.lastL = "pc";
      _C.ctx2d.fillStyle = "rgb(5,6,9)";
      _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8);
      dImg(D6IMG, _C.es.x, _C.es.y, _C.es.w, _C.es.h);
      _C.uiHitboxes.monitor = { x: _C.es.x, y: _C.es.y, w: _C.es.w, h: _C.es.h };
      _C.uiHitboxes.pcGlass = { ..._C.Ai };
      /* old desktop keys are gone from the 6-button desktop */
      _C.uiHitboxes.pcPay = null;
      _C.uiHitboxes.pcBills = null;
      _C.uiHitboxes.pcData = null;
      _C.uiHitboxes.dskUp = null;
      _C.uiHitboxes.dskDown = null;
      _C.uiHitboxes.dskTrack = null;
      _C.uiHitboxes.dskThumb = null;
      _C.uiHitboxes.dskView = null;
      for (const key of ["pcBank", "pcTrader", "pcSets", "pcStores", "pcNet", "pcOther"]) {
        const r = d6Rect(key);
        _C.uiHitboxes[key] = r;
        if (_C.nl(key, r.x, r.y, r.w, r.h) || pressed(key)) d6Highlight(r, pressed(key), 5);
      }
      _C.uiHitboxes.pcClose = d6Rect("pcClose");
      if (_C.nl("pcClose", _C.uiHitboxes.pcClose.x, _C.uiHitboxes.pcClose.y, _C.uiHitboxes.pcClose.w, _C.uiHitboxes.pcClose.h) || pressed("pcClose"))
        d6Highlight(_C.uiHitboxes.pcClose, pressed("pcClose"), 2);
      _C.uiHitboxes.back = null; /* no separate BACK button on the painted desktop; [X] closes the PC */
      _C.uiHitboxes.d6 = {
        bank: _C.uiHitboxes.pcBank,
        trader: _C.uiHitboxes.pcTrader,
        sets: _C.uiHitboxes.pcSets,
        stores: _C.uiHitboxes.pcStores,
        net: _C.uiHitboxes.pcNet,
        other: _C.uiHitboxes.pcOther,
        close: _C.uiHitboxes.pcClose,
      };
    };
    /* v127 WIP: desktop is non-scrollable; pointer capture only forwards taps */
    const DSKP = { id: null, sx: 0, sy: 0, moved: false };
    function dskActive() {
      return _C.currentScreen === "pc" && !_C.ee;
    }
    function perfSkip() {
      if (_C.ee && !_C.Ae) {
        _C.ad();
        typeof _C.renderMenuFrame === "function" && _C.renderMenuFrame();
      }
      return !!_C.ee;
    }
    addEventListener(
      "pointerdown",
      (ev) => {
        if (_C.currentScreen === "pc" && _C.ee) perfSkip();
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
        if (_C.currentScreen === "pc" && _C.ee) perfSkip(); /* tap began while the CRT entry was still running */
        if (!dskActive()) return;
        ev.stopImmediatePropagation();
        ev.preventDefault();
        if (DSKP.moved) {
          return;
        }
        const p = _C.lc(ev);
        try {
          _C.handleMenuTap(p);
        } catch (err) {
          console.error("dtb desk tap", err);
        }
        typeof _C.renderMenuFrame === "function" && _C.renderMenuFrame();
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
    const _kk = _C.handlePcDesktopTap;
    _C.handlePcDesktopTap = function (t, e) {
      if (e(_C.uiHitboxes.pcSets, 0)) {
        _C.Zr = { key: "pcSets", t: performance.now() };
        _C.dt += 1;
        _C.playSampledSfx("mouse", 0.9);
        (_C.R.v121snd = _C.R.v121snd || []).push("mouse:pc-icon");
        _C.Le = "pc";
        _OS.DTBSET.view = "overview";
        _OS.DTBSET.popup = null;
        _C.startScreenTransition("iris", "pcsets", { dir: "in", focus: _C.uiHitboxes.pcSets || _C.xr("pc") });
        (_C.R.menu = _C.R.menu || []).push("pc>cardsets");
        return;
      }
      return _kk(t, e);
    };

    /* ---------- app windows: Paycheck, Bills, Stores, Data ---------- */
    function rowPlate(x, y, w_, h_, al) {
      dim(_OS.DTB.row, x, y, w_, h_, al == null ? 1 : al);
    }
    _C.drawPaycheckScreen = function () {
      _C.t0();
      dtbWindow("PAYCHECK");
      const t = _C.vi();
      _C.drawPixelText((t.mon || "").slice(5) + "  -  " + (t.sun || "").slice(5), _C.S / 2, 44, 1.3, PALE, 1);
      const e = [
        ["BASE PAY", t.base],
        ["DAYS PLAYED " + t.days.length, t.dayPay],
        ["LEVELS WON " + t.wins, t.winPay],
        ["QUESTS " + t.quests, t.questPay],
      ];
      let n = 84;
      e.forEach(([l, o]) => {
        rowPlate(14, n - 17, 260, 34);
        _C.drawPixelText(l, 90, n, 1.5, _OS.CREAM, 1);
        _C.drawPixelText(String(o) + " " + _C.De, 232, n, 1.6, _C.Bn, 1);
        n += 36;
      });
      rowPlate(14, n - 17, 260, 38);
      _C.drawPixelText("THIS WEEK", 90, n + 2, 1.7, _OS.GOLD, 1);
      _C.drawPixelText(String(t.total) + " " + _C.De, 232, n + 2, 2, _C.Bn, 1);
      n += 52;
      if (t.paid) _C.drawPixelText("PAID " + t.paidAmt + " " + _C.De, _C.S / 2, n, 1.7, _C.Bn, 1);
      else if (t.canCollect) {
        _C.drawPixelText("PAYDAY TODAY", _C.S / 2, n, 1.7, _OS.CREAM, 1);
        _C.uiHitboxes.collect = { x: 74, y: n + 16, w: 140, h: 32, lab: "COLLECT" };
        rowPlate(74, n + 16, 140, 32);
        _C.drawPixelText("COLLECT", _C.S / 2, n + 32, 1.6, GREEN, 1);
      } else _C.drawPixelText("NEXT PAYDAY IN " + t.daysLeft + " DAY" + (t.daysLeft === 1 ? "" : "S"), _C.S / 2, n, 1.5, PALE, 1);
      _C.drawPixelText("YOUR WORTH  " + _C.formatWorth(_C.ht) + " " + _C.De, _C.S / 2, 492, 1.4, _C.Bn, 1);
    };
    _C.drawPcBillsScreen = function () {
      _C.t0();
      _C.refreshRentStatus();
      dtbWindow("BILLS");
      const t = _C.we(_C.xo()),
        e = [],
        n = [];
      for (let s = -21; s <= 21; s++) n.push(_C.we(_C.dr(_C.xo(), s)));
      n.forEach((s) => {
        (_C.getBillsForDate(s).items || []).forEach((u) => e.push(u));
      });
      e.sort((s, f) => (s.iso < f.iso ? -1 : s.iso > f.iso ? 1 : 0));
      const l = new Set(),
        o = [];
      e.forEach((s) => {
        const f = s.kind + "@" + s.iso;
        l.has(f) || (l.add(f), (!s.paid || s.price > 0 || s.overdue || s.due || s.early) && o.push(s));
      });
      const i = o.filter((s) => s.overdue || s.due || s.early || (s.paid && s.iso === t)).slice(0, 6);
      _C.uiHitboxes.billRows = [];
      _C.uiHitboxes.billShown = [];
      if (!i.length) {
        _C.drawPixelText("NO BILLS DUE", _C.S / 2, 120, 1.7, _OS.CREAM, 1);
        return;
      }
      let c = 70;
      i.forEach((s) => {
        const u = s.free && s.kind === "elec" ? "ELECTRIC FREE" : s.label || (s.kind === "rent" ? "RENT" : "ELECTRIC");
        rowPlate(12, c - 14, 264, 44, s.paid ? 0.7 : 1);
        _C.drawPixelText(u, 90, c - 2, 1.3, s.overdue ? _C._1 : _OS.CREAM, 1);
        _C.drawPixelText((s.iso || "").slice(5), 90, c + 12, 1.2, PALE, 1);
        _C.uiHitboxes.billShown.push({ lab: u, right: s.paid ? "PAID" : s.price + " W", paid: !!s.paid });
        if (s.paid) _C.drawPixelText("PAID", 232, c + 4, 1.5, _C.i0, 1);
        else _C.drawPixelText(s.price + " " + _C.De, 232, c + 4, 1.5, _C.Bn, 1);
        if (!s.paid && s.price > 0)
          _C.uiHitboxes.billRows.push({ x: 200, y: c + 8, w: 68, h: 18, lab: "PAY", kind: s.kind, iso: s.iso, act: "paybill" });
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
      _C.ctx2d.beginPath();
      if (_C.ctx2d.roundRect) _C.ctx2d.roundRect(x, y, w_, h_, r);
      else {
        _C.ctx2d.moveTo(x + r, y);
        _C.ctx2d.arcTo(x + w_, y, x + w_, y + h_, r);
        _C.ctx2d.arcTo(x + w_, y + h_, x, y + h_, r);
        _C.ctx2d.arcTo(x, y + h_, x, y, r);
        _C.ctx2d.arcTo(x, y, x + w_, y, r);
        _C.ctx2d.closePath();
      }
    }
    /* text helper: y is the vertical CENTER; glyph ink box is optically centered with actualBoundingBox metrics */
    function sbT(txt, x, cy, px, color, align, weight) {
      txt = String(txt);
      _C.ctx2d.save();
      _C.ctx2d.font = (weight || "400") + " " + px + "px " + SB_FONT;
      const m = _C.ctx2d.measureText(txt);
      const asc = m.actualBoundingBoxAscent,
        desc = m.actualBoundingBoxDescent;
      _C.ctx2d.textAlign = align || "left";
      _C.ctx2d.textBaseline = "alphabetic";
      _C.ctx2d.fillStyle = color;
      _C.ctx2d.fillText(txt, x, cy + (asc - desc) / 2);
      _C.ctx2d.restore();
      return m.width;
    }
    function sbW(txt, px, weight) {
      _C.ctx2d.save();
      _C.ctx2d.font = (weight || "400") + " " + px + "px " + SB_FONT;
      const w_ = _C.ctx2d.measureText(String(txt)).width;
      _C.ctx2d.restore();
      return w_;
    }
    function sbClampScroll(v) {
      return Math.max(0, Math.min(SB.max, v));
    }
    _C.drawPcStoresMenu = function () {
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
      _C.ctx2d.save();
      /* ---------- page content (scrolls) ---------- */
      _C.ctx2d.fillStyle = "#ffffff";
      _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8);
      _C.ctx2d.save();
      _C.ctx2d.beginPath();
      _C.ctx2d.rect(0, TOP, _C.S, VH);
      _C.ctx2d.clip();
      const Y = (cy0) => TOP + cy0 - SB.scroll;
      /* DTB wordmark */
      const logoPx = 46,
        letters = [
          ["D", "#4285F4"],
          ["T", "#EA4335"],
          ["B", "#34A853"],
        ];
      _C.ctx2d.save();
      _C.ctx2d.font = "700 " + logoPx + "px " + SB_FONT;
      const lw = letters.map((l) => _C.ctx2d.measureText(l[0]).width),
        lsp = -1.5;
      const total = lw[0] + lw[1] + lw[2] + 2 * lsp;
      let lx = cx - total / 2;
      const lcy = Y(62);
      letters.forEach((l, i) => {
        const m = _C.ctx2d.measureText(l[0]);
        _C.ctx2d.textAlign = "left";
        _C.ctx2d.textBaseline = "alphabetic";
        _C.ctx2d.fillStyle = l[1];
        _C.ctx2d.fillText(l[0], lx, lcy + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
        lx += lw[i] + lsp;
      });
      _C.ctx2d.restore();
      SB.logo = { x: cx - total / 2, w: total, cy: 62 };
      /* search pill */
      const pw = 236,
        ph = 32,
        px0 = cx - pw / 2,
        pcy = 116,
        py0 = pcy - ph / 2;
      _C.ctx2d.save();
      _C.ctx2d.shadowColor = "rgba(32,33,36,0.22)";
      _C.ctx2d.shadowBlur = 5;
      _C.ctx2d.shadowOffsetY = 1.5;
      sbRR(px0, Y(py0), pw, ph, ph / 2);
      _C.ctx2d.fillStyle = "#ffffff";
      _C.ctx2d.fill();
      _C.ctx2d.restore();
      sbRR(px0, Y(py0), pw, ph, ph / 2);
      _C.ctx2d.strokeStyle = "#dfe1e5";
      _C.ctx2d.lineWidth = 1;
      _C.ctx2d.stroke();
      /* magnifier, optically centered: circle + handle bounding box centered on pill center */
      const mr = 4.2,
        mcx = px0 + 18,
        mcy = Y(pcy) - 1.2;
      _C.ctx2d.save();
      _C.ctx2d.strokeStyle = "#9aa0a6";
      _C.ctx2d.lineWidth = 1.5;
      _C.ctx2d.lineCap = "round";
      _C.ctx2d.beginPath();
      _C.ctx2d.arc(mcx, mcy, mr, 0, Math.PI * 2);
      _C.ctx2d.stroke();
      _C.ctx2d.beginPath();
      _C.ctx2d.moveTo(mcx + mr * 0.72, mcy + mr * 0.72);
      _C.ctx2d.lineTo(mcx + mr * 0.72 + 4.2, mcy + mr * 0.72 + 4.2);
      _C.ctx2d.stroke();
      _C.ctx2d.restore();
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
          _C.ctx2d.fillStyle = "#1a73e8";
          _C.ctx2d.fillRect(tx, Y(tcy + 11), wdt, 2);
        }
        SB.tabs.push({ lab: t[0], x: tx, w: wdt });
        tx += wdt + 20;
      });
      _C.ctx2d.fillStyle = "#ebebeb";
      _C.ctx2d.fillRect(0, Y(168), _C.S, 1);
      sbT("About 5 results (0.04 s)", 18, Y(181), 10, "#4d5156", "left", "500");
      /* results */
      const RH = 88,
        R0 = 196;
      SB.rows = [];
      _C.uiHitboxes.storeRows = [];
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
        _C.ctx2d.beginPath();
        _C.ctx2d.arc(bcx, bcy, br, 0, Math.PI * 2);
        _C.ctx2d.fillStyle = r.col;
        _C.ctx2d.fill();
        sbT(r.letter, bcx, bcy - 0.5, 12.5, "#ffffff", "center", "700");
        sbT(r.site, 48, top + 11.5, 11, "#202124", "left", "500");
        sbT(r.crumb, 48, top + 22.5, 9.75, "#3c4043", "left", "500");
        sbT(r.title, 18, top + 42, 14.5, "#1a0dab", "left", "500");
        sbT(r.snip[0], 18, top + 59.5, 11, "#3c4043", "left", "500");
        sbT(r.snip[1], 18, top + 73.5, 11, "#3c4043", "left", "500");
        _C.ctx2d.fillStyle = "#f1f3f4";
        _C.ctx2d.fillRect(18, top + RH - 0.5, _C.S - 36, 1);
        SB.rows.push({ id: r.id, y: ry });
        /* clipped hitbox: only the part visible inside the scroll viewport below the fixed chrome */
        const hy0 = Math.max(top, TOP),
          hy1 = Math.min(top + RH, _C.X);
        if (hy1 - hy0 > 6) _C.uiHitboxes.storeRows.push({ x: 0, y: hy0, w: _C.S, h: hy1 - hy0, id: r.id, soon: false, lab: r.lab });
      });
      /* footer */
      const fy = R0 + 5 * RH;
      _C.ctx2d.fillStyle = "#f8f9fa";
      _C.ctx2d.fillRect(0, Y(fy), _C.S, 400);
      _C.ctx2d.fillStyle = "#ebebeb";
      _C.ctx2d.fillRect(0, Y(fy), _C.S, 1);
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
        _C.ctx2d.beginPath();
        _C.ctx2d.arc(dxp, Y(fcy), k === 0 ? 3.2 : 2.4, 0, Math.PI * 2);
        _C.ctx2d.fillStyle = k === 0 ? "#4285F4" : "#dadce0";
        _C.ctx2d.fill();
      }
      sbT("End of results", cx, Y(fy + 60), 10.5, "#4d5156", "center", "500");
      SB.contentH = fy + 86;
      SB.max = Math.max(0, SB.contentH - VH);
      if (SB.scroll > SB.max) SB.scroll = SB.max;
      _C.ctx2d.restore();
      /* scrollbar indicator */
      if (SB.max > 0) {
        const th = Math.max(22, (VH * VH) / SB.contentH),
          ty = TOP + (VH - th) * (SB.scroll / SB.max);
        sbRR(_C.S - 4.5, ty + 1, 3, th - 2, 1.5);
        _C.ctx2d.fillStyle = "rgba(95,99,104,0.45)";
        _C.ctx2d.fill();
      }
      /* ---------- fixed browser chrome ---------- */
      _C.ctx2d.fillStyle = "#f1f3f4";
      _C.ctx2d.fillRect(-4, -4, _C.S + 8, TOP + 4);
      _C.ctx2d.fillStyle = "#dadce0";
      _C.ctx2d.fillRect(0, TOP - 1, _C.S, 1);
      const abx = 8,
        aby = 7,
        abw = 238,
        abh = 24,
        abcy = aby + abh / 2;
      sbRR(abx, aby, abw, abh, abh / 2);
      _C.ctx2d.fillStyle = "#ffffff";
      _C.ctx2d.fill();
      /* padlock */
      const lkx = abx + 15;
      _C.ctx2d.save();
      _C.ctx2d.strokeStyle = "#5f6368";
      _C.ctx2d.lineWidth = 1.1;
      _C.ctx2d.beginPath();
      _C.ctx2d.arc(lkx, abcy - 1.6, 2.3, Math.PI, 0);
      _C.ctx2d.stroke();
      _C.ctx2d.fillStyle = "#5f6368";
      sbRR(lkx - 3.4, abcy - 1.6, 6.8, 5.2, 1);
      _C.ctx2d.fill();
      _C.ctx2d.restore();
      sbT("dtb.home/search?q=stores", lkx + 10, abcy, 11.5, "#202124", "left", "500");
      /* close button */
      const cb = { x: 254, y: 5, w: 28, h: 28 },
        ccx = cb.x + cb.w / 2,
        ccy = cb.y + cb.h / 2;
      const pr = !!(typeof _C.Zr !== "undefined" && _C.Zr && _C.Zr.key === "pcClose" && performance.now() - _C.Zr.t < 220);
      _C.ctx2d.beginPath();
      _C.ctx2d.arc(ccx, ccy, 12, 0, Math.PI * 2);
      _C.ctx2d.fillStyle = pr ? "#f6c9c5" : "#fce8e6";
      _C.ctx2d.fill();
      _C.ctx2d.save();
      _C.ctx2d.strokeStyle = "#d93025";
      _C.ctx2d.lineWidth = 1.8;
      _C.ctx2d.lineCap = "round";
      _C.ctx2d.beginPath();
      _C.ctx2d.moveTo(ccx - 4, ccy - 4);
      _C.ctx2d.lineTo(ccx + 4, ccy + 4);
      _C.ctx2d.moveTo(ccx + 4, ccy - 4);
      _C.ctx2d.lineTo(ccx - 4, ccy + 4);
      _C.ctx2d.stroke();
      _C.ctx2d.restore();
      const cf = { x: cb.x - 2, y: 0, w: cb.w + 6, h: TOP - 1, lab: "X" };
      _C.uiHitboxes.pcClose = cf;
      _C.uiHitboxes.back = cf;
      _C.uiHitboxes.playBack = cf;
      _C.ctx2d.restore();
    };
    function sbHit(r, t, e) {
      return r && t >= r.x && t <= r.x + r.w && e >= r.y && e <= r.y + r.h;
    }
    function sbActive() {
      return _C.currentScreen === "pcstores" && !_C.ee;
    }
    let sbDown = null;
    addEventListener(
      "pointerdown",
      (ev) => {
        if (_C.currentScreen === "pc") {
          const p = _C.lc(ev);
          if (
            _C.uiHitboxes.pcStores &&
            p.x >= _C.uiHitboxes.pcStores.x &&
            p.x <= _C.uiHitboxes.pcStores.x + _C.uiHitboxes.pcStores.w &&
            p.y >= _C.uiHitboxes.pcStores.y &&
            p.y <= _C.uiHitboxes.pcStores.y + _C.uiHitboxes.pcStores.h
          )
            SB.fromDesk = true;
        }
        if (_C.currentScreen === "pcstores" && _C.ee) {
          if (typeof _C.ad === "function" && !_C.Ae) {
            _C.ad();
            typeof _C.renderMenuFrame === "function" && _C.renderMenuFrame();
          }
        }
        if (_C.currentScreen !== "pcstores") return;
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
        if (!sbDown || sbDown.id !== ev.pointerId || _C.currentScreen !== "pcstores") return;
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
        if (_C.currentScreen === "pcstores") ev.stopImmediatePropagation();
        return;
      }
      const dn = sbDown;
      sbDown = null;
      SB.drag = false;
      if (_C.currentScreen !== "pcstores") return;
      ev.stopImmediatePropagation();
      ev.preventDefault();
      if (cancel) return;
      if (dn.moved) {
        if (performance.now() - dn.lt < 80) SB.vel = Math.max(-40, Math.min(40, dn.vy));
        return;
      }
      if (_C.ee || Math.hypot(ev.clientX - dn.x, ev.clientY - dn.y) > 14) return;
      const p = _C.lc(ev);
      if ((_C.uiHitboxes.back && sbHit(_C.uiHitboxes.back, p.x, p.y)) || (_C.uiHitboxes.pcClose && sbHit(_C.uiHitboxes.pcClose, p.x, p.y))) {
        _C.Zr = { key: "pcClose", t: performance.now() };
        const l = _C.Le || "pc";
        SB.was = false;
        SB.scroll = 0;
        SB.vel = 0;
        _C.Le = null;
        _C.transitionToScreen(l);
        _C.Xn();
        (_C.R.menu = _C.R.menu || []).push("pcstores>" + l);
        return;
      }
      if (p.y < SB.top) return;
      const n = (_C.uiHitboxes.storeRows || []).find((l) => sbHit(l, p.x, p.y));
      if (n && (n.id === "furn" || n.id === "pet" || n.id === "packs" || n.id === "row" || n.id === "homes")) {
        SB.was = false;
        SB.vel = 0;
        _C.uf = null;
        _C.Le = "pcstores";
        _C.dt += 1;
        _C.playSampledSfx("mouse", 0.9);
        (_C.R.v121snd = _C.R.v121snd || []).push("mouse:stores-row");
        const l = n.id === "packs" ? "cardshop" : n.id === "row" ? "rowsite" : n.id;
        _C.startScreenTransition("iris", l, { dir: "in", focus: n });
      }
    }
    addEventListener("pointerup", (ev) => sbRelease(ev, false), true);
    addEventListener("pointercancel", (ev) => sbRelease(ev, true), true);
    addEventListener(
      "wheel",
      (ev) => {
        if (_C.currentScreen !== "pcstores" || _C.ee) return;
        ev.preventDefault();
        SB.vel = 0;
        SB.scroll = sbClampScroll(SB.scroll + ev.deltaY * 0.3);
      },
      { passive: false, capture: true },
    );
    const _ftSB = _C.renderMenuFrame;
    _C.renderMenuFrame = function () {
      const r = _ftSB.apply(this, arguments);
      if (_C.currentScreen !== "pcstores" && !_C.ee) SB.was = false;
      return r;
    };
    try {
      window.__SB = SB;
    } catch (_) {}
    _C.drawDataProfileScreen = function () {
      dtbWindow("DATA");
      const t = (typeof _C.qs === "function" && _C.qs()) || "";
      _C.drawPixelText("MOVE-IN DATE", _C.S / 2, 50, 1.3, PALE, 1);
      _C.drawPixelText(t || "\u2014", _C.S / 2, 66, 1.7, _C.Bn, 1);
      _C.drawPixelText("LEVELS BEATEN", _C.S / 2, 94, 1.3, PALE, 1);
      _C.drawPixelText("COMING SOON", _C.S / 2, 108, 1.3, _OS.CREAM, 1);
      _C.drawPixelText("BALLS DROPPED", _C.S / 2, 132, 1.3, PALE, 1);
      _C.drawPixelText("COMING SOON", _C.S / 2, 146, 1.3, _OS.CREAM, 1);
      _C.drawPixelText("COLLECTED " + _C.up() + " / " + _C.Ka.length, _C.S / 2, 178, 1.5, _OS.GOLD, 1);
      _C.uiHitboxes.dataRows = [];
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
        _C.an(f, o + 8, l + 10, f.length > 20 ? 1.1 : d, _OS.CREAM, 1);
        const uw = _C.wt(u, d);
        _C.an(u, o + i - 8 - uw, l + 10, d, s ? _C.i0 : _OS.CREAM, 1);
        _C.uiHitboxes.dataRows.push({ id: e.id, n: e.prog.n, total: e.prog.total, x: o, y: l, w: i, h: c });
      });
    };

    /* ---------- OTHER: black-and-green Matrix console (approved code-rendered exception) ---------- */
    const MTX_CHARS = "ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789Z:*+-<>=|#";
    let mtxCols = null;
    _C.drawPcOtherMenu = function () {
      _C.ctx2d.fillStyle = "#000";
      _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8);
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
      _C.ctx2d.save();
      _C.ctx2d.font = "8px monospace";
      _C.ctx2d.textAlign = "center";
      _C.ctx2d.textBaseline = "top";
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
          _C.ctx2d.fillStyle = k === 0 ? "rgba(190,255,200," + al + ")" : "rgba(0,220,70," + al + ")";
          _C.ctx2d.fillText(ch, i * cw + cw / 2, y);
        }
      }
      _C.ctx2d.restore();
      _C.ctx2d.fillStyle = "rgba(0,0,0,0.55)";
      _C.ctx2d.fillRect(0, 0, _C.S, _C.X);
      const G_ = "rgb(60,255,110)",
        GD = "rgb(0,170,60)",
        GB = "rgb(170,255,190)";
      _C.ctx2d.save();
      _C.ctx2d.font = "8px monospace";
      /* console header */
      _C.ctx2d.fillStyle = GD;
      _C.ctx2d.textAlign = "left";
      _C.ctx2d.textBaseline = "top";
      _C.ctx2d.fillText("DTB OS v1.0 // tty1", 10, 8);
      _C.ctx2d.textAlign = "right";
      _C.ctx2d.fillText("[X]", _C.S - 12, 8);
      _C.uiHitboxes.back = _C.uiHitboxes.playBack = { x: _C.S - 36, y: 2, w: 34, h: 22, lab: "X" };
      _C.uiHitboxes.pcClose = { x: _C.S - 36, y: 2, w: 34, h: 22, lab: "X" };
      _C.ctx2d.strokeStyle = "rgba(0,200,70,0.6)";
      _C.ctx2d.lineWidth = 1;
      _C.ctx2d.beginPath();
      _C.ctx2d.moveTo(8, 22.5);
      _C.ctx2d.lineTo(_C.S - 8, 22.5);
      _C.ctx2d.stroke();
      _C.ctx2d.textAlign = "left";
      _C.ctx2d.fillStyle = G_;
      _C.ctx2d.fillText("guest@dtb:~$ other --list", 12, 32);
      _C.ctx2d.fillStyle = GD;
      _C.ctx2d.fillText("5 utilities found. select one:", 12, 46);
      _C.ctx2d.restore();
      _C.drawPixelText("OTHER", _C.S / 2, 66, 2.4, G_, 1, "T");
      const t = [
        ["how", "HOW TO PLAY"],
        ["set", "SETTINGS"],
        ["dev", "DEV"],
        ["led", "DESIGNER"],
        ["data", "DATA"],
      ];
      _C.uiHitboxes.otherRows = [];
      t.forEach((e, n) => {
        const l = 92 + n * 44,
          o = 24,
          i = 240,
          c = 38;
        _C.ctx2d.fillStyle = "rgba(0,20,6,0.85)";
        _C.ctx2d.fillRect(o, l, i, c);
        _C.ctx2d.strokeStyle = "rgba(0,230,80,0.85)";
        _C.ctx2d.lineWidth = 1;
        _C.ctx2d.strokeRect(o + 0.5, l + 0.5, i - 1, c - 1);
        _C.ctx2d.save();
        _C.ctx2d.font = "9px monospace";
        _C.ctx2d.textAlign = "left";
        _C.ctx2d.textBaseline = "middle";
        _C.ctx2d.fillStyle = GD;
        _C.ctx2d.fillText("[" + (n + 1) + "]", o + 8, l + c / 2 + 1);
        _C.ctx2d.fillStyle = G_;
        _C.ctx2d.fillText(">", o + 30, l + c / 2 + 1);
        _C.ctx2d.restore();
        _C.drawPixelText(e[1], _C.S / 2 + 12, l + 16, 1.7, GB, 1, "T", i - 50);
        _C.uiHitboxes.otherRows.push({ x: o, y: l, w: i, h: c, id: e[0], lab: e[1] });
      });
      _C.ctx2d.save();
      _C.ctx2d.font = "9px monospace";
      _C.ctx2d.textAlign = "left";
      _C.ctx2d.textBaseline = "top";
      _C.ctx2d.fillStyle = G_;
      const blink = Math.floor(performance.now() / 500) % 2 === 0;
      _C.ctx2d.fillText("guest@dtb:~$ _".replace("_", blink ? "_" : " "), 12, 318);
      _C.ctx2d.fillStyle = GD;
      _C.ctx2d.fillText("tap [X] or BACK to return to desktop", 12, 470);
      _C.ctx2d.restore();
      /* scanlines */
      _C.ctx2d.fillStyle = "rgba(0,0,0,0.18)";
      for (let y = 0; y < _C.X; y += 3) _C.ctx2d.fillRect(0, y, _C.S, 1);
    };

    /* ---------- CARD SETS (#14) ---------- */
    _OS.DTBSET = { view: "overview", set: 0, popup: null, card: null };
})();
