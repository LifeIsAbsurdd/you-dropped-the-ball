// v126 DTB OS dtb6Apps (Paycheck, Bills, Ledger, Bank & Settings apps)
(function () {
  "use strict";
  const _C = (window._YDTB_CORE = window._YDTB_CORE || {});
  const _OS = (_C._dtbOs = _C._dtbOs || {});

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
        const pr = _OS.pressed("dtb6Back");
        _OS.rrFill(x, y, w_, h_, 4, pr ? "#3a4aa8" : "#1c2560");
        _OS.rrStroke(x, y, w_, h_, 4, "#6f80e0", 1);
        _OS.csT("< " + (label || "BACK"), x + w_ / 2, y + h_ / 2 + 0.3, 5.6, "#e6ebff", "center", _OS.F_PX);
        return { x: x - 3, y: y - 3, w: w_ + 6, h: h_ + 6, lab: "BACK", act: "back" };
      }
      function panel(x, y, w_, h_) {
        _C.a.save();
        _C.a.shadowColor = "#070a1c";
        _C.a.shadowOffsetY = 2;
        _OS.rrFill(x, y, w_, h_, 7, "#070a1c");
        _C.a.restore();
        _OS.rrFill(
          x,
          y,
          w_,
          h_,
          7,
          _OS.vGrad(x, y, h_, [
            [0, "#1f2968"],
            [1, "#161d4c"],
          ]),
        );
        _OS.rrStroke(x, y, w_, h_, 7, "#3d4da0", 1.5);
      }
      function actionBtn(x, y, w_, h_, label, key, enabled, hits, act, data) {
        const pr = _OS.pressed(key);
        _OS.rrFill(x, y, w_, h_, 5, enabled ? (pr ? "#3aa856" : "#2c9e49") : "#2a2f55");
        _OS.rrStroke(x, y, w_, h_, 5, enabled ? "#9af5a8" : "#454c80", 1);
        _OS.csT(label, x + w_ / 2, y + h_ / 2 + 0.3, 5.8, enabled ? "#ffffff" : "#8f97c8", "center", _OS.F_PX, false, 0.8);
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
        _OS.perfLayer("bkScan", (g) => {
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
          _OS.vGrad(x, y, h_, [
            [0, "#e2c373"],
            [0.5, "#b8903f"],
            [1, "#7d6126"],
          ]),
        );
        bkFill(x + 1.4, y + 1.4, w_ - 2.8, h_ - 2.8, c - 1, "#1a1408");
        bkFill(x + 2.4, y + 2.4, w_ - 4.8, h_ - 4.8, c - 1.5, _OS.vGrad(x, y, h_, fillStops));
        bkStroke(x + 3.6, y + 3.6, w_ - 7.2, h_ - 7.2, c - 2, "rgba(217,178,90,0.35)", 0.6);
      }
      function bkHeader(hits, title, backLabel) {
        /* full-width header bar */
        _C.a.fillStyle = _OS.vGrad(0, 0, 46, [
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
        const prB = _OS.pressed("dtb6Back");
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
        _OS.csT("< " + (backLabel || "BACK"), bx + bw / 2, by + bh / 2 + 0.5, 6.2, BK_GOLD_HI, "center", _OS.F_PX, false, 1);
        hits.push({ x: bx - 3, y: by - 3, w: bw + 6, h: bh + 6, lab: "BACK", act: "back" });
        /* title with columns icon */
        title = String(title || "DTB BANK").toUpperCase();
        let px = 9.5;
        let tw = _OS.csW(title, px, _OS.F_PX);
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
        _OS.csT(title, tx, 23.5, px, "#F6D678", "left", _OS.F_PX, false, 1.2);
        /* [X] */
        const xw = 32,
          xh = 31,
          xx = _C.S - 7 - xw,
          xy = 8;
        const prX = _OS.pressed("pcClose");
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
        _OS.csT("WEALTH BALANCE", cx, wy + 30, 8.2, BK_CREAM, "center", _OS.F_PX, false, 1.2);
        const worth = _C.vn(_C.ht);
        let ws = 22;
        while (ws > 10 && _OS.csW(worth, ws, _OS.F_PX) > R0 - L0 - 30) ws -= 0.5;
        _C.a.save();
        _C.a.shadowColor = "rgba(240,190,70,0.45)";
        _C.a.shadowBlur = 6;
        _OS.csT(worth, cx + 1, wy + 72, ws, "#8a6420", "center", _OS.F_PX);
        _C.a.restore();
        _OS.csT(worth, cx, wy + 71, ws, "#F6D678", "center", _OS.F_PX);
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
        _OS.csT("CASH ON HAND - UNOPENED PACKS", cx, wy + 128, 6.2, BK_SAGE, "center", _OS.F_PX, false, 0, R0 - L0 - 24);
        _OS.csT(String(packs), cx, wy + 156, 13, BK_CREAM, "center", _OS.F_PX, false, 1.2);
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
          if (_OS.pressed("bank_" + id)) {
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
          _OS.csT(lab, tx, y + 23, 9.2, BK_CREAM, "left", _OS.F_PX, false, 1.2, R0 - tx - 26);
          _OS.csT(
            sub,
            tx,
            y + 41,
            5.8,
            alert && id === "paycheck" ? "#9af5a8" : subCol,
            "left",
            _OS.F_PX,
            false,
            0.8,
            R0 - tx - 26,
          );
          _OS.csT(">", R0 - 17, y + bh / 2 + 0.5, 10, "#e8bf5a", "center", _OS.F_PX, false, 1);
          hits.push({ x: L0, y, w: R0 - L0, h: bh, lab, act: "bankView", view: id, key: "bank_" + id });
          y += bh + gap;
        });
        _OS.csT("DTB BANK // MEMBER SINCE MOVE-IN.", cx, 492, 5.6, "#8f9a80", "center", _OS.F_PX);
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
        const pr = _OS.pressed(key);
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
        _OS.csT(label, x + w_ / 2, y + h_ / 2 + 0.4, 6.4, enabled ? BK_CREAM : "#8a9080", "center", _OS.F_PX, false, 0.8);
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
        _OS.csT((t.mon || "").slice(5) + "  -  " + (t.sun || "").slice(5), cx, y + 10.5, 6, BK_SAGE, "center", _OS.F_PX);
        y += 28;
        const e = [
          ["BASE PAY", t.base],
          ["DAYS PLAYED " + t.days.length, t.dayPay],
          ["LEVELS WON " + t.wins, t.winPay],
          ["QUESTS " + t.quests, t.questPay],
        ];
        e.forEach(([l, o]) => {
          bkPanel(L0, y, R0 - L0, 38);
          _OS.csT(l, L0 + 14, y + 19.5, 6.4, BK_CREAM, "left", _OS.F_PX);
          _OS.csT(_C.vn(o), R0 - 14, y + 19.5, 7, "#F6D678", "right", _OS.F_PX);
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
        _OS.csT("THIS WEEK", L0 + 14, y + 22.5, 7.2, BK_CREAM, "left", _OS.F_PX, false, 1);
        _OS.csT(_C.vn(t.total), R0 - 14, y + 22.5, 9, "#F6D678", "right", _OS.F_PX, false, 1);
        y += 62;
        if (t.paid) _OS.csT("PAID " + _C.vn(t.paidAmt), cx, y + 16, 8, "#9af5a8", "center", _OS.F_PX, false, 1);
        else if (t.canCollect) {
          _OS.csT("PAYDAY TODAY", cx, y + 8, 7, BK_CREAM, "center", _OS.F_PX, false, 1);
          bkBtn(cx - 66, y + 22, 132, 32, "COLLECT", "bankCollect", true, hits, "collect");
        } else
          _OS.csT(
            "NEXT PAYDAY IN " + t.daysLeft + " DAY" + (t.daysLeft === 1 ? "" : "S"),
            cx,
            y + 16,
            6.6,
            BK_SAGE,
            "center",
            _OS.F_PX,
          );
        _OS.csT("YOUR WORTH  " + _C.vn(_C.ht), cx, 492, 6.4, "#F6D678", "center", _OS.F_PX, false, 1);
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
          _OS.csT("NO BILLS DUE", cx, y + 60, 7.5, BK_CREAM, "center", _OS.F_PX, false, 1);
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
          _OS.csT(u, L0 + 14, y + 19, 6.6, s.overdue ? "#ff9a8a" : BK_CREAM, "left", _OS.F_PX, false, 0.8, 140);
          _OS.csT(
            (s.iso || "").slice(5) + (s.overdue ? "  OVERDUE" : s.early ? "  EARLY" : ""),
            L0 + 14,
            y + 36,
            5.4,
            s.overdue ? "#ff9a8a" : BK_SAGE,
            "left",
            _OS.F_PX,
          );
          _C.w.billShown.push({ lab: u, right: s.paid ? "PAID" : s.price + " W", paid: !!s.paid });
          if (s.paid) _OS.csT("PAID", R0 - 16, y + 26, 7, "#9af5a8", "right", _OS.F_PX, false, 1);
          else {
            _OS.csT(_C.vn(s.price), R0 - 14, y + 16, 6.6, "#F6D678", "right", _OS.F_PX);
            if (s.price > 0)
              bkBtn(R0 - 70, y + 27, 56, 18, "PAY", "bankPay_" + s.kind + s.iso, true, hits, "paybill", {
                kind: s.kind,
                iso: s.iso,
              });
          }
          y += 60;
        });
        _OS.csT("YOUR WORTH  " + _C.vn(_C.ht), cx, 492, 6.4, "#F6D678", "center", _OS.F_PX, false, 1);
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
          _OS.csT("NO PURCHASES YET", cx, top + 60, 7, BK_SAGE, "center", _OS.F_PX);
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
          _OS.csT(nm, L0 + 12, ry + 13, 6.2, BK_CREAM, "left", _OS.F_PX, false, 0, R0 - L0 - 90);
          _OS.csT((p.day || "") + "  " + (p.time || ""), L0 + 12, ry + 25, 4.8, BK_SAGE, "left", _OS.F_PX);
          _OS.csT("-" + _C.vn(p.cost), R0 - 14 - (BANK.max ? 6 : 0), ry + 17.5, 6.4, "#F6D678", "right", _OS.F_PX);
        });
        _C.a.restore();
        if (BANK.max > 0) {
          const th = Math.max(18, ((bot - top) * (bot - top)) / contentH);
          const ty = top + (bot - top - th) * (BANK.scroll / BANK.max);
          _OS.rrFill(R0 - 3, top, 3, bot - top, 1.5, "#01140e");
          _OS.rrFill(R0 - 3, ty, 3, th, 1.5, BK_GOLD);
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
        _OS.csMonitor("NET");
        const hits = (_C.w.dtb6Hits = []);
        const L0 = _OS.CSS_.x + 10,
          R0 = _OS.CSS_.r - 10,
          cx = (L0 + R0) / 2;
        const y = _OS.CSS_.y + _OS.CS_TB + 7;
        hits.push(appBackBtn(L0, y, "BACK"));
        const cy = (_OS.CSS_.y + _OS.CS_TB + _OS.CSS_.b) / 2;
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
        _OS.csT("DTB NET // OFFLINE", cx, cy + 20, 8, "#8ff0ff", "center", _OS.F_PX, false, 1);
        const blink = Math.floor(performance.now() / 600) % 2 === 0;
        _OS.csT("Coming soon..." + (blink ? "_" : " "), cx, cy + 44, 6.4, "#c9d2ff", "center", _OS.F_SK, true);
        _OS.csT("NO CARRIER DETECTED", cx, cy + 70, 4.8, "#7f8ac8", "center", _OS.F_SK);
        _OS.csScanlines();
      }
      function dtb6Tap(p) {
        const t = p.x,
          e = p.y;
        if (_OS.hit(_C.w.pcClose, t, e)) {
          _C.Zr = { key: "pcClose", t: performance.now() };
          toDesktop(_C.L);
          return;
        }
        const hits = _C.w.dtb6Hits || [];
        for (let i = hits.length - 1; i >= 0; i--) {
          const h = hits[i];
          if (!_OS.hit(h, t, e)) continue;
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
          if ((_C.L === "pcbank" || _C.L === "pcnet") && _C.ee) _OS.perfSkip();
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
          _C.G("COLLECTED " + _C.up() + " / " + _C.Ka.length, _C.S / 2, 184, 1.5, _OS.GOLD, 1);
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
            if (_C.L === "pcbank") _OS.perfScreen("pcbank", dtbBankDraw);
            else _OS.perfScreen("pcnet", dtbNetDraw);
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
          if (_C.L === "pcother" && _C.ee) _OS.perfSkip();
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
          if (_OS.hit(_C.w.back, p.x, p.y) || _OS.hit(_C.w.pcClose, p.x, p.y) || _OS.hit(_C.w.otherDataBack, p.x, p.y)) {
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
          const row = (_C.w.otherRows || []).find((r) => r.id === "data" && _OS.hit(r, p.x, p.y));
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
