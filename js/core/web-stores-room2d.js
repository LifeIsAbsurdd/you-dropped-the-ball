// Paws & Co web pages, 2D apartment furniture layout, media & 2D cat/domicile UI
(function () {
  "use strict";
  const _C = (window._YDTB_CORE = window._YDTB_CORE || {});

  _C.tM = tM;
  _C.ky = ky;
  _C.Z0 = Z0;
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
  _C.CM = CM;
  _C.IM = IM;
  _C.LM = LM;
  _C.d4 = d4;
  _C.nc = nc;
  _C.NM = NM;
  _C._M = _M;
  _C.YM = YM;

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
    (_C.ctx2d.beginPath(),
      _C.ctx2d.moveTo(t + o, e),
      _C.ctx2d.lineTo(t + n - o, e),
      _C.ctx2d.quadraticCurveTo(t + n, e, t + n, e + o),
      _C.ctx2d.lineTo(t + n, e + l - o),
      _C.ctx2d.quadraticCurveTo(t + n, e + l, t + n - o, e + l),
      _C.ctx2d.lineTo(t + o, e + l),
      _C.ctx2d.quadraticCurveTo(t, e + l, t, e + l - o),
      _C.ctx2d.lineTo(t, e + o),
      _C.ctx2d.quadraticCurveTo(t, e, t + o, e),
      _C.ctx2d.closePath());
  }

function tM(t) {
    const n = _C.Ti.pet;
    ((_C.uiHitboxes.webBtns = []),
      (_C.uiHitboxes.webSite = "pet"),
      (_C.uiHitboxes.webPage = _C.ne),
      (_C.uiHitboxes.pawsInfo = []),
      (_C.Ei[t] = _C.at(_C.Ei[t], 0, _C.j1(t))),
      (_C.ctx2d.fillStyle = "#f8ecd9"),
      _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8),
      _C.ctx2d.save(),
      _C.ctx2d.beginPath(),
      _C.ctx2d.rect(0, _C.Te, _C.S, _C.X - _C.Te),
      _C.ctx2d.clip());
    let l = _C.Te + 12 - _C.Ei[t];
    const o = 14,
      i = _C.S - 28,
      c = "#5a3a28",
      s = t === "about" ? _C._b.title : "PAWS & CO. FAQ";
    let f = 2;
    for (; f > 0.8 && _C.wt(s, f, "T") > i - 8;) f -= 0.1;
    (_C.drawPixelText(s, _C.S / 2, l, f, "#6b4226", 1, "T"), (l += 26));
    const u = (x, g) => {
      const k = 18 + (g ? 15 : 0) + x.length * 11;
      ((_C.ctx2d.fillStyle = "#fff7ea"),
        Yb(o, l, i, k, 8),
        _C.ctx2d.fill(),
        (_C.ctx2d.strokeStyle = "#c99a6a"),
        (_C.ctx2d.lineWidth = 1.5),
        Yb(o + 0.5, l + 0.5, i - 1, k - 1, 8),
        _C.ctx2d.stroke(),
        (_C.ctx2d.lineWidth = 1));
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
        } else _C.drawPixelText(A, _C.S / 2, v, 1.1, c, 1, "S");
        (_C.uiHitboxes.pawsInfo.push({ s: A, x: o, y: v, w: i }), (v += 11));
      }
      l += k + 8;
    };
    (t === "about"
      ? u(wy(_C._b.paras[0], i - 20, 1.1, "S"))
      : _C.Z8.forEach((x, g) => u(wy(x[1], i - 20, 1.1, "S"), "Q: " + x[0])),
      (by[t] = l + _C.Ei[t] - _C.Te + 4),
      _C.ctx2d.restore());
    const d = _C.j1(t);
    if (d > 0) {
      const x = ((_C.X - _C.Te) * (_C.X - _C.Te)) / by[t],
        g = _C.Te + ((_C.X - _C.Te - x) * _C.Ei[t]) / d;
      ((_C.ctx2d.fillStyle = "rgba(90,58,40,0.35)"), _C.ctx2d.fillRect(_C.S - 3, g, 2, x));
    }
    ((_C.ctx2d.fillStyle = "#0d0a14"),
      _C.ctx2d.fillRect(0, 0, _C.S, 44),
      _C.Ge("pet", "back", 6, 6, 44, 18, "BACK", { fill: "#2a2436", labCol: _C.tt, s: 1.2 }),
      (_C.ctx2d.fillStyle = "#2a2436"),
      _C.ctx2d.fillRect(56, 6, 176, 18));
    const h = _C.Tn(n.name, 168, 1.2, "S");
    (_C.drawPixelText(n.name, 144, 10, h, _C.tt, 1, "S"),
      _C.Ge("pet", "close", _C.S - 26, 6, 20, 18, "X", { fill: "#c8403a", labCol: "#ffffff", s: 1.2 }),
      (_C.ctx2d.fillStyle = "#1c1628"),
      _C.ctx2d.fillRect(6, 27, 232, 14),
      (_C.ctx2d.strokeStyle = n.edge),
      _C.ctx2d.strokeRect(6.5, 27.5, 231, 13),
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
    const t = _C.isDaytimeHours();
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
        ((e.currentTime = 0), _C.ensureAudioContext(), (e.muted = !!(_C.ai.hatchSnd && _C.ut && _C.ut.state === "running")), (t.sndMode = e.muted));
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
        _C.playSfxCue("win", 0.8),
        (_C.R.v119e = _C.R.v119e || []).push(t ? "hatch skip" : "hatch end"));
    }
  }

function dM() {
    const t = _C.Gl;
    if (!t) return;
    const e = _C.Oi,
      n = performance.now() - t.t0;
    if (
      ((_C.ctx2d.fillStyle = "rgba(0,0,0,0.88)"),
      _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8),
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
        (_C.ctx2d.save(), (_C.ctx2d.globalAlpha = 1 - c), _C.ctx2d.drawImage(s, _C.S / 2 - u / 2, _C.X / 2 - 70 / 2 - 10, u, 70), _C.ctx2d.restore());
      }
      (i4(_C.S / 2, _C.X / 2 + 34, "sit", 1, c, 1.4), i > 2200 && Py(!1), (_C.uiHitboxes.hatch = { x: 0, y: 0, w: _C.S, h: _C.X, fb: !0 }));
      return;
    }
    if (e && e.readyState >= 2 && e.videoWidth) {
      const i = _C.S - 8,
        c = (i * e.videoHeight) / e.videoWidth,
        s = (_C.X - c) / 2;
      if (
        (_C.ctx2d.save(),
        (_C.ctx2d.imageSmoothingEnabled = !0),
        _C.ctx2d.drawImage(e, 4, s, i, c),
        _C.ctx2d.restore(),
        (_C.ctx2d.strokeStyle = _C.tt),
        (_C.ctx2d.lineWidth = 1),
        _C.ctx2d.strokeRect(3.5, s - 0.5, i + 1, c + 1),
        t.playing &&
          t.sndMode &&
          e.muted &&
          !t.sndOn &&
          e.currentTime > 0.02 &&
          !e.paused &&
          _C.ut &&
          _C.ut.state === "running" &&
          ((t.sndOn = !0), _C.ensureAudioContext(), _C.ut && _C.Ot.sound && _C.ai.hatchSnd))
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
    } else _C.drawPixelText("HATCHING...", _C.S / 2, _C.X / 2 - 4, 1.6, _C.tt, 1, "T");
    _C.drawPixelText("YOUR EGG IS HATCHING!", _C.S / 2, _C.X / 2 - 104, _C.Tn("YOUR EGG IS HATCHING!", _C.S - 24, 1.6, "T"), _C.tt, 1, "T");
    const o = 0.55 + 0.45 * Math.sin(performance.now() / 260);
    (_C.drawPixelText("TAP TO SKIP", _C.S / 2, _C.X / 2 + 96, 1.5, _C.tt, o, "T"),
      (_C.uiHitboxes.hatch = { x: 0, y: 0, w: _C.S, h: _C.X, playing: !!t.playing, muted: !!t.muted, t: e ? e.currentTime : 0 }));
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
      _C.ctx2d.save(),
      o != null && (_C.ctx2d.globalAlpha = o),
      (_C.ctx2d.imageSmoothingEnabled = !0),
      _C.ctx2d.translate(t, e),
      l < 0 && _C.ctx2d.scale(-1, 1),
      f && _C.ctx2d.scale(1 + f, 1 - f),
      _C.ctx2d.drawImage(g, b, m, k, v, -y / 2, -x, y, x),
      _C.ctx2d.restore(),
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
        t.h > s && t.vh > 0 && ((t.h = s), (t.vh = -t.vh * 0.35), (_C.dt += 1), _C.playSfxCue("tink", 0.2));
      }
      const i = Math.abs(t.vh) * e + 2;
      pM(n, t, e, 0.55, i) && Math.hypot(t.vx, t.vz) > 160 && ((_C.dt += 1), _C.playSfxCue("tink", 0.25));
      const c = _C.ls(n, t.x, t.z, t.h + i) || { g: 0, s: null };
      t.h <= c.g &&
        t.vh <= 0 &&
        ((t.h = c.g),
        (t.sqT = l),
        (t.sqK = Math.min(0.26, 0.08 + -t.vh / 3e3)),
        t.vh < -230
          ? ((t.vh = -t.vh * 0.42), (t.vx *= 0.72), (t.vz *= 0.72), (_C.dt += 1), _C.playSfxCue("tink", 0.3))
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
    (_C.ctx2d.save(), _C.ctx2d.translate(e.x, o), _C.ctx2d.scale(1, u / f));
    const h = _C.ctx2d.createRadialGradient(0, 0, 0, 0, 0, f);
    (h.addColorStop(0, "rgba(0,0,0," + d.toFixed(3) + ")"),
      h.addColorStop(0.35 + 0.25 * (1 - c), "rgba(0,0,0," + (d * 0.6).toFixed(3) + ")"),
      h.addColorStop(1, "rgba(0,0,0,0)"),
      (_C.ctx2d.fillStyle = h),
      _C.ctx2d.beginPath(),
      _C.ctx2d.arc(0, 0, f, 0, 6.2832),
      _C.ctx2d.fill(),
      _C.ctx2d.restore());
  }

function mM(t) {
    os &&
      (_C.ctx2d.save(),
      _C.ctx2d.beginPath(),
      t.poly.forEach((e, n) => (n ? _C.ctx2d.lineTo(e[0], e[1]) : _C.ctx2d.moveTo(e[0], e[1]))),
      _C.ctx2d.closePath(),
      _C.ctx2d.clip(),
      _C.ctx2d.setTransform(1, 0, 0, 1, 0, 0),
      (_C.ctx2d.globalAlpha = 1),
      (_C.ctx2d.globalCompositeOperation = "source-over"),
      _C.ctx2d.drawImage(os, 0, 0),
      _C.ctx2d.restore());
  }

function bM() {
    const t = performance.now(),
      e = Math.min(0.05, Math.max(0, (t - (t4 || t)) / 1e3));
    t4 = t;
    const n = _C.wr();
    ((_C.uiHitboxes.cats = []), (_C.uiHitboxes.catOcc = []));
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
      if (yd) for (const x of s4(n, s, y)) (mM(x), _C.uiHitboxes.catOcc.push({ i: c, own: x.own, only: x.only }));
      if (y) {
        const x = Math.max(y.w + 12, 36),
          g = Math.max(y.h + 12, 36),
          b = y.x + y.w / 2,
          m = y.y + y.h / 2;
        _C.uiHitboxes.cats.push({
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
    (_C.ctx2d.save(), (_C.ctx2d.imageSmoothingEnabled = !0), _C.ctx2d.drawImage(e, o, i, n, l));
    const c = _C.j.v119gEggGlow;
    if (c && c.width) {
      const s = 0.5 + 0.5 * Math.sin((performance.now() / 1500) * Math.PI);
      ((_C.ctx2d.globalCompositeOperation = "lighter"), (_C.ctx2d.globalAlpha = 0.1 + 0.12 * s), _C.ctx2d.drawImage(c, o, i, n, l));
    }
    (_C.ctx2d.restore(),
      (_C.uiHitboxes.eggBoxNew = { x: o, y: i, w: n, h: l }),
      (_C.uiHitboxes.egg = { x: o + n * 0.33, y: i + l * 0.2, w: n * 0.34, h: l * 0.36 }));
  }

function SM() {
    const t = _C.Ey();
    if (((_C.uiHitboxes.boxR = t), Ja() && !_C.ll.eggBox && !tc() && _C.j.v119gEggBox && _C.j.v119gEggBox.width)) {
      ((_C.uiHitboxes.crate = null), kM(t));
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
        o = _C.uiHitboxes.crate,
        i = t.x + t.w / 2,
        c = o ? o.y + o.h * 0.62 : t.y + t.h * 0.5,
        s = Math.sin(performance.now() / 420) * 0.04;
      (_C.ctx2d.save(),
        (_C.ctx2d.imageSmoothingEnabled = !0),
        _C.ctx2d.translate(i, c),
        _C.ctx2d.rotate(s),
        _C.ctx2d.drawImage(e, -l / 2, -n, l, n),
        _C.ctx2d.restore(),
        (_C.uiHitboxes.egg = { x: i - l / 2, y: c - n, w: l, h: n }));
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
    (_C.ctx2d.save(), _C.ctx2d.translate(c + o * 0.48, s + i * 0.975), _C.ctx2d.scale(1, 0.16));
    const h = _C.ctx2d.createRadialGradient(0, 0, o * 0.1, 0, 0, o * 0.62);
    if (
      (h.addColorStop(0, "rgba(0,0,0,0.62)"),
      h.addColorStop(0.6, "rgba(0,0,0,0.30)"),
      h.addColorStop(1, "rgba(0,0,0,0)"),
      (_C.ctx2d.fillStyle = h),
      _C.ctx2d.beginPath(),
      _C.ctx2d.arc(0, 0, o * 0.62, 0, 6.2832),
      _C.ctx2d.fill(),
      _C.ctx2d.restore(),
      _C.ctx2d.save(),
      (_C.ctx2d.imageSmoothingEnabled = !0),
      _C.ctx2d.drawImage(Iy("crate", n, u, d), c, s, o, i),
      _C.ctx2d.restore(),
      (_C.uiHitboxes.crate = { x: c, y: s, w: o, h: i }),
      Ja() && _C.j.v119eEgg && _C.j.v119eEgg.width)
    ) {
      const y = _C.j.v119eEgg,
        x = Math.round(t.h * 0.5),
        g = (x * y.width) / y.height,
        b = c + o * 0.47,
        m = s + i * 0.665 + x * 0.24;
      (_C.ctx2d.save(), _C.ctx2d.translate(b, s + i * 0.655), _C.ctx2d.scale(1, 0.28));
      const k = _C.ctx2d.createRadialGradient(0, 0, 1, 0, 0, g * 0.75);
      (k.addColorStop(0, "rgba(20,12,6,0.55)"),
        k.addColorStop(1, "rgba(20,12,6,0)"),
        (_C.ctx2d.fillStyle = k),
        _C.ctx2d.beginPath(),
        _C.ctx2d.arc(0, 0, g * 0.75, 0, 6.2832),
        _C.ctx2d.fill(),
        _C.ctx2d.restore());
      const v = Math.sin(performance.now() / 420) * 0.03;
      (_C.ctx2d.save(),
        (_C.ctx2d.imageSmoothingEnabled = !0),
        _C.ctx2d.translate(b, m),
        _C.ctx2d.rotate(v),
        _C.ctx2d.drawImage(Iy("egg", y, Math.max(0, u * 0.6 - 0.08), null), -g / 2, -x, g, x));
      const A = _C.ctx2d.createLinearGradient(0, -x * 0.42, 0, 0);
      (A.addColorStop(0, "rgba(30,18,8,0)"),
        A.addColorStop(1, "rgba(30,18,8,0.5)"),
        (_C.ctx2d.globalCompositeOperation = "source-atop"),
        _C.ctx2d.restore(),
        _C.ctx2d.save(),
        _C.ctx2d.translate(b, m),
        _C.ctx2d.rotate(v),
        _C.ctx2d.beginPath(),
        _C.ctx2d.ellipse(0, -x / 2, g / 2, x / 2, 0, 0, 6.2832),
        _C.ctx2d.clip(),
        (_C.ctx2d.fillStyle = A),
        _C.ctx2d.fillRect(-g / 2, -x * 0.42, g, x * 0.42),
        _C.ctx2d.restore(),
        l &&
          l.width &&
          (_C.ctx2d.save(), (_C.ctx2d.imageSmoothingEnabled = !0), _C.ctx2d.drawImage(Iy("cratefr", l, u, d), c, s, o, i), _C.ctx2d.restore()),
        (_C.uiHitboxes.egg = { x: b - g / 2, y: m - x, w: g, h: x * 0.8 }));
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
    ((_C.ctx2d.fillStyle = "rgba(0,0,0,0.55)"),
      _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8),
      (_C.ctx2d.fillStyle = "rgba(10,12,20,0.96)"),
      _C.ctx2d.fillRect(n, l, t, e),
      (_C.ctx2d.strokeStyle = _C.tt),
      (_C.ctx2d.lineWidth = 1.5),
      _C.ctx2d.strokeRect(n + 0.5, l + 0.5, t - 1, e - 1),
      _C.drawPixelText("CAT EGG", _C.S / 2, l + 10, 1.8, _C.tt, 1, "T"));
    const o = _C.j.v119eEgg;
    if (o && o.width) {
      const m = (58 * o.width) / o.height;
      (_C.ctx2d.save(), (_C.ctx2d.imageSmoothingEnabled = !0), _C.ctx2d.drawImage(o, _C.S / 2 - m / 2, l + 32, m, 58), _C.ctx2d.restore());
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
      _C.drawPixelText(b, _C.S / 2, u + 1, _C.Tn(b, t - 20, 1.1, "S"), "rgb(255,150,120)", 1, "S");
    }
    const h = 100,
      y = 22,
      x = _C.S / 2 - h / 2,
      g = l + e - y - 10;
    ((_C.ctx2d.fillStyle = "#1c2a36"),
      _C.ctx2d.fillRect(x, g, h, y),
      (_C.ctx2d.strokeStyle = _C.tt),
      _C.ctx2d.strokeRect(x + 0.5, g + 0.5, h - 1, y - 1),
      _C.drawPixelText("CLOSE", _C.S / 2, g + (y - 7 * 1.3) / 2, 1.3, _C.tt, 1, "S"),
      (_C.uiHitboxes.eggPop = { x: n, y: l, w: t, h: e, rows: d, close: { x, y: g, w: h, h: y } }));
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
    ((_C.ctx2d.fillStyle = "rgba(8,10,18,0.95)"),
      _C.ctx2d.fillRect(o, i, l, n),
      (_C.ctx2d.strokeStyle = _C.Rn.bad ? "#ff8a7a" : _C.tt),
      (_C.ctx2d.lineWidth = 1.5),
      _C.ctx2d.strokeRect(o + 0.5, i + 0.5, l - 1, n - 1));
    let c = i + 13;
    for (const s of e) (_C.drawPixelText(s, _C.S / 2, c, 1.4, _C.Rn.bad ? "#ff8a7a" : _C.tt, 1, "S"), (c += 13));
    (_C.Rn.sticky && t >= _C.Rn.min && _C.drawPixelText("TAP TO CLOSE", _C.S / 2, c + 3, 1.1, _C.tt, 0.8, "S"),
      (_C.uiHitboxes.eggMsg = { txt: _C.Rn.txt, x: o, y: i, w: l, h: n, canClose: t >= _C.Rn.min }));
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
      window.REAL_APT && _C.currentScreen === "main" && !_C.Pi && !tc() ? void 0 : bM(),
      !_C.Gl && Ja() && Date.now() >= _C.be.hatchAt && _C.currentScreen === "main" && !_C.ee && !_C.Ae && !_C.K && !_C.Pi && cM(),
      fd && performance.now() - fd.t < 2600)
    ) {
      const t = fd.txt,
        e = _C.Tn(t, _C.S - 40, 1.4, "S");
      ((_C.ctx2d.fillStyle = "rgba(8,10,18,0.92)"),
        _C.ctx2d.fillRect(14, _C.X / 2 - 18, _C.S - 28, 36),
        (_C.ctx2d.strokeStyle = _C.tt),
        _C.ctx2d.strokeRect(14.5, _C.X / 2 - 17.5, _C.S - 29, 35),
        _C.drawPixelText(t, _C.S / 2, _C.X / 2 - 3.5 * e, e, _C.tt, 1, "S"),
        (_C.uiHitboxes.evictNote = { txt: t }));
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
      (_C.ctx2d.save(),
      (_C.ctx2d.imageSmoothingEnabled = !0),
      _C.ctx2d.drawImage(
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
      _C.ctx2d.restore()),
      (_C.uiHitboxes.aptArt = "home:" + e));
    const i = (u) => _C.bl(l, o[u]);
    {
      const u = i("play"),
        d = _C.isHomePaused(),
        h = (d ? _C.levelIndex : _C.Ke) + 1,
        y = d ? "CONTINUE LEVEL " + h : "LEVEL " + h;
      (_C._l("play", u.x, u.y, u.w, u.h, "PLAY", { level: h, check: y, owned: !0, cont: d }),
        (_C.uiHitboxes.check = { txt: d ? y : "CHECKPOINT: LEVEL " + (_C.Ke + 1), level: h, near: "play", short: y, cont: d }));
      const x = i("plaque");
      _C.uiHitboxes.plaque = { x: x.x, y: x.y, w: x.w, h: x.h, lab: "PLAY" };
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
    ((_C.uiHitboxes.rank = { txt: c, n: _C.Vn }), (_C.uiHitboxes.title = { txt: _C.getCurrentBossTier() }));
    const s = _C.isDaytimeHours();
    _C.ts &&
      !(_C.so && _C.ml) &&
      ((_C.ctx2d.fillStyle = s ? "rgba(10,14,30,0.16)" : "rgba(4,6,16,0.5)"), _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8));
    {
      const u = i("lightsw"),
        d = { ..._C.rd };
      (Object.assign(_C.rd, { x: u.x, y: u.y, w: Math.max(14, u.w), h: Math.max(22, u.h) }), _C.Fb(), Object.assign(_C.rd, d));
    }
    if (_C.xi && t - _C.xi.t < 150) {
      const u = Math.min(1, 1 - (t - _C.xi.t - 120) / 30),
        d = _C.z1(_C.xi.txt, _C.S - 24, [1.5, 1]);
      let h = 236;
      ((_C.ctx2d.fillStyle = `rgba(6,5,4,${(0.7 * Math.max(0, u)).toFixed(3)})`),
        _C.ctx2d.fillRect(8, h - 4, _C.S - 16, d.L.length * 12 + 22));
      for (const y of d.L) (_C.drawPixelText(y, _C.S / 2, h, d.sc, "rgb(255,220,120)", Math.max(0, u)), (h += 12));
      _C.drawPixelText("COMING SOON", _C.S / 2, h + 2, 1.5, "rgb(200,180,120)", Math.max(0, u));
    }
    (_C.f4(), _C.dy(), _C.Pb(), (_C.uiHitboxes._home = !0), (_C.uiHitboxes._mainY0 = 0), (_C.uiHitboxes.owned = { ..._C.wa }));
  }

function EM(t, e, n) {
    (_C.ctx2d.save(),
      _C.ctx2d.translate(t, e),
      _C.ctx2d.rotate(-0.18),
      (_C.ctx2d.fillStyle = "rgba(0,0,0,0.45)"),
      _C.ctx2d.fillRect(-n * 0.5 + 1.5, -n + 2, n, n * 2),
      (_C.ctx2d.fillStyle = "#1a1d22"),
      _C.ctx2d.fillRect(-n * 0.5, -n, n, n * 2),
      (_C.ctx2d.fillStyle = "#3a4048"),
      _C.ctx2d.fillRect(-n * 0.5, -n, n, 1));
    const l = 0.6 + 0.4 * Math.sin(performance.now() / 500);
    ((_C.ctx2d.fillStyle = `rgba(127,227,255,${(0.55 + 0.35 * l).toFixed(3)})`),
      _C.ctx2d.fillRect(-n * 0.5 + 1.5, -n + 3, n - 3, n * 2 - 7),
      (_C.ctx2d.fillStyle = "#0d2630"),
      _C.ctx2d.fillRect(-n * 0.5 + 3, -n + 6, n - 6, 2),
      _C.ctx2d.fillRect(-n * 0.5 + 3, -n + 10, n - 8, 2),
      _C.ctx2d.fillRect(-n * 0.5 + 3, -n + 14, n - 7, 2),
      (_C.ctx2d.fillStyle = "#5a616b"),
      _C.ctx2d.fillRect(-1.5, n - 3, 3, 1.5),
      _C.ctx2d.restore());
  }

function PM(t) {
    const r3d = !!(window.REAL_TENT && REAL_TENT.draw(_C.ctx2d, t, !_C.isDaytimeHours(), !!_C.Ae));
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
        (_C.ctx2d.save(), (_C.ctx2d.imageSmoothingEnabled = !0));
        const s = e.width / 1056;
        (_C.ctx2d.drawImage(e, n.sx * s, n.sy * s, n.sw * s, n.sh * s, 0, 0, _C.S, _C.X), _C.ctx2d.restore());
      }
      const l = (s) => _C.bl(n, eM[s]);
      o = l("play");
      i = l("pack");
      c = l("domicile");
    }
    _C.uiHitboxes.aptArt = "tent";
    _C._l("play", o.x, o.y, o.w, o.h, "PLAY", { owned: !0, tent: !0 });
    _C._l("pack", i.x, i.y, i.w, i.h, "ALBUMS", { owned: !0, tent: !0 });
    _C._l("domicile", c.x, c.y, c.w, c.h, "PHONE", { owned: !0, tent: !0 });
    if (!r3d) EM(c.x + c.w / 2, c.y + c.h / 2, 9);
    {
      const s = "EVICTED",
        f = "RENT IS OVERDUE. USE THE PHONE TO PAY.";
      ((_C.ctx2d.fillStyle = "rgba(8,8,12,0.82)"),
        _C.ctx2d.fillRect(10, 10, _C.S - 20, 44),
        (_C.ctx2d.strokeStyle = "#ff8a7a"),
        (_C.ctx2d.lineWidth = 1),
        _C.ctx2d.strokeRect(10.5, 10.5, _C.S - 21, 43),
        _C.drawPixelText(s, _C.S / 2, 17, 1.6, "#ff8a7a", 1, "T"),
        _C.drawPixelText(f, _C.S / 2, 37, _C.Tn(f, _C.S - 36, 1.1, "S"), _C.tt, 1, "S"),
        (_C.uiHitboxes.evictBanner = { t1: s, t2: f }));
    }
    if (_C.Ae) {
      const s = _C.uiHitboxes.play;
      _C.dy();
    }
    (c4(), (_C.uiHitboxes._home = !0), (_C.uiHitboxes.tent = !0), (_C.uiHitboxes._mainY0 = 0));
  }

function OM(t) {
    return (
      _C.Pi == null && (_C.Pi = _C.ud()),
      _C.Pi && !_C.ud() && ((_C.Pi = !1), (fd = { txt: "RENT PAID - WELCOME HOME", t: performance.now() })),
      typeof _C.refreshRentStatus == "function" && _C.refreshRentStatus(),
      _C.Pi
        ? ((_C.uiHitboxes._labels = []), PM(t), !0)
        : tc()
          ? ((_C.uiHitboxes._labels = []), (_C.ctx2d.fillStyle = "rgb(8,7,6)"), _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8), RM(t), !0)
          : !1
    );
  }

function CM(t, e) {
    return _C.Gl
      ? (Py(!0), !0)
      : _C.Rn && _C.Rn.sticky
        ? (performance.now() - _C.Rn.t >= _C.Rn.min && ((_C.Rn = null), _C.playSfxCue("tink", 0.4)), !0)
        : _C.mr
          ? ((e(_C.uiHitboxes.eggPop && _C.uiHitboxes.eggPop.close, 2) || !e(_C.uiHitboxes.eggPop, 0)) && ((_C.mr = null), _C.playSfxCue("tink", 0.4)), !0)
          : _C.Pi
            ? _C.Ae
              ? !0
              : e(_C.uiHitboxes.domicile, 0)
                ? ((_C.Le = null),
                  _C.startScreenTransition("iris", "domicile", { dir: "in", focus: _C.uiHitboxes.domicile }),
                  (_C.R.menu = _C.R.menu || []).push("tent>phone"),
                  !0)
                : e(_C.uiHitboxes.pack, 0)
                  ? ((_C.Il = null),
                    (_C.Ut = null),
                    (_C.l0 = !0),
                    _C.startScreenTransition("iris", "albums", { focus: _C.uiHitboxes.pack }),
                    (_C.R.menu = _C.R.menu || []).push("tent>albums"),
                    !0)
                  : (e(_C.uiHitboxes.play, 0) && (_C.uy(), (_C.R.menu = _C.R.menu || []).push("tent>zipper")), !0)
            : Ja() && e(_C.uiHitboxes.pet, 0) && (_C.kf(), Ja())
              ? ((_C.mr = { t: performance.now() }),
                _C.ensureAudioContext(),
                (_C.dt += 1),
                _C.playSfxCue("tink", 0.6),
                (_C.R.menu = _C.R.menu || []).push("main>eggpop"),
                !0)
              : !1;
  }

function FM(t) {
    if (_C.currentScreen !== "main" || _C.Pi || _C.Gl || _C.mr || (_C.Rn && _C.Rn.sticky) || _C.ee || _C.Ae || _C.K) return -1;
    const e = _C.uiHitboxes.cats || [];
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
    return (_C.ensureAudioContext(), _C.nc("tap"), (_C.R.v119e = _C.R.v119e || []).push("cat grab"), !0);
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
        !(_C.currentScreen !== "main" || _C.K || _C.ee || _C.Ae || _C.mr || _C.Gl || !_C.ut || _C.ut.state !== "running") &&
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
            _C.scheduleEconomySave(),
            (_C.zn.own[t] = !0),
            (_C.zn.cur = t),
            _C.ky(),
            _C.ka("SOLD! MOVED IN"),
            (_C.dt += 2),
            _C.playSfxCue("coin", _C.Bb),
            (_C.R.web = _C.R.web || []).push({ home: t, total: e.price }),
            !0)
      : !1;
  }

function WM(t) {
    return t !== "original" && !_C.zn.own[t]
      ? !1
      : ((_C.zn.cur = t), _C.ky(), _C.ka(t === "original" ? "MOVED BACK" : "MOVED IN"), (_C.dt += 1), _C.playSfxCue("tink", 0.6), !0);
  }

function _M() {
    const t = "homes",
      e = _C.Ti[t],
      n = _C.j.storeHomes;
    ((_C.uiHitboxes.webBtns = []),
      (_C.uiHitboxes.webSite = t),
      (_C.uiHitboxes.webPage = _C.ne),
      (_C.uiHitboxes.homesRows = []),
      (_C._n[t] = _C.at(_C._n[t], 0, _C.$a())),
      (_C.ctx2d.fillStyle = e.bg),
      _C.ctx2d.fillRect(-4, -4, _C.S + 8, _C.X + 8),
      _C.ctx2d.save(),
      _C.ctx2d.beginPath(),
      _C.ctx2d.rect(0, _C.Te, _C.S, _C.X - _C.Te),
      _C.ctx2d.clip());
    const l = _C.Te - _C._n[t];
    n && n.width && (_C.ctx2d.save(), (_C.ctx2d.imageSmoothingEnabled = !0), _C.ctx2d.drawImage(n, 0, l, _C.S, _C.ns), _C.ctx2d.restore());
    const o = (f) => [f[0] * _C.ve, l + f[1] * _C.ve, f[2] * _C.ve, f[3] * _C.ve];
    if (
      ((_C.ctx2d.fillStyle = "rgb(9,18,35)"),
      _C.ctx2d.fillRect(296 * _C.ve, l + 1230 * _C.ve, 128 * _C.ve, 36 * _C.ve),
      _C.Kb.forEach((f, u) => {
        const d = o(HM[u]),
          h = _C.j["v119ePhoto_" + f.id];
        if (h && h.width) {
          (_C.ctx2d.save(), (_C.ctx2d.imageSmoothingEnabled = !0));
          const H = d[2] / d[3],
            I = h.width / h.height;
          let D = h.width,
            W = h.height;
          (I > H ? (D = W * H) : (W = D / H),
            _C.ctx2d.drawImage(h, (h.width - D) / 2, (h.height - W) / 2, D, W, d[0], d[1], d[2], d[3]),
            _C.ctx2d.restore());
        }
        const y = o(BM[u]),
          x = y[0] + y[2] / 2,
          g = !!_C.zn.own[f.id],
          b = _C.zn.cur === f.id,
          m = _C.Tn(f.name, y[2] - 14, 1.3, "S"),
          k = 9 * m + 6 + 12 + 6 + 22,
          v = y[1] + (y[3] - k) / 2;
        (_C.drawPixelText(f.name, x, v, m, _C.tt, 1, "S"),
          g ? _C.drawPixelText("OWNED", x, v + 9 * m + 6, 1.3, _C.tt, 0.85, "S") : _C.q0(f.price, x, v + 9 * m + 6, 1.5));
        const A = v + 9 * m + 6 + 12 + 6,
          T = Math.min(y[2] - 20, 112),
          C = x - T / 2;
        (b
          ? _C.Ge(t, "cur:" + f.id, C, A, T, 22, "CURRENT HOME", { fill: "#2a3a52", labCol: _C.tt, off: !1 })
          : g
            ? _C.Ge(t, "move:" + f.id, C, A, T, 22, "MOVE IN", { fill: "#7fe3ff", labCol: "#0b1426" })
            : _C.Ge(t, "buy:" + f.id, C, A, T, 22, "BUY", { fill: "#ffb347", labCol: "#1b1206" }),
          _C.uiHitboxes.homesRows.push({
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
    _C.uiHitboxes.webCartIcon = { x: i[0], y: i[1], w: i[2], h: i[3], n: 0, deco: !0 };
    const c = _C.$a();
    if (c > 0) {
      const f = ((_C.X - _C.Te) * (_C.X - _C.Te)) / _C.ns,
        u = _C.Te + ((_C.X - _C.Te - f) * _C._n[t]) / c;
      ((_C.ctx2d.fillStyle = "rgba(255,255,255,0.35)"), _C.ctx2d.fillRect(_C.S - 3, u, 2, f));
    }
    (_C.ctx2d.restore(),
      (_C.ctx2d.fillStyle = "#0d0a14"),
      _C.ctx2d.fillRect(0, 0, _C.S, 44),
      _C.Ge(t, "back", 6, 6, 44, 18, "BACK", { fill: "#2a2436", labCol: _C.tt, s: 1.2 }),
      (_C.ctx2d.fillStyle = "#2a2436"),
      _C.ctx2d.fillRect(56, 6, 176, 18));
    const s = _C.Tn(e.name, 168, 1.2, "S");
    (_C.drawPixelText(e.name, 144, 10, s, _C.tt, 1, "S"),
      _C.Ge(t, "close", _C.S - 26, 6, 20, 18, "X", { fill: "#c8403a", labCol: "#ffffff", s: 1.2 }),
      (_C.ctx2d.fillStyle = "#1c1628"),
      _C.ctx2d.fillRect(6, 27, 276, 14),
      (_C.ctx2d.strokeStyle = e.edge),
      _C.ctx2d.strokeRect(6.5, 27.5, 275, 13),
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
})();
