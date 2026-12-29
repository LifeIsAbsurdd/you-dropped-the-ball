// Bony Cards dark-mode TCG storefront, cart & checkout (bcStore, bcCheckout, bcDone, drawPackStorePage)
(function () {
  "use strict";
  const _C = (window._YDTB_CORE = window._YDTB_CORE || {});

  _C.bcBannerHit = bcBannerHit;
  _C.bcBannerMove = bcBannerMove;
  _C.bcCheckout = bcCheckout;
  _C.bcDone = bcDone;
  _C.drawPackStorePage = drawPackStorePage;
  _C.wf = wf;

const BC_FONT = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

const BC_SRC = {
    newp: "./assets/img_204_newp.webp",
    vault: "./assets/img_205_vault.webp",
    frost: "./assets/img_206_frost.webp",
    classic: "./assets/img_207_classic.webp",
    ember: "./assets/img_208_ember.webp",
  };

const BC_IMG = {};

for (const k in BC_SRC) {
    const im = new Image();
    im.src = BC_SRC[k];
    BC_IMG[k] = im;
  }

const BC_L = {
    hdr: 0,
    hdrH: 42,
    ban: 50,
    banH: 140,
    flt: 198,
    fltH: 30,
    c0: 238,
    cH: 184,
    gap: 10,
    pullH: 112,
    footH: 34,
  };

BC_L.pull = BC_L.c0 + 5 * BC_L.cH + 4 * BC_L.gap + 10;

const BC_H = BC_L.pull + BC_L.pullH + BC_L.footH;

const bcMaxScroll = () => Math.max(0, BC_H - (_C.X - BC_TOP));

_C.bcMax = (t, pg) => (t === "packs" ? (pg === "list" ? bcMaxScroll() : 0) : _C.$a());

_C.bcLastOrder = { q: 1, total: 10 };

function bcTextAlign(t, x, cy, font, col, align) {
    _C.ctx2d.save();
    _C.ctx2d.font = font;
    _C.ctx2d.fillStyle = col;
    _C.ctx2d.textAlign = align;
    _C.ctx2d.textBaseline = "alphabetic";
    const m = _C.ctx2d.measureText(t);
    let asc = m.actualBoundingBoxAscent,
      dsc = m.actualBoundingBoxDescent;
    if (!(asc > 0)) {
      asc = parseFloat(font.match(/([\d.]+)px/)[1]) * 0.72;
      dsc = 0;
    }
    _C.ctx2d.fillText(t, x, cy + (asc - dsc) / 2);
    _C.ctx2d.restore();
    return m.width;
  }

const BC_TOP = 53;

function bcChrome(urlStr, cn) {
    const e = _C.Ti.packs;
    _C.ctx2d.fillStyle = "#0F1116";
    _C.ctx2d.fillRect(0, 0, _C.S, BC_TOP);
    const BF = (wt, px) => wt + " " + px + "px " + BC_FONT;
    bcPlate(6, 6, 50, 22, 5, "#181F22", "#2E4240", 1);
    bcText("BACK", 6 + 25, 6 + 11, BF(700, 11.5), "#F0FDF8");
    bcPush(6, 6, 50, 22, "back", "BACK");
    bcPlate(62, 6, 194, 22, 5, "#141B1E", "#2E4240", 1);
    bcText(e.name, 62 + 97, 6 + 11, BF(700, 12), "#F0FDF8");
    bcPlate(_C.S - 30, 6, 24, 22, 5, "#B92D2D", "#DC4444", 1);
    bcText("×", _C.S - 30 + 12, 6 + 11, BF(700, 16), "#FFFFFF");
    bcPush(_C.S - 30, 6, 24, 22, "close", "X");
    bcPlate(6, 32, 224, 17, 5, "#101618", "#10B981", 1.5);
    bcTextAlign(urlStr, 13, 32 + 8.5, BF(500, 10.5), "#D1FAE5", "left");
    bcPlate(234, 32, 48, 17, 5, "#10B981", "#34D399", 1);
    bcText("CART " + cn, 234 + 24, 32 + 8.5, BF(700, 10.5), "#0A1612");
    bcPush(234, 32, 48, 17, "cart", "CART " + cn);
  }

function bcRR(x, y, w, h, r) {
    _C.ctx2d.beginPath();
    if (_C.ctx2d.roundRect) _C.ctx2d.roundRect(x, y, w, h, r);
    else _C.ctx2d.rect(x, y, w, h);
  }

function bcText(t, cx, cy, font, col) {
    _C.ctx2d.save();
    _C.ctx2d.font = font;
    _C.ctx2d.fillStyle = col;
    _C.ctx2d.textAlign = "center";
    _C.ctx2d.textBaseline = "alphabetic";
    const m = _C.ctx2d.measureText(t);
    let asc = m.actualBoundingBoxAscent,
      dsc = m.actualBoundingBoxDescent;
    if (!(asc > 0)) {
      asc = parseFloat(font.match(/([\d.]+)px/)[1]) * 0.72;
      dsc = 0;
    }
    _C.ctx2d.fillText(t, cx, cy + (asc - dsc) / 2);
    _C.ctx2d.restore();
    return m.width;
  }

function bcImg(im, cx, cy, maxW, maxH) {
    if (!im || !(im.naturalWidth || im.width)) return;
    const iw = im.naturalWidth || im.width,
      ih = im.naturalHeight || im.height,
      k = Math.min(maxW / iw, maxH / ih),
      dw = iw * k,
      dh = ih * k;
    const s = _C.ctx2d.imageSmoothingEnabled,
      q = _C.ctx2d.imageSmoothingQuality;
    _C.ctx2d.imageSmoothingEnabled = !0;
    _C.ctx2d.imageSmoothingQuality = "high";
    _C.ctx2d.drawImage(im, cx - dw / 2, cy - dh / 2, dw, dh);
    _C.ctx2d.imageSmoothingEnabled = s;
    _C.ctx2d.imageSmoothingQuality = q;
  }

function bcCardIcon(cx, cy) {
    _C.ctx2d.save();
    _C.ctx2d.translate(cx, cy);
    _C.ctx2d.rotate(-0.18);
    bcRR(-6, -8, 12, 16, 2);
    _C.ctx2d.fillStyle = "#1E222B";
    _C.ctx2d.fill();
    _C.ctx2d.strokeStyle = "#F8FAFC";
    _C.ctx2d.lineWidth = 1.3;
    _C.ctx2d.stroke();
    _C.ctx2d.fillStyle = "#2563EB";
    bcRR(-3.2, -4.5, 6.4, 5, 1);
    _C.ctx2d.fill();
    _C.ctx2d.fillStyle = "#94A3B8";
    _C.ctx2d.fillRect(-3.2, 2.6, 6.4, 1.4);
    _C.ctx2d.restore();
  }

function bcCartIcon(cx, cy, col) {
    _C.ctx2d.save();
    _C.ctx2d.strokeStyle = col;
    _C.ctx2d.lineWidth = 1.5;
    _C.ctx2d.lineJoin = "round";
    _C.ctx2d.lineCap = "round";
    _C.ctx2d.beginPath();
    _C.ctx2d.moveTo(cx - 8, cy - 6);
    _C.ctx2d.lineTo(cx - 5.5, cy - 6);
    _C.ctx2d.lineTo(cx - 3.4, cy + 2.6);
    _C.ctx2d.lineTo(cx + 5.2, cy + 2.6);
    _C.ctx2d.lineTo(cx + 7, cy - 3.6);
    _C.ctx2d.lineTo(cx - 4.6, cy - 3.6);
    _C.ctx2d.stroke();
    _C.ctx2d.fillStyle = col;
    _C.ctx2d.beginPath();
    _C.ctx2d.arc(cx - 2.4, cy + 5.8, 1.5, 0, 6.2832);
    _C.ctx2d.fill();
    _C.ctx2d.beginPath();
    _C.ctx2d.arc(cx + 4.4, cy + 5.8, 1.5, 0, 6.2832);
    _C.ctx2d.fill();
    _C.ctx2d.restore();
  }

function bcGem(cx, cy, col, k) {
    _C.ctx2d.save();
    _C.ctx2d.translate(cx, cy);
    _C.ctx2d.scale(k, k);
    _C.ctx2d.fillStyle = col;
    _C.ctx2d.beginPath();
    _C.ctx2d.moveTo(-7, -5);
    _C.ctx2d.lineTo(-4, -8);
    _C.ctx2d.lineTo(4, -8);
    _C.ctx2d.lineTo(7, -5);
    _C.ctx2d.lineTo(0, 8);
    _C.ctx2d.closePath();
    _C.ctx2d.fill();
    _C.ctx2d.strokeStyle = "rgba(255,255,255,0.55)";
    _C.ctx2d.lineWidth = 0.7;
    _C.ctx2d.stroke();
    _C.ctx2d.beginPath();
    _C.ctx2d.moveTo(-7, -5);
    _C.ctx2d.lineTo(7, -5);
    _C.ctx2d.moveTo(-4, -8);
    _C.ctx2d.lineTo(-2, -5);
    _C.ctx2d.lineTo(0, 8);
    _C.ctx2d.moveTo(4, -8);
    _C.ctx2d.lineTo(2, -5);
    _C.ctx2d.lineTo(0, 8);
    _C.ctx2d.stroke();
    _C.ctx2d.restore();
  }

function bcBtn(act, x, y, w, h, lab, fill, col, font) {
    bcRR(x, y, w, h, 6);
    _C.ctx2d.fillStyle = fill;
    _C.ctx2d.fill();
    bcText(lab, x + w / 2, y + h / 2, font, col);
    bcPush(x, y, w, h, act, lab);
  }

function bcPush(x, y, ww, hh, act, lab) {
    (_C.uiHitboxes.webBtns = _C.uiHitboxes.webBtns || []).push({ x: x, y: y, w: ww, h: hh, act: act, lab: lab, off: !1 });
  }

_C.bonyBannerScrollX = 0;

_C.BC_BAN = { max: 0, rect: null, track: null };

function bcBannerMax() {
    return _C.BC_BAN.max;
  }

function bcBannerHit(p) {
    const r = _C.BC_BAN.rect;
    return (
      !!r &&
      _C.currentScreen === "cardshop" &&
      _C.ne === "list" &&
      p.x >= r.x &&
      p.x <= r.x + r.w &&
      p.y >= r.y &&
      p.y <= r.y + r.h &&
      p.y >= BC_TOP
    );
  }

function bcBannerMove(nt, o) {
    if (nt.bcBan == null) {
      nt.bcBan = _C.bcBannerHit(nt.g);
      nt.bcAxis = null;
      nt.bcBS = _C.bonyBannerScrollX;
    }
    if (!nt.bcBan) return !1;
    const dx = o.x - nt.g.x,
      dy = o.y - nt.g.y;
    if (nt.bcAxis == null && Math.max(Math.abs(dx), Math.abs(dy)) >= 6)
      nt.bcAxis = Math.abs(dx) > Math.abs(dy) ? "h" : "v";
    if (nt.bcAxis === "h") {
      _C.bonyBannerScrollX = _C.at(nt.bcBS - dx, 0, _C.BC_BAN.max);
      return !0;
    }
    return !1;
  }

function bcRRB(x, y, w, h, r) {
    bcRR(x, y, w, h, r);
  }

function bcPlate(x, y, w, h, r, fill, stroke, lw) {
    bcRR(x + 0.0, y, w, h, r);
    _C.ctx2d.fillStyle = fill;
    _C.ctx2d.fill();
    if (stroke) {
      const q = lw / 2;
      bcRR(x + q, y + q, w - lw, h - lw, Math.max(0, r - q));
      _C.ctx2d.strokeStyle = stroke;
      _C.ctx2d.lineWidth = lw;
      _C.ctx2d.stroke();
    }
  }

function bcStore() {
    const t = "packs",
      e = _C.Ti[t],
      n = e.item;
    _C.uiHitboxes.webBtns = [];
    _C.uiHitboxes.webSite = t;
    _C.uiHitboxes.webPage = _C.ne;
    const mx = bcMaxScroll();
    _C._n[t] = _C.at(_C._n[t] || 0, 0, mx);
    _C.ctx2d.fillStyle = "#0F1115";
    _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8);
    _C.ctx2d.save();
    _C.ctx2d.beginPath();
    _C.ctx2d.rect(0, BC_TOP, _C.S, _C.X - BC_TOP);
    _C.ctx2d.clip();
    const i = BC_TOP - _C._n[t];
    const F = (wt, px) => wt + " " + px + "px " + BC_FONT;
    const WH = "#F8FAFC",
      MU = "#94A3B8",
      BD = "#2B303B";
    /* header */
    _C.ctx2d.fillStyle = "#14171D";
    _C.ctx2d.fillRect(0, i, _C.S, BC_L.hdrH);
    _C.ctx2d.fillStyle = BD;
    _C.ctx2d.fillRect(0, i + BC_L.hdrH - 1, _C.S, 1);
    {
      const cy = i + BC_L.hdrH / 2 - 0.5;
      bcCardIcon(19, cy);
      _C.ctx2d.save();
      _C.ctx2d.font = F(800, 15);
      const tw = _C.ctx2d.measureText("BONY CARDS").width;
      _C.ctx2d.restore();
      bcText("BONY CARDS", 33 + tw / 2, cy, F(800, 15), WH);
      const bx = _C.S - 10 - 44,
        by = cy - 14;
      bcRR(bx, by, 44, 28, 8);
      _C.ctx2d.fillStyle = "#1E222B";
      _C.ctx2d.fill();
      _C.ctx2d.strokeStyle = BD;
      _C.ctx2d.lineWidth = 1;
      _C.ctx2d.stroke();
      bcCartIcon(bx + 22, cy, "#F8FAFC");
      bcPush(bx, by, 44, 28, "cartImg", "CART");
      const cn = _C.cd(t);
      _C.uiHitboxes.webCartIcon = { x: bx, y: by, w: 44, h: 28, n: cn };
      if (cn > 0) {
        const gx = bx + 44 - 2,
          gy = by + 2;
        _C.ctx2d.fillStyle = "#EF4444";
        _C.ctx2d.beginPath();
        _C.ctx2d.arc(gx, gy, 7, 0, 6.2832);
        _C.ctx2d.fill();
        _C.ctx2d.strokeStyle = "#14171D";
        _C.ctx2d.lineWidth = 1.2;
        _C.ctx2d.stroke();
        bcText(String(cn), gx, gy, F(700, 9), "#FFFFFF");
      }
    }
    /* banner ad (5-pack horizontal carousel) */
    {
      const x = 8,
        y = i + BC_L.ban,
        bw = _C.S - 16,
        bh = BC_L.banH;
      const g = _C.ctx2d.createLinearGradient(0, y, 0, y + bh);
      g.addColorStop(0, "#171A21");
      g.addColorStop(1, "#111318");
      bcRR(x, y, bw, bh, 10);
      _C.ctx2d.fillStyle = g;
      _C.ctx2d.fill();
      _C.ctx2d.strokeStyle = BD;
      _C.ctx2d.lineWidth = 1;
      _C.ctx2d.stroke();
      _C.ctx2d.save();
      _C.ctx2d.font = F(700, 9);
      const pw = _C.ctx2d.measureText("DTB SERIES").width + 16;
      _C.ctx2d.restore();
      bcRR(x + 8, y + 7, pw, 16, 8);
      _C.ctx2d.fillStyle = "#1E222B";
      _C.ctx2d.fill();
      _C.ctx2d.strokeStyle = BD;
      _C.ctx2d.stroke();
      bcText("DTB SERIES", x + 8 + pw / 2, y + 15, F(700, 9), "#CBD5E1");
      const keys = ["newp", "classic", "frost", "vault", "ember"];
      const ix0 = x + 2,
        ix1 = x + bw - 2,
        iw = ix1 - ix0,
        slot = iw / 4.55,
        total = slot * keys.length;
      _C.BC_BAN.max = Math.max(0, total - iw);
      _C.bonyBannerScrollX = _C.at(_C.bonyBannerScrollX, 0, _C.BC_BAN.max);
      _C.BC_BAN.rect = { x: x, y: y, w: bw, h: bh };
      const pTop = y + 27,
        pBot = y + bh - 13;
      _C.ctx2d.save();
      _C.ctx2d.beginPath();
      _C.ctx2d.rect(ix0, y + 2, iw, bh - 4);
      _C.ctx2d.clip();
      keys.forEach((k, q) =>
        bcImg(BC_IMG[k], ix0 + slot * (q + 0.5) - _C.bonyBannerScrollX, (pTop + pBot) / 2, slot - 6, pBot - pTop),
      );
      _C.ctx2d.restore();
      /* horizontal scroll track */
      {
        const tx = x + 12,
          tw = bw - 24,
          ty = y + bh - 8,
          th = 3;
        bcRR(tx, ty, tw, th, th / 2);
        _C.ctx2d.fillStyle = "#232833";
        _C.ctx2d.fill();
        const frac = iw / total,
          thw = Math.max(18, tw * frac),
          thumbX = tx + (tw - thw) * (_C.BC_BAN.max > 0 ? _C.bonyBannerScrollX / _C.BC_BAN.max : 0);
        bcRR(thumbX, ty, thw, th, th / 2);
        _C.ctx2d.fillStyle = "#10B981";
        _C.ctx2d.fill();
        _C.BC_BAN.track = { x: tx, y: ty, w: tw, h: th, thumbX: thumbX, thumbW: thw };
      }
    }
    /* filter bar */
    {
      const y = i + BC_L.flt,
        h = BC_L.fltH,
        cy = y + h / 2;
      _C.ctx2d.save();
      _C.ctx2d.font = F(600, 11.5);
      const fw = _C.ctx2d.measureText("Filters").width;
      _C.ctx2d.restore();
      const p1w = 10 + 11 + 5 + fw + 10;
      let px = 8;
      bcRR(px, y, p1w, h, h / 2);
      _C.ctx2d.fillStyle = "#1A1D24";
      _C.ctx2d.fill();
      _C.ctx2d.strokeStyle = BD;
      _C.ctx2d.lineWidth = 1;
      _C.ctx2d.stroke();
      {
        const ix = px + 10 + 5.5;
        _C.ctx2d.strokeStyle = WH;
        _C.ctx2d.lineWidth = 1.4;
        _C.ctx2d.lineCap = "round";
        [-3.5, 0, 3.5].forEach((dy, q) => {
          _C.ctx2d.beginPath();
          _C.ctx2d.moveTo(ix - 5, cy + dy);
          _C.ctx2d.lineTo(ix + 5, cy + dy);
          _C.ctx2d.stroke();
          _C.ctx2d.fillStyle = "#1A1D24";
          _C.ctx2d.beginPath();
          _C.ctx2d.arc(ix + (q === 1 ? 2 : -2), cy + dy, 1.7, 0, 6.2832);
          _C.ctx2d.fill();
          _C.ctx2d.stroke();
        });
      }
      bcText("Filters", px + 10 + 11 + 5 + fw / 2, cy, F(600, 11.5), WH);
      {
        const ccx = px + p1w + 1,
          ccy = y + 1;
        _C.ctx2d.fillStyle = "#2563EB";
        _C.ctx2d.beginPath();
        _C.ctx2d.arc(ccx, ccy, 7, 0, 6.2832);
        _C.ctx2d.fill();
        bcText("5", ccx, ccy, F(700, 9), "#FFFFFF");
      }
      px += p1w + 10;
      _C.ctx2d.save();
      _C.ctx2d.font = F(600, 11.5);
      const bwid = _C.ctx2d.measureText("Best Match").width;
      _C.ctx2d.restore();
      const p2w = 12 + bwid + 6 + 8 + 12;
      bcRR(px, y, p2w, h, h / 2);
      _C.ctx2d.fillStyle = "#1A1D24";
      _C.ctx2d.fill();
      _C.ctx2d.strokeStyle = BD;
      _C.ctx2d.stroke();
      bcText("Best Match", px + 12 + bwid / 2, cy, F(600, 11.5), WH);
      {
        const dx = px + 12 + bwid + 6 + 4;
        _C.ctx2d.strokeStyle = MU;
        _C.ctx2d.lineWidth = 1.5;
        _C.ctx2d.lineCap = "round";
        _C.ctx2d.lineJoin = "round";
        _C.ctx2d.beginPath();
        _C.ctx2d.moveTo(dx - 3.5, cy - 1.8);
        _C.ctx2d.lineTo(dx, cy + 1.8);
        _C.ctx2d.lineTo(dx + 3.5, cy - 1.8);
        _C.ctx2d.stroke();
      }
      const ib = 30,
        lx = _C.S - 8 - ib,
        gx = lx - 6 - ib;
      bcRR(gx, y, ib, h, 8);
      _C.ctx2d.fillStyle = "#2563EB";
      _C.ctx2d.fill();
      {
        const s = 4.2,
          gp = 2,
          ox = gx + ib / 2 - (2 * s + gp) / 2,
          oy = cy - (2 * s + gp) / 2;
        _C.ctx2d.fillStyle = "#FFFFFF";
        for (let r = 0; r < 2; r++)
          for (let c = 0; c < 2; c++) {
            bcRR(ox + c * (s + gp), oy + r * (s + gp), s, s, 1);
            _C.ctx2d.fill();
          }
      }
      bcRR(lx, y, ib, h, 8);
      _C.ctx2d.fillStyle = "#1A1D24";
      _C.ctx2d.fill();
      _C.ctx2d.strokeStyle = BD;
      _C.ctx2d.stroke();
      {
        _C.ctx2d.fillStyle = MU;
        for (let r = 0; r < 3; r++) {
          const ly = cy - 5 + r * 5;
          _C.ctx2d.beginPath();
          _C.ctx2d.arc(lx + 9, ly, 1.3, 0, 6.2832);
          _C.ctx2d.fill();
          bcRR(lx + 12.5, ly - 0.9, 9, 1.8, 0.9);
          _C.ctx2d.fill();
        }
      }
    }
    /* product cards */
    const cards = [
      { k: "newp", name: "DTB Booster Pack", sub: "Series 1 \u00B7 5 Cards", buy: !0 },
      { k: "vault", name: "DTB Vault Pack", sub: "Epic+ Guaranteed", price: 250 },
      { k: "frost", name: "DTB Frost Pack", sub: "Winter Holo Series", price: 120 },
      { k: "classic", name: "DTB Classic Pack", sub: "Original Print", price: 75 },
      { k: "ember", name: "DTB Ember", sub: "Series 1 \u00B7 5 Cards", price: 150 },
    ];
    cards.forEach((c, q) => {
      const x = 8,
        y = i + BC_L.c0 + q * (BC_L.cH + BC_L.gap),
        cw = _C.S - 16,
        ch = BC_L.cH;
      bcRR(x, y, cw, ch, 10);
      _C.ctx2d.fillStyle = "#1A1D24";
      _C.ctx2d.fill();
      _C.ctx2d.strokeStyle = BD;
      _C.ctx2d.lineWidth = 1;
      _C.ctx2d.stroke();
      const sx = x + Math.round(cw * 0.37);
      _C.ctx2d.save();
      bcRR(x, y, cw, ch, 10);
      _C.ctx2d.clip();
      _C.ctx2d.fillStyle = "#14171D";
      _C.ctx2d.fillRect(x, y, sx - x, ch);
      _C.ctx2d.restore();
      _C.ctx2d.fillStyle = BD;
      _C.ctx2d.fillRect(sx, y + 1, 1, ch - 2);
      bcImg(BC_IMG[c.k], (x + sx) / 2, y + ch / 2, sx - x - 18, ch - 20);
      const rx0 = sx + 1,
        rx1 = x + cw,
        rw = rx1 - rx0,
        rcx = (rx0 + rx1) / 2,
        pad = 10,
        bw = rw - 2 * pad;
      if (c.buy) {
        let yy = y + 10;
        bcText(c.name, rcx, yy + 8, F(800, 15), WH);
        yy += 19;
        bcText(c.sub, rcx, yy + 6, F(500, 10.5), MU);
        yy += 16;
        {
          const pr = n.price + " " + _C.De;
          _C.ctx2d.save();
          _C.ctx2d.font = F(800, 16);
          const pw = _C.ctx2d.measureText(pr).width;
          _C.ctx2d.font = F(700, 9.5);
          const iw = _C.ctx2d.measureText("In Stock").width + 12;
          _C.ctx2d.restore();
          const tot = pw + 8 + iw,
            x0 = rcx - tot / 2;
          bcText(pr, x0 + pw / 2, yy + 9, F(800, 16), "#F6D678");
          bcRR(x0 + pw + 8, yy + 1, iw, 16, 8);
          _C.ctx2d.fillStyle = "rgba(34,197,94,0.14)";
          _C.ctx2d.fill();
          bcText("In Stock", x0 + pw + 8 + iw / 2, yy + 9, F(700, 9.5), "#22C55E");
          yy += 24;
        }
        {
          const bh = 24,
            sb = 26,
            qb = bw - 2 * sb - 8,
            x0 = rx0 + pad;
          bcRR(x0, yy, sb, bh, 6);
          _C.ctx2d.fillStyle = "#1E222B";
          _C.ctx2d.fill();
          _C.ctx2d.strokeStyle = BD;
          _C.ctx2d.stroke();
          bcText("\u2212", x0 + sb / 2, yy + bh / 2, F(700, 15), WH);
          bcPush(x0, yy, sb, bh, "qminus", "-");
          const qx = x0 + sb + 4;
          bcRR(qx, yy, qb, bh, 6);
          _C.ctx2d.fillStyle = "#0F1115";
          _C.ctx2d.fill();
          _C.ctx2d.strokeStyle = BD;
          _C.ctx2d.stroke();
          bcText("QTY " + _C.Ri, qx + qb / 2, yy + bh / 2, F(700, 11), WH);
          const px2 = qx + qb + 4;
          bcRR(px2, yy, sb, bh, 6);
          _C.ctx2d.fillStyle = "#1E222B";
          _C.ctx2d.fill();
          _C.ctx2d.strokeStyle = BD;
          _C.ctx2d.stroke();
          bcText("+", px2 + sb / 2, yy + bh / 2, F(700, 15), WH);
          bcPush(px2, yy, sb, bh, "qplus", "+");
          yy += bh + 7;
        }
        bcBtn("add", rx0 + pad, yy, bw, 25, "ADD TO CART", "#FACC15", "#111827", F(800, 11.5));
        yy += 30;
        bcBtn("buynow", rx0 + pad, yy, bw, 25, "BUY NOW", "#2563EB", "#FFFFFF", F(800, 11.5));
      } else {
        const tot = 19 + 15 + 22 + 8 + 24;
        let yy = y + (ch - tot) / 2;
        bcText(c.name, rcx, yy + 8, F(800, 15), WH);
        yy += 19;
        bcText(c.sub, rcx, yy + 6, F(500, 10.5), MU);
        yy += 16;
        bcText(c.price + " " + _C.De, rcx, yy + 11, F(800, 16), "#F6D678");
        yy += 30;
        _C.ctx2d.save();
        _C.ctx2d.font = F(800, 10.5);
        const sw = _C.ctx2d.measureText("SOLD OUT").width + 26;
        _C.ctx2d.restore();
        bcRR(rcx - sw / 2, yy, sw, 24, 12);
        _C.ctx2d.fillStyle = "#2A1A1F";
        _C.ctx2d.fill();
        _C.ctx2d.strokeStyle = "rgba(239,68,68,0.55)";
        _C.ctx2d.lineWidth = 1;
        _C.ctx2d.stroke();
        bcText("SOLD OUT", rcx, yy + 12, F(800, 10.5), "#EF4444");
      }
    });
    /* pull rates */
    {
      const x = 8,
        y = i + BC_L.pull,
        cw = _C.S - 16,
        ch = BC_L.pullH;
      bcRR(x, y, cw, ch, 10);
      _C.ctx2d.fillStyle = "#1A1D24";
      _C.ctx2d.fill();
      _C.ctx2d.strokeStyle = BD;
      _C.ctx2d.lineWidth = 1;
      _C.ctx2d.stroke();
      bcText("PULL RATES", x + cw / 2, y + 17, F(800, 13), WH);
      _C.ctx2d.fillStyle = BD;
      _C.ctx2d.fillRect(x + 12, y + 31, cw - 24, 1);
      const col = cw / 4;
      for (let m = 0; m < 4; m++) {
        const cx = x + col * (m + 0.5),
          v = _C.v2[_C.Gs[m]];
        if (m > 0) {
          _C.ctx2d.fillStyle = BD;
          _C.ctx2d.fillRect(x + col * m, y + 42, 1, ch - 54);
        }
        bcGem(cx, y + 52, v, 1.35);
        bcText(_C.Gs[m], cx, y + 74, F(700, 9.5), v);
        const C = _C.N0[m] * 100;
        bcText(Math.round(C * 10) / 10 + " %", cx, y + 93, F(800, 14), WH);
      }
      _C.uiHitboxes.webPull = { tiers: _C.Gs.slice(), odds: _C.N0.slice(), colors: _C.Gs.map((m) => _C.v2[m]) };
    }
    /* footer */
    bcText(
      "Bony Cards TCG \u00B7 Sealed Marketplace",
      _C.S / 2,
      i + BC_L.pull + BC_L.pullH + BC_L.footH / 2,
      F(500, 10),
      "#64748B",
    );
    /* scrollbar */
    if (mx > 0 && _C._n[t] > 0) {
      const vh = _C.X - BC_TOP,
        th = Math.max(24, (vh * vh) / BC_H),
        ty = BC_TOP + ((vh - th) * _C._n[t]) / mx;
      bcRR(_C.S - 4, ty, 2.5, th, 1.25);
      _C.ctx2d.fillStyle = "rgba(148,163,184,0.55)";
      _C.ctx2d.fill();
    }
    _C.ctx2d.restore();
    /* browser chrome (Bony Cards: Emerald dark bar, Option D) */
    bcChrome(e.url, _C.cd(t));
    _C.wf();
  }

function bcCheckout() {
    const t = "packs",
      e = _C.Ti[t],
      n = e.item,
      q = _C.cd(t),
      total = _C.Hb(t),
      canAfford = _C.ht >= total,
      DY = BC_TOP - _C.Te;
    _C.uiHitboxes.webBtns = [];
    _C.uiHitboxes.webSite = t;
    _C.uiHitboxes.webPage = "checkout";
    _C.uiHitboxes.coInfo = { q: q, total: total, balance: _C.ht, item: n.name };
    _C.ctx2d.fillStyle = "#0F1115";
    _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8);
    const F = (wt, px) => wt + " " + px + "px " + BC_FONT;
    const WH = "#F8FAFC",
      MU = "#94A3B8",
      BD = "#2B303B";
    /* sub-header */
    _C.ctx2d.fillStyle = "#14171D";
    _C.ctx2d.fillRect(0, BC_TOP, _C.S, 42);
    _C.ctx2d.fillStyle = BD;
    _C.ctx2d.fillRect(0, BC_TOP + 41, _C.S, 1);
    {
      const cy = BC_TOP + 21;
      bcCardIcon(19, cy);
      bcTextAlign("CHECKOUT", 33, cy, F(800, 15), WH, "left");
      const pillTxt = q > 0 ? q + (q === 1 ? " PACK" : " PACKS") : "EMPTY";
      _C.ctx2d.save();
      _C.ctx2d.font = F(700, 9);
      const pw = _C.ctx2d.measureText(pillTxt).width + 16;
      _C.ctx2d.restore();
      const px = _C.S - 10 - pw,
        py = cy - 10;
      bcPlate(px, py, pw, 20, 10, "#1E222B", q > 0 ? "#10B981" : BD, 1);
      bcText(pillTxt, px + pw / 2, cy, F(700, 9), q > 0 ? "#34D399" : MU);
    }
    if (q <= 0) {
      /* empty cart card */
      const x = 16,
        y = 136 + DY,
        cw = _C.S - 32,
        ch = 196;
      bcPlate(x, y, cw, ch, 12, "#1A1D24", BD, 1);
      _C.ctx2d.fillStyle = "#1E222B";
      _C.ctx2d.beginPath();
      _C.ctx2d.arc(_C.S / 2, y + 48, 22, 0, 6.2832);
      _C.ctx2d.fill();
      _C.ctx2d.strokeStyle = BD;
      _C.ctx2d.lineWidth = 1;
      _C.ctx2d.stroke();
      bcCartIcon(_C.S / 2, y + 48, "#94A3B8");
      bcText("YOUR CART IS EMPTY", _C.S / 2, y + 94, F(800, 14), WH);
      bcText("Add booster packs to checkout", _C.S / 2, y + 115, F(500, 10.5), MU);
      bcBtn("list", x + 28, y + 138, cw - 56, 36, "BACK TO SHOP", "#2563EB", "#FFFFFF", F(800, 12));
    } else {
      /* order summary product card */
      {
        const x = 8,
          y = 96 + DY,
          cw = _C.S - 16,
          ch = 132;
        bcPlate(x, y, cw, ch, 10, "#1A1D24", BD, 1);
        const sx = x + 92;
        _C.ctx2d.save();
        bcRR(x, y, cw, ch, 10);
        _C.ctx2d.clip();
        _C.ctx2d.fillStyle = "#14171D";
        _C.ctx2d.fillRect(x, y, sx - x, ch);
        _C.ctx2d.restore();
        _C.ctx2d.fillStyle = BD;
        _C.ctx2d.fillRect(sx, y + 1, 1, ch - 2);
        bcImg(BC_IMG.newp, (x + sx) / 2, y + ch / 2, sx - x - 16, ch - 18);
        const rx0 = sx + 1,
          rx1 = x + cw,
          rw = rx1 - rx0,
          rcx = (rx0 + rx1) / 2,
          pad = 10,
          bw = rw - 2 * pad;
        bcText("DTB Booster Pack", rcx, y + 21, F(800, 14), WH);
        bcText("Series 1 \u00B7 5 Cards", rcx, y + 37, F(500, 10), MU);
        {
          const p1 = n.price + " " + _C.De,
            p2 = " each";
          _C.ctx2d.save();
          _C.ctx2d.font = F(800, 12);
          const w1 = _C.ctx2d.measureText(p1).width;
          _C.ctx2d.font = F(500, 10);
          const w2 = _C.ctx2d.measureText(p2).width;
          _C.ctx2d.restore();
          const x0 = rcx - (w1 + w2) / 2;
          bcTextAlign(p1, x0, y + 55, F(800, 12), "#F6D678", "left");
          bcTextAlign(p2, x0 + w1, y + 55, F(500, 10), MU, "left");
        }
        {
          const yy = y + 70,
            bh = 26,
            sb = 28,
            qb = bw - 2 * sb - 8,
            x0 = rx0 + pad;
          bcPlate(x0, yy, sb, bh, 6, "#1E222B", BD, 1);
          bcText("\u2212", x0 + sb / 2, yy + bh / 2, F(700, 15), WH);
          bcPush(x0, yy, sb, bh, "coMinus", "-");
          const qx = x0 + sb + 4;
          bcPlate(qx, yy, qb, bh, 6, "#0F1115", BD, 1);
          bcText("QTY " + q, qx + qb / 2, yy + bh / 2, F(700, 11), WH);
          const px2 = qx + qb + 4;
          bcPlate(px2, yy, sb, bh, 6, "#1E222B", BD, 1);
          bcText("+", px2 + sb / 2, yy + bh / 2, F(700, 15), WH);
          bcPush(px2, yy, sb, bh, "coPlus", "+");
        }
        {
          const rw2 = 72,
            rh2 = 18,
            rx2 = rcx - rw2 / 2,
            ry2 = y + 104;
          bcPlate(rx2, ry2, rw2, rh2, 9, "#2A1A1F", "rgba(239,68,68,0.45)", 1);
          bcText("REMOVE", rcx, ry2 + rh2 / 2, F(700, 8.5), "#EF4444");
          bcPush(rx2, ry2, rw2, rh2, "coRemove", "REMOVE");
        }
      }
      /* price breakdown card */
      {
        const x = 8,
          y = 238 + DY,
          cw = _C.S - 16,
          ch = 134;
        bcPlate(x, y, cw, ch, 10, "#1A1D24", BD, 1);
        bcText("ORDER SUMMARY", x + cw / 2, y + 15, F(800, 10.5), MU);
        _C.ctx2d.fillStyle = BD;
        _C.ctx2d.fillRect(x + 12, y + 27, cw - 24, 1);
        const lx = x + 14,
          rx = x + cw - 14;
        {
          const s1 = "Subtotal (" + q + "x ",
            s2 = n.price + " " + _C.De;
          let sx = lx;
          sx += bcTextAlign(s1, sx, y + 43, F(500, 11), "#CBD5E1", "left");
          sx += bcTextAlign(s2, sx, y + 43, F(700, 11), "#F6D678", "left");
          bcTextAlign(")", sx, y + 43, F(500, 11), "#CBD5E1", "left");
        }
        bcTextAlign(total + " " + _C.De, rx, y + 43, F(700, 11.5), "#F6D678", "right");
        bcTextAlign("Shipping", lx, y + 63, F(500, 11), "#CBD5E1", "left");
        bcTextAlign("FREE", rx, y + 63, F(800, 11), "#10B981", "right");
        _C.ctx2d.fillStyle = BD;
        _C.ctx2d.fillRect(x + 12, y + 76, cw - 24, 1);
        bcTextAlign("Total", lx, y + 94, F(800, 13.5), WH, "left");
        bcTextAlign(total + " " + _C.De, rx, y + 94, F(800, 15), "#F6D678", "right");
        bcTextAlign("Your Balance", lx, y + 117, F(600, 11), MU, "left");
        bcTextAlign(_C.ht + " " + _C.De, rx, y + 117, F(700, 11.5), canAfford ? "#22C55E" : "#EF4444", "right");
      }
      /* warning + CTAs */
      let by = 384 + DY;
      if (!canAfford) {
        bcPlate(8, 380 + DY, _C.S - 16, 22, 6, "#2A1A1F", "rgba(239,68,68,0.55)", 1);
        bcText("INSUFFICIENT FUNDS · NEED " + (total - _C.ht) + " " + _C.De, _C.S / 2, 391 + DY, F(700, 9.5), "#EF4444");
        by = 410;
      }
      bcBtn(
        "placeOrder",
        8,
        by,
        _C.S - 16,
        36,
        "PLACE ORDER \u00B7 " + total + " " + _C.De,
        canAfford ? "#FACC15" : "#2B303B",
        canAfford ? "#111827" : "#64748B",
        F(800, 12.5),
      );
      {
        const sy = by + 44;
        bcPlate(8, sy, _C.S - 16, 30, 6, "#1E222B", BD, 1);
        bcText("CONTINUE SHOPPING", _C.S / 2, sy + 15, F(700, 11), WH);
        bcPush(8, sy, _C.S - 16, 30, "list", "CONTINUE SHOPPING");
      }
      if (canAfford) bcText("Bony Cards TCG \u00B7 Instant Digital Delivery", _C.S / 2, 494 + DY, F(500, 9.5), "#64748B");
    }
    bcChrome("www.bonycards.home/checkout", q);
    _C.wf();
  }

function bcDone() {
    const t = "packs",
      DY = BC_TOP - _C.Te;
    _C.uiHitboxes.webBtns = [];
    _C.uiHitboxes.webSite = t;
    _C.uiHitboxes.webPage = "done";
    _C.ctx2d.fillStyle = "#0F1115";
    _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8);
    const F = (wt, px) => wt + " " + px + "px " + BC_FONT;
    const WH = "#F8FAFC",
      MU = "#94A3B8",
      BD = "#2B303B";
    /* sub-header */
    _C.ctx2d.fillStyle = "#14171D";
    _C.ctx2d.fillRect(0, BC_TOP, _C.S, 42);
    _C.ctx2d.fillStyle = BD;
    _C.ctx2d.fillRect(0, BC_TOP + 41, _C.S, 1);
    {
      const cy = BC_TOP + 21;
      bcCardIcon(19, cy);
      bcTextAlign("ORDER CONFIRMED", 33, cy, F(800, 14), WH, "left");
    }
    /* confirmation card */
    {
      const x = 12,
        y = 98 + DY,
        cw = _C.S - 24,
        ch = 266;
      bcPlate(x, y, cw, ch, 12, "#1A1D24", "#10B981", 1.2);
      const ccx = _C.S / 2,
        ccy = y + 34;
      _C.ctx2d.fillStyle = "rgba(16,185,129,0.16)";
      _C.ctx2d.beginPath();
      _C.ctx2d.arc(ccx, ccy, 17, 0, 6.2832);
      _C.ctx2d.fill();
      _C.ctx2d.strokeStyle = "#10B981";
      _C.ctx2d.lineWidth = 1.6;
      _C.ctx2d.stroke();
      _C.ctx2d.strokeStyle = "#10B981";
      _C.ctx2d.lineWidth = 2.4;
      _C.ctx2d.lineCap = "round";
      _C.ctx2d.lineJoin = "round";
      _C.ctx2d.beginPath();
      _C.ctx2d.moveTo(ccx - 7, ccy + 0.5);
      _C.ctx2d.lineTo(ccx - 2, ccy + 5.5);
      _C.ctx2d.lineTo(ccx + 7.5, ccy - 5);
      _C.ctx2d.stroke();
      bcText("ORDER PLACED!", _C.S / 2, y + 68, F(800, 15), "#10B981");
      bcImg(BC_IMG.newp, _C.S / 2, y + 122, 56, 74);
      bcText(_C.bcLastOrder.q + "\u00D7 DTB Booster Pack", _C.S / 2, y + 174, F(800, 13.5), WH);
      bcText("Total Paid: " + _C.bcLastOrder.total + " " + _C.De, _C.S / 2, y + 195, F(700, 11.5), "#F6D678");
      {
        const b1 = "Packs Owned: " + _C._e + "  ·  Balance: ",
          b2 = _C.ht + " " + _C.De;
        _C.ctx2d.save();
        _C.ctx2d.font = F(600, 10);
        const q1 = _C.ctx2d.measureText(b1).width,
          q2 = _C.ctx2d.measureText(b2).width;
        _C.ctx2d.restore();
        const bx0 = _C.S / 2 - (q1 + q2) / 2;
        bcTextAlign(b1, bx0, y + 215, F(600, 10), MU, "left");
        bcTextAlign(b2, bx0 + q1, y + 215, F(700, 10), "#22C55E", "left");
      }
      {
        const pw = 112,
          ph = 22,
          px = _C.S / 2 - pw / 2,
          py = y + 232;
        bcPlate(px, py, pw, ph, 11, "rgba(16,185,129,0.14)", "rgba(16,185,129,0.5)", 1);
        bcText("READY TO OPEN", _C.S / 2, py + ph / 2, F(700, 9.5), "#34D399");
      }
    }
    bcBtn("openPacks", 12, 378 + DY, _C.S - 24, 36, "OPEN PACKS", "#10B981", "#0A1612", F(800, 13));
    {
      const sy = 424 + DY;
      bcPlate(12, sy, _C.S - 24, 30, 6, "#1E222B", BD, 1);
      bcText("BACK TO SHOP", _C.S / 2, sy + 15, F(700, 11), WH);
      bcPush(12, sy, _C.S - 24, 30, "list", "BACK TO SHOP");
    }
    bcText("Thank you for shopping at Bony Cards", _C.S / 2, 486 + DY, F(500, 9.5), "#64748B");
    bcChrome("www.bonycards.home/checkout", _C.cd(t));
    _C.wf();
  }

function drawPackStorePage(t) {
    if (t === "packs" && _C.ne === "list") {
      bcStore();
      return;
    }
    const e = _C.Ti[t],
      n = e.item,
      l = _C.j[_C.X8[t]],
      o = _C.sd(n.id);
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
    const i = _C.Te - _C._n[t];
    if (l && (l.naturalWidth || l.width)) {
      const m = _C.ctx2d.imageSmoothingEnabled;
      ((_C.ctx2d.imageSmoothingEnabled = !0), _C.ctx2d.drawImage(l, 0, i, _C.S, _C.ns), (_C.ctx2d.imageSmoothingEnabled = m));
    }
    const c = (m) => [m[0] * _C.ve, i + m[1] * _C.ve, (m[2] - m[0]) * _C.ve, (m[3] - m[1]) * _C.ve],
      s = (m, k, v) => _C.uiHitboxes.webBtns.push({ x: k[0], y: k[1], w: k[2], h: k[3], act: m, lab: v || m });
    if (t === "packs" && _C.j.packArt && (_C.j.packArt.naturalWidth || _C.j.packArt.width)) {
      const m = c(_C.$8.packs);
      _C.ctx2d.drawImage(_C.j.packArt, m[0], m[1], m[2], m[3]);
    }
    if (
      (t === "furn" && ((_C.ctx2d.fillStyle = "rgb(21,25,29)"), _C.ctx2d.fillRect(466 * _C.ve, i + 1216 * _C.ve, 170 * _C.ve, 23 * _C.ve)),
      t === "packs")
    ) {
      ((_C.ctx2d.fillStyle = "rgb(0,0,24)"), _C.ctx2d.fillRect(20 * _C.ve, i + 972 * _C.ve, 677 * _C.ve, 188 * _C.ve));
      for (let m = 1; m < 4; m++) {
        const k = (20 + (677 * m) / 4) * _C.ve;
        ((_C.ctx2d.fillStyle = "rgba(255,79,216,0.35)"), _C.ctx2d.fillRect(k, i + 984 * _C.ve, 0.5, 166 * _C.ve));
      }
      for (let m = 0; m < 4; m++) {
        const k = (20 + (677 * (m + 0.5)) / 4) * _C.ve,
          v = _C.v2[_C.Gs[m]];
        _C.Q8(k, i + 1012 * _C.ve, v, 1.25);
        const A = (677 / 4) * _C.ve - 6;
        let T = 1.1;
        for (; T > 0.6 && _C.wt(_C.Gs[m], T, "S") > A;) T -= 0.1;
        _C.drawPixelText(_C.Gs[m], k, i + 1046 * _C.ve, T, v, 1, "S");
        const C = _C.N0[m] * 100,
          H = Math.round(C * 10) / 10 + " %";
        _C.drawPixelText(H, k, i + 1096 * _C.ve, 1.2, _C.tt, 1, "S");
      }
      _C.uiHitboxes.webPull = { tiers: _C.Gs.slice(), odds: _C.N0.slice(), colors: _C.Gs.map((m) => _C.v2[m]) };
    }
    const f = c(_C.z8[t]),
      u = f[0] + f[2] / 2,
      d = t !== "pet";
    let h = f[1] + 5;
    if (t === "packs")
      ((h = f[1] + (f[3] - 99) / 2 + 2),
        _C.drawPixelText(n.name, u, h, 1.4, _C.tt, 1, "S"),
        (h += 15),
        _C.q0(n.price, u, h, 1.6),
        (h += 17),
        _C.Ge(t, "qminus", u - 48, h, 26, 20, "-", { s: 1.5 }),
        (_C.ctx2d.fillStyle = "#1c1628"),
        _C.ctx2d.fillRect(u - 20, h, 40, 20),
        (_C.ctx2d.strokeStyle = e.edge),
        _C.ctx2d.strokeRect(u - 19.5, h + 0.5, 39, 19),
        _C.drawPixelText("QTY " + _C.Ri, u, h + 6, 1.1, _C.tt, 1, "S"),
        _C.Ge(t, "qplus", u + 22, h, 26, 20, "+", { s: 1.5 }),
        (h += 27),
        _C.Ge(t, "add", f[0] + 8, h, f[2] - 16, 20, "ADD TO CART", { fill: "#ffe14d", labCol: "#1a0b33" }),
        (h += 24),
        _C.Ge(t, "buynow", f[0] + 8, h, f[2] - 16, 20, "BUY NOW", { fill: "#ff4fd8", labCol: "#1a0b33" }),
        (h += 26));
    else {
      if (t === "furn") {
        ((h = f[1] + 3), _C.drawPixelText(n.name, u, h, 1.2, _C.tt, 1, "S"), (h += 10), _C.q0(n.price, u, h, 1.3), (h += 11));
        for (const m of n.desc) {
          let k = 0.9;
          for (; k > 0.5 && _C.wt(m, k, "S") > f[2] - 16;) k -= 0.05;
          (_C.drawPixelText(m, u, h, k, "#e6dcc4", 1, "S"), (h += 8));
        }
        h += 1;
      } else (_C.drawPixelText(n.name, u, h, 1.3, t === "pet" ? "#5a3a28" : _C.tt, 1, "S"), (h += 13), _C.q0(n.price, u, h, 1.5), (h += 15));
      if (o) _C.drawPixelText("SOLD OUT - OWNED", u, h + 8, 1.3, t === "pet" ? "#5a3a28" : _C.tt, 1, "S");
      else {
        const m = (f[2] - 24) / 2;
        (_C.Ge(t, "add", f[0] + 8, h, m, 22, "ADD TO CART", { fill: "#ffe14d", labCol: "#1a0b33", stroke: e.edge }),
          _C.Ge(t, "buynow", f[0] + 16 + m, h, m, 22, "BUY NOW", { fill: e.edge, labCol: "#1b1e22" }));
      }
    }
    const y = c(_C.j8[t]);
    s("cartImg", y, "CART");
    const x = _C.cd(t);
    if (x > 0) {
      const m = y[0] + y[2] - 2,
        k = y[1] + 1;
      ((_C.ctx2d.fillStyle = "#e0342c"),
        _C.ctx2d.beginPath(),
        _C.ctx2d.arc(m, k, 6, 0, 6.2832),
        _C.ctx2d.fill(),
        (_C.ctx2d.strokeStyle = "#ffffff"),
        (_C.ctx2d.lineWidth = 0.8),
        _C.ctx2d.stroke(),
        _C.drawPixelText(String(x), m, k - 3, 1, "#ffffff", 1, "S"));
    }
    if (((_C.uiHitboxes.webCartIcon = { x: y[0], y: y[1], w: y[2], h: y[3], n: x }), t === "pet")) {
      const m = i + 1211 * _C.ve;
      (_C.uiHitboxes.webBtns.push({ x: 140 * _C.ve, y: m, w: 122 * _C.ve, h: 68 * _C.ve, act: "about", lab: "ABOUT US" }),
        _C.uiHitboxes.webBtns.push({ x: 498 * _C.ve, y: m, w: 66 * _C.ve, h: 68 * _C.ve, act: "faq", lab: "FAQ" }));
    }
    const g = _C.$a();
    if (g > 0) {
      const m = ((_C.X - _C.Te) * (_C.X - _C.Te)) / _C.ns,
        k = _C.Te + ((_C.X - _C.Te - m) * _C._n[t]) / g;
      ((_C.ctx2d.fillStyle = "rgba(255,255,255,0.35)"), _C.ctx2d.fillRect(_C.S - 3, k, 2, m));
    }
    (_C.ctx2d.restore(),
      (_C.ctx2d.fillStyle = "#0d0a14"),
      _C.ctx2d.fillRect(0, 0, _C.S, 44),
      _C.Ge(t, "back", 6, 6, 44, 18, "BACK", { fill: "#2a2436", labCol: _C.tt, s: 1.2 }),
      (_C.ctx2d.fillStyle = "#2a2436"),
      _C.ctx2d.fillRect(56, 6, 176, 18));
    const b = _C.Tn(e.name, 168, 1.2, "S");
    (_C.drawPixelText(e.name, 144, 10, b, _C.tt, 1, "S"),
      _C.Ge(t, "close", _C.S - 26, 6, 20, 18, "X", { fill: "#c8403a", labCol: "#ffffff", s: 1.2 }),
      (_C.ctx2d.fillStyle = "#1c1628"),
      _C.ctx2d.fillRect(6, 27, 232, 14),
      (_C.ctx2d.strokeStyle = e.edge),
      _C.ctx2d.strokeRect(6.5, 27.5, 231, 13),
      _C.an(e.url, 11, 30, 1, _C.tt, 0.8, "S"),
      _C.Ge(t, "cart", 242, 27, 40, 14, "CART " + x, {
        fill: e.edge,
        labCol: t === "packs" ? "#1a0b33" : "#1b1e22",
        s: 1,
      }),
      _C.wf());
  }

function wf() {
    if (_C.Yl) {
      const t = performance.now() - _C.Yl.t;
      if (t > 2400) _C.Yl = null;
      else {
        const e = t > 2100 ? 1 - (t - 2100) / 300 : 1,
          n = _C.Yl.txt,
          l = _C.Tn(n, 180, 1.4, "S"),
          o = Math.max(150, _C.wt(n, l, "S") + 24),
          i = 34,
          c = _C.S / 2 - o / 2,
          s = _C.X / 2 - i / 2;
        (_C.ctx2d.save(),
          (_C.ctx2d.globalAlpha = e),
          (_C.ctx2d.fillStyle = "rgba(8,10,18,0.94)"),
          _C.ctx2d.fillRect(c, s, o, i),
          (_C.ctx2d.strokeStyle = _C.Yl.bad ? "#ff8a7a" : _C.tt),
          (_C.ctx2d.lineWidth = 1.5),
          _C.ctx2d.strokeRect(c + 0.5, s + 0.5, o - 1, i - 1),
          _C.drawPixelText(n, _C.S / 2, s + (i - 7 * l) / 2, l, _C.Yl.bad ? "#ff8a7a" : _C.tt, 1, "S"),
          _C.ctx2d.restore(),
          (_C.uiHitboxes.webMsg = { txt: n, x: c, y: s, w: o, h: i }));
      }
    }
  }

_C._b = {
      title: "ABOUT PAWS & CO.",
      paras: [
        "PAWS & CO. is your home for exotic eggs and pets. We find rare eggs from all over and deliver them straight to your door, ready to hatch. Every egg is checked by hand, packed warm and shipped with care. Today we carry the cat egg, with more exotic eggs and pets on the way.",
      ],
    };
_C.Z8 = [
      [
        "What is a cat egg?",
        "A sealed egg with a kitten inside. Buy it here and it's delivered to the box in your living room.",
      ],
      ["How much does it cost?", "100 " + _C.De + " Worth. You can own 1 egg at a time."],
      [
        "How long until it hatches?",
        "Tap the box in your living room to see the hatch timer, the egg's health and its temperature.",
      ],
      [
        "How do I keep my egg healthy?",
        "Keep your electric bill paid so the egg stays warm. If the bill is overdue, the temperature turns BAD and health drops 5% every hour. At 0% the egg is lost.",
      ],
      ["Can my egg recover?", "Yes. Pay the bill and health climbs back 5% every hour until it's 100% again."],
      [
        "What if I'm not home when it hatches?",
        "The hatching waits for you. It happens the next time you come home, even if you closed the game.",
      ],
      [
        "Can I upgrade the egg's box?",
        "Yes. FORMA HOME sells an upgraded egg box, and it swaps in automatically when you buy it.",
      ],
    ];
})();
