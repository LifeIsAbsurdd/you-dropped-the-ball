// v126 DTB OS Card Sets app (cs*, fs*, dtbSets*)
(function () {
  "use strict";
  const _C = (window._YDTB_CORE = window._YDTB_CORE || {});
  const _OS = (_C._dtbOs = _C._dtbOs || {});

    _OS.rr = rr;
    _OS.rrFill = rrFill;
    _OS.rrStroke = rrStroke;
    _OS.vGrad = vGrad;
    _OS.csW = csW;
    _OS.csT = csT;
    _OS.csMonitor = csMonitor;
    _OS.csScanlines = csScanlines;
    _OS.perfScreen = perfScreen;
    _OS.perfLayer = perfLayer;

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
      _OS.dImg(_OS.DTB.track, x, y, w_, h_);
      frac = Math.max(0, Math.min(1, frac));
      if (frac <= 0) return;
      const fill = done ? _OS.DTB.fill_green : _OS.DTB.fill_orange;
      if (!_OS.ok(fill)) return;
      const inset = 1.5;
      _C.ctx2d.save();
      _C.ctx2d.beginPath();
      _C.ctx2d.rect(x, y, inset + (w_ - 2 * inset) * frac + (frac >= 1 ? inset : 0), h_);
      _C.ctx2d.clip();
      _C.M2(fill, x, y, w_, h_);
      _C.ctx2d.restore();
    }
    /* shared card pool: A2() draws the card front from Ag (same source as binder, trader, inspection) */
    function poolCard(id, holo, x, y, w_, h_, al) {
      _C.ctx2d.save();
      if (al != null && al < 1) _C.ctx2d.globalAlpha = al;
      _C.A2(x, y, w_, h_, id, !!holo);
      if (holo) {
        _C.ctx2d.save();
        _C.ctx2d.translate(x + w_ / 2, y + h_ / 2);
        _C.drawCardHoloOverlay(w_, h_);
        _C.ctx2d.restore();
      }
      _C.ctx2d.restore();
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
      _C.ctx2d.save();
      _C.ctx2d.translate(x, y);
      _C.ctx2d.scale(sc, sc);
      if (align === "L") _C.an(txt, 0, 0, size, color, 1, font);
      else _C.drawPixelText(txt, 0, 0, size, color, 1, font);
      _C.ctx2d.restore();
      return w0 * sc;
    }
    function popupPanel(px, py, pw, ph) {
      _C.ctx2d.fillStyle = "rgba(0,0,0,0.62)";
      _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8);
      _OS.dImg(_OS.DTB.popup, px, py, pw, ph);
      const cb = { x: px + pw - 22, y: py - 6, w: 24, h: 24, lab: "X", act: "closePopup" };
      _OS.dImg(_OS.DTB.x, cb.x, cb.y, 20, 20);
      return cb;
    }
    function star(cx, cy, r) {
      _C.ctx2d.beginPath();
      for (let i = 0; i < 10; i++) {
        const rr = i % 2 ? r * 0.45 : r,
          ang = -Math.PI / 2 + (i * Math.PI) / 5;
        const x = cx + Math.cos(ang) * rr,
          y = cy + Math.sin(ang) * rr;
        i ? _C.ctx2d.lineTo(x, y) : _C.ctx2d.moveTo(x, y);
      }
      _C.ctx2d.closePath();
      _C.ctx2d.fill();
    }
    /* ---------- Card Sets restyled to the OG v2 mockup: VISION CRT bezel + smooth rounded navy UI ---------- */
    const CSM = { x: 6, y: 13.2, w: 276, h: 485.5 };
    _OS.CSS_ = { x: CSM.x + 12.1, y: CSM.y + 12.1 };
    _OS.CSS_.w = CSM.w - 12.1 - 11.3;
    _OS.CSS_.h = CSM.h - 12.1 - 16.4;
    _OS.CSS_.r = _OS.CSS_.x + _OS.CSS_.w;
    _OS.CSS_.b = _OS.CSS_.y + _OS.CSS_.h;
    _OS.CS_TB = 20.5;
    _OS.F_PX = "'Press Start 2P', monospace";
    _OS.F_SK = "'Silkscreen', monospace";
    function rr(x, y, w_, h_, r) {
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
    function rrFill(x, y, w_, h_, r, style) {
      rr(x, y, w_, h_, r);
      _C.ctx2d.fillStyle = style;
      _C.ctx2d.fill();
    }
    function rrStroke(x, y, w_, h_, r, style, lw) {
      rr(x + lw / 2, y + lw / 2, w_ - lw, h_ - lw, Math.max(0.5, r - lw / 2));
      _C.ctx2d.strokeStyle = style;
      _C.ctx2d.lineWidth = lw;
      _C.ctx2d.stroke();
    }
    function vGrad(x, y, h_, stops) {
      const g = _C.ctx2d.createLinearGradient(0, y, 0, y + h_);
      for (const [o, c] of stops) g.addColorStop(o, c);
      return g;
    }
    function csFont(px, fam, bold) {
      _C.ctx2d.font = (bold ? "700 " : "") + px.toFixed(2) + "px " + (fam || _OS.F_SK);
    }
    function csW(txt, px, fam, bold) {
      _C.ctx2d.save();
      csFont(px, fam, bold);
      const w_ = _C.ctx2d.measureText(String(txt)).width;
      _C.ctx2d.restore();
      return w_;
    }
    function csT(txt, x, y, px, color, align, fam, bold, shadow, maxW) {
      txt = String(txt);
      fam = fam || _OS.F_SK;
      _C.ctx2d.save();
      if (maxW) {
        let w_ = csW(txt, px, fam, bold);
        if (w_ > maxW) px = (px * maxW) / w_;
      }
      csFont(px, fam, bold);
      _C.ctx2d.textAlign = align || "left";
      _C.ctx2d.textBaseline = "middle";
      if (shadow) {
        _C.ctx2d.fillStyle = "rgba(0,0,0,0.85)";
        _C.ctx2d.fillText(txt, x + shadow, y + shadow);
      }
      _C.ctx2d.fillStyle = color;
      _C.ctx2d.fillText(txt, x, y);
      _C.ctx2d.restore();
      return csW(txt, px, fam, bold);
    }
    function csImg(im, sx, sy, sw, sh, x, y, w_, h_) {
      if (!_OS.ok(im)) return;
      const s = _C.ctx2d.imageSmoothingEnabled;
      _C.ctx2d.imageSmoothingEnabled = true;
      _C.ctx2d.imageSmoothingQuality = "high";
      _C.ctx2d.drawImage(im, sx, sy, sw, sh, x, y, w_, h_);
      _C.ctx2d.imageSmoothingEnabled = s;
    }
    function csScreenPath() {
      const { x, y, w, h } = { x: _OS.CSS_.x, y: _OS.CSS_.y, w: _OS.CSS_.w, h: _OS.CSS_.h };
      const rt = 7,
        rb = 11;
      _C.ctx2d.beginPath();
      _C.ctx2d.moveTo(x + rt, y);
      _C.ctx2d.lineTo(x + w - rt, y);
      _C.ctx2d.quadraticCurveTo(x + w, y, x + w, y + rt);
      _C.ctx2d.lineTo(x + w, y + h - rb);
      _C.ctx2d.quadraticCurveTo(x + w, y + h, x + w - rb, y + h);
      _C.ctx2d.lineTo(x + rb, y + h);
      _C.ctx2d.quadraticCurveTo(x, y + h, x, y + h - rb);
      _C.ctx2d.lineTo(x, y + rt);
      _C.ctx2d.quadraticCurveTo(x, y, x + rt, y);
      _C.ctx2d.closePath();
    }
    function csMonitor(appTitle) {
      /* stage */
      const bg = _C.ctx2d.createRadialGradient(_C.S / 2, 0, 10, _C.S / 2, _C.X * 0.55, _C.X * 0.8);
      bg.addColorStop(0, "#3a2a1e");
      bg.addColorStop(0.6, "#221710");
      bg.addColorStop(1, "#150e09");
      _C.ctx2d.fillStyle = bg;
      _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8);
      /* bezel */
      _C.ctx2d.save();
      _C.ctx2d.shadowColor = "rgba(0,0,0,0.6)";
      _C.ctx2d.shadowBlur = 8;
      _C.ctx2d.shadowOffsetY = 5;
      rrFill(CSM.x, CSM.y, CSM.w, CSM.h, 12.5, "#6d644e");
      _C.ctx2d.restore();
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
      _C.ctx2d.save();
      rr(CSM.x + 1, CSM.y + 0.8, CSM.w - 2, 3, 2);
      _C.ctx2d.clip();
      _C.ctx2d.fillStyle = "rgba(239,230,207,0.7)";
      _C.ctx2d.fillRect(CSM.x, CSM.y, CSM.w, 1.4);
      _C.ctx2d.restore();
      /* screen with dark rim */
      _C.ctx2d.save();
      csScreenPath();
      _C.ctx2d.fillStyle = "#0d1230";
      _C.ctx2d.fill();
      _C.ctx2d.clip();
      const sg = _C.ctx2d.createRadialGradient(
        _OS.CSS_.x + _OS.CSS_.w / 2,
        _OS.CSS_.y + _OS.CS_TB + _OS.CSS_.h * 0.15,
        10,
        _OS.CSS_.x + _OS.CSS_.w / 2,
        _OS.CSS_.y + _OS.CSS_.h * 0.55,
        _OS.CSS_.h * 0.75,
      );
      sg.addColorStop(0, "#1b245c");
      sg.addColorStop(0.55, "#111742");
      sg.addColorStop(1, "#0b0f2c");
      _C.ctx2d.fillStyle = sg;
      _C.ctx2d.fillRect(_OS.CSS_.x, _OS.CSS_.y, _OS.CSS_.w, _OS.CSS_.h);
      /* title bar */
      _C.ctx2d.fillStyle = vGrad(0, _OS.CSS_.y, _OS.CS_TB, [
        [0, "#4b5fd0"],
        [0.6, "#2d3a9a"],
        [1, "#232e80"],
      ]);
      _C.ctx2d.fillRect(_OS.CSS_.x, _OS.CSS_.y, _OS.CSS_.w, _OS.CS_TB);
      _C.ctx2d.fillStyle = "#0a0d24";
      _C.ctx2d.fillRect(_OS.CSS_.x, _OS.CSS_.y + _OS.CS_TB - 1.4, _OS.CSS_.w, 1.4);
      csImg(_OS.DTB.window, 30, 25, 40, 44, _OS.CSS_.x + 6, _OS.CSS_.y + 3.6, 9.6, 10.6);
      csT("DTB OS", _OS.CSS_.x + 19, _OS.CSS_.y + _OS.CS_TB / 2 - 0.4, 5.8, "#8ff0ff", "left", _OS.F_PX, false, 1);
      const vw = csW("v1.0", 3.9, _OS.F_PX) + 4.5;
      const vpx = _OS.CSS_.x + 19 + csW("DTB OS", 5.8, _OS.F_PX) + 4;
      rrFill(vpx, _OS.CSS_.y + _OS.CS_TB / 2 - 4.2, vw, 8, 1.5, "#c9d2ff");
      csT("v1.0", vpx + vw / 2, _OS.CSS_.y + _OS.CS_TB / 2 - 0.2, 3.9, "#1b2358", "center", _OS.F_PX);
      const xw = 12,
        xh = 11,
        xx = _OS.CSS_.r - 6 - xw,
        xy = _OS.CSS_.y + (_OS.CS_TB - 1.4 - xh) / 2;
      csImg(_OS.DTB.window, 655, 22, 43, 40, xx, xy, xw, xh);
      _C.uiHitboxes.back = _C.uiHitboxes.playBack = { x: xx - 3, y: _OS.CSS_.y, w: xw + 8, h: _OS.CS_TB + 2, lab: "X" };
      _C.uiHitboxes.pcClose = { x: xx - 3, y: _OS.CSS_.y, w: xw + 8, h: _OS.CS_TB + 2, lab: "X" };
      if (appTitle)
        csT(
          appTitle,
          xx - 6,
          _OS.CSS_.y + _OS.CS_TB / 2 - 0.4,
          6.2,
          "#c9d2ff",
          "right",
          _OS.F_SK,
          false,
          0,
          xx - 6 - (vpx + vw + 6),
        );
      _C.ctx2d.restore();
      _C.ctx2d.save();
      csScreenPath();
      _C.ctx2d.strokeStyle = "#2a2620";
      _C.ctx2d.lineWidth = 3;
      _C.ctx2d.stroke();
      _C.ctx2d.restore();
      /* chin */
      const cy = _OS.CSS_.b + 3 + (CSM.y + CSM.h - 3.5 - _OS.CSS_.b - 3) / 2 + 0.5;
      csT("VISION", CSM.x + 13, cy, 3.8, "#5d5646", "left", _OS.F_PX);
      _C.ctx2d.save();
      _C.ctx2d.shadowColor = "#5fdc7a";
      _C.ctx2d.shadowBlur = 3;
      _C.ctx2d.fillStyle = "#5fdc7a";
      _C.ctx2d.beginPath();
      _C.ctx2d.arc(CSM.x + CSM.w - 15, cy, 2, 0, Math.PI * 2);
      _C.ctx2d.fill();
      _C.ctx2d.restore();
    }
    function csScanlines() {
      perfLayer("csScan|" + [_OS.CSS_.x, _OS.CSS_.y, _OS.CSS_.w, _OS.CSS_.h, _OS.CSS_.b].join(","), (g) => {
        const x = _OS.CSS_.x,
          y0 = _OS.CSS_.y,
          w = _OS.CSS_.w,
          h = _OS.CSS_.h,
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
        for (let y = _OS.CSS_.y; y < _OS.CSS_.b; y += 1.5) {
          g.fillStyle = "rgba(0,0,0,0.045)";
          g.fillRect(_OS.CSS_.x, y + 0.75, _OS.CSS_.w, 0.6);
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
      _C.ctx2d.save();
      _C.ctx2d.fillStyle = "#070a1c";
      _C.ctx2d.beginPath();
      _C.ctx2d.arc(x + d / 2, y + d / 2 + 1, d / 2, 0, Math.PI * 2);
      _C.ctx2d.fill();
      _C.ctx2d.restore();
      _C.ctx2d.fillStyle = "#1a2160";
      _C.ctx2d.beginPath();
      _C.ctx2d.arc(x + d / 2, y + d / 2, d / 2, 0, Math.PI * 2);
      _C.ctx2d.fill();
      _C.ctx2d.strokeStyle = "#4a5bb5";
      _C.ctx2d.lineWidth = 1;
      _C.ctx2d.beginPath();
      _C.ctx2d.arc(x + d / 2, y + d / 2, d / 2 - 0.5, 0, Math.PI * 2);
      _C.ctx2d.stroke();
      csT("i", x + d / 2, y + d / 2 + 0.3, d * 0.42, "#c9d2ff", "center", _OS.F_PX);
      hits.push({ x: x - 3, y: y - 3, w: d + 6, h: d + 6, lab: "i", act });
    }
    function csCard(id, holo, x, y, w_, h_, r, missing) {
      _C.ctx2d.save();
      rr(x, y, w_, h_, r);
      _C.ctx2d.clip();
      if (missing) _C.ctx2d.filter = "grayscale(1) brightness(0.30)";
      poolCard(id, holo && !missing, x, y, w_, h_);
      _C.ctx2d.filter = "none";
      _C.ctx2d.restore();
      if (missing) {
        _C.ctx2d.save();
        _C.ctx2d.setLineDash([2.2, 1.8]);
        rrStroke(x, y, w_, h_, r, "#5d69a8", 1.4);
        _C.ctx2d.restore();
        csT("?", x + w_ / 2, y + h_ / 2, Math.max(8, w_ * 0.24), "#7f8ac8", "center", _OS.F_PX, false, 1);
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
      _C.ctx2d.fillStyle = "rgba(4,6,18,0.78)";
      _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8);
      _C.ctx2d.save();
      _C.ctx2d.shadowColor = "rgba(0,0,0,0.55)";
      _C.ctx2d.shadowBlur = 12;
      _C.ctx2d.shadowOffsetY = 4;
      rrFill(px, py, pw, ph, 7, "#070a1c");
      _C.ctx2d.restore();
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
      csT("X", cx + cw / 2, cy + cw / 2 + 0.3, 5.5, "#ffffff", "center", _OS.F_PX);
      return { x: cx - 3, y: cy - 3, w: cw + 6, h: cw + 6, lab: "X", act: "closePopup" };
    }
    function dtbPopup(sets) {
      const hits = _C.uiHitboxes.dtbHits;
      if (_OS.DTBSET.popup === "card") {
        const c = _C.Kr(_OS.DTBSET.card) || {},
          cc = _C.v122CardCounts(_OS.DTBSET.card);
        const set = sets.find((s) => s.cards.some((k) => k.id === _OS.DTBSET.card)) || sets[0];
        const pw = 224,
          ph = 150,
          px = (_OS.CSS_.x + _OS.CSS_.r) / 2 - pw / 2,
          py = (_OS.CSS_.y + _OS.CSS_.b) / 2 - ph / 2;
        hits.push({ x: -4, y: -4, w: _C.S + 8, h: _C.X + 8, act: "closePopup", outside: true });
        hits.push(csModal(px, py, pw, ph, hits));
        const owned = cc.total > 0;
        const iw = 74,
          ih = 111,
          ix = px + 11,
          iy = py + 19;
        csCard(c.id != null ? c.id : _OS.DTBSET.card, cc.h > 0 && cc.n === 0, ix, iy, iw, ih, 3.5, !owned);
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
          _OS.F_SK,
          false,
          0,
          tmax,
        );
        y += 13;
        csT(String(c.name || "").toUpperCase(), tx, y, 6, "#ffe08a", "left", _OS.F_PX, false, 1, tmax);
        y += 14;
        const rn = _C.Gs[c.r | 0] || "",
          rc = _C.v2[rn] || _OS.CREAM;
        const rw = csT(rn, tx, y, 5.4, rc, "left", _OS.F_PX);
        _C.ctx2d.fillStyle = rc;
        for (let k = 0; k < (c.r | 0) + 1; k++) star(tx + rw + 6 + k * 7.5, y, 3.2);
        y += 14;
        const kv = (k, v, col) => {
          csT(k, tx, y, 4.8, "#8f9ad6", "left", _OS.F_SK);
          y += 8.5;
          csT(v, tx, y, 7, col || "#ffffff", "left", _OS.F_SK, true, 0, tmax);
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
          _OS.F_SK,
          false,
          0,
          pw - 16,
        );
        csT("WHICH STAYS UNCHANGED.", px + pw / 2, py + ph - 9, 4.8, "#bfe6c9", "center", _OS.F_SK);
      } else if (_OS.DTBSET.popup === "setInfo" || _OS.DTBSET.popup === "albumInfo") {
        const pw = 206,
          ph = _OS.DTBSET.popup === "setInfo" ? 200 : 176,
          px = (_OS.CSS_.x + _OS.CSS_.r) / 2 - pw / 2,
          py = (_OS.CSS_.y + _OS.CSS_.b) / 2 - ph / 2;
        hits.push({ x: -4, y: -4, w: _C.S + 8, h: _C.X + 8, act: "closePopup", outside: true });
        hits.push(csModal(px, py, pw, ph, hits));
        const cxm = px + pw / 2;
        let y = py + 18;
        if (_OS.DTBSET.popup === "setInfo") {
          const s = sets[_OS.DTBSET.set] || sets[0];
          csT("SET " + s.idx + " OF " + sets.length, cxm, y, 4.6, "#8f9ad6", "center", _OS.F_SK);
          y += 13;
          csT(s.name.toUpperCase(), cxm, y, 6.2, "#ffe08a", "center", _OS.F_PX, false, 1, pw - 24);
          y += 15;
          const c2 = s.owned + " / " + s.total,
            c2w = csW(c2, 4.9, _OS.F_PX);
          csBar(px + 14, y - 3.4, pw - 28 - c2w - 6, 6.8, s.owned / s.total, s.done);
          csT(c2, px + pw - 14, y, 4.9, "#ffffff", "right", _OS.F_PX);
          y += 13;
          const sect = (label, h_) => {
            rrFill(px + 12, y, pw - 24, h_, 4.5, "#0f1438");
            rrStroke(px + 12, y, pw - 24, h_, 4.5, "#2c3678", 1);
            csT(label, px + 19, y + 8, 4.4, "#8f9ad6", "left", _OS.F_SK);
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
              cw_ = csW(t, 5.4, _OS.F_SK, true) + 8;
            const cxx = px + 19 + (k % 3) * 56,
              cyy = y + 14 + Math.floor(k / 3) * 13;
            rrFill(cxx, cyy, Math.min(cw_, 54), 10.5, 2.5, "#1a2160");
            rrStroke(cxx, cyy, Math.min(cw_, 54), 10.5, 2.5, "#3a4690", 0.7);
            csT(t, cxx + Math.min(cw_, 54) / 2, cyy + 5.4, 5.4, _C.v2[nm] || "#ffffff", "center", _OS.F_SK, true);
          });
          y += sh + 6;
          sect("YOUR COPIES", 26);
          const dup = s.cards.reduce((q, c) => q + Math.max(0, c.total - 1), 0),
            hol = s.cards.reduce((q, c) => q + c.h, 0);
          csT("DUPLICATES x" + dup, px + 19, y + 19, 5.4, "#ffffff", "left", _OS.F_SK, true);
          csT("HOLO CARDS x" + hol, px + 80, y + 19, 5.4, "#ffffff", "left", _OS.F_SK, true);
        } else {
          const tot = sets.reduce((s, x) => s + x.total, 0),
            own = sets.reduce((s, x) => s + x.owned, 0),
            done = sets.filter((s) => s.done).length;
          csT("SEASON 1 ALBUM", cxm, y, 6.4, "#ffe08a", "center", _OS.F_PX, false, 1);
          y += 16;
          csT(own + " / " + tot + " CARDS COLLECTED", cxm, y, 6, "#ffffff", "center", _OS.F_SK, true);
          y += 11;
          csT(done + " / " + sets.length + " SETS COMPLETE", cxm, y, 6, "#ffffff", "center", _OS.F_SK, true);
          y += 14;
          sets.forEach((s) => {
            csT(s.name.toUpperCase(), px + 18, y, 5.6, "#8f9ad6", "left", _OS.F_SK);
            const t = s.owned + "/" + s.total;
            csT(t, px + pw - 18, y, 5.6, s.done ? "#8ff0a8" : "#ffffff", "right", _OS.F_SK, true);
            y += 10;
          });
        }
        csT("PHYSICAL ALBUM IN THE ROOM", cxm, py + ph - 17, 4.8, "#bfe6c9", "center", _OS.F_SK);
        csT("STAYS UNCHANGED.", cxm, py + ph - 9, 4.8, "#bfe6c9", "center", _OS.F_SK);
      }
    }

    let dtbDown = null;
    addEventListener(
      "pointerdown",
      (ev) => {
        if (_C.currentScreen === "pcsets" && _C.ee) _OS.perfSkip();
        if ((_C.isCardZoomOpen && _C.isCardZoomOpen()) || _C.currentScreen !== "pcsets" || _C.ee) return;
        dtbDown = { id: ev.pointerId, x: ev.clientX, y: ev.clientY };
        ev.stopImmediatePropagation();
        ev.preventDefault();
      },
      true,
    );
    addEventListener(
      "pointerup",
      (ev) => {
        if ((_C.isCardZoomOpen && _C.isCardZoomOpen()) || _C.currentScreen !== "pcsets") {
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
        typeof _C.renderMenuFrame === "function" && _C.renderMenuFrame();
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
    const _ft = _C.renderMenuFrame;
    _C.renderMenuFrame = function () {
      const r = _ft.apply(this, arguments);
      if (_C.currentScreen === "pcsets") {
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
    const FS = Object.assign(_OS.DTBSET, { inspect: null, flipT: 0, flipped: false, holo: false });
    function fsBg() {
      const g = _C.ctx2d.createRadialGradient(_C.S / 2, _C.X * 0.38, 10, _C.S / 2, _C.X * 0.5, _C.X * 0.72);
      g.addColorStop(0, "#16204f");
      g.addColorStop(0.55, "#0e163c");
      g.addColorStop(1, "#070b24");
      _C.ctx2d.fillStyle = g;
      _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8);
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
          parts.push(_C.formatWorth(_C.ht));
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
        _C.ctx2d.save();
        _C.ctx2d.setTransform(1, 0, 0, 1, 0, 0);
        _C.ctx2d.drawImage(ent.bmp, 0, 0);
        _C.ctx2d.restore();
        Object.assign(_C.uiHitboxes, ent.w);
        PERF_SCREEN.hits++;
        return;
      }
      _C.ctx2d.save();
      _C.ctx2d.setTransform(_C.It.width / _C.S, 0, 0, _C.It.width / _C.S, 0, 0);
      draw();
      _C.ctx2d.restore();
      PERF_SCREEN.builds++;
      if (window.__perfNoScreenCache || ent || PERF_SCREEN.pending.has(key) || typeof createImageBitmap !== "function")
        return;
      /* capture asynchronously so the GPU readback never blocks the frame that opened the screen */
      const wsnap = Object.assign({}, _C.uiHitboxes);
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
      _C.ctx2d.save();
      _C.ctx2d.setTransform(1, 0, 0, 1, 0, 0);
      _C.ctx2d.drawImage(c, c._ox, c._oy);
      _C.ctx2d.restore();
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
      const m = _C.ctx2d.getTransform(),
        k = perfK(),
        ga = _C.ctx2d.globalAlpha;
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
      const w_ = csW(txt, px, _OS.F_PX);
      const key = ["glow", txt, x, y, px, color, blur, glow, _C.ctx2d.globalAlpha].join(",");
      const half = w_ / 2 + blur * 2 + 6;
      perfLayer(
        key,
        (g) => {
          g.globalAlpha = _C.ctx2d.globalAlpha;
          g.font = px.toFixed(2) + "px " + _OS.F_PX;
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
      _C.ctx2d.drawImage(c, x, y, w_, h_);
      return true;
    }
    function perfCaptureMissing(id, x, y, w_, h_) {
      try {
        const img = _C.S2(id, false);
        if (!img) return;
        const m = _C.ctx2d.getTransform();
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
        const s = _C.ctx2d.imageSmoothingEnabled,
          q = _C.ctx2d.imageSmoothingQuality;
        _C.ctx2d.imageSmoothingEnabled = true;
        _C.ctx2d.imageSmoothingQuality = "high";
        _C.ctx2d.drawImage(c, x, y, w_, h_);
        _C.ctx2d.imageSmoothingEnabled = s;
        _C.ctx2d.imageSmoothingQuality = q;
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
      _C.ctx2d.fillStyle = "rgba(3,6,22,0.55)";
      _C.ctx2d.fillRect(0, 0, _C.S, 31);
      _C.ctx2d.fillStyle = "#02040f";
      _C.ctx2d.fillRect(0, 31, _C.S, 1.4);
    }
    function fsSetClose() {
      /* red [X] top-right, returns to the DTB OS desktop */
      const xw = 17,
        xh = 16,
        xx = _C.S - 9 - xw,
        xy = 8;
      const pr = _OS.pressed("pcClose");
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
      _C.ctx2d.save();
      _C.ctx2d.strokeStyle = "#ffffff";
      _C.ctx2d.lineWidth = 2;
      _C.ctx2d.lineCap = "round";
      const cx = xx + xw / 2,
        cy = xy + xh / 2,
        r = 3.8;
      _C.ctx2d.beginPath();
      _C.ctx2d.moveTo(cx - r, cy - r);
      _C.ctx2d.lineTo(cx + r, cy + r);
      _C.ctx2d.moveTo(cx + r, cy - r);
      _C.ctx2d.lineTo(cx - r, cy + r);
      _C.ctx2d.stroke();
      _C.ctx2d.restore();
      _C.uiHitboxes.back = _C.uiHitboxes.playBack = { x: xx - 3, y: xy - 4, w: xw + 7, h: xh + 8, lab: "X" };
      _C.uiHitboxes.pcClose = { x: xx - 3, y: xy - 4, w: xw + 7, h: xh + 8, lab: "X" };
      return xx;
    }
    function fsBack(hits, act) {
      csT("< BACK", 9, 16.5, 6.2, "#f4f1e6", "left", _OS.F_PX, false, 1);
      hits.push({ x: 3, y: 4, w: 50, h: 25, lab: "BACK", act });
    }
    function fsCheck(cx, cy, r) {
      _C.ctx2d.save();
      _C.ctx2d.shadowColor = "rgba(0,0,0,0.5)";
      _C.ctx2d.shadowBlur = 2;
      _C.ctx2d.shadowOffsetY = 1;
      _C.ctx2d.fillStyle = "#2fbf55";
      _C.ctx2d.beginPath();
      _C.ctx2d.arc(cx, cy, r, 0, Math.PI * 2);
      _C.ctx2d.fill();
      _C.ctx2d.restore();
      const g = _C.ctx2d.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.1, cx, cy, r);
      g.addColorStop(0, "#6fe084");
      g.addColorStop(1, "#2aa84c");
      _C.ctx2d.fillStyle = g;
      _C.ctx2d.beginPath();
      _C.ctx2d.arc(cx, cy, r, 0, Math.PI * 2);
      _C.ctx2d.fill();
      _C.ctx2d.strokeStyle = "#d9f7df";
      _C.ctx2d.lineWidth = Math.max(0.6, r * 0.1);
      _C.ctx2d.beginPath();
      _C.ctx2d.arc(cx, cy, r - 0.4, 0, Math.PI * 2);
      _C.ctx2d.stroke();
      _C.ctx2d.strokeStyle = "#ffffff";
      _C.ctx2d.lineWidth = Math.max(1.2, r * 0.24);
      _C.ctx2d.lineCap = "round";
      _C.ctx2d.lineJoin = "round";
      _C.ctx2d.beginPath();
      _C.ctx2d.moveTo(cx - r * 0.45, cy + r * 0.02);
      _C.ctx2d.lineTo(cx - r * 0.12, cy + r * 0.36);
      _C.ctx2d.lineTo(cx + r * 0.48, cy - r * 0.34);
      _C.ctx2d.stroke();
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
      _C.ctx2d.save();
      rr(x + ins, y + ins, fw, (h_ - 2 * ins) * 0.45, (h_ - 2 * ins) / 2);
      _C.ctx2d.clip();
      _C.ctx2d.fillStyle = "rgba(255,255,255,0.28)";
      _C.ctx2d.fillRect(x, y, w_, h_);
      _C.ctx2d.restore();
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
        const m = _C.ctx2d.getTransform(),
          k = perfK();
        const sc = Math.hypot(m.a, m.b) / k; /* extra scale from any local transform (normally 1) */
        const tw = Math.max(1, Math.round(w_ * k * sc)),
          th = Math.max(1, Math.round(h_ * k * sc));
        const c = csCrispThumb(id, im, tw, th);
        const s = _C.ctx2d.imageSmoothingEnabled,
          q = _C.ctx2d.imageSmoothingQuality;
        _C.ctx2d.imageSmoothingEnabled = true;
        _C.ctx2d.imageSmoothingQuality = "high";
        _C.ctx2d.drawImage(c, x, y, w_, h_);
        _C.ctx2d.imageSmoothingEnabled = s;
        _C.ctx2d.imageSmoothingQuality = q;
        if (holo && typeof _C.V122HB !== "undefined" && _C.V122HB.complete && _C.V122HB.naturalWidth) _C.M2(_C.V122HB, x, y, w_, h_);
        return true;
      } catch (_) {
        return false;
      }
    }
    /* card from the shared pool with cream frame; missing = darkened + desaturated art with MISSING pill */
    function fsCard(id, holo, x, y, w_, h_, r, missing, crisp) {
      _C.ctx2d.save();
      rr(x, y, w_, h_, r);
      _C.ctx2d.clip();
      if (missing) _C.ctx2d.filter = "brightness(0.62) saturate(0.55)";
      if (!(crisp && csDrawCrisp(id, holo && !missing, x, y, w_, h_))) poolCard(id, holo && !missing, x, y, w_, h_);
      _C.ctx2d.filter = "none";
      if (missing) {
        _C.ctx2d.fillStyle = "rgba(6,10,34,0.18)";
        _C.ctx2d.fillRect(x, y, w_, h_);
      }
      _C.ctx2d.restore();
      rrStroke(x, y, w_, h_, r, missing ? "#b9b29a" : "#efe6c8", Math.max(1.2, w_ * 0.04));
      if (missing) {
        const pw = w_ * 0.86,
          ph = Math.max(9, h_ * 0.15),
          px = x + (w_ - pw) / 2,
          py = y + h_ * 0.56 - ph / 2;
        rrFill(px, py + 0.8, pw, ph, 2, "rgba(0,0,0,0.55)");
        rrFill(px, py, pw, ph, 2, "rgba(9,14,40,0.92)");
        rrStroke(px, py, pw, ph, 2, "rgba(120,132,200,0.55)", 0.6);
        csT("MISSING", px + pw / 2, py + ph / 2 + 0.4, ph * 0.56, "#f4f1e6", "center", _OS.F_PX, false, 0.6, pw - 4);
      }
    }
    function fsOverview(sets) {
      fsBg();
      const hits = (_C.uiHitboxes.dtbHits = []);
      fsHeaderBar();
      csT("CARD SETS", 12, 16.5, 8.4, "#f6c453", "left", _OS.F_PX, false, 1.2);
      const xx = fsSetClose();
      csInfoBtn(xx - 8 - 16, 8, 16, "albumInfo", hits);
      const L0 = 14,
        R0 = _C.S - 14;
      const tot = sets.reduce((s, x) => s + x.total, 0),
        own = sets.reduce((s, x) => s + x.owned, 0);
      const cnt = own + " / " + tot,
        cw_ = csW(cnt, 6.4, _OS.F_PX);
      fsBar(L0, 44, R0 - L0 - cw_ - 9, 8, tot ? own / tot : 0, own === tot);
      csT(cnt, R0, 48.2, 6.4, "#ffffff", "right", _OS.F_PX, false, 0.8);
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
        _C.ctx2d.save();
        _C.ctx2d.translate(ccx - cwd * 0.13, cy + 1.5);
        _C.ctx2d.rotate(-0.13);
        _C.ctx2d.shadowColor = "rgba(0,0,0,0.55)";
        _C.ctx2d.shadowBlur = 4;
        _C.ctx2d.shadowOffsetY = 2;
        fsCard(cA.id, false, -cwd / 2, -cht / 2, cwd, cht, 3, false, true);
        _C.ctx2d.restore();
        _C.ctx2d.save();
        _C.ctx2d.translate(ccx + cwd * 0.13, cy);
        _C.ctx2d.rotate(0.09);
        _C.ctx2d.shadowColor = "rgba(0,0,0,0.55)";
        _C.ctx2d.shadowBlur = 4;
        _C.ctx2d.shadowOffsetY = 2;
        fsCard(cB.id, false, -cwd / 2, -cht / 2, cwd, cht, 3, false, true);
        _C.ctx2d.restore();
        if (s.done) fsCheck(ccx + cwd * 0.13 + cwd * 0.47, cy - cht / 2 + 1.5, 6.6);
        csT(s.name.toUpperCase(), ccx, y0 + zone * 0.8, 6.2, "#ffffff", "center", _OS.F_PX, false, 1, _C.S / 2 - 16);
        const c2 = s.owned + "/" + s.total,
          c2w = csW(c2, 6, _OS.F_PX);
        const bw = 78,
          by = y0 + zone * 0.93;
        const bx = ccx - (bw + 7 + c2w) / 2;
        fsBar(bx, by - 3.6, bw, 7.2, s.owned / s.total, s.done);
        csT(c2, bx + bw + 7, by, 6, s.done ? "#8ff0a8" : "#ffffff", "left", _OS.F_PX);
        hits.push({ x: ccx - _C.S / 4, y: y0 - 2, w: _C.S / 2, h: zone + 2, act: "openSet", i, lab: s.name });
      });
      fsScan();
    }
    function fsDetail(sets) {
      const s = sets[FS.set] || sets[0];
      fsBg();
      const hits = (_C.uiHitboxes.dtbHits = []);
      fsHeaderBar();
      fsBack(hits, "backOverview");
      const xx = fsSetClose();
      const ib = 16;
      csInfoBtn(xx - 8 - ib, 8, ib, "setInfo", hits);
      csT(s.name.toUpperCase(), _C.S / 2, 16.5, 8, "#f6c453", "center", _OS.F_PX, false, 1.2, xx - 8 - ib - 62);
      const L0 = 14,
        R0 = _C.S - 14;
      const c2 = s.owned + " / " + s.total,
        c2w = csW(c2, 6.4, _OS.F_PX);
      fsBar(L0, 44, R0 - L0 - c2w - 9, 8, s.owned / s.total, s.done);
      csT(c2, R0, 48.2, 6.4, s.done ? "#8ff0a8" : "#ffffff", "right", _OS.F_PX, false, 0.8);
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
        _C.ctx2d.save();
        _C.ctx2d.shadowColor = "rgba(0,0,0,0.55)";
        _C.ctx2d.shadowBlur = 4;
        _C.ctx2d.shadowOffsetY = 2;
        fsCard(c.id, c.h > 0 && c.n === 0, x, y, cwd, cht, 3.4, !c.owned, true);
        _C.ctx2d.restore();
        if (c.owned) {
          fsCheck(x + cwd - 1, y + 1, 6.2);
          if (c.h > 0) {
            const pw = 19,
              ph = 9,
              px = x - 4,
              py = y - 4;
            const g = _C.ctx2d.createLinearGradient(px, 0, px + pw, 0);
            g.addColorStop(0, "#ffd1f3");
            g.addColorStop(0.5, "#c8f7ff");
            g.addColorStop(1, "#fff3b0");
            rrFill(px, py, pw, ph, ph / 2, g);
            rrStroke(px, py, pw, ph, ph / 2, "#ffffff", 1);
            csT("HOLO", px + pw / 2, py + ph / 2 + 0.3, 3.4, "#1a1030", "center", _OS.F_PX);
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
          _OS.F_PX,
          false,
          0.8,
          cwd + gapx - 2,
        );
      });
      /* bottom status strip */
      _C.ctx2d.fillStyle = "#02040f";
      _C.ctx2d.fillRect(0, footTop, _C.S, 1.2);
      const left = s.total - s.owned;
      const msg =
        left > 0 ? left + (left === 1 ? " CARD LEFT TO COMPLETE SET" : " CARDS LEFT TO COMPLETE SET") : "SET COMPLETE!";
      const mw = csW(msg, 6.2, _OS.F_PX);
      const tx = _C.S / 2 - (mw + 18) / 2;
      /* trophy */
      _C.ctx2d.save();
      _C.ctx2d.translate(tx + 6, footTop + 21);
      _C.ctx2d.fillStyle = left > 0 ? "#f0b93a" : "#5fdc7a";
      _C.ctx2d.beginPath();
      _C.ctx2d.moveTo(-4.5, -6);
      _C.ctx2d.lineTo(4.5, -6);
      _C.ctx2d.lineTo(3.6, 0.5);
      _C.ctx2d.quadraticCurveTo(0, 3.5, -3.6, 0.5);
      _C.ctx2d.closePath();
      _C.ctx2d.fill();
      _C.ctx2d.lineWidth = 1.1;
      _C.ctx2d.strokeStyle = _C.ctx2d.fillStyle;
      _C.ctx2d.beginPath();
      _C.ctx2d.arc(-5, -3.2, 2.2, Math.PI * 0.5, Math.PI * 1.5);
      _C.ctx2d.stroke();
      _C.ctx2d.beginPath();
      _C.ctx2d.arc(5, -3.2, 2.2, -Math.PI * 0.5, Math.PI * 0.5);
      _C.ctx2d.stroke();
      _C.ctx2d.fillRect(-1, 2, 2, 3);
      _C.ctx2d.fillRect(-3.6, 5, 7.2, 1.8);
      _C.ctx2d.restore();
      csT(msg, tx + 18, footTop + 21.5, 6.2, left > 0 ? "#f6c453" : "#5fdc7a", "left", _OS.F_PX, false, 1);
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
      const hits = (_C.uiHitboxes.dtbHits = []);
      fsHeaderBar();
      fsBack(hits, "backDetail");
      fsSetClose();
      csT(s.name.toUpperCase(), _C.S / 2, 16.5, 8, "#f6c453", "center", _OS.F_PX, false, 1.2, _C.S - 130);
      /* hero card (scaled up into the space freed by removing Flip / Holo) */
      const cht = 262,
        cwd = (cht * 2) / 3,
        cx = _C.S / 2,
        cy = 48 + cht / 2;
      const spot = _C.ctx2d.createRadialGradient(cx, cy, 10, cx, cy, 160);
      spot.addColorStop(0, "rgba(255,214,140,0.30)");
      spot.addColorStop(0.45, "rgba(255,190,110,0.10)");
      spot.addColorStop(1, "rgba(255,190,110,0)");
      _C.ctx2d.fillStyle = spot;
      _C.ctx2d.fillRect(cx - 170, cy - 170, 340, 340);
      const x = cx - cwd / 2,
        y = cy - cht / 2;
      _C.ctx2d.save();
      _C.ctx2d.translate(cx, cy);
      _C.ctx2d.shadowColor = "rgba(0,0,0,0.6)";
      _C.ctx2d.shadowBlur = 8;
      _C.ctx2d.shadowOffsetY = 3;
      fsCard(c.id, c.h > 0 && c.n === 0, -cwd / 2, -cht / 2, cwd, cht, 5, false);
      _C.ctx2d.restore();
      fsCheck(x + cwd - 2, y + 2, 10.5);
      /* arrows cycle owned cards */
      if (owned.length > 1) {
        csT("\u2039", 17, cy, 24, "#f4f1e6", "center", _OS.F_SK, true, 1.2);
        csT("\u203a", _C.S - 17, cy, 24, "#f4f1e6", "center", _OS.F_SK, true, 1.2);
        hits.push({ x: 0, y: cy - 34, w: 36, h: 68, act: "prevCard", lab: "<" });
        hits.push({ x: _C.S - 36, y: cy - 34, w: 36, h: 68, act: "nextCard", lab: ">" });
      }
      /* collector info panel */
      const px = 12,
        py = 326,
        pw = _C.S - 24,
        ph = _C.X - py - 14;
      _C.ctx2d.save();
      _C.ctx2d.shadowColor = "rgba(0,0,0,0.5)";
      _C.ctx2d.shadowBlur = 6;
      _C.ctx2d.shadowOffsetY = 2;
      rrFill(px, py, pw, ph, 7, "#060a22");
      _C.ctx2d.restore();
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
      const nw = csW(num, 7.2, _OS.F_PX);
      csT(num, px + pw - 14, py + 24, 7.2, "#ffffff", "right", _OS.F_PX, false, 0.8);
      /* card title: one uniform color for the whole name */
      csT(
        String(def.name || c.name || "").toUpperCase(),
        px + 14,
        py + 24,
        8.6,
        "#f4f1e6",
        "left",
        _OS.F_PX,
        false,
        1,
        pw - 40 - nw,
      );
      _C.ctx2d.strokeStyle = "rgba(70,84,160,0.55)";
      _C.ctx2d.lineWidth = 0.8;
      _C.ctx2d.beginPath();
      _C.ctx2d.moveTo(px + 10, py + 44);
      _C.ctx2d.lineTo(px + pw - 10, py + 44);
      _C.ctx2d.stroke();
      const flavTop = py + ph - 40;
      _C.ctx2d.strokeStyle = "rgba(70,84,160,0.55)";
      _C.ctx2d.lineWidth = 0.8;
      _C.ctx2d.beginPath();
      _C.ctx2d.moveTo(px + 10, flavTop);
      _C.ctx2d.lineTo(px + pw - 10, flavTop);
      _C.ctx2d.stroke();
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
      _C.ctx2d.strokeStyle = "rgba(70,84,160,0.35)";
      _C.ctx2d.beginPath();
      _C.ctx2d.moveTo(px + pw / 2, gridTop + 10);
      _C.ctx2d.lineTo(px + pw / 2, gridBot - 10);
      _C.ctx2d.stroke();
      for (let q = 0; q < 4; q++) {
        const qx = px + (pw * ((q % 2) + 0.5)) / 2;
        const ry = gridTop + rowH * Math.floor(q / 2);
        csT(labels[q], qx, ry + rowH * 0.36, 5.6, "#c9d0f0", "center", _OS.F_PX, false, 0.6, pw / 2 - 16);
        csT(vals[q], qx, ry + rowH * 0.7, 9.2, vcols[q], "center", _OS.F_PX, false, 1, pw / 2 - 16);
      }
      const flav = String(def.flavor || "").trim();
      const line = flav
        ? flav
        : s.name.toUpperCase() + "  -  CARD " + String(def.number || c.number || idx).padStart(3, "0");
      csT(line, px + pw / 2, flavTop + 20, 6.4, "#e6e9fb", "center", _OS.F_SK, false, 0, pw - 20);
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
      if (FS.view === "inspect") {
        FS.view = "detail";
        fsDetail(sets);
      } else if (FS.view === "detail") fsDetail(sets);
      else fsOverview(sets);
      if (FS.popup) dtbPopup(sets);
      window.__DTB.last = {
        view: FS.view,
        set: FS.set,
        popup: FS.popup,
        inspect: FS.inspect,
        flipped: FS.flipped,
        holo: FS.holo,
        hits: (_C.uiHitboxes.dtbHits || []).map((h) => ({ ...h })),
        close: _C.uiHitboxes.pcClose,
      };
    }
    function dtbSetsTap(t, e) {
      const hits = _C.uiHitboxes.dtbHits || [];
      if (!FS.popup && _OS.hit(_C.uiHitboxes.pcClose, t, e)) {
        _C.Zr = { key: "pcClose", t: performance.now() };
        _C.Le = null;
        _C.transitionToScreen("pc");
        _C.Xn();
        (_C.R.menu = _C.R.menu || []).push("pcsets>pc");
        return;
      }
      for (let i = hits.length - 1; i >= 0; i--) {
        const h = hits[i];
        if (!_OS.hit(h, t, e)) continue;
        if (h.act === "closePopup") {
          FS.popup = null;
          _C.dt += 1;
          _C.playSampledSfx("mouse", 0.9);
          (_C.R.v121snd = _C.R.v121snd || []).push("mouse:pc-inside");
          return;
        }
        if (FS.popup) return;
        if (h.act === "openSet") {
          FS.view = "detail";
          FS.set = h.i;
          _C.dt += 1;
          _C.playSampledSfx("mouse", 0.9);
          (_C.R.v121snd = _C.R.v121snd || []).push("mouse:pc-inside");
          return;
        }
        if (h.act === "backOverview") {
          FS.view = "overview";
          _C.dt += 1;
          _C.playSampledSfx("mouse", 0.9);
          (_C.R.v121snd = _C.R.v121snd || []).push("mouse:pc-inside");
          return;
        }
        if (h.act === "backDetail") {
          FS.view = "detail";
          FS.flipT = 0;
          _C.dt += 1;
          _C.playSampledSfx("mouse", 0.9);
          (_C.R.v121snd = _C.R.v121snd || []).push("mouse:pc-inside");
          return;
        }
        if (h.act === "albumInfo") {
          FS.popup = "albumInfo";
          _C.dt += 1;
          _C.playSampledSfx("mouse", 0.9);
          (_C.R.v121snd = _C.R.v121snd || []).push("mouse:pc-inside");
          return;
        }
        if (h.act === "setInfo") {
          FS.popup = "setInfo";
          _C.dt += 1;
          _C.playSampledSfx("mouse", 0.9);
          (_C.R.v121snd = _C.R.v121snd || []).push("mouse:pc-inside");
          return;
        }
        if (h.act === "card") {
          const openSetCardZoom = (setIdx, cardId, isReplace) => {
            const sets = setsData();
            const s = sets[setIdx] || sets[0];
            const owned = fsOwnedInSet(s);
            const k = owned.findIndex((q) => q.id === cardId);
            if (k < 0) return;
            const c = owned[k];
            const def = _C.Kr(c.id) || {};
            const rn = _C.Gs[def.r | 0] || "";
            let qual = c.quality || def.quality || "";
            if (!qual) {
              try {
                const eRow = _C.hn.find((q) => q && q.id === c.id && q.quality);
                if (eRow) qual = eRow.quality;
              } catch (_) {}
            }
            qual = String(qual || "PERFECT").toUpperCase();
            const infoLine = [
              { text: rn, color: _C.v2[rn] || "#ffffff" },
              { text: " • ", color: "#8c96be" },
              { text: "x" + c.total + (c.h > 0 ? " (" + c.h + " HOLO)" : ""), color: c.total > 1 ? "#FFE68C" : "#ffffff" },
              { text: " • ", color: "#8c96be" },
              { text: qual, color: qual === "PERFECT" ? "#5fdc7a" : qual === "WORN" ? "#f6c453" : "#ff9a8a" },
            ];
            const nav =
              owned.length > 1
                ? {
                    index: k,
                    total: owned.length,
                    prev: () => openSetCardZoom(setIdx, owned[(k - 1 + owned.length) % owned.length].id, true),
                    next: () => openSetCardZoom(setIdx, owned[(k + 1) % owned.length].id, true),
                  }
                : null;
            FS.inspect = c.id;
            _C.dt += 1;
            _C.openCardZoom(
              { ...def, id: c.id, holo: c.h > 0 && c.n === 0 },
              {
                source: "pcsets",
                replace: !!isReplace,
                infoLine,
                nav,
                onClose: () => {
                  FS.inspect = null;
                },
              },
            );
          };
          openSetCardZoom(FS.set, h.id, false);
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
            _C.playSampledSfx("mouse", 0.9);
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
})();
