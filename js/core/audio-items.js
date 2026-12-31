// Save/load snapshots (buildSaveSnapshot, loadSavedRun, restoreSaveSnapshot, flushAllSaves), ball items, WebAudio SFX (playSfxCue, playSampledSfx) & pixel text draw (drawPixelText)
(function () {
  "use strict";
  const _C = (window._YDTB_CORE = window._YDTB_CORE || {});

  _C.R5 = R5;
  _C.Ss = Ss;
  _C.Gi = Gi;
  _C.I5 = I5;
  _C.getCurrentBossTier = getCurrentBossTier;
  _C.saveCheckpoint = saveCheckpoint;
  _C.isHomePaused = isHomePaused;
  _C.H5 = H5;
  _C.buildSaveSnapshot = buildSaveSnapshot;
  _C.oi = oi;
  _C.B5 = B5;
  _C.restoreSaveSnapshot = restoreSaveSnapshot;
  _C.loadSavedRun = loadSavedRun;
  _C.flushAllSaves = flushAllSaves;
  _C._5 = _5;
  _C.oh = oh;
  _C.Y5 = Y5;
  _C.lh = lh;
  _C.G5 = G5;
  _C.getLevelConfig = getLevelConfig;
  _C.Zw = Zw;
  _C.e6 = e6;
  _C.ensureAudioContext = ensureAudioContext;
  _C.playNoiseBurst = playNoiseBurst;
  _C.playToneOsc = playToneOsc;
  _C.Kf = Kf;
  _C.playSampledSfx = playSampledSfx;
  _C.n6 = n6;
  _C.playThunder = playThunder;
_C.loadSampledSfx = function () { uh(); };
  _C.playDoorRattle = playDoorRattle;
  _C.playDoorSlam = playDoorSlam;
  _C.Uf = Uf;
  _C.r6 = r6;
  _C.s6 = s6;
  _C.c6 = c6;
  _C.playSfxCue = playSfxCue;
  _C.stopAmbientLoop = stopAmbientLoop;
  _C.u6 = u6;
  _C.playPcPowerClick = playPcPowerClick;
  _C.hh = hh;
  _C.h6 = h6;
  _C.Tc = Tc;
  _C.ph = ph;
  _C.jf = jf;
  _C.ii = ii;
  _C.wt = wt;
  _C.Ir = Ir;
  _C.ex = ex;
  _C.an = an;
  _C.nx = nx;
  _C.drawPixelText = drawPixelText;

_C.ks = null;
var wu = null;

{
    const t = new URLSearchParams(location.search).get("gs");
    t && (wu = +t >>> 0 || 1);
  }

function Vw(t) {
    return wu != null ? ((_C.ks = wu), (wu = null), _C.ks) : ((t || _C.ks == null) && (_C.ks = _C.r5()), _C.ks);
  }

_C.Qd = 1323;

_C.Wi = null;

{
    const t = new URLSearchParams(location.search).get("l3");
    t && (_C.Wi = +t >>> 0 || 1);
  }

function bT(t) {
    return ((t || !_C.Wi) && (_C.Wi = _C.r5()), _C.Wi);
  }

_C.Pr = [
      { id: "ball", name: "EXTRA BALL", price: 10, stock: 3, desc: "+1 BALL, CARRIES OVER" },
      { id: "heavy", name: "HEAVY BALL", price: 30, stock: 2, desc: "3X WEIGHT, CARRIES OVER" },
      { id: "feather", name: "FEATHER BALL", price: 15, stock: 3, desc: "FLOATS DOWN, LIGHT HITS" },
      { id: "grenade", name: "GRENADE", price: 50, stock: 1, desc: "BLASTS THE STRONGEST LAYER" },
      { id: "acid", name: "ACID BALLOON", price: 25, stock: 1, desc: "MELTS ANY MATERIAL" },
      { id: "gold", name: "GOLD BALL", price: 40, stock: 2, desc: "BREAKS GLASS AND PLATFORMS" },
      { id: "barH", name: "H BARRIER", price: 35, stock: 2, desc: "TAP TO PLACE A FLAT LEDGE" },
      { id: "barT", name: "TILT BARRIER", price: 35, stock: 2, desc: "TAP TO PLACE A 32 DEG LEDGE" },
      { id: "laser", name: "WRIST LASER", price: 500, stock: 1, desc: "AIM GUIDE, KEEP IT ALL RUN", once: !0 },
    ];
_C.A5 = 2.8;
const wT = { baseR: 40, perT: 4, dmgMul: 1.5, splash: 0.25, push: 7, pushR: 110 };
_C._i = { R: 64, dmg: 24, pushR: 100, push: 9, water: 1.25, craterK: 0.5, cupDmg: 0.75, cupPush: 2.2 };
_C.Kw = [
      { W: 3, S: 3, T: 4 },
      { W: 6, S: 3, T: 8 },
      { W: 3.75, S: 3.5, T: 5 },
    ];
const qd = { v0: 4.5, k: 0.5 };
_C.$e = {
      count: [60, 120],
      cell: 2,
      cells: 5,
      eat: 0.22,
      spread: 7,
      join: 12,
      flowP: 0.7,
      diag: 0.3,
      sliver: 5,
      drain: 0.35,
      eatSide: 0.15,
      g: 0.25,
      vmax: 8,
      flow: 0.6,
      fade: [30, 90],
      sink: 4.5,
      shardHP: 1 / 8,
      life: 720,
    };
_C.Or = (t) => Math.round(t * 4) / 4;
_C.vu = (t) => t.S * (2.75 + 0.25 * t.T);
_C.Zd = (t, e) => (t.S <= 0 ? 0 : e > 0 ? Math.ceil(_C.vu(t) / e - 1e-9) : 1 / 0);
_C.g0 = { v0: 1.5, dur: 180, rest: 0.15, restF: 12 };
const Uw = _C.Oe + "v24.layout";
_C.T5 = "side";

try {
    localStorage.removeItem(Uw);
  } catch {}

let vT = !1;
_C.Yi = null;
_C.Do = !1;
_C.Ho = !1;
_C.Bo = 0;
_C.Ea = 0;

new URLSearchParams(location.search).get("tabs") === "open" && ((_C.Do = _C.Ho = !0), (_C.Bo = _C.Ea = 1));

function R5(t) {
    return _C.T5;
  }

_C.Xw = 30;

_C.El = [];

_C.Pa = () => _C.El.reduce((t, e) => t + (e.done ? 0 : 1), 0);
_C.ku = 3;
const kT = (t) => Math.round(7 + ((t - 1) * 37) / 9);

function Ss(t, e) {
    if (!(t.S > 0)) return Math.round(7 + ((t.T - 1) * 37) / 9);
    e = e > 0 ? e : 1;
    const n = Math.ceil((t.S * (2.75 + 0.25 * t.T)) / e - 1e-9);
    return Math.max(6, Math.round((44 * Math.min(n, 16)) / 16));
  }

const ST = 44;
const MT = 752;
const AT = 4;
_C.SAVE_KEY_SETTINGS = _C.Oe + "v33.settings";
_C.Ot = { sound: !0, vol: 0.8, shake: !0, vib: !0 };

try {
    Object.assign(_C.Ot, JSON.parse(localStorage.getItem(_C.SAVE_KEY_SETTINGS) || "{}"));
  } catch {}

function Gi() {
    try {
      localStorage.setItem(_C.SAVE_KEY_SETTINGS, JSON.stringify(_C.Ot));
    } catch {}
    E5();
  }

function E5() {
    _C.$l && (_C.$l.gain.value = _C.Ot.sound ? 0.55 * _C.Ot.vol : 0);
  }

_C.eh = _C.Oe + "camMode";

_C.cameraMode = "always";
_C.Wo = null;

try {
    _C.cameraMode = localStorage.getItem(_C.eh) === "never" ? "never" : "always";
  } catch {}

_C.Su = _C.Oe + "v22.cfg.L";
_C.P5 = _C.Oe + "v22.bank";
_C.O5 = _C.Oe + "v22.level";
_C.C5 = _C.Oe + "v22.prog";
_C.F5 = _C.Oe + "v22.skin";
_C.Mu = 0;

_C.runBank = _C.Mu;
let TT = !1;

try {
    for (const t of [_C.P5, _C.O5, _C.C5, _C.Oe + "v23.entry", _C.bw, _C.Su + 1, _C.Su + 2, _C.Su + 3]) localStorage.removeItem(t);
  } catch {}

function I5() {}

_C.SAVE_KEY_CHECKPOINT = _C.Oe + "v82.check";
_C.SAVE_KEY_RUN = _C.Oe + "v82.run";
_C.Pl = 3;
_C.Au = 15;
const L5 = [
      "LAME",
      "OKAY",
      "SOLID",
      "KINDA COOL",
      "PRETTY COOL",
      "ACTUALLY COOL",
      "DOPE",
      "AWESOME",
      "EPIC",
      "AMAZING",
      "LEGENDARY",
      "GODLIKE",
      "ALIEN",
    ];

_C.Ke = 0;
_C.Vn = 0;
_C.Pn = _C.Pl;

function getCurrentBossTier() {
    return L5[Math.min(Math.max(0, _C.Vn | 0), L5.length - 1)];
  }

function saveCheckpoint() {
    try {
      localStorage.setItem(_C.SAVE_KEY_CHECKPOINT, JSON.stringify({ level: _C.Ke, bosses: _C.Vn }));
    } catch {}
  }

function D5() {
    try {
      const t = JSON.parse(localStorage.getItem(_C.SAVE_KEY_CHECKPOINT) || "null");
      t &&
        typeof t == "object" &&
        (isFinite(+t.level) && (_C.Ke = _C.at(+t.level | 0, 0, _C.dn - 1)),
        isFinite(+t.bosses) && (_C.Vn = Math.max(0, +t.bosses | 0)));
    } catch {}
  }

_C.Oa = !1;
_C.b0 = null;

function zw() {
    return !_C.Se;
  }

function isHomePaused() {
    return !!_C.Oa;
  }

function H5() {
    if (!zw()) return;
    const t = _C.at(_C.levelIndex + 1, 0, _C.dn - 1);
    (t > _C.Ke && (_C.Ke = t), _C.Vn++, _C.saveCheckpoint(), typeof _C.oi == "function" && _C.oi());
  }

function buildSaveSnapshot() {
    return {
      v: 82,
      level: _C.levelIndex,
      bank: _C.runBank,
      entryBank: _C.li,
      entryLaser: _C.di,
      laserOwned: _C.Qn,
      carry: JSON.parse(JSON.stringify(_C.pa || { balls: 0, inv: [], boost: null })),
      ballsLeft: _C.ballsLeft,
      inv: [..._C.Me],
      extraBalls: _C.ci,
      nextBoost: _C.Ya,
      sel: _C.ae,
      prog: JSON.parse(JSON.stringify(_C.Ce)),
      redoLeft: _C.Pn,
      checkLevel: _C.Ke,
      bossesBeaten: _C.Vn,
      gsd: _C.ks,
      l3s: _C.Wi,
      earned: _C.levelEarned,
      inPlay: !_C.currentScreen && !_C.Se && !_C.Oa,
      homePaused: !!_C.Oa,
      state: _C.dropState,
      modal: (_C.K && _C.K.kind) || null,
      creatures: window.YDTB_CREATURE_SAVE ? window.YDTB_CREATURE_SAVE.toJSON() : null,
    };
  }

_C.Tu = !1;

function oi() {
    if (!(_C.Se || _C.Tu))
      try {
        (_C.saveCheckpoint(), localStorage.setItem(_C.SAVE_KEY_RUN, JSON.stringify(_C.buildSaveSnapshot())));
      } catch {}
  }

function B5(t, e) {
    if (((e = e || {}), !t || t.v !== 82)) return !1;
    if (
      (isFinite(+t.level) && (_C.levelIndex = _C.at(+t.level | 0, 0, _C.dn - 1)),
      isFinite(+t.bank) && (_C.runBank = +t.bank),
      isFinite(+t.entryBank) && (_C.li = +t.entryBank),
      t.entryLaser != null && (_C.di = !!t.entryLaser),
      t.laserOwned != null && (_C.Qn = !!t.laserOwned),
      t.carry &&
        typeof t.carry == "object" &&
        (_C.pa = { balls: t.carry.balls | 0, inv: [...(t.carry.inv || [])], boost: t.carry.boost || null }),
      Array.isArray(t.prog) && t.prog.length)
    ) {
      _C.Ce = _C.w0();
      for (let n = 0; n < Math.min(_C.Ce.length, t.prog.length); n++)
        t.prog[n] &&
          (_C.Ce[n] = { earned: +t.prog[n].earned || 0, reached: !!t.prog[n].reached, stayed: !!t.prog[n].stayed });
    }
    return (
      isFinite(+t.redoLeft) && (_C.Pn = _C.at(+t.redoLeft | 0, 0, _C.Pl)),
      isFinite(+t.checkLevel) && (_C.Ke = _C.at(+t.checkLevel | 0, 0, _C.dn - 1)),
      isFinite(+t.bossesBeaten) && (_C.Vn = Math.max(0, +t.bossesBeaten | 0)),
      t.gsd != null && (_C.ks = t.gsd),
      t.l3s != null && (_C.Wi = t.l3s),
      isFinite(+t.earned) && (_C.levelEarned = +t.earned),
      "homePaused" in t && (_C.Oa = !!t.homePaused),
      !0
    );
  }

function restoreSaveSnapshot(t) {
    (Array.isArray(t.inv) && (_C.Me = [...t.inv]),
      isFinite(+t.ballsLeft) && (_C.ballsLeft = +t.ballsLeft),
      isFinite(+t.extraBalls) && (_C.ci = +t.extraBalls),
      "nextBoost" in t && (_C.Ya = t.nextBoost || null),
      t.sel && typeof _C.c1 == "function" && (_C.ya(t.sel) > 0 ? (_C.ae = t.sel) : _C.xa()),
      window.YDTB_CREATURE_SAVE && window.YDTB_CREATURE_SAVE.fromJSON(t.creatures || null));
  }

function jw() {
    return !(Jw || _C.Ts.get("level") || _C.Ts.has("dev"));
  }

function loadSavedRun() {
    if ((D5(), !jw())) return null;
    try {
      const t = JSON.parse(localStorage.getItem(_C.SAVE_KEY_RUN) || "null");
      return _C.B5(t) ? t : null;
    } catch {
      return null;
    }
  }

function flushAllSaves() {
    if (!_C.Tu) {
      try {
        typeof _C.oi == "function" && _C.oi();
      } catch {}
      try {
        typeof _C.Aa == "function" && _C.$ && _C.$.open && _C.Aa(!0);
      } catch {}
      try {
        window.YDTB_CREATURE_SAVE && window.YDTB_CREATURE_SAVE.flush();
      } catch {}
    }
  }

function _5() {
    return { x: 3, y: 3, w: 44, h: 18, lab: "MENU" };
  }

function oh(t) {
    return !1;
  }

function RT() {
    const t = _C._5(),
      e = _C.nt && _C.nt.homeBtn;
    (_C.ctx2d.setTransform(2, 0, 0, 2, 0, 0),
      (_C.ctx2d.fillStyle = "rgba(0,0,0,0.7)"),
      _C.ctx2d.fillRect(t.x + 1, t.y + 1, t.w, t.h),
      (_C.ctx2d.fillStyle = e ? "rgba(40,32,16,0.96)" : "rgba(12,10,8,0.92)"),
      _C.ctx2d.fillRect(t.x, t.y, t.w, t.h),
      (_C.ctx2d.fillStyle = "rgb(236,190,90)"),
      _C.ctx2d.fillRect(t.x, t.y, t.w, 1),
      _C.ctx2d.fillRect(t.x, t.y + t.h - 1, t.w, 1),
      _C.ctx2d.fillRect(t.x, t.y, 1, t.h),
      _C.ctx2d.fillRect(t.x + t.w - 1, t.y, 1, t.h),
      _C.drawPixelText("MENU", t.x + t.w / 2, t.y + 4, 1.5, e ? "#C9F6FF" : _C.tt, 1, "T"),
      (_C.uiHitboxes.homeBtn = t));
  }

function Y5() {
    _C.currentScreen ||
      (_C.K && _C.K.kind === "homePause") ||
      ((_C.K = { kind: "homePause", f: _C.simFrame, prev: _C.K && _C.K.kind !== "homePause" ? _C.K : null }), _C.playSfxCue("tink", 0.5));
  }

function lh() {
    if (_C.kr) {
      _C.n5();
      return;
    }
    ((_C.Oa = !0),
      (_C.K = null),
      (_C.He = !1),
      (_C.Ae = null),
      typeof _C.ue == "function" && _C.vl && _C.ue(),
      (_C.b0 = _C.buildSaveSnapshot()),
      _C.oi(),
      (_C.currentScreen = "main"),
      _C.playSfxCue("clink", 0.8),
      (_C.R.menu = _C.R.menu || []).push("play>home"));
  }

function G5() {
    const t =
      _C.b0 ||
      (function () {
        try {
          return JSON.parse(localStorage.getItem(_C.SAVE_KEY_RUN) || "null");
        } catch {
          return null;
        }
      })();
    ((_C.Oa = !1),
      (_C.K = null),
      (_C.He = !1),
      (_C.gn = _C.gn),
      (_C.B = _C.getLevelConfig(_C.levelIndex, !1)),
      _C.rebuildLevelPhysics(),
      t && _C.restoreSaveSnapshot(t),
      (_C.currentScreen = null),
      _C.oi(),
      (_C.R.menu = _C.R.menu || []).push("home>play"));
  }

_C.V5 = [
      { x: 30, scale: 1, value: 25 },
      { x: 123, scale: 2, value: 10 },
      { x: 235, scale: 1.25, value: 50 },
    ];
_C.ah = () => _C.at(_C.B.water && _C.B.water.resistance != null ? _C.B.water.resistance : 0.5, 0, 1);
const Jw = new URLSearchParams(location.search).has("fresh");
_C.dn = 200;
_C.w0 = () => Array.from({ length: _C.dn }, () => ({ earned: 0, reached: !1, stayed: !1 }));

_C.levelIndex = 0;
_C.Ce = _C.w0();

try {
    D5();
  } catch {}

{
    const t = new URLSearchParams(location.search).get("level");
    if (t) {
      const e = +t - 1;
      e >= 0 && e < _C.dn && (_C.levelIndex = e);
    }
  }

const ET = _C.Oe + "v23.entry";

_C.li = _C.runBank;

function PT() {}

function OT() {}

_C.K5 = () => (_C.B.complexity != null ? _C.B.complexity : _C.levelIndex === 1 ? 1.1 : 1);

_C.Se = !1;
_C.Ue = !1;
_C.Gf = 1;
_C.te = null;
_C.Xe = null;

const Qw = (() => {
      const t = { pane: 5, target: 3, hard: 4, bumper: 2, mbumper: 2 };
      for (const e in _C.sl) e in t || (t[e] = 1);
      return t;
    })();
_C.U5 = (t) => {
      const e = new Set((t.objs || []).map((n) => (n.sticky ? "goo" : n.k === "star" ? "stars" : n.k)));
      return (
        (t.bumpers || []).forEach((n) => e.add(n.mv ? "mbumper" : "bumper")),
        (t.layers || []).some((n) => n.boss) && e.add("boss"),
        t.wind && e.add("wind"),
        ((t.cups || []).some((n) => n.move && t.lvl) || (t.objs || []).some((n) => n.floorMover)) && e.add("movecup"),
        e
      );
    };

function qw() {
    let t = null;
    for (let e = 0; e < 400; e++) {
      const n = (_C.Gf * 7919 + e * 104729) >>> 0 || 1;
      t = _C.generateBossArt(10, _C.createSeededRng(n ^ 98484446), n, 1, Qw);
      const l = _C.U5(t);
      if (
        ((t.devMiss = Object.keys(_C.sl).filter((o) => !["pane", "target", "hard"].includes(o) && !l.has(o))),
        !t.devMiss.length)
      )
        break;
    }
    return (
      (t.name = "DEV LEVEL"),
      (t.dev = !0),
      (t.balls = 99),
      (t.gen = { seed: t.genSeed, dev: !0 }),
      (t.complexity = +(t.attrs.spent / _C.bn.p1).toFixed(2)),
      t
    );
  }

function getLevelConfig(t, e) {
    if (_C.kr && _C.Se && !_C.Ue && _C.te == null && _C.Xe == null) return JSON.parse(JSON.stringify(_C.kr));
    if (_C.Ue) return qw();
    if (_C.Xe != null) return _C.Er()[_C.Xe].cfg();
    if (_C.te != null) return _C.Hn[_C.te].cfg();
    if (_C.yu && t >= 3 && (t + 1) % _C.yu === 0) return _C.pc(t + 1);
    if (t === 2) {
      const n = _C.i5(_C.Wi || _C.Qd);
      return (
        (!_C.Wi || _C.Wi === _C.Qd) && _C.a5(n),
        (n.complexity = +((n.layers.length + n.cups.length + n.bumpers.length + 1) / _C.bn.p1).toFixed(2)),
        n
      );
    }
    if (t === 3) {
      const n = _C.Ra(4),
        l = (n.objs || []).find((o) => o.k === "shot");
      return (l && (l.value = 100), _C.Yd(n, 4));
    }
    if (t === 4) {
      const n = _C.Yd(_C.Ra(7), 5, 5);
      return (n.wzone && (n.wzone.pause = 2), n);
    }
    if (t >= 5 && t <= 8) return _C.Yd(_C.p0(t + 1), t + 1);
    if (t === 9) return _C.U4();
    if (t === 19) return _C.Aw(20);
    if (t >= 10 && t <= 18) return _C.jA(t + 1);
    if (t >= 20) {
      const n = _C.S5(t, Vw(e));
      return ((n.name = "LEVEL " + (t + 1)), (n.lvl = t + 1), n);
    }
    return JSON.parse(JSON.stringify(_C.Tr[t]));
  }

_C.B = _C.getLevelConfig(_C.levelIndex);

_C.co = () => (_C.B && _C.B.debt != null ? _C.B.debt : (_C.Tr[Math.min(_C.levelIndex, _C.Tr.length - 1)] || {}).debt);
_C.ih = () => _C.co();
_C.Xt = () => {
      const t = _C.Tr[Math.min(_C.levelIndex, _C.Tr.length - 1)] || _C.Tr[0];
      return { ...t, name: (_C.B && _C.B.name) || t.name || "LEVEL " + (_C.levelIndex + 1), goal: _C.co(), debt: _C.co(), gen: _C.levelIndex >= 3 };
    };
_C.jl = () => _C.levelIndex >= _C.dn - 1;

_C.$t = [];

_C.X5 = 52;
_C.wn = () => _C.no - _C.X + _C.X5;

_C.rh = 441;
_C.boardCups = [];
_C.ca = [];
_C.Ru = [];

_C.Et = 10.1;
_C.Ms = 154.25;
_C.Re = 105.25;
const CT = 0.001;
_C.Vi = 0.0025;
_C.fo = 0.001;
_C.z5 = 0.55;
_C.j5 = { friction: 0.05, frictionStatic: 0.05 };
_C.Vf = { steps: 15, ang: 0.61, vmax: 0.35, push: 0.9 };

function Zw() {
    if (!(!_C.activeBalls || _C.activeBalls.length < 2))
      for (const t of _C.activeBalls) {
        if (!t || t.isStatic || t.isSensor) continue;
        let e = null;
        for (const l of _C.activeBalls) {
          if (l === t || !l || l.isSensor) continue;
          const o = t.position.x - l.position.x,
            i = l.position.y - t.position.y,
            c = Math.hypot(o, i),
            s = _C.Et * ((t.sc || 1) + (l.sc || 1));
          if (i > 0 && c < s + 0.8 && Math.abs(o) < c * Math.sin(_C.Vf.ang)) {
            e = l;
            break;
          }
        }
        const n = Math.hypot(t.velocity.x, t.velocity.y);
        if (e && n < _C.Vf.vmax) {
          if (((t.stackN = (t.stackN || 0) + 1), t.stackN >= _C.Vf.steps && (t.stackTry || 0) < 3)) {
            t.stackTry = (t.stackTry || 0) + 1;
            let l = Math.sign(t.position.x - e.position.x);
            (l || (l = t.id % 2 ? 1 : -1),
              t.isSleeping && typeof Sleeping < "u" && Sleeping.set(t, !1),
              _C.ot.setVelocity(t, { x: t.velocity.x + l * _C.Vf.push, y: t.velocity.y }),
              (t.stackN = 0),
              (_C.R.unstack = (_C.R.unstack || 0) + 1));
          }
        } else e || ((t.stackN = 0), (t.stackTry = 0));
      }
  }

_C.As = { v0: 0.15, w0: 0.02, vKeep: 0.6, hold: 120, cap: 12 };
_C.uo = {
      sides: 64,
      friction: 0.35,
      frictionStatic: 0.45,
      frictionAir: 5e-4,
      roll: 0.008,
      wLin: 0.025,
      wQuad: 0.008,
      wAng: 0.03,
    };
_C.It = document.getElementById("c");
_C.ctx2d = _C.It.getContext("2d");
_C.Eu = document.createElement("canvas");

((_C.Eu.width = 576), (_C.Eu.height = 1024));

_C.$n = _C.Eu.getContext("2d");
_C.sh = document.createElement("canvas");
_C.t6 = _C.sh.getContext("2d");

[_C.ctx2d, _C.$n].forEach((t) => (t.imageSmoothingEnabled = !1));

_C.v0 = document.getElementById("wrap");
_C.Ts = new URLSearchParams(location.search);



_C.k0 = _C.Ts.has("seed") ? +_C.Ts.get("seed") : (Math.random() * 1e9) | 0;
_C._ = _C.createSeededRng(_C.k0);

_C.at = (t, e, n) => (t < e ? e : t > n ? n : t);

function ch() {
    window.GAME && GAME.ready && typeof _C.U0 == "function" && _C.U0();
    const t = Math.min(innerWidth / _C.S, innerHeight / _C.X);
    ((_C.v0.style.width = _C.S * t + "px"), (_C.v0.style.height = _C.X * t + "px"));
  }

(addEventListener("resize", () => {
    (ch(), window.GAME && GAME.ready && _C.currentScreen && _C.renderMenuFrame());
  }),
    addEventListener("orientationchange", () => {
      (ch(), window.GAME && GAME.ready && _C.currentScreen && _C.renderMenuFrame());
    }),
    ch());

_C.j = {};

function e6(t) {
    const e = Object.keys(ASSETS);
    let n = e.length;
    e.forEach((l) => {
      const o = new Image();
      ((o.onload = () => {
        --n === 0 && t();
      }),
        (o.src = ASSETS[l]),
        (_C.j[l] = o));
    });
  }

const FT = (ASSETS.__meta, null);

_C.ut = null;
_C.$l = null;
let Sc = null;
_C.dt = 0;

function ensureAudioContext() {
    if (_C.ut) {
      _C.ut.state === "suspended" && _C.ut.resume().catch(() => {});
      return;
    }
    try {
      ((_C.ut = new (window.AudioContext || window.webkitAudioContext)()),
        (_C.$l = _C.ut.createGain()),
        (_C.$l.gain.value = 0.55),
        E5(),
        _C.$l.connect(_C.ut.destination),
        (Sc = _C.ut.createBuffer(1, _C.ut.sampleRate, _C.ut.sampleRate)));
      const t = Sc.getChannelData(0);
      for (let e = 0; e < t.length; e++) t[e] = Math.random() * 2 - 1;
    } catch {
      _C.ut = null;
    }
    _C.ut && uh();
  }

function playNoiseBurst(t, e, n, l, o, i = 0, c) {
    if (!_C.ut) return;
    const s = _C.ut.currentTime + i,
      f = _C.ut.createBufferSource();
    f.buffer = Sc;
    const u = _C.ut.createBiquadFilter();
    ((u.type = e),
      u.frequency.setValueAtTime(n, s),
      c && u.frequency.exponentialRampToValueAtTime(c, s + t),
      (u.Q.value = l));
    const d = _C.ut.createGain();
    (d.gain.setValueAtTime(o, s),
      d.gain.exponentialRampToValueAtTime(8e-4, s + t),
      f.connect(u),
      u.connect(d),
      d.connect(_C.$l),
      f.start(s, Math.random() * 0.5),
      f.stop(s + t + 0.05));
  }

function playToneOsc(t, e, n, l = "sine", o = 0, i) {
    if (!_C.ut) return;
    const c = _C.ut.currentTime + o,
      s = _C.ut.createOscillator();
    ((s.type = l), s.frequency.setValueAtTime(t, c), i && s.frequency.exponentialRampToValueAtTime(i, c + e));
    const f = _C.ut.createGain();
    (f.gain.setValueAtTime(8e-4, c),
      f.gain.linearRampToValueAtTime(n, c + 0.004),
      f.gain.exponentialRampToValueAtTime(8e-4, c + e),
      s.connect(f),
      f.connect(_C.$l),
      s.start(c),
      s.stop(c + e + 0.05));
  }

const Mc = {
      smp: {
        mouse: "./assets/snd_001_mouse.ogg",
        kb: "./assets/snd_002_kb.ogg",
        meowTap: "./assets/snd_003_meowTap.ogg",
        meowLong: "./assets/snd_004_meowLong.ogg",
        meowMew: "./assets/snd_005_meowMew.ogg",
        meowMrrp: "./assets/snd_006_meowMrrp.ogg",
        meowThrowSoft: "./assets/snd_007_meowThrowSoft.ogg",
        meowThrowHard: "./assets/snd_008_meowThrowHard.ogg",
        meowWander1: "./assets/snd_009_meowWander1.ogg",
        meowWander2: "./assets/snd_010_meowWander2.ogg",
        cardPick: "./assets/snd_011_cardPick.ogg",
        cardPlace: "./assets/snd_012_cardPlace.ogg",
        hatchSnd: "./assets/snd_013_hatchSnd.ogg",
        btnGeneric: "./assets/snd_014_btnGeneric.ogg",
        albumOpen: "./assets/snd_015_albumOpen.ogg",
        // CC0 1.0 audio attributions:
        // thunder: "Heavy Thunder Strike - no Rain - QUADRO.wav" by BlueDelta (https://freesound.org/people/BlueDelta/sounds/446753/)
        // doorRattle: "Locked_Door_Handle_Rattle_multiple.wav" by jcdecha (https://freesound.org/people/jcdecha/sounds/235473/)
        thunder: "./assets/snd_030_thunder.ogg",
        doorRattle: "./assets/snd_031_door_rattle.ogg",
        // doorSlam: "Slamming Door.wav" by MTJohnson (https://freesound.org/people/MTJohnson/sounds/444425/), CC0
        doorSlam: "./assets/snd_032_door_slam.ogg",
      },
      eng: window.YDTB_MUSIC_WORKER_ENG || "",
    };
_C.ai = {};
_C.Ac = {};

_C.fh = !1;

function uh() {
    if (!(!_C.ut || !Mc || uh.done)) {
      uh.done = !0;
      for (const t in Mc.smp) {
        _C.Ac[t] = "load";
        try {
          const src = Mc.smp[t],
            l = (c) => {
              ((_C.ai[t] = c), (_C.Ac[t] = "ok"));
              s1Flush();
            },
            o = () => {
              _C.Ac[t] !== "ok" && (_C.Ac[t] = "fail");
            },
            dec = (buf) => {
              const i = _C.ut.decodeAudioData(buf, l, o);
              i && i.catch && i.catch(o);
            };
          if (src.startsWith("data:")) {
            const e = atob(src.split(",")[1]),
              n = new Uint8Array(e.length);
            for (let c = 0; c < e.length; c++) n[c] = e.charCodeAt(c);
            dec(n.buffer);
          } else {
            fetch(src)
              .then((r) => r.arrayBuffer())
              .then(dec)
              .catch(o);
          }
        } catch {
          _C.Ac[t] = "fail";
        }
      }
    }
  }

function Kf(t) {
    (_C.ensureAudioContext(), (_C.dt += 1), _C.playSampledSfx(t || "btnGeneric", 0.9), (_C.R.v121snd = _C.R.v121snd || []).push((t || "btnGeneric") + ":direct"));
  }

let s1Q = [];

function s1Flush() {
    const q = s1Q;
    s1Q = [];
    q.forEach((x) => {
      if (_C.ai[x[0]]) {
        performance.now() - x[2] < 1500 && _C.playSampledSfx(x[0], x[1]);
      } else if (_C.Ac[x[0]] === "load") s1Q.push(x);
    });
  }

function playSampledSfx(t, e) {
    if (_C.ut && _C.Ot.sound && !_C.ai[t] && _C.Ac[t] === "load") {
      s1Q.push([t, e, performance.now()]);
      return !1;
    }
    if (!_C.ut || !_C.Ot.sound || !_C.ai[t]) return !1;
    try {
      _C.ut.state === "suspended" && _C.ut.resume().catch(() => {});
      const n = _C.ut.createBufferSource();
      n.buffer = _C.ai[t];
      const l = _C.ut.createGain();
      return (
        (l.gain.value = e ?? 1),
        n.connect(l),
        l.connect(_C.$l),
        n.start(),
        (_C.R.v120snd = _C.R.v120snd || []).push(t),
        !0
      );
    } catch {
      return !1;
    }
  }

function playDoorRattle(gain) {
    if (!_C.Ot.sound) return !1;
    try { _C.ensureAudioContext(); } catch {}
    (_C.R.v120snd = _C.R.v120snd || []).push("doorRattle");
    if (!_C.ut) return !0;
    if (!_C.ai.doorRattle) {
      if (_C.Ac.doorRattle !== "load" && typeof uh === "function") uh();
      return !0;
    }
    try {
      const sr = _C.ut.createBufferSource();
      sr.buffer = _C.ai.doorRattle;
      sr.playbackRate.value = 0.94 + Math.random() * 0.12;
      const gn = _C.ut.createGain();
      gn.gain.value = Math.max(0.08, Math.min(1.0, gain == null ? 0.85 : gain));
      sr.connect(gn);
      gn.connect(_C.ut.destination);
      sr.start();
      return !0;
    } catch {
      return !1;
    }
  }

function playDoorSlam(gain) {
    if (!_C.Ot.sound) return !1;
    try { _C.ensureAudioContext(); } catch {}
    (_C.R.v120snd = _C.R.v120snd || []).push("doorSlam");
    if (!_C.ut) return !0;
    if (!_C.ai.doorSlam) {
      if (_C.Ac.doorSlam !== "load" && typeof uh === "function") uh();
      return !0;
    }
    try {
      const sr = _C.ut.createBufferSource();
      sr.buffer = _C.ai.doorSlam;
      const gn = _C.ut.createGain();
      gn.gain.value = Math.max(0.08, Math.min(1.0, gain == null ? 0.9 : gain));
      sr.connect(gn);
      gn.connect(_C.ut.destination);
      sr.start();
      return !0;
    } catch {
      return !1;
    }
  }

function playThunder(gain, rate, lowpassHz) {
    if (!_C.ut || !_C.Ot.sound) return !1;
    if (!_C.ai.thunder) {
      if (_C.Ac.thunder !== "load" && typeof uh === "function") uh();
      return !1;
    }
    try {
      _C.ut.state === "suspended" && _C.ut.resume().catch(() => {});
      const sr = _C.ut.createBufferSource();
      sr.buffer = _C.ai.thunder;
      sr.playbackRate.value = Math.max(0.5, Math.min(1.4, rate || 1));
      const flt = _C.ut.createBiquadFilter();
      flt.type = "lowpass";
      flt.frequency.value = Math.max(250, Math.min(12000, lowpassHz || 3600));
      const g = _C.ut.createGain();
      g.gain.value = Math.max(0.05, Math.min(1.0, gain ?? 0.55));
      sr.connect(flt);
      flt.connect(g);
      g.connect(_C.$l);
      sr.start();
      (_C.R.v120snd = _C.R.v120snd || []).push("thunder");
      return !0;
    } catch {
      return !1;
    }
  }

function n6(t, e) {
    if (!_C.ut || !_C.Ot.sound || !_C.ai[t]) return null;
    try {
      _C.ut.state === "suspended" && _C.ut.resume();
      const n = _C.ut.createBufferSource();
      n.buffer = _C.ai[t];
      const l = _C.ut.createBiquadFilter();
      ((l.type = "lowpass"), (l.frequency.value = 18e3));
      const o = _C.ut.createGain();
      return (
        (o.gain.value = e ?? 1),
        n.connect(l),
        l.connect(o),
        o.connect(_C.$l),
        n.start(),
        (_C.R.v120snd = _C.R.v120snd || []).push(t),
        { sr: n, g: o, f: l, t: _C.ut.currentTime }
      );
    } catch {
      return null;
    }
  }

_C.en = null;

_C.o6 = new Set([
      "pcbank",
      "pcnet",
      "pc",
      "pcstores",
      "pcbills",
      "pctrader",
      "pcdata",
      "pcother",
      "paycheck",
      "pet",
      "furn",
      "cardshop",
      "homes",
      "rowsite",
      "casino",
    ]);
const l6 = new Set(["pack", "packSec", "devPO", "roulette", "slot", "plinko"]);
_C.Ht = {
      wk: null,
      buf: null,
      lv: 0,
      src: null,
      gain: null,
      gv: 0,
      t0: 0,
      pending: 0,
      off: 0,
      err: null,
      renderMs: 0,
      reqT: 0,
    };

(_C.Ot.music == null && (_C.Ot.music = 0.2), _C.Ot.musicMute == null && (_C.Ot.musicMute = !1));

function Uf() {
    return _C.Ot.musicMute ? 0 : _C.Ot.music * 0.7;
  }

function IT() {
    return "MUSIC " + (_C.Ot.musicMute ? "OFF" : Math.round(_C.Ot.music * 100) + "%");
  }

function a6() {
    if (_C.Ht.wk || !Mc || !Mc.eng || _C.Ht.err) return _C.Ht.wk;
    try {
      const t = Mc.eng + (window.YDTB_MUSIC_WORKER_ONMESSAGE || "");
      ((_C.Ht.wk = new Worker(URL.createObjectURL(new Blob([t], { type: "text/javascript" })))),
        (_C.Ht.wk.onmessage = (e) => i6(e.data)),
        (_C.Ht.wk.onerror = (e) => {
          ((_C.Ht.err = "worker"), (_C.Ht.pending = 0));
        }));
    } catch (t) {
      ((_C.Ht.err = String(t)), (_C.Ht.wk = null));
    }
    return _C.Ht.wk;
  }

function i6(t) {
    if (((_C.Ht.pending = 0), t.err)) {
      _C.Ht.err = t.err;
      return;
    }
    if (!_C.ut) return;
    const e = _C.ut.createBuffer(1, t.n, t.sr);
    (e.getChannelData(0).set(t.s.subarray(0, t.n)),
      (_C.Ht.renderMs = t.ms),
      $5(0.4),
      (_C.Ht.buf = e),
      (_C.Ht.lv = t.lv),
      (_C.Ht.off = 0));
  }

function $5(t) {
    const e = _C.Ht.src,
      n = _C.Ht.gain;
    if (((_C.Ht.src = null), (_C.Ht.gain = null), !(!e || !_C.ut)))
      try {
        const l = _C.ut.currentTime,
          o = t || 0.01;
        (n.gain.cancelScheduledValues(l),
          n.gain.setValueAtTime(n.gain.value, l),
          n.gain.linearRampToValueAtTime(0, l + o),
          e.stop(l + o + 0.05));
      } catch {}
  }

function r6() {
    return !_C.currentScreen && !_C.ee && typeof _C.levelIndex == "number" && !!_C.B;
  }

function s6() {
    if (!_C.ut || _C.ut.state !== "running") return;
    const t = (_C.levelIndex | 0) + 1,
      e = _C.r6() && !document.hidden && _C.Uf() > 0;
    if (e && _C.Ht.lv !== t && !_C.Ht.pending) {
      const n = a6();
      n && ((_C.Ht.pending = t), (_C.Ht.reqT = performance.now()), n.postMessage({ lv: t, sr: 32e3 }));
    }
    if (_C.Ht.src && (!e || _C.Ht.lv !== t))
      (_C.Ht.lv === t && _C.Ht.buf && (_C.Ht.off = (_C.ut.currentTime - _C.Ht.t0) % _C.Ht.buf.duration), $5(0.6));
    else if (e && _C.Ht.buf && _C.Ht.lv === t && !_C.Ht.src) {
      const n = _C.ut.createBufferSource();
      ((n.buffer = _C.Ht.buf), (n.loop = !0), (n.loopStart = 0), (n.loopEnd = _C.Ht.buf.duration));
      const l = _C.ut.createGain(),
        o = _C.ut.currentTime + 0.02,
        i = (_C.Ht.off || 0) % _C.Ht.buf.duration;
      (l.gain.setValueAtTime(0, o),
        l.gain.linearRampToValueAtTime(_C.Uf(), o + 1.5),
        n.connect(l),
        l.connect(_C.ut.destination),
        n.start(o, i),
        (_C.Ht.t0 = o - i),
        (_C.Ht.src = n),
        (_C.Ht.gain = l),
        (_C.Ht.gv = _C.Uf()));
    }
    if (_C.Ht.src && _C.Ht.gain && Math.abs(_C.Ht.gv - _C.Uf()) > 0.001) {
      const n = _C.ut.currentTime;
      ((_C.Ht.gv = _C.Uf()),
        _C.Ht.gain.gain.cancelScheduledValues(n),
        _C.Ht.gain.gain.setValueAtTime(_C.Ht.gain.gain.value, n),
        _C.Ht.gain.gain.linearRampToValueAtTime(_C.Ht.gv, n + 0.15));
    }
  }

function c6(t, e, n) {
    (_C.ctx2d.save(),
      (_C.ctx2d.fillStyle = n || _C.tt),
      _C.ctx2d.fillRect(t + 4, e - 7, 2, 10),
      _C.ctx2d.fillRect(t + 10, e - 9, 2, 10),
      _C.ctx2d.fillRect(t + 4, e - 9, 8, 2),
      _C.ctx2d.fillRect(t + 4, e - 7, 8, 1),
      _C.ctx2d.beginPath(),
      _C.ctx2d.ellipse(t + 3, e + 3, 3, 2.2, -0.4, 0, 6.2832),
      _C.ctx2d.fill(),
      _C.ctx2d.beginPath(),
      _C.ctx2d.ellipse(t + 9, e + 1, 3, 2.2, -0.4, 0, 6.2832),
      _C.ctx2d.fill(),
      _C.ctx2d.restore());
  }

const f6 = {
      shatter(t) {
        (_C.playNoiseBurst(0.5, "highpass", 2600, 0.7, 0.45 * t), _C.playNoiseBurst(0.15, "bandpass", 900, 1, 0.3 * t));
        for (let e = 0; e < 9; e++)
          _C.playToneOsc(2400 + Math.random() * 5200, 0.08 + Math.random() * 0.35, 0.05 * t, "sine", Math.random() * 0.3);
      },
      crack(t) {
        (_C.playNoiseBurst(0.05, "bandpass", 2800, 3, 0.35 * t), _C.playToneOsc(1500 + Math.random() * 1800, 0.06, 0.07 * t, "triangle"));
      },
      clink(t) {
        (_C.playToneOsc(2900 + Math.random() * 700, 0.3, 0.12 * t),
          _C.playToneOsc(5100 + Math.random() * 900, 0.18, 0.06 * t),
          _C.playToneOsc(160, 0.1, 0.25 * t, "sine", 0, 70));
      },
      thunk(t, e) {
        (_C.playToneOsc(e ? 95 : 140, e ? 0.25 : 0.18, 0.45 * t, "sine", 0, 50), _C.playNoiseBurst(0.09, "lowpass", e ? 300 : 700, 1, 0.25 * t));
      },
      tink(t) {
        _C.playToneOsc(1750 + Math.random() * 1750, 0.08 + Math.random() * 0.08, 0.028 * t);
      },
      splash(t) {
        (_C.playNoiseBurst(0.45, "bandpass", 1800, 0.8, 0.35 * t, 0, 350),
          _C.playNoiseBurst(0.2, "lowpass", 500, 1, 0.3 * t),
          _C.playToneOsc(380, 0.12, 0.08 * t, "sine", 0.02, 900));
      },
      bubble() {
        _C.playToneOsc(500 + Math.random() * 500, 0.05, 0.02, "sine", 0, 1500 + Math.random() * 800);
      },
      creak() {
        (_C.playToneOsc(700 + Math.random() * 500, 0.07, 0.035, "square", 0, 400), _C.playNoiseBurst(0.04, "bandpass", 3200, 4, 0.15));
      },
      win() {
        [523, 659, 784, 1047].forEach((t, e) => _C.playToneOsc(t, 0.35, 0.12, "triangle", e * 0.09));
      },
      coin(t) {
        ((t = t || 0), _C.playToneOsc(988, 0.08, 0.14, "square", t), _C.playToneOsc(1319, 0.22, 0.12, "square", 0.07 + t));
      },
      boom() {
        (_C.playNoiseBurst(1.1, "lowpass", 420, 0.7, 0.9, 0, 50),
          _C.playToneOsc(90, 0.7, 0.5, "sine", 0, 28),
          _C.playNoiseBurst(0.3, "bandpass", 1200, 0.6, 0.35));
      },
      pop() {
        (_C.playNoiseBurst(0.12, "bandpass", 1400, 1.2, 0.5), _C.playNoiseBurst(0.5, "lowpass", 900, 0.8, 0.3, 0.03, 200));
      },
      fizz() {
        _C.playNoiseBurst(0.22, "highpass", 4200, 0.8, 0.06);
      },
      devBreak() {
        (_C.playNoiseBurst(0.16, "lowpass", 650, 0.9, 0.55),
          _C.playNoiseBurst(0.06, "bandpass", 2800, 3, 0.32, 0.05),
          _C.playToneOsc(1500 + Math.random() * 900, 0.06, 0.06, "triangle", 0.06),
          _C.playToneOsc(420, 0.5, 0.07, "square", 0.1, 55),
          _C.playNoiseBurst(0.55, "highpass", 4200, 0.8, 0.07, 0.22));
      },
      lose() {
        [330, 262].forEach((t, e) => _C.playToneOsc(t, 0.3, 0.1, "triangle", e * 0.15));
      },
      bell(t) {
        ((t = t ?? 1),
          _C.playToneOsc(2093, 0.22, 0.13 * t, "sine", 0, 1700),
          _C.playToneOsc(4186, 0.12, 0.05 * t, "sine", 0),
          _C.playToneOsc(1568, 0.28, 0.11 * t, "sine", 0.11, 1300),
          _C.playToneOsc(3136, 0.14, 0.04 * t, "sine", 0.11));
      },
    },
    J5 = { shatter: 22, boom: 45, win: [30, 40, 30], coin: 10, lose: 70 };

let Q5 = -99;

function playSfxCue(t, ...e) {
    try {
      if (typeof _C.TF !== "undefined" && _C.TF.active) _C.TF.snd.push({ cue: t, g: e[0], t: +performance.now().toFixed(1) });
    } catch (_) {}
    if (_C.fh && (t === "clink" || t === "tink") && !l6.has(_C.currentScreen) && _C.ut && _C.Ot.sound) {
      const n = _C.en || (_C.currentScreen === "albums" || _C.currentScreen === "albumView" ? "album" : _C.o6.has(_C.currentScreen) ? "mouse" : "btn");
      if (_C.ai[n === "mouse" ? "mouse" : n === "album" ? "albumOpen" : "btnGeneric"]) {
        (_C.dt > 0 &&
          (_C.dt--,
          _C.Xf++,
          _C.playSampledSfx(n === "mouse" ? "mouse" : n === "album" ? "albumOpen" : "btnGeneric", n === "album" ? 0.85 : 0.9)),
          (_C.R.v121snd = _C.R.v121snd || []).push(n + ":" + _C.currentScreen));
        return;
      }
    }
    if (_C.Ot.vib && J5[t] && _C.simFrame - Q5 > 5 && navigator.vibrate) {
      Q5 = _C.simFrame;
      try {
        navigator.vibrate(J5[t]);
      } catch {}
    }
    !_C.ut || !_C.Ot.sound || _C.dt <= 0 || (_C.dt--, _C.Xf++, f6[t](...e));
  }

_C.Xf = 0;
_C.q5 = [0, 0, 0];
_C.Ki = null;

function stopAmbientLoop() {
    if (!_C.Ki) return;
    const t = _C.Ki;
    _C.Ki = null;
    try {
      const e = _C.ut ? _C.ut.currentTime : 0;
      if (t.gain)
        try {
          t.gain.gain.cancelScheduledValues(e);
          const n = Math.max(8e-4, t.gain.gain.value || 8e-4);
          (t.gain.gain.setValueAtTime(n, e), t.gain.gain.exponentialRampToValueAtTime(8e-4, e + 0.06));
        } catch {}
      (t.nodes || []).forEach((n) => {
        try {
          n.stop(e + 0.08);
        } catch {}
      });
    } catch {}
  }

  // The click at the start of PC startup, shared by turning the monitor on and off.
  function writePcPowerClick(dest, t, nodes) {
      const u = _C.ut.createBufferSource();
      u.buffer = Sc;
      const d = _C.ut.createBiquadFilter();
      ((d.type = "highpass"), (d.frequency.value = 800), (d.Q.value = 0.7));
      const h = _C.ut.createGain();
      (h.gain.setValueAtTime(0.7, t),
        h.gain.exponentialRampToValueAtTime(8e-4, t + 0.08),
        u.connect(d),
        d.connect(h),
        h.connect(dest),
        u.start(t),
        u.stop(t + 0.1),
        nodes.push(u));
      const y = _C.ut.createOscillator();
      ((y.type = "sine"), (y.frequency.value = 160));
      const x = _C.ut.createGain();
      (x.gain.setValueAtTime(0.5, t),
        x.gain.exponentialRampToValueAtTime(8e-4, t + 0.08),
        y.connect(x),
        x.connect(dest),
        y.start(t),
        y.stop(t + 0.1),
        nodes.push(y));
  }

  function playPcPowerClick() {
    if (!_C.ut || !_C.Ot.sound) return;
    writePcPowerClick(_C.$l, _C.ut.currentTime, []);
  }

function u6() {
    if ((_C.stopAmbientLoop(), !_C.ut || !_C.Ot.sound)) return;
    const t = _C.ut.currentTime,
      e = _C.ol.flick / 1e3,
      n = _C.ol.total / 1e3,
      l = Math.max(0.7, (_C.ol.total - _C.ol.flick) / 1e3),
      o = e + Math.min(0.7, l * 0.8),
      i = [],
      c = _C.ut.createGain();
    ((c.gain.value = 1), c.connect(_C.$l));
    writePcPowerClick(c, t, i);
    {
      let b = function (m, k) {
        const v = _C.ut.createOscillator();
        ((v.type = "sine"), (v.frequency.value = m));
        const A = _C.ut.createGain(),
          T = new Float32Array(d);
        for (let C = 0; C < d; C++) {
          const H = (C / (d - 1)) * l;
          T[C] = k * Math.sin(Math.PI * (H / l));
        }
        (A.gain.setValueAtTime(0, t),
          A.gain.setValueCurveAtTime(T, u, l),
          v.connect(A),
          A.connect(c),
          v.start(u),
          v.stop(u + l + 0.02),
          i.push(v));
      };
      const u = t + e,
        d = 64,
        h = _C.ut.createBufferSource();
      ((h.buffer = Sc), (h.loop = !0));
      const y = _C.ut.createBiquadFilter();
      ((y.type = "highpass"), (y.frequency.value = 2500), (y.Q.value = 0.6));
      const x = _C.ut.createGain(),
        g = new Float32Array(d);
      for (let m = 0; m < d; m++) {
        const k = (m / (d - 1)) * l;
        g[m] = 0.18 * Math.exp(-k * 3) * Math.sin(Math.PI * (k / l));
      }
      (x.gain.setValueAtTime(0, t),
        x.gain.setValueCurveAtTime(g, u, l),
        h.connect(y),
        y.connect(x),
        x.connect(c),
        h.start(u),
        h.stop(u + l + 0.02),
        i.push(h),
        b(60, 0.25),
        b(120, 0.15),
        b(180, 0.18),
        b(240, 0.12));
    }
    {
      const u = t + n,
        d = _C.ut.createOscillator();
      ((d.type = "square"), (d.frequency.value = 1e3));
      const h = _C.ut.createGain();
      (h.gain.setValueAtTime(0, t),
        h.gain.setValueAtTime(0.28, u),
        h.gain.setValueAtTime(8e-4, u + 0.22),
        d.connect(h),
        h.connect(c),
        d.start(u),
        d.stop(u + 0.24),
        i.push(d));
    }
    const s = _C.ut.createGain();
    (s.gain.setValueAtTime(0, t),
      s.gain.setValueAtTime(8e-4, t + o),
      s.gain.linearRampToValueAtTime(1, t + o + 0.25),
      s.connect(c));
    function f(u, d) {
      const h = _C.ut.createOscillator();
      ((h.type = "sine"), (h.frequency.value = u));
      const y = _C.ut.createGain();
      ((y.gain.value = d), h.connect(y), y.connect(s), h.start(t + o), (h.__hum = !0), i.push(h));
    }
    (f(60, 0.06), f(120, 0.04), f(180, 0.05), f(240, 0.035));
    {
      const u = _C.ut.createBufferSource();
      ((u.buffer = Sc), (u.loop = !0));
      const d = _C.ut.createBiquadFilter();
      ((d.type = "lowpass"), (d.frequency.value = 800), (d.Q.value = 0.5));
      const h = _C.ut.createGain();
      ((h.gain.value = 0.015), u.connect(d), d.connect(h), h.connect(s), u.start(t + o), (u.__hum = !0), i.push(u));
    }
    {
      const u = t + o;
      (s.gain.setValueAtTime(1, u + 3), s.gain.linearRampToValueAtTime(0, u + 5));
      for (const d of i)
        if (d.__hum)
          try {
            d.stop(u + 5.05);
          } catch {}
    }
    _C.Ki = { nodes: i, gain: s, bus: c, t0: t, flickT: e, beepT: n, fanT: o, staticDur: l, fan: !0 };
  }

const d6 = "./assets/snd_016_d6.ogg";

let dh = null;

function hh() {
    if (!_C.ut || !_C.Ot.sound) return;
    const t = (e) => {
      const n = _C.ut.createBufferSource();
      n.buffer = e;
      const l = _C.ut.createGain();
      ((l.gain.value = 0.9), n.connect(l), l.connect(_C.$l), n.start());
    };
    if (dh) {
      t(dh);
      return;
    }
    fetch(d6)
      .then((e) => e.arrayBuffer())
      .then((e) => _C.ut.decodeAudioData(e.slice ? e.slice(0) : e))
      .then((e) => {
        ((dh = e), t(e));
      })
      .catch(() => {});
  }

function h6() {
    !_C.ut ||
      !_C.Ot.sound ||
      (_C.playNoiseBurst(0.05, "lowpass", 900, 0.8, 0.18, 0),
      _C.playToneOsc(160, 0.09, 0.28, "sine", 0.02, 80),
      _C.playToneOsc(120, 0.07, 0.16, "sine", 0.03, 70));
  }

_C.Yo = {
      "?": "111001010000010",
      ">": "100010001010100",
      "<": "001010100010001",
      ",": "000000000010100",
      ".": "000000000110110",
      "'": "010010000000000",
      "-": "000000111000000",
      "+": "000010111010000",
      $: "0111110100011100010111110",
      ":": "000010000010000",
      A: "010101111101101",
      B: "110101110101110",
      C: "011100100100011",
      D: "110101101101110",
      E: "111100110100111",
      F: "111100110100100",
      G: "011100101101011",
      H: "101101111101101",
      I: "111010010010111",
      J: "001001001101010",
      K: "101101110101101",
      L: "100100100100111",
      M: "10011111100110011001",
      N: "10011101101110011001",
      O: "010101101101010",
      P: "110101110100100",
      Q: "010101101110011",
      R: "110101110101101",
      S: "011100010001110",
      T: "111010010010010",
      U: "101101101101111",
      V: "101101101101010",
      W: "101101111111101",
      X: "101101010101101",
      Y: "101101010010010",
      Z: "111001010100111",
      "!": "010010010000010",
      0: "111101101101111",
      1: "010110010010111",
      2: "110001010100111",
      3: "110001010001110",
      4: "101101111001001",
      5: "111100110001110",
      6: "011100111101111",
      7: "111001010010010",
      8: "111101111101111",
      9: "111101111001110",
      "\xB7": "000000010000000",
      "/": "001001010100100",
    };
_C.De = "\u20A9";

_C.Yo[_C.De] = "1000110101111111010101010";

_C.Bn = "rgb(246,214,120)";
_C.Go = "rgb(90,220,130)";
_C.tt = "#7FE3FF";

function Tc(t) {
    return Math.max(1.5, Math.round((t || 1) * 2) / 2);
  }

function p6(t) {
    return t && t.length === 25 ? 5 : t && t.length === 20 ? 4 : 3;
  }

function ph(t) {
    return t === " " ? 3 : p6(_C.Yo[t]) + 1;
  }

_C.Fr = '"Press Start 2P",monospace';
_C.yh = "Silkscreen,monospace";

_C.fl = null;
_C.M0 = 0;
_C.xh = !1;
_C.Rc = null;
_C.gh = !1;

_C.Ec = new Map();
const zf = new Map();

let Ui = null;

function jf(t, e) {
    return t.indexOf(_C.De) >= 0 || e >= 2 ? "T" : "S";
  }

function ii(t, e) {
    const n = e === "T" ? Math.max(8, 4 * Math.round((5.714 * t) / 4)) : Math.max(8, 4 * Math.round(2 * t));
    return _C.gh && e !== "T" ? Math.max(8, n - 4) : n;
  }

function Z5(t, e, n) {
    return (t === "B" ? "bold " : "") + Math.round(e * n) + "px " + (t === "T" ? _C.Fr : _C.yh);
  }

function Xi(t, e, n) {
    const l = e + n + t;
    let o = zf.get(l);
    return (
      o == null &&
        (Ui || (Ui = document.createElement("canvas").getContext("2d")),
        (Ui.font = Z5(e, n, 2)),
        (Ui.fontKerning = "none"),
        (o = Ui.measureText(t.split(_C.De).join("W")).width / 2),
        zf.size > 3e3 && zf.clear(),
        zf.set(l, o)),
      o
    );
  }

function $f(t, e) {
    return e === "S" || e === "B" ? Math.max(1, Math.round((t || 1) * 2) / 2) : _C.Tc(t);
  }

function wt(t, e, n) {
    ((t = String(t)), (e = $f(e, n)));
    const l = n || _C.jf(t, e);
    return Xi(t, l, _C.ii(e, l));
  }

const y6 = 3e3;
_C.tx = (2 * Math.PI) / y6;
_C.Rs = "rgb(255,72,72)";
_C.Pc = "rgb(255,72,72)";
_C.ri = { k: null, was: !1, t: -1e9 };

function x6(t, e, n, l, o, i, c, s) {
    const f = _C.nx(t, e, n, l, s);
    if (_C.fl && !_C.Ir.deep) {
      const u = _C.ctx2d.getTransform();
      _C.fl.push({
        f: _C.M0,
        t: "txt",
        s: t,
        x0: u.e / s + i * (u.a / s),
        x1: u.e / s + (i + Xi(t, e, n)) * (u.a / s),
        y0: u.f / s + (c - f.oy / s) * (u.d / s),
        y1: u.f / s + (c - f.oy / s + f.c.height / s) * (u.d / s),
        rot: Math.abs(u.b) > 1e-6,
      });
    }
    ((_C.ctx2d.globalAlpha = o),
      _C.ctx2d.drawImage(f.c, i - f.ox / s, c - f.oy / s, f.c.width / s, f.c.height / s),
      (_C.ctx2d.globalAlpha = 1));
  }

function Ir(t, e, n, l, o, i, c, s) {
    ((t = String(t)), (l = $f(l, c)), i == null && (i = 1));
    const f = c || _C.jf(t, l),
      u = _C.It.width / _C.S,
      d = t.split(/\b(DEBT)\b/i);
    let h = _C.ii(l, f),
      y = d.reduce((m, k) => m + Xi(k, f, h), 0);
    for (; h > 8 && s && y > s;) ((h -= 4), (y = d.reduce((m, k) => m + Xi(k, f, h), 0)));
    let x = Math.round((e - y / 2) * 2) / 2;
    n = Math.round(n * 2) / 2;
    const g = x;
    _C.Ir.deep = !0;
    let b = !1;
    for (const m of d) {
      if (!m) continue;
      const k = /^debt$/i.test(m);
      (x6(m, f, h, k || (_C.Ir.amtRed && b) ? _C.Rs : o, i, x, n, u), k && (b = !0), (x += Xi(m, f, h)));
    }
    if (((_C.Ir.deep = !1), _C.fl)) {
      const m = _C.ctx2d.getTransform();
      _C.fl.push({
        f: _C.M0,
        t: "txt",
        s: t,
        x0: g + m.e / u,
        x1: x + m.e / u,
        y0: n + m.f / u,
        y1: n + m.f / u + (f === "T" ? 0.875 : 0.625) * h,
      });
    }
    return (
      _C.Rc &&
        _C.Rc.push({
          xs: g,
          ys: n,
          s: t,
          x0: g,
          x1: x,
          y0: n,
          y1: n + (f === "T" ? 0.875 : 0.625) * h,
          sz: h,
          R: f,
          rot: !1,
        }),
      x - g
    );
  }

function ex(t, e, n, l, o, i, c) {
    let s = "PAY DEBT " + n,
      f = "T",
      u = o;
    const d = (x, g, b) => Xi(x, g, _C.ii($f(b, g), g)),
      h = (x, g, b) => d(x, g, b) <= l;
    (h(s, f, u) || (u = 1.5),
      h(s, f, u) || (h("DEBT " + n, f, u) ? (s = "DEBT " + n) : ((f = "S"), (u = 1), h(s, f, u) || (s = "DEBT " + n))),
      (_C.Ir.amtRed = !0));
    const y = _C.Ir(s, t, e, u, i, c, f, l);
    return ((_C.Ir.amtRed = !1), (_C.uiHitboxes.payLabel = { lab: s, R: f, w: y, maxW: l }), s);
  }

function an(t, e, n, l, o, i, c) {
    ((t = String(t)), (l = $f(l, c)));
    const s = c || _C.jf(t, l),
      f = Xi(t, s, _C.ii(l, s));
    _C.drawPixelText(t, e + f / 2, n, l, o, i, s);
  }

function nx(t, e, n, l, o) {
    const i = e + n + "|" + o + "|" + l + "|" + t;
    let c = _C.Ec.get(i);
    if (c) return c;
    _C.Ec.size > 1500 && _C.Ec.clear();
    const s = Math.round(n * o),
      f = 3,
      u = t.split(_C.De).join("W"),
      d = mh(e, s, u),
      h = e === "T" ? s : Math.round(s * 0.75),
      y = e === "T" ? s : Math.round(s * 0.625),
      x = document.createElement("canvas");
    ((x.width = Math.ceil(d) + f * 2 + 1), (x.height = h + Math.ceil(s * 0.25) + f * 2 + 3));
    const g = x.getContext("2d");
    ((g.font = Z5(e, n, o)), (g.textBaseline = "alphabetic"), (g.fontKerning = "none"), (g.textAlign = "left"));
    const b = f + h,
      m = [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
        [0, 2],
      ],
      k = (I, D, W) => {
        let z = t.indexOf(_C.De);
        for (; z >= 0;) {
          const q = mh(e, s, u.slice(0, z)),
            it = g.measureText("W"),
            rt = q - it.actualBoundingBoxLeft,
            pt = q + it.actualBoundingBoxRight,
            st = s / 8,
            Mt = e === "T" ? b - Math.round(s * 0.625) : b - Math.round(s * 0.375);
          ((g.fillStyle = W), g.fillRect(f + rt + I, Mt + D, pt - rt, st), (z = t.indexOf(_C.De, z + 1)));
        }
      },
      v = e !== "T" && /[$%]/.test(u),
      A = Math.max(8, 8 * Math.round((s * 0.66) / 8)),
      T = g.font,
      C = A + "px " + _C.Fr,
      H = (I, D) => {
        if (!v) {
          g.fillText(u, I, D);
          return;
        }
        let W = I;
        for (const z of u.split(/([$%])/)) {
          if (!z) continue;
          const q = mh(e, s, z);
          (z === "$" || z === "%"
            ? ((g.font = C),
              g.fillText(z, Math.round(W + (q - 0.875 * A) / 2), Math.round(D - 0.3125 * s + 0.5625 * A)),
              (g.font = T))
            : g.fillText(z, W, D),
            (W += q));
        }
      };
    g.fillStyle = "#000";
    for (const I of m) (H(f + I[0], b + I[1]), k(I[0], I[1], "#000"));
    return ((g.fillStyle = l), H(f, b), k(0, 0, l), (c = { c: x, ox: f, oy: b - y }), _C.Ec.set(i, c), c);
  }

function mh(t, e, n) {
    return (
      Ui || (Ui = document.createElement("canvas").getContext("2d")),
      (Ui.font = (t === "B" ? "bold " : "") + e + "px " + (t === "T" ? _C.Fr : _C.yh)),
      (Ui.fontKerning = "none"),
      Ui.measureText(n).width
    );
  }

(function () {
    const t = () => {
        ((_C.xh = !0), _C.Ec.clear(), zf.clear());
      },
      e =
        document.fonts && document.fonts.load
          ? Promise.all([
              document.fonts.load('16px "Cork Patrick"'),
              document.fonts.load('bold 16px "Cork Kalam"'),
              document.fonts.load('16px "Cork Kalam"'),
              document.fonts.load('16px "Cork Elite"'),
              document.fonts.load('16px "Press Start 2P"'),
              document.fonts.load("16px Silkscreen"),
              document.fonts.load("bold 16px Silkscreen"),
            ])
          : Promise.resolve();
    Promise.race([e, new Promise((n) => setTimeout(n, 2500))]).then(t, t);
  })();

function drawPixelText(t, e, n, l, o, i, c, s) {
    if (((t = String(t)), (l = $f(l, c)), i == null && (i = 1), /\bDEBT\b/i.test(t))) return _C.Ir(t, e, n, l, o, i, c, s);
    const f = c || _C.jf(t, l),
      u = _C.It.width / _C.S;
    let d = _C.ii(l, f),
      h = Xi(t, f, d);
    const y = _C.ctx2d.getTransform();
    if (Math.abs(y.b) < 1e-6 && Math.abs(y.c) < 1e-6 && Math.abs(y.a - u) < 0.001) {
      const b = y.e / u,
        m = 2 * Math.min(e + b - 2, _C.S - 2 - (e + b));
      for (; d > 8 && h > Math.min(m, s || 1e9);) ((d -= 4), (h = Xi(t, f, d)));
    } else if (s) for (; d > 8 && h > s;) ((d -= 4), (h = Xi(t, f, d)));
    const x = Math.round((e - h / 2) * 2) / 2;
    n = Math.round(n * 2) / 2;
    const g = _C.nx(t, f, d, o, u);
    if (
      ((_C.ctx2d.globalAlpha = i),
      _C.ctx2d.drawImage(g.c, x - g.ox / u, n - g.oy / u, g.c.width / u, g.c.height / u),
      (_C.ctx2d.globalAlpha = 1),
      _C.Rc &&
        _C.Rc.push({
          xs: x,
          ys: n,
          s: t,
          x0: e - h / 2 + y.e / u,
          x1: e + h / 2 + y.e / u,
          y0: n + y.f / u,
          y1: n + y.f / u + (f === "T" ? 0.875 : 0.625) * d,
          sz: d,
          R: f,
          rot: Math.abs(y.b) > 1e-6,
        }),
      _C.fl)
    ) {
      const b = _C.ctx2d.getTransform(),
        m = b.a / u;
      _C.fl.push({
        f: _C.M0,
        t: "txt",
        s: t,
        x0: b.e / u + x * m,
        x1: b.e / u + (x + h) * m,
        y0: b.f / u + (n - g.oy / u) * (b.d / u),
        y1: b.f / u + (n - g.oy / u + g.c.height / u) * (b.d / u),
        rot: Math.abs(b.b) > 1e-6,
      });
    }
  }
})();
