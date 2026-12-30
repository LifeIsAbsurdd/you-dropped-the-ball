// Choir audio, Wildcard picker, Trade-Up UI & 4 reveal FX, pixel glyph font, Data/Profile screen (drawDataProfileScreen) & PC Other menu (drawPcOtherMenu)
(function () {
  "use strict";
  const _C = (window._YDTB_CORE = window._YDTB_CORE || {});

  _C.v124ChoirPlay = v124ChoirPlay;
  _C.v124WPInspectOn = v124WPInspectOn;
  _C.Ak = Ak;
  _C.v122TrTap = v122TrTap;
  _C.v123TUTestStart = v123TUTestStart;
  _C.v123TUTestEnd = v123TUTestEnd;
  _C.drawDataProfileScreen = drawDataProfileScreen;
  _C.drawPcOtherMenu = drawPcOtherMenu;
  _C.Ks = Ks;
  _C.yp = yp;
  _C.R2 = R2;

function v124ChoirStop(why) {
    const n = _C.V124CHOIR.src,
      g = _C.V124CHOIR.gain;
    _C.V124CHOIR.src = null;
    _C.V124CHOIR.gain = null;
    _C.V124CHOIR.pending = null;
    if (!n) return;
    try {
      const t = _C.ut.currentTime;
      g.gain.cancelScheduledValues(t);
      g.gain.setValueAtTime(g.gain.value, t);
      g.gain.linearRampToValueAtTime(0, t + 0.04);
      n.stop(t + 0.05);
    } catch (_) {
      try {
        n.stop();
      } catch (__) {}
    }
    _C.V124CHOIR.log.push({ ev: "stop", why: why, t: +performance.now().toFixed(1) });
  }

function v124ChoirPlay(an) {
    if (!_C.ut || !_C.V124CHOIR.buf) return;
    v124ChoirStop("restart");
    try {
      _C.ut.state === "suspended" && _C.ut.resume().catch(() => {});
      const n = _C.ut.createBufferSource();
      n.buffer = _C.V124CHOIR.buf;
      const g = _C.ut.createGain();
      g.gain.value = 1;
      n.connect(g);
      g.connect(_C.$l);
      n.start();
      _C.V124CHOIR.src = n;
      _C.V124CHOIR.gain = g;
      n.onended = () => {
        if (_C.V124CHOIR.src === n) {
          _C.V124CHOIR.src = null;
          _C.V124CHOIR.gain = null;
        }
      };
      _C.V124CHOIR.log.push({
        ev: "play",
        t: +performance.now().toFixed(1),
        el: +(performance.now() - an.t0).toFixed(1),
        dur: +_C.V124CHOIR.buf.duration.toFixed(4),
      });
    } catch (_) {}
  }

function v124ChoirFrame(an, el) {
    if (!an || an.wildSeq !== "intro" || an.choirDone || el < 1680) return;
    an.choirDone = !0;
    _C.v124ChoirLoad();
    if (!_C.Ot.sound) return;
    if (_C.V124CHOIR.buf) v124ChoirPlay(an);
    else _C.V124CHOIR.pending = an;
  }

(function _v124ChoirLoop() {
    try {
      if (typeof _C.v122Tr !== "undefined") {
        if (_C.currentScreen === "pctrader") _C.v124ChoirLoad();
        if (_C.V124CHOIR.src || _C.V124CHOIR.pending) {
          const an = _C.v122Tr.anim;
          if (!an || an.wildSeq !== "intro" || _C.currentScreen !== "pctrader") v124ChoirStop("left");
        }
      }
    } catch (_) {}
    setTimeout(
      _v124ChoirLoop,
      typeof _C.currentScreen !== "undefined" && _C.currentScreen === "pctrader" && (_C.V124CHOIR.src || _C.V124CHOIR.pending) ? 25 : 250,
    );
  })();

const V124WILD_SRC = "./assets/img_126_V124WILD_SRC.png";

const V124WILD_IMG = (() => {
    const im = new Image();
    im.src = V124WILD_SRC;
    return im;
  })();

function v124WildImgOk() {
    return V124WILD_IMG.complete && V124WILD_IMG.naturalWidth > 0;
  }

function v124WildBegin() {
    const sl = _C.v122Tr.slots;
    if (sl.length !== 2 || sl[0].r !== 3) return !1;
    const inputs = sl.slice();
    _C.v122Tr.anim = {
      t0: performance.now(),
      inputs,
      out: { id: inputs[0].id, name: inputs[0].name, r: 3, album: inputs[0].album, holo: !0 },
      isWild: !0,
      fx: 4,
      wildSeq: "intro",
      isNew: !1,
      isNewHolo: !1,
      nowTotal: 0,
      nowHolo: 0,
      holoPct: 100,
      sndFlash: !1,
      sndRev: !1,
      ticks: 0,
    };
    _C.v122Tr.wildOpen = !1;
    _C.v122Tr.wildPick = null;
    _C.v124I3Start(_C.v122Tr.anim);
    return !0;
  }

function v124WildChoose(chosenId) {
    const an = _C.v122Tr.anim;
    if (!an || an.wildSeq !== "intro" || !_C.Kr(chosenId)) return !1;
    const inputs = _C.v122Tr.slots.slice();
    if (inputs.length !== 2 || inputs[0].r !== 3) return !1;
    const holoCnt = inputs.filter((s) => s.holo).length;
    for (const s of inputs) _C.v122RemoveCard(s.id, s.holo);
    const outCard = _C.Kr(chosenId),
      outHolo = !0;
    const prev = _C.v122CardCounts(outCard.id);
    _C.v122AddCard(outCard.id, outHolo);
    const now = _C.v122CardCounts(outCard.id);
    _C.g1(outCard.id);
    an.inputs = inputs;
    an.out = { id: outCard.id, name: outCard.name, r: outCard.r, album: outCard.album, holo: outHolo };
    an.isNew = prev.total === 0;
    an.isNewHolo = outHolo && prev.h === 0;
    an.nowTotal = now.total;
    an.nowHolo = now.h;
    an.sndRev = !1;
    an.wildSeq = "reveal";
    an.t0 = performance.now() - 1680;
    _C.v122Tr.slots = [];
    _C.v122Tr.wildOpen = !1;
    _C.v122Tr.wildPick = null;
    (_C.R.v122tradeup = _C.R.v122tradeup || []).push({
      fromR: 3,
      n: inputs.length,
      holoIn: holoCnt,
      outId: outCard.id,
      outR: outCard.r,
      outHolo,
      isWild: !0,
    });
    return !0;
  }

function v122TrRun(chosenId) {
    const sl = _C.v122Tr.slots;
    if (!sl.length) return !1;
    const sr = sl[0].r,
      need = sr === 3 ? 2 : 5;
    if (sl.length !== need) return !1;
    if (sr === 3 && !_C.Kr(chosenId)) return !1;
    const inputs = sl.slice();
    const holoCnt = inputs.filter((s) => s.holo).length;
    for (const s of inputs) _C.v122RemoveCard(s.id, s.holo);
    let outCard,
      outHolo,
      isWild = !1;
    if (sr === 3) {
      outCard = _C.Kr(chosenId);
      outHolo = !0;
      isWild = !0;
    } else {
      const pool = _C.Ka.filter((c) => c.r === sr + 1);
      outCard = pool[Math.floor(Math.random() * pool.length)] || _C.Ka[0];
      outHolo = Math.random() < holoCnt * 0.2;
    }
    const prev = _C.v122CardCounts(outCard.id);
    _C.v122AddCard(outCard.id, outHolo);
    const now = _C.v122CardCounts(outCard.id);
    _C.g1(outCard.id);
    _C.v122Tr.anim = {
      t0: performance.now(),
      inputs,
      out: { id: outCard.id, name: outCard.name, r: outCard.r, album: outCard.album, holo: outHolo },
      isWild,
      isNew: prev.total === 0,
      isNewHolo: outHolo && prev.h === 0,
      nowTotal: now.total,
      nowHolo: now.h,
      holoPct: isWild ? 100 : holoCnt * 20,
      sndFlash: !1,
      sndRev: !1,
      ticks: 0,
    };
    _C.v122Tr.slots = [];
    _C.v122Tr.wildOpen = !1;
    _C.v122Tr.wildPick = null;
    _C.v124I3Start(_C.v122Tr.anim);
    (_C.R.v122tradeup = _C.R.v122tradeup || []).push({
      fromR: sr,
      n: inputs.length,
      holoIn: holoCnt,
      outId: outCard.id,
      outR: outCard.r,
      outHolo,
      isWild,
    });
    return !0;
  }

const V124WP_IMG = (() => {
    const m = {};
    const d = {
      bg: "./assets/img_127_bg.webp",
      all: "./assets/img_128_all.webp",
      need: "./assets/img_129_need.webp",
      com: "./assets/img_130_com.webp",
      rar: "./assets/img_131_rar.webp",
      epi: "./assets/img_132_epi.webp",
      leg: "./assets/img_133_leg.webp",
      thisone: "./assets/img_134_thisone.webp",
      repick: "./assets/img_135_repick.webp",
    };
    for (const k in d) {
      const im = new Image();
      im.src = d[k];
      m[k] = im;
    }
    return m;
  })();

function v124WPImg(k) {
    const im = V124WP_IMG[k];
    return im && im.complete && im.naturalWidth ? im : null;
  }

function v124WPDraw(k, x, y, w, h, al) {
    const im = v124WPImg(k);
    if (!im) return;
    if (al != null && al < 1) {
      _C.ctx2d.save();
      _C.ctx2d.globalAlpha = al;
      _C.M2(im, x, y, w, h);
      _C.ctx2d.restore();
    } else _C.M2(im, x, y, w, h);
  }

const V124WP = {
    gridTop: 2,
    gridBot: 474,
    xs: [8, 148],
    W: 132,
    H: 154,
    gx: 8,
    gy: 4,
    tabY: 477,
    tabH: 28,
    tabW: 50,
    tabGap: 6,
    tabX0: 7,
    tabs: [
      ["missing", "need", "NEED H", "rgb(255,232,150)"],
      ["0", "com", "COM", "rgb(222,228,232)"],
      ["1", "rar", "RAR", "rgb(165,228,238)"],
      ["2", "epi", "EPI", "rgb(212,182,244)"],
      ["3", "leg", "LEG", "rgb(240,214,140)"],
    ],
    insBtnY: 462,
    insBtnH: 38,
    insThis: { x: 10, w: 130 },
    insRepick: { x: 148, w: 130 },
  };

function v124WPInspectOn() {
    return !!(_C.v122Tr.wildOpen && (_C.v122Tr.wpInspect != null || (_C.isCardZoomOpen && _C.isCardZoomOpen() && _C.Ut && _C.Ut.opts && _C.Ut.opts.source === "tradeup-wildcard")));
  }

function v124WPList() {
    const m = _C.v122AllCounts(),
      f = _C.v122Tr.wildFilter,
      list = [];
    for (const c of _C.Ka) {
      const ct = m.get(c.id) || { n: 0, h: 0, total: 0 };
      if (f === "missing" && ct.total > 0) continue;
      if (f === "0" && c.r !== 0) continue;
      if (f === "1" && c.r !== 1) continue;
      if (f === "2" && c.r !== 2) continue;
      if (f === "3" && c.r !== 3) continue;
      list.push({ id: c.id, name: c.name, r: c.r, n: ct.n, h: ct.h, total: ct.total });
    }
    return list;
  }

function v124WPMaxScroll(n) {
    const P = V124WP,
      rows = Math.ceil(n / 2);
    if (rows <= 0) return 0;
    return Math.max(0, rows * P.H + (rows - 1) * P.gy - (P.gridBot - P.gridTop));
  }

function v124WPCount(txt, ax, ay, alignRight, isHolo, k) {
    // ax, ay: anchor in logical units; ay is the ink bottom. k = device px per logical unit
    _C.ctx2d.save();
    _C.ctx2d.setTransform(1, 0, 0, 1, 0, 0);
    _C.ctx2d.textAlign = "left";
    _C.ctx2d.textBaseline = "alphabetic";
    const px = Math.max(1, Math.round(8.6 * k));
    const font = px + "px 'Press Start 2P',monospace";
    _C.ctx2d.font = font;
    const ink = v123TInk(txt, font),
      iw = ink.w,
      ih = ink.h;
    const inkL = ax * k - (alignRight ? iw : 0),
      inkB = ay * k;
    const x = Math.round(inkL + ink.dx),
      y = Math.round(inkB - ih + ink.dy);
    _C.ctx2d.save();
    _C.ctx2d.fillStyle = "rgba(0,0,0,0.62)";
    _C.ctx2d.shadowColor = "rgba(0,0,0,0.65)";
    _C.ctx2d.shadowBlur = Math.max(1, 0.6 * k);
    _C.ctx2d.fillText(txt, x, y + Math.round(0.6 * k));
    _C.ctx2d.restore();
    const ow = Math.max(1, Math.round(0.8 * k));
    _C.ctx2d.fillStyle = "rgba(8,10,8,0.94)";
    for (let dx = -ow; dx <= ow; dx++) for (let dy = -ow; dy <= ow; dy++) if (dx || dy) _C.ctx2d.fillText(txt, x + dx, y + dy);
    if (isHolo) {
      const g = _C.ctx2d.createLinearGradient(inkL, inkB - ih, inkL + iw, inkB - ih);
      const st = [
        [0, "#F8F580"],
        [0.2, "#96F25A"],
        [0.4, "#50E687"],
        [0.6, "#2FCCE5"],
        [0.8, "#78AAFF"],
        [1, "#C8AAFA"],
      ];
      for (const [p, c] of st) g.addColorStop(p, c);
      _C.ctx2d.fillStyle = g;
    } else _C.ctx2d.fillStyle = "rgb(255,255,255)";
    _C.ctx2d.fillText(txt, x, y);
    _C.ctx2d.restore();
  }

function v124WPDrawGrid() {
    const P = V124WP;
    const bg = v124WPImg("bg");
    if (bg) _C.M2(bg, 0, 0, _C.S, _C.X);
    else {
      _C.ctx2d.fillStyle = "rgb(8,10,18)";
      _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8);
    }
    _C.uiHitboxes.back = _C.uiHitboxes.playBack = null;
    _C.uiHitboxes.pcClose = null;
    _C.uiHitboxes.trWildPrev = _C.uiHitboxes.trWildNext = _C.uiHitboxes.trWildCancel = _C.uiHitboxes.trWildGo = null;
    const list = v124WPList(),
      maxS = v124WPMaxScroll(list.length);
    _C.v122Tr.wildScroll = Math.max(0, Math.min(maxS, _C.v122Tr.wildScroll || 0));
    _C.uiHitboxes.wpGrid = { x: 0, y: P.gridTop, w: _C.S, h: P.gridBot - P.gridTop, max: maxS };
    _C.uiHitboxes.trWildCards = [];
    const k = _C.ctx2d.getTransform().a;
    _C.ctx2d.save();
    _C.ctx2d.beginPath();
    _C.ctx2d.rect(0, P.gridTop, _C.S, P.gridBot - P.gridTop);
    _C.ctx2d.clip();
    if (!list.length) {
      _C.drawPixelText("NO CARDS IN THIS FILTER", _C.S / 2, 220, 1.3, _C.tt, 1, "S");
    }
    list.forEach((c, i) => {
      const col = i % 2,
        row = (i / 2) | 0;
      const bx = P.xs[col],
        by = P.gridTop + row * (P.H + P.gy) - (_C.v122Tr.wildScroll || 0);
      if (by + P.H < P.gridTop || by > P.gridBot) return;
      const missing = c.total === 0;
      // card art, always shown as the holo it would become
      const iw = 90,
        ih = 135,
        ix = bx + (P.W - iw) / 2,
        iy = by + 1;
      _C.ctx2d.save();
      v123TRR(_C.ctx2d, ix, iy, iw, ih, (iw * 30) / 512);
      _C.ctx2d.clip();
      _C.ctx2d.translate(ix + iw / 2, iy + ih / 2);
      if (missing) _C.ctx2d.globalAlpha = 0.38;
      _C.A2(-iw / 2, -ih / 2, iw, ih, c.id, !0);
      _C.ctx2d.restore();
      if (missing) {
        const mw = 64,
          mh = 21,
          mx = ix + (iw - mw) / 2,
          my = iy + (ih - mh) / 2;
        v123BDraw("badgeMissing", mx, my, mw, mh);
        v123TText("MISSING", mx * 2.5, my * 2.5, mw * 2.5, mh * 2.5, 18, "PS", "rgb(255,255,255)");
      } else {
        const inset = (iw * 17) / 336,
          insetB = (ih * 29) / 504;
        if (c.h > 0) v124WPCount("Hx" + c.h, ix + inset, iy + ih - insetB, false, true, k);
        if (c.n > 0) v124WPCount("Rx" + c.n, ix + iw - inset, iy + ih - insetB, true, false, k);
      }
      const nm = c.name;
      _C.drawPixelText(
        nm,
        bx + P.W / 2,
        by + 138,
        _C.Tn(nm, P.W - 8, 1.15, "S"),
        missing ? "rgb(150,158,166)" : "rgb(235,242,248)",
        1,
        "S",
      );
      _C.drawPixelText(
        "#" + String(c.id).padStart(3, "0") + " " + _C.V122_RN[c.r].slice(0, 3),
        bx + P.W / 2,
        by + 150,
        1.05,
        missing ? "rgb(120,128,136)" : _C.V122_RC[c.r],
        1,
        "S",
      );
      const vy0 = Math.max(by, P.gridTop),
        vy1 = Math.min(by + P.H, P.gridBot);
      if (vy1 - vy0 > 6) _C.uiHitboxes.trWildCards.push({ x: bx, y: vy0, w: P.W, h: vy1 - vy0, id: c.id });
    });
    _C.ctx2d.restore();
    // bottom sort buttons
    _C.uiHitboxes.trWildTabs = [];
    P.tabs.forEach((tb, idx) => {
      const bx = P.tabX0 + idx * (P.tabW + P.tabGap),
        on = _C.v122Tr.wildFilter === tb[0];
      const anyOn = _C.v122Tr.wildFilter !== "all";
      const al = on ? 1 : anyOn ? 0.45 : 0.8;
      v124WPDraw(tb[1], bx, P.tabY, P.tabW, P.tabH, al);
      if (tb[0] === "missing") {
        _C.ctx2d.save();
        if (al < 1) _C.ctx2d.globalAlpha = al;
        _C.drawPixelText("NEED", bx + P.tabW / 2, P.tabY + P.tabH / 2 - 2.4, 1.15, "rgb(255,232,150)", 1, "S");
        _C.ctx2d.restore();
      }
      _C.uiHitboxes.trWildTabs.push({ x: bx, y: P.tabY, w: P.tabW, h: P.tabH, id: tb[0] });
    });
  }

function v124WPDrawInspect() {
    const P = V124WP;
    const bg = v124WPImg("bg");
    if (bg) _C.M2(bg, 0, 0, _C.S, _C.X);
    else {
      _C.ctx2d.fillStyle = "rgb(6,8,12)";
      _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8);
    }
    _C.uiHitboxes.back = _C.uiHitboxes.playBack = null;
    _C.uiHitboxes.pcClose = null;
    _C.uiHitboxes.trWildTabs = [];
    _C.uiHitboxes.trWildCards = [];
    _C.uiHitboxes.wpGrid = null;
    _C.drawPixelText("CARD INSPECT", _C.S / 2, 12, 2, _C.We, 1);
    const c = _C.Ka.find((o) => o.id === _C.v122Tr.wpInspect) || _C.Ka[0];
    const isHolo = true; /* v131 YDTB-353: wildcard inspect always shows the holo this card would become */
    const cw = 220,
      ch = 330,
      cx = _C.S / 2,
      cy = 40 + ch / 2;
    const OW = 496,
      OH = 744;
    if (!_C.ciOff) {
      _C.ciOff = document.createElement("canvas");
      _C.ciOff.width = OW;
      _C.ciOff.height = OH;
    }
    const o = _C.ciOff.getContext("2d");
    const front = Math.cos(_C.ciYaw) * Math.cos(_C.ciPitch) >= 0;
    o.setTransform(1, 0, 0, 1, 0, 0);
    o.globalCompositeOperation = "source-over";
    o.clearRect(0, 0, OW, OH);
    o.save();
    o.translate(OW / 2, OH / 2);
    if (front) {
      const img = _C.g1(c.id);
      o.imageSmoothingEnabled = true;
      o.imageSmoothingQuality = "high";
      if (img && img.complete && img.naturalWidth) {
        o.drawImage(img, 0, 0, img.width, img.height, -OW / 2, -OH / 2, OW, OH);
        if (typeof _C.V122HB !== "undefined" && _C.V122HB && _C.V122HB.complete && _C.V122HB.naturalWidth)
          o.drawImage(
            _C.V122HB,
            0,
            0,
            _C.V122HB.width,
            _C.V122HB.height,
            -OW / 2,
            -OH / 2,
            OW,
            OH,
          ); /* v125border: wildcard inspection shows the holo this card would become */
      } else {
        o.fillStyle = "rgb(8,13,27)";
        o.fillRect(-OW / 2, -OH / 2, OW, OH);
      }
      if (isHolo) _C.drawCardHoloOverlay(OW, OH, o); /* v125shared: fronts are cleaned once in the shared pool Ag */
    } else {
      o.scale(-1, 1);
      const b = _C.j.cardBack;
      if (b && b.width) {
        o.imageSmoothingEnabled = true;
        o.imageSmoothingQuality = "high";
        o.drawImage(b, 0, 0, b.width, b.height, -OW / 2, -OH / 2, OW, OH);
      } else {
        o.fillStyle = "rgb(40,16,22)";
        o.fillRect(-OW / 2, -OH / 2, OW, OH);
      }
    }
    o.restore();
    const cy_ = Math.cos(_C.ciYaw),
      sy_ = Math.sin(_C.ciYaw),
      cp = Math.cos(_C.ciPitch),
      sp = Math.sin(_C.ciPitch),
      F = 900;
    const PP = (x, y) => {
      const x1 = x * cy_,
        z1 = -x * sy_;
      const y2 = y * cp - z1 * sp,
        z2 = y * sp + z1 * cy_;
      const kk = F / (F + z2);
      return { x: cx + x1 * kk, y: cy + y2 * kk };
    };
    const tri = (s0, s1, s2, d0, d1, d2) => {
      const den = s0.x * (s1.y - s2.y) + s1.x * (s2.y - s0.y) + s2.x * (s0.y - s1.y);
      if (Math.abs(den) < 1e-9) return;
      const A = (d0.x * (s1.y - s2.y) + d1.x * (s2.y - s0.y) + d2.x * (s0.y - s1.y)) / den;
      const Cc = (d0.x * (s2.x - s1.x) + d1.x * (s0.x - s2.x) + d2.x * (s1.x - s0.x)) / den;
      const E =
        (d0.x * (s1.x * s2.y - s2.x * s1.y) + d1.x * (s2.x * s0.y - s0.x * s2.y) + d2.x * (s0.x * s1.y - s1.x * s0.y)) /
        den;
      const B = (d0.y * (s1.y - s2.y) + d1.y * (s2.y - s0.y) + d2.y * (s0.y - s1.y)) / den;
      const D = (d0.y * (s2.x - s1.x) + d1.y * (s0.x - s2.x) + d2.y * (s1.x - s0.x)) / den;
      const Ff =
        (d0.y * (s1.x * s2.y - s2.x * s1.y) + d1.y * (s2.x * s0.y - s0.x * s2.y) + d2.y * (s0.x * s1.y - s1.x * s0.y)) /
        den;
      const mx = (d0.x + d1.x + d2.x) / 3,
        my = (d0.y + d1.y + d2.y) / 3;
      const ex = (q) => {
        const dx = q.x - mx,
          dy = q.y - my,
          dd = Math.hypot(dx, dy) || 1;
        return { x: q.x + (dx / dd) * 0.6, y: q.y + (dy / dd) * 0.6 };
      };
      const e0 = ex(d0),
        e1 = ex(d1),
        e2 = ex(d2);
      _C.ctx2d.save();
      _C.ctx2d.beginPath();
      _C.ctx2d.moveTo(e0.x, e0.y);
      _C.ctx2d.lineTo(e1.x, e1.y);
      _C.ctx2d.lineTo(e2.x, e2.y);
      _C.ctx2d.closePath();
      _C.ctx2d.clip();
      _C.ctx2d.transform(A, B, Cc, D, E, Ff);
      _C.ctx2d.imageSmoothingEnabled = true;
      _C.ctx2d.imageSmoothingQuality = "high";
      _C.ctx2d.drawImage(_C.ciOff, 0, 0);
      _C.ctx2d.restore();
    };
    const N = 10;
    for (let gy = 0; gy < N; gy++)
      for (let gx = 0; gx < N; gx++) {
        const u0 = gx / N,
          u1 = (gx + 1) / N,
          v0 = gy / N,
          v1 = (gy + 1) / N;
        const a0 = { x: u0 * OW, y: v0 * OH },
          a1 = { x: u1 * OW, y: v0 * OH },
          a2 = { x: u1 * OW, y: v1 * OH },
          a3 = { x: u0 * OW, y: v1 * OH };
        const b0 = PP(-cw / 2 + u0 * cw, -ch / 2 + v0 * ch),
          b1 = PP(-cw / 2 + u1 * cw, -ch / 2 + v0 * ch),
          b2 = PP(-cw / 2 + u1 * cw, -ch / 2 + v1 * ch),
          b3 = PP(-cw / 2 + u0 * cw, -ch / 2 + v1 * ch);
        tri(a0, a1, a2, b0, b1, b2);
        tri(a0, a2, a3, b0, b2, b3);
      }
    _C.uiHitboxes.ciCardBox = { x: cx - cw / 2, y: cy - ch / 2, w: cw, h: ch };
    const deg = (r) => Math.round(((((r * 180) / Math.PI) % 360) + 360) % 360);
    _C.drawPixelText("#" + String(c.id).padStart(3, "0") + " " + c.name + (front ? "  FRONT" : "  BACK"), _C.S / 2, 414, 1.2, _C.he, 1, "S");
    _C.drawPixelText(
      "YAW " + deg(_C.ciYaw) + "  TILT " + Math.round((_C.ciPitch * 180) / Math.PI),
      _C.S / 2,
      426,
      1.5,
      "rgb(255,230,140)",
      1,
      "S",
    );
    _C.drawPixelText("DRAG THE CARD TO TURN IT", _C.S / 2, 444, 1.2, _C.he, 1, "S");
    const tb = { x: P.insThis.x, y: P.insBtnY, w: P.insThis.w, h: P.insBtnH },
      rb = { x: P.insRepick.x, y: P.insBtnY, w: P.insRepick.w, h: P.insBtnH };
    v124WPDraw("thisone", tb.x, tb.y, tb.w, tb.h);
    _C.drawPixelText("THIS ONE!", tb.x + tb.w / 2, tb.y + tb.h / 2 - 4.2, 1.5, "rgb(228,248,232)", 1, "S");
    v124WPDraw("repick", rb.x, rb.y, rb.w, rb.h);
    _C.drawPixelText("REPICK", rb.x + rb.w / 2, rb.y + rb.h / 2 - 4.2, 1.5, "rgb(200,226,240)", 1, "S");
    _C.uiHitboxes.wpThis = tb;
    _C.uiHitboxes.wpRepick = rb;
  }

function v122TrDrawWild() {
    v124WPDrawGrid();
  }

const V123B_IMG = (() => {
    const m = {};
    const d = {
      fx4txt_upgraded: "./assets/img_136_fx4txt_upgraded.webp",
      fx4txt_wildcard: "./assets/img_137_fx4txt_wildcard.webp",
      fx4txt_newcard: "./assets/img_138_fx4txt_newcard.webp",
      fx4txt_common: "./assets/img_139_fx4txt_common.webp",
      fx4txt_rare: "./assets/img_140_fx4txt_rare.webp",
      fx4txt_epic: "./assets/img_141_fx4txt_epic.webp",
      fx4txt_legendary: "./assets/img_142_fx4txt_legendary.webp",
      fx4txt_duplicate: "./assets/img_143_fx4txt_duplicate.webp",
      fx4txt_newholo: "./assets/img_144_fx4txt_newholo.webp",
      bg: "./assets/img_145_bg.webp",
      tab0: "./assets/img_146_tab0.webp",
      tab1: "./assets/img_147_tab1.webp",
      tab2: "./assets/img_148_tab2.webp",
      tab3: "./assets/img_149_tab3.webp",
      tab4: "./assets/img_150_tab4.webp",
      btnTrade: "./assets/img_151_btnTrade.webp",
      btnClear: "./assets/img_152_btnClear.webp",
      btnMode: "./assets/img_153_btnMode.webp",
      badgeMissing: "./assets/img_154_badgeMissing.webp",
      rev0: "./assets/img_155_rev0.jpg",
      rev1: "./assets/img_156_rev1.jpg",
      rev2: "./assets/img_157_rev2.jpg",
      rev3: "./assets/img_158_rev3.jpg",
    };
    for (const [k, v] of Object.entries(d)) {
      const im = new Image();
      im.src = v;
      m[k] = im;
    }
    return m;
  })();

function v123BImg(k) {
    const im = V123B_IMG[k];
    return im && im.complete && im.naturalWidth ? im : null;
  }

function v123BDraw(k, x, y, w, h, al) {
    const im = v123BImg(k);
    if (!im) return;
    if (al != null && al < 1) {
      _C.ctx2d.save();
      _C.ctx2d.globalAlpha = al;
      _C.M2(im, x, y, w, h);
      _C.ctx2d.restore();
    } else _C.M2(im, x, y, w, h);
  }

const V123B = {
    K: 2.5,
    tabY: 8,
    tabH: 44,
    tabs: [
      { f: -1, k: "tab0", lb: "ALL", x: 16, w: 130, col: "rgb(190,255,210)" },
      { f: 0, k: "tab1", lb: "COMMON", x: 156, w: 129, col: "rgb(222,228,232)" },
      { f: 1, k: "tab2", lb: "RARE", x: 295, w: 130, col: "rgb(165,228,238)" },
      { f: 2, k: "tab3", lb: "EPIC", x: 435, w: 129, col: "rgb(212,182,244)" },
      { f: 3, k: "tab4", lb: "LEGENDARY", x: 574, w: 130, col: "rgb(240,214,140)" },
    ],
    sw: 126,
    sh: 189,
    cy: 67,
    bandY: 60,
    bandH: 203,
    gy: 273,
    slotX: [16, 156, 297, 438, 578],
    numSize: 46,
    gridB: 1208,
    xs: [16, 368],
    W: 336,
    H: 504,
    rgap: 12,
    btnY: 1216,
    btnH: 56,
    btnTrade: { x: 16, w: 328 },
    btnClear: { x: 356, w: 200 },
    btnMode: { x: 568, w: 136 },
  };

const V123T_CACHE = {};

const V123T_RGB = [
    [180, 192, 204],
    [96, 192, 255],
    [206, 126, 255],
    [255, 214, 94],
  ];

function v123TRGBA(c, al) {
    return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + al.toFixed(3) + ")";
  }

function v123TRR(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

function v123TGlowCanvas(w, h, rgb) {
    const col = rgb || [90, 240, 110];
    const key = "g_" + w + "_" + h + "_" + col.join("_");
    if (V123T_CACHE[key]) return V123T_CACHE[key];
    const pad = 24,
      cv = document.createElement("canvas");
    cv.width = w + 2 * pad;
    cv.height = h + 2 * pad;
    const g = cv.getContext("2d"),
      rad = Math.round((30 / 512) * w);
    const c0 = v123TRGBA(col, 0.95);
    const c1 = v123TRGBA([Math.min(255, col[0] + 20), Math.min(255, col[1] + 20), Math.min(255, col[2] + 20)], 0.9);
    const c2 = v123TRGBA([Math.min(255, col[0] + 80), Math.min(255, col[1] + 80), Math.min(255, col[2] + 80)], 0.92);
    for (const [c, blur] of [
      [c0, 11],
      [c1, 5],
      [c2, 2],
    ]) {
      g.save();
      g.shadowColor = c;
      g.shadowBlur = blur;
      g.shadowOffsetX = 0;
      g.shadowOffsetY = 0;
      g.fillStyle = c;
      v123TRR(g, pad, pad, w, h, rad);
      g.fill();
      g.restore();
    }
    g.save();
    g.globalCompositeOperation = "destination-out";
    v123TRR(g, pad, pad, w, h, rad);
    g.fill();
    g.restore();
    return (V123T_CACHE[key] = { cv, pad });
  }

function v123TCard(x, y, w, h, id, holo, al) {
    const k = V123B.K,
      P = (v) => v / k,
      rad = P((30 / 512) * w);
    _C.ctx2d.save();
    if (al != null && al < 1) _C.ctx2d.globalAlpha = al;
    v123TRR(_C.ctx2d, P(x), P(y), P(w), P(h), rad);
    _C.ctx2d.clip();
    _C.ctx2d.translate(P(x + w / 2), P(y + h / 2));
    _C.A2(-P(w) / 2, -P(h) / 2, P(w), P(h), id, holo);
    _C.ctx2d.restore();
  }

function v123TInk(txt, font) {
    const key = "ink|" + font + "|" + txt;
    if (V123T_CACHE[key]) return V123T_CACHE[key];
    const cv = document.createElement("canvas");
    cv.width = 512;
    cv.height = 128;
    const g = cv.getContext("2d");
    g.font = font;
    g.textAlign = "left";
    g.textBaseline = "alphabetic";
    g.fillStyle = "#fff";
    g.fillText(txt, 64, 96);
    const d = g.getImageData(0, 0, 512, 128).data;
    let x0 = 512,
      y0 = 128,
      x1 = 0,
      y1 = 0;
    for (let y = 0; y < 128; y++)
      for (let x = 0; x < 512; x++)
        if (d[(y * 512 + x) * 4 + 3] > 40) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
    if (x1 < x0) return (V123T_CACHE[key] = { dx: 0, dy: 0, w: 0, h: 0 });
    return (V123T_CACHE[key] = { dx: 64 - x0, dy: 96 - y0, w: x1 - x0 + 1, h: y1 - y0 + 1 });
  }

function v123TText(txt, bx, by, bw, bh, size, fontFam, col, maxW) {
    const tr = _C.ctx2d.getTransform(),
      sx = tr.a / V123B.K,
      sy = tr.d / V123B.K,
      ox = tr.e,
      oy = tr.f;
    let sz = size,
      font,
      ink;
    for (;;) {
      const px = Math.max(1, Math.round(sz * sx));
      font = fontFam === "SIL" ? "bold " + px + "px Silkscreen,monospace" : px + "px 'Press Start 2P',monospace";
      ink = v123TInk(txt, font);
      if (!maxW || ink.w <= maxW * sx || sz <= 8) break;
      sz--;
    }
    const x = Math.round(ox + bx * sx + (bw * sx - ink.w) / 2 + ink.dx - 1);
    const y = Math.round(oy + by * sy + (bh * sy - ink.h) / 2 + ink.dy - 0.5);
    _C.ctx2d.save();
    _C.ctx2d.setTransform(1, 0, 0, 1, 0, 0);
    _C.ctx2d.font = font;
    _C.ctx2d.textAlign = "left";
    _C.ctx2d.textBaseline = "alphabetic";
    _C.ctx2d.fillStyle = col;
    _C.ctx2d.fillText(txt, x, y);
    _C.ctx2d.restore();
  }

function v123TCount(txt, cx, cy, cw, ch, isHolo) {
    const tr = _C.ctx2d.getTransform(),
      sc = tr.a / V123B.K,
      sy = tr.d / V123B.K,
      ox = tr.e,
      oy = tr.f;
    _C.ctx2d.save();
    _C.ctx2d.setTransform(1, 0, 0, 1, 0, 0);
    _C.ctx2d.textAlign = "left";
    _C.ctx2d.textBaseline = "alphabetic";
    const px = Math.max(1, Math.round(22 * sc));
    const font = px + "px 'Press Start 2P',monospace";
    _C.ctx2d.font = font;
    const ink = v123TInk(txt, font),
      iw = ink.w,
      ih = ink.h;
    const insetX = 17 * sc,
      insetB = 29 * sy;
    const inkL = ox + (isHolo ? cx * sc + insetX : cx * sc + cw * sc - insetX - iw);
    const inkB = oy + cy * sy + ch * sy - insetB;
    const x = Math.round(inkL + ink.dx);
    const y = Math.round(inkB - ih + ink.dy);
    _C.ctx2d.save();
    _C.ctx2d.fillStyle = "rgba(0,0,0,0.62)";
    _C.ctx2d.shadowColor = "rgba(0,0,0,0.65)";
    _C.ctx2d.shadowBlur = Math.max(1, 1.5 * sc);
    _C.ctx2d.fillText(txt, x, y + Math.round(1.5 * sc));
    _C.ctx2d.restore();
    const ow = Math.max(1, Math.round(2 * sc));
    _C.ctx2d.fillStyle = "rgba(8,10,8,0.94)";
    for (let dx = -ow; dx <= ow; dx++) for (let dy = -ow; dy <= ow; dy++) if (dx || dy) _C.ctx2d.fillText(txt, x + dx, y + dy);
    if (isHolo) {
      const g = _C.ctx2d.createLinearGradient(inkL, inkB - ih, inkL + iw, inkB - ih);
      const st = [
        [0, "#F8F580"],
        [0.2, "#96F25A"],
        [0.4, "#50E687"],
        [0.6, "#2FCCE5"],
        [0.8, "#78AAFF"],
        [1, "#C8AAFA"],
      ];
      for (const [p, c] of st) g.addColorStop(p, c);
      _C.ctx2d.fillStyle = g;
    } else _C.ctx2d.fillStyle = "rgb(255,255,255)";
    _C.ctx2d.fillText(txt, x, y);
    _C.ctx2d.restore();
  }

function v123BList() {
    const m = _C.v122AllCounts(),
      sl = _C.v122Tr.slots,
      sr = sl.length ? sl[0].r : -1;
    const f = sr >= 0 ? sr : _C.v122Tr.filter;
    const usedN = new Map(),
      usedH = new Map();
    for (const s of sl) {
      const mp = s.holo ? usedH : usedN;
      mp.set(s.id, (mp.get(s.id) || 0) + 1);
    }
    const list = [];
    for (const c of _C.Ka) {
      if (f >= 0 && c.r !== f) continue;
      const ct = m.get(c.id) || { n: 0, h: 0, total: 0 };
      list.push({
        id: c.id,
        name: c.name,
        r: c.r,
        n: ct.n,
        h: ct.h,
        total: ct.total,
        usedN: usedN.get(c.id) || 0,
        usedH: usedH.get(c.id) || 0,
      });
    }
    return list;
  }

function v123BMaxScroll(n) {
    const rows = Math.ceil(n / 2);
    if (rows <= 0) return 0;
    return Math.max(0, V123B.gy + (rows - 1) * (V123B.H + V123B.rgap) + V123B.H + 8 - V123B.gridB) / V123B.K;
  }

function v123TDrawUI(drawSlots) {
    if (!_C.v122Tr.fx) _C.v122Tr.fx = 4;
    const B = V123B,
      k = B.K,
      P = (v) => v / k;
    v123BDraw("bg", 0, 0, _C.S, _C.X);
    _C.uiHitboxes.back = _C.uiHitboxes.playBack = null;
    _C.uiHitboxes.pcClose = { x: _C.S - 14, y: 0, w: 14, h: 12, lab: "X" };
    const sl = _C.v122Tr.slots,
      sr = sl.length ? sl[0].r : -1,
      need = sr === 3 ? 2 : 5;
    const pulse = 0.82 + 0.18 * (typeof _C.ep === "function" ? _C.ep() : 1);
    // 1. Top rarity tabs
    _C.uiHitboxes.trTabs = [];
    for (const tb of B.tabs) {
      const on = sr >= 0 ? tb.f === sr : _C.v122Tr.filter === tb.f;
      const al = sr >= 0 ? (on ? 1 : 0.38) : on ? 1 : 0.72;
      v123BDraw(tb.k, P(tb.x), P(B.tabY), P(tb.w), P(B.tabH), al);
      _C.ctx2d.save();
      if (al < 1) _C.ctx2d.globalAlpha = al;
      v123TText(tb.lb, tb.x, B.tabY, tb.w, B.tabH, 15, "SIL", tb.col, tb.w - 14);
      _C.ctx2d.restore();
      _C.uiHitboxes.trTabs.push({ x: P(tb.x), y: P(B.tabY), w: P(tb.w), h: P(B.tabH), f: tb.f });
    }
    // 2. Top 5X slot band (or 2-slot Legendary)
    _C.uiHitboxes.trSlots = [];
    if (drawSlots) {
      const glowObj = v123TGlowCanvas(B.sw, B.sh);
      const xs = need === 2 ? [222, 372] : B.slotX;
      for (let i = 0; i < need; i++) {
        const sx = xs[i],
          sy = B.cy,
          c = sl[i];
        if (c) {
          _C.ctx2d.save();
          _C.ctx2d.globalAlpha = pulse;
          _C.M2(glowObj.cv, P(sx - glowObj.pad), P(sy - glowObj.pad), P(glowObj.cv.width), P(glowObj.cv.height));
          _C.ctx2d.restore();
          v123TCard(sx, sy, B.sw, B.sh, c.id, c.holo);
        } else v123TText(String(i + 1), sx, sy, B.sw, B.sh, B.numSize, "SIL", "rgb(118,124,120)");
        _C.uiHitboxes.trSlots.push({ x: P(sx), y: P(sy), w: P(B.sw), h: P(B.sh), i });
      }
    }
    // 3. 2-column scrollable card grid
    const list = v123BList(),
      maxS = v123BMaxScroll(list.length);
    _C.v122Tr.scroll = Math.max(0, Math.min(maxS, _C.v122Tr.scroll || 0));
    const gTop = P(B.gy),
      gBot = P(B.gridB);
    _C.uiHitboxes.trGrid = { x: 0, y: gTop, w: _C.S, h: gBot - gTop, max: maxS };
    _C.uiHitboxes.trCards = [];
    _C.ctx2d.save();
    _C.ctx2d.beginPath();
    _C.ctx2d.rect(0, gTop, _C.S, gBot - gTop);
    _C.ctx2d.clip();
    if (!list.length) {
      _C.drawPixelText("NO CARDS", _C.S / 2, gTop + 40, 1.3, _C.tt, 1, "S");
    }
    list.forEach((c, i) => {
      const col = i % 2,
        row = (i / 2) | 0;
      const bx = B.xs[col],
        by = B.gy + row * (B.H + B.rgap) - _C.v122Tr.scroll * k;
      if (by + B.H < B.gy || by > B.gridB) return;
      const used = c.usedN + c.usedH,
        avail = c.total - used;
      const locked = sr >= 0 && c.r !== sr;
      const missing = c.total === 0;
      const al = missing ? 0.38 : locked || avail <= 0 ? 0.5 : 1;
      v123TCard(bx, by, B.W, B.H, c.id, c.h > 0 && c.n === 0, al);
      const card = {
        x: P(bx),
        y: P(by),
        w: P(B.W),
        h: P(B.H),
        id: c.id,
        r: c.r,
        name: c.name,
        missing,
        locked,
        availN: c.n - c.usedN,
        availH: c.h - c.usedH,
        holoBox: null,
      };
      if (missing) {
        const mw = 195,
          mh = 64,
          mx = bx + Math.round((B.W - mw) / 2),
          my = by + Math.round((B.H - mh) / 2);
        v123BDraw("badgeMissing", P(mx), P(my), P(mw), P(mh));
        v123TText("MISSING", mx, my, mw, mh, 18, "PS", "rgb(255,255,255)");
      } else {
        if (c.n > 0) v123TCount("Rx" + c.n, bx, by, B.W, B.H, false);
        if (c.h > 0) {
          v123TCount("Hx" + c.h, bx, by, B.W, B.H, true);
          card.holoBox = [bx, by + B.H - 82, 124, 82];
        }
      }
      _C.uiHitboxes.trCards.push(card);
    });
    _C.ctx2d.restore();
    // 4. Bottom bar: TRADE UP | CLEAR | FX 1..4
    const trReady = sl.length === need,
      clReady = sl.length > 0;
    v123BDraw("btnTrade", P(B.btnTrade.x), P(B.btnY), P(B.btnTrade.w), P(B.btnH), trReady ? 1 : 0.78);
    v123TText("TRADE UP", B.btnTrade.x, B.btnY, B.btnTrade.w, B.btnH, 30, "SIL", "rgb(228,248,232)");
    v123BDraw("btnClear", P(B.btnClear.x), P(B.btnY), P(B.btnClear.w), P(B.btnH), clReady ? 1 : 0.72);
    v123TText("CLEAR", B.btnClear.x, B.btnY, B.btnClear.w, B.btnH, 30, "SIL", "rgb(242,204,204)");
    const fxLab = "FX " + _C.v122Tr.fx;
    v123BDraw("btnMode", P(B.btnMode.x), P(B.btnY), P(B.btnMode.w), P(B.btnH), 1);
    v123TText(fxLab, B.btnMode.x, B.btnY, B.btnMode.w, B.btnH, 28, "SIL", "rgb(165,228,238)");
    _C.uiHitboxes.trGo = { x: P(B.btnTrade.x), y: P(B.btnY), w: P(B.btnTrade.w), h: P(B.btnH) };
    _C.uiHitboxes.trClear = { x: P(B.btnClear.x), y: P(B.btnY), w: P(B.btnClear.w), h: P(B.btnH) };
    _C.uiHitboxes.trMode = { x: P(B.btnMode.x), y: P(B.btnY), w: P(B.btnMode.w), h: P(B.btnH), fx: _C.v122Tr.fx };
    if (drawSlots && _C.v122Tr.msg) {
      if (performance.now() - _C.v122Tr.msg.t < 1800) {
        const ty = P(B.gridB - 52);
        _C.ctx2d.fillStyle = "rgba(6,12,8,0.92)";
        _C.ctx2d.fillRect(14, ty, _C.S - 28, 16);
        _C.drawPixelText(_C.v122Tr.msg.txt, _C.S / 2, ty + 4, _C.Tn(_C.v122Tr.msg.txt, _C.S - 36, 1, "S"), _C.v122Tr.msg.col, 1, "S");
      } else _C.v122Tr.msg = null;
    }
    _C.uiHitboxes.trPrev = null;
    _C.uiHitboxes.trNext = null;
  }

function Ak() {
    if (_C.v122Tr.wildOpen) {
      v122TrDrawWild();
      return;
    }
    if (_C.v122Tr.anim) {
      v122TrDrawAnim();
      return;
    }
    if (_C.v122Tr.wildOpen) {
      v122TrDrawWild();
      return;
    }
    v123TDrawUI(true);
  }

function v123TEaseIO(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

function v123TEaseOut(t) {
    return 1 - Math.pow(1 - t, 3);
  }

function v123TEaseIn(t) {
    return t * t * t;
  }

function v123TClamp(t) {
    return t < 0 ? 0 : t > 1 ? 1 : t;
  }

function v123TMakeSnap() {
    const cv = document.createElement("canvas");
    cv.width = _C.It.width;
    cv.height = _C.It.height;
    const g = cv.getContext("2d");
    _C.ctx2d.save();
    v123TDrawUI(false);
    _C.ctx2d.restore();
    g.drawImage(_C.It, 0, 0);
    return cv;
  }

function v123TDrawRevealStage(an, el, revStart, scalePop) {
    const cx = _C.S / 2,
      cy = 224,
      rc = _C.V122_RC[an.out.r] || _C.tt;
    _C.ctx2d.fillStyle = "rgb(6,8,16)";
    _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8);
    for (let e = 24; e < _C.X; e += 4) {
      _C.ctx2d.fillStyle = "rgba(255,255,255,0.015)";
      _C.ctx2d.fillRect(0, e, _C.S, 1);
    }
    v123TRaritySound(an);
    const rp = v123TClamp((el - revStart) / 380);
    const sc = scalePop ? 0.78 + 0.22 * v123TEaseOut(rp) : 1;
    const rgb = V123T_RGB[an.out.r] || [255, 214, 94];
    _C.ctx2d.save();
    const ag = _C.ctx2d.createRadialGradient(cx, cy, 18, cx, cy, 140);
    ag.addColorStop(0, an.out.holo ? "rgba(127,227,255,0.44)" : v123TRGBA(rgb, 0.38));
    ag.addColorStop(0.55, v123TRGBA(rgb, 0.15));
    ag.addColorStop(1, "rgba(0,0,0,0)");
    _C.ctx2d.fillStyle = ag;
    _C.ctx2d.fillRect(0, 56, _C.S, 350);
    _C.ctx2d.restore();

    _C.drawPixelText(an.isWild ? "WILDCARD HOLO!" : "UPGRADED CARD!", cx, 24, 2, an.out.holo ? "rgb(127,227,255)" : rc, 1, "T");
    const sub = _C.V122_RN[an.out.r] + (an.out.holo ? "  * HOLO *" : "");
    _C.drawPixelText(sub, cx, 52, 1.5, an.out.holo ? "rgb(255,230,130)" : rc, 1, "S");

    const cw = 154,
      ch = 231;
    _C.ctx2d.save();
    _C.ctx2d.translate(cx, cy);
    _C.ctx2d.scale(sc, sc);
    _C.A2(-cw / 2, -ch / 2, cw, ch, an.out.id, an.out.holo);
    if (an.out.holo) _C.drawCardHoloOverlay(cw, ch);
    _C.ctx2d.restore();

    const nm = "#" + String(an.out.id).padStart(3, "0") + " " + an.out.name;
    _C.drawPixelText(nm, cx, 356, _C.Tn(nm, 268, 1.5, "S"), "rgb(245,248,255)", 1, "S");
    const tag = an.isNew
      ? "NEW CARD!"
      : an.isNewHolo
        ? "NEW HOLO! (OWN x" + an.nowTotal + ")"
        : "DUPLICATE (NOW x" + an.nowTotal + (an.nowHolo ? " | " + an.nowHolo + "H" : "") + ")";
    const tagCol = an.isNew || an.isNewHolo ? "rgb(140,255,155)" : "rgb(127,227,255)";
    _C.drawPixelText(tag, cx, 378, _C.Tn(tag, 268, 1.3, "S"), tagCol, 1, "S");

    const db = { x: 44, y: 418, w: 200, h: 34, lab: "COLLECT & CONTINUE" };
    _C.ctx2d.fillStyle = "rgba(18,34,48,0.95)";
    _C.ctx2d.fillRect(db.x, db.y, db.w, db.h);
    _C.ctx2d.strokeStyle = _C.tt;
    _C.ctx2d.lineWidth = 1.5;
    _C.ctx2d.strokeRect(db.x + 0.5, db.y + 0.5, db.w - 1, db.h - 1);
    _C.drawPixelText(db.lab, cx, db.y + 11, _C.Tn(db.lab, db.w - 14, 1.3, "S"), _C.tt, 1, "S");
    _C.uiHitboxes.trDone = db;
  }

function v123TDrawFlash(rgb, al, holo) {
    if (al <= 0.005) return;
    _C.ctx2d.save();
    const g = _C.ctx2d.createRadialGradient(_C.S / 2, 224, 10, _C.S / 2, 224, _C.S * 1.15);
    g.addColorStop(0, "rgba(255,255,255," + Math.min(1, al * 1.08).toFixed(3) + ")");
    g.addColorStop(0.5, v123TRGBA(rgb, al * 0.92));
    g.addColorStop(1, holo ? "rgba(160,120,255," + (al * 0.75).toFixed(3) + ")" : v123TRGBA(rgb, al * 0.75));
    _C.ctx2d.fillStyle = g;
    _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8);
    _C.ctx2d.restore();
  }

function v123TDrawGlowAt(cx, cy, w, h, rgb, al) {
    const P = (v) => v / V123B.K,
      gl = v123TGlowCanvas(Math.round(w), Math.round(h), rgb);
    _C.ctx2d.save();
    _C.ctx2d.globalAlpha = Math.min(1, al);
    _C.M2(gl.cv, P(cx - w / 2 - gl.pad), P(cy - h / 2 - gl.pad), P(gl.cv.width), P(gl.cv.height));
    _C.ctx2d.restore();
  }

function v123TCardC(cx, cy, w, h, id, holo, al, rot) {
    const P = (v) => v / V123B.K,
      rad = P((30 / 512) * w);
    _C.ctx2d.save();
    if (al != null && al < 1) _C.ctx2d.globalAlpha = al;
    _C.ctx2d.translate(P(cx), P(cy));
    if (rot) _C.ctx2d.rotate(rot);
    v123TRR(_C.ctx2d, -P(w / 2), -P(h / 2), P(w), P(h), rad);
    _C.ctx2d.clip();
    _C.A2(-P(w / 2), -P(h / 2), P(w), P(h), id, holo);
    _C.ctx2d.restore();
  }

function v123TLerpRGB(a0, b0, t) {
    return [
      Math.round(a0[0] + (b0[0] - a0[0]) * t),
      Math.round(a0[1] + (b0[1] - a0[1]) * t),
      Math.round(a0[2] + (b0[2] - a0[2]) * t),
    ];
  }

function v123TRaritySound(an) {
    if (an.sndRev) return;
    an.sndRev = !0;
    _C.dt += 1;
    if (an.out.r === 3 && typeof _C.v122yP === "function") {
      _C.v122yP("legendary", 0.55);
    } else if (an.out.r === 2 && typeof _C.v122yP === "function") {
      _C.v122yP("shimmer", 0.52);
    } else if (an.out.r === 1 && typeof _C.v122RareClink === "function") {
      _C.v122RareClink();
    } else if (typeof _C.v122CardClink === "function") {
      _C.v122CardClink(0.8);
    } else {
      _C.playSfxCue("clink", 0.7);
    }
    if (an.out.holo && an.out.r !== 2 && typeof _C.v122yP === "function") _C.v122yP("shimmer", 0.26, 0.09);
  }

function v123TDrawGlitterTwinkle(rgb, el, al) {
    if (al <= 0.01) return;
    _C.ctx2d.save();
    const t = el * 0.001;
    for (let k = 0; k < 28; k++) {
      const ang = k * 2.39996 + t * (0.06 + (k % 3) * 0.025);
      const ring = 0.52 + (((k * 37) % 100) / 100) * 0.44;
      const gx = _C.S / 2 + Math.cos(ang) * _C.S * 0.49 * ring;
      const gy = 224 + Math.sin(ang) * 225 * ring;
      // Keep center clear behind the card
      if (Math.abs(gx - _C.S / 2) < 66 && Math.abs(gy - 216) < 98) continue;
      const tw = 0.5 + 0.5 * Math.sin(t * (2.2 + (k % 5) * 0.7) + k * 1.7);
      const pa = al * tw * tw * 0.92;
      if (pa < 0.04) continue;
      const sz = 1.5 + (k % 4) * 1.15;
      _C.ctx2d.strokeStyle = "rgba(255,255,255," + pa.toFixed(3) + ")";
      _C.ctx2d.lineWidth = 1;
      _C.ctx2d.beginPath();
      _C.ctx2d.moveTo(gx - sz, gy);
      _C.ctx2d.lineTo(gx + sz, gy);
      _C.ctx2d.moveTo(gx, gy - sz);
      _C.ctx2d.lineTo(gx, gy + sz);
      _C.ctx2d.stroke();
      _C.ctx2d.fillStyle = v123TRGBA(rgb, pa * 0.85);
      _C.ctx2d.beginPath();
      _C.ctx2d.arc(gx, gy, sz * 0.42, 0, Math.PI * 2);
      _C.ctx2d.fill();
    }
    _C.ctx2d.restore();
  }

const V123I1_GLYPH_SRC = {
    A: "./assets/img_159.webp",
    B: "./assets/img_160.webp",
    C: "./assets/img_161.webp",
    D: "./assets/img_162.webp",
    E: "./assets/img_163.webp",
    F: "./assets/img_164.webp",
    G: "./assets/img_165.webp",
    H: "./assets/img_166.webp",
    I: "./assets/img_167.webp",
    J: "./assets/img_168.webp",
    K: "./assets/img_169.webp",
    L: "./assets/img_170.webp",
    M: "./assets/img_171.webp",
    N: "./assets/img_172.webp",
    O: "./assets/img_173.webp",
    P: "./assets/img_174.webp",
    Q: "./assets/img_175.webp",
    R: "./assets/img_176.webp",
    S: "./assets/img_177.webp",
    T: "./assets/img_178.webp",
    U: "./assets/img_179.webp",
    V: "./assets/img_180.webp",
    W: "./assets/img_181.webp",
    X: "./assets/img_182.webp",
    Y: "./assets/img_183.webp",
    Z: "./assets/img_184.webp",
    0: "./assets/img_185.webp",
    1: "./assets/img_186.webp",
    2: "./assets/img_187.webp",
    3: "./assets/img_188.webp",
    4: "./assets/img_189.webp",
    5: "./assets/img_190.webp",
    6: "./assets/img_191.webp",
    7: "./assets/img_192.webp",
    8: "./assets/img_193.webp",
    9: "./assets/img_194.webp",
    hash: "./assets/img_195_hash.webp",
    lp: "./assets/img_196_lp.webp",
    rp: "./assets/img_197_rp.webp",
    excl: "./assets/img_198_excl.webp",
    star: "./assets/img_199_star.webp",
    bar: "./assets/img_200_bar.webp",
  };

const V123I1_GLYPH_KEY = {
    A: "A",
    B: "B",
    C: "C",
    D: "D",
    E: "E",
    F: "F",
    G: "G",
    H: "H",
    I: "I",
    J: "J",
    K: "K",
    L: "L",
    M: "M",
    N: "N",
    O: "O",
    P: "P",
    Q: "Q",
    R: "R",
    S: "S",
    T: "T",
    U: "U",
    V: "V",
    W: "W",
    X: "X",
    Y: "Y",
    Z: "Z",
    0: "0",
    1: "1",
    2: "2",
    3: "3",
    4: "4",
    5: "5",
    6: "6",
    7: "7",
    8: "8",
    9: "9",
    "#": "hash",
    "(": "lp",
    ")": "rp",
    "!": "excl",
    "*": "star",
    "|": "bar",
  };

const V123I1_GLYPH = {};

for (const k in V123I1_GLYPH_SRC) {
    const im = new Image();
    im.src = V123I1_GLYPH_SRC[k];
    V123I1_GLYPH[k] = im;
  }

const V123I1_TINT = {};

const V123I1_CAP = 127;

function v123I1Glyph(ch, tint) {
    const k = V123I1_GLYPH_KEY[ch];
    if (!k) return null;
    const im = V123I1_GLYPH[k];
    if (!im || !im.complete || !im.naturalWidth) return null;
    if (!tint) return im;
    const ck = k + tint.join("");
    if (V123I1_TINT[ck]) return V123I1_TINT[ck];
    const cv = document.createElement("canvas");
    cv.width = im.naturalWidth;
    cv.height = im.naturalHeight;
    const g = cv.getContext("2d");
    const grd = g.createLinearGradient(0, 0, 0, cv.height);
    grd.addColorStop(0, tint[0]);
    grd.addColorStop(1, tint[1] || tint[0]);
    g.fillStyle = grd;
    g.fillRect(0, 0, cv.width, cv.height);
    g.globalCompositeOperation = "multiply";
    g.drawImage(im, 0, 0);
    g.globalCompositeOperation = "destination-in";
    g.drawImage(im, 0, 0);
    V123I1_TINT[ck] = cv;
    return cv;
  }

const V123I5_RAIN = [
    [255, 40, 40],
    [255, 140, 0],
    [255, 230, 0],
    [40, 210, 60],
    [30, 110, 255],
    [80, 40, 220],
    [170, 50, 240],
  ];

const V123I5_DIAG = {};

function v123I5Rain(u) {
    u = Math.max(0, Math.min(1, u)) * (V123I5_RAIN.length - 1);
    const i0 = Math.floor(u),
      i1 = Math.min(i0 + 1, V123I5_RAIN.length - 1),
      f = u - i0;
    return [0, 1, 2].map((q) => V123I5_RAIN[i0][q] * (1 - f) + V123I5_RAIN[i1][q] * f);
  }

function v123I1GlyphDiag(ch, p, idx) {
    const k = V123I1_GLYPH_KEY[ch];
    if (!k) return null;
    const im = V123I1_GLYPH[k];
    if (!im || !im.complete || !im.naturalWidth) return null;
    const ck = k + "|" + p.t + "|" + idx;
    if (V123I5_DIAG[ck]) return V123I5_DIAG[ck];
    // layout of the word in source pixels
    const gap = p.h * 0.11;
    let xs = [],
      tot = 0,
      n = 0;
    for (const c of p.t) {
      const kk = V123I1_GLYPH_KEY[c];
      const m = kk && V123I1_GLYPH[kk];
      if (c === " " || !m || !m.naturalWidth) {
        xs.push(null);
        continue;
      }
      const w = m.naturalWidth;
      if (n > 0) tot += gap / v123I1Scale(c, m, p.h);
      xs.push(tot);
      tot += w;
      n++;
    }
    const W = tot,
      H = im.naturalHeight,
      x0 = xs[idx];
    const cv = document.createElement("canvas");
    cv.width = im.naturalWidth;
    cv.height = H;
    const g = cv.getContext("2d");
    g.drawImage(im, 0, 0);
    const d = g.getImageData(0, 0, cv.width, H),
      px = d.data;
    const kx = 0.62,
      ky = 0.38; // diagonal: color changes with x and y
    for (let y = 0; y < H; y++)
      for (let x = 0; x < cv.width; x++) {
        const o = (y * cv.width + x) * 4;
        if (px[o + 3] === 0) continue;
        const u = kx * ((x0 + x) / Math.max(1, W - 1)) + ky * (y / Math.max(1, H - 1));
        const un = (u - ky * 0) / (kx + ky); // normalize so corners reach the ends
        const col = v123I5Rain(un);
        const v = Math.max(px[o], px[o + 1], px[o + 2]) / 255;
        const sat =
          (Math.max(px[o], px[o + 1], px[o + 2]) - Math.min(px[o], px[o + 1], px[o + 2])) /
          Math.max(1, Math.max(px[o], px[o + 1], px[o + 2]));
        const hi = Math.max(0, Math.min(1, (v - 0.93) / 0.07)) * Math.max(0, Math.min(1, (0.35 - sat) / 0.35));
        for (let q = 0; q < 3; q++) {
          let c = col[q] * Math.min(1, v / 0.92);
          c = c * (1 - 0.55 * hi) + 255 * 0.55 * hi;
          px[o + q] = Math.round(Math.max(0, Math.min(255, c)));
        }
      }
    g.putImageData(d, 0, 0);
    V123I5_DIAG[ck] = cv;
    return cv;
  }

function v123I1Scale(ch, im, h) {
    const ih = im.height || im.naturalHeight;
    if (ch === "|") return (h * 1.02) / ih;
    if (ch === "*") return (h * 0.62) / ih;
    return h / V123I1_CAP;
  }

function v123I1Measure(parts) {
    let w = 0,
      n = 0;
    for (const p of parts) {
      const gap = p.h * 0.11;
      for (const ch of p.t) {
        if (ch === " ") {
          w += p.h * 0.4;
          continue;
        }
        const k = V123I1_GLYPH_KEY[ch];
        const im = k && V123I1_GLYPH[k];
        if (!im || !im.naturalWidth) continue;
        const s = v123I1Scale(ch, im, p.h);
        if (n > 0) w += gap;
        w += (im.width || im.naturalWidth) * s;
        n++;
      }
    }
    return w;
  }

function v123I1Line(parts, cx, cyMid, alpha, maxW) {
    let w = v123I1Measure(parts);
    if (maxW && w > maxW) {
      const sh = maxW / w;
      parts = parts.map((p) => Object.assign({}, p, { h: p.h * sh }));
      w = v123I1Measure(parts);
    }
    let x = cx - w / 2,
      n = 0;
    const rec = { x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9, t: parts.map((p) => p.t).join(""), cx: cx };
    _C.ctx2d.save();
    if (alpha != null && alpha < 1) _C.ctx2d.globalAlpha = Math.max(0, alpha);
    _C.ctx2d.imageSmoothingEnabled = true;
    _C.ctx2d.imageSmoothingQuality = "high";
    for (const p of parts) {
      const gap = p.h * 0.11;
      for (const ch of p.t) {
        if (ch === " ") {
          x += p.h * 0.4;
          continue;
        }
        let im;
        if (p.rb && p.diag) {
          // idea1 v5: diagonal full-spectrum rainbow across the whole word, recoloring the generated glyphs
          const idx = p.t.indexOf(ch, (p._k = p._k || 0));
          p._k = idx + 1;
          im = v123I1GlyphDiag(ch, p, idx);
        } else if (p.rb) {
          // idea1 v4: rainbow across the part, recoloring the generated glyphs
          const RB = [
            [255, 150, 205],
            [255, 220, 130],
            [160, 240, 160],
            [120, 225, 235],
            [155, 175, 255],
            [215, 155, 255],
          ];
          const idx = p.t.indexOf(ch, (p._k = p._k || 0));
          p._k = idx + 1;
          const u = (p.t.length > 1 ? idx / (p.t.length - 1) : 0) * (RB.length - 1);
          const i0 = Math.floor(u),
            i1 = Math.min(i0 + 1, RB.length - 1),
            fr = u - i0;
          const mix = (q) => RB[i0][q] * (1 - fr) + RB[i1][q] * fr;
          const hx = (q) => Math.round(mix(q)).toString(16).padStart(2, "0");
          const top =
            "#" +
            [0, 1, 2]
              .map((q) =>
                Math.round(mix(q) + (255 - mix(q)) * 0.35)
                  .toString(16)
                  .padStart(2, "0"),
              )
              .join("");
          const bot = "#" + hx(0) + hx(1) + hx(2);
          im = v123I1Glyph(ch, [top, bot]);
        } else im = v123I1Glyph(ch, p.c);
        if (!im) continue;
        const iw = im.width || im.naturalWidth,
          ih = im.height || im.naturalHeight;
        const s = v123I1Scale(ch, im, p.h);
        if (n > 0) x += gap;
        const dw = iw * s,
          dh = ih * s;
        let y;
        if (ch === "*" || ch === "#" || ch === "(" || ch === ")" || ch === "|" || ch === "!") y = cyMid - dh / 2;
        else y = cyMid - p.h / 2;
        if (p.mid) y = cyMid - dh / 2;
        _C.M2(im, x, y, dw, dh);
        rec.x0 = Math.min(rec.x0, x);
        rec.x1 = Math.max(rec.x1, x + dw);
        rec.y0 = Math.min(rec.y0, y);
        rec.y1 = Math.max(rec.y1, y + dh);
        x += dw;
        n++;
      }
    }
    _C.ctx2d.restore();
    if (window.__i1log) {
      rec.alpha = alpha;
      window.__i1log.push(rec);
    }
  }

const V123I1_HEAD_Y = 88;

const V123I1_Y_RAR = 353.2,
    V123I1_Y_NAME = 377.2,
    V123I1_Y_ST = 401.2;

const V123I1_H_RAR = 15,
    V123I1_H_NAME = 13,
    V123I1_H_ST = 15,
    V123I1_H_CNT = 11;

const V123I1_RARCOL = {
    0: ["#ffffff", "#c8ccd4"],
    1: ["#c8f0ff", "#1e9cff"],
    2: ["#ecc8ff", "#9a2cf0"],
    3: ["#fff6b0", "#ffb800"],
  };

function v123Fx4Img(k, cx, cyMid, h, al) {
    const im = v123BImg(k);
    if (!im) return 0;
    const w = (h * im.naturalWidth) / im.naturalHeight;
    if (al != null && al < 1) {
      _C.ctx2d.save();
      _C.ctx2d.globalAlpha = Math.max(0, al);
      _C.M2(im, cx - w / 2, cyMid - h / 2, w, h);
      _C.ctx2d.restore();
    } else _C.M2(im, cx - w / 2, cyMid - h / 2, w, h);
    return w;
  }

function v123Fx4BackdropIn(revKey, rgb, el, al) {
    if (al <= 0.005) return;
    v123BDraw(revKey, 0, 0, _C.S, _C.X, al);
    v123TDrawGlitterTwinkle(rgb, el, al * 0.9);
  }

function v124WildDraw(x, y, w, h) {
    _C.ctx2d.save();
    v123TRR(_C.ctx2d, x, y, w, h, (30 / 512) * w);
    _C.ctx2d.clip();
    if (v124WildImgOk()) _C.M2(V124WILD_IMG, x, y, w, h);
    _C.ctx2d.restore();
  }

function v123TDrawV4(an, el) {
    v124ChoirFrame(an, el);
    const B = V123B,
      P = (v) => v / B.K,
      n = an.inputs.length;
    const xs = n === 2 ? [222, 372] : B.slotX;
    const rgb = V123T_RGB[an.out.r] || [255, 214, 94];
    const rc = _C.V122_RC[an.out.r] || _C.tt;
    const green = [90, 240, 110];
    const topIdx = n === 2 ? 1 : 2;
    const targetCX = 360,
      slotCY = B.cy + B.sh / 2,
      midCY = 540; // 216 logical
    const finalW = 356,
      finalH = 534; // lush centerpiece card size (720-space)
    const revKey = "rev" + (an.out.r >= 0 && an.out.r <= 3 ? an.out.r : 1);

    // PHASE 1 (0..720ms): Collapse into slot 3 + selective fade of everything except the 5 cards
    if (el < 720) {
      _C.uiHitboxes.trDone = null;
      _C.uiHitboxes.trRevealCardY = null;
      const tk = Math.floor(el / 240);
      if (tk > an.ticks) {
        an.ticks = tk;
        _C.dt += 1;
      }
      const p = v123TEaseIO(el / 720);
      _C.M2(an.bgSnap, 0, 0, _C.S, _C.X);
      _C.ctx2d.fillStyle = "rgba(5,7,14," + (p * 0.97).toFixed(3) + ")";
      _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8);
      for (let i = 0; i < n; i++) {
        if (i === topIdx) continue;
        const sx = xs[i] + B.sw / 2,
          cx = sx + (targetCX - sx) * p;
        v123TDrawGlowAt(cx, slotCY, B.sw, B.sh, green, 0.78 * (1 - p * 0.45));
        v123TCardC(cx, slotCY, B.sw, B.sh, an.inputs[i].id, an.inputs[i].holo, 1 - p * 0.18);
      }
      const cTop = an.inputs[topIdx];
      const sxTop = xs[topIdx] + B.sw / 2,
        cxTop = sxTop + (targetCX - sxTop) * p;
      v123TDrawGlowAt(cxTop, slotCY, B.sw, B.sh, green, 0.92 + 0.12 * p);
      v123TCardC(cxTop, slotCY, B.sw, B.sh, cTop.id, cTop.holo, 1);
      return;
    }

    // PHASE 2 (720..1680ms): Center glide + tension-building anticipation shake
    if (el < 1680) {
      _C.uiHitboxes.trDone = null;
      _C.uiHitboxes.trRevealCardY = null;
      const tk = Math.floor((el - 720) / 220);
      if (tk + 3 > an.ticks && el < 1600) {
        an.ticks = tk + 3;
        _C.dt += 1;
      }
      _C.ctx2d.fillStyle = "rgb(5,7,14)";
      _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8);
      v123Fx4BackdropIn(
        an.wildSeq === "intro" ? "rev3" : revKey,
        rgb,
        el,
        0.55 * v123TEaseIO(v123TClamp((el - 1150) / 530)),
      );
      const gp = v123TEaseIO(v123TClamp((el - 720) / 420));
      const sp = v123TClamp((el - 960) / 640);
      const inPause = el >= 1610;
      const cyBase = slotCY + (midCY - slotCY) * gp;
      const wNow = B.sw + (finalW - B.sw) * gp,
        hNow = B.sh + (finalH - B.sh) * gp;
      const col = v123TLerpRGB(green, rgb, v123TEaseIO(v123TClamp((el - 780) / 820)));
      // Anticipation rattle: frequency & amplitude ramp up smoothly, then micro-pause snap!
      let jx = 0,
        jy = 0,
        rot = 0;
      if (sp > 0 && !inPause) {
        const env = Math.pow(sp, 1.25);
        const phase = (el - 960) * 0.036 * (1 + sp * 0.75);
        jx = Math.sin(phase) * (5 + 11 * env) * 0.5;
        jy = Math.cos(phase * 1.35) * (2 + 4 * env) * 0.5;
        rot = Math.sin(phase * 0.88) * (0.032 + 0.072 * env) * 0.5; // +-2 deg -> +-6 deg
      }
      const pulse = 0.88 + 0.24 * Math.sin(el * 0.028);
      // Growing rarity radial aura behind the shaking card
      _C.ctx2d.save();
      const ar = 65 + 115 * v123TEaseOut(v123TClamp((el - 720) / 900));
      const rg = _C.ctx2d.createRadialGradient(_C.S / 2, P(cyBase), 10, _C.S / 2, P(cyBase), ar);
      rg.addColorStop(0, v123TRGBA(col, 0.48 * pulse * (0.3 + 0.7 * sp)));
      rg.addColorStop(0.55, v123TRGBA(col, 0.16 * sp));
      rg.addColorStop(1, "rgba(0,0,0,0)");
      _C.ctx2d.fillStyle = rg;
      _C.ctx2d.beginPath();
      _C.ctx2d.arc(_C.S / 2, P(cyBase), ar, 0, Math.PI * 2);
      _C.ctx2d.fill();
      _C.ctx2d.restore();
      // Rising anticipation glitter sparks in target rarity color
      if (sp > 0.08) {
        _C.ctx2d.save();
        for (let k = 0; k < 16; k++) {
          const pSpark = (el * 0.0009 + k * 0.17) % 1;
          const sx0 = _C.S / 2 + Math.sin(k * 4.1) * 85 * (0.5 + 0.5 * pSpark);
          const sy0 = P(cyBase) + 95 - pSpark * 210;
          const sa = (1 - Math.abs(pSpark * 2 - 1)) * sp * 0.85;
          _C.ctx2d.fillStyle = k % 3 === 0 ? "rgba(255,255,255," + sa.toFixed(3) + ")" : v123TRGBA(col, sa);
          _C.ctx2d.beginPath();
          _C.ctx2d.arc(sx0, sy0, 1.2 + (k % 3) * 0.6, 0, Math.PI * 2);
          _C.ctx2d.fill();
        }
        _C.ctx2d.restore();
      }
      // Draw shaking card + intensifying rarity glow
      const cTop = an.inputs[topIdx];
      _C.ctx2d.save();
      _C.ctx2d.translate(P(targetCX + jx), P(cyBase + jy));
      _C.ctx2d.rotate(rot);
      const gl = v123TGlowCanvas(Math.round(wNow), Math.round(hNow), col);
      _C.ctx2d.save();
      _C.ctx2d.globalAlpha = Math.min(1, 0.85 + 0.35 * sp * pulse);
      _C.M2(gl.cv, -P(wNow / 2 + gl.pad), -P(hNow / 2 + gl.pad), P(gl.cv.width), P(gl.cv.height));
      _C.ctx2d.restore();
      v123TRR(_C.ctx2d, -P(wNow / 2), -P(hNow / 2), P(wNow), P(hNow), P((30 / 512) * wNow));
      _C.ctx2d.clip();
      _C.A2(-P(wNow / 2), -P(hNow / 2), P(wNow), P(hNow), cTop.id, cTop.holo);
      _C.ctx2d.restore();
      return;
    }

    // PHASE 3 (1680..2280ms): 3D horizontal flip + exact rarity sound cue at midpoint + backdrop bloom
    if (el < 2280) {
      _C.uiHitboxes.trDone = null;
      _C.uiHitboxes.trRevealCardY = null;
      const fp = v123TClamp((el - 1680) / 600);
      const ang = fp * Math.PI;
      const cosA = Math.cos(ang),
        sinA = Math.sin(ang);
      const faceUp = fp >= 0.5;
      if (faceUp && !an.sndRev && an.wildSeq !== "intro") v123TRaritySound(an);
      _C.ctx2d.fillStyle = "rgb(5,7,14)";
      _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8);
      // fx4fix: glitter backdrop keeps building through the flip instead of a plain dark field + flat color flash
      const bgAl = 0.55 + 0.45 * v123TEaseIO(fp);
      v123Fx4BackdropIn(an.wildSeq === "intro" ? "rev3" : revKey, rgb, el, bgAl);
      const liftY = -16 * sinA;
      const scaleX = Math.max(0.03, Math.abs(cosA));
      const scaleY = 1 + 0.035 * sinA;
      const cyNow = midCY + liftY;
      // Soft rarity glow behind flipping card
      _C.ctx2d.save();
      const rg = _C.ctx2d.createRadialGradient(_C.S / 2, P(cyNow), 14, _C.S / 2, P(cyNow), 150);
      rg.addColorStop(0, v123TRGBA(rgb, 0.52));
      rg.addColorStop(0.55, v123TRGBA(rgb, 0.18));
      rg.addColorStop(1, "rgba(0,0,0,0)");
      _C.ctx2d.fillStyle = rg;
      _C.ctx2d.beginPath();
      _C.ctx2d.arc(_C.S / 2, P(cyNow), 150, 0, Math.PI * 2);
      _C.ctx2d.fill();
      _C.ctx2d.restore();
      // 3D scaled card
      _C.ctx2d.save();
      _C.ctx2d.translate(P(targetCX), P(cyNow));
      _C.ctx2d.scale(scaleX, scaleY);
      const gl = v123TGlowCanvas(finalW, finalH, rgb);
      _C.M2(gl.cv, -P(finalW / 2 + gl.pad), -P(finalH / 2 + gl.pad), P(gl.cv.width), P(gl.cv.height));
      v123TRR(_C.ctx2d, -P(finalW / 2), -P(finalH / 2), P(finalW), P(finalH), P((30 / 512) * finalW));
      _C.ctx2d.clip();
      if (!faceUp) {
        if (an.wildSeq === "reveal") v124WildDraw(-P(finalW / 2), -P(finalH / 2), P(finalW), P(finalH));
        else {
          const cTop = an.inputs[topIdx];
          _C.A2(-P(finalW / 2), -P(finalH / 2), P(finalW), P(finalH), cTop.id, cTop.holo);
        }
      } else if (an.wildSeq === "intro") {
        v124WildDraw(-P(finalW / 2), -P(finalH / 2), P(finalW), P(finalH));
      } else {
        _C.A2(-P(finalW / 2), -P(finalH / 2), P(finalW), P(finalH), an.out.id, an.out.holo);
        if (an.out.holo) _C.drawCardHoloOverlay(P(finalW), P(finalH));
      }
      // Specular sheen sweep across the turning card face
      const shX = (-0.8 + fp * 1.6) * P(finalW);
      const sg = _C.ctx2d.createLinearGradient(shX - 28, -P(finalH / 2), shX + 28, P(finalH / 2));
      sg.addColorStop(0, "rgba(255,255,255,0)");
      sg.addColorStop(0.5, "rgba(255,255,255," + (0.26 * sinA).toFixed(3) + ")");
      sg.addColorStop(1, "rgba(255,255,255,0)");
      _C.ctx2d.fillStyle = sg;
      _C.ctx2d.fillRect(-P(finalW / 2), -P(finalH / 2), P(finalW), P(finalH));
      _C.ctx2d.restore();
      return;
    }

    // v124 wildcard sequence: the Click Here wildcard is born and waits for a tap anywhere on the card
    if (an.wildSeq === "intro") {
      an.wildBorn = !0;
      v123BDraw("rev3", 0, 0, _C.S, _C.X);
      v123TDrawGlitterTwinkle(rgb, el, 1);
      const wbFade = v123TEaseIO(v123TClamp((el - 2280) / 560));
      const wbBob = (el - 2280) * 0.001;
      const wbY = Math.sin(wbBob * 2.7) * 8.0;
      const wbSc = 1 + Math.sin(wbBob * 2.7 - 0.55) * 0.015;
      const wbCY = midCY + wbY;
      _C.ctx2d.save();
      _C.ctx2d.globalAlpha = wbFade;
      const wg = _C.ctx2d.createRadialGradient(_C.S / 2, P(wbCY), 18, _C.S / 2, P(wbCY), 155);
      wg.addColorStop(0, v123TRGBA(rgb, 0.42));
      wg.addColorStop(0.55, v123TRGBA(rgb, 0.14));
      wg.addColorStop(1, "rgba(0,0,0,0)");
      _C.ctx2d.fillStyle = wg;
      _C.ctx2d.beginPath();
      _C.ctx2d.arc(_C.S / 2, P(wbCY), 155, 0, Math.PI * 2);
      _C.ctx2d.fill();
      _C.ctx2d.restore();
      _C.ctx2d.save();
      _C.ctx2d.translate(P(targetCX), P(wbCY));
      _C.ctx2d.scale(wbSc, wbSc);
      const wgl = v123TGlowCanvas(finalW, finalH, rgb);
      _C.ctx2d.save();
      _C.ctx2d.globalAlpha = 0.82 + 0.18 * Math.sin(wbBob * 2.7);
      _C.M2(wgl.cv, -P(finalW / 2 + wgl.pad), -P(finalH / 2 + wgl.pad), P(wgl.cv.width), P(wgl.cv.height));
      _C.ctx2d.restore();
      v124WildDraw(-P(finalW / 2), -P(finalH / 2), P(finalW), P(finalH));
      _C.ctx2d.restore();
      _C.uiHitboxes.trWildBorn = {
        x: P(targetCX - (finalW * wbSc) / 2),
        y: P(wbCY - (finalH * wbSc) / 2),
        w: P(finalW * wbSc),
        h: P(finalH * wbSc),
      };
      _C.uiHitboxes.trDone = null;
      return;
    }
    // PHASE 4 (2280ms+): Living Centerpiece Reveal over generated glowing-glitter backdrop + alive bounce!
    if (!an.sndRev) v123TRaritySound(an);
    v123BDraw(revKey, 0, 0, _C.S, _C.X);
    v123TDrawGlitterTwinkle(rgb, el, 1);
    // fx4fade: the reveal scene (shadow, aura, text, button) fades in by transparency over the kept glitter backdrop
    const fx4Fade = v123TEaseIO(v123TClamp((el - 2280) / 560));
    const tBob = (el - 2280) * 0.001;
    const bobY = Math.sin(tBob * 2.7) * 8.0; // smooth +-8px vertical bounce (720-space)
    const bobSc = 1 + Math.sin(tBob * 2.7 - 0.55) * 0.015; // subtle +-1.5% living breath
    const cyNow = midCY + bobY;
    _C.uiHitboxes.trRevealCardY = Math.round(cyNow);

    // idea1 v2: shadow underneath the card removed (user request 8:05 AM ET)

    // Soft living rarity aura behind the card
    _C.ctx2d.save();
    _C.ctx2d.globalAlpha = fx4Fade;
    const ag = _C.ctx2d.createRadialGradient(_C.S / 2, P(cyNow), 18, _C.S / 2, P(cyNow), 155);
    ag.addColorStop(0, v123TRGBA(rgb, 0.42));
    ag.addColorStop(0.55, v123TRGBA(rgb, 0.14));
    ag.addColorStop(1, "rgba(0,0,0,0)");
    _C.ctx2d.fillStyle = ag;
    _C.ctx2d.beginPath();
    _C.ctx2d.arc(_C.S / 2, P(cyNow), 155, 0, Math.PI * 2);
    _C.ctx2d.fill();
    _C.ctx2d.restore();

    // Header (idea1: moved down to sit just above the card top)
    _C.ctx2d.save();
    _C.ctx2d.globalAlpha = fx4Fade;
    const fx4hk = an.isWild ? "fx4txt_wildcard" : "fx4txt_upgraded";
    if (v123BImg(fx4hk)) v123Fx4Img(fx4hk, _C.S / 2, V123I1_HEAD_Y, an.isWild ? 34 : 31);
    else
      _C.drawPixelText(
        an.isWild ? "WILDCARD HOLO!" : "UPGRADED CARD!",
        _C.S / 2,
        V123I1_HEAD_Y - 4,
        2,
        an.out.holo ? "rgb(127,227,255)" : rc,
        fx4Fade,
        "T",
      );
    _C.ctx2d.globalAlpha = fx4Fade;

    // Living bouncing centerpiece card with rarity glow
    _C.ctx2d.globalAlpha = 1; // card stays fully visible; only the reveal overlays fade in
    _C.ctx2d.save();
    _C.ctx2d.translate(P(targetCX), P(cyNow));
    _C.ctx2d.scale(bobSc, bobSc);
    const gl = v123TGlowCanvas(finalW, finalH, rgb);
    _C.ctx2d.save();
    _C.ctx2d.globalAlpha = 0.82 + 0.18 * Math.sin(tBob * 2.7);
    _C.M2(gl.cv, -P(finalW / 2 + gl.pad), -P(finalH / 2 + gl.pad), P(gl.cv.width), P(gl.cv.height));
    _C.ctx2d.restore();
    v123TRR(_C.ctx2d, -P(finalW / 2), -P(finalH / 2), P(finalW), P(finalH), P((30 / 512) * finalW));
    _C.ctx2d.clip();
    _C.A2(-P(finalW / 2), -P(finalH / 2), P(finalW), P(finalH), an.out.id, an.out.holo);
    if (an.out.holo) _C.drawCardHoloOverlay(P(finalW), P(finalH));
    _C.ctx2d.restore();

    _C.ctx2d.save();
    _C.ctx2d.globalAlpha = fx4Fade;
    // idea1: bottom info block, one generated glyph font; order: rarity, card number + name, status (+ counts)
    {
      const RN = String(_C.V122_RN[an.out.r] || "").toUpperCase();
      const rarTint = V123I1_RARCOL[an.out.r] || null; // idea1 v3: holo rarity word keeps its own rarity color
      const rp = [];
      rp.push({ t: RN, h: V123I1_H_RAR, c: rarTint });
      if (an.out.holo) {
        rp.push({ t: " ", h: V123I1_H_RAR, c: null });
        rp.push({ t: "HOLO", h: V123I1_H_RAR, c: ["#ffd6ee", "#ff4fae"], rb: true, diag: true });
      } // idea1 v5: asterisks removed, one space, diagonal full-spectrum rainbow // idea1 v4: rainbow HOLO // idea1 v3: holo marker pink
      v123I1Line(rp, _C.S / 2, V123I1_Y_RAR, fx4Fade, _C.S - 24);
      const nm = "#" + String(an.out.id).padStart(3, "0") + " " + String(an.out.name).toUpperCase();
      v123I1Line([{ t: nm, h: V123I1_H_NAME, c: null }], _C.S / 2, V123I1_Y_NAME, fx4Fade, _C.S - 20);
      const stTxt = an.isNew ? "NEW CARD!" : an.isNewHolo ? "NEW HOLO!" : "DUPLICATE";
      const stTint = an.isNew || an.isNewHolo ? ["#e6ff8a", "#7cf00e"] : ["#bffff6", "#00d2c0"]; // idea1 v3: DUPLICATE teal
      const parts = [{ t: stTxt, h: V123I1_H_ST, c: stTint }];
      if (!an.isNew && an.isNewHolo) {
        // idea1 v2: duplicate shows only "DUPLICATE", centered
        const suf = " (OWN X" + an.nowTotal + ")";
        parts.push({ t: suf, h: V123I1_H_CNT, c: ["#ffffff", "#c9d6e6"], mid: true });
      }
      v123I1Line(parts, _C.S / 2, V123I1_Y_ST, fx4Fade, _C.S - 16);
    }

    // Generated-image COLLECT & CONTINUE button (centered at x=360.0)
    const bx = 120,
      by = 1072,
      bw = 480,
      bh = 64;
    _C.ctx2d.globalAlpha = fx4Fade;
    v123BDraw("btnTrade", P(bx), P(by), P(bw), P(bh), fx4Fade);
    v123TText("COLLECT & CONTINUE", bx, by, bw, bh, 22, "SIL", "rgb(228,248,232)", bw - 24);
    _C.ctx2d.restore();
    _C.uiHitboxes.trDone = { x: P(bx), y: P(by), w: P(bw), h: P(bh), lab: "COLLECT & CONTINUE" };
  }

function v122TrDrawAnim() {
    const an = _C.v122Tr.anim;
    if (!an.fx) an.fx = _C.v122Tr.fx || 4;
    if (!an.bgSnap) an.bgSnap = v123TMakeSnap();
    const el = performance.now() - an.t0;
    const B = V123B,
      P = (v) => v / B.K,
      n = an.inputs.length;
    const xs = n === 2 ? [222, 372] : B.slotX;
    const rgb = V123T_RGB[an.out.r] || [255, 214, 94];
    const green = [90, 240, 110];
    const topIdx = n === 2 ? 1 : 2;
    const targetCX = 360,
      slotCY = B.cy + B.sh / 2,
      midCY = 224 * B.K;

    // === FX 1: Collapse into Slot 3 + Screen Pull-In + Flash Reveal (~1.6s) ===
    if (an.fx === 1) {
      if (el < 1180) {
        _C.uiHitboxes.trDone = null;
        const tk = Math.floor(el / 210);
        if (tk > an.ticks && el < 1050) {
          an.ticks = tk;
          _C.dt += 1;
        }
        if (el < 450) {
          const p = v123TEaseIO(el / 450);
          _C.M2(an.bgSnap, 0, 0, _C.S, _C.X);
          for (let i = 0; i < n; i++) {
            if (i === topIdx) continue;
            const sx = xs[i] + B.sw / 2,
              cx = sx + (targetCX - sx) * p;
            v123TDrawGlowAt(cx, slotCY, B.sw, B.sh, green, 0.8 * (1 - p * 0.4));
            v123TCardC(cx, slotCY, B.sw, B.sh, an.inputs[i].id, an.inputs[i].holo, 1 - p * 0.15);
          }
          const cTop = an.inputs[topIdx];
          const sxTop = xs[topIdx] + B.sw / 2,
            cxTop = sxTop + (targetCX - sxTop) * p;
          v123TDrawGlowAt(cxTop, slotCY, B.sw, B.sh, green, 0.9 + 0.3 * p);
          v123TCardC(cxTop, slotCY, B.sw, B.sh, cTop.id, cTop.holo, 1);
        } else {
          const p = v123TClamp((el - 450) / 600),
            ep = v123TEaseIn(p),
            eo = v123TEaseIO(p);
          _C.ctx2d.fillStyle = "rgb(6,8,16)";
          _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8);
          const scBg = Math.max(0.01, 1 - ep * 0.98);
          _C.ctx2d.save();
          _C.ctx2d.translate(P(targetCX), P(slotCY));
          _C.ctx2d.rotate(ep * 0.28);
          _C.ctx2d.scale(scBg, scBg);
          _C.ctx2d.globalAlpha = Math.max(0, 1 - ep * 1.05);
          _C.M2(an.bgSnap, -P(targetCX), -P(slotCY), _C.S, _C.X);
          _C.ctx2d.restore();
          _C.ctx2d.save();
          for (let k = 0; k < 12; k++) {
            const ang = k * ((Math.PI * 2) / 12) + p * 2.6;
            const r1 = (1 - p) * 220 + 18,
              r2 = r1 + 48 * (1 - p * 0.5);
            _C.ctx2d.strokeStyle = v123TRGBA(rgb, 0.55 * p);
            _C.ctx2d.lineWidth = 1.5;
            _C.ctx2d.beginPath();
            _C.ctx2d.moveTo(P(targetCX) + Math.cos(ang) * P(r1), P(slotCY) + Math.sin(ang) * P(r1));
            _C.ctx2d.lineTo(P(targetCX) + Math.cos(ang) * P(r2), P(slotCY) + Math.sin(ang) * P(r2));
            _C.ctx2d.stroke();
          }
          _C.ctx2d.restore();
          const cyNow = slotCY + (midCY - slotCY) * eo;
          const scCard = 1 + 0.35 * eo;
          const col = v123TLerpRGB(green, rgb, eo);
          v123TDrawGlowAt(targetCX, cyNow, B.sw * scCard, B.sh * scCard, col, 1);
          v123TCardC(targetCX, cyNow, B.sw * scCard, B.sh * scCard, an.inputs[topIdx].id, an.inputs[topIdx].holo, 1);
          if (el >= 1050) {
            if (!an.sndFlash) {
              an.sndFlash = !0;
              _C.dt += 1;
              _C.playSfxCue("coin", 0.85);
            }
            v123TDrawFlash(rgb, (el - 1050) / 130, an.out.holo);
          }
        }
        return;
      }
      v123TDrawRevealStage(an, el, 1180, true);
      if (el < 1600) v123TDrawFlash(rgb, 1 - (el - 1180) / 420, an.out.holo);
      return;
    }

    // === FX 2: Synchronized Glow-Up + Flash Burst (~1.35s) ===
    if (an.fx === 2) {
      if (el < 820) {
        _C.uiHitboxes.trDone = null;
        const tk = Math.floor(el / 170);
        if (tk > an.ticks && el < 700) {
          an.ticks = tk;
          _C.dt += 1;
        }
        const p = v123TClamp(el / 700);
        _C.M2(an.bgSnap, 0, 0, _C.S, _C.X);
        _C.ctx2d.fillStyle = "rgba(4,8,12," + (p * 0.42).toFixed(3) + ")";
        _C.ctx2d.fillRect(0, 0, _C.S, _C.X);
        const col = v123TLerpRGB(green, rgb, v123TEaseIn(p));
        const pulse = 0.75 + 0.25 * Math.sin(el * 0.028 * (1 + p * 1.6));
        const shake = p > 0.55 ? (p - 0.55) * 9 : 0;
        const sc = 1 + 0.12 * v123TEaseIn(p);
        for (let i = 0; i < n; i++) {
          const c = an.inputs[i];
          const cx = xs[i] + B.sw / 2 + (shake ? Math.sin(el * 0.09 + i * 2.1) * shake : 0);
          const cy = slotCY + (shake ? Math.cos(el * 0.11 + i * 1.7) * shake : 0);
          _C.ctx2d.save();
          const rad = P(95 * (0.6 + p * 0.8));
          const rg = _C.ctx2d.createRadialGradient(P(cx), P(cy), 6, P(cx), P(cy), rad);
          rg.addColorStop(0, v123TRGBA(col, 0.65 * p * pulse));
          rg.addColorStop(1, "rgba(0,0,0,0)");
          _C.ctx2d.fillStyle = rg;
          _C.ctx2d.beginPath();
          _C.ctx2d.arc(P(cx), P(cy), rad, 0, Math.PI * 2);
          _C.ctx2d.fill();
          _C.ctx2d.restore();
          v123TDrawGlowAt(cx, cy, B.sw * sc, B.sh * sc, col, 0.85 + 0.35 * pulse);
          v123TCardC(cx, cy, B.sw * sc, B.sh * sc, c.id, c.holo, 1);
        }
        if (el >= 700) {
          if (!an.sndFlash) {
            an.sndFlash = !0;
            _C.dt += 1;
            _C.playSfxCue("coin", 0.85);
          }
          v123TDrawFlash(rgb, (el - 700) / 120, an.out.holo);
        }
        return;
      }
      v123TDrawRevealStage(an, el, 820, true);
      if (el < 1350) {
        const bp = (el - 820) / 530;
        _C.ctx2d.save();
        for (let r = 0; r < 2; r++) {
          const rad = 24 + bp * (190 + r * 65);
          _C.ctx2d.strokeStyle = v123TRGBA(rgb, (1 - bp) * 0.75);
          _C.ctx2d.lineWidth = 3 - bp * 2;
          _C.ctx2d.beginPath();
          _C.ctx2d.arc(_C.S / 2, 224, rad, 0, Math.PI * 2);
          _C.ctx2d.stroke();
        }
        for (let k = 0; k < 20; k++) {
          const ang = k * ((Math.PI * 2) / 20) + 0.2;
          const dist = 20 + v123TEaseOut(bp) * (140 + (k % 3) * 35);
          _C.ctx2d.fillStyle = k % 2 ? "rgba(255,255,255," + (1 - bp).toFixed(3) + ")" : v123TRGBA(rgb, 1 - bp);
          _C.ctx2d.beginPath();
          _C.ctx2d.arc(_C.S / 2 + Math.cos(ang) * dist, 224 + Math.sin(ang) * dist, 2.5 * (1 - bp * 0.6), 0, Math.PI * 2);
          _C.ctx2d.fill();
        }
        _C.ctx2d.restore();
        v123TDrawFlash(rgb, Math.max(0, 1 - bp * 1.45), an.out.holo);
      }
      return;
    }

    // === FX 3: Quick Fade to Dark + 5-Card Droplet Merge (~1.75s) ===
    if (an.fx === 3) {
      if (el < 1360) {
        _C.uiHitboxes.trDone = null;
        const tk = Math.floor(el / 220);
        if (tk > an.ticks && el > 280 && el < 1250) {
          an.ticks = tk;
          _C.dt += 1;
        }
        if (el < 300) {
          const p = v123TEaseOut(el / 300);
          _C.M2(an.bgSnap, 0, 0, _C.S, _C.X);
          for (let i = 0; i < n; i++) {
            const cx = xs[i] + B.sw / 2;
            v123TDrawGlowAt(cx, slotCY, B.sw, B.sh, green, 0.9);
            v123TCardC(cx, slotCY, B.sw, B.sh, an.inputs[i].id, an.inputs[i].holo, 1);
          }
          _C.ctx2d.fillStyle = "rgba(6,8,16," + p.toFixed(3) + ")";
          _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8);
        } else {
          const p = v123TClamp((el - 300) / 950),
            eo = v123TEaseIO(p);
          _C.ctx2d.fillStyle = "rgb(6,8,16)";
          _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8);
          const col = v123TLerpRGB(green, rgb, eo);
          const coreR = 12 + eo * 74;
          _C.ctx2d.save();
          const cg = _C.ctx2d.createRadialGradient(_C.S / 2, 224, 2, _C.S / 2, 224, coreR);
          cg.addColorStop(0, "rgba(255,255,255," + (0.25 + 0.7 * eo).toFixed(3) + ")");
          cg.addColorStop(0.5, v123TRGBA(col, 0.2 + 0.6 * eo));
          cg.addColorStop(1, "rgba(0,0,0,0)");
          _C.ctx2d.fillStyle = cg;
          _C.ctx2d.beginPath();
          _C.ctx2d.arc(_C.S / 2, 224, coreR, 0, Math.PI * 2);
          _C.ctx2d.fill();
          _C.ctx2d.restore();
          const dist = (1 - v123TEaseIn(p)) * 230;
          for (let i = 0; i < n; i++) {
            const ang = (i / n) * Math.PI * 2 - Math.PI / 2 + eo * Math.PI * 1.35;
            const cx = 360 + Math.cos(ang) * dist,
              cy = midCY + Math.sin(ang) * dist;
            if (p > 0.2) {
              const dp = v123TClamp((p - 0.2) / 0.8);
              _C.ctx2d.save();
              const dr = P(48 + dp * 30);
              const dg = _C.ctx2d.createRadialGradient(P(cx), P(cy), 3, P(cx), P(cy), dr);
              dg.addColorStop(0, "rgba(255,255,255," + (0.55 * dp).toFixed(3) + ")");
              dg.addColorStop(0.5, v123TRGBA(col, 0.65 * dp));
              dg.addColorStop(1, "rgba(0,0,0,0)");
              _C.ctx2d.fillStyle = dg;
              _C.ctx2d.beginPath();
              _C.ctx2d.arc(P(cx), P(cy), dr, 0, Math.PI * 2);
              _C.ctx2d.fill();
              _C.ctx2d.strokeStyle = v123TRGBA(col, 0.45 * dp * (1 - dp * 0.3));
              _C.ctx2d.lineWidth = 4 + dp * 8;
              _C.ctx2d.lineCap = "round";
              _C.ctx2d.beginPath();
              _C.ctx2d.moveTo(P(cx), P(cy));
              _C.ctx2d.lineTo(_C.S / 2, 224);
              _C.ctx2d.stroke();
              _C.ctx2d.restore();
            }
            const cardSc = 1 - v123TEaseIn(p) * 0.55;
            const cardAl = v123TClamp(1 - (p - 0.65) / 0.35);
            if (cardAl > 0.02)
              v123TCardC(
                cx,
                cy,
                B.sw * cardSc,
                B.sh * cardSc,
                an.inputs[i].id,
                an.inputs[i].holo,
                cardAl,
                ang + Math.PI / 2,
              );
          }
          if (el >= 1250) {
            if (!an.sndFlash) {
              an.sndFlash = !0;
              _C.dt += 1;
              _C.playSfxCue("coin", 0.85);
            }
            v123TDrawFlash(rgb, (el - 1250) / 110, an.out.holo);
          }
        }
        return;
      }
      v123TDrawRevealStage(an, el, 1360, true);
      if (el < 1750) v123TDrawFlash(rgb, 1 - (el - 1360) / 390, an.out.holo);
      return;
    }

    // === FX 4 (V4): Slowed-down Collapse + Selective Fade + Shake + 3D Flip + Generated Glitter Backdrop + Alive Bounce ===
    v123TDrawV4(an, el);
  }

function v122TrTap(t, e) {
    const mc = () => {
      _C.dt += 1;
      _C.playSampledSfx("mouse", 0.9);
      (_C.R.v121snd = _C.R.v121snd || []).push("mouse:trader");
    };
    if (_C.v122Tr.anim && !_C.v122Tr.wildOpen) {
      const an = _C.v122Tr.anim;
      if (an.wildSeq === "intro") {
        if (an.wildBorn && _C.uiHitboxes.trWildBorn && e(_C.uiHitboxes.trWildBorn, 2)) {
          mc();
          _C.v122Tr.wildOpen = !0;
          _C.v122Tr.wildPage = 0;
          _C.v122Tr.wildPick = null;
          _C.v122Tr.wpInspect = null;
          _C.v122Tr.wildScroll = 0;
          _C.v122Tr.wildFilter = "all";
          an.wildBornTap = performance.now();
        }
        return !0;
      }
      if (_C.uiHitboxes.trDone && e(_C.uiHitboxes.trDone, 2)) {
        mc();
        _C.v122Tr.anim = null;
        return !0;
      }
      return !0;
    }
    if (_C.v122Tr.wildOpen) {
      if (_C.v124WPInspectOn()) {
        if (e(_C.uiHitboxes.wpThis, 0)) {
          mc();
          const id = _C.v122Tr.wpInspect;
          _C.v122Tr.wildPick = id;
          _C.v122Tr.wpInspect = null;
          if (_C.v122Tr.anim && _C.v122Tr.anim.wildSeq === "intro") v124WildChoose(id);
          else v122TrRun(id);
          return !0;
        }
        if (e(_C.uiHitboxes.wpRepick, 0)) {
          mc();
          _C.v122Tr.wpInspect = null;
          _C.v122Tr.wildPick = null;
          return !0;
        }
        return !0;
      }
      for (const tb of _C.uiHitboxes.trWildTabs || [])
        if (e(tb, 0)) {
          mc();
          _C.v122Tr.wildFilter = _C.v122Tr.wildFilter === tb.id ? "all" : tb.id;
          _C.v122Tr.wildScroll = 0;
          return !0;
        }
      if (_C.uiHitboxes.wpGrid && e(_C.uiHitboxes.wpGrid, 0)) {
        for (const c of _C.uiHitboxes.trWildCards || [])
          if (e(c, 0)) {
            mc();
            const cardId = c.id;
            const cardDef = _C.Ka.find((o) => o.id === cardId) || (_C.Kr && _C.Kr(cardId)) || { id: cardId };
            let confirmed = !1;
            _C.v122Tr.wildPick = cardId;
            _C.v122Tr.wpInspect = cardId;
            _C.openCardZoom(
              { ...cardDef, id: cardId, holo: !0 },
              {
                source: "tradeup-wildcard",
                holoBorder: !0,
                silentOpen: !0,
                actions: [
                  {
                    id: "wpThis",
                    label: "THIS ONE!",
                    style: "green",
                    onPress: () => {
                      confirmed = !0;
                      _C.v122Tr.wildPick = cardId;
                      _C.v122Tr.wpInspect = null;
                      _C.closeCardZoom("action", !0);
                      mc();
                      if (_C.v122Tr.anim && _C.v122Tr.anim.wildSeq === "intro") v124WildChoose(cardId);
                      else v122TrRun(cardId);
                    },
                  },
                  {
                    id: "wpRepick",
                    label: "REPICK",
                    style: "blue",
                    onPress: () => {
                      _C.closeCardZoom("repick");
                    },
                  },
                ],
                onClose: () => {
                  if (!confirmed) {
                    _C.v122Tr.wpInspect = null;
                    _C.v122Tr.wildPick = null;
                  }
                },
              },
            );
            return !0;
          }
      }
      return !0;
    }
    if (_C.uiHitboxes.trMode && e(_C.uiHitboxes.trMode, 0)) {
      mc();
      _C.v122Tr.fx = ((_C.v122Tr.fx || 4) % 4) + 1;
      return !0;
    }
    if (e(_C.uiHitboxes.trClear, 0)) {
      mc();
      _C.v122Tr.slots = [];
      return !0;
    }
    if (e(_C.uiHitboxes.trGo, 0)) {
      mc();
      const sl = _C.v122Tr.slots,
        sr = sl.length ? sl[0].r : -1,
        need = sr === 3 ? 2 : 5;
      if (sl.length !== need) {
        _C.v122TrMsg("ADD " + (need - sl.length) + " MORE " + (sr >= 0 ? _C.V122_RN[sr] : "CARDS"));
        return !0;
      }
      if (sr === 3) {
        v124WildBegin();
        return !0;
      }
      v122TrRun();
      return !0;
    }
    for (const tb of _C.uiHitboxes.trTabs || [])
      if (e(tb, 0)) {
        mc();
        const sr = _C.v122Tr.slots.length ? _C.v122Tr.slots[0].r : -1;
        if (sr >= 0) {
          if (tb.f !== sr) _C.v122TrMsg("LOCKED TO " + _C.V122_RN[sr] + " - CLEAR TO SWITCH");
          return !0;
        }
        _C.v122Tr.filter = tb.f >= 0 && _C.v122Tr.filter === tb.f ? -1 : tb.f;
        _C.v122Tr.scroll = 0;
        return !0;
      }
    for (const s of _C.uiHitboxes.trSlots || [])
      if (e(s, 0) && _C.v122Tr.slots[s.i]) {
        mc();
        _C.v122Tr.slots.splice(s.i, 1);
        return !0;
      }
    if (_C.uiHitboxes.trGrid && e(_C.uiHitboxes.trGrid, 0)) {
      for (const c of _C.uiHitboxes.trCards || [])
        if (e(c, 0)) {
          mc();
          if (c.missing) {
            _C.v122TrMsg("NOT COLLECTED YET");
            return !0;
          }
          if (c.locked) {
            _C.v122TrMsg("MATCH SLOT RARITY OR CLEAR");
            return !0;
          }
          const need = c.r === 3 ? 2 : 5;
          if (_C.v122Tr.slots.length >= need) {
            _C.v122TrMsg("SLOTS FULL - TAP TRADE UP");
            return !0;
          }
          let wantHolo = false;
          if (c.holoBox) {
            const k = V123B.K,
              hb = { x: c.holoBox[0] / k, y: c.holoBox[1] / k, w: c.holoBox[2] / k, h: c.holoBox[3] / k };
            if (e(hb, 0)) wantHolo = true;
          }
          let holo;
          if (wantHolo) {
            if (c.availH <= 0) {
              _C.v122TrMsg("ALL HOLO COPIES ALREADY LOADED");
              return !0;
            }
            holo = true;
          } else if (c.availN > 0) holo = false;
          else if (c.availH > 0) holo = true;
          else {
            _C.v122TrMsg("ALL COPIES ALREADY LOADED");
            return !0;
          }
          _C.v122Tr.slots.push({ id: c.id, holo, r: c.r, name: c.name });
          return !0;
        }
    }
    return !1;
  }

_C.v123TUT = { active: !1, snap: null, ls: null, wrap: !1 };

function v123TUTWrapStorage() {
    if (_C.v123TUT.wrap) return;
    _C.v123TUT.wrap = !0;
    const P = Storage.prototype,
      si = P.setItem,
      ri = P.removeItem,
      cl = P.clear;
    P.setItem = function (k, v) {
      if (_C.v123TUT.active && this === window.localStorage) return;
      return si.call(this, k, v);
    };
    P.removeItem = function (k) {
      if (_C.v123TUT.active && this === window.localStorage) return;
      return ri.call(this, k);
    };
    P.clear = function () {
      if (_C.v123TUT.active && this === window.localStorage) return;
      return cl.call(this);
    };
  }

function v123TUTLS() {
    const o = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        o[k] = localStorage.getItem(k);
      }
    } catch {}
    return o;
  }

function v123TUTestStart() {
    v123TUTWrapStorage();
    if (!_C.v123TUT.active) {
      _C.v123TUT.snap = _C.hn.slice();
      _C.v123TUT.ls = v123TUTLS();
      _C.v123TUT.active = !0;
    }
    const plan = [
      [0, 7, 20, 8],
      [1, 7, 20, 8],
      [2, 6, 15, 6],
      [3, 3, 10, 5],
    ];
    const test = [];
    for (const [r, cnt, n, h] of plan) {
      const list = _C.Ka.filter((c) => c.r === r).slice(0, cnt);
      for (const c of list) {
        for (let i = 0; i < n; i++) test.push({ id: c.id, name: c.name, r: c.r, album: c.album, holo: !1 });
        for (let i = 0; i < h; i++) test.push({ id: c.id, name: c.name, r: c.r, album: c.album, holo: !0 });
      }
    }
    _C.hn = test;
    _C.v122Tr.slots = [];
    _C.v122Tr.filter = -1;
    _C.v122Tr.scroll = 0;
    _C.v122Tr.anim = null;
    _C.v122Tr.wildOpen = !1;
    _C.v122Tr.wildPick = null;
    _C.v122Tr.msg = null;
    _C.K = null;
    _C.Le = "pc";
    _C.currentScreen = "pctrader";
    _C.Ut = null;
    _C.dt += 1;
    _C.playSampledSfx("mouse", 0.9);
    (_C.R.v121snd = _C.R.v121snd || []).push("mouse:trader");
    (_C.R.menu = _C.R.menu || []).push("dev trade-up test start");
  }

function v123TUTestEnd() {
    if (_C.v123TUT.snap) _C.hn = _C.v123TUT.snap;
    _C.v123TUT.active = !1;
    _C.v123TUT.snap = null;
    _C.v122Tr.slots = [];
    _C.v122Tr.anim = null;
    _C.v122Tr.wildOpen = !1;
    _C.v122Tr.wildPick = null;
    _C.Le = null;
    _C.currentScreen = "main";
    _C.K = { kind: "devmenu", f: _C.simFrame };
    _C.Xn();
    (_C.R.menu = _C.R.menu || []).push("dev trade-up test end");
  }

function drawDataProfileScreen() {
    _C.M1("DATA");
    const t = (typeof _C.qs == "function" && _C.qs()) || "";
    (_C.drawPixelText("MOVE-IN DATE", _C.S / 2, 52, 1.3, _C.tt, 1),
      _C.drawPixelText(t || "\u2014", _C.S / 2, 68, 1.7, _C.Bn, 1),
      _C.drawPixelText("LEVELS BEATEN", _C.S / 2, 96, 1.3, _C.tt, 1),
      _C.drawPixelText("COMING SOON", _C.S / 2, 110, 1.3, _C.tt, 1),
      _C.drawPixelText("BALLS DROPPED", _C.S / 2, 134, 1.3, _C.tt, 1),
      _C.drawPixelText("COMING SOON", _C.S / 2, 148, 1.3, _C.tt, 1),
      _C.drawPixelText("COLLECTED " + _C.up() + " / " + _C.Ka.length, _C.S / 2, 180, 1.5, _C.tt, 1),
      (_C.uiHitboxes.dataRows = []),
      _C.yp().forEach((e, n) => {
        const l = 202 + n * 30,
          o = 14,
          i = 260,
          c = 26,
          s = e.id !== "holo" && e.prog.n === e.prog.total;
        ((_C.ctx2d.fillStyle = "rgba(255,255,255,0.05)"), _C.ctx2d.fillRect(o, l, i, c));
        const f = e.name.toUpperCase().replace(/&/g, "AND"),
          u = e.id === "holo" ? String(e.prog.n) : e.prog.n + " / " + e.prog.total,
          d = 1.3;
        (_C.an(f, o + 8, l + 9, f.length > 20 ? 1.1 : d, _C.tt, 1),
          _C.an(u, o + i - 8 - _C.wt(u, _C.Tc(d)), l + 9, d, s ? _C.i0 : _C.tt, 1),
          _C.uiHitboxes.dataRows.push({ id: e.id, n: e.prog.n, total: e.prog.total, x: o, y: l, w: i, h: c }));
      }));
  }

function drawPcOtherMenu() {
    _C.M1("OTHER");
    const t = [
      ["how", "HOW TO PLAY"],
      ["set", "SETTINGS"],
      ["dev", "DEV"],
      ["led", "DESIGNER"],
    ];
    ((_C.uiHitboxes.otherRows = []),
      t.forEach((e, n) => {
        const l = 90 + n * 52,
          o = 24,
          i = 240,
          c = 42;
        ((_C.ctx2d.fillStyle = "rgba(255,255,255,0.05)"),
          _C.ctx2d.fillRect(o, l, i, c),
          (_C.ctx2d.strokeStyle = _C.tt),
          _C.ctx2d.strokeRect(o + 0.5, l + 0.5, i - 1, c - 1),
          _C.drawPixelText(e[1], _C.S / 2, l + 16, 1.7, _C.tt, 1, "T", i - 12),
          _C.uiHitboxes.otherRows.push({ x: o, y: l, w: i, h: c, id: e[0], lab: e[1] }));
      }));
  }

_C.Nn = 0;

const Ek = { w: 1536, h: 2752 };
const pp = (288 * 2752) / (512 * 1536);
_C.Zc = { x: (288 - (512 * pp * 1536) / 2752) / 2, y: 0, w: (512 * pp * 1536) / 2752, h: 512 * pp };
const Pk = [
      [219, 387, 761, 793],
      [797, 387, 1352, 793],
      [219, 827, 761, 1243],
      [797, 827, 1352, 1243],
      [219, 1502, 761, 1914],
      [797, 1502, 1352, 1914],
      [219, 1946, 761, 2357],
      [797, 1946, 1352, 2357],
    ];

function Ks(t, e) {
    const n = _C.Zc.h / Ek.h;
    return { x: _C.Zc.x + t * n, y: _C.Zc.y + e * n };
  }

function Ok(t) {
    const e = Pk[t],
      n = _C.Ks(e[0], e[1]),
      l = _C.Ks(e[2], e[3]);
    return { x: n.x, y: n.y, w: l.x - n.x, h: l.y - n.y, i: t };
  }

function yp() {
    const t = _C.w1(),
      e = _C.x1.map((l) => ({
        id: l.id,
        name: l.name,
        list: l.cards.map((o) => {
          const c = _C.v122CardCounts(o);
          return { id: o, has: c.total > 0, n: c.n, h: c.h, total: c.total, holo: !1, src: _C.Kr(o) };
        }),
        prog: _C.uk(l),
      })),
      n = _C.Bg().map((l) => ({ id: l.id, has: !0, n: l.n, holo: !0, src: l.src }));
    return (e.push({ id: "holo", name: "HOLOS", list: n, prog: { n: n.reduce((l, o) => l + o.n, 0), total: 0 } }), e);
  }

function R2() {
    const t = [];
    for (const e of _C.yp()) {
      const n = Math.max(1, Math.ceil(e.list.length / 4));
      for (let l = 0; l < n; l++) t.push({ sec: e, p: l, n });
    }
    return t;
  }
})();
