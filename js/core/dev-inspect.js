// Dev test levels 21-42 runner, Holo Viewer, 3D Card Inspect & Tap Flipper
(function () {
  "use strict";
  const _C = (window._YDTB_CORE = window._YDTB_CORE || {});

  _C.v123L20Open = v123L20Open;
  _C.v123L20Play = v123L20Play;
  _C.v123L20Exit = v123L20Exit;
  _C.v123L20Draw = v123L20Draw;
  _C.v123L20Tap = v123L20Tap;
  _C.v122DPO = v122DPO;
  _C.v122DPODraw = v122DPODraw;
  _C.v122DPOTap = v122DPOTap;
  _C.hvOpen = hvOpen;
  _C.hvDraw = hvDraw;
  _C.hvTap = hvTap;
  _C.ciHoloPhase = ciHoloPhase;
  _C.ciOpenCard = ciOpenCard;
  _C.ciOpen = ciOpen;
  _C.ciDraw = ciDraw;
  _C.ciTap = ciTap;
  _C.tfStep = tfStep;
  _C.tfDraw = tfDraw;

_C.V123_L20 = window.YDTB_V123_L20 || [];

_C.v123L20Idx = -1;
let v123L20Snap = null;

function v123L20Open() {
    _C.K = null;
    _C.currentScreen = "devL20";
    _C.Ut = null;
    _C.ye = null;
    _C.Vl = null;
    (_C.R.menu = _C.R.menu || []).push("dev test levels 21-42 open");
  }

function v123L20Play(idx) {
    idx = ((idx % _C.V123_L20.length) + _C.V123_L20.length) % _C.V123_L20.length;
    if (_C.v123L20Idx < 0) {
      v123L20Snap = { run: _C.buildSaveSnapshot(), packBank: _C.ht, runHold: _C.b0, homePaused: _C.Oa };
    }
    const raw = _C.V123_L20[idx];
    const cfg = _C.Rf(_C.is(_C.eu + JSON.stringify(raw)));
    delete cfg.editor;
    cfg.lvl = raw.lv;
    cfg.name = "LV " + raw.lv + " " + raw.name;
    _C.v123L20Idx = idx;
    _C.kr = JSON.parse(JSON.stringify(cfg));
    _C.Se = !0;
    _C.Ue = !1;
    _C.te = null;
    _C.Xe = null;
    _C.currentScreen = null;
    _C.K = null;
    _C.Kl();
    _C.runBank = 0;
    _C.startLevel(raw.lv - 1);
    _C.kn = { txt: "TEST LV " + raw.lv + ": " + raw.name, f: _C.simFrame, t: performance.now() };
    (_C.R.menu = _C.R.menu || []).push("dev test level " + raw.lv);
  }

function v123L20Exit() {
    if (_C.v123L20Idx < 0) return !1;
    _C.kr = null;
    typeof _C.ue == "function" && _C.vl && _C.ue();
    const s = v123L20Snap;
    v123L20Snap = null;
    _C.v123L20Idx = -1;
    _C.Se = !1;
    _C.K = null;
    _C.gn = null;
    _C.Kl();
    if (s) {
      _C.B5(s.run);
      _C.ht = s.packBank;
      _C.scheduleEconomySave();
      _C.b0 = s.runHold;
      _C.Oa = s.homePaused;
    }
    try {
      _C.B = _C.getLevelConfig(_C.levelIndex, !1);
      _C.rebuildLevelPhysics();
    } catch {}
    _C.currentScreen = "devL20";
    _C.playSfxCue("tink", 0.5);
    (_C.R.menu = _C.R.menu || []).push("dev test level exit");
    return !0;
  }

function v123L20Draw() {
    _C.ctx2d.fillStyle = "rgb(6,8,12)";
    _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8);
    _C.drawPixelText("TEST LEVELS 21-42", _C.S / 2, 12, 2, _C.We, 1);
    _C.drawPixelText("DEV ONLY - DOES NOT SAVE", _C.S / 2, 32, 1.3, _C.jn, 1);
    _C.uiHitboxes.dl20Btns = [];
    const bw = 132,
      bh = 34,
      gx = 8,
      gy = 6,
      x0 = 8,
      y0 = 54;
    for (let i = 0; i < _C.V123_L20.length; i++) {
      const col = i % 2,
        row = (i / 2) | 0;
      const x = x0 + col * (bw + gx),
        y = y0 + row * (bh + gy);
      const lv = _C.V123_L20[i];
      const hasGamble = (lv.objs || []).some((o) => o.k === "slot" || o.k === "wheel");
      _C.ctx2d.fillStyle = "rgba(0,0,0,0.55)";
      _C.ctx2d.fillRect(x + 2, y + 3, bw, bh);
      _C.ctx2d.fillStyle = hasGamble ? "rgba(28,22,10,0.95)" : "rgba(16,18,24,0.92)";
      _C.ctx2d.fillRect(x, y, bw, bh);
      _C.ctx2d.fillStyle = hasGamble ? "rgb(236,190,90)" : "rgba(160,170,180,0.45)";
      _C.ctx2d.fillRect(x, y, bw, 1);
      _C.ctx2d.fillRect(x, y + bh - 1, bw, 1);
      _C.ctx2d.fillRect(x, y, 1, bh);
      _C.ctx2d.fillRect(x + bw - 1, y, 1, bh);
      _C.drawPixelText("LV " + lv.lv + "  $" + lv.debt, x + bw / 2, y + 7.5, 1.25, _C.We, 1, "S", bw - 10);
      _C.drawPixelText(lv.name, x + bw / 2, y + 21.5, 1.0, "rgb(200,208,216)", 1, "S", bw - 10);
      _C.uiHitboxes.dl20Btns.push({ x, y, w: bw, h: bh, i, lv: lv.lv });
    }
    _C.drawUiButton(_C.S / 2 - 70, 464, 140, 30, "BACK", "dl20Back", !0);
  }

function v123L20Tap(t, e) {
    for (const b of _C.uiHitboxes.dl20Btns || []) {
      if (e(b, 1)) {
        _C.playSfxCue("tink", 0.55);
        _C.v123L20Play(b.i);
        return !0;
      }
    }
    if (e(_C.uiHitboxes.dl20Back, 2)) {
      _C.currentScreen = "main";
      _C.K = { kind: "devmenu", f: _C.simFrame };
      _C.playSfxCue("tink", 0.5);
      (_C.R.menu = _C.R.menu || []).push("dev test levels 21-42 back");
      return !0;
    }
    return !1;
  }

let v122DPOC = null;

function v122DPOMk() {
    const pick = (r, h) => {
      const c = _C.Ka.find((o) => o.r === r) || _C.Ka[0];
      return {
        id: c.id,
        name: c.name,
        r: r,
        album: c.album,
        flavor: c.flavor,
        holo: !!h,
        seed: 1,
        face: 0,
        flip: 0,
        lab: r === 0 && !h ? "COMMON" : r === 1 && !h ? "RARE" : h && r < 2 ? "HOLO" : r === 2 ? "EPIC" : "LEGENDARY",
      };
    };
    return [pick(0, 0), pick(1, 0), pick(1, 1), pick(2, 0), pick(3, 0)];
  }

function v122DPO() {
    ((_C.K = null),
      (_C.currentScreen = "devPO"),
      (_C.Ut = null),
      (_C.ye = null),
      (_C.Vl = null),
      (v122DPOC = v122DPOMk()),
      (_C.R.menu = _C.R.menu || []).push("dev pack opening test"));
  }

function v122DPODraw() {
    const n = performance.now();
    v122DPOC || (v122DPOC = v122DPOMk());
    ((_C.ctx2d.fillStyle = "rgb(6,8,12)"), _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8));
    (_C.drawPixelText("PACK OPENING TEST", _C.S / 2, 14, 2, _C.We, 1),
      _C.drawPixelText("TEST ONLY - DOES NOT SAVE", _C.S / 2, 34, 1.5, _C.jn, 1),
      _C.drawPixelText("TAP A CARD TO HEAR ITS FLIP SOUND", _C.S / 2, 56, 1.2, _C.he, 1, "S"));
    _C.Vl = { groups: [v122DPOC] };
    const cw = 48,
      ch = 72,
      g = 6,
      x0 = _C.S / 2 - (5 * cw + 4 * g) / 2,
      y0 = 76;
    _C.uiHitboxes.dpoCards = [];
    v122DPOC.forEach((z, q) => {
      _C.v122RevealCue(z, n);
      let rt = -1;
      z.face &&
        ((rt = (z.flipAt != null ? Math.min(1, (n - z.flipAt) / 280) : 1) * 2 - 1), rt < 0 && (rt = rt || -0.06));
      const cx = x0 + q * (cw + g) + cw / 2;
      _C.T2(cx, y0 + ch / 2, cw, ch, z, rt, z.face && (z.r >= 2 || z.holo));
      _C.drawPixelText(z.lab, cx, y0 + ch + 8, 1, z.holo ? "rgb(255,230,140)" : _C.v2[_C.Gs[z.r]], 1, "S", cw + g - 2);
      _C.uiHitboxes.dpoCards.push({ x: cx - cw / 2, y: y0, w: cw, h: ch, i: q });
    });
    _C.Vl = null;
    _C.drawPixelText("TAP AGAIN TO FLIP IT BACK OVER", _C.S / 2, y0 + ch + 24, 1.2, _C.he, 1, "S");
    _C.drawUiButton(24, 214, 240, 30, "RESET CARDS", "dpoReset", !1);
    (_C.drawPixelText("PACK OPENING SOUND", _C.S / 2, 270, 1.5, _C.We, 1),
      _C.drawUiButton(24, 288, 240, 32, "TEST PACK OPEN", "dpoOpen1", !0),
      _C.drawUiButton(24, 330, 240, 32, "TEST 2-PACK", "dpoOpen2", !0),
      _C.drawPixelText("RUNS THE REAL PACK OPENING", _C.S / 2, 372, 1.2, _C.he, 1, "S"),
      _C.drawPixelText("NO PACKS OR COINS ARE USED", _C.S / 2, 386, 1.2, _C.he, 1, "S"),
      _C.drawUiButton(24, 402, 240, 28, "HOLO: " + _C.V122HM[_C.v122hm], "dpoHolo", !1),
      _C.drawUiButton(_C.S / 2 - 70, 444, 140, 28, "BACK", "dpoBack", !0));
  }

function v122DPOTap(t, e) {
    v122DPOC || (v122DPOC = v122DPOMk());
    for (const c of _C.uiHitboxes.dpoCards || [])
      if (e(c, 2)) {
        const z = v122DPOC[c.i];
        if (z.face) {
          ((z.face = 0), (z.flipAt = null), (z.v122cued = !1), _C.v122CardTink(0.3));
          return;
        }
        _C.Vl = { groups: [v122DPOC] };
        try {
          _C.eA(0, c.i);
        } finally {
          _C.Vl = null;
        }
        return;
      }
    if (e(_C.uiHitboxes.dpoReset, 0)) {
      ((v122DPOC = v122DPOMk()), _C.playSfxCue("tink", 0.4));
      return;
    }
    if (e(_C.uiHitboxes.dpoOpen1, 0)) {
      v122DPORun(1);
      return;
    }
    if (e(_C.uiHitboxes.dpoOpen2, 0)) {
      v122DPORun(2);
      return;
    }
    if (e(_C.uiHitboxes.dpoHolo, 0)) {
      ((_C.v122hm = (_C.v122hm + 1) % _C.V122HM.length), _C.playSfxCue("tink", 0.4));
      return;
    }
    if (e(_C.uiHitboxes.dpoBack, 0)) {
      ((_C.Vl = null), (_C.Ut = null), (_C.currentScreen = "main"), (_C.en = "btn"), _C.s0(), (_C.en = null));
      return;
    }
  }

function v122DPORun(n) {
    _C.Hy("devPO");
    const t = _C.Vl;
    ((t.devTest = !0), (t.sel = n), (t.inAt = null), (t.groups = []), (t.queue = n), (t.total = n), (t.done = 0), _C.x4());
  }

const HV_LIST = [0, 1, 2, 3, 4, 5],
    HV_NAMES = ["CLASSIC", "COSMOS", "CRACKED ICE", "SUNBURST", "DIAGONAL", "CLASSIC + COSMOS"];

_C.hvMode = 0;
let hvIdx = 0;
let hvCard = null;
let hvNoHolo = false;

function hvOpen() {
    ((_C.K = null),
      (_C.currentScreen = "hvView"),
      (_C.Ut = null),
      (_C.ye = null),
      (_C.Vl = null),
      (_C.hvMode = 0),
      (hvIdx = 0),
      (hvNoHolo = false),
      (_C.R.menu = _C.R.menu || []).push("dev holo viewer"));
  }

function hvDraw() {
    ((_C.ctx2d.fillStyle = "rgb(6,8,12)"), _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8));
    _C.drawPixelText("HOLO VIEWER", _C.S / 2, 12, 2, _C.We, 1);
    const c = _C.Ka.find((o) => o.id === 47) || _C.Ka[0];
    hvCard = { id: c.id, name: c.name, r: c.r, album: c.album, flavor: c.flavor, holo: !hvNoHolo, seed: 1, face: 1 };
    const cw = 248,
      ch = 372,
      cx = _C.S / 2,
      cy = 36 + ch / 2;
    _C.T2(cx, cy, cw, ch, hvCard, 1, false);
    _C.uiHitboxes.hvCardBox = { x: cx - cw / 2, y: cy - ch / 2, w: cw, h: ch };
    _C.drawPixelText("#" + String(c.id).padStart(3, "0") + " " + c.name, _C.S / 2, 416, 1.2, _C.he, 1, "S");
    _C.drawPixelText("HOLO: " + HV_NAMES[hvIdx], _C.S / 2, 428, 1.5, "rgb(255,230,140)", 1, "S");
    hvBtn(24, 442, 240, 30, "NEXT HOLO EFFECT", "hvNext", !0, 0, 2.4);
    hvBtn(_C.S / 2 - 70, 478, 140, 28, "BACK", "hvBack", !1, 0.8, 1);
  }

function hvBtn(t, e, n, l, o, i, c, dx, dy) {
    ((_C.ctx2d.fillStyle = "rgba(0,0,0,0.55)"),
      _C.ctx2d.fillRect(t + 2, e + 3, n, l),
      (_C.ctx2d.fillStyle = c ? "rgba(28,22,10,0.95)" : "rgba(16,18,24,0.92)"),
      _C.ctx2d.fillRect(t, e, n, l),
      (_C.ctx2d.fillStyle = c ? "rgb(236,190,90)" : "rgba(160,170,180,0.45)"),
      _C.ctx2d.fillRect(t, e, n, 1),
      _C.ctx2d.fillRect(t, e + l - 1, n, 1),
      _C.ctx2d.fillRect(t, e, 1, l),
      _C.ctx2d.fillRect(t + n - 1, e, 1, l),
      _C.drawPixelText(
        o,
        t + n / 2 + dx,
        e + l / 2 - 6 + dy,
        o.length > 14 ? 1.5 : 2,
        c ? _C.tt : "rgb(200,208,216)",
        1,
        o.length > 12 ? "S" : "T",
        n - 8,
      ),
      (_C.uiHitboxes[i] = { x: t, y: e, w: n, h: l, lab: o }));
  }

function hvTap(t, e) {
    if (e(_C.uiHitboxes.hvNext, 0)) {
      hvIdx = (hvIdx + 1) % HV_LIST.length;
      _C.hvMode = HV_LIST[hvIdx];
      hvNoHolo = false;
      _C.playSfxCue("tink", 0.4);
      return;
    }
    if (e(_C.uiHitboxes.hvBack, 0)) {
      ((_C.currentScreen = "main"), (_C.K = { kind: "devmenu", f: _C.simFrame }), (_C.Ut = null), (_C.en = "btn"), _C.s0(), (_C.en = null));
      return;
    }
  }

const V125_FRONT_MASK = new Image();

V125_FRONT_MASK.src = "./assets/img_210_src.webp";

const V125_FRONT_RIM = new Image();

V125_FRONT_RIM.src = "./assets/img_211_src.webp";

function v125FrontCorners(o, OW, OH) {
    if (!(
      V125_FRONT_MASK.complete &&
      V125_FRONT_MASK.naturalWidth &&
      V125_FRONT_RIM.complete &&
      V125_FRONT_RIM.naturalWidth
    ))
      return;
    o.save();
    o.setTransform(1, 0, 0, 1, 0, 0);
    o.globalCompositeOperation = "source-over";
    o.imageSmoothingEnabled = true;
    o.imageSmoothingQuality = "high";
    o.drawImage(V125_FRONT_RIM, 0, 0, V125_FRONT_RIM.naturalWidth, V125_FRONT_RIM.naturalHeight, 0, 0, OW, OH);
    o.globalCompositeOperation = "destination-in";
    o.drawImage(V125_FRONT_MASK, 0, 0, V125_FRONT_MASK.naturalWidth, V125_FRONT_MASK.naturalHeight, 0, 0, OW, OH);
    o.restore();
    o.globalCompositeOperation = "source-over";
  }

const V125_INSPECT_BACK = new Image();

V125_INSPECT_BACK.src = ASSETS.cardBack;

_C.ciYaw = 0;
_C.ciPitch = 0;
_C.ciDrag = null;
_C.ciOff = null;
let ciCardId = 47;
let ciCardHolo = null;
let ciReturn = null;
let ciAlbumAuthorized = false;

function ciHoloPhase() {
    return 3.0 + _C.ciYaw * 1.15 + _C.ciPitch * 0.8;
  }

function ciOpenCard(id, holo, ret) {
    // 360-degree card inspection is exclusively for owned cards opened from the album
    if ((_C.currentScreen !== "albums" && _C.currentScreen !== "albumView") || !ret || ret.from !== "albums") return !1;
    if (id == null) return !1;
    const cc = typeof _C.v122CardCounts === "function" ? _C.v122CardCounts(id) : null;
    if (!cc || cc.total <= 0) return !1;
    if (holo === !0 && cc.h <= 0) return !1;
    ciCardId = id;
    ciCardHolo = holo == null ? null : !!holo;
    ciReturn = ret;
    ciAlbumAuthorized = !0;
    if (typeof _C.closeCardZoom === "function") _C.closeCardZoom("screenChange", !0);
    ((_C.K = null), (_C.currentScreen = "ciView"), (_C.Ut = null), (_C.ye = null), (_C.Vl = null), (_C.ciYaw = 0), (_C.ciPitch = 0), (_C.ciDrag = null));
    try {
      _C.playSfxCue("tink", 0.45);
    } catch (_) {}
    (_C.R.menu = _C.R.menu || []).push("card inspect:" + ciCardId);
    return !0;
  }

function ciOpen() {
    const c = (_C.Kr && _C.Kr(47)) || { id: 47 };
    if (typeof _C.openCardZoom === "function") _C.openCardZoom({ ...c, id: 47, face: 1 }, { source: "devmenu" });
    (_C.R.menu = _C.R.menu || []).push("dev card inspect");
  }


/* ===== cp35: card inspect optimization (idle frame cache, WebGL2 warp, static layer cache) ===== */
const CP35 = {
    gl: null, glCv: null, prog: null, tex: null, vbo: null, ibo: null, lost: false, failed: false,
    texSrc: null, texVer: -1, flatVer: 0,
    layers: {}, layerOwner: null,
    frames: {}, stats: { draws: 0, skips: 0, gl: 0, c2d: 0, flatBuilds: 0 },
    force2d: false,
  };
  function cp35ImgState(im) {
    if (!im) return "0";
    return (im.complete ? "1" : "0") + (im.naturalWidth || im.width || 0) + "x" + (im.naturalHeight || im.height || 0) + (im.src || "");
  }
  function cp35Fonts() {
    try { return document.fonts ? document.fonts.status + document.fonts.size : ""; } catch (_) { return ""; }
  }
  /* static layers: base art (+holo border) for the front, card back for the back */
  function cp35Layer(key, paint) {
    let L = CP35.layers[key];
    if (L) return L;
    const cv = document.createElement("canvas");
    cv.width = 496; cv.height = 744;
    paint(cv.getContext("2d"));
    CP35.layers[key] = cv;
    return cv;
  }
  function cp35ReleaseLayers() { CP35.layers = {}; CP35.layerOwner = null; }
  _C.cp35ReleaseLayers = cp35ReleaseLayers;

  function cp35InitGL() {
    if (CP35.gl || CP35.failed) return CP35.gl;
    try {
      const cv = document.createElement("canvas");
      const gl = cv.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: true, depth: false, stencil: false });
      if (!gl) { CP35.failed = true; return null; }
      const vs = "#version 300 es\nin vec2 aPos; in vec2 aUV; uniform vec2 uSize; out vec2 vUV; void main(){ vec2 c = vec2(aPos.x / uSize.x * 2.0 - 1.0, 1.0 - aPos.y / uSize.y * 2.0); gl_Position = vec4(c, 0.0, 1.0); vUV = aUV; }";
      const fs = "#version 300 es\nprecision highp float; in vec2 vUV; uniform sampler2D uTex; out vec4 o; void main(){ vec4 t = texture(uTex, vUV); o = vec4(t.rgb * t.a, t.a); }";
      const mk = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error("cp35 shader"); return s; };
      const pr = gl.createProgram();
      gl.attachShader(pr, mk(gl.VERTEX_SHADER, vs));
      gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, fs));
      gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error("cp35 link");
      const N = 10, idx = [];
      for (let gy = 0; gy < N; gy++) for (let gx = 0; gx < N; gx++) {
        const a = gy * (N + 1) + gx, b = a + 1, c = a + N + 1, d = c + 1;
        idx.push(a, b, d, a, d, c);
      }
      const ibo = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      cv.addEventListener("webglcontextlost", (e) => { e.preventDefault(); CP35.lost = true; });
      cv.addEventListener("webglcontextrestored", () => { CP35.gl = null; CP35.lost = false; CP35.texSrc = null; });
      Object.assign(CP35, { gl, glCv: cv, prog: pr, tex, ibo, vbo: gl.createBuffer(),
        aPos: gl.getAttribLocation(pr, "aPos"), aUV: gl.getAttribLocation(pr, "aUV"),
        uSize: gl.getUniformLocation(pr, "uSize"), uTex: gl.getUniformLocation(pr, "uTex") });
      return gl;
    } catch (e) { CP35.failed = true; CP35.gl = null; return null; }
  }

  /* Warp _C.ciOff onto the main canvas. P maps card-local logical coords to logical screen coords.
     Uses the same 10x10 grid as the Canvas2D path; each GL triangle is affine, like the 2D triangles. */
  function cp35WarpGL(P, cw, ch, devScale) {
    if (CP35.force2d || window.YDTB_CI_FORCE_CANVAS2D) return false;
    const gl = cp35InitGL();
    if (!gl || CP35.lost || gl.isContextLost()) return false;
    try {
      const W = _C.It.width, H = _C.It.height;
      const cv = CP35.glCv;
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      const N = 10, OW = 496, OH = 744, verts = new Float32Array((N + 1) * (N + 1) * 4);
      let k = 0;
      for (let gy = 0; gy <= N; gy++) for (let gx = 0; gx <= N; gx++) {
        const u = gx / N, v = gy / N;
        const p = P(-cw / 2 + u * cw, -ch / 2 + v * ch);
        verts[k++] = p.x; verts[k++] = p.y; verts[k++] = u; verts[k++] = v;
      }
      gl.viewport(0, 0, W, H);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(CP35.prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, CP35.vbo);
      gl.bufferData(gl.ARRAY_BUFFER, verts, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(CP35.aPos);
      gl.vertexAttribPointer(CP35.aPos, 2, gl.FLOAT, false, 16, 0);
      gl.enableVertexAttribArray(CP35.aUV);
      gl.vertexAttribPointer(CP35.aUV, 2, gl.FLOAT, false, 16, 8);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, CP35.ibo);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, CP35.tex);
      if (CP35.texSrc !== _C.ciOff || CP35.texVer !== CP35.flatVer) {
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, _C.ciOff);
        CP35.texSrc = _C.ciOff; CP35.texVer = CP35.flatVer;
      }
      gl.uniform1i(CP35.uTex, 0);
      gl.uniform2f(CP35.uSize, _C.S, _C.X);
      gl.drawElements(gl.TRIANGLES, N * N * 6, gl.UNSIGNED_SHORT, 0);
      const g = _C.ctx2d;
      g.save();
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.drawImage(cv, 0, 0);
      g.restore();
      CP35.stats.gl++;
      return true;
    } catch (e) { return false; }
  }

  function cp35Warp2D(tri, P, cw, ch, OW, OH) {
    const N = 10;
    for (let gy = 0; gy < N; gy++)
      for (let gx = 0; gx < N; gx++) {
        const u0 = gx / N, u1 = (gx + 1) / N, v0 = gy / N, v1 = (gy + 1) / N;
        const a0 = { x: u0 * OW, y: v0 * OH }, a1 = { x: u1 * OW, y: v0 * OH }, a2 = { x: u1 * OW, y: v1 * OH }, a3 = { x: u0 * OW, y: v1 * OH };
        const b0 = P(-cw / 2 + u0 * cw, -ch / 2 + v0 * ch), b1 = P(-cw / 2 + u1 * cw, -ch / 2 + v0 * ch), b2 = P(-cw / 2 + u1 * cw, -ch / 2 + v1 * ch), b3 = P(-cw / 2 + u0 * cw, -ch / 2 + v1 * ch);
        tri(a0, a1, a2, b0, b1, b2);
        tri(a0, a2, a3, b0, b2, b3);
      }
    CP35.stats.c2d++;
  }
  _C.cp35Warp = function (tri, P, cw, ch, OW, OH) {
    if (!cp35WarpGL(P, cw, ch)) cp35Warp2D(tri, P, cw, ch, OW, OH);
  };
  _C.cp35Layer = cp35Layer;
  _C.cp35FlatChanged = function () { CP35.flatVer++; };

  /* idle frame cache */
  function cp35OverlayBusy() { return !!(_C.K || _C.ee || _C.Ut || _C.He); }
  _C.cp35IdleCheck = function (owner, key) {
    const F = CP35.frames[owner];
    if (F && F.valid && F.key === key && !cp35OverlayBusy() && F.canvas === _C.It && F.w === _C.It.width && F.h === _C.It.height && F.screen === _C.currentScreen) {
      CP35.stats.skips++;
      _C.uiHitboxes = F.hits;
      return F;
    }
    return null;
  };
  _C.cp35FrameDone = function (owner, key) {
    CP35.stats.draws++;
    let F = CP35.frames[owner];
    if (!F) F = CP35.frames[owner] = { cv: document.createElement("canvas") };
    if (F.cv.width !== _C.It.width || F.cv.height !== _C.It.height) { F.cv.width = _C.It.width; F.cv.height = _C.It.height; }
    const g = F.cv.getContext("2d");
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "copy";
    g.drawImage(_C.It, 0, 0);
    g.globalCompositeOperation = "source-over";
    F.valid = !cp35OverlayBusy();
    F.key = key; F.canvas = _C.It; F.w = _C.It.width; F.h = _C.It.height; F.screen = _C.currentScreen;
    F.hits = _C.uiHitboxes;
  };
  _C.cp35Blit = function (F) {
    const g = _C.ctx2d;
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "copy";
    g.drawImage(F.cv, 0, 0);
    g.restore();
  };
  _C.cp35Invalidate = function () { for (const k in CP35.frames) CP35.frames[k].valid = false; };
  /* called by renderMenuFrame: true when ciView is idle and the canvas still holds the cached frame.
     Also releases the static layer caches once the album inspector is left. */
  let cp35WasCi = false;
  _C.cp35CiIdleSkip = function () {
    const isCi = _C.currentScreen === "ciView";
    if (!isCi) {
      if (cp35WasCi) { cp35WasCi = false; cp35ReleaseLayers(); if (CP35.frames.ci) CP35.frames.ci.valid = false; }
      return false;
    }
    cp35WasCi = true;
    const F = CP35.frames.ci;
    if (!F || !F.valid || cp35OverlayBusy() || F.canvas !== _C.It || F.w !== _C.It.width || F.h !== _C.It.height || F.screen !== "ciView") return false;
    if (!cp35CiKeyFn || F.key !== cp35CiKeyFn()) return false;
    CP35.stats.skips++;
    return F;
  };
  let cp35CiKeyFn = null;
  function cp35CiKey() { return cp35CiKeyFn ? cp35CiKeyFn() : null; }
  _C.cp35SetCiKeyFn = (f) => { cp35CiKeyFn = f; };
  _C.cp35Stats = CP35.stats;
  _C.cp35SetForce2D = (v) => { CP35.force2d = !!v; CP35.cp35 = CP35; _C.cp35Invalidate(); };
  _C.cp35ImgState = cp35ImgState;
  _C.cp35Fonts = cp35Fonts;
  _C.cp35State = CP35;

function cp35CiKey() {
    const c = _C.Ka.find((o) => o.id === ciCardId) || _C.Ka[0];
    const isHolo = ciCardHolo != null ? !!ciCardHolo : ((_C.v122CardCounts(c.id) || {}).h || 0) > 0;
    const img = c ? _C.g1(c.id) : null;
    const hb = typeof _C.V122HB !== "undefined" ? _C.V122HB : null;
    const back = _C.j && _C.j.cardBack;
    return [
      ciCardId, c && c.id, isHolo ? 1 : 0, _C.ciYaw, _C.ciPitch,
      _C.cp35ImgState(img), _C.cp35ImgState(hb), _C.cp35ImgState(back),
      c && c.name, c && (c.r || c.rarity), c && c.val, c && c.worth,
      _C.It.width, _C.It.height, _C.S, _C.X, _C.cp35Fonts(),
      _C.cp35State.force2d || window.YDTB_CI_FORCE_CANVAS2D ? 1 : 0,
    ].join("|");
  }
  _C.cp35SetCiKeyFn(cp35CiKey);

  function ciDraw() {
    if (!ciAlbumAuthorized) {
      _C.currentScreen = "main";
      return;
    }
    const cp35Key = cp35CiKey();
    const cp35Hit = _C.cp35IdleCheck("ci", cp35Key);
    if (cp35Hit) {
      /* something redrew the background while idle - restore the cached finished frame */
      _C.cp35Blit(cp35Hit);
      return;
    }
    ((_C.ctx2d.fillStyle = "rgb(6,8,12)"), _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8));
    _C.drawPixelText("CARD INSPECT", _C.S / 2, 12, 2, _C.We, 1);
    const c = _C.Ka.find((o) => o.id === ciCardId) || _C.Ka[0];
    const isHolo = ciCardHolo != null ? !!ciCardHolo : ((_C.v122CardCounts(c.id) || {}).h || 0) > 0;
    const cw = 220,
      ch = 330,
      cx = _C.S / 2,
      cy = 44 + ch / 2;
    const OW = 496,
      OH = 744;
    if (!_C.ciOff) {
      _C.ciOff = document.createElement("canvas");
      _C.ciOff.width = OW;
      _C.ciOff.height = OH;
    }
    const o = _C.ciOff.getContext("2d");
    const front = Math.cos(_C.ciYaw) * Math.cos(_C.ciPitch) >= 0;
    /* cp35: static layers (front art + holo border, mirrored back) cached while this card is open */
    const cp35Owner = "ci:" + ciCardId;
    if (_C.cp35State.layerOwner !== cp35Owner) { _C.cp35ReleaseLayers(); _C.cp35State.layerOwner = cp35Owner; }
    let base;
    if (front) {
      const img = _C.g1(c.id);
      const hb = typeof _C.V122HB !== "undefined" ? _C.V122HB : null;
      const lk = "front|" + _C.cp35ImgState(img) + "|" + (isHolo ? 1 : 0) + "|" + _C.cp35ImgState(hb);
      base = _C.cp35Layer(lk, (g) => {
        g.translate(OW / 2, OH / 2);
        g.imageSmoothingEnabled = true;
        g.imageSmoothingQuality = "high";
        if (img && img.complete && img.naturalWidth) {
          g.drawImage(img, 0, 0, img.width, img.height, -OW / 2, -OH / 2, OW, OH);
          if (isHolo && hb && hb.complete && hb.naturalWidth)
            g.drawImage(hb, 0, 0, hb.width, hb.height, -OW / 2, -OH / 2, OW, OH);
        } else {
          ((g.fillStyle = "rgb(8,13,27)"), g.fillRect(-OW / 2, -OH / 2, OW, OH));
        }
      });
    } else {
      const b = _C.j.cardBack;
      const lk = "back|" + _C.cp35ImgState(b);
      base = _C.cp35Layer(lk, (g) => {
        g.translate(OW / 2, OH / 2);
        g.scale(-1, 1);
        if (b && b.width) {
          g.imageSmoothingEnabled = true;
          g.imageSmoothingQuality = "high";
          g.drawImage(b, 0, 0, b.width, b.height, -OW / 2, -OH / 2, OW, OH);
        } else {
          ((g.fillStyle = "rgb(40,16,22)"), g.fillRect(-OW / 2, -OH / 2, OW, OH));
        }
      });
    }
    o.setTransform(1, 0, 0, 1, 0, 0);
    o.globalCompositeOperation = "source-over";
    o.clearRect(0, 0, OW, OH);
    o.drawImage(base, 0, 0);
    if (front) {
      o.save();
      o.translate(OW / 2, OH / 2);
      _C.drawCardHoloOverlay(OW, OH, o); /* v125shared: fronts are cleaned once in the shared pool Ag */
      o.restore();
    }
    _C.cp35FlatChanged();
    _C.cp35Stats.flatBuilds++;
    /* project the 4 card corners: yaw around vertical axis, pitch around horizontal axis, simple perspective */
    const cy_ = Math.cos(_C.ciYaw),
      sy_ = Math.sin(_C.ciYaw),
      cp = Math.cos(_C.ciPitch),
      sp = Math.sin(_C.ciPitch),
      F = 900;
    const P = (x, y) => {
      const x1 = x * cy_,
        z1 = -x * sy_;
      const y2 = y * cp - z1 * sp,
        z2 = y * sp + z1 * cy_;
      const k = F / (F + z2);
      return { x: cx + x1 * k, y: cy + y2 * k };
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
      /* expand clip slightly from centroid to hide seams */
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
    _C.cp35Warp(tri, P, cw, ch, OW, OH);
    _C.uiHitboxes.ciCardBox = { x: cx - cw / 2, y: cy - ch / 2, w: cw, h: ch };
    const deg = (r) => Math.round(((((r * 180) / Math.PI) % 360) + 360) % 360);
    _C.drawPixelText(
      "#" + String(c.id).padStart(3, "0") + " " + String(c.name || "").toUpperCase() + (front ? "  FRONT" : "  BACK"),
      _C.S / 2,
      412,
      1.2,
      _C.he,
      1,
      "S",
    );
    const _rar = (c.r || c.rarity || "").toString().toUpperCase();
    const _val = typeof c.val === "number" ? c.val : typeof c.worth === "number" ? c.worth : null;
    const _metaTxt = (isHolo ? "HOLO  " : "") + (_rar ? _rar : "CARD") + (_val != null ? "  WORTH " + _val : "");
    _C.drawPixelText(_metaTxt, _C.S / 2, 428, 1.35, "rgb(245,204,96)", 1, "S");
    _C.drawPixelText("DRAG THE CARD TO TURN IT", _C.S / 2, 446, 1.2, _C.he, 1, "S");
    hvBtn(_C.S / 2 - 70, 474, 140, 28, "BACK", "ciBack", !1, 0.8, 1);
    _C.uiHitboxes.ciBack = _C.uiHitboxes.ciBack || null;
    _C.cp35FrameDone("ci", cp35Key);
  }

function ciTap(t, e) {
    if (e(_C.uiHitboxes.ciBack, 0)) {
      ciAlbumAuthorized = !1;
      if (ciReturn && ciReturn.from === "albums") {
        _C.Nn = ciReturn.page | 0;
        ((_C.currentScreen = "albums"), (_C.K = null), (_C.Ut = null), (ciReturn = null), (_C.en = "btn"), _C.playSfxCue("tink", 0.45), (_C.en = null));
        return;
      }
      ((_C.currentScreen = "main"), (_C.K = { kind: "devmenu", f: _C.simFrame }), (_C.Ut = null), (_C.en = "btn"), _C.s0(), (_C.en = null));
      return;
    }
  }

(function () {
    const dn = (ev) => {
      if (_C.currentScreen !== "ciView") return;
      const p = _C.lc(ev);
      _C.ciDrag = { id: ev.pointerId, x: p.x, y: p.y };
    };
    const mv = (ev) => {
      if (!_C.ciDrag || _C.ciDrag.id !== ev.pointerId || _C.currentScreen !== "ciView") return;
      const p = _C.lc(ev);
      _C.ciYaw += (p.x - _C.ciDrag.x) * 0.012;
      _C.ciPitch = Math.max(-1.15, Math.min(1.15, _C.ciPitch + (p.y - _C.ciDrag.y) * 0.009));
      _C.ciDrag.x = p.x;
      _C.ciDrag.y = p.y;
      ev.preventDefault();
    };
    const up = (ev) => {
      if (_C.ciDrag && _C.ciDrag.id === ev.pointerId) _C.ciDrag = null;
    };
    addEventListener("pointerdown", dn, true);
    addEventListener("pointermove", mv, true);
    addEventListener("pointerup", up, true);
    addEventListener("pointercancel", up, true);
  })();

try {
    (function _ciWait(n) {
      if (window.GAME) {
        try {
          window.GAME.cardInspect = {
            state: () => ({
              L: _C.currentScreen,
              cardId: ciCardId,
              holo: ciCardHolo,
              returnTo: ciReturn,
              yaw: _C.ciYaw,
              pitch: _C.ciPitch,
              front: Math.cos(_C.ciYaw) * Math.cos(_C.ciPitch) >= 0,
              phase: _C.ciHoloPhase(),
              box: _C.uiHitboxes.ciCardBox,
              back: _C.uiHitboxes.ciBack,
            }),
            open: _C.ciOpen,
            openCard: _C.ciOpenCard,
            setRot: (y, p) => {
              _C.ciYaw = y;
              _C.ciPitch = p;
            },
          };
        } catch (e) {
          console.error("ci init", e);
        }
      } else if (n > 0) setTimeout(() => _ciWait(n - 1), 100);
    })(100);
  } catch (e) {}

const TF_FLIP_SRC = "./assets/img_212_TF_FLIP_SRC.webp";

const TF_SPIKE_SRC = "./assets/img_213_TF_SPIKE_SRC.webp";

const TF_IMG = { flip: null, spike: null, ledge: null };

(function () {
    const f = new Image();
    f.onload = () => {
      TF_IMG.flip = f;
    };
    f.src = TF_FLIP_SRC;
    const s = new Image();
    s.onload = () => {
      TF_IMG.spike = s;
    };
    s.src = TF_SPIKE_SRC;
  })();

const TF_LV = {
    fmt: "ydtb-level",
    v: 1,
    name: "TAP FLIPPER",
    lv: 1,
    len: 1,
    balls: 20,
    bank: 0,
    debt: 99999,
    weight: 1,
    res: 0,
    grid: 8,
    waterH: null,
    wind: null,
    wzone: null,
    panes: [],
    cups: [{ kind: "bowl", w: 72, d: 30, t: 5, pal: 1, W: 4.5, S: 4.5, T: 5, value: 500, x: 258 }],
    bumpers: [],
    objs: [],
  };

function tfCfg() {
    const c = _C.Rf(_C.is(_C.eu + JSON.stringify(TF_LV)));
    delete c.editor;
    c.name = "TAP FLIPPER";
    c.tapFlipper = !0;
    c.balls = 20;
    return c;
  }

_C.Hn.push({ name: "TAP FLIPPER", lvl: 0, cfg: () => tfCfg() });

const TFPH = -4;

_C.TF = {
    REST: (22 * Math.PI) / 180,
    ACT: (-32 * Math.PI) / 180,
    UP: 0.11,
    CYCLE: 0.6,
    LEN: 62,
    TH: 8.5,
    PVX: 0.076,
    GAIN: 1.35,
    MINVY: 6,
    LANG: [30, 34, 64],
    SPD: [4.2, 4.6, 12],
    WALLH: 175,
    RISE: 46,
    WX: 10,
    F3DY: -8,
    ROLL: 0.055,
    F: [
      { px: 16, py: 305 },
      { px: 84, py: 345 },
      { px: 128, py: 336 + TFPH },
    ],
    SPIKE_X1: 206,
    LEDGE_X0: 210,
    log: [],
    snd: [],
    world: null,
    bodies: [],
    balls: new Map(),
    snap: null,
    active: false,
  };

for (const f of _C.TF.F) {
    f.t0 = -1e9;
    f.ang = _C.TF.REST;
    f.prev = _C.TF.REST;
    f.om = 0;
    f.taps = 0;
    f.flops = 0;
  }

const TF_U = _C.playSfxCue;

_C.playSfxCue = function (n, v) {
    try {
      if (tfActive()) _C.TF.snd.push({ cue: n, v: v, t: +performance.now().toFixed(1) });
    } catch (e) {}
    return TF_U.apply(this, arguments);
  };

function tfActive() {
    try {
      return !!(_C.B && _C.B.tapFlipper && !_C.currentScreen);
    } catch (e) {
      return false;
    }
  }

function tfAngle(f, now) {
    const e = (now - f.t0) / 1000;
    if (e < 0 || e >= _C.TF.CYCLE) return _C.TF.REST;
    if (e < _C.TF.UP) {
      const u = e / _C.TF.UP;
      return _C.TF.REST + (_C.TF.ACT - _C.TF.REST) * (1 - (1 - u) * (1 - u));
    }
    const u = (e - _C.TF.UP) / (_C.TF.CYCLE - _C.TF.UP);
    return _C.TF.ACT + (_C.TF.REST - _C.TF.ACT) * (u * u * (3 - 2 * u));
  }

function tfTap(i, src) {
    const f = _C.TF.F[i];
    if (!f) return false;
    const now = performance.now();
    const e = (now - f.t0) / 1000;
    f.taps++;
    if (e < _C.TF.CYCLE) {
      f.flops++;
      _C.TF.log.push({ ev: "flop", i: i + 1, since: +e.toFixed(3), src: src, t: +now.toFixed(1) });
      _C.playSfxCue("thunk", 0.25);
      return false;
    }
    f.t0 = now;
    _C.TF.log.push({ ev: "swing", i: i + 1, src: src, t: +now.toFixed(1) });
    _C.playSfxCue("thunk", 0.8);
    return true;
  }

function tfEnsureWorld() {
    if (_C.TF.world === _C.B && _C.TF.bodies.length) return;
    _C.TF.world = _C.B;
    _C.TF.bodies = [];
    _C.TF.balls = new Map();
    _C.TF.log.push({ ev: "level-start", t: +performance.now().toFixed(1) });
    try {
      if (!TF_IMG.ledge) {
        const t = _C.Oh(20, 2, false);
        TF_IMG.ledge = t;
      }
    } catch (e) {
      _C.TF.log.push({ ev: "ledge-tex-fail", err: String(e) });
    }
    const fl = _C.xt - 7;
    const add = (x0, x1, yTop) => {
      const b = _C.on.rectangle((x0 + x1) / 2, yTop + 15, x1 - x0, 30, {
        isStatic: true,
        friction: 0.3,
        restitution: 0.05,
        label: "tfledge",
      });
      _C.jt.add(_C.xe, b);
      _C.TF.bodies.push(b);
    };
    const LT = fl - _C.TF.RISE;
    add(_C.TF.LEDGE_X0 - 4, _C.S + 4, LT);
    _C.TF.cupDone = false;
    const wx = _C.TF.LEDGE_X0 - 2;
    const wTop = fl - _C.TF.WALLH;
    const w = _C.on.rectangle(wx, (wTop + _C.xt + 30) / 2, 5, _C.xt + 30 - wTop, {
      isStatic: true,
      friction: 0.2,
      restitution: 0.2,
      label: "tfwall",
    });
    _C.jt.add(_C.xe, w);
    _C.TF.bodies.push(w);
  }

function tfRaiseCup() {
    if (_C.TF.cupDone) return;
    const c = _C.boardCups.find((c) => c.bowl);
    if (!c || !c.body) return;
    const ci = _C.boardCups.indexOf(c);
    const g = _C.Ql[ci];
    const R = _C.TF.RISE;
    if (g) {
      g.y0 -= R;
    }
    for (const k of ["top", "lip", "mugy", "band"]) if (typeof c[k] === "number") c[k] -= R;
    try {
      _C.rebuildCupBody(ci);
    } catch (e) {
      _C.TF.log.push({ ev: "raise-fail", err: String(e) });
    }
    _C.TF.cupDone = true;
    _C.TF.log.push({
      ev: "cup-raised",
      rise: R,
      top: c.top,
      mugy: c.mugy,
      by: c.body ? +c.body.bounds.max.y.toFixed(1) : null,
      t: +performance.now().toFixed(1),
    });
  }

function tfStep() {
    if (!tfActive()) {
      _C.TF.active = false;
      return;
    }
    _C.TF.active = true;
    tfEnsureWorld();
    tfRaiseCup();
    const now = performance.now();
    for (const f of _C.TF.F) {
      f.prev = f.ang;
      f.ang = tfAngle(f, now);
      f.om = f.ang - f.prev;
      const ee = (now - f.t0) / 1000;
      f.skipUp = f.pe != null && f.pe < _C.TF.UP && ee >= _C.TF.UP && ee < _C.TF.CYCLE;
      f.pe = ee;
      if (ee < 0 || ee >= _C.TF.CYCLE) f.swTop = null;
      else if (!f.swTop) f.swTop = new Set();
    }
    const R0 = _C.Et;
    for (const b of _C.activeBalls) {
      if (!b || b.dissolved || b.isStatic) continue;
      const r = R0 * (b.sc || 1);
      const prev = _C.TF.balls.get(b.no) || { x: b.position.x, y: b.position.y };
      for (let i = 0; i < _C.TF.F.length; i++) {
        const f = _C.TF.F[i];
        const dx = Math.cos(f.ang),
          dy = Math.sin(f.ang);
        // sample motion to avoid tunneling
        let hit = null;
        for (let s = 0; s <= 3 && !hit; s++) {
          const k = s / 3;
          const bx = prev.x + (b.position.x - prev.x) * k,
            by = prev.y + (b.position.y - prev.y) * k;
          const rx = bx - f.px,
            ry = by - f.py;
          let t = rx * dx + ry * dy;
          const tc = Math.max(-_C.TF.TH * 0.45, Math.min(_C.TF.LEN, t));
          const cx = f.px + dx * tc,
            cy = f.py + dy * tc;
          const ox = bx - cx,
            oy = by - cy;
          const d = Math.hypot(ox, oy);
          if (d < r + _C.TF.TH / 2) {
            hit = { bx, by, cx, cy, ox, oy, d, tc, k };
          }
        }
        if (!hit) continue;
        let nx, ny;
        if (hit.d > 1e-4) {
          nx = hit.ox / hit.d;
          ny = hit.oy / hit.d;
        } else {
          nx = dy;
          ny = -dx;
        }
        if ((now - f.t0) / 1000 < _C.TF.CYCLE && ny < 0 && f.swTop) f.swTop.add(b.no);
        // push out along normal from closest point
        const pen = r + _C.TF.TH / 2 - hit.d + 0.05;
        let px = b.position.x + nx * pen,
          py = b.position.y + ny * pen;
        _C.ot.setPosition(b, { x: px, y: py });
        const v = b.velocity;
        const vn = v.x * nx + v.y * ny;
        // surface velocity at contact point (per frame)
        const rxp = hit.cx - f.px,
          ryp = hit.cy - f.py;
        const svx = f.om * -ryp,
          svy = f.om * rxp;
        const up = f.om < -0.004 || !!f.skipUp;
        if (up && (ny < 0.35 || (f.swTop && f.swTop.has(b.no)))) {
          const key = i + ":" + f.t0;
          if (b.tfBatKey === key) {
            /* already batted by this swing: keep it outside, no extra kick */
          } else {
            b.tfBatKey = key;
            const OM = 0.1428;
            const rr = Math.max(hit.tc, 14);
            const spd = _C.TF.SPD[i] * (0.8 + 0.2 * Math.min(1, Math.max(0, hit.tc) / _C.TF.LEN));
            const th = (_C.TF.LANG[i] * Math.PI) / 180;
            const lvx = Math.cos(th) * spd,
              lvy = -Math.sin(th) * spd;
            _C.ot.setVelocity(b, { x: lvx, y: lvy });
            _C.ot.setAngularVelocity(b, 0);
            b.tfBat = now;
            _C.TF.log.push({
              ev: "bat",
              i: i + 1,
              x: +px.toFixed(1),
              y: +py.toFixed(1),
              vin: [+v.x.toFixed(2), +v.y.toFixed(2)],
              vout: [+b.velocity.x.toFixed(2), +b.velocity.y.toFixed(2)],
              om: +f.om.toFixed(4),
              tc: +hit.tc.toFixed(1),
              t: +now.toFixed(1),
            });
            _C.playSfxCue("clink", 0.9);
          }
        } else if (vn < 0) {
          const e = 0.12;
          let nvx = v.x - (1 + e) * vn * nx,
            nvy = v.y - (1 + e) * vn * ny;
          const tx = -ny,
            ty = nx;
          const vt2 = nvx * tx + nvy * ty;
          const fr = 0.1;
          nvx -= tx * vt2 * fr;
          nvy -= ty * vt2 * fr;
          _C.ot.setVelocity(b, { x: nvx, y: nvy });
          if (!up) b.tfRoll = { f: f, t: now };
          if (vn < -1.2) {
            _C.TF.log.push({ ev: "land", i: i + 1, vn: +vn.toFixed(2), t: +now.toFixed(1) });
            _C.playSfxCue("tink", 0.45);
          }
        }
      }
      // resting flippers: keep a ball in contact rolling down the slope toward the pit
      if (b.tfRoll && b.tfRoll.t === now && !b.tfDead) {
        const f = b.tfRoll.f;
        const dx = Math.cos(f.ang),
          dy = Math.sin(f.ang);
        const v = b.velocity;
        const vt = v.x * dx + v.y * dy;
        if (vt < 1.6) {
          const add = Math.min(_C.TF.ROLL, 1.6 - vt);
          _C.ot.setVelocity(b, { x: v.x + dx * add, y: v.y + dy * add });
        }
      }
      b.tfRoll = null;
      // spikes
      const spTop = _C.xt - 17;
      if (b.position.y + r >= spTop && b.position.x < _C.TF.SPIKE_X1 && !b.tfDead) {
        // don't kill balls resting inside the prize bowl
        b.tfDead = true;
        const bx = b.position.x,
          by = b.position.y;
        for (let q = 0; q < 14; q++) {
          const u = Math.random() * 6.28;
          _C.At.push({
            t: "spark",
            x: bx,
            y: spTop - 2,
            vx: Math.cos(u) * 2,
            vy: -Math.abs(Math.sin(u)) * 2.2,
            life: 30,
            max: 30,
          });
        }
        _C.de.push({ txt: "SPIKED!", x: bx, y: spTop - 22, f: _C.simFrame });
        _C.TF.log.push({ ev: "spike", no: b.no, x: +bx.toFixed(1), y: +by.toFixed(1), t: +now.toFixed(1) });
        _C.playSfxCue("shatter", 0.85);
        _C.Hs(b, "SPIKED");
        continue;
      }
      _C.TF.balls.set(b.no, { x: b.position.x, y: b.position.y });
    }
  }

function tfDraw() {
    if (!tfActive()) return;
    _C.ctx2d.save();
    const fl = _C.xt - 7;
    const LT = fl - _C.TF.RISE;
    // raised ledge past the pit: generated glass pane texture (horizontal slab + solid support down to the floor)
    if (TF_IMG.ledge) {
      const lw = _C.S - (_C.TF.LEDGE_X0 - 4);
      const T = TF_IMG.ledge;
      const th = 10;
      {
        const sy = Math.round(T.height * 0.3),
          sh = Math.max(1, Math.round(T.height * 0.4));
        _C.ctx2d.drawImage(T, 0, sy, T.width, sh, _C.TF.LEDGE_X0 - 4, LT + th, lw, _C.xt + 1 - (LT + th));
      }
      _C.ctx2d.drawImage(T, 0, 0, T.width, T.height, _C.TF.LEDGE_X0 - 4, LT, lw, th);
    }
    if (TF_IMG.ledge) {
      const wTop = fl - _C.TF.WALLH;
      _C.ctx2d.save();
      _C.ctx2d.translate(_C.TF.LEDGE_X0 - 4.5, _C.xt);
      _C.ctx2d.rotate(-Math.PI / 2);
      _C.ctx2d.drawImage(TF_IMG.ledge, 0, 0, TF_IMG.ledge.width, TF_IMG.ledge.height, 0, 0, _C.xt - wTop, 9);
      _C.ctx2d.restore();
    }
    // spike pit strip (generated sprite), tiled to cover x 0..SPIKE_X1
    if (TF_IMG.spike) {
      const sw = _C.TF.SPIKE_X1 + 2;
      const sh = (sw * TF_IMG.spike.height) / TF_IMG.spike.width;
      _C.ctx2d.drawImage(TF_IMG.spike, 0, _C.xt - sh + 1, sw, sh);
    }
    // flippers
    if (TF_IMG.flip) {
      const img = TF_IMG.flip;
      const w = (_C.TF.LEN / (1 - _C.TF.PVX)) * 1.0;
      const h = (w * img.height) / img.width;
      for (const f of _C.TF.F) {
        _C.ctx2d.save();
        _C.ctx2d.translate(f.px, f.py);
        _C.ctx2d.rotate(f.ang);
        _C.ctx2d.drawImage(img, -_C.TF.PVX * w, -h / 2, w, h);
        _C.ctx2d.restore();
      }
    }
    _C.ctx2d.restore();
  }

_C.It.addEventListener(
    "pointerdown",
    (ev) => {
      if (!tfActive() || _C.K || _C.He) return;
      const p = _C.lc(ev);
      const wy = p.y + _C.vt;
      let best = -1,
        bd = 1e9;
      _C.TF.F.forEach((f, i) => {
        const dx = Math.cos(f.ang),
          dy = Math.sin(f.ang);
        const rx = p.x - f.px,
          ry = wy - f.py;
        const t = Math.max(-6, Math.min(_C.TF.LEN + 4, rx * dx + ry * dy));
        const d = Math.hypot(rx - dx * t, ry - dy * t);
        if (d < bd) {
          bd = d;
          best = i;
        }
      });
      if (best >= 0 && bd <= 24) {
        tfTap(best, "pointer");
        ev.stopImmediatePropagation();
        ev.preventDefault();
      }
    },
    true,
  );

function tfOpen() {
    try {
      if (typeof _C.v123L20Idx !== "undefined" && _C.v123L20Idx >= 0) _C.v123L20Exit();
    } catch (e) {}
    const idx = _C.Hn.findIndex((h) => h.name === "TAP FLIPPER");
    if (_C.TF.snap == null) _C.TF.snap = { run: _C.buildSaveSnapshot(), packBank: _C.ht, runHold: _C.b0, homePaused: _C.Oa };
    _C.Se = !0;
    _C.Ue = !1;
    _C.Xe = null;
    _C.te = idx;
    _C.Kl();
    _C.K = null;
    _C.currentScreen = null;
    _C.runBank = 0;
    _C.startLevel(_C.Hn[idx].lvl);
    _C.kn = null;
    (_C.R.menu = _C.R.menu || []).push("tap flipper open");
    return true;
  }

const TF_API = {
    open: tfOpen,
    tap: (i) => tfTap(i | 0, "api"),
    active: tfActive,
    state: () => ({
      active: tfActive(),
      name: _C.B && _C.B.name,
      now: +performance.now().toFixed(1),
      bank: _C.runBank,
      ballsLeft: _C.ballsLeft,
      state: _C.dropState,
      flippers: _C.TF.F.map((f, i) => ({
        i: i + 1,
        px: f.px,
        py: f.py,
        ang: +((f.ang * 180) / Math.PI).toFixed(1),
        sinceTap: +((performance.now() - f.t0) / 1000).toFixed(3),
        taps: f.taps,
        flops: f.flops,
        swinging: (performance.now() - f.t0) / 1000 < _C.TF.CYCLE,
      })),
      balls: _C.activeBalls.map((b) => ({
        no: b.no,
        x: +b.position.x.toFixed(1),
        y: +b.position.y.toFixed(1),
        vx: +b.velocity.x.toFixed(2),
        vy: +b.velocity.y.toFixed(2),
      })),
      cups: _C.boardCups.map((c) => ({ value: c.value, dead: !!c.dead })),
      scores: _C.R.scores || [],
      payouts: _C.R.payouts || [],
      drops: _C.R.drops || [],
      log: _C.TF.log.slice(-80),
      snd: _C.TF.snd.slice(-80),
      vt: _C.vt,
      xt: _C.xt,
      cam: _C.vt,
    }),
  };

try {
    (function _tfWait(n) {
      if (window.GAME) {
        try {
          window.GAME.tapFlipper = TF_API;
          if (new URLSearchParams(location.search).has("tapflipper")) tfOpen();
        } catch (e) {
          console.error("tf init", e);
        }
      } else if (n > 0) setTimeout(() => _tfWait(n - 1), 50);
    })(100);
  } catch (e) {}
})();
