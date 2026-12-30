// Shared card zoom (moved from js/core/card-holo-fx.js, v131 WIP cp52)
(function () {
  "use strict";
  const _C = (window._YDTB_CORE = window._YDTB_CORE || {});

let Vs = null;
let zoomStaticCv = null;
let zoomCacheKey = null;
let zoomSettledKey = null;
let zoomLastUt = null;
let zoomPtr = null;

function zoomIsPcScreen(scr) {
    const s = scr != null ? scr : _C.currentScreen;
    return s === "pcsets" || s === "pctrader" || !!(_C.o6 && _C.o6.has(s));
  }

function zoomPlaySfx(kind, scr) {
    try {
      if (zoomIsPcScreen(scr)) {
        if (typeof _C.playSampledSfx === "function") _C.playSampledSfx("mouse", 0.9);
        (_C.R.v121snd = _C.R.v121snd || []).push("mouse:pc-inside");
      } else if (typeof _C.playSfxCue === "function") {
        _C.playSfxCue("tink", kind === "open" ? 0.5 : 0.4);
      }
    } catch (_) {}
  }

function zoomClearHitboxes() {
    if (!_C.uiHitboxes) return;
    _C.uiHitboxes.zoomFull = null;
    _C.uiHitboxes.zoomClose = null;
    _C.uiHitboxes.zoomActions = null;
    _C.uiHitboxes.zoomNav = null;
    _C.uiHitboxes.labPick = null;
    _C.uiHitboxes.wpThis = null;
    _C.uiHitboxes.wpRepick = null;
  }

function zoomReleaseCache() {
    zoomCacheKey = null;
    zoomSettledKey = null;
    if (zoomStaticCv) {
      zoomStaticCv.width = 0;
      zoomStaticCv.height = 0;
    }
  }

function zoomFinalizeExternalClear(prev) {
    if (!prev || prev._closed) return;
    prev._closed = true;
    zoomPtr = null;
    zoomClearHitboxes();
    zoomReleaseCache();
    if (prev.opts && typeof prev.opts.onClose === "function") {
      try {
        prev.opts.onClose("external");
      } catch (err) {
        console.error("cardZoom onClose", err);
      }
    }
  }

function isCardZoomOpen() {
    return !!(_C.Ut && _C.Ut.card);
  }

function openCardZoom(card, opts) {
    if (!card || card.id == null) return !1;
    const o = opts || {};
    const base = _C.Kr(card.id) || {};
    const merged = { ...base, ...card, face: 1, flavor: card.flavor || base.flavor || "" };
    const prev = _C.Ut;
    const isReplace = !!o.replace && !!prev;
    if (
      !isReplace &&
      prev &&
      prev.card &&
      prev.card.id === merged.id &&
      !!prev.card.holo === !!merged.holo &&
      ((prev.opts && prev.opts.source) || "") === (o.source || "")
    ) {
      return !0;
    }
    if (prev && !isReplace && !prev._closed) {
      prev._closed = true;
      if (prev.opts && typeof prev.opts.onClose === "function") {
        try {
          prev.opts.onClose("replaced");
        } catch (err) {
          console.error("cardZoom onClose", err);
        }
      }
    }
    const nowPerf = performance.now();
    _C.Ut = {
      card: merged,
      t0: _C.Ua(),
      animT0: isReplace && prev && prev.animT0 ? prev.animT0 : nowPerf,
      screen: _C.currentScreen,
      opts: o,
      _closed: false,
    };
    zoomLastUt = _C.Ut;
    zoomCacheKey = null;
    zoomSettledKey = null;
    zoomPtr = null;
    if (!o.silentOpen) zoomPlaySfx("open", _C.currentScreen);
    return !0;
  }

function closeCardZoom(reason, silent) {
    const why = reason || "dismiss";
    const prev = _C.Ut;
    _C.Ut = null;
    zoomLastUt = null;
    zoomPtr = null;
    if (Vs) Vs.style.display = "none";
    zoomClearHitboxes();
    zoomReleaseCache();
    if (!prev) return !1;
    if (!silent && why !== "screenChange" && why !== "debug" && why !== "external") {
      zoomPlaySfx("close", prev.screen != null ? prev.screen : _C.currentScreen);
    }
    if (!prev._closed) {
      prev._closed = true;
      if (prev.opts && typeof prev.opts.onClose === "function") {
        try {
          prev.opts.onClose(why);
        } catch (err) {
          console.error("cardZoom onClose", err);
        }
      }
    }
    return !0;
  }

function S1(t) {
    return openCardZoom(t, { source: "legacy" });
  }

function mk() {
    return (
      Vs ||
        ((Vs = document.createElement("canvas")),
        (Vs.id = "zoomCv"),
        (Vs.style.cssText = "position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;display:none;z-index:50"),
        (document.getElementById("wrap") || document.body).appendChild(Vs)),
      Vs
    );
  }

function qg() {
    if (zoomLastUt && zoomLastUt !== _C.Ut) {
      const stale = zoomLastUt;
      zoomLastUt = null;
      zoomFinalizeExternalClear(stale);
    }
    if (Vs) Vs.style.display = "none";
    zoomClearHitboxes();
    zoomReleaseCache();
  }

function zoomFitText(ctx, text, x, y, maxW, baseSize, fontFam, color) {
    let sz = baseSize;
    ctx.font = sz + "px " + fontFam;
    const tw = ctx.measureText(text).width;
    if (tw > maxW && tw > 0) {
      sz = Math.max(5, Math.floor((sz * (maxW / tw)) * 10) / 10);
      ctx.font = sz + "px " + fontFam;
    }
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, x, y, maxW);
  }

function zoomDrawButton(ctx, bx, by, bw, bh, label, style) {
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.fillRect(bx + 2, by + 3, bw, bh);
    let fill = "rgba(16,18,24,0.94)";
    let border = "rgb(236,190,90)";
    let txtCol = "#7FE3FF";
    if (style === "gold") {
      fill = "rgba(28,22,10,0.95)";
      border = "rgb(236,190,90)";
      txtCol = "#FFE68C";
    } else if (style === "green") {
      fill = "rgba(18,54,32,0.96)";
      border = "rgb(96,216,126)";
      txtCol = "#E4F8E8";
    } else if (style === "blue") {
      fill = "rgba(18,34,54,0.96)";
      border = "rgb(112,174,218)";
      txtCol = "#C8E2F0";
    } else if (style === "nav") {
      fill = "rgba(14,20,44,0.94)";
      border = "rgba(127,227,255,0.75)";
      txtCol = "#F4F1E6";
    }
    ctx.fillStyle = fill;
    ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = border;
    ctx.fillRect(bx, by, bw, 1);
    ctx.fillRect(bx, by + bh - 1, bw, 1);
    ctx.fillRect(bx, by, 1, bh);
    ctx.fillRect(bx + bw - 1, by, 1, bh);
    zoomFitText(ctx, label, bx + bw / 2, by + bh / 2 + 0.5, bw - 10, 7.5, "'Press Start 2P',monospace", txtCol);
  }

function zoomDrawOwnedBadge(ctx, cardId, u, by) {
    if (typeof _C.v122CardCounts !== "function") return;
    const cc = _C.v122CardCounts(cardId);
    if (!cc || cc.total <= 0) return;
    const lbl = "OWNED: " + cc.total + " (" + (cc.h || 0) + " HOLO)";
    ctx.font = "7px 'Press Start 2P',monospace";
    const tw = Math.ceil(ctx.measureText(lbl).width),
      bw = Math.min(u - 16, tw + 28),
      bh = 22,
      bx = (u - bw) / 2;
    ctx.fillStyle = "rgba(8,12,20,0.92)";
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = cc.total > 1 ? "rgb(245,204,96)" : "rgba(127,227,255,0.8)";
    ctx.lineWidth = 1;
    ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
    ctx.font = "7px 'Press Start 2P',monospace";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    const hcol = cc.total > 1 ? "#FFE68C" : "#7FE3FF",
      pre = "OWNED: " + cc.total + " ",
      hol = "(" + (cc.h || 0) + " HOLO)",
      wp = ctx.measureText(pre).width,
      wh = ctx.measureText(hol).width,
      x0 = u / 2 - (wp + wh) / 2 + 1.3,
      ty = by + bh / 2 + 0.4,
      _n = "" + cc.total,
      _d = 7 * (_n[0] === "1" ? 0.25 : 0.125),
      _x = x0 + _d / 2;
    ctx.fillStyle = hcol;
    ctx.fillText("OWNED: ", _x, ty);
    ctx.fillText(_n, _x + ctx.measureText("OWNED:").width - _d, ty);
    const hg = ctx.createLinearGradient(_x + wp - _d, ty - 3.5, _x + wp - _d + wh, ty + 3.5);
    hg.addColorStop(0, "#FBF6B0");
    hg.addColorStop(0.18, "#F6F45A");
    hg.addColorStop(0.34, "#7BF25A");
    hg.addColorStop(0.5, "#2FDCA0");
    hg.addColorStop(0.66, "#2FC8F5");
    hg.addColorStop(0.84, "#5AA8FF");
    hg.addColorStop(1, "#C9B8FF");
    const num = "" + (cc.h || 0),
      wb = ctx.measureText("(").width,
      wn = ctx.measureText(num).width,
      hx = _x + wp - _d + wb + wn + ctx.measureText(" ").width;
    ctx.save();
    ctx.beginPath();
    ctx.rect(hx, ty - 12, ctx.measureText("HOLO").width + 1, 24);
    ctx.clip();
    ctx.fillStyle = hg;
    ctx.fillText(hol, _x + wp - _d, ty);
    ctx.restore();
    const seg = (txt, sx, sw) => {
      const g2 = ctx.createLinearGradient(sx, ty - 4, sx + sw, ty + 4);
      g2.addColorStop(0, "#F6F45A");
      g2.addColorStop(0.3, "#7BF25A");
      g2.addColorStop(0.55, "#2FDCA0");
      g2.addColorStop(0.78, "#2FC8F5");
      g2.addColorStop(1, "#A98CFF");
      ctx.fillStyle = g2;
      ctx.fillText(txt, sx, ty);
    };
    seg("(", _x + wp - _d, wb);
    seg(num, _x + wp - _d + wb, wn);
    seg(")", _x + wp - _d + wh - ctx.measureText(")").width, ctx.measureText(")").width);
  }

function zoomDrawInfoLine(ctx, infoLine, u, y) {
    if (!infoLine) return;
    const segs = Array.isArray(infoLine) ? infoLine : [{ text: String(infoLine), color: "#E6E9FB" }];
    const fullText = segs.map((s) => s.text).join("");
    if (!fullText) return;
    const maxW = u - 20;
    let sz = 6.2;
    const fam = "'Press Start 2P',monospace";
    ctx.font = sz + "px " + fam;
    const totalW = ctx.measureText(fullText).width;
    if (totalW > maxW && totalW > 0) {
      sz = Math.max(4.5, Math.floor((sz * (maxW / totalW)) * 10) / 10);
      ctx.font = sz + "px " + fam;
    }
    const drawW = ctx.measureText(fullText).width;
    let curX = (u - drawW) / 2;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    for (const s of segs) {
      ctx.fillStyle = s.color || "#E6E9FB";
      ctx.fillText(s.text, curX, y);
      curX += ctx.measureText(s.text).width;
    }
  }

function drawCardZoom() {
    if (zoomLastUt && zoomLastUt !== _C.Ut) {
      const stale = zoomLastUt;
      zoomLastUt = null;
      zoomFinalizeExternalClear(stale);
    }
    const ut = _C.Ut;
    const t = ut && ut.card;
    if (!t) {
      _C.qg();
      return;
    }
    if (!_C.currentScreen || _C.ee || (ut.screen && ut.screen !== _C.currentScreen)) {
      closeCardZoom("screenChange", !0);
      return;
    }
    zoomLastUt = ut;
    const opts = ut.opts || {};
    const l = mk();
    l.style.display = "block";
    const rect = _C.It.getBoundingClientRect();
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    const c = Math.max(1, Math.round(rect.width * dpr));
    const s = Math.max(1, Math.round(rect.height * dpr));
    if (l.width !== c || l.height !== s) {
      l.width = c;
      l.height = s;
      zoomCacheKey = null;
      zoomSettledKey = null;
    }
    const u = _C.S,
      d = _C.X,
      sx = c / u,
      sy = s / d;

    // Consistent reserved bands across every screen: same 256x384 card size on 288x512
    const topBand = 40;
    const hasActions = Array.isArray(opts.actions) && opts.actions.length > 0;
    const hasNav = !!(opts.nav && opts.nav.total > 1);
    const hasInfo = !!opts.infoLine;
    const botBand = hasInfo && (hasNav || hasActions) ? 62 : 52;
    const sideMargin = 16;
    const gap = 8;
    const availW = Math.max(60, u - sideMargin * 2);
    const availH = Math.max(90, d - topBand - botBand - gap * 2);
    const cw = Math.min(availW, (availH * 2) / 3);
    const ch = cw * 1.5;
    const cx = u / 2;
    const cy = topBand + gap + availH / 2;

    // Compute hitboxes every frame (cheap & keeps uiHitboxes fresh after frame reset)
    _C.uiHitboxes.zoomClose = { x: u - 42, y: 2, w: 40, h: 40 };
    _C.uiHitboxes.zoomActions = [];
    _C.uiHitboxes.zoomNav = null;
    _C.uiHitboxes.labPick = null;
    _C.uiHitboxes.wpThis = null;
    _C.uiHitboxes.wpRepick = null;

    const resolvedActions = [];
    if (hasActions) {
      const nAct = Math.min(2, opts.actions.length);
      const bh = 26;
      const by = d - 34;
      if (nAct === 1) {
        const a = opts.actions[0];
        const bw = 176;
        const bx = u / 2 - bw / 2;
        const lbl = typeof a.label === "function" ? a.label() : a.label;
        const st = typeof a.style === "function" ? a.style() : a.style;
        const box = { x: bx, y: by, w: bw, h: bh, id: a.id, label: lbl, style: st, onPress: a.onPress };
        resolvedActions.push(box);
        _C.uiHitboxes.zoomActions.push(box);
        if (a.id === "labPick") _C.uiHitboxes.labPick = box;
      } else {
        const bw = 122,
          bgap = 12,
          x0 = u / 2 - bw - bgap / 2;
        for (let idx = 0; idx < 2; idx++) {
          const a = opts.actions[idx];
          const bx = x0 + idx * (bw + bgap);
          const lbl = typeof a.label === "function" ? a.label() : a.label;
          const st = typeof a.style === "function" ? a.style() : a.style;
          const box = { x: bx, y: by, w: bw, h: bh, id: a.id, label: lbl, style: st, onPress: a.onPress };
          resolvedActions.push(box);
          _C.uiHitboxes.zoomActions.push(box);
          if (a.id === "wpThis") _C.uiHitboxes.wpThis = box;
          if (a.id === "wpRepick") _C.uiHitboxes.wpRepick = box;
        }
      }
    }
    let navBoxes = null;
    if (hasNav) {
      const bh = 24,
        bw = 86,
        by = d - 30;
      navBoxes = {
        prev: { x: 16, y: by, w: bw, h: bh },
        next: { x: u - 16 - bw, y: by, w: bw, h: bh },
      };
      _C.uiHitboxes.zoomNav = navBoxes;
    }

    const img = _C.g1(t.id);
    const imgOk = !!(img && img.complete && img.naturalWidth);
    const wantBorder = !!(t.holo || opts.holoBorder);
    const hbOk = !!(wantBorder && _C.V122HB && _C.V122HB.complete && _C.V122HB.naturalWidth);
    const cc = typeof _C.v122CardCounts === "function" ? _C.v122CardCounts(t.id) : null;
    const ownedSig = cc ? cc.total + ":" + (cc.h || 0) : "0";
    const infoSig = hasInfo
      ? Array.isArray(opts.infoLine)
        ? opts.infoLine.map((q) => q.text + "@" + q.color).join("|")
        : String(opts.infoLine)
      : "";
    const actSig = resolvedActions.map((a) => a.id + ":" + a.label + ":" + a.style).join("|");
    const navSig = hasNav ? opts.nav.index + "/" + opts.nav.total : "";
    const cacheKey = [t.id, t.holo ? 1 : 0, opts.holoBorder ? 1 : 0, imgOk ? 1 : 0, hbOk ? 1 : 0, ownedSig, infoSig, actSig, navSig, c, s].join("#");

    const elapsed = Math.max(0, performance.now() - (ut.animT0 || 0));
    const rawT = Math.min(1, elapsed / 150);
    const eased = 1 - Math.pow(1 - rawT, 3);
    const animating = rawT < 1;

    // Skip full redraw once settled and non-holo (saves phone GPU/battery)
    if (!animating && !t.holo && zoomSettledKey === cacheKey) {
      _C.uiHitboxes.zoomFull = {
        cw: +cw.toFixed(1),
        ch: +ch.toFixed(1),
        rot: !1,
        pw: c,
        ph: s,
        dpr,
        src: imgOk ? img.naturalWidth + "x" + img.naturalHeight : null,
      };
      return;
    }

    // Rebuild static offscreen cache when needed
    if (zoomCacheKey !== cacheKey) {
      if (!zoomStaticCv) zoomStaticCv = document.createElement("canvas");
      if (zoomStaticCv.width !== c || zoomStaticCv.height !== s) {
        zoomStaticCv.width = c;
        zoomStaticCv.height = s;
      }
      const sc = zoomStaticCv.getContext("2d");
      sc.setTransform(1, 0, 0, 1, 0, 0);
      sc.clearRect(0, 0, c, s);
      sc.save();
      sc.scale(sx, sy);

      // Card art + optional holo border
      sc.save();
      sc.imageSmoothingEnabled = !0;
      sc.imageSmoothingQuality = "high";
      if (imgOk) {
        sc.drawImage(img, cx - cw / 2, cy - ch / 2, cw, ch);
        if (hbOk) sc.drawImage(_C.V122HB, cx - cw / 2, cy - ch / 2, cw, ch);
      } else {
        sc.fillStyle = "rgb(8,13,27)";
        sc.fillRect(cx - cw / 2, cy - ch / 2, cw, ch);
      }
      sc.restore();

      // Top-right close X button (28x28 visual inside 40x40 touch target)
      const xbx = u - 36,
        xby = 8,
        xbs = 28;
      sc.fillStyle = "rgba(0,0,0,0.5)";
      sc.fillRect(xbx + 1.5, xby + 2, xbs, xbs);
      sc.fillStyle = "rgba(16,18,24,0.92)";
      sc.fillRect(xbx, xby, xbs, xbs);
      sc.strokeStyle = "rgb(236,190,90)";
      sc.lineWidth = 1;
      sc.strokeRect(xbx + 0.5, xby + 0.5, xbs - 1, xbs - 1);
      sc.fillStyle = "#FFE68C";
      sc.font = "10px 'Press Start 2P',monospace";
      sc.textAlign = "center";
      sc.textBaseline = "middle";
      sc.fillText("X", xbx + xbs / 2 + 0.5, xby + xbs / 2 + 0.5);

      // Optional small info line directly under card (Card Sets rarity / copies / quality)
      if (hasInfo) {
        const infoY = hasNav || hasActions ? d - 44 : d - 24;
        zoomDrawInfoLine(sc, opts.infoLine, u, infoY);
      }

      // Optional footer action buttons (Pack Lab, Trade Up)
      if (resolvedActions.length) {
        for (const a of resolvedActions) zoomDrawButton(sc, a.x, a.y, a.w, a.h, a.label, a.style);
      } else if (hasNav && navBoxes) {
        zoomDrawButton(sc, navBoxes.prev.x, navBoxes.prev.y, navBoxes.prev.w, navBoxes.prev.h, "< PREV", "nav");
        zoomDrawButton(sc, navBoxes.next.x, navBoxes.next.y, navBoxes.next.w, navBoxes.next.h, "NEXT >", "nav");
        const pageLbl = (opts.nav.index + 1) + "/" + opts.nav.total;
        zoomFitText(sc, pageLbl, u / 2, navBoxes.prev.y + navBoxes.prev.h / 2 + 0.5, 76, 7, "'Press Start 2P',monospace", "#C9D0F0");
      } else if (!hasInfo) {
        zoomDrawOwnedBadge(sc, t.id, u, d - 30);
      }

      sc.restore();
      zoomCacheKey = cacheKey;
    }

    const f = l.getContext("2d");
    f.setTransform(1, 0, 0, 1, 0, 0);
    f.clearRect(0, 0, c, s);
    f.fillStyle = "rgba(4,5,9," + (0.78 * eased).toFixed(3) + ")";
    f.fillRect(0, 0, c, s);
    const footTopPx = Math.floor((d - botBand - 4) * sy);
    f.fillStyle = "rgba(4,5,9," + (0.98 * eased).toFixed(3) + ")";
    f.fillRect(0, footTopPx, c, s - footTopPx);

    if (animating) {
      const scAnim = 0.92 + 0.08 * eased;
      f.save();
      f.globalAlpha = eased;
      f.translate(c / 2, s / 2);
      f.scale(scAnim, scAnim);
      f.translate(-c / 2, -s / 2);
      f.drawImage(zoomStaticCv, 0, 0);
      if (t.holo) {
        f.save();
        f.scale(sx, sy);
        f.translate(cx, cy);
        _C.drawCardHoloOverlay(cw, ch, f);
        f.restore();
      }
      f.restore();
      zoomSettledKey = null;
    } else {
      f.drawImage(zoomStaticCv, 0, 0);
      if (t.holo) {
        f.save();
        f.scale(sx, sy);
        f.translate(cx, cy);
        _C.drawCardHoloOverlay(cw, ch, f);
        f.restore();
        zoomSettledKey = null;
      } else {
        zoomSettledKey = cacheKey;
      }
    }

    _C.uiHitboxes.zoomFull = {
      cw: +cw.toFixed(1),
      ch: +ch.toFixed(1),
      rot: !1,
      pw: c,
      ph: s,
      dpr,
      src: imgOk ? img.naturalWidth + "x" + img.naturalHeight : null,
    };
    _C.uiHitboxes.flavor = { x: 0, y: 0, w: _C.S, h: _C.X };
  }

function bk() {
    return drawCardZoom();
  }

// Central capture-phase input blocking & dismissal for shared card zoom
(function () {
    const hit = (b, p) => b && p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;
    addEventListener(
      "pointerdown",
      (ev) => {
        if (!isCardZoomOpen()) return;
        ev.stopImmediatePropagation();
        ev.preventDefault();
        if (zoomPtr) return; // ignore extra fingers
        zoomPtr = { id: ev.pointerId, sx: ev.clientX, sy: ev.clientY, moved: 0 };
      },
      true,
    );
    addEventListener(
      "pointermove",
      (ev) => {
        if (!isCardZoomOpen()) return;
        ev.stopImmediatePropagation();
        ev.preventDefault();
        if (zoomPtr && zoomPtr.id === ev.pointerId) {
          zoomPtr.moved = Math.max(zoomPtr.moved, Math.hypot(ev.clientX - zoomPtr.sx, ev.clientY - zoomPtr.sy));
        }
      },
      true,
    );
    addEventListener(
      "pointerup",
      (ev) => {
        if (!isCardZoomOpen()) {
          zoomPtr = null;
          return;
        }
        ev.stopImmediatePropagation();
        ev.preventDefault();
        if (!zoomPtr || zoomPtr.id !== ev.pointerId) return;
        const moved = Math.max(zoomPtr.moved, Math.hypot(ev.clientX - zoomPtr.sx, ev.clientY - zoomPtr.sy));
        zoomPtr = null;
        if (moved > 14) return; // drag ignored, does not close
        const p = _C.lc(ev);
        const acts = _C.uiHitboxes && _C.uiHitboxes.zoomActions;
        if (Array.isArray(acts)) {
          for (const a of acts) {
            if (hit(a, p)) {
              if (typeof a.onPress === "function") a.onPress();
              return;
            }
          }
        }
        const nav = _C.uiHitboxes && _C.uiHitboxes.zoomNav;
        const opts = _C.Ut && _C.Ut.opts;
        if (nav && opts && opts.nav) {
          if (hit(nav.prev, p) && typeof opts.nav.prev === "function") {
            opts.nav.prev();
            return;
          }
          if (hit(nav.next, p) && typeof opts.nav.next === "function") {
            opts.nav.next();
            return;
          }
        }
        if (hit(_C.uiHitboxes && _C.uiHitboxes.zoomClose, p)) {
          closeCardZoom("x");
          return;
        }
        closeCardZoom("tap");
      },
      true,
    );
    addEventListener(
      "pointercancel",
      (ev) => {
        if (zoomPtr && zoomPtr.id === ev.pointerId) zoomPtr = null;
        if (!isCardZoomOpen()) return;
        ev.stopImmediatePropagation();
        ev.preventDefault();
      },
      true,
    );
    addEventListener(
      "wheel",
      (ev) => {
        if (!isCardZoomOpen()) return;
        ev.stopImmediatePropagation();
        ev.preventDefault();
      },
      { capture: true, passive: false },
    );
    addEventListener(
      "click",
      (ev) => {
        if (!isCardZoomOpen()) return;
        ev.stopImmediatePropagation();
        ev.preventDefault();
      },
      true,
    );
    addEventListener("blur", () => {
      zoomPtr = null;
    });
    addEventListener(
      "keydown",
      (ev) => {
        if (!isCardZoomOpen()) return;
        ev.stopImmediatePropagation();
        ev.preventDefault();
        if (ev.key === "Escape") closeCardZoom("escape");
      },
      true,
    );
  })();

  _C.openCardZoom = openCardZoom;
  _C.closeCardZoom = closeCardZoom;
  _C.isCardZoomOpen = isCardZoomOpen;
  _C.drawCardZoom = drawCardZoom;
  _C.S1 = S1;
  _C.qg = qg;
  _C.bk = bk;
})();
