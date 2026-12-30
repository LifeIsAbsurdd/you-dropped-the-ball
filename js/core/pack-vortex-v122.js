// Pack opening v122 vortex animation & pack selection
(function () {
  "use strict";
  const _C = (window._YDTB_CORE = window._YDTB_CORE || {});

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
  _C.nA = nA;
  _C.v122cDone = v122cDone;

const Dy = [228, 150, 268, 490];
_C.h4 = [58, 778, 604, 258];
_C.GM = [14, 14, 82, 72];
const VM = [195, 1156, 330, 88];
const KM = [40, 1076, 640, 70];

_C.Vl = null;

function p4() {
    return _C.Z0(720, 1280);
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
      (_C.currentScreen = "packSec"),
      _C.w2(),
      _C.ensureAudioContext(),
      (_C.dt += 1),
      _C.playSfxCue("clink", 0.6),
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
    if (_C._e <= 0) return (By("NO PACKS - BUY SOME AT BONY CARDS", !0), (_C.dt += 1), _C.playSfxCue("thunk", 0.5), !1);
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
        (_C.lr++, e.forEach((l) => _C.hn.push({ id: l.id, name: l.name, r: l.r, album: l.album, holo: !!l.holo })), _C.scheduleEconomySave()),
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
      (_C.uiHitboxes.ps.tray = { x: c.e.x + 2, y: c.e.y + 2, w: c.e.w - 4, h: c.e.h - 4 }),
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
    ((_C.uiHitboxes.ps.scroll = t.scroll), (_C.uiHitboxes.ps.maxS = mx), (_C.uiHitboxes.ps.pitch = c.pitch), (_C.uiHitboxes.ps.card = { w: c.cw, h: c.ch }));
    return JM(t);
  }

function v122Bar(t, C) {
    if (C < 2) return;
    const tr = _C.uiHitboxes.ps.tray,
      x = tr.x + tr.w - 6,
      y = tr.y + 6,
      h = tr.h - 12,
      th = Math.max(14, h / C),
      p = t.maxS > 0 ? t.scroll / t.maxS : 0;
    ((_C.ctx2d.fillStyle = "rgba(127,227,255,0.15)"),
      _C.ctx2d.fillRect(x, y, 3, h),
      (_C.ctx2d.fillStyle = "rgba(127,227,255,0.8)"),
      _C.ctx2d.fillRect(x, y + (h - th) * p, 3, th));
  }

function v122Head(e) {
    const sn = (v) => Math.round(v * 2) / 2,
      ty = sn(_C.bl(e, [0, 50, 0, 0]).y - 5.5);
    _C.ctx2d.save();
    const gr = _C.ctx2d.createRadialGradient(_C.S / 2, ty + 8, 4, _C.S / 2, ty + 8, 90);
    (gr.addColorStop(0, "rgba(0,0,0,0.45)"),
      gr.addColorStop(1, "rgba(0,0,0,0)"),
      (_C.ctx2d.fillStyle = gr),
      _C.ctx2d.fillRect(_C.S / 2 - 100, ty - 16, 200, 48),
      _C.ctx2d.restore(),
      _C.drawPixelText("PACK OPENING", _C.S / 2 + 1, ty + 1, 2, "rgba(0,0,0,0.75)", 1),
      _C.drawPixelText("PACK OPENING", _C.S / 2, ty, 2, _C.tt, 1));
    const b = _C.bl(e, _C.GM),
      x = sn(b.x + 2),
      y = sn(b.y + 2),
      w = sn(b.w - 4),
      h = sn(b.h - 4),
      cx = sn(x + w / 2),
      cy = sn(y + h / 2);
    (_C.ctx2d.save(),
      (_C.ctx2d.fillStyle = "rgba(4,8,12,0.55)"),
      _C.ctx2d.beginPath(),
      _C.ctx2d.roundRect ? _C.ctx2d.roundRect(x, y, w, h, 5) : _C.ctx2d.rect(x, y, w, h),
      _C.ctx2d.fill(),
      (_C.ctx2d.strokeStyle = "rgba(127,227,255,0.85)"),
      (_C.ctx2d.lineWidth = 1),
      _C.ctx2d.beginPath(),
      _C.ctx2d.roundRect ? _C.ctx2d.roundRect(x + 0.5, y + 0.5, w - 1, h - 1, 4.5) : _C.ctx2d.rect(x + 0.5, y + 0.5, w - 1, h - 1),
      _C.ctx2d.stroke(),
      (_C.ctx2d.fillStyle = _C.tt),
      _C.ctx2d.fillRect(cx - 6, cy - 1, 13, 2));
    for (let k = 1; k <= 5; k++) (_C.ctx2d.fillRect(cx - 6 + k, cy - 1 - k, 2, 2), _C.ctx2d.fillRect(cx - 6 + k, cy - 1 + k, 2, 2));
    _C.ctx2d.restore();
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
    (_C.playToneOsc(3250, 0.3, 0.12 * t), _C.playToneOsc(5550, 0.18, 0.06 * t), _C.playToneOsc(160, 0.1, 0.25 * t, "sine", 0, 70));
  }

function v122CardTink(t) {
    if (!_C.ut || !_C.Ot.sound || _C.dt <= 0) return;
    (_C.dt--, _C.Xf++);
    _C.playToneOsc(2600, 0.11, 0.028 * t);
  }

function v122RareClink() {
    if (!_C.ut || !_C.Ot.sound || _C.dt <= 0) return;
    (_C.dt--, _C.Xf++);
    const a = 350,
      b = 450,
      k = 0.749154;
    (_C.playToneOsc((2900 + a) * k, 0.3, 0.12 * 0.7, "sine", 0),
      _C.playToneOsc((5100 + b) * k, 0.18, 0.06 * 0.7, "sine", 0),
      _C.playToneOsc(160 * k, 0.1, 0.25 * 0.7, "sine", 0, 70 * k));
    (_C.playToneOsc(2900 + a, 0.3, 0.12 * 0.7, "sine", 0.08),
      _C.playToneOsc(5100 + b, 0.18, 0.06 * 0.7, "sine", 0.08),
      _C.playToneOsc(160, 0.1, 0.25 * 0.7, "sine", 0.08, 70));
    (_C.R.v122ySnd = _C.R.v122ySnd || []).push("rareClink");
  }

function v122DeepClink() {
    if (!_C.ut || !_C.Ot.sound) return;
    (_C.playToneOsc(1625, 0.3, 0.12 * 0.7),
      _C.playToneOsc(2775, 0.18, 0.06 * 0.7),
      _C.playToneOsc(80, 0.1, 0.25 * 0.7, "sine", 0, 35),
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
    _C.uiHitboxes.ps = {};
    const l = t.phase !== "idle",
      o = l && t.clip && tA(t);
    let i = _C.j.v119ePackSec;
    ((_C.ctx2d.fillStyle = "rgb(2,4,6)"), _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8), window.__POR && window.__POR.stage(t, n));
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
    _C.uiHitboxes.ps.count = { txt: h, y: x.y, h: x.h };
    const g = d.y + 3,
      b = d.h - 6,
      m = 2,
      k = (d.w - 8 - m * 9) / 10;
    _C.uiHitboxes.ps.nums = [];
    for (let D = 1; D <= 10; D++) {
      const W = d.x + 4 + (D - 1) * (k + m),
        z = t.devTest || D <= _C._e,
        q = t.sel === D;
      _C.uiHitboxes.ps.nums.push({ x: W, y: g, w: k, h: b, n: D, on: z, sel: q });
    }
    const v = _C.bl(e, VM),
      A = (_C._e > 0 || !!t.devTest) && t.phase === "idle";
    ((_C.uiHitboxes.ps.open = { ...v, on: A }),
      (_C.uiHitboxes.ps.back = _C.bl(e, _C.GM)),
      (_C.uiHitboxes.back = { ..._C.uiHitboxes.ps.back, lab: "BACK" }),
      (_C.uiHitboxes.ps.pack = { ...c }));
    if (t.devTest) {
      _C.uiHitboxes.ps.holo = { x: _C.S - 122, y: 7, w: 116, h: 22 };
    }
    const T = l && t.dropAt != null && t.cur,
      C = Math.max(1, t.groups.length + (T && !t.dropDone ? 1 : 0)),
      H = v122S(t, C, T, n);
    t.groups.forEach((D) => D.forEach((z) => _C.v122RevealCue(z, n)));
    _C.uiHitboxes.slots = [];
    {
      const tr = _C.uiHitboxes.ps.tray;
      (_C.ctx2d.save(),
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
              _C.uiHitboxes.slots.push({ x: it.x - it.w / 2, y: y0, w: it.w, h: y1 - y0, g: W, i: q, face: !!z.face });
          }),
        ),
        _C.ctx2d.restore());
    }
    const I = _C.bl(e, _C.h4);
    if (!t.groups.length && t.phase === "idle") {
      const D = _C._e > 0 ? "PICK HOW MANY, THEN OPEN" : "NO PACKS YET";
      (_C.drawPixelText(D, _C.S / 2 + 1, I.y + I.h / 2 - 4 + 1.5, 1.5, "rgba(0,0,0,0.85)", 0.9, "T"),
        _C.drawPixelText(D, _C.S / 2, I.y + I.h / 2 - 4, 1.5, _C.tt, 1, "T"));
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
        /* v2 spacing: prompt 1 logical px (2 screen px) lower -> more room below the flipped cards */ (_C.ctx2d.save(),
          (_C.ctx2d.globalAlpha = pa));
        (_C.drawPixelText(z, _C.S / 2 + 1, py + 1.5, 1.5, "rgba(0,0,0,0.85)", 0.9, "T"), _C.drawPixelText(z, _C.S / 2, py, 1.5, _C.tt, 1, "T"));
        _C.ctx2d.restore();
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
        _C.ctx2d.save();
        if (_t < 0.55) {
          (_C.ctx2d.beginPath(), _C.ctx2d.rect(-4, seamY, _C.S + 8, _C.X - seamY + 4), _C.ctx2d.clip());
        }
        ((_C.ctx2d.globalAlpha = fadeIn),
          _C.ctx2d.translate(sn, to),
          _C.ctx2d.rotate(gt),
          window.__POR.card(0, 0, st.w * un, st.h * un, rt, -1, !1),
          _C.ctx2d.restore());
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
      l && t.total > 1 && _C.drawPixelText("PACK " + t.done + " / " + t.total, _C.S / 2, _C.bl(e, [0, 118, 0, 20]).y, 1.2, _C.tt, 1, "S"),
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
        ((_C.ctx2d.fillStyle = "rgba(8,10,18,0.95)"),
          _C.ctx2d.fillRect(rt, pt, q, it),
          (_C.ctx2d.strokeStyle = t.msg.bad ? "#ff8a7a" : _C.tt),
          (_C.ctx2d.lineWidth = 1.5),
          _C.ctx2d.strokeRect(rt + 0.5, pt + 0.5, q - 1, it - 1),
          _C.drawPixelText(W, _C.S / 2, pt + (it - 7 * z) / 2, z, t.msg.bad ? "#ff8a7a" : _C.tt, 1, "S"),
          (_C.uiHitboxes.ps.msg = { txt: W, x: rt, y: pt, w: q, h: it }));
      }
    ((_C.uiHitboxes.ps.phase = t.phase),
      (_C.uiHitboxes.ps.sel = t.sel),
      (_C.uiHitboxes.ps.held = _C._e),
      (_C.uiHitboxes.ps.ct = s),
      (_C.uiHitboxes.ps.groups = t.groups.map((D) => D.map((W) => ({ id: W.id, r: W.r, face: !!W.face, holo: !!W.holo })))));
  }

const qM = [202, 624, 320, 18],
    ZM = 771;

function _y(t) {
    const e = _C.bl(t, qM);
    return { cx: e.x + e.w / 2, cy: e.y + e.h / 2, rx: e.w / 2, ry: e.h / 2, front: _C.bl(t, [0, ZM, 0, 0]).y };
  }

function w4(t) {
    const e = _y(t);
    _C.ctx2d.save();
    {
      (_C.ctx2d.translate(e.cx, e.cy + 1), _C.ctx2d.scale(1, 0.2));
      const sg = _C.ctx2d.createRadialGradient(0, 0, e.rx * 0.35, 0, 0, e.rx * 1.3);
      (sg.addColorStop(0, "rgba(0,0,0,0.55)"),
        sg.addColorStop(0.6, "rgba(0,0,0,0.25)"),
        sg.addColorStop(1, "rgba(0,0,0,0)"),
        (_C.ctx2d.fillStyle = sg),
        _C.ctx2d.beginPath(),
        _C.ctx2d.arc(0, 0, e.rx * 1.3, 0, Math.PI * 2),
        _C.ctx2d.fill());
    }
    (_C.ctx2d.restore(),
      _C.ctx2d.save(),
      (_C.ctx2d.fillStyle = "rgba(0,0,0,0.28)"),
      _C.ctx2d.beginPath(),
      _C.ctx2d.ellipse(e.cx, e.cy + 0.6, e.rx + 2.2, e.ry + 1.4, 0, 0, Math.PI * 2),
      _C.ctx2d.fill(),
      _C.ctx2d.beginPath(),
      _C.ctx2d.ellipse(e.cx, e.cy, e.rx, e.ry, 0, 0, Math.PI * 2),
      _C.ctx2d.clip());
    const n = _C.ctx2d.createLinearGradient(0, e.cy - e.ry, 0, e.cy + e.ry);
    (n.addColorStop(0, "rgb(28,14,40)"),
      n.addColorStop(0.35, "rgb(9,4,14)"),
      n.addColorStop(1, "rgb(2,1,4)"),
      (_C.ctx2d.fillStyle = n),
      _C.ctx2d.fillRect(e.cx - e.rx, e.cy - e.ry, e.rx * 2, e.ry * 2),
      (_C.ctx2d.fillStyle = "rgba(120,70,160,0.35)"),
      _C.ctx2d.fillRect(e.cx - e.rx, e.cy - e.ry, e.rx * 2, 0.8),
      _C.ctx2d.restore(),
      _C.ctx2d.save(),
      (_C.ctx2d.strokeStyle = "rgba(205,160,235,0.42)"),
      (_C.ctx2d.lineWidth = 0.7),
      _C.ctx2d.beginPath(),
      _C.ctx2d.ellipse(e.cx, e.cy, e.rx, e.ry, 0, 0.15, Math.PI - 0.15),
      _C.ctx2d.stroke(),
      _C.ctx2d.restore());
  }

function v122P(t, s) {
    return t && t.brk ? Math.max(0, Math.min(1, (s - bd) / (XM - bd - 0.12))) : 0;
  }

function v122Suck(img, sx, sy, sw, sh, dx, dy, dw, dh, ys, hx, hy, p, z) {
    if (p <= 0 || ys >= dy + dh) {
      ((_C.ctx2d.globalAlpha = z), _C.ctx2d.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh));
      return;
    }
    const ky = sh / dh,
      top = Math.max(dy, ys);
    top > dy && ((_C.ctx2d.globalAlpha = z), _C.ctx2d.drawImage(img, sx, sy, sw, (top - dy) * ky, dx, dy, dw, top - dy));
    const q0 = ys + (1 - 2 * p) * (hy - ys),
      y1 = Math.max(top, Math.min(dy + dh, q0));
    y1 > top &&
      ((_C.ctx2d.globalAlpha = z), _C.ctx2d.drawImage(img, sx, sy + (top - dy) * ky, sw, (y1 - top) * ky, dx, top, dw, y1 - top));
    const st = 1.25;
    for (let y = y1; y < dy + dh; y += st) {
      const d = (y - ys) / (hy - ys),
        q = 2 * p - 1 + d;
      if (q >= 1) continue;
      const hh = Math.min(st, dy + dh - y);
      if (q <= 0) {
        ((_C.ctx2d.globalAlpha = z), _C.ctx2d.drawImage(img, sx, sy + (y - dy) * ky, sw, hh * ky, dx, y, dw, hh + 0.3));
        continue;
      }
      const eq = q * q * (3 - 2 * q),
        wf = 1 - eq,
        ny = y + (hy - y) * eq,
        sw2 = Math.sin(q * Math.PI) * dw * 0.045 * (1 - eq) * Math.sin(y * 0.11 + p * 9),
        nx = hx + (dx - hx) * wf + sw2;
      ((_C.ctx2d.globalAlpha = z * (1 - eq * eq)),
        _C.ctx2d.drawImage(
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
    (_C.ctx2d.save(), (_C.ctx2d.globalAlpha = z * I * 0.55));
    const gr = _C.ctx2d.createRadialGradient(H.cx, H.cy, 0, H.cx, H.cy, H.rx * 1.25);
    (gr.addColorStop(0, "rgba(150,80,230,0)"),
      gr.addColorStop(0.7, "rgba(150,80,230,0.55)"),
      gr.addColorStop(1, "rgba(150,80,230,0)"),
      _C.ctx2d.translate(H.cx, H.cy),
      _C.ctx2d.scale(1, (H.ry * 1.6) / (H.rx * 1.25)),
      _C.ctx2d.translate(-H.cx, -H.cy),
      (_C.ctx2d.fillStyle = gr),
      _C.ctx2d.beginPath(),
      _C.ctx2d.arc(H.cx, H.cy, H.rx * 1.25, 0, Math.PI * 2),
      _C.ctx2d.fill(),
      _C.ctx2d.restore(),
      _C.ctx2d.save(),
      _C.ctx2d.beginPath(),
      _C.ctx2d.ellipse(H.cx, H.cy, H.rx, H.ry, 0, 0, Math.PI * 2),
      _C.ctx2d.clip(),
      (_C.ctx2d.fillStyle = "rgba(0,0,0," + 0.85 * I * z + ")"),
      _C.ctx2d.fillRect(H.cx - H.rx, H.cy - H.ry, H.rx * 2, H.ry * 2),
      _C.ctx2d.translate(H.cx, H.cy),
      _C.ctx2d.scale(1, H.ry / H.rx),
      (_C.ctx2d.lineWidth = Math.max(1, H.rx * 0.05)));
    for (let i = 0; i < 4; i++) {
      ((_C.ctx2d.strokeStyle = "rgba(196,130,255," + 0.75 * I * z + ")"), _C.ctx2d.beginPath());
      for (let j = 0; j <= 24; j++) {
        const r = H.rx * (1 - j / 24),
          th = now * 7 + (i * Math.PI) / 2 + (j / 24) * 3.6,
          px = Math.cos(th) * r,
          py = Math.sin(th) * r;
        j ? _C.ctx2d.lineTo(px, py) : _C.ctx2d.moveTo(px, py);
      }
      _C.ctx2d.stroke();
    }
    _C.ctx2d.restore();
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
    ((_C.ctx2d.globalAlpha = al), _C.ctx2d.drawImage(v122PL, r.x, r.y, r.w, r.h), (_C.ctx2d.globalAlpha = 1));
  }

function v122Smoke(e, age) {
    if (age < 0 || age > 950) return;
    const c = _C.bl(e, Dy),
      cx = c.x + c.w / 2,
      cy = c.y + c.h * 0.55,
      u = age / 1e3;
    const A = age < 110 ? age / 110 : age < 380 ? 1 : Math.max(0, 1 - (age - 380) / 570);
    _C.ctx2d.save();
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
      ((_C.ctx2d.fillStyle = "rgba(255,255,255," + (0.92 * al).toFixed(3) + ")"),
        _C.ctx2d.fillRect(Math.round(x - sz / 2), Math.round(y - sz / 2), sz, sz),
        (_C.ctx2d.fillStyle = "rgba(214,214,222," + (0.55 * al).toFixed(3) + ")"),
        _C.ctx2d.fillRect(
          Math.round(x - sz / 4),
          Math.round(y - sz / 4 + sz * 0.12),
          Math.max(1, sz / 2),
          Math.max(1, sz / 2),
        ));
    }
    _C.ctx2d.restore();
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
    p <= 0 && ((_C.ctx2d.globalAlpha = v122In()), _C.ctx2d.drawImage(D, it.x, it.y, it.w, it.h), (_C.ctx2d.globalAlpha = 1));
  }

let v122Mk = null,
    v122C1 = null,
    v122C2 = null;

function v122BH(f, W, z, t, s, e) {
    const p = v122P(t, s);
    if (p <= 0) {
      _C.ctx2d.save();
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
        _C.ctx2d.globalAlpha = z * v122In();
        _C.ctx2d.imageSmoothingEnabled = !0;
        _C.ctx2d.drawImage(M, cr.x, cr.y, cr.w, cr.h);
      } else {
        _C.ctx2d.globalAlpha = z * v122In();
        _C.ctx2d.drawImage(f, W.x, W.y, W.w, W.h);
      }
      _C.ctx2d.restore();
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
    const T = _C.ctx2d.getTransform(),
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
    _C.ctx2d.save();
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
      (_C.ctx2d.translate(H.cx, H.cy), _C.ctx2d.scale(1, (H.ry * 2.2) / (H.rx * 1.35)));
      const hg = _C.ctx2d.createRadialGradient(0, 0, H.rx * 0.6, 0, 0, H.rx * 1.35);
      (hg.addColorStop(0, "rgba(0,0,0," + 0.45 * I * z + ")"),
        hg.addColorStop(1, "rgba(0,0,0,0)"),
        (_C.ctx2d.fillStyle = hg),
        _C.ctx2d.beginPath(),
        _C.ctx2d.arc(0, 0, H.rx * 1.35, 0, Math.PI * 2),
        _C.ctx2d.fill(),
        _C.ctx2d.setTransform(T));
    }
    (_C.ctx2d.beginPath(),
      _C.ctx2d.rect(-4, -4, _C.S + 8, H.cy + 4),
      _C.ctx2d.ellipse(H.cx, H.cy, H.rx, H.ry, 0, 0, Math.PI * 2),
      _C.ctx2d.clip(),
      (_C.ctx2d.globalAlpha = z * (1 - v122E((p - 0.88) / 0.12))),
      (_C.ctx2d.imageSmoothingEnabled = !0),
      _C.ctx2d.drawImage(M, rx0, ry0, cw / m, chh / m),
      _C.ctx2d.restore());
  }

function v4(t) {
    const e = _y(t);
    (_C.ctx2d.save(), _C.ctx2d.beginPath(), _C.ctx2d.ellipse(e.cx, e.cy, e.rx, e.ry, 0, 0, Math.PI * 2), _C.ctx2d.clip());
    const n = _C.ctx2d.createLinearGradient(0, e.cy - e.ry, 0, e.cy + e.ry);
    (n.addColorStop(0, "rgba(0,0,0,0)"),
      n.addColorStop(0.45, "rgba(2,1,4,0.55)"),
      n.addColorStop(1, "rgba(2,1,4,0.96)"),
      (_C.ctx2d.fillStyle = n),
      _C.ctx2d.fillRect(e.cx - e.rx, e.cy - e.ry, e.rx * 2, e.ry * 2),
      _C.ctx2d.restore(),
      _C.ctx2d.save(),
      (_C.ctx2d.strokeStyle = "rgba(205,160,235,0.42)"),
      (_C.ctx2d.lineWidth = 0.7),
      _C.ctx2d.beginPath(),
      _C.ctx2d.ellipse(e.cx, e.cy, e.rx, e.ry, 0, 0.15, Math.PI - 0.15),
      _C.ctx2d.stroke(),
      _C.ctx2d.restore());
  }

function k4(t) {
    const e = _y(t);
    (_C.ctx2d.beginPath(),
      _C.ctx2d.rect(-4, -4, _C.S + 8, e.cy + 4),
      _C.ctx2d.ellipse(e.cx, e.cy, e.rx, e.ry, 0, 0, Math.PI * 2),
      _C.ctx2d.rect(-4, e.front, _C.S + 8, _C.X - e.front + 4),
      _C.ctx2d.clip());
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
          (o.r === 1 && !o.holo ? _C.v122RareClink() : o.holo ? _C.playSfxCue("win", 0.9) : _C.v122CardClink(0.7)),
        !0);
  }

function nA(t) {
    const e = _C.Vl;
    if (!e) return !0;
    const n = (l, o) => l && t.x >= l.x - o && t.x <= l.x + l.w + o && t.y >= l.y - o && t.y <= l.y + l.h + o;
    if (n(_C.uiHitboxes.ps && _C.uiHitboxes.ps.back, 2)) {
      _C._0();
      try {
        _C.yo && (_C.yo.playbackRate = 1);
      } catch {}
      const l = e.from;
      return (
        (_C.Vl = null),
        (_C.Ut = null),
        (_C.currentScreen =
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
        _C.playSfxCue("tink", 0.5),
        (_C.en = null),
        (_C.R.menu = _C.R.menu || []).push("packSec>" + (l === "cardshop" ? "cardshop" : "albums")),
        !0
      );
    }
    if (e.devTest && n(_C.uiHitboxes.ps && _C.uiHitboxes.ps.holo, 2)) return ((_C.v122hm = (_C.v122hm + 1) % _C.V122HM.length), _C.playSfxCue("tink", 0.4), !0);
    if (e.phase !== "idle") return !0;
    for (const l of (_C.uiHitboxes.ps && _C.uiHitboxes.ps.nums) || [])
      if (n(l, 0))
        return l.on
          ? ((e.sel = l.n), _C.playSfxCue("tink", 0.5), !0)
          : (By(_C._e > 0 ? "YOU ONLY HAVE " + _C._e : "NO PACKS - BUY SOME AT BONY CARDS", !0), _C.playSfxCue("thunk", 0.4), !0);
    if (n(_C.uiHitboxes.ps && _C.uiHitboxes.ps.open, 0) || n(_C.uiHitboxes.ps && _C.uiHitboxes.ps.pack, 0)) return (y4(), !0);
    for (const l of _C.uiHitboxes.slots || [])
      if (n(l, 1)) {
        const o = e.groups[l.g][l.i];
        return (o.face ? _C.openCardZoom(o, { source: "packSec" }) : _C.eA(l.g, l.i), !0);
      }
    return !0;
  }

addEventListener(
    "pointerdown",
    (ev) => {
      if ((_C.isCardZoomOpen && _C.isCardZoomOpen()) || _C.currentScreen !== "packSec" || !_C.Vl || !_C.uiHitboxes.ps || !_C.uiHitboxes.ps.tray) return;
      const p = _C.lc(ev),
        r = _C.uiHitboxes.ps.tray;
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
      if ((_C.isCardZoomOpen && _C.isCardZoomOpen()) || !d || d.id !== ev.pointerId || _C.currentScreen !== "packSec") return;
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
        if (_C.currentScreen !== "packSec" || !_C.Vl || !_C.Vl.pitch) return;
        const pi = _C.Vl.pitch,
          b = _C.Vl.scrollTo != null ? _C.Vl.scrollTo : _C.Vl.scroll || 0;
        _C.Vl.scrollTo = Math.max(0, Math.min(_C.Vl.maxS || 0, Math.round(b / pi + (ev.deltaY > 0 ? 1 : -1)) * pi));
      },
      { passive: !0 },
    ));

_C.Yy = { pet: "coPaws", furn: "coForma", packs: "coBony" };
  _C.oA = {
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
    ((_C.uiHitboxes.webBtns = []), (_C.uiHitboxes.webSite = t), (_C.uiHitboxes.webPage = _C.ne));
    ((_C.ctx2d.fillStyle = e.bg), _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8));
    _C.ctx2d.save();
    _C.ctx2d.beginPath();
    _C.ctx2d.rect(0, _C.Te, _C.S, _C.X - _C.Te);
    _C.ctx2d.clip();
    const c = _C.Te;
    if (l && (l.naturalWidth || l.width)) {
      const v = _C.ctx2d.imageSmoothingEnabled;
      _C.ctx2d.imageSmoothingEnabled = !0;
      _C.ctx2d.drawImage(l, 0, c, _C.S, _C.ns);
      _C.ctx2d.imageSmoothingEnabled = v;
    }
    const s = (v) => c + v * i,
      f = (v) => v * i;
    const u = (v, A, T, C, H, I) => {
      let W = H;
      for (; W > 0.6 && _C.wt(v, W, "S") > C;) W -= 0.05;
      _C.drawPixelText(v, A, T - 3.5 * W, W, I, 1, "S");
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
    _C.uiHitboxes.webBtns.push({
      x: f(bt[0]),
      y: s(bt[1]),
      w: f(bt[2] - bt[0]),
      h: (bt[3] - bt[1]) * i,
      act: "list",
      lab: "CONTINUE SHOPPING",
    });
    _C.ctx2d.restore();
    ((_C.ctx2d.fillStyle = "#0d0a14"),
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
    (_C.Ge(t, "cart", 242, 27, 40, 14, "CART " + k, { fill: e.edge, labCol: "#1a0b33", s: 1 }), _C.wf());
  }
})();
