// Bony Cards TCG storefront & PC online web stores
(function () {
  "use strict";
  const _C = (window._YDTB_CORE = window._YDTB_CORE || {});

  _C.bcBannerHit = bcBannerHit;
  _C.bcBannerMove = bcBannerMove;
  _C.wf = wf;
  _C.ky = ky;
  _C.bl = bl;
  _C.ud = ud;
  _C.vf = vf;
  _C.Xb = Xb;
  _C.kf = kf;
  _C.jb = jb;
  _C.pd = pd;
  _C.$1 = $1;
  _C.wr = wr;
  _C.ls = ls;
  _C.l4 = l4;
  _C.gd = gd;
  _C.rM = rM;
  _C.Ey = Ey;
  _C.Oy = Oy;
  _C.f4 = f4;
  _C.OM = OM;
  _C.IM = IM;
  _C.LM = LM;
  _C.d4 = d4;
  _C.nc = nc;
  _C.NM = NM;
  _C.p4 = p4;
  _C.Hy = Hy;
  _C.x4 = x4;
  _C.v122yLoad = v122yLoad;
  _C.v122RevealCue = v122RevealCue;
  _C.v122CardClink = v122CardClink;
  _C.v122CardTink = v122CardTink;
  _C.v122RareClink = v122RareClink;
  _C.v122yP = v122yP;
  _C.QM = QM;
  _C.eA = eA;
  _C.ft = ft;
  _C.vd = vd;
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

let bcLastOrder = { q: 1, total: 10 };

function bcTextAlign(t, x, cy, font, col, align) {
    _C.a.save();
    _C.a.font = font;
    _C.a.fillStyle = col;
    _C.a.textAlign = align;
    _C.a.textBaseline = "alphabetic";
    const m = _C.a.measureText(t);
    let asc = m.actualBoundingBoxAscent,
      dsc = m.actualBoundingBoxDescent;
    if (!(asc > 0)) {
      asc = parseFloat(font.match(/([\d.]+)px/)[1]) * 0.72;
      dsc = 0;
    }
    _C.a.fillText(t, x, cy + (asc - dsc) / 2);
    _C.a.restore();
    return m.width;
  }

const BC_TOP = 53;

function bcChrome(urlStr, cn) {
    const e = _C.Ti.packs;
    _C.a.fillStyle = "#0F1116";
    _C.a.fillRect(0, 0, _C.S, BC_TOP);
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
    _C.a.beginPath();
    if (_C.a.roundRect) _C.a.roundRect(x, y, w, h, r);
    else _C.a.rect(x, y, w, h);
  }

function bcText(t, cx, cy, font, col) {
    _C.a.save();
    _C.a.font = font;
    _C.a.fillStyle = col;
    _C.a.textAlign = "center";
    _C.a.textBaseline = "alphabetic";
    const m = _C.a.measureText(t);
    let asc = m.actualBoundingBoxAscent,
      dsc = m.actualBoundingBoxDescent;
    if (!(asc > 0)) {
      asc = parseFloat(font.match(/([\d.]+)px/)[1]) * 0.72;
      dsc = 0;
    }
    _C.a.fillText(t, cx, cy + (asc - dsc) / 2);
    _C.a.restore();
    return m.width;
  }

function bcImg(im, cx, cy, maxW, maxH) {
    if (!im || !(im.naturalWidth || im.width)) return;
    const iw = im.naturalWidth || im.width,
      ih = im.naturalHeight || im.height,
      k = Math.min(maxW / iw, maxH / ih),
      dw = iw * k,
      dh = ih * k;
    const s = _C.a.imageSmoothingEnabled,
      q = _C.a.imageSmoothingQuality;
    _C.a.imageSmoothingEnabled = !0;
    _C.a.imageSmoothingQuality = "high";
    _C.a.drawImage(im, cx - dw / 2, cy - dh / 2, dw, dh);
    _C.a.imageSmoothingEnabled = s;
    _C.a.imageSmoothingQuality = q;
  }

function bcCardIcon(cx, cy) {
    _C.a.save();
    _C.a.translate(cx, cy);
    _C.a.rotate(-0.18);
    bcRR(-6, -8, 12, 16, 2);
    _C.a.fillStyle = "#1E222B";
    _C.a.fill();
    _C.a.strokeStyle = "#F8FAFC";
    _C.a.lineWidth = 1.3;
    _C.a.stroke();
    _C.a.fillStyle = "#2563EB";
    bcRR(-3.2, -4.5, 6.4, 5, 1);
    _C.a.fill();
    _C.a.fillStyle = "#94A3B8";
    _C.a.fillRect(-3.2, 2.6, 6.4, 1.4);
    _C.a.restore();
  }

function bcCartIcon(cx, cy, col) {
    _C.a.save();
    _C.a.strokeStyle = col;
    _C.a.lineWidth = 1.5;
    _C.a.lineJoin = "round";
    _C.a.lineCap = "round";
    _C.a.beginPath();
    _C.a.moveTo(cx - 8, cy - 6);
    _C.a.lineTo(cx - 5.5, cy - 6);
    _C.a.lineTo(cx - 3.4, cy + 2.6);
    _C.a.lineTo(cx + 5.2, cy + 2.6);
    _C.a.lineTo(cx + 7, cy - 3.6);
    _C.a.lineTo(cx - 4.6, cy - 3.6);
    _C.a.stroke();
    _C.a.fillStyle = col;
    _C.a.beginPath();
    _C.a.arc(cx - 2.4, cy + 5.8, 1.5, 0, 6.2832);
    _C.a.fill();
    _C.a.beginPath();
    _C.a.arc(cx + 4.4, cy + 5.8, 1.5, 0, 6.2832);
    _C.a.fill();
    _C.a.restore();
  }

function bcGem(cx, cy, col, k) {
    _C.a.save();
    _C.a.translate(cx, cy);
    _C.a.scale(k, k);
    _C.a.fillStyle = col;
    _C.a.beginPath();
    _C.a.moveTo(-7, -5);
    _C.a.lineTo(-4, -8);
    _C.a.lineTo(4, -8);
    _C.a.lineTo(7, -5);
    _C.a.lineTo(0, 8);
    _C.a.closePath();
    _C.a.fill();
    _C.a.strokeStyle = "rgba(255,255,255,0.55)";
    _C.a.lineWidth = 0.7;
    _C.a.stroke();
    _C.a.beginPath();
    _C.a.moveTo(-7, -5);
    _C.a.lineTo(7, -5);
    _C.a.moveTo(-4, -8);
    _C.a.lineTo(-2, -5);
    _C.a.lineTo(0, 8);
    _C.a.moveTo(4, -8);
    _C.a.lineTo(2, -5);
    _C.a.lineTo(0, 8);
    _C.a.stroke();
    _C.a.restore();
  }

function bcBtn(act, x, y, w, h, lab, fill, col, font) {
    bcRR(x, y, w, h, 6);
    _C.a.fillStyle = fill;
    _C.a.fill();
    bcText(lab, x + w / 2, y + h / 2, font, col);
    bcPush(x, y, w, h, act, lab);
  }

function bcPush(x, y, ww, hh, act, lab) {
    (_C.w.webBtns = _C.w.webBtns || []).push({ x: x, y: y, w: ww, h: hh, act: act, lab: lab, off: !1 });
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
      _C.L === "cardshop" &&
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
    _C.a.fillStyle = fill;
    _C.a.fill();
    if (stroke) {
      const q = lw / 2;
      bcRR(x + q, y + q, w - lw, h - lw, Math.max(0, r - q));
      _C.a.strokeStyle = stroke;
      _C.a.lineWidth = lw;
      _C.a.stroke();
    }
  }

function bcStore() {
    const t = "packs",
      e = _C.Ti[t],
      n = e.item;
    _C.w.webBtns = [];
    _C.w.webSite = t;
    _C.w.webPage = _C.ne;
    const mx = bcMaxScroll();
    _C._n[t] = _C.at(_C._n[t] || 0, 0, mx);
    _C.a.fillStyle = "#0F1115";
    _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8);
    _C.a.save();
    _C.a.beginPath();
    _C.a.rect(0, BC_TOP, _C.S, _C.X - BC_TOP);
    _C.a.clip();
    const i = BC_TOP - _C._n[t];
    const F = (wt, px) => wt + " " + px + "px " + BC_FONT;
    const WH = "#F8FAFC",
      MU = "#94A3B8",
      BD = "#2B303B";
    /* header */
    _C.a.fillStyle = "#14171D";
    _C.a.fillRect(0, i, _C.S, BC_L.hdrH);
    _C.a.fillStyle = BD;
    _C.a.fillRect(0, i + BC_L.hdrH - 1, _C.S, 1);
    {
      const cy = i + BC_L.hdrH / 2 - 0.5;
      bcCardIcon(19, cy);
      _C.a.save();
      _C.a.font = F(800, 15);
      const tw = _C.a.measureText("BONY CARDS").width;
      _C.a.restore();
      bcText("BONY CARDS", 33 + tw / 2, cy, F(800, 15), WH);
      const bx = _C.S - 10 - 44,
        by = cy - 14;
      bcRR(bx, by, 44, 28, 8);
      _C.a.fillStyle = "#1E222B";
      _C.a.fill();
      _C.a.strokeStyle = BD;
      _C.a.lineWidth = 1;
      _C.a.stroke();
      bcCartIcon(bx + 22, cy, "#F8FAFC");
      bcPush(bx, by, 44, 28, "cartImg", "CART");
      const cn = _C.cd(t);
      _C.w.webCartIcon = { x: bx, y: by, w: 44, h: 28, n: cn };
      if (cn > 0) {
        const gx = bx + 44 - 2,
          gy = by + 2;
        _C.a.fillStyle = "#EF4444";
        _C.a.beginPath();
        _C.a.arc(gx, gy, 7, 0, 6.2832);
        _C.a.fill();
        _C.a.strokeStyle = "#14171D";
        _C.a.lineWidth = 1.2;
        _C.a.stroke();
        bcText(String(cn), gx, gy, F(700, 9), "#FFFFFF");
      }
    }
    /* banner ad (5-pack horizontal carousel) */
    {
      const x = 8,
        y = i + BC_L.ban,
        bw = _C.S - 16,
        bh = BC_L.banH;
      const g = _C.a.createLinearGradient(0, y, 0, y + bh);
      g.addColorStop(0, "#171A21");
      g.addColorStop(1, "#111318");
      bcRR(x, y, bw, bh, 10);
      _C.a.fillStyle = g;
      _C.a.fill();
      _C.a.strokeStyle = BD;
      _C.a.lineWidth = 1;
      _C.a.stroke();
      _C.a.save();
      _C.a.font = F(700, 9);
      const pw = _C.a.measureText("DTB SERIES").width + 16;
      _C.a.restore();
      bcRR(x + 8, y + 7, pw, 16, 8);
      _C.a.fillStyle = "#1E222B";
      _C.a.fill();
      _C.a.strokeStyle = BD;
      _C.a.stroke();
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
      _C.a.save();
      _C.a.beginPath();
      _C.a.rect(ix0, y + 2, iw, bh - 4);
      _C.a.clip();
      keys.forEach((k, q) =>
        bcImg(BC_IMG[k], ix0 + slot * (q + 0.5) - _C.bonyBannerScrollX, (pTop + pBot) / 2, slot - 6, pBot - pTop),
      );
      _C.a.restore();
      /* horizontal scroll track */
      {
        const tx = x + 12,
          tw = bw - 24,
          ty = y + bh - 8,
          th = 3;
        bcRR(tx, ty, tw, th, th / 2);
        _C.a.fillStyle = "#232833";
        _C.a.fill();
        const frac = iw / total,
          thw = Math.max(18, tw * frac),
          thumbX = tx + (tw - thw) * (_C.BC_BAN.max > 0 ? _C.bonyBannerScrollX / _C.BC_BAN.max : 0);
        bcRR(thumbX, ty, thw, th, th / 2);
        _C.a.fillStyle = "#10B981";
        _C.a.fill();
        _C.BC_BAN.track = { x: tx, y: ty, w: tw, h: th, thumbX: thumbX, thumbW: thw };
      }
    }
    /* filter bar */
    {
      const y = i + BC_L.flt,
        h = BC_L.fltH,
        cy = y + h / 2;
      _C.a.save();
      _C.a.font = F(600, 11.5);
      const fw = _C.a.measureText("Filters").width;
      _C.a.restore();
      const p1w = 10 + 11 + 5 + fw + 10;
      let px = 8;
      bcRR(px, y, p1w, h, h / 2);
      _C.a.fillStyle = "#1A1D24";
      _C.a.fill();
      _C.a.strokeStyle = BD;
      _C.a.lineWidth = 1;
      _C.a.stroke();
      {
        const ix = px + 10 + 5.5;
        _C.a.strokeStyle = WH;
        _C.a.lineWidth = 1.4;
        _C.a.lineCap = "round";
        [-3.5, 0, 3.5].forEach((dy, q) => {
          _C.a.beginPath();
          _C.a.moveTo(ix - 5, cy + dy);
          _C.a.lineTo(ix + 5, cy + dy);
          _C.a.stroke();
          _C.a.fillStyle = "#1A1D24";
          _C.a.beginPath();
          _C.a.arc(ix + (q === 1 ? 2 : -2), cy + dy, 1.7, 0, 6.2832);
          _C.a.fill();
          _C.a.stroke();
        });
      }
      bcText("Filters", px + 10 + 11 + 5 + fw / 2, cy, F(600, 11.5), WH);
      {
        const ccx = px + p1w + 1,
          ccy = y + 1;
        _C.a.fillStyle = "#2563EB";
        _C.a.beginPath();
        _C.a.arc(ccx, ccy, 7, 0, 6.2832);
        _C.a.fill();
        bcText("5", ccx, ccy, F(700, 9), "#FFFFFF");
      }
      px += p1w + 10;
      _C.a.save();
      _C.a.font = F(600, 11.5);
      const bwid = _C.a.measureText("Best Match").width;
      _C.a.restore();
      const p2w = 12 + bwid + 6 + 8 + 12;
      bcRR(px, y, p2w, h, h / 2);
      _C.a.fillStyle = "#1A1D24";
      _C.a.fill();
      _C.a.strokeStyle = BD;
      _C.a.stroke();
      bcText("Best Match", px + 12 + bwid / 2, cy, F(600, 11.5), WH);
      {
        const dx = px + 12 + bwid + 6 + 4;
        _C.a.strokeStyle = MU;
        _C.a.lineWidth = 1.5;
        _C.a.lineCap = "round";
        _C.a.lineJoin = "round";
        _C.a.beginPath();
        _C.a.moveTo(dx - 3.5, cy - 1.8);
        _C.a.lineTo(dx, cy + 1.8);
        _C.a.lineTo(dx + 3.5, cy - 1.8);
        _C.a.stroke();
      }
      const ib = 30,
        lx = _C.S - 8 - ib,
        gx = lx - 6 - ib;
      bcRR(gx, y, ib, h, 8);
      _C.a.fillStyle = "#2563EB";
      _C.a.fill();
      {
        const s = 4.2,
          gp = 2,
          ox = gx + ib / 2 - (2 * s + gp) / 2,
          oy = cy - (2 * s + gp) / 2;
        _C.a.fillStyle = "#FFFFFF";
        for (let r = 0; r < 2; r++)
          for (let c = 0; c < 2; c++) {
            bcRR(ox + c * (s + gp), oy + r * (s + gp), s, s, 1);
            _C.a.fill();
          }
      }
      bcRR(lx, y, ib, h, 8);
      _C.a.fillStyle = "#1A1D24";
      _C.a.fill();
      _C.a.strokeStyle = BD;
      _C.a.stroke();
      {
        _C.a.fillStyle = MU;
        for (let r = 0; r < 3; r++) {
          const ly = cy - 5 + r * 5;
          _C.a.beginPath();
          _C.a.arc(lx + 9, ly, 1.3, 0, 6.2832);
          _C.a.fill();
          bcRR(lx + 12.5, ly - 0.9, 9, 1.8, 0.9);
          _C.a.fill();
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
      _C.a.fillStyle = "#1A1D24";
      _C.a.fill();
      _C.a.strokeStyle = BD;
      _C.a.lineWidth = 1;
      _C.a.stroke();
      const sx = x + Math.round(cw * 0.37);
      _C.a.save();
      bcRR(x, y, cw, ch, 10);
      _C.a.clip();
      _C.a.fillStyle = "#14171D";
      _C.a.fillRect(x, y, sx - x, ch);
      _C.a.restore();
      _C.a.fillStyle = BD;
      _C.a.fillRect(sx, y + 1, 1, ch - 2);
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
          _C.a.save();
          _C.a.font = F(800, 16);
          const pw = _C.a.measureText(pr).width;
          _C.a.font = F(700, 9.5);
          const iw = _C.a.measureText("In Stock").width + 12;
          _C.a.restore();
          const tot = pw + 8 + iw,
            x0 = rcx - tot / 2;
          bcText(pr, x0 + pw / 2, yy + 9, F(800, 16), "#F6D678");
          bcRR(x0 + pw + 8, yy + 1, iw, 16, 8);
          _C.a.fillStyle = "rgba(34,197,94,0.14)";
          _C.a.fill();
          bcText("In Stock", x0 + pw + 8 + iw / 2, yy + 9, F(700, 9.5), "#22C55E");
          yy += 24;
        }
        {
          const bh = 24,
            sb = 26,
            qb = bw - 2 * sb - 8,
            x0 = rx0 + pad;
          bcRR(x0, yy, sb, bh, 6);
          _C.a.fillStyle = "#1E222B";
          _C.a.fill();
          _C.a.strokeStyle = BD;
          _C.a.stroke();
          bcText("\u2212", x0 + sb / 2, yy + bh / 2, F(700, 15), WH);
          bcPush(x0, yy, sb, bh, "qminus", "-");
          const qx = x0 + sb + 4;
          bcRR(qx, yy, qb, bh, 6);
          _C.a.fillStyle = "#0F1115";
          _C.a.fill();
          _C.a.strokeStyle = BD;
          _C.a.stroke();
          bcText("QTY " + _C.Ri, qx + qb / 2, yy + bh / 2, F(700, 11), WH);
          const px2 = qx + qb + 4;
          bcRR(px2, yy, sb, bh, 6);
          _C.a.fillStyle = "#1E222B";
          _C.a.fill();
          _C.a.strokeStyle = BD;
          _C.a.stroke();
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
        _C.a.save();
        _C.a.font = F(800, 10.5);
        const sw = _C.a.measureText("SOLD OUT").width + 26;
        _C.a.restore();
        bcRR(rcx - sw / 2, yy, sw, 24, 12);
        _C.a.fillStyle = "#2A1A1F";
        _C.a.fill();
        _C.a.strokeStyle = "rgba(239,68,68,0.55)";
        _C.a.lineWidth = 1;
        _C.a.stroke();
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
      _C.a.fillStyle = "#1A1D24";
      _C.a.fill();
      _C.a.strokeStyle = BD;
      _C.a.lineWidth = 1;
      _C.a.stroke();
      bcText("PULL RATES", x + cw / 2, y + 17, F(800, 13), WH);
      _C.a.fillStyle = BD;
      _C.a.fillRect(x + 12, y + 31, cw - 24, 1);
      const col = cw / 4;
      for (let m = 0; m < 4; m++) {
        const cx = x + col * (m + 0.5),
          v = _C.v2[_C.Gs[m]];
        if (m > 0) {
          _C.a.fillStyle = BD;
          _C.a.fillRect(x + col * m, y + 42, 1, ch - 54);
        }
        bcGem(cx, y + 52, v, 1.35);
        bcText(_C.Gs[m], cx, y + 74, F(700, 9.5), v);
        const C = _C.N0[m] * 100;
        bcText(Math.round(C * 10) / 10 + " %", cx, y + 93, F(800, 14), WH);
      }
      _C.w.webPull = { tiers: _C.Gs.slice(), odds: _C.N0.slice(), colors: _C.Gs.map((m) => _C.v2[m]) };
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
      _C.a.fillStyle = "rgba(148,163,184,0.55)";
      _C.a.fill();
    }
    _C.a.restore();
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
    _C.w.webBtns = [];
    _C.w.webSite = t;
    _C.w.webPage = "checkout";
    _C.w.coInfo = { q: q, total: total, balance: _C.ht, item: n.name };
    _C.a.fillStyle = "#0F1115";
    _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8);
    const F = (wt, px) => wt + " " + px + "px " + BC_FONT;
    const WH = "#F8FAFC",
      MU = "#94A3B8",
      BD = "#2B303B";
    /* sub-header */
    _C.a.fillStyle = "#14171D";
    _C.a.fillRect(0, BC_TOP, _C.S, 42);
    _C.a.fillStyle = BD;
    _C.a.fillRect(0, BC_TOP + 41, _C.S, 1);
    {
      const cy = BC_TOP + 21;
      bcCardIcon(19, cy);
      bcTextAlign("CHECKOUT", 33, cy, F(800, 15), WH, "left");
      const pillTxt = q > 0 ? q + (q === 1 ? " PACK" : " PACKS") : "EMPTY";
      _C.a.save();
      _C.a.font = F(700, 9);
      const pw = _C.a.measureText(pillTxt).width + 16;
      _C.a.restore();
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
      _C.a.fillStyle = "#1E222B";
      _C.a.beginPath();
      _C.a.arc(_C.S / 2, y + 48, 22, 0, 6.2832);
      _C.a.fill();
      _C.a.strokeStyle = BD;
      _C.a.lineWidth = 1;
      _C.a.stroke();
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
        _C.a.save();
        bcRR(x, y, cw, ch, 10);
        _C.a.clip();
        _C.a.fillStyle = "#14171D";
        _C.a.fillRect(x, y, sx - x, ch);
        _C.a.restore();
        _C.a.fillStyle = BD;
        _C.a.fillRect(sx, y + 1, 1, ch - 2);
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
          _C.a.save();
          _C.a.font = F(800, 12);
          const w1 = _C.a.measureText(p1).width;
          _C.a.font = F(500, 10);
          const w2 = _C.a.measureText(p2).width;
          _C.a.restore();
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
        _C.a.fillStyle = BD;
        _C.a.fillRect(x + 12, y + 27, cw - 24, 1);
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
        _C.a.fillStyle = BD;
        _C.a.fillRect(x + 12, y + 76, cw - 24, 1);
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
    _C.w.webBtns = [];
    _C.w.webSite = t;
    _C.w.webPage = "done";
    _C.a.fillStyle = "#0F1115";
    _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8);
    const F = (wt, px) => wt + " " + px + "px " + BC_FONT;
    const WH = "#F8FAFC",
      MU = "#94A3B8",
      BD = "#2B303B";
    /* sub-header */
    _C.a.fillStyle = "#14171D";
    _C.a.fillRect(0, BC_TOP, _C.S, 42);
    _C.a.fillStyle = BD;
    _C.a.fillRect(0, BC_TOP + 41, _C.S, 1);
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
      _C.a.fillStyle = "rgba(16,185,129,0.16)";
      _C.a.beginPath();
      _C.a.arc(ccx, ccy, 17, 0, 6.2832);
      _C.a.fill();
      _C.a.strokeStyle = "#10B981";
      _C.a.lineWidth = 1.6;
      _C.a.stroke();
      _C.a.strokeStyle = "#10B981";
      _C.a.lineWidth = 2.4;
      _C.a.lineCap = "round";
      _C.a.lineJoin = "round";
      _C.a.beginPath();
      _C.a.moveTo(ccx - 7, ccy + 0.5);
      _C.a.lineTo(ccx - 2, ccy + 5.5);
      _C.a.lineTo(ccx + 7.5, ccy - 5);
      _C.a.stroke();
      bcText("ORDER PLACED!", _C.S / 2, y + 68, F(800, 15), "#10B981");
      bcImg(BC_IMG.newp, _C.S / 2, y + 122, 56, 74);
      bcText(bcLastOrder.q + "\u00D7 DTB Booster Pack", _C.S / 2, y + 174, F(800, 13.5), WH);
      bcText("Total Paid: " + bcLastOrder.total + " " + _C.De, _C.S / 2, y + 195, F(700, 11.5), "#F6D678");
      {
        const b1 = "Packs Owned: " + _C._e + "  ·  Balance: ",
          b2 = _C.ht + " " + _C.De;
        _C.a.save();
        _C.a.font = F(600, 10);
        const q1 = _C.a.measureText(b1).width,
          q2 = _C.a.measureText(b2).width;
        _C.a.restore();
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

function q8(t) {
    if (t === "packs" && _C.ne === "list") {
      bcStore();
      return;
    }
    const e = _C.Ti[t],
      n = e.item,
      l = _C.j[_C.X8[t]],
      o = _C.sd(n.id);
    ((_C.w.webBtns = []),
      (_C.w.webSite = t),
      (_C.w.webPage = _C.ne),
      (_C._n[t] = _C.at(_C._n[t], 0, _C.$a())),
      (_C.a.fillStyle = e.bg),
      _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8),
      _C.a.save(),
      _C.a.beginPath(),
      _C.a.rect(0, _C.Te, _C.S, _C.X - _C.Te),
      _C.a.clip());
    const i = _C.Te - _C._n[t];
    if (l && (l.naturalWidth || l.width)) {
      const m = _C.a.imageSmoothingEnabled;
      ((_C.a.imageSmoothingEnabled = !0), _C.a.drawImage(l, 0, i, _C.S, _C.ns), (_C.a.imageSmoothingEnabled = m));
    }
    const c = (m) => [m[0] * _C.ve, i + m[1] * _C.ve, (m[2] - m[0]) * _C.ve, (m[3] - m[1]) * _C.ve],
      s = (m, k, v) => _C.w.webBtns.push({ x: k[0], y: k[1], w: k[2], h: k[3], act: m, lab: v || m });
    if (t === "packs" && _C.j.packArt && (_C.j.packArt.naturalWidth || _C.j.packArt.width)) {
      const m = c(_C.$8.packs);
      _C.a.drawImage(_C.j.packArt, m[0], m[1], m[2], m[3]);
    }
    if (
      (t === "furn" && ((_C.a.fillStyle = "rgb(21,25,29)"), _C.a.fillRect(466 * _C.ve, i + 1216 * _C.ve, 170 * _C.ve, 23 * _C.ve)),
      t === "packs")
    ) {
      ((_C.a.fillStyle = "rgb(0,0,24)"), _C.a.fillRect(20 * _C.ve, i + 972 * _C.ve, 677 * _C.ve, 188 * _C.ve));
      for (let m = 1; m < 4; m++) {
        const k = (20 + (677 * m) / 4) * _C.ve;
        ((_C.a.fillStyle = "rgba(255,79,216,0.35)"), _C.a.fillRect(k, i + 984 * _C.ve, 0.5, 166 * _C.ve));
      }
      for (let m = 0; m < 4; m++) {
        const k = (20 + (677 * (m + 0.5)) / 4) * _C.ve,
          v = _C.v2[_C.Gs[m]];
        _C.Q8(k, i + 1012 * _C.ve, v, 1.25);
        const A = (677 / 4) * _C.ve - 6;
        let T = 1.1;
        for (; T > 0.6 && _C.wt(_C.Gs[m], T, "S") > A;) T -= 0.1;
        _C.G(_C.Gs[m], k, i + 1046 * _C.ve, T, v, 1, "S");
        const C = _C.N0[m] * 100,
          H = Math.round(C * 10) / 10 + " %";
        _C.G(H, k, i + 1096 * _C.ve, 1.2, _C.tt, 1, "S");
      }
      _C.w.webPull = { tiers: _C.Gs.slice(), odds: _C.N0.slice(), colors: _C.Gs.map((m) => _C.v2[m]) };
    }
    const f = c(_C.z8[t]),
      u = f[0] + f[2] / 2,
      d = t !== "pet";
    let h = f[1] + 5;
    if (t === "packs")
      ((h = f[1] + (f[3] - 99) / 2 + 2),
        _C.G(n.name, u, h, 1.4, _C.tt, 1, "S"),
        (h += 15),
        _C.q0(n.price, u, h, 1.6),
        (h += 17),
        _C.Ge(t, "qminus", u - 48, h, 26, 20, "-", { s: 1.5 }),
        (_C.a.fillStyle = "#1c1628"),
        _C.a.fillRect(u - 20, h, 40, 20),
        (_C.a.strokeStyle = e.edge),
        _C.a.strokeRect(u - 19.5, h + 0.5, 39, 19),
        _C.G("QTY " + _C.Ri, u, h + 6, 1.1, _C.tt, 1, "S"),
        _C.Ge(t, "qplus", u + 22, h, 26, 20, "+", { s: 1.5 }),
        (h += 27),
        _C.Ge(t, "add", f[0] + 8, h, f[2] - 16, 20, "ADD TO CART", { fill: "#ffe14d", labCol: "#1a0b33" }),
        (h += 24),
        _C.Ge(t, "buynow", f[0] + 8, h, f[2] - 16, 20, "BUY NOW", { fill: "#ff4fd8", labCol: "#1a0b33" }),
        (h += 26));
    else {
      if (t === "furn") {
        ((h = f[1] + 3), _C.G(n.name, u, h, 1.2, _C.tt, 1, "S"), (h += 10), _C.q0(n.price, u, h, 1.3), (h += 11));
        for (const m of n.desc) {
          let k = 0.9;
          for (; k > 0.5 && _C.wt(m, k, "S") > f[2] - 16;) k -= 0.05;
          (_C.G(m, u, h, k, "#e6dcc4", 1, "S"), (h += 8));
        }
        h += 1;
      } else (_C.G(n.name, u, h, 1.3, t === "pet" ? "#5a3a28" : _C.tt, 1, "S"), (h += 13), _C.q0(n.price, u, h, 1.5), (h += 15));
      if (o) _C.G("SOLD OUT - OWNED", u, h + 8, 1.3, t === "pet" ? "#5a3a28" : _C.tt, 1, "S");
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
      ((_C.a.fillStyle = "#e0342c"),
        _C.a.beginPath(),
        _C.a.arc(m, k, 6, 0, 6.2832),
        _C.a.fill(),
        (_C.a.strokeStyle = "#ffffff"),
        (_C.a.lineWidth = 0.8),
        _C.a.stroke(),
        _C.G(String(x), m, k - 3, 1, "#ffffff", 1, "S"));
    }
    if (((_C.w.webCartIcon = { x: y[0], y: y[1], w: y[2], h: y[3], n: x }), t === "pet")) {
      const m = i + 1211 * _C.ve;
      (_C.w.webBtns.push({ x: 140 * _C.ve, y: m, w: 122 * _C.ve, h: 68 * _C.ve, act: "about", lab: "ABOUT US" }),
        _C.w.webBtns.push({ x: 498 * _C.ve, y: m, w: 66 * _C.ve, h: 68 * _C.ve, act: "faq", lab: "FAQ" }));
    }
    const g = _C.$a();
    if (g > 0) {
      const m = ((_C.X - _C.Te) * (_C.X - _C.Te)) / _C.ns,
        k = _C.Te + ((_C.X - _C.Te - m) * _C._n[t]) / g;
      ((_C.a.fillStyle = "rgba(255,255,255,0.35)"), _C.a.fillRect(_C.S - 3, k, 2, m));
    }
    (_C.a.restore(),
      (_C.a.fillStyle = "#0d0a14"),
      _C.a.fillRect(0, 0, _C.S, 44),
      _C.Ge(t, "back", 6, 6, 44, 18, "BACK", { fill: "#2a2436", labCol: _C.tt, s: 1.2 }),
      (_C.a.fillStyle = "#2a2436"),
      _C.a.fillRect(56, 6, 176, 18));
    const b = _C.Tn(e.name, 168, 1.2, "S");
    (_C.G(e.name, 144, 10, b, _C.tt, 1, "S"),
      _C.Ge(t, "close", _C.S - 26, 6, 20, 18, "X", { fill: "#c8403a", labCol: "#ffffff", s: 1.2 }),
      (_C.a.fillStyle = "#1c1628"),
      _C.a.fillRect(6, 27, 232, 14),
      (_C.a.strokeStyle = e.edge),
      _C.a.strokeRect(6.5, 27.5, 231, 13),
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
        (_C.a.save(),
          (_C.a.globalAlpha = e),
          (_C.a.fillStyle = "rgba(8,10,18,0.94)"),
          _C.a.fillRect(c, s, o, i),
          (_C.a.strokeStyle = _C.Yl.bad ? "#ff8a7a" : _C.tt),
          (_C.a.lineWidth = 1.5),
          _C.a.strokeRect(c + 0.5, s + 0.5, o - 1, i - 1),
          _C.G(n, _C.S / 2, s + (i - 7 * l) / 2, l, _C.Yl.bad ? "#ff8a7a" : _C.tt, 1, "S"),
          _C.a.restore(),
          (_C.w.webMsg = { txt: n, x: c, y: s, w: o, h: i }));
      }
    }
  }

const _b = {
      title: "ABOUT PAWS & CO.",
      paras: [
        "PAWS & CO. is your home for exotic eggs and pets. We find rare eggs from all over and deliver them straight to your door, ready to hatch. Every egg is checked by hand, packed warm and shipped with care. Today we carry the cat egg, with more exotic eggs and pets on the way.",
      ],
    };
const Z8 = [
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
_C.Ei = { about: 0, faq: 0 };

let by = { about: 0, faq: 0 };

_C.j1 = (t) => Math.max(0, by[t] - (_C.X - _C.Te));

function wy(t, e, n, l) {
    const o = [];
    let i = "";
    for (const c of String(t).split(" ")) {
      const s = i ? i + " " + c : c;
      _C.wt(s, n, l) > e && i ? (o.push(i), (i = c)) : (i = s);
    }
    return (i && o.push(i), o);
  }

function Yb(t, e, n, l, o) {
    (_C.a.beginPath(),
      _C.a.moveTo(t + o, e),
      _C.a.lineTo(t + n - o, e),
      _C.a.quadraticCurveTo(t + n, e, t + n, e + o),
      _C.a.lineTo(t + n, e + l - o),
      _C.a.quadraticCurveTo(t + n, e + l, t + n - o, e + l),
      _C.a.lineTo(t + o, e + l),
      _C.a.quadraticCurveTo(t, e + l, t, e + l - o),
      _C.a.lineTo(t, e + o),
      _C.a.quadraticCurveTo(t, e, t + o, e),
      _C.a.closePath());
  }

function tM(t) {
    const n = _C.Ti.pet;
    ((_C.w.webBtns = []),
      (_C.w.webSite = "pet"),
      (_C.w.webPage = _C.ne),
      (_C.w.pawsInfo = []),
      (_C.Ei[t] = _C.at(_C.Ei[t], 0, _C.j1(t))),
      (_C.a.fillStyle = "#f8ecd9"),
      _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8),
      _C.a.save(),
      _C.a.beginPath(),
      _C.a.rect(0, _C.Te, _C.S, _C.X - _C.Te),
      _C.a.clip());
    let l = _C.Te + 12 - _C.Ei[t];
    const o = 14,
      i = _C.S - 28,
      c = "#5a3a28",
      s = t === "about" ? _b.title : "PAWS & CO. FAQ";
    let f = 2;
    for (; f > 0.8 && _C.wt(s, f, "T") > i - 8;) f -= 0.1;
    (_C.G(s, _C.S / 2, l, f, "#6b4226", 1, "T"), (l += 26));
    const u = (x, g) => {
      const k = 18 + (g ? 15 : 0) + x.length * 11;
      ((_C.a.fillStyle = "#fff7ea"),
        Yb(o, l, i, k, 8),
        _C.a.fill(),
        (_C.a.strokeStyle = "#c99a6a"),
        (_C.a.lineWidth = 1.5),
        Yb(o + 0.5, l + 0.5, i - 1, k - 1, 8),
        _C.a.stroke(),
        (_C.a.lineWidth = 1));
      let v = l + 9;
      g && (_C.an(g, o + 10, v, 1.2, "#8a4b2a", 1, "S"), (v += 15));
      for (const A of x) {
        const T = A.match(/^(.*?)(\d+ \u20A9)(.*)$/);
        if (T) {
          const C = _C.wt(A, 1.1, "S");
          let H = _C.S / 2 - C / 2;
          (_C.an(T[1], H, v, 1.1, c, 1, "S"),
            (H += _C.wt(T[1], 1.1, "S")),
            _C.an(T[2], H, v, 1.1, _C.Bn, 1, "S"),
            (H += _C.wt(T[2], 1.1, "S")),
            _C.an(T[3], H, v, 1.1, c, 1, "S"));
        } else _C.G(A, _C.S / 2, v, 1.1, c, 1, "S");
        (_C.w.pawsInfo.push({ s: A, x: o, y: v, w: i }), (v += 11));
      }
      l += k + 8;
    };
    (t === "about"
      ? u(wy(_b.paras[0], i - 20, 1.1, "S"))
      : Z8.forEach((x, g) => u(wy(x[1], i - 20, 1.1, "S"), "Q: " + x[0])),
      (by[t] = l + _C.Ei[t] - _C.Te + 4),
      _C.a.restore());
    const d = _C.j1(t);
    if (d > 0) {
      const x = ((_C.X - _C.Te) * (_C.X - _C.Te)) / by[t],
        g = _C.Te + ((_C.X - _C.Te - x) * _C.Ei[t]) / d;
      ((_C.a.fillStyle = "rgba(90,58,40,0.35)"), _C.a.fillRect(_C.S - 3, g, 2, x));
    }
    ((_C.a.fillStyle = "#0d0a14"),
      _C.a.fillRect(0, 0, _C.S, 44),
      _C.Ge("pet", "back", 6, 6, 44, 18, "BACK", { fill: "#2a2436", labCol: _C.tt, s: 1.2 }),
      (_C.a.fillStyle = "#2a2436"),
      _C.a.fillRect(56, 6, 176, 18));
    const h = _C.Tn(n.name, 168, 1.2, "S");
    (_C.G(n.name, 144, 10, h, _C.tt, 1, "S"),
      _C.Ge("pet", "close", _C.S - 26, 6, 20, 18, "X", { fill: "#c8403a", labCol: "#ffffff", s: 1.2 }),
      (_C.a.fillStyle = "#1c1628"),
      _C.a.fillRect(6, 27, 232, 14),
      (_C.a.strokeStyle = n.edge),
      _C.a.strokeRect(6.5, 27.5, 231, 13),
      _C.an(t === "about" ? "www.pawsandco.home/about" : "www.pawsandco.home/faq", 11, 30, 1, _C.tt, 0.8, "S"));
    const y = _C.cd("pet");
    (_C.Ge("pet", "cart", 242, 27, 40, 14, "CART " + y, { fill: n.edge, labCol: "#1b1e22", s: 1 }), _C.wf());
  }

const Gb = _C.Oe + "v119e.homes";
const vy = _C.Oe + "v119e.egg";
const Vb = _C.Oe + "v119e.cats";
_C.Kb = [
      { id: "cabin", name: "WOOD CABIN", price: 500 },
      { id: "future", name: "SKYLINE LOFT", price: 750 },
      { id: "underwater", name: "UNDERWATER HOME", price: 1e3 },
    ];

_C.zn = { own: {}, cur: "original" };

try {
    const t = JSON.parse(localStorage.getItem(Gb) || "null");
    t && ((_C.zn.own = t.own || {}), (_C.zn.cur = t.cur && (t.cur === "original" || _C.zn.own[t.cur]) ? t.cur : "original"));
  } catch {}

function ky() {
    try {
      localStorage.setItem(Gb, JSON.stringify(_C.zn));
    } catch {}
  }

function Z0(t, e) {
    const n = _C.S / _C.X;
    let l = t,
      o = e;
    return (
      t / e > n ? (l = Math.min(t, (e * n) / 0.9)) : (o = Math.min(e, t / (n * 0.9))),
      { sx: (t - l) / 2, sy: (e - o) / 2, sw: l, sh: o, kx: _C.S / l, ky: _C.X / o }
    );
  }

function bl(t, e) {
    return { x: (e[0] - t.sx) * t.kx, y: (e[1] - t.sy) * t.ky, w: e[2] * t.kx, h: e[3] * t.ky };
  }

const Sy = {
      cabin: {
        pc: [0, 560, 215, 200],
        pack: [0, 762, 120, 126],
        play: [392, 392, 196, 468],
        plaque: [408, 494, 140, 66],
        pet: [576, 908, 192, 166],
        profile: [192, 420, 176, 270],
        couch: [520, 700, 248, 200],
        lightsw: [598, 600, 22, 36],
        floor: [70, 890, 620, 190],
      },
      future: {
        pc: [0, 575, 300, 180],
        pack: [0, 756, 150, 130],
        play: [392, 380, 200, 500],
        plaque: [400, 488, 150, 72],
        pet: [578, 914, 190, 170],
        profile: [192, 410, 160, 290],
        couch: [452, 700, 316, 210],
        lightsw: [600, 600, 22, 36],
        floor: [70, 890, 620, 190],
      },
      underwater: {
        pc: [0, 570, 215, 190],
        pack: [0, 762, 120, 126],
        play: [380, 430, 210, 440],
        plaque: [418, 496, 128, 64],
        pet: [572, 920, 196, 154],
        profile: [192, 410, 180, 290],
        couch: [520, 700, 248, 200],
        lightsw: [604, 600, 22, 36],
        floor: [70, 890, 620, 190],
      },
    },
    eM = { play: [560, 560, 140, 800], pack: [120, 920, 240, 220], domicile: [580, 1420, 120, 150] };

_C.Pi = null;
let fd = null;

function ud() {
    try {
      return _C.N1().missed.length > 0;
    } catch {
      return !1;
    }
  }

function tc() {
    return _C.zn.cur !== "original" && !!_C.zn.own[_C.zn.cur];
  }

_C.My = 12e4;
const Ay = 5;

_C.be = null;
_C.mr = null;
_C.Rn = null;
_C.dd = null;
let Ub = 0;

try {
    const t = JSON.parse(localStorage.getItem(vy) || "null");
    t &&
      t.t0 &&
      (isFinite(t.hatchAt) || (t.hatchAt = t.t0 + _C.My),
      isFinite(t.hp) || (t.hp = 100),
      isFinite(t.hpT) || (t.hpT = Date.now()),
      (_C.be = t));
  } catch {}

function vf() {
    try {
      _C.be ? localStorage.setItem(vy, JSON.stringify(_C.be)) : localStorage.removeItem(vy);
    } catch {}
  }

function hd() {
    if (_C.dd != null) return !!_C.dd;
    if (_C.j0 != null) return !_C.j0;
    try {
      return _C.xf().overdue;
    } catch {
      return !1;
    }
  }

function nM(t) {
    if (_C.dd != null || _C.j0 != null || _C.$r != null) return hd();
    const e = _C.$r;
    try {
      const n = new Date(t);
      return ((_C.$r = new Date(n.getFullYear(), n.getMonth(), n.getDate())), _C.xf().overdue);
    } catch {
      return !1;
    } finally {
      _C.$r = e;
    }
  }

function Xb() {
    const t = Date.now();
    ((_C.be = { t0: t, hatchAt: t + _C.My, hp: 100, hpT: t, bad: hd(), hatched: !1, dead: !1 }), _C.vf());
  }

function Ja() {
    return !!(_C.be && !_C.be.hatched && !_C.be.dead);
  }

function oM(t) {
    return _C.ll.eggBox ? (t ? Ay / 5 : Ay * 5) : Ay;
  }

function kf(t) {
    if (!Ja()) return;
    t = t || Date.now();
    const e = Math.min(t, _C.be.hatchAt);
    let n = _C.be.hpT,
      l = _C.be.hp;
    for (; n < e;) {
      const o = new Date(n),
        i = new Date(o.getFullYear(), o.getMonth(), o.getDate() + 1).getTime(),
        c = Math.min(e, i),
        s = c === t ? hd() : nM(n),
        f = oM(s),
        u = _C.at(l + ((s ? -f : f) * (c - n)) / 36e5, 0, 100);
      if (u <= 0) {
        ((_C.be.dead = !0), (_C.be.deadAt = n + (l / f) * 36e5), (l = 0), (n = c));
        break;
      }
      ((l = u), (n = c));
    }
    ((_C.be.hp = l), (_C.be.hpT = Math.max(_C.be.hpT, n)), (_C.be.bad = hd()), _C.be.dead && ((_C.ll.egg = !1), _C.xy(), (_C.mr = null)), _C.vf());
  }

function lM() {
    const t = performance.now();
    t - Ub < 1e3 || ((Ub = t), _C.ll.egg && !_C.be && _C.Xb(), _C.kf());
  }

const zb = [
    { f0: 760, pk: 1.28, end: 0.8, dur: 0.46, g: 1 },
    { f0: 640, pk: 1.32, end: 0.78, dur: 0.66, g: 1 },
    { f0: 900, pk: 1.12, end: 1.18, dur: 0.36, g: 0.9, q: 1 },
    { f0: 700, pk: 1.22, end: 0.85, dur: 0.52, g: 1, trill: 0.11 },
  ];

function aM(t, e, n, l) {
    l = l || {};
    const o = l.dur || 0.5,
      i = (l.f0 || 720) * (l.pt || 1),
      c = l.far || 0,
      s = (v) => n + o * v,
      f = t.createGain();
    f.gain.value = 1e-4;
    const u = t.createBiquadFilter();
    if (
      ((u.type = "lowpass"),
      (u.Q.value = 0.7),
      u.frequency.setValueAtTime(7500, n),
      c > 0 &&
        (u.frequency.setValueAtTime(7e3, s(0.25)),
        u.frequency.exponentialRampToValueAtTime(Math.max(500, 4200 - 3600 * c), s(1))),
      f.connect(u),
      u.connect(e),
      c > 0)
    ) {
      const v = t.createDelay(0.5);
      v.delayTime.value = 0.13;
      const A = t.createGain();
      A.gain.value = 0.22 + 0.16 * c;
      const T = t.createBiquadFilter();
      ((T.type = "lowpass"), (T.frequency.value = 1400));
      const C = t.createGain();
      (C.gain.setValueAtTime(1e-4, n),
        C.gain.linearRampToValueAtTime(0.28 * c, s(1)),
        u.connect(v),
        v.connect(T),
        T.connect(A),
        A.connect(v),
        T.connect(C),
        C.connect(e));
    }
    const d = t.createGain();
    d.gain.value = 1;
    const h = (v, A, T) => {
      const C = t.createOscillator();
      C.type = v;
      const H = C.frequency;
      (H.setValueAtTime(i * A * 0.92, n),
        H.linearRampToValueAtTime(i * A * (l.pk || 1.25), s(l.q ? 0.45 : 0.3)),
        l.q
          ? (H.linearRampToValueAtTime(i * A * 0.95, s(0.65)), H.linearRampToValueAtTime(i * A * (l.end || 1.15), s(1)))
          : H.exponentialRampToValueAtTime(i * A * (l.end || 0.8), s(1)));
      const I = t.createOscillator(),
        D = t.createGain();
      ((I.frequency.value = 5.5),
        (D.gain.value = i * A * 0.012),
        I.connect(D),
        D.connect(H),
        I.start(n),
        I.stop(s(1) + 0.05));
      const W = t.createGain();
      ((W.gain.value = T), C.connect(W), W.connect(d), C.start(n), C.stop(s(1) + 0.05));
    };
    if ((h("sawtooth", 1, 0.8), h("square", 2.01, 0.12), t._nb === void 0)) {
      const v = t.createBuffer(1, t.sampleRate, t.sampleRate),
        A = v.getChannelData(0);
      for (let T = 0; T < A.length; T++) A[T] = Math.random() * 2 - 1;
      t._nb = v;
    }
    const y = t.createBufferSource();
    ((y.buffer = t._nb), (y.loop = !0));
    const x = t.createGain();
    ((x.gain.value = 0.05), y.connect(x), x.connect(d), y.start(n), y.stop(s(1) + 0.05));
    const g = [
        [[380, 700, 1050, 620, 430], 10, 1],
        [[1900, 1850, 1550, 1100, 850], 12, 0.55],
        [[3100, 3e3, 2800, 2600, 2500], 14, 0.25],
      ],
      b = [0, 0.12, 0.35, 0.7, 1];
    for (const [v, A, T] of g) {
      const C = t.createBiquadFilter();
      ((C.type = "bandpass"),
        (C.Q.value = A),
        v.forEach((I, D) => {
          const W = I * (l.fm || 1);
          D === 0 ? C.frequency.setValueAtTime(W, n) : C.frequency.linearRampToValueAtTime(W, s(b[D]));
        }));
      const H = t.createGain();
      ((H.gain.value = T * 4), d.connect(C), C.connect(H), H.connect(f));
    }
    const m = f.gain,
      k = 0.35 * (l.g || 1) * (l.vol == null ? 1 : l.vol);
    if ((m.setValueAtTime(1e-4, n), l.trill)) {
      const v = Math.max(2, Math.round(l.trill * o * 0 + l.trill * 26));
      for (let A = 0; A < v; A++) {
        const T = n + A / 26;
        (m.linearRampToValueAtTime(k * 0.55, T + 0.012), m.linearRampToValueAtTime(k * 0.12, T + 0.034));
      }
      m.linearRampToValueAtTime(k, n + v / 26 + 0.05);
    } else m.linearRampToValueAtTime(k, n + Math.min(0.06, o * 0.15));
    return (
      c > 0
        ? (m.setValueAtTime(k, s(0.22)),
          m.exponentialRampToValueAtTime(k * Math.max(0.03, 0.35 - 0.3 * c), s(0.92)),
          m.linearRampToValueAtTime(1e-4, s(1)))
        : (m.setValueAtTime(k, s(0.7)),
          m.exponentialRampToValueAtTime(k * 0.15, s(0.95)),
          m.linearRampToValueAtTime(1e-4, s(1))),
      s(1)
    );
  }

function jb(t) {
    return (
      (t = Math.max(0, Math.min(1, t))),
      { f0: 820, pk: 1.3, end: 0.62 - 0.08 * t, dur: 0.9 + 0.8 * t, trill: 0.14, far: 0.35 + 0.65 * t, g: 1.05 }
    );
  }

_C.Zn = [];

function pd(t) {
    const e = +(t.z != null ? t.z : t.y) || 470;
    return {
      x: +t.x || _C.S / 2,
      z: e,
      h: +t.h || 0,
      vx: +t.vx || 0,
      vz: +t.vz || 0,
      vh: +t.vh || 0,
      y: e,
      st: t.st || "idle",
      face: t.face || 1,
      until: t.until || 0,
      tx: null,
      tz: null,
      ph: 0,
      surf: t.surf || null,
      meowAt: performance.now() + 8e3 + Math.random() * 2e4,
      landed: t.landed || 0,
      thrown: null,
    };
  }

try {
    const t = JSON.parse(localStorage.getItem(Vb) || "null");
    Array.isArray(t) && (_C.Zn = t.map((e) => Object.assign(_C.pd(e), { st: "idle" })));
  } catch {}

function $1() {
    try {
      localStorage.setItem(
        Vb,
        JSON.stringify(
          _C.Zn.map((t) => ({
            x: Math.round(t.x),
            z: Math.round(t.z),
            h: t.surf ? Math.round(t.h) : 0,
            surf: t.surf || null,
            face: t.face,
          })),
        ),
      );
    } catch {}
  }

const $b = {
      idle: [0, 9, 76, 95],
      sit: [78, 7, 80, 97],
      walk0: [160, 17, 91, 87],
      walk1: [253, 20, 106, 84],
      walk2: [361, 28, 111, 76],
      held: [474, 0, 79, 104],
      blink: [555, 7, 79, 97],
      run0: [0, 0, 135, 105, "run", 89, 6],
      run1: [135, 0, 135, 105, "run", 99, 0],
      run2: [270, 0, 135, 105, "run", 103, 0],
      run3: [405, 0, 135, 105, "run", 99, 1],
      run4: [540, 0, 135, 105, "run", 93, 0],
      run5: [675, 0, 135, 105, "run", 101, 2],
      run6: [810, 0, 135, 105, "run", 88, 7],
      c00: [0, 11, 76, 95, "c2"],
      c01: [78, 11, 76, 95, "c2"],
      c02: [156, 11, 79, 95, "c2"],
      c03: [237, 11, 77, 95, "c2"],
      c04: [316, 11, 74, 95, "c2"],
      c05: [392, 11, 78, 95, "c2"],
      c06: [472, 10, 76, 96, "c2"],
      c07: [550, 11, 71, 95, "c2"],
      c10: [623, 2, 67, 104, "c2"],
      c11: [692, 2, 68, 104, "c2"],
      c12: [762, 2, 67, 104, "c2"],
      c13: [831, 2, 67, 104, "c2"],
      c14: [900, 2, 66, 104, "c2"],
      c15: [968, 2, 66, 104, "c2"],
      c16: [1036, 2, 67, 104, "c2"],
      c17: [1105, 2, 67, 104, "c2"],
      c20: [1174, 7, 70, 99, "c2"],
      c21: [1246, 19, 91, 87, "c2"],
      c22: [1339, 22, 106, 84, "c2"],
      c23: [1447, 30, 111, 76, "c2"],
      c24: [1560, 23, 88, 83, "c2"],
      c25: [1650, 22, 101, 84, "c2"],
      c26: [1753, 15, 92, 91, "c2"],
      c27: [1847, 18, 69, 88, "c2"],
      c30: [1918, 9, 80, 97, "c2"],
      c31: [2e3, 9, 78, 97, "c2"],
      c32: [2080, 9, 79, 97, "c2"],
      c33: [2161, 9, 104, 97, "c2"],
      c34: [2267, 9, 102, 97, "c2"],
      c35: [2371, 6, 66, 100, "c2"],
      c36: [2439, 6, 70, 100, "c2"],
      c37: [2511, 4, 76, 102, "c2"],
      c40: [2589, 17, 72, 89, "c2"],
      c41: [2663, 2, 79, 104, "c2"],
      c42: [2744, 17, 66, 89, "c2"],
      c43: [2812, 2, 95, 104, "c2"],
      c44: [2909, 32, 90, 74, "c2"],
      c45: [3001, 0, 80, 106, "c2"],
      c46: [3083, 29, 70, 77, "c2"],
      c47: [3155, 7, 99, 99, "c2"],
    },
    Jb = 0.5,
    Qb = 1500,
    gR = 24,
    J1 = 0.6,
    qb = 74,
    Zb = 46;

let ea = null,
    t4 = 0,
    yd = null,
    os = null,
    br = null;

const a0 = {
    original: {
      sp: "o",
      yF: 336,
      yN: 490,
      sF: 0.5,
      back: 336,
      front: 496,
      ceil: 91,
      floor: [
        [6, 350],
        [140, 346],
        [150, 336],
        [178, 336],
        [178, 376],
        [206, 377],
        [206, 442],
        [284, 442],
        [284, 496],
        [6, 496],
      ],
      solids: [
        {
          id: "pc",
          lift: 96,
          fy: 346,
          zl: [341, 346],
          poly: [
            [6, 330],
            [60, 330],
            [60, 346],
            [6, 346],
          ],
        },
        {
          id: "desk",
          lift: 51,
          fy: 356,
          zl: [346, 356],
          poly: [
            [0, 330],
            [84, 330],
            [84, 358],
            [0, 358],
          ],
        },
        {
          id: "album",
          lift: 98,
          fy: 350,
          zl: [345, 350],
          poly: [
            [84, 330],
            [127, 330],
            [127, 352],
            [84, 352],
          ],
        },
        {
          id: "shelf",
          lift: 62,
          fy: 354,
          zl: [348, 354],
          poly: [
            [127, 330],
            [140, 330],
            [140, 354],
            [127, 354],
          ],
        },
        {
          id: "eggbox",
          egg: 1,
          lift: 34,
          fy: 440,
          poly: [
            [206, 377],
            [288, 377],
            [288, 440],
            [206, 440],
          ],
        },
      ],
      surfs: [
        {
          id: "couch",
          foot: [
            [216, 338],
            [268, 338],
            [268, 374],
            [216, 374],
          ],
          lift: 27,
          fy: 372,
          zl: [352, 372],
        },
        {
          id: "armL",
          couch: 1,
          foot: [
            [189, 336],
            [216, 336],
            [216, 374],
            [189, 374],
          ],
          lift: 52,
          fy: 370,
          zl: [356, 368],
        },
        {
          id: "armR",
          couch: 1,
          foot: [
            [268, 338],
            [288, 338],
            [288, 377],
            [268, 377],
          ],
          lift: 37,
          fy: 376,
          zl: [360, 372],
        },
        {
          id: "box",
          box: !0,
          foot: [
            [206, 377],
            [288, 377],
            [288, 440],
            [206, 440],
          ],
          lift: 30,
          fy: 434,
          zl: [404, 430],
        },
      ],
      occ: [],
    },
    cabin: {
      sp: "a",
      yF: 842,
      yN: 1062,
      sF: 0.55,
      back: 842,
      front: 1104,
      ceil: 190,
      solids: [
        {
          id: "pc",
          lift: 246,
          fy: 880,
          zl: [866, 880],
          poly: [
            [0, 836],
            [150, 836],
            [150, 880],
            [0, 880],
          ],
        },
        {
          id: "album",
          lift: 340,
          fy: 1100,
          zl: [1060, 1100],
          poly: [
            [0, 940],
            [150, 940],
            [150, 1110],
            [0, 1110],
          ],
        },
        {
          id: "desk",
          lift: 220,
          fy: 930,
          zl: [900, 930],
          poly: [
            [0, 836],
            [338, 836],
            [330, 900],
            [170, 930],
            [150, 940],
            [0, 940],
          ],
        },
        {
          id: "basket",
          lift: 130,
          fy: 1072,
          poly: [
            [575, 912],
            [772, 912],
            [772, 1074],
            [575, 1074],
          ],
        },
      ],
      floor: [
        [150, 1104],
        [150, 1020],
        [170, 930],
        [330, 900],
        [335, 842],
        [502, 842],
        [506, 910],
        [575, 912],
        [575, 1072],
        [764, 1072],
        [764, 1104],
      ],
      surfs: [
        {
          id: "couch",
          foot: [
            [588, 836],
            [772, 836],
            [772, 906],
            [588, 906],
          ],
          lift: 70,
          fy: 906,
          zl: [878, 904],
        },
        {
          id: "armL",
          couch: 1,
          foot: [
            [518, 836],
            [588, 836],
            [588, 912],
            [518, 912],
          ],
          lift: 78,
          fy: 910,
          zl: [884, 906],
        },
      ],
      occ: [],
    },
    future: {
      sp: "a",
      yF: 852,
      yN: 1062,
      sF: 0.55,
      back: 852,
      front: 1104,
      ceil: 190,
      solids: [
        {
          id: "pc",
          lift: 290,
          fy: 890,
          zl: [876, 890],
          poly: [
            [0, 846],
            [190, 846],
            [190, 890],
            [0, 890],
          ],
        },
        {
          id: "album",
          lift: 290,
          fy: 1060,
          zl: [1020, 1060],
          poly: [
            [0, 960],
            [160, 960],
            [160, 1110],
            [0, 1110],
          ],
        },
        {
          id: "desk",
          lift: 260,
          fy: 1002,
          zl: [960, 1002],
          poly: [
            [0, 846],
            [384, 846],
            [352, 904],
            [352, 1002],
            [160, 1002],
            [160, 960],
            [0, 960],
          ],
        },
        {
          id: "basket",
          lift: 130,
          fy: 1072,
          poly: [
            [575, 914],
            [772, 914],
            [772, 1074],
            [575, 1074],
          ],
        },
      ],
      floor: [
        [160, 1104],
        [160, 1002],
        [352, 1002],
        [352, 904],
        [380, 852],
        [428, 852],
        [432, 914],
        [575, 916],
        [575, 1072],
        [764, 1072],
        [764, 1104],
      ],
      surfs: [
        {
          id: "couch",
          foot: [
            [590, 846],
            [772, 846],
            [772, 910],
            [590, 910],
          ],
          lift: 80,
          fy: 910,
          zl: [884, 908],
        },
        {
          id: "armL",
          couch: 1,
          foot: [
            [428, 846],
            [590, 846],
            [590, 914],
            [428, 914],
          ],
          lift: 92,
          fy: 912,
          zl: [886, 910],
        },
      ],
      occ: [],
    },
  };

((a0.underwater = Object.assign({}, a0.cabin)),
    (a0.original.fog = [46, 34, 26]),
    (a0.cabin.fog = [74, 44, 26]),
    (a0.future.fog = [34, 42, 56]),
    (a0.underwater.fog = [22, 58, 70]));

let xd = null;

function wr() {
    const t = tc() ? _C.zn.cur : "original",
      e = t + "|" + _C.S + "|" + _C.X + "|" + (Ja() ? 1 : 0) + (_C.ll.eggBox ? 1 : 0);
    if (xd && xd.key === e) return xd;
    const n = a0[t] || a0.original;
    let l, o;
    if (n.sp === "o") {
      const u = _C.S / 288,
        d = _C.X / 512;
      ((l = (h) => [h[0] * u, h[1] * d]), (o = (h) => h * d));
    } else {
      const u = Z0(768, 1108);
      ((l = (d) => [(d[0] - u.sx) * u.kx, (d[1] - u.sy) * u.ky]), (o = (d) => (d - u.sy) * u.ky));
    }
    const i = o(n.yF),
      c = o(n.yN),
      s = { id: t, key: e, yF: i, yN: c, sF: n.sF, fog: n.fog || [40, 32, 26], floor: n.floor.map(l) };
    s.s = (u) => _C.at(s.sF + ((1 - s.sF) * (u - s.yF)) / (s.yN - s.yF), s.sF * 0.95, 1.08);
    const f = n.sp === "o" ? _C.X / 512 : Z0(768, 1108).ky;
    s.surfs = n.surfs
      .filter((u) => !u.box || (!Ja() && !_C.ll.eggBox))
      .map((u) => {
        const d = o(u.fy),
          h = (u.lift * f) / s.s(d);
        return {
          id: u.id,
          couch: !!(u.couch || u.id === "couch"),
          foot: u.foot.map(l),
          H: h,
          zl: u.zl ? u.zl.map(o) : null,
        };
      });
    {
      const u = o(n.back),
        d = o(n.front),
        h = 6,
        y = _C.S - 6;
      ((s.floor = [
        [h, u],
        [y, u],
        [y, d],
        [h, d],
      ]),
        (s.walls = { xL: h, xR: y, zB: u, zF: d }),
        (s.ceilH = (u - o(n.ceil)) / s.s(u)));
      const x = Ja() || _C.ll.eggBox;
      s.solids = [];
      for (const g of n.solids || [])
        (!g.egg || x) &&
          s.surfs.push({
            id: g.id,
            solid: !0,
            couch: !1,
            foot: g.poly.map(l),
            H: (g.lift * f) / s.s(o(g.fy)),
            zl: g.zl ? g.zl.map(o) : null,
          });
    }
    return (
      (s.occ = n.occ
        .filter((u) => !u.only || s.surfs.some((d) => d.id === u.only))
        .map((u) => ({ own: u.own || null, only: u.only || null, poly: u.poly.map(l), front: o(u.front) }))),
      (s.zMin = Math.min(...s.floor.map((u) => u[1]))),
      (s.zMax = Math.max(...s.floor.map((u) => u[1]))),
      (xd = s)
    );
  }

function Qa(t, e, n) {
    let l = !1;
    for (let o = 0, i = t.length - 1; o < t.length; i = o++) {
      const c = t[o],
        s = t[i];
      c[1] > n != s[1] > n && e < ((s[0] - c[0]) * (n - c[1])) / (s[1] - c[1]) + c[0] && (l = !l);
    }
    return l;
  }

function e4(t, e, n) {
    const l = 7 * t.s(n);
    for (const o of t.solids || []) if (Qa(o.poly, e, n) || Qa(o.poly, e - l, n) || Qa(o.poly, e + l, n)) return o;
    return null;
  }

function n4(t, e, n) {
    const l = t.walls;
    return e >= l.xL && e <= l.xR && n >= l.zB && n <= l.zF;
  }

function o4(t, e, n, l) {
    const o = t.s(n),
      i = 17 * o,
      c = 6 * o;
    for (const s of t.surfs)
      if (
        !(l != null && l >= s.H - 1.5) &&
        (Qa(s.foot, e - i, n) ||
          Qa(s.foot, e + i, n) ||
          Qa(s.foot, e, n - c) ||
          Qa(s.foot, e - i, n - c) ||
          Qa(s.foot, e + i, n - c))
      )
        return !0;
    return !1;
  }

function ls(t, e, n, l) {
    if (!n4(t, e, n)) return null;
    for (const o of t.surfs) if (Qa(o.foot, e, n)) return l == null || l >= o.H - 1.5 ? { g: o.H, s: o } : null;
    return e4(t, e, n) || o4(t, e, n, l ?? 0) ? null : { g: 0, s: null };
  }

function ec(t, e, n) {
    return n4(t, e, n) && !t.surfs.some((l) => Qa(l.foot, e, n)) && !e4(t, e, n) && !o4(t, e, n, 0);
  }

function Ty(t) {
    for (let e = 0; e < 40; e++) {
      const n =
          t.floor.reduce((o, i) => Math.min(o, i[0]), _C.S) +
          Math.random() *
            (t.floor.reduce((o, i) => Math.max(o, i[0]), 0) - t.floor.reduce((o, i) => Math.min(o, i[0]), _C.S)),
        l = t.zMin + Math.random() * (t.zMax - t.zMin);
      if (ec(t, n, l)) return [n, l];
    }
    return [_C.S / 2, (t.zMin + t.zMax) / 2];
  }

function Ry(t, e) {
    if (_C.ls(t, e.x, e.z, e.h)) return;
    let n = null,
      l = 1e9;
    for (let o = 0; o < 60; o++) {
      const [i, c] = Ty(t),
        s = (i - e.x) ** 2 + (c - e.z) ** 2;
      s < l && ((l = s), (n = [i, c]));
    }
    if (n) {
      for (let o = 0; o <= 1; o += 0.05) {
        const i = e.x + (n[0] - e.x) * o,
          c = e.z + (n[1] - e.z) * o;
        if (ec(t, i, c)) {
          ((e.x = i), (e.z = c));
          break;
        }
      }
      ec(t, e.x, e.z) || ((e.x = n[0]), (e.z = n[1]));
    }
    ((e.h = 0), (e.surf = null));
  }

function l4(t, e, n, l) {
    for (let o = Math.max(n + (l || 0), t.zMin - 200); o <= t.zMax + 2; o += 1) {
      const i = t.s(o),
        c = (o - n) / i;
      if (!(c < -0.5)) {
        for (const s of t.surfs)
          if (Qa(s.foot, e, o) && c >= s.H - 0.5) {
            const f = s.zl ? _C.at(o, s.zl[0], s.zl[1]) : o;
            return { x: e, z: f, h: Math.max(s.H, (f - n) / t.s(f)), surf: s.id, g: s.H };
          }
        if (ec(t, e, o)) return { x: e, z: o, h: c, surf: null, g: 0 };
      }
    }
    return null;
  }

function gd() {
    if (!_C.ts) return 0;
    const t = _C.pr();
    return tc() ? (_C.so && _C.ml ? (t ? 0 : 0.1) : t ? 0.16 : 0.48) : !!_C.so && _C.ml ? (t ? 0.02 : 0.16) : t ? 0.14 : 0.5;
  }

const a4 = "./assets/vid_002_wild_intro.mp4";

_C.Oi = null;
_C.na = "none";
_C.Gl = null;

function iM() {
    if (!(_C.Oi || _C.na === "failed" || !a4))
      try {
        const n =
            a4.startsWith("./") || a4.startsWith("data:")
              ? a4
              : (() => {
                  const t = atob(a4),
                    e = new Uint8Array(t.length);
                  for (let o = 0; o < t.length; o++) e[o] = t.charCodeAt(o);
                  return URL.createObjectURL(new Blob([e], { type: "video/mp4" }));
                })(),
          l = document.createElement("video");
        ((l.playsInline = !0),
          l.setAttribute("playsinline", ""),
          l.setAttribute("webkit-playsinline", ""),
          (l.preload = "auto"),
          (l.loop = !1),
          (l.style.cssText = "position:fixed;left:-9999px;top:0;width:2px;height:2px;opacity:0;pointer-events:none"),
          l.addEventListener("error", () => {
            _C.na = "failed";
          }),
          l.addEventListener("loadeddata", () => {
            _C.na === "loading" && (_C.na = "ready");
          }),
          (_C.na = "loading"),
          (_C.Oi = l),
          document.body.appendChild(l),
          (l.src = n),
          l.load());
      } catch {
        ((_C.na = "failed"), (_C.Oi = null));
      }
  }

function rM() {
    if (tc()) {
      const t = Z0(768, 1108),
        e = _C.bl(t, Sy[_C.zn.cur].floor);
      return { x0: Math.max(14, e.x), x1: Math.min(_C.S - 14, e.x + e.w), y0: e.y, y1: Math.min(_C.X - 6, e.y + e.h) };
    }
    return { x0: 16, x1: _C.S - 16, y0: Math.min(_C.X - 40, 404), y1: Math.min(_C.X - 8, _C.X * 0.965) };
  }

function Ey() {
    if (tc()) {
      const t = Z0(768, 1108);
      return _C.bl(t, Sy[_C.zn.cur].pet);
    }
    return { x: 210, y: 366, w: 78, h: 68 };
  }

function sM() {
    const t = _C.wr(),
      e = _C.Ey(),
      n = _C.pd({ x: e.x + e.w / 2 - 30, z: e.y + e.h + 6, st: "sit", face: -1 });
    return ((n.until = performance.now() + 2500), Ry(t, n), (n.st = "sit"), _C.Zn.push(n), _C.$1(), n);
  }

function cM() {
    return Ja()
      ? ((_C.be.hatched = !0),
        (_C.be.hatchedAt = Date.now()),
        _C.vf(),
        (_C.ll.egg = !1),
        _C.xy(),
        (_C.mr = null),
        iM(),
        (_C.Gl = { t0: performance.now(), playing: !1, tried: !1, muted: !1, done: !1 }),
        (_C.R.v119e = _C.R.v119e || []).push("hatch"),
        !0)
      : !1;
  }

function fM() {
    const t = _C.Gl,
      e = _C.Oi;
    if (!(!t || t.tried || !e || _C.na !== "ready")) {
      t.tried = !0;
      try {
        ((e.currentTime = 0), _C.le(), (e.muted = !!(_C.ai.hatchSnd && _C.ut && _C.ut.state === "running")), (t.sndMode = e.muted));
        const n = e.play();
        ((t.playing = !0),
          (t.pw = performance.now()),
          n &&
            n.catch &&
            n.catch(() => {
              try {
                ((e.muted = !0), (t.muted = !0));
                const l = e.play();
                l &&
                  l.catch &&
                  l.catch(() => {
                    _C.na = "failed";
                  });
              } catch {
                _C.na = "failed";
              }
            }));
      } catch {
        _C.na = "failed";
      }
    }
  }

function uM() {
    const t = _C.Gl && _C.Gl.snd;
    if (t) {
      try {
        const e = _C.ut.currentTime;
        (t.g.gain.cancelScheduledValues(e),
          t.g.gain.setValueAtTime(t.g.gain.value, e),
          t.g.gain.linearRampToValueAtTime(0, e + 0.12),
          t.sr.stop(e + 0.15));
      } catch {}
      _C.Gl.snd = null;
    }
  }

function Py(t) {
    if (_C.Gl) {
      uM();
      try {
        _C.Oi && _C.Oi.pause();
      } catch {}
      ((_C.Gl = null),
        sM(),
        (_C.Rn = { txt: "YOUR CAT HATCHED!", t: performance.now(), min: 2e3, ttl: 3e3 }),
        (_C.dt += 2),
        _C.U("win", 0.8),
        (_C.R.v119e = _C.R.v119e || []).push(t ? "hatch skip" : "hatch end"));
    }
  }

function dM() {
    const t = _C.Gl;
    if (!t) return;
    const e = _C.Oi,
      n = performance.now() - t.t0;
    if (
      ((_C.a.fillStyle = "rgba(0,0,0,0.88)"),
      _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8),
      _C.na === "ready" && !t.tried && fM(),
      _C.na === "failed" ||
        (!t.playing && n > 5e3) ||
        (t.playing && e && e.currentTime < 0.05 && performance.now() - t.pw > 4e3))
    ) {
      t.fb || (t.fb = performance.now());
      const i = performance.now() - t.fb,
        c = Math.min(1, i / 600),
        s = _C.j.v119eEgg;
      if (s && s.width) {
        const u = (70 * s.width) / s.height;
        (_C.a.save(), (_C.a.globalAlpha = 1 - c), _C.a.drawImage(s, _C.S / 2 - u / 2, _C.X / 2 - 70 / 2 - 10, u, 70), _C.a.restore());
      }
      (i4(_C.S / 2, _C.X / 2 + 34, "sit", 1, c, 1.4), i > 2200 && Py(!1), (_C.w.hatch = { x: 0, y: 0, w: _C.S, h: _C.X, fb: !0 }));
      return;
    }
    if (e && e.readyState >= 2 && e.videoWidth) {
      const i = _C.S - 8,
        c = (i * e.videoHeight) / e.videoWidth,
        s = (_C.X - c) / 2;
      if (
        (_C.a.save(),
        (_C.a.imageSmoothingEnabled = !0),
        _C.a.drawImage(e, 4, s, i, c),
        _C.a.restore(),
        (_C.a.strokeStyle = _C.tt),
        (_C.a.lineWidth = 1),
        _C.a.strokeRect(3.5, s - 0.5, i + 1, c + 1),
        t.playing &&
          t.sndMode &&
          e.muted &&
          !t.sndOn &&
          e.currentTime > 0.02 &&
          !e.paused &&
          _C.ut &&
          _C.ut.state === "running" &&
          ((t.sndOn = !0), _C.le(), _C.ut && _C.Ot.sound && _C.ai.hatchSnd))
      )
        try {
          _C.ut.state === "suspended" && _C.ut.resume();
          const f = _C.ut.createBufferSource();
          f.buffer = _C.ai.hatchSnd;
          const u = _C.ut.createGain();
          ((u.gain.value = 1),
            f.connect(u),
            u.connect(_C.$l),
            f.start(0, Math.min(e.currentTime, _C.ai.hatchSnd.duration - 0.05)),
            (t.snd = { sr: f, g: u }),
            (_C.R.v120snd = _C.R.v120snd || []).push("hatchSnd"));
        } catch {}
      if (e.ended || (e.duration && e.currentTime >= e.duration - 0.05)) {
        Py(!1);
        return;
      }
    } else _C.G("HATCHING...", _C.S / 2, _C.X / 2 - 4, 1.6, _C.tt, 1, "T");
    _C.G("YOUR EGG IS HATCHING!", _C.S / 2, _C.X / 2 - 104, _C.Tn("YOUR EGG IS HATCHING!", _C.S - 24, 1.6, "T"), _C.tt, 1, "T");
    const o = 0.55 + 0.45 * Math.sin(performance.now() / 260);
    (_C.G("TAP TO SKIP", _C.S / 2, _C.X / 2 + 96, 1.5, _C.tt, o, "T"),
      (_C.w.hatch = { x: 0, y: 0, w: _C.S, h: _C.X, playing: !!t.playing, muted: !!t.muted, t: e ? e.currentTime : 0 }));
  }

function i4(t, e, n, l, o, i, c, s, f) {
    const u = $b[n],
      d = u && u[4] === "run" ? _C.j.v121CatRun : u && u[4] === "c2" ? _C.j.v121Cat2 : _C.j.v119eCat;
    if (!d || !d.width || !u) return null;
    const h = Jb * (i || 1),
      y = u[2] * h,
      x = u[3] * h;
    u[4] === "run" && (e += (u[3] - u[5] - u[6]) * h);
    let g = d,
      b = u[0],
      m = u[1],
      k = u[2],
      v = u[3];
    if (c > 0.01 || (s && s.a > 0.01)) {
      br || (br = document.createElement("canvas"));
      const A = u[2],
        T = u[3];
      (br.width < A && (br.width = A), br.height < T && (br.height = T));
      const C = br.getContext("2d");
      (C.clearRect(0, 0, br.width, br.height),
        (C.globalCompositeOperation = "source-over"),
        C.drawImage(d, u[0], u[1], A, T, 0, 0, A, T),
        (C.globalCompositeOperation = "source-atop"),
        s &&
          s.a > 0.01 &&
          ((C.fillStyle = "rgba(" + s.c.join(",") + "," + s.a.toFixed(3) + ")"), C.fillRect(0, 0, A, T)),
        c > 0.01 && ((C.fillStyle = "rgba(12,10,24," + Math.min(0.7, c).toFixed(3) + ")"), C.fillRect(0, 0, A, T)),
        (C.globalCompositeOperation = "source-over"),
        (g = br),
        (b = 0),
        (m = 0));
    }
    return (
      _C.a.save(),
      o != null && (_C.a.globalAlpha = o),
      (_C.a.imageSmoothingEnabled = !0),
      _C.a.translate(t, e),
      l < 0 && _C.a.scale(-1, 1),
      f && _C.a.scale(1 + f, 1 - f),
      _C.a.drawImage(g, b, m, k, v, -y / 2, -x, y, x),
      _C.a.restore(),
      { x: t - y / 2, y: e - x, w: y, h: x }
    );
  }

function Oy(t) {
    const e = performance.now();
    if (t.st === "held") return "held";
    if (t.st === "air")
      return t.hop ? (t.vh > 0 ? (t.mode === "back" ? "c45" : "run5") : t.mode === "back" ? "c34" : "run1") : "held";
    if (t.ov && e < t.ov.until) return t.ov.k;
    const n = ((t.ph % 1) + 1) % 1;
    return t.st === "walk"
      ? t.mode === "back"
        ? "c1" + (Math.floor(n * 8) % 8)
        : t.mode === "front"
          ? "c0" + (Math.floor(n * 8) % 8)
          : "run" + (Math.floor(n * 7) % 7)
      : t.st === "rest"
        ? t.restK || "c42"
        : t.st === "sit"
          ? t.mode === "back"
            ? "c37"
            : (e + (t.blinkOff || 0)) % 4600 < 170
              ? "c32"
              : t.sitK || "c30"
          : t.mode === "back"
            ? "c35"
            : e % 4200 < 180
              ? "blink"
              : "idle";
  }

function hM(t, e, n) {
    if (!(t.st !== "sit" && t.st !== "idle" && t.st !== "rest") && !(t.ov && e < t.ov.until)) {
      if (
        (t.stillT || (t.stillT = e),
        t.st === "sit" &&
          e >= (t.sitSw || 0) &&
          ((t.sitSw = e + 1800 + Math.random() * 2600),
          (t.sitK = ["c30", "c31", "c30", "c20"][Math.floor(Math.random() * 4)]),
          (t.blinkOff = Math.floor(Math.random() * 4600))),
        t.st === "sit" && t.mode !== "back" && Math.random() < 0.035 * n)
      ) {
        t.ov = { k: "c43", until: e + 900 };
        return;
      }
      (t.st === "sit" || t.st === "idle") &&
        e - t.stillT > 5e3 &&
        Math.random() < 0.3 * n &&
        ((t.ov = { k: "c47", until: e + 1300 }),
        (t.st = "rest"),
        (t.restK = t.mode === "back" ? (Math.random() < 0.5 ? "c46" : "c44") : "c42"),
        (t.until = Math.max(t.until, e + 5e3 + Math.random() * 7e3)));
    }
  }

function pM(t, e, n, l, o) {
    const i = t.s(e.z),
      c = e.x + e.vx * i * n,
      s = e.z + e.vz * i * J1 * n,
      f = e.h + (o || 0);
    return _C.ls(t, c, s, f)
      ? ((e.x = c), (e.z = s), !1)
      : _C.ls(t, c, e.z, f)
        ? ((e.x = c), (e.vz = -e.vz * (e.vz < 0 ? l * 0.3 : l)), !0)
        : _C.ls(t, e.x, s, f)
          ? ((e.z = s), (e.vx = -e.vx * l), !0)
          : ((e.vx = -e.vx * l), (e.vz = -e.vz * (e.vz < 0 ? l * 0.3 : l)), !0);
  }

function yM(t, e, n) {
    const l = performance.now();
    if (t.st === "held") return;
    !_C.ls(n, t.x, t.z, t.h) && t.st !== "air" && Ry(n, t);
    const o = _C.ls(n, t.x, t.z, t.h) || { g: 0, s: null };
    if (t.st === "air" || t.h > o.g + 0.5) {
      ((t.st = "air"), (t.vh -= Qb * e), (t.h += t.vh * e));
      {
        const s = n.ceilH - 46;
        t.h > s && t.vh > 0 && ((t.h = s), (t.vh = -t.vh * 0.35), (_C.dt += 1), _C.U("tink", 0.2));
      }
      const i = Math.abs(t.vh) * e + 2;
      pM(n, t, e, 0.55, i) && Math.hypot(t.vx, t.vz) > 160 && ((_C.dt += 1), _C.U("tink", 0.25));
      const c = _C.ls(n, t.x, t.z, t.h + i) || { g: 0, s: null };
      t.h <= c.g &&
        t.vh <= 0 &&
        ((t.h = c.g),
        (t.sqT = l),
        (t.sqK = Math.min(0.26, 0.08 + -t.vh / 3e3)),
        t.vh < -230
          ? ((t.vh = -t.vh * 0.42), (t.vx *= 0.72), (t.vz *= 0.72), (_C.dt += 1), _C.U("tink", 0.3))
          : ((t.vh = 0),
            (t.vx = 0),
            (t.vz = 0),
            t.hop
              ? (t.ov = { k: t.mode === "back" ? "c35" : "c33", until: l + 160 })
              : (t.ov = { k: "c40", until: l + 420 }),
            (t.hop = !1),
            (t.st = "sit"),
            (t.stillT = l),
            !t.hop && t.mode === "back" && (t.mode = "side"),
            (t.surf = c.s ? c.s.id : null),
            c.s && c.s.zl && (t.z = _C.at(t.z, c.s.zl[0], c.s.zl[1])),
            (t.until = l + (t.surf ? 4e3 + Math.random() * 5e3 : 1200 + Math.random() * 1500)),
            (t.landed = (t.landed || 0) + 1),
            _C.$1()));
      return;
    }
    if (((t.h = o.g), (t.surf = o.s ? o.s.id : null), t.st === "walk")) {
      const i = t.tx - t.x,
        c = t.tz - t.z,
        s = n.s(t.z),
        f = i / s,
        u = c / (s * J1),
        d = Math.hypot(f, u);
      {
        const x = Math.abs(f),
          g = Math.abs(u),
          b = t.mode || "side";
        let m = b;
        (g > x * (b === "side" ? 0.75 : 0.5)
          ? (m = u < 0 ? "back" : "front")
          : x > g * (b === "side" ? 0.5 : 1.33) && (m = "side"),
          m !== b && ((t.mode = m), (b === "back" || m === "back") && (t.ov = { k: "c34", until: l + 130 })));
      }
      const h = t.mode === "side" ? qb : qb * 0.7;
      t.sp = Math.min(h, (t.sp || 0) + (h * e) / 0.3, Math.max(14, d * 3.2));
      const y = t.sp;
      if (d < 1.5)
        ((t.st = Math.random() < 0.5 ? "sit" : "idle"),
          (t.until = l + 1500 + Math.random() * 2500),
          (t.stillT = l),
          (t.ov = { k: t.mode === "back" ? "c35" : t.mode === "front" ? "c00" : "c33", until: l + 260 }),
          _C.$1());
      else {
        const x = Math.min(d, y * e);
        t.ph = (t.ph || 0) + x / (t.mode === "side" ? Zb : Zb * 0.7);
        const g = t.x + (f / d) * x * s,
          b = t.z + (u / d) * x * s * J1,
          m = (k, v) => ec(n, k, v);
        (m(g, b)
          ? ((t.x = g), (t.z = b))
          : m(g, t.z)
            ? ((t.x = g), (t.tz = t.z))
            : m(t.x, b)
              ? ((t.z = b), (t.tx = t.x))
              : ((t.st = "idle"), (t.until = l + 800)),
          Math.abs(i) > 0.5 && (t.face = i > 0 ? 1 : -1));
      }
      return;
    }
    if (l >= t.until) {
      if (t.surf) {
        if (Math.random() < 0.45) {
          t.until = l + 3e3 + Math.random() * 4e3;
          return;
        }
        let u = null;
        for (let d = 0; d < 30 && !u; d++) {
          const h = t.x + (Math.random() * 2 - 1) * 40,
            y = t.z + 18 + Math.random() * 40;
          ec(n, h, y) && (u = [h, y]);
        }
        (u || (u = Ty(n)), r4(n, t, u[0], u[1], 0));
        return;
      }
      if (Math.random() < 0.3) {
        ((t.until = l + 3e3 + Math.random() * 5e3), t.st === "idle" && (t.st = "sit"));
        return;
      }
      const i = n.surfs.filter((u) => u.couch),
        c = i.length
          ? Math.random() < 0.6
            ? i.find((u) => u.id === "couch")
            : i[Math.floor(Math.random() * i.length)]
          : null;
      if (c && Math.random() < 0.22) {
        const u = c.foot.reduce((y, x) => y + x[0], 0) / c.foot.length,
          d = c.zl ? (c.zl[0] + c.zl[1]) / 2 : c.foot.reduce((y, x) => y + x[1], 0) / c.foot.length,
          h = u + (Math.random() * 2 - 1) * Math.min(30, (c.foot[1][0] - c.foot[0][0]) * 0.3);
        if (Math.hypot(h - t.x, d - t.z) < 150 && Qa(c.foot, h, d)) {
          r4(n, t, h, d, c.H);
          return;
        }
      }
      let [s, f] = Ty(n);
      if (Math.random() < 0.5)
        for (let u = 0; u < 30; u++) {
          const d = n.walls.zB + Math.random() * (n.walls.zF - n.walls.zB),
            h = t.x + (Math.random() * 2 - 1) * Math.abs(d - t.z) * 0.5;
          if (Math.abs(d - t.z) > 40 && ec(n, h, d)) {
            ((s = h), (f = d));
            break;
          }
        }
      ((t.st = "walk"),
        (t.tx = s),
        (t.tz = f),
        (t.ph = 0),
        (t.sp = 0),
        (t.stillT = 0),
        t.restK && ((t.ov = { k: "c47", until: l + 700 }), (t.restK = null)));
    }
  }

function r4(t, e, n, l, o) {
    const c = t.s((e.z + l) / 2);
    ((e.st = "air"),
      (e.hop = !0),
      (e.ov = null),
      (e.restK = null),
      (e.mode = l < e.z - Math.abs(n - e.x) * 0.6 ? "back" : "side"),
      (e.vx = (n - e.x) / (c * 0.5)),
      (e.vz = (l - e.z) / (c * J1 * 0.5)),
      (e.vh = (o - e.h + 0.5 * Qb * 0.5 * 0.5) / 0.5),
      (e.surf = null),
      Math.abs(n - e.x) > 1 && (e.face = n > e.x ? 1 : -1),
      (_C.R.v119j = _C.R.v119j || []).push(o > 0 ? "hop up" : "hop down"));
  }

function Cy(t, e) {
    const n = t.s(e.z);
    return { s: n, fx: e.x, fy: e.z - e.h * n };
  }

function s4(t, e, n) {
    return e.st === "held" || !n
      ? []
      : t.occ.filter((l) => {
          if (e.z >= l.front || (l.only && e.surf !== l.only) || (l.own && e.surf === l.own)) return !1;
          let o = 1e9,
            i = 1e9,
            c = -1e9,
            s = -1e9;
          for (const f of l.poly)
            ((o = Math.min(o, f[0])), (c = Math.max(c, f[0])), (i = Math.min(i, f[1])), (s = Math.max(s, f[1])));
          return n.x < c && n.x + n.w > o && n.y < s && n.y + n.h > i;
        });
  }

function xM(t, e) {
    const n = $b[_C.Oy(t)];
    if (!n) return null;
    const l = Cy(e, t),
      o = Jb * l.s,
      i = n[2] * o,
      c = n[3] * o;
    return { x: l.fx - i / 2, y: l.fy - c, w: i, h: c };
  }

function gM(t, e) {
    const n = e.st === "held" ? (e.drop ? { g: e.drop.g } : null) : _C.ls(t, e.x, e.z, null) || { g: 0 };
    if (!n) return;
    const l = t.s(e.z),
      o = e.z - n.g * l,
      i = Math.max(0, e.h - n.g),
      c = _C.at((1 - l) / (1 - t.sF), 0, 1),
      s = Math.max(0.35, 1 - i / 140),
      f = (15 + 5 * Math.min(1, i / 120)) * l * s,
      u = 4.4 * l * s,
      d = (0.58 - 0.26 * Math.min(1, i / 160)) * (1 - 0.3 * c) * (1 - _C.gd() * 0.3);
    (_C.a.save(), _C.a.translate(e.x, o), _C.a.scale(1, u / f));
    const h = _C.a.createRadialGradient(0, 0, 0, 0, 0, f);
    (h.addColorStop(0, "rgba(0,0,0," + d.toFixed(3) + ")"),
      h.addColorStop(0.35 + 0.25 * (1 - c), "rgba(0,0,0," + (d * 0.6).toFixed(3) + ")"),
      h.addColorStop(1, "rgba(0,0,0,0)"),
      (_C.a.fillStyle = h),
      _C.a.beginPath(),
      _C.a.arc(0, 0, f, 0, 6.2832),
      _C.a.fill(),
      _C.a.restore());
  }

function mM(t) {
    os &&
      (_C.a.save(),
      _C.a.beginPath(),
      t.poly.forEach((e, n) => (n ? _C.a.lineTo(e[0], e[1]) : _C.a.moveTo(e[0], e[1]))),
      _C.a.closePath(),
      _C.a.clip(),
      _C.a.setTransform(1, 0, 0, 1, 0, 0),
      (_C.a.globalAlpha = 1),
      (_C.a.globalCompositeOperation = "source-over"),
      _C.a.drawImage(os, 0, 0),
      _C.a.restore());
  }

function bM() {
    const t = performance.now(),
      e = Math.min(0.05, Math.max(0, (t - (t4 || t)) / 1e3));
    t4 = t;
    const n = _C.wr();
    ((_C.w.cats = []), (_C.w.catOcc = []));
    for (const c of _C.Zn) (yM(c, e, n), hM(c, t, e), DM(c, n, t));
    const l = _C.Zn.map((c, s) => s).sort((c, s) => {
        const f = _C.Zn[c],
          u = _C.Zn[s];
        return (f.st === "held") != (u.st === "held") ? (f.st === "held" ? 1 : -1) : f.z - u.z;
      }),
      o = l.some((c) => s4(n, _C.Zn[c], xM(_C.Zn[c], n)).length);
    if (((yd = null), o))
      try {
        (os || (os = document.createElement("canvas")),
          (os.width !== _C.It.width || os.height !== _C.It.height) && ((os.width = _C.It.width), (os.height = _C.It.height)));
        const c = os.getContext("2d");
        (c.setTransform(1, 0, 0, 1, 0, 0), c.clearRect(0, 0, _C.It.width, _C.It.height), c.drawImage(_C.It, 0, 0), (yd = !0));
      } catch {
        yd = null;
      }
    const i = _C.gd();
    for (const c of l) {
      const s = _C.Zn[c],
        f = Cy(n, s);
      ((s.y = f.fy), gM(n, s));
      const u = _C.at((1 - f.s) / (1 - n.sF), 0, 1),
        d = s.sqT ? (t - s.sqT) / 220 : 9,
        h = d < 1 ? s.sqK * Math.sin(Math.PI * d) * (1 - d * 0.4) : 0,
        y = i4(f.fx, f.fy, _C.Oy(s), s.face, null, f.s, i, { c: n.fog, a: 0.3 * u }, h);
      if (yd) for (const x of s4(n, s, y)) (mM(x), _C.w.catOcc.push({ i: c, own: x.own, only: x.only }));
      if (y) {
        const x = Math.max(y.w + 12, 36),
          g = Math.max(y.h + 12, 36),
          b = y.x + y.w / 2,
          m = y.y + y.h / 2;
        _C.w.cats.push({
          x: b - x / 2,
          y: m - g / 2,
          w: x,
          h: g,
          i: c,
          st: s.st,
          cx: s.x,
          cy: f.fy,
          z: s.z,
          ht: s.h,
          s: f.s,
          surf: s.surf || null,
        });
      }
    }
  }

const wM = {
    original: null,
    cabin: "rgba(255,160,80,0.10)",
    future: "rgba(110,140,255,0.16)",
    underwater: "rgba(30,140,210,0.26)",
  };

let Fy = {};

function vM() {
    const t = (_C.zn && _C.zn.cur) || "original",
      e = wM[t],
      n = _C.j.v119gEggBox;
    if (!e) return n;
    if (Fy[t]) return Fy[t];
    const l = document.createElement("canvas");
    ((l.width = n.width), (l.height = n.height));
    const o = l.getContext("2d");
    return (
      o.drawImage(n, 0, 0),
      (o.globalCompositeOperation = "source-atop"),
      (o.fillStyle = e),
      o.fillRect(0, 0, l.width, l.height),
      (Fy[t] = l)
    );
  }

function kM(t) {
    const e = vM(),
      n = (t.w * 1.14) / 0.867,
      l = (n * e.height) / e.width,
      o = t.x + t.w / 2 - n / 2,
      i = t.y + t.h + 3 - l * 0.92;
    (_C.a.save(), (_C.a.imageSmoothingEnabled = !0), _C.a.drawImage(e, o, i, n, l));
    const c = _C.j.v119gEggGlow;
    if (c && c.width) {
      const s = 0.5 + 0.5 * Math.sin((performance.now() / 1500) * Math.PI);
      ((_C.a.globalCompositeOperation = "lighter"), (_C.a.globalAlpha = 0.1 + 0.12 * s), _C.a.drawImage(c, o, i, n, l));
    }
    (_C.a.restore(),
      (_C.w.eggBoxNew = { x: o, y: i, w: n, h: l }),
      (_C.w.egg = { x: o + n * 0.33, y: i + l * 0.2, w: n * 0.34, h: l * 0.36 }));
  }

function SM() {
    const t = _C.Ey();
    if (((_C.w.boxR = t), Ja() && !_C.ll.eggBox && !tc() && _C.j.v119gEggBox && _C.j.v119gEggBox.width)) {
      ((_C.w.crate = null), kM(t));
      return;
    }
    if (_C.ll.eggBox && _C.j.v121CrateP && _C.j.v121CrateP.width) {
      MM(t);
      return;
    }
    if (Ja() && _C.j.v119eEgg && _C.j.v119eEgg.width) {
      const e = _C.j.v119eEgg,
        n = Math.round(t.h * 0.46),
        l = (n * e.width) / e.height,
        o = _C.w.crate,
        i = t.x + t.w / 2,
        c = o ? o.y + o.h * 0.62 : t.y + t.h * 0.5,
        s = Math.sin(performance.now() / 420) * 0.04;
      (_C.a.save(),
        (_C.a.imageSmoothingEnabled = !0),
        _C.a.translate(i, c),
        _C.a.rotate(s),
        _C.a.drawImage(e, -l / 2, -n, l, n),
        _C.a.restore(),
        (_C.w.egg = { x: i - l / 2, y: c - n, w: l, h: n }));
    }
  }

let Q1 = {};

function Iy(t, e, n, l) {
    const o = t + "|" + n.toFixed(2) + "|" + (l ? l.join(",") : "");
    if (Q1[o]) return Q1[o];
    Object.keys(Q1).length > 24 && (Q1 = {});
    const i = document.createElement("canvas");
    ((i.width = e.width), (i.height = e.height));
    const c = i.getContext("2d");
    (c.drawImage(e, 0, 0),
      (c.globalCompositeOperation = "source-atop"),
      l && ((c.fillStyle = "rgba(" + l.join(",") + ",0.22)"), c.fillRect(0, 0, i.width, i.height)));
    const s = c.createLinearGradient(0, 0, 0, i.height);
    return (
      s.addColorStop(0, "rgba(10,8,18," + (0.1 + n * 0.8).toFixed(3) + ")"),
      s.addColorStop(1, "rgba(10,8,18," + (0.26 + n * 0.8).toFixed(3) + ")"),
      (c.fillStyle = s),
      c.fillRect(0, 0, i.width, i.height),
      (Q1[o] = i)
    );
  }

function MM(t) {
    const e = tc(),
      n = _C.j.v121CrateP,
      l = _C.j.v121CrateFront,
      o = e ? t.w * 1.04 : t.w * 1.28,
      i = (o * n.height) / n.width,
      c = e ? t.x + t.w / 2 - o / 2 : t.x + t.w / 2 - o / 2 + 3,
      s = t.y + t.h - i + (e ? 2 : 4),
      f = _C.wr(),
      u = Math.min(0.55, _C.gd()),
      d = f.fog || null;
    (_C.a.save(), _C.a.translate(c + o * 0.48, s + i * 0.975), _C.a.scale(1, 0.16));
    const h = _C.a.createRadialGradient(0, 0, o * 0.1, 0, 0, o * 0.62);
    if (
      (h.addColorStop(0, "rgba(0,0,0,0.62)"),
      h.addColorStop(0.6, "rgba(0,0,0,0.30)"),
      h.addColorStop(1, "rgba(0,0,0,0)"),
      (_C.a.fillStyle = h),
      _C.a.beginPath(),
      _C.a.arc(0, 0, o * 0.62, 0, 6.2832),
      _C.a.fill(),
      _C.a.restore(),
      _C.a.save(),
      (_C.a.imageSmoothingEnabled = !0),
      _C.a.drawImage(Iy("crate", n, u, d), c, s, o, i),
      _C.a.restore(),
      (_C.w.crate = { x: c, y: s, w: o, h: i }),
      Ja() && _C.j.v119eEgg && _C.j.v119eEgg.width)
    ) {
      const y = _C.j.v119eEgg,
        x = Math.round(t.h * 0.5),
        g = (x * y.width) / y.height,
        b = c + o * 0.47,
        m = s + i * 0.665 + x * 0.24;
      (_C.a.save(), _C.a.translate(b, s + i * 0.655), _C.a.scale(1, 0.28));
      const k = _C.a.createRadialGradient(0, 0, 1, 0, 0, g * 0.75);
      (k.addColorStop(0, "rgba(20,12,6,0.55)"),
        k.addColorStop(1, "rgba(20,12,6,0)"),
        (_C.a.fillStyle = k),
        _C.a.beginPath(),
        _C.a.arc(0, 0, g * 0.75, 0, 6.2832),
        _C.a.fill(),
        _C.a.restore());
      const v = Math.sin(performance.now() / 420) * 0.03;
      (_C.a.save(),
        (_C.a.imageSmoothingEnabled = !0),
        _C.a.translate(b, m),
        _C.a.rotate(v),
        _C.a.drawImage(Iy("egg", y, Math.max(0, u * 0.6 - 0.08), null), -g / 2, -x, g, x));
      const A = _C.a.createLinearGradient(0, -x * 0.42, 0, 0);
      (A.addColorStop(0, "rgba(30,18,8,0)"),
        A.addColorStop(1, "rgba(30,18,8,0.5)"),
        (_C.a.globalCompositeOperation = "source-atop"),
        _C.a.restore(),
        _C.a.save(),
        _C.a.translate(b, m),
        _C.a.rotate(v),
        _C.a.beginPath(),
        _C.a.ellipse(0, -x / 2, g / 2, x / 2, 0, 0, 6.2832),
        _C.a.clip(),
        (_C.a.fillStyle = A),
        _C.a.fillRect(-g / 2, -x * 0.42, g, x * 0.42),
        _C.a.restore(),
        l &&
          l.width &&
          (_C.a.save(), (_C.a.imageSmoothingEnabled = !0), _C.a.drawImage(Iy("cratefr", l, u, d), c, s, o, i), _C.a.restore()),
        (_C.w.egg = { x: b - g / 2, y: m - x, w: g, h: x * 0.8 }));
    }
  }

function AM(t) {
    const e = Math.max(0, Math.ceil(t / 1e3)),
      n = Math.floor(e / 60),
      l = e % 60;
    return n + ":" + (l < 10 ? "0" : "") + l;
  }

function TM() {
    if (!_C.mr) return;
    if ((_C.kf(), !Ja())) {
      _C.mr = null;
      return;
    }
    const t = 232,
      e = 214,
      n = _C.S / 2 - t / 2,
      l = _C.X / 2 - e / 2;
    ((_C.a.fillStyle = "rgba(0,0,0,0.55)"),
      _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8),
      (_C.a.fillStyle = "rgba(10,12,20,0.96)"),
      _C.a.fillRect(n, l, t, e),
      (_C.a.strokeStyle = _C.tt),
      (_C.a.lineWidth = 1.5),
      _C.a.strokeRect(n + 0.5, l + 0.5, t - 1, e - 1),
      _C.G("CAT EGG", _C.S / 2, l + 10, 1.8, _C.tt, 1, "T"));
    const o = _C.j.v119eEgg;
    if (o && o.width) {
      const m = (58 * o.width) / o.height;
      (_C.a.save(), (_C.a.imageSmoothingEnabled = !0), _C.a.drawImage(o, _C.S / 2 - m / 2, l + 32, m, 58), _C.a.restore());
    }
    const i = _C.be.hatchAt - Date.now(),
      c = Math.round(_C.be.hp),
      s = _C.be.bad,
      f = [
        ["HATCH IN", AM(i), _C.tt],
        ["HEALTH", c + " %", c > 50 ? "rgb(140,230,140)" : c > 20 ? "rgb(255,210,90)" : "rgb(255,120,100)"],
        ["TEMP", s ? "BAD" : "GOOD", s ? "rgb(255,120,100)" : "rgb(140,230,140)"],
      ];
    let u = l + 100;
    const d = [];
    for (const b of f) {
      _C.an(b[0], n + 22, u, 1.3, _C.tt, 1, "S");
      const m = _C.wt(b[1], 1.3, "S");
      (_C.an(b[1], n + t - 22 - m, u, 1.3, b[2], 1, "S"), d.push(b[0] + " " + b[1]), (u += 17));
    }
    if (s) {
      const b = "PAY THE ELECTRIC BILL!";
      _C.G(b, _C.S / 2, u + 1, _C.Tn(b, t - 20, 1.1, "S"), "rgb(255,150,120)", 1, "S");
    }
    const h = 100,
      y = 22,
      x = _C.S / 2 - h / 2,
      g = l + e - y - 10;
    ((_C.a.fillStyle = "#1c2a36"),
      _C.a.fillRect(x, g, h, y),
      (_C.a.strokeStyle = _C.tt),
      _C.a.strokeRect(x + 0.5, g + 0.5, h - 1, y - 1),
      _C.G("CLOSE", _C.S / 2, g + (y - 7 * 1.3) / 2, 1.3, _C.tt, 1, "S"),
      (_C.w.eggPop = { x: n, y: l, w: t, h: e, rows: d, close: { x, y: g, w: h, h: y } }));
  }

function c4() {
    if (!_C.Rn) return;
    const t = performance.now() - _C.Rn.t;
    if (t > _C.Rn.ttl && !_C.Rn.sticky) {
      _C.Rn = null;
      return;
    }
    const e = wy(_C.Rn.txt, 200, 1.4, "S"),
      n = 26 + e.length * 13 + (_C.Rn.sticky ? 14 : 0),
      l = 232,
      o = _C.S / 2 - l / 2,
      i = _C.X / 2 - n / 2;
    ((_C.a.fillStyle = "rgba(8,10,18,0.95)"),
      _C.a.fillRect(o, i, l, n),
      (_C.a.strokeStyle = _C.Rn.bad ? "#ff8a7a" : _C.tt),
      (_C.a.lineWidth = 1.5),
      _C.a.strokeRect(o + 0.5, i + 0.5, l - 1, n - 1));
    let c = i + 13;
    for (const s of e) (_C.G(s, _C.S / 2, c, 1.4, _C.Rn.bad ? "#ff8a7a" : _C.tt, 1, "S"), (c += 13));
    (_C.Rn.sticky && t >= _C.Rn.min && _C.G("TAP TO CLOSE", _C.S / 2, c + 3, 1.1, _C.tt, 0.8, "S"),
      (_C.w.eggMsg = { txt: _C.Rn.txt, x: o, y: i, w: l, h: n, canClose: t >= _C.Rn.min }));
  }

function f4() {
    if (
      (lM(),
      _C.be &&
        _C.be.dead &&
        !_C.be.deadShown &&
        ((_C.be.deadShown = !0),
        _C.vf(),
        (_C.Rn = {
          txt: "YOUR CAT EGG GOT TOO COLD AND WAS LOST. YOU CAN BUY A NEW ONE.",
          t: performance.now(),
          min: 2e3,
          ttl: 9e9,
          sticky: !0,
          bad: !0,
        }),
        (_C.be = null),
        _C.vf()),
      SM(),
      window.REAL_APT && _C.L === "main" && !_C.Pi && !tc() ? void 0 : bM(),
      !_C.Gl && Ja() && Date.now() >= _C.be.hatchAt && _C.L === "main" && !_C.ee && !_C.Ae && !_C.K && !_C.Pi && cM(),
      fd && performance.now() - fd.t < 2600)
    ) {
      const t = fd.txt,
        e = _C.Tn(t, _C.S - 40, 1.4, "S");
      ((_C.a.fillStyle = "rgba(8,10,18,0.92)"),
        _C.a.fillRect(14, _C.X / 2 - 18, _C.S - 28, 36),
        (_C.a.strokeStyle = _C.tt),
        _C.a.strokeRect(14.5, _C.X / 2 - 17.5, _C.S - 29, 35),
        _C.G(t, _C.S / 2, _C.X / 2 - 3.5 * e, e, _C.tt, 1, "S"),
        (_C.w.evictNote = { txt: t }));
    }
    (TM(), c4(), dM());
  }

function RM(t) {
    const e = _C.zn.cur,
      n = _C.j["v119eRoom_" + e],
      l = Z0(768, 1108),
      o = Sy[e];
    (n &&
      n.width &&
      (_C.a.save(),
      (_C.a.imageSmoothingEnabled = !0),
      _C.a.drawImage(
        n,
        (l.sx * n.width) / 768,
        (l.sy * n.height) / 1108,
        (l.sw * n.width) / 768,
        (l.sh * n.height) / 1108,
        0,
        0,
        _C.S,
        _C.X,
      ),
      _C.a.restore()),
      (_C.w.aptArt = "home:" + e));
    const i = (u) => _C.bl(l, o[u]);
    {
      const u = i("play"),
        d = _C.kc(),
        h = (d ? _C.lt : _C.Ke) + 1,
        y = d ? "CONTINUE LEVEL " + h : "LEVEL " + h;
      (_C._l("play", u.x, u.y, u.w, u.h, "PLAY", { level: h, check: y, owned: !0, cont: d }),
        (_C.w.check = { txt: d ? y : "CHECKPOINT: LEVEL " + (_C.Ke + 1), level: h, near: "play", short: y, cont: d }));
      const x = i("plaque");
      _C.w.plaque = { x: x.x, y: x.y, w: x.w, h: x.h, lab: "PLAY" };
    }
    {
      const u = i("pc");
      _C._l("pc", u.x, u.y, u.w, u.h, "COMPUTER", { owned: _C.gr("computer") });
    }
    {
      const u = i("pack");
      _C._l("pack", u.x, u.y, u.w, u.h, "ALBUMS", { owned: !0 });
    }
    {
      const u = i("couch");
      _C._l("couch", u.x, u.y, u.w, u.h, "COUCH", { owned: !0 });
    }
    {
      const u = i("pet");
      _C._l("pet", u.x, u.y, u.w, u.h, "WARM BOX", { owned: _C.gr("petbox") });
    }
    {
      const u = i("profile");
      _C._l("profile", u.x, u.y, u.w, u.h, "PROFILE", { owned: !0 });
    }
    const c = "RANK " + _C.Vn;
    ((_C.w.rank = { txt: c, n: _C.Vn }), (_C.w.title = { txt: _C.wc() }));
    const s = _C.pr();
    _C.ts &&
      !(_C.so && _C.ml) &&
      ((_C.a.fillStyle = s ? "rgba(10,14,30,0.16)" : "rgba(4,6,16,0.5)"), _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8));
    {
      const u = i("lightsw"),
        d = { ..._C.rd };
      (Object.assign(_C.rd, { x: u.x, y: u.y, w: Math.max(14, u.w), h: Math.max(22, u.h) }), _C.Fb(), Object.assign(_C.rd, d));
    }
    if (_C.xi && t - _C.xi.t < 150) {
      const u = Math.min(1, 1 - (t - _C.xi.t - 120) / 30),
        d = _C.z1(_C.xi.txt, _C.S - 24, [1.5, 1]);
      let h = 236;
      ((_C.a.fillStyle = `rgba(6,5,4,${(0.7 * Math.max(0, u)).toFixed(3)})`),
        _C.a.fillRect(8, h - 4, _C.S - 16, d.L.length * 12 + 22));
      for (const y of d.L) (_C.G(y, _C.S / 2, h, d.sc, "rgb(255,220,120)", Math.max(0, u)), (h += 12));
      _C.G("COMING SOON", _C.S / 2, h + 2, 1.5, "rgb(200,180,120)", Math.max(0, u));
    }
    (_C.f4(), _C.dy(), _C.Pb(), (_C.w._home = !0), (_C.w._mainY0 = 0), (_C.w.owned = { ..._C.wa }));
  }

function EM(t, e, n) {
    (_C.a.save(),
      _C.a.translate(t, e),
      _C.a.rotate(-0.18),
      (_C.a.fillStyle = "rgba(0,0,0,0.45)"),
      _C.a.fillRect(-n * 0.5 + 1.5, -n + 2, n, n * 2),
      (_C.a.fillStyle = "#1a1d22"),
      _C.a.fillRect(-n * 0.5, -n, n, n * 2),
      (_C.a.fillStyle = "#3a4048"),
      _C.a.fillRect(-n * 0.5, -n, n, 1));
    const l = 0.6 + 0.4 * Math.sin(performance.now() / 500);
    ((_C.a.fillStyle = `rgba(127,227,255,${(0.55 + 0.35 * l).toFixed(3)})`),
      _C.a.fillRect(-n * 0.5 + 1.5, -n + 3, n - 3, n * 2 - 7),
      (_C.a.fillStyle = "#0d2630"),
      _C.a.fillRect(-n * 0.5 + 3, -n + 6, n - 6, 2),
      _C.a.fillRect(-n * 0.5 + 3, -n + 10, n - 8, 2),
      _C.a.fillRect(-n * 0.5 + 3, -n + 14, n - 7, 2),
      (_C.a.fillStyle = "#5a616b"),
      _C.a.fillRect(-1.5, n - 3, 3, 1.5),
      _C.a.restore());
  }

function PM(t) {
    const r3d = !!(window.REAL_TENT && REAL_TENT.draw(_C.a, t, !_C.pr(), !!_C.Ae));
    let o, i, c;
    if (r3d) {
      const hs = REAL_TENT.getHotspots() || {};
      o = hs.play || { x: 150, y: 160, w: 110, h: 170 };
      i = hs.pack || { x: 34, y: 240, w: 78, h: 96 };
      c = hs.domicile || { x: 152, y: 348, w: 66, h: 70 };
    } else {
      const e = _C.j.v119eTent,
        n = Z0(1056, 1888);
      if (e && e.width) {
        (_C.a.save(), (_C.a.imageSmoothingEnabled = !0));
        const s = e.width / 1056;
        (_C.a.drawImage(e, n.sx * s, n.sy * s, n.sw * s, n.sh * s, 0, 0, _C.S, _C.X), _C.a.restore());
      }
      const l = (s) => _C.bl(n, eM[s]);
      o = l("play");
      i = l("pack");
      c = l("domicile");
    }
    _C.w.aptArt = "tent";
    _C._l("play", o.x, o.y, o.w, o.h, "PLAY", { owned: !0, tent: !0 });
    _C._l("pack", i.x, i.y, i.w, i.h, "ALBUMS", { owned: !0, tent: !0 });
    _C._l("domicile", c.x, c.y, c.w, c.h, "PHONE", { owned: !0, tent: !0 });
    if (!r3d) EM(c.x + c.w / 2, c.y + c.h / 2, 9);
    {
      const s = "EVICTED",
        f = "RENT IS OVERDUE. USE THE PHONE TO PAY.";
      ((_C.a.fillStyle = "rgba(8,8,12,0.82)"),
        _C.a.fillRect(10, 10, _C.S - 20, 44),
        (_C.a.strokeStyle = "#ff8a7a"),
        (_C.a.lineWidth = 1),
        _C.a.strokeRect(10.5, 10.5, _C.S - 21, 43),
        _C.G(s, _C.S / 2, 17, 1.6, "#ff8a7a", 1, "T"),
        _C.G(f, _C.S / 2, 37, _C.Tn(f, _C.S - 36, 1.1, "S"), _C.tt, 1, "S"),
        (_C.w.evictBanner = { t1: s, t2: f }));
    }
    if (_C.Ae) {
      const s = _C.w.play;
      _C.dy();
    }
    (c4(), (_C.w._home = !0), (_C.w.tent = !0), (_C.w._mainY0 = 0));
  }

function OM(t) {
    return (
      _C.Pi == null && (_C.Pi = _C.ud()),
      _C.Pi && !_C.ud() && ((_C.Pi = !1), (fd = { txt: "RENT PAID - WELCOME HOME", t: performance.now() })),
      typeof _C.Fo == "function" && _C.Fo(),
      _C.Pi
        ? ((_C.w._labels = []), PM(t), !0)
        : tc()
          ? ((_C.w._labels = []), (_C.a.fillStyle = "rgb(8,7,6)"), _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8), RM(t), !0)
          : !1
    );
  }

function CM(t, e) {
    return _C.Gl
      ? (Py(!0), !0)
      : _C.Rn && _C.Rn.sticky
        ? (performance.now() - _C.Rn.t >= _C.Rn.min && ((_C.Rn = null), _C.U("tink", 0.4)), !0)
        : _C.mr
          ? ((e(_C.w.eggPop && _C.w.eggPop.close, 2) || !e(_C.w.eggPop, 0)) && ((_C.mr = null), _C.U("tink", 0.4)), !0)
          : _C.Pi
            ? _C.Ae
              ? !0
              : e(_C.w.domicile, 0)
                ? ((_C.Le = null),
                  _C.Wl("iris", "domicile", { dir: "in", focus: _C.w.domicile }),
                  (_C.R.menu = _C.R.menu || []).push("tent>phone"),
                  !0)
                : e(_C.w.pack, 0)
                  ? ((_C.Il = null),
                    (_C.Ut = null),
                    (_C.l0 = !0),
                    _C.Wl("iris", "albums", { focus: _C.w.pack }),
                    (_C.R.menu = _C.R.menu || []).push("tent>albums"),
                    !0)
                  : (e(_C.w.play, 0) && (_C.uy(), (_C.R.menu = _C.R.menu || []).push("tent>zipper")), !0)
            : Ja() && e(_C.w.pet, 0) && (_C.kf(), Ja())
              ? ((_C.mr = { t: performance.now() }),
                _C.le(),
                (_C.dt += 1),
                _C.U("tink", 0.6),
                (_C.R.menu = _C.R.menu || []).push("main>eggpop"),
                !0)
              : !1;
  }

function FM(t) {
    if (_C.L !== "main" || _C.Pi || _C.Gl || _C.mr || (_C.Rn && _C.Rn.sticky) || _C.ee || _C.Ae || _C.K) return -1;
    const e = _C.w.cats || [];
    for (let n = e.length - 1; n >= 0; n--) {
      const l = e[n];
      if (t.x >= l.x && t.x <= l.x + l.w && t.y >= l.y && t.y <= l.y + l.h) return l.i;
    }
    return -1;
  }

function IM(t, e) {
    if (window.REAL_APT && !_C.Pi && !tc()) {
      if (REAL_APT.onPointerDown(t, e)) {
        _C.nt = { id: t.pointerId, cat: !0, g: e, sx: t.clientX, sy: t.clientY, t: performance.now(), moved: 0 };
        try {
          _C.It.setPointerCapture(t.pointerId);
        } catch {}
        return !0;
      }
      return !1;
    }
    const n = FM(e);
    if (n < 0) return !1;
    const l = _C.Zn[n],
      o = _C.wr(),
      i = Cy(o, l);
    ((l.st = "held"),
      (l.hop = !1),
      (l.ov = null),
      (l.restK = null),
      (l.mode = "side"),
      (l.vx = l.vz = l.vh = 0),
      (l.surf = null),
      (ea = { i: n, dy: Math.min(i.fy - e.y, 26), hist: [{ x: e.x, y: e.y, t: performance.now() }] }),
      u4(l, o, e),
      (_C.nt = { id: t.pointerId, cat: !0, g: e, sx: t.clientX, sy: t.clientY, t: performance.now(), moved: 0 }));
    try {
      _C.It.setPointerCapture(t.pointerId);
    } catch {}
    return (_C.le(), _C.nc("tap"), (_C.R.v119e = _C.R.v119e || []).push("cat grab"), !0);
  }

function u4(t, e, n) {
    const l = _C.at(n.x, 8, _C.S - 8),
      o = _C.at(n.y + ea.dy, 30, _C.X - 4),
      i = _C.l4(e, l, o, 6 * e.s(o));
    ((t.drop = i),
      i
        ? ((t.x = i.x), (t.z = i.z), (t.h = i.h))
        : ((t.x = l), (t.z = _C.at(o, e.zMin, e.zMax)), (t.h = Math.max(0, (t.z - o) / e.s(t.z)))));
  }

function LM(t) {
    if (window.REAL_APT && !_C.Pi && !tc() && REAL_APT.onPointerMove(t, _C.lc(t))) return;
    if (!ea) return;
    const e = _C.lc(t),
      n = _C.Zn[ea.i];
    if (!n) return;
    const l = _C.wr();
    u4(n, l, e);
    const o = performance.now();
    for (ea.hist.push({ x: e.x, y: e.y, t: o }); ea.hist.length > 2 && o - ea.hist[0].t > 90;) ea.hist.shift();
    Math.abs(e.x - ea.hist[0].x) > 0.5 && (n.face = e.x > ea.hist[0].x ? 1 : -1);
  }

function d4(t) {
    if (window.REAL_APT && !_C.Pi && !tc() && REAL_APT.onPointerUp(t)) return;
    if (!ea) return;
    const e = _C.Zn[ea.i],
      n = ea.hist,
      l = performance.now();
    if (((ea = null), !e)) return;
    const o = _C.wr();
    let i = 0,
      c = 0;
    if (n.length >= 2) {
      const x = n[0],
        g = n[n.length - 1],
        b = Math.max(16, g.t - x.t) / 1e3;
      l - g.t < 120 && ((i = (g.x - x.x) / b), (c = (g.y - x.y) / b));
    }
    const s = Math.hypot(i, c);
    e.drop || Ry(o, e);
    const f = o.s(e.z),
      u = Math.max(0, -c),
      d = Math.max(0, c);
    e.vx = i / f;
    const h = -0.17 * u + 0.25 * d;
    e.vz = h / (f * J1);
    const y = (o.s(e.z + 1) - o.s(e.z - 1)) / 2;
    ((e.vh = (h * (1 - e.h * y) - c) / f),
      (e.st = "air"),
      (e.surf = null),
      (e.drop = null),
      (e.thrown = { vx: Math.round(i), vy: Math.round(c), sp: Math.round(s), deep: Math.round(e.vz) }),
      s > 380 && _C.nc("throw", (s - 380) / 1220),
      (_C.R.v119e = _C.R.v119e || []).push("cat release"),
      (_C.R.v119j = _C.R.v119j || []).push({ rel: Math.round(s), z0: Math.round(e.z) }));
  }

_C.Sf = 0;
_C.Ly = [0, 0, 0];
let md = null;

function nc(t, e, n) {
    if (!_C.ut || !_C.Ot.sound) return !1;
    const l = performance.now();
    if (t !== "throw" && l - _C.Sf < 650) return !1;
    _C.Sf = l;
    {
      const o =
          t === "throw"
            ? [(e || 0) > 0.5 ? "meowThrowHard" : "meowThrowSoft"]
            : t === "idle"
              ? ["meowWander1", "meowWander2"]
              : ["meowLong", "meowMew"],
        i = o[Math.floor(Math.random() * o.length)];
      if (_C.ai[i]) {
        const c = md;
        if (c && t === "throw")
          try {
            const f = _C.ut.currentTime;
            (c.g.gain.cancelScheduledValues(f),
              c.g.gain.setValueAtTime(c.g.gain.value, f),
              c.g.gain.linearRampToValueAtTime(1e-4, f + 0.05),
              c.sr.stop(f + 0.06));
          } catch {}
        const s = _C.n6(i, t === "idle" ? 0.55 * (1 - (n || 0)) : t === "throw" ? 0.95 : 0.85);
        if (s) {
          if (
            ((md = s),
            (s.sr.onended = () => {
              md === s && (md = null);
            }),
            t === "throw")
          ) {
            const f = Math.max(0, Math.min(1, e || 0)),
              u = s.t,
              d = 0.1 + 0.05 * f,
              h = Math.min(s.sr.buffer.duration, 0.55 + 0.3 * f);
            (s.g.gain.setValueAtTime(0.95, u + d),
              s.g.gain.exponentialRampToValueAtTime(0.02, u + h),
              s.g.gain.linearRampToValueAtTime(1e-4, u + h + 0.04),
              s.f.frequency.setValueAtTime(18e3, u + d),
              s.f.frequency.exponentialRampToValueAtTime(1400, u + h),
              s.sr.stop(u + h + 0.06));
          }
          return (
            _C.Ly[t === "throw" ? 2 : t === "idle" ? 1 : 0]++,
            (_C.R.v119j = _C.R.v119j || []).push("meow:" + t + ":" + i),
            !0
          );
        }
      }
    }
    try {
      _C.ut.state === "suspended" && _C.ut.resume();
      let o;
      if (t === "throw") o = _C.jb(e || 0);
      else {
        const s = Math.floor(Math.random() * zb.length);
        ((o = Object.assign({}, zb[s])),
          (o.pt = 0.94 + Math.random() * 0.12),
          t === "idle" && ((o.vol = 0.5), (o.far = n || 0)));
      }
      const i = _C.ut.createGain();
      ((i.gain.value = t === "throw" ? 0.9 : 0.8), i.connect(_C.$l));
      const c = aM(_C.ut, i, _C.ut.currentTime + 0.01, o);
      return (
        setTimeout(
          () => {
            try {
              i.disconnect();
            } catch {}
          },
          (c - _C.ut.currentTime + 1.2) * 1e3,
        ),
        _C.Ly[t === "throw" ? 2 : t === "idle" ? 1 : 0]++,
        (_C.R.v119j = _C.R.v119j || []).push("meow:" + t),
        !0
      );
    } catch {
      return !1;
    }
  }

function DM(t, e, n) {
    if (t.st === "held" || t.st === "air") {
      t.meowAt = Math.max(t.meowAt || 0, n + 2e4);
      return;
    }
    (t.meowAt || (t.meowAt = n + 2e4 + Math.random() * 25e3),
      !(n < t.meowAt) &&
        ((t.meowAt = n + 2e4 + Math.random() * 25e3),
        !(_C.L !== "main" || _C.K || _C.ee || _C.Ae || _C.mr || _C.Gl || !_C.ut || _C.ut.state !== "running") &&
          _C.nc("idle", 0, _C.at(1 - (e.s(t.z) - e.sF) / (1 - e.sF), 0, 1) * 0.25)));
  }

const HM = [
      [32, 350, 313, 229],
      [32, 604, 313, 224],
      [32, 850, 313, 193],
    ],
    BM = [
      [366, 350, 326, 229],
      [366, 604, 326, 224],
      [366, 850, 326, 193],
    ];

function NM(t) {
    const e = _C.Kb.find((n) => n.id === t);
    return e
      ? _C.zn.own[t]
        ? (_C.ka("ALREADY OWNED"), !1)
        : _C.ht < e.price
          ? (_C.ka("NOT ENOUGH WORTH", !0), !1)
          : ((_C.ht -= e.price),
            _C.Ee(),
            (_C.zn.own[t] = !0),
            (_C.zn.cur = t),
            _C.ky(),
            _C.ka("SOLD! MOVED IN"),
            (_C.dt += 2),
            _C.U("coin", _C.Bb),
            (_C.R.web = _C.R.web || []).push({ home: t, total: e.price }),
            !0)
      : !1;
  }

function WM(t) {
    return t !== "original" && !_C.zn.own[t]
      ? !1
      : ((_C.zn.cur = t), _C.ky(), _C.ka(t === "original" ? "MOVED BACK" : "MOVED IN"), (_C.dt += 1), _C.U("tink", 0.6), !0);
  }

function _M() {
    const t = "homes",
      e = _C.Ti[t],
      n = _C.j.storeHomes;
    ((_C.w.webBtns = []),
      (_C.w.webSite = t),
      (_C.w.webPage = _C.ne),
      (_C.w.homesRows = []),
      (_C._n[t] = _C.at(_C._n[t], 0, _C.$a())),
      (_C.a.fillStyle = e.bg),
      _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8),
      _C.a.save(),
      _C.a.beginPath(),
      _C.a.rect(0, _C.Te, _C.S, _C.X - _C.Te),
      _C.a.clip());
    const l = _C.Te - _C._n[t];
    n && n.width && (_C.a.save(), (_C.a.imageSmoothingEnabled = !0), _C.a.drawImage(n, 0, l, _C.S, _C.ns), _C.a.restore());
    const o = (f) => [f[0] * _C.ve, l + f[1] * _C.ve, f[2] * _C.ve, f[3] * _C.ve];
    if (
      ((_C.a.fillStyle = "rgb(9,18,35)"),
      _C.a.fillRect(296 * _C.ve, l + 1230 * _C.ve, 128 * _C.ve, 36 * _C.ve),
      _C.Kb.forEach((f, u) => {
        const d = o(HM[u]),
          h = _C.j["v119ePhoto_" + f.id];
        if (h && h.width) {
          (_C.a.save(), (_C.a.imageSmoothingEnabled = !0));
          const H = d[2] / d[3],
            I = h.width / h.height;
          let D = h.width,
            W = h.height;
          (I > H ? (D = W * H) : (W = D / H),
            _C.a.drawImage(h, (h.width - D) / 2, (h.height - W) / 2, D, W, d[0], d[1], d[2], d[3]),
            _C.a.restore());
        }
        const y = o(BM[u]),
          x = y[0] + y[2] / 2,
          g = !!_C.zn.own[f.id],
          b = _C.zn.cur === f.id,
          m = _C.Tn(f.name, y[2] - 14, 1.3, "S"),
          k = 9 * m + 6 + 12 + 6 + 22,
          v = y[1] + (y[3] - k) / 2;
        (_C.G(f.name, x, v, m, _C.tt, 1, "S"),
          g ? _C.G("OWNED", x, v + 9 * m + 6, 1.3, _C.tt, 0.85, "S") : _C.q0(f.price, x, v + 9 * m + 6, 1.5));
        const A = v + 9 * m + 6 + 12 + 6,
          T = Math.min(y[2] - 20, 112),
          C = x - T / 2;
        (b
          ? _C.Ge(t, "cur:" + f.id, C, A, T, 22, "CURRENT HOME", { fill: "#2a3a52", labCol: _C.tt, off: !1 })
          : g
            ? _C.Ge(t, "move:" + f.id, C, A, T, 22, "MOVE IN", { fill: "#7fe3ff", labCol: "#0b1426" })
            : _C.Ge(t, "buy:" + f.id, C, A, T, 22, "BUY", { fill: "#ffb347", labCol: "#1b1206" }),
          _C.w.homesRows.push({
            id: f.id,
            name: f.name,
            price: f.price,
            own: g,
            cur: b,
            photo: { x: d[0], y: d[1], w: d[2], h: d[3] },
            panel: { x: y[0], y: y[1], w: y[2], h: y[3] },
          }));
      }),
      _C.zn.cur !== "original")
    ) {
      const f = l + 1062 * _C.ve,
        u = _C.S - 40;
      _C.Ge(t, "move:original", 20, f, u, 20, "MOVE BACK TO APARTMENT", {
        fill: "#2a3a52",
        labCol: _C.tt,
        stroke: "#e0a050",
      });
    }
    const i = o([590, 22, 110, 90]);
    _C.w.webCartIcon = { x: i[0], y: i[1], w: i[2], h: i[3], n: 0, deco: !0 };
    const c = _C.$a();
    if (c > 0) {
      const f = ((_C.X - _C.Te) * (_C.X - _C.Te)) / _C.ns,
        u = _C.Te + ((_C.X - _C.Te - f) * _C._n[t]) / c;
      ((_C.a.fillStyle = "rgba(255,255,255,0.35)"), _C.a.fillRect(_C.S - 3, u, 2, f));
    }
    (_C.a.restore(),
      (_C.a.fillStyle = "#0d0a14"),
      _C.a.fillRect(0, 0, _C.S, 44),
      _C.Ge(t, "back", 6, 6, 44, 18, "BACK", { fill: "#2a2436", labCol: _C.tt, s: 1.2 }),
      (_C.a.fillStyle = "#2a2436"),
      _C.a.fillRect(56, 6, 176, 18));
    const s = _C.Tn(e.name, 168, 1.2, "S");
    (_C.G(e.name, 144, 10, s, _C.tt, 1, "S"),
      _C.Ge(t, "close", _C.S - 26, 6, 20, 18, "X", { fill: "#c8403a", labCol: "#ffffff", s: 1.2 }),
      (_C.a.fillStyle = "#1c1628"),
      _C.a.fillRect(6, 27, 276, 14),
      (_C.a.strokeStyle = e.edge),
      _C.a.strokeRect(6.5, 27.5, 275, 13),
      _C.an(e.url, 11, 30, 1, _C.tt, 0.8, "S"),
      _C.wf());
  }

function YM(t) {
    return t.indexOf("buy:") === 0
      ? (_C.NM(t.slice(4)), !0)
      : t.indexOf("move:") === 0
        ? (WM(t.slice(5)), !0)
        : t.indexOf("cur:") === 0
          ? (_C.ka("YOU LIVE HERE"), !0)
          : !1;
  }

const Dy = [228, 150, 268, 490];
_C.h4 = [58, 778, 604, 258];
_C.GM = [14, 14, 82, 72];
const VM = [195, 1156, 330, 88];
const KM = [40, 1076, 640, 70];

_C.Vl = null;

function p4() {
    return Z0(720, 1280);
  }

function Hy(t) {
    ((_C.Vl = {
      sel: 1,
      queue: 0,
      groups: [],
      phase: "idle",
      t: performance.now(),
      msg: null,
      from: t || "albums",
      total: 0,
      done: 0,
    }),
      (_C.Ut = null),
      (_C.L = "packSec"),
      _C.w2(),
      _C.le(),
      (_C.dt += 1),
      _C.U("clink", 0.6),
      (_C.R.menu = _C.R.menu || []).push((t || "albums") + ">packSec"));
  }

function By(t, e) {
    _C.Vl.msg = { txt: t, bad: !!e, t: performance.now() };
  }

function y4() {
    const t = _C.Vl;
    if (!t || t.phase !== "idle" || t.pileNext != null) return !1;
    if (t.devTest) {
      ((t.inAt = null),
        (t.groups = t.groups || []),
        (t.queue = Math.max(1, t.sel | 0)),
        (t.total = t.queue),
        (t.done = 0),
        _C.x4());
      return !0;
    }
    if (_C._e <= 0) return (By("NO PACKS - BUY SOME AT BONY CARDS", !0), (_C.dt += 1), _C.U("thunk", 0.5), !1);
    const e = Math.min(t.sel, _C._e);
    return ((t.inAt = null), (t.groups = t.groups || []), (t.queue = e), (t.total = e), (t.done = 0), _C.x4(), !0);
  }

function x4() {
    const t = _C.Vl;
    if (!t) return;
    if (t.queue <= 0 || (_C._e <= 0 && !t.devTest)) {
      ((t.phase = "idle"), (t.queue = 0));
      return;
    }
    (t.queue--, t.devTest || _C._e--);
    const e = _C.fp();
    (e.forEach((l) => _C.g1(l.id)),
      t.devTest ||
        (_C.lr++, e.forEach((l) => _C.hn.push({ id: l.id, name: l.name, r: l.r, album: l.album, holo: !!l.holo })), _C.Ee()),
      (t.cur = e),
      t.done++,
      (_C.R.packs = _C.R.packs || []).push("sec open"));
    const n = _C.yo;
    if (
      ((t.phase = "clip"),
      (t.t = performance.now()),
      (t.clip = !1),
      (t.rate = 1.25 * 1.25 * 1.25),
      (t.dropAt = null),
      (t.brk = !1),
      (t.snd3 = !1),
      (t.snd35 = !1),
      (t.sndDrop = !1),
      (t.sndEnd = !1),
      (t.fade = 0),
      (t.resetAt = null),
      (t.gi = t.groups.length),
      n && _C.Ll !== "failed" && !n.error && n.readyState >= 2)
    )
      try {
        (n.pause(), (n.currentTime = 1.625), (n.playbackRate = t.rate));
        const l = n.play();
        (l &&
          l.catch &&
          l.catch(() => {
            _C.Vl === t && t.phase === "clip" && (t.clip = !1);
          }),
          (t.clip = !0),
          (_C.dt += 1),
          v122DeepClink());
      } catch {
        t.clip = !1;
      }
    t.clip || ((_C.dt += 1), v122DeepClink());
  }

const Ny = { s: 0.6015, ax: 65.714, ay: 25.714 },
    UM = [222, 144, 280, 504],
    bd = 3.8,
    XM = 5.15;

let as = null,
    g4 = null,
    m4 = -1,
    b4 = !1;

function zM() {
    const t = _C.yo;
    if (!t || t.readyState < 2 || !t.videoWidth) return null;
    if (
      (as ||
        ((as = document.createElement("canvas")),
        (as.width = t.videoWidth),
        (as.height = t.videoHeight),
        (g4 = as.getContext("2d", { willReadFrequently: !0 }))),
      b4 && m4 === t.currentTime)
    )
      return as;
    const e = as.width,
      n = as.height,
      l = g4;
    ((l.globalCompositeOperation = "source-over"), l.drawImage(t, 0, 0, e, n));
    const o = l.getImageData(0, 0, e, n),
      i = o.data,
      c = e * n;
    let s = 0,
      f = 0,
      u = 0,
      d = 0;
    for (const [k, v] of [
      [0, 0],
      [e - 8, 0],
      [0, n - 8],
      [e - 8, n - 8],
    ])
      for (let A = v; A < v + 8; A++)
        for (let T = k; T < k + 8; T++) {
          const C = (A * e + T) * 4;
          ((s += i[C]), (f += i[C + 1]), (u += i[C + 2]), d++);
        }
    ((s /= d), (f /= d), (u /= d));
    const h = new Float32Array(c);
    for (let k = 0, v = 0; k < c; k++, v += 4) {
      const A = i[v] - s,
        T = i[v + 1] - f,
        C = i[v + 2] - u;
      h[k] = Math.sqrt(A * A + T * T + C * C);
    }
    const y = new Uint8Array(c),
      x = new Int32Array(c);
    let g = 0;
    const b = 22,
      m = (k) => {
        !y[k] && h[k] < b && ((y[k] = 1), (x[g++] = k));
      };
    for (let k = 0; k < e; k++) (m(k), m((n - 1) * e + k));
    for (let k = 0; k < n; k++) (m(k * e), m(k * e + e - 1));
    for (; g > 0;) {
      const k = x[--g],
        v = k % e;
      (v > 0 && m(k - 1), v < e - 1 && m(k + 1), k >= e && m(k - e), k < c - e && m(k + e));
    }
    for (let k = 0, v = 3; k < c; k++, v += 4) {
      if (y[k]) {
        i[v] = 0;
        continue;
      }
      let A = (h[k] - 8) / 20;
      (A > 1 && (A = 1), A < 0 && (A = 0));
      const T = k % e,
        C = (T > 0 && y[k - 1]) || (T < e - 1 && y[k + 1]) || (k >= e && y[k - e]) || (k < c - e && y[k + e]);
      i[v] = C ? Math.round(255 * Math.max(A, 0.35)) : 255;
    }
    return (
      l.putImageData(o, 0, 0),
      (m4 = t.currentTime),
      (b4 = !0),
      t.currentTime < 0.05 && !v122F0 && (v122F0 = v122Cp(as)),
      as
    );
  }

let v122F0 = null;

function v122Cp(c) {
    const d = document.createElement("canvas");
    d.width = c.width;
    d.height = c.height;
    d.getContext("2d").drawImage(c, 0, 0);
    return d;
  }

function v122IdleF() {
    if (v122F0) return v122F0;
    const t = _C.yo;
    if (!t || _C.Ll === "failed" || t.error || t.readyState < 2 || !t.videoWidth || t.currentTime >= 0.05) return null;
    const f = zM();
    return f && v122F0 ? v122F0 : null;
  }

function jM(t) {
    const e = Ny.s;
    return _C.bl(t, [Dy[0] - Ny.ax * e, Dy[1] - Ny.ay * e, 576 * e, 864 * e]);
  }

function Wy() {
    const t = _C.Vl;
    !t || t.brk || ((t.brk = !0), (t.dropAt = performance.now()), (_C.dt += 3), 0);
  }

function $M(t) {
    return (t.total > 1 ? 336 : 544) / 1.25;
  }

function v122L() {
    const e = _C.bl(_C.p4(), _C.h4),
      n = 6,
      l = e.w - 2 * n - 10,
      o = e.h - 2 * n,
      g = Math.max(4, l * 0.035),
      ch = Math.min(o - 2, ((l - 2 * g) / 3) * 1.5),
      cw = ch / 1.5,
      pitch = ch + 2 * n + 6;
    return { e, n, cw, ch, g, pitch, x0: e.x + e.w / 2 - 5 - (cw + g), yc: e.y + e.h / 2 };
  }

function JM(t) {
    const c = v122L(),
      s = (_C.Vl && _C.Vl.scroll) || 0;
    return (h, y) => ({ x: c.x0 + y * (c.cw + c.g), y: c.yc + h * c.pitch - s, w: c.cw, h: c.ch });
  }

function v122S(t, C, T, n) {
    const c = v122L(),
      R = Math.max(1, C),
      mx = (R - 1) * c.pitch;
    ((t.pitch = c.pitch),
      (t.maxS = mx),
      (_C.w.ps.tray = { x: c.e.x + 2, y: c.e.y + 2, w: c.e.w - 4, h: c.e.h - 4 }),
      t.scroll == null && (t.scroll = 0),
      T && t.autoG !== t.gi && ((t.autoG = t.gi), (t.scrollTo = t.gi * c.pitch)));
    const dt2 = Math.min(0.1, Math.max(0, (n - (t.sT || n)) / 1e3));
    ((t.sT = n),
      t.drag ||
        (t.scrollTo != null &&
          ((t.scrollTo = Math.max(0, Math.min(mx, t.scrollTo))),
          (t.scroll += (t.scrollTo - t.scroll) * (1 - Math.exp(-dt2 / 0.08))),
          Math.abs(t.scrollTo - t.scroll) < 0.3 && (t.scroll = t.scrollTo)),
        (t.scroll = Math.max(0, Math.min(mx, t.scroll)))));
    ((_C.w.ps.scroll = t.scroll), (_C.w.ps.maxS = mx), (_C.w.ps.pitch = c.pitch), (_C.w.ps.card = { w: c.cw, h: c.ch }));
    return JM(t);
  }

function v122Bar(t, C) {
    if (C < 2) return;
    const tr = _C.w.ps.tray,
      x = tr.x + tr.w - 6,
      y = tr.y + 6,
      h = tr.h - 12,
      th = Math.max(14, h / C),
      p = t.maxS > 0 ? t.scroll / t.maxS : 0;
    ((_C.a.fillStyle = "rgba(127,227,255,0.15)"),
      _C.a.fillRect(x, y, 3, h),
      (_C.a.fillStyle = "rgba(127,227,255,0.8)"),
      _C.a.fillRect(x, y + (h - th) * p, 3, th));
  }

function v122Head(e) {
    const sn = (v) => Math.round(v * 2) / 2,
      ty = sn(_C.bl(e, [0, 50, 0, 0]).y - 5.5);
    _C.a.save();
    const gr = _C.a.createRadialGradient(_C.S / 2, ty + 8, 4, _C.S / 2, ty + 8, 90);
    (gr.addColorStop(0, "rgba(0,0,0,0.45)"),
      gr.addColorStop(1, "rgba(0,0,0,0)"),
      (_C.a.fillStyle = gr),
      _C.a.fillRect(_C.S / 2 - 100, ty - 16, 200, 48),
      _C.a.restore(),
      _C.G("PACK OPENING", _C.S / 2 + 1, ty + 1, 2, "rgba(0,0,0,0.75)", 1),
      _C.G("PACK OPENING", _C.S / 2, ty, 2, _C.tt, 1));
    const b = _C.bl(e, _C.GM),
      x = sn(b.x + 2),
      y = sn(b.y + 2),
      w = sn(b.w - 4),
      h = sn(b.h - 4),
      cx = sn(x + w / 2),
      cy = sn(y + h / 2);
    (_C.a.save(),
      (_C.a.fillStyle = "rgba(4,8,12,0.55)"),
      _C.a.beginPath(),
      _C.a.roundRect ? _C.a.roundRect(x, y, w, h, 5) : _C.a.rect(x, y, w, h),
      _C.a.fill(),
      (_C.a.strokeStyle = "rgba(127,227,255,0.85)"),
      (_C.a.lineWidth = 1),
      _C.a.beginPath(),
      _C.a.roundRect ? _C.a.roundRect(x + 0.5, y + 0.5, w - 1, h - 1, 4.5) : _C.a.rect(x + 0.5, y + 0.5, w - 1, h - 1),
      _C.a.stroke(),
      (_C.a.fillStyle = _C.tt),
      _C.a.fillRect(cx - 6, cy - 1, 13, 2));
    for (let k = 1; k <= 5; k++) (_C.a.fillRect(cx - 6 + k, cy - 1 - k, 2, 2), _C.a.fillRect(cx - 6 + k, cy - 1 + k, 2, 2));
    _C.a.restore();
  }

function v122Crimp(g, x, y, w, h) {
    const p = _C.j.packArt;
    if (!p || !p.width) return;
    const f = 0.13;
    g.drawImage(p, 0, 0, p.width, p.height * f, x, y, w, h * f);
  }

function v122Lit(g, x, y, w, h) {
    (g.save(), (g.globalCompositeOperation = "source-atop"));
    const v = g.createLinearGradient(0, y, 0, y + h);
    (v.addColorStop(0, "rgba(255,200,140,0.18)"),
      v.addColorStop(0.3, "rgba(255,200,140,0.05)"),
      v.addColorStop(0.7, "rgba(0,0,0,0.04)"),
      v.addColorStop(1, "rgba(0,0,0,0.34)"),
      (g.fillStyle = v),
      g.fillRect(x, y, w, h));
    const hz = g.createLinearGradient(x, 0, x + w, 0);
    (hz.addColorStop(0, "rgba(0,0,0,0.2)"),
      hz.addColorStop(0.1, "rgba(0,0,0,0)"),
      hz.addColorStop(0.9, "rgba(0,0,0,0)"),
      hz.addColorStop(1, "rgba(0,0,0,0.2)"),
      (g.fillStyle = hz),
      g.fillRect(x, y, w, h),
      g.restore());
  }

const v122ySrc = {
    po3w: "./assets/snd_019_po3w.ogg",
    po3e: "./assets/snd_020_po3e.ogg",
    whoosh: "./assets/snd_021_whoosh.wav",
    wood: "./assets/snd_022_wood.ogg",
    tear: "./assets/snd_023_tear.ogg",
    sink: "./assets/snd_024_sink.ogg",
    poof: "./assets/snd_025_poof.ogg",
    flick: "./assets/snd_026_flick.ogg",
    shimmer: "./assets/snd_027_shimmer.ogg",
    legendary: "./assets/snd_028_legendary.mp3",
  };

const v122yB = {};

let v122yQ = [];

let v122yLd = false;

function v122yLoad() {
    if (v122yLd || !_C.ut) return;
    v122yLd = true;
    for (const k in v122ySrc) {
      try {
        const _s = v122ySrc[k],
          _ok = (b) => {
            v122yB[k] = b;
            v122yQ.filter((q) => q[0] === k).forEach((q) => v122yGo(k, q[1], q[2]));
            v122yQ = v122yQ.filter((q) => q[0] !== k);
          };
        if (_s.startsWith("data:")) {
          const e = atob(_s.split(",")[1]),
            n = new Uint8Array(e.length);
          for (let c = 0; c < e.length; c++) n[c] = e.charCodeAt(c);
          _C.ut.decodeAudioData(n.buffer, _ok, () => {});
        } else {
          fetch(_s)
            .then((r) => r.arrayBuffer())
            .then((buf) => _C.ut.decodeAudioData(buf, _ok, () => {}))
            .catch(() => {});
        }
      } catch {}
    }
  }

function v122yGo(k, g, dl) {
    if (!_C.ut || !v122yB[k]) return;
    try {
      _C.ut.state === "suspended" && _C.ut.resume().catch(() => {});
      const n = _C.ut.createBufferSource();
      n.buffer = v122yB[k];
      const l = _C.ut.createGain();
      l.gain.value = g;
      (n.connect(l), l.connect(_C.$l), n.start(_C.ut.currentTime + (dl || 0)), (_C.R.v122ySnd = _C.R.v122ySnd || []).push(k));
    } catch {}
  }

const v122LegSrc = v122ySrc.legendary;

function v122RevealCue(z, n) {
    if (!z.face || z.flipAt == null || z.v122cued || n - z.flipAt < 140) return;
    z.v122cued = !0;
    if (z.r !== 2 && z.r !== 3) return;
    const faceAt = z.flipAt + 140;
    const rec = {
      cue: z.r === 2 ? "shimmer" : "legendary",
      r: z.r,
      id: z.id,
      flipAt: +z.flipAt.toFixed(1),
      faceUpAt: +faceAt.toFixed(1),
      firedAt: +n.toFixed(1),
      lateMs: +(n - faceAt).toFixed(1),
    };
    if (z.r === 2) _C.v122yP("shimmer", 0.22);
    else {
      rec.silent = !v122LegSrc;
      (_C.R.v122ySnd = _C.R.v122ySnd || []).push("legendary:slot" + (v122LegSrc ? "" : "(silent)"));
      if (v122LegSrc) _C.v122yP("legendary", 0.22);
    }
    (_C.R.v122Cue = _C.R.v122Cue || []).push(rec);
    (window.__v122Cue = window.__v122Cue || []).push(rec);
  }

function v122CardClink(t) {
    if (!_C.ut || !_C.Ot.sound || _C.dt <= 0) return;
    (_C.dt--, _C.Xf++);
    (_C.tn(3250, 0.3, 0.12 * t), _C.tn(5550, 0.18, 0.06 * t), _C.tn(160, 0.1, 0.25 * t, "sine", 0, 70));
  }

function v122CardTink(t) {
    if (!_C.ut || !_C.Ot.sound || _C.dt <= 0) return;
    (_C.dt--, _C.Xf++);
    _C.tn(2600, 0.11, 0.028 * t);
  }

function v122RareClink() {
    if (!_C.ut || !_C.Ot.sound || _C.dt <= 0) return;
    (_C.dt--, _C.Xf++);
    const a = 350,
      b = 450,
      k = 0.749154;
    (_C.tn((2900 + a) * k, 0.3, 0.12 * 0.7, "sine", 0),
      _C.tn((5100 + b) * k, 0.18, 0.06 * 0.7, "sine", 0),
      _C.tn(160 * k, 0.1, 0.25 * 0.7, "sine", 0, 70 * k));
    (_C.tn(2900 + a, 0.3, 0.12 * 0.7, "sine", 0.08),
      _C.tn(5100 + b, 0.18, 0.06 * 0.7, "sine", 0.08),
      _C.tn(160, 0.1, 0.25 * 0.7, "sine", 0.08, 70));
    (_C.R.v122ySnd = _C.R.v122ySnd || []).push("rareClink");
  }

function v122DeepClink() {
    if (!_C.ut || !_C.Ot.sound) return;
    (_C.tn(1625, 0.3, 0.12 * 0.7),
      _C.tn(2775, 0.18, 0.06 * 0.7),
      _C.tn(80, 0.1, 0.25 * 0.7, "sine", 0, 35),
      (_C.R.v122ySnd = _C.R.v122ySnd || []).push("deepClink"));
  }

function v122yP(k, g, dl) {
    if (!_C.ut || !_C.Ot.sound) return;
    _C.v122yLoad();
    if (v122yB[k]) v122yGo(k, g, dl);
    else v122yQ.push([k, g, dl || 0]);
  }

function QM() {
    _C.v122yLoad();
    const t = _C.Vl;
    if (t && t.phase !== "clip") {
      const d3y = _C.yo;
      if (d3y && _C.Ll !== "failed" && !d3y.error && d3y.readyState >= 2 && d3y.paused && !d3y.seeking) {
        v122IdleF();
        if (Math.abs(d3y.currentTime - 1.625) > 0.01)
          try {
            d3y.currentTime = 1.625;
          } catch {}
      }
    }
    if (!t) {
      _C.Hy();
      return;
    }
    (_C._e > 0 && t.sel > _C._e && t.phase === "idle" && (t.sel = _C._e), t.sel < 1 && (t.sel = 1));
    const e = _C.p4(),
      n = performance.now();
    _C.w.ps = {};
    const l = t.phase !== "idle",
      o = l && t.clip && tA(t);
    let i = _C.j.v119ePackSec;
    ((_C.a.fillStyle = "rgb(2,4,6)"), _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8), window.__POR && window.__POR.stage(t, n));
    const c = _C.bl(e, Dy);
    let s = 0;
    if (l) {
      const D = _C.yo;
      if (t.clip && D && _C.Ll !== "failed" && !D.error) {
        s = D.currentTime;
        {
          const v122kR =
            s < 1.625 ? 9.6 : s >= 3.82 && s < 4.7 ? (t.rate / 1.25) * 1.21 : s < 3.82 ? t.rate : t.rate / 1.25;
          if (Math.abs(D.playbackRate - v122kR) > 1e-6) D.playbackRate = v122kR;
        }
        const W = n - t.t;
        (W > 1800 * 1 && s < 0.05 && W > 1800 && ((t.clip = !1), _C._0()), t.clip && s >= bd && Wy());
      }
      (t.clip ||
        ((s = (() => {
          const w = 1.625 + ((n - t.t) / 1e3) * t.rate,
            A = 3.82,
            B = 4.7,
            F = 1.21;
          if (w <= A) return w;
          const wB = A + (B - A) / F;
          return w <= wB ? A + (w - A) * F : B + (w - wB);
        })()),
        s >= bd && Wy()),
        !t.sndDrop && s >= 1.625 && ((t.sndDrop = !0), _C.v122yP("po3w", 0.34)),
        !t.sndEnd && s >= 3.25 && ((t.sndEnd = !0), _C.v122yP("po3e", 0.36)));
    }
    const d = _C.bl(e, KM);
    const h = t.devTest ? "TEST MODE - PACKS: \u221e" : "PACKS: " + _C._e,
      y = _C.Tn(h, d.w - 12, 1.2, "S"),
      x = _C.bl(e, [0, 1051, 0, 24]);
    _C.w.ps.count = { txt: h, y: x.y, h: x.h };
    const g = d.y + 3,
      b = d.h - 6,
      m = 2,
      k = (d.w - 8 - m * 9) / 10;
    _C.w.ps.nums = [];
    for (let D = 1; D <= 10; D++) {
      const W = d.x + 4 + (D - 1) * (k + m),
        z = t.devTest || D <= _C._e,
        q = t.sel === D;
      _C.w.ps.nums.push({ x: W, y: g, w: k, h: b, n: D, on: z, sel: q });
    }
    const v = _C.bl(e, VM),
      A = (_C._e > 0 || !!t.devTest) && t.phase === "idle";
    ((_C.w.ps.open = { ...v, on: A }),
      (_C.w.ps.back = _C.bl(e, _C.GM)),
      (_C.w.back = { ..._C.w.ps.back, lab: "BACK" }),
      (_C.w.ps.pack = { ...c }));
    if (t.devTest) {
      _C.w.ps.holo = { x: _C.S - 122, y: 7, w: 116, h: 22 };
    }
    const T = l && t.dropAt != null && t.cur,
      C = Math.max(1, t.groups.length + (T && !t.dropDone ? 1 : 0)),
      H = v122S(t, C, T, n);
    t.groups.forEach((D) => D.forEach((z) => _C.v122RevealCue(z, n)));
    _C.w.slots = [];
    {
      const tr = _C.w.ps.tray;
      (_C.a.save(),
        t.groups.forEach((D, W) =>
          D.forEach((z, q) => {
            const it = H(W, q);
            if (it.y + it.h / 2 < tr.y || it.y - it.h / 2 > tr.y + tr.h) return;
            let rt = -1;
            z.face &&
              ((rt = (z.flipAt != null ? Math.min(1, (n - z.flipAt) / 280) : 1) * 2 - 1), rt < 0 && (rt = rt || -0.06));
            const pt = q === 1 && z.face && (z.r >= 2 || z.holo);
            window.__POR.card(it.x, it.y, it.w, it.h, z, rt, pt);
            const y0 = Math.max(tr.y, it.y - it.h / 2),
              y1 = Math.min(tr.y + tr.h, it.y + it.h / 2);
            y1 - y0 > 12 &&
              _C.w.slots.push({ x: it.x - it.w / 2, y: y0, w: it.w, h: y1 - y0, g: W, i: q, face: !!z.face });
          }),
        ),
        _C.a.restore());
    }
    const I = _C.bl(e, _C.h4);
    if (!t.groups.length && t.phase === "idle") {
      const D = _C._e > 0 ? "PICK HOW MANY, THEN OPEN" : "NO PACKS YET";
      (_C.G(D, _C.S / 2 + 1, I.y + I.h / 2 - 4 + 1.5, 1.5, "rgba(0,0,0,0.85)", 0.9, "T"),
        _C.G(D, _C.S / 2, I.y + I.h / 2 - 4, 1.5, _C.tt, 1, "T"));
    } else if (t.groups.length || T) {
      const D = t.groups.concat(T && t.dropDone ? [t.cur] : []),
        z =
          t.phase === "idle" && D.length && D.every((q) => q.every((it) => it.face))
            ? "TAP A CARD TO ZOOM"
            : "TAP A CARD TO FLIP IT";
      (() => {
        const flying = !!(T && !t.dropDone);
        if (flying) return;
        let pa = 1;
        if (t.landAt != null && n - t.landAt < 900) pa = Math.max(0, Math.min(1, (n - t.landAt - 120) / 380));
        if (pa <= 0) return;
        const py = I.y + I.h - 6 + 1;
        /* v2 spacing: prompt 1 logical px (2 screen px) lower -> more room below the flipped cards */ (_C.a.save(),
          (_C.a.globalAlpha = pa));
        (_C.G(z, _C.S / 2 + 1, py + 1.5, 1.5, "rgba(0,0,0,0.85)", 0.9, "T"), _C.G(z, _C.S / 2, py, 1.5, _C.tt, 1, "T"));
        _C.a.restore();
      })();
    }
    if (T) {
      const D = t.gi;
      let it = !0;
      const R = window.__POR.stageRect();
      const seamX = R.dx + R.dw / 2,
        seamY = R.dy + (486 + (895 - 540) * 0.695) * (R.dh / 1024);
      (t.cur.forEach((rt, pt) => {
        const st = H(D, pt);
        const Mt = 180 + pt * 30,
          _t = Math.max(0, Math.min(1, (n - t.dropAt - Mt) / 860));
        if ((_t < 1 && (it = !1), _t <= 0)) return;
        const eu = 1 - Math.pow(1 - _t, 3);
        const ex = 1 - Math.pow(1 - Math.min(1, _t / 0.55), 2);
        const ey = _t * _t * (3 - 2 * _t);
        const x0 = seamX + (pt - 1) * st.w * 0.3,
          y0 = seamY + st.h * 0.1;
        const sn = x0 + (st.x - x0) * ex;
        const to = y0 + (st.y - y0) * ey;
        const un = 0.34 + 0.66 * eu;
        const gt = (pt - 1) * 0.06 * (1 - eu);
        const fadeIn = Math.min(1, _t / 0.12);
        _C.a.save();
        if (_t < 0.55) {
          (_C.a.beginPath(), _C.a.rect(-4, seamY, _C.S + 8, _C.X - seamY + 4), _C.a.clip());
        }
        ((_C.a.globalAlpha = fadeIn),
          _C.a.translate(sn, to),
          _C.a.rotate(gt),
          window.__POR.card(0, 0, st.w * un, st.h * un, rt, -1, !1),
          _C.a.restore());
      }),
        /* v2: old hole shadow v4(e) (purple half-ellipse arc) removed */ it &&
          !t.dropDone &&
          ((t.dropDone = !0), t.groups.push(t.cur), (t.landAt = n), 0));
    }
    if (
      (l &&
        (t.dropDone && t.resetAt == null && (s >= XM || (!t.clip && s >= bd + 0.9)) && ((t.resetAt = n), _C._0()),
        !t.dropDone && t.dropAt == null && !t.clip && s > bd + 3 && Wy(),
        t.resetAt != null &&
          n - t.resetAt > ((t.clip ? 320 : 240) / 1.25) * (t.total > 1 ? 1.25 : 1) &&
          ((t.cur = null),
          (t.dropDone = !1),
          (t.resetAt = null),
          ((t.phase = "idle"), (t.inAt = n), t.queue > 0 && (_C._e > 0 || t.devTest) ? (t.pileNext = n) : (t.queue = 0)))),
      t.pileNext != null && t.phase === "idle" && n - t.pileNext >= 950 && ((t.pileNext = null), _C.x4()),
      l && t.total > 1 && _C.G("PACK " + t.done + " / " + t.total, _C.S / 2, _C.bl(e, [0, 118, 0, 20]).y, 1.2, _C.tt, 1, "S"),
      t.msg)
    )
      if (n - t.msg.t > 2400) t.msg = null;
      else {
        const W = t.msg.txt,
          z = _C.Tn(W, _C.S - 60, 1.3, "S"),
          q = Math.min(_C.S - 24, _C.wt(W, z, "S") + 28),
          it = 32,
          rt = _C.S / 2 - q / 2,
          pt = _C.X / 2 - it / 2;
        ((_C.a.fillStyle = "rgba(8,10,18,0.95)"),
          _C.a.fillRect(rt, pt, q, it),
          (_C.a.strokeStyle = t.msg.bad ? "#ff8a7a" : _C.tt),
          (_C.a.lineWidth = 1.5),
          _C.a.strokeRect(rt + 0.5, pt + 0.5, q - 1, it - 1),
          _C.G(W, _C.S / 2, pt + (it - 7 * z) / 2, z, t.msg.bad ? "#ff8a7a" : _C.tt, 1, "S"),
          (_C.w.ps.msg = { txt: W, x: rt, y: pt, w: q, h: it }));
      }
    ((_C.w.ps.phase = t.phase),
      (_C.w.ps.sel = t.sel),
      (_C.w.ps.held = _C._e),
      (_C.w.ps.ct = s),
      (_C.w.ps.groups = t.groups.map((D) => D.map((W) => ({ id: W.id, r: W.r, face: !!W.face, holo: !!W.holo })))));
  }

const qM = [202, 624, 320, 18],
    ZM = 771;

function _y(t) {
    const e = _C.bl(t, qM);
    return { cx: e.x + e.w / 2, cy: e.y + e.h / 2, rx: e.w / 2, ry: e.h / 2, front: _C.bl(t, [0, ZM, 0, 0]).y };
  }

function w4(t) {
    const e = _y(t);
    _C.a.save();
    {
      (_C.a.translate(e.cx, e.cy + 1), _C.a.scale(1, 0.2));
      const sg = _C.a.createRadialGradient(0, 0, e.rx * 0.35, 0, 0, e.rx * 1.3);
      (sg.addColorStop(0, "rgba(0,0,0,0.55)"),
        sg.addColorStop(0.6, "rgba(0,0,0,0.25)"),
        sg.addColorStop(1, "rgba(0,0,0,0)"),
        (_C.a.fillStyle = sg),
        _C.a.beginPath(),
        _C.a.arc(0, 0, e.rx * 1.3, 0, Math.PI * 2),
        _C.a.fill());
    }
    (_C.a.restore(),
      _C.a.save(),
      (_C.a.fillStyle = "rgba(0,0,0,0.28)"),
      _C.a.beginPath(),
      _C.a.ellipse(e.cx, e.cy + 0.6, e.rx + 2.2, e.ry + 1.4, 0, 0, Math.PI * 2),
      _C.a.fill(),
      _C.a.beginPath(),
      _C.a.ellipse(e.cx, e.cy, e.rx, e.ry, 0, 0, Math.PI * 2),
      _C.a.clip());
    const n = _C.a.createLinearGradient(0, e.cy - e.ry, 0, e.cy + e.ry);
    (n.addColorStop(0, "rgb(28,14,40)"),
      n.addColorStop(0.35, "rgb(9,4,14)"),
      n.addColorStop(1, "rgb(2,1,4)"),
      (_C.a.fillStyle = n),
      _C.a.fillRect(e.cx - e.rx, e.cy - e.ry, e.rx * 2, e.ry * 2),
      (_C.a.fillStyle = "rgba(120,70,160,0.35)"),
      _C.a.fillRect(e.cx - e.rx, e.cy - e.ry, e.rx * 2, 0.8),
      _C.a.restore(),
      _C.a.save(),
      (_C.a.strokeStyle = "rgba(205,160,235,0.42)"),
      (_C.a.lineWidth = 0.7),
      _C.a.beginPath(),
      _C.a.ellipse(e.cx, e.cy, e.rx, e.ry, 0, 0.15, Math.PI - 0.15),
      _C.a.stroke(),
      _C.a.restore());
  }

function v122P(t, s) {
    return t && t.brk ? Math.max(0, Math.min(1, (s - bd) / (XM - bd - 0.12))) : 0;
  }

function v122Suck(img, sx, sy, sw, sh, dx, dy, dw, dh, ys, hx, hy, p, z) {
    if (p <= 0 || ys >= dy + dh) {
      ((_C.a.globalAlpha = z), _C.a.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh));
      return;
    }
    const ky = sh / dh,
      top = Math.max(dy, ys);
    top > dy && ((_C.a.globalAlpha = z), _C.a.drawImage(img, sx, sy, sw, (top - dy) * ky, dx, dy, dw, top - dy));
    const q0 = ys + (1 - 2 * p) * (hy - ys),
      y1 = Math.max(top, Math.min(dy + dh, q0));
    y1 > top &&
      ((_C.a.globalAlpha = z), _C.a.drawImage(img, sx, sy + (top - dy) * ky, sw, (y1 - top) * ky, dx, top, dw, y1 - top));
    const st = 1.25;
    for (let y = y1; y < dy + dh; y += st) {
      const d = (y - ys) / (hy - ys),
        q = 2 * p - 1 + d;
      if (q >= 1) continue;
      const hh = Math.min(st, dy + dh - y);
      if (q <= 0) {
        ((_C.a.globalAlpha = z), _C.a.drawImage(img, sx, sy + (y - dy) * ky, sw, hh * ky, dx, y, dw, hh + 0.3));
        continue;
      }
      const eq = q * q * (3 - 2 * q),
        wf = 1 - eq,
        ny = y + (hy - y) * eq,
        sw2 = Math.sin(q * Math.PI) * dw * 0.045 * (1 - eq) * Math.sin(y * 0.11 + p * 9),
        nx = hx + (dx - hx) * wf + sw2;
      ((_C.a.globalAlpha = z * (1 - eq * eq)),
        _C.a.drawImage(
          img,
          sx,
          sy + (y - dy) * ky,
          sw,
          hh * ky,
          nx,
          ny,
          dw * wf,
          Math.max(0.35, hh * Math.max(0.3, wf)) + 0.25,
        ));
    }
  }

function v122Vortex(e, p, z) {
    const I = Math.pow(Math.sin(Math.min(1, p * 1.08) * Math.PI), 0.6);
    if (I <= 0.01) return;
    const H = _y(e),
      now = performance.now() / 1e3;
    (_C.a.save(), (_C.a.globalAlpha = z * I * 0.55));
    const gr = _C.a.createRadialGradient(H.cx, H.cy, 0, H.cx, H.cy, H.rx * 1.25);
    (gr.addColorStop(0, "rgba(150,80,230,0)"),
      gr.addColorStop(0.7, "rgba(150,80,230,0.55)"),
      gr.addColorStop(1, "rgba(150,80,230,0)"),
      _C.a.translate(H.cx, H.cy),
      _C.a.scale(1, (H.ry * 1.6) / (H.rx * 1.25)),
      _C.a.translate(-H.cx, -H.cy),
      (_C.a.fillStyle = gr),
      _C.a.beginPath(),
      _C.a.arc(H.cx, H.cy, H.rx * 1.25, 0, Math.PI * 2),
      _C.a.fill(),
      _C.a.restore(),
      _C.a.save(),
      _C.a.beginPath(),
      _C.a.ellipse(H.cx, H.cy, H.rx, H.ry, 0, 0, Math.PI * 2),
      _C.a.clip(),
      (_C.a.fillStyle = "rgba(0,0,0," + 0.85 * I * z + ")"),
      _C.a.fillRect(H.cx - H.rx, H.cy - H.ry, H.rx * 2, H.ry * 2),
      _C.a.translate(H.cx, H.cy),
      _C.a.scale(1, H.ry / H.rx),
      (_C.a.lineWidth = Math.max(1, H.rx * 0.05)));
    for (let i = 0; i < 4; i++) {
      ((_C.a.strokeStyle = "rgba(196,130,255," + 0.75 * I * z + ")"), _C.a.beginPath());
      for (let j = 0; j <= 24; j++) {
        const r = H.rx * (1 - j / 24),
          th = now * 7 + (i * Math.PI) / 2 + (j / 24) * 3.6,
          px = Math.cos(th) * r,
          py = Math.sin(th) * r;
        j ? _C.a.lineTo(px, py) : _C.a.moveTo(px, py);
      }
      _C.a.stroke();
    }
    _C.a.restore();
  }

let v122BD = null;

function v122Back() {
    if (v122BD) return v122BD;
    const i = _C.j.v119ePackSec;
    if (!i || !i.width) return null;
    const k = i.width / 720,
      c = document.createElement("canvas");
    ((c.width = Math.round(280 * k)), (c.height = Math.round(504 * k)));
    const g = c.getContext("2d", { willReadFrequently: !0 });
    for (let x = 0; x < 280; x++) {
      const r = 279 - x,
        m = r % 120,
        sx = 504 + (m < 60 ? m : 119 - m),
        mt = x % 112,
        tx = 560 + (mt < 56 ? mt : 111 - mt);
      (g.drawImage(i, sx * k, 180 * k, k, 406 * k, x * k, 0, k + 0.6, 406 * k),
        g.drawImage(i, tx * k, 586 * k, k, 98 * k, x * k, 406 * k, k + 0.6, 98 * k));
    }
    try {
      const wh = Math.round(406 * k),
        cw = c.width,
        dd = g.getImageData(0, 0, cw, wh),
        px = dd.data,
        rc = Math.max(1, Math.round(56 * k));
      for (let y = 0; y < wh; y++) {
        let R = 0,
          G2 = 0,
          B2 = 0;
        for (let x = cw - rc; x < cw; x++) {
          const o = (y * cw + x) * 4;
          ((R += px[o]), (G2 += px[o + 1]), (B2 += px[o + 2]));
        }
        ((R /= rc), (G2 /= rc), (B2 /= rc));
        for (let x = 0; x < cw; x++) {
          const o = (y * cw + x) * 4,
            f = Math.min(1, (cw - 1 - x) / (10 * k));
          ((px[o] = px[o] * (1 - f) + R * f),
            (px[o + 1] = px[o + 1] * (1 - f) + G2 * f),
            (px[o + 2] = px[o + 2] * (1 - f) + B2 * f));
        }
      }
      g.putImageData(dd, 0, 0);
    } catch {}
    return (v122BD = c);
  }

let v122TB = null;

function v122Tab() {
    if (v122TB) return v122TB;
    const i = _C.j.v119ePackSec;
    if (!i || !i.width) return null;
    const k = i.width / 720,
      c = document.createElement("canvas");
    ((c.width = Math.round(358 * k)), (c.height = Math.round(98 * k)));
    const g = c.getContext("2d");
    for (let x = 0; x < 358; x++) {
      const mt = x % 112,
        tx = 560 + (mt < 56 ? mt : 111 - mt);
      ((g.globalAlpha = x < 318 ? 1 : Math.max(0, 1 - (x - 318) / 40)),
        g.drawImage(i, tx * k, 586 * k, k, 98 * k, x * k, 0, k + 0.6, 98 * k));
    }
    return (v122TB = c);
  }

const v122PL = new Image();

v122PL.src = "./assets/img_209_src.png";

function v122Plate(e, al) {
    if (!0 || al <= 0 || !v122PL.complete || !v122PL.naturalWidth) return;
    const r = _C.bl(e, [186, 150, 380, 566]);
    ((_C.a.globalAlpha = al), _C.a.drawImage(v122PL, r.x, r.y, r.w, r.h), (_C.a.globalAlpha = 1));
  }

function v122Smoke(e, age) {
    if (age < 0 || age > 950) return;
    const c = _C.bl(e, Dy),
      cx = c.x + c.w / 2,
      cy = c.y + c.h * 0.55,
      u = age / 1e3;
    const A = age < 110 ? age / 110 : age < 380 ? 1 : Math.max(0, 1 - (age - 380) / 570);
    _C.a.save();
    for (let i = 0; i < 70; i++) {
      const h1 = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1,
        h2 = Math.abs(Math.sin(i * 78.233) * 12345.678) % 1,
        h3 = Math.abs(Math.sin(i * 39.425) * 24680.13) % 1,
        ang = (i / 70) * 6.283 + h1 * 0.6,
        rad = Math.sqrt(h2);
      const x = cx + Math.cos(ang) * rad * c.w * 0.5 * (1 + u * 0.5),
        y = cy + Math.sin(ang) * rad * c.h * 0.5 * (1 + u * 0.35) - u * c.h * 0.18 * (0.5 + h3),
        sz = Math.round(c.w * (0.2 + h3 * 0.18) * (1 + u * 0.8) * 2) / 2,
        al = A * (0.75 + h1 * 0.25);
      ((_C.a.fillStyle = "rgba(255,255,255," + (0.92 * al).toFixed(3) + ")"),
        _C.a.fillRect(Math.round(x - sz / 2), Math.round(y - sz / 2), sz, sz),
        (_C.a.fillStyle = "rgba(214,214,222," + (0.55 * al).toFixed(3) + ")"),
        _C.a.fillRect(
          Math.round(x - sz / 4),
          Math.round(y - sz / 4 + sz * 0.12),
          Math.max(1, sz / 2),
          Math.max(1, sz / 2),
        ));
    }
    _C.a.restore();
  }

function v122E(x) {
    return x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
  }

function v122In() {
    return 1;
    const t = _C.Vl;
    return t && t.done > 1 && t.t ? Math.min(1, Math.max(0, (performance.now() - t.t - 220) / 160)) : 1;
  }

function v122D(D, it, e, p) {
    p <= 0 && ((_C.a.globalAlpha = v122In()), _C.a.drawImage(D, it.x, it.y, it.w, it.h), (_C.a.globalAlpha = 1));
  }

let v122Mk = null,
    v122C1 = null,
    v122C2 = null;

function v122BH(f, W, z, t, s, e) {
    const p = v122P(t, s);
    if (p <= 0) {
      _C.a.save();
      const cr = _C.bl(e, Dy);
      if (_C.j.packArt && _C.j.packArt.width) {
        const M = v122Mk || (v122Mk = document.createElement("canvas"));
        const v122S0 = Math.max(1, Math.min(6, (f.width || f.videoWidth || 576) / Math.max(1, W.w)));
        const mw = Math.max(1, Math.ceil(cr.w * v122S0)),
          mh = Math.max(1, Math.ceil(cr.h * v122S0));
        if (M.width !== mw || M.height !== mh) {
          M.width = mw;
          M.height = mh;
        }
        const g = M.getContext("2d");
        g.setTransform(v122S0, 0, 0, v122S0, 0, 0);
        g.globalCompositeOperation = "source-over";
        g.globalAlpha = 1;
        g.clearRect(0, 0, mw, mh);
        g.imageSmoothingEnabled = !0;
        v122Crimp(g, 0, 0, cr.w, cr.h);
        g.drawImage(f, W.x - cr.x, W.y - cr.y, W.w, W.h);
        g.globalCompositeOperation = "destination-in";
        g.drawImage(_C.j.packArt, 0, 0, cr.w, cr.h);
        g.globalCompositeOperation = "source-over";
        v122Lit(g, 0, 0, cr.w, cr.h);
        _C.a.globalAlpha = z * v122In();
        _C.a.imageSmoothingEnabled = !0;
        _C.a.drawImage(M, cr.x, cr.y, cr.w, cr.h);
      } else {
        _C.a.globalAlpha = z * v122In();
        _C.a.drawImage(f, W.x, W.y, W.w, W.h);
      }
      _C.a.restore();
      return;
    }
    if (p >= 1 || z <= 0 || t.phase === "gap") return;
    const H = _y(e),
      it = _C.bl(e, UM),
      D = _C.j.v119kPackClean,
      fw = f.width || 576,
      fh = f.height || 864,
      k = W.w / fw;
    const L = v122C1 || (v122C1 = document.createElement("canvas"));
    (L.width !== fw || L.height !== fh) && ((L.width = fw), (L.height = fh));
    const g = L.getContext("2d");
    (g.setTransform(1, 0, 0, 1, 0, 0),
      (g.globalCompositeOperation = "source-over"),
      (g.globalAlpha = 1),
      g.clearRect(0, 0, fw, fh),
      (g.imageSmoothingEnabled = !0));
    if (!1 && D && D.width) {
      (g.drawImage(D, (it.x - W.x) / k, (it.y - W.y) / k, it.w / k, it.h / k),
        (g.globalCompositeOperation = "destination-in"));
      const tg = g.createLinearGradient(0, fh * 0.54, 0, fh * 0.65);
      (tg.addColorStop(0, "rgba(0,0,0,1)"),
        tg.addColorStop(1, "rgba(0,0,0,0)"),
        (g.fillStyle = tg),
        g.fillRect(0, 0, fw, fh),
        (g.globalCompositeOperation = "source-over"));
    }
    {
      const cr = _C.bl(e, Dy);
      v122Crimp(g, (cr.x - W.x) / k, (cr.y - W.y) / k, cr.w / k, cr.h / k);
    }
    g.drawImage(f, 0, 0, fw, fh);
    if (_C.j.packArt && _C.j.packArt.width) {
      const cr = _C.bl(e, Dy);
      g.globalCompositeOperation = "destination-in";
      g.drawImage(_C.j.packArt, (cr.x - W.x) / k, (cr.y - W.y) / k, cr.w / k, cr.h / k);
      g.globalCompositeOperation = "source-over";
      v122Lit(g, (cr.x - W.x) / k, (cr.y - W.y) / k, cr.w / k, cr.h / k);
    }
    const T = _C.a.getTransform(),
      m = Math.max(1, Math.hypot(T.a, T.b)),
      rx0 = W.x - 4,
      ry0 = W.y - 4,
      rw = W.w + 8,
      rh = H.cy + H.ry + 4 - ry0,
      M = v122C2 || (v122C2 = document.createElement("canvas")),
      cw = Math.ceil(rw * m),
      chh = Math.ceil(rh * m);
    (M.width !== cw || M.height !== chh) && ((M.width = cw), (M.height = chh));
    const q = M.getContext("2d");
    (q.setTransform(1, 0, 0, 1, 0, 0),
      (q.globalCompositeOperation = "source-over"),
      (q.globalAlpha = 1),
      q.clearRect(0, 0, cw, chh),
      (q.imageSmoothingEnabled = !0),
      q.setTransform(m, 0, 0, m, -rx0 * m, -ry0 * m));
    const P = v122E(p / 0.22),
      e2 = Math.pow(Math.max(0, (p - 0.05) / 0.95), 1.65),
      span = Math.max(1, H.cy - W.y),
      dep = e2 * span * 1.12,
      R = Math.max(8, (H.cy - it.y) * 0.55),
      rhw = Math.min(1, (H.rx * 1.8) / it.w),
      sc = 1 - 0.5 * e2,
      st = 3;
    for (let v = 0; v < fh; v += st) {
      const y = W.y + v * k,
        r = (y - W.y) / span,
        y1 = y + dep * (0.88 + 0.3 * r),
        y2 = y1 + st * k * (1 + (dep * 0.3) / span);
      if (y1 > H.cy + H.ry + 2) break;
      const c = 1 - Math.max(0, Math.min(1, (H.cy - y1) / R)),
        wf = sc * (1 - P * (1 - rhw) * v122E(c)) * (1 - 0.6 * P * v122E((y1 - (H.cy - R * 0.3)) / (R * 0.3 + H.ry))),
        dw = W.w * wf,
        dx = H.cx + (W.x - H.cx) * wf;
      q.drawImage(L, 0, v, fw, st, dx, y1, dw, y2 - y1 + 0.6);
    }
    q.globalCompositeOperation = "source-atop";
    const gd = q.createLinearGradient(0, H.cy - R * 1.1, 0, H.cy + H.ry);
    (gd.addColorStop(0, "rgba(2,1,4," + 0.18 * e2 + ")"),
      gd.addColorStop(0.7, "rgba(2,1,4," + (0.25 + 0.35 * P) + ")"),
      gd.addColorStop(1, "rgba(2,1,4,0.97)"),
      (q.fillStyle = gd),
      q.fillRect(rx0, ry0, rw, rh));
    _C.a.save();
    const v122K = v122E((p - 0.74) / 0.08);
    if (v122K > 0) {
      (q.save(), (q.globalCompositeOperation = "destination-out"), (q.globalAlpha = v122K));
      const eg = q.createLinearGradient(0, H.cy - 4, 0, H.cy);
      (eg.addColorStop(0, "rgba(0,0,0,1)"),
        eg.addColorStop(1, "rgba(0,0,0,0)"),
        (q.fillStyle = eg),
        q.fillRect(rx0, ry0, rw, H.cy - ry0),
        q.restore());
    }
    const I = Math.pow(Math.sin(Math.min(1, p) * Math.PI), 0.6);
    if (I > 0.01) {
      (_C.a.translate(H.cx, H.cy), _C.a.scale(1, (H.ry * 2.2) / (H.rx * 1.35)));
      const hg = _C.a.createRadialGradient(0, 0, H.rx * 0.6, 0, 0, H.rx * 1.35);
      (hg.addColorStop(0, "rgba(0,0,0," + 0.45 * I * z + ")"),
        hg.addColorStop(1, "rgba(0,0,0,0)"),
        (_C.a.fillStyle = hg),
        _C.a.beginPath(),
        _C.a.arc(0, 0, H.rx * 1.35, 0, Math.PI * 2),
        _C.a.fill(),
        _C.a.setTransform(T));
    }
    (_C.a.beginPath(),
      _C.a.rect(-4, -4, _C.S + 8, H.cy + 4),
      _C.a.ellipse(H.cx, H.cy, H.rx, H.ry, 0, 0, Math.PI * 2),
      _C.a.clip(),
      (_C.a.globalAlpha = z * (1 - v122E((p - 0.88) / 0.12))),
      (_C.a.imageSmoothingEnabled = !0),
      _C.a.drawImage(M, rx0, ry0, cw / m, chh / m),
      _C.a.restore());
  }

function v4(t) {
    const e = _y(t);
    (_C.a.save(), _C.a.beginPath(), _C.a.ellipse(e.cx, e.cy, e.rx, e.ry, 0, 0, Math.PI * 2), _C.a.clip());
    const n = _C.a.createLinearGradient(0, e.cy - e.ry, 0, e.cy + e.ry);
    (n.addColorStop(0, "rgba(0,0,0,0)"),
      n.addColorStop(0.45, "rgba(2,1,4,0.55)"),
      n.addColorStop(1, "rgba(2,1,4,0.96)"),
      (_C.a.fillStyle = n),
      _C.a.fillRect(e.cx - e.rx, e.cy - e.ry, e.rx * 2, e.ry * 2),
      _C.a.restore(),
      _C.a.save(),
      (_C.a.strokeStyle = "rgba(205,160,235,0.42)"),
      (_C.a.lineWidth = 0.7),
      _C.a.beginPath(),
      _C.a.ellipse(e.cx, e.cy, e.rx, e.ry, 0, 0.15, Math.PI - 0.15),
      _C.a.stroke(),
      _C.a.restore());
  }

function k4(t) {
    const e = _y(t);
    (_C.a.beginPath(),
      _C.a.rect(-4, -4, _C.S + 8, e.cy + 4),
      _C.a.ellipse(e.cx, e.cy, e.rx, e.ry, 0, 0, Math.PI * 2),
      _C.a.rect(-4, e.front, _C.S + 8, _C.X - e.front + 4),
      _C.a.clip());
  }

function tA(t) {
    return !0;
  }

function eA(t, e) {
    const n = _C.Vl,
      l = n.groups[t],
      o = l && l[e];
    return !o || o.face
      ? !1
      : ((o.face = 1),
        (o.flipAt = performance.now()),
        (_C.dt += 2),
        o.r === 2 ||
          o.r === 3 ||
          (o.r === 1 && !o.holo ? _C.v122RareClink() : o.holo ? _C.U("win", 0.9) : _C.v122CardClink(0.7)),
        !0);
  }

function nA(t) {
    const e = _C.Vl;
    if (!e) return !0;
    const n = (l, o) => l && t.x >= l.x - o && t.x <= l.x + l.w + o && t.y >= l.y - o && t.y <= l.y + l.h + o;
    if (_C.Ut) return ((_C.Ut = null), _C.U("tink", 0.4), !0);
    if (n(_C.w.ps && _C.w.ps.back, 2)) {
      _C._0();
      try {
        _C.yo && (_C.yo.playbackRate = 1);
      } catch {}
      const l = e.from;
      return (
        (_C.Vl = null),
        (_C.Ut = null),
        (_C.L =
          l === "pack"
            ? "pack"
            : l === "devPO"
              ? "devPO"
              : l === "cardshop"
                ? "cardshop"
                : l === "apartment"
                  ? "main"
                  : "albums"),
        l === "apartment" && window.REAL_APT && REAL_APT.ensureRoomOnMain && REAL_APT.ensureRoomOnMain(),
        (_C.Il = null),
        (_C.en = "btn"),
        _C.U("tink", 0.5),
        (_C.en = null),
        (_C.R.menu = _C.R.menu || []).push("packSec>" + (l === "cardshop" ? "cardshop" : "albums")),
        !0
      );
    }
    if (e.devTest && n(_C.w.ps && _C.w.ps.holo, 2)) return ((_C.v122hm = (_C.v122hm + 1) % _C.V122HM.length), _C.U("tink", 0.4), !0);
    if (e.phase !== "idle") return !0;
    for (const l of (_C.w.ps && _C.w.ps.nums) || [])
      if (n(l, 0))
        return l.on
          ? ((e.sel = l.n), _C.U("tink", 0.5), !0)
          : (By(_C._e > 0 ? "YOU ONLY HAVE " + _C._e : "NO PACKS - BUY SOME AT BONY CARDS", !0), _C.U("thunk", 0.4), !0);
    if (n(_C.w.ps && _C.w.ps.open, 0) || n(_C.w.ps && _C.w.ps.pack, 0)) return (y4(), !0);
    for (const l of _C.w.slots || [])
      if (n(l, 1)) {
        const o = e.groups[l.g][l.i];
        return (o.face ? _C.S1(o) : _C.eA(l.g, l.i), !0);
      }
    return !0;
  }

addEventListener(
    "pointerdown",
    (ev) => {
      if (_C.L !== "packSec" || !_C.Vl || !_C.w.ps || !_C.w.ps.tray) return;
      const p = _C.lc(ev),
        r = _C.w.ps.tray;
      p.x < r.x ||
        p.x > r.x + r.w ||
        p.y < r.y ||
        p.y > r.y + r.h ||
        (_C.Vl.drag = { id: ev.pointerId, y0: p.y, s0: _C.Vl.scroll || 0, ly: p.y, lt: performance.now(), v: 0 });
    },
    !0,
  );

addEventListener(
    "pointermove",
    (ev) => {
      const d = _C.Vl && _C.Vl.drag;
      if (!d || d.id !== ev.pointerId || _C.L !== "packSec") return;
      const p = _C.lc(ev),
        now = performance.now(),
        dtm = Math.max(1, now - d.lt);
      ((d.v = d.v * 0.6 + ((p.y - d.ly) / dtm) * 0.4), (d.ly = p.y), (d.lt = now));
      const mx = _C.Vl.maxS || 0;
      let sc = d.s0 - (p.y - d.y0);
      (sc < 0 && (sc *= 0.35), sc > mx && (sc = mx + (sc - mx) * 0.35), (_C.Vl.scroll = sc));
    },
    !0,
  );

const v122Up = (ev) => {
    const d = _C.Vl && _C.Vl.drag;
    if (!d || d.id !== ev.pointerId) return;
    _C.Vl.drag = null;
    const pi = _C.Vl.pitch || 1,
      mx = _C.Vl.maxS || 0;
    let tg = Math.round((_C.Vl.scroll - d.v * 140) / pi) * pi;
    _C.Vl.scrollTo = Math.max(0, Math.min(mx, tg));
  };

(addEventListener("pointerup", v122Up, !0),
    addEventListener("pointercancel", v122Up, !0),
    addEventListener(
      "wheel",
      (ev) => {
        if (_C.L !== "packSec" || !_C.Vl || !_C.Vl.pitch) return;
        const pi = _C.Vl.pitch,
          b = _C.Vl.scrollTo != null ? _C.Vl.scrollTo : _C.Vl.scroll || 0;
        _C.Vl.scrollTo = Math.max(0, Math.min(_C.Vl.maxS || 0, Math.round(b / pi + (ev.deltaY > 0 ? 1 : -1)) * pi));
      },
      { passive: !0 },
    ));

const Yy = { pet: "coPaws", furn: "coForma", packs: "coBony" },
    oA = {
      pet: {
        div: 306,
        prod: [267, 569],
        rows: [
          [650, 759],
          [759, 841],
          [841, 942],
        ],
        split: 360,
        place: [100, 974, 618, 1079],
        back: [184, 1103, 536, 1185],
        ink: "#5a3a28",
        val: "#6b3f22",
        price: "#F6D678",
      },
      furn: {
        div: 282,
        prod: [230, 527],
        rows: [
          [600, 698],
          [698, 799],
          [799, 920],
        ],
        split: 360,
        place: [31, 976, 689, 1064],
        back: [31, 1079, 689, 1160],
        ink: "#e6e1d6",
        val: "#f1ebdf",
        price: "#F6D678",
      },
      packs: {
        div: 330,
        prod: [230, 611],
        rows: [
          [686, 775],
          [775, 863],
          [863, 945],
        ],
        split: 249,
        place: [98, 982, 620, 1060],
        back: [99, 1079, 619, 1156],
        ink: "#ff8ae6",
        val: "#f4ecff",
        price: "#F6D678",
      },
    };

function v122cDone(t) {
    const e = _C.Ti[t],
      l = _C.j.doneBony,
      i = _C.ve;
    ((_C.w.webBtns = []), (_C.w.webSite = t), (_C.w.webPage = _C.ne));
    ((_C.a.fillStyle = e.bg), _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8));
    _C.a.save();
    _C.a.beginPath();
    _C.a.rect(0, _C.Te, _C.S, _C.X - _C.Te);
    _C.a.clip();
    const c = _C.Te;
    if (l && (l.naturalWidth || l.width)) {
      const v = _C.a.imageSmoothingEnabled;
      _C.a.imageSmoothingEnabled = !0;
      _C.a.drawImage(l, 0, c, _C.S, _C.ns);
      _C.a.imageSmoothingEnabled = v;
    }
    const s = (v) => c + v * i,
      f = (v) => v * i;
    const u = (v, A, T, C, H, I) => {
      let W = H;
      for (; W > 0.6 && _C.wt(v, W, "S") > C;) W -= 0.05;
      _C.G(v, A, T - 3.5 * W, W, I, 1, "S");
      return W;
    };
    const cx = f((329 + 652) / 2),
      cw = f(652 - 329) - 16;
    u("CARD PACK", cx, s(474) - 26, cw, 1.5, "#ff8ae6");
    u("PACKS OWNED: " + _C._e, cx, s(474), cw, 1.3, "#f4ecff");
    u("BALANCE " + _C.ht + " " + _C.De, cx, s(474) + 26, cw, 1.2, "#F6D678");
    const bx = f((63 + 653) / 2),
      bw = f(653 - 63) - 20;
    u("ORDER PLACED", bx, s((703 + 861) / 2), bw, 1.5, "#ff8ae6");
    u("THANK YOU FOR SHOPPING AT BONY CARDS", bx, s((880 + 1030) / 2), bw, 1.2, "#f4ecff");
    const bt = [86, 1074, 627, 1139];
    u("CONTINUE SHOPPING", f((bt[0] + bt[2]) / 2), s((bt[1] + bt[3]) / 2), f(bt[2] - bt[0]) - 20, 1.5, "#6ff3ff");
    _C.w.webBtns.push({
      x: f(bt[0]),
      y: s(bt[1]),
      w: f(bt[2] - bt[0]),
      h: (bt[3] - bt[1]) * i,
      act: "list",
      lab: "CONTINUE SHOPPING",
    });
    _C.a.restore();
    ((_C.a.fillStyle = "#0d0a14"),
      _C.a.fillRect(0, 0, _C.S, 44),
      _C.Ge(t, "back", 6, 6, 44, 18, "BACK", { fill: "#2a2436", labCol: _C.tt, s: 1.2 }),
      (_C.a.fillStyle = "#2a2436"),
      _C.a.fillRect(56, 6, 176, 18));
    const m = _C.Tn(e.name, 168, 1.2, "S");
    (_C.G(e.name, 144, 10, m, _C.tt, 1, "S"),
      _C.Ge(t, "close", _C.S - 26, 6, 20, 18, "X", { fill: "#c8403a", labCol: "#ffffff", s: 1.2 }),
      (_C.a.fillStyle = "#1c1628"),
      _C.a.fillRect(6, 27, 232, 14),
      (_C.a.strokeStyle = e.edge),
      _C.a.strokeRect(6.5, 27.5, 231, 13),
      _C.an(e.url, 11, 30, 1, _C.tt, 0.8, "S"));
    const k = _C.cd(t);
    (_C.Ge(t, "cart", 242, 27, 40, 14, "CART " + k, { fill: e.edge, labCol: "#1a0b33", s: 1 }), _C.wf());
  }

function lA(t) {
    const e = _C.Ti[t],
      n = e.item,
      l = _C.j[Yy[t]],
      o = oA[t],
      i = _C.ve;
    ((_C.w.webBtns = []),
      (_C.w.webSite = t),
      (_C.w.webPage = _C.ne),
      (_C._n[t] = _C.at(_C._n[t], 0, _C.$a())),
      (_C.a.fillStyle = e.bg),
      _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8),
      _C.a.save(),
      _C.a.beginPath(),
      _C.a.rect(0, _C.Te, _C.S, _C.X - _C.Te),
      _C.a.clip());
    const c = _C.Te - _C._n[t];
    if (l && (l.naturalWidth || l.width)) {
      const v = _C.a.imageSmoothingEnabled;
      ((_C.a.imageSmoothingEnabled = !0), _C.a.drawImage(l, 0, c, _C.S, _C.ns), (_C.a.imageSmoothingEnabled = v));
    }
    const s = (v) => c + v * i,
      f = (v) => v * i,
      u = (v, A, T, C, H, I, D) => {
        let W = H;
        for (; W > 0.6 && _C.wt(v, W, D || "S") > C;) W -= 0.05;
        return (_C.G(v, A, T - 3.5 * W, W, I, 1, D || "S"), W);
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
      _C.w.webBtns.push({ x: f(A[0]), y: s(A[1]), w: f(A[2] - A[0]), h: (A[3] - A[1]) * i, act: v, lab: T });
    if ((g("placeOrder", o.place, "PLACE ORDER"), g("backCart", o.back, "BACK TO CART"), t === "pet")) {
      const v = s(1211);
      (_C.w.webBtns.push({ x: f(140), y: v, w: f(122), h: 68 * i, act: "about", lab: "ABOUT US" }),
        _C.w.webBtns.push({ x: f(498), y: v, w: f(66), h: 68 * i, act: "faq", lab: "FAQ" }));
    }
    _C.w.coInfo = { q: h, total: y, balance: _C.ht, item: n.name };
    const b = _C.$a();
    if (b > 0) {
      const v = ((_C.X - _C.Te) * (_C.X - _C.Te)) / _C.ns,
        A = _C.Te + ((_C.X - _C.Te - v) * _C._n[t]) / b;
      ((_C.a.fillStyle = "rgba(255,255,255,0.35)"), _C.a.fillRect(_C.S - 3, A, 2, v));
    }
    (_C.a.restore(),
      (_C.a.fillStyle = "#0d0a14"),
      _C.a.fillRect(0, 0, _C.S, 44),
      _C.Ge(t, "back", 6, 6, 44, 18, "BACK", { fill: "#2a2436", labCol: _C.tt, s: 1.2 }),
      (_C.a.fillStyle = "#2a2436"),
      _C.a.fillRect(56, 6, 176, 18));
    const m = _C.Tn(e.name, 168, 1.2, "S");
    (_C.G(e.name, 144, 10, m, _C.tt, 1, "S"),
      _C.Ge(t, "close", _C.S - 26, 6, 20, 18, "X", { fill: "#c8403a", labCol: "#ffffff", s: 1.2 }),
      (_C.a.fillStyle = "#1c1628"),
      _C.a.fillRect(6, 27, 232, 14),
      (_C.a.strokeStyle = e.edge),
      _C.a.strokeRect(6.5, 27.5, 231, 13),
      _C.an(e.url, 11, 30, 1, _C.tt, 0.8, "S"));
    const k = _C.cd(t);
    (_C.Ge(t, "cart", 242, 27, 40, 14, "CART " + k, { fill: e.edge, labCol: t === "packs" ? "#1a0b33" : "#1b1e22", s: 1 }),
      _C.wf());
  }

function wd(t) {
    if (t === "homes") {
      _M();
      return;
    }
    if (t === "pet" && (_C.ne === "about" || _C.ne === "faq")) {
      tM(_C.ne);
      return;
    }
    if (t === "packs" && (_C.ne === "checkout" || _C.ne === "cart")) {
      bcCheckout();
      return;
    }
    if (t === "packs" && _C.ne === "done") {
      bcDone();
      return;
    }
    if (_C.ne === "list") {
      q8(t);
      return;
    }
    if (_C.ne === "checkout" && Yy[t]) {
      lA(t);
      return;
    }
    const e = _C.Ti[t],
      n = e.item,
      l = !1,
      o = _C.tt;
    ((_C.w.webBtns = []),
      (_C.w.webSite = t),
      (_C.w.webPage = _C.ne),
      (_C.a.fillStyle = e.bg),
      _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8),
      (_C.a.fillStyle = l ? "#d3d0ca" : "#0d0a14"),
      _C.a.fillRect(0, 0, _C.S, 44),
      _C.Ge(t, "back", 6, 6, 44, 18, "BACK", { fill: l ? "#f7f6f3" : "#2a2436", labCol: _C.tt, s: 1.2 }),
      (_C.a.fillStyle = l ? "#f7f6f3" : "#2a2436"),
      _C.a.fillRect(56, 6, 176, 18));
    const i = _C.Tn(e.name, 168, 1.2, "S");
    (_C.G(e.name, 144, 10, i, _C.tt, 1, "S"),
      _C.Ge(t, "close", _C.S - 26, 6, 20, 18, "X", { fill: "#c8403a", labCol: "#ffffff", s: 1.2 }),
      (_C.a.fillStyle = l ? "#ffffff" : "#1c1628"),
      _C.a.fillRect(6, 27, 232, 14),
      (_C.a.strokeStyle = e.edge),
      _C.a.strokeRect(6.5, 27.5, 231, 13),
      _C.an(e.url, 11, 30, 1, _C.tt, 0.8, "S"));
    const c = _C.cd(t);
    (_C.Ge(t, "cart", 242, 27, 40, 14, "CART " + c, { fill: e.edge, labCol: t === "packs" ? "#1a0b33" : "#1b1e22", s: 1 }),
      _C.G(e.name, _C.S / 2, 52, 2, _C.tt, 1, "T"),
      _C.G(e.tag, _C.S / 2, 74, 1.1, o, 0.85, "S"));
    const s = "WORTH ",
      f = _C.ht + " " + _C.De,
      u = _C.wt(s, 1.1, "S") + _C.wt(f, 1.1, "S");
    (_C.an(s, _C.S / 2 - u / 2, 86, 1.1, o, 1, "S"), _C.an(f, _C.S / 2 - u / 2 + _C.wt(s, 1.1, "S"), 86, 1.1, _C.Bn, 1, "S"));
    const d = _C.sd(n.id);
    if (_C.ne === "list")
      ((_C.a.fillStyle = e.panel),
        _C.a.fillRect(16, 104, 256, 150),
        (_C.a.strokeStyle = e.edge),
        (_C.a.lineWidth = 2),
        _C.a.strokeRect(17, 105, 254, 148),
        (_C.a.lineWidth = 1),
        _C.my(t, _C.S / 2, 156, 1.6),
        _C.G(n.name, _C.S / 2, 200, 1.4, o, 1, "S"),
        _C.q0(n.price, _C.S / 2, 216, 1.5),
        d ? _C.G("OWNED", _C.S / 2, 234, 1.2, o, 0.9, "S") : _C.G("TAP TO VIEW", _C.S / 2, 234, 1, o, 0.7, "S"),
        _C.w.webBtns.push({ x: 16, y: 104, w: 256, h: 150, act: "item", lab: n.name }));
    else if (_C.ne === "item") {
      ((_C.a.fillStyle = e.panel),
        _C.a.fillRect(16, 104, 256, 300),
        (_C.a.strokeStyle = e.edge),
        (_C.a.lineWidth = 2),
        _C.a.strokeRect(17, 105, 254, 298),
        (_C.a.lineWidth = 1),
        _C.my(t, _C.S / 2, 154, 1.8),
        _C.G(n.name, _C.S / 2, 194, 1.5, o, 1, "S"),
        _C.q0(n.price, _C.S / 2, 212, 1.6),
        n.desc.forEach((m, k) => _C.G(m, _C.S / 2, 234 + k * 12, 1.1, o, 0.9, "S")));
      let b = 280;
      (n.id === "pack" &&
        (_C.Ge(t, "qminus", 84, b, 28, 22, "-", { s: 1.6 }),
        (_C.a.fillStyle = l ? "#ffffff" : "#1c1628"),
        _C.a.fillRect(116, b, 56, 22),
        (_C.a.strokeStyle = e.edge),
        _C.a.strokeRect(116.5, b + 0.5, 55, 21),
        _C.G("QTY " + _C.Ri, 144, b + 7, 1.1, o, 1, "S"),
        _C.Ge(t, "qplus", 176, b, 28, 22, "+", { s: 1.6 }),
        (b += 32)),
        d
          ? _C.G("SOLD OUT - OWNED", _C.S / 2, b + 8, 1.3, o, 1, "S")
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
      ((_C.a.fillStyle = e.panel),
        _C.a.fillRect(16, 104, 256, 300),
        (_C.a.strokeStyle = e.edge),
        (_C.a.lineWidth = 2),
        _C.a.strokeRect(17, 105, 254, 298),
        (_C.a.lineWidth = 1),
        _C.G("YOUR CART", _C.S / 2, 116, 1.5, o, 1, "S"));
      const b = _C.va[t];
      (b.length || _C.G("YOUR CART IS EMPTY", _C.S / 2, 184, 1.2, o, 0.85, "S"),
        b.forEach((m, k) => {
          const v = 140 + k * 44;
          (_C.my(t, 46, v + 16, 0.8),
            _C.an(n.name, 74, v + 4, 1.1, o, 1, "S"),
            _C.an(m.q + " x " + n.price + " " + _C.De, 74, v + 18, 1.1, _C.Bn, 1, "S"),
            _C.Ge(t, "remove" + k, 210, v + 6, 52, 20, "REMOVE", { fill: "#c8403a", labCol: "#ffffff", s: 1 }));
        }),
        _C.G("TOTAL", 46, 318, 1.3, o, 1, "S"),
        _C.q0(_C.Hb(t), 202, 318, 1.4),
        b.length &&
          _C.Ge(t, "checkout", 64, 340, 160, 26, "CHECKOUT", {
            fill: t === "packs" ? "#ff4fd8" : e.edge,
            labCol: t === "packs" ? "#1a0b33" : "#1b1e22",
          }),
        _C.Ge(t, "list", 94, 372, 100, 22, "BACK TO SHOP", { fill: l ? "#d3d0ca" : "#2a2436", labCol: _C.tt, s: 1.1 }));
    } else
      _C.ne === "done" && t === "packs"
        ? v122cDone(t)
        : _C.ne === "done" &&
          ((_C.a.fillStyle = e.panel),
          _C.a.fillRect(16, 104, 256, 220),
          (_C.a.strokeStyle = e.edge),
          (_C.a.lineWidth = 2),
          _C.a.strokeRect(17, 105, 254, 218),
          (_C.a.lineWidth = 1),
          _C.G("THANK YOU!", _C.S / 2, 134, 1.8, o, 1, "S"),
          _C.G("YOUR ORDER IS PLACED", _C.S / 2, 162, 1.2, o, 0.9, "S"),
          n.id === "pack"
            ? _C.G("PACKS OWNED: " + _C._e, _C.S / 2, 188, 1.2, o, 1, "S")
            : _C.G(n.name + " OWNED", _C.S / 2, 188, 1.2, o, 1, "S"),
          _C.Ge(t, "list", 74, 288, 140, 22, "CONTINUE SHOPPING", {
            fill: l ? "#d3d0ca" : "#2a2436",
            labCol: _C.tt,
            s: 1.1,
          }));
    _C.wf();
  }

function aA(t, e) {
    const n = (i) => i && e.x >= i.x && e.x <= i.x + i.w && e.y >= i.y && e.y <= i.y + i.h,
      l = (_C.w.webBtns || []).find(n);
    if (!l) return;
    const o = l.act;
    if (
      ((_C.R.menu = _C.R.menu || []).push(t + ":" + o),
      t === "homes" && o.indexOf("buy:") === 0 && _C.Xn(),
      !(t === "homes" && YM(o)))
    ) {
      if (o === "close" || (o === "back" && _C.ne === "list")) {
        _C.Db();
        const i = _C.Le || "main";
        ((_C.Le = null), _C.gl(i), _C.Xn());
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
        _C.G8(t, t === "packs" ? _C.Ri : 1) || _C.Xn();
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
        if (Yy[t]) {
          ((_C.ne = "checkout"), (_C._n[t] = 0), _C.Xn());
          return;
        }
        _C.Wb(t);
        return;
      }
      if (o === "placeOrder") {
        if (t === "packs") {
          bcLastOrder = { q: _C.cd(t), total: _C.Hb(t) };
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

function ft() {
    const t = _C.Q0(_C.L);
    (t && S4 !== _C.L && (_C.Db(), _C.J8(t)), (S4 = _C.L));
    const e = performance.now() / 16.67;
    (typeof _C.U0 == "function" && _C.U0(),
      window.REAL_APT &&
        REAL_APT.syncBackingStore &&
        REAL_APT.syncBackingStore(_C.L, !!_C.Pi, _C.zn.cur !== "original" && !!_C.zn.own[_C.zn.cur]),
      _C.a.setTransform(1, 0, 0, 1, 0, 0),
      (_C.a.fillStyle = "rgb(14,18,22)"),
      _C.a.fillRect(0, 0, _C.It.width, _C.It.height));
    const n = _C.L === "roulette" && ((typeof _C.ja == "function" && _C.ja()) || (typeof _C.rr == "function" && _C.rr()));
    if (
      (n ||
        (_C.kx(0, 0, 0),
        _C.a.setTransform(1, 0, 0, 1, 0, 0),
        _C.po && _C.po.width && _C.a.drawImage(_C.po, 0, 0, 576, 1024, 0, 0, 576, 1024)),
      _C.a.setTransform(_C.It.width / _C.S, 0, 0, _C.It.width / _C.S, 0, 0),
      (_C.a.fillStyle = "rgba(5,6,10,0.45)"),
      _C.a.fillRect(-4, -4, _C.S + 8, _C.X + 8),
      (_C.w = {}),
      n ||
        (_C.Br &&
          (_C.a.setTransform(1, 0, 0, 1, 0, 0),
          _C.a.drawImage(_C.Br, 0, 0),
          _C.a.setTransform(_C.It.width / _C.S, 0, 0, _C.It.width / _C.S, 0, 0)),
        _C.dx(e * 0.6, 1.4),
        _C.ux(0)),
      _C.L === "main")
    )
      _C.N8(e);
    else if (_C.L === "profile") _C.k8();
    else if (_C.L === "pc") {
      if (window.REAL_APT && REAL_APT.drawPcDesktop) REAL_APT.drawPcDesktop(_C.a, e, !_C.pr(), !!(_C.so && _C.ml), !!_C.Ae, !!_C.so, _C.w);
      else _C.vk(e);
    } else if (_C.L === "furn") wd("furn");
    else if (_C.L === "pet") wd("pet");
    else if (_C.L === "cardshop") wd("packs");
    else if (_C.L === "homes") wd("homes");
    else if (_C.L === "rowsite") _C.FS();
    else if (_C.L === "casino") _C.DS();
    else if (_C.L === "domicile") _C.u8();
    else if (_C.L === "window") _C.N8(e);
    else if (_C.L === "paycheck") _C.f8();
    else if (_C.L === "pcbills") _C.Sk();
    else if (_C.L === "pcstores") _C.Mk();
    else if (_C.L === "pctrader") _C.Ak();
    else if (_C.L === "pcdata") _C.Tk();
    else if (_C.L === "pcother") _C.Rk();
    else if (_C.L === "title") {
      const l = _C.j.hand_held,
        o = Math.sin(e * 0.05) * 1.5;
      (_C.a.drawImage(l, 84, -6 + o * 0.4, l.width / 2, l.height / 2),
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
          _C.a.fillStyle = `rgba(246,190,90,${(h * (0.7 + 0.5 * s)).toFixed(3)})`;
          for (let y = -d; y < d; y += 2) {
            const x = Math.round(Math.sqrt(1 - ((y + 1) / d) ** 2) * u);
            _C.a.fillRect(_C.S / 2 - x, f + y, 2 * x, 2);
          }
        }
      }
      ((_C.w.ball = _C.p1("BALL", _C.S / 2, c, 8, _C.tt, "rgb(32,96,120)", "#C9F6FF", i >= 0 && i < 30 ? i : null)),
        _C.G("DEV", _C.S - 18, _C.X - 16, 1.5, "rgb(190,200,206)", 1),
        (_C.w.dev = { x: _C.S - 36, y: _C.X - 28, w: 34, h: 26 }),
        _C.n2());
      {
        const u = _C.S / 2 - 75,
          d = 470;
        ((_C.a.fillStyle = "rgba(0,0,0,0.55)"),
          _C.a.fillRect(u + 2, d + 3, 150, 28),
          (_C.a.fillStyle = "rgba(16,18,24,0.92)"),
          _C.a.fillRect(u, d, 150, 28),
          (_C.a.fillStyle = "rgba(160,170,180,0.45)"),
          _C.a.fillRect(u, d, 150, 1),
          _C.a.fillRect(u, d + 28 - 1, 150, 1),
          _C.a.fillRect(u, d, 1, 28),
          _C.a.fillRect(u + 150 - 1, d, 1, 28),
          _C.G("HOW TO PLAY", _C.S / 2, d + 6, 2, _C.tt, 1),
          (_C.w.howto = { x: u, y: d, w: 150, h: 28 }));
      }
    } else if (_C.L === "avatar") {
      (_C.G("CHOOSE YOUR HAND", _C.S / 2, 64, 2.5, _C.We, 1),
        (_C.w.cards = []),
        _C.Oo.forEach((m, k) => {
          const v = 8 + k * 94,
            A = 108,
            T = 84,
            C = 170,
            H = m.id === _C.xl;
          if (H) {
            const z = 0.5 + 0.5 * Math.sin(e * 0.08);
            ((_C.a.fillStyle = `rgba(246,200,100,${(0.1 + 0.12 * z).toFixed(3)})`),
              _C.a.fillRect(v - 3, A - 3, T + 6, C + 6));
          }
          ((_C.a.fillStyle = "rgba(0,0,0,0.6)"),
            _C.a.fillRect(v + 2, A + 3, T, C),
            (_C.a.fillStyle = "rgba(12,14,20,0.9)"),
            _C.a.fillRect(v, A, T, C));
          for (let z = 0; z < 8; z++)
            ((_C.a.fillStyle = `rgba(${H ? "255,214,140" : "160,190,220"},${(0.05 - z * 0.006).toFixed(3)})`),
              _C.a.fillRect(v + 1, A + 1 + z * 6, T - 2, 6));
          ((_C.a.fillStyle = "rgba(0,0,0,0.35)"),
            _C.a.fillRect(v + 1, A + C - 30, T - 2, 29),
            (_C.a.fillStyle = H ? "rgb(236,190,90)" : "rgba(238,230,216,0.35)"));
          const I = H ? 1 : 0.5;
          (_C.a.fillRect(v, A, T, I),
            _C.a.fillRect(v, A + C - I, T, I),
            _C.a.fillRect(v, A, I, C),
            _C.a.fillRect(v + T - I, A, I, C),
            _C.a.save(),
            _C.a.beginPath(),
            _C.a.rect(v + 1, A + 1, T - 2, C - 2),
            _C.a.clip());
          const D = (m.ramp ? (_C.H0[m.id] || {}).hand_held : _C.Ga && _C.Ga.hand_held) || _C.j.hand_held,
            W = 0.78;
          (_C.a.drawImage(D, v + T / 2 - (D.width / 2) * W * 0.62, A + 10, (D.width / 2) * W, (D.height / 2) * W),
            _C.a.restore(),
            _C.G(m.name, v + T / 2, A + C - 18, 1.5, H ? _C.tt : _C.We, 1),
            _C.w.cards.push({ x: v, y: A, w: T, h: C, id: m.id }));
        }));
      const o = _C.Oo.find((m) => m.id === (_C.Yr || _C.xl)) || _C.Oo[0],
        i = 294;
      _C.G(_C.Yr ? "THIS IS YOUR HAND" : "TAP A HAND, THEN CONTINUE", _C.S / 2, i, 1.5, _C.Yr ? _C.tt : _C.We, 1);
      const s = (o.ramp ? (_C.H0[o.id] || {}).hand_held : _C.Ga && _C.Ga.hand_held) || _C.j.hand_held,
        f = 0.62,
        u = s ? (s.width / 2) * f : 0,
        d = s ? (s.height / 2) * f : 0,
        h = i + 16;
      s && _C.a.drawImage(s, _C.S / 2 - u / 2, h, u, d);
      const y = 140,
        x = 32,
        g = _C.S / 2 - y / 2,
        b = h + d + 16;
      ((_C.a.fillStyle = "rgba(0,0,0,0.55)"),
        _C.a.fillRect(g + 2, b + 3, y, x),
        (_C.a.fillStyle = "rgba(28,22,10,0.95)"),
        _C.a.fillRect(g, b, y, x),
        (_C.a.fillStyle = "rgb(236,190,90)"),
        _C.a.fillRect(g, b, y, 1),
        _C.a.fillRect(g, b + x - 1, y, 1),
        _C.a.fillRect(g, b, 1, x),
        _C.a.fillRect(g + y - 1, b, 1, x),
        _C.G("CONTINUE", _C.S / 2, b + 10, 2, _C.tt, 1),
        (_C.w.go = { x: g, y: b, w: y, h: x }),
        (_C.w._hand = { msgY: i, handY: h, handH: d, handX: _C.S / 2 - u / 2, handW: u, overlap: h < i + 10 }),
        _C.n2());
    } else
      _C.L === "pack"
        ? _C.wk(e)
        : _C.L === "packOpen"
          ? _C.Hk(e)
          : _C.L === "packSec"
            ? _C.QM()
            : _C.L === "packLab"
              ? _C.Xg()
              : _C.L === "hvView"
                ? _C.hvDraw()
                : _C.L === "ciView"
                  ? _C.ciDraw()
                  : _C.L === "devPO"
                    ? _C.v122DPODraw()
                    : _C.L === "devL20"
                      ? _C.v123L20Draw()
                      : _C.L === "albums" || _C.L === "albumView"
                        ? window.__ydtbAlbumRoomMatch && typeof window.__ydtbDrawAlbumRoomScreen === "function"
                          ? window.__ydtbDrawAlbumRoomScreen(e)
                          : _C.T1()
                        : _C.L === "gambleLab"
                          ? _C.Cm()
                          : _C.L === "row"
                            ? _C.Np()
                            : _C.L === "slot"
                              ? _C.rS()
                              : _C.L === "plinko"
                                ? _C.sS()
                                : _C.L === "roulette"
                                  ? _C.F1()
                                  : _C.L === "howto" && _C.PS();
    ((_C.pl = []), _C.K && !_C.He && _C.qa(), _C.vb(), _C.Ut && _C.L ? _C.bk() : _C.qg(), _C.a.setTransform(1, 0, 0, 1, 0, 0));
  }

function vd(t) {
    if (_C.L === "main" && window.REAL_APT && REAL_APT.pcCloseGuardSwallow && REAL_APT.pcCloseGuardSwallow()) return;
    t && _C.od(t);
    const e = (n, l) => n && t.x >= n.x - l && t.x <= n.x + n.w + l && t.y >= n.y - l && t.y <= n.y + n.h + l;
    if (!_C.ee) {
      if (_C.L === "packSec") {
        nA(t);
        return;
      }
      if (_C.L === "main") {
        const n = (l) => {
          _C.Zr = { key: l, t: performance.now() };
        };
        if (_C.Ae || CM(t, e)) return;
        if (_C.io) {
          const l = _C.io;
          if (e(_C.w.cardOpen, 0)) {
            ((_C.io = null),
              (_C.Le = null),
              _C.le(),
              l === "box"
                ? (n("pet"), _C.Wl("iris", "pet", { bell: !0, focus: _C.xr("pet") }))
                : l === "couch"
                  ? (n("couch"), _C.Wl("iris", "furn", { bell: !0, focus: _C.xr("couch") }))
                  : l === "shelf" &&
                    (n("pack"), (_C.Il = null), (_C.Ut = null), (_C.l0 = !0), _C.Wl("iris", "albums", { focus: _C.xr("pack") })),
              (_C.R.menu = _C.R.menu || []).push("main>" + _C.L));
            return;
          }
          ((_C.io = null), _C.U("tink", 0.4), (_C.R.menu = _C.R.menu || []).push("card>close"));
          return;
        }
        if (_C.w.stepBack && e(_C.w.stepBack, 4)) {
          window.REAL_APT && REAL_APT.stepBack();
          return;
        }
        if (window.REAL_APT && REAL_APT.onCalendarClick && REAL_APT.onCalendarClick(t)) return;
        if (_C.w.sunCycle && e(_C.w.sunCycle, 4)) {
          window.REAL_APT && REAL_APT.toggleSunCycle();
          return;
        }
        if (((_C.Le = null), e(_C.w.dev, 0))) {
          (n("dev"), _C.s0());
          return;
        }
        if (e(_C.w.lightsw, 0)) {
          (_C.Cb(!_C.ml),
            _C.le(),
            (_C.dt += 1),
            window.REAL_APT && REAL_APT.cordPulled(_C.ml),
            (_C.R.menu = _C.R.menu || []).push("light:" + (_C.ml ? "on" : "off")));
          return;
        }
        if (e(_C.w.play, 2)) {
          _C.uy();
          return;
        }
        if (e(_C.w.howto, 0)) {
          (n("howto"), _C.L1("main"));
          return;
        }
        if (e(_C.w.profile, 0)) {
          if (window.REAL_APT && REAL_APT.zoomCalendar()) {
            (_C.R.menu = _C.R.menu || []).push("main>calendar3d");
            return;
          }
          (n("profile"),
            (_C.qr = !1),
            (_C.Mi = null),
            _C.Wl("iris", "profile", { focus: _C.xr("profile") }),
            (_C.R.menu = _C.R.menu || []).push("main>profile"));
          return;
        }
        if (e(_C.w.pack, 0)) {
          (n("pack"),
            _C.gr("binder")
              ? ((_C.Il = null),
                (_C.Ut = null),
                (_C.l0 = !0),
                _C.Wl("iris", "albums", { focus: _C.xr("pack") }),
                (_C.R.menu = _C.R.menu || []).push("main>albums"))
              : ((_C.io = "shelf"), _C.le(), (_C.dt += 1), _C.U("tink", 0.7), (_C.R.menu = _C.R.menu || []).push("card:shelf")));
          return;
        }
        if (e(_C.w.window, 0)) {
          if (window.REAL_APT) {
            if (REAL_APT.zoomWindow()) (_C.R.menu = _C.R.menu || []).push("main>window3d");
            return;
          }
          (_C.Wl("iris", "window", { focus: _C.xr("window") }), (_C.R.menu = _C.R.menu || []).push("main>window"));
          return;
        }
        if (e(_C.w.pc, 0)) {
          if ((n("pc"), !_C.so)) {
            ((_C.K = { kind: "nopower", f: _C.O }),
              _C.le(),
              (_C.dt += 1),
              _C.U("thunk", 0.5),
              (_C.R.menu = _C.R.menu || []).push("main>nopower"));
            return;
          }
          (_C.le(), (_C.dt += 1), _C.Cr("kb", 0.9), (_C.R.v121snd = _C.R.v121snd || []).push("kb:main-pc"));
          const _openPc = () => {
            (_C.Wl("pc", "pc", { dir: "in", focus: _C.id }), (_C.R.menu = _C.R.menu || []).push("main>pc"));
          };
          if (window.REAL_APT && REAL_APT.zoomPc(_openPc)) return;
          _openPc();
          return;
        }
        if (e(_C.w.pet, 0)) {
          (n("pet"),
            _C.gr("petbox") ? _C.Wl("iris", "pet", { focus: _C.xr("pet") }) : ((_C.io = "box"), _C.le(), (_C.dt += 2), _C.U("tink", 0.7)),
            (_C.R.menu = _C.R.menu || []).push(_C.io ? "card:box" : "main>pet"));
          return;
        }
        if (e(_C.w.domicile, 0)) {
          (n("domicile"),
            _C.Wl("iris", "domicile", { dir: "in", focus: _C.xr("domicile") }),
            (_C.R.menu = _C.R.menu || []).push("main>domicile"));
          return;
        }
        if (e(_C.w.settings, 0)) {
          (n("settings"),
            _C.le(),
            typeof _C.ac == "function" && _C.ac(),
            (_C.dt += 2),
            _C.U("tink", 0.6),
            (_C.R.menu = _C.R.menu || []).push("main>settings"));
          return;
        }
        if (e(_C.w.outpost, 0)) {
          (n("outpost"),
            (_C.xi = { txt: "TRADER OUTPOST IS UNDER CONSTRUCTION", t: performance.now() / 16.67 }),
            (_C.dt += 1),
            _C.U("thunk", 0.5),
            (_C.R.menu = _C.R.menu || []).push("soon:outpost"));
          return;
        }
        if (e(_C.w.couch, 0)) {
          (n("couch"), (_C.io = "couch"), _C.le(), (_C.dt += 1), _C.U("tink", 0.7), (_C.R.menu = _C.R.menu || []).push("card:couch"));
          return;
        }
        return;
      }
      if (_C.L === "pc") {
        _C.kk(t, e);
        return;
      }
      if (_C.L === "rowsite") {
        _C.IS(t);
        return;
      }
      if (_C.Q0(_C.L)) {
        aA(_C.Q0(_C.L), t);
        return;
      }
      if (_C.L === "casino") {
        if (e(_C.w.back, 0) || e(_C.w.pcClose, 0) || e(_C.w.xClose, 0)) {
          _C.uf = null;
          const n = _C.Le || "pc";
          ((_C.Le = null),
            _C.gl(n),
            _C.o6.has(n) ? _C.Xn() : ((_C.en = "btn"), _C.U("tink", 0.5), (_C.en = null)),
            (_C.R.menu = _C.R.menu || []).push(_C.L + ">" + n));
          return;
        }
        if (
          ((_C.L === "furn" || _C.L === "pet") &&
            e(_C.w.sign, 0) &&
            ((_C.uf = performance.now()), _C.Cr("mouse", 0.9), (_C.R.menu = _C.R.menu || []).push(_C.L + ":soon")),
          _C.L === "cardshop" && e(_C.w.sign, 0))
        ) {
          ((_C.Ut = null),
            (_C.ga = null),
            (_C.V2 = _C.Le),
            (_C.Le = "cardshop"),
            (_C.L = "pack"),
            _C.Xn(),
            (_C.R.menu = _C.R.menu || []).push("cardshop>pack"),
            typeof _C.ft == "function" && _C.ft());
          return;
        }
        if (_C.L === "casino" && e(_C.w.casinoRou, 0)) {
          ((_C.D1 = !0), _C.lf(), _C.U("clink", 0.8), (_C.R.menu = _C.R.menu || []).push("casino>roulette"));
          return;
        }
        return;
      }
      if (
        _C.L === "paycheck" ||
        _C.L === "pcbills" ||
        _C.L === "pcstores" ||
        _C.L === "pctrader" ||
        _C.L === "pcdata" ||
        _C.L === "pcother"
      ) {
        if (e(_C.w.back, 0) || e(_C.w.pcClose, 0)) {
          const n = _C.L,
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
          ((_C.Le = null), _C.gl(l), _C.Xn(), (_C.R.menu = _C.R.menu || []).push(n + ">" + l));
          return;
        }
        if (_C.L === "paycheck" && e(_C.w.collect, 0)) {
          (_C.eb(), _C.Cr("mouse", 0.9), typeof _C.ft == "function" && _C.ft());
          return;
        }
        if (_C.L === "pcbills" && _C.w.billRows) {
          const n = (_C.w.billRows || []).find((l) => e(l, 0));
          if (n) {
            (_C.Xn(), _C.z2(n.kind, n.iso), typeof _C.ft == "function" && _C.ft());
            return;
          }
        }
        if (_C.L === "pcstores" && _C.w.storeRows) {
          const n = (_C.w.storeRows || []).find((l) => e(l, 0));
          if (n) {
            if (n.soon) {
              _C.Zg(n.lab);
              return;
            }
            if (n.id === "furn" || n.id === "pet" || n.id === "packs" || n.id === "row" || n.id === "homes") {
              ((_C.uf = null),
                (_C.Le = "pcstores"),
                (_C.dt += 1),
                _C.Cr("mouse", 0.9),
                (_C.R.v121snd = _C.R.v121snd || []).push("mouse:stores-row"));
              const l = n.id === "packs" ? "cardshop" : n.id === "row" ? "rowsite" : n.id;
              _C.Wl("iris", l, { dir: "in", focus: n });
              return;
            }
          }
        }
        if (_C.L === "pctrader") {
          _C.v122TrTap(t, e);
          return;
        }
        if (_C.L === "pcother" && _C.w.otherRows) {
          const n = (_C.w.otherRows || []).find((l) => e(l, 0));
          if (n) {
            if (n.id === "how") {
              ((_C.en = "mouse"), _C.L1("pcother"), (_C.en = null));
              return;
            }
            if (n.id === "set") {
              (_C.le(), _C.ac(), _C.U("tink", 0.6));
              return;
            }
            if (n.id === "dev") {
              (_C.s0(), _C.U("tink", 0.6));
              return;
            }
            if (n.id === "led") {
              ((_C.Ff = "pc"), _C.rc(), (_C.en = "mouse"), _C.U("tink", 0.6), (_C.en = null));
              return;
            }
          }
        }
        return;
      }
      if (_C.L === "profile") {
        _C.T8(t, e);
        return;
      }
      if (_C.L === "profile" || _C.L === "pet" || _C.L === "domicile" || _C.L === "window") {
        if (e(_C.w.back, 0)) {
          const n = _C.L,
            l = _C.Le || "main";
          ((_C.Le = null),
            _C.gl(l),
            n === "pet" && _C.o6.has(l) ? _C.Xn() : ((_C.en = "btn"), _C.U("tink", 0.5), (_C.en = null)),
            (_C.R.menu = _C.R.menu || []).push(n + ">" + l));
          return;
        }
        if (_C.L === "domicile") {
          const n = (_C.w.calCells || []).find((l) => e(l, 0));
          if (n) {
            _C.qp(n.iso);
            return;
          }
          if (e(_C.w.payBill, 0)) {
            _C.nb();
            return;
          }
          return;
        }
        return;
      }
      if (_C.L === "title") {
        if (e(_C.w.back, 0)) {
          ((_C.L = "main"),
            (_C.dt += 2),
            (_C.en = "btn"),
            _C.U("clink", 0.8),
            (_C.en = null),
            (_C.R.menu = _C.R.menu || []).push("title>main"));
          return;
        }
        if (e(_C.w.howto, 0)) {
          _C.L1("title");
          return;
        }
        if (e(_C.w.dev, 0)) {
          _C.s0();
          return;
        }
        if (e(_C.w.ball, 4)) {
          ((_C.L = null), _C.le(), (_C.dt += 2), _C.U("clink", 0.8), (_C.R.menu = _C.R.menu || []).push("title>play"), (_C.vt = 0));
          return;
        }
        return;
      }
      if (_C.L === "avatar") {
        if (e(_C.w.back, 0)) {
          ((_C.L = "main"),
            (_C.dt += 2),
            (_C.en = "btn"),
            _C.U("clink", 0.8),
            (_C.en = null),
            (_C.R.menu = _C.R.menu || []).push("avatar>main"));
          return;
        }
        for (const n of _C.w.cards || [])
          if (e(n, 0)) {
            (_C.B0(n.id), (_C.Yr = n.id), (_C.dt += 2), _C.U("coin"), (_C.R.menu = _C.R.menu || []).push("avatar>" + n.id));
            return;
          }
        if (e(_C.w.go, 0)) {
          (_C.Yr || ((_C.Yr = _C.xl), _C.B0(_C.xl)),
            (_C.L = null),
            _C.le(),
            (_C.dt += 2),
            _C.U("clink", 0.8),
            (_C.R.menu = _C.R.menu || []).push("avatar>play"),
            (_C.vt = 0));
          return;
        }
      }
      if (_C.L === "howto") {
        e(_C.w.back, 0) && _C.Vm();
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
    const l = _C.O,
      o = _C.Ct,
      i = Math.round((o - _C.vt) * 2);
    if (i > 1100 || o + 60 < _C.vt - 4) return;
    if (_C.La && _C.La.width) {
      const u = _C.mx(n);
      (_C.a.save(), _C.a.setTransform(1, 0, 0, -1, t, e + 2 * i));
      for (const [d, h, y] of [
        [0, 12, 0.26],
        [12, 28, 0.15],
        [28, 52, 0.07],
      ]) {
        const x = u + i - h;
        x < 0 || ((_C.a.globalAlpha = y), _C.a.drawImage(_C.La, 0, x, 576, h - d, 0, i - h, 576, h - d));
      }
      _C.a.restore();
    }
    if (_C.Qi) {
      const u = (l * 0.22) % 288,
        d = (l * 0.13) % 288;
      ((_C.a.globalAlpha = 0.16),
        _C.a.drawImage(_C.Qi, 0, 0, 576, 96, -u, o + 3, 288, 48),
        _C.a.drawImage(_C.Qi, 0, 0, 576, 96, 288 - u, o + 3, 288, 48),
        (_C.a.globalAlpha = 0.1),
        _C.a.drawImage(_C.Qi, 0, 0, 576, 96, d - 288, o + 5, 288, 48),
        _C.a.drawImage(_C.Qi, 0, 0, 576, 96, d, o + 5, 288, 48),
        (_C.a.globalAlpha = 1));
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
      h < y && ((_C.a.fillStyle = s), _C.a.fillRect(d, h, 2, y - h));
      const x = c[u + 1] - c[Math.max(0, u - 1)],
        g = c[u] <= c[Math.max(0, u - 1)] && c[u] <= c[u + 1];
      ((_C.a.fillStyle = g ? "rgba(240,252,255,0.95)" : x < 0 ? "rgba(214,244,250,0.85)" : "rgba(170,220,232,0.7)"),
        _C.a.fillRect(d, h, 2, 0.5),
        (_C.a.fillStyle = f),
        _C.a.fillRect(d, h + 0.5, 2, 0.5),
        _C.Yt(u * 5 + Math.floor((l + u * 7) / 36)) > 0.72 &&
          ((_C.a.fillStyle = "rgba(205,240,248,0.22)"), _C.a.fillRect(d, h + 2 + ((u * 3) % 3) * 0.5, 2, 0.5)));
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
        ((_C.a.fillStyle = "rgba(170,215,225,0.45)"),
          _C.a.fillRect(Math.round(k * 2) / 2, Math.round(m * 2) / 2, v + 0.5, v + 0.5),
          (_C.a.fillStyle = "rgba(235,250,255,0.85)"),
          _C.a.fillRect(Math.round(k * 2) / 2, Math.round(m * 2) / 2, 0.5, 0.5));
      else {
        const A = Math.min(_C.ho - 1, Math.max(0, Math.round(k / 2))),
          T = Math.round(c[A] * 2) / 2,
          C = (b - 0.97) / 0.03;
        ((_C.a.fillStyle = `rgba(235,250,255,${(0.8 * (1 - C)).toFixed(2)})`),
          _C.a.fillRect(Math.round(k * 2) / 2 - 1 - C * 2, T - 0.5, 0.5, 0.5),
          _C.a.fillRect(Math.round(k * 2) / 2 + 1 + C * 2, T - 0.5, 0.5, 0.5));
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
          ((_C.a.fillStyle = `rgba(240,252,255,${(y * (g < 1 ? 0.5 : 1)).toFixed(2)})`),
            _C.a.fillRect(Math.round(b * 2) / 2 - 1, k - 0.5, 2, 0.5));
        }
    }
    for (let u = 0; u < 10; u++) {
      const d = (l + u * 41) % 90;
      if (d >= 12) continue;
      const h = 1 - Math.abs(d - 6) / 6,
        y = Math.round(_C.Yt(u * 13 + (((l + u * 41) / 90) | 0) * 7) * _C.S * 2) / 2,
        x = Math.min(_C.ho - 1, Math.max(0, Math.round(y / 2))),
        g = Math.round(c[x] * 2) / 2;
      ((_C.a.fillStyle = `rgba(255,255,250,${(0.85 * h).toFixed(2)})`),
        _C.a.fillRect(y, g, 0.5, 0.5),
        h > 0.5 && _C.a.fillRect(y - 1, g, 2.5, 0.5));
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
        ((_C.a.fillStyle = `rgba(190,230,235,${k.toFixed(3)})`),
          _C.a.fillRect(Math.round(b * 2) / 2, Math.round(x * 2) / 2, Math.round(m * 2) / 2, 0.5),
          _C.a.fillRect(Math.round((b + m * 0.3) * 2) / 2, Math.round(x * 2) / 2 + 0.5, Math.round(m * 0.5 * 2) / 2, 0.5));
      }
    }
  }

function rA(t) {
    const e = _C.$t[t.pane],
      n = _C.Ps[t.pane],
      l = Math.round(t.x0 * 2),
      o = Math.round(t.x1 * 2) - l,
      i = n.height;
    (_C.a.drawImage(n, l, 0, o, i, l / 2, e.y, o / 2, i / 2),
      _C.a.drawImage(_C.Os[t.pane], l, 0, o, i, l / 2, e.y, o / 2, i / 2),
      (_C.a.fillStyle = "rgba(238,230,216,0.55)"),
      t.x0 > 0 && _C.a.fillRect(l / 2, e.y, 0.5, e.h),
      t.x1 < _C.S && _C.a.fillRect((l + o - 1) / 2, e.y, 0.5, e.h),
      sA(t, e, l / 2, o / 2));
  }

function sA(t, e, n, l) {
    const o = e.y,
      i = e.h;
    ((_C.a.fillStyle = "rgba(0,0,0,0.26)"),
      _C.a.fillRect(n, o + i, l, 1),
      (_C.a.fillStyle = "rgba(0,0,0,0.12)"),
      _C.a.fillRect(n + 1, o + i + 1, l - 2, 1.5));
    const c = Math.max(3, Math.round(_C.S / 34));
    for (let s = 0; s < c; s++) {
      const f = t.pane * 131 + s * 17,
        u = 120 + ((_C.Yt(f) * 300) | 0),
        d = _C.Yt(f + 1) * u,
        h = Math.floor((_C.O + d) / u),
        y = (_C.O + d) % u,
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
          ((_C.a.fillStyle = `rgba(235,248,255,${(m * 0.7 * (1 - C / T)).toFixed(2)})`),
            _C.a.fillRect(k + C * 0.5, Math.max(o, v - C * 0.5), 0.5, 0.5));
      } else if (A < 0.55)
        ((_C.a.fillStyle = `rgba(255,255,255,${(m * 0.85).toFixed(2)})`), _C.a.fillRect(k, v, x(7) > 0.5 ? 1 : 0.5, 0.5));
      else {
        const T = Math.round((0.5 + m * (1 + x(7) * 1.5)) * 2) / 2;
        ((_C.a.fillStyle = `rgba(255,255,255,${(m * 0.95).toFixed(2)})`),
          _C.a.fillRect(k, v, 0.5, 0.5),
          (_C.a.fillStyle = `rgba(225,242,255,${(m * 0.5).toFixed(2)})`),
          _C.a.fillRect(k - T, v, T * 2 + 0.5, 0.5),
          _C.a.fillRect(k, Math.max(o, v - T), 0.5, Math.min(T * 2 + 0.5, o + i - Math.max(o, v - T))));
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
        i = 0.22 + 0.12 * Math.sin(_C.O * 0.4),
        c = 1 - (_C.O - e.x2F) / _C.g0.dur;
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
      ((t.globalAlpha = 0.42 + 0.18 * Math.sin(_C.O * 0.28)),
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
      l = (_C.O - n.f) / _C.ua.coat;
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
    for (const t of _C.Wt) {
      const e = t.gooCoat;
      if (!e || t.dissolved) continue;
      const n = _C.O - e.f;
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
    for (const t of _C.Nt) {
      if (!t.body || t.gone) continue;
      const e = t.body.bounds;
      if (e.max.y < _C.xt - 6) continue;
      const n = e.max.x - e.min.x,
        l = (e.min.x + e.max.x) / 2,
        o = Math.max(0, 1 - (_C.xt - e.max.y) / 6);
      ((_C.a.fillStyle = `rgba(0,0,0,${(0.32 * o).toFixed(2)})`),
        _C.a.fillRect(Math.round((l - n * 0.46) * 2) / 2, _C.xt - 1, Math.round(n * 0.92 * 2) / 2, 1.5),
        (_C.a.fillStyle = `rgba(0,0,0,${(0.16 * o).toFixed(2)})`),
        _C.a.fillRect(Math.round((l - n * 0.56) * 2) / 2, _C.xt - 0.5, Math.round(n * 1.12 * 2) / 2, 1));
    }
  }

function M4(t, e) {
    if (!t.body) return;
    let n = _C.T0[_C.Nt.indexOf(t)];
    const crImg = e === "front" && t.crackStage > 0 && n && n.frontC && n.frontC[t.crackStage - 1];
    (t.brokeT != null &&
      n &&
      (t.bkCanv ||
        (t.bkCanv = {
          back: _C.Hx((t.crackStage > 0 && n.backC && n.backC[t.crackStage - 1]) || n.back),
          front: _C.Hx(crImg || n.front),
        }),
      (n = t.bkCanv)),
      _C.a.save(),
      _C.Gy(_C.a, t),
      _C.a.drawImage(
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
      _C.a.restore());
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
    _C.a.save();
    _C.a.fillStyle = "rgba(0,0,0,0.55)";
    _C.a.fillRect(x + 1, y + 1.5, w, h);
    _C.a.fillStyle = l ? "rgb(40,46,60)" : "rgb(18,22,31)";
    _C.a.fillRect(x, y, w, h);
    _C.a.strokeStyle = "rgb(214,170,78)";
    _C.a.lineWidth = 1;
    _C.a.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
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
    _C.a.fillStyle = "rgb(244,226,170)";
    let cx = gx;
    for (const ch of "MAP") {
      const g = GL[ch];
      for (let r = 0; r < gh; r++) for (let c = 0; c < gw; c++) if (g[r][c] === "#") _C.a.fillRect(cx + c, gy + r, 1, 1);
      cx += gw + lg;
    }
    const ax = gx + gw * 3 + lg * 2 + gap,
      ay = gy + (gh - ah) / 2;
    _C.a.fillStyle = "rgb(236,206,120)";
    if (!_C.Sa) {
      _C.a.fillRect(ax, ay, 5, 1);
      _C.a.fillRect(ax + 1, ay + 1, 3, 1);
      _C.a.fillRect(ax + 2, ay + 2, 1, 1);
    } else {
      _C.a.fillRect(ax + 2, ay, 1, 1);
      _C.a.fillRect(ax + 1, ay + 1, 3, 1);
      _C.a.fillRect(ax, ay + 2, 5, 1);
    }
    _C.a.restore();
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
    ((_C.a.fillStyle = "rgba(5,6,10,0.75)"), _C.a.fillRect(o - 1, i - 1, t + 2, n + 2));
    const f = Math.min(_C.Ct, _C.xt);
    ((_C.a.fillStyle = "rgba(16,19,26,0.95)"),
      _C.a.fillRect(o, i, t, s(f) - i),
      _C.Ct < _C.xt &&
        ((_C.a.fillStyle = "rgba(58,78,88,0.95)"),
        _C.a.fillRect(o, s(_C.Ct), t, s(_C.xt) - s(_C.Ct)),
        (_C.a.fillStyle = "rgba(120,140,150,0.95)"),
        _C.a.fillRect(o, s(_C.Ct), t, 0.5)),
      (_C.a.fillStyle = "rgba(255,120,150,0.95)"));
    for (const u of _C.ca) u.gone || _C.a.fillRect(c(u.x) - 0.5, s(u.y) - 0.5, 1, 1);
    ((_C.a.fillStyle = "rgba(70,72,74,1)"),
      _C.a.fillRect(o, s(_C.xt), t, i + n - s(_C.xt)),
      (_C.a.fillStyle = "rgba(238,230,216,0.9)"));
    for (const u of _C.Fe)
      _C.a.fillRect(c(u.x0), s(u.y), Math.max(0.5, c(u.x1) - c(u.x0)), Math.max(0.5, Math.round(u.h * e * 2) / 2));
    _C.$t.forEach((u) => {
      u.S <= 0 && ((_C.a.fillStyle = "rgba(160,175,180,0.3)"), _C.a.fillRect(o, s(u.y), t, 0.5));
    });
    for (const u of _C.Nt) {
      if (!u.body) continue;
      const d = u.body.bounds;
      ((_C.a.fillStyle = u.dead ? "rgba(110,112,110,1)" : "rgba(200,205,200,1)"),
        _C.a.fillRect(
          c(d.min.x),
          s(d.min.y),
          Math.max(0.5, c(d.max.x) - c(d.min.x)),
          Math.max(0.5, s(d.max.y) - s(d.min.y)),
        ));
    }
    _C.a.fillStyle = "rgba(236,170,120,0.55)";
    for (let u = s(_C.Re); u < s(_C.xt); u += 2) _C.a.fillRect(c(_C.et.x), u, 0.5, 1);
    ((_C.a.fillStyle = "rgb(236,170,120)"), _C.a.fillRect(c(_C.et.x) - 0.5, i, 1.5, 1));
    for (const u of _C.Wt)
      ((_C.a.fillStyle = u === _C.ge ? "rgb(255,255,255)" : "rgb(150,160,165)"),
        _C.a.fillRect(c(u.position.x) - 0.5, s(u.position.y) - 0.5, 1.5, 1.5));
    ((_C.a.strokeStyle = "rgba(238,230,216,0.6)"),
      (_C.a.lineWidth = 0.5),
      _C.a.strokeRect(o + 0.25, s(_C.vt) + 0.25, t - 0.5, Math.round(_C.X * e * 2) / 2 - 0.5),
      R4());
  }
})();
